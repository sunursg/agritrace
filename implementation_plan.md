# Rencana Implementasi (Implementation Plan) — AgriTrace

**AgriTrace** adalah Sistem Traceability (Ketertelusuran) Produk Pertanian Berbasis Web yang memungkinkan **Petani** mendokumentasikan asal lahan, musim tanam (*batch*), riwayat proses budidaya, panen bertahap (*lot*), hingga penerbitan **QR Code** anti-manipulasi (*data locking*). **Konsumen Publik** dapat memindai QR Code atau menelusuri kode lot secara transparan tanpa login, sedangkan **Admin** mengawasi verifikasi produsen, keabsahan QR Code, log pemindaian, dan audit sistem.

---

## Daftar Tahapan Pengerjaan Proyek

1. **TAHAP 1 (Saat Ini):** Penyusunan dokumen arsitektur & rencana implementasi (`implementation_plan.md`).
2. **TAHAP 2:** Setup proyek backend (Express, Prisma, MySQL, migrasi, seeder, auth JWT, middleware RBAC, upload Multer, utilitas QR & mailer fallback).
3. **TAHAP 3:** Implementasi seluruh REST API endpoint backend + pengujian dasar.
4. **TAHAP 4:** Setup frontend (React Vite, Tailwind CSS, React Router, Axios interceptor, React-Leaflet) & pembangunan seluruh halaman Publik, Petani, dan Admin.
5. **TAHAP 5:** Integrasi *end-to-end*, verifikasi seluruh skenario normal & gagal, serta pembuatan `README.md` panduan instalasi & kredensial akun demo.

---

## 1. Struktur Folder Monorepo (`/backend` dan `/frontend`)

```text
agritrace-opus/
├── implementation_plan.md               # Dokumen rancangan arsitektur & aturan bisnis
├── README.md                            # Panduan instalasi, env, migrasi, seeder & akun demo (Tahap 5)
├── .gitignore
│
├── backend/                             # Server REST API (Node.js + Express + Prisma + MySQL)
│   ├── prisma/
│   │   ├── schema.prisma                # Skema database MySQL, enum, relasi, constraint & index
│   │   ├── migrations/                  # Riwayat migrasi SQL Prisma
│   │   └── seed.js                      # Seeder komprehensif (Admin, Petani, Lahan, Batch, Panen, QR)
│   ├── uploads/                         # Penyimpanan lokal file gambar (disajikan via static /uploads)
│   │   ├── avatars/                     # Foto profil pengguna
│   │   ├── lands/                       # Foto lahan pertanian
│   │   ├── products/                    # Foto produk/komoditas
│   │   └── processes/                   # Foto bukti kegiatan proses produksi
│   ├── src/
│   │   ├── app.js                       # Inisialisasi Express, CORS, JSON parser, /uploads, routes, error handler
│   │   ├── server.js                    # Entry point server HTTP
│   │   ├── config/
│   │   │   ├── env.js                   # Konfigurasi & validasi environment variables
│   │   │   └── prisma.js                # Singleton instance PrismaClient
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js       # Verifikasi Bearer JWT & blokir real-time akun berstatus INACTIVE
│   │   │   ├── rbac.middleware.js       # Otorisasi role (ADMIN / PETANI) & requireVerifiedFarmer (ACTIVE)
│   │   │   ├── upload.middleware.js     # Multer diskStorage (jpg/jpeg/png/webp, maks 2MB)
│   │   │   ├── validate.middleware.js   # Middleware eksekusi validasi skema Zod (body, params, query)
│   │   │   └── error.middleware.js      # Global error handler (ZodError, MulterError, PrismaError, AppError)
│   │   ├── validators/                  # Skema validasi Zod berbahasa Indonesia untuk seluruh endpoint
│   │   │   ├── auth.validator.js
│   │   │   ├── profile.validator.js
│   │   │   ├── land.validator.js
│   │   │   ├── product.validator.js
│   │   │   ├── batch.validator.js
│   │   │   ├── process.validator.js
│   │   │   ├── harvest.validator.js
│   │   │   ├── qr.validator.js
│   │   │   └── admin.validator.js
│   │   ├── controllers/                 # Handler HTTP request & response
│   │   │   ├── auth.controller.js
│   │   │   ├── profile.controller.js
│   │   │   ├── farmerDashboard.controller.js
│   │   │   ├── land.controller.js
│   │   │   ├── product.controller.js
│   │   │   ├── batch.controller.js
│   │   │   ├── process.controller.js
│   │   │   ├── harvest.controller.js
│   │   │   ├── qr.controller.js
│   │   │   ├── trace.controller.js
│   │   │   └── admin.controller.js
│   │   ├── services/                    # Logika bisnis, ownership check, data locking & transaksi DB
│   │   │   ├── auth.service.js
│   │   │   ├── profile.service.js
│   │   │   ├── farmerDashboard.service.js
│   │   │   ├── land.service.js
│   │   │   ├── product.service.js
│   │   │   ├── batch.service.js
│   │   │   ├── process.service.js
│   │   │   ├── harvest.service.js
│   │   │   ├── qr.service.js
│   │   │   ├── trace.service.js
│   │   │   ├── admin.service.js
│   │   │   └── audit.service.js
│   │   ├── routes/                      # Definisi routing modular per domain
│   │   │   ├── index.js
│   │   │   ├── auth.routes.js
│   │   │   ├── profile.routes.js
│   │   │   ├── farmer.routes.js
│   │   │   ├── land.routes.js
│   │   │   ├── product.routes.js
│   │   │   ├── batch.routes.js
│   │   │   ├── harvest.routes.js
│   │   │   ├── qr.routes.js
│   │   │   ├── trace.routes.js
│   │   │   └── admin.routes.js
│   │   └── utils/
│   │       ├── AppError.js              # Custom class error HTTP terstruktur
│   │       ├── jwt.util.js              # Sign & verify JWT
│   │       ├── date.util.js             # Normalisasi tanggal kalender lokal (WIB / YYYY-MM-DD)
│   │       ├── codeGenerator.util.js    # Generator kode unik BTC-YYYYMMDD-XXX & LOT-YYYYMMDD-XXX
│   │       ├── qrGenerator.util.js      # Generator QR Code PNG Buffer, SVG String & DataURL (`qrcode`)
│   │       ├── mailer.util.js           # Nodemailer SMTP + Dev Console Fallback terformat jelas
│   │       ├── file.util.js             # Pembersihan file upload lama/gagal
│   │       └── response.util.js         # Standarisasi JSON response ({ success, message, data, meta })
│   ├── .env.example
│   └── package.json
│
└── frontend/                            # Client SPA (React Vite + Tailwind CSS + React-Leaflet)
    ├── public/
    ├── src/
    │   ├── main.jsx
    │   ├── App.jsx
    │   ├── index.css                    # Konfigurasi Tailwind, tipografi & perbaikan z-index Leaflet
    │   ├── api/
    │   │   ├── axios.js                 # Instance Axios, injeksi token Bearer & global 401/403 interceptor
    │   │   ├── auth.api.js
    │   │   ├── profile.api.js
    │   │   ├── farmer.api.js            # API Lahan, Produk, Batch, Proses, Panen, QR Petani
    │   │   ├── trace.api.js             # API Penelusuran Publik
    │   │   └── admin.api.js             # API Dashboard, Verifikasi User, QR, Log & Explorer Admin
    │   ├── context/
    │   │   ├── AuthContext.jsx          # State autentikasi, sinkronisasi status akun & redirect otomatis
    │   │   └── ToastContext.jsx         # Notifikasi toast sukses/gagal/peringatan
    │   ├── routes/
    │   │   ├── AppRouter.jsx            # Konfigurasi React Router DOM
    │   │   ├── GuestRoute.jsx           # Redirect pengguna yang sudah login ke halaman sesuai role
    │   │   ├── ProtectedRoute.jsx       # Guard autentikasi & role (ADMIN / PETANI)
    │   │   └── VerifiedFarmerRoute.jsx  # Guard khusus Petani ACTIVE (blokir PENDING/REJECTED)
    │   ├── layouts/
    │   │   ├── PublicLayout.jsx         # Header & footer publik mobile-first (min-width 360px)
    │   │   ├── FarmerLayout.jsx         # Navigasi responsif Petani + Banner Status Verifikasi/Penolakan
    │   │   └── AdminLayout.jsx          # Sidebar & topbar panel kontrol Admin
    │   ├── components/
    │   │   ├── common/
    │   │   │   ├── StatusBadge.jsx      # Badge warna konsisten untuk status User, Batch, Lahan & QR
    │   │   │   ├── ConfirmModal.jsx     # Modal konfirmasi aksi kritis (Generate QR, Tolak Akun, Nonaktifkan QR)
    │   │   │   ├── Modal.jsx            # Base modal dialog responsif
    │   │   │   ├── LoadingSpinner.jsx   # Indikator muat halaman & tombol
    │   │   │   ├── EmptyState.jsx       # Ilustrasi & pesan saat data kosong
    │   │   │   ├── Pagination.jsx       # Navigasi halaman tabel/daftar
    │   │   │   └── ImagePreview.jsx     # Lightbox / preview foto bukti & upload
    │   │   ├── maps/
    │   │   │   ├── LandMapPicker.jsx    # Peta Leaflet interaktif (klik/drag marker + tombol Geolocation API)
    │   │   │   └── LandMapView.jsx      # Peta Leaflet read-only dengan marker kustom & popup info lahan
    │   │   ├── trace/
    │   │   │   ├── TraceTimeline.jsx    # Komponen timeline kronologis proses budidaya
    │   │   │   └── TraceVerifiedCard.jsx# Banner status keaslian QR Code & ringkasan lot
    │   │   └── qr/
    │   │       └── QrPreviewModal.jsx   # Preview QR Code + tombol Download PNG & Download SVG
    │   ├── pages/
    │   │   ├── public/
    │   │   │   ├── HomePage.jsx
    │   │   │   ├── TelusuriPage.jsx
    │   │   │   ├── TraceResultPage.jsx
    │   │   │   ├── LoginPage.jsx
    │   │   │   ├── RegisterPage.jsx
    │   │   │   ├── ForgotPasswordPage.jsx
    │   │   │   └── ResetPasswordPage.jsx
    │   │   ├── farmer/
    │   │   │   ├── FarmerDashboardPage.jsx
    │   │   │   ├── FarmerVerificationPage.jsx
    │   │   │   ├── LandListPage.jsx
    │   │   │   ├── LandFormPage.jsx
    │   │   │   ├── ProductListPage.jsx
    │   │   │   ├── ProductFormPage.jsx
    │   │   │   ├── BatchListPage.jsx
    │   │   │   ├── BatchCreatePage.jsx
    │   │   │   ├── BatchDetailPage.jsx  # Pusat manajemen Batch: Info, Timeline Proses, Lot Panen & QR
    │   │   │   ├── FarmerQrListPage.jsx
    │   │   │   └── FarmerProfilePage.jsx
    │   │   └── admin/
    │   │       ├── AdminDashboardPage.jsx
    │   │       ├── AdminUsersPage.jsx
    │   │       ├── AdminQrCodesPage.jsx
    │   │       ├── AdminExplorerPage.jsx# Tampilan read-only seluruh data Lahan & Batch sistem
    │   │       ├── AdminScanLogsPage.jsx
    │   │       ├── AdminAuditLogsPage.jsx
    │   │       └── AdminProfilePage.jsx
    │   └── utils/
    │       ├── formatters.js            # Format tanggal Indonesia, angka desimal, URL gambar /uploads
    │       └── constants.js             # Kamus label Bahasa Indonesia untuk seluruh Enum
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── package.json
```

