# SIMOBILE - Sistem Kasir Mobile Toko Makmur Jaya

Aplikasi kasir mobile untuk toko kelontong **Toko Makmur Jaya** (Bu Marni), dibangun menggunakan **Ionic 8 + Angular 20 + Capacitor + PHP/MySQL** sebagai kelanjutan Project UTS menuju **Project UAS Mata Kuliah Hybrid Mobile Programming (HMP)**, Teknik Informatika Universitas Surabaya (UBAYA), Semester Gasal 2026/2027.

---

## Anggota Kelompok

| Nama | NRP |
| :--- | :--- |
| Vallen Benaya Nangoi | 160424168 |
| Michael Jonathan Candra | 160424183 |
| Robert Valdino Tjahyono | 160424177 |
| Steven Hans Fielo | 160424179 |

---

## Fitur Aplikasi (UTS + UAS)

### Fitur Dasar (UTS)
1. **Navigasi Hybrid (Tabs & Drawer):** 4 tab utama (Dashboard, Produk, Transaksi, Profil) dan Side Menu (Peta Cabang, Pengaturan, Tentang Aplikasi, Status Koneksi & Cache).
2. **Dashboard Ringkasan Toko:** Total produk, total transaksi & omzet hari ini, produk terlaris, serta daftar peringatan stok kritis/habis.
3. **Katalog Produk:** Pencarian real-time tanpa tombol submit (`[(ngModel)]`), filter segmen kategori, fallback foto default, dan disable tombol otomatis saat stok habis.
4. **Detail Produk & Analisis Laba:** Rincian harga beli, harga jual, estimasi untung per unit, margin persentase, serta animasi gambar (`AnimationController`).
5. **Form Tambah & Edit Produk (Reactive Forms):** Validasi input lengkap beserta deteksi harga jual lebih kecil/sama dengan harga beli (`isPriceLoss`).
6. **Keranjang & Checkout Kasir:** Pengaturan kuantitas, *swipe-to-delete*, metode pembayaran, dan pengurangan stok otomatis.
7. **Riwayat & Detail Nota Transaksi:** Daftar nota penjualan beserta rincian barang dan total keuntungan bersih.
8. **Tema Toko & Dark Mode:** Palet warna Merah Marun (`#b71c1c`) dan Kuning Emas (`#fbc02d`) serta toggle Dark Mode.

### Fitur Lanjutan (UAS)
1. **Integrasi Web Service (REST API PHP + MySQL):** Seluruh data produk, transaksi, pelanggan, dan lokasi cabang terhubung ke server melalui `HttpClient` lengkap dengan loading indicator (`<ion-spinner>`) dan penanganan error yang jelas.
2. **Penanganan Nested JSON:** Endpoint `transactions.php`, `transaction_detail.php`, dan `new_transaction.php` mengembalikan struktur JSON bersarang berisi objek `pelanggan`, objek `cabang`, dan array `items` yang dipetakan ke interface TypeScript (`Transaction`, `CustomerInfo`, `BranchInfo`, `TransactionItem`).
3. **CRUD Produk Nyata via API:** Operasi tambah, ubah, dan hapus produk tersimpan langsung ke database MySQL server melalui endpoint PHP.
4. **Local Storage:** Menyimpan preferensi Dark Mode (`simobile_dark_mode`), isi keranjang yang belum checkout (`simobile_cart`), serta preferensi metode pembayaran dan cabang (`simobile_checkout_prefs`).
5. **Camera Handling (`@capacitor/camera` + `@ionic/pwa-elements`):** Fitur ambil foto produk langsung dari kamera perangkat dan unggah ke server (`upload_image.php`), disertai penanganan error yang jelas apabila izin akses kamera ditolak oleh pengguna, serta opsi cadangan URL foto manual.
6. **IndexedDB untuk Mode Offline (`Dexie`):** Menyimpan cache data produk, transaksi, dan cabang di IndexedDB (`SimobileOfflineDB`) agar aplikasi tetap dapat menampilkan data terakhir saat perangkat offline, serta melakukan sinkronisasi otomatis ketika koneksi internet kembali menyala (`NetworkService`).
7. **Konversi ke Progressive Web App (PWA):** Dilengkapi `manifest.webmanifest`, ikon aplikasi berbagai ukuran, branded splash screen saat startup, Service Worker (`@angular/service-worker` & `ngsw-config.json`), serta halaman fallback offline total (`public/offline.html` dan halaman `/offline`).
8. **Peta Cabang dengan Leaflet:** Menampilkan 3 lokasi cabang Toko Makmur Jaya di Surabaya (Pusat Tenggilis, Cabang Rungkut, dan Cabang Wiyung) pada peta interaktif Leaflet dengan marker toko yang dapat diklik untuk menampilkan popup nama, alamat, jam operasional, dan nomor telepon.

---

## Konfigurasi & Cara Menjalankan Backend (PHP + MySQL di ubaya.fun)

Seluruh berkas backend tersedia di folder `backend/`.

### 1. Import Database MySQL
1. Buka **phpMyAdmin** pada hosting `ubaya.fun` untuk database `hybrid_160424168`.
2. Pilih tab **Import**, lalu unggah file `backend/database_simobile.sql` dan jalankan.
3. Skrip tersebut otomatis membuat 5 tabel (`simobile_products`, `simobile_customers`, `simobile_branches`, `simobile_transactions`, `simobile_transaction_items`) beserta data awal (12 produk, 3 cabang Surabaya, 3 pelanggan, dan 2 transaksi).

