# Product Requirements Document
# PayWave — Digital Wallet App

**Version:** 1.0 (MVP)
**Date:** August 2026
**Author:** Mavis (Product Analyst)
**Status:** Ready for Development

---

## 1. Executive Summary

PayWave is a peer-to-peer digital wallet application that enables users to send, receive, and manage money through their mobile devices. Inspired by leading Southeast Asian wallets (GoPay, ShopeePay, OVO), PayWave's MVP focuses on the core financial flows that drive 80% of wallet usage: peer transfers, top-ups, payments, and transaction transparency.

### 1.1 Product Vision
> Become the most trusted everyday wallet by making money movement instant, transparent, and effortless.

### 1.2 Goals (MVP)
| Goal | Success Metric |
|------|----------------|
| Enable instant P2P transfers | Transfer completes in < 2 seconds |
| Provide a transparent transaction history | Every balance change has a traceable entry |
| Onboard users with minimal friction | Registration to first transaction in < 3 minutes |
| Demo a portfolio-grade fintech architecture | Clean separation, JWT security, ACID transactions |

### 1.3 Out of Scope (MVP)
The following are **explicitly excluded** from MVP to keep the scope shippable:
- Real bank integration / payment gateway (use mocked provider)
- KYC document verification (basic phone-based registration only)
- Merchant QR payments (architecture supports it, UI not built)
- Bill payments, investment, insurance products
- Web dashboard (mobile only)
- Multi-currency / FX
- Loyalty / rewards / cashback

---

## 2. Target Users & Use Cases

### 2.1 Primary Personas

**Persona A: "Rina" — Active Sender (25-34)**
- Urban professional, sends money to family/friends weekly
- Cares about speed and receipt clarity
- Pain point: bank transfers are slow, fees are confusing

**Persona B: "Budi" — Small Merchant / Receiver (30-45)**
- Receives payments from customers, needs to track income
- Cares about transaction history and balance accuracy
- Pain point: cash is untrackable, e-wallets have hidden fees

**Persona C: "Siti" — Casual User (18-24)**
- Student, splits bills with friends, online shopping
- Cares about UX and notifications
- Pain point: top-up flows are clunky in other apps

### 2.2 Core Use Cases (MVP)
1. **Register & onboard** — phone + PIN setup
2. **Top up wallet** from a (mocked) source of funds
3. **Send money** to another user by phone number
4. **Receive money** from another user (passive)
5. **View balance & transaction history**
6. **View transaction detail** with receipt
7. **Set / change transaction PIN**
8. **Update profile** (name, avatar, phone)

---

## 3. Functional Requirements

### 3.1 Authentication & User Management

| ID | Requirement | Priority |
|----|-------------|----------|
| F-AUTH-01 | User registers with phone number, full name, and 6-digit PIN | P0 |
| F-AUTH-02 | Phone number must be unique and valid format (E.164 or local) | P0 |
| F-AUTH-03 | User logs in with phone + PIN, receives JWT (access + refresh) | P0 |
| F-AUTH-04 | Refresh token rotation on every refresh | P0 |
| F-AUTH-05 | User can change PIN (requires current PIN) | P1 |
| F-AUTH-06 | User can logout (invalidates refresh token) | P0 |
| F-AUTH-07 | Failed login attempts are rate-limited (5/min) | P0 |

### 3.2 Wallet & Balance

| ID | Requirement | Priority |
|----|-------------|----------|
| F-WAL-01 | Every user has exactly one wallet created at registration | P0 |
| F-WAL-02 | Wallet has a balance field (DECIMAL, never negative for normal users) | P0 |
| F-WAL-03 | Balance changes are append-only via ledger entries (double-entry style) | P0 |
| F-WAL-04 | User can view current balance (single source of truth from `wallets` table) | P0 |

### 3.3 Top-Up

| ID | Requirement | Priority |
|----|-------------|----------|
| F-TOP-01 | User can top up using a (mocked) payment method | P0 |
| F-TOP-02 | Top-up creates a PENDING transaction, then COMPLETED on success | P0 |
| F-TOP-03 | Wallet balance increases on COMPLETED status only | P0 |
| F-TOP-04 | User can choose preset amounts (10k, 50k, 100k, 500k, custom) | P1 |
| F-TOP-05 | Failed top-up does not change balance | P0 |

