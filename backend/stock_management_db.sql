-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jan 19, 2026 at 08:54 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `stock_management_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL,
  `stock` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `user_id`, `name`, `category`, `stock`, `price`, `description`, `image_url`, `created_at`) VALUES
(1, 1, 'Sony WH-1000XM5 Headphones', 'Electronics', 15, 4499850.00, 'Headphone noise cancelling terbaik dengan baterai tahan lama dan bass jernih.', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80', '2025-11-27 16:38:52'),
(2, 2, 'Gaming Laptop ROG Series', 'Electronics', 2, 18750000.00, 'Laptop gaming layar 144Hz, RGB keyboard, dan performa tinggi.', 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=600&q=80', '2025-11-27 16:38:52'),
(3, 1, 'Apple Watch Series 8', 'Electronics', 0, 5985000.00, 'Smartwatch dengan sensor kesehatan lengkap dan strap minimalis.', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80', '2025-11-27 16:38:52'),
(4, 2, 'Green Velvet Sofa', 'Furniture', 5, 6750000.00, 'Sofa 2-seater bahan velvet hijau yang mewah dan empuk.', 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80', '2025-11-27 16:38:52'),
(5, 1, 'Minimalist Wooden Desk', 'Furniture', 20, 1800000.00, 'Meja kerja kayu estetik dengan laci penyimpanan.', 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=600&q=80', '2025-11-27 16:38:52'),
(6, 2, 'Comfort King Bed', 'Furniture', 3, 9000000.00, 'Rangka tempat tidur modern dengan sprei linen yang nyaman.', 'https://images.unsplash.com/photo-1609587639086-b4cbf85e4355?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8S2luZyUyMEJlZCUyME1vZGVybnxlbnwwfHwwfHx8MA%3D%3D', '2025-11-27 16:38:52'),
(7, 1, 'Chef Knife Set', 'Kitchenware', 12, 1349850.00, 'Pisau dapur profesional tajam dengan gagang kayu.', 'https://images.unsplash.com/photo-1690983321709-0eccbcb20d00?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8UGlzYXUlMjBkYXB1ciUyMGtheXV8ZW58MHx8MHx8fDA%3D', '2025-11-27 16:38:52'),
(8, 2, 'Cast Iron Skillet', 'Kitchenware', 0, 532500.00, 'Wajan besi cor hitam untuk masakan steak yang sempurna.', 'https://plus.unsplash.com/premium_photo-1726783279591-f3b67d4c74da?q=80&w=1201&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', '2025-11-27 16:38:52'),
(9, 1, 'Espresso Machine', 'Kitchenware', 8, 2250000.00, 'Mesin kopi stainless steel untuk espresso pagi hari.', 'https://images.unsplash.com/photo-1531937465322-9909ce13f8ca?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8N3x8RXNwcmVzc28lMjBNYWNoaW5lfGVufDB8fDB8fHww', '2025-11-27 16:38:52'),
(10, 2, 'Navy Blue Hoodie', 'Clothing', 70, 675000.00, 'Hoodie polos warna biru navy bahan tebal premium.', 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80', '2025-11-27 16:38:52'),
(11, 1, 'Classic Denim Jacket', 'Clothing', 6, 450000.00, 'Jaket jeans klasik yang cocok untuk gaya kasual.', 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=600&q=80', '2025-11-27 16:38:52'),
(12, 2, 'White Running Sneakers', 'Clothing', 10, 1125000.00, 'Sepatu lari putih desain sporty dan ringan.', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80', '2025-11-27 16:38:52'),
(13, 1, 'Business Strategy Book', 'Books', 25, 270000.00, 'Buku panduan strategi bisnis untuk pemula.', 'https://images.unsplash.com/photo-1553484771-371a605b060b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8QnVzaW5lc3MlMjBCb29rfGVufDB8fDB8fHww', '2025-11-27 16:38:52'),
(14, 2, 'Coding & Algorithms', 'Books', 6, 910000.00, 'Buku tebal referensi lengkap pemrograman modern.', 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80', '2025-11-27 16:38:52'),
(15, 1, 'Financial Freedom', 'Books', 0, 225000.00, 'Buku motivasi tentang kebebasan finansial.', 'https://images.unsplash.com/photo-1550399105-c4db5fb85c18?auto=format&fit=crop&w=600&q=80', '2025-11-27 16:38:52'),
(16, 1, 'Yoga Mat & Equipment', 'Sports', 100, 300000.00, 'Perlengkapan yoga lengkap dengan matras gulung.', 'https://images.unsplash.com/photo-1599447292180-45fd84092ef0?auto=format&fit=crop&w=600&q=80', '2025-11-27 16:38:52'),
(17, 1, 'Tennis Racket Set', 'Sports', 7, 675000.00, 'Raket tenis profesional dengan bola.', 'https://plus.unsplash.com/premium_photo-1723924861073-5764741be57c?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8VGVubmlzJTIwUmFja2V0JTIwU2V0fGVufDB8fDB8fHww', '2025-11-27 16:38:52'),
(18, 1, 'Gym Dumbbells', 'Sports', 8, 450000.00, 'Dumbbell besi untuk latihan angkat beban di rumah.', 'https://media.istockphoto.com/id/503467544/photo/barbell.webp?a=1&b=1&s=612x612&w=0&k=20&c=aPIXYRRLMl6r8fhhg-ZFitXRqJHvGVEw5DgtNdjyRgQ=', '2025-11-27 16:38:52');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `full_name` varchar(100) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `avatar_url` varchar(255) DEFAULT NULL,
  `role` varchar(50) DEFAULT 'Admin',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `full_name`, `email`, `avatar_url`, `role`, `created_at`) VALUES
(1, 'admin1', 'admin123', 'Mirza Gogel', 'mirza@namemarket.com', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', 'Warehouse Manager', '2026-01-17 13:05:41'),
(2, 'admin2', 'admin123', 'Ghazza Staff', 'ghazza@namemarket.com', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80', 'Staff Gudang', '2026-01-17 13:05:41');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
