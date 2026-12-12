<?php
require_once __DIR__ . '/db.php';

$metodePembayaran = isset($_POST['metodePembayaran']) ? trim($_POST['metodePembayaran']) : 'Tunai';
$catatan = isset($_POST['catatan']) ? trim($_POST['catatan']) : '';
$pelangganNama = isset($_POST['pelangganNama']) ? trim($_POST['pelangganNama']) : '';
$pelangganTelepon = isset($_POST['pelangganTelepon']) ? trim($_POST['pelangganTelepon']) : '-';
$pelangganAlamat = isset($_POST['pelangganAlamat']) ? trim($_POST['pelangganAlamat']) : 'Surabaya';
$branchId = isset($_POST['branchId']) ? intval($_POST['branchId']) : 1;
$itemsJson = isset($_POST['items']) ? $_POST['items'] : '[]';

$items = json_decode($itemsJson, true);
if (!is_array($items) || count($items) === 0) {
    echo json_encode(["result" => "error", "message" => "Daftar item transaksi tidak boleh kosong!"]);
    $conn->close();
    exit;
}

if ($branchId <= 0) {
    $branchId = 1;
}

// 1. Simpan atau gunakan pelanggan default
$customerId = 1;
if ($pelangganNama !== '' && strtolower($pelangganNama) !== 'pelanggan umum') {
    $stmtCust = $conn->prepare("INSERT INTO simobile_customers (nama, telepon, alamat) VALUES (?, ?, ?)");
    $stmtCust->bind_param("sss", $pelangganNama, $pelangganTelepon, $pelangganAlamat);
    if ($stmtCust->execute()) {
        $customerId = $stmtCust->insert_id;
    }
    $stmtCust->close();
} else {
    $pelangganNama = 'Pelanggan Umum';
    if ($pelangganTelepon === '') $pelangganTelepon = '-';
    if ($pelangganAlamat === '') $pelangganAlamat = 'Surabaya';
}

// 2. Generate ID Transaksi Unik
$trxId = 'TRX-' . date('Ymd') . '-' . rand(100, 999);
$tanggalNow = date('Y-m-d H:i:s');

$totalBayar = 0;
$totalUntung = 0;
$savedItems = array();

foreach ($items as $item) {
    $productId = isset($item['productId']) ? intval($item['productId']) : 0;
    $nama = isset($item['nama']) ? $item['nama'] : '';
    $hargaBeli = isset($item['hargaBeli']) ? intval($item['hargaBeli']) : 0;
    $hargaJual = isset($item['hargaJual']) ? intval($item['hargaJual']) : 0;
    $qty = isset($item['kuantitas']) ? intval($item['kuantitas']) : 1;
    $subtotal = $hargaJual * $qty;
    $profit = ($hargaJual - $hargaBeli) * $qty;

    $totalBayar += $subtotal;
    $totalUntung += $profit;

    $savedItems[] = [
        "productId" => $productId,
        "nama" => $nama,
        "hargaBeli" => $hargaBeli,
        "hargaJual" => $hargaJual,
        "kuantitas" => $qty,
        "subtotal" => $subtotal
    ];
}

// 3. Insert Header Transaksi
$stmtTrx = $conn->prepare(
    "INSERT INTO simobile_transactions (id, tanggal, customer_id, branch_id, totalBayar, totalUntung, metodePembayaran, catatan)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
);
$stmtTrx->bind_param("ssiiiiss", $trxId, $tanggalNow, $customerId, $branchId, $totalBayar, $totalUntung, $metodePembayaran, $catatan);

if (!$stmtTrx->execute()) {
    echo json_encode(["result" => "error", "message" => "Gagal menyimpan transaksi: " . $stmtTrx->error]);
    $stmtTrx->close();
    $conn->close();
    exit;
}
$stmtTrx->close();

// 4. Insert Detail Item Transaksi & Potong Stok Produk di Database
$stmtItem = $conn->prepare(
    "INSERT INTO simobile_transaction_items (transaction_id, productId, nama, hargaBeli, hargaJual, kuantitas, subtotal)
     VALUES (?, ?, ?, ?, ?, ?, ?)"
);
$stmtGetStock = $conn->prepare("SELECT stok FROM simobile_products WHERE id = ?");
$stmtStock = $conn->prepare("UPDATE simobile_products SET stok = ? WHERE id = ?");

foreach ($savedItems as $si) {
    $stmtItem->bind_param("sisiiii", $trxId, $si['productId'], $si['nama'], $si['hargaBeli'], $si['hargaJual'], $si['kuantitas'], $si['subtotal']);
    $stmtItem->execute();

    $stmtGetStock->bind_param("i", $si['productId']);
    $stmtGetStock->execute();
    $resStock = $stmtGetStock->get_result();
    if ($resStock && $resStock->num_rows > 0) {
        $rowStock = $resStock->fetch_assoc();
        $stokBaru = intval($rowStock['stok']) - $si['kuantitas'];
        if ($stokBaru < 0) {
            $stokBaru = 0;
        }
        $stmtStock->bind_param("ii", $stokBaru, $si['productId']);
        $stmtStock->execute();
    }
}

$stmtItem->close();
$stmtGetStock->close();
$stmtStock->close();

// 5. Ambil Info Cabang untuk Nested Response
$branchData = [
    "id" => $branchId,
    "nama" => "Toko Makmur Jaya - Pusat (Tenggilis)",
    "alamat" => "Jl. Raya Tenggilis Mejoyo No. 12, Surabaya",
    "jamOperasional" => "Setiap Hari, 06.00 - 21.00 WIB"
];
$stmtBranch = $conn->prepare("SELECT id, nama, alamat, jamOperasional FROM simobile_branches WHERE id = ?");
$stmtBranch->bind_param("i", $branchId);
$stmtBranch->execute();
$resBranch = $stmtBranch->get_result();
if ($resBranch && $resBranch->num_rows > 0) {
    $bRow = $resBranch->fetch_assoc();
    $branchData = [
        "id" => (int)$bRow['id'],
        "nama" => $bRow['nama'],
        "alamat" => $bRow['alamat'],
        "jamOperasional" => $bRow['jamOperasional']
    ];
}
$stmtBranch->close();

$responseTrx = [
    "id" => $trxId,
    "tanggal" => $tanggalNow,
    "totalBayar" => $totalBayar,
    "totalUntung" => $totalUntung,
    "metodePembayaran" => $metodePembayaran,
    "catatan" => $catatan,
    "pelanggan" => [
        "id" => $customerId,
        "nama" => $pelangganNama,
        "telepon" => $pelangganTelepon,
        "alamat" => $pelangganAlamat
    ],
    "cabang" => $branchData,
    "items" => $savedItems
];

echo json_encode(["result" => "success", "transaction" => $responseTrx]);
$conn->close();
?>
