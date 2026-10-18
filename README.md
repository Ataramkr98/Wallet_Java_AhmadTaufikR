# PayWave — Digital Wallet (Spring Boot + Expo)

Peer-to-peer wallet: register with phone + PIN, top-up (mocked), transfer with PIN confirm, ledger-backed history.

Inspired by GoPay / ShopeePay / OVO. MVP focuses on the core flows that drive 80% of wallet usage: onboarding, top-up, P2P transfer, and transparent history. Built as a portfolio-grade fintech slice: stateless JWT backend, double-entry ledger, atomic transfers, and an Expo Router mobile + web app with offline Mock mode and Live API mode.

## Problem

Bank transfers are slow and fee-confusing, cash is untrackable, and top-up flows in existing wallets are clunky. PayWave makes money movement instant, transparent, and effortless: phone-number transfers in under 2 seconds, every balance change traceable via a ledger, and registration-to-first-transaction in under 3 minutes (see `PRD.md` §1–2).

## Features

- **Auth:** register (phone + name + 6-digit PIN), login, JWT access (15 min) + rotating refresh (7 days), logout, change PIN, rate-limited login (5/min).
- **Wallet:** one wallet per user, `BigDecimal` balance, double-entry `ledger_entries` audit trail, pessimistic locking with deterministic lock order.
- **Top-up:** mocked provider, preset amounts (10k / 50k / 100k / 500k / custom), idempotency key, balance moves on `COMPLETED` only.
- **Transfer:** by phone number, PIN confirm, atomic debit + credit, self-transfer and over-balance rejected (`SELF_TRANSFER` / `INSUFFICIENT_BALANCE`), note up to 100 chars.
- **History:** paginated newest-first, filters (topup / transfer-in / transfer-out), search by name / phone / reference / note, receipt detail.
- **Profile & more:** view/edit name + avatar, in-app notifications, personal receive-QR, themed 404, Lucide-only icons.
- **Frontend dual-mode:** Offline Persistent Mock Mode (instant standalone demo) ↔ Live Spring Boot API toggle in Profile.

## Stack

Backend: Java 21, Spring Boot 3.4.1, JPA, Security+JWT, Flyway, H2/Postgres.
Frontend: Expo 52, Router v4, TS 5.3, Zustand v5, Axios, Lucide.

| Layer | Technology |
|---|---|
| Backend | Java 21, Spring Boot 3.4.1, Spring Web / Data JPA / Security, JJWT, Flyway, H2 (default) / PostgreSQL 15+ |
| Frontend | Expo SDK 52, React Native 0.76.7, Expo Router v4, TypeScript 5.3 Strict, Zustand v5, Axios 1.7.9, Lucide React Native |
| Money | `BigDecimal` only, double-entry ledger, `SELECT ... FOR UPDATE`, idempotency keys |
| Docs / Ops | OpenAPI (springdoc) + Swagger UI, Docker Compose (db-only), `.env.example` files |

## Architecture

```
Expo Router (app/) -> Zustand (authStore/walletStore) -> api/* (axios client + mockService)
  -> Spring Boot /v1 (/auth,/users,/wallets,/transactions,/notifications)
  -> JPA/Hibernate -> H2 (default) / Postgres (profile)
```

API shape is consistent: `{success, data, message, timestamp}`, paginated `{items, page, size, totalElements, totalPages}`. All endpoints except `/auth/register`, `/auth/login`, `/auth/refresh` require `Authorization: Bearer <access_token>`. See `PRD.md` §5–7.

## Demo accounts (PIN 123456)

| Name | Phone | Balance |
|---|---|---|
| Rina Wulandari | +6281234567890 | Rp 1.250.000 |
| Budi Santoso | +6281987654321 | Rp 3.400.000 |
| Siti Rahma | +6285551234567 | Rp 750.000 |
| Andi Saputra | +6289876543210 | Rp 500.000 |

All four use PIN `123456`. Seeded by `backend/.../config/DataSeeder.java` on first run (mirrors `frontend/src/api/mockService.ts` `INITIAL_DATABASE`). Local phone formats (`08xx`) are accepted and normalized to `+62...`.

