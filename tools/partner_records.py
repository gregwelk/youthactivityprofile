"""Keep the international partner records in step.

Greg's two tracking files live OUTSIDE this public repository (they hold contact emails):
  YAP Partner Countries.xlsx                 one row per country (the master list)
  YAP Partner Countries - Approval Record.docx  one box per country with tick boxes, for map verification

What this does
  1. (optional) --responses <Microsoft Forms export .xlsx>: adds each new response from the
     "Join the YAP International Community" form as a row in the master list (or fills in the
     empty cells of that country's existing row). Greg's own columns (Approved, Approved by, date) are never
     filled from the form.
  2. Upgrades old status names (Interested/Translation/Pilot/Live) to the five stages.
  3. Rebuilds the Approval Record .docx from the master list.
  4. Prints the lines for data/partners.js: only rows with Approved for public listing = Yes,
     and only the fields whose Show column is Yes.

Usage: python3 tools/partner_records.py --xlsx "YAP Partner Countries.xlsx" --docx "YAP Partner Countries - Approval Record.docx" [--responses export.xlsx]
"""
import argparse, copy, datetime, json, re
import openpyxl
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.styles import PatternFill, Font, Alignment
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

STAGES = ["Exploring", "Translating", "Piloting", "Implementing", "Scaling"]
OLD = {"Interested": "Exploring", "Translation": "Translating", "Pilot": "Piloting", "Live": "Scaling"}
COLS = ["No.", "Country", "Lead institution", "Lead contact", "Contact email (internal only)", "Language(s)", "Status",
        "Approved for public listing", "Show on map", "Show institution", "Show contact name", "Approved by",
        "Approval date", "Country page link", "Publications", "Notes",
        "Date submitted", "Source", "Partner agreed to be listed", "Joined International Community"]
YELLOW = PatternFill("solid", fgColor="FFF8D6")

# Form question (start of its title) -> spreadsheet column. Keep in step with docs/forms-setup.md.
FORM_MAP = [
    ("Your name", "Lead contact"), ("Your email", "Contact email (internal only)"),
    ("Institution", "Lead institution"), ("Country", "Country"), ("Language", "Language(s)"),
    ("Which stage", "Status"), ("Publications", "Publications"),
    ("May we list your country", "Partner agreed to be listed"),
    ("What may we show", "__show"), ("Join the YAP International Community", "Joined International Community"),
    ("Anything else", "Notes"), ("Completion time", "Date submitted"),
]

def norm_stage(v):
    v = str(v or "").strip()
    if v in OLD:
        return OLD[v]
    for s in STAGES:
        if s.lower() in v.lower():
            return s
    return v

def load(path):
    wb = openpyxl.load_workbook(path)
    ws = wb["Partners"]
    # add new columns if this is an older copy of the sheet
    have = [c.value for c in ws[1]]
    for i, name in enumerate(COLS, start=1):
        if i > len(have) or have[i - 1] != name:
            if i > len(have):
                ws.cell(1, i, name).font = Font(bold=True)
                ws.cell(1, i).fill = copy.copy(ws.cell(1, 1).fill)
                ws.cell(1, i).alignment = Alignment(wrap_text=True, vertical="top")
                ws.column_dimensions[openpyxl.utils.get_column_letter(i)].width = 16
                for r in range(2, 32):
                    ws.cell(r, i).fill = YELLOW
    return wb, ws

def rows(ws):
    out = []
    for r in range(2, ws.max_row + 1):
        d = {COLS[i]: ws.cell(r, i + 1).value for i in range(len(COLS))}
        d["_row"] = r
        out.append(d)
    return out

