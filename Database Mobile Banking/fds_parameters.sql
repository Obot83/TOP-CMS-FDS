-- Jalankan pada database mobile banking (lokal: mobile_banking).
-- Aman dijalankan ulang (IF NOT EXISTS / ON DUPLICATE KEY).
SET NAMES utf8mb4;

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
