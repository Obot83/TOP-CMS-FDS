# TOP Mobile Banking - BPR Danagung

Sistem Mobile Banking lengkap dengan CMS Backoffice.

## Struktur Project

```
TOP MB/
├── backend/        # Go (Gin) REST API
├── cms/            # Next.js 14 CMS Backoffice
├── mobile/         # React Native (Expo) Mobile App
└── docker-compose.yml
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile App | React Native + Expo |
| CMS Web | Next.js 14 (App Router) |
| Backend API | Go + Gin Framework |
| Database | MySQL 8.0 |
| Auth | JWT + bcrypt |

## Fitur CMS

- **Manajemen Banner & Promo** – CRUD banner dengan jadwal tayang
- **Syarat & Ketentuan** – Kelola dokumen T&C dengan version history
- **Dynamic Menu Layout** – Konfigurasi menu aplikasi mobile secara real-time
- **Fraud Detection System (FDS)** – Monitor dan tinjau aktivitas mencurigakan
- **Pindah Perangkat** – Kelola permintaan migrasi device nasabah

## Fitur Mobile App

- Login Password & PIN 6-digit
- Biometrik (fingerprint/face ID)
- Dashboard saldo real-time
- Transfer (Sesama, LLGS, SKN, RTGS, VA)
- Pembayaran (QRIS, Tagihan, Pulsa)
- Riwayat mutasi
- Profil & pengaturan
- Pindah perangkat dengan OTP

## Setup Development

### Backend
```bash
cd backend
cp .env.example .env
go mod tidy
go run cmd/api/main.go
```

### CMS
```bash
cd cms
npm install
npm run dev    # http://localhost:3001
```

### Mobile
```bash
cd mobile
npm install
npx expo start
```

### Docker (Production)
```bash
docker-compose up -d
```

## Default CMS Login
- Username: `superadmin`
- Password: `Admin123!`

## Database Connection
- Host: 103.125.181.93:13306
- Mobile Banking DB: `mobile_banking_danagung_int`
- Gateway DB: `backend_gateway_danagung_int`