### 3.4 Peer-to-Peer Transfer

| ID | Requirement | Priority |
|----|-------------|----------|
| F-TRF-01 | User can transfer to another user by phone number | P0 |
| F-TRF-02 | User must enter transaction PIN to confirm | P0 |
| F-TRF-03 | Transfer is atomic — both debit and credit succeed or both fail | P0 |
| F-TRF-04 | Sender cannot transfer to themselves | P0 |
| F-TRF-05 | Sender cannot transfer more than their balance | P0 |
| F-TRF-06 | Sender can attach a note (max 100 chars) | P1 |
| F-TRF-07 | Transfer creates entries in both users' transaction history | P0 |
| F-TRF-08 | Recipient receives an in-app notification | P1 |

### 3.5 Transaction History

| ID | Requirement | Priority |
|----|-------------|----------|
| F-HIS-01 | User can view paginated transaction history (newest first) | P0 |
| F-HIS-02 | Each entry shows: type, amount, counterparty, date, status, note | P0 |
| F-HIS-03 | User can filter by type (topup, transfer-in, transfer-out) | P1 |
| F-HIS-04 | User can view transaction detail screen | P0 |
| F-HIS-05 | Transaction reference ID is unique and human-readable | P1 |

### 3.6 Profile

| ID | Requirement | Priority |
|----|-------------|----------|
| F-PRF-01 | User can view profile (name, phone, avatar URL, join date) | P0 |
| F-PRF-02 | User can edit name and avatar URL | P1 |
| F-PRF-03 | Phone number is not editable (security) | P0 |

---

## 4. Non-Functional Requirements

### 4.1 Security
- All passwords / PINs are stored as **bcrypt** hashes (cost factor 10–12)
- All API endpoints (except `/auth/*`) require a valid JWT
- JWT access token expiry: 15 minutes
- JWT refresh token expiry: 7 days, rotated on use
- Transaction PIN is never returned in API responses
- SQL injection prevented by **JPA parameterized queries** (no raw SQL with concatenation)
- Rate limiting on auth endpoints (Bucket4j or simple in-memory)
- HTTPS enforced in production (terminated at load balancer)
- CORS configured for the mobile app's origin only
- Sensitive config (DB password, JWT secret) in environment variables

### 4.2 Performance
- API p95 latency: < 300ms for read endpoints
- Transfer API: < 1s end-to-end (including DB transaction)
- Transaction history list query: < 500ms for first 50 records
- Frontend cold start: < 3s on mid-range Android

### 4.3 Reliability
- All monetary operations wrapped in `@Transactional` with proper isolation
- Use of `SELECT ... FOR UPDATE` (or optimistic locking) for balance updates
- Idempotency keys on top-up and transfer (prevent double-submission)
- Database backups (out of MVP scope but architecture should not prevent it)

### 4.4 Scalability (Architecture-level, not MVP-runtime)
- Stateless backend (horizontal scale-friendly)
- Connection pooling (HikariCP default)
- Indexes on: `users.phone`, `transactions.sender_id`, `transactions.receiver_id`, `transactions.created_at`
- Caching-ready: `Wallet` lookup can move to Redis later
- Async-ready: notification dispatch via Spring's `@Async` / event publisher

### 4.5 Observability
- Structured logging (JSON) with correlation ID per request
- Spring Actuator endpoints enabled (`/actuator/health`, `/actuator/info`)
- Error responses follow a consistent shape (see §7.3)

### 4.6 Usability
- Mobile UI follows Material Design 3 (Android) / iOS Human Interface Guidelines
- Currency displayed with proper locale formatting (IDR: `Rp 50.000`)
- All destructive actions (transfer) require explicit confirmation
- Empty states have helpful prompts
- Form errors shown inline, not as alerts

---

## 5. Technical Architecture

### 5.1 High-Level Diagram

