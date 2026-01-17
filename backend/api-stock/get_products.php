<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include 'koneksi.php';

// Cek apakah ada parameter user_id yang dikirim (misal: get_products.php?user_id=1)
if (isset($_GET['user_id'])) {
    $user_id = $_GET['user_id'];
    
    // Query KHUSUS user tersebut
    $query = "SELECT * FROM products WHERE user_id = '$user_id' ORDER BY id DESC";
} else {
    // Fallback kalau tidak ada user_id (opsional: bisa dikosongkan atau tampilkan semua)
    $query = "SELECT * FROM products ORDER BY id DESC";
}

$result = mysqli_query($koneksi, $query);
$data = [];

while ($row = mysqli_fetch_assoc($result)) {
    $data[] = $row;
}

echo json_encode($data);
?>