# Proactive Real-Time Smog Level Monitoring & Alert System

A full-stack web application for monitoring real-time air quality (US AQI, PM2.5, PM10) using the Open-Meteo Air Quality API, persisting readings in PostgreSQL, and displaying live environmental metrics in a React + Vite + Tailwind CSS dashboard.

## Architecture

```text
React + Vite + Tailwind CSS Frontend (http://localhost:5173)
        ↓  (Vite /api proxy)
Java Spring Boot REST API (http://localhost:8080)
        ↓  (Spring Data JPA / Hibernate)
PostgreSQL Database (smog_db)  ←  Open-Meteo Air Quality API
```

## Tech Stack

- **Backend**: Java, Spring Boot, Spring Data JPA, PostgreSQL JDBC Driver, Maven Wrapper (`mvnw.cmd`)
- **Database**: PostgreSQL (`smog_db`)
- **External Data Source**: [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api)
- **Frontend**: React, TypeScript, Vite, Tailwind CSS (`frontend/`)

## Project Structure

- `src/main/java/com/smogmonitor/smog_monitoring/`
  - `entity/` — `AirQualityReading`, `Area`, `Alert`, `AlertRule`
  - `repository/` — Spring Data JPA repositories
  - `service/OpenMeteoService.java` — Fetches hourly US AQI, PM2.5, and PM10 from Open-Meteo and saves readings to PostgreSQL
  - `controller/` — `AirQualityController`, `DatabaseStatusController`
  - `config/CorsConfig.java` — CORS configuration for local frontend dev servers
- `src/main/java/com/TestController.java` — Health check endpoint (`GET /api/test`)
- `src/main/resources/application.properties` — PostgreSQL and Open-Meteo location configuration
- `frontend/` — React + Vite + Tailwind CSS dashboard (`Dashboard`, `Areas`, `Alerts`, `Historical Trends`, `Administration`)

## Prerequisites

- Java 21+
- Node.js LTS (v22+)
- PostgreSQL running on `localhost:5432` with database `smog_db` and user `smog_app`

## Setup & Running Locally

### 1. Start the Spring Boot Backend

Set your PostgreSQL password in the `DB_PASSWORD` environment variable, then run the backend:

```powershell
$env:DB_PASSWORD = "<your_smog_app_password>"
.\mvnw.cmd spring-boot:run
```

The API will be available at `http://localhost:8080`.

### 2. Start the React Frontend

```powershell
cd frontend
npm install
npm run dev
```

The dashboard will be available at `http://localhost:5173`. Requests to `/api/*` are proxied to `http://127.0.0.1:8080` via `frontend/vite.config.ts`.

## Key API Endpoints

- `GET /api/test` — Returns `"Smog Monitoring API is working!"`
- `GET /api/database/status` — Checks PostgreSQL `smog_db` connectivity and stored reading count
- `GET /api/air-quality/current` — Returns the latest reading (fetches fresh data from Open-Meteo if empty or older than 60 minutes)
- `GET /api/air-quality/refresh` — Force-fetches a new reading from Open-Meteo and saves it to `smog_db`
- `GET /api/air-quality/history` — Returns up to the latest 48 stored readings

## Configuration

Default location and datasource settings are defined in `src/main/resources/application.properties`:

- `spring.datasource.url=jdbc:postgresql://localhost:5432/smog_db`
- `spring.datasource.username=smog_app`
- `spring.datasource.password=${DB_PASSWORD}`
- `openmeteo.location.name` (default: `Lahore`)
- `openmeteo.location.latitude` / `openmeteo.location.longitude`
