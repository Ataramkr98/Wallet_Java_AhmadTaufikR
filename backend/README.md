# PayWave Backend — Spring Boot REST API

Backend untuk aplikasi dompet digital **PayWave** (lihat `../PRD.md`). Dibangun sesuai kontrak API yang dipakai frontend Expo (`../frontend`).

## Teknologi

| Layer | Teknologi |
|---|---|
| Runtime | Java 21, Spring Boot 3.4.1 |
| Data | Spring Data JPA (Hibernate), H2 file (default) / PostgreSQL (`postgres` profile) |
| Keamanan | Spring Security + JWT (access 15 menit), refresh token 7 hari (SHA-256 hashed, rotasi) |
| Money | Double-entry ledger, pessimistic locking, idempotency key, BigDecimal |

## Menjalankan

```bash
cd backend
./mvnw.cmd spring-boot:run          # Windows PowerShell: .\mvnw.cmd spring-boot:run
```

Server berjalan di `http://localhost:8080/v1`. Saat pertama kali jalan, 4 akun demo (PRD 2.1 / mock frontend) dibuat otomatis:

| Nama | Phone | PIN | Saldo |
|---|---|---|---|
| Rina Wulandari | `+6281234567890` | `123456` | Rp 1.250.000 |
| Budi Santoso | `+6281987654321` | `123456` | Rp 3.400.000 |
| Siti Rahma | `+6285551234567` | `123456` | Rp 750.000 |
| Andi Saputra | `+6289876543210` | `123456` | Rp 500.000 |

Format nomor telepon lokal (`08xx`) maupun E.164 (`+62xxx`) diterima dan dinormalisasi ke `+62...`.

## Endpoint Utama

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| POST | `/v1/auth/register` | - | Registrasi + provisioning wallet |
| POST | `/v1/auth/login` | - | Login, JWT access + refresh |
| POST | `/v1/auth/refresh` | - | Rotasi refresh token |
| POST | `/v1/auth/logout` | ✅ | Revoke refresh token |
| POST | `/v1/auth/change-pin` | ✅ | Ganti PIN (verifikasi PIN lama) |
| GET/PATCH | `/v1/users/me` | ✅ | Profil (phone tidak bisa diubah) |
| GET | `/v1/users/lookup?phone=` | ✅ | Cek nama penerima transfer |
| GET | `/v1/wallets/me` | ✅ | Saldo & wallet |
| POST | `/v1/wallets/topup` | ✅ | Top-up mocked provider |
| POST | `/v1/wallets/transfer` | ✅ | Transfer P2P atomik (butuh PIN) |
| GET | `/v1/transactions?page&size&type&search` | ✅ | Riwayat paginated, filter TOPUP/TRANSFER_IN/TRANSFER_OUT |
| GET | `/v1/transactions/{id}` | ✅ | Detail transaksi (arah relatif pemohon) |
| GET/POST | `/v1/notifications`, `/notifications/read-all` | ✅ | Notifikasi in-app |

Contoh login:

```bash
curl -X POST http://localhost:8080/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"phone":"+6281234567890","pin":"123456"}'
```

## Konfigurasi

- Semua setting ada di `src/main/resources/application.yml`; JWT secret dioverride lewat env `JWT_SECRET`.
- Database PostgreSQL: jalankan dengan `--spring.profiles.active=postgres` plus env `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.
- Reset data demo: hentikan server, hapus folder `data/`, jalankan lagi.

## Test

```bash
./mvnw.cmd test   # H2 in-memory; mencakup skenario transfer/self-transfer/saldo kurang/PIN salah/penerima tidak ditemukan
```
