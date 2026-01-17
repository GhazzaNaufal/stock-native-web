<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include 'koneksi.php';

// Ambil data JSON dari frontend
$data = json_decode(file_get_contents("php://input"));

if (isset($data->username) && isset($data->password)) {
    // Escape string untuk mencegah SQL Injection sederhana
    $username = mysqli_real_escape_string($koneksi, $data->username);
    $password = mysqli_real_escape_string($koneksi, $data->password);

    // Cek user di database
    // CATATAN: Karena tadi data dummy passwordnya plain text ('admin123'), kita cek langsung.
    // Di production nanti sebaiknya pakai password_verify() dan hash.
    $query = "SELECT * FROM users WHERE username='$username' AND password='$password'";
    $result = mysqli_query($koneksi, $query);

    if (mysqli_num_rows($result) > 0) {
        $user = mysqli_fetch_assoc($result);
        
        // Hapus password dari object user sebelum dikirim balik (biar aman)
        unset($user['password']); 

        echo json_encode([
            "status" => "success",
            "message" => "Login Berhasil",
            "data" => $user
        ]);
    } else {
        echo json_encode([
            "status" => "error", 
            "message" => "Username atau Password salah"
        ]);
    }
} else {
    echo json_encode([
        "status" => "error", 
        "message" => "Data tidak lengkap"
    ]);
}
?>