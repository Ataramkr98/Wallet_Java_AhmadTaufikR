# PayWave — Digital Wallet Frontend Application

PayWave is a production-grade digital wallet mobile and web application built with **React Native**, **Expo SDK 52**, **Expo Router**, **TypeScript**, **Zustand**, and **Axios**, designed based on the PayWave [PRD.md](../PRD.md).

---

## 🌟 Key Features

### 1. Authentication & Onboarding
- **Quick Demo Accounts**: 1-tap instant login for personas defined in PRD (§2.1):
  - **Rina Wulandari** (`+6281234567890`, PIN: `123456`) — *Active Sender (Balance: Rp 1.250.000)*
  - **Budi Santoso** (`+6281987654321`, PIN: `123456`) — *Merchant / Receiver (Balance: Rp 3.400.000)*
  - **Siti Rahma** (`+6285551234567`, PIN: `123456`) — *Casual User (Balance: Rp 750.000)*
  - **Andi Saputra** (`+6289876543210`, PIN: `123456`) — *Receiver (Balance: Rp 500.000)*
- **User Registration**: Real-time validation for Indonesian phone numbers (`+62`), 6-digit PIN confirmation, and instant wallet provisioning.
- **Session Management**: JWT access & refresh token rotation with automated Axios 401 retry interceptor.

### 2. Wallet & Balance Movement
- **Gradient Hero Card**:
  - Show / hide balance eye toggle (`Rp 1.250.000` ⟷ `Rp ••••••••`).
  - Quick action shortcuts: **Isi Saldo (Top Up)**, **Transfer**, **Minta / QR**, and **Riwayat**.
- **Financial Flow Pulse**: Real-time visual comparison of monthly cash-in vs cash-out.
- **Top Up Channels**:
  - Virtual Accounts: BCA, Mandiri, BRI (BRIVA), BNI with 1-tap copyable VA numbers and step-by-step payment instructions.
  - Debit Card & Convenience Stores (Indomaret, Alfamart).
  - 1-Tap simulated execution with instant ledger balance credit.
- **Peer-to-Peer Transfer (P2P)**:
  - Phone number recipient search with live contact name lookup.
  - Quick Contact horizontal carousel for frequent friends.
  - Available balance validation & self-transfer prevention.
  - Review Summary Sheet breakdown before confirming.
  - **6-Digit Tactile PIN Pad** with masked dots, biometric shortcut, and wrong PIN error shake.
  - Shareable digital transaction receipts.

### 3. Transaction History & Search
- Paginated transaction ledger with pull-to-refresh.
- Multi-category filtering: `Semua` (All), `Top Up`, `Uang Masuk` (Credit), `Uang Keluar` (Debit).
- Real-time search by recipient name, phone number, reference code, or note.
- Detailed receipt modal on every transaction row with reference copying and sharing.

### 4. Personal QR Code & Notifications Center
- Receive QR Code generator with optional custom requested amount.
- In-app notification center for incoming transfers, topups, and security events.

### 5. Profile & Developer Mode
- Edit profile name and avatar selection.
- Change 6-Digit PIN with current PIN verification.
- **Dual-Mode Switcher**: Toggle seamlessly between **Offline Persistent Mock Mode** (instant standalone testing) and **Live Spring Boot REST API** (`http://localhost:8080/v1`).
- Reset Mock Database button to restore initial test balances anytime.

---

## 🏗️ Architecture & Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Expo SDK 52 / React Native 0.76+ |
| **Routing** | Expo Router v4 (file-based navigation) |
| **Language** | TypeScript 5.3 (Strict Mode) |
| **State Management** | Zustand v5 with cross-platform persistence |
| **Networking** | Axios with request & response JWT interceptors |
| **Icons** | Lucide React Native |
| **Storage** | `expo-secure-store` (iOS Keychain / Android Keystore) + AsyncStorage Web fallback |
| **Design System** | PayWave Electric Blue (`#0066FF`), Emerald (`#10B981`), Crimson (`#EF4444`) |

---

## 📁 Directory Structure

```
frontend/
├── app/
│   ├── _layout.tsx              # Root Layout (Toast, Safe Area, Auth Guard)
│   ├── index.tsx                # Splash Screen & auto-routing
│   ├── (auth)/
│   │   ├── _layout.tsx          # Auth Stack
│   │   ├── login.tsx            # Login with 1-Tap Demo chips & 6-digit PIN
│   │   └── register.tsx         # Registration & Wallet Provisioning
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Bottom Tab Navigation
│   │   ├── home.tsx             # Dashboard, Balance Card & Financial Pulse
│   │   ├── transfer.tsx         # P2P Transfer, Contact Picker, Review & PIN Pad
│   │   ├── topup.tsx            # Top-up, Virtual Accounts & Payment Simulation
│   │   ├── history.tsx          # Paginated History & Search Filters
│   │   └── profile.tsx          # Profile, Change PIN, & Developer Mode Toggle
│   └── modal/
│       ├── qr-receive.tsx       # Personal QR Code generator
│       └── notifications.tsx    # Notification Center
├── src/
│   ├── api/
│   │   ├── client.ts            # Axios instance with JWT interceptors
│   │   ├── mockService.ts       # Standalone ACID Mock Engine & DB
│   │   ├── auth.ts              # Authentication API methods
│   │   ├── wallet.ts            # Wallet API methods
│   │   └── transaction.ts       # Transaction API methods
│   ├── components/
│   │   ├── common/              # Button, Input, PinPad, Card, Badge, Skeleton, ReceiptModal
│   │   ├── wallet/              # BalanceCard, TransactionItem, ContactPicker
│   │   └── feedback/            # Toast notification provider & hook
│   ├── store/
│   │   ├── authStore.ts         # Zustand Auth store
│   │   └── walletStore.ts       # Zustand Wallet & Transaction store
│   ├── theme/
│   │   ├── colors.ts            # Color tokens
│   │   └── typography.ts        # Typography & spacing tokens
│   ├── types/
│   │   └── api.ts               # PRD-compliant TypeScript interfaces
│   └── utils/
│       ├── format.ts            # Currency (IDR), Phone, Date, Reference formatters
│       └── storage.ts           # Cross-platform secure storage
├── app.json
├── package.json
└── tsconfig.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (tested on Node.js 24)
- npm or yarn

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Run the Application
```bash
# Start Expo development server (Web, Android, iOS)
npm start

# Or launch directly in Web Browser
npm run web
```

### 3. Fast Demo Testing
1. On the Login screen, click any **Akun Demo Cepat** chip (e.g. **Rina**).
2. The app will log in instantly and show Rina's balance of **Rp 1.250.000**.
3. Tap **Transfer**, pick **Budi** from the quick contacts, enter **Rp 50.000**, confirm and enter PIN `123456`.
4. Rina's balance drops to **Rp 1.200.000** and a transaction receipt is generated.
5. Go to **Profil** -> **Keluar dari Akun** -> 1-Tap Login as **Budi** -> Verify Budi's balance is now **Rp 3.450.000** with the incoming transfer recorded in Riwayat!