---

## 2. Rancangan Skema Database MySQL (Model Prisma)

Berikut rancangan lengkap `prisma/schema.prisma` menggunakan provider `mysql` beserta enum, relasi, aturan *referential integrity* (`onDelete: Restrict` / `Cascade`), *unique constraint*, dan indeks pencarian:

```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

// ==================== ENUMS ====================

enum Role {
  ADMIN
  PETANI
}

enum UserStatus {
  PENDING   // Menunggu verifikasi Admin (default registrasi Petani)
  ACTIVE    // Terverifikasi & aktif penuh
  REJECTED  // Pendaftaran ditolak Admin (disertai alasan wajib)
  INACTIVE  // Akun dinonaktifkan Admin (ditolak saat login)
}

enum LandStatus {
  ACTIVE
  INACTIVE
}

enum AreaUnit {
  M2
  HEKTAR
}

enum BatchStatus {
  BERJALAN  // Baru dibuat / sedang masa budidaya
  PANEN     // Minimal 1 lot panen tercatat, masih bisa panen bertahap
  SELESAI   // Ditutup oleh Petani setelah seluruh panen rampung
}

enum ProcessType {
  PENGOLAHAN_LAHAN
  PENANAMAN
  PEMUPUKAN
  PENGAIRAN
  PENGENDALIAN_HAMA
  PERAWATAN_LAIN
}

enum QualityGrade {
  GRADE_A
  GRADE_B
  GRADE_C
  STANDAR
}

enum QrStatus {
  ACTIVE
  INACTIVE
}

// ==================== MODELS ====================

model User {
  id              Int        @id @default(autoincrement())
  fullName        String     @map("full_name") @db.VarChar(150)
  email           String     @unique @db.VarChar(150)
  passwordHash    String     @map("password_hash") @db.VarChar(255)
  phone           String     @db.VarChar(30)
  address         String     @db.Text
  farmerGroup     String?    @map("farmer_group") @db.VarChar(150)
  avatarUrl       String?    @map("avatar_url") @db.VarChar(255)
  role            Role       @default(PETANI)
  status          UserStatus @default(PENDING)
  rejectionReason String?    @map("rejection_reason") @db.Text
  verifiedAt      DateTime?  @map("verified_at")
  verifiedById    Int?       @map("verified_by_id")
  createdAt       DateTime   @default(now()) @map("created_at")
  updatedAt       DateTime   @updatedAt @map("updated_at")

  // Self-relation untuk pencatatan verifikator
  verifiedBy          User?                @relation("AdminVerifications", fields: [verifiedById], references: [id], onDelete: SetNull)
  verifiedFarmers     User[]               @relation("AdminVerifications")

  // Relasi domain
  passwordResetTokens PasswordResetToken[]
  lands               Land[]
  products            Product[]
  batches             ProductionBatch[]
  generatedQrCodes    QrCode[]             @relation("FarmerGeneratedQr")
  moderatedQrCodes    QrCode[]             @relation("AdminModeratedQr")
  auditLogs           AuditLog[]

  @@index([role, status])
  @@index([fullName])
  @@map("users")
}

model PasswordResetToken {
  id        Int       @id @default(autoincrement())
  userId    Int       @map("user_id")
  tokenHash String    @unique @map("token_hash") @db.VarChar(255) // SHA-256 dari token mentah
  expiresAt DateTime  @map("expires_at")
  usedAt    DateTime? @map("used_at")
  createdAt DateTime  @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([expiresAt])
  @@map("password_reset_tokens")
}

model Land {
  id        Int        @id @default(autoincrement())
  farmerId  Int        @map("farmer_id")
  name      String     @db.VarChar(150)
  address   String     @db.VarChar(255) // Desa / Kecamatan lokasi lahan pertanian (aman untuk publik)
  latitude  Decimal    @db.Decimal(10, 7)
  longitude Decimal    @db.Decimal(10, 7)
  area      Decimal    @db.Decimal(10, 2)
  areaUnit  AreaUnit   @default(M2) @map("area_unit")
  soilType  String     @map("soil_type") @db.VarChar(100)
  photoUrl  String?    @map("photo_url") @db.VarChar(255)
  status    LandStatus @default(ACTIVE)
  createdAt DateTime   @default(now()) @map("created_at")
  updatedAt DateTime   @updatedAt @map("updated_at")

  farmer  User              @relation(fields: [farmerId], references: [id], onDelete: Restrict)
  batches ProductionBatch[] // onDelete: Restrict di ProductionBatch mencegah hapus permanen lahan ber-batch

  @@index([farmerId, status])
  @@map("lands")
}

model Product {
  id          Int      @id @default(autoincrement())
  farmerId    Int      @map("farmer_id")
  name        String   @db.VarChar(150)
  category    String   @db.VarChar(100)
  variety     String   @db.VarChar(100)
  unit        String   @db.VarChar(50) // kg, ikat, pack, ton, keranjang, dll.
  description String?  @db.Text
  photoUrl    String?  @map("photo_url") @db.VarChar(255)
  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  farmer  User              @relation(fields: [farmerId], references: [id], onDelete: Restrict)
  batches ProductionBatch[]

  @@index([farmerId, isActive])
  @@index([category])
  @@map("products")
}

model ProductionBatch {
  id           Int         @id @default(autoincrement())
  batchCode    String      @unique @map("batch_code") @db.VarChar(30) // BTC-YYYYMMDD-XXX
  farmerId     Int         @map("farmer_id")
  productId    Int         @map("product_id")
  landId       Int         @map("land_id")
  plantingDate DateTime    @map("planting_date") @db.Date
  seedSource   String      @map("seed_source") @db.VarChar(200)
  notes        String?     @db.Text
  status       BatchStatus @default(BERJALAN)
  isLocked     Boolean     @default(false) @map("is_locked") // True saat QR pertama di batch ini terbit
  lockedAt     DateTime?   @map("locked_at")
  completedAt  DateTime?   @map("completed_at")
  createdAt    DateTime    @default(now()) @map("created_at")
  updatedAt    DateTime    @updatedAt @map("updated_at")

  farmer    User                @relation(fields: [farmerId], references: [id], onDelete: Restrict)
  product   Product             @relation(fields: [productId], references: [id], onDelete: Restrict)
  land      Land                @relation(fields: [landId], references: [id], onDelete: Restrict)
  processes ProductionProcess[]
  harvests  Harvest[]

  @@index([farmerId, status])
  @@index([landId, status])
  @@index([productId])
  @@index([plantingDate])
  @@map("production_batches")
}

model ProductionProcess {
  id           Int         @id @default(autoincrement())
  batchId      Int         @map("batch_id")
  activityType ProcessType @map("activity_type")
  activityDate DateTime    @map("activity_date") @db.Date
  description  String      @db.Text
  inputUsed    String?     @map("input_used") @db.VarChar(200)
  dosage       String?     @db.VarChar(100)
  photoUrl     String?     @map("photo_url") @db.VarChar(255)
  createdAt    DateTime    @default(now()) @map("created_at")
  updatedAt    DateTime    @updatedAt @map("updated_at")

  batch ProductionBatch @relation(fields: [batchId], references: [id], onDelete: Cascade)

  @@index([batchId, activityDate])
  @@map("production_processes")
}

model Harvest {
  id           Int          @id @default(autoincrement())
  lotCode      String       @unique @map("lot_code") @db.VarChar(30) // LOT-YYYYMMDD-XXX
  batchId      Int          @map("batch_id")
  harvestDate  DateTime     @map("harvest_date") @db.Date
  quantity     Decimal      @db.Decimal(10, 2)
  unit         String       @db.VarChar(50)
  qualityGrade QualityGrade @default(GRADE_A) @map("quality_grade")
  notes        String?      @db.Text
  isLocked     Boolean      @default(false) @map("is_locked") // True saat QR lot ini diterbitkan
  createdAt    DateTime     @default(now()) @map("created_at")
  updatedAt    DateTime     @updatedAt @map("updated_at")

  batch  ProductionBatch @relation(fields: [batchId], references: [id], onDelete: Restrict)
  qrCode QrCode?

  @@index([batchId, harvestDate])
  @@map("harvests")
}

model QrCode {
  id              Int       @id @default(autoincrement())
  harvestId       Int       @unique @map("harvest_id") // Constraint 1 Lot Panen = Maksimal 1 QR Code
  qrToken         String    @unique @map("qr_token") @db.VarChar(36) // UUID v4 acak
  status          QrStatus  @default(ACTIVE)
  statusReason    String?   @map("status_reason") @db.Text
  generatedById   Int       @map("generated_by_id")
  moderatedById   Int?      @map("moderated_by_id")
  moderatedAt     DateTime? @map("moderated_at")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  harvest     Harvest   @relation(fields: [harvestId], references: [id], onDelete: Restrict)
  generatedBy User      @relation("FarmerGeneratedQr", fields: [generatedById], references: [id], onDelete: Restrict)
  moderatedBy User?     @relation("AdminModeratedQr", fields: [moderatedById], references: [id], onDelete: SetNull)
  scanLogs    ScanLog[]

  @@index([status])
  @@index([generatedById])
  @@map("qr_codes")
}

model ScanLog {
  id         Int      @id @default(autoincrement())
  qrCodeId   Int      @map("qr_code_id")
  scannedVia String   @default("QR_TOKEN") @map("scanned_via") @db.VarChar(20) // QR_TOKEN | LOT_CODE
  ipAddress  String?  @map("ip_address") @db.VarChar(64)
  userAgent  String?  @map("user_agent") @db.VarChar(500)
  scannedAt  DateTime @default(now()) @map("scanned_at")

  qrCode QrCode @relation(fields: [qrCodeId], references: [id], onDelete: Cascade)

  @@index([qrCodeId, scannedAt])
  @@index([scannedAt])
  @@map("scan_logs")
}

model AuditLog {
  id         Int      @id @default(autoincrement())
  adminId    Int      @map("admin_id")
  action     String   @db.VarChar(100) // APPROVE_FARMER, REJECT_FARMER, DEACTIVATE_QR, dll.
  targetType String   @map("target_type") @db.VarChar(50) // USER | QR_CODE
  targetId   Int      @map("target_id")
  reason     String?  @db.Text
  metadata   Json?    // Ringkasan status sebelum/sesudah & kode referensi
  ipAddress  String?  @map("ip_address") @db.VarChar(64)
  createdAt  DateTime @default(now()) @map("created_at")

  admin User @relation(fields: [adminId], references: [id], onDelete: Restrict)

  @@index([adminId, createdAt])
  @@index([targetType, targetId])
  @@index([createdAt])
  @@map("audit_logs")
}
```

