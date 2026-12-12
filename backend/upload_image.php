<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$base64Image = isset($_POST['base64']) ? $_POST['base64'] : '';

if (!empty($base64Image)) {
    if (strpos($base64Image, ';') !== false && strpos($base64Image, ',') !== false) {
        list($type, $base64Image) = explode(';', $base64Image);
        list(, $base64Image) = explode(',', $base64Image);
    }

    $imageData = base64_decode($base64Image);
    if ($imageData === false) {
        echo json_encode(["result" => "fail", "error" => "Format base64 tidak valid"]);
        exit;
    }

    $rawName = isset($_POST['name']) ? $_POST['name'] : 'produk';
    $safeName = str_replace([' ', '/', '\\', ':', '*', '?', '"', '<', '>', '|'], '_', $rawName);
    if ($safeName === '' || $safeName === null) {
        $safeName = 'produk';
    }
    $filename = $safeName . '_' . time() . '.png';

    $saveDir = __DIR__ . '/images/';
    if (!is_dir($saveDir)) {
        @mkdir($saveDir, 0777, true);
    }
    $savePath = $saveDir . $filename;

    if (file_put_contents($savePath, $imageData) !== false) {
        $fullUrl = "https://ubaya.fun/hybrid/160424168/simobile/images/" . $filename;
        echo json_encode([
            "result" => "success",
            "filename" => $filename,
            "url" => $fullUrl
        ]);
    } else {
        echo json_encode([
            "result" => "fail",
            "error" => "Gagal menulis file gambar. Pastikan folder images memiliki izin tulis (chmod 777)."
        ]);
    }
} else {
    echo json_encode(["result" => "fail", "error" => "Parameter base64 kosong"]);
}
?>
