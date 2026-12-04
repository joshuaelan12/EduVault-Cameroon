#!/usr/bin/env python3
"""Organize Cameroon past-question PDFs into EduVault-Cameroon/public/documents/ and emit docs_manifest.json."""
import os, re, shutil, json
from pathlib import Path

REPO   = Path(r"C:\Users\Elangwe\Desktop\Cameroon Past Questions\EduVault-Cameroon")
PUBLIC = REPO / "public" / "documents"

OLD  = Path(r"C:\Users\Elangwe\Desktop\Cameroon Past Questions\Cameroon Past Questions")
NEW  = OLD / "Cameroon Past Questions"
NEW2 = NEW / "Cameroon Past Questions"   # second download run nested one level deeper

CATEGORY_MAP = {
    "GCE O Level Past Questions":           ("gce",  "olevel"),
    "GCE A Level Past Questions":           ("gce",  "alevel"),   # hubs folder → francophone
    "University of Buea Past Questions":    ("ub",   None),
    "University of Bamenda Past Questions": ("uba",  None),
}

NOISE = re.compile(r'\b(pdf|download|next post|june|questions? and answers?)\b', re.I)


def extract_year(text):
    m = re.search(r'\b(1[89]\d\d|20\d\d)\b', text)
    return m.group() if m else "Unknown"


def extract_paper(text):
    for pat in [
        r'\bpaper\s*([123])\b',
        r'\bsujet\s*([123])\b',
        r'\bp([123])[-_\s.]',
        r'[-_]([123])(?:\.pdf|[-_\s]|$)',
    ]:
        m = re.search(pat, text, re.I)
        if m:
            return m.group(1)
    return "1"


def detect_level(fname, folder_default):
    fl = fname.lower()
    if re.search(r'a[\s-]level|advanced[\s-]level|\bal-\d{4}|a-level|alevel', fl):
        return "A-Level"
    if re.search(r'o[\s-]level|ordinary[\s-]level|\bol-\d{4}|o-level|olevel', fl):
        return "O-Level"
    return folder_default


def sanitize(name):
    return re.sub(r'[<>:"/\\|?*]', '_', name)


def to_slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:35]


def clean_title(raw):
    t = re.sub(NOISE, '', raw).strip()
    t = re.sub(r'\s+', ' ', t).strip(' -')
    return t[:120] if t else raw[:120]


manifest = {"gce_olevel": [], "gce_alevel": [], "ub": [], "uba": [], "francophone": []}
seen_dest = set()
id_counter = {}


def unique_id(base):
    id_counter[base] = id_counter.get(base, 0) + 1
    c = id_counter[base]
    return base if c == 1 else f"{base}-{c}"


def process_source(source_root):
    for cat_dir in sorted(source_root.iterdir()):
        if not cat_dir.is_dir() or cat_dir.name not in CATEGORY_MAP:
            continue
        exam, folder_level = CATEGORY_MAP[cat_dir.name]

        for sub_dir in sorted(cat_dir.iterdir()):
            if not sub_dir.is_dir():
                continue
            subject = re.sub(r'^\d+\s+', '', sub_dir.name)

            for pdf in sorted(sub_dir.glob("*.pdf")):
                fname = pdf.name
                # label is text before ' - ', else whole stem
                label = fname.rsplit(' - ', 1)[0] if ' - ' in fname else fname[:-4]

                year  = extract_year(label) or extract_year(fname) or "Unknown"
                paper = extract_paper(label) or extract_paper(fname) or "1"

                # Decide collection key
                if exam == "gce":
                    is_franco = (subject == "All Subjects (hubs)")
                    if is_franco:
                        collection = "francophone"
                        dest_level = "francophone"
                        dest_exam  = "francophone"
                    else:
                        level = detect_level(fname, "O-Level" if folder_level == "olevel" else "A-Level")
                        collection = "gce_olevel" if level == "O-Level" else "gce_alevel"
                        dest_level = "olevel" if level == "O-Level" else "alevel"
                        dest_exam  = "gce"
                else:
                    collection = exam
                    dest_level = None
                    dest_exam  = exam
                    level      = None

                # Destination
                safe_subj = sanitize(subject)
                if dest_level:
                    dest_dir = PUBLIC / dest_exam / dest_level / safe_subj
                else:
                    dest_dir = PUBLIC / dest_exam / safe_subj
                dest_dir.mkdir(parents=True, exist_ok=True)

                safe_fname = sanitize(fname)
                dest = dest_dir / safe_fname
                dkey = str(dest).lower()
                if dkey not in seen_dest:
                    seen_dest.add(dkey)
                    shutil.copy2(pdf, dest)

                # URL path (relative to public/)
                url = '/' + dest.relative_to(REPO / "public").as_posix()

                title = clean_title(label)
                if not title or title.lower() in ('download', 'next post'):
                    title = f"{subject} Paper {paper} {year}"

                # Determine display level for GCE
                if collection == "gce_olevel":
                    disp_level = "O-Level"
                elif collection == "gce_alevel":
                    disp_level = "A-Level"
                else:
                    disp_level = None

                # Exam type for francophone
                if collection == "francophone":
                    if re.search(r'\bBEPC\b', label + fname, re.I):
                        franco_exam = "BEPC"
                    elif re.search(r'\bPROBAT', label + fname, re.I):
                        franco_exam = "Probatoire"
                    else:
                        franco_exam = "BAC"
                else:
                    franco_exam = None

                slug_parts = [dest_exam if dest_exam != "francophone" else "fr"]
                if disp_level:
                    slug_parts.append("ol" if disp_level == "O-Level" else "al")
                slug_parts.extend([to_slug(subject), year, f"p{paper}"])
                doc_id = unique_id("-".join(slug_parts))

                entry = {
                    "id": doc_id,
                    "title": title,
                    "level": disp_level,
                    "subject": subject,
                    "year": year,
                    "paper": paper,
                    "filePath": url,
                    "examType": "GCE" if exam == "gce" and not is_franco else (franco_exam or exam.upper()),
                }
                if franco_exam:
                    entry["francoExamType"] = franco_exam

                manifest[collection].append(entry)


for src in [OLD, NEW, NEW2]:
    if src.is_dir():
        process_source(src)

with open(REPO / "docs_manifest.json", 'w', encoding='utf-8') as f:
    json.dump(manifest, f, indent=2, ensure_ascii=False)

total = sum(len(v) for v in manifest.values())
for k, v in manifest.items():
    print(f"  {k}: {len(v)}")
print(f"  TOTAL: {total}")
print("docs_manifest.json written.")
