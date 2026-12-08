/*
SQLyog Ultimate v13.1.1 (64 bit)
MySQL - 8.0.46 : Database - mobile_banking
*********************************************************************
*/

/*!40101 SET NAMES utf8 */;

/*!40101 SET SQL_MODE=''*/;

/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
CREATE DATABASE /*!32312 IF NOT EXISTS*/`mobile_banking` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `mobile_banking`;

/*Table structure for table `account_balance_history` */

DROP TABLE IF EXISTS `account_balance_history`;

CREATE TABLE `account_balance_history` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `account_balance_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `event_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `synced_from` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_accbalhist_accbal_id` (`account_balance_id`) USING BTREE,
  KEY `idx_account_balance_history_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_accbalhist_accbal_id` FOREIGN KEY (`account_balance_id`) REFERENCES `account_balances` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `account_balances` */

DROP TABLE IF EXISTS `account_balances`;

CREATE TABLE `account_balances` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_account_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `cbs_account_no` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `currency` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'IDR',
  `last_sync_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `sync_status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SYNCED',
  `sync_error` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `cbs_account_no` (`cbs_account_no`) USING BTREE,
  UNIQUE KEY `idx_account_balances_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_account_balances_customer_account_id` (`customer_account_id`) USING BTREE,
  KEY `idx_account_balances_cbs_account_no` (`cbs_account_no`) USING BTREE,
  KEY `idx_account_balances_sync_status` (`sync_status`) USING BTREE,
  CONSTRAINT `fk_accbal_customer_account` FOREIGN KEY (`customer_account_id`) REFERENCES `customer_accounts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `account_blocked` */

DROP TABLE IF EXISTS `account_blocked`;

CREATE TABLE `account_blocked` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `blocked_at` datetime DEFAULT NULL,
  `unblocked_at` datetime DEFAULT NULL,
  `reason_blocked` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `reason_unblocked` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_account_blocked_customer_id` (`customer_id`) USING BTREE,
  KEY `idx_account_blocked_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_acblk_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `account_device_logs` */

DROP TABLE IF EXISTS `account_device_logs`;

CREATE TABLE `account_device_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `old_device_id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `new_device_id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `event_desc` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_device_logs_customer_id` (`customer_id`),
  KEY `idx_device_logs_event_type` (`event_type`),
  KEY `idx_device_logs_created_at` (`created_at`),
  CONSTRAINT `fk_accdevlog_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=145 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `account_devices` */

DROP TABLE IF EXISTS `account_devices`;

CREATE TABLE `account_devices` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `device_id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `device_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `platform` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `device_manufacture` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `device_model` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `device_version` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `app_version` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `notification_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uniq_device_id` (`device_id`),
  KEY `idx_account_devices_customer_id` (`customer_id`),
  KEY `idx_device_id` (`device_id`),
  KEY `idx_account_devices_is_active` (`is_active`),
  CONSTRAINT `fk_accdev_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=96 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `account_mutations` */

DROP TABLE IF EXISTS `account_mutations`;

CREATE TABLE `account_mutations` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_account_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `transaction_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `transaction_date` datetime NOT NULL,
  `posted_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `sync_status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SYNCED',
  `sync_error` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uq_accmut_customeracct_cbsref` (`customer_account_id`,`ref_no`) USING BTREE,
  UNIQUE KEY `idx_account_mutations_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_account_mutations_customer_account_id` (`customer_account_id`) USING BTREE,
  KEY `idx_accmut_transaction_type` (`transaction_type`) USING BTREE,
  KEY `idx_accmut_transaction_date` (`transaction_date`) USING BTREE,
  KEY `idx_account_mutations_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_accmut_customer_account` FOREIGN KEY (`customer_account_id`) REFERENCES `customer_accounts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `account_opening_outbox` */

DROP TABLE IF EXISTS `account_opening_outbox`;

CREATE TABLE `account_opening_outbox` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `ref_no` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `event_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` json NOT NULL,
  `destination` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` int DEFAULT '0',
  `next_try_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'READY',
  `error_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` datetime DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uq_aor_outbox_refno` (`ref_no`) USING BTREE,
  KEY `idx_aor_outbox_status` (`status`) USING BTREE,
  KEY `idx_aor_outbox_next_try_at` (`next_try_at`) USING BTREE,
  KEY `idx_account_opening_outbox_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_outbox_requests_ref_008` FOREIGN KEY (`ref_no`) REFERENCES `requests` (`ref_no`)
) ENGINE=InnoDB AUTO_INCREMENT=160 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `account_opening_requests` */

DROP TABLE IF EXISTS `account_opening_requests`;