```
┌─────────────────────┐       HTTPS/JSON        ┌──────────────────────┐
│  Expo React Native  │ ◄──────────────────────► │   Spring Boot API    │
│   (Mobile App)      │                          │   (Java 17+)         │
│                     │                          │                      │
│  - Expo Router      │                          │  - REST Controllers  │
│  - Zustand state    │                          │  - JWT Security      │
│  - Axios / fetch    │                          │  - JPA / Hibernate   │
│  - NativeWind       │                          │  - Bean Validation   │
└─────────────────────┘                          └──────────┬───────────┘
                                                            │ JDBC
                                                            ▼
                                                 ┌──────────────────────┐
                                                 │   PostgreSQL 15+     │
                                                 │                      │
                                                 │  - users             │
                                                 │  - wallets           │
                                                 │  - transactions      │
                                                 │  - ledger_entries    │
                                                 │  - refresh_tokens    │
                                                 └──────────────────────┘
```

### 5.2 Technology Stack

**Backend**
- Java 17
- Spring Boot 3.2.x
- Spring Web (REST)
- Spring Data JPA (Hibernate 6)
- Spring Security (JWT via `io.jsonwebtoken:jjwt`)
- Spring Validation
- PostgreSQL JDBC Driver
- Flyway (DB migrations)
- Lombok
- MapStruct (DTO mapping) — optional
- JUnit 5 + Mockito (tests)
- Testcontainers (integration tests)

**Frontend**
- Expo SDK 51+
- React Native 0.74+
- Expo Router (file-based navigation)
- TypeScript
- Zustand (state management) + persist middleware
- Axios (HTTP) with interceptors
- React Hook Form + Zod (form validation)
- NativeWind v4 (Tailwind for RN) **or** React Native Paper
- Expo SecureStore (token storage)
- Expo Notifications (push, P1)
- React Native Reanimated (animations)

**Database**
- PostgreSQL 15+
- Flyway-managed migrations in `src/main/resources/db/migration`

**DevOps (portable)**
- Docker + Docker Compose for local dev
- GitHub Actions CI (optional)

### 5.3 Package Structure (Backend)

```
com.paywave
├── PayWaveApplication.java
├── config/
│   ├── SecurityConfig.java
│   ├── JwtConfig.java
│   ├── CorsConfig.java
│   └── OpenApiConfig.java
├── auth/
│   ├── controller/AuthController.java
│   ├── service/AuthService.java
│   ├── dto/ (LoginRequest, RegisterRequest, TokenResponse, RefreshRequest)
│   └── security/ (JwtTokenProvider, JwtAuthFilter, CustomUserDetailsService)
├── user/
│   ├── entity/User.java
│   ├── repository/UserRepository.java
│   ├── service/UserService.java
│   └── controller/UserController.java
├── wallet/
│   ├── entity/Wallet.java
│   ├── repository/WalletRepository.java
│   ├── service/WalletService.java
│   └── controller/WalletController.java
├── transaction/
│   ├── entity/Transaction.java
│   ├── entity/LedgerEntry.java
│   ├── entity/TransactionType.java (enum: TOPUP, TRANSFER)
│   ├── entity/TransactionStatus.java (enum: PENDING, COMPLETED, FAILED)
│   ├── repository/TransactionRepository.java
│   ├── repository/LedgerEntryRepository.java
│   ├── service/TransactionService.java
│   ├── service/TransferService.java
│   ├── service/TopupService.java
│   └── controller/TransactionController.java
├── common/
│   ├── exception/ (GlobalExceptionHandler, ApiException, NotFoundException, etc.)
│   ├── response/ (ApiResponse<T>, PageResponse<T>)
│   └── util/
└── notification/
    └── service/NotificationService.java
```

### 5.4 Frontend Structure (Expo)

```
paywave-app/
├── app/                      # Expo Router
│   ├── _layout.tsx           # Root layout (auth gate)
│   ├── index.tsx             # Splash / redirect
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   └── register.tsx
│   └── (tabs)/
│       ├── _layout.tsx       # Tab bar
│       ├── home.tsx          # Balance + quick actions
│       ├── history.tsx       # Transaction list
│       ├── topup.tsx
│       ├── transfer.tsx
│       └── profile.tsx
├── src/
│   ├── api/
│   │   ├── client.ts         # Axios instance
│   │   ├── auth.ts
│   │   ├── wallet.ts
│   │   └── transaction.ts
│   ├── store/
│   │   ├── authStore.ts      # Zustand
│   │   └── walletStore.ts
│   ├── components/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── BalanceCard.tsx
│   │   ├── TransactionItem.tsx
│   │   └── PinPad.tsx
│   ├── theme/
│   │   └── colors.ts
│   ├── types/
│   │   └── api.ts
│   └── utils/
│       ├── format.ts         # currency, date
│       └── storage.ts        # SecureStore wrappers
├── app.json
├── package.json
└── tsconfig.json
```

