-- Chitranshu Pharmaceuticals Agency (CPA) MySQL Schema
-- Database: cpa

CREATE DATABASE IF NOT EXISTS `cpa` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `cpa`;

CREATE TABLE IF NOT EXISTS `products` (
  `id` VARCHAR(40) NOT NULL PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `composition` VARCHAR(255) NOT NULL,
  `manufacturer` VARCHAR(120) NOT NULL,
  `category` VARCHAR(80) NOT NULL,
  `pack_size` VARCHAR(60) NOT NULL,
  `mrp` DECIMAL(10,2) NOT NULL,
  `ptr` DECIMAL(10,2) NOT NULL,
  `gst_percent` TINYINT NOT NULL DEFAULT 12,
  `in_stock` TINYINT(1) NOT NULL DEFAULT 1,
  `featured` TINYINT(1) NOT NULL DEFAULT 0,
  `image` VARCHAR(255) NOT NULL DEFAULT '/images/products/tablets.jpg',
  `hsn_code` VARCHAR(30) NOT NULL DEFAULT '30049099',
  `batch_no` VARCHAR(40) NOT NULL DEFAULT 'CP26A01',
  `expiry_date` VARCHAR(20) NOT NULL DEFAULT '12/2028',
  `storage` VARCHAR(255) NOT NULL DEFAULT 'Store below 25C in a cool, dry place.',
  `prescription_required` TINYINT(1) NOT NULL DEFAULT 1,
  `scheme_offer` VARCHAR(160) DEFAULT NULL,
  `stock_qty` INT NOT NULL DEFAULT 100,
  `bulk_min_qty` INT DEFAULT NULL,
  `bulk_discount_percent` DECIMAL(5,2) DEFAULT NULL,
  `description` TEXT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_ref` VARCHAR(40) NOT NULL UNIQUE,
  `shop_name` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `address` TEXT NOT NULL,
  `notes` TEXT,
  `subtotal` DECIMAL(10,2) NOT NULL,
  `gst_total` DECIMAL(10,2) NOT NULL,
  `grand_total` DECIMAL(10,2) NOT NULL,
  `status` ENUM('Pending','Confirmed','Dispatched','Delivered','Cancelled') NOT NULL DEFAULT 'Pending',
  `courier_name` VARCHAR(120) DEFAULT NULL,
  `tracking_id` VARCHAR(120) DEFAULT NULL,
  `items_json` JSON NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `retailers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `pharmacy_name` VARCHAR(160) NOT NULL,
  `contact_person` VARCHAR(120) NOT NULL,
  `mobile` VARCHAR(20) NOT NULL,
  `email` VARCHAR(160) DEFAULT NULL,
  `drug_license` VARCHAR(80) NOT NULL,
  `gstin` VARCHAR(30) DEFAULT NULL,
  `address` TEXT NOT NULL,
  `status` ENUM('Pending','Verified','Rejected','Blocked') NOT NULL DEFAULT 'Pending',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `inquiries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `email` VARCHAR(160) DEFAULT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('New','Contacted','Closed') NOT NULL DEFAULT 'New',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(40) NOT NULL DEFAULT 'Super Admin',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
