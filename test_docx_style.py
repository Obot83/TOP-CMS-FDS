import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
import os

doc = docx.Document()
tbl = doc.add_table(rows=2, cols=2)
tblPr = tbl._tbl.tblPr
borders = parse_xml(f'''
    <w:tblBorders {nsdecls("w")}>
        <w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
        <w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
        <w:insideH w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
        <w:insideV w:val="none"/>
        <w:left w:val="none"/>
        <w:right w:val="none"/>
    </w:tblBorders>
''')
tblPr.append(borders)
doc.save("test_out.docx")
print("Saved test_out.docx successfully, size:", os.path.getsize("test_out.docx"))
os.remove("test_out.docx")
