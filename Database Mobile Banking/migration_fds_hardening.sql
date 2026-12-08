-- ====================================================================
-- Migrasi: FDS Hardening (sesuai gap-analysis ISO 27001 / OJK Anti-Fraud)
-- ====================================================================

-- E1/E2: tabel penyimpanan kode OTP (sebelumnya hanya ada otp_settings)
CREATE TABLE IF NOT EXISTS `otp_codes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `customer_id` char(36) NOT NULL,
  `phone_number` varchar(50) NOT NULL,
  `purpose` varchar(30) NOT NULL DEFAULT 'LOGIN',
  `code_hash` varchar(255) NOT NULL,
  `attempts` tinyint NOT NULL DEFAULT 0,
  `max_attempts` tinyint NOT NULL DEFAULT 3,
  `is_used` tinyint(1) NOT NULL DEFAULT 0,
  `expires_at` datetime NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_otp_customer` (`customer_id`),
  KEY `idx_otp_phone_created` (`phone_number`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- A1/A2: jejak percobaan login gagal per nasabah (persisten, bukan in-memory)
CREATE TABLE IF NOT EXISTS `login_attempts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `phone_number` varchar(50) NOT NULL,
  `fail_count` int NOT NULL DEFAULT 0,
  `locked_until` datetime DEFAULT NULL,
  `last_fail_at` datetime DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_login_attempts_phone` (`phone_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- A6/C5: kolom fingerprint tambahan di account_devices (jika belum ada)
ALTER TABLE `account_devices`
  ADD COLUMN IF NOT EXISTS `fingerprint_hash` varchar(128) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `last_ip` varchar(45) DEFAULT NULL;

-- Audit log tamper-evident: hash chain (ISO 27001 A.12.4 / PCI DSS 10.5)
ALTER TABLE `audit_logs`
  ADD COLUMN IF NOT EXISTS `prev_hash` varchar(64) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `record_hash` varchar(64) DEFAULT NULL;

-- #7 Risk scoring agregat per nasabah
CREATE TABLE IF NOT EXISTS `customer_risk_scores` (
  `customer_id` char(36) NOT NULL,
  `risk_score` int NOT NULL DEFAULT 0,
  `risk_level` varchar(20) NOT NULL DEFAULT 'LOW',
  `last_alert_at` datetime DEFAULT NULL,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- #8 Geolocation pada alert & mutasi login
ALTER TABLE `fds_alerts`
  ADD COLUMN IF NOT EXISTS `latitude` decimal(10,6) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `longitude` decimal(10,6) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `city` varchar(100) DEFAULT NULL;

CREATE TABLE IF NOT EXISTS `login_locations` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `customer_id` char(36) NOT NULL,
  `device_id` varchar(100) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `latitude` decimal(10,6) DEFAULT NULL,
  `longitude` decimal(10,6) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_loginloc_customer` (`customer_id`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- #9 Enkripsi NIK at-rest: kolom terenkripsi baru + blind index utk NIK
ALTER TABLE `customers`
  ADD COLUMN IF NOT EXISTS `nik_encrypted` varchar(255) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `nik_hash` varchar(64) DEFAULT NULL;

-- Transfer module minimal (jika transfer_transactions dari skema penuh belum terisi kolom yg FDS butuhkan)
CREATE TABLE IF NOT EXISTS `fund_transfers` (
  `id` char(36) NOT NULL,
  `customer_id` char(36) NOT NULL,
  `source_account_no` varchar(50) NOT NULL,
  `dest_account_no` varchar(50) NOT NULL,
  `dest_bank` varchar(50) DEFAULT 'DANAGUNG',
  `amount` decimal(18,2) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'PENDING',
  `reject_reason` varchar(255) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `device_id` varchar(100) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ft_customer_created` (`customer_id`, `created_at`),
  KEY `idx_ft_dest` (`dest_account_no`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
