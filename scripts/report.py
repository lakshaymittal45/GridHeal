import re, shutil
from pathlib import Path
from docx import Document
from docx.shared import Mm, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH as A
from docx.enum.table import WD_TABLE_ALIGNMENT
import win32com.client as com
import pymupdf as fitz

doc = Document()
s = doc.sections[0]
s.page_width = Mm(210)
s.page_height = Mm(297)
s.top_margin = Mm(22)
s.bottom_margin = Mm(22)
s.left_margin = Mm(25)
s.right_margin = Mm(21)
navy = "133050"
teal = "087778"


def style(r, size=12, color="162536", bold=False):
    r.font.name = "Times New Roman"
    r.font.size = Pt(size)
    r.font.color.rgb = RGBColor.from_string(color)
    r.bold = bold


normal = doc.styles["Normal"]
style(normal)
normal.paragraph_format.line_spacing = 1.5
normal.paragraph_format.space_after = Pt(6)
normal.paragraph_format.alignment = A.JUSTIFY
p = s.header.paragraphs[0]
style(
    p.add_run(
        "GRIDHEAL     /     EEE1009                                          ELECTRICAL ENGINEERING"
    ),
    9,
    teal,
    True,
)
p = s.footer.paragraphs[0]
p.alignment = A.RIGHT
style(p.add_run("Punjab Engineering College, Chandigarh      •      "), 10, navy)
field = OxmlElement("w:fldSimple")
field.set(qn("w:instr"), "PAGE")
p._p.append(field)
pages = Path("docs/PROJECT_REPORT.md").read_text(encoding="utf8").split("\n---\n")
for num, page in enumerate(pages, 1):
    table = None
    code = False
    for line in page.splitlines():
        if line.startswith("```"):
            code = not code
            continue
        if line.startswith("|"):
            if line.startswith("|---"):
                continue
            cells = line.strip("|").split("|")
            if table is None:
                table = doc.add_table(0, len(cells))
                table.alignment = WD_TABLE_ALIGNMENT.CENTER
                table.autofit = False
                weights = {
                    4: [138, 25],
                    20: [44, 54, 65],
                    21: [38, 18, 30, 24, 24, 29],
                    23: [32, 36, 95],
                    25: [73, 45, 45],
                    26: [39, 64, 60],
                    30: [18, 45, 23, 23, 23, 31],
                    31: [24, 72, 67],
                }[num]
                for col, w in zip(table.columns, weights):
                    col.width = Mm(w)
            row = table.add_row()
            n = len(table.rows)
            for c, t, w in zip(row.cells, cells, weights):
                c.width = Mm(w)
                pp = c.paragraphs[0]
                pp.alignment = A.LEFT
                pp.paragraph_format.space_before = Pt(3)
                pp.paragraph_format.space_after = Pt(3)
                pp.paragraph_format.line_spacing = 1.05
                style(pp.add_run(t), 10.5, "FFFFFF" if n == 1 else navy, n == 1)
                shade = OxmlElement("w:shd")
                shade.set(
                    qn("w:fill"),
                    navy if n == 1 else "E5F2F4" if n % 2 == 0 else "F3F7FA",
                )
                c._tc.get_or_add_tcPr().append(shade)
            continue
        table = None
        if not line.strip():
            continue
        p = doc.add_paragraph()
        if num == 1:
            p.alignment = A.CENTER
        if line.startswith("#"):
            main = line.startswith("# ")
            p.style = "Heading 1" if main else "Heading 2"
            p.alignment = A.CENTER if num == 1 else A.LEFT
            p.paragraph_format.space_before = Pt(0 if main else 5)
            p.paragraph_format.space_after = Pt(10 if main else 5)
            p.paragraph_format.line_spacing = 1.06
            if main and num > 1:
                p.paragraph_format.page_break_before = True
            style(
                p.add_run(line.lstrip("# ")),
                (32 if num == 1 else 19) if main else 14,
                navy if main else teal,
                True,
            )
        elif line.startswith("!["):
            caption, file = re.match(r"!\[(.+)\]\((.+)\)", line).groups()
            p.alignment = A.CENTER
            p.paragraph_format.line_spacing = 1
            p.paragraph_format.space_after = Pt(2)
            p.add_run().add_picture(
                "docs/" + file,
                width=Mm({1: 149, 13: 145, 21: 128, 22: 142, 33: 142}.get(num, 155)),
            )
            p = doc.add_paragraph()
            p.alignment = A.CENTER
            p.paragraph_format.line_spacing = 1
            style(p.add_run(caption), 10, teal, True)
        elif code:
            p.alignment = A.LEFT
            p.paragraph_format.line_spacing = 1
            p.paragraph_format.space_after = Pt(1)
            r = p.add_run(line)
            style(r, 10, navy)
            r.font.name = "Consolas"
        elif line.startswith("**") or line.startswith("Table "):
            p.alignment = A.CENTER
            p.paragraph_format.line_spacing = 1.14
            style(p.add_run(line.strip("*")), 11, teal, True)
        else:
            style(p.add_run(line))
dest = Path("GridHeal_Project_Report.docx").resolve()
doc.save(dest)
word = com.DispatchEx("Word.Application")
word.Visible = False
word.DisplayAlerts = 0
try:
    d = word.Documents.Open(str(dest), ReadOnly=True)
    d.ExportAsFixedFormat(str(dest.with_suffix(".pdf")), 17)
    d.Close(False)
finally:
    word.Quit()
shutil.copyfile(dest.with_suffix(".pdf"), "frontend/public/GridHeal_Project_Report.pdf")
pdf = fitz.open("GridHeal_Project_Report.pdf")
for i, p in enumerate(pdf):
    lines = p.get_text().strip().splitlines()
    print(i + 1, len(p.get_text()), " ".join(lines[1:4])[:46])
