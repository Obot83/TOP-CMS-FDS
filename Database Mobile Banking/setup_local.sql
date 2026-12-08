-- ====================================================================
-- SETUP DATABASE LOKAL - TOP Mobile Banking BPR Danagung
-- Jalankan di MySQL lokal Anda (HeidiSQL / phpMyAdmin / MySQL Workbench)
-- ====================================================================

-- ====================================================================
-- 1. DATABASE GATEWAY
-- ====================================================================
CREATE DATABASE IF NOT EXISTS `gateway_mobile_banking`
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `gateway_mobile_banking`;

-- Tabel users untuk CMS Back Office
CREATE TABLE IF NOT EXISTS `users` (
  `user_id` varchar(50) NOT NULL,
  `username` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(50) NOT NULL,
  `full_name` varchar(150) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uniq_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed users CMS (password: Admin123!)
-- Hash bcrypt yang valid untuk "Admin123!"
INSERT INTO `users` (`user_id`, `username`, `password`, `role`, `full_name`, `is_active`)
VALUES
  ('usr-001', 'superadmin',      '$2a$10$T43WbRGVhrXfmGmEjQsMWurrwPeBPKHL2EfjKEXr4qBZsBzTW94ha', 'SUPER_ADMIN',       'Super Admin',     1),
  ('usr-002', 'marketing_admin', '$2a$10$T43WbRGVhrXfmGmEjQsMWurrwPeBPKHL2EfjKEXr4qBZsBzTW94ha', 'MARKETING_ADMIN',   'Marketing Admin', 1),
  ('usr-003', 'legal_admin',     '$2a$10$T43WbRGVhrXfmGmEjQsMWurrwPeBPKHL2EfjKEXr4qBZsBzTW94ha', 'LEGAL_COMPLIANCE',  'Legal Admin',     1)
ON DUPLICATE KEY UPDATE `password`=VALUES(`password`), `is_active`=1;


-- ====================================================================
-- 2. DATABASE MOBILE BANKING
-- ====================================================================
CREATE DATABASE IF NOT EXISTS `mobile_banking`
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE `mobile_banking`;

-- ----------------------------
-- Tabel nasabah utama
-- ----------------------------
CREATE TABLE IF NOT EXISTS `customers` (
  `id` char(36) NOT NULL,
  `cbs_id` varchar(50) DEFAULT NULL,
  `nik` varchar(20) DEFAULT NULL,
  `name` varchar(150) DEFAULT NULL,
  `phone_number` varchar(20) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `dob` date DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `pin_hash` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_phone` (`phone_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Tabel perangkat nasabah
-- ----------------------------
CREATE TABLE IF NOT EXISTS `account_devices` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `customer_id` char(36) NOT NULL,
  `device_id` varchar(100) NOT NULL,
  `device_name` varchar(100) DEFAULT NULL,
  `platform` varchar(20) DEFAULT NULL,
  `device_model` varchar(100) DEFAULT NULL,
  `app_version` varchar(20) DEFAULT NULL,
  `notification_id` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_device_customer` (`customer_id`),
  KEY `idx_device_id` (`device_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Tabel rekening nasabah
-- ----------------------------
CREATE TABLE IF NOT EXISTS `customer_accounts` (
  `id` char(36) NOT NULL,
  `customer_id` char(36) NOT NULL,
  `account_no` varchar(30) DEFAULT NULL,
  `product_code` varchar(20) DEFAULT NULL,
  `product_name` varchar(100) DEFAULT NULL,
  `account_type` varchar(30) NOT NULL DEFAULT 'SAVINGS',
  `currency` varchar(10) NOT NULL DEFAULT 'IDR',
  `status` varchar(20) NOT NULL DEFAULT 'ACTIVE',
  `opened_at` date DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ca_customer` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Tabel saldo rekening
-- ----------------------------
CREATE TABLE IF NOT EXISTS `account_balances` (
  `id` char(36) NOT NULL,
  `customer_account_id` char(36) NOT NULL,
  `cbs_account_no` varchar(30) NOT NULL,
  `available_balance` decimal(18,2) NOT NULL DEFAULT 0.00,
  `ledger_balance` decimal(18,2) NOT NULL DEFAULT 0.00,
  `currency` varchar(10) NOT NULL DEFAULT 'IDR',
  `last_sync_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ab_account` (`customer_account_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Tabel mutasi / transaksi
-- ----------------------------
CREATE TABLE IF NOT EXISTS `account_mutations` (
  `id` char(36) NOT NULL,
  `customer_account_id` char(36) NOT NULL,
  `transaction_date` datetime NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `amount` decimal(18,2) NOT NULL,
  `type` enum('CREDIT','DEBIT') NOT NULL,
  `balance_after` decimal(18,2) DEFAULT NULL,
  `reference_no` varchar(100) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_mut_account_date` (`customer_account_id`, `transaction_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Tabel audit log
-- ----------------------------
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `customer_id` char(36) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `device_id` varchar(100) DEFAULT NULL,
  `user_agent` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_customer` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Tabel log perubahan device
-- ----------------------------
CREATE TABLE IF NOT EXISTS `account_device_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `customer_id` char(36) NOT NULL,
  `old_device_id` varchar(100) DEFAULT NULL,
  `new_device_id` varchar(100) NOT NULL,
  `requested_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `approved_at` datetime DEFAULT NULL,
  `approved_by` varchar(100) DEFAULT NULL,
  `status` enum('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  `otp_verified` tinyint(1) DEFAULT 0,
  `pin_verified` tinyint(1) DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_devlog_customer` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- Tabel blocked account
-- ----------------------------
CREATE TABLE IF NOT EXISTS `account_blocked` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `customer_id` char(36) NOT NULL,
  `reason` varchar(255) DEFAULT NULL,
  `blocked_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `unblocked_at` datetime DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_blocked_customer` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- TABEL CMS (Back Office)
-- ====================================================================

-- CMS Banners
CREATE TABLE IF NOT EXISTS `cms_banners` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `image_url` varchar(500) NOT NULL,
  `action_type` enum('NONE','EXTERNAL_URL','DEEP_LINK') NOT NULL DEFAULT 'NONE',
  `action_value` varchar(255) DEFAULT NULL,
  `priority` int NOT NULL DEFAULT 1,
  `start_time` datetime DEFAULT NULL,
  `end_time` datetime DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` varchar(100) DEFAULT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_banner_active` (`is_active`, `priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CMS Terms & Policies
CREATE TABLE IF NOT EXISTS `cms_terms_policies` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(100) NOT NULL,
  `title` varchar(200) NOT NULL,
  `category` enum('TERMS_GENERAL','PRIVACY_PDP','TERMS_DEPOSIT','TERMS_LOAN') NOT NULL DEFAULT 'TERMS_GENERAL',
  `content` longtext NOT NULL,
  `version` varchar(20) NOT NULL DEFAULT '1.0',
  `effective_date` date NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `updated_by` varchar(100) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cms_terms_policy_versions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `terms_policy_id` bigint unsigned NOT NULL,
  `version` varchar(20) NOT NULL,
  `content` longtext NOT NULL,
  `effective_date` date NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tpv_policy` (`terms_policy_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- CMS Menu Layouts (Server-Driven UI)
CREATE TABLE IF NOT EXISTS `cms_menu_layouts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL,
  `title` varchar(100) NOT NULL,
  `icon_name` varchar(50) NOT NULL,
  `route` varchar(100) NOT NULL,
  `badge_text` varchar(20) DEFAULT NULL,
  `badge_color` varchar(20) DEFAULT NULL,
  `priority` int NOT NULL DEFAULT 1,
  `is_visible` tinyint(1) NOT NULL DEFAULT 1,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_menu_code` (`code`),
  KEY `idx_menu_visible` (`is_visible`, `priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- FDS Alerts (Fraud Detection System)
CREATE TABLE IF NOT EXISTS `fds_alerts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `customer_id` char(36) NOT NULL,
  `alert_type` varchar(50) NOT NULL,
  `severity` enum('LOW','MEDIUM','HIGH','CRITICAL') NOT NULL DEFAULT 'MEDIUM',
  `description` varchar(500) NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `device_id` varchar(100) DEFAULT NULL,
  `status` enum('OPEN','REVIEWED','RESOLVED','FALSE_POSITIVE','CLOSED') NOT NULL DEFAULT 'OPEN',
  `review_note` text,
  `reviewed_by` varchar(100) DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_fds_customer` (`customer_id`),
  KEY `idx_fds_status` (`status`, `severity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- FDS Parameter (sumber: folder 'Parameter FDS')
--   fds_parameter_configs : Konfigurasi Parameter FDS Mobile Banking.xlsx
--   fds_parameters        : List Parameter FDS untuk Mobile Banking.xlsx (sheet Parameter + Logic)
-- ====================================================================

CREATE TABLE IF NOT EXISTS `fds_parameter_configs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `kode_parameter` varchar(20) NOT NULL,
  `nama_parameter` varchar(150) NOT NULL,
  `deskripsi` text,
  `nilai_default` varchar(100) DEFAULT NULL,
  `tipe` varchar(30) NOT NULL DEFAULT 'String',
  `tindakan` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `updated_by` varchar(64) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_fds_config_kode` (`kode_parameter`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `fds_parameters` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `kode` varchar(10) NOT NULL,
  `kategori` varchar(50) NOT NULL,
  `parameter` varchar(255) NOT NULL,
  `keterangan` text,
  `aksi` varchar(255) DEFAULT NULL,
  `penerapan` varchar(30) DEFAULT NULL,
  `field_dipantau` varchar(255) DEFAULT NULL,
  `logika_deteksi` text,
  `tindakan_logika` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `updated_by` varchar(64) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_fds_param_kode` (`kode`),
  KEY `idx_fds_param_kategori` (`kategori`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `fds_parameter_configs` (`kode_parameter`, `nama_parameter`, `deskripsi`, `nilai_default`, `tipe`, `tindakan`) VALUES
('FDS001', 'Max Login Attempt', 'Jumlah maksimal percobaan login gagal sebelum account diblokir sementara', '5 kali', 'Integer', 'Blokir akun sementara'),
('FDS002', 'Device ID Change Detection', 'Deteksi perubahan perangkat dibanding device terakhir', 'Aktif', 'Boolean', 'Kirim notifikasi + validasi ulang'),
('FDS003', 'Unusual Transaction Amount', 'Transaksi dengan nominal melebihi rata-rata + standar deviasi pengguna', '> 2x rata-rata 30 hari', 'Decimal', 'Alert dan verifikasi manual'),
('FDS004', 'Geo-location Anomaly', 'Deteksi login atau transaksi dari lokasi geografis baru atau tidak lazim', 'Radius > 100km', 'Float', 'Kirim notifikasi + alert FDS'),
('FDS005', 'Transaction Frequency Spike', 'Lonjakan transaksi mendadak dalam waktu singkat', '> 10x transaksi / 5 menit', 'Integer', 'Hold transaksi dan audit'),
('FDS006', 'High-Risk Country Access', 'Negara dengan kategori high-risk (OFAC / FATF list)', 'True', 'Boolean', 'Blok langsung'),
('FDS007', 'SIM Swap Detection', 'Deteksi perubahan SIM card pada perangkat', 'Aktif', 'Boolean', 'Kirim notifikasi dan blokir OTP'),
('FDS008', 'Rooted/Jailbroken Device Access', 'Deteksi akses dari device yang tidak aman (root/jailbreak)', 'Aktif', 'Boolean', 'Tolak akses'),
('FDS009', 'Transaction Outside Hours', 'Transaksi dilakukan di luar jam operasional normal pengguna', '23.00 - 04.00', 'Time Range', 'Kirim notifikasi + analisa'),
('FDS010', 'Multiple Device Login', 'Login akun dari beberapa device dalam waktu bersamaan', '> 1 device aktif', 'Integer', 'Kirim notifikasi')
ON DUPLICATE KEY UPDATE `nama_parameter`=VALUES(`nama_parameter`);

INSERT INTO `fds_parameters` (`kode`, `kategori`, `parameter`, `keterangan`, `aksi`, `penerapan`, `field_dipantau`, `logika_deteksi`, `tindakan_logika`) VALUES
('A1', 'Akun', 'Gagal login berturut-turut (PIN)', 'Salah PIN < 3x / ≥3x', '<3x: Notif/Alert, ≥3x: Blokir Akun + Notif/Alert', 'API', 'login_attempts, login_status', 'Count gagal login per user & waktu', 'Threshold + Blokir akun'),
('A2', 'Akun', 'Gagal login berturut-turut (Password)', 'Salah Password < 3x / ≥3x', '<3x: Notif/Alert, ≥3x: Blokir Akun + Notif/Alert', 'API', NULL, NULL, NULL),
('A3', 'Akun', 'Login dari device baru tanpa aktivasi', 'Login dari device asing tanpa aktivasi', 'Blokir Akun dan Notif/Alert', 'API', NULL, NULL, NULL),
('A4', 'Akun', 'Frekuensi login tidak wajar', 'Login melebihi batas normal dalam periode tertentu', 'Blokir Akun dan Notif/Alert', 'API', NULL, NULL, NULL),
('A5', 'Akun', 'Perubahan data sensitif berulang', 'Perubahan password/email/no. HP yang berulang', 'Notif/Alert', 'API', NULL, NULL, NULL),
('A6', 'Akun', 'Multiple Login dalam waktu bersamaan', 'Akun digunakan login di dua device dalam waktu bersamaan', 'Logout semua sesi & Notif/Alert', NULL, NULL, NULL, NULL),
('A7', 'Akun', 'Login menggunakan emulator/simulator', 'Deteksi perangkat bukan fisik (misalnya: Android Emulator)', 'Blokir Akun + Notif/Alert', NULL, NULL, NULL, NULL),
('B1', 'Transaksi', 'Transaksi berulang dalam 1 hari & waktu dekat', '< 5 menit antar transaksi', 'Transaksi Ditolak + Notif/Alert', 'API', NULL, NULL, NULL),
('B2', 'Transaksi', 'Pengulangan nominal & tujuan sama', 'Transaksi dalam waktu berdekatan', 'Transaksi Ditolak + Notif/Alert', 'API', NULL, NULL, NULL),
('B3', 'Transaksi', 'Transaksi anomali pada jam 21.00–08.00', 'Dana Masuk: OK; Dana Keluar: Ditolak', 'Dana Masuk OK, Dana Keluar Ditolak + Notif/Alert', 'API', 'transaction_time, amount', 'Jam transaksi di antara 21:00–08:00 dan > nominal rata-rata', 'Dana Keluar ditolak, masuk tetap diterima'),
('B4', 'Transaksi', 'Nominal di atas ambang profil nasabah', 'Di atas rata-rata histori', 'Notif/Alert', 'API', 'amount, avg_transaction', 'Nominal > 150% dari rata-rata 7 hari terakhir', 'Alert sistem + bisa dikirim ke fraud analyst'),
('B5', 'Transaksi', 'Channel baru digunakan pertama kali', 'Misalnya dari perangkat atau channel yang belum pernah digunakan', 'Notif/Alert', 'API', NULL, NULL, NULL),
('B6', 'Transaksi', 'Split transaksi kecil', 'Structuring transaksi dengan nominal kecil-kecil', 'Notif/Alert', 'API', 'amount, timestamp, target', 'Beberapa transaksi kecil ke akun sama dalam <30 menit', 'Alert untuk manual review'),
('B7', 'Transaksi', 'Frekuensi transaksi tinggi (burst transaction)', 'Banyak transaksi dalam waktu singkat', 'Transaksi Ditolak + Notif/Alert', 'API', NULL, NULL, NULL),
('B8', 'Transaksi', 'Lokasi geografis yang tidak biasa', 'Dilakukan dari tempat baru atau berbeda jauh', 'Transaksi Ditolak + Notif/Alert', 'API DAN FE', 'geo_location, user_profile', 'Lokasi tidak sesuai dengan histori login', 'Tolak + Notifikasi ke user'),
('B9', 'Transaksi', 'Batas maksimum transaksi Rp5 juta', 'Limit per transaksi', 'Transaksi Ditolak + Notif/Alert', 'API', NULL, NULL, NULL),
('B10', 'Transaksi', 'Batas maksimum transfer harian Rp25 juta', 'Akumulasi harian', 'Transaksi Ditolak + Notif/Alert', 'API', 'amount, transaction_date', 'Akumulasi per hari > 25 juta', 'Blokir sisa transaksi hari itu'),
('B11', 'Transaksi', 'Minimum transfer Rp10 ribu', 'Mencegah aktivitas mencurigakan nominal kecil', 'Transaksi Ditolak + Notif/Alert', 'API', NULL, NULL, NULL),
('B12', 'Transaksi', 'Perubahan lokasi mendadak', 'Lokasi login vs transaksi terlalu jauh', 'Notif/Alert', 'API', NULL, NULL, NULL),
('B13', 'Transaksi', 'Perubahan drastis dalam pola transaksi harian', 'Misalnya dari 2x per hari menjadi 20x secara tiba-tiba', 'Notif/Alert + Flag untuk review manual', NULL, NULL, NULL, NULL),
('B14', 'Transaksi', 'Transaksi ke rekening blacklist atau terindikasi fraud', 'Daftar rekening penerima masuk blacklist (nasional/internasional)', 'Transaksi Ditolak + Notif/Alert', NULL, NULL, NULL, NULL),
('B15', 'Transaksi', 'Transaksi ke e-wallet tertentu secara berulang dalam jumlah besar', 'Misalnya ke dompet digital, tanda penyamaran aktivitas', 'Transaksi Ditolak atau Alert', NULL, NULL, NULL, NULL),
('B16', 'Transaksi', 'Frekuensi pembayaran tagihan tidak wajar (PLN, Pulsa, dsb.)', '10+ transaksi pembelian pulsa dalam 1 jam bisa mengindikasikan bot activity', 'Transaksi Ditolak + Notif', NULL, NULL, NULL, NULL),
('C1', 'Jaringan', 'Login dari 2 lokasi berbeda dalam waktu dekat', 'Berdasarkan IP Address', 'Blokir Akun + Notif/Alert', 'API', 'ip_address, login_time', 'IP berbeda dalam waktu < 10 menit', 'Blokir akun + alert'),
('C2', 'Jaringan', 'IP Address berubah setelah login', 'IP berubah tanpa logout', 'Force Logout + Notif/Alert', 'API', 'ip_address, session_id', 'IP berubah tanpa logout session', 'Force logout session'),
('C3', 'Jaringan', 'Akses dari IP anonim/VPN/Tor atau negara berisiko tinggi', 'Lokasi rawan', 'Notif/Alert', 'API', NULL, NULL, NULL),
('C4', 'Jaringan', 'Akses dari perangkat yang tidak dikenal', 'Device tidak ada dalam histori login', 'Notif/Alert', 'API', NULL, NULL, NULL),
('C5', 'Jaringan', 'Perubahan Device Fingerprint yang mencurigakan', 'Perubahan fingerprint (device ID, OS, screen size) dalam waktu singkat', 'Force Logout + Notif/Alert', NULL, NULL, NULL, NULL),
('C6', 'Jaringan', 'Upaya akses langsung ke API atau endpoint sensitif', 'Akses via script atau curl langsung ke endpoint tanpa UI', 'Blokir + Alert DevOps/Fraud Team', NULL, NULL, NULL, NULL),
('D1', 'Biometrik', 'Gagal autentikasi biometrik berulang', 'Salah verifikasi wajah/sidik jari > 3x', 'Notif/Alert atau fallback ke PIN/Password', NULL, NULL, NULL, NULL),
('D2', 'Biometrik', 'Disable fitur biometrik oleh pengguna secara tiba-tiba', 'Fitur biometrik dinonaktifkan manual pada device', 'Alert + Minta verifikasi ulang via OTP/PIN', NULL, NULL, NULL, NULL),
('E1', 'OTP/SMS', 'Permintaan OTP berulang dalam waktu singkat', 'Misalnya 5 kali permintaan OTP dalam 10 menit', 'Blokir OTP sementara + Alert', NULL, NULL, NULL, NULL),
('E2', 'OTP/SMS', 'OTP dikirim ke nomor berbeda dengan yang terdaftar', 'Indikasi account takeover (perubahan no. HP tiba-tiba)', 'Blokir akun + Verifikasi manual', NULL, NULL, NULL, NULL),
('F1', 'Akses App', 'Aplikasi diinstal pada perangkat rooted/jailbroken', 'Indikasi manipulasi sistem keamanan', 'Blokir login + Notif/Alert', NULL, NULL, NULL, NULL),
('F2', 'Akses App', 'Aplikasi di-clone (multi-app cloning)', 'Terindikasi penggunaan app ganda di 1 device dengan tool cloning', 'Notif/Alert', NULL, NULL, NULL, NULL)
ON DUPLICATE KEY UPDATE `parameter`=VALUES(`parameter`);

-- ====================================================================
-- SEED DATA CMS
-- ====================================================================

-- Banners
INSERT INTO `cms_banners` (`id`, `title`, `description`, `image_url`, `action_type`, `action_value`, `priority`, `is_active`) VALUES
(1, 'Deposito Danagung Bunga Spesial 6.25% p.a.', 'Simpanan berjangka aman dijamin LPS.', 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=1200', 'DEEP_LINK', '/deposit/calculator', 1, 1),
(2, 'Kredit Usaha Danagung Pasti Beres', 'Plafon hingga Rp 250 Juta proses cepat.', 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=1200', 'DEEP_LINK', '/loan/apply', 2, 1),
(3, 'Bayar Praktis Pakai QRIS Danagung', 'Scan QRIS di jutaan merchant se-Indonesia.', 'https://images.unsplash.com/photo-1556742049-0a67e557224e?w=1200', 'DEEP_LINK', '/qris/scan', 3, 1)
ON DUPLICATE KEY UPDATE `title`=VALUES(`title`);

-- Menu Layouts
INSERT INTO `cms_menu_layouts` (`id`, `code`, `title`, `icon_name`, `route`, `badge_text`, `badge_color`, `priority`, `is_visible`, `is_active`) VALUES
(1, 'TRANSFER',  'Transfer Dana',    'send',       '/transfer',  NULL,    NULL,      1, 1, 1),
(2, 'QRIS',      'Bayar QRIS',       'qr-code',    '/qris',      'HOT',   '#E53E3E', 2, 1, 1),
(3, 'MUTATION',  'Mutasi Rekening',  'file-text',  '/mutations', NULL,    NULL,      3, 1, 1),
(4, 'DEPOSIT',   'Deposito',         'piggy-bank', '/deposit',   'PROMO', '#319795', 4, 1, 1),
(5, 'LOAN',      'Pinjaman Ritel',   'landmark',   '/loan',      'BARU',  '#DD6B20', 5, 1, 1),
(6, 'BILLER',    'Bayar & Beli',     'zap',        '/biller',    NULL,    NULL,      6, 1, 1),
(7, 'TOPUP',     'Top Up E-Money',   'wallet',     '/topup',     NULL,    NULL,      7, 1, 1),
(8, 'MORE',      'Lainnya',          'grid',       '/more',      NULL,    NULL,      8, 1, 1)
ON DUPLICATE KEY UPDATE `title`=VALUES(`title`);

-- Terms & Policy
INSERT INTO `cms_terms_policies` (`slug`, `title`, `category`, `content`, `version`, `effective_date`, `is_active`, `updated_by`) VALUES
('terms-general', 'Syarat & Ketentuan Umum TOP Mobile Banking', 'TERMS_GENERAL',
 '<h3>1. Ketentuan Umum</h3><p>Layanan TOP Mobile Banking disediakan oleh PT BPR Danagung untuk kemudahan transaksi digital nasabah secara aman dan andal.</p><h3>2. Keamanan Kredensial</h3><p>Nasabah bertanggung jawab penuh atas kerahasiaan Kata Sandi dan PIN 6-digit. Bank tidak pernah meminta PIN nasabah.</p>',
 '2.1', '2026-10-18', 1, 'legal_admin'),
('privacy-policy-pdp', 'Kebijakan Privasi & Perlindungan Data Pribadi', 'PRIVACY_PDP',
 '<h3>Pemberitahuan Perlindungan Data Pribadi</h3><p>PT BPR Danagung berkomitmen melindungi data pribadi nasabah sesuai UU No. 27 Tahun 2022 tentang Perlindungan Data Pribadi (UU PDP).</p>',
 '2.1', '2026-10-18', 1, 'legal_admin')
ON DUPLICATE KEY UPDATE `title`=VALUES(`title`);

-- Seed nasabah demo
INSERT INTO `customers` (`id`, `cbs_id`, `name`, `phone_number`, `password_hash`, `pin_hash`, `is_active`) VALUES
('cust-demo-001', 'CBS001', 'Budi Santoso',   '081234567890',
 '$2a$10$T43WbRGVhrXfmGmEjQsMWurrwPeBPKHL2EfjKEXr4qBZsBzTW94ha',
 '$2a$10$T43WbRGVhrXfmGmEjQsMWurrwPeBPKHL2EfjKEXr4qBZsBzTW94ha', 1)
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

INSERT INTO `customer_accounts` (`id`, `customer_id`, `account_no`, `product_name`, `account_type`, `status`) VALUES
('acct-demo-001', 'cust-demo-001', '1234567890', 'Tabungan Danagung', 'SAVINGS', 'ACTIVE')
ON DUPLICATE KEY UPDATE `account_no`=VALUES(`account_no`);

INSERT INTO `account_balances` (`id`, `customer_account_id`, `cbs_account_no`) VALUES
('bal-demo-001', 'acct-demo-001', '1234567890')
ON DUPLICATE KEY UPDATE `cbs_account_no`=VALUES(`cbs_account_no`);

SELECT 'Setup database lokal selesai!' AS status;
SELECT 'Login CMS: superadmin / Admin123!' AS cms_login;
SELECT 'Login Mobile Demo: 081234567890 / Admin123! (PIN: Admin123!)' AS mobile_login;
