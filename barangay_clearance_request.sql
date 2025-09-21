-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Sep 20, 2025 at 04:17 PM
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
-- Database: `barangay_clearance_request`
--

-- --------------------------------------------------------

--
-- Table structure for table `clearances`
--

CREATE TABLE `clearances` (
  `clearance_id` int(11) NOT NULL,
  `request_id` int(11) NOT NULL,
  `reference_no` varchar(50) NOT NULL,
  `issued_date` datetime DEFAULT current_timestamp(),
  `valid_until` date DEFAULT NULL,
  `issued_by` int(11) NOT NULL,
  `remarks` text DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `clearances`
--

INSERT INTO `clearances` (`clearance_id`, `request_id`, `reference_no`, `issued_date`, `valid_until`, `issued_by`, `remarks`, `created_at`) VALUES
(25, 16, 'CLR-20250920-250', '2025-09-20 19:51:50', '2025-09-22', 7, 'ok na', '2025-09-20 19:51:50'),
(26, 15, 'CLR-20250920-294', '2025-09-20 19:52:01', '2025-09-21', 7, 'done na', '2025-09-20 19:52:01');

-- --------------------------------------------------------

--
-- Table structure for table `clearance_requests`
--

CREATE TABLE `clearance_requests` (
  `request_id` int(11) NOT NULL,
  `resident_id` int(11) NOT NULL,
  `document_type` enum('Clearance','Certificate of Indigency','Residency') NOT NULL,
  `purpose` varchar(255) NOT NULL,
  `status` enum('Pending','Approved','Declined','Released') DEFAULT 'Pending',
  `reason_for_decline` text DEFAULT NULL,
  `payment_status` enum('Unpaid','Paid') DEFAULT 'Unpaid',
  `requested_at` datetime DEFAULT current_timestamp(),
  `processed_by` int(11) DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `clearance_requests`
--

INSERT INTO `clearance_requests` (`request_id`, `resident_id`, `document_type`, `purpose`, `status`, `reason_for_decline`, `payment_status`, `requested_at`, `processed_by`, `updated_at`) VALUES
(9, 4, 'Residency', 'asdasd', 'Pending', NULL, 'Unpaid', '2025-09-20 17:58:01', NULL, '2025-09-20 17:58:01'),
(10, 5, 'Certificate of Indigency', 'for pautog', 'Approved', 'dli man ka taga del monte', 'Unpaid', '2025-09-20 18:00:53', 7, '2025-09-20 18:01:41'),
(11, 5, 'Residency', 'nigga', 'Declined', 'dli man ka taga dri', 'Unpaid', '2025-09-20 18:08:56', 7, '2025-09-20 18:09:16'),
(12, 6, 'Residency', 'for applying job', 'Pending', NULL, 'Paid', '2025-09-20 18:22:37', NULL, '2025-09-20 18:22:37'),
(13, 6, 'Residency', 'na piang ko', 'Approved', NULL, 'Unpaid', '2025-09-20 18:24:37', 8, '2025-09-20 18:25:03'),
(15, 6, 'Residency', 'asdasd', 'Approved', NULL, 'Unpaid', '2025-09-20 19:02:16', 7, '2025-09-20 19:52:01'),
(16, 5, 'Residency', 'for applying job', 'Approved', NULL, 'Unpaid', '2025-09-20 19:37:35', 7, '2025-09-20 19:37:51');

-- --------------------------------------------------------

--
-- Table structure for table `residents`
--

CREATE TABLE `residents` (
  `resident_id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `first_name` varchar(100) NOT NULL,
  `middle_name` varchar(100) DEFAULT NULL,
  `last_name` varchar(100) NOT NULL,
  `gender` enum('Male','Female','Other') NOT NULL,
  `birthdate` date NOT NULL,
  `civil_status` enum('Single','Married','Widowed','Separated') NOT NULL,
  `national_id_no` varchar(50) DEFAULT NULL,
  `address` text NOT NULL,
  `contact_number` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `profile_picture` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `residents`
--

INSERT INTO `residents` (`resident_id`, `user_id`, `first_name`, `middle_name`, `last_name`, `gender`, `birthdate`, `civil_status`, `national_id_no`, `address`, `contact_number`, `email`, `profile_picture`, `created_at`, `updated_at`) VALUES
(3, 3, 'joy', 'pepito', 'matugas', 'Female', '2000-08-25', 'Single', '02150164242', 'Del Monte Agusan Del Sur', '09137815139', 'joy@gmail.com', '/uploads/1758361369026.jpg', '2025-09-20 17:42:49', '2025-09-20 17:42:49'),
(4, 5, 'brian', 'l', 'lopez', 'Male', '2004-07-21', 'Single', '094644604646', 'Aguinaldo, Esperanza, Agusan Del Sur', '09445409554', 'brian@gmail.com', '/uploads/1758362169278.jpg', '2025-09-20 17:56:09', '2025-09-20 17:56:09'),
(5, 7, 'jerome', 'barnaja', 'vidal', 'Male', '2005-09-13', 'Single', '0160451452', 'STO. San Miuel, Del Monte, Talacogon Agusan Del Sur', '09445409554', 'jerome@gmail.com', '/uploads/1758362430403.png', '2025-09-20 18:00:30', '2025-09-20 18:00:30'),
(6, 8, 'lance', 'D', 'Palomo', 'Male', '2005-09-17', 'Single', '8949464', 'Del Monte Talacogon  Agusan Del Sur', '09102427624', 'lance@gmail.com', '/uploads/1758363748022.png', '2025-09-20 18:22:28', '2025-09-20 18:22:28'),
(7, 9, 'carlo', 'l', 'ignacio', 'Male', '2005-05-05', 'Single', '1315135315315', 'Loreto, Agusan Del Sur', '09131647164714224142', 'carlo@gmail.com', '/uploads/1758364458956.png', '2025-09-20 18:34:18', '2025-09-20 18:34:18');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','resident') NOT NULL,
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `username`, `password`, `role`, `is_active`, `created_at`, `updated_at`) VALUES
(3, 'joy@gmail.com', '$2b$10$Fi8ef/HmOQtkDtgjMG2iteRTD6.dB6Hq97wG1tXhu4/XrQPWijHme', 'resident', 1, '2025-09-20 12:43:49', '2025-09-20 12:43:49'),
(4, 'jboy@gmail.com', '$2b$10$Hgej1rKlMbpidproYdLY/eQDnt5i2pLlVKi3sL0CxbjXA2BMNKDLW', 'admin', 1, '2025-09-20 17:21:24', '2025-09-20 17:21:24'),
(5, 'brian', '$2b$10$N58RwS7jJeg3QVhmlz.gIOuujIAODheo5B5EqRWqKXQ15X8qvAoJy', 'resident', 1, '2025-09-20 17:46:28', '2025-09-20 17:46:28'),
(7, 'jerome', '$2b$10$Xm1JugPl8CXW1E7HNnlBLu2NcQGcM/R2.XpeUDA4QiKiQ/.HDf/kO', 'resident', 1, '2025-09-20 17:52:25', '2025-09-20 17:52:25'),
(8, 'lance', '$2b$10$uOjHd4Zzg1uWgybV1OBIY.W7Zgzs0v5uBKKrNje4mGIK247QjOgIa', 'resident', 1, '2025-09-20 17:52:34', '2025-09-20 17:52:34'),
(9, 'carlo', '$2b$10$CLnPvfoHZtzk6P.ohdpaL.pHA9bLsDpyMWIQm8kgwQymio4xR1v/a', 'resident', 1, '2025-09-20 18:27:31', '2025-09-20 18:27:31'),
(10, 'b', '$2b$10$a5iP8Lo.GcGyxEzlazG.Wep5F4q2Bf5lNd55/rh4AM4fiEDmFJPNS', 'resident', 1, '2025-09-20 18:52:21', '2025-09-20 18:52:21'),
(11, 'j', '$2b$10$3xh8DCQp5tv2lHB7wo9YouHdlm1EDsexy.T4q3szvjX15WS0wYRnS', 'admin', 1, '2025-09-20 19:37:12', '2025-09-20 19:37:12');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `clearances`
--
ALTER TABLE `clearances`
  ADD PRIMARY KEY (`clearance_id`),
  ADD UNIQUE KEY `request_id` (`request_id`),
  ADD UNIQUE KEY `reference_no` (`reference_no`),
  ADD KEY `fk_clearance_admin` (`issued_by`);

--
-- Indexes for table `clearance_requests`
--
ALTER TABLE `clearance_requests`
  ADD PRIMARY KEY (`request_id`),
  ADD KEY `fk_request_resident` (`resident_id`),
  ADD KEY `fk_request_admin` (`processed_by`);

--
-- Indexes for table `residents`
--
ALTER TABLE `residents`
  ADD PRIMARY KEY (`resident_id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD UNIQUE KEY `national_id_no` (`national_id_no`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `clearances`
--
ALTER TABLE `clearances`
  MODIFY `clearance_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `clearance_requests`
--
ALTER TABLE `clearance_requests`
  MODIFY `request_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `residents`
--
ALTER TABLE `residents`
  MODIFY `resident_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `clearances`
--
ALTER TABLE `clearances`
  ADD CONSTRAINT `fk_clearance_admin` FOREIGN KEY (`issued_by`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_clearance_request` FOREIGN KEY (`request_id`) REFERENCES `clearance_requests` (`request_id`) ON DELETE CASCADE;

--
-- Constraints for table `clearance_requests`
--
ALTER TABLE `clearance_requests`
  ADD CONSTRAINT `fk_request_admin` FOREIGN KEY (`processed_by`) REFERENCES `users` (`user_id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_request_resident` FOREIGN KEY (`resident_id`) REFERENCES `residents` (`resident_id`) ON DELETE CASCADE;

--
-- Constraints for table `residents`
--
ALTER TABLE `residents`
  ADD CONSTRAINT `fk_resident_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
