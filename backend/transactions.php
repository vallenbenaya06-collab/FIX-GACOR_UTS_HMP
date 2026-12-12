<?php
require_once __DIR__ . '/db.php';

$sql = "SELECT t.id, t.tanggal, t.totalBayar, t.totalUntung, t.metodePembayaran, t.catatan,
               c.id AS customer_id, c.nama AS customer_nama, c.telepon AS customer_telepon, c.alamat AS customer_alamat,
               b.id AS branch_id, b.nama AS branch_nama, b.alamat AS branch_alamat, b.jamOperasional AS branch_jam
        FROM simobile_transactions t
        LEFT JOIN simobile_customers c ON t.customer_id = c.id
        LEFT JOIN simobile_branches b ON t.branch_id = b.id
        ORDER BY t.tanggal DESC";

$result = $conn->query($sql);
$transactions = array();

if ($result && $result->num_rows > 0) {
    $stmtItems = $conn->prepare("SELECT productId, nama, hargaBeli, hargaJual, kuantitas, subtotal FROM simobile_transaction_items WHERE transaction_id = ? ORDER BY id ASC");

    while ($row = $result->fetch_assoc()) {
        $trxId = $row['id'];
        $items = array();

        $stmtItems->bind_param("s", $trxId);
        $stmtItems->execute();
        $resItems = $stmtItems->get_result();
        while ($itemRow = $resItems->fetch_assoc()) {
            $itemRow['productId'] = (int)$itemRow['productId'];
            $itemRow['hargaBeli'] = (int)$itemRow['hargaBeli'];
            $itemRow['hargaJual'] = (int)$itemRow['hargaJual'];
            $itemRow['kuantitas'] = (int)$itemRow['kuantitas'];
            $itemRow['subtotal'] = (int)$itemRow['subtotal'];
            $items[] = $itemRow;
        }

        $transactions[] = [
            "id" => $trxId,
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
    }

    $stmtItems->close();
}

echo json_encode($transactions);
$conn->close();
?>