def merge_responses(ws, path):
    rws = openpyxl.load_workbook(path, data_only=True).active
    head = [str(c.value or "") for c in rws[1]]
    def col_for(title):
        for prefix, col in FORM_MAP:
            if title.strip().lower().startswith(prefix.lower()):
                return col
        return None
    existing = rows(ws)
    added = 0
    for vals in rws.iter_rows(min_row=2, values_only=True):
        rec = {}
        for t, v in zip(head, vals):
            c = col_for(t)
            if c and v not in (None, ""):
                rec[c] = v
        if not rec.get("Country"):
            continue
        show = str(rec.pop("__show", "") or "")
        rec["Show on map"] = "Yes" if "map" in show.lower() else "No"
        rec["Show institution"] = "Yes" if "institution" in show.lower() else "No"
        rec["Show contact name"] = "Yes" if "name" in show.lower() else "No"
        for k in ("Partner agreed to be listed", "Joined International Community"):
            if k in rec:
                rec[k] = "Yes" if str(rec[k]).lower().startswith("yes") else "No"
        if "Status" in rec:
            rec["Status"] = norm_stage(rec["Status"])
        if isinstance(rec.get("Date submitted"), datetime.datetime):
            rec["Date submitted"] = rec["Date submitted"].strftime("%B %-d, %Y")
        rec["Source"] = "Form"
        match = [e for e in existing if str(e["Country"] or "").strip().lower() == str(rec["Country"]).strip().lower()]
        if match:
            r = match[0]["_row"]
        else:
            empty = [e for e in existing if not e["Country"]]
            r = empty[0]["_row"] if empty else ws.max_row + 1
            ws.cell(r, 1, r - 1)
            ws.cell(r, COLS.index("Approved for public listing") + 1, "No")
            added += 1
        for k, v in rec.items():
            c = COLS.index(k) + 1
            cur = ws.cell(r, c).value
            if k == "Notes" and cur not in (None, "") and str(v) not in str(cur):
                ws.cell(r, c, "%s | Form: %s" % (cur, v))
            elif cur in (None, "") or k in ("Status", "Date submitted", "Source", "Show on map", "Show institution",
                                            "Show contact name", "Partner agreed to be listed", "Joined International Community"):
                ws.cell(r, c, v)
        existing = rows(ws)
    return added

def save_xlsx(wb, ws, path):
    for r in range(2, ws.max_row + 1):
        c = ws.cell(r, COLS.index("Status") + 1)
        if c.value:
            c.value = norm_stage(c.value)
    ws.data_validations.dataValidation = []
    dv = DataValidation(type="list", formula1='"%s"' % ",".join(STAGES), allow_blank=True)
    dv.add("G2:G200"); ws.add_data_validation(dv)
    yn = DataValidation(type="list", formula1='"Yes,No"', allow_blank=True)
    yn.add("H2:K200"); yn.add("S2:T200"); ws.add_data_validation(yn)
    rm = wb["Read me"]
    rm["A4"] = "• One row per country. New rows come from the “Join the YAP International Community” form (Source = Form) or are typed in by hand."
    rm["A5"] = "• Status uses the five stages: Exploring, Translating, Piloting, Implementing, Scaling. Cells shaded yellow are for you to fill in; Status and the Yes/No columns have drop-down lists."
    rm["A6"] = "• A country appears on youthactivityprofile.org only when YOU set “Approved for public listing” to Yes. “Partner agreed to be listed” is the partner’s own answer on the form; the three “Show …” columns decide what appears."
    rm["A8"] = "• Keep this sheet and the Word approval record in step: Claude rebuilds the Word file from this sheet. When something changes, upload this file (and any new form export) to the project and say which countries changed."
    wb.save(path)

def tick(on):
    return "☒" if on else "☐"

def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    sh = OxmlElement("w:shd"); sh.set(qn("w:val"), "clear"); sh.set(qn("w:color"), "auto"); sh.set(qn("w:fill"), hexcolor)
    tcPr.append(sh)

