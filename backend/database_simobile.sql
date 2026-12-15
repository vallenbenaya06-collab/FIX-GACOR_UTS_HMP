-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 15, 2026 at 12:50 PM
-- Server version: 8.0.46-0ubuntu0.24.04.6
-- PHP Version: 8.3.6

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `hybrid_160424168`
--
CREATE DATABASE IF NOT EXISTS `hybrid_160424168` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE `hybrid_160424168`;

-- --------------------------------------------------------

--
-- Table structure for table `simobile_branches`
--

CREATE TABLE `simobile_branches` (
  `id` int NOT NULL,
  `nama` varchar(150) NOT NULL,
  `alamat` varchar(255) NOT NULL,
  `jamOperasional` varchar(120) NOT NULL,
  `telepon` varchar(40) NOT NULL,
  `lat` double NOT NULL,
  `lon` double NOT NULL,
  `tipe` varchar(50) NOT NULL DEFAULT 'Cabang'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `simobile_branches`
--

INSERT INTO `simobile_branches` (`id`, `nama`, `alamat`, `jamOperasional`, `telepon`, `lat`, `lon`, `tipe`) VALUES
(1, 'Toko Makmur Jaya - Pusat (Tenggilis)', 'Jl. Raya Tenggilis Mejoyo No. 12, Surabaya', 'Setiap Hari, 06.00 - 21.00 WIB', '0812-3456-7890', -7.32059, 112.76636, 'Pusat'),
(2, 'Toko Makmur Jaya - Cabang Rungkut', 'Jl. Raya Rungkut Madya No. 45, Rungkut, Surabaya', 'Setiap Hari, 06.30 - 21.00 WIB', '0812-3456-7891', -7.3318, 112.7885, 'Cabang'),
(3, 'Toko Makmur Jaya - Cabang Wiyung', 'Jl. Raya Menganti Wiyung No. 88, Wiyung, Surabaya', 'Setiap Hari, 07.00 - 21.30 WIB', '0812-3456-7892', -7.3132, 112.6954, 'Cabang');

-- --------------------------------------------------------

--
-- Table structure for table `simobile_customers`
--

CREATE TABLE `simobile_customers` (
  `id` int NOT NULL,
  `nama` varchar(120) NOT NULL,
  `telepon` varchar(40) DEFAULT '',
  `alamat` varchar(255) DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `simobile_customers`
--

INSERT INTO `simobile_customers` (`id`, `nama`, `telepon`, `alamat`) VALUES
(1, 'Pelanggan Umum', '-', 'Surabaya'),
(2, 'Bu Siti (Tetangga Warung)', '0813-5555-1001', 'Jl. Tenggilis Lama No. 8, Surabaya'),
(3, 'Pak Budi (Warung Kopi Rungkut)', '0815-7777-2002', 'Jl. Rungkut Asri Barat No. 14, Surabaya');

-- --------------------------------------------------------

--
-- Table structure for table `simobile_products`
--

CREATE TABLE `simobile_products` (
  `id` int NOT NULL,
  `nama` varchar(150) NOT NULL,
  `kategori` varchar(80) NOT NULL,
  `hargaBeli` int NOT NULL DEFAULT '0',
  `hargaJual` int NOT NULL DEFAULT '0',
  `stok` int NOT NULL DEFAULT '0',
  `foto` text,
  `deskripsi` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `simobile_products`
--

INSERT INTO `simobile_products` (`id`, `nama`, `kategori`, `hargaBeli`, `hargaJual`, `stok`, `foto`, `deskripsi`, `created_at`) VALUES
(1, 'Beras Rojolele 5kg', 'Sembako', 65000, 74000, 15, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=80', 'Beras pulen kualitas super kemasan 5 kg bersih tanpa pemutih.', '2026-12-12 14:48:28'),
(2, 'Minyak Goreng Bimoli 2L', 'Sembako', 32000, 36500, 24, 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=80', 'Minyak kelapa sawit murni kemasan pouch 2 Liter berkualitas tinggi.', '2026-12-12 14:48:28'),
(3, 'Gula Pasir Gulaku 1kg', 'Sembako', 15000, 17500, 30, 'https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=400&q=80', 'Gula tebu murni butiran putih higienis 1 Kilogram.', '2026-12-12 14:48:28'),
(4, 'Telur Ayam Ras 1kg', 'Sembako', 26000, 29000, 0, 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=400&q=80', 'Telur ayam negeri segar pilihan, isi sekitar 16 butir per kg. (Stok sedang kosong).', '2026-12-12 14:48:28'),
(5, 'Indomie Goreng Original', 'Makanan Ringan', 2800, 3500, 85, 'https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=400&q=80', 'Mi instan goreng legendaris dengan bumbu rempah khas Indonesia.', '2026-12-12 14:48:28'),
(6, 'Kopi Kapal Api Special Mix', 'Minuman', 1400, 2000, 60, 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80', 'Kopi bubuk instan campur gula sachet praktis harum nikmat.', '2026-12-12 14:48:28'),
(7, 'Teh Celup Sariwangi Kotak', 'Minuman', 6500, 8000, 18, 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=400&q=80', 'Teh hitam aroma melati celup isi 25 kantong sari wangi.', '2026-12-12 14:48:28'),
(8, 'Susu Kental Manis Frisian Flag', 'Minuman', 10500, 12500, 22, '', 'Susu kental manis kaleng rasa vanila creamy untuk berbagai minuman.', '2026-12-12 14:48:28'),
(9, 'Sabun Cuci Piring Sunlight 700ml', 'Kebersihan', 13000, 15500, 13, 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=400&q=80', 'Cairan pencuci piring ekstrak jeruk nipis efektif angkat lemak membandel.', '2026-12-12 14:48:28'),
(10, 'Deterjen Rinso Molto 800g', 'Kebersihan', 19000, 22500, 12, '', 'Deterjen bubuk anti noda dan pewangi lembut kesegaran bunga.', '2026-12-12 14:48:28'),
(11, 'Biskuit Roma Kelapa 300g', 'Makanan Ringan', 9000, 11000, 25, 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=400&q=80', 'Biskuit rasa kelapa gurih dan renyah cocok untuk teman minum kopi atau teh.', '2026-12-12 14:48:28'),
(12, 'Kecap Manis Bango 550ml', 'Sembako', 21000, 24500, 0, 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=400&q=80', 'Kecap manis kedelai hitam malika kental alami gurih meresap.', '2026-12-12 14:48:28'),
(13, 'beras tes', 'Sembako', 60000, 70000, 4, 'https://ubaya.fun/hybrid/160424168/simobile/images/beras_tes_1797249657.png', 'haiya', '2026-12-14 12:00:57');

-- --------------------------------------------------------

--
-- Table structure for table `simobile_transactions`
--

CREATE TABLE `simobile_transactions` (
  `id` varchar(40) NOT NULL,
  `tanggal` datetime NOT NULL,
  `customer_id` int NOT NULL DEFAULT '1',
  `branch_id` int NOT NULL DEFAULT '1',
  `totalBayar` int NOT NULL DEFAULT '0',
  `totalUntung` int NOT NULL DEFAULT '0',
  `metodePembayaran` varchar(50) NOT NULL DEFAULT 'Tunai',
  `catatan` text
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `simobile_transactions`
--

INSERT INTO `simobile_transactions` (`id`, `tanggal`, `customer_id`, `branch_id`, `totalBayar`, `totalUntung`, `metodePembayaran`, `catatan`) VALUES
('TRX-20261212-001', '2026-12-12 14:48:28', 2, 1, 45000, 10000, 'Tunai', 'Pelanggan tetangga warung'),
('TRX-20261212-002', '2026-12-12 14:48:28', 3, 2, 71500, 9500, 'QRIS', 'Pembayaran non-tunai cabang Rungkut'),
('TRX-20261214-942', '2026-12-14 12:02:35', 1, 2, 85500, 12500, 'Transfer', '');

-- --------------------------------------------------------

--
-- Table structure for table `simobile_transaction_items`
--

CREATE TABLE `simobile_transaction_items` (
  `id` int NOT NULL,
  `transaction_id` varchar(40) NOT NULL,
  `productId` int NOT NULL,
  `nama` varchar(150) NOT NULL,
  `hargaBeli` int NOT NULL DEFAULT '0',
  `hargaJual` int NOT NULL DEFAULT '0',
  `kuantitas` int NOT NULL DEFAULT '1',
  `subtotal` int NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `simobile_transaction_items`
--

INSERT INTO `simobile_transaction_items` (`id`, `transaction_id`, `productId`, `nama`, `hargaBeli`, `hargaJual`, `kuantitas`, `subtotal`) VALUES
(1, 'TRX-20261212-001', 5, 'Indomie Goreng Original', 2800, 3500, 10, 35000),
(2, 'TRX-20261212-001', 6, 'Kopi Kapal Api Special Mix', 1400, 2000, 5, 10000),
(3, 'TRX-20261212-002', 2, 'Minyak Goreng Bimoli 2L', 32000, 36500, 1, 36500),
(4, 'TRX-20261212-002', 3, 'Gula Pasir Gulaku 1kg', 15000, 17500, 2, 35000),
(5, 'TRX-20261214-942', 13, 'beras tes', 60000, 70000, 1, 70000),
(6, 'TRX-20261214-942', 9, 'Sabun Cuci Piring Sunlight 700ml', 13000, 15500, 1, 15500);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `simobile_branches`
--
ALTER TABLE `simobile_branches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `simobile_customers`
--
ALTER TABLE `simobile_customers`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `simobile_products`
--
ALTER TABLE `simobile_products`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `simobile_transactions`
--
ALTER TABLE `simobile_transactions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `customer_id` (`customer_id`),
  ADD KEY `branch_id` (`branch_id`);

--
-- Indexes for table `simobile_transaction_items`
--
ALTER TABLE `simobile_transaction_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `transaction_id` (`transaction_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `simobile_branches`
--
ALTER TABLE `simobile_branches`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `simobile_customers`
--
ALTER TABLE `simobile_customers`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `simobile_products`
--
ALTER TABLE `simobile_products`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `simobile_transaction_items`
--
ALTER TABLE `simobile_transaction_items`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `simobile_transactions`
--
ALTER TABLE `simobile_transactions`
  ADD CONSTRAINT `simobile_transactions_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `simobile_customers` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `simobile_transactions_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `simobile_branches` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `simobile_transaction_items`
--
ALTER TABLE `simobile_transaction_items`
  ADD CONSTRAINT `simobile_transaction_items_ibfk_1` FOREIGN KEY (`transaction_id`) REFERENCES `simobile_transactions` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
