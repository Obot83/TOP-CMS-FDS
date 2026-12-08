import re

with open("generate_prd.py", "r", encoding="utf-8") as f:
    content = f.read()

# Flow text for CMS (to be appended inside build_section_5)
cms_flow_code = '''
    add_heading_2(doc, "5.8 Diagram & Alur Proses Bisnis Modul CMS Backoffice")
    add_p(doc, "Berikut dijabarkan secara rinci alur proses bisnis (workflows) dari setiap sub-modul operasional CMS Backoffice:")
    
    # 5.8.1
    add_heading_3(doc, "5.8.1 Alur Proses: Autentikasi Staf & Manajemen Sesi (CMS-AUTH)")
    add_bullet(doc, "Staf backoffice membuka peramban web pada URL resmi https://cms.danagung.co.id/login.", "Langkah 1 (Akses Portal): ")
    add_bullet(doc, "Staf memasukkan kombinasi username dan password resmi. Frontend mengirimkan request POST /api/cms/auth/login.", "Langkah 2 (Pengiriman Kredensial): ")
    add_bullet(doc, "Backend memeriksa kredensial pada basis data gateway_db.users dan memvalidasi hash menggunakan bcrypt.", "Langkah 3 (Verifikasi Kredensial): ")
    add_bullet(doc, "Jika valid: Backend menerbitkan JSON Web Token (JWT) dengan masa berlaku 8 jam, menyematkan role pengguna, dan menyimpannya dalam HTTP-only secure cookie.", "Langkah 4 (Penerbitan Sesi JWT): ")
    add_bullet(doc, "Frontend memeriksa role pengguna dan mengarahkan tampilan ke dasbor sesuai hak akses matriks RBAC.", "Langkah 5 (Otorisasi Navigasi): ")
    add_bullet(doc, "Sistem memantau interaksi pengguna; apabila terjadi masa menganggur (idle) selama 15 menit, sistem otomatis memutus sesi dan menghapus cookie demi keamanan.", "Langkah 6 (Auto-Logout Sesi Idle): ")
    
    cms_auth_flow_tbl = [
        ["1. Akses Login", "Staf Backoffice", "Mengisi form login username & password", "Frontend CMS"],
        ["2. Validasi Kredensial", "Backend API (Go)", "Verifikasi password hash bcrypt di DB Gateway", "Database Gateway"],
        ["3. Pembuatan Sesi", "Backend API (Go)", "Menerbitkan JWT token & set cookie HttpOnly", "Browser Staf"],
        ["4. Otorisasi Menu", "Frontend CMS", "Membatasi menu aktif berdasarkan role RBAC", "Sidebar UI"],
        ["5. Proteksi Sesi", "Sistem CMS", "Menghapus cookie jika idle > 15 menit", "Layar Login"]
    ]
    create_table(doc, ["Tahapan Alur", "Penanggung Jawab", "Aktivitas Sistem", "Keluaran / Dampak"], cms_auth_flow_tbl, [1.4, 1.5, 2.3, 1.3], ["left", "left", "left", "left"])
    
    # 5.8.2
    add_heading_3(doc, "5.8.2 Alur Proses: Manajemen Banner Promosi (CMS-BNR)")
    add_bullet(doc, "Marketing Admin membuka menu 'Banner & Promo' dan menekan tombol 'Tambah Banner'.", "Langkah 1 (Inisiasi): ")
    add_bullet(doc, "Admin mengunggah berkas gambar beresolusi 16:9 (< 2 MB). Frontend memanggil endpoint POST /api/cms/banners/upload, backend menyimpan berkas di storage server dan mengembalikan URL gambar.", "Langkah 2 (Upload Gambar): ")
    add_bullet(doc, "Admin melengkapi metadata: Judul promo, deskripsi ringkas, jenis aksi (NONE, EXTERNAL_URL, atau DEEP_LINK), target link/route, jadwal mulai & selesai, serta nomor urut prioritas.", "Langkah 3 (Input Metadata): ")
    add_bullet(doc, "Admin menekan tombol 'Simpan'. Data tersimpan ke tabel 'cms_banners' di basis data mobile_banking.", "Langkah 4 (Penyimpanan): ")
    add_bullet(doc, "Aplikasi mobile memanggil endpoint publik GET /api/v1/cms/banners setiap kali dibuka atau di-refresh oleh nasabah.", "Langkah 5 (Permintaan Mobile): ")
    add_bullet(doc, "Backend menyaring banner: WHERE is_active=1 AND (start_time IS NULL OR start_time <= NOW()) AND (end_time IS NULL OR end_time >= NOW()) ORDER BY priority ASC.", "Langkah 6 (Penyaringan Jadwal): ")
    add_bullet(doc, "Aplikasi mobile me-render spanduk promosi di carousel beranda. Saat nasabah mengetuk banner, aplikasi mengeksekusi routing internal (Deep Link) atau membuka browser eksternal.", "Langkah 7 (Interaksi Nasabah): ")
    
    cms_bnr_flow_tbl = [
        ["1. Pengunggahan Aset", "Marketing Admin", "Upload gambar spanduk 16:9 format WebP/JPG/PNG", "URL Media Server"],
        ["2. Form Konfigurasi", "Marketing Admin", "Atur judul, deep link rute, jadwal tayang, prioritas", "Form Validated"],
        ["3. Penyimpanan Data", "Backend API", "Insert record baru ke tabel cms_banners", "Database Updated"],
        ["4. Polling Mobile App", "Mobile Client", "Request banner aktif via GET /api/v1/cms/banners", "JSON Payload"],
        ["5. Tampilan Carousel", "Mobile Client", "Menampilkan spanduk promosi aktif sesuai prioritas", "Layar Beranda"]
    ]
    create_table(doc, ["Tahapan Alur", "Aktor / Komponen", "Aktivitas Fungsional", "Hasil / Status"], cms_bnr_flow_tbl, [1.4, 1.5, 2.3, 1.3], ["left", "left", "left", "left"])

    # 5.8.3
    add_heading_3(doc, "5.8.3 Alur Proses: Syarat & Ketentuan serta Kebijakan Privasi PDP (CMS-TRM)")
    add_bullet(doc, "Petugas Legal/Compliance memilih dokumen hukum yang akan direvisi dari daftar tabel dokumen T&C.", "Langkah 1 (Seleksi Dokumen): ")
    add_bullet(doc, "Petugas menyunting isi klausul menggunakan visual WYSIWYG editor (Rich Text), menentukan kategori dokumen, nomor versi rilis (e.g. 1.2), dan tanggal efektif berlakunya dokumen.", "Langkah 2 (Penyuntingan WYSIWYG): ")
    add_bullet(doc, "Petugas menekan 'Simpan Dokumen'. Frontend mengirimkan request PUT /api/cms/terms/:id.", "Langkah 3 (Pengiriman Perubahan): ")
    add_bullet(doc, "Backend memperbarui tabel 'cms_terms_policies' dan secara atomik menyisipkan snapshot teks lengkap ke tabel 'cms_terms_policy_versions' untuk arsip riwayat audit OJK.", "Langkah 4 (Snapshot Audit): ")
    add_bullet(doc, "Nasabah pada aplikasi mobile yang membuka WebView dokumen hukum menerima versi teraktual secara langsung melalui GET /api/v1/cms/terms/:slug.", "Langkah 5 (Konsumsi Mobile): ")

    # 5.8.4
    add_heading_3(doc, "5.8.4 Alur Proses: Dynamic Menu Layout & Server-Driven UI (CMS-MNU)")
    add_bullet(doc, "Admin membuka antarmuka manajemen 'Menu Layout'.", "Langkah 1 (Akses Menu): ")
    add_bullet(doc, "Admin dapat menambah atau mengedit item menu: menentukan judul, kode internal (e.g. QRIS, TRANSFER), memilih ikon perbankan, menyematkan rute screen mobile, memasang badge teks (e.g. 'HOT', 'BARU') dan warna latar hex.", "Langkah 2 (Kustomisasi UI): ")
    add_bullet(doc, "Admin menyetel nomor urut prioritas (1, 2, 3...) dan toggle visibilitas ('Tampil' / 'Sembunyi').", "Langkah 3 (Prioritas & Visibilitas): ")
    add_bullet(doc, "Admin menekan Simpan. Data di tabel 'cms_menu_layouts' diperbarui secara instan.", "Langkah 4 (Commit Database): ")
    add_bullet(doc, "Saat aplikasi mobile nasabah aktif, mobile memanggil GET /api/v1/cms/menus dan me-render tata letak menu grid di beranda secara dinamis tanpa perlu rilis ulang APK.", "Langkah 5 (Rendering Dinamis): ")

    # 5.8.5
    add_heading_3(doc, "5.8.5 Alur Proses: Pengajuan & Persetujuan Pindah Perangkat (CMS-DEV)")
    add_bullet(doc, "Nasabah mengganti ponsel fisik dan melakukan upaya login di aplikasi TOP Mobile Banking pada ponsel baru.", "Langkah 1 (Deteksi Device Baru): ")
    add_bullet(doc, "Backend membandingkan X-Device-ID ponsel baru dengan data pada tabel 'account_devices'. Karena ID belum terdaftar, login dibatasi dan sistem menerbitkan event migrasi 'DEVICE_CHANGE_REQUEST'.", "Langkah 2 (Penerbitan Permohonan): ")
    add_bullet(doc, "Pengajuan muncul pada antrean dasbor CMS menu 'Pindah Perangkat' dengan status PENDING.", "Langkah 3 (Antrean Backoffice): ")
    add_bullet(doc, "Petugas Customer Service (CS) menerima panggilan verifikasi dari nasabah dan melakukan uji keaslian identitas (pencocokan data NIK, nama ibu kandung, dan nomor HP aktif).", "Langkah 4 (Verifikasi Identitas CS): ")
    add_bullet(doc, "Setelah terbukti sah, CS menekan tombol 'Setujui' (Approve) pada baris permohonan di CMS.", "Langkah 5 (Eksekusi Approval): ")
    add_bullet(doc, "Backend Go menonaktifkan device_id lama (is_active=0) dan mendaftarkan device_id baru sebagai perangkat aktif (is_active=1) pada tabel 'account_devices'.", "Langkah 6 (Migrasi Basis Data): ")
    add_bullet(doc, "Nasabah menerima konfirmasi SMS/WA dan dapat login dengan sukses pada perangkat ponsel barunya.", "Langkah 7 (Selesai): ")
'''

