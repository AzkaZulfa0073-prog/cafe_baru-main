# CafeIN — Coffee Shop Management System

**Proyek Software Development**

CafeIN adalah aplikasi berbasis web untuk membantu pengelolaan operasional kedai kopi, mulai dari pencatatan transaksi penjualan, pengelolaan inventaris, hingga rekapitulasi dan pemantauan pendapatan.

Aplikasi ini dikembangkan untuk mengurangi pencatatan manual dan membantu pemilik kafe memperoleh informasi operasional serta laporan penjualan secara lebih terstruktur.

---

## 1. Anggota Tim

| No. | Nama | Peran |
|---|---|---|
| 1 | Bima Abidzar | Backend Developer |
| 2 | Yusuf Kurniawan | Frontend Developer |
| 3 | Azka Zulfa Makarimi | DevOps & QA Specialist |

## 2. Fitur Utama

CafeIN menggunakan pembagian hak akses berdasarkan peran pengguna (*Role-Based Access Control*).

### Owner (Pemilik)
- Dashboard pemantauan perkembangan bisnis.
- Laporan penjualan.
- Pemantauan pendapatan dan performa usaha.
- Pengelolaan akun Admin dan pengaturan pengguna.

### Admin
- Pengelolaan inventaris barang.
- Pengelolaan kategori barang.
- Pemantauan kondisi bahan baku.
- Pengaktifan dan penonaktifan barang.
- Melihat hasil penjualan dan riwayat transaksi.

### Kasir
- Point of Sale (POS).
- Pengelolaan transaksi penjualan.
- Penambahan produk ke transaksi.
- Proses penyelesaian transaksi dan pencetakan struk.

## 3. Arsitektur Sistem

```text
                  CafeIN SYSTEM
                        |
                        v
               AUTHENTICATION
                 Login / Session
                        |
                        v
              ROLE-BASED ACCESS
                        |
          +-------------+-------------+
          |             |             |
          v             v             v
        OWNER         ADMIN         KASIR
          |             |             |
      Dashboard     Inventory         POS
      Sales Report  Sales History     Transaction
          |             |             |
          +-------------+-------------+
                        |
                        v
                APPLICATION SERVICES
                        |
             +----------+----------+
             |                     |
             v                     v
          FRONTEND              BACKEND
          React                 Supabase
          Vite                  Database
             |                     |
             +----------+----------+
                        |
                        v
                  DATA STORAGE
```

*Diagram merupakan gambaran arsitektur konseptual aplikasi.*

## 4. Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| React.js | Pengembangan antarmuka pengguna |
| Vite | Development server dan build tool |
| JavaScript | Bahasa pemrograman aplikasi |
| Tailwind CSS | Styling antarmuka |
| Supabase | Backend service dan database |
| Git & GitHub | Version control dan kolaborasi |
| GitHub Actions | Otomatisasi CI |
| Vitest | Automated testing |
| Testing Library | Pengujian komponen React |

## 5. Struktur Repository

```text
cafe_baru-main/
│
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   ├── workflows/
│   │   └── ci.yml
│   └── pull_request_template.md
│
├── client/
│   └── README.md
│
├── server/
│   └── README.md
│
├── docs/
│   └── README.md
│
├── cafe_baru-main/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── App.test.jsx
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── .env.example
├── .gitignore
├── LICENSE
└── README.md
```

## 6. Persyaratan Sistem

Sebelum menjalankan aplikasi, pastikan perangkat sudah memiliki:

- Node.js versi 24.
- npm.
- Git.
- Visual Studio Code atau editor kode lainnya.

## 7. Instalasi dan Menjalankan Aplikasi

### A. Clone Repository

```bash
git clone https://github.com/AzkaZulfa0073-prog/cafe_baru-main.git
```

### B. Masuk ke Folder Aplikasi

```bash
cd cafe_baru-main/cafe_baru-main
```

### C. Instal Dependensi

```bash
npm install
```

### D. Konfigurasi Environment

Buat file `.env` berdasarkan `.env.example`.

Isi variabel konfigurasi sesuai proyek Supabase:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Jangan mengunggah file `.env` asli atau kredensial rahasia ke repository publik.

### E. Jalankan Development Server

```bash
npm run dev
```

Aplikasi dapat diakses melalui alamat lokal yang ditampilkan oleh Vite.

## 8. Quality Assurance (QA)

Pengujian dilakukan untuk memastikan aplikasi dapat berjalan sesuai kebutuhan.

### Menjalankan Automated Test

```bash
npm run test -- --run
```

### Menjalankan Production Build

```bash
npm run build
```

### Pemeriksaan QA

Pengujian mencakup:
- Pemeriksaan komponen aplikasi.
- Pemeriksaan tampilan berdasarkan role pengguna.
- Pemeriksaan fungsi utama Owner, Admin, dan Kasir.
- Pemeriksaan proses build aplikasi.

## 9. Continuous Integration (CI)

CafeIN menggunakan GitHub Actions untuk menjalankan proses pemeriksaan otomatis ketika terdapat perubahan pada branch `main` atau Pull Request menuju `main`.

Tahapan CI:

1. Checkout repository.
2. Menyiapkan Node.js.
3. Menginstal dependensi.
4. Menjalankan automated QA tests.
5. Menjalankan production build.

Jika pengujian gagal, proses workflow akan dihentikan sehingga perubahan dapat diperiksa sebelum digabungkan.

## 10. GitHub Flow

Alur kolaborasi pengembangan menggunakan GitHub Flow:

1. Mengambil versi terbaru dari branch `main`.
2. Membuat feature branch untuk pekerjaan baru.
3. Melakukan perubahan kode.
4. Menggunakan Conventional Commits.
5. Membuat Pull Request menuju `main`.
6. Melakukan code review dan QA.
7. Menggabungkan perubahan setelah mendapatkan persetujuan.

## 11. Tujuan Pengembangan

CafeIN dikembangkan untuk:

- Mempermudah pengelolaan operasional kedai kopi.
- Mengurangi pencatatan transaksi secara manual.
- Membantu pengelolaan inventaris.
- Menyediakan informasi penjualan yang terstruktur.
- Menerapkan pengembangan perangkat lunak secara kolaboratif.
- Menerapkan praktik DevOps dan Quality Assurance.

---

**CafeIN — Coffee Shop Management System**

*Software Development Project*

## Tindak Lanjut Audit T21

Perbaikan konfigurasi repository dan alur kolaborasi GitHub melalui Branch, Pull Request, Review, dan Merge.
