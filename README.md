# Spend Tracker - Microservices Expense Tracking Application

## Overview

Spend Tracker is a full-stack microservices-based expense management platform designed to help users track and manage daily expenses efficiently.

The system follows a modern microservices architecture using Spring Boot, Apache Kafka, MySQL, Docker, and React. It demonstrates authentication, event-driven communication, distributed services, and natural language expense processing.

---

## Architecture

### High-Level Flow

User → Load Balancer → API Gateway → Microservices → Databases/Kafka

### Components

* **Frontend (React + TypeScript)**

  * User Interface
  * Authentication
  * Expense Dashboard
  * Expense Management

* **Load Balancer**

  * Distributes incoming traffic
  * Improves scalability and availability

* **API Gateway (Kong)**

  * Central entry point
  * Request routing
  * Authentication validation
  * Rate limiting

* **Auth Service (Spring Boot)**

  * User Registration
  * Login Authentication
  * JWT Generation
  * Refresh Token Management
  * User Event Publishing

* **Expense Service (Spring Boot)**

  * Expense CRUD Operations
  * Expense Analytics
  * Expense Event Consumption

* **User Service (Spring Boot)**

  * User Profile Management
  * User Preferences

* **DS Service (Python Flask)**

  * Natural Language Expense Parsing
  * Converts free-text expense descriptions into structured data

* **Apache Kafka**

  * Event-driven communication
  * Loose coupling between services

* **MySQL**

  * Persistent storage
  * Separate databases for services

---

## Tech Stack

### Frontend

* React
* TypeScript
* Vite
* Axios

### Backend

* Java 21
* Spring Boot
* Spring Security
* JWT Authentication
* Spring Data JPA

### Messaging

* Apache Kafka
* Zookeeper

### Database

* MySQL

### Data Science

* Python
* Flask

### DevOps

* Docker
* Docker Compose
* Kong API Gateway

---

## System Architecture

```text
Client
   |
Load Balancer
   |
Kong API Gateway
   |
------------------------------------------------
|            |             |                   |
Auth      Expense      User Service      DS Service
Service   Service                          (Python)
|            |             |                   |
------------------------------------------------
                |
            Apache Kafka
                |
------------------------------------------------
|            |             |                   |
Auth DB   Expense DB    User DB         Event Streams
(MySQL)    (MySQL)      (MySQL)
```

---

## Authentication Flow

1. User signs up through Frontend.
2. Request reaches Kong API Gateway.
3. Auth Service validates and stores user.
4. JWT Access Token generated.
5. Refresh Token generated.
6. User receives authentication tokens.
7. User accesses protected APIs.

### Token Details

* Access Token: 15 Minutes
* Refresh Token: 7 Days
* User Identifier: UUID

---

## Expense Flow

1. User creates expense.
2. Expense Service validates request.
3. Expense stored in MySQL.
4. Event published to Kafka.
5. Other services consume event.
6. Analytics updated asynchronously.

---

## Natural Language Expense Processing

Example:

```text
Spent ₹450 on Swiggy yesterday
```

The DS Service extracts:

```json
{
  "amount": 450,
  "merchant": "Swiggy",
  "date": "Yesterday"
}
```

and converts it into structured expense data.

---

## Key Features

### Authentication

* User Registration
* User Login
* JWT Authentication
* Refresh Tokens
* Role-Based Access

### Expense Management

* Add Expense
* Update Expense
* Delete Expense
* View Expense History
* Expense Analytics

### Event Driven Architecture

* Kafka Producers
* Kafka Consumers
* Asynchronous Communication
* Loose Coupling

### Scalability

* API Gateway
* Load Balancer
* Independent Services
* Containerized Deployment

---

## Dockerized Infrastructure

The complete application runs using Docker containers.

Services include:

* Kong API Gateway
* Auth Service
* Expense Service
* User Service
* DS Service
* Kafka
* Zookeeper
* MySQL

Benefits:

* Easy deployment
* Environment consistency
* Service isolation
* Scalability

---

## Learning Outcomes

This project helped me gain hands-on experience with:

* Microservices Architecture
* Spring Boot Development
* JWT Authentication
* Apache Kafka
* Event-Driven Systems
* API Gateway Design
* Docker & Containerization
* MySQL Database Design
* Distributed Systems
* Full Stack Development

---

## Future Improvements

* Kubernetes Deployment
* CI/CD Pipeline
* Monitoring with Prometheus & Grafana
* Distributed Tracing
* Cloud Deployment
* AI-powered Expense Categorization

---

## Author

### YashKriti Tiwary

Computer Science Engineering Student

Skills:

* Java
* Spring Boot
* React
* TypeScript
* MySQL
* Kafka
* Docker
* Microservices
* REST APIs

GitHub: https://github.com/yashkt02
