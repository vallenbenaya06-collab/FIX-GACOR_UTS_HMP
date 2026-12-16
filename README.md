# SIMOBILE

Aplikasi kasir mobile untuk Toko Makmur Jaya, dibuat menggunakan Ionic Angular, Capacitor, dan PHP/MySQL untuk project UTS dan UAS mata kuliah Hybrid Mobile Programming (HMP) UBAYA 2026/2027.

## Anggota Kelompok

- Vallen Benaya Nangoi (160424168)
- Michael Jonathan Candra (160424183)
- Robert Valdino Tjahyono (160424177)
- Steven Hans Fielo (160424179)

## Link Demo (UAS)

- PWA: https://pwa160424168.ubaya.fun/simobile/
- Backend API: https://ubaya.fun/hybrid/160424168/simobile/

## Daftar Fitur yang Diimplementasikan

### Bagian UTS
- Navigasi tabs (Dashboard, Produk, Transaksi, Profil) dan side menu
- Dashboard ringkasan produk, omzet hari ini, produk terlaris, dan peringatan stok
- Katalog produk dengan pencarian, filter kategori, dan halaman detail laba
- Form tambah dan edit produk memakai Reactive Forms dengan validasi input
- Keranjang belanja, checkout, dan riwayat nota transaksi
- Tema warna toko dan dark mode (pada tahap UTS data masih disimpan in-memory)

### Bagian UAS
- Integrasi Web Service (REST API PHP + MySQL) menggantikan data in-memory
- Struktur Nested JSON pada transaksi (data pelanggan, cabang, dan daftar item)
- CRUD produk tersimpan langsung ke database MySQL
- Local Storage untuk menyimpan dark mode, keranjang, dan preferensi checkout
- Camera Handling (`@capacitor/camera`) untuk foto produk dan upload ke server, ditambah opsi URL manual dan pesan error jika izin ditolak
- Mode offline dengan IndexedDB (`Dexie`) serta auto-sync saat online kembali
- Konversi ke PWA (manifest, ikon, splash screen, service worker, dan halaman offline)
- Peta 3 cabang toko di Surabaya (Tenggilis, Rungkut, Wiyung) menggunakan Leaflet

## Cara Instalasi

Prasyarat: Node.js (LTS) dan Ionic CLI (`npm install -g @ionic/cli`).

### 1. Aplikasi Frontend
```bash
git clone https://github.com/vallenbenaya06-collab/FIX-GACOR_UTS_HMP.git
cd FIX-GACOR_UTS_HMP
npm install
```

### 2. Backend PHP & MySQL (Tambahan UAS)
File backend tersedia di folder `backend/`.

1. Import `backend/database_simobile.sql` melalui phpMyAdmin ke database `hybrid_160424168`.
2. Sesuaikan koneksi database di `backend/db.php` jika memakai akun hosting lain.
3. Upload semua file PHP di folder `backend/` ke direktori server (`hybrid/160424168/simobile/`).
4. Buat folder `images/` di dalam direktori backend server dengan izin tulis (`chmod 755` atau `777`) untuk menyimpan foto dari kamera.
5. Pastikan alamat API di `src/environments/environment.ts` dan `src/environments/environment.prod.ts` sudah sesuai.

Daftar endpoint API:

| Endpoint | Method | Fungsi |
| :--- | :--- | :--- |
| `/products.php` | GET | Ambil semua produk |
| `/product_detail.php?id={id}` | GET | Ambil detail produk |
| `/new_product.php` | POST | Tambah produk |
| `/update_product.php` | POST | Edit produk |
| `/delete_product.php` | POST | Hapus produk |
| `/upload_image.php` | POST | Upload foto kamera |
| `/branches.php` | GET | Ambil data cabang |
| `/transactions.php` | GET | Ambil daftar transaksi (Nested JSON) |
| `/transaction_detail.php?id={id}` | GET | Ambil detail transaksi |
| `/new_transaction.php` | POST | Simpan transaksi dan kurangi stok |

## Cara Menjalankan Aplikasi

1. **Mode Development (Lokal):**
   ```bash
   ionic serve
   ```
   Buka `http://localhost:8100`. Di mode ini service worker PWA belum aktif.

2. **Mode Production / Tes PWA di Lokal:**
   ```bash
   npm run build
   npx http-server www -p 8080 -c-1
   ```
   Buka `http://localhost:8080` di Chrome atau Edge.

3. **Deploy PWA ke Subfolder `ubaya.fun`:**
   ```bash
   npm run build:pwa
   ```
   Upload isi folder `www/` ke `/var/www/html/pwa/pwa160424168/simobile/` lewat WinSCP, lalu buka `https://pwa160424168.ubaya.fun/simobile/`.

## Cara Tes Fitur UAS

- **Offline & Auto-Sync:** Buka PWA saat online dulu agar data masuk ke IndexedDB, lalu matikan internet atau pilih Offline di DevTools Network. Data produk dan transaksi tetap tampil, dan otomatis sinkron lagi saat online.
- **Kamera:** Buka Tambah Produk -> pilih Ambil Kamera -> klik Ambil Foto. Jika izin kamera ditolak, muncul pesan error dan tetap bisa pakai URL manual.
- **Peta Cabang:** Buka Side Menu -> Peta Cabang Toko (atau lewat halaman Profil), lalu klik marker toko untuk melihat info cabang.
