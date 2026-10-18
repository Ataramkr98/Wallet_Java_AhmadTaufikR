# PayWave Portfolio Hardening — Design Spec

**Date:** 2026-10-06
**Status:** Approved (Sections 1-5 approved in chat)
**Scope:** Architectural polish, hardening only. No new product subsystems.
**Intent:** Full production polish. Deep fixes allowed. Keep Mock + Live dual-mode.

## 1. Shared Understanding

- **Outcome:** `wallet-app` (PayWave) looks intentional, professional, complete for public portfolio.
- **Users:** Recruiter / reviewer opening GitHub, running demo via Expo web or mobile, possibly running Spring Boot locally.
- **Success:** Every page functional, responsive, consistent; every button works; backend error shape consistent; demo accounts work offline (Mock) and via Live API; root README + Docker + env examples allow 5-min run; `mvn test` + `tsc --noEmit` green.
- **Constraints:** Preserve existing architecture. Improve before replacing. No TODOs, no fake buttons, no placeholder content. No QR-pay / bills / FX (PRD out-of-scope, YAGNI).

## 2. Project Context (verified by reading code)

Backend (`backend/src/main/java/com/portofolioahmadtr/wallet_app`):
- Auth: `AuthController`, `AuthService` (register/login/refresh/logout/change-pin), `JwtTokenProvider`, `JwtAuthFilter`, `RefreshToken`, `TokenService`. Rate-limit already present in `AuthService.enforceRateLimit` (5/min in-memory).
- Wallet: `WalletController`, `WalletService.topUp/transfer` with `@Transactional`, `lockByUserId` pessimistic lock, idempotency key, `BigDecimal`, ledger entries.
- Transaction: `TransactionController`, `TransactionService.listMyTransactions/getMyTransaction` with JPA Specification, filters ALL/TOPUP/TRANSFER_IN/TRANSFER_OUT, search.
- User, Notification, `DataSeeder` (Rina/Budi/Siti/Andi, PIN 123456), `SecurityConfig` (JWT, CORS `*`), `application.yml` (H2 file default, postgres profile), `V1__init.sql`, `TransferServiceTests`.
- Gaps verified: no OpenAPI/springdoc; CORS open; transfer locks sender-then-receiver (not id-ordered, deadlock risk vs PRD §11).

Frontend (`frontend/app`, `frontend/src`):
- Router: `_layout`, `index` splash, `(auth)/login,register`, `(tabs)/home,transfer,topup,history,profile`, `modal/qr-receive,notifications`. No `+not-found.tsx`.
- API: `client.ts` (axios + refresh rotation, `applyApiBaseUrl`), `auth/wallet/transaction.ts`, `mockService.ts` (persistent mock DB, demo personas).
- Store: `authStore`, `walletStore` (mock toggle, baseUrl, pagination, filters).
- Theme: `colors.ts` (primary #0066FF, bg #F8FAFC, etc.), `typography.ts`. Lucide icons, but emoji-as-icons present in `home.tsx` greeting and `mockService.ts` notification titles.
- Gaps: missing 404, emoji icons, ID/EN mix in error fallbacks.

Docs: `PRD.md`, `backend/README.md`, `frontend/README.md` exist. Missing: root `README.md`, `docker-compose.yml`, `.env.example`s, `docs/screenshots/`.

## 3. Architecture (preserved)

```
Expo Router (app/) -> Zustand (authStore/walletStore) -> api/* (axios client + mockService)
  -> Spring Boot /v1 (/auth,/users,/wallets,/transactions,/notifications)
  -> JPA/Hibernate -> H2 (default) / Postgres (profile)
```

No package moves. No API shape change (`{success,data,message,timestamp}` + paginated `{items,page,size,totalElements,totalPages}`).

## 4. Backend Changes

1. **Lock ordering:** In `WalletService.transfer`, acquire both wallet locks in deterministic `userId` order (lowest first), then validate balance. Keeps atomicity, fixes deadlock risk. No schema change.
2. **Rate-limit:** Already implemented — verify + add test note. No new dependency.
3. **CORS:** Add `app.cors.allowed-origins` to `application.yml`, wire into `SecurityConfig.corsConfigurationSource`. Default `*` for local dev, override via env in prod. Small, safe.
4. **OpenAPI:** Add `springdoc-openapi-starter-webmvc-ui` + `config/OpenApiConfig.java`. Docs only.
5. **Errors:** Keep `ApiResponse` + `ApiExceptions` codes (`VALIDATION_ERROR,UNAUTHORIZED,INVALID_CREDENTIALS,DUPLICATE_PHONE,INSUFFICIENT_BALANCE,SELF_TRANSFER,RATE_LIMITED`). No breaking change.

Out: no new endpoints, no migration V2 needed.

## 5. Frontend Changes

1. **Design system:** Keep `Colors` + `Typography` values. No rebrand. Ensure all screens use tokens (already do).
2. **Icons:** Lucide-only. Remove `👋` from `home.tsx:131`, remove `🎉💳🚀💰` from `mockService.ts` notification titles. Keep meaning via text.
3. **Language:** ID primary. Keep backend `error.message` passthrough; fallback strings in ID.
4. **Missing page:** Add `app/+not-found.tsx` with back-to-home, themed Card + Button. Verify loading (`Skeleton`), empty (`Belum Ada Transaksi`), error (Toast) states remain.
5. **No new features.** Verify `tsc --noEmit` + Expo web boot.

## 6. Portfolio / Demo

1. Root `README.md`: intro, problem, features, stack table, architecture snippet, demo table (Rina +6281234567890 / Budi +6281987654321 / Siti +6285551234567 / Andi +6289876543210, PIN 123456), quickstart mock + live, env table, screenshots, deployment checklist.
2. `docker-compose.yml` (postgres + backend + frontend web stub) + `backend/.env.example` (`JWT_SECRET,DB_HOST,DB_PORT,DB_NAME,DB_USER,DB_PASSWORD`) + frontend `EXPO_PUBLIC_API_URL` doc. No secrets.
3. Demo data: reuse `DataSeeder` + `INITIAL_DATABASE`. Totals computed from real txs. No fake stats.
4. `docs/screenshots/` + capture guide (1440 + 390).

## 7. Data Flow / Error Handling

- Auth: login/register -> tokens in SecureStore/AsyncStorage -> `Authorization: Bearer` -> 401 triggers refresh rotation -> retry queue.
- Money: `topup/transfer` with idempotency key -> ledger append -> wallet cache update -> notifications -> store refresh.
- Errors: backend `ApiResponse.error` -> axios `error.response.data.error.message` -> Toast inline. Forms inline errors, destructive transfer requires PIN confirm.

## 8. Verification

- Backend: `./mvnw test` (TransferServiceTests green: transfer/self-transfer/insufficient/PIN/receiver). Curl: login, `GET /wallets/me`, transfer 25000, insufficient 422, self 422.
- Frontend: `npm run typecheck`, `npm run web` smoke: login chip Rina -> home balance -> transfer Budi 50k PIN 123456 -> receipt -> history filter/search -> profile edit/PIN -> mock/live toggle.
- Quality gates: no TODO, no `console.log` besides init, `git status` shows only intended files.

## 9. Risks

- Lock-order edit touches money path — mitigated by existing tests + transactional review.
- CORS tightening could break Expo web — mitigated by keeping `*` default locally, env-only restriction.
- Emoji removal is text-only, safe.

## 10. Execution Note

Next: invoke `writing-plans` to break into implementable tasks. Implementation via TDD where logic changes (lock order), read-only verification elsewhere.
