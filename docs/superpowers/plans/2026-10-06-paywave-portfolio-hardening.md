# PayWave Portfolio Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Harden PayWave into recruiter-ready, deployable portfolio without changing product scope.

**Architecture:** Keep Expo Router + Zustand + Axios + Spring Boot + JPA + H2/Postgres. Fix lock ordering, tighten CORS via env, add OpenAPI docs, Lucide-only icons, missing 404, root README + compose + env examples. No new endpoints, no schema migration.

**Tech Stack:** Java 21, Spring Boot 3.4.1, Spring Data JPA, Spring Security + JJWT 0.12.6, H2 / PostgreSQL 15+, Flyway, Expo SDK 52, React Native 0.76.7, Expo Router v4, TypeScript 5.3 Strict, Zustand v5, Axios 1.7.9, Lucide React Native.

**Spec:** `docs/superpowers/specs/2026-10-06-paywave-portfolio-hardening-design.md`

## Global Constraints

- Preserve existing architecture. Improve before replacing.
- No TODOs, no fake buttons, no placeholder content, no useless features.
- Keep Mock + Live dual-mode (`isMockMode`, `applyApiBaseUrl`).
- Keep API shape `{success,data,message,timestamp}` and paginated `{items,page,size,totalElements,totalPages}`.
- Primary color `#0066FF`, background `#F8FAFC`, text `#0F172A` / `#64748B`, success `#10B981`, danger `#EF4444`. Lucide icons only, no emoji-as-icons.
- Demo PIN is `123456` for Rina/Budi/Siti/Andi. Never commit secrets.
- Money uses `BigDecimal` only, never double/float.

## Review Focus

- Concurrent A->B and B->A transfers must not deadlock; both complete with correct balances.
- Login with wrong PIN returns 401 `INVALID_CREDENTIALS` without leaking phone existence.
- Transfer to self returns 422 `SELF_TRANSFER`; over-balance returns 422 `INSUFFICIENT_BALANCE`.
- Unknown route renders themed 404 with back-to-home, not blank screen.
- Expo web with Live API pointing to unreachable backend shows Toast error, not crash.

---

## File Structure

**Backend modify:**
- `backend/src/main/java/com/portofolioahmadtr/wallet_app/wallet/service/WalletService.java` — deterministic lock ordering in `transfer()`.
- `backend/src/main/resources/application.yml` — add `app.cors.allowed-origins`.
- `backend/src/main/java/com/portofolioahmadtr/wallet_app/config/SecurityConfig.java` — read CORS origins from property.
- `backend/pom.xml` — add springdoc-openapi dependency.

**Backend create:**
- `backend/src/main/java/com/portofolioahmadtr/wallet_app/config/OpenApiConfig.java` — OpenAPI title/version/servers/security.
- `backend/.env.example` — JWT_SECRET, DB_* placeholders.

**Frontend modify:**
- `frontend/app/(tabs)/home.tsx:131` — remove 👋 emoji from greeting.
- `frontend/src/api/mockService.ts:311,469,629,640` — remove 🎉💳🚀💰 emojis from notification titles/messages.

**Frontend create:**
- `frontend/app/+not-found.tsx` — themed 404.

**Portfolio create:**
- `README.md` (repo root) — showcase entry point.
- `docker-compose.yml` (repo root) — postgres + backend + frontend-web.
- `docs/screenshots/README.md` — capture guide.

**Tests:**
- Existing: `backend/src/test/java/com/portofolioahmadtr/wallet_app/TransferServiceTests.java`
- Run: `backend: ./mvnw.cmd test`, `frontend: npm run typecheck`

---

### Task 1: Backend deterministic wallet lock ordering

**Files:**
- Modify: `backend/src/main/java/com/portofolioahmadtr/wallet_app/wallet/service/WalletService.java`
- Test: `backend/src/test/java/com/portofolioahmadtr/wallet_app/TransferServiceTests.java` (existing, run only)

**Interfaces:**
- Consumes: `WalletRepository.lockByUserId(String userId)` returns `Optional<Wallet>` with `PESSIMISTIC_WRITE`.
- Produces: `transfer(User sender, TransferRequest request)` same signature and same `TransferResponseData`, only lock acquisition order changes.

- [ ] **Step 1: Read current transfer locking code**

Read `backend/src/main/java/com/portofolioahmadtr/wallet_app/wallet/service/WalletService.java:113-170`. Confirm current order is sender-then-receiver:

```java
Wallet senderWallet = walletRepository.lockByUserId(sender.getId()).orElseThrow();
if (senderWallet.getBalance().compareTo(request.amount()) < 0) {
    throw ApiExceptions.insufficientBalance(request.amount().longValueExact());
}
Wallet receiverWallet = walletRepository.lockByUserId(receiver.getId()).orElseThrow();
```

- [ ] **Step 2: Apply deterministic lock ordering edit**

Replace with id-ordered locking. Keep PIN check, receiver lookup, self-transfer check before locks. Balance check stays after both locks are held. Use id comparison only (avoids lazy-loading `getUser()`):

```java
String senderId = sender.getId();
String receiverId = receiver.getId();
Wallet senderWallet;
Wallet receiverWallet;
if (senderId.compareTo(receiverId) < 0) {
    senderWallet = walletRepository.lockByUserId(senderId).orElseThrow();
    receiverWallet = walletRepository.lockByUserId(receiverId).orElseThrow();
} else {
    receiverWallet = walletRepository.lockByUserId(receiverId).orElseThrow();
    senderWallet = walletRepository.lockByUserId(senderId).orElseThrow();
}
if (senderWallet.getBalance().compareTo(request.amount()) < 0) {
    throw ApiExceptions.insufficientBalance(request.amount().longValueExact());
}
```

- [ ] **Step 3: Run backend transfer tests**

Run: `.\mvnw.cmd test -Dtest=com.portofolioahmadtr.wallet_app.TransferServiceTests` with `workdir: backend`

Expected: BUILD SUCCESS, all existing scenarios pass (transfer, self-transfer, insufficient balance, wrong PIN, receiver not found).

- [ ] **Step 4: Verify no other callers depend on lock order**

Search: `lockByUserId` in `backend/src`. Only `WalletService.topUp` (single lock, unaffected) and `WalletService.transfer` (fixed) should appear.

---

### Task 2: Backend CORS env + OpenAPI docs

**Files:**
- Modify: `backend/src/main/resources/application.yml`
- Modify: `backend/src/main/java/com/portofolioahmadtr/wallet_app/config/SecurityConfig.java:68-77`
- Modify: `backend/pom.xml`
- Create: `backend/src/main/java/com/portofolioahmadtr/wallet_app/config/OpenApiConfig.java`
- Create: `backend/.env.example`

**Interfaces:**
- Consumes: `app.cors.allowed-origins` string property, default `*`.
- Produces: `CorsConfigurationSource` honoring env override; `/v3/api-docs` + `/swagger-ui.html` available in dev.

- [ ] **Step 1: Add CORS property to application.yml**

In `backend/src/main/resources/application.yml`, change:

```yaml
  cors:
    allowed-origins: "*"
```

to:

```yaml
  cors:
    allowed-origins: ${CORS_ALLOWED_ORIGINS:*}
```

Keep indentation under `app:` (2 spaces for `cors:`, 4 for `allowed-origins:`). Verify postgres profile section untouched.

- [ ] **Step 2: Wire property into SecurityConfig**

In `SecurityConfig.java`, add import `org.springframework.beans.factory.annotation.Value`, add field:

```java
@Value("${app.cors.allowed-origins:*}")
private String allowedOrigins;
```

Replace `corsConfigurationSource()` body start:

```java
CorsConfiguration cfg = new CorsConfiguration();
if ("*".equals(allowedOrigins.trim())) {
    cfg.setAllowedOriginPatterns(List.of("*"));
} else {
    cfg.setAllowedOrigins(List.of(allowedOrigins.split("\\s*,\\s*")));
}
```

Keep `setAllowedMethods`, `setAllowedHeaders`, `registerCorsConfiguration` unchanged. Keep `setAllowCredentials` unset (false) to avoid wildcard conflict.

- [ ] **Step 3: Add springdoc dependency to pom.xml**

In `backend/pom.xml` inside `<dependencies>`, add:

```xml
<dependency>
  <groupId>org.springdoc</groupId>
  <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
  <version>2.6.0</version>
</dependency>
```

This version supports Spring Boot 3.4.x. Do not add any other dependency.

- [ ] **Step 4: Create OpenApiConfig.java**

Create `backend/src/main/java/com/portofolioahmadtr/wallet_app/config/OpenApiConfig.java`:

