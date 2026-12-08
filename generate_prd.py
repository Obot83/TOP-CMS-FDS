import os
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn

# ==============================================================================
# COLOR PALETTE & STYLES
# ==============================================================================
HEX_NAVY = "0F2C59"       # Primary Deep Navy (BPR Danagung Theme)
HEX_BLUE = "1E40AF"       # Accent Royal Blue
HEX_SLATE = "334155"      # Secondary Subheadings
HEX_LIGHT_BG = "F8FAFC"   # Alternating row background
HEX_CALLOUT_BG = "F1F5F9" # Light container background
HEX_BORDER = "CBD5E1"     # Crisp subtle border
HEX_RED = "B91C1C"        # Warning / Danger Red
HEX_GREEN = "15803D"      # Success Green
HEX_TEXT_DARK = "0F172A"  # Primary Text
HEX_TEXT_MUTED = "64748B" # Muted Text
HEX_AMBER = "D97706"      # Warning / Alert

COLOR_NAVY = RGBColor(15, 44, 89)
COLOR_BLUE = RGBColor(30, 64, 175)
COLOR_SLATE = RGBColor(51, 65, 85)
COLOR_DARK_TEXT = RGBColor(15, 23, 42)
COLOR_MUTED = RGBColor(100, 116, 139)
COLOR_RED = RGBColor(185, 28, 28)

def create_document():
    doc = docx.Document()
    for section in doc.sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)
        section.different_first_page_header_footer = True
        
        # Configure Header and Footer for subsequent pages
        header = section.header
        hp = header.paragraphs[0]
        hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        hrun = hp.add_run("TOP Mobile Banking (BPR Danagung) — PRD Modul CMS & FDS")
        hrun.font.name = "Calibri"
        hrun.font.size = Pt(8.5)
        hrun.font.color.rgb = COLOR_MUTED
        
        footer = section.footer
        fp = footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.LEFT
        frun1 = fp.add_run("Kerahasiaan Bank — Dokumen Internal BPR Danagung")
        frun1.font.name = "Calibri"
        frun1.font.size = Pt(8.5)
        frun1.font.color.rgb = COLOR_MUTED
    return doc

def set_cell_background(cell, hex_color):
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    cell._tc.get_or_add_tcPr().append(shd)

def set_cell_margins(cell, top=120, bottom=120, left=160, right=160):
    # dxa units: 20 dxa = 1 pt. 120 dxa = 6 pt, 160 dxa = 8 pt
    tcMar = parse_xml(f'''
        <w:tcMar {nsdecls("w")}>
            <w:top w:w="{top}" w:type="dxa"/>
            <w:bottom w:w="{bottom}" w:type="dxa"/>
            <w:left w:w="{left}" w:type="dxa"/>
            <w:right w:w="{right}" w:type="dxa"/>
        </w:tcMar>
    ''')
    cell._tc.get_or_add_tcPr().append(tcMar)

def set_table_borders(table, color="CBD5E1", sz="4", val="single"):
    tblPr = table._tbl.tblPr
    borders = parse_xml(f'''
        <w:tblBorders {nsdecls("w")}>
            <w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>
            <w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>
            <w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>
            <w:insideV w:val="none"/>
            <w:left w:val="none"/>
            <w:right w:val="none"/>
        </w:tblBorders>
    ''')
    tblPr.append(borders)

def add_heading_1(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(18)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = "Calibri"
    run.font.size = Pt(15)
    run.font.bold = True
    run.font.color.rgb = COLOR_NAVY
    return p

def add_heading_2(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = "Calibri"
    run.font.size = Pt(12.5)
    run.font.bold = True
    run.font.color.rgb = COLOR_BLUE
    return p

def add_heading_3(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.keep_with_next = True
    run = p.add_run(text)
    run.font.name = "Calibri"
    run.font.size = Pt(11)
    run.font.bold = True
    run.font.color.rgb = COLOR_SLATE
    return p

def add_p(doc, text, bold=False, italic=False, space_after=4):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.15
    run = p.add_run(text)
    run.font.name = "Calibri"
    run.font.size = Pt(10)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = COLOR_DARK_TEXT
    return p

def add_bullet(doc, text, bold_prefix="", space_after=2):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.15
    if bold_prefix:
        r_bold = p.add_run(bold_prefix)
        r_bold.font.name = "Calibri"
        r_bold.font.size = Pt(10)
        r_bold.font.bold = True
        r_bold.font.color.rgb = COLOR_DARK_TEXT
    r_text = p.add_run(text)
    r_text.font.name = "Calibri"
    r_text.font.size = Pt(10)
    r_text.font.color.rgb = COLOR_DARK_TEXT
    return p

def add_callout(doc, text, title="PERHATIAN KEPATUHAN & REGULASI", callout_type="info"):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    cell.width = Inches(6.5)
    
    border_color = HEX_BLUE if callout_type == "info" else (HEX_RED if callout_type == "warning" else HEX_AMBER)
    bg_color = HEX_CALLOUT_BG if callout_type == "info" else ("FEF2F2" if callout_type == "warning" else "FFFBEB")
    
    set_cell_background(cell, bg_color)
    set_cell_margins(cell, top=140, bottom=140, left=200, right=160)
    
    # Left border thick (24 = 3pt), others none
    borders = parse_xml(f'''
        <w:tcBorders {nsdecls("w")}>
            <w:top w:val="none"/>
            <w:left w:val="single" w:sz="36" w:space="0" w:color="{border_color}"/>
            <w:bottom w:val="none"/>
            <w:right w:val="none"/>
        </w:tcBorders>
    ''')
    cell._tc.get_or_add_tcPr().append(borders)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.15
    
    run_t = p.add_run(f"[{title}]\n")
    run_t.font.name = "Calibri"
    run_t.font.size = Pt(9.5)
    run_t.font.bold = True
    run_t.font.color.rgb = COLOR_BLUE if callout_type == "info" else (COLOR_RED if callout_type == "warning" else RGBColor(180, 83, 9))
    
    run_b = p.add_run(text)
    run_b.font.name = "Calibri"
    run_b.font.size = Pt(9.5)
    run_b.font.color.rgb = COLOR_DARK_TEXT
    
    # Space after table
    p_after = doc.add_paragraph()
    p_after.paragraph_format.space_before = Pt(0)
    p_after.paragraph_format.space_after = Pt(4)

def create_table(doc, headers, data, col_widths=None, alignments=None):
    rows_count = len(data) + 1
    cols_count = len(headers)
    tbl = doc.add_table(rows=rows_count, cols=cols_count)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(tbl, color=HEX_BORDER)
    
    # Header Row
    hdr_row = tbl.rows[0]
    # repeat header across pages
    trPr = hdr_row._tr.get_or_add_trPr()
    trPr.append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))
    trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
    
    for i, title in enumerate(headers):
        cell = hdr_row.cells[i]
        set_cell_background(cell, HEX_NAVY)
        set_cell_margins(cell, top=120, bottom=120, left=140, right=140)
        p = cell.paragraphs[0]
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.05
        align = WD_ALIGN_PARAGRAPH.CENTER if (alignments and alignments[i] == "center") else (
            WD_ALIGN_PARAGRAPH.RIGHT if (alignments and alignments[i] == "right") else WD_ALIGN_PARAGRAPH.LEFT
        )
        p.alignment = align
        run = p.add_run(title)
        run.font.name = "Calibri"
        run.font.size = Pt(9)
        run.font.bold = True
        run.font.color.rgb = RGBColor(255, 255, 255)
        
    # Data Rows
    for r_idx, row_data in enumerate(data):
        row = tbl.rows[r_idx + 1]
        row_trPr = row._tr.get_or_add_trPr()
        row_trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))
        bg_col = HEX_LIGHT_BG if (r_idx % 2 == 1) else "FFFFFF"
        
        for c_idx, val in enumerate(row_data):
            cell = row.cells[c_idx]
            if bg_col != "FFFFFF":
                set_cell_background(cell, bg_col)
            set_cell_margins(cell, top=100, bottom=100, left=140, right=140)
            p = cell.paragraphs[0]
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.1
            align = WD_ALIGN_PARAGRAPH.CENTER if (alignments and alignments[c_idx] == "center") else (
                WD_ALIGN_PARAGRAPH.RIGHT if (alignments and alignments[c_idx] == "right") else WD_ALIGN_PARAGRAPH.LEFT
            )
            p.alignment = align
            run = p.add_run(str(val))
            run.font.name = "Calibri"
            run.font.size = Pt(8.5)
            run.font.color.rgb = COLOR_DARK_TEXT
            
    # Set Column Widths if provided
    if col_widths and len(col_widths) == cols_count:
        for r in tbl.rows:
            for idx, width in enumerate(col_widths):
                r.cells[idx].width = Inches(width)
                
    p_after = doc.add_paragraph()
    p_after.paragraph_format.space_before = Pt(0)
    p_after.paragraph_format.space_after = Pt(4)
    return tbl

print("Helper functions ready")

def build_cover_page(doc):
    # Top spacing
    p_top = doc.add_paragraph()
    p_top.paragraph_format.space_before = Pt(36)
    p_top.paragraph_format.space_after = Pt(12)
    
    r_inst = p_top.add_run("PT BPR DANAGUNG RAMADANA / HOLDING DANAGUNG\nDIVISI TEKNOLOGI INFORMASI & MANAJEMEN RISIKO")
    r_inst.font.name = "Calibri"
    r_inst.font.size = Pt(11)
    r_inst.font.bold = True
    r_inst.font.color.rgb = COLOR_NAVY
    
    # Title
    p_title = doc.add_paragraph()
    p_title.paragraph_format.space_before = Pt(36)
    p_title.paragraph_format.space_after = Pt(8)
    r_title = p_title.add_run("PRODUCT REQUIREMENTS DOCUMENT (PRD)")
    r_title.font.name = "Calibri"
    r_title.font.size = Pt(24)
    r_title.font.bold = True
    r_title.font.color.rgb = COLOR_NAVY
    
    # Subtitle
    p_sub = doc.add_paragraph()
    p_sub.paragraph_format.space_before = Pt(0)
    p_sub.paragraph_format.space_after = Pt(20)
    r_sub = p_sub.add_run("Modul Content Management System (CMS) & Fraud Detection System (FDS)\nAplikasi TOP Mobile Banking (Versi 1.1)")
    r_sub.font.name = "Calibri"
    r_sub.font.size = Pt(14)
    r_sub.font.bold = True
    r_sub.font.color.rgb = COLOR_BLUE
    
    # Decorative rule / separator
    p_div = doc.add_paragraph()
    p_div.paragraph_format.space_after = Pt(36)
    r_div = p_div.add_run("—" * 48)
    r_div.font.color.rgb = COLOR_MUTED
    
    # Metadata Block
    meta_data = [
        ["Nomor Dokumen", "PRD-TOPMB-CMS-FDS-2026-V2.2"],
        ["Klasifikasi Keamanan", "RAHASIA / INTERNAL BANK (CONFIDENTIAL)"],
        ["Tanggal Efektif Baseline", "24 November 2026"],
        ["Target Rilis Produksi", "Q4 2026 – Q1 2027"],
        ["Pemilik Produk (PO)", "Product Owner Digital Banking BPR Danagung"],
        ["Lead Arsitek & Security", "Lead Backend & Cyber Security Specialist"],
        ["Status Persetujuan", "APPROVED & BASELINED"]
    ]
    meta_tbl = doc.add_table(rows=len(meta_data), cols=2)
    meta_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(meta_tbl, color=HEX_BORDER)
    for r_idx, row in enumerate(meta_data):
        c0 = meta_tbl.rows[r_idx].cells[0]
        c1 = meta_tbl.rows[r_idx].cells[1]
        c0.width = Inches(2.2)
        c1.width = Inches(4.3)
        set_cell_background(c0, HEX_LIGHT_BG)
        set_cell_margins(c0, top=80, bottom=80, left=120, right=120)
        set_cell_margins(c1, top=80, bottom=80, left=120, right=120)
        
        p0 = c0.paragraphs[0]
        p0.paragraph_format.line_spacing = 1.1
        r0 = p0.add_run(row[0])
        r0.font.name = "Calibri"
        r0.font.size = Pt(9)
        r0.font.bold = True
        r0.font.color.rgb = COLOR_DARK_TEXT
        
        p1 = c1.paragraphs[0]
        p1.paragraph_format.line_spacing = 1.1
        r1 = p1.add_run(row[1])
        r1.font.name = "Calibri"
        r1.font.size = Pt(9)
        r1.font.color.rgb = COLOR_DARK_TEXT
        if row[0] == "Status Persetujuan":
            r1.font.bold = True
            r1.font.color.rgb = RGBColor(21, 128, 61)
            
    doc.add_page_break()

