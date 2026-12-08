-- ====================================================================
-- CMS & BACK OFFICE EXTENSION FOR TOP MOBILE BANKING (BPR DANAGUNG)
-- Sesuai Dokumen Spesifikasi Teknis Versi 2.1 (BR-BO-01 s/d BR-BO-06)
-- ====================================================================

USE `mobile_banking`;

-- 1. CMS BANNERS (BR-BO-01)
DROP TABLE IF EXISTS `cms_banners`;
CREATE TABLE `cms_banners` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL COMMENT 'Judul Banner Promosi',
  `description` varchar(255) DEFAULT NULL COMMENT 'Deskripsi Ringkas',
  `image_url` varchar(500) NOT NULL COMMENT 'URL Berkas Gambar (WebP/JPG/PNG)',
  `action_type` enum('NONE','EXTERNAL_URL','DEEP_LINK') NOT NULL DEFAULT 'NONE' COMMENT 'Tipe Aksi Klik',
  `action_value` varchar(255) DEFAULT NULL COMMENT 'URL Eksternal atau Rute Deep Link (misal: /deposit/open)',
  `priority` int NOT NULL DEFAULT 1 COMMENT 'Urutan Prioritas Tampil',
  `start_time` datetime DEFAULT NULL COMMENT 'Jadwal Mulai Tayang',
  `end_time` datetime DEFAULT NULL COMMENT 'Jadwal Selesai Tayang',
  `is_active` tinyint(1) NOT NULL DEFAULT 1 COMMENT 'Status Aktif (1=Aktif, 0=Nonaktif)',
  `created_by` varchar(100) DEFAULT NULL,
  `updated_by` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cms_banners_active_priority` (`is_active`, `priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Manajemen Spanduk Promo Dashboard Mobile Banking';

-- 2. CMS POPUPS & IN-APP ANNOUNCEMENTS (BR-BO-02)
DROP TABLE IF EXISTS `cms_popups`;
CREATE TABLE `cms_popups` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL COMMENT 'Judul Pengumuman Modal Dialog',
  `content` text NOT NULL COMMENT 'Isi Pesan Dialog',
  `image_url` varchar(500) DEFAULT NULL COMMENT 'Banner Gambar Opsional',
  `category` enum('PROMOTIONAL','MAINTENANCE','FORCE_UPDATE') NOT NULL DEFAULT 'PROMOTIONAL',
  `frequency` enum('ALWAYS','ONCE_PER_SESSION','ONCE_PER_DAY') NOT NULL DEFAULT 'ONCE_PER_SESSION',
  `button_primary_text` varchar(50) NOT NULL DEFAULT 'Mengerti',
  `button_primary_action` varchar(255) DEFAULT NULL COMMENT 'Action Route / URL',
  `button_secondary_text` varchar(50) DEFAULT NULL COMMENT 'Teks Tombol Kedua (misal: Tutup / Nanti Saja)',
  `button_secondary_action` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `start_time` datetime DEFAULT NULL,
  `end_time` datetime DEFAULT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cms_popups_active_category` (`is_active`, `category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Pengumuman Dialog Modal In-App';

-- 3. CMS TERMS & POLICY CONTENT MANAGEMENT (BR-BO-03)
DROP TABLE IF EXISTS `cms_terms_policies`;
CREATE TABLE `cms_terms_policies` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `slug` varchar(100) NOT NULL COMMENT 'Slug URL/Identifier unik (e.g., terms-general, privacy-policy-pdp)',
  `title` varchar(200) NOT NULL COMMENT 'Judul Dokumen Hukum',
  `category` enum('TERMS_GENERAL','PRIVACY_PDP','TERMS_DEPOSIT','TERMS_LOAN') NOT NULL DEFAULT 'TERMS_GENERAL',
  `content` longtext NOT NULL COMMENT 'Konten Dokumen Format HTML / Rich Text',
  `version` varchar(20) NOT NULL DEFAULT '1.0' COMMENT 'Nomor Versi Dokumen',
  `effective_date` date NOT NULL COMMENT 'Tanggal Efektif Pemberlakuan',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `updated_by` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_cms_terms_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Manajemen Syarat & Ketentuan dan Kebijakan PDP';

