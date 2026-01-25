#!/usr/bin/env python3
"""Extract a chosen archive zip into candidates/.

Usage:
  python3 tools/extract_archive.py archives/backend/<zipname>.zip
  python3 tools/extract_archive.py archives/frontend/<zipname>.zip --dest-name backend_foo

Notes:
- This is meant for local inspection and comparison.
- Extracted output lives under `candidates/`.
"""

from __future__ import annotations

import argparse
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def safe_name(p: str) -> str:
    return "".join(ch if ch.isalnum() or ch in "-_." else "_" for ch in p)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("zip_path", help="Path to zip (usually under archives/)")
    ap.add_argument("--dest-name", help="Optional custom folder name under candidates/")
    args = ap.parse_args()

    zp = (ROOT / args.zip_path).resolve() if not Path(args.zip_path).is_absolute() else Path(args.zip_path)
    if not zp.exists():
        raise SystemExit(f"Zip not found: {zp}")

    # Decide bucket by parent folder
    bucket = "misc"
    parts = zp.parts
    if "backend" in parts:
        bucket = "backend"
    elif "frontend" in parts:
        bucket = "frontend"

    name = args.dest_name or safe_name(zp.stem)
    dest = ROOT / "candidates" / bucket / name

    if dest.exists():
        shutil.rmtree(dest)
    dest.mkdir(parents=True, exist_ok=True)

    with zipfile.ZipFile(zp) as z:
        z.extractall(dest)

    print(f"Extracted {zp.name} -> {dest.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