print("build_cover_page ready")

def build_section_1(doc):
    add_heading_1(doc, "1. INFORMASI DOKUMEN & KONTROL REVISI")
    
    add_heading_2(doc, "1.1 Lembar Identitas Dokumen")
    add_p(doc, "Dokumen Product Requirements Document (PRD) ini menjabarkan secara komprehensif kebutuhan fungsional, non-fungsional, arsitektur teknis, aturan deteksi fraud, dan tata kelola operasional untuk modul Content Management System (CMS) Backoffice dan Fraud Detection System (FDS) pada ekosistem TOP Mobile Banking PT BPR Danagung.")
    
    identitas_data = [
        ["Judul Dokumen", "Product Requirements Document (PRD) - CMS & FDS TOP Mobile Banking"],
        ["Kode Dokumen", "PRD-TOPMB-CMS-FDS-2026-V2.2"],
        ["Inisiator Proyek", "Divisi Digital Banking & TI BPR Danagung"],
        ["Pemilik Produk", "Product Manager Mobile Banking & Core Financial Services"],
        ["Klasifikasi Akses", "Sangat Rahasia / Internal Terbatas (Confidential Tier-1)"],
        ["Masa Berlaku", "Tahun Anggaran 2026 - 2027 (Ditinjau berkala setiap 6 bulan)"]
    ]
    create_table(doc, ["Atribut", "Keterangan"], identitas_data, [2.2, 4.3], ["left", "left"])
    
    add_heading_2(doc, "1.2 Riwayat Perubahan Dokumen")
    revisi_data = [
        ["1.0", "15 Okt 2026", "Inisiasi awal dokumen spesifikasi CMS Backoffice & dasar API", "Tim Arsitektur Solusi"],
        ["1.1", "25 Okt 2026", "Penambahan modul Banner, Syarat & Ketentuan, dan Menu Layout dinamis", "UI/UX & Frontend Lead"],
        ["2.0", "05 Nov 2026", "Integrasi spesifikasi modul Fraud Detection System (FDS) dan manajemen alert", "Lead Backend & Cyber Security"],
        ["2.1", "17 Nov 2026", "Penambahan katalog parameter FDS (FDS001-FDS010) dan 32 logic rules (A1-F2)", "Fraud Analyst & Risk Team"],
        ["2.2", "24 Nov 2026", "Finalisasi baseline PRD, standarisasi API, audit trail, dan matriks UAT", "Product Owner & IT Steering"]
    ]
    create_table(doc, ["Versi", "Tanggal", "Deskripsi Perubahan", "Penulis / Editor"], revisi_data, [0.6, 1.1, 3.2, 1.6], ["center", "center", "left", "left"])
    
    add_heading_2(doc, "1.3 Matriks Peninjau & Lembar Persetujuan (Sign-Off)")
    add_p(doc, "Dokumen ini telah ditinjau dan disetujui oleh para pemangku kepentingan kunci berikut sebagai acuan resmi perancangan, pengembangan, pengujian, audit kepatuhan, dan operasional produksi:")
    
    signoff_data = [
        ["Head of Digital Banking", "BPR Danagung", "Reviewer & Approver", "Disetujui"],
        ["Lead Solutions Architect", "Engineering", "Technical Sign-Off", "Disetujui"],
        ["Head of IT Security & Ops", "Security / Ops", "Security Baseline Sign-Off", "Disetujui"],
        ["Head of Risk Management", "Risk / Compliance", "FDS Policy Sign-Off", "Disetujui"],
        ["Lead Compliance & Legal", "Legal Division", "Regulatory & PDP Sign-Off", "Disetujui"]
    ]
    create_table(doc, ["Nama / Jabatan", "Unit Kerja", "Peran Evaluasi", "Status"], signoff_data, [1.8, 1.5, 2.0, 1.2], ["left", "left", "left", "center"])


def build_section_2(doc):
    add_heading_1(doc, "2. RINGKASAN EKSEKUTIF & LATAR BELAKANG PROYEK")
    
    add_heading_2(doc, "2.1 Latar Belakang & Visi Produk")
    add_p(doc, "Dalam rangka mengakselerasi transformasi digital perbankan dan memperluas inklusi keuangan bagi nasabah UMKM serta ritel di wilayah operasional BPR Danagung, aplikasi TOP Mobile Banking diluncurkan sebagai kanal layanan perbankan digital 24/7. Transformasi ini memerlukan infrastruktur pendukung di sisi operasional internal yang tangguh, adaptif, dan aman.")
    add_p(doc, "Dua komponen paling fundamental yang menopang keberlangsungan dan kepatuhan operasional aplikasi mobile ini adalah:")
    add_bullet(doc, "Sebagai pusat kendali operasional digital (Backoffice) yang memungkinkan tim bisnis, pemasaran, dan operasional mengelola konten dinamis (spanduk promosi, pengumuman darurat, syarat & ketentuan kepatuhan PDP, dan struktur menu) secara instan tanpa perlu merilis ulang binary aplikasi ke toko aplikasi (Google Play Store).", "Content Management System (CMS): ")
    add_bullet(doc, "Sebagai lapisan pertahanan cerdas real-time (Defense-in-Depth) yang memantau, mendeteksi, mencegah, dan memitigasi anomali transaksi perbankan serta indikasi pengambilalihan akun (Account Takeover), kejahatan siber, transaksi penipuan, pencucian uang, dan serangan otomatis.", "Fraud Detection System (FDS): ")
    
    add_heading_2(doc, "2.2 Landasan Regulasi & Kepatuhan")
    add_p(doc, "Pengembangan modul CMS dan FDS dirancang dengan kepatuhan penuh terhadap standar regulasi otoritas keuangan perbankan di Indonesia:")
    add_bullet(doc, "Mewajibkan BPR memiliki strategi anti-fraud yang mencakup 4 pilar utama: Pencegahan, Deteksi, Investigasi/Pelaporan/Sanksi, serta Pemantauan/Evaluasi.", "POJK No. 75/POJK.03/2016 (Penerapan Strategi Anti Fraud bagi BPR): ")
    add_bullet(doc, "Mengatur tata kelola penyelenggaraan TI pada BPR, termasuk pengelolaan hak akses (least privilege), pengamanan saluran perbankan elektronik, perlindungan data sensitif, dan log audit yang tidak dapat dimanipulasi.", "SEOJK No. 29/SEOJK.03/2022 (Penerapan MRTI pada BPR): ")
    add_bullet(doc, "Mengatur kewajiban bank sebagai Pengendali Data Pribadi untuk mencatat persetujuan klausul privasi (consent), memberikan transparansi klausul syarat ketentuan, serta melindungi data nasabah dari akses tidak sah.", "Undang-Undang No. 27 Tahun 2022 (Pelindungan Data Pribadi / UU PDP): ")
    add_bullet(doc, "Standar interkoneksi pembayaran digital dan QRIS yang mewajibkan penerapan limit transaksi, validasi ganda, dan pemantauan anomali lalu lintas data perbankan.", "Standar Nasional Open API Pembayaran (SNAP) Bank Indonesia: ")
    
    add_callout(doc, "Seluruh parameter FDS, pemblokiran akun, serta riwayat perubahan konten CMS wajib tercatat dalam log audit persisten dengan jangka waktu retensi minimal 5 (lima) tahun untuk keperluan pemeriksaan berkala OJK, auditor independen, dan investigasi forensik kejahatan finansial.", "MANDATORI KEPATUHAN AUDIT", "warning")
    
    add_heading_2(doc, "2.3 Sasaran Strategis Bisnis & KPI")
    kpi_data = [
        ["Pencegahan Kerugian Fraud", "Menekan angka kerugian finansial akibat transaksi fraud / pengambilalihan akun nasabah hingga 0 (Zero Loss).", "Tingkat kerugian fraud Rp 0 per tahun"],
        ["Efisiensi Operasional Pemasaran", "Mempercepat waktu tayang promosi produk tabungan, deposito, dan kredit tanpa ketergantungan deployment mobile app.", "Waktu rilis kampanye < 5 menit"],
        ["SLA Respon & Deteksi FDS", "Mengevaluasi transaksi nasabah secara sinkron tanpa menimbulkan lag atau gangguan pengalaman pengguna.", "Latensi intersepsi FDS < 50 milidetik"],
        ["Visibilitas & Resolusi Alert", "Menyediakan dasbor penanganan alert fraud bagi analis risiko dengan alur status yang terstandarisasi.", "Resolusi alert berisiko tinggi < 15 menit"],
        ["Kepatuhan Dokumen Hukum", "Menyediakan riwayat versi Syarat & Ketentuan serta kebijakan privasi PDP dengan pelacakan efektifitas tanggal.", "100% kepatuhan audit regulasi OJK & PDP"]
    ]
    create_table(doc, ["Objektif Strategis", "Deskripsi Rinci Sasaran", "Key Performance Indicator (KPI)"], kpi_data, [1.8, 3.2, 1.5], ["left", "left", "left"])
    
    add_heading_2(doc, "2.4 Batasan Ruang Lingkup (Scope Matrix)")
    scope_data = [
        ["Modul Autentikasi CMS", "Login multi-role, JWT cookie session, password bcrypt, rate limiting, session timeout.", "Single Sign-On (SSO) pihak ketiga (Google/LDAP Korporat)."],
        ["Modul Banner Promosi", "Manajemen banner promo, penjadwalan tayang, deep-link routing mobile, upload gambar.", "Editor desain grafis in-app (gambar disiapkan terpisah)."],
        ["Modul S&K dan Kebijakan", "Rich Text WYSIWYG editor, version history, slug identifikasi, tanggal efektif.", "Tanda tangan digital tersertifikasi (e-Sign Privy/Peruri)."],
        ["Modul Menu Layout Dinamis", "Konfigurasi urutan menu, toggle visibilitas, icon selector, badge label & warna.", "Kustomisasi tema warna dinamis per individu nasabah."],
        ["Modul Pindah Perangkat", "Daftar pengajuan migrasi perangkat, approval/reject verifikasi CS, audit device.", "Verifikasi biometrik liveness luring di kantor cabang."],
        ["Modul FDS Rule Engine", "Konfigurasi parameter global (FDS001-FDS010), 32 rule deteksi (A1-F2), pre-check.", "Integrasi Machine Learning scoring eksternal pihak ke-3."],
        ["Modul FDS Alert Monitoring", "Monitoring antrean alert (OPEN/RESOLVED), severity tagging, telaah analis risiko.", "Laporan pelaporan otomatis format XML ke portal OJK."],
        ["Modul Auto-Block Akun", "Pemblokiran akun otomatis bila akumulasi alert >= 5 dalam 1 jam, force logout.", "Penutupan rekening permanen di Core Banking System."]
    ]
    create_table(doc, ["Komponen / Fitur", "Termasuk Dalam Cakupan (In-Scope)", "Di Luar Cakupan (Out-of-Scope)"], scope_data, [1.5, 2.6, 2.4], ["left", "left", "left"])

print("build_section_1 and build_section_2 ready")

