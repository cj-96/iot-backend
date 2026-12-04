# iot-backend

NestJS monorepo for the MQTT → Kafka → MongoDB → Redis pipeline described in
[docs/project.md](docs/project.md). Phase 0 brings up the brokers and three bootable Nest apps with health endpoints.

## Prerequisites

- Node.js 22+
- Docker with Compose

## Setup

```bash
npm install
cp .env.example .env
docker compose up -d
docker compose ps   # all services should be Up
```

`docker-compose.yml` runs EMQX (MQTT `:1883`, dashboard `:18083`), Kafka in KRaft mode (`:9092`), Kafka UI (`:8081`), Redis (`:6379`) and MongoDB (`:27017`).

## Run the apps

Each app is a separate process; run these in separate terminals:

```bash
npm run start:dev:api        # http://localhost:3000/health
npm run start:dev:ingestor   # http://localhost:3001/health
npm run start:dev:processor  # http://localhost:3002/health
```

`npm start` and `npm run start:dev` start the API only. Ports come from `PORT`, `INGESTOR_PORT` and `PROCESSOR_PORT` in `.env`.

## Phase 1: MQTT ingestion

With EMQX running, start the ingestor and the device simulator in separate terminals:

```bash
npm run start:dev:ingestor
npm run simulate -- --devices 100
```

The simulator publishes temperature/humidity readings to `devices/{id}/telemetry` every 2 seconds. The ingestor logs each valid reading with its device ID and warns on malformed ones. Pass `--qos 1` to publish at QoS 1; duplicates are not guaranteed on a local broker — see [docs/phase-01-notes.md](docs/phase-01-notes.md) for the break-it checklist and how duplicates were observed.

## Build and test

```bash
npm run build      # builds all apps into dist/apps/
npm test           # unit tests
npm run test:e2e   # health endpoint e2e tests
```

## Configuration

Copy `.env.example` to `.env`. At startup the apps require `KAFKA_BROKERS`, `MQTT_URL`, `REDIS_URL` and `MONGO_URI`; a missing value fails fast with a clear error. The validation lives in `libs/common/src/config/validation.ts`.

## Layout

- `apps/api`, `apps/ingestor`, `apps/processor` — Nest applications
- `libs/common` — shared constants and validated configuration

## Roadmap

See [docs/project.md](docs/project.md) for Phases 0–10.
