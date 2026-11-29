# Bengkel-Peby-Motor

Sistem Informasi Operasional & Website Resmi **Bengkel Peby Motor Central** (4 Cabang Jabodetabek: Depok, Jakarta Timur, Pamulang, Bekasi), dibangun dengan **Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + Prisma ORM + PostgreSQL 16**.

Seluruh fitur, validasi bisnis, skema 14 tabel database, dan tampilan UI/UX diselaraskan 1:1 dengan dokumen **SKPL (`Detail_FP_Analisa_Kebutuhan_V3.xlsx` — 30 Use Case Scenario & Class Diagram)** serta **Figma Design System v2.0**.

---

## Arsitektur & Fitur Utama

### 1. Website Publik Customer (`/`, `/cek-status`)
* **Landing Page DB-Driven (`/`)**: Hero dengan Quick-Check Status Servis, Tab Layanan (`Servis Motor & Upgrade CVT` ↔ `Bengkel Mobil`, otomatis disembunyikan jika layanan mobil kosong di DB), Etalase 43 Foto Produk Official Shopee + Filter Kategori, **Modal Quick View Produk** (kompatibilitas motor & stok real-time 4 cabang), **Modal Booking Servis via WhatsApp**, serta Profil 4 Cabang Jabodetabek.
* **Pelacakan Resi & Plat Nomor Real-Time (`/cek-status`)**: Tanpa login (mendukung scan QR Code `/cek-status?q=...`), menampilkan Progress Stepper 5 Tahap (*Antrean → Inspeksi → Sedang Dikerjakan → Quality Check → Siap Diambil*), rincian estimasi biaya, dan validasi `"Data tidak ditemukan"`.

### 2. Owner Portal (`/owner/*`)
* **Dashboard Operasional 4 Cabang (`/owner`)**: KPI lintas cabang, performa & target bulanan per cabang, grafik **Tren Pendapatan Mingguan (Recharts)**, proporsi pendapatan, Alert Stok Menipis (`< 5` unit), log audit aktivitas, serta Modal Filter Cabang (`Tampilkan Semua` atau per cabang).
* **3 Laporan Lengkap (`/owner/laporan/{transaksi,stok,servis}`)**: Filter periode/cabang/metode/status, sorting `↕`, pagination, drill-down **Detail Nota & Servis**, Empty State `"Tidak ada data transaksi"`, **Export Excel (`.xlsx`)**, dan **Cetak / Export PDF**.

### 3. Admin Cabang Portal (`/admin/*`) — Isolasi Per Cabang
* **Master Spare Part (`/admin/master`)**: CRUD katalog SKU + validasi duplikat `"Kode barang telah terdaftar"`, upload foto (`StorageAdapter`: lokal / siap Supabase Storage) atau pilih galeri Shopee, dan konfirmasi soft-delete SKU.
* **Kelola Stok (`/admin/stok`)**: Kontrol stok fisik cabang dengan row-locking database (`SELECT ... FOR UPDATE`) anti-minus (`"Stok tidak mencukupi"`).
* **Kelola Harga & Riwayat (`/admin/harga`)**: Validasi tipe data numerik `"Input harga harus berupa angka"` dan pencatatan otomatis ke log `price_histories`.
* **Kasir POS (`/admin/kasir`)**: Keranjang dengan auto-hitung subtotal & kembalian (`Tunai`, `QRIS`, `Transfer`), pemotongan stok atomik, serta **Struk Nota Lunas siap Printer Thermal 58mm/80mm**.
* **Manajemen Servis (`/admin/servis`)**: Pendaftaran cepat + validasi format plat nomor, **Cetak Resi + QR Code Pelacakan + Kirim WA**, form terpisah *Keluhan Awal* & *Kerusakan Teknis*, tambah/hapus spare part terhubung stok cabang atomik (potong & kembalikan otomatis), serta Riwayat Servis Plat Nomor (`"Pelanggan baru, riwayat kosong"` bila baru).

### 4. Mobile Mekanik Workbench PWA (`/mekanik/*`)
* Antarmuka mobile-first (installable PWA via `manifest.webmanifest`) dengan Bottom Navigation 3 tab: **Antrean** (update keluhan/kerusakan, part, dan transisi status 5 tahap), **Riwayat Plat**, dan **Profil & Shift**.

---

## Skema Database (PostgreSQL — 14 Tabel Normalisasi)
Didefinisikan di [`web/prisma/schema.prisma`](web/prisma/schema.prisma) beserta migrasi SQL awal [`web/prisma/migrations/`](web/prisma/migrations/):
`branches`, `users`, `customers`, `motors`, `service_catalogs`, `spare_parts`, `branch_stocks`, `stock_movements`, `price_histories`, `pos_transactions`, `pos_transaction_items`, `service_orders`, `service_order_parts`, `service_status_logs`.

---

## Cara Menjalankan Secara Lokal

### Prasyarat
* **Node.js 20+** (disarankan Node 22/24)
* **Docker Desktop** (untuk menjalankan PostgreSQL 16 lokal)

### Langkah Setup
```bash
cd web
cp .env.example .env

# 1. Jalankan PostgreSQL 16 via Docker Compose
docker compose up -d

# 2. Install dependencies
npm install

# 3. Generate Prisma Client, jalankan migrasi SQL & seed data awal
npx prisma generate
npx prisma migrate deploy
npx prisma db seed

# 4. Jalankan server development
npm run dev
```
Buka `http://localhost:3000` di browser.

### Menjalankan Automated Tests & Build Check
```bash
cd web
npm test            # Vitest domain, validasi SKPL, stok atomik & RBAC tests
npx tsc --noEmit    # TypeScript check
npm run lint        # ESLint
npm run build       # Production Next.js build
```

---

## Akun Demo (Seed Data)
Halaman `/login` juga dilengkapi **3 tombol "Isi Cepat Akun Demo"**:

| Peran | Username | Password | Akses |
| :--- | :--- | :--- | :--- |
| **Owner** | `owner.pebymotor` | `owner123` | Dashboard & Laporan 4 Cabang (`/owner`) |
| **Admin Cabang (Depok)** | `admin.depok` | `admin123` | Master, Stok, Harga, POS, Servis Depok (`/admin/master`) |
| **Mekanik (Depok)** | `mekanik.rian` | `mekanik123` | Mobile Workbench Mekanik (`/mekanik`) |

---

## Panduan Deploy Cloud Free-Tier (Vercel + Supabase / Neon)
1. Buat database PostgreSQL di **Supabase** atau **Neon**.
2. Deploy folder `web/` sebagai Root Directory di **Vercel**.
3. Isi Environment Variables di Vercel (`DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_DEMO_WHATSAPP_NUMBER`, `NEXT_PUBLIC_APP_URL`, `STORAGE_DRIVER=local` atau sambungkan ke Supabase Storage).
4. Jalankan `npx prisma migrate deploy && npx prisma db seed` ke database cloud tersebut.
