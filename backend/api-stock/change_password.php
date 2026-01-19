<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
include 'koneksi.php';

$data = json_decode(file_get_contents("php://input"));

if (isset($data->id) && isset($data->old_password) && isset($data->new_password)) {
    $id = $data->id;
    $old = $data->old_password;
    $new = $data->new_password;

    // Cek password lama
    $check = mysqli_query($koneksi, "SELECT password FROM users WHERE id='$id'");
    $user = mysqli_fetch_assoc($check);

    if ($user['password'] === $old) { // Note: Di production, gunakan password_verify()
        $update = mysqli_query($koneksi, "UPDATE users SET password='$new' WHERE id='$id'");
        if ($update) {
            echo json_encode(["status" => "success", "message" => "Password berhasil diganti"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Gagal update database"]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "Password lama salah!"]);
    }
}
?>