```java
package com.portofolioahmadtr.wallet_app.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {
    @Bean
    public OpenAPI paywaveOpenAPI() {
        return new OpenAPI()
                .info(new Info().title("PayWave API").version("v1").description("PayWave Digital Wallet API (see PRD.md)"))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
                .components(new Components().addSecuritySchemes("bearerAuth",
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));
    }
}
```

- [ ] **Step 5: Create backend/.env.example**

Create `backend/.env.example`:

```
JWT_SECRET=change-me-to-min-32-chars-secret-for-production
CORS_ALLOWED_ORIGINS=http://localhost:8081,http://localhost:19006
DB_HOST=localhost
DB_PORT=5432
DB_NAME=paywave
DB_USER=postgres
DB_PASSWORD=postgres
```

- [ ] **Step 6: Verify backend compiles**

Run: `.\mvnw.cmd -q -DskipTests compile` with `workdir: backend`

Expected: BUILD SUCCESS. If springdoc download fails offline, keep pom change and note in output; do not revert.

---

### Task 3: Frontend icons + 404

**Files:**
- Modify: `frontend/app/(tabs)/home.tsx:131`
- Modify: `frontend/src/api/mockService.ts`
- Create: `frontend/app/+not-found.tsx`
- Test: `frontend/package.json` script `typecheck: tsc --noEmit`

**Interfaces:**
- Consumes: `Colors`, `Typography`, `Button`, `Card` existing components.
- Produces: emoji-free greeting + notifications; `+not-found.tsx` default export screen.

- [ ] **Step 1: Remove emoji from home greeting**

In `frontend/app/(tabs)/home.tsx:131`, change:

```tsx
<Text style={styles.greetingText}>Halo, {user?.fullName?.split(' ')[0] || 'User'} 👋</Text>
```

to:

```tsx
<Text style={styles.greetingText}>Halo, {user?.fullName?.split(' ')[0] || 'User'}</Text>
```

No other change in that file.

- [ ] **Step 2: Remove emoji from mock notifications**

In `frontend/src/api/mockService.ts`, replace exact strings:

```ts
title: 'Welcome to PayWave! 🎉',
```

to:

```ts
title: 'Welcome to PayWave!',
```

```ts
title: 'Top Up Berhasil 💳',
```

to:

```ts
title: 'Top Up Berhasil',
```

```ts
title: 'Transfer Berhasil 🚀',
```

to:

```ts
title: 'Transfer Berhasil',
```

```ts
title: 'Dana Diterima! 💰',
```

to:

```ts
title: 'Dana Diterima!',
```

Keep `message` bodies unchanged except if they contain emoji — leave messages as-is if no emoji. Verify with search `🎉|💳|🚀|💰|👋` returns zero in `frontend/src` and `frontend/app`.

- [ ] **Step 3: Create app/+not-found.tsx**

Create `frontend/app/+not-found.tsx`:

```tsx
import { View, Text, StyleSheet } from 'react-native';
import { Link } from 'expo-router';
import { Colors } from '../src/theme/colors';
import { Typography } from '../src/theme/typography';
import { Card } from '../src/components/common/Card';
import { Button } from '../src/components/common/Button';
import { FileQuestion } from 'lucide-react-native';

export default function NotFoundScreen() {
  return (
    <View style={styles.container}>
      <Card variant="flat" style={styles.card}>
        <FileQuestion size={40} color={Colors.primary} />
        <Text style={styles.title}>Halaman tidak ditemukan</Text>
        <Text style={styles.subtitle}>Tautan yang kamu buka tidak tersedia atau sudah dipindahkan.</Text>
        <Link href="/(tabs)/home" asChild>
          <Button title="Kembali ke Beranda" />
        </Link>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 420, alignItems: 'center', gap: 8, padding: 24 },
  title: { fontSize: Typography.fontSizes.lg, fontWeight: Typography.fontWeights.bold, color: Colors.textPrimary },
  subtitle: { fontSize: Typography.fontSizes.sm, color: Colors.textSecondary, textAlign: 'center', marginBottom: 12 },
});
```

Check `Button` props first in `frontend/src/components/common/Button.tsx`. If `Button` uses `label` instead of `title`, or requires `onPress`, adjust: use `<Link href="/(tabs)/home"><Text>...</Text></Link>` fallback. Must typecheck.

- [ ] **Step 4: Run frontend typecheck**