def build_section_3(doc):
    add_heading_1(doc, "3. STAKEHOLDER, PERSONA PENGGUNA & MATRIKS HAK AKSES (RBAC)")
    
    add_heading_2(doc, "3.1 Profil Persona Pengguna")
    add_p(doc, "Sistem CMS dan FDS dirancang untuk melayani kebutuhan berbagai peran kerja internal bank dengan batasan wewenang ketat (Principle of Least Privilege):")
    
    personas = [
        ["SUPER_ADMIN", "Administrator Sistem TI", "Mengelola konfigurasi sistem menyeluruh, akun staf backoffice, parameter teknis FDS, struktur menu dinamis, dan meninjau audit trail keamanan."],
        ["MARKETING_ADMIN", "Staf / Manajer Pemasaran", "Membuat, mengedit, menjadwalkan, dan mempublikasikan materi promosi, banner spanduk mobile, program loyalti, dan pop-up pengumuman promosi."],
        ["LEGAL_COMPLIANCE", "Petugas Kepatuhan & Hukum", "Menyusun, memperbarui, mempublikasikan klausul Syarat & Ketentuan hukum, kebijakan perlindungan data pribadi (PDP), serta memantau riwayat versi dokumen."],
        ["FRAUD_ANALYST", "Analis Deteksi Fraud & Risiko", "Memantau dashboard FDS secara berkala, menginvestigasi alert aktivitas anomali nasabah, menyesuaikan threshold parameter FDS, serta memblokir/membuka blokir akun mencurigakan."],
        ["CS_OFFICER", "Customer Service & Operasional", "Menerima pengaduan nasabah, memverifikasi permohonan migrasi / pindah perangkat nasabah, dan mengonfirmasi status keaktifan akun."],
        ["MOBILE_USER", "Nasabah TOP Mobile Banking", "Konsumen akhir yang mengakses aplikasi mobile banking, melihat banner/promo terkurasi, menerima menu dinamis, menyetujui S&K, dan melakukan transaksi keuangan aman."]
    ]
    create_table(doc, ["Kode Peran", "Jabatan Fungsional", "Tanggung Jawab & Kewenangan Utama"], personas, [1.5, 1.8, 3.2], ["center", "left", "left"])
    
    add_heading_2(doc, "3.2 Matriks Hak Akses (Role-Based Access Control / RBAC)")
    add_p(doc, "Tabel berikut mendefinisikan secara eksplisit hak akses (Create, Read, Update, Delete, Approve/Review) untuk setiap modul CMS dan FDS berdasarkan peran pengguna:")
    
    rbac_data = [
        ["Dashboard Utama", "R", "R", "R", "R", "R", "R"],
        ["Banner & Promosi", "C, R, U, D", "C, R, U, D", "R", "R", "R", "R"],
        ["Pengumuman Pop-up", "C, R, U, D", "C, R, U, D", "R", "R", "R", "R"],
        ["Syarat & Ketentuan (T&C)", "C, R, U, D", "R", "C, R, U", "R", "R", "R"],
        ["Menu Layout Dinamis", "C, R, U, D", "R, U (Prioritas)", "R", "R", "R", "R"],
        ["Pindah Perangkat (Device)", "R, U, Approve", "Tidak Ada", "Tidak Ada", "R", "R, Approve", "R"],
        ["FDS: Alert & Kasus", "R, U, Review", "Tidak Ada", "Tidak Ada", "R, U, Review", "R (View Only)", "R"],
        ["FDS: Konfigurasi Parameter", "C, R, U, D", "Tidak Ada", "Tidak Ada", "C, R, U, D", "Tidak Ada", "R"],
        ["FDS: List Aturan & Logika", "C, R, U, D", "Tidak Ada", "Tidak Ada", "C, R, U, D", "Tidak Ada", "R"],
        ["Pusat Bantuan / FAQ", "C, R, U, D", "C, R, U, D", "R", "Tidak Ada", "R", "R"],
        ["Manajemen User Backoffice", "C, R, U, D", "Tidak Ada", "Tidak Ada", "Tidak Ada", "Tidak Ada", "R"],
        ["Audit Logs Keamanan", "R, Export", "Tidak Ada", "Tidak Ada", "R (FDS Logs)", "Tidak Ada", "R, Export"]
    ]
    rbac_headers = ["Modul / Fitur", "Super Admin", "Marketing", "Legal", "Fraud Analyst", "CS Officer", "Auditor"]
    create_table(doc, rbac_headers, rbac_data, [1.8, 0.9, 0.8, 0.8, 0.9, 0.8, 0.7], ["left", "center", "center", "center", "center", "center", "center"])


def build_section_4(doc):
    add_heading_1(doc, "4. ARSITEKTUR SOLUSI & MODEL DATA RELASIONAL")
    
    add_heading_2(doc, "4.1 Arsitektur Solusi & Topologi Sistem")
    add_p(doc, "Ekosistem TOP Mobile Banking dibangun di atas arsitektur berlapis (n-tier modular architecture) yang memisahkan kanal antarmuka nasabah, kanal administrasi internal, lapisan API logika bisnis, dan basis data.")
    
    stack_data = [
        ["Mobile Client", "React Native + Expo SDK 51", "Aplikasi mobile nasabah untuk platform Android & iOS dengan kemampuan biometrik, secure storage, dan network interceptor."],
        ["CMS Backoffice Web", "Next.js 14 (App Router) + TailwindCSS", "Aplikasi web responsif single-page untuk administrator internal bank, memanfaatkan TanStack Query untuk caching data dinamis."],
        ["Backend Core API", "Go (Gin Framework) + sqlx", "Layanan mikro berkinerja tinggi menangani endpoint bisnis publik, endpoint CMS terlindungi, dan middleware intersepsi anomali FDS."],
        ["Basis Data Relasional", "MySQL 8.0 Enterprise (Dual Instance)", "Pemisahan basis data transaksional perbankan (mobile_banking) dan basis data kredensial akses backoffice (gateway_db) untuk keamanan lapis ganda."],
        ["Reverse Proxy & Gateway", "Nginx Engine + SSL Termination", "Menangani SSL/TLS 1.3 offloading, rate-limiting tingkat IP, pencegahan DDoS dasar, serta perutean lalu lintas jaringan."],
        ["Containerization", "Docker & Docker Compose", "Standarisasi lingkungan deployment produksi dan pengembangan berbasis kontainer mandiri."]
    ]
    create_table(doc, ["Komponen Layer", "Teknologi Terpilih", "Deskripsi Fungsional & Peran Sistem"], stack_data, [1.5, 1.8, 3.2], ["left", "left", "left"])
    
    add_heading_2(doc, "4.2 Alur Data & Intersepsi Transaksi FDS")
    add_p(doc, "Mekanisme pengamanan FDS bekerja melalui dua jalur evaluasi utama:")
    add_bullet(doc, "Setiap panggilan API finansial (Transfer, Pembayaran, QRIS, Perubahan Profil) wajib melewati middleware FDS (DetectAnomaly) di layer Go Gin. Middleware mengevaluasi validitas ID perangkat, verifikasi IP, kebiasaan transaksi, batas nominal, dan geovelocity. Jika ditemukan pelanggaran hard-rule (misal: Device asing tanpa aktivasi atau limit terlampaui), transaksi dibatalkan seketika (HTTP 403/422).", "1. Intersepsi Sinkron Real-time (Pre-Transaction Gatekeeper): ")
    add_bullet(doc, "Aktivitas anomali dicatat ke tabel 'fds_alerts'. Mesin FDS menghitung akumulasi alert dalam jendela waktu 1 jam. Jika nasabah melampaui ambang batas toleransi (>= 5 alert), fungsi CheckThreshold memicu pemblokiran otomatis seketika pada tabel 'account_blocked', mencabut sesi aktif JWT, dan mengirimkan sinyal notifikasi darurat ke nasabah dan analis fraud.", "2. Evaluasi Ambang Batas Akumulatif & Auto-Block (Threshold Engine): ")
    
    add_heading_2(doc, "4.3 Kamus Data Lengkap (Database Data Dictionary)")
    add_p(doc, "Berikut merupakan spesifikasi teknis tabel basis data pendukung modul CMS dan FDS:")
    
    # 1. cms_banners
    add_heading_3(doc, "4.3.1 Tabel: cms_banners (Spanduk Promosi)")
    banners_dict = [
        ["id", "BIGINT UNSIGNED", "NO", "AUTO_INCREMENT", "Primary key unik banner"],
        ["title", "VARCHAR(150)", "NO", "-", "Judul banner promosi perbankan"],
        ["description", "VARCHAR(255)", "YES", "NULL", "Deskripsi ringkas program promo"],
        ["image_url", "VARCHAR(500)", "NO", "-", "Path berkas gambar yang tersimpan di server"],
        ["action_type", "ENUM", "NO", "'NONE'", "Tipe aksi klik: 'NONE', 'EXTERNAL_URL', 'DEEP_LINK'"],
        ["action_value", "VARCHAR(255)", "YES", "NULL", "Target URL eksternal atau route internal mobile app"],
        ["priority", "INT", "NO", "1", "Urutan penayangan banner (angka kecil tampil duluan)"],
        ["start_time", "DATETIME", "YES", "NULL", "Jadwal tanggal & waktu mulai tayang banner"],
        ["end_time", "DATETIME", "YES", "NULL", "Jadwal tanggal & waktu selesai tayang banner"],
        ["is_active", "TINYINT(1)", "NO", "1", "Status visibilitas (1=Aktif, 0=Nonaktif)"],
        ["created_by", "VARCHAR(100)", "YES", "NULL", "Username admin pembuat"],
        ["updated_at", "TIMESTAMP", "NO", "CURRENT_TIMESTAMP", "Timestamp perubahan terakhir"]
    ]
    create_table(doc, ["Kolom", "Tipe Data", "Null?", "Default", "Keterangan"], banners_dict, [1.3, 1.3, 0.6, 1.2, 2.1], ["left", "left", "center", "left", "left"])
    
    # 2. cms_terms_policies & versions
    add_heading_3(doc, "4.3.2 Tabel: cms_terms_policies (Syarat & Ketentuan Hukum)")
    terms_dict = [
        ["id", "BIGINT UNSIGNED", "NO", "AUTO_INCREMENT", "Primary key dokumen hukum"],
        ["slug", "VARCHAR(100)", "NO", "UNIQUE", "Pengenal unik dokumen (misal: terms-general, privacy-policy-pdp)"],
        ["title", "VARCHAR(200)", "NO", "-", "Judul resmi dokumen hukum / perjanjian"],
        ["category", "ENUM", "NO", "'TERMS_GENERAL'", "Kategori: TERMS_GENERAL, PRIVACY_PDP, TERMS_DEPOSIT, TERMS_LOAN"],
        ["content", "LONGTEXT", "NO", "-", "Isi konten dokumen format HTML / Rich Text dari WYSIWYG"],
        ["version", "VARCHAR(20)", "NO", "'1.0'", "Nomor versi penomoran dokumen (e.g. 1.0, 1.1)"],
        ["effective_date", "DATE", "NO", "-", "Tanggal dokumen mulai berlaku secara hukum"],
        ["is_active", "TINYINT(1)", "NO", "1", "Status keberlakuan dokumen"],
        ["updated_by", "VARCHAR(100)", "YES", "NULL", "Petugas kepatuhan/legal yang memperbarui"]
    ]
    create_table(doc, ["Kolom", "Tipe Data", "Null?", "Default", "Keterangan"], terms_dict, [1.3, 1.3, 0.6, 1.2, 2.1], ["left", "left", "center", "left", "left"])
    
    # 3. cms_menu_layouts
    add_heading_3(doc, "4.3.3 Tabel: cms_menu_layouts (Tata Letak Menu Dinamis)")
    menus_dict = [
        ["id", "BIGINT UNSIGNED", "NO", "AUTO_INCREMENT", "Primary key menu"],
        ["code", "VARCHAR(50)", "NO", "UNIQUE", "Kode unik fungsional (e.g., TRANSFER, QRIS, DEPOSIT, LOAN)"],
        ["title", "VARCHAR(100)", "NO", "-", "Label teks nama menu yang tampil di layar utama mobile"],
        ["icon_name", "VARCHAR(50)", "NO", "-", "Identifier ikon grafik (e.g. transfer, payment, qris)"],
        ["route", "VARCHAR(100)", "NO", "-", "Rute navigasi screen internal mobile aplikasi"],
        ["badge_text", "VARCHAR(20)", "YES", "NULL", "Teks badge sorotan (e.g., BARU, PROMO, HOT)"],
        ["badge_color", "VARCHAR(20)", "YES", "NULL", "Kode warna hex badge (e.g., #E53E3E, #319795)"],
        ["priority", "INT", "NO", "1", "Urutan posisi tampilan grid menu"],
        ["is_visible", "TINYINT(1)", "NO", "1", "Toggle tampilan di layar beranda mobile"],
        ["is_active", "TINYINT(1)", "NO", "1", "Status ketersediaan layanan menu"]
    ]
    create_table(doc, ["Kolom", "Tipe Data", "Null?", "Default", "Keterangan"], menus_dict, [1.3, 1.3, 0.6, 1.2, 2.1], ["left", "left", "center", "left", "left"])
    
    # 4. fds_parameter_configs
    add_heading_3(doc, "4.3.4 Tabel: fds_parameter_configs (Parameter Global FDS)")
    fpc_dict = [
        ["id", "BIGINT UNSIGNED", "NO", "AUTO_INCREMENT", "Primary key konfigurasi parameter"],
        ["kode_parameter", "VARCHAR(20)", "NO", "UNIQUE", "Kode unik parameter (e.g. FDS001, FDS002, s/d FDS010)"],
        ["nama_parameter", "VARCHAR(150)", "NO", "-", "Nama fungsional parameter deteksi"],
        ["deskripsi", "TEXT", "YES", "NULL", "Penjelasan teknis dan bisnis parameter"],
        ["nilai_default", "VARCHAR(100)", "YES", "NULL", "Nilai ambang batas bawaan konfigurasi"],
        ["tipe", "VARCHAR(30)", "NO", "'String'", "Tipe data nilai: Integer, Decimal, Float, Boolean, Time Range"],
        ["tindakan", "VARCHAR(255)", "YES", "NULL", "Aksi sistem yang dipicu saat batas terpenuhi"],
        ["is_active", "TINYINT(1)", "NO", "1", "Saklar keaktifan evaluasi parameter"],
        ["updated_by", "VARCHAR(64)", "YES", "NULL", "Username analis atau admin pengubah nilai"]
    ]
    create_table(doc, ["Kolom", "Tipe Data", "Null?", "Default", "Keterangan"], fpc_dict, [1.3, 1.3, 0.6, 1.2, 2.1], ["left", "left", "center", "left", "left"])
    
    # 5. fds_parameters
    add_heading_3(doc, "4.3.5 Tabel: fds_parameters (Daftar Aturan Deteksi FDS)")
    fp_dict = [
        ["id", "BIGINT UNSIGNED", "NO", "AUTO_INCREMENT", "Primary key aturan deteksi"],
        ["kode", "VARCHAR(10)", "NO", "UNIQUE", "Kode unik aturan (e.g. A1, B3, C2, D1, E1, F1)"],
        ["kategori", "VARCHAR(50)", "NO", "-", "Kategori aturan: Akun, Transaksi, Jaringan, Biometrik, OTP, Akses"],
        ["parameter", "VARCHAR(255)", "NO", "-", "Nama aturan anomali yang dipantau"],
        ["keterangan", "TEXT", "YES", "NULL", "Keterangan kondisi pelanggaran"],
        ["aksi", "VARCHAR(255)", "YES", "NULL", "Aksi standar rekomendasi sistem"],
        ["penerapan", "VARCHAR(30)", "YES", "NULL", "Tier eksekusi pemantauan (API, API DAN FE, Mobile)"],
        ["field_dipantau", "VARCHAR(255)", "YES", "NULL", "Field data basis data / payload yang diuji"],
        ["logika_deteksi", "TEXT", "YES", "NULL", "Kondisi logika matematis dan komparasi aturan"],
        ["tindakan_logika", "VARCHAR(255)", "YES", "NULL", "Tindakan langsung mesin FDS saat trigger terpenuhi"],
        ["is_active", "TINYINT(1)", "NO", "1", "Status evaluasi aturan"]
    ]
    create_table(doc, ["Kolom", "Tipe Data", "Null?", "Default", "Keterangan"], fp_dict, [1.3, 1.3, 0.6, 1.2, 2.1], ["left", "left", "center", "left", "left"])
    
    # 6. fds_alerts
    add_heading_3(doc, "4.3.6 Tabel: fds_alerts (Insiden Alert Deteksi Fraud)")
    fa_dict = [
        ["id", "BIGINT UNSIGNED", "NO", "AUTO_INCREMENT", "Primary key record insiden alert"],
        ["customer_id", "VARCHAR(64)", "NO", "INDEX", "ID nasabah terkait transaksi/aktivitas anomali"],
        ["alert_type", "VARCHAR(50)", "NO", "-", "Kode jenis alert (e.g., UNKNOWN_DEVICE, UNUSUAL_AMOUNT)"],
        ["severity", "ENUM", "NO", "'MEDIUM'", "Tingkat keparahan: 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'"],
        ["description", "TEXT", "NO", "-", "Deskripsi detail pemicu anomali dan konteks transaksi"],
        ["ip_address", "VARCHAR(45)", "YES", "NULL", "Alamat IP publik perangkat nasabah"],
        ["device_id", "VARCHAR(100)", "YES", "NULL", "Identitas unik perangkat mobile yang digunakan"],
        ["status", "ENUM", "NO", "'OPEN'", "Status investigasi: 'OPEN', 'IN_REVIEW', 'RESOLVED', 'FALSE_POSITIVE'"],
        ["review_note", "TEXT", "YES", "NULL", "Catatan hasil telaah analis risiko / fraud"],
        ["reviewed_by", "VARCHAR(64)", "YES", "NULL", "Username analis yang menyelesaikan alert"],
        ["reviewed_at", "DATETIME", "YES", "NULL", "Waktu penyelesaian investigasi alert"],
        ["created_at", "DATETIME", "NO", "CURRENT_TIMESTAMP", "Waktu kejadian deteksi anomali"]
    ]
    create_table(doc, ["Kolom", "Tipe Data", "Null?", "Default", "Keterangan"], fa_dict, [1.3, 1.3, 0.6, 1.2, 2.1], ["left", "left", "center", "left", "left"])

