#!/usr/bin/env python3
"""Download current-season JSON datasets from OpenFootball and normalize fixtures."""
import datetime as dt
import io
import json
import re
import urllib.request
import zipfile
from pathlib import Path

REPO_ZIP = "https://codeload.github.com/openfootball/football.json/zip/refs/heads/master"
OUT = Path("data/matches.json")
YEAR = dt.datetime.now(dt.timezone.utc).year
SEASON_DIRS = {f"{YEAR}-{str(YEAR+1)[-2:]}", str(YEAR)}
UA = "SPORT-PREDICTOR-AI-data-sync/1.0"

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as r:
        return r.read()

def parse_date(value):
    if not value:
        return None
    s = str(value).strip()
    # OpenFootball examples primarily use YYYY-MM-DD; preserve provided time if present.
    return s

def main():
    archive = fetch(REPO_ZIP)
    zf = zipfile.ZipFile(io.BytesIO(archive))
    normalized, errors = [], []
    for name in zf.namelist():
        parts = name.split("/")
        if len(parts) < 3 or parts[1] not in SEASON_DIRS or not name.lower().endswith(".json"):
            continue
        try:
            raw = json.loads(zf.read(name).decode("utf-8-sig"))
            competition = raw.get("name") or Path(name).stem
            for i, m in enumerate(raw.get("matches", [])):
                home, away = m.get("team1"), m.get("team2")
                if not home or not away:
                    continue
                score = m.get("score") or {}
                ft = score.get("ft")
                finished = isinstance(ft, list) and len(ft) == 2 and all(isinstance(x, int) for x in ft)
                normalized.append({
                    "id": f"{Path(name).stem}-{i}-{m.get('date','')}-{home}-{away}",
                    "competition": competition,
                    "date": parse_date(m.get("date")),
                    "round": m.get("round"),
                    "home": home,
                    "away": away,
                    "status": "finished" if finished else "scheduled",
                    "score_ft": ft if finished else None,
                    "source_file": name
                })
        except Exception as exc:
            errors.append(f"{name}: {exc}")
    normalized.sort(key=lambda x: (x["date"] or "9999", x["competition"], x["home"]))
    result = {
        "source": "OpenFootball football.json (CC0/public domain)",
        "source_url": "https://github.com/openfootball/football.json",
        "updated_at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
        "season_directories": sorted(SEASON_DIRS),
        "match_count": len(normalized),
        "warnings": errors[:20],
        "matches": normalized
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved {len(normalized)} matches to {OUT}")
    if not normalized:
        raise SystemExit("No matches found. Check upstream archive structure before publishing.")

if __name__ == "__main__":
    main()