def build_docx(ws, path):
    data = [d for d in rows(ws) if d["Country"]]
    doc = Document()
    st = doc.styles["Normal"]; st.font.name = "Calibri"; st.font.size = Pt(10.5)
    doc.add_heading("YAP Partner Countries: Approval Record", 0)
    doc.add_paragraph("youthactivityprofile.org · International Applications · rebuilt %s from “YAP Partner Countries.xlsx”"
                      % datetime.date.today().strftime("%B %-d, %Y"))
    doc.add_heading("How to use this file", 1)
    for t in [
        "Each country has one box. This file is rebuilt from the spreadsheet, so make changes in the spreadsheet (or tick boxes here and tell Claude, who will copy them into the spreadsheet).",
        "Stages: Exploring → Translating → Piloting → Implementing → Scaling. The stage sets the country’s colour on the map.",
        "A country goes on the website only when “Approved for public listing” is ticked. “Partner agreed” is the partner’s own answer on the form. The “What may be shown” boxes control exactly what appears: country on map, institution, contact name.",
        "Contact emails stay in this file and the spreadsheet. They are never published.",
    ]:
        doc.add_paragraph(t, style="List Bullet")
    live = [d["Country"] for d in data if str(d["Approved for public listing"]).lower() == "yes"]
    doc.add_paragraph("Currently approved for the website: " + (", ".join(live) or "none") + ".")
    for i, d in enumerate(data, 1):
        doc.add_paragraph()
        t = doc.add_table(rows=0, cols=2); t.style = "Table Grid"; t.alignment = WD_TABLE_ALIGNMENT.CENTER
        def row(label, value, hint=None):
            c = t.add_row().cells
            c[0].text = label; c[0].paragraphs[0].runs[0].bold = True; c[0].width = Cm(4.5); c[1].width = Cm(12)
            c[1].text = str(value if value not in (None,) else "")
            if hint:
                p = c[1].add_paragraph(); r = p.add_run(hint); r.italic = True; r.font.size = Pt(8.5); r.font.color.rgb = RGBColor(0x66, 0x66, 0x66)
        h = t.add_row().cells; m = h[0].merge(h[1]); m.text = "Country %d: %s" % (i, d["Country"])
        m.paragraphs[0].runs[0].bold = True; shade(m, "314D9E"); m.paragraphs[0].runs[0].font.color.rgb = RGBColor(255, 255, 255)
        stage = norm_stage(d["Status"])
        yes = lambda k: str(d.get(k) or "").lower() == "yes"
        row("Country", d["Country"])
        row("Lead institution", d["Lead institution"] or "")
        row("Lead contact", d["Lead contact"] or "", "Shown on the site only if ticked below")
        row("Contact email", d["Contact email (internal only)"] or "", "Internal only: never published")
        row("Language(s)", d["Language(s)"] or "")
        row("Stage", "   ".join("%s %s" % (tick(stage == s), s) for s in STAGES), "Sets the country's colour on the map")
        row("Partner agreed", "%s Partner agreed to be listed on the map     %s Joined the YAP International Community"
            % (tick(yes("Partner agreed to be listed")), tick(yes("Joined International Community"))))
        row("Public listing", "%s Approved for public listing on youthactivityprofile.org" % tick(yes("Approved for public listing")),
            "Nothing about this country goes on the site until this is ticked")
        row("What may be shown", "%s Country on map     %s Institution     %s Contact name"
            % (tick(yes("Show on map")), tick(yes("Show institution")), tick(yes("Show contact name"))))
        row("Approved by", d["Approved by"] or "")
        row("Approval date", d["Approval date"] or "")
        row("Country page link", d["Country page link"] or "", "Optional, once a country page exists")
        row("Publications", d["Publications"] or "", "Optional: citations or DOIs")
        row("Submitted", " · ".join(str(x) for x in [d.get("Date submitted"), d.get("Source")] if x))
        row("Notes", d["Notes"] or "")
    doc.save(path)

def partners_js(ws):
    out = []
    for d in rows(ws):
        if not d["Country"] or str(d["Approved for public listing"]).lower() != "yes" or str(d["Show on map"]).lower() != "yes":
            continue
        e = {"country": d["Country"], "status": norm_stage(d["Status"]) or "Exploring"}
        if str(d["Show institution"]).lower() == "yes" and d["Lead institution"]:
            e["institution"] = d["Lead institution"]
        if str(d["Show contact name"]).lower() == "yes" and d["Lead contact"]:
            e["contact"] = d["Lead contact"]
        if d["Language(s)"]:
            e["languages"] = [x.strip() for x in re.split(r"[,;/]", str(d["Language(s)"])) if x.strip()]
        if d["Country page link"]:
            e["page"] = d["Country page link"]
        out.append("  " + json.dumps(e, ensure_ascii=False) + ",")
    return "\n".join(out)

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--xlsx", required=True); ap.add_argument("--docx", required=True); ap.add_argument("--responses")
    a = ap.parse_args()
    wb, ws = load(a.xlsx)
    if a.responses:
        print("New countries from the form:", merge_responses(ws, a.responses))
    save_xlsx(wb, ws, a.xlsx)
    build_docx(ws, a.docx)
    print("partners.js lines (approved only):\n" + partners_js(ws))