# Flow text for FDS (to be appended inside build_section_6)
fds_flow_code = '''
    add_heading_2(doc, "6.7 Diagram & Alur Proses Deteksi & Mitigasi Fraud (FDS)")
    add_p(doc, "Berikut dijabarkan secara rinci alur proses operasional dan logika intersepsi mesin Fraud Detection System (FDS):")
    
    # 6.7.1
    add_heading_3(doc, "6.7.1 Alur Proses: Intersepsi Transaksi Finansial Real-Time (Synchronous Gatekeeper)")
    add_bullet(doc, "Nasabah mengonfirmasi transaksi finansial (Transfer Dana, QRIS, atau Bayar Tagihan) pada aplikasi mobile.", "Langkah 1 (Inisiasi Transaksi): ")
    add_bullet(doc, "Aplikasi mobile mengirimkan request payload ke backend API dengan menyertakan header keamanan: X-Device-ID, X-Geo-Lat, dan X-Geo-Long.", "Langkah 2 (Pengiriman Header): ")
    add_bullet(doc, "Request dicegat oleh FDS Middleware (DetectAnomaly). Sistem memvalidasi apakah X-Device-ID terdaftar dan aktif di tabel 'account_devices'. Jika tidak terdaftar, request ditolak dan sistem mencatat alert 'UNKNOWN_DEVICE'.", "Langkah 3 (Verifikasi Perangkat): ")
    add_bullet(doc, "Sistem memeriksa apakah ID nasabah terdaftar pada tabel 'account_blocked'. Jika akun terblokir, request langsung ditolak seketika (HTTP 403 Forbidden).", "Langkah 4 (Cek Pemblokiran Akun): ")
    add_bullet(doc, "Sistem menguji aturan jam transaksi anomali (Rule B3 / FDS009): jika transaksi dana keluar dilakukan antara pukul 21.00 - 08.00 WIB dan bernominal mencurigakan, transaksi ditolak dan alert FDS diterbitkan.", "Langkah 5 (Uji Jam Operasional): ")
    add_bullet(doc, "Sistem menguji batasan limit nominal: jika nominal tunggal > Rp 5.000.000 (Rule B9) atau akumulasi harian melampaui Rp 25.000.000 (Rule B10), transaksi ditolak.", "Langkah 6 (Uji Limit Nominal): ")
    add_bullet(doc, "Sistem mencocokkan rekening penerima dengan tabel Daftar Hitam (Rule B14). Jika tujuan terindikasi fraud, transaksi dibatalkan dan akun nasabah dibekukan.", "Langkah 7 (Cek Blacklist): ")
    add_bullet(doc, "Jika seluruh pengujian hard-rule dinyatakan aman, transaksi diteruskan ke Core Banking System (CBS) untuk pendebetan rekening, dan bukti transaksi sukses dikembalikan ke mobile app.", "Langkah 8 (Eksekusi CBS): ")
    
    fds_pre_tx_tbl = [
        ["1. Submit Transaksi", "Nasabah / Mobile App", "Kirim request transaksi beserta header GPS & Device ID", "API Gateway"],
        ["2. Cek Device Terdaftar", "FDS Middleware", "Validasi kecocokan ID perangkat pada tabel account_devices", "Lolos / Reject Alert"],
        ["3. Cek Status Akun", "FDS Middleware", "Pemeriksaan apakah akun masuk tabel account_blocked", "Lolos / HTTP 403"],
        ["4. Evaluasi Hard Limits", "FDS Rules Engine", "Uji limit nominal Rp 5 Juta & akumulasi harian Rp 25 Juta", "Lolos / HTTP 422"],
        ["5. Eksekusi Pembukuan", "Core Banking (CBS)", "Pendebetan saldo dan pencatatan mutasi transaksi nasabah", "Transaksi Berhasil"]
    ]
    create_table(doc, ["Tahapan Evaluasi", "Komponen Sistem", "Pemeriksaan Keamanan FDS", "Hasil / Tindakan"], fds_pre_tx_tbl, [1.5, 1.4, 2.3, 1.3], ["left", "left", "left", "left"])

    # 6.7.2
    add_heading_3(doc, "6.7.2 Alur Proses: Deteksi Anomali Perilaku Asinkron & Penerbitan Alert")
    add_bullet(doc, "Setelah data transaksi masuk ke basis data, background worker FDS mengevaluasi indikator perilaku anomali nasabah.", "Langkah 1 (Analisis Latar Belakang): ")
    add_bullet(doc, "Pemeriksaan Lonjakan Frekuensi (Burst Spike - Rule B7): Menghitung jumlah transaksi dalam selang 3 menit. Jika transaksi > 5 kali berturut-turut, sistem menandai anomali frekuensi tinggi.", "Langkah 2 (Uji Burst Spike): ")
    add_bullet(doc, "Pemeriksaan Pemecahan Transaksi (Structuring - Rule B6): Meneliti apakah ada transaksi berulang mendekati limit ke tujuan yang sama dalam < 30 menit.", "Langkah 3 (Uji Structuring): ")
    add_bullet(doc, "Pemeriksaan Kecepatan Fisik (Impossible Travel / Geo-velocity - Rule B8 / FDS004): Menghitung jarak geografis koordinat GPS transaksi terakhir vs saat ini dengan Haversine Formula. Jika kecepatan > 800 km/jam, ditandai anomali lokasi.", "Langkah 4 (Uji Geo-Velocity): ")
    add_bullet(doc, "Pemeriksaan Nominal Tak Wajar (Unusual Amount - FDS003): Membandingkan nominal transaksi dengan rata-rata historis 30 hari. Jika > 2x rata-rata, sistem menandai anomali nominal.", "Langkah 5 (Uji Deviasi Profiling): ")
    add_bullet(doc, "Bila terdeteksi indikasi anomali, sistem mengeksekusi RecordAlert() dan menyisipkan tiket insiden ke tabel 'fds_alerts' dengan status 'OPEN' dan severity 'LOW' / 'MEDIUM' / 'HIGH' / 'CRITICAL'.", "Langkah 6 (Penerbitan Alert): ")

    # 6.7.3
    add_heading_3(doc, "6.7.3 Alur Proses: Ambang Batas Akumulatif & Pemblokiran Akun Otomatis (Auto-Lock)")
    add_bullet(doc, "Setiap kali record alert berstatus 'OPEN' diterbitkan untuk seorang nasabah, fungsi CheckThreshold() dipanggil secara otomatis.", "Langkah 1 (Pemicu Evaluasi): ")
    add_bullet(doc, "Fungsi menghitung jumlah alert: SELECT COUNT(*) FROM fds_alerts WHERE customer_id=? AND status='OPEN' AND created_at >= NOW() - INTERVAL 1 HOUR.", "Langkah 2 (Hitung Akumulasi 1 Jam): ")
    add_bullet(doc, "Sistem menguji ambang batas toleransi: Jika jumlah alert >= 5, sistem memicu mekanisme auto-lock.", "Langkah 3 (Pengujian Threshold): ")
    add_bullet(doc, "Sistem melakukan INSERT ke tabel 'account_blocked' dengan alasan 'FDS: too many suspicious events' dan timestamp pembekuan.", "Langkah 4 (Pencatatan Blokir): ")
    add_bullet(doc, "Sistem mencabut sesi aktif JWT nasabah dan menolak seluruh transaksi lanjutan dengan pesan HTTP 403 Forbidden.", "Langkah 5 (Pencabutan Akses): ")
    add_bullet(doc, "Notifikasi darurat otomatis dikirimkan ke nasabah (via SMS/WhatsApp) dan tiket insiden prioritas CRITICAL disematkan pada antrean analis fraud.", "Langkah 6 (Pemberitahuan Darurat): ")

    # 6.7.4
    add_heading_3(doc, "6.7.4 Alur Proses: Investigasi & Penyelesaian Kasus Alert oleh Fraud Analyst")
    add_bullet(doc, "Analis risiko dan fraud memantau antrean alert pada CMS menu 'Fraud Detection System' Tab 'Alert'.", "Langkah 1 (Monitoring Dasbor): ")
    add_bullet(doc, "Analis memfilter daftar berdasarkan status 'OPEN' dan memilih alert berprioritas tinggi (CRITICAL atau HIGH).", "Langkah 2 (Seleksi Tiket): ")
    add_bullet(doc, "Analis menekan tombol 'Tinjau' untuk membuka modal penanganan kasus yang menampilkan detail: ID Nasabah, Tipe Alert, Keparahan, IP Address, Device ID, dan Deskripsi Anomali.", "Langkah 3 (Telaah Bukti Kasus): ")
    add_bullet(doc, "Analis melakukan investigasi silang: memeriksa mutasi rekening di Core Banking dan menghubungi nasabah terdaftar untuk konfirmasi transaksi.", "Langkah 4 (Konfirmasi Nasabah): ")
    add_bullet(doc, "Analis menentukan status akhir penanganan kasus: 'RESOLVED' jika transaksi terbukti sah dilakukan nasabah; 'FALSE_POSITIVE' jika gangguan teknis; atau 'ESCALATED' jika terbukti skimming/kejahatan siber terorganisir.", "Langkah 5 (Penetapan Status): ")
    add_bullet(doc, "Analis mengetikkan catatan hasil telaah pada field 'Catatan Review' dan menekan tombol 'Simpan Review' (PUT /api/cms/fds/alerts/:id/review).", "Langkah 6 (Submit Resolusi): ")
    add_bullet(doc, "Sistem memperbarui status alert menjadi RESOLVED, merekam username analis dan timestamp telaah, serta mengarsipkan kasus pada log audit bank.", "Langkah 7 (Penutupan Tiket): ")

    # 6.7.5
    add_heading_3(doc, "6.7.5 Alur Proses: Pembaruan Parameter & Aturan Deteksi FDS secara Dinamis")
    add_bullet(doc, "Super Admin atau Lead Fraud Analyst membuka Tab 'Konfigurasi Parameter' atau Tab 'List Parameter' di CMS.", "Langkah 1 (Akses Parameter): ")
    add_bullet(doc, "Admin memilih parameter yang akan disesuaikan (misal: FDS001 ambang batas login gagal diubah dari 5 menjadi 3 kali, atau menonaktifkan aturan jam malam B3).", "Langkah 2 (Pemilihan Parameter): ")
    add_bullet(doc, "Admin mengklik tombol 'Edit', mengubah nilai ambang batas pada modal form, dan menekan 'Simpan'.", "Langkah 3 (Pembaruan Nilai): ")
    add_bullet(doc, "Frontend mengirimkan request PUT /api/cms/fds/parameter-configs/:id atau PUT /api/cms/fds/parameters/:id.", "Langkah 4 (Update Database): ")
    add_bullet(doc, "Backend memvalidasi tipe data, menyimpan nilai baru beserta username pengubah (updated_by), dan mengaplikasikan perubahan secara langsung pada evaluasi transaksi berikutnya tanpa memerlukan restart aplikasi.", "Langkah 5 (Aktivasi Real-time): ")

    # 6.7.6
    add_heading_3(doc, "6.7.6 Alur Proses: Pemulihan & Pembukaan Blokir Akun Nasabah (Unblock Account)")
    add_bullet(doc, "Nasabah yang akunnya terblokir mendatangi kantor cabang BPR Danagung terdekat atau menghubungi layanan Customer Service resmi.", "Langkah 1 (Pengaduan Nasabah): ")
    add_bullet(doc, "Petugas CS melakukan verifikasi luring/daring ketat (e-KTP fisik, pencocokan biometrik wajah, nomor rekening, dan mutasi saldo terakhir).", "Langkah 2 (Verifikasi Identitas CS): ")
    add_bullet(doc, "Petugas CS menyusun Berita Acara Verifikasi Pembukaan Blokir Akun dan meneruskannya ke Tim Anti-Fraud / Super Admin.", "Langkah 3 (Penyusunan Berita Acara): ")
    add_bullet(doc, "Pejabat berwenang membuka kunci akun dengan menghapus entri nasabah dari tabel 'account_blocked' serta menutup tiket alert FDS terkait dengan catatan verifikasi resmi.", "Langkah 4 (Eksekusi Pembukaan Kunci): ")
    add_bullet(doc, "Nasabah menerima notifikasi SMS/WA bahwa akun telah dipulihkan dan diwajibkan melakukan penggantian PIN/Password demi keamanan akun sebelum bertransaksi kembali.", "Langkah 5 (Aktivasi Kembali): ")
'''

# Replace inside build_section_5 right before the end
pattern_sec5 = r'(create_table\(doc, \["Kode Kebutuhan", "Nama Fitur", "Spesifikasi Fungsional"\], dev_reqs, \[1\.5, 1\.8, 3\.2\], \["center", "left", "left"\]\)\s*)(def build_section_6)'
replacement_sec5 = r'\1' + cms_flow_code + '\n\n\\2'

new_content = re.sub(pattern_sec5, replacement_sec5, content)

# Replace inside build_section_6 right before def build_section_7
pattern_sec6 = r'(add_bullet\(doc, "Nasabah yang akunnya terblokir.*?Prosedur Pembukaan Blokir \(Unblock Workflow\): "\)\s*)(print\("build_section_5 and build_section_6 ready"\)\s*def build_section_7)'
replacement_sec6 = r'\1' + fds_flow_code + '\n\n\\2'

new_content2 = re.sub(pattern_sec6, replacement_sec6, new_content, flags=re.DOTALL)

with open("generate_prd.py", "w", encoding="utf-8") as f:
    f.write(new_content2)

print("generate_prd.py updated with process flows successfully")