---

## 3. Daftar Lengkap REST API Endpoint

**Keterangan Middleware:**
- `Public`: Tanpa autentikasi.
- `Auth`: Wajib token Bearer JWT valid & cek real-time ke DB bahwa `user.status !== 'INACTIVE'`.
- `PetaniAll`: `Auth` + `role === 'PETANI'` (mencakup status `PENDING`, `REJECTED`, dan `ACTIVE` — khusus halaman profil & cek status verifikasi).
- `PetaniActive`: `Auth` + `role === 'PETANI'` + `status === 'ACTIVE'` (wajib terverifikasi untuk seluruh fitur operasional).
- `AdminOnly`: `Auth` + `role === 'ADMIN'` + `status === 'ACTIVE'`.
- `Upload(field)`: Middleware Multer (`jpg`, `jpeg`, `png`, `webp`, maks `2MB`).

### 3.1 Autentikasi & Pemulihan Akun (`/api/auth`)
| Method | Path | Middleware | Ringkasan Request | Ringkasan Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | `Public` | `{ fullName, email, phone, address, farmerGroup?, password }` | `201`: Akun petani dibuat dengan status `PENDING`. |
| `POST` | `/api/auth/login` | `Public` | `{ email, password }` | `200`: `{ token, user }` (termasuk `role`, `status`, `rejectionReason`). Tolak `403` jika `status === 'INACTIVE'`. |
| `GET` | `/api/auth/me` | `Auth` | Header `Authorization: Bearer <token>` | `200`: Data sesi pengguna & status verifikasi terbaru. |
| `POST` | `/api/auth/forgot-password` | `Public` | `{ email }` | `200`: Kirim link reset via SMTP / cetak jelas ke console server (*dev fallback*) + info mode dev. |
| `POST` | `/api/auth/reset-password` | `Public` | `{ token, newPassword }` | `200`: Password diperbarui, token ditandai `usedAt`. |

