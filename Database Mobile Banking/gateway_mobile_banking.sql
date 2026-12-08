/*
SQLyog Ultimate v13.1.1 (64 bit)
MySQL - 8.0.46 : Database - gateway_mobile_banking
*********************************************************************
*/

/*!40101 SET NAMES utf8 */;

/*!40101 SET SQL_MODE=''*/;

/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
CREATE DATABASE /*!32312 IF NOT EXISTS*/`gateway_mobile_banking` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `gateway_mobile_banking`;

/*Table structure for table `advanceai_outgoing_request_audit_logs` */

DROP TABLE IF EXISTS `advanceai_outgoing_request_audit_logs`;

CREATE TABLE `advanceai_outgoing_request_audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `http_code` int NOT NULL DEFAULT '0' COMMENT 'HTTP status code (200, 400, 500, etc)',
  `business_code` int NOT NULL DEFAULT '0' COMMENT 'Advance AI business status code',
  `method` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'HTTP method (GET, POST, PUT, DELETE)',
  `url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Full URL endpoint',
  `request_body` json DEFAULT NULL COMMENT 'Request payload (with masked headers)',
  `response_body` json DEFAULT NULL COMMENT 'Response from Advance AI service',
  `request_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Unique request ID for tracing',
  `client_bank_id` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Bank identifier (empty for Advance AI)',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Timestamp when request was logged',
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Timestamp when record was updated',
  PRIMARY KEY (`id`),
  KEY `idx_http_code` (`http_code`),
  KEY `idx_business_code` (`business_code`),
  KEY `idx_method` (`method`),
  KEY `idx_request_id` (`request_id`),
  KEY `idx_created_at` (`created_at`),
  KEY `idx_url` (`url`(255))
) ENGINE=InnoDB AUTO_INCREMENT=2066 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Audit logs for Advance AI outgoing requests';

/*Table structure for table `bss_outgoing_request_audit_logs` */

DROP TABLE IF EXISTS `bss_outgoing_request_audit_logs`;

CREATE TABLE `bss_outgoing_request_audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `http_code` int DEFAULT NULL,
  `business_code` int DEFAULT NULL,
  `method` varchar(10) NOT NULL,
  `url` text NOT NULL,
  `request_body` json DEFAULT NULL,
  `response_body` json DEFAULT NULL,
  `request_id` varchar(255) DEFAULT NULL,
  `client_bank_id` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=99 DEFAULT CHARSET=utf8mb3;

/*Table structure for table `cbs_outgoing_request_audit_logs` */

DROP TABLE IF EXISTS `cbs_outgoing_request_audit_logs`;

CREATE TABLE `cbs_outgoing_request_audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `http_code` int DEFAULT NULL,
  `business_code` int DEFAULT NULL,
  `method` varchar(10) NOT NULL,
  `url` text NOT NULL,
  `request_body` json DEFAULT NULL,
  `response_body` json DEFAULT NULL,
  `request_id` varchar(255) DEFAULT NULL,
  `client_bank_id` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14643 DEFAULT CHARSET=utf8mb3;

/*Table structure for table `config_products` */

DROP TABLE IF EXISTS `config_products`;

CREATE TABLE `config_products` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_type` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'TABUNGAN/DEPOSITO',
  `product_code` tinyint NOT NULL,
  `product_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `config_products_unique` (`product_type`,`product_code`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/*Table structure for table `dassa_outgoing_request_audit_logs` */

DROP TABLE IF EXISTS `dassa_outgoing_request_audit_logs`;

CREATE TABLE `dassa_outgoing_request_audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `http_code` int NOT NULL,
  `business_code` int NOT NULL,
  `method` varchar(16) NOT NULL,
  `url` text NOT NULL,
  `request_body` text,
  `response_body` text,
  `request_id` varchar(64) DEFAULT NULL,
  `client_bank_id` varchar(64) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `upstream_request_id` varchar(64) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11890 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Table structure for table `external_transfer_gateway_logs` */

DROP TABLE IF EXISTS `external_transfer_gateway_logs`;