print("build_section_3 and build_section_4 ready")

def build_section_5(doc):
    add_heading_1(doc, "5. SPESIFIKASI KEBUTUHAN FUNGSIONAL - MODUL CMS BACKOFFICE")
    
    add_heading_2(doc, "5.1 Sub-Modul Autentikasi & Sesi Backoffice (CMS-AUTH)")
    auth_reqs = [
        ["CMS-AUTH-01", "Login Aman Backoffice", "Pengguna backoffice wajib melakukan autentikasi menggunakan kombinasi username dan password terenkripsi bcrypt."],
        ["CMS-AUTH-02", "Penerbitan Token JWT", "Sistem menghasilkan JWT token dengan masa kedaluwarsa 8 jam yang disimpan dalam HTTP-only secure cookie."],
        ["CMS-AUTH-03", "Auto-Logout Idle Sesi", "Sistem memutus sesi dan menghapus cookie secara otomatis jika tidak ada aktivitas selama 15 menit."],
        ["CMS-AUTH-04", "Proteksi Serangan Brute Force", "Akun staf backoffice terkunci selama 30 menit apabila terjadi 5 kali kegagalan login berturut-turut."]
    ]
    create_table(doc, ["Kode Kebutuhan", "Nama Fitur", "Spesifikasi Fungsional"], auth_reqs, [1.5, 1.8, 3.2], ["center", "left", "left"])
    
    add_heading_2(doc, "5.2 Sub-Modul Dashboard Ringkasan & Metrik (CMS-DASH)")
    dash_reqs = [
        ["CMS-DASH-01", "Ringkasan Statistik Konten", "Menampilkan jumlah spanduk banner aktif, dokumen S&K terdaftar, dan menu mobile aktif secara real-time."],
        ["CMS-DASH-02", "Widget Kewaspadaan FDS", "Menampilkan jumlah alert fraud berstatus OPEN, total alert hari ini, dan rasio alert terselesaikan."],
        ["CMS-DASH-03", "Antrean Pindah Perangkat", "Menampilkan jumlah permohonan migrasi perangkat nasabah yang menunggu persetujuan (PENDING)."]
    ]
    create_table(doc, ["Kode Kebutuhan", "Nama Fitur", "Spesifikasi Fungsional"], dash_reqs, [1.5, 1.8, 3.2], ["center", "left", "left"])
    
    add_heading_2(doc, "5.3 Sub-Modul Manajemen Banner & Promosi (CMS-BNR)")
    bnr_reqs = [
        ["CMS-BNR-01", "Pembuatan Banner Baru", "Admin dapat membuat banner baru dengan mengisi judul, deskripsi, tautan aksi, jadwal tayang, dan unggah file gambar."],
        ["CMS-BNR-02", "Spesifikasi Upload Gambar", "Mendukung format JPEG, PNG, dan WebP dengan ukuran maksimal 2 MB dan rasio aspek optimal 16:9 (1200x675 px)."],
        ["CMS-BNR-03", "Tipe Aksi Klik (Action Type)", "Mendukung 3 aksi: 'NONE' (hanya display), 'EXTERNAL_URL' (buka web luar), 'DEEP_LINK' (buka halaman dalam mobile app)."],
        ["CMS-BNR-04", "Penjadwalan Otomatis", "Banner hanya tampil di mobile client jika tanggal saat ini berada dalam rentang 'start_time' dan 'end_time'."],
        ["CMS-BNR-05", "Pengaturan Prioritas Tampil", "Admin dapat menentukan angka prioritas urutan banner (integer ascending: 1 tampil paling kiri)."],
        ["CMS-BNR-06", "Pratinjau Hasil Penuh (Preview)", "CMS menyediakan modal pop-up pratinjau gambar ukuran penuh sebelum atau sesudah publikasi."],
        ["CMS-BNR-07", "Saklar Status Cepat (Toggle)", "Admin dapat mengaktifkan atau menonaktifkan banner secara instan melalui saklar toggle tanpa masuk form edit."],
        ["CMS-BNR-08", "Penghapusan Bersih", "Penghapusan banner secara otomatis menghapus record di basis data dan berkas gambar terkait di storage server."]
    ]
    create_table(doc, ["Kode Kebutuhan", "Nama Fitur", "Spesifikasi Fungsional"], bnr_reqs, [1.5, 1.8, 3.2], ["center", "left", "left"])
    
    add_heading_2(doc, "5.4 Sub-Modul Dialog Pengumuman & Modal Pop-up (CMS-POP)")
    pop_reqs = [
        ["CMS-POP-01", "Kategori Pengumuman In-App", "Mendukung kategori: 'PROMOTIONAL' (info produk), 'MAINTENANCE' (jadwal pemeliharaan), 'FORCE_UPDATE' (wajib update app)."],
        ["CMS-POP-02", "Frekuensi Penayangan", "Frekuensi dapat diatur: 'ALWAYS' (tiap buka app), 'ONCE_PER_SESSION' (1x per login), 'ONCE_PER_DAY' (1x per 24 jam)."],
        ["CMS-POP-03", "Konfigurasi Tombol Aksi", "Mendukung tombol aksi primer (e.g. 'Update Sekarang') dan tombol sekunder opsional (e.g. 'Nanti Saja')."]
    ]
    create_table(doc, ["Kode Kebutuhan", "Nama Fitur", "Spesifikasi Fungsional"], pop_reqs, [1.5, 1.8, 3.2], ["center", "left", "left"])
    
    add_heading_2(doc, "5.5 Sub-Modul Manajemen Syarat & Ketentuan / Kebijakan PDP (CMS-TRM)")
    trm_reqs = [
        ["CMS-TRM-01", "Editor Visual WYSIWYG", "Menyediakan Rich-Text Editor terintegrasi untuk menyusun klausul hukum lengkap dengan heading, bullet, link, dan bold."],
        ["CMS-TRM-02", "Kategori Dokumen Hukum", "Pengelompokan dokumen: 'TERMS_GENERAL' (S&K Umum), 'PRIVACY_PDP' (Kebijakan Privasi), 'TERMS_DEPOSIT', 'TERMS_LOAN'."],
        ["CMS-TRM-03", "Snapshot Versi Otomatis", "Setiap kali konten disimpan, sistem otomatis mencatat riwayat versi ke tabel 'cms_terms_policy_versions'."],
        ["CMS-TRM-04", "Tanggal Efektif Regulasi", "Setiap versi wajib mencantumkan tanggal berlaku efektif ('effective_date') sebagai acuan audit kepatuhan OJK & UU PDP."]
    ]
    create_table(doc, ["Kode Kebutuhan", "Nama Fitur", "Spesifikasi Fungsional"], trm_reqs, [1.5, 1.8, 3.2], ["center", "left", "left"])
    
    add_heading_2(doc, "5.6 Sub-Modul Konfigurasi Tata Letak Menu Dinamis (CMS-MNU)")
    mnu_reqs = [
        ["CMS-MNU-01", "Katalog Ikon Perbankan", "Menyediakan pemilih ikon standar: transfer, payment, qris, deposit, loan, history, topup, pulsa, pdam, listrik, bpjs."],
        ["CMS-MNU-02", "Perutean Screen Mobile", "Admin memetakan menu ke route internal aplikasi (misal: '/transfer/internal', '/qris/scanner', '/deposit/open')."],
        ["CMS-MNU-03", "Badge Promosi Menu", "Mendukung penambahan teks badge (e.g. 'BARU', 'HOT', 'PROMO') beserta pilihan kode warna latar hex custom."],
        ["CMS-MNU-04", "Toggle Visibilitas Beranda", "Kemampuan menyembunyikan atau menampilkan menu tertentu di beranda mobile secara real-time tanpa rilis binary."]
    ]
    create_table(doc, ["Kode Kebutuhan", "Nama Fitur", "Spesifikasi Fungsional"], mnu_reqs, [1.5, 1.8, 3.2], ["center", "left", "left"])
    
    add_heading_2(doc, "5.7 Sub-Modul Permintaan Pindah Perangkat / Device Migration (CMS-DEV)")
    dev_reqs = [
        ["CMS-DEV-01", "Pencatatan Permintaan Migrasi", "Ketika nasabah login di perangkat baru, sistem mencatat event 'DEVICE_CHANGE_REQUEST' beserta ID perangkat lama & baru."],
        ["CMS-DEV-02", "Verifikasi Customer Service", "Petugas CS meneliti data pengajuan, mencocokkan identitas nasabah, dan memastikan nomor telepon aktif."],
        ["CMS-DEV-03", "Eksekusi Persetujuan (Approve)", "Saat CS menekan 'Setujui', sistem otomatis mendaftarkan device_id baru sebagai aktif di 'account_devices' dan menonaktifkan ID lama."],
        ["CMS-DEV-04", "Pencegahan Akun Gandar", "Sistem memastikan 1 akun nasabah hanya boleh memiliki 1 perangkat terdaftar aktif dalam 1 waktu (Single Active Device Policy)."]
    ]
    create_table(doc, ["Kode Kebutuhan", "Nama Fitur", "Spesifikasi Fungsional"], dev_reqs, [1.5, 1.8, 3.2], ["center", "left", "left"])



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