---

## 6. Database Design

### 6.1 ER Diagram (textual)

```
┌──────────────┐         ┌──────────────┐
│    users     │ 1────1  │   wallets    │
│──────────────│         │──────────────│
│ id (PK)      │         │ id (PK)      │
│ phone (UQ)   │         │ user_id (FK) │
│ full_name    │         │ balance      │
│ pin_hash     │         │ currency     │
│ avatar_url   │         │ version      │
│ created_at   │         │ updated_at   │
│ updated_at   │         └──────────────┘
└──────────────┘                │
       │                        │ 1
       │ 1                      │
       │                        │
       │                        │ N
       │                  ┌─────▼─────────────┐
       │                  │   transactions    │
       │ 1                │───────────────────│
       ├─────────────────►│ id (PK)          │
       │  (sender)        │ reference (UQ)   │
       │                  │ type             │
       │ 1                │ status           │
       ├─────────────────►│ sender_id (FK)   │
       │  (receiver)      │ receiver_id (FK) │
       │                  │ amount           │
       │                  │ note             │
       │                  │ created_at       │
       │                  │ completed_at     │
       │                  └──────────────────┘
       │                            │ 1
       │                            │
       │                            │ N
       │                  ┌─────────▼─────────┐
       │                  │  ledger_entries   │
       │                  │───────────────────│
       │                  │ id (PK)           │
       │                  │ transaction_id    │
       │                  │ wallet_id (FK)    │
       │                  │ direction         │
       │                  │   (DEBIT/CREDIT)  │
       │                  │ amount            │
       │                  │ balance_after     │
       │                  │ created_at        │
       │                  └───────────────────┘
       │ 1
       └──────────────────► refresh_tokens
                           │───────────────────│
                           │ id (PK)           │
                           │ user_id (FK)      │
                           │ token_hash (UQ)   │
                           │ expires_at        │
                           │ revoked           │
                           │ created_at        │
                           └───────────────────┘
```

### 6.2 Why a Ledger?

Money should never be "subtracted" from a column. The `wallets.balance` is a **cached current value**; the source of truth is the sum of `ledger_entries`. This gives us:
- Full audit trail
- Easy reconciliation
- Ability to debug disputes ("what was the balance at time T?")
- Safe concurrency with optimistic locking (`wallets.version`)

### 6.3 Indexes
- `users(phone)` UNIQUE
- `wallets(user_id)` UNIQUE
- `transactions(reference)` UNIQUE
- `transactions(sender_id, created_at DESC)` — sender's history
- `transactions(receiver_id, created_at DESC)` — receiver's history
- `ledger_entries(wallet_id, created_at DESC)` — wallet's history
- `refresh_tokens(token_hash)` UNIQUE

---

## 7. API Design

### 7.1 Conventions
- Base URL: `https://api.paywave.app/v1`
- Content-Type: `application/json`
- Auth header: `Authorization: Bearer <access_token>`
- All IDs are UUIDs (server-generated)
- Timestamps in ISO 8601 UTC

### 7.2 Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | — | Register new user |
| POST | `/auth/login` | — | Login with phone + PIN |
| POST | `/auth/refresh` | — | Refresh access token |
| POST | `/auth/logout` | ✅ | Invalidate refresh token |
| POST | `/auth/change-pin` | ✅ | Change transaction PIN |
| GET | `/users/me` | ✅ | Get current user profile |
| PATCH | `/users/me` | ✅ | Update profile (name, avatar) |
| GET | `/wallets/me` | ✅ | Get my wallet + balance |
| POST | `/wallets/topup` | ✅ | Initiate top-up |
| POST | `/wallets/transfer` | ✅ | Send money to another user |
| GET | `/transactions` | ✅ | List my transactions (paginated) |
| GET | `/transactions/{id}` | ✅ | Get transaction detail |