### 2. Upload Berkas PHP ke Server
1. Pastikan kredensial database pada `backend/db.php` sudah sesuai akun hosting Anda:
   - Host: `localhost`
   - Username / Database: `hybrid_160424168`
   - Password: `ubaya`
2. Unggah seluruh isi folder `backend/` ke direktori server:
   `public_html/hybrid/160424168/simobile/`
3. Buat folder `images/` di dalam direktori `simobile/` di server dan berikan izin tulis (`chmod 755` atau `777`) agar upload foto dari kamera dapat tersimpan.

### 3. Konfigurasi Endpoint pada Aplikasi Ionic
Periksa `src/environments/environment.ts` dan `src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  apiBaseUrl: 'https://ubaya.fun/hybrid/160424168/simobile'
};
```

### Daftar Endpoint REST API

| Endpoint | Method | Keterangan |
| :--- | :--- | :--- |
| `/products.php` | GET | Mengambil seluruh daftar produk dari database |
| `/product_detail.php?id={id}` | GET | Mengambil detail 1 produk berdasarkan ID |
| `/new_product.php` | POST | Menambah produk baru ke database |
| `/update_product.php` | POST | Memperbarui data produk berdasarkan ID |
| `/delete_product.php` | POST | Menghapus produk berdasarkan ID |
| `/upload_image.php` | POST | Mengunggah gambar Base64 dari kamera dan mengembalikan URL file |
| `/branches.php` | GET | Mengambil daftar koordinat dan info cabang toko |
| `/transactions.php` | GET | Mengambil seluruh riwayat transaksi dalam format Nested JSON |
| `/transaction_detail.php?id={id}` | GET | Mengambil detail 1 transaksi dalam format Nested JSON |
| `/new_transaction.php` | POST | Menyimpan transaksi baru, data pelanggan, item nota, dan mengurangi stok produk |

---

## Cara Menjalankan Aplikasi Secara Lokal

### Prasyarat
- Node.js (versi LTS) dan npm
- Ionic CLI (`npm install -g @ionic/cli`)

### 1. Instalasi Dependensi
```bash
git clone https://github.com/vallenbenaya06-collab/FIX-GACOR_UTS_HMP.git
cd FIX-GACOR_UTS_HMP
npm install
```

### 2. Mode Development (Pengujian Harian)
```bash
ionic serve
```
Aplikasi terbuka di `http://localhost:8100`. Catatan: pada `ionic serve`, Service Worker PWA tidak aktif karena Angular menonaktifkannya di mode development.

### 3. Mode Production PWA (Wajib untuk Demo Offline & Installability)
Untuk mengaktifkan Service Worker (`ngsw-worker.js`), caching PWA, dan pengujian mode offline penuh:

#### A. Upload ke Subfolder Hosting PWA (`https://pwa160424168.ubaya.fun/simobile/`)
1. Build aplikasi dengan base-href `/simobile/`:
   ```bash
   npm run build:pwa
   ```
2. Buka **WinSCP** (Host: `103.16.116.155`, Port: `22`, Username: `pwa160424168`, Password: `ubaya`).
3. Masuk ke folder `/var/www/html/pwa/pwa160424168/`, buat subfolder `simobile/`, lalu upload seluruh isi folder `www/` ke `/var/www/html/pwa/pwa160424168/simobile/`.
4. Akses aplikasi PWA di `https://pwa160424168.ubaya.fun/simobile/`.

#### B. Menjalankan PWA di Laptop Lokal (Alternatif)
```bash
npm run build
npx http-server www -p 8080 -c-1
```
Buka browser Chrome/Edge menuju `http://localhost:8080`.

---

## Panduan Pengujian Fitur UAS saat Demo

1. **Pengujian Mode Offline & Auto-Sync (IndexedDB + PWA):**
   - Buka aplikasi di `http://localhost:8080` dalam kondisi online agar data produk tersimpan otomatis ke IndexedDB (`SimobileOfflineDB`).
   - Buka Chrome DevTools -> tab **Network** -> ubah throttling ke **Offline** (atau putuskan WiFi).
   - Muat ulang atau pindah ke tab Produk: daftar produk terakhir tetap tampil beserta banner peringatan mode offline.
   - Kembalikan jaringan ke **Online**: aplikasi otomatis menyinkronkan data terbaru dari server dan menampilkan banner status sinkronisasi berhasil.
2. **Pengujian Kamera & Penolakan Izin:**
   - Buka form **Tambah Produk**, pilih tab **Ambil Kamera**, lalu klik **Ambil Foto dari Kamera**.
   - Jika izin kamera ditolak pada browser, aplikasi menampilkan pesan error yang jelas dan tetap mengizinkan input foto melalui URL manual.
3. **Pengujian Peta Cabang (Leaflet):**
   - Buka **Side Menu -> Peta Cabang Toko** atau melalui halaman **Profil -> Buka Peta Cabang (Leaflet)**.
   - Klik marker toko di Surabaya (Tenggilis, Rungkut, Wiyung) untuk menampilkan popup nama cabang, alamat, jam operasional, dan nomor telepon.