def build_section_6(doc):
    add_heading_1(doc, "6. SPESIFIKASI KEBUTUHAN FUNGSIONAL - MODUL FRAUD DETECTION SYSTEM (FDS)")
    
    add_heading_2(doc, "6.1 Arsitektur Mesin FDS & Prinsip Deteksi")
    add_p(doc, "Modul Fraud Detection System (FDS) dirancang untuk memitigasi risiko operasional, kebocoran dana nasabah, dan kejahatan siber perbankan secara proaktif dan presisi. Mesin FDS menggunakan pendekatan Dual-Engine:")
    add_bullet(doc, "Mengevaluasi transaksi dan otentikasi secara langsung sebelum perintah dieksekusi ke Core Banking System (CBS). Jika terdeteksi anomali kritis (misalnya: Rooted Device, Gagal Login berulang, atau Transaksi di luar batas limit harian), request langsung ditolak (REJECTED) dan akun diamankan seketika.", "Engine 1: Pre-Transaction Interceptor (Synchronous): ")
    add_bullet(doc, "Menganalisis pola perilaku nasabah secara latar belakang (background worker) meliputi lonjakan frekuensi transaksi (burst spike), pemecahan transaksi kecil berulang (structuring), anomali jam transaksi, serta lompatan lokasi geografis (impossible velocity). Engine ini menerbitkan tiket alert berstatus 'OPEN' pada antrean analis risiko.", "Engine 2: Behavioral & Anomaly Detection (Asynchronous): ")
    
    add_heading_2(doc, "6.2 Katalog Parameter Global FDS (FDS001 s/d FDS010)")
    add_p(doc, "Tabel berikut mendefinisikan 10 konfigurasi parameter global FDS yang dapat dikonfigurasi nilainya secara dinamis melalui antarmuka CMS Tab 'Konfigurasi Parameter':")
    
    global_params = [
        ["FDS001", "Max Login Attempt", "Batas maksimal kegagalan login berturut-turut sebelum akun diblokir sementara", "5 kali", "Integer", "Blokir akun sementara + Notif SMS/WA", "Mencegah serangan brute-force dan credential stuffing terhadap password/PIN nasabah."],
        ["FDS002", "Device ID Change Detection", "Deteksi perubahan perangkat mobile dibanding perangkat terakhir terverifikasi", "Aktif", "Boolean", "Kirim notifikasi + Wajibkan validasi ulang CS/OTP", "Mencegah account takeover melalui perangkat kloning atau perangkat curian."],
        ["FDS003", "Unusual Transaction Amount", "Transaksi dengan nominal melampaui rata-rata historis transaksi 30 hari nasabah", "> 2x rata-rata 30 hari", "Decimal", "Terbitkan Alert FDS + Verifikasi manual analis", "Mendeteksi penarikan atau pengurasan saldo tidak wajar oleh pihak ketiga."],
        ["FDS004", "Geo-location Anomaly", "Deteksi aktivitas dari koordinat lokasi baru yang menyimpang jauh dari kebiasaan", "Radius > 100 km", "Float", "Kirim notifikasi + Terbitkan Alert FDS", "Mendeteksi akses akun dari kota/wilayah lain yang tidak lazim dalam waktu singkat."],
        ["FDS005", "Transaction Frequency Spike", "Lonjakan frekuensi transaksi mendadak dalam rentang waktu sangat singkat", "> 10x per 5 menit", "Integer", "Tahan transaksi (HOLD) + Audit risiko mendalam", "Mencegah eksekusi bot otomatis untuk transfer dana cepat sebelum korban sadar."],
        ["FDS006", "High-Risk Country Access", "Akses akun berasal dari IP negara berisiko tinggi (daftar sanksi OFAC / FATF)", "True (Aktif)", "Boolean", "Blokir akses koneksi seketika (HTTP 403)", "Kepatuhan sanksi internasional dan pencegahan pendanaan terorisme lintas negara."],
        ["FDS007", "SIM Swap Detection", "Deteksi pergantian fisik kartu SIM atau perubahan IMSI pada perangkat mobile", "Aktif", "Boolean", "Kirim notifikasi waspada + Blokir pengiriman OTP", "Mencegah pembajakan OTP melalui rekayasa sosial duplikasi kartu SIM operator."],
        ["FDS008", "Rooted/Jailbroken Device", "Deteksi lingkungan OS Android/iOS yang telah dimodifikasi hak akses superuser", "Aktif", "Boolean", "Tolak akses aplikasi mobile (Kill App Session)", "Mencegah peretasan memori, hooking SSL pinning, dan penyadapan PIN di device rentan."],
        ["FDS009", "Transaction Outside Hours", "Transaksi debit dana keluar dilakukan di luar jam operasional wajar nasabah", "23.00 - 04.00", "Time Range", "Kirim notifikasi alert + Tinjau sebelum kliring", "Mencegah pengurasan rekening saat nasabah sedang tidur di malam hari."],
        ["FDS010", "Multiple Device Login", "Upaya login akun yang sama secara bersamaan dari dua atau lebih perangkat berbeda", "> 1 device aktif", "Integer", "Kirim notifikasi peringatan + Force logout sesi lama", "Menegakkan kebijakan satu perangkat aktif untuk menjamin integritas sesi nasabah."]
    ]
    create_table(doc, ["Kode", "Nama Parameter", "Deskripsi Teknis", "Nilai Default", "Tipe", "Tindakan Sistem", "Justifikasi Risiko"], global_params, [0.8, 1.2, 1.3, 0.8, 0.6, 1.1, 1.4], ["center", "left", "left", "center", "center", "left", "left"])
    
    add_heading_2(doc, "6.3 Matriks Aturan Deteksi FDS Lengkap (32 Aturan Detail)")
    add_p(doc, "Berikut merupakan daftar lengkap aturan spesifik FDS terstruktur berdasarkan 6 kategori utama (Akun, Transaksi, Jaringan, Biometrik, OTP/SMS, dan Integritas Akses Aplikasi):")
    
    # Kategori A
    add_heading_3(doc, "6.3.1 Kategori A: Aturan Keamanan Akun (A1 s/d A7)")
    kat_a = [
        ["A1", "Gagal Login Berturut-turut (PIN)", "Salah PIN verifikasi berulang", "login_attempts, login_status", "Count gagal login per user & waktu", "< 3x: Notif Peringatan, >= 3x: Blokir Akun + Alert", "API"],
        ["A2", "Gagal Login Berturut-turut (Password)", "Salah Password login berulang", "failed_password_count", "Hitungan gagal berturut-turut pada sesi login", "< 3x: Notif Peringatan, >= 3x: Blokir Akun + Alert", "API"],
        ["A3", "Login dari Device Baru Tanpa Aktivasi", "Device ID berbeda dari database tanpa alur OTP", "device_id, account_devices", "Device ID tidak terdaftar dan is_active=0", "Tolak Login + Blokir Akses Device + Alert", "API"],
        ["A4", "Frekuensi Login Tidak Wajar", "Login berlebihan dalam jendela waktu pendek", "login_count, timestamp", "Login > 20 kali dalam periode 10 menit", "Blokir Akun Sementara + Terbitkan Alert FDS", "API"],
        ["A5", "Perubahan Data Sensitif Berulang", "Perubahan password/email/no HP berulang", "event_type, customer_id", "Perubahan profil sensitif >= 2x dalam 24 jam", "Kirim Notifikasi Multi-Kanal + Terbitkan Alert", "API"],
        ["A6", "Multiple Login Waktu Bersamaan", "Akun aktif digunakan di dua perangkat sekaligus", "session_token, device_id", "Dua handshake sesi aktif bersamaan", "Force Logout semua sesi lama + Kirim Notif Alert", "API"],
        ["A7", "Login Menggunakan Emulator/Simulator", "Deteksi lingkungan virtual non-fisik", "device_fingerprint, build_tags", "Deteksi build simulator (e.g. Bluestacks, QEMU)", "Tolak Akses Aplikasi + Blokir Akun + Alert", "FE & API"]
    ]
    create_table(doc, ["Kode", "Parameter Anomali", "Keterangan Kondisi", "Field Dipantau", "Logika / Aturan Deteksi", "Tindakan Sistem", "Tier"], kat_a, [0.5, 1.2, 1.1, 1.1, 1.2, 1.2, 0.5], ["center", "left", "left", "left", "left", "left", "center"])
    
    # Kategori B
    add_heading_3(doc, "6.3.2 Kategori B: Aturan Pemantauan Transaksi Finansial (B1 s/d B16)")
    kat_b = [
        ["B1", "Transaksi Berulang Waktu Berdekatan", "Transaksi transfer berulang sangat cepat", "timestamp, customer_id", "Interval waktu antar transaksi < 5 menit", "Transaksi Ditolak (HTTP 422) + Kirim Notif Alert", "API"],
        ["B2", "Pengulangan Nominal & Rekening Tujuan Sama", "Upaya transfer ganda tujuan & nominal persis", "amount, destination_account", "Nominal & tujuan identik dalam selang < 10 menit", "Transaksi Ditolak + Notif Alert (Cegah Duplikasi)", "API"],
        ["B3", "Transaksi Anomali Jam 21.00 - 08.00", "Aktivitas finansial keluar pada jam malam", "transaction_time, amount", "Jam transaksi 21:00-08:00 WIB dan keluar", "Dana Masuk: DITERIMA, Dana Keluar: DITOLAK + Alert", "API"],
        ["B4", "Nominal di Atas Rata-rata Profil Nasabah", "Transaksi melonjak dibanding histori", "amount, avg_30d_amount", "Nominal transaksi > 150% dari rata-rata 30 hari", "Terbitkan Alert FDS untuk Analisa Analis Risiko", "API"],
        ["B5", "Channel Transaksi Baru Digunakan", "Pertama kali memakai metode tertentu", "channel_code, usage_history", "Channel pembayaran belum pernah digunakan sebelumnya", "Kirim Notifikasi Konfirmasi + Catat Alert Monitoring", "API"],
        ["B6", "Split Transaksi Kecil (Structuring)", "Pemecahan transaksi menghindari batas limit", "amount, timestamp, target", "Beberapa transfer kecil ke akun sama dalam < 30 mnt", "Terbitkan Alert Prioritas Tinggi (Manual Review)", "API"],
        ["B7", "Lonjakan Frekuensi Transaksi (Burst Spike)", "Banyak transaksi sukses dalam waktu kilat", "tx_count, time_window", "Transaksi > 5 kali dalam 3 menit", "Transaksi Ditolak + Tahan Akun Sementara", "API"],
        ["B8", "Lokasi Transaksi Geografis Janggal", "Jarak koordinat transaksi melompat drastis", "latitude, longitude, timestamp", "Perpindahan lokasi tidak masuk akal secara fisik", "Transaksi Ditolak + Blokir Akun + Kirim Notif", "FE & API"],
        ["B9", "Batas Maksimum per Transaksi", "Melebihi plafon limit tunggal transfer", "amount", "Nominal transaksi tunggal > Rp 5.000.000", "Transaksi Ditolak (Limit Eksed) + Notif Alert", "API"],
        ["B10", "Batas Maksimum Transfer Harian", "Akumulasi transfer harian melewati limit", "daily_accumulated_amount", "Akumulasi transfer per hari > Rp 25.000.000", "Transaksi Ditolak (Limit Harian Habis) + Alert", "API"],
        ["B11", "Batas Minimum Transfer", "Mencegah probe transaksi receh rekening tidur", "amount", "Nominal transfer < Rp 10.000", "Transaksi Ditolak + Notif ke Layar Nasabah", "API"],
        ["B12", "Perubahan Lokasi Mendadak", "Lokasi login vs transaksi berbeda jauh", "geo_login, geo_tx", "Jarak koordinat login dan transaksi > 50 km dlm 5 mnt", "Terbitkan Alert FDS Tingkat Sedang", "API"],
        ["B13", "Perubahan Drastis Pola Transaksi Harian", "Peningkatan frekuensi mendadak dalam 1 hari", "daily_tx_count", "Frekuensi harian melonjak > 10x dibanding rata-rata", "Terbitkan Alert FDS + Flagging Review Analis", "API"],
        ["B14", "Transaksi ke Rekening Daftar Hitam (Blacklist)", "Tujuan transfer terindikasi rekening penampung fraud", "destination_account_no", "Nomor rekening terdaftar di tabel internal/OJK blacklist", "Transaksi Dibatalkan Seketika + Bekukan Akun", "API"],
        ["B15", "Top-Up E-Wallet Masif Berulang", "Indikasi penyamaran aliran dana hasil kejahatan", "product_code, amount, count", "Top-up OVO/GoPay/Dana > 5x sehari bernominal besar", "Tahan Transaksi Terakhir + Terbitkan Alert FDS", "API"],
        ["B16", "Frekuensi Pembayaran Tagihan/Pulsa Tak Wajar", "Pembelian pulsa/token massal indikasi bot", "biller_type, count_1h", "Pembelian pulsa > 10 kali dalam kurun waktu 1 jam", "Transaksi Ditolak + Terbitkan Alert FDS", "API"]
    ]
    create_table(doc, ["Kode", "Parameter Anomali", "Keterangan Kondisi", "Field Dipantau", "Logika / Aturan Deteksi", "Tindakan Sistem", "Tier"], kat_b, [0.5, 1.2, 1.1, 1.1, 1.2, 1.2, 0.5], ["center", "left", "left", "left", "left", "left", "center"])
    
    # Kategori C
    add_heading_3(doc, "6.3.3 Kategori C: Aturan Jaringan & Sidik Jari Perangkat (C1 s/d C6)")
    kat_c = [
        ["C1", "Login dari 2 Lokasi Berbeda Waktu Dekat", "Dua IP kota berbeda mengakses akun bersamaan", "ip_address, timestamp", "IP berbeda lokasi geografis jauh dalam < 10 menit", "Blokir Akun Sementara + Kirim Notif Peringatan", "API"],
        ["C2", "IP Address Berubah Setelah Login", "IP berganti drastis di tengah sesi aktif", "session_id, current_ip", "IP berganti tanpa ada event logout sebelumnya", "Force Logout Sesi + Wajibkan Login Ulang", "API"],
        ["C3", "Akses dari Jaringan VPN / Tor / Anonim", "Penyembunyian identitas jaringan asli", "client_ip, proxy_header", "IP terindikasi sebagai node Tor, VPN, atau Proxy publik", "Tolak Transaksi Finansial + Kirim Notif Peringatan", "API"],
        ["C4", "Akses dari Perangkat Tidak Dikenal", "Device ID belum pernah tercatat di histori", "device_id, account_devices", "Device ID tidak cocok dengan data pendaftaran nasabah", "Batasi Akses Transaksi + Terbitkan Alert FDS", "API"],
        ["C5", "Perubahan Fingerprint Perangkat Mencurigakan", "Device ID sama tapi OS/resolusi berubah kilat", "device_model, os_version", "Spesifikasi perangkat berubah tanpa ada update OS sah", "Force Logout + Wajibkan Verifikasi Ulang", "FE & API"],
        ["C6", "Upaya Akses API Langsung Tanpa Aplikasi", "Serangan headless script atau bot curl", "user_agent, request_headers", "Panggilan endpoint API tanpa header signature resmi app", "Blokir IP Sumber + Alert Kritis ke Tim Keamanan", "API Gateway"]
    ]
    create_table(doc, ["Kode", "Parameter Anomali", "Keterangan Kondisi", "Field Dipantau", "Logika / Aturan Deteksi", "Tindakan Sistem", "Tier"], kat_c, [0.5, 1.2, 1.1, 1.1, 1.2, 1.2, 0.5], ["center", "left", "left", "left", "left", "left", "center"])
    
    # Kategori D, E, F
    add_heading_3(doc, "6.3.4 Kategori D, E, dan F: Biometrik, OTP, dan Integritas Aplikasi (D1 s/d F2)")
    kat_def = [
        ["D1", "Gagal Autentikasi Biometrik Berulang", "Sidik jari / Face ID gagal berulang kali", "biometric_failures", "Kegagalan biometrik >= 3 kali berturut-turut", "Fallback paksa ke PIN/Password + Kirim Alert", "Mobile FE"],
        ["D2", "Nonaktifkan Fitur Biometrik Tiba-tiba", "Nasabah mematikan biometrik di setelan perangkat", "biometric_status", "Biometrik di-disable mendadak setelah transaksi besar", "Kirim Notifikasi Alert + Minta Verifikasi OTP", "FE & API"],
        ["E1", "Permintaan OTP Berulang Waktu Singkat", "Spam permintaan kode OTP SMS/WA", "otp_request_count, window", "Permintaan OTP > 5 kali dalam periode 10 menit", "Blokir Permintaan OTP 30 Menit + Kirim Alert", "API"],
        ["E2", "Nomor Tujuan OTP Tidak Cocok", "Upaya pengalihan tujuan OTP ke nomor asing", "destination_phone_no", "Nomor tujuan verifikasi berbeda dari data master CIF", "Blokir Akun Seketika + Wajibkan Investigasi CS", "API"],
        ["F1", "Perangkat Rooted / Jailbroken Terdeteksi", "Manipulasi integritas sistem operasi ponsel", "is_rooted, su_binary", "Ditemukan biner 'su' atau tool modifikasi OS sistem", "Blokir Total Akses Aplikasi Mobile + Catat Alert", "Mobile FE"],
        ["F2", "Aplikasi Berjalan di Kloning / Virtual Space", "App dijalankan di ruang virtual (Parallel Space)", "package_signature, dual_app", "Terdeteksi app dijalankan dalam runtime container kloning", "Tolak Eksekusi Aplikasi + Terbitkan Alert FDS", "Mobile FE"]
    ]
    create_table(doc, ["Kode", "Parameter Anomali", "Keterangan Kondisi", "Field Dipantau", "Logika / Aturan Deteksi", "Tindakan Sistem", "Tier"], kat_def, [0.5, 1.2, 1.1, 1.1, 1.2, 1.2, 0.5], ["center", "left", "left", "left", "left", "left", "center"])
    
    add_heading_2(doc, "6.4 Formula Algoritmik FDS Kritis")
    add_p(doc, "Untuk mendeteksi fraud dengan akurasi tinggi dan meminimalkan False Positive, FDS menggunakan formulasi matematis baku berikut:")
    add_bullet(doc, "Menggunakan Haversine Formula untuk mengukur jarak geografis antara koordinat titik A (lokasi login sebelumnya) dan titik B (lokasi transaksi terkini). Jika kecepatan perpindahan = (Jarak / Waktu Tempuh) > 800 km/jam, sistem menetapkan anomali 'Impossible Travel' dan memblokir transaksi.", "1. Kecepatan Perjalanan Mustahil (Geo-Velocity Anomaly): ")
    add_bullet(doc, "Mendeteksi nasabah yang melakukan transaksi bernominal: Batas Bawah < Transaksi < Rp 5.000.000 dengan frekuensi >= 3 kali dalam selang waktu < 30 menit ke rekening bank tujuan yang sama. Pola ini menandai dugaan pencucian uang / structuring dan otomatis memicu tiket investigasi prioritas tinggi.", "2. Deteksi Structuring / Pemecahan Transaksi (Rule B6): ")
    add_bullet(doc, "Sistem menghitung rata-rata bergerak (moving average) nominal transaksi nasabah selama 30 hari kalender (μ) beserta standar deviasinya (σ). Transaksi dengan nilai > (μ + 2σ) diklasifikasikan sebagai anomali nominal (Unusual Amount - FDS003).", "3. Deviasi Standar Nominal Historis (Statistical Profiling): ")
    
    add_heading_2(doc, "6.5 Manajemen Kasus & Alur Investigasi Alert")
    add_p(doc, "Setiap insiden anomali yang lolos dari pemblokiran otomatis dicatat ke tabel 'fds_alerts' dan melalui siklus hidup (lifecycle) berikut:")
    add_bullet(doc, "Alert baru tercipta dari sistem deteksi. Belum ada analis yang mengambil tiket investigasi. Tiket muncul di daftar antrean teratas CMS FDS.", "Status 'OPEN': ")
    add_bullet(doc, "Analis risiko sedang melakukan kontak konfirmasi ke nasabah atau meneliti rekaman mutasi historis.", "Status 'IN_REVIEW': ")
    add_bullet(doc, "Setelah konfirmasi, transaksi terbukti sah dilakukan oleh nasabah asli (misal: nasabah sedang bepergian ke luar kota). Tiket ditutup dengan catatan verifikasi.", "Status 'RESOLVED': ")
    add_bullet(doc, "Aktivitas terbukti bukan merupakan kejahatan finansial, melainkan anomali akibat gangguan koneksi ISP nasabah.", "Status 'FALSE_POSITIVE': ")
    add_bullet(doc, "Terbukti terjadi kejahatan penipuan atau pencurian identitas. Tiket diekskalasi ke Komite Anti-Fraud BPR Danagung, rekening pelaku dibekukan permanen, dan dilaporkan ke OJK/Kepolisian.", "Status 'ESCALATED': ")
    
    add_heading_2(doc, "6.6 Mekanisme Pemblokiran Akun Otomatis & Pemulihan")
    add_p(doc, "Sistem menerapkan proteksi pemblokiran akun otomatis (Auto-Lock Threshold) sebagai berikut:")
    add_bullet(doc, "Fungsi CheckThreshold menghitung jumlah alert berstatus 'OPEN' untuk satu nasabah dalam kurun waktu 1 jam terakhir. Apabila jumlah alert mencapai ambang batas (>= 5 alert), akun nasabah langsung dimasukkan ke tabel 'account_blocked', sesi token JWT dicabut seketika, dan status nasabah diubah menjadi 'BLOCKED'.", "Ambang Batas Pemblokiran Otomatis: ")
    add_bullet(doc, "Nasabah yang akunnya terblokir wajib mendatangi kantor cabang BPR Danagung terdekat atau melakukan video call verifikasi dengan petugas Customer Service. Pembukaan blokir akun hanya dapat dilakukan oleh Super Admin atau Fraud Analyst berwenang melalui CMS dengan menyertakan Berita Acara Verifikasi Nasabah.", "Prosedur Pembukaan Blokir (Unblock Workflow): ")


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


