<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

include 'koneksi.php';

$data = json_decode(file_get_contents("php://input"));

if (isset($data->id) && isset($data->stock)) {
    $id = $data->id;
    $stock = $data->stock;

    // Validasi: Stok tidak boleh negatif
    if ($stock < 0) {
        echo json_encode(["status" => "error", "message" => "Stok tidak boleh kurang dari 0"]);
        exit();
    }

    $query = "UPDATE products SET stock = $stock WHERE id = $id";

    if (mysqli_query($koneksi, $query)) {
        echo json_encode(["status" => "success", "message" => "Stok berhasil diupdate"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Gagal update: " . mysqli_error($koneksi)]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Data tidak lengkap"]);
}
?>