Run: `npm run typecheck` with `workdir: frontend`

Expected: no errors. If `Button` prop mismatch, fix `+not-found.tsx` only, rerun.

---

### Task 4: Portfolio docs + compose

**Files:**
- Create: `README.md` (repo root `wallet-app/README.md`)
- Create: `docker-compose.yml` (repo root)
- Create: `docs/screenshots/README.md`
- Verify: `backend/.env.example` from Task 2, `frontend/README.md` untouched

**Interfaces:**
- Consumes: demo accounts from `backend/.../DataSeeder.java:58-65` and `frontend/src/api/mockService.ts:27-60`.
- Produces: runnable docs for reviewer.

- [ ] **Step 1: Create root README.md**

Create `README.md` at `wallet-app/README.md` with:

```markdown
# PayWave — Digital Wallet (Spring Boot + Expo)

Peer-to-peer wallet: register with phone + PIN, top-up (mocked), transfer with PIN confirm, ledger-backed history.

## Demo accounts (PIN 123456)
| Name | Phone | Balance |
|---|---|---|
| Rina Wulandari | +6281234567890 | Rp 1.250.000 |
| Budi Santoso | +6281987654321 | Rp 3.400.000 |
| Siti Rahma | +6285551234567 | Rp 750.000 |
| Andi Saputra | +6289876543210 | Rp 500.000 |

## Quickstart Mock (no backend)
cd frontend
npm install
npm run web
Tap Rina chip on login.

## Quickstart Live
cd backend
.\mvnw.cmd spring-boot:run
# server http://localhost:8080/v1
cd ../frontend
$env:EXPO_PUBLIC_API_URL="http://localhost:8080/v1"
npm run web
# Profile -> disable Mock Mode -> login Rina / 123456

## Stack
Backend: Java 21, Spring Boot 3.4.1, JPA, Security+JWT, Flyway, H2/Postgres.
Frontend: Expo 52, Router v4, TS 5.3, Zustand v5, Axios, Lucide.

## Docs
- PRD.md
- backend/README.md
- frontend/README.md
- docs/superpowers/specs/2026-10-06-paywave-portfolio-hardening-design.md
```

Expand with architecture + env + screenshots sections, but keep demo table exact.

- [ ] **Step 2: Create docker-compose.yml (db only, backend runs via Maven)**

Create `docker-compose.yml` at root. Backend has no Dockerfile, so compose provides Postgres only; backend and frontend run locally (documented in root README):

```yaml
services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: paywave
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata:
```

Backend runs via `.\mvnw.cmd spring-boot:run --spring.profiles.active=postgres` (documented in root README). Do not add Dockerfile in this task.

Final compose contains only `db` service + volume. Add comment explaining backend/frontend run locally.

- [ ] **Step 3: Create docs/screenshots/README.md**

```markdown
# Screenshots
Capture Expo web at 1440px and 390px:
- login (demo chips)
- home (balance card)
- transfer (confirm + PIN)
- history (filter/search)
- profile (mock toggle)
Save as docs/screenshots/01-login.png etc. and link from root README.
```

- [ ] **Step 4: Verify docs list correctly**

Ensure `backend/README.md` demo table matches root README phones/PIN. If mismatch, update root only, do not edit backend README in this task.

---

### Task 5: Verification + audit report

**Files:** none (verification only)

- [ ] **Step 1: Run backend tests**

Run: `.\mvnw.cmd test` with `workdir: backend`

Expected: BUILD SUCCESS. Capture failing test names if any.

- [ ] **Step 2: Run frontend typecheck**

Run: `npm run typecheck` with `workdir: frontend`

Expected: clean, no output = pass.

- [ ] **Step 3: Manual smoke checklist (report only, do not fix beyond scope)**

- Backend up: `curl -X POST http://localhost:8080/v1/auth/login -H "Content-Type: application/json" -d '{"phone":"+6281234567890","pin":"123456"}'` returns `success:true` with tokens.
- Frontend web boots, login chip works, transfer validates self/insufficient, history filters.
- Record results for final output: audit report, fixed bugs, completed features, UI/backend improvements, demo features, deployment checklist, remaining issues.

- [ ] **Step 4: Ensure no TODOs or secrets**

Search `TODO|TBD|FIXME` in changed files (should be zero new). Ensure `JWT_SECRET` real value not committed, only placeholder in `.env.example`.

```