print("build_section_5 and build_section_6 ready")

def build_section_7(doc):
    add_heading_1(doc, "7. SPESIFIKASI API & KONTRAK DATA (DATA CONTRACTS)")
    
    add_heading_2(doc, "7.1 Standar Format Respons API")
    add_p(doc, "Seluruh endpoint REST API diwajibkan menggunakan struktur JSON payload standar berikut:")
    add_p(doc, "Contoh Format Respons Tunggal (Response Model):\n{\n  \"success\": true,\n  \"message\": \"Operasi berhasil dieksekusi\",\n  \"data\": { ... }\n}", italic=True)
    add_p(doc, "Contoh Format Respons Paginasi (PaginatedResponse Model):\n{\n  \"success\": true,\n  \"message\": \"Data berhasil dimuat\",\n  \"data\": [ ... ],\n  \"total\": 120,\n  \"page\": 1,\n  \"limit\": 10,\n  \"total_pages\": 12\n}", italic=True)
    
    add_heading_2(doc, "7.2 Daftar Endpoint REST API Modul CMS Backoffice")
    cms_endpoints = [
        ["POST", "/api/cms/auth/login", "Kredensial username & password", "200 OK (Set Cookie JWT)", "Autentikasi admin backoffice"],
        ["GET", "/api/cms/banners", "Query: page, limit, status", "200 OK (Paginated Banner)", "Mengambil daftar spanduk promo"],
        ["POST", "/api/cms/banners", "Multipart / JSON Banner Form", "201 Created", "Membuat spanduk banner baru"],
        ["PUT", "/api/cms/banners/:id", "JSON payload update banner", "200 OK", "Memperbarui banner / toggle aktif"],
        ["DELETE", "/api/cms/banners/:id", "-", "200 OK", "Menghapus banner & berkas gambar"],
        ["POST", "/api/cms/banners/upload", "Multipart Form (File Image)", "200 OK (File URL)", "Mengunggah gambar spanduk"],
        ["GET", "/api/cms/terms", "-", "200 OK (List Dokumen S&K)", "Mengambil daftar syarat & ketentuan"],
        ["POST", "/api/cms/terms", "JSON: title, slug, content, cat", "201 Created", "Membuat dokumen hukum baru"],
        ["PUT", "/api/cms/terms/:id", "JSON: content, version, date", "200 OK", "Update S&K & buat snapshot versi"],
        ["GET", "/api/cms/menus", "-", "200 OK (List Menu Layout)", "Mengambil konfigurasi tata letak menu"],
        ["POST", "/api/cms/menus", "JSON: code, title, icon, route", "201 Created", "Mendaftarkan menu aplikasi baru"],
        ["PUT", "/api/cms/menus/:id", "JSON: priority, is_visible", "200 OK", "Ubah urutan / visibilitas menu"],
        ["DELETE", "/api/cms/menus/:id", "-", "200 OK", "Menghapus menu aplikasi"],
        ["GET", "/api/cms/fds/alerts", "Query: status, limit, page", "200 OK (Daftar Alert FDS)", "Mengambil antrean insiden fraud"],
        ["PUT", "/api/cms/fds/alerts/:id/review", "JSON: status, note (catatan)", "200 OK", "Menyelesaikan investigasi alert"],
        ["GET", "/api/cms/fds/parameter-configs", "-", "200 OK (List Parameter FDS)", "Mengambil 10 parameter global FDS"],
        ["PUT", "/api/cms/fds/parameter-configs/:id", "JSON: nilai_default, is_active", "200 OK", "Update ambang batas parameter FDS"],
        ["GET", "/api/cms/fds/parameters", "Query: kategori", "200 OK (List 32 Aturan FDS)", "Mengambil aturan logika deteksi FDS"],
        ["PUT", "/api/cms/fds/parameters/:id", "JSON: is_active, logika, aksi", "200 OK", "Ubah status aktif / logika aturan"],
        ["GET", "/api/cms/devices/change-requests", "-", "200 OK (Daftar Migrasi)", "Mengambil antrean pindah perangkat"],
        ["PUT", "/api/cms/devices/change-requests/:id/approve", "-", "200 OK", "Menyetujui migrasi perangkat nasabah"]
    ]
    create_table(doc, ["Method", "Endpoint URL", "Payload Masukan", "Format Respons", "Deskripsi"], cms_endpoints, [0.8, 2.3, 1.4, 1.2, 1.8], ["center", "left", "left", "left", "left"])
    
    add_heading_2(doc, "7.3 Daftar Endpoint REST API Publik Mobile")
    mobile_endpoints = [
        ["GET", "/api/v1/cms/banners", "-", "200 OK (List Active Banners)", "Mengambil banner aktif dalam jadwal tayang untuk carousel beranda"],
        ["GET", "/api/v1/cms/menus", "-", "200 OK (List Visible Menus)", "Mengambil struktur menu beranda yang diaktifkan di CMS"],
        ["GET", "/api/v1/cms/terms/:slug", "Param: slug (e.g. privacy-policy-pdp)", "200 OK (Terms Object)", "Mengambil isi HTML dokumen hukum untuk ditampilkan di mobile webview"]
    ]
    create_table(doc, ["Method", "Endpoint URL", "Parameter", "Format Respons", "Deskripsi"], mobile_endpoints, [0.8, 2.3, 1.4, 1.2, 1.8], ["center", "left", "left", "left", "left"])
    
    add_heading_2(doc, "7.4 Spesifikasi Header Keamanan FDS pada Mobile Client")
    add_p(doc, "Setiap request dari aplikasi mobile wajib menyertakan custom headers berikut agar dapat dievaluasi oleh FDS Middleware:")
    headers_spec = [
        ["X-Device-ID", "String UUID / SSAID", "ID unik perangkat keras yang didaftarkan saat aktivasi akun pertama kali."],
        ["X-Device-Model", "String (e.g., SM-S918B)", "Pabrikan dan model fisik telepon genggam nasabah."],
        ["X-App-Version", "String SemVer (e.g., 1.1.0)", "Nomor versi aplikasi mobile yang terpasang di telepon nasabah."],
        ["X-Geo-Lat", "Float (e.g., -7.797068)", "Garis lintang koordinat GPS perangkat saat request dikirim (presisi tinggi)."],
        ["X-Geo-Long", "Float (e.g., 110.370529)", "Garis bujur koordinat GPS perangkat saat request dikirim."],
        ["X-Integrity-Token", "String JWT Hash", "Token pengesahan integritas dari Google Play Integrity / Apple DeviceCheck."]
    ]
    create_table(doc, ["Nama Header", "Format Nilai", "Fungsi & Justifikasi Keamanan FDS"], headers_spec, [1.6, 1.8, 3.1], ["left", "left", "left"])


