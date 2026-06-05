# Data Science Service

Flask service that accepts a transaction/SMS message, extracts expense fields, and publishes an event to Kafka.

## Run

```powershell
cd dsService
python -m venv dsenv
.\dsenv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python -m src.app
```

## API

```http
POST http://localhost:8000/v1/ds/message
Content-Type: application/json
```

```json
{
  "user_id": "6034a397-e502-4997-a7a4-0d1ddbd68a25",
  "message": "you have spent 100 rs on your ICICI credit card ending with xxxx1234"
}
```
