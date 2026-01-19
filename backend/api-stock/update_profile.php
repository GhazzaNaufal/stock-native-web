<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
include 'koneksi.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = $_POST['id'];
    $full_name = $_POST['full_name'];
    $email = $_POST['email'];
    
    // Cek upload foto baru
    if (isset($_FILES['avatar']) && $_FILES['avatar']['error'] === UPLOAD_ERR_OK) {
        $target_dir = "uploads/";
        $file_name = time() . "_avatar_" . basename($_FILES["avatar"]["name"]);
        $target_file = $target_dir . $file_name;

        if (move_uploaded_file($_FILES["avatar"]["tmp_name"], $target_file)) {
            $avatar_url = "http://localhost/api-stock/" . $target_file;
            $query = "UPDATE users SET full_name='$full_name', email='$email', avatar_url='$avatar_url' WHERE id='$id'";
        } else {
            echo json_encode(["status" => "error", "message" => "Gagal upload foto"]);
            exit();
        }
    } else {
        // Update tanpa ganti foto
        $query = "UPDATE users SET full_name='$full_name', email='$email' WHERE id='$id'";
    }

    if (mysqli_query($koneksi, $query)) {
        // Ambil data terbaru untuk update localStorage di frontend
        $new_data = mysqli_fetch_assoc(mysqli_query($koneksi, "SELECT * FROM users WHERE id='$id'"));
        unset($new_data['password']); // Jangan kirim password
        
        echo json_encode(["status" => "success", "message" => "Profil berhasil diupdate", "data" => $new_data]);
    } else {
        echo json_encode(["status" => "error", "message" => "Database error: " . mysqli_error($koneksi)]);
    }
}
?>