CREATE TABLE `external_transfer_gateway_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `ref_no` varchar(100) NOT NULL,
  `stage` varchar(40) NOT NULL,
  `attempt` int NOT NULL DEFAULT '1',
  `status` varchar(30) NOT NULL,
  `method` varchar(10) DEFAULT NULL,
  `url` text,
  `retryable` tinyint(1) NOT NULL DEFAULT '0',
  `request_body` json DEFAULT NULL,
  `response_body` json DEFAULT NULL,
  `error_message` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_external_transfer_gateway_logs_ref_no` (`ref_no`),
  KEY `idx_external_transfer_gateway_logs_stage_status` (`stage`,`status`),
  KEY `idx_external_transfer_gateway_logs_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=108 DEFAULT CHARSET=utf8mb3;

/*Table structure for table `incoming_request_audit_logs` */

DROP TABLE IF EXISTS `incoming_request_audit_logs`;

CREATE TABLE `incoming_request_audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `http_code` int DEFAULT NULL,
  `business_code` int DEFAULT NULL,
  `method` varchar(10) NOT NULL,
  `url` text NOT NULL,
  `path` varchar(255) NOT NULL,
  `query_string` text,
  `request_body` json DEFAULT NULL,
  `response_body` json DEFAULT NULL,
  `request_id` varchar(255) DEFAULT NULL,
  `client_ip` varchar(45) DEFAULT NULL,
  `user_agent` text,
  `source_service` varchar(255) DEFAULT NULL,
  `duration_ms` bigint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_incoming_audit_logs_request_id` (`request_id`),
  KEY `idx_incoming_audit_logs_path` (`path`),
  KEY `idx_incoming_audit_logs_created_at` (`created_at`),
  KEY `idx_incoming_audit_logs_http_code` (`http_code`),
  KEY `idx_incoming_audit_logs_business_code` (`business_code`),
  KEY `idx_incoming_audit_logs_source_service` (`source_service`)
) ENGINE=InnoDB AUTO_INCREMENT=29719 DEFAULT CHARSET=utf8mb3;

/*Table structure for table `initial_deposit_credit_outbox` */

DROP TABLE IF EXISTS `initial_deposit_credit_outbox`;

CREATE TABLE `initial_deposit_credit_outbox` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `payment_request_id` varchar(100) NOT NULL,
  `reference_number` varchar(100) NOT NULL,
  `cif_number` varchar(100) DEFAULT NULL,
  `customer_no` varchar(100) DEFAULT NULL,
  `virtual_account_no` varchar(100) DEFAULT NULL,
  `account_no` varchar(100) NOT NULL,
  `amount` bigint NOT NULL,
  `currency` varchar(10) NOT NULL DEFAULT 'IDR',
  `description` varchar(255) DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'PENDING',
  `retry_count` int NOT NULL DEFAULT '0',
  `max_retries` int NOT NULL DEFAULT '3',
  `next_retry_at` datetime DEFAULT NULL,
  `last_error` text,
  `core_banking_reference` varchar(100) DEFAULT NULL,
  `dassa_code` varchar(20) DEFAULT NULL,
  `dassa_message` varchar(255) DEFAULT NULL,
  `request_body` json DEFAULT NULL,
  `response_body` json DEFAULT NULL,
  `event_status` varchar(30) NOT NULL DEFAULT 'PENDING',
  `event_last_error` text,
  `event_published_at` datetime DEFAULT NULL,
  `locked_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_initial_deposit_payment_request_id` (`payment_request_id`),
  KEY `idx_initial_deposit_credit_outbox_status_retry` (`status`,`next_retry_at`),
  KEY `idx_initial_deposit_credit_outbox_reference_number` (`reference_number`),
  KEY `idx_initial_deposit_credit_outbox_account_no` (`account_no`),
  KEY `idx_initial_deposit_credit_outbox_event_status` (`status`,`event_status`)
) ENGINE=InnoDB AUTO_INCREMENT=84 DEFAULT CHARSET=utf8mb3;

/*Table structure for table `master_frek_pemasukan_per_bulan` */

DROP TABLE IF EXISTS `master_frek_pemasukan_per_bulan`;

CREATE TABLE `master_frek_pemasukan_per_bulan` (
  `kode_frek_pemasukan_per_bulan` char(3) NOT NULL,
  `desk_frek_pemasukan_per_bulan` char(60) DEFAULT NULL,
  `jml_min` int DEFAULT NULL,
  `jml_max` int DEFAULT NULL,
  `create_date` datetime DEFAULT NULL,
  `create_by` int DEFAULT NULL,
  `last_update` datetime DEFAULT NULL,
  `update_by` int DEFAULT NULL,
  `flg_aktif` smallint DEFAULT NULL,
  PRIMARY KEY (`kode_frek_pemasukan_per_bulan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

/*Table structure for table `master_frek_pengeluaran_per_bulan` */

DROP TABLE IF EXISTS `master_frek_pengeluaran_per_bulan`;