### 3.2 Profil Pengguna (`/api/profile`)
| Method | Path | Middleware | Ringkasan Request | Ringkasan Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/profile` | `Auth` | — | `200`: Data profil lengkap pengguna yang login. |
| `PUT` | `/api/profile` | `Auth`, `Upload('avatar')` | `multipart/form-data`: `{ fullName, phone, address, farmerGroup?, avatar? }` | `200`: Profil & foto profil berhasil diperbarui. |
| `PUT` | `/api/profile/password` | `Auth` | `{ currentPassword, newPassword, confirmPassword }` | `200`: Password berhasil diganti setelah verifikasi `currentPassword`. |

### 3.3 Dashboard & Operasional Petani (`/api/farmer`, `/api/lands`, `/api/products`)
| Method | Path | Middleware | Ringkasan Request | Ringkasan Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/farmer/dashboard` | `PetaniActive` | — | `200`: Ringkasan metrik milik petani (lahan aktif, produk, batch per status, lot panen, QR & total scan). |
| `GET` | `/api/lands` | `PetaniActive` | Query: `?status=&search=` | `200`: Daftar lahan milik petani sendiri + `_count.batches` & flag `hasRunningBatch`. |
| `GET` | `/api/lands/:id` | `PetaniActive` | Params: `id` | `200`: Detail lahan milik sendiri. |
| `POST` | `/api/lands` | `PetaniActive`, `Upload('photo')` | `multipart/form-data`: `{ name, address, latitude, longitude, area, areaUnit, soilType, photo? }` | `201`: Data lahan tersimpan dengan status `ACTIVE`. |
| `PUT` | `/api/lands/:id` | `PetaniActive`, `Upload('photo')` | `multipart/form-data`: data lahan | `200`: Data lahan diperbarui (koordinat dikunci bila lahan sudah terkait QR aktif). |
| `PATCH` | `/api/lands/:id/status` | `PetaniActive` | `{ status: 'ACTIVE' \| 'INACTIVE' }` | `200`: Ubah status lahan. Tolak `409` jika dinonaktifkan saat dipakai batch `BERJALAN`/`PANEN`. |
| `DELETE` | `/api/lands/:id` | `PetaniActive` | Params: `id` | `200`: Hapus lahan. Tolak `409` jika lahan pernah dipakai di batch mana pun. |
| `GET` | `/api/products` | `PetaniActive` | Query: `?category=&search=&activeOnly=` | `200`: Daftar komoditas milik petani sendiri + `_count.batches`. |
| `GET` | `/api/products/:id` | `PetaniActive` | Params: `id` | `200`: Detail produk milik sendiri. |
| `POST` | `/api/products` | `PetaniActive`, `Upload('photo')` | `multipart/form-data`: `{ name, category, variety, unit, description?, photo? }` | `201`: Produk baru tersimpan. |
| `PUT` | `/api/products/:id` | `PetaniActive`, `Upload('photo')` | `multipart/form-data`: data produk | `200`: Produk diperbarui (identitas inti komoditas dikunci jika sudah terbit di QR). |
| `DELETE` | `/api/products/:id` | `PetaniActive` | Params: `id` | `200`: Hapus produk hanya jika belum pernah dipakai pada batch produksi. |

