-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Oct 27, 2025 at 04:13 PM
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
-- Database: `worky`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin`
--

CREATE TABLE `admin` (
  `email` varchar(50) NOT NULL,
  `firstname` varchar(50) DEFAULT NULL,
  `lastname` varchar(50) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin`
--

INSERT INTO `admin` (`email`, `firstname`, `lastname`, `password`, `status`) VALUES
('admin@gmail.com', 'Worky', 'Official', '$2y$10$2.Rq.OZj9419rrZF9TNvM.ZRrpNm3KhjBx.daxZE/ITSF.9Ng00Uy', 'active');

-- --------------------------------------------------------

--
-- Table structure for table `cart`
--

CREATE TABLE `cart` (
  `cart_id` int(6) NOT NULL,
  `price_product` decimal(6,2) NOT NULL,
  `order_at` datetime NOT NULL DEFAULT current_timestamp(),
  `member_email` varchar(50) DEFAULT NULL,
  `worksheet_id` int(6) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `cart`
--

INSERT INTO `cart` (`cart_id`, `price_product`, `order_at`, `member_email`, `worksheet_id`) VALUES
(88, 0.00, '2025-10-16 11:13:18', 'test16@gmail.com', 108),
(91, 0.00, '2025-10-20 22:51:27', 'may@gmail.com', 116);

-- --------------------------------------------------------

--
-- Table structure for table `download_limit`
--

CREATE TABLE `download_limit` (
  `id` int(6) NOT NULL,
  `order_id` int(6) DEFAULT NULL,
  `worksheet_id` int(6) DEFAULT NULL,
  `member_email` varchar(50) DEFAULT NULL,
  `remaining_downloads` int(6) DEFAULT 5,
  `last_download_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `download_limit`
--

INSERT INTO `download_limit` (`id`, `order_id`, `worksheet_id`, `member_email`, `remaining_downloads`, `last_download_at`) VALUES
(25, 243, 106, 'test16@gmail.com', 5, NULL),
(26, 243, 114, 'test16@gmail.com', 0, '2025-10-20 00:32:46'),
(27, 251, 116, 'may@gmail.com', 5, NULL),
(28, 241, 108, 'test16@gmail.com', 5, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `favorites`
--

CREATE TABLE `favorites` (
  `id` int(11) NOT NULL,
  `email` varchar(50) NOT NULL,
  `worksheet_id` int(11) NOT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `gradelevel`
--

CREATE TABLE `gradelevel` (
  `grade_id` int(6) NOT NULL,
  `grade_name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `gradelevel`
--

INSERT INTO `gradelevel` (`grade_id`, `grade_name`) VALUES
(1, 'ป.1'),
(2, 'ป.2'),
(13, 'อนุบาล 1'),
(14, 'อนุบาล 2'),
(15, 'อนุบาล 3');

-- --------------------------------------------------------

--
-- Table structure for table `member`
--

CREATE TABLE `member` (
  `email` varchar(50) NOT NULL,
  `firstname` varchar(50) DEFAULT NULL,
  `lastname` varchar(50) DEFAULT NULL,
  `nickname` varchar(20) DEFAULT NULL,
  `phone` varchar(13) DEFAULT NULL,
  `password` varchar(255) DEFAULT NULL,
  `buyer_status` tinyint(1) DEFAULT 1,
  `seller_status` tinyint(1) DEFAULT 0,
  `profile_image` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `member`
--

INSERT INTO `member` (`email`, `firstname`, `lastname`, `nickname`, `phone`, `password`, `buyer_status`, `seller_status`, `profile_image`) VALUES
('amp@gmail.com', 'อมรพรรณ', 'วิเท่ห์', 'may', '1111111111', '$2y$10$0bgG7TbD0DiRwChjv70vPu3KFUUeJFvn3xpAO5qkCrFGFq9X157yi', 1, 0, NULL),
('asahi@gmail.com', 'asahi', 'hamada', 'asahi', '0987254598', '$2y$10$J.IOscped/5nKhG7DZHZNuyNSXmN4O6tItiggUk15Tlh6WJ.eqANy', 1, 1, NULL),
('hikun@gmail.com', 'hikun', 'hamada', 'hikun', '098-725-4598', '$2y$10$Xihl4Qbrr7ETeVbVu.V2VelbruWDJV2tFr8Yl6I7vY6dxQSOJY2Ue', 1, 1, 'https://res.cloudinary.com/dhksa2s31/image/upload/v1760885404/worky/profiles/phpF0EE_dzxqqd.png'),
('kik@gmail.com', 'kik', 'kiw', 'kikkiw', '0987254598', '$2y$10$du3Vf48lJ0cdv4AvEk5WIO55awqursDKjqiH/rB0el528cXdgxZr.', 1, 0, NULL),
('kikkiw@gmail.com', 'kik', 'kiw', 'kikkiw', '821325', '$2y$10$EK0o4XcD3PmUKioOh3YYE.nZiQuerAbgd9kS1Ybc6uLXg2QV/7Mu2', 1, 0, NULL),
('mada@gmail.com', 'mada', 'mada', 'mada', '0987254598', '$2y$10$XtuZO2qyiDjDAIB/8.7CBu4BWTC1e8NrKrjmkYmnMU5znXfRRfQA2', 1, 1, NULL),
('may@gmail.com', 'amonphan', 'withe', 'may', '097-235-8023', '$2y$10$lv99kg39of2CpK2yJHjC1.T012LXyPoMUiKJ4pFYVwhNkHmf/86SW', 1, 1, 'https://res.cloudinary.com/dhksa2s31/image/upload/v1760975525/worky/profiles/php25DB_jbl37y.png'),
('test16@gmail.com', 'test1616', 'test16', 'test16', '097-235-8023', '$2y$10$K94d0RXTOLUP7HOzN6lfMeQN/db83AKsebxr7ADzkK0zxWGtmUMfi', 1, 1, 'https://res.cloudinary.com/dhksa2s31/image/upload/v1760888969/worky/profiles/php5817_u6kki0.jpg'),
('test@gmail.com', 'test', 'test', 'test', '098-752-4689', '$2y$10$dPuiuLEjcIKkJzsTJbiSeul/LoiIR3R6WxYNUoV4ezeHUlkQM4BcW', 1, 1, 'https://res.cloudinary.com/dhksa2s31/image/upload/v1761059968/worky/profiles/phpFF24_z7m0ym.png');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `order_id` int(6) NOT NULL,
  `receipt_id` int(6) DEFAULT NULL,
  `order_at` datetime NOT NULL DEFAULT current_timestamp(),
  `price_product` decimal(6,2) NOT NULL,
  `cancel_at` datetime DEFAULT NULL,
  `people_cancel` varchar(20) DEFAULT NULL,
  `member_email` varchar(50) DEFAULT NULL,
  `shop_id` int(6) DEFAULT NULL,
  `status_id` int(6) DEFAULT NULL,
  `expire_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`order_id`, `receipt_id`, `order_at`, `price_product`, `cancel_at`, `people_cancel`, `member_email`, `shop_id`, `status_id`, `expire_at`) VALUES
(151, NULL, '2025-09-26 13:51:04', 1.00, '2025-10-04 15:58:04', 'system', 'may@gmail.com', 1, 5, '2025-09-26 13:51:04'),
(154, NULL, '2025-10-02 14:27:23', 5.00, '2025-10-04 15:58:04', 'system', 'may@gmail.com', 14, 5, '2025-10-02 14:27:23'),
(158, NULL, '2025-10-04 14:35:20', 5.00, '2025-10-04 15:58:04', 'system', 'may@gmail.com', 14, 5, '2025-10-04 14:35:20'),
(159, NULL, '2025-10-04 14:37:18', 5.00, '2025-10-04 15:58:04', 'system', 'may@gmail.com', 14, 5, '2025-10-04 14:37:18'),
(160, NULL, '2025-10-04 15:53:23', 5.00, '2025-10-04 15:58:04', 'system', 'may@gmail.com', 14, 5, '2025-10-04 15:53:23'),
(161, NULL, '2025-10-04 16:05:11', 1.00, '2025-10-04 16:19:39', 'system', 'may@gmail.com', 1, 5, '2025-10-04 16:05:11'),
(162, NULL, '2025-10-04 16:06:36', 5.00, '2025-10-04 16:19:39', 'system', 'may@gmail.com', 14, 5, '2025-10-04 16:06:36'),
(163, NULL, '2025-10-04 16:13:14', 5.00, '2025-10-04 16:19:39', 'system', 'may@gmail.com', 14, 5, '0000-00-00 00:00:00'),
(164, NULL, '2025-10-04 16:17:11', 5.00, '2025-10-04 16:49:37', 'system', 'may@gmail.com', 14, 5, '2025-10-04 16:22:11'),
(165, NULL, '2025-10-04 16:19:13', 1.00, '2025-10-04 16:49:37', 'system', 'may@gmail.com', 1, 5, '2025-10-04 16:24:13'),
(166, NULL, '2025-10-04 16:45:27', 5.00, '2025-10-04 16:49:12', 'system', 'may@gmail.com', 14, 5, '2025-10-04 16:50:27'),
(168, NULL, '2025-10-05 23:23:41', 5.00, '2025-10-06 15:48:01', 'system', 'may@gmail.com', 14, 5, '2025-10-05 23:28:41'),
(174, 83, '2025-10-07 01:53:10', 5.00, '2025-10-07 01:57:33', 'may', 'kikkiw@gmail.com', 14, 4, '2025-10-07 01:58:10'),
(175, 84, '2025-10-07 01:59:10', 5.00, '2025-10-07 02:02:19', 'shop', 'hikun@gmail.com', 14, 4, '2025-10-07 02:04:10'),
(176, 85, '2025-10-07 20:56:17', 5.00, '2025-10-07 20:57:11', 'shop', 'may@gmail.com', 14, 4, '2025-10-07 21:01:17'),
(177, NULL, '2025-10-07 20:57:43', 5.00, '2025-10-07 22:00:03', 'system', 'may@gmail.com', 14, 5, '2025-10-07 21:02:43'),
(180, NULL, '2025-10-08 17:59:46', 1.00, '2025-10-08 19:46:53', 'system', 'may@gmail.com', 14, 5, '2025-10-08 18:04:46'),
(181, NULL, '2025-10-08 17:59:47', 1.00, '2025-10-08 19:46:53', 'system', 'may@gmail.com', 14, 5, '2025-10-08 18:04:47'),
(183, NULL, '2025-10-08 20:02:17', 1.00, '2025-10-08 20:39:33', 'system', 'may@gmail.com', 14, 5, '2025-10-08 20:07:17'),
(184, NULL, '2025-10-08 20:10:57', 1.00, '2025-10-08 20:39:33', 'system', 'kikkiw@gmail.com', 14, 5, '2025-10-08 20:15:57'),
(185, NULL, '2025-10-08 20:22:41', 1.00, '2025-10-08 20:39:33', 'system', 'kikkiw@gmail.com', 14, 5, '2025-10-08 20:27:41'),
(186, NULL, '2025-10-08 20:30:09', 1.00, '2025-10-08 20:39:33', 'system', 'kikkiw@gmail.com', 14, 5, '2025-10-08 20:35:09'),
(189, NULL, '2025-10-08 20:42:40', 1.00, '2025-10-09 01:06:41', 'system', 'kikkiw@gmail.com', 3, 5, '2025-10-08 20:47:40'),
(190, NULL, '2025-10-08 20:54:32', 1.00, '2025-10-09 01:06:41', 'system', 'kikkiw@gmail.com', 14, 5, '2025-10-08 20:59:32'),
(191, NULL, '2025-10-08 20:57:47', 1.00, '2025-10-09 01:06:41', 'system', 'kikkiw@gmail.com', 14, 5, '2025-10-08 21:02:47'),
(199, NULL, '2025-10-09 14:02:49', 1.00, '2025-10-09 14:59:45', 'system', 'may@gmail.com', 1, 5, '2025-10-09 14:07:49'),
(205, NULL, '2025-10-15 16:43:48', 1.00, '2025-10-15 16:49:39', 'system', 'may@gmail.com', 21, 5, '2025-10-15 16:48:48'),
(206, NULL, '2025-10-15 16:51:13', 1.00, '2025-10-15 20:26:21', 'system', 'may@gmail.com', 21, 4, '2025-10-15 16:56:13'),
(208, NULL, '2025-10-16 00:28:45', 5.00, '2025-10-16 01:19:07', 'system', 'mada@gmail.com', 14, 4, '2025-10-16 00:33:45'),
(209, NULL, '2025-10-16 00:34:26', 6.00, '2025-10-16 01:19:07', 'system', 'mada@gmail.com', 14, 4, '2025-10-16 00:39:26'),
(210, 105, '2025-10-16 00:39:28', 1.00, '2025-10-16 03:00:29', 'admin', 'mada@gmail.com', 21, 5, '2025-10-16 00:44:28'),
(212, NULL, '2025-10-16 00:46:59', 1.00, '2025-10-16 01:19:07', 'system', 'mada@gmail.com', 14, 4, '2025-10-16 00:51:59'),
(213, NULL, '2025-10-16 00:49:49', 5.00, '2025-10-16 01:19:07', 'system', 'mada@gmail.com', 14, 4, '2025-10-16 00:54:49'),
(214, NULL, '2025-10-16 01:09:52', 2.00, '2025-10-16 01:19:07', 'system', 'may@gmail.com', 1, 4, '2025-10-16 01:14:52'),
(215, NULL, '2025-10-16 01:11:44', 5.00, '2025-10-16 01:19:07', 'system', 'mada@gmail.com', 14, 4, '2025-10-16 01:16:44'),
(216, NULL, '2025-10-16 01:13:56', 2.00, '2025-10-16 01:19:07', 'system', 'may@gmail.com', 1, 4, '2025-10-16 01:18:56'),
(217, NULL, '2025-10-16 01:14:15', 1.00, '2025-10-16 01:45:30', 'system', 'mada@gmail.com', 21, 4, '2025-10-16 01:19:15'),
(218, NULL, '2025-10-16 01:15:01', 1.00, '2025-10-16 01:45:30', 'system', 'mada@gmail.com', 3, 4, '2025-10-16 01:20:01'),
(219, 107, '2025-10-16 01:15:33', 1.00, '2025-10-16 02:59:05', 'shop', 'mada@gmail.com', 14, 5, '2025-10-16 01:20:33'),
(220, NULL, '2025-10-16 01:37:43', 1.00, '2025-10-16 01:45:30', 'system', 'kikkiw@gmail.com', 21, 4, '2025-10-16 01:42:43'),
(221, NULL, '2025-10-16 01:47:53', 1.00, '2025-10-16 02:00:19', 'system', 'kikkiw@gmail.com', 3, 4, '2025-10-16 01:52:53'),
(222, NULL, '2025-10-16 02:01:34', 5.00, '2025-10-16 02:07:01', 'system', 'kikkiw@gmail.com', 14, 5, '2025-10-16 02:06:34'),
(223, NULL, '2025-10-16 02:07:30', 1.00, '2025-10-16 02:17:01', 'system', 'kikkiw@gmail.com', 3, 5, '2025-10-16 02:12:30'),
(224, NULL, '2025-10-16 02:20:27', 1.00, '2025-10-16 02:30:19', 'system', 'kikkiw@gmail.com', 14, 5, '2025-10-16 02:25:27'),
(225, NULL, '2025-10-16 02:32:08', 1.00, '2025-10-16 02:42:03', 'system', 'kikkiw@gmail.com', 3, 5, '2025-10-16 02:37:08'),
(226, NULL, '2025-10-16 02:46:21', 5.00, '2025-10-16 02:51:54', 'system', 'kikkiw@gmail.com', 14, 5, '2025-10-16 02:51:21'),
(227, NULL, '2025-10-16 02:55:38', 5.00, '2025-10-16 03:00:54', 'system', 'kikkiw@gmail.com', 14, 4, '2025-10-16 03:00:38'),
(228, 108, '2025-10-16 02:57:33', 1.00, '2025-10-16 02:58:05', 'admin', 'kikkiw@gmail.com', 21, 4, '2025-10-16 03:02:33'),
(229, NULL, '2025-10-16 03:07:53', 1.00, '2025-10-16 03:12:54', 'system', 'may@gmail.com', 21, 4, '2025-10-16 03:12:53'),
(230, NULL, '2025-10-16 03:17:04', 2.00, '2025-10-16 03:22:54', 'system', 'may@gmail.com', 1, 4, '2025-10-16 03:22:04'),
(231, NULL, '2025-10-16 03:17:46', 1.00, '2025-10-16 03:22:54', 'system', 'may@gmail.com', 21, 4, '2025-10-16 03:22:46'),
(232, NULL, '2025-10-16 03:24:53', 2.00, '2025-10-16 03:29:54', 'system', 'may@gmail.com', 1, 4, '2025-10-16 03:29:53'),
(233, NULL, '2025-10-16 03:32:09', 1.00, '2025-10-16 03:37:54', 'system', 'may@gmail.com', 3, 4, '2025-10-16 03:37:09'),
(234, 109, '2025-10-16 03:54:03', 5.00, NULL, NULL, 'mada@gmail.com', 14, 3, '2025-10-16 03:59:03'),
(235, NULL, '2025-10-16 03:58:00', 5.00, '2025-10-16 04:03:55', 'system', 'mada@gmail.com', 14, 4, '2025-10-16 04:03:00'),
(236, NULL, '2025-10-16 04:14:18', 5.00, '2025-10-16 04:19:54', 'system', 'mada@gmail.com', 14, 4, '2025-10-16 04:19:18'),
(237, 110, '2025-10-16 04:29:32', 1.00, NULL, NULL, 'mada@gmail.com', 14, 3, '2025-10-16 04:34:32'),
(238, 111, '2025-10-16 04:51:14', 5.00, NULL, NULL, 'amp@gmail.com', 26, 3, '2025-10-16 04:56:14'),
(239, NULL, '2025-10-16 10:44:25', 1.00, '2025-10-16 10:51:24', 'system', 'may@gmail.com', 21, 4, '2025-10-16 10:49:25'),
(240, NULL, '2025-10-16 10:56:34', 1.00, '2025-10-16 11:01:54', 'system', 'may@gmail.com', 1, 4, '2025-10-16 11:01:34'),
(241, 112, '2025-10-16 11:09:55', 1.00, NULL, NULL, 'test16@gmail.com', 21, 3, '2025-10-16 11:14:55'),
(242, NULL, '2025-10-16 11:11:20', 1.00, '2025-10-16 11:12:54', 'system', 'test16@gmail.com', 21, 4, '2025-10-16 11:12:20'),
(243, 113, '2025-10-16 11:15:55', 3.00, NULL, NULL, 'test16@gmail.com', 14, 3, '2025-10-16 11:20:55'),
(244, 114, '2025-10-16 11:24:16', 2.00, '2025-10-16 11:31:17', 'shop', 'test16@gmail.com', 14, 5, '2025-10-16 11:25:16'),
(245, NULL, '2025-10-16 11:25:32', 1.00, '2025-10-16 11:26:54', 'system', 'test16@gmail.com', 14, 4, '2025-10-16 11:26:32'),
(246, 115, '2025-10-16 11:25:51', 2.00, NULL, NULL, 'test16@gmail.com', 1, 2, '2025-10-16 11:26:51'),
(247, 116, '2025-10-16 11:26:29', 1.00, NULL, NULL, 'test16@gmail.com', 3, 2, '2025-10-16 11:27:29'),
(248, NULL, '2025-10-20 00:27:36', 2.00, '2025-10-20 00:28:54', 'system', 'test16@gmail.com', 14, 4, '2025-10-20 00:28:36'),
(249, 117, '2025-10-20 00:30:50', 2.00, NULL, NULL, 'test16@gmail.com', 14, 3, '2025-10-20 00:31:50'),
(250, NULL, '2025-10-20 20:58:35', 5.00, '2025-10-20 21:49:43', 'system', 'may@gmail.com', 21, 4, '2025-10-20 20:59:35'),
(251, 118, '2025-10-20 20:59:45', 5.00, NULL, NULL, 'may@gmail.com', 21, 3, '2025-10-20 21:00:45'),
(252, NULL, '2025-10-20 21:32:01', 1.00, '2025-10-20 21:49:43', 'system', 'may@gmail.com', 21, 4, '2025-10-20 21:37:01'),
(253, NULL, '2025-10-20 21:33:08', 2.00, '2025-10-20 21:49:43', 'system', 'may@gmail.com', 1, 4, '2025-10-20 21:34:08');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(6) NOT NULL,
  `order_id` int(6) NOT NULL,
  `worksheet_id` int(6) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `quantity` int(6) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `worksheet_id`, `price`, `quantity`) VALUES
(132, 188, 106, 1.00, 1),
(133, 189, 42, 1.00, 1),
(134, 190, 106, 1.00, 1),
(135, 191, 106, 1.00, 1),
(136, 192, 61, 1.00, 1),
(137, 193, 42, 1.00, 1),
(138, 194, 53, 1.00, 1),
(139, 195, 108, 1.00, 1),
(140, 196, 108, 1.00, 1),
(141, 197, 108, 1.00, 1),
(142, 198, 109, 5.00, 1),
(143, 199, 56, 1.00, 1),
(144, 200, 109, 5.00, 1),
(145, 201, 109, 5.00, 1),
(146, 202, 42, 1.00, 1),
(147, 202, 53, 1.00, 1),
(148, 203, 53, 1.00, 1),
(149, 203, 42, 1.00, 1),
(150, 204, 108, 1.00, 1),
(151, 205, 108, 1.00, 1),
(152, 206, 108, 1.00, 1),
(153, 207, 108, 1.00, 1),
(154, 208, 109, 5.00, 1),
(155, 209, 109, 5.00, 1),
(156, 209, 106, 1.00, 1),
(157, 210, 108, 1.00, 1),
(158, 211, 106, 1.00, 1),
(159, 212, 61, 1.00, 1),
(160, 213, 109, 5.00, 1),
(161, 214, 58, 2.00, 1),
(162, 215, 109, 5.00, 1),
(163, 216, 58, 2.00, 1),
(164, 217, 108, 1.00, 1),
(165, 218, 42, 1.00, 1),
(166, 219, 106, 1.00, 1),
(167, 220, 108, 1.00, 1),
(168, 221, 53, 1.00, 1),
(169, 222, 109, 5.00, 1),
(170, 223, 42, 1.00, 1),
(171, 224, 106, 1.00, 1),
(172, 225, 53, 1.00, 1),
(173, 226, 109, 5.00, 1),
(174, 227, 109, 5.00, 1),
(175, 228, 108, 1.00, 1),
(176, 229, 108, 1.00, 1),
(177, 230, 58, 2.00, 1),
(178, 231, 108, 1.00, 1),
(179, 232, 58, 2.00, 1),
(180, 233, 42, 1.00, 1),
(181, 234, 109, 5.00, 1),
(182, 235, 109, 5.00, 1),
(183, 236, 109, 5.00, 1),
(184, 237, 106, 1.00, 1),
(186, 239, 108, 1.00, 1),
(187, 240, 56, 1.00, 1),
(188, 241, 108, 1.00, 1),
(189, 242, 108, 1.00, 1),
(190, 243, 106, 1.00, 1),
(191, 243, 114, 2.00, 1),
(192, 244, 114, 2.00, 1),
(193, 245, 106, 1.00, 1),
(194, 246, 58, 2.00, 1),
(195, 247, 53, 1.00, 1),
(196, 248, 114, 2.00, 1),
(197, 249, 114, 2.00, 1),
(198, 250, 119, 5.00, 1),
(199, 251, 116, 5.00, 1),
(200, 252, 108, 1.00, 1),
(201, 253, 58, 2.00, 1);

-- --------------------------------------------------------

--
-- Table structure for table `order_status`
--

CREATE TABLE `order_status` (
  `status_id` int(6) NOT NULL,
  `status_name` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_status`
--

INSERT INTO `order_status` (`status_id`, `status_name`) VALUES
(1, 'ยืนยันคำสั่งซื้อรอชำระเงิน'),
(2, 'ชำระเงินสมบูรณ์รอการตรวจสอบ'),
(3, 'คำสั่งซื้อสมบูรณ์'),
(4, 'ยกเลิกคำสั่งซื้อ เนื่องจากชำระเงินไม่ทันตามเวลา 20'),
(5, 'ยกเลิกคำสั่งซื้อ เนื่องจากการชำระเงินไม่ถูกต้อง');

-- --------------------------------------------------------

--
-- Table structure for table `receipt`
--

CREATE TABLE `receipt` (
  `receipt_id` int(6) NOT NULL,
  `order_id` int(6) DEFAULT NULL,
  `price` decimal(6,2) NOT NULL,
  `slip_image` varchar(100) DEFAULT NULL,
  `upload_at` datetime DEFAULT current_timestamp(),
  `approve_at` datetime DEFAULT current_timestamp(),
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `admin_email` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `receipt`
--

INSERT INTO `receipt` (`receipt_id`, `order_id`, `price`, `slip_image`, `upload_at`, `approve_at`, `status`, `admin_email`) VALUES
(75, 157, 5.00, 'slip_68e0de1426314.jpg', '2025-10-04 15:43:00', '2025-10-04 15:43:00', 'pending', NULL),
(76, 157, 5.00, 'slip_68e0de5c97be1.jpg', '2025-10-04 15:44:12', '2025-10-04 15:44:12', 'approved', NULL),
(77, 167, 5.00, 'slip_68e29b75222e9.jpg', '2025-10-05 23:23:17', '2025-10-05 23:23:17', 'approved', NULL),
(78, 169, 10.00, 'slip_68e3831a6ae2f.jpg', '2025-10-06 15:51:38', '2025-10-06 15:51:38', 'approved', NULL),
(79, 170, 5.00, 'slip_68e385c194621.jpg', '2025-10-06 16:02:57', '2025-10-06 16:02:57', 'approved', NULL),
(80, 171, 5.00, 'slip_68e387fb45284.jpg', '2025-10-06 16:12:27', '2025-10-06 16:12:27', 'approved', NULL),
(81, 172, 1.00, 'slip_68e3899750dc1.jpg', '2025-10-06 16:19:19', '2025-10-06 16:19:19', 'approved', NULL),
(82, 173, 5.00, 'slip_68e3c329d2a65.jpg', '2025-10-06 20:24:57', '2025-10-06 20:24:57', 'rejected', NULL),
(83, 174, 5.00, 'slip_68e4101c53e34.jpg', '2025-10-07 01:53:16', '2025-10-07 01:53:16', 'rejected', NULL),
(84, 175, 5.00, 'slip_68e4118557b0f.jpg', '2025-10-07 01:59:17', '2025-10-07 01:59:17', 'rejected', NULL),
(85, 176, 5.00, 'slip_68e51c0ce5284.jpg', '2025-10-07 20:56:28', '2025-10-07 20:56:28', 'rejected', NULL),
(86, 178, 5.00, 'slip_68e53f3344b75.jpg', '2025-10-07 23:26:27', '2025-10-07 23:26:27', 'approved', NULL),
(87, 179, 5.00, 'slip_68e53f41ced66.jpg', '2025-10-07 23:26:41', '2025-10-07 23:26:41', 'approved', NULL),
(88, 182, 1.00, 'slip_68e6444797549.jpg', '2025-10-08 18:00:23', '2025-10-08 18:00:23', 'approved', NULL),
(89, 187, 1.00, 'slip_68e66970a4665.jpg', '2025-10-08 20:38:56', '2025-10-08 20:38:56', 'pending', NULL),
(90, 188, 1.00, 'slip_68e669eebee59.jpg', '2025-10-08 20:41:02', '2025-10-08 20:41:02', 'pending', NULL),
(91, 192, 1.00, 'slip_68e66fba84748.jpg', '2025-10-08 21:05:46', '2025-10-08 21:05:46', 'approved', NULL),
(92, 193, 1.00, 'slip_68e69ff74859a.jpg', '2025-10-09 00:31:35', '2025-10-09 00:31:35', 'approved', NULL),
(93, 194, 1.00, 'slip_68e6a3491f30b.jpg', '2025-10-09 00:45:45', '2025-10-09 00:45:45', 'approved', NULL),
(94, 195, 1.00, 'slip_68e6ec6106631.jpg', '2025-10-09 05:57:37', '2025-10-09 05:57:37', 'approved', NULL),
(95, 196, 1.00, 'slip_68e6f17f5804e.jpg', '2025-10-09 06:19:27', '2025-10-09 06:19:27', 'approved', NULL),
(96, 197, 1.00, 'slip_68e6f19a69557.jpg', '2025-10-09 06:19:54', '2025-10-09 06:19:54', 'approved', NULL),
(97, 198, 5.00, 'slip_68e75befd2974.jpg', '2025-10-09 13:53:35', '2025-10-09 13:53:35', 'approved', NULL),
(98, 200, 5.00, 'slip_68e79f3f4bb50.jpg', '2025-10-09 18:40:47', '2025-10-09 18:40:47', 'approved', NULL),
(99, 201, 5.00, 'slip_68e8b3ca97f04.jpg', '2025-10-10 14:20:42', '2025-10-10 14:20:42', 'approved', NULL),
(100, 202, 2.00, 'slip_68ee0d5488c8b.jpg', '2025-10-14 15:44:04', '2025-10-14 15:44:04', 'approved', NULL),
(101, 203, 2.00, 'slip_68ee10628a596.jpg', '2025-10-14 15:57:06', '2025-10-14 15:57:06', 'pending', NULL),
(102, 204, 1.00, 'slip_68ef61a1358a4.jpg', '2025-10-15 15:56:01', '2025-10-15 15:56:01', 'approved', NULL),
(103, 207, 1.00, 'slip_68efd92ba5bbc.jpg', '2025-10-16 00:26:03', '2025-10-16 00:26:03', 'approved', NULL),
(104, 210, 1.00, 'slip_68efdcfe92839.jpg', '2025-10-16 00:42:22', '2025-10-16 00:42:22', 'pending', NULL),
(105, 210, 1.00, 'slip_68efdd000cbd6.jpg', '2025-10-16 00:42:24', '2025-10-16 00:42:24', 'rejected', NULL),
(106, 211, 1.00, 'slip_68efdd11c40a8.jpg', '2025-10-16 00:42:41', '2025-10-16 00:42:41', 'pending', NULL),
(107, 219, 1.00, 'slip_68efe563b0cf7.jpg', '2025-10-16 01:18:11', '2025-10-16 01:18:11', 'rejected', NULL),
(108, 228, 1.00, 'slip_68effcb31e270.jpg', '2025-10-16 02:57:39', '2025-10-16 02:57:39', 'rejected', NULL),
(109, 234, 5.00, 'slip_68f00a91a357b.jpg', '2025-10-16 03:56:49', '2025-10-16 03:56:49', 'approved', NULL),
(110, 237, 1.00, 'slip_68f01242e9f3f.jpg', '2025-10-16 04:29:38', '2025-10-16 04:29:38', 'approved', NULL),
(111, 238, 5.00, 'slip_68f01757bd607.jpg', '2025-10-16 04:51:19', '2025-10-16 04:51:19', 'approved', NULL),
(112, 241, 1.00, 'slip_68f0702925bb6.jpg', '2025-10-16 11:10:17', '2025-10-16 11:10:17', 'approved', NULL),
(113, 243, 3.00, 'slip_68f07181a354e.jpg', '2025-10-16 11:16:01', '2025-10-16 11:16:01', 'approved', NULL),
(114, 244, 2.00, 'slip_68f07374a247b.jpg', '2025-10-16 11:24:20', '2025-10-16 11:24:20', 'rejected', NULL),
(115, 246, 2.00, 'slip_68f073d4b3a51.jpg', '2025-10-16 11:25:56', '2025-10-16 11:25:56', 'pending', NULL),
(116, 247, 1.00, 'slip_68f073f9469f5.jpg', '2025-10-16 11:26:33', '2025-10-16 11:26:33', 'pending', NULL),
(117, 249, 2.00, 'slip_68f5204f50431.jpg', '2025-10-20 00:30:55', '2025-10-20 00:30:55', 'approved', NULL),
(118, 251, 5.00, 'slip_68f64056dd531.jpg', '2025-10-20 20:59:50', '2025-10-20 20:59:50', 'approved', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `shop`
--

CREATE TABLE `shop` (
  `shop_id` int(6) NOT NULL,
  `shop_name` varchar(30) NOT NULL,
  `account_number` varchar(15) DEFAULT NULL,
  `promptpay_type` enum('mobile','citizen_id') DEFAULT 'mobile',
  `account_name` varchar(50) DEFAULT NULL,
  `member_email` varchar(50) DEFAULT NULL,
  `shop_image` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `shop`
--

INSERT INTO `shop` (`shop_id`, `shop_name`, `account_number`, `promptpay_type`, `account_name`, `member_email`, `shop_image`) VALUES
(1, 'asahi', '0987254598', 'mobile', 'asahi', 'asahi@gmail.com', NULL),
(3, 'hikun', '0961457970', 'mobile', 'hikun', 'hikun@gmail.com', 'https://res.cloudinary.com/dhksa2s31/image/upload/v1760894506/worky/shops/3/bn1lpoz5uw78kryizd1f.png'),
(14, 'may', '1459700020571', 'citizen_id', 'อมรพรรณ  วิเท่ห์', 'may@gmail.com', 'https://res.cloudinary.com/dhksa2s31/image/upload/v1760971867/worky/shops/14/dmdw9f8if7iuwexdsnxs.png'),
(21, 'Worky Official', '0987254598', 'mobile', 'amonphan', NULL, NULL),
(27, 'mam', '1111111111111', 'mobile', 'vvvv', 'mada@gmail.com', NULL),
(28, 'test16', '0987254598', 'mobile', 'test test', 'test16@gmail.com', 'https://res.cloudinary.com/dhksa2s31/image/upload/v1760888572/worky/shops/28/cojd4pkhfgtdikimqdtw.png'),
(31, 'มะลิ', '0987254598', 'mobile', 'มะลิ1647', 'test@gmail.com', 'https://res.cloudinary.com/dhksa2s31/image/upload/v1761060023/worky/shops/31/c1vx8y4ovwo7x0xrayft.png');

-- --------------------------------------------------------

--
-- Table structure for table `subject`
--

CREATE TABLE `subject` (
  `subject_id` int(6) NOT NULL,
  `subject_name` varchar(30) NOT NULL,
  `grade_id` int(2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `subject`
--

INSERT INTO `subject` (`subject_id`, `subject_name`, `grade_id`) VALUES
(1, 'คณิตศาสตร์', 1),
(2, 'วิทยาศาสตร์', 1),
(3, 'ภาษาไทย', 1),
(4, 'ภาษาอังกฤษ', 1),
(5, 'สังคมศึกษา', 1),
(14, 'คณิตศาสตร์', 1);

-- --------------------------------------------------------

--
-- Table structure for table `topic`
--

CREATE TABLE `topic` (
  `topic_id` int(6) NOT NULL,
  `topic_name` varchar(100) NOT NULL,
  `subject_id` int(11) DEFAULT NULL,
  `grade_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `topic`
--

INSERT INTO `topic` (`topic_id`, `topic_name`, `subject_id`, `grade_id`) VALUES
(1, 'การบวก', 1, 1),
(20, 'การลบ', 1, 1),
(21, 'การคูณ', 1, 1),
(22, 'สัตว์', 2, 1),
(23, 'พืช', 2, 1),
(24, 'ชีวิตพืช', 2, 1),
(25, 'ภูมิศาสตร์', 5, 1),
(26, 'ตัวอักษร A-Z', 4, 1),
(27, 'ตัวเลข 1-20', 4, 1);

-- --------------------------------------------------------

--
-- Table structure for table `worksheet`
--

CREATE TABLE `worksheet` (
  `worksheet_id` int(6) NOT NULL,
  `worksheet_name` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `file_name` varchar(100) DEFAULT NULL,
  `price` decimal(6,2) DEFAULT NULL,
  `upload_at` datetime DEFAULT current_timestamp(),
  `sample_files` varchar(100) DEFAULT NULL,
  `status` enum('pending','approved','rejected') DEFAULT 'pending',
  `grade_id` int(11) DEFAULT NULL,
  `subject_id` int(11) DEFAULT NULL,
  `topic_id` int(6) DEFAULT NULL,
  `shop_id` int(6) DEFAULT NULL,
  `admin_email` varchar(50) DEFAULT NULL,
  `approved_at` datetime DEFAULT NULL,
  `preview_image` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `worksheet`
--

INSERT INTO `worksheet` (`worksheet_id`, `worksheet_name`, `description`, `file_name`, `price`, `upload_at`, `sample_files`, `status`, `grade_id`, `subject_id`, `topic_id`, `shop_id`, `admin_email`, `approved_at`, `preview_image`, `is_active`) VALUES
(42, 'Thaii', NULL, '685bbc892b3ad_แบบฝึกหัดเสริมภาษาไทย ป 2.pdf', 1.00, '2025-06-25 16:08:26', 'sample_685bbc892b5ac8.70756830.pdf', 'approved', 2, 3, 1, 3, 'admin@gmail.com', '2025-06-25 16:14:14', 'sample_685bbc892b5ac8.70756830-1.jpg', 1),
(53, 'คณิตหรรษา', NULL, '686e36912cad3_EarthDayColoringPagesActivitiesFirstGradeMathColorByNumberFree-1.pdf', 1.00, '2025-07-09 16:29:54', 'sample_686e36912cd123.71822232.pdf', 'approved', 1, 1, 1, 3, 'admin@gmail.com', '2025-07-09 16:30:37', 'sample_686e36912cd123.71822232-1.jpg', 1),
(56, 'แบบฝึกเสริม', 'แบบฝึกเสริมทักษะสำหรับนักเรียนชั้นประถมศึกษาปีที่ 1 เพื่อใช้ฝึกฝนเพิ่มเติมหลังเรียนในห้องเรียน เน้นเนื้อหาคณิตศาสตร์พื้นฐาน เช่น การบวก ลบ การเปรียบเทียบจำนวน และการใช้ตัวเลขในชีวิตประจำวัน', '687f769711506_แบบฝึกเสริม.pdf', 1.00, '2025-07-22 18:31:38', 'sample_687f76971190f0.30384041.pdf', 'approved', 1, 1, 1, 1, 'admin@gmail.com', '2025-07-22 18:33:39', 'sample_687f76971190f0.30384041-1.jpg', 1),
(58, 'ทดสอบก่อนเรียน', 'แบบทดสอบก่อนเรียนสำหรับนักเรียน เพื่อประเมินความรู้พื้นฐานก่อนเริ่มบทเรียน ช่วยให้ครูสามารถวิเคราะห์และวางแผนการสอนได้เหมาะสมกับศักยภาพของผู้เรียน', '687f945c331b7_ใบงานประกอบการสอน_เรื่อง_ทดสอบก่อนเรียน_เทคนิควิธีการในการสร้างงานทัศนศิลป์-04011634.p', 2.00, '2025-07-22 20:38:36', 'sample_687f945c334e45.51333925.pdf', 'approved', 1, 1, 1, 1, 'admin@gmail.com', '2025-07-22 20:39:01', 'sample_687f945c334e45.51333925-1.jpg', 1),
(106, 'ไทย', 'ใบงานวิชาภาษาไทย สำหรับนักเรียนระดับชั้นประถมศึกษาปีที่ 2 เน้นการอ่านคำ สะกดคำ และเขียนคำศัพท์พื้นฐาน เพื่อส่งเสริมทักษะภาษาไทยให้เข้าใจง่าย สนุก และนำไปใช้ในชีวิตประจำวันได้จริง', '68de290bedb81_แบบฝึกหัดเสริมภาษาไทย ป 2.pdf', 1.00, '2025-10-02 14:26:07', 'sample_68de290bedf206.06205016.pdf', 'approved', 1, 1, 1, 14, 'admin@gmail.com', '2025-10-02 14:26:43', 'sample_68de290bedf206.06205016-1.jpg', 1),
(108, 'Color Number', 'ใบงานแนวระบายสีตามหมายเลข (Color by Number) ส่งเสริมทักษะการจดจำตัวเลขและสี พร้อมพัฒนาไหวพริบ ความละเอียด และสมาธิระหว่างทำกิจกรรม เหมาะสำหรับใช้ในห้องเรียนศิลปะหรือกิจกรรมเสริมพัฒนาการ', '68e6d903c5922_คณิตหรรษา.pdf', 1.00, '2025-10-09 04:35:00', 'sample_68e6d903c5b2a0.28608002.pdf', 'approved', 1, 4, 27, 21, NULL, NULL, 'sample_68e6d903c5b2a0.28608002-1.jpg', 1),
(114, 'test16', 'ใบงาน “Color by Number” ที่ออกแบบให้เด็ก ๆ ระบายสีภาพตามตัวเลขที่กำหนด เพื่อฝึกการสังเกต การจดจำตัวเลข และการใช้สีอย่างสร้างสรรค์ เหมาะสำหรับระดับอนุบาลถึงประถมต้น', '68f071412a0db_คณิตหรรษา.pdf', 2.00, '2025-10-16 11:14:58', 'sample_68f071412a2f65.09861881.pdf', 'approved', 1, 1, 1, 14, 'admin@gmail.com', '2025-10-16 11:15:31', 'sample_68f071412a2f65.09861881-1.jpg', 1),
(115, 'Color', NULL, '68f072d8d60d1_Thaii.pdf', 5.00, '2025-10-16 11:21:46', 'sample_68f072d8d62fe3.49097302.pdf', 'pending', 1, 1, 20, 28, NULL, NULL, 'sample_68f072d8d62fe3.49097302-1.jpg', 1),
(116, 'adadda', 'ใบงานฝึกหัดระดับชั้นประถมศึกษาปีที่ 1 เน้นการเสริมทักษะการคิดเลขเบื้องต้น ผ่านโจทย์ตัวอย่างที่เข้าใจง่าย เหมาะสำหรับนักเรียนเริ่มต้นเรียนคณิตศาสตร์ เพื่อพัฒนาความเข้าใจพื้นฐาน', '68f5fdc30f27d_ไทย.pdf', 5.00, '2025-10-20 16:15:49', 'sample_68f5fdc30f88e9.48360910.pdf', 'approved', 1, 1, 1, 21, NULL, NULL, 'sample_68f5fdc30f88e9.48360910-1.jpg', 0),
(117, 'aaaad', NULL, '68f60c4148031_ไทย.pdf', 5.00, '2025-10-20 17:17:38', 'sample_68f60c414821f5.48645270.pdf', 'pending', 1, 1, 1, 14, NULL, NULL, 'sample_68f60c414821f5.48645270-1.jpg', 1),
(118, 'aaaad', 'คุณมีโค้ด backend และ React สำหรับหน้าแสดงรายละเอียดใบงาน (work detail) ที่ทำงานครบแล้ว\nและความต้องการของคุณคือ “เพิ่มให้แสดง ', '68f60e3d4b5ae_ไทย.pdf', 5.00, '2025-10-20 17:26:07', 'sample_68f60e3d4b9788.52262658.pdf', 'approved', 1, 1, 1, 14, 'admin@gmail.com', '2025-10-20 17:26:34', 'sample_68f60e3d4b9788.52262658-1.jpg', 0),
(119, 'aaaad', 'ใบงานสำหรับนักเรียนระดับชั้นประถมศึกษาปีที่ 1 เน้นการฝึกทักษะพื้นฐานทางคณิตศาสตร์ เช่น การบวก ลบ และการนับตัวเลขอย่างถูกต้อง เหมาะสำหรับใช้ทบทวนบทเรียนหรือฝึกทำแบบฝึกหัดเพิ่มเติมที่บ้าน', '68f611a04e346_ไทย.pdf', 5.00, '2025-10-20 17:40:33', 'sample_68f611a04e54e9.81392660.pdf', 'approved', 1, 1, 1, 21, NULL, NULL, 'sample_68f611a04e54e9.81392660-1.jpg', 0),
(121, 'ไทย', 'ใบงานแนวระบายสีตามหมายเลข (Color by Number) ส่งเสริมทักษะการจดจำตัวเลขและสี พร้อมพัฒนาไหวพริบ ความละเอียด และสมาธิระหว่างทำกิจกรรม เหมาะสำหรับใช้ในห้องเรียนศิลปะหรือกิจกรรมเสริมพัฒนาการ', '68f7a4e848777_ไทย.pdf', 5.00, '2025-10-21 22:21:16', 'sample_68f7a4e848d3e1.82273400.pdf', 'approved', 1, 1, 1, 31, 'admin@gmail.com', '2025-10-21 22:21:37', 'sample_68f7a4e848d3e1.82273400-1.jpg', 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin`
--
ALTER TABLE `admin`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `cart`
--
ALTER TABLE `cart`
  ADD PRIMARY KEY (`cart_id`),
  ADD KEY `member_email` (`member_email`),
  ADD KEY `worksheet_id` (`worksheet_id`);

--
-- Indexes for table `download_limit`
--
ALTER TABLE `download_limit`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `worksheet_id` (`worksheet_id`),
  ADD KEY `member_email` (`member_email`);

--
-- Indexes for table `favorites`
--
ALTER TABLE `favorites`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_fav` (`email`,`worksheet_id`),
  ADD KEY `worksheet_id` (`worksheet_id`);

--
-- Indexes for table `gradelevel`
--
ALTER TABLE `gradelevel`
  ADD PRIMARY KEY (`grade_id`);

--
-- Indexes for table `member`
--
ALTER TABLE `member`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`order_id`),
  ADD KEY `member_email` (`member_email`),
  ADD KEY `receipt_id` (`receipt_id`),
  ADD KEY `status_id` (`status_id`),
  ADD KEY `shop_id` (`shop_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_items_order` (`order_id`),
  ADD KEY `fk_items_worksheet` (`worksheet_id`);

--
-- Indexes for table `order_status`
--
ALTER TABLE `order_status`
  ADD PRIMARY KEY (`status_id`);

--
-- Indexes for table `receipt`
--
ALTER TABLE `receipt`
  ADD PRIMARY KEY (`receipt_id`),
  ADD KEY `admin_email` (`admin_email`);

--
-- Indexes for table `shop`
--
ALTER TABLE `shop`
  ADD PRIMARY KEY (`shop_id`),
  ADD UNIQUE KEY `member_email` (`member_email`);

--
-- Indexes for table `subject`
--
ALTER TABLE `subject`
  ADD PRIMARY KEY (`subject_id`),
  ADD KEY `grade_id` (`grade_id`);

--
-- Indexes for table `topic`
--
ALTER TABLE `topic`
  ADD PRIMARY KEY (`topic_id`),
  ADD KEY `subject_id` (`subject_id`),
  ADD KEY `grade_id` (`grade_id`);

--
-- Indexes for table `worksheet`
--
ALTER TABLE `worksheet`
  ADD PRIMARY KEY (`worksheet_id`),
  ADD KEY `topic_id` (`topic_id`),
  ADD KEY `shop_id` (`shop_id`),
  ADD KEY `admin_email` (`admin_email`),
  ADD KEY `subject_id` (`subject_id`) USING BTREE,
  ADD KEY `grade_id` (`grade_id`) USING BTREE;

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `cart`
--
ALTER TABLE `cart`
  MODIFY `cart_id` int(6) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=92;

--
-- AUTO_INCREMENT for table `download_limit`
--
ALTER TABLE `download_limit`
  MODIFY `id` int(6) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT for table `favorites`
--
ALTER TABLE `favorites`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=54;

--
-- AUTO_INCREMENT for table `gradelevel`
--
ALTER TABLE `gradelevel`
  MODIFY `grade_id` int(6) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `order_id` int(6) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=254;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(6) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=202;

--
-- AUTO_INCREMENT for table `order_status`
--
ALTER TABLE `order_status`
  MODIFY `status_id` int(6) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `receipt`
--
ALTER TABLE `receipt`
  MODIFY `receipt_id` int(6) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=119;

--
-- AUTO_INCREMENT for table `shop`
--
ALTER TABLE `shop`
  MODIFY `shop_id` int(6) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT for table `subject`
--
ALTER TABLE `subject`
  MODIFY `subject_id` int(6) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `topic`
--
ALTER TABLE `topic`
  MODIFY `topic_id` int(6) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `worksheet`
--
ALTER TABLE `worksheet`
  MODIFY `worksheet_id` int(6) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=122;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `cart`
--
ALTER TABLE `cart`
  ADD CONSTRAINT `cart_ibfk_1` FOREIGN KEY (`member_email`) REFERENCES `member` (`email`),
  ADD CONSTRAINT `cart_ibfk_2` FOREIGN KEY (`worksheet_id`) REFERENCES `worksheet` (`worksheet_id`);

--
-- Constraints for table `download_limit`
--
ALTER TABLE `download_limit`
  ADD CONSTRAINT `download_limit_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`),
  ADD CONSTRAINT `download_limit_ibfk_2` FOREIGN KEY (`worksheet_id`) REFERENCES `worksheet` (`worksheet_id`),
  ADD CONSTRAINT `download_limit_ibfk_3` FOREIGN KEY (`member_email`) REFERENCES `member` (`email`);

--
-- Constraints for table `favorites`
--
ALTER TABLE `favorites`
  ADD CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`email`) REFERENCES `member` (`email`) ON DELETE CASCADE,
  ADD CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`worksheet_id`) REFERENCES `worksheet` (`worksheet_id`) ON DELETE CASCADE;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`member_email`) REFERENCES `member` (`email`),
  ADD CONSTRAINT `orders_ibfk_5` FOREIGN KEY (`status_id`) REFERENCES `order_status` (`status_id`),
  ADD CONSTRAINT `shop_id` FOREIGN KEY (`shop_id`) REFERENCES `shop` (`shop_id`);

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `fk_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_items_worksheet` FOREIGN KEY (`worksheet_id`) REFERENCES `worksheet` (`worksheet_id`);

--
-- Constraints for table `receipt`
--
ALTER TABLE `receipt`
  ADD CONSTRAINT `fk_receipt_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`),
  ADD CONSTRAINT `receipt_ibfk_1` FOREIGN KEY (`admin_email`) REFERENCES `admin` (`email`);

--
-- Constraints for table `shop`
--
ALTER TABLE `shop`
  ADD CONSTRAINT `shop_ibfk_1` FOREIGN KEY (`member_email`) REFERENCES `member` (`email`);

--
-- Constraints for table `subject`
--
ALTER TABLE `subject`
  ADD CONSTRAINT `subject_ibfk_1` FOREIGN KEY (`grade_id`) REFERENCES `gradelevel` (`grade_id`);

--
-- Constraints for table `topic`
--
ALTER TABLE `topic`
  ADD CONSTRAINT `grade_id` FOREIGN KEY (`grade_id`) REFERENCES `gradelevel` (`grade_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `topic_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `subject` (`subject_id`);

--
-- Constraints for table `worksheet`
--
ALTER TABLE `worksheet`
  ADD CONSTRAINT `fk_grade_id` FOREIGN KEY (`grade_id`) REFERENCES `gradelevel` (`grade_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_worksheet_subject` FOREIGN KEY (`subject_id`) REFERENCES `subject` (`subject_id`),
  ADD CONSTRAINT `worksheet_ibfk_1` FOREIGN KEY (`topic_id`) REFERENCES `topic` (`topic_id`),
  ADD CONSTRAINT `worksheet_ibfk_2` FOREIGN KEY (`shop_id`) REFERENCES `shop` (`shop_id`),
  ADD CONSTRAINT `worksheet_ibfk_3` FOREIGN KEY (`admin_email`) REFERENCES `admin` (`email`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
