> 📡 **free trading signals — daily picks** · [open →](https://194-242-56-10.sslip.io/m/gh)

# INDORAX

INDORAX is a dummy testnet exchange for mock-ledger IDR and USDC on the Optimism Sepolia network. The project uses Dynamic for embedded-wallet authentication with Google OAuth.

## Status

- IDR balances are mock database balances stored in PostgreSQL.
- USDC and ETH wallets are testnet wallets on the Optimism Sepolia network.

## Project Structure

- `apps/web` - React and Vite frontend.
- `apps/smartdooit` - Crypto Pay implementation and XoPay QR scanner.
- `apps/api` - Hono API for authentication, account synchronization, wallet balances, and Dynamic webhooks.
- `apps/worker` - conversion worker workspace.
- `packages/shared` - shared types and configuration.

## Infrastructure

- Node.js
- pnpm
- Dynamic
- PostgreSQL database
- Optimism Sepolia RPC endpoint

## CI and Railway deployment

GitHub Actions runs tests, typecheck, and build on every pull request and on pushes to `main`. For automatic deployment from GitHub, connect the `indorax-api` service in Railway to the `tahirmaulana/INDORAX` repository, select the `main` branch, and leave the root directory at the repository root. [`railway.json`](./railway.json) points the build to the API Dockerfile. Enable **Wait for CI** in the Railway service settings so deployment waits for the CI workflow to succeed.

## Deploying web to Railway

The web app is built from the repository root using [`apps/web/Dockerfile`](apps/web/Dockerfile). The Railway service `indorax-tahir` uses the domain `https://indorax-tahir.up.railway.app`; the API URL and Dynamic environment ID are provided through the build variables `VITE_API_URL` and `VITE_DYNAMIC_ENVIRONMENT_ID`.

The GitHub Actions workflow [`railway-web-deploy.yml`](.github/workflows/railway-web-deploy.yml) deploys after CI succeeds for pushes to `main`, and can be run manually from the **Actions** tab. The workflow requires a repository secret `RAILWAY_TOKEN` containing a Railway project token. The API runs at `https://indorax-api.up.railway.app`; make sure the Railway web origin is listed in `CORS_ORIGINS` on the API service.

## Crypto Pay

The Crypto Pay implementation is in the `apps/smartdooit` workspace. This workspace contains pages, route metadata, a browser client adapter, a standalone API service, the XoPay connector, configuration, and tests. The Indorax web app mounts route metadata for `/crypto-pay`; the browser sends requests to the SmartDooit API, which forwards them to XoPay. The web origin must be allowed by `SMARTDOOIT_CORS_ORIGINS` on the SmartDooit API service.

Run the SmartDooit API locally with `npm run dev:smartdooit-api`. Copy `apps/smartdooit/api/.env.example` to `apps/smartdooit/api/.env`, create `SMARTDOOIT_SESSION_ENCRYPTION_KEY` with the command listed in [`apps/smartdooit/smartdooit.md`](apps/smartdooit/smartdooit.md), then set `VITE_SMARTDOOIT_API_URL=http://localhost:3001/api` for the web app.

## Local setup

From the repository root:

```powershell
Copy-Item .env.example .env
pnpm install --frozen-lockfile
```

Set the environment values in `.env` before starting the services:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by the API and worker. |
| `DYNAMIC_ENVIRONMENT_ID` | Dynamic environment ID used by the API and webhook handler. |
| `VITE_DYNAMIC_ENVIRONMENT_ID` | Dynamic environment ID used by the web app. |
| `DYNAMIC_JWKS_URL` | Dynamic JSON Web Key Set URL used to verify access tokens. |
| `DYNAMIC_WEBHOOK_SECRET` | Secret yang digunakan untuk memverifikasi webhook Dynamic yang ditandatangani. |
| `DYNAMIC_DELEGATION_STORAGE_KEY_BASE64` | Key 32 byte berenkode Base64 untuk mengenkripsi materi delegation yang disimpan. |
| `DYNAMIC_DELEGATED_RSA_PRIVATE_KEY_PATH` | Path ke private key RSA yang digunakan untuk mendekripsi payload webhook delegation. API juga mendukung `DYNAMIC_DELEGATED_RSA_PRIVATE_KEY_PEM`. |
| `OWNER_DYNAMIC_USER_ID` | ID pengguna Dynamic yang mengidentifikasi pemilik treasury. |
| `TREASURY_WALLET_ADDRESS` | Alamat dompet treasury kanonis yang diperiksa oleh handler webhook. |
| `OP_SEPOLIA_RPC_URL` | Endpoint RPC Optimism Sepolia yang digunakan untuk pembacaan on-chain. |
| `CORS_ORIGINS` | Origin web yang dipisahkan koma dan diizinkan memanggil API, seperti `http://localhost:5173`. |
| `VITE_API_URL` | URL dasar API untuk aplikasi web. Biarkan kosong saat API disajikan dari origin yang sama. |
| `VITE_SMARTDOOIT_API_URL` | URL dasar API SmartDooit, termasuk `/api`; frontend membacanya saat build. |
| `XOPAY_PUBLIC_WITHDRAWAL_URL` | URL publik HTTPS XoPay `POST /api/partner/withdrawals`; tidak boleh memakai localhost atau private hostname. |
| `XOPAY_PUBLIC_DEPOSIT_URL` | URL publik HTTPS XoPay `POST /api/partner/deposits`; tidak boleh memakai localhost atau private hostname. |
| `XOPAY_PUBLIC_DASP_WITHDRAWAL_URL` | URL publik HTTPS XoPay `POST /api/dasp/withdrawal` untuk origin CryptoPay; tidak boleh memakai localhost atau private hostname. |
| `XOPAY_PUBLIC_DASP_DEPOSIT_URL` | URL publik HTTPS XoPay `POST /api/dasp/deposit` untuk origin CryptoPay; tidak boleh memakai localhost atau private hostname. |
| `INDORAX_WITHDRAWAL_API_KEY` | Bearer key acak minimal 32 karakter; nilainya harus sama dengan konfigurasi XoPay dan hanya disimpan di backend. |

API SmartDooit memiliki environment service tersendiri. Atur `XOPAY_API_BASE_URL`,
`SMARTDOOIT_SESSION_ENCRYPTION_KEY`, `SMARTDOOIT_CORS_ORIGINS`, `HOST`, dan
`PORT` pada `apps/smartdooit/api/.env` lokal atau service Railway SmartDooit API.

Skema database ada di
[`apps/api/src/database/schema.sql`](apps/api/src/database/schema.sql). Terapkan
skema tersebut hanya ke database baru yang kosong, misalnya melalui Neon SQL Editor.
Untuk database yang sudah berisi data, jalankan `pnpm run db:migrate` sebelum
men-deploy versi API ini.
Migrasi 010 menghapus tabel pembayaran Crypto Pay dan webhook DOOIT lama beserta
datanya.

Mulai API dan aplikasi web di terminal terpisah:

```powershell
pnpm run dev:api
pnpm run dev:web
```

Worker dapat dimulai secara terpisah dengan `pnpm run dev:worker`; saat ini worker
hanya memeriksa konfigurasi dan mengirim heartbeat. Outbox withdrawal IDR ke
XoPay diproses oleh background processor di proses API.

## Skrip yang tersedia

| Perintah | Deskripsi |
| --- | --- |
| `pnpm run dev:web` | Mulai frontend Vite. |
| `pnpm run dev:api` | Mulai API dalam mode watch. |
| `pnpm run dev:worker` | Mulai worker dalam mode watch. |
| `pnpm run build` | Build semua workspace. |
| `pnpm run typecheck` | Type-check semua workspace. |
| `pnpm test` | Jalankan tes workspace yang mendefinisikan skrip tes. |

## Endpoint API

- `GET /api/health` - Konektivitas API, database, dan Optimism Sepolia.
- `GET /api/config` - Konfigurasi jaringan publik dan kutipan konversi.
- `POST /api/webhooks/dynamic` - Penerima webhook Dynamic.
- `GET /api/auth/me` dan `POST /api/auth/synchronize` - Operasi akun
  terautentikasi.
- `POST /api/withdrawals` - Customer memindahkan saldo IDR ke XoPay dengan
  header `Idempotency-Key` dan body `{ "amount": 50000 }`.
- `GET /api/withdrawals` dan `GET /api/withdrawals/:withdrawalId` - Riwayat dan
  status withdrawal milik customer yang sedang login.
- `GET /api/wallet/onchain` - Saldo Optimism Sepolia terautentikasi.
- `GET /api/owner/treasury-automation` - Status delegation khusus owner.

### Withdrawal IDR ke XoPay

Email dari Dynamic access token dipakai untuk mencari tepat satu akun XoPay
aktif yang mempunyai Google identity dengan `email_verified = TRUE` dan alamat
email yang sama, tanpa membedakan kapitalisasi. Request mengurangi saldo
tersedia customer dan mengkredit saldo reserved owner Indorax. Sebelum request
dikirim ke XoPay, Indorax mendebit kembali saldo reserved owner dan mencatat
tahap tersebut secara idempotent. XoPay lalu mengkredit treasury `indorax`,
mendebit treasury untuk transfer, kemudian mengkredit customer dalam satu
transaksi database yang idempotent berdasarkan withdrawal ID. Jika XoPay
menolak secara definitif, Indorax mengembalikan saldo customer; kegagalan
jaringan dijadwalkan untuk dicoba ulang.

---

### 📡 Follow

free trading signals — daily picks → https://194-242-56-10.sslip.io/m/gh
