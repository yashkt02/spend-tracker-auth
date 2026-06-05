# Spend Tracker

This workspace has a React frontend, three Java backend services, and one Python data-science service:

- `demo`: auth service on port `8080`
- `demo/demo`: user service on port `9810`
- `dsService`: parses transaction messages on port `8000`
- `expense-service`: stores expenses on port `9820`
- `frontend`: React/Vite app on port `5173`

The local infrastructure is defined in `compose.yaml`:

- MySQL 8.4 on `localhost:3307`
- Kafka on `localhost:9092`
- MySQL root password defaults to `yash`
- Databases created at startup: `spend_tracker`, `userservice`, and `expense_service`

## Start Infra

```powershell
docker compose up -d
```

## Run Services

In one terminal:

```powershell
cd demo
.\run-local.ps1
```

In another terminal:

```powershell
cd demo\demo
.\run-local.ps1
```

In another terminal:

```powershell
cd dsService
python -m venv dsenv
.\dsenv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python -m src.app
```

In another terminal:

```powershell
cd expense-service
.\run-local.ps1
```

In another terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173`.

Signup events published by the auth service are sent to the Kafka topic
`userinfo-events` and consumed into the user service `user_info` table.

Parsed expense events from `dsService` are sent to the Kafka topic
`expense-events` and consumed into the expense service `expenses` table.

## Frontend Build

```powershell
cd frontend
npm.cmd run build
npm.cmd run preview
```

The frontend reads these build-time variables:

- `VITE_AUTH_API_URL`, default `http://localhost:8080`
- `VITE_EXPENSE_API_URL`, default `http://localhost:9820`
- `VITE_DS_API_URL`, default `http://localhost:8000`

For browser access from another domain, set `CORS_ALLOWED_ORIGINS` on `demo`,
`expense-service`, and `dsService` to the frontend origin.

## Docker Frontend Deploy

Build and serve the frontend with Nginx:

```powershell
docker compose --profile frontend up -d --build frontend
```

Or build it directly:

```powershell
cd frontend
docker build -t spend-tracker-frontend .
docker run --rm -p 5173:80 spend-tracker-frontend
```

For a hosted static deployment, run `npm.cmd run build` and publish
`frontend/dist`. Set the three `VITE_*` API URLs before the build so the
generated app points at your deployed backend services.
