<?php
require_once __DIR__ . '/db.php';

$nama = isset($_POST['nama']) ? trim($_POST['nama']) : '';
$kategori = isset($_POST['kategori']) ? trim($_POST['kategori']) : 'Sembako';
$hargaBeli = isset($_POST['hargaBeli']) ? intval($_POST['hargaBeli']) : 0;
$hargaJual = isset($_POST['hargaJual']) ? intval($_POST['hargaJual']) : 0;
$stok = isset($_POST['stok']) ? intval($_POST['stok']) : 0;
$foto = isset($_POST['foto']) ? trim($_POST['foto']) : '';
$deskripsi = isset($_POST['deskripsi']) ? trim($_POST['deskripsi']) : '';

if ($nama === '') {
    echo json_encode(["result" => "error", "message" => "Nama barang wajib diisi!"]);
    $conn->close();
    exit;
}

$stmt = $conn->prepare("INSERT INTO simobile_products (nama, kategori, hargaBeli, hargaJual, stok, foto, deskripsi) VALUES (?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param("ssiiiss", $nama, $kategori, $hargaBeli, $hargaJual, $stok, $foto, $deskripsi);

if ($stmt->execute()) {
    echo json_encode(["result" => "success", "id" => $stmt->insert_id]);
} else {
    echo json_encode(["result" => "error", "message" => "Gagal menyimpan produk: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
