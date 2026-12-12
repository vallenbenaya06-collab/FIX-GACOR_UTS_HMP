-- Database Schema & Initial Seed Data untuk SIMOBILE (Toko Makmur Jaya)
-- Target Database: hybrid_160424168 (MySQL / MariaDB di ubaya.fun)

CREATE TABLE IF NOT EXISTS `simobile_products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama` VARCHAR(150) NOT NULL,
  `kategori` VARCHAR(80) NOT NULL,
  `hargaBeli` INT NOT NULL DEFAULT 0,
  `hargaJual` INT NOT NULL DEFAULT 0,
  `stok` INT NOT NULL DEFAULT 0,
  `foto` TEXT,
  `deskripsi` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `simobile_customers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama` VARCHAR(120) NOT NULL,
  `telepon` VARCHAR(40) DEFAULT '',
  `alamat` VARCHAR(255) DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `simobile_branches` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nama` VARCHAR(150) NOT NULL,
  `alamat` VARCHAR(255) NOT NULL,
  `jamOperasional` VARCHAR(120) NOT NULL,
  `telepon` VARCHAR(40) NOT NULL,
  `lat` DOUBLE NOT NULL,
  `lon` DOUBLE NOT NULL,
  `tipe` VARCHAR(50) NOT NULL DEFAULT 'Cabang'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `simobile_transactions` (
  `id` VARCHAR(40) PRIMARY KEY,
  `tanggal` DATETIME NOT NULL,
  `customer_id` INT NOT NULL DEFAULT 1,
  `branch_id` INT NOT NULL DEFAULT 1,
  `totalBayar` INT NOT NULL DEFAULT 0,
  `totalUntung` INT NOT NULL DEFAULT 0,
  `metodePembayaran` VARCHAR(50) NOT NULL DEFAULT 'Tunai',
  `catatan` TEXT,
  FOREIGN KEY (`customer_id`) REFERENCES `simobile_customers`(`id`) ON UPDATE CASCADE,
  FOREIGN KEY (`branch_id`) REFERENCES `simobile_branches`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `simobile_transaction_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `transaction_id` VARCHAR(40) NOT NULL,
  `productId` INT NOT NULL,
  `nama` VARCHAR(150) NOT NULL,
  `hargaBeli` INT NOT NULL DEFAULT 0,
  `hargaJual` INT NOT NULL DEFAULT 0,
  `kuantitas` INT NOT NULL DEFAULT 1,
  `subtotal` INT NOT NULL DEFAULT 0,
  FOREIGN KEY (`transaction_id`) REFERENCES `simobile_transactions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed 12 Produk Toko Makmur Jaya
INSERT IGNORE INTO `simobile_products` (`id`, `nama`, `kategori`, `hargaBeli`, `hargaJual`, `stok`, `foto`, `deskripsi`) VALUES
(1, 'Beras Rojolele 5kg', 'Sembako', 65000, 74000, 15, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80', 'Beras pulen kualitas super kemasan 5 kg bersih tanpa pemutih.'),
(2, 'Minyak Goreng Bimoli 2L', 'Sembako', 32000, 36500, 24, 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=80', 'Minyak kelapa sawit murni kemasan pouch 2 Liter berkualitas tinggi.'),
(3, 'Gula Pasir Gulaku 1kg', 'Sembako', 15000, 17500, 30, 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=400&q=80', 'Gula tebu murni butiran putih higienis 1 Kilogram.'),
(4, 'Telur Ayam Ras 1kg', 'Sembako', 26000, 29000, 0, 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=400&q=80', 'Telur ayam negeri segar pilihan, isi sekitar 16 butir per kg. (Stok sedang kosong).'),
(5, 'Indomie Goreng Original', 'Makanan Ringan', 2800, 3500, 85, 'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=400&q=80', 'Mi instan goreng legendaris dengan bumbu rempah khas Indonesia.'),
(6, 'Kopi Kapal Api Special Mix', 'Minuman', 1400, 2000, 60, 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80', 'Kopi bubuk instan campur gula sachet praktis harum nikmat.'),
(7, 'Teh Celup Sariwangi Kotak', 'Minuman', 6500, 8000, 18, 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=400&q=80', 'Teh hitam aroma melati celup isi 25 kantong sari wangi.'),
(8, 'Susu Kental Manis Frisian Flag', 'Minuman', 10500, 12500, 22, '', 'Susu kental manis kaleng rasa vanila creamy untuk berbagai minuman.'),
(9, 'Sabun Cuci Piring Sunlight 700ml', 'Kebersihan', 13000, 15500, 14, 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=400&q=80', 'Cairan pencuci piring ekstrak jeruk nipis efektif angkat lemak membandel.'),
(10, 'Deterjen Rinso Molto 800g', 'Kebersihan', 19000, 22500, 12, '', 'Deterjen bubuk anti noda dan pewangi lembut kesegaran bunga.'),
(11, 'Biskuit Roma Kelapa 300g', 'Makanan Ringan', 9000, 11000, 25, 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=400&q=80', 'Biskuit rasa kelapa gurih dan renyah cocok untuk teman minum kopi atau teh.'),
(12, 'Kecap Manis Bango 550ml', 'Sembako', 21000, 24500, 0, 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=400&q=80', 'Kecap manis kedelai hitam malika kental alami gurih meresap.');

-- Seed 3 Cabang Surabaya (Pusat Tenggilis, Cabang Rungkut, Cabang Wiyung)
INSERT IGNORE INTO `simobile_branches` (`id`, `nama`, `alamat`, `jamOperasional`, `telepon`, `lat`, `lon`, `tipe`) VALUES
(1, 'Toko Makmur Jaya - Pusat (Tenggilis)', 'Jl. Raya Tenggilis Mejoyo No. 12, Surabaya', 'Setiap Hari, 06.00 - 21.00 WIB', '0812-3456-7890', -7.32059, 112.76636, 'Pusat'),
(2, 'Toko Makmur Jaya - Cabang Rungkut', 'Jl. Raya Rungkut Madya No. 45, Rungkut, Surabaya', 'Setiap Hari, 06.30 - 21.00 WIB', '0812-3456-7891', -7.33180, 112.78850, 'Cabang'),
(3, 'Toko Makmur Jaya - Cabang Wiyung', 'Jl. Raya Menganti Wiyung No. 88, Wiyung, Surabaya', 'Setiap Hari, 07.00 - 21.30 WIB', '0812-3456-7892', -7.31320, 112.69540, 'Cabang');

-- Seed 3 Pelanggan Awal
INSERT IGNORE INTO `simobile_customers` (`id`, `nama`, `telepon`, `alamat`) VALUES
(1, 'Pelanggan Umum', '-', 'Surabaya'),
(2, 'Bu Siti (Tetangga Warung)', '0813-5555-1001', 'Jl. Tenggilis Lama No. 8, Surabaya'),
(3, 'Pak Budi (Warung Kopi Rungkut)', '0815-7777-2002', 'Jl. Rungkut Asri Barat No. 14, Surabaya');

-- Seed 2 Transaksi Awal
INSERT IGNORE INTO `simobile_transactions` (`id`, `tanggal`, `customer_id`, `branch_id`, `totalBayar`, `totalUntung`, `metodePembayaran`, `catatan`) VALUES
('TRX-20261212-001', NOW(), 2, 1, 45000, 10000, 'Tunai', 'Pelanggan tetangga warung'),
('TRX-20261212-002', NOW(), 3, 2, 71500, 9500, 'QRIS', 'Pembayaran non-tunai cabang Rungkut');

INSERT IGNORE INTO `simobile_transaction_items` (`id`, `transaction_id`, `productId`, `nama`, `hargaBeli`, `hargaJual`, `kuantitas`, `subtotal`) VALUES
(1, 'TRX-20261212-001', 5, 'Indomie Goreng Original', 2800, 3500, 10, 35000),
(2, 'TRX-20261212-001', 6, 'Kopi Kapal Api Special Mix', 1400, 2000, 5, 10000),
(3, 'TRX-20261212-002', 2, 'Minyak Goreng Bimoli 2L', 32000, 36500, 1, 36500),
(4, 'TRX-20261212-002', 3, 'Gula Pasir Gulaku 1kg', 15000, 17500, 2, 35000);