def build_section_8(doc):
    add_heading_1(doc, "8. KEBUTUHAN NON-FUNGSIONAL (NFR), KEAMANAN & REGULASI")
    
    add_heading_2(doc, "8.1 Kinerja, Throughput & Latensi Sistem (Performance SLA)")
    add_bullet(doc, "Evaluasi aturan sinkron FDS (middleware DetectAnomaly) tidak boleh menambah latensi lebih dari 50 milidetik pada setiap transaksi mobile banking.", "Latensi Intersepsi FDS: ")
    add_bullet(doc, "Endpoint CMS Backoffice wajib merespons dalam waktu kurang dari 200 milidetik pada beban normal dan maksimal 500 milidetik pada beban puncak (P99).", "Waktu Respon CMS API: ")
    add_bullet(doc, "Sistem mampu menangani lonjakan transaksi serentak hingga minimal 500 request per detik (RPS) dengan rasio error < 0.01%.", "Kapasitas Konkurensi: ")
    
    add_heading_2(doc, "8.2 Keamanan Informasi, Kriptografi & Proteksi Privasi")
    add_bullet(doc, "Seluruh komunikasi data wajib menggunakan protokol TLS 1.3 dengan cipher suite modern. Akses HTTP otomatis dialihkan (301 redirect) ke HTTPS.", "Enkripsi Data in Transit: ")
    add_bullet(doc, "Password staf backoffice dan nasabah wajib di-hash menggunakan algoritma Argon2id atau BCrypt dengan work factor minimal 10. Data PIN disimpan dalam format salt-hash terisolasi.", "Enkripsi Kredensial: ")
    add_bullet(doc, "Sesuai amanat UU PDP No. 27 Tahun 2022, data sensitif nasabah (Nomor Rekening, NIK, dan Nomor HP) yang tampil pada antarmuka CMS wajib disamarkan (masking), misal: 0812-****-5678 atau 3404**********01.", "Penyembunyian Data Pribadi (Data Masking): ")
    add_bullet(doc, "Semua masukan dari pengguna backoffice dan nasabah wajib disanitasi menggunakan pustaka anti-XSS dan diikat menggunakan parameterized query (sqlx) untuk mencegah serangan SQL Injection.", "Sanitasi Input & Proteksi Injeksi: ")
    
    add_heading_2(doc, "8.3 Kepatuhan Regulasi Perbankan (Compliance Baseline)")
    add_bullet(doc, "Modul FDS dan CMS memenuhi 4 pilar anti-fraud OJK: pencegahan (limit, kontrol device), deteksi (monitoring anomali), investigasi (audit trail dan antrean alert), serta pemantauan.", "Pilar POJK No. 75/POJK.03/2016: ")
    add_bullet(doc, "Sistem menerapkan prinsip pemisahan tugas (Segregation of Duties). Petugas operasional CS yang menyetujui pindah device tidak memiliki kewenangan mengubah aturan deteksi FDS.", "Pilar SEOJK No. 29/SEOJK.03/2022 (MRTI BPR): ")
    
    add_heading_2(doc, "8.4 Auditability, Logging & Retensi Data")
    add_bullet(doc, "Setiap aktivitas CRUD pada modul CMS, login staf, eksekusi approval, serta perubahan status alert FDS wajib dicatat pada tabel 'audit_logs' secara persisten.", "Pencatatan Audit Trail: ")
    add_bullet(doc, "Seluruh catatan transaksi, log akses, dan rekaman audit FDS wajib disimpan selama minimal 5 (lima) tahun kalender sebelum dapat diarsipkan.", "Jangka Waktu Retensi: ")
    
    add_heading_2(doc, "8.5 Ketersediaan & Skalabilitas (Availability & Scalability)")
    add_bullet(doc, "Sistem ditargetkan memiliki tingkat ketersediaan (High Availability) minimal 99.9% uptime per bulan kalender, di luar jendela pemeliharaan resmi terjadwal.", "Target Ketersediaan: ")
    add_bullet(doc, "Apabila subsistem FDS mengalami kendala timeout atau kegagalan internal, sistem inti transaksi wajib menerapkan mekanisme 'Fail-Safe Alerting' (transaksi diproses dengan flag audit khusus tanpa memutus layanan nasabah umum, kecuali transaksi bernilai tinggi).", "Penanganan Kegagalan (Graceful Degradation): ")


