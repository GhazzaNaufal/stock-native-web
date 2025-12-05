<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include 'koneksi.php';

// Ambil data JSON yang dikirim oleh React
$data = json_decode(file_get_contents("php://input"));

if (isset($data->id)) {
    $id = $data->id;

    // Perintah SQL untuk menghapus
    $query = "DELETE FROM products WHERE id = $id";

    if (mysqli_query($koneksi, $query)) {
        echo json_encode(["status" => "success", "message" => "Produk berhasil dihapus"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Gagal menghapus database: " . mysqli_error($koneksi)]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "ID produk tidak dikirim"]);
}
?>