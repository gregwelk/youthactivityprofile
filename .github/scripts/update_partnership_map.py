"""Keep the YAP Partnership map (us/tracker/) up to date.

data/us-partnership.csv  one line per school, district or partner that agreed to be shown on the map:
                         date,name,type,role,city,state,stage,contact
                         Never emails. The contact name is only kept when the person ticked "show my name".

A new form response is added. If the same name in the same state is already listed, its line is updated
instead (so filling in the form again is how a school moves to a new stage).

Usage:
  update_partnership_map.py --payload '<JSON sent by Power Automate>'
  update_partnership_map.py --name "..." --state "..." --stage "..." [--role ...] [--city ...] [--contact ...] [--remove]
"""
import argparse, csv, datetime, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = os.path.join(ROOT, "data", "us-partnership.csv")
FIELDS = ["date", "name", "type", "role", "city", "state", "stage", "contact"]
STAGES = ["Exploring", "Planning", "Piloting", "Implementing", "Sustaining"]
STATES = {"AL": "Alabama", "AK": "Alaska", "AZ": "Arizona", "AR": "Arkansas", "CA": "California", "CO": "Colorado",
          "CT": "Connecticut", "DE": "Delaware", "DC": "District of Columbia", "FL": "Florida", "GA": "Georgia",
          "HI": "Hawaii", "ID": "Idaho", "IL": "Illinois", "IN": "Indiana", "IA": "Iowa", "KS": "Kansas",
          "KY": "Kentucky", "LA": "Louisiana", "ME": "Maine", "MD": "Maryland", "MA": "Massachusetts",
          "MI": "Michigan", "MN": "Minnesota", "MS": "Mississippi", "MO": "Missouri", "MT": "Montana",
          "NE": "Nebraska", "NV": "Nevada", "NH": "New Hampshire", "NJ": "New Jersey", "NM": "New Mexico",
          "NY": "New York", "NC": "North Carolina", "ND": "North Dakota", "OH": "Ohio", "OK": "Oklahoma",
          "OR": "Oregon", "PA": "Pennsylvania", "RI": "Rhode Island", "SC": "South Carolina", "SD": "South Dakota",
          "TN": "Tennessee", "TX": "Texas", "UT": "Utah", "VT": "Vermont", "VA": "Virginia", "WA": "Washington",
          "WV": "West Virginia", "WI": "Wisconsin", "WY": "Wyoming", "PR": "Puerto Rico"}
BY_NAME = {v.lower(): v for v in STATES.values()}

def clean(s, n=120):
    s = re.sub(r"\s+", " ", str(s or "")).strip()
    s = re.sub(r"[<>]", "", s)
    return s[:n]

def state_of(s):
    t = clean(s).replace(".", "")
    return STATES.get(t.upper()) or BY_NAME.get(t.lower())

def stage_of(s):
    t = clean(s).lower()
    for st in STAGES:
        if st.lower() in t:
            return st
    return None

def role_of(s, kind=""):
    t = (clean(s) + " " + clean(kind)).lower()
    if "ambassador" in t or "district" in t:
        return "Ambassador", "District"
    if "partner" in t or "research" in t or "organization" in t or "state" in t:
        return "Partner", "Organization"
    return "Champion", "School"

def yes(v):
    if isinstance(v, bool):
        return v
    return clean(v).lower().startswith(("yes", "true", "i agree", "agree"))

def describe(d):
    out = []
    for k, v in (d or {}).items():
        t = str(v)
        out.append(f"{k}: " + (f"<{len(t)} characters hidden>" if "@" in t or len(t) > 40 else repr(t)))
    return "{" + ", ".join(out)[:300] + "}"

def read():
    if not os.path.exists(DATA):
        return []
    with open(DATA, newline="", encoding="utf-8-sig") as f:
        return [r for r in csv.DictReader(f) if r.get("name")]

def write(rows):
    rows.sort(key=lambda r: (r["state"], r["name"].lower()))
    with open(DATA, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS, lineterminator="\n", extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--payload", default="")
    for k in ["name", "state", "stage", "role", "city", "contact", "date"]:
        ap.add_argument("--" + k, default="")
    ap.add_argument("--remove", action="store_true")
    a = ap.parse_args()
    today = a.date or datetime.date.today().isoformat()
    rows = read()

    p = {}
    if a.payload.strip() not in ("", "null", "{}"):
        try:
            p = json.loads(a.payload)
        except ValueError:
            print("::warning::The event payload is not valid JSON; nothing was added.")
            p = {}
        if isinstance(p, dict) and isinstance(p.get("client_payload"), dict):
            p = p["client_payload"]
        if p and not yes(p.get("show_on_map", "")):
            print("Skipped: the person did not agree to be shown on the map.")
            write(rows)
            return 0
        contact = clean(p.get("contact")) if yes(p.get("show_contact", "")) else ""
        src = dict(name=p.get("name"), state=p.get("state"), stage=p.get("stage"), role=p.get("role"),
                   kind=p.get("type", ""), city=p.get("city"), contact=contact)
    else:
        src = dict(name=a.name, state=a.state, stage=a.stage, role=a.role, kind="", city=a.city, contact=clean(a.contact))

    if not clean(src["name"]):
        if p or a.name:
            print(f"::warning::No name found in what was sent ({describe(p)}).")
        write(rows)
        print(f"{len(rows)} entries on the map.")
        return 0

    name, state = clean(src["name"]), state_of(src["state"])
    if not state:
        print(f"::warning::State not recognized ({clean(src['state'])!r}); nothing was added.")
        write(rows)
        return 0
    match = [r for r in rows if r["name"].lower() == name.lower() and r["state"] == state]
    if a.remove:
        rows = [r for r in rows if r not in match]
        print(f"Removed {name} ({state})." if match else f"{name} ({state}) was not on the map.")
        write(rows)
        return 0
    stage = stage_of(src["stage"]) or (match[0]["stage"] if match else "Exploring")
    role, kind = role_of(src["role"], src["kind"])
    entry = dict(date=today, name=name, type=kind, role=role, city=clean(src["city"], 60), state=state, stage=stage,
                 contact=src["contact"])
    if match:
        old = match[0]
        entry["date"] = old["date"] or today
        entry["name"] = old["name"]
        if not entry["city"]:
            entry["city"] = old["city"]
        rows = [r for r in rows if r not in match]
        print(f"Updated {name} ({state}): {old['stage']} -> {stage}.")
    else:
        print(f"Added {name} ({state}) as a {role} at the {stage} stage.")
    rows.append(entry)
    write(rows)
    print(f"{len(rows)} entries on the map.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
