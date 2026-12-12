<?php
require_once __DIR__ . '/db.php';

$sql = "SELECT id, nama, alamat, jamOperasional, telepon, lat, lon, tipe FROM simobile_branches ORDER BY id ASC";
$result = $conn->query($sql);
$data = array();

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $row['id'] = (int)$row['id'];
        $row['lat'] = (float)$row['lat'];
        $row['lon'] = (float)$row['lon'];
        $data[] = $row;
    }
}

echo json_encode($data);
$conn->close();
?>