CREATE TABLE `master_frek_pengeluaran_per_bulan` (
  `kode_frek_pengeluaran_per_bulan` char(3) NOT NULL,
  `desk_frek_pengeluaran_per_bulan` char(60) DEFAULT NULL,
  `create_date` datetime DEFAULT NULL,
  `create_by` int DEFAULT NULL,
  `last_update` datetime DEFAULT NULL,
  `update_by` int DEFAULT NULL,
  `flg_aktif` smallint DEFAULT NULL,
  PRIMARY KEY (`kode_frek_pengeluaran_per_bulan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

/*Table structure for table `master_kode_pekerjaan` */

DROP TABLE IF EXISTS `master_kode_pekerjaan`;

CREATE TABLE `master_kode_pekerjaan` (
  `kode_pekerjaan` char(10) NOT NULL,
  `deskripsi_pekerjaan` char(30) DEFAULT NULL,
  PRIMARY KEY (`kode_pekerjaan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

/*Table structure for table `master_pemasukan_per_bulan` */

DROP TABLE IF EXISTS `master_pemasukan_per_bulan`;

CREATE TABLE `master_pemasukan_per_bulan` (
  `kode_pemasukan_per_bulan` char(3) NOT NULL,
  `desk_pemasukan_per_bulan` char(60) DEFAULT NULL,
  `jml_min` decimal(18,2) DEFAULT NULL,
  `jml_max` decimal(18,2) DEFAULT NULL,
  `create_date` datetime DEFAULT NULL,
  `create_by` int DEFAULT NULL,
  `last_update` datetime DEFAULT NULL,
  `update_by` int DEFAULT NULL,
  `flg_aktif` smallint DEFAULT NULL,
  PRIMARY KEY (`kode_pemasukan_per_bulan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

/*Table structure for table `master_pengeluaran_per_bulan` */

DROP TABLE IF EXISTS `master_pengeluaran_per_bulan`;

CREATE TABLE `master_pengeluaran_per_bulan` (
  `kode_pengeluaran_per_bulan` char(3) NOT NULL,
  `desk_pengeluaran_per_bulan` char(60) DEFAULT NULL,
  `create_date` datetime DEFAULT NULL,
  `create_by` int DEFAULT NULL,
  `last_update` datetime DEFAULT NULL,
  `update_by` int DEFAULT NULL,
  `flg_aktif` smallint DEFAULT NULL,
  PRIMARY KEY (`kode_pengeluaran_per_bulan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

/*Table structure for table `master_regional` */

DROP TABLE IF EXISTS `master_regional`;

CREATE TABLE `master_regional` (
  `kode_wilayah` varchar(13) NOT NULL,
  `kode_pos` int NOT NULL,
  `provinsi` varchar(27) NOT NULL,
  `kota` varchar(43) NOT NULL,
  `kecamatan` varchar(32) NOT NULL,
  `kelurahan` varchar(38) DEFAULT NULL,
  `dati_provinsi_dassa` varchar(255) DEFAULT NULL,
  `dati_kota_dassa` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`kode_wilayah`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

/*Table structure for table `master_sumber_dana_untuk_setoran` */

DROP TABLE IF EXISTS `master_sumber_dana_untuk_setoran`;

CREATE TABLE `master_sumber_dana_untuk_setoran` (
  `kode_sumber_dana_untuk_setoran` char(3) NOT NULL,
  `desk_sumber_dana_untuk_setoran` char(60) DEFAULT NULL,
  `create_date` datetime DEFAULT NULL,
  `create_by` int DEFAULT NULL,
  `last_update` datetime DEFAULT NULL,
  `update_by` int DEFAULT NULL,
  `flg_aktif` smallint DEFAULT NULL,
  PRIMARY KEY (`kode_sumber_dana_untuk_setoran`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

/*Table structure for table `master_sumber_penghasilan` */

DROP TABLE IF EXISTS `master_sumber_penghasilan`;

CREATE TABLE `master_sumber_penghasilan` (
  `kode_sumber_penghasilan` char(3) NOT NULL,
  `desk_sumber_penghasilan` char(60) DEFAULT NULL,
  `create_date` datetime DEFAULT NULL,
  `create_by` int DEFAULT NULL,
  `last_update` datetime DEFAULT NULL,
  `update_by` int DEFAULT NULL,
  `flg_aktif` smallint DEFAULT NULL,
  PRIMARY KEY (`kode_sumber_penghasilan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

/*Table structure for table `newcifopen_username_audits` */

DROP TABLE IF EXISTS `newcifopen_username_audits`;

CREATE TABLE `newcifopen_username_audits` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `request_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `flow` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `alias_key` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `sequence_value` bigint NOT NULL,
  `generated_username` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_newcifopen_username_audits_request_id` (`request_id`),
  KEY `idx_newcifopen_username_audits_alias_created` (`alias_key`,`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=59 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/*Table structure for table `newcifopen_username_sequences` */

DROP TABLE IF EXISTS `newcifopen_username_sequences`;

CREATE TABLE `newcifopen_username_sequences` (
  `alias_key` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_sequence` bigint NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`alias_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/*Table structure for table `tab_tujuan_pembukaan` */

DROP TABLE IF EXISTS `tab_tujuan_pembukaan`;

CREATE TABLE `tab_tujuan_pembukaan` (
  `kode_tujuan` char(5) NOT NULL,
  `deskripsi_tujuan` char(50) DEFAULT NULL,
  `create_date` datetime DEFAULT NULL,
  `create_by` int DEFAULT NULL,
  `last_update` datetime DEFAULT NULL,
  `update_by` int DEFAULT NULL,
  `flg_aktif` smallint NOT NULL,
  PRIMARY KEY (`kode_tujuan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