DROP TABLE IF EXISTS `cms_terms_policy_versions`;
CREATE TABLE `cms_terms_policy_versions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `terms_policy_id` bigint unsigned NOT NULL,
  `version` varchar(20) NOT NULL,
  `content` longtext NOT NULL,
  `effective_date` date NOT NULL,
  `created_by` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_terms_version_policy_id` (`terms_policy_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Riwayat Versi Dokumen Hukum (Audit & Compliance)';

-- 4. CMS FAQ MANAGEMENT (BR-BO-04)
DROP TABLE IF EXISTS `cms_faq_categories`;
CREATE TABLE `cms_faq_categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT 'Nama Kategori (Akun, Transaksi, Deposito, dll)',
  `icon` varchar(50) DEFAULT NULL COMMENT 'Nama Icon Lucide/Material',
  `priority` int NOT NULL DEFAULT 1,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `cms_faqs`;
CREATE TABLE `cms_faqs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint unsigned NOT NULL,
  `question` varchar(255) NOT NULL,
  `answer` text NOT NULL,
  `priority` int NOT NULL DEFAULT 1,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cms_faqs_cat_active` (`category_id`, `is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Daftar FAQ Bantuan Mandiri';

-- 5. CMS DYNAMIC MENU & SERVER-DRIVEN UI (BR-BO-05)
DROP TABLE IF EXISTS `cms_menu_layouts`;
CREATE TABLE `cms_menu_layouts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code` varchar(50) NOT NULL COMMENT 'Kode Unik Menu (e.g., TRANSFER, QRIS, DEPOSIT, LOAN, MUTATION)',
  `title` varchar(100) NOT NULL COMMENT 'Label Menu di Mobile',
  `icon_name` varchar(50) NOT NULL COMMENT 'Identifier Icon',
  `route` varchar(100) NOT NULL COMMENT 'Navigasi Screen Mobile App',
  `badge_text` varchar(20) DEFAULT NULL COMMENT 'Teks Badge (BARU, PROMO, HOT)',
  `badge_color` varchar(20) DEFAULT NULL COMMENT 'Warna Badge (e.g., #E53E3E, #319795)',
  `priority` int NOT NULL DEFAULT 1 COMMENT 'Urutan Posisi Menu',
  `is_visible` tinyint(1) NOT NULL DEFAULT 1 COMMENT 'Toggle Visibilitas di Dashboard',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_menu_code` (`code`),
  KEY `idx_cms_menu_priority` (`is_visible`, `priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Konfigurasi Tata Letak Menu Dinamis Mobile';

-- ====================================================================
-- SEED INITIAL DATA
-- ====================================================================

-- Default Back Office Users (Argon2 / BCrypt hash demo untuk 'Admin123!')
-- BCrypt: $2a$10$7R9rR5tJ2rQY8Zp7lCqZgOGbCjG0K0B8hR2VnK3pL4Y7P5eG3WqZa
INSERT INTO `users` (`user_id`, `username`, `password`, `role`, `is_active`, `created_at`)
VALUES 
('usr-001', 'superadmin', '$2a$10$7R9rR5tJ2rQY8Zp7lCqZgOGbCjG0K0B8hR2VnK3pL4Y7P5eG3WqZa', 'SUPER_ADMIN', 1, NOW()),
('usr-002', 'marketing_admin', '$2a$10$7R9rR5tJ2rQY8Zp7lCqZgOGbCjG0K0B8hR2VnK3pL4Y7P5eG3WqZa', 'MARKETING_ADMIN', 1, NOW()),
('usr-003', 'legal_admin', '$2a$10$7R9rR5tJ2rQY8Zp7lCqZgOGbCjG0K0B8hR2VnK3pL4Y7P5eG3WqZa', 'LEGAL_COMPLIANCE', 1, NOW())
ON DUPLICATE KEY UPDATE `username`=VALUES(`username`);

-- Default CMS Banners
INSERT INTO `cms_banners` (`id`, `title`, `description`, `image_url`, `action_type`, `action_value`, `priority`, `is_active`)
VALUES
(1, 'Deposito Danagung Bunga Spesial 6.25% p.a.', 'Simpanan berjangka aman dijamin LPS dengan return optimal.', 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1200&q=80', 'DEEP_LINK', '/deposit/calculator', 1, 1),
(2, 'Kredit Usaha Danagung Pasti Beres', 'Plafon hingga Rp 250 Juta dengan proses cepat dan bunga ringan.', 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=1200&q=80', 'DEEP_LINK', '/loan/apply', 2, 1),
(3, 'Bayar Praktis Pakai QRIS Danagung', 'Scan QRIS di jutaan merchant se-Indonesia tanpa ribet uang kembalian.', 'https://images.unsplash.com/photo-1556742049-0a67e557224e?auto=format&fit=crop&w=1200&q=80', 'DEEP_LINK', '/qris/scan', 3, 1)
ON DUPLICATE KEY UPDATE `title`=VALUES(`title`);

-- Default CMS Popups
INSERT INTO `cms_popups` (`id`, `title`, `content`, `category`, `frequency`, `button_primary_text`, `button_primary_action`, `is_active`)
VALUES
(1, 'Selamat Datang di TOP Mobile Banking', 'Nikmati kemudahan transaksi perbankan digital bersama PT BPR Danagung secara aman, cepat, dan terpercaya.', 'PROMOTIONAL', 'ONCE_PER_SESSION', 'Mulai Transaksi', '/dashboard', 1)
ON DUPLICATE KEY UPDATE `title`=VALUES(`title`);

-- Default FAQ Categories & Questions
INSERT INTO `cms_faq_categories` (`id`, `name`, `icon`, `priority`, `is_active`)
VALUES
(1, 'Akun & Pendaftaran', 'user-check', 1, 1),
(2, 'Transaksi & Transfer', 'arrow-left-right', 2, 1),
(3, 'Deposito Digital', 'piggy-bank', 3, 1),
(4, 'Pinjaman & Kredit', 'credit-card', 4, 1)
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

INSERT INTO `cms_faqs` (`category_id`, `question`, `answer`, `priority`, `is_active`)
VALUES
(1, 'Bagaimana cara membuka rekening baru secara digital?', 'Pilih menu "Buka Tabungan" di halaman awal, siapkan e-KTP fisik Anda, lakukan swafoto liveness biometrik, lengkapi data profil, dan lakukan setoran awal minimal Rp 50.000 melalui Virtual Account BSS.', 1, 1),
(1, 'Apa itu Single Device Policy?', 'Untuk keamanan maksimal dana Anda, akun TOP Mobile Banking hanya dapat aktif pada 1 perangkat fisik gawai. Jika Anda login di gawai baru, sistem akan secara otomatis memutuskan tautan pada perangkat lama.', 2, 1),
(2, 'Berapa limit transfer harian antar bank?', 'Limit transfer antar bank via BI-FAST adalah Rp 100.000.000 per hari dengan biaya hemat Rp 2.500 per transaksi.', 1, 1),
(3, 'Apakah simpanan Deposito di BPR Danagung dijamin LPS?', 'Ya, simpanan Anda dijamin sepenuhnya oleh Lembaga Penjamin Simpanan (LPS) sesuai ketentuan nominal dan tingkat suku bunga yang berlaku.', 1, 1)
ON DUPLICATE KEY UPDATE `question`=VALUES(`question`);

-- Default Dynamic Menu Layout
INSERT INTO `cms_menu_layouts` (`id`, `code`, `title`, `icon_name`, `route`, `badge_text`, `badge_color`, `priority`, `is_visible`, `is_active`)
VALUES
(1, 'TRANSFER', 'Transfer Dana', 'send', '/transfer', NULL, NULL, 1, 1, 1),
(2, 'QRIS', 'Bayar QRIS', 'qr-code', '/qris', 'HOT', '#E53E3E', 2, 1, 1),
(3, 'MUTATION', 'Mutasi Rekening', 'file-text', '/mutations', NULL, NULL, 3, 1, 1),
(4, 'DEPOSIT', 'Deposito', 'piggy-bank', '/deposit', 'PROMO', '#319795', 4, 1, 1),
(5, 'LOAN', 'Pinjaman Ritel', 'landmark', '/loan', 'BARU', '#DD6B20', 5, 1, 1),
(6, 'BILLER', 'Bayar & Beli', 'zap', '/biller', NULL, NULL, 6, 1, 1),
(7, 'TOPUP', 'Top Up E-Money', 'wallet', '/topup', NULL, NULL, 7, 1, 1),
(8, 'MORE', 'Lainnya', 'grid', '/more', NULL, NULL, 8, 1, 1)
ON DUPLICATE KEY UPDATE `title`=VALUES(`title`);

-- Default Terms & Policy
INSERT INTO `cms_terms_policies` (`slug`, `title`, `category`, `content`, `version`, `effective_date`, `is_active`, `updated_by`)
VALUES
('terms-general', 'Syarat & Ketentuan Umum TOP Mobile Banking', 'TERMS_GENERAL', 
 '<h3>1. Ketentuan Umum</h3><p>Layanan TOP Mobile Banking disediakan oleh PT BPR Danagung untuk memberikan kemudahan transaksi digital bagi nasabah secara aman dan andal.</p><h3>2. Keamanan Kredensial</h3><p>Nasabah bertanggung jawab penuh atas kerahasiaan Kata Sandi, Kode PIN 6-digit, dan perangkat ponsel yang digunakan. Bank tidak pernah meminta PIN nasabah dalam kondisi apa pun.</p>', 
 '2.1', '2026-10-18', 1, 'legal_admin'),
('privacy-policy-pdp', 'Kebijakan Privasi & Perlindungan Data Pribadi (UU No. 27/2022)', 'PRIVACY_PDP',
 '<h3>Pemberitahuan Perlindungan Data Pribadi</h3><p>PT BPR Danagung berkomitmen melindungi data pribadi nasabah sesuai ketentuan UU No. 27 Tahun 2022 tentang Perlindungan Data Pribadi (UU PDP). Data kependudukan, biometrik, dan finansial hanya digunakan untuk kepentingan verifikasi identitas, kepatuhan Anti-Pencucian Uang (APU-PPT), dan transaksi perbankan.</p>',
 '2.1', '2026-10-18', 1, 'legal_admin')
ON DUPLICATE KEY UPDATE `title`=VALUES(`title`);