## Quickstart Mock (no backend)

```bash
cd frontend
npm install
npm run web
```

Then: on the login screen tap the **Rina** chip under "Akun Demo Cepat" — instant login, balance Rp 1.250.000. Try Transfer → pick Budi → Rp 50.000 → PIN `123456` → receipt.

## Quickstart Live

Backend (default H2 file, no Docker needed):

```bash
cd backend
.\mvnw.cmd spring-boot:run
# server http://localhost:8080/v1
```

Frontend pointed at Live API (new terminal):

```bash
cd ../frontend
$env:EXPO_PUBLIC_API_URL="http://localhost:8080/v1"
npm run web
# Profile -> disable Mock Mode -> login Rina / 123456
```

With Postgres (optional):

```bash
docker compose up -d db
cd backend
.\mvnw.cmd spring-boot:run --spring.profiles.active=postgres
# server http://localhost:8080/v1
```

Smoke test:

```bash
curl -X POST http://localhost:8080/v1/auth/login -H "Content-Type: application/json" -d '{"phone":"+6281234567890","pin":"123456"}'
```

Swagger UI (dev): `http://localhost:8080/v1/swagger-ui.html` · OpenAPI JSON: `http://localhost:8080/v1/v3/api-docs`.

## Environment

| Variable | Where | Default | Purpose |
|---|---|---|---|
| `JWT_SECRET` | backend | demo key in `application.yml` | JWT signing secret (min 32 chars in production) |
| `CORS_ALLOWED_ORIGINS` | backend | `*` | Comma-separated allowed origins (e.g. `http://localhost:8081,http://localhost:19006`) |
| `DB_HOST` | backend (postgres profile) | `localhost` | Postgres host |
| `DB_PORT` | backend (postgres profile) | `5432` | Postgres port |
| `DB_NAME` | backend (postgres profile) | `paywave` | Postgres database |
| `DB_USER` | backend (postgres profile) | `postgres` | Postgres user |
| `DB_PASSWORD` | backend (postgres profile) | `postgres` | Postgres password |
| `EXPO_PUBLIC_API_URL` | frontend | Mock mode (no URL needed) | Live API base URL, e.g. `http://localhost:8080/v1` |

See `backend/.env.example` for placeholders. Never commit real secrets — only placeholders are checked in. Reset demo data: stop server, delete `backend/data/`, restart.

## Docs

- PRD.md
- backend/README.md
- frontend/README.md
- docs/superpowers/specs/2026-10-06-paywave-portfolio-hardening-design.md

## Screenshots

See `docs/screenshots/README.md` for the capture guide (Expo web at 1440px + 390px: login, home, transfer + PIN, history, profile).

Planned files (not yet captured):

- `docs/screenshots/01-login.png` — login with demo chips
- `docs/screenshots/02-home.png` — balance card
- `docs/screenshots/03-transfer.png` — transfer confirm + PIN
- `docs/screenshots/04-history.png` — history filter/search
- `docs/screenshots/05-profile.png` — profile with Mock toggle

## Deployment checklist

- [ ] Set `JWT_SECRET` (≥ 32 random chars) via environment — never use the demo default.
- [ ] Set `CORS_ALLOWED_ORIGINS` to the real web/app origin(s) — no wildcard.
- [ ] Provision PostgreSQL 15+, set `DB_HOST/DB_PORT/DB_NAME/DB_USER/DB_PASSWORD`, run with `--spring.profiles.active=postgres`.
- [ ] Flyway migrations run on boot (`V1__init.sql`); verify tables `users, wallets, transactions, ledger_entries, refresh_tokens`.
- [ ] Serve backend behind HTTPS (terminate at load balancer); frontend `EXPO_PUBLIC_API_URL` uses `https://.../v1`.
- [ ] Verify: login → `GET /wallets/me` → transfer Rp 25.000 → `INSUFFICIENT_BALANCE` on overdraft → `SELF_TRANSFER` on self-send → history paginates newest-first.