### 3.4 Batch, Proses Produksi, Panen & QR Code Petani
| Method | Path | Middleware | Ringkasan Request | Ringkasan Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/batches` | `PetaniActive` | Query: `?status=&landId=&productId=&search=` | `200`: Daftar batch milik petani sendiri. |
| `POST` | `/api/batches` | `PetaniActive` | `{ productId, landId, plantingDate, seedSource, notes? }` | `201`: Batch dibuat (`BTC-YYYYMMDD-XXX`, status `BERJALAN`). |
| `GET` | `/api/batches/:id` | `PetaniActive` | Params: `id` | `200`: Detail batch lengkap (produk, lahan, timeline `processes`, `harvests` & `qrCode`). |
| `PUT` | `/api/batches/:id` | `PetaniActive` | `{ productId, landId, plantingDate, seedSource, notes? }` | `200`: Update batch. Tolak `423` jika `isLocked` (ada QR) atau `SELESAI`. |
| `DELETE` | `/api/batches/:id` | `PetaniActive` | Params: `id` | `200`: Hapus batch hanya jika belum terkunci QR dan belum memiliki panen. |
| `PATCH` | `/api/batches/:id/complete` | `PetaniActive` | — | `200`: Ubah status batch dari `PANEN` menjadi `SELESAI`. |
| `POST` | `/api/batches/:batchId/processes` | `PetaniActive`, `Upload('photo')` | `multipart/form-data`: `{ activityType, activityDate, description, inputUsed?, dosage?, photo? }` | `201`: Tambah proses produksi. Tolak jika batch terkunci QR atau `SELESAI`. |
| `PUT` | `/api/processes/:id` | `PetaniActive`, `Upload('photo')` | `multipart/form-data`: field proses | `200`: Ubah catatan proses. Tolak `423` jika batch terkunci QR atau `SELESAI`. |
| `DELETE` | `/api/processes/:id` | `PetaniActive` | Params: `id` | `200`: Hapus proses. Tolak jika batch terkunci QR, `SELESAI`, atau menyisakan 0 proses saat panen sudah ada. |
| `POST` | `/api/batches/:batchId/harvests` | `PetaniActive` | `{ harvestDate, quantity, unit, qualityGrade, notes? }` | `201`: Catat lot panen (`LOT-YYYYMMDD-XXX`). Otomatis ubah batch `BERJALAN` -> `PANEN`. |
| `PUT` | `/api/harvests/:id` | `PetaniActive` | `{ harvestDate, quantity, unit, qualityGrade, notes? }` | `200`: Edit lot panen. Tolak `423` jika lot sudah ber-QR (`harvest.isLocked`) atau batch `SELESAI`. |
| `DELETE` | `/api/harvests/:id` | `PetaniActive` | Params: `id` | `200`: Hapus lot panen jika belum ber-QR & batch belum `SELESAI`. |
| `POST` | `/api/harvests/:harvestId/qr` | `PetaniActive` | — | `201`: Terbitkan QR (`qrToken` UUID v4) + kunci `batch.isLocked = true` & `harvest.isLocked = true`. |
| `GET` | `/api/qr-codes` | `PetaniActive` | Query: `?status=&search=` | `200`: Daftar seluruh QR Code milik petani sendiri + total scan per QR. |
| `GET` | `/api/qr-codes/:id` | `PetaniActive` | Params: `id` | `200`: Detail QR Code + URL trace publik + `qrDataUrl` untuk preview. |
| `GET` | `/api/qr-codes/:id/download` | `PetaniActive` | Query: `?format=png\|svg` | `200`: Stream file gambar `.png` atau `.svg` siap cetak (`Content-Disposition: attachment`). |

### 3.5 Penelusuran Publik Konsumen (`/api/trace`)
| Method | Path | Middleware | Ringkasan Request | Ringkasan Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/trace/:code` | `Public` | Params: `:code` (`qr_token` UUID v4 atau `lot_code` `LOT-...`) | `200`: Data traceability lengkap (terproteksi tanpa data pribadi petani) + catat otomatis ke `scan_logs`. `404` jika tidak ditemukan; `403` (`QR_INACTIVE`) jika QR dinonaktifkan Admin. |

### 3.6 Panel Kontrol Admin (`/api/admin`)
| Method | Path | Middleware | Ringkasan Request | Ringkasan Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | `AdminOnly` | — | `200`: Statistik sistem menyeluruh & aktivitas/scan terbaru. |
| `GET` | `/api/admin/users` | `AdminOnly` | Query: `?status=&role=&search=&page=&limit=` | `200`: Daftar pengguna berpaginasi. |
| `GET` | `/api/admin/users/:id` | `AdminOnly` | Params: `id` | `200`: Detail pengguna beserta ringkasan jumlah lahan/batch/QR. |
| `POST` | `/api/admin/users` | `AdminOnly` | `{ fullName, email, phone, address, password }` | `201`: Tambah akun `ADMIN` baru + rekam ke `audit_logs`. |
| `PATCH` | `/api/admin/users/:id/verify` | `AdminOnly` | `{ decision: 'APPROVE' \| 'REJECT', reason? }` (reason wajib jika `REJECT`) | `200`: Set status `ACTIVE` atau `REJECTED` + kirim notifikasi + rekam `audit_logs`. |
| `PATCH` | `/api/admin/users/:id/status` | `AdminOnly` | `{ status: 'ACTIVE' \| 'INACTIVE', reason }` | `200`: Aktifkan / nonaktifkan akun pengguna + rekam `audit_logs`. |
| `POST` | `/api/admin/users/:id/reset-password` | `AdminOnly` | `{ newPassword? }` (atau generate password/link reset) | `200`: Reset password pengguna + notifikasi email/console + rekam `audit_logs`. |
| `GET` | `/api/admin/qr-codes` | `AdminOnly` | Query: `?status=&search=&page=&limit=` | `200`: Daftar seluruh QR Code sistem + info petani, produk, lot & jumlah scan. |
| `PATCH` | `/api/admin/qr-codes/:id/status` | `AdminOnly` | `{ status: 'ACTIVE' \| 'INACTIVE', reason }` (reason wajib) | `200`: Nonaktifkan / aktifkan kembali QR + rekam `audit_logs`. |
| `GET` | `/api/admin/qr-codes/:id/preview` | `AdminOnly` | Params: `id` | `200`: Preview QR Code & detail moderasi bagi Admin. |
| `GET` | `/api/admin/lands` | `AdminOnly` | Query: `?search=&status=&page=&limit=` | `200`: Tampilan *read-only* seluruh lahan di sistem. |
| `GET` | `/api/admin/batches` | `AdminOnly` | Query: `?status=&search=&page=&limit=` | `200`: Tampilan *read-only* seluruh batch produksi di sistem. |
| `GET` | `/api/admin/batches/:id` | `AdminOnly` | Params: `id` | `200`: Detail *read-only* batch, timeline proses & panen. |
| `GET` | `/api/admin/scan-logs` | `AdminOnly` | Query: `?search=&page=&limit=` | `200`: Daftar log pemindaian publik (`scan_logs`). |
| `GET` | `/api/admin/audit-logs` | `AdminOnly` | Query: `?action=&page=&limit=` | `200`: Daftar log audit seluruh tindakan Admin (`audit_logs`). |

