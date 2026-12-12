<?php
require_once __DIR__ . '/db.php';

$id = isset($_GET['id']) ? trim($_GET['id']) : '';

$stmt = $conn->prepare(
    "SELECT t.id, t.tanggal, t.totalBayar, t.totalUntung, t.metodePembayaran, t.catatan,
            c.id AS customer_id, c.nama AS customer_nama, c.telepon AS customer_telepon, c.alamat AS customer_alamat,
            b.id AS branch_id, b.nama AS branch_nama, b.alamat AS branch_alamat, b.jamOperasional AS branch_jam
     FROM simobile_transactions t
     LEFT JOIN simobile_customers c ON t.customer_id = c.id
     LEFT JOIN simobile_branches b ON t.branch_id = b.id
     WHERE t.id = ?"
);
$stmt->bind_param("s", $id);
$stmt->execute();
$result = $stmt->get_result();

if ($result && $result->num_rows > 0) {
    $row = $result->fetch_assoc();

    $stmtItems = $conn->prepare("SELECT productId, nama, hargaBeli, hargaJual, kuantitas, subtotal FROM simobile_transaction_items WHERE transaction_id = ? ORDER BY id ASC");
    $stmtItems->bind_param("s", $id);
    $stmtItems->execute();
    $resItems = $stmtItems->get_result();

    $items = array();
    while ($itemRow = $resItems->fetch_assoc()) {
        $itemRow['productId'] = (int)$itemRow['productId'];
        $itemRow['hargaBeli'] = (int)$itemRow['hargaBeli'];
        $itemRow['hargaJual'] = (int)$itemRow['hargaJual'];
        $itemRow['kuantitas'] = (int)$itemRow['kuantitas'];
        $itemRow['subtotal'] = (int)$itemRow['subtotal'];
        $items[] = $itemRow;
    }
    $stmtItems->close();

    $trx = [
        "id" => $row['id'],
        "tanggal" => $row['tanggal'],
        "totalBayar" => (int)$row['totalBayar'],
        "totalUntung" => (int)$row['totalUntung'],
        "metodePembayaran" => $row['metodePembayaran'],
        "catatan" => $row['catatan'] ? $row['catatan'] : "",
        "pelanggan" => [
            "id" => $row['customer_id'] ? (int)$row['customer_id'] : 1,
            "nama" => $row['customer_nama'] ? $row['customer_nama'] : "Pelanggan Umum",
            "telepon" => $row['customer_telepon'] ? $row['customer_telepon'] : "-",
            "alamat" => $row['customer_alamat'] ? $row['customer_alamat'] : "Surabaya"
        ],
        "cabang" => [
            "id" => $row['branch_id'] ? (int)$row['branch_id'] : 1,
            "nama" => $row['branch_nama'] ? $row['branch_nama'] : "Toko Makmur Jaya - Pusat (Tenggilis)",
            "alamat" => $row['branch_alamat'] ? $row['branch_alamat'] : "Jl. Raya Tenggilis Mejoyo No. 12, Surabaya",
            "jamOperasional" => $row['branch_jam'] ? $row['branch_jam'] : "Setiap Hari, 06.00 - 21.00 WIB"
        ],
        "items" => $items
    ];

    echo json_encode($trx);
} else {
    echo json_encode(["result" => "error", "message" => "Transaksi tidak ditemukan"]);
}

$stmt->close();
$conn->close();
?>