### 7.3 Response Shape (Consistent)

**Success:**
```json
{
  "success": true,
  "data": { ... },
  "message": "OK",
  "timestamp": "2026-08-23T10:00:00Z"
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Your balance is not enough for this transfer",
    "details": null
  },
  "timestamp": "2026-08-23T10:00:00Z"
}
```

**Paginated:**
```json
{
  "success": true,
  "data": {
    "items": [ ... ],
    "page": 0,
    "size": 20,
    "totalElements": 142,
    "totalPages": 8
  }
}
```

### 7.4 Error Codes

| HTTP | Code | When |
|------|------|------|
| 400 | `VALIDATION_ERROR` | Request body fails validation |
| 401 | `UNAUTHORIZED` | Missing / invalid / expired token |
| 401 | `INVALID_CREDENTIALS` | Wrong PIN |
| 403 | `FORBIDDEN` | Authenticated but not allowed |
| 404 | `NOT_FOUND` | Resource doesn't exist |
| 409 | `DUPLICATE_PHONE` | Phone already registered |
| 422 | `INSUFFICIENT_BALANCE` | Not enough to transfer |
| 422 | `SELF_TRANSFER` | Sender == receiver |
| 429 | `RATE_LIMITED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Unexpected server error |

### 7.5 Sample Payloads

**POST /auth/register**
```json
{
  "phone": "+6281234567890",
  "fullName": "Rina Wulandari",
  "pin": "123456"
}
```
→
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "phone": "+6281234567890", "fullName": "Rina Wulandari" },
    "tokens": {
      "accessToken": "eyJ...",
      "refreshToken": "dGhpcyBpcyBhIHJlZnJlc2g...",
      "expiresIn": 900
    }
  }
}
```

**POST /wallets/transfer**
```json
{
  "receiverPhone": "+6289876543210",
  "amount": 50000,
  "note": "Lunch yesterday",
  "pin": "123456"
}
```
→
```json
{
  "success": true,
  "data": {
    "transactionId": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "reference": "TRF-20260823-A1B2C3",
    "status": "COMPLETED",
    "amount": 50000,
    "senderBalanceAfter": 250000
  }
}
```

---

## 8. User Flows

### 8.1 First-Time User
```
[Splash] → [Onboarding carousel] (skip for MVP) → [Register]
  → enter phone, name, 6-digit PIN (twice) → [Home]
```

### 8.2 Returning User
```
[Splash] → token valid? → [Home]
            token expired? → attempt refresh → success: [Home]
                                          → fail: [Login]
```

### 8.3 Transfer Flow
```
[Home] tap "Send" → [Transfer screen]
  → enter phone → [Confirm contact] (fetch name)
  → enter amount + note → [Confirm screen]
  → enter PIN on PIN pad → submit
       success: [Success sheet] → [Home with new balance]
       fail: error toast, stay on confirm
```

### 8.4 Top-Up Flow
```
[Home] tap "Top Up" → [Top-up screen]
  → pick amount (or custom) → [Confirm + (mocked) payment]
  → success: [Success sheet] → [Home with new balance]
```

---

## 9. Mobile UI Spec (Key Screens)

### 9.1 Design System
- **Primary:** `#0066FF` (PayWave blue)
- **Success / Credit:** `#22C55E`
- **Danger / Debit:** `#EF4444`
- **Background:** `#F7F8FA`
- **Card:** `#FFFFFF`
- **Text primary:** `#0F172A`
- **Text secondary:** `#64748B`
- **Border:** `#E2E8F0`
- **Font scale:** 12 / 14 / 16 / 18 / 22 / 28
- **Spacing:** 4 / 8 / 12 / 16 / 24 / 32
- **Radius:** 8 / 12 / 16 / 24

### 9.2 Screens (Wireframe-level)

