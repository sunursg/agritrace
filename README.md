# 🌱 AgriTrace — Sistem Traceability Produk Pertanian Berbasis Web

**AgriTrace** adalah aplikasi web *full-stack* untuk ketertelusuran (*traceability*) produk pertanian dari hulu ke hilir. Aplikasi ini memungkinkan **Petani** mencatat asal-usul lahan berkoordinat GPS, musim tanam (*batch*), timeline proses budidaya, panen bertahap (*lot*), hingga menerbitkan **QR Code** kemasan anti-manipulasi (*data locking*). **Konsumen Publik** dapat menelusuri riwayat keaslian produk tanpa login pada tampilan *mobile-first* (mulai lebar layar `360px`), sementara **Administrator** memverifikasi pendaftaran petani, mengawasi status QR Code, serta memantau log pemindaian dan audit sistem.

---

## ✨ Fitur Utama (F-01 s/d F-10)

1. **F-01 Login & Pemulihan Akun:** Autentikasi JWT, penolakan akun `INACTIVE`, alur Lupa & Reset Password berbasis token berbatas waktu (dilengkapi *Dev Console Mailer Fallback* saat berjalan lokal tanpa SMTP).
2. **F-02 Registrasi Petani:** Pendaftaran publik Petani dengan status awal `PENDING` (menunggu verifikasi Admin). Petani `PENDING`/`REJECTED` tetap dapat login ke halaman Status & Profil, tetapi seluruh fitur operasional diblokir di backend dan frontend.
3. **F-03 Manajemen Data Lahan:** Pemilihan titik koordinat via **Leaflet Map Picker** (klik peta, geser marker, atau deteksi GPS Geolocation browser), proteksi *soft-deactivate* lahan ber-batch, serta penolakan penonaktifan lahan yang sedang digunakan batch aktif (`BERJALAN` / `PANEN`).
4. **F-04 Manajemen Produk & Batch:** Katalog komoditas dan musim tanam dengan kode unik otomatis `BTC-YYYYMMDD-XXX` serta siklus status `BERJALAN` → `PANEN` → `SELESAI`.
5. **F-05 Pencatatan Proses Produksi:** Timeline kronologis 6 kategori kegiatan budidaya lengkap dengan input pupuk/pestisida, dosis, foto bukti, dan validasi rentang tanggal ketat.
6. **F-06 Pencatatan Panen Bertahap:** Satu batch mendukung banyak lot panen (`LOT-YYYYMMDD-XXX`), wajib minimal 1 proses produksi sebelum panen, otomatis mengubah batch menjadi `PANEN`, dan dilengkapi tombol **Selesaikan Batch**.
7. **F-07 Generate QR Code & *Data Locking*:** Penerbitan QR Code unik ber-token acak **UUID v4** per lot panen dengan unduhan siap cetak format **PNG** & **SVG**. Menerbitkan QR pertama otomatis **mengunci permanen** (*read-only*) data induk batch, seluruh catatan proses produksi, dan lot panen ber-QR, sambil tetap mengizinkan pencatatan panen susulan sebelum batch diselesaikan.
8. **F-08 Penelusuran Produk Publik:** Pencarian manual (`/telusuri`) maupun hasil pindai (`/trace/:code`) menggunakan `qr_token` atau `lot_code`, menampilkan peta interaktif Leaflet, timeline budidaya, pencatatan otomatis ke `scan_logs`, serta **proteksi ketat privasi data pribadi petani** (email, nomor HP, dan alamat rumah petani tidak pernah diekspos).
9. **F-09 Panel Pengawasan Admin:** Statistik sistem, verifikasi pendaftaran Petani (Setujui / Tolak dengan alasan wajib), aktif/nonaktif akun, reset password pengguna, tambah Admin baru, moderasi aktif/nonaktif QR Code, tampilan *read-only* seluruh lahan/batch, `scan_logs`, dan `audit_logs`.
10. **F-10 Profil Pengguna:** Pembaruan biodata, foto profil, dan ganti password dengan verifikasi password lama.

---

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js (Modular Architecture), Prisma ORM, MySQL, JWT (`jsonwebtoken`), `bcryptjs`, `zod`, `multer` (upload gambar lokal maks 2MB), `qrcode` (PNG & SVG), `nodemailer`.
- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, Axios (JWT Interceptor), `react-leaflet` + `leaflet` (OpenStreetMap), `lucide-react`.

---

## 🚀 Panduan Instalasi & Menjalankan Lokal

### 1. Prasyarat
- **Node.js** versi `18+` (direkomendasikan `v20` atau `v22`) & `npm`
- **MySQL Server** aktif secara lokal (contoh: Laragon, XAMPP, atau MySQL Community Server pada port `3306`)

### 2. Konfigurasi & Menjalankan Backend (`/backend`)
Buka terminal pertama pada direktori proyek:

```bash
cd backend
npm install
```

Salin file `.env.example` menjadi `.env` (jika belum ada) dan sesuaikan `DATABASE_URL` dengan kredensial MySQL lokal Anda:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
DATABASE_URL="mysql://root:@localhost:3306/agritrace_db"
JWT_SECRET="agritrace_dev_secret_key_2026_secure"
JWT_EXPIRES_IN="7d"