CREATE TABLE `account_opening_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `request_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `account_type` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `currency` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'IDR',
  `source_channel` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
  `cbs_branch_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '',
  `cbs_branch_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT '',
  `cbs_customer_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cbs_request_payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `cbs_response_payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `cbs_status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cbs_reference_no` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `va_number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `va_provider` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `va_status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `va_issued_at` datetime DEFAULT NULL,
  `va_expired_at` datetime DEFAULT NULL,
  `pg_callback_payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `paid_at` datetime DEFAULT NULL,
  `payment_reference` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payment_status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `account_no` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `account_created_at` datetime DEFAULT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  `approved_at` datetime DEFAULT NULL,
  `rejected_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_aor_ref_no` (`ref_no`) USING BTREE,
  KEY `fk_aor_request_id` (`request_id`) USING BTREE,
  KEY `idx_aor_customer_id` (`customer_id`) USING BTREE,
  KEY `idx_aor_status` (`status`) USING BTREE,
  KEY `idx_aor_product_code` (`product_code`) USING BTREE,
  KEY `idx_va_number` (`va_number`) USING BTREE,
  KEY `idx_payment_reference` (`payment_reference`) USING BTREE,
  CONSTRAINT `fk_aor_request_id` FOREIGN KEY (`request_id`) REFERENCES `requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=387 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `audit_logs` */

DROP TABLE IF EXISTS `audit_logs`;

