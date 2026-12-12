<?php
require_once __DIR__ . '/db.php';

$id = isset($_POST['id']) ? intval($_POST['id']) : 0;

if ($id <= 0) {
    echo json_encode(["result" => "error", "message" => "ID produk tidak valid!"]);
    $conn->close();
    exit;
}

$stmt = $conn->prepare("DELETE FROM simobile_products WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["result" => "success"]);
} else {
    echo json_encode(["result" => "error", "message" => "Gagal menghapus produk: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