# Opsional: Kosongkan untuk mengaktifkan Dev Mailer Fallback di console server
SMTP_HOST=""
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=""
SMTP_PASS=""
SMTP_FROM="AgriTrace <noreply@agritrace.id>"
```

Jalankan migrasi database Prisma dan *database seeder*:

```bash
npx prisma migrate dev --name init
npm run prisma:seed
```

Jalankan server backend:

```bash
npm run dev
```
> Server Backend akan berjalan di `http://localhost:5000` (API di `http://localhost:5000/api` dan gambar statis di `http://localhost:5000/uploads`).

---

### 3. Konfigurasi & Menjalankan Frontend (`/frontend`)
Buka terminal kedua pada direktori proyek:

```bash
cd frontend
npm install
```

Pastikan file `frontend/.env` berisi:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_BACKEND_ORIGIN=http://localhost:5000
```

Jalankan server pengembangan Vite:

```bash
npm run dev
```
> Buka aplikasi di browser melalui **`http://localhost:5173`**.

---

## 🔑 Kredensial Akun Demo (Hasil Seeder)

Seluruh akun demo menggunakan password yang sama: **`Password123!`**

| Role | Status Akun | Email | Keterangan Pengujian |
| :--- | :--- | :--- | :--- |
| **ADMIN** | `ACTIVE` | `admin@agritrace.id` | Akses penuh verifikasi petani, moderasi QR, data sistem, scan log & audit log |
| **PETANI** | `ACTIVE` | `budi@agritrace.id` | Petani terverifikasi (*Kelompok Tani Harapan Mukti*, Lembang) dengan 3 lahan, 3 produk, & 3 skenario batch |
| **PETANI** | `ACTIVE` | `siti@agritrace.id` | Petani terverifikasi (*Gapoktan Organik Merapi*, Sleman) |
| **PETANI** | `PENDING` | `agus.pending@agritrace.id` | Bisa login ke halaman Status Verifikasi & Profil, seluruh menu operasional terkunci |
| **PETANI** | `REJECTED` | `rina.ditolak@agritrace.id` | Bisa login dan menampilkan Banner Alasan Penolakan dari Admin |
| **PETANI** | `INACTIVE` | `doni.nonaktif@agritrace.id` | Ditolak saat mencoba login (`403 Account Inactive`) |

---

## 🔍 Contoh Kode Penelusuran Publik Siap Uji (`/telusuri` & `/trace/:code`)

Tanpa perlu login, buka `http://localhost:5173/telusuri` dan uji kode berikut:

1. **QR Code Aktif & Terverifikasi — Kopi Arabika Java Preanger:**
   - **Kode Lot:** `LOT-20261120-001`
   - **QR Token:** `550e8400-e29b-41d4-a716-446655440001`
   - **URL Langsung:** `http://localhost:5173/trace/550e8400-e29b-41d4-a716-446655440001`

2. **QR Code Aktif (Batch Panen Bertahap) — Tomat Beef Organik:**
   - **Kode Lot:** `LOT-20261201-001`
   - **QR Token:** `550e8400-e29b-41d4-a716-446655440003`
   - *(Catatan: Pada akun `budi@agritrace.id`, Batch `BTC-20261005-001` juga memiliki `LOT-20261205-001` yang sengaja belum ber-QR agar Anda dapat langsung mencoba klik tombol **Generate QR Code** dan mengunduh PNG/SVG).*

3. **Contoh QR Code Dinonaktifkan Admin — Beras Merah Organik Merapi:**
   - **Kode Lot:** `LOT-20261125-001`
   - **QR Token:** `550e8400-e29b-41d4-a716-446655440004`
   - Menampilkan halaman peringatan keamanan bahwa QR Code sedang dinonaktifkan beserta alasan moderasi Admin.

---

## 🧪 Pengujian Otomatis (Cypress E2E & REST API)

Proyek ini dilengkapi suite pengujian otomatis **Cypress.js** yang menguji antarmuka Front End (`cypress/e2e/frontend.cy.js`) maupun endpoint Back End REST API (`cypress/e2e/backend-api.cy.js`).

Pastikan server **Backend** (`http://localhost:5000`) dan **Frontend** (`http://localhost:5173`) sedang berjalan, lalu jalankan dari root proyek:

```bash
# Menjalankan seluruh skenario secara headless di terminal
npm run cy:run

# Membuka antarmuka interaktif Cypress Test Runner
npm run cy:open
```

---

## 📧 Catatan Mode Lokal (*Dev Mailer Fallback*)

Apabila `SMTP_HOST`, `SMTP_USER`, dan `SMTP_PASS` pada `backend/.env` dibiarkan kosong, sistem secara otomatis mengaktifkan **Dev Mailer Fallback**:
- Tidak menghasilkan *error* SMTP saat dijalankan secara lokal.
- Tautan **Reset Password** dan isi email **Notifikasi Verifikasi Petani** dicetak dalam kotak berformat rapi di terminal backend Express, serta menampilkan informasi pembantu pada mode pengembangan.
