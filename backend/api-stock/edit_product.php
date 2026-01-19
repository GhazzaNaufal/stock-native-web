<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

include 'koneksi.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $id = $_POST['id'];
    $name = $_POST['name'];
    $category = $_POST['category'];
    $stock = $_POST['stock']; // Ini update stock "Bulk" (langsung ganti angka)
    $price = $_POST['price'];
    $description = $_POST['description'];
    
    // Logika Gambar: Cek apakah user upload gambar baru?
    if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $target_dir = "uploads/";
        $file_name = time() . "_" . basename($_FILES["image"]["name"]);
        $target_file = $target_dir . $file_name;

        if (move_uploaded_file($_FILES["image"]["tmp_name"], $target_file)) {
            $image_url = "http://localhost/api-stock/" . $target_file;
            
            // Query Update LENGKAP dengan Gambar Baru
            $query = "UPDATE products SET 
                      name='$name', 
                      category='$category', 
                      stock='$stock', 
                      price='$price', 
                      description='$description', 
                      image_url='$image_url' 
                      WHERE id='$id'";
        } else {
            echo json_encode(["status" => "error", "message" => "Gagal upload gambar"]);
            exit();
        }
    } else {
        // Query Update TANPA Ganti Gambar (Gambar lama tetap)
        $query = "UPDATE products SET 
                  name='$name', 
                  category='$category', 
                  stock='$stock', 
                  price='$price', 
                  description='$description' 
                  WHERE id='$id'";
    }

    if (mysqli_query($koneksi, $query)) {
        echo json_encode(["status" => "success", "message" => "Produk berhasil diupdate"]);
    } else {
        echo json_encode(["status" => "error", "message" => "Database error: " . mysqli_error($koneksi)]);
    }

} else {
    echo json_encode(["status" => "error", "message" => "Invalid Request"]);
}
?>