def build_section_9(doc):
    add_heading_1(doc, "9. MATRIKS SKENARIO PENGUJIAN (UAT) & KRITERIA PENERIMAAN")
    
    add_heading_2(doc, "9.1 Matriks Skenario User Acceptance Testing (UAT)")
    add_p(doc, "Tabel berikut memuat 15 skenario pengujian fungsional dan keamanan kritis yang wajib diuji dan dinyatakan lulus (PASS) sebelum modul CMS dan FDS dirilis ke lingkungan produksi:")
    
    uat_matrix = [
        ["UAT-CMS-01", "Upload Banner Baru", "Admin mengunggah banner 1200x675 px dengan deep link '/deposit/open'.", "Banner tersimpan, berkas terunggah, dan muncul di mobile.", "PASS"],
        ["UAT-CMS-02", "Penjadwalan Banner", "Admin mengatur jadwal tayang banner mulai esok hari.", "Banner belum muncul di mobile hari ini, baru tampil esok.", "PASS"],
        ["UAT-CMS-03", "Editing T&C WYSIWYG", "Petugas legal mengubah klausul pasal PDP dan menekan Simpan.", "Konten terupdate di mobile dan tercatat di versi 1.1.", "PASS"],
        ["UAT-CMS-04", "Reordering Menu Dinamis", "Admin mengubah urutan menu QRIS menjadi posisi prioritas #1.", "Menu QRIS otomatis bergeser ke pojok kiri atas beranda mobile.", "PASS"],
        ["UAT-CMS-05", "Approval Pindah Perangkat", "Nasabah ganti HP, status PENDING. CS menekan 'Setujui'.", "Device baru aktif, device lama terputus, nasabah bisa login.", "PASS"],
        ["UAT-FDS-01", "Gagal Login Password 5x", "Simulasi salah password berturut-turut 5 kali pada akun nasabah.", "Akun terblokir sementara (FDS001) dan alert OPEN tercatat.", "PASS"],
        ["UAT-FDS-02", "Login dari Device Baru", "Akun valid login dari ID perangkat yang belum pernah terdaftar.", "Login ditolak (Rule A3) dan permohonan migrasi dibuat.", "PASS"],
        ["UAT-FDS-03", "Transfer Melampaui Batas", "Nasabah melakukan transfer tunggal bernilai Rp 6.000.000.", "Transaksi ditolak (Rule B9: Max Rp 5 Juta per tx).", "PASS"],
        ["UAT-FDS-04", "Akumulasi Limit Harian", "Nasabah melakukan transfer ke-6 hingga akumulasi mencapai Rp 26 Juta.", "Transaksi ke-6 ditolak (Rule B10: Max Rp 25 Juta / hari).", "PASS"],
        ["UAT-FDS-05", "Transaksi Jam 23:30 WIB", "Simulasi transfer keluar pada pukul 23:30 malam hari.", "Transfer dana keluar ditolak (Rule B3/FDS009) + Notif alert.", "PASS"],
        ["UAT-FDS-06", "Deteksi Structuring (B6)", "Transfer Rp 4.900.000 sebanyak 3 kali berturut dalam 15 menit.", "Transaksi ke-3 memicu tiket alert prioritas tinggi di CMS.", "PASS"],
        ["UAT-FDS-07", "Lompatan Geografis (B8)", "Login di Jogja (-7.79), 5 menit kemudian transaksi dari Medan (3.59).", "Transaksi ditolak karena kecepatan > 800 km/jam (Geo-velocity).", "PASS"],
        ["UAT-FDS-08", "Deteksi Rooted Device", "Aplikasi mobile dijalankan pada ponsel Android berpangkat Root.", "Aplikasi ditutup seketika (Rule F1 / FDS008) dengan peringatan.", "PASS"],
        ["UAT-FDS-09", "Akumulasi Alert Auto-Lock", "Akun nasabah memicu 5 alert OPEN dalam kurun waktu 45 menit.", "Akun otomatis masuk ke 'account_blocked', sesi diputus.", "PASS"],
        ["UAT-FDS-10", "Penyelesaian Alert (Review)", "Analis fraud membuka modal review, input catatan, pilih RESOLVED.", "Status alert berubah RESOLVED, audit analis tersimpan.", "PASS"]
    ]
    create_table(doc, ["ID Kasus Uji", "Nama Skenario UAT", "Langkah / Kondisi Pengujian", "Hasil yang Diharapkan", "Status"], uat_matrix, [1.0, 1.4, 1.9, 1.7, 0.5], ["center", "left", "left", "left", "center"])
    
    add_heading_2(doc, "9.2 Kriteria Keberhasilan & Definisi Selesai (Definition of Done)")
    add_p(doc, "Modul CMS dan FDS dinyatakan selesai dan siap dipromosikan ke tahap produksi apabila memenuhi kriteria berikut:")
    add_bullet(doc, "Seluruh skenario pengujian UAT pada tabel 9.1 dinyatakan PASS 100% tanpa ada blocker defect.", "1. Kelulusan UAT: ")
    add_bullet(doc, "Lulus pengujian penetrasi keamanan (Penetration Test) pihak ketiga independen tanpa temuan kerentanan tingkat High atau Critical.", "2. Security Sign-off: ")
    add_bullet(doc, "Dokumen petunjuk teknis operasional (Standard Operating Procedure / SOP) untuk tim Customer Service, Marketing, dan Fraud Analyst telah selesai disusun dan disosialisasikan.", "3. Kesiapan Operasional: ")
    add_bullet(doc, "Mendapatkan persetujuan tertulis resmi dari Komite Manajemen Risiko TI dan Direksi PT BPR Danagung.", "4. Persetujuan Direksi: ")


def build_section_10(doc):
    add_heading_1(doc, "10. LAMPIRAN & GLOSARIUM ISTILAH")
    
    add_heading_2(doc, "10.1 Glosarium Akronim & Istilah Teknis")
    glosarium = [
        ["BPR", "Bank Perekonomian Rakyat (d/h Bank Perkreditan Rakyat)."],
        ["CMS", "Content Management System: Aplikasi web internal untuk mengelola konten dan parameter operasional mobile banking."],
        ["FDS", "Fraud Detection System: Sistem otomasi pendeteksi dan pencegah transaksi mencurigakan serta kejahatan finansial."],
        ["POJK", "Peraturan Otoritas Jasa Keuangan: Regulasi resmi yang diterbitkan oleh OJK."],
        ["SEOJK", "Surat Edaran Otoritas Jasa Keuangan: Petunjuk teknis pelaksanaan regulasi perbankan dari OJK."],
        ["UU PDP", "Undang-Undang Pelindungan Data Pribadi (UU No. 27 Tahun 2022)."],
        ["CBS", "Core Banking System: Sistem basis data dan akuntansi utama pencatatan rekening dan mutasi bank."],
        ["RBAC", "Role-Based Access Control: Pengaturan hak akses berdasarkan tugas dan tanggung jawab jabatan fungsional staf."],
        ["JWT", "JSON Web Token: Standar industri aman untuk transmisi klaim sesi identitas antara client dan server."],
        ["Structuring", "Tindakan pemecahan transaksi nominal besar menjadi pecahan-pecahan kecil untuk menghindari pelaporan limit / deteksi."],
        ["Geo-Velocity", "Perhitungan kecepatan perpindahan fisik nasabah antara dua lokasi transaksi menggunakan rumus Haversine."],
        ["Deep Link", "Tautan URL internal yang langsung mengarahkan pengguna ke layar spesifik di dalam aplikasi mobile."]
    ]
    create_table(doc, ["Istilah / Akronim", "Definisi & Penjelasan Fungsional"], glosarium, [1.8, 4.7], ["left", "left"])
    
    add_heading_2(doc, "10.2 Referensi Regulasi & Standar Industri")
    add_bullet(doc, "Peraturan Otoritas Jasa Keuangan No. 75/POJK.03/2016 tentang Penerapan Strategi Anti Fraud bagi Bank Perkreditan Rakyat.")
    add_bullet(doc, "Surat Edaran Otoritas Jasa Keuangan No. 29/SEOJK.03/2022 tentang Penerapan Manajemen Risiko Teknologi Informasi pada BPR.")
    add_bullet(doc, "Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP).")
    add_bullet(doc, "Bank Indonesia: Standar Nasional Open API Pembayaran (SNAP) & Ketentuan Penyelenggaraan QRIS.")
    add_bullet(doc, "OWASP Top 10 Mobile and API Security Risks Baseline.")


def main():
    print("Mempersiapkan pembuatan dokumen PRD...")
    doc = create_document()
    
    print("Membuat Cover Page...")
    build_cover_page(doc)
    
    print("Membuat Section 1: Informasi Dokumen & Kontrol Revisi...")
    build_section_1(doc)
    
    print("Membuat Section 2: Ringkasan Eksekutif & Latar Belakang...")
    build_section_2(doc)
    
    print("Membuat Section 3: Stakeholder & RBAC...")
    build_section_3(doc)
    
    print("Membuat Section 4: Arsitektur Solusi & Model Data...")
    build_section_4(doc)
    
    print("Membuat Section 5: Kebutuhan Fungsional Modul CMS...")
    build_section_5(doc)
    
    print("Membuat Section 6: Kebutuhan Fungsional Modul FDS...")
    build_section_6(doc)
    
    print("Membuat Section 7: Spesifikasi API & Kontrak Data...")
    build_section_7(doc)
    
    print("Membuat Section 8: Kebutuhan Non-Fungsional (NFR)...")
    build_section_8(doc)
    
    print("Membuat Section 9: Matriks Skenario UAT...")
    build_section_9(doc)
    
    print("Membuat Section 10: Lampiran & Glosarium...")
    build_section_10(doc)
    
    output_filename = "PRD_CMS_dan_FDS_TOP_Mobile_Banking.docx"
    try:
        doc.save(output_filename)
        print(f"DOKUMEN BERHASIL DISIMPAN: {output_filename}")
        print(f"Ukuran Berkas: {os.path.getsize(output_filename)} bytes")
    except PermissionError:
        fallback_filename = "PRD_CMS_dan_FDS_TOP_Mobile_Banking_Updated.docx"
        doc.save(fallback_filename)
        print(f"File utama sedang dibuka di MS Word. Dokumen terbaru berhasil disimpan sebagai: {fallback_filename}")
        print(f"Ukuran Berkas: {os.path.getsize(fallback_filename)} bytes")

if __name__ == "__main__":
    main()
