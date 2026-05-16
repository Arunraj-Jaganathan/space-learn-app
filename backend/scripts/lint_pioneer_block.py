"""One-off lint for pipe-delimited blocks in question_content.py."""

from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
text = (root / "app" / "question_content.py").read_text(encoding="utf-8")

for name in ("_CADET_BLOCK", "_EXPLORER_BLOCK", "_PIONEER_BLOCK"):
    m = re.search(rf"{name}: Final\[str\] = r\"\"\"(.*?)\"\"\"", text, re.S)
    if not m:
        print(name, "not found")
        sys.exit(1)
    rows = []
    for raw in m.group(1).strip().splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        rows.append(line)
    bad = []
    for idx, line in enumerate(rows, start=1):
        parts = line.split("|")
        if len(parts) != 6:
            bad.append((idx, line, "field_count"))
            continue
        try:
            a = int(parts[-1])
        except ValueError:
            bad.append((idx, line, "answer_int"))
            continue
        if a not in (0, 1, 2, 3):
            bad.append((idx, line, f"answer_{a}"))
    print(name, "lines", len(rows), "bad", len(bad))
    for entry in bad:
        print(" ", entry)
