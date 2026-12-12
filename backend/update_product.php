<?php
require_once __DIR__ . '/db.php';

$id = isset($_POST['id']) ? intval($_POST['id']) : 0;
$nama = isset($_POST['nama']) ? trim($_POST['nama']) : '';
$kategori = isset($_POST['kategori']) ? trim($_POST['kategori']) : 'Sembako';
$hargaBeli = isset($_POST['hargaBeli']) ? intval($_POST['hargaBeli']) : 0;
$hargaJual = isset($_POST['hargaJual']) ? intval($_POST['hargaJual']) : 0;
$stok = isset($_POST['stok']) ? intval($_POST['stok']) : 0;
$foto = isset($_POST['foto']) ? trim($_POST['foto']) : '';
$deskripsi = isset($_POST['deskripsi']) ? trim($_POST['deskripsi']) : '';

if ($id <= 0 || $nama === '') {
    echo json_encode(["result" => "error", "message" => "ID dan nama barang wajib diisi!"]);
    $conn->close();
    exit;
}

$stmt = $conn->prepare("UPDATE simobile_products SET nama = ?, kategori = ?, hargaBeli = ?, hargaJual = ?, stok = ?, foto = ?, deskripsi = ? WHERE id = ?");
$stmt->bind_param("ssiiissi", $nama, $kategori, $hargaBeli, $hargaJual, $stok, $foto, $deskripsi, $id);

if ($stmt->execute()) {
    echo json_encode(["result" => "success"]);
} else {
    echo json_encode(["result" => "error", "message" => "Gagal memperbarui produk: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
