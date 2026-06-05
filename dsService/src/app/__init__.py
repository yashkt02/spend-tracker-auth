import json

from flask import Flask, jsonify, request
from kafka import KafkaProducer

from .config import Config
from .service.messageService import MessageService

app = Flask(__name__)
app.config.from_object(Config)

message_service = MessageService()
producer = None


@app.after_request
def add_cors_headers(response):
    origin = request.headers.get("Origin")
    allowed_origins = [
        value.strip()
        for value in Config.CORS_ALLOWED_ORIGINS.split(",")
        if value.strip()
    ]

    if "*" in allowed_origins:
        response.headers["Access-Control-Allow-Origin"] = "*"
    elif origin in allowed_origins:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Vary"] = "Origin"

    response.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, OPTIONS"
    return response


def get_producer():
    global producer
    if producer is None:
        producer = KafkaProducer(
            bootstrap_servers=Config.KAFKA_BOOTSTRAP_SERVERS.split(","),
            value_serializer=lambda value: json.dumps(value).encode("utf-8"),
        )
    return producer


@app.route("/v1/ds/message", methods=["POST"])
def handle_message():
    payload = request.get_json(silent=True) or {}
    user_id = payload.get("user_id")
    message = payload.get("message")

    if not user_id or not message:
        return jsonify({"error": "user_id and message are required"}), 400

    result = message_service.process_message(user_id, message)
    if result is None:
        return jsonify({"processed": False, "reason": "message is not an expense transaction"}), 422

    serialized_result = result.model_dump()
    kafka_producer = get_producer()
    kafka_producer.send(Config.EXPENSE_TOPIC, serialized_result)
    kafka_producer.flush()

    return jsonify(serialized_result), 201


@app.route("/", methods=["GET"])
def handle_get():
    return "Hello world"