---

## 4. Rancangan Aturan Validasi & *Data Locking* (Aturan Bisnis)

### 4.1 Validasi Input, Tanggal & File Upload
1. **Validasi Skema Zod (Bahasa Indonesia):**
   - Seluruh endpoint memvalidasi tipe data, panjang karakter, format email, password minimal 8 karakter, angka positif (`area > 0`, `quantity > 0`), serta rentang koordinat geografis (`latitude` antara `-90` s/d `90`, `longitude` antara `-180` s/d `180`).
2. **Normalisasi Tanggal Kalender Lokal (WIB):**
   - Perbandingan tanggal (`plantingDate`, `activityDate`, `harvestDate` terhadap hari ini) dilakukan menggunakan representasi tanggal kalender lokal `YYYY-MM-DD` (zona waktu `Asia/Jakarta`) agar tidak terjadi penolakan keliru akibat selisih jam UTC pada dini/pagi hari.
   - `plantingDate <= today` (tidak boleh tanggal masa depan).
   - `plantingDate <= activityDate <= today` (proses tidak boleh mendahului tanggal tanam dan tidak boleh melebihi hari ini).
   - `plantingDate <= harvestDate <= today` (panen tidak boleh mendahului tanggal tanam dan tidak boleh melebihi hari ini).
3. **Validasi Upload File (`multer`):**
   - Hanya menerima MIME type `image/jpeg`, `image/jpg`, `image/png`, `image/webp` beserta pencocokan ekstensi file.
   - Ukuran maksimal `2 MB` (`2 * 1024 * 1024` bytes); jika terlampaui, error handler mengembalikan pesan Bahasa Indonesia: *"Ukuran gambar maksimal adalah 2MB"*.

### 4.2 Keamanan Hak Akses, Status Akun & Privasi Data
1. **Blokir Akun `INACTIVE`:** Ditolak saat login (`POST /api/auth/login`) maupun pada middleware `Auth` jika akun dinonaktifkan Admin saat sesi JWT masih aktif.
2. **Pembatasan Petani `PENDING` & `REJECTED`:**
   - Tetap diizinkan login dan mengakses `/api/auth/me` serta `/api/profile` (lihat/ubah profil & ganti password).
   - Seluruh endpoint operasional (`/api/farmer/*`, `/api/lands/*`, `/api/products/*`, `/api/batches/*`, `/api/processes/*`, `/api/harvests/*`, `/api/qr-codes/*`) dilindungi `requireVerifiedFarmer` yang mengembalikan `403 Forbidden` jika `user.status !== 'ACTIVE'`.
3. **Ownership Check Ketat:** Setiap operasi baca/ubah/hapus oleh Petani selalu memverifikasi `resource.farmerId === req.user.id` (atau melalui relasi induk `batch.farmerId === req.user.id`).
4. **Proteksi Privasi Publik (Anti-Data Leak):**
   - Query `trace.service.js` wajib menggunakan `select` eksplisit pada relasi `farmer`: **hanya** mengambil `{ fullName: true, farmerGroup: true }`. Field `email`, `phone`, `address` (alamat rumah), dan kredensial tidak pernah diambil maupun dikirim ke response API publik.
   - Tidak ada fitur hapus akun mandiri bagi Petani demi menjaga keutuhan histori QR Code publik.

### 4.3 Matriks *Data Locking* & Integritas Siklus Produksi

| Kondisi / State Siklus | Data Lahan | Data Induk Batch | Catatan Proses Produksi | Lot Panen (Sudah Ber-QR) | Lot Panen Susulan (Belum Ber-QR) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Batch `BERJALAN` (0 QR)** | Tidak bisa dihapus permanen & tidak bisa dinonaktifkan | Bisa diubah / dihapus (jika 0 panen) | Bisa tambah, ubah, hapus | *(Belum ada)* | Bisa dicatat jika jumlah proses $\ge 1$ (otomatis ubah batch ke `PANEN`) |
| **Batch `PANEN` (0 QR)** | Tidak bisa dihapus permanen & tidak bisa dinonaktifkan | Bisa diubah; tidak bisa dihapus | Bisa tambah/ubah; hapus ditolak bila menyisakan 0 proses | *(Belum ada)* | Bisa tambah panen baru, ubah, hapus, atau **Generate QR** |
| **Batch `PANEN` ($\ge 1$ QR Terbit / `batch.isLocked = true`)** | Tidak bisa dihapus permanen, tidak bisa dinonaktifkan, koordinat dikunci | **DIKUNCI (Read-Only)** | **DIKUNCI TOTAL (Read-Only)**: tambah/ubah/hapus ditolak (`423 Locked`) | **DIKUNCI (Read-Only)** & tolak generate QR ulang (`409 Conflict`) | **Tetap bisa tambah lot panen susulan**, edit lot yang belum ber-QR, & Generate QR untuk lot baru |
| **Batch `SELESAI`** | Tidak bisa dihapus permanen; **bisa dinonaktifkan** jika tidak dipakai batch aktif lain | **DIKUNCI (Read-Only)** | **DIKUNCI TOTAL (Read-Only)** | **DIKUNCI (Read-Only)** | Tidak bisa menambah/mengubah panen baru; lot lama yang belum ber-QR masih boleh diterbitkan QR-nya |

---

## 5. Daftar Halaman Frontend & Alur Navigasi per Aktor

Seluruh halaman dirancang responsif dengan pendekatan **mobile-first** (diuji rapi mulai lebar layar `360px`) menggunakan tema agraris modern (**Emerald/Forest Green** `#059669` / `#065f46`, latar netral **Slate/Off-White** `#f8fafc`, badge warna semantik, modal konfirmasi aksi kritis, dan toast Bahasa Indonesia).

