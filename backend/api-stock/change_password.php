<?php
// 1. HEADER WAJIB (Copy persis dari login.php biar aman)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include 'koneksi.php';

// 2. Tangkap Data JSON
$data = json_decode(file_get_contents("php://input"));

// 3. Cek Kelengkapan Data
if (isset($data->id) && isset($data->old_password) && isset($data->new_password)) {
    $id = mysqli_real_escape_string($koneksi, $data->id);
    $old = mysqli_real_escape_string($koneksi, $data->old_password);
    $new = mysqli_real_escape_string($koneksi, $data->new_password);

    // Cek password lama
    $check = mysqli_query($koneksi, "SELECT password FROM users WHERE id='$id'");
    
    if ($check && mysqli_num_rows($check) > 0) {
        $user = mysqli_fetch_assoc($check);

        // Validasi Password Lama (Plain Text sesuai sistem kamu)
        if ($user['password'] === $old) {
            
            // Update ke Password Baru
            $update = mysqli_query($koneksi, "UPDATE users SET password='$new' WHERE id='$id'");
            
            if ($update) {
                echo json_encode(["status" => "success", "message" => "Password berhasil diganti"]);
            } else {
                echo json_encode(["status" => "error", "message" => "Gagal update database: " . mysqli_error($koneksi)]);
            }
        } else {
            echo json_encode(["status" => "error", "message" => "Password lama salah!"]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "User tidak ditemukan"]);
    }
} else {
    // 4. Handle Data Tidak Lengkap (PENTING biar gak 'Error Connection')
    echo json_encode(["status" => "error", "message" => "Data tidak lengkap"]);
}
?>