CREATE TABLE `audit_logs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `method` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `headers` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `url` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status_code` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `request` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `response` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `ip_address` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_audit_logs_user_id` (`user_id`) USING BTREE,
  KEY `idx_audit_logs_created_at` (`created_at`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=240142 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `customer_accounts` */

DROP TABLE IF EXISTS `customer_accounts`;

CREATE TABLE `customer_accounts` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `account_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `product_code` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `product_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `account_type` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SAVING',
  `currency` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'IDR',
  `status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `opened_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_customer_accounts_ref_no` (`ref_no`),
  KEY `idx_customer_accounts_customer_id` (`customer_id`),
  KEY `idx_customer_accounts_status` (`status`),
  KEY `idx_customer_accounts_created_at` (`created_at`),
  CONSTRAINT `fk_customer_accounts_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `customers` */

DROP TABLE IF EXISTS `customers`;

CREATE TABLE `customers` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `cbs_id` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nik` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone_number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `dob` date DEFAULT NULL,
  `password_hash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `pin_hash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_customers_phone_number` (`phone_number`),
  UNIQUE KEY `uniq_customers_nik` (`nik`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `deposit_accounts` */

DROP TABLE IF EXISTS `deposit_accounts`;

CREATE TABLE `deposit_accounts` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `deposito_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `linked_account_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `product_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `start_date` date NOT NULL,
  `maturity_date` date NOT NULL,
  `aro_status` tinyint(1) DEFAULT '0',
  `tenor_months` int NOT NULL,
  `status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `currency` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'IDR',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `deposito_id` (`deposito_id`) USING BTREE,
  UNIQUE KEY `idx_deposit_accounts_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_deposit_accounts_customer_id` (`customer_id`) USING BTREE,
  KEY `idx_deposit_accounts_linked_account_id` (`linked_account_id`) USING BTREE,
  KEY `idx_deposit_accounts_deposito_id` (`deposito_id`) USING BTREE,
  KEY `idx_deposit_accounts_status` (`status`) USING BTREE,
  KEY `idx_deposit_accounts_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_deposit_accounts_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`),
  CONSTRAINT `fk_deposit_accounts_linked_account` FOREIGN KEY (`linked_account_id`) REFERENCES `customer_accounts` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `deposit_break_requests` */

DROP TABLE IF EXISTS `deposit_break_requests`;

CREATE TABLE `deposit_break_requests` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `deposit_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `request_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `approved_by_cbs` tinyint(1) DEFAULT '0',
  `processed_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_deposit_break_requests_ref_no` (`ref_no`) USING BTREE,
  KEY `fk_dep_break_request_id` (`request_id`) USING BTREE,
  KEY `idx_deposit_break_deposit_id` (`deposit_id`) USING BTREE,
  KEY `idx_deposit_break_approved_by_cbs` (`approved_by_cbs`) USING BTREE,
  KEY `idx_deposit_break_requests_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_dep_break_deposit_id` FOREIGN KEY (`deposit_id`) REFERENCES `deposit_accounts` (`deposito_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_dep_break_request_id` FOREIGN KEY (`request_id`) REFERENCES `requests` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `deposit_interest_payments` */

DROP TABLE IF EXISTS `deposit_interest_payments`;

CREATE TABLE `deposit_interest_payments` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `deposit_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payment_date` datetime DEFAULT CURRENT_TIMESTAMP,
  `cbs_ref_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `payment_status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_deposit_interest_deposit_id` (`deposit_id`) USING BTREE,
  KEY `idx_deposit_interest_payment_date` (`payment_date`) USING BTREE,
  KEY `idx_deposit_interest_payment_status` (`payment_status`) USING BTREE,
  KEY `idx_deposit_interest_payments_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_dep_interest_deposit_id` FOREIGN KEY (`deposit_id`) REFERENCES `deposit_accounts` (`deposito_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `deposit_outbox` */

DROP TABLE IF EXISTS `deposit_outbox`;

CREATE TABLE `deposit_outbox` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` json NOT NULL,
  `destination` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` int DEFAULT '0',
  `next_try_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'READY',
  `error_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` datetime DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_deposit_outbox_ref_no` (`ref_no`) USING BTREE,
  KEY `fk_deposit_outbox_refid_requests_refid` (`ref_no`) USING BTREE,
  KEY `idx_deposit_outbox_status` (`status`) USING BTREE,
  KEY `idx_deposit_outbox_next_try_at` (`next_try_at`) USING BTREE,
  CONSTRAINT `fk_deposit_outbox_refid_requests_refid` FOREIGN KEY (`ref_no`) REFERENCES `requests` (`ref_no`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `deposit_requests` */

DROP TABLE IF EXISTS `deposit_requests`;

CREATE TABLE `deposit_requests` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `request_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `deposito_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `request_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(10,2) DEFAULT NULL,
  `currency` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'IDR',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `cbs_callback` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` datetime DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_deposit_requests_ref_no` (`ref_no`) USING BTREE,
  KEY `fk_dep_req_request_id` (`request_id`) USING BTREE,
  KEY `idx_deposit_requests_customer_id` (`customer_id`) USING BTREE,
  KEY `idx_deposit_requests_status` (`status`) USING BTREE,
  KEY `idx_deposit_requests_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_dep_req_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_dep_req_request_id` FOREIGN KEY (`request_id`) REFERENCES `requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `deposit_transactions` */

DROP TABLE IF EXISTS `deposit_transactions`;

CREATE TABLE `deposit_transactions` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `deposit_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `event_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `transaction_date` datetime DEFAULT CURRENT_TIMESTAMP,
  `aro_status` tinyint(1) DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `cbs_ref_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `direction` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'OUTBOUND',
  `sync_status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
  `sync_error` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_deposit_tx_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_deposit_tx_deposit_id` (`deposit_id`) USING BTREE,
  KEY `idx_deposit_tx_event_type` (`event_type`) USING BTREE,
  KEY `idx_deposit_tx_cbs_ref_no` (`cbs_ref_no`) USING BTREE,
  KEY `idx_deposit_tx_sync_status` (`sync_status`) USING BTREE,
  KEY `idx_deposit_transactions_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_dep_tx_deposit_id` FOREIGN KEY (`deposit_id`) REFERENCES `deposit_accounts` (`deposito_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `favorite_accounts` */

DROP TABLE IF EXISTS `favorite_accounts`;

CREATE TABLE `favorite_accounts` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `customer_id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bank_code` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `bank_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `transfer_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `network_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `account_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `alias_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_favorite_accounts_customer_id` (`customer_id`),
  CONSTRAINT `fk_favorite_accounts_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=62 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/*Table structure for table `fund_transfer_status_logs` */

DROP TABLE IF EXISTS `fund_transfer_status_logs`;

CREATE TABLE `fund_transfer_status_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `fund_transfer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `changed_by` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'SYSTEM',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_ftsl_fund_transfer_id` (`fund_transfer_id`) USING BTREE,
  KEY `idx_ftsl_status` (`status`) USING BTREE,
  KEY `idx_fund_transfer_status_logs_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_ftsl_ftt_id` FOREIGN KEY (`fund_transfer_id`) REFERENCES `fund_transfer_transactions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=435 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `fund_transfer_transactions` */

DROP TABLE IF EXISTS `fund_transfer_transactions`;

CREATE TABLE `fund_transfer_transactions` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `transaction_id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `source_account_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `destination_account_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `destination_account_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `destination_bank_code` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `destination_bank_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `currency` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'IDR',
  `transfer_type` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `transaction_date` datetime DEFAULT CURRENT_TIMESTAMP,
  `cbs_ref_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `direction` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'OUTBOUND',
  `sync_status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
  `sync_error` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_ftt_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_ftt_source_account_id` (`source_account_id`) USING BTREE,
  KEY `idx_ftt_destination_account_no` (`destination_account_no`) USING BTREE,
  KEY `idx_ftt_transfer_type` (`transfer_type`) USING BTREE,
  KEY `idx_ftt_sync_status` (`sync_status`) USING BTREE,
  KEY `idx_fund_transfer_transactions_created_at` (`created_at`) USING BTREE,
  KEY `fk_transfer_request` (`transaction_id`),
  CONSTRAINT `fk_ftt_src_account_id` FOREIGN KEY (`source_account_id`) REFERENCES `customer_accounts` (`id`),
  CONSTRAINT `fk_transfer_request` FOREIGN KEY (`transaction_id`) REFERENCES `transfer_requests` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `kre_produk` */

DROP TABLE IF EXISTS `kre_produk`;

CREATE TABLE `kre_produk` (
  `kode_produk` char(5) NOT NULL,
  `deskripsi_produk` char(40) DEFAULT NULL,
  `type_agunan` smallint DEFAULT NULL,
  `type_kredit` char(3) DEFAULT NULL,
  `type_waktu` char(1) DEFAULT NULL,
  `type_kolek` char(3) DEFAULT NULL,
  `suku_bunga_per_tahun` decimal(7,4) DEFAULT NULL,
  `jangka_waktu` int DEFAULT NULL,
  `periode_angsuran` int DEFAULT NULL,
  `min_plafon` decimal(20,2) DEFAULT NULL,
  `max_plafon` decimal(20,2) DEFAULT NULL,
  `persen_denda` decimal(6,2) DEFAULT NULL,
  `persen_pinalty` decimal(6,2) DEFAULT NULL,
  `persen_provisi` decimal(6,2) DEFAULT NULL,
  `persen_adm` decimal(6,2) DEFAULT NULL,
  `persen_tab_wajib` decimal(6,2) DEFAULT NULL,
  `asuransi_jiwa` decimal(18,2) DEFAULT NULL,
  `flg_aktif` smallint DEFAULT NULL,
  PRIMARY KEY (`kode_produk`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

/*Table structure for table `loan_accounts` */

DROP TABLE IF EXISTS `loan_accounts`;

CREATE TABLE `loan_accounts` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `loan_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `product_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `tenor_months` int NOT NULL,
  `disbursement_date` date DEFAULT NULL,
  `due_date` date NOT NULL,
  `currency` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'IDR',
  `status` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'ACTIVE',
  `last_sync_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `loan_no` (`loan_no`) USING BTREE,
  UNIQUE KEY `idx_loan_accounts_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_loan_accounts_customer_id` (`customer_id`) USING BTREE,
  KEY `idx_loan_accounts_loan_no` (`loan_no`) USING BTREE,
  KEY `idx_loan_accounts_status` (`status`) USING BTREE,
  CONSTRAINT `fk_loan_accounts_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `loan_installments` */

DROP TABLE IF EXISTS `loan_installments`;

CREATE TABLE `loan_installments` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `loan_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `installment_no` int NOT NULL,
  `due_date` date NOT NULL,
  `paid_date` datetime DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'UNPAID',
  `ref_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_loan_installments_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_loan_installments_loan_id` (`loan_id`) USING BTREE,
  KEY `idx_loan_installments_installment_no` (`installment_no`) USING BTREE,
  KEY `idx_loan_installments_status` (`status`) USING BTREE,
  KEY `idx_loan_installments_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_loan_inst_loan_id` FOREIGN KEY (`loan_id`) REFERENCES `loan_accounts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `loan_outbox` */

DROP TABLE IF EXISTS `loan_outbox`;

CREATE TABLE `loan_outbox` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` json NOT NULL,
  `destination` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` int DEFAULT '0',
  `next_try_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'READY',
  `error_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` datetime DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_loan_outbox_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_loan_outbox_status` (`status`) USING BTREE,
  KEY `idx_loan_outbox_next_try_at` (`next_try_at`) USING BTREE,
  CONSTRAINT `fk_loan_outbox_refid_requests_refid` FOREIGN KEY (`ref_no`) REFERENCES `requests` (`ref_no`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `loan_requests` */

DROP TABLE IF EXISTS `loan_requests`;

CREATE TABLE `loan_requests` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `request_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `loan_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `request_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `cbs_payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `cbs_callback` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` datetime DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `ref_no` (`ref_no`),
  KEY `fk_loan_req_request_id` (`request_id`) USING BTREE,
  KEY `idx_loan_requests_customer_id` (`customer_id`) USING BTREE,
  KEY `idx_loan_requests_status` (`status`) USING BTREE,
  CONSTRAINT `fk_loan_req_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_loan_req_request_id` FOREIGN KEY (`request_id`) REFERENCES `requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `loan_restructures` */

DROP TABLE IF EXISTS `loan_restructures`;

CREATE TABLE `loan_restructures` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `loan_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `old_tenor` int DEFAULT NULL,
  `new_tenor` int DEFAULT NULL,
  `restructure_reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `approved_by_cbs` tinyint(1) DEFAULT '0',
  `effective_date` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_loan_restructures_loan_id` (`loan_id`) USING BTREE,
  KEY `idx_loan_restructures_approved_by_cbs` (`approved_by_cbs`) USING BTREE,
  KEY `idx_loan_restructures_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_loan_rst_loan_id` FOREIGN KEY (`loan_id`) REFERENCES `loan_accounts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `loan_transactions` */

DROP TABLE IF EXISTS `loan_transactions`;

CREATE TABLE `loan_transactions` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `loan_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `installment_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `transaction_date` datetime DEFAULT CURRENT_TIMESTAMP,
  `cbs_ref_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `direction` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'OUTBOUND',
  `sync_status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
  `sync_error` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_loan_tx_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_loan_tx_loan_id` (`loan_id`) USING BTREE,
  KEY `idx_loan_tx_installment_id` (`installment_id`) USING BTREE,
  KEY `idx_loan_tx_event_type` (`event_type`) USING BTREE,
  KEY `idx_loan_tx_cbs_ref_no` (`cbs_ref_no`) USING BTREE,
  KEY `idx_loan_tx_sync_status` (`sync_status`) USING BTREE,
  KEY `idx_loan_transactions_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_loan_tx_installment_id` FOREIGN KEY (`installment_id`) REFERENCES `loan_installments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_loan_tx_loan_id` FOREIGN KEY (`loan_id`) REFERENCES `loan_accounts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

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
  `KODE_PEKERJAAN` char(10) NOT NULL,
  `DESKRIPSI_PEKERJAAN` char(30) DEFAULT NULL,
  PRIMARY KEY (`KODE_PEKERJAAN`)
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
  `kode_wilayah` varchar(13) DEFAULT NULL,
  `kode_pos` int DEFAULT NULL,
  `provinsi` varchar(27) DEFAULT NULL,
  `kota` varchar(43) DEFAULT NULL,
  `kecamatan` varchar(32) DEFAULT NULL,
  `kelurahan` varchar(38) DEFAULT NULL,
  `dati_provinsi_dassa` varchar(255) DEFAULT NULL,
  `dati_kota_dassa` varchar(255) DEFAULT NULL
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

/*Table structure for table `message_broker_logs` */

DROP TABLE IF EXISTS `message_broker_logs`;

CREATE TABLE `message_broker_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `correlation_id` varchar(64) DEFAULT NULL,
  `message_id` varchar(128) DEFAULT NULL,
  `exchange` varchar(128) NOT NULL,
  `routing_key` varchar(128) NOT NULL,
  `queue` varchar(128) DEFAULT NULL,
  `event_type` varchar(128) DEFAULT NULL,
  `status` enum('PUBLISHED','CONSUMED','RETRY','DLQ','ERROR') NOT NULL,
  `attempt` int unsigned DEFAULT '0',
  `error_code` varchar(64) DEFAULT NULL,
  `error_message` text,
  `payload_size` int unsigned DEFAULT NULL,
  `headers` json DEFAULT NULL,
  `published_at` timestamp NULL DEFAULT NULL,
  `consumed_at` timestamp NULL DEFAULT NULL,
  `duration_ms` int unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_correlation_id` (`correlation_id`),
  KEY `idx_status` (`status`),
  KEY `idx_exchange_routing` (`exchange`,`routing_key`)
) ENGINE=InnoDB AUTO_INCREMENT=189 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Table structure for table `mutation_outbox` */

DROP TABLE IF EXISTS `mutation_outbox`;

CREATE TABLE `mutation_outbox` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` json NOT NULL,
  `destination` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` int DEFAULT '0',
  `next_try_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'READY',
  `error_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` datetime DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_mutation_outbox_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_mutation_outbox_status` (`status`) USING BTREE,
  KEY `idx_mutation_outbox_next_try_at` (`next_try_at`) USING BTREE,
  CONSTRAINT `fk_mutation_outbox_refid_requests_refid` FOREIGN KEY (`ref_no`) REFERENCES `requests` (`ref_no`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `mutation_requests` */

DROP TABLE IF EXISTS `mutation_requests`;

CREATE TABLE `mutation_requests` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `request_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `customer_account_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` datetime DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_mutation_requests_ref_no` (`ref_no`) USING BTREE,
  KEY `fk_mut_req_request_id` (`request_id`) USING BTREE,
  KEY `idx_mutation_requests_customer_id` (`customer_id`) USING BTREE,
  KEY `idx_mutation_requests_customer_account_id` (`customer_account_id`) USING BTREE,
  KEY `idx_mutation_requests_status` (`status`) USING BTREE,
  CONSTRAINT `fk_mut_req_customer_account` FOREIGN KEY (`customer_account_id`) REFERENCES `customer_accounts` (`id`),
  CONSTRAINT `fk_mut_req_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_mut_req_request_id` FOREIGN KEY (`request_id`) REFERENCES `requests` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `notification_deliveries` */

DROP TABLE IF EXISTS `notification_deliveries`;

CREATE TABLE `notification_deliveries` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `notification_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_account_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `push_token_id` bigint DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'READY',
  `error_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `sent_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `fk_notif_deliv_notification` (`notification_id`) USING BTREE,
  KEY `fk_notif_deliv_customer_account` (`customer_account_id`) USING BTREE,
  KEY `fk_notif_deliv_token` (`push_token_id`) USING BTREE,
  CONSTRAINT `fk_notif_deliv_customer_account` FOREIGN KEY (`customer_account_id`) REFERENCES `customer_accounts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_notif_deliv_notification` FOREIGN KEY (`notification_id`) REFERENCES `notifications` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_notif_deliv_token` FOREIGN KEY (`push_token_id`) REFERENCES `push_tokens` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `notification_devices` */

DROP TABLE IF EXISTS `notification_devices`;

CREATE TABLE `notification_devices` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `player_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'OneSignal player ID',
  `user_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'User ID dari sistem',
  `device_type` enum('android','ios','web') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `device_model` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `app_version` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `last_active` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `player_id` (`player_id`) USING BTREE,
  KEY `idx_player_id` (`player_id`) USING BTREE,
  KEY `idx_user_id` (`user_id`) USING BTREE,
  KEY `idx_is_active` (`is_active`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `notification_logs` */

DROP TABLE IF EXISTS `notification_logs`;

CREATE TABLE `notification_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `notification_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'OneSignal notification ID',
  `external_id` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'External reference ID dari sistem lain',
  `player_ids` json DEFAULT NULL COMMENT 'Array of OneSignal player IDs',
  `included_segments` json DEFAULT NULL COMMENT 'Array of segments',
  `filters` json DEFAULT NULL COMMENT 'Advanced filters',
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `reff_no` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '',
  `type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '',
  `icon_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT '',
  `data` json DEFAULT NULL COMMENT 'Additional data payload',
  `status` enum('pending','sent','failed') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `recipients` int DEFAULT '0' COMMENT 'Total recipients',
  `successful` int DEFAULT '0' COMMENT 'Successful deliveries',
  `failed` int DEFAULT '0' COMMENT 'Failed deliveries',
  `error_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `sent_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_notification_id` (`notification_id`) USING BTREE,
  KEY `idx_external_id` (`external_id`) USING BTREE,
  KEY `idx_status` (`status`) USING BTREE,
  KEY `idx_created_at` (`created_at`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `notifications` */

DROP TABLE IF EXISTS `notifications`;

CREATE TABLE `notifications` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `template_code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `channel` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` json NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `otp_settings` */

DROP TABLE IF EXISTS `otp_settings`;

CREATE TABLE `otp_settings` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `otp_length` tinyint NOT NULL DEFAULT '6' COMMENT 'Jumlah digit OTP',
  `otp_expiry_seconds` int NOT NULL DEFAULT '300' COMMENT 'Durasi OTP berlaku dalam detik',
  `max_attempts` tinyint NOT NULL DEFAULT '3' COMMENT 'Batas percobaan OTP',
  `delivery_channel` enum('SMS','EMAIL','PUSH') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'SMS' COMMENT 'Media pengiriman OTP',
  `provider_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Nama provider OTP (Twilio, Infobip, internal)',
  `message_template` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'Kode OTP Anda adalah {OTP}' COMMENT 'Template pesan OTP',
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_otp_settings_customer` (`customer_id`),
  CONSTRAINT `fk_otp_settings_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/*Table structure for table `outbox` */

DROP TABLE IF EXISTS `outbox`;

CREATE TABLE `outbox` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` char(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `module` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` json NOT NULL,
  `destination` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` int DEFAULT '0',
  `next_try_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'READY',
  `error_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` datetime DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_outbox_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_outbox_status` (`status`) USING BTREE,
  KEY `idx_outbox_next_try_at` (`next_try_at`) USING BTREE,
  KEY `idx_outbox_module` (`module`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `push_tokens` */

DROP TABLE IF EXISTS `push_tokens`;

CREATE TABLE `push_tokens` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `device_id` varchar(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `provider` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uniq_provider_token` (`provider`,`token`(255)),
  KEY `idx_push_tokens_device_id` (`device_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `qris_callbacks` */

DROP TABLE IF EXISTS `qris_callbacks`;

CREATE TABLE `qris_callbacks` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `qris_tx_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `received_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `payload` json NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `fk_qris_cb_tx` (`qris_tx_id`) USING BTREE,
  CONSTRAINT `fk_qris_cb_tx` FOREIGN KEY (`qris_tx_id`) REFERENCES `qris_transactions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `qris_merchants` */

DROP TABLE IF EXISTS `qris_merchants`;

CREATE TABLE `qris_merchants` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `merchant_id` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_qris_merchants_customer_id` (`customer_id`) USING BTREE,
  KEY `idx_qris_merchants_status` (`status`) USING BTREE,
  CONSTRAINT `fk_qris_merchants_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `qris_qr` */

DROP TABLE IF EXISTS `qris_qr`;

CREATE TABLE `qris_qr` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `merchant_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `qr_type` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `currency` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'IDR',
  `expires_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `fk_qris_qr_merchant_id` (`merchant_id`) USING BTREE,
  CONSTRAINT `fk_qris_qr_merchant_id` FOREIGN KEY (`merchant_id`) REFERENCES `qris_merchants` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `qris_transactions` */

DROP TABLE IF EXISTS `qris_transactions`;

CREATE TABLE `qris_transactions` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `merchant_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `qr_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cbs_ref_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `acquirer_ref_no` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `currency` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'IDR',
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `paid_at` datetime DEFAULT NULL,
  `settled_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `merchant_id` (`merchant_id`,`acquirer_ref_no`) USING BTREE,
  KEY `fk_qris_tx_requests_ref` (`ref_no`) USING BTREE,
  KEY `fk_qris_tx_qr` (`qr_id`) USING BTREE,
  CONSTRAINT `fk_qris_tx_merchant` FOREIGN KEY (`merchant_id`) REFERENCES `qris_merchants` (`id`),
  CONSTRAINT `fk_qris_tx_qr` FOREIGN KEY (`qr_id`) REFERENCES `qris_qr` (`id`),
  CONSTRAINT `fk_qris_tx_requests_ref` FOREIGN KEY (`ref_no`) REFERENCES `requests` (`ref_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `requests` */

DROP TABLE IF EXISTS `requests`;

CREATE TABLE `requests` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `module` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `short_description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uq_requests_refno` (`ref_no`) USING BTREE,
  KEY `idx_requests_status` (`status`) USING BTREE,
  KEY `idx_requests_module` (`module`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `schema_migrations` */

DROP TABLE IF EXISTS `schema_migrations`;

CREATE TABLE `schema_migrations` (
  `version` bigint NOT NULL,
  `dirty` tinyint(1) NOT NULL,
  PRIMARY KEY (`version`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;

/*Table structure for table `sett_limit_trans` */

DROP TABLE IF EXISTS `sett_limit_trans`;

CREATE TABLE `sett_limit_trans` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `saldo_minimum_default` decimal(20,2) NOT NULL DEFAULT '100000.00',
  `min_transfer` decimal(20,2) NOT NULL DEFAULT '10000.00',
  `limit_per_transaksi` decimal(20,2) NOT NULL DEFAULT '25000000.00',
  `maks_transaksi_harian` decimal(20,2) NOT NULL DEFAULT '100000000.00',
  `is_active` tinyint NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/*Table structure for table `sms_logs` */

DROP TABLE IF EXISTS `sms_logs`;

CREATE TABLE `sms_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `phone_number` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `vendor` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('pending','success','failed','skipped') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `error_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `response_payload` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `idx_sms_phone` (`phone_number`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `sync_events` */

DROP TABLE IF EXISTS `sync_events`;

CREATE TABLE `sync_events` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `direction` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `source_system` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_account_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event_type` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` json NOT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `retry_count` int DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` datetime DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_sync_events_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_sync_events_customer_account_id` (`customer_account_id`) USING BTREE,
  KEY `idx_syncevents_direction` (`direction`) USING BTREE,
  KEY `idx_syncevents_status` (`status`) USING BTREE,
  KEY `idx_syncevents_event_type` (`event_type`) USING BTREE,
  KEY `idx_sync_events_created_at` (`created_at`) USING BTREE,
  CONSTRAINT `fk_syncev_customer_account` FOREIGN KEY (`customer_account_id`) REFERENCES `customer_accounts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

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

/*Table structure for table `transfer_outbox` */

DROP TABLE IF EXISTS `transfer_outbox`;

CREATE TABLE `transfer_outbox` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` json NOT NULL,
  `destination` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` int DEFAULT '0',
  `next_try_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'READY',
  `error_message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` datetime DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_transfer_outbox_ref_no` (`ref_no`) USING BTREE,
  KEY `idx_transfer_outbox_status` (`status`) USING BTREE,
  KEY `idx_transfer_outbox_next_try_at` (`next_try_at`) USING BTREE,
  CONSTRAINT `fk_transfer_outbox_refid_requests_refid` FOREIGN KEY (`ref_no`) REFERENCES `requests` (`ref_no`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `transfer_requests` */

DROP TABLE IF EXISTS `transfer_requests`;

CREATE TABLE `transfer_requests` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `request_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ref_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `customer_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `source_customer_account_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `destination_account_no` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `transfer_type` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `network_type` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `source_channel` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'MBANK, ATM, TELLER, IBANK, SYSTEM',
  `cbs_payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `cbs_call_back` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `amount` decimal(20,2) NOT NULL,
  `status` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'PENDING',
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `processed_at` datetime DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `idx_transfer_requests_ref_no` (`ref_no`) USING BTREE,
  KEY `fk_trf_req_request_id` (`request_id`) USING BTREE,
  KEY `idx_transfer_requests_customer_id` (`customer_id`) USING BTREE,
  KEY `idx_transfer_requests_source_customer_account_id` (`source_customer_account_id`) USING BTREE,
  KEY `idx_transfer_requests_status` (`status`) USING BTREE,
  CONSTRAINT `fk_trf_req_customer_id` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_trf_req_request_id` FOREIGN KEY (`request_id`) REFERENCES `requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_trf_req_src_customer_account_id` FOREIGN KEY (`source_customer_account_id`) REFERENCES `customer_accounts` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `users` */

DROP TABLE IF EXISTS `users`;

CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `username` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `user_id` (`user_id`) USING BTREE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

/*Table structure for table `v_all_module_requests` */

DROP TABLE IF EXISTS `v_all_module_requests`;

/*!50001 DROP VIEW IF EXISTS `v_all_module_requests` */;
/*!50001 DROP TABLE IF EXISTS `v_all_module_requests` */;

/*!50001 CREATE TABLE  `v_all_module_requests`(
 `ref_no` char(36) ,
 `module` varchar(50) ,
 `customer_id` char(36) ,
 `user_id` binary(0) ,
 `status` varchar(30) ,
 `created_at` timestamp ,
 `updated_at` datetime ,
 `source_table` varchar(24) 
)*/;

/*View structure for view v_all_module_requests */

/*!50001 DROP TABLE IF EXISTS `v_all_module_requests` */;
/*!50001 DROP VIEW IF EXISTS `v_all_module_requests` */;

/*!50001 CREATE ALGORITHM=UNDEFINED DEFINER=`mobile_banking_staging`@`%` SQL SECURITY INVOKER VIEW `v_all_module_requests` AS select `r`.`ref_no` AS `ref_no`,`r`.`module` AS `module`,NULL AS `customer_id`,NULL AS `user_id`,`r`.`status` AS `status`,`r`.`created_at` AS `created_at`,`r`.`updated_at` AS `updated_at`,'global' AS `source_table` from `requests` `r` union all select `ar`.`request_id` AS `ref_no`,'account_opening' AS `module`,`ar`.`customer_id` AS `customer_id`,NULL AS `user_id`,`ar`.`status` AS `status`,`ar`.`created_at` AS `created_at`,`ar`.`approved_at` AS `approved_at`,'account_opening_requests' AS `account_opening_requests` from `account_opening_requests` `ar` union all select `dr`.`request_id` AS `ref_no`,'deposit' AS `module`,`dr`.`customer_id` AS `customer_id`,NULL AS `user_id`,`dr`.`status` AS `status`,`dr`.`created_at` AS `created_at`,`dr`.`processed_at` AS `processed_at`,'deposit_requests' AS `deposit_requests` from `deposit_requests` `dr` union all select `lr`.`request_id` AS `ref_no`,'loan' AS `module`,`lr`.`customer_id` AS `customer_id`,NULL AS `user_id`,`lr`.`status` AS `status`,`lr`.`created_at` AS `created_at`,`lr`.`processed_at` AS `processed_at`,'loan_requests' AS `loan_requests` from `loan_requests` `lr` union all select `tr`.`request_id` AS `ref_no`,'transfer' AS `module`,`tr`.`customer_id` AS `customer_id`,NULL AS `user_id`,`tr`.`status` AS `status`,`tr`.`created_at` AS `created_at`,`tr`.`processed_at` AS `processed_at`,'transfer_requests' AS `transfer_requests` from `transfer_requests` `tr` union all select `mr`.`request_id` AS `ref_no`,'mutation' AS `module`,`mr`.`customer_id` AS `customer_id`,NULL AS `user_id`,`mr`.`status` AS `status`,`mr`.`created_at` AS `created_at`,`mr`.`processed_at` AS `processed_at`,'mutation_requests' AS `mutation_requests` from `mutation_requests` `mr` */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