### 5.1 Halaman Publik (Konsumen & Tamu — Tanpa Login)
1. `/` (`HomePage`): Landing page informatif AgriTrace, cara kerja traceability dari kebun ke meja makan, tombol cepat menuju Telusuri Produk & Daftar sebagai Petani.
2. `/telusuri` (`TelusuriPage`): Form input manual `lot_code` (contoh: `LOT-20261115-001`) atau `qr_token` UUID, tombol contoh kode demo untuk pengujian cepat, serta panduan cara memindai QR Code pada kemasan.
3. `/trace/:code` (`TraceResultPage`): Halaman hasil penelusuran *mobile-first* yang menampilkan:
   - Badge keaslian **QR Terverifikasi & Aktif** beserta kode Batch & Lot.
   - Kartu informasi komoditas (foto, nama produk, kategori, varietas, deskripsi).
   - Identitas produsen publik (**hanya Nama Petani & Nama Kelompok Tani**).
   - Detail asal lahan (nama kebun/lahan, desa/kecamatan, luas, jenis tanah, foto lahan) + **Peta Interaktif Leaflet** dengan marker & popup koordinat.
   - **Timeline Kronologis Proses Produksi** (tanggal, badge jenis kegiatan, deskripsi, pupuk/pestisida & dosis, serta preview foto bukti).
   - Kartu detail hasil panen (tanggal panen, volume & satuan, grade kualitas, catatan).
   - Tampilan khusus peringatan yang jelas apabila kode tidak ditemukan atau QR Code sedang **Dinonaktifkan oleh Admin** beserta tombol kembali ke `/telusuri`.
4. `/login` (`LoginPage`), `/register` (`RegisterPage`), `/lupa-password` (`ForgotPasswordPage`), `/reset-password` (`ResetPasswordPage`).

### 5.2 Halaman Petani (`/petani/*`)
- **Untuk Petani `PENDING` atau `REJECTED` (Akses Terbatas):**
  1. `/petani/status-verifikasi` (`FarmerVerificationPage`): Menampilkan Banner Status Verifikasi (`Menunggu Verifikasi Admin` berwarna kuning amber, atau `Pendaftaran Ditolak` berwarna merah lengkap dengan kotak **Alasan Penolakan** dari Admin) serta panduan langkah selanjutnya.
  2. `/petani/profil` (`FarmerProfilePage`): Mengizinkan pembaruan biodata, foto profil, dan ganti password. Semua menu operasional di sidebar ditampilkan terkunci (*disabled* dengan ikon gembok) dan dijaga oleh `VerifiedFarmerRoute`.
- **Untuk Petani `ACTIVE` (Akses Penuh):**
  1. `/petani/dashboard` (`FarmerDashboardPage`): Ringkasan kartu statistik, batch aktif terkini, dan pintasan aksi cepat.
  2. `/petani/lahan`, `/petani/lahan/tambah`, `/petani/lahan/:id/edit`: Daftar kartu/tabel lahan, filter status, **Leaflet Map Picker** (klik peta, geser marker, atau tombol *"Gunakan Lokasi Saya"* via Geolocation API), serta aksi nonaktifkan/hapus dengan modal konfirmasi.
  3. `/petani/produk`, `/petani/produk/tambah`, `/petani/produk/:id/edit`: Manajemen katalog produk/komoditas pertanian.
  4. `/petani/batch`, `/petani/batch/tambah`: Daftar musim tanam dengan filter status (`BERJALAN`, `PANEN`, `SELESAI`) & pembuatan batch baru.
  5. `/petani/batch/:id` (`BatchDetailPage`): Halaman kerja terpadu musim tanam yang memuat:
     - Header informasi batch, indikator status gembok **Data Terkunci (QR Terbit)**, dan tombol **"Selesaikan Batch"** (dengan modal konfirmasi).
     - Tab/Seksi **Timeline Proses Produksi** (form modal tambah/edit kegiatan + upload foto bukti; otomatis *read-only* saat terkunci).
     - Tab/Seksi **Data Panen Bertahap & QR Code** (form catat panen per lot, tombol **Generate QR Code** dengan peringatan *data locking*, serta modal preview QR + tombol **Download PNG** & **Download SVG**).
  6. `/petani/qr-codes` (`FarmerQrListPage`): Galeri seluruh QR Code yang telah diterbitkan petani, jumlah pemindaian konsumen, tautan uji halaman publik, dan unduh ulang PNG/SVG.
  7. `/petani/profil` (`FarmerProfilePage`): Edit profil & ganti password.

### 5.3 Halaman Admin (`/admin/*`)
1. `/admin/dashboard` (`AdminDashboardPage`): Statistik agregat sistem (petani aktif/pending, lahan, batch, QR aktif/nonaktif, total scan publik) & daftar pendaftaran petani terbaru yang menunggu verifikasi.
2. `/admin/pengguna` (`AdminUsersPage`): Tabel manajemen pengguna dengan tab filter (`PENDING`, `ACTIVE`, `REJECTED`, `INACTIVE`), tombol tambah Admin baru, modal **Setujui / Tolak Pendaftaran** (input alasan wajib saat menolak), aktifkan/nonaktifkan akun, dan reset password pengguna.
3. `/admin/qr-codes` (`AdminQrCodesPage`): Daftar seluruh QR Code lintas petani, preview QR, jumlah scan, serta aksi **Nonaktifkan / Aktifkan Kembali QR Code** dengan modal input alasan wajib.
4. `/admin/data-sistem` (`AdminExplorerPage`): Penjelajah *read-only* seluruh data Lahan (lengkap dengan preview peta) dan seluruh Batch Produksi (lengkap dengan modal detail timeline proses & panen).
5. `/admin/scan-logs` (`AdminScanLogsPage`): Riwayat pemindaian konsumen publik (`timestamp`, kode lot, produk, metode telusur, IP & browser/perangkat).
6. `/admin/audit-logs` (`AdminAuditLogsPage`): Riwayat jejak audit permanen atas setiap tindakan moderasi/manajemen yang dilakukan Admin.
7. `/admin/profil` (`AdminProfilePage`): Pengaturan profil & ganti password Admin.

### 5.4 Diagram Alur Navigasi Aktor

```mermaid
flowchart TD
    Guest["Pengunjung / Konsumen Publik"] --> Home["/ (Beranda)"]
    Guest --> Telusuri["/telusuri (Input Lot / Token)"]
    Telusuri --> Trace["/trace/:code (Hasil Traceability + Peta + Timeline)"]
    Guest --> ScanQR["Scan QR Kemasan"] --> Trace

    Guest --> Login["/login"]
    Guest --> Register["/register (Daftar Petani -> Status PENDING)"] --> Login

    Login -->|Status INACTIVE| Blocked["Login Ditolak (Pesan Akun Nonaktif)"]
    Login -->|Role ADMIN| AdminDash["/admin/dashboard"]
    Login -->|Role PETANI: PENDING / REJECTED| FarmerWait["/petani/status-verifikasi & /petani/profil (Operasional Diblokir)"]
    Login -->|Role PETANI: ACTIVE| FarmerDash["/petani/dashboard"]

    FarmerDash --> Lands["/petani/lahan (Leaflet Picker)"]
    FarmerDash --> Products["/petani/produk"]
    FarmerDash --> Batches["/petani/batch"]
    Batches --> BatchDetail["/petani/batch/:id (Proses -> Panen Lot -> Generate QR & Kunci Data)"]

    AdminDash --> AdminUsers["/admin/pengguna (Verifikasi, Status, Reset PW)"]
    AdminDash --> AdminQR["/admin/qr-codes (Moderasi Aktif/Nonaktif QR)"]
    AdminDash --> AdminReadOnly["/admin/data-sistem, /admin/scan-logs, /admin/audit-logs"]
```