**Home (`/(tabs)/home`)**
```
┌────────────────────────────┐
│  PayWave          🔔  👤   │  ← header
├────────────────────────────┤
│ ┌────────────────────────┐ │
│ │  Balance               │ │
│ │  Rp 1.250.000          │ │  ← big number
│ │  [Top Up]  [Send]      │ │  ← CTAs
│ └────────────────────────┘ │
│                            │
│  Recent Transactions       │
│  ─────────────────────     │
│  ↗️  +Rp 100.000   Top Up  │
│      2 min ago             │
│  ↘️  -Rp 50.000    Andi    │
│      Yesterday             │
│  ↗️  +Rp 25.000    Sinta   │
│      2 days ago            │
└────────────────────────────┘
```

**Transfer (`/(tabs)/transfer`)**
```
┌────────────────────────────┐
│  ← Send Money              │
├────────────────────────────┤
│  To (phone)                │
│  [+62 xxx xxx xxx]         │
│                            │
│  Amount                    │
│  [Rp 0]                    │
│  Quick: 10k  50k  100k     │
│                            │
│  Note (optional)           │
│  [____________________]    │
│                            │
│  Fee: Free                 │
│                            │
│  [       Continue       ]  │
└────────────────────────────┘
```

**Confirm + PIN Pad**
```
┌────────────────────────────┐
│  Send Rp 50.000 to         │
│  +62 898-7654-3210         │
│  Andi Saputra              │
│                            │
│  Enter your PIN            │
│  ○ ○ ● ○ ● ○               │
│  ┌─┬─┬─┐                  │
│  │1│2│3│                  │
│  │4│5│6│                  │
│  │7│8│9│                  │
│  │ │0│⌫│                  │
│  └─┴─┴─┘                  │
│  [       Send Now        ] │
└────────────────────────────┘
```

---

## 10. Milestones & Delivery

### Milestone 1 — Foundations (Week 1)
- [x] PRD finalized
- [ ] DB schema + Flyway migrations
- [ ] Spring Boot skeleton (auth, user, wallet)
- [ ] Expo skeleton (router, auth gate, theme)

### Milestone 2 — Auth & Wallet (Week 2)
- [ ] Register, login, refresh
- [ ] JWT security fully wired
- [ ] Wallet balance API
- [ ] Login + Register screens

### Milestone 3 — Money Movement (Week 3)
- [ ] Top-up (mocked) with idempotency
- [ ] Transfer with atomic ledger
- [ ] Top-up + Transfer screens + PIN pad

### Milestone 4 — Polish (Week 4)
- [ ] Transaction history + detail
- [ ] Profile + change PIN
- [ ] Error states, loading skeletons
- [ ] README + Docker Compose + demo video

---

## 11. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Double-spend during concurrent transfer | Med | High | `SELECT FOR UPDATE` on both wallets; lock by user_id; consistent order (lowest id first) |
| PIN brute force | Med | High | Rate-limit `/auth/login`; lock after 10 fails (P2) |
| Lost refresh token = indefinite access | Med | Med | Short access TTL (15m); rotation; revocation list |
| Mobile stored token leaked | Low | High | Use `expo-secure-store` (Keychain / Keystore), not AsyncStorage |
| Decimal precision loss in money | Med | High | Use `BigDecimal` everywhere; never `double` or `float` |
| Race in balance cache vs ledger | Low | Med | `wallets.version` for optimistic lock; reconcile job (out of MVP) |

---

## 12. Acceptance Criteria (MVP Done When…)

1. ✅ A new user can register, log in, and see a zero balance.
2. ✅ User can top up Rp 100.000 (mocked) and balance becomes Rp 100.000.
3. ✅ User A can transfer Rp 25.000 to user B; A's balance drops, B's rises by exactly that amount; both see a transaction entry.
4. ✅ User cannot transfer more than balance (gets `INSUFFICIENT_BALANCE`).
5. ✅ User cannot transfer to themselves.
6. ✅ Transaction history paginates and sorts newest first.
7. ✅ All endpoints (except register/login/refresh) reject unauthenticated requests with 401.
8. ✅ Invalid PIN returns 401 and does not leak whether phone exists.
9. ✅ Money values display with proper currency formatting in the app.
10. ✅ Backend has ≥ 70% test coverage on service layer; transfer service has 100%.

---

**End of PRD — Ready to build. 🚀**
