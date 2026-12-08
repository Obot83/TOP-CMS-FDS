-- Menyesuaikan fds_alerts dengan fitur Tinjau Alert di CMS.
-- Untuk database yang fds_alerts-nya dibuat sebelum perubahan ini.
-- Jalankan SEKALI saja (ADD COLUMN gagal jika review_note sudah ada).
ALTER TABLE `fds_alerts`
  MODIFY `status` enum('OPEN','REVIEWED','RESOLVED','FALSE_POSITIVE','CLOSED') NOT NULL DEFAULT 'OPEN',
  ADD COLUMN `review_note` text AFTER `status`;