---

## 6. Strategi *Database Seeder* (`backend/prisma/seed.js`)

Agar aplikasi dapat langsung diuji secara menyeluruh pada seluruh skenario normal maupun skenario gagal (*edge cases*) begitu dijalankan secara lokal, `prisma/seed.js` akan bersifat *idempotent* (membersihkan data lama secara berurutan, membuat aset gambar sampel lokal di `/backend/uploads/` agar tampil tanpa koneksi internet selain peta, lalu mengisi data realistis berikut):

### 6.1 Akun Pengguna Demo (Password seragam ter-hash bcrypt, misal `Password123!`)
1. **Admin Utama (`ACTIVE`):** `admin@agritrace.id` — Administrator Sistem AgriTrace.
2. **Petani Terverifikasi 1 (`ACTIVE`):** `budi@agritrace.id` — Budi Santoso (*Kelompok Tani Harapan Mukti*, Lembang, Kab. Bandung Barat).
3. **Petani Terverifikasi 2 (`ACTIVE`):** `siti@agritrace.id` — Siti Rahmawati (*Gapoktan Organik Merapi*, Pakem, Kab. Sleman).
4. **Petani Menunggu Verifikasi (`PENDING`):** `agus.pending@agritrace.id` — Agus Pratama (siap diuji login terbatas & tombol Setujui/Tolak di halaman Admin).
5. **Petani Ditolak (`REJECTED`):** `rina.ditolak@agritrace.id` — Rina Kartika, lengkap dengan `rejectionReason`: *"Data lokasi desa dan nomor kontak kelompok tani belum valid. Silakan perbarui profil Anda dan hubungi pengurus."* (siap diuji tampilan Banner Alasan Penolakan).
6. **Petani Dinonaktifkan (`INACTIVE`):** `doni.nonaktif@agritrace.id` — Doni Kusuma (siap diuji penolakan login F-01).

### 6.2 Data Lahan, Produk, Batch, Proses, Panen & QR Code Siap Uji
1. **4 Data Lahan dengan Koordinat GPS Riil Indonesia:**
   - *Kebun Lereng Tangkuban* (Lembang, `-6.8034500, 107.6182400`, Tanah Andosol, `2500 M2`, `ACTIVE`) — terkait batch `SELESAI` & batch `PANEN` (menguji penolakan nonaktifkan & penolakan hapus permanen).
   - *Blok Sawah Cibodas* (Lembang, `-6.8211300, 107.6354100`, Tanah Latosol, `1.20 HEKTAR`, `ACTIVE`) — belum pernah dipakai batch mana pun (menguji fitur hapus permanen & nonaktifkan lahan).
   - *Kebun Organik Kaliurang* (Sleman, `-7.6184200, 110.4251800`, Tanah Regosol Vulkanik, `0.85 HEKTAR`, `ACTIVE`) — hanya terkait batch `SELESAI` (menguji skenario boleh dinonaktifkan tetapi ditolak jika dihapus permanen).
   - *Lahan Cadangan Cisarua* (Bandung Barat, `INACTIVE`) — contoh lahan nonaktif yang tidak muncul di pilihan pembuatan batch baru.
2. **4 Produk Komoditas:**
   - *Kopi Arabika Java Preanger* (Perkebunan, Varietas Sigararutang, satuan `kg`).
   - *Tomat Beef Organik* (Sayuran Buah, Varietas Momotaro, satuan `kg`).
   - *Cabai Merah Keriting* (Sayuran Bumbu, Varietas Lado F1, satuan `kg`).
   - *Beras Merah Organik Merapi* (Pangan/Serealia, Varietas Mandel Handayani, satuan `pack`).
3. **4 Skenario Batch Produksi & QR Code:**
   - **Skenario A — Batch `SELESAI` & QR Code `ACTIVE` Siap Pindai (`BTC-20260910-001`):**
     - Komoditas *Kopi Arabika Java Preanger* milik Budi Santoso, `isLocked = true`.
     - Memiliki **5 catatan proses produksi kronologis** (`PENGOLAHAN_LAHAN`, `PENANAMAN`, `PEMUPUKAN`, `PENGAIRAN`, `PENGENDALIAN_HAMA`) lengkap dengan input organik, dosis, dan foto bukti.
     - Memiliki **2 lot panen bertahap**: `LOT-20261120-001` (`Grade A`, 120 kg) dan `LOT-20261127-001` (`Grade B`, 85 kg), keduanya sudah memiliki **QR Code `ACTIVE`** dengan UUID v4 deterministik untuk kemudahan pengujian langsung di `/telusuri` dan `/trace/:code`, serta sampel riwayat `scan_logs`.
   - **Skenario B — Batch `PANEN` Bertahap & Terkunci Sebagian (`BTC-20261005-001`):**
     - Komoditas *Tomat Beef Organik* milik Budi Santoso, `status = PANEN`, `isLocked = true`.
     - Memiliki 4 catatan proses produksi.
     - Lot Panen 1 (`LOT-20261201-001`) **sudah ber-QR `ACTIVE`** (terkunci), sedangkan Lot Panen 2 (`LOT-20261205-001`) **belum ber-QR** (siap dipakai menguji Generate QR baru, tambah Lot Panen ke-3, tombol *"Selesaikan Batch"*, sekaligus membuktikan bahwa edit proses produksi ditolak karena Lot 1 sudah ber-QR).
   - **Skenario C — Batch `BERJALAN` Belum Terkunci (`BTC-20261118-001`):**
     - Komoditas *Cabai Merah Keriting* milik Budi Santoso, `status = BERJALAN`, `isLocked = false`.
     - Memiliki 2 catatan proses produksi dan 0 panen (siap dipakai menguji tambah/edit/hapus proses produksi dan pencatatan panen pertama).
   - **Skenario D — Batch dengan QR Code `INACTIVE` / Diblokir Admin (`BTC-20260815-001`):**
     - Komoditas *Beras Merah Organik Merapi* milik Siti Rahmawati (`LOT-20261125-001`) dengan QR Code berstatus `INACTIVE` karena moderasi Admin, lengkap dengan `statusReason` dan jejak `audit_logs` awal (siap dipakai menguji halaman peringatan QR bermasalah di `/trace/:code` serta tombol Aktifkan Kembali oleh Admin).
