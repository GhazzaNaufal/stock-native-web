<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

include 'koneksi.php';

// Cek apakah ada data POST
if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    // 1. Ambil data teks (termasuk user_id)
    $user_id = $_POST['user_id']; // <--- INI TAMBAHAN PENTING
    $name = $_POST['name'];
    $category = $_POST['category'];
    $stock = $_POST['stock'];
    $price = $_POST['price'];
    $description = $_POST['description'];
    
    // 2. Proses Upload Gambar
    $image_url = ""; // Default jika gagal upload

    if (isset($_FILES['image'])) {
        $target_dir = "uploads/";
        // Buat nama file unik (pake waktu) biar gak bentrok
        $file_name = time() . "_" . basename($_FILES["image"]["name"]);
        $target_file = $target_dir . $file_name;

        if (move_uploaded_file($_FILES["image"]["tmp_name"], $target_file)) {
            // Jika berhasil upload, simpan URL lengkapnya
            // Ganti 'localhost' sesuai server kamu jika nanti online
            $image_url = "http://localhost/api-stock/" . $target_file;
        } else {
            echo json_encode(["status" => "error", "message" => "Gagal upload gambar"]);
            exit();
        }
    }

    // 3. Masukkan ke Database (Sekarang pakai user_id)
    $query = "INSERT INTO products (name, category, stock, price, description, image_url, user_id) 
              VALUES ('$name', '$category', '$stock', '$price', '$description', '$image_url', '$user_id')";

    if (mysqli_query($koneksi, $query)) {
        echo json_encode(["status" => "success", "message" => "Produk berhasil ditambahkan"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Database error: " . mysqli_error($koneksi)]);
    }

} else {
    echo json_encode(["status" => "error", "message" => "Invalid Request"]);
}
?>