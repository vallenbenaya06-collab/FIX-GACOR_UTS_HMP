<?php
require_once __DIR__ . '/db.php';

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

$stmt = $conn->prepare("SELECT id, nama, kategori, hargaBeli, hargaJual, stok, foto, deskripsi FROM simobile_products WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result && $result->num_rows > 0) {
    $row = $result->fetch_assoc();
    $row['id'] = (int)$row['id'];
    $row['hargaBeli'] = (int)$row['hargaBeli'];
    $row['hargaJual'] = (int)$row['hargaJual'];
    $row['stok'] = (int)$row['stok'];
    echo json_encode($row);
} else {
    echo json_encode(["result" => "error", "message" => "Produk tidak ditemukan"]);
}

$stmt->close();
$conn->close();
?>
