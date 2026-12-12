<?php
require_once __DIR__ . '/db.php';

$sql = "SELECT id, nama, kategori, hargaBeli, hargaJual, stok, foto, deskripsi FROM simobile_products ORDER BY id ASC";
$result = $conn->query($sql);
$data = array();

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $row['id'] = (int)$row['id'];
        $row['hargaBeli'] = (int)$row['hargaBeli'];
        $row['hargaJual'] = (int)$row['hargaJual'];
        $row['stok'] = (int)$row['stok'];
        $data[] = $row;
    }
}

echo json_encode($data);
$conn->close();
?>
