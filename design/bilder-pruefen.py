#!/usr/bin/env python3
"""Prüft die Kartenbilder in bilder/ gegen die Kartenliste in index.html.

python3 design/bilder-pruefen.py               zeigt, was fehlt oder nicht passt
python3 design/bilder-pruefen.py --umwandeln   macht vorher aus PNG/JPG passende WebP-Dateien
Braucht Pillow: pip install pillow
"""
import re
import sys
from pathlib import Path

from PIL import Image

WURZEL = Path(__file__).resolve().parent.parent
BILDER = WURZEL / "bilder"
SEITE = 1024
MAX_KB = 400
VORHANDEN = {"zeus", "hera"}  # ältere, kleinere Gemälde, bleiben wie sie sind

regeln = (WURZEL / "index.html").read_text(encoding="utf-8").split("/*RULES-END*/")[0]
karten = dict(re.findall(r"\{ id: '(\w+)', name: '([^']+)'", regeln))
fehler = []

if "--umwandeln" in sys.argv:
    for datei in sorted(BILDER.iterdir()):
        ziel = datei.with_suffix(".webp")
        if datei.suffix.lower() not in (".png", ".jpg", ".jpeg") or datei.stem not in karten:
            continue
        if ziel.exists():
            fehler.append(f"{datei.name}: {ziel.name} gibt es schon, nicht umgewandelt")
            continue
        with Image.open(datei) as bild:
            if bild.width != bild.height:
                fehler.append(f"{datei.name}: nicht quadratisch ({bild.width} × {bild.height}), nicht umgewandelt")
                continue
            bild.convert("RGB").resize((SEITE, SEITE), Image.LANCZOS).save(ziel, quality=85, method=6)
        datei.unlink()
        print(f"umgewandelt: {ziel.name}")

for datei in sorted(BILDER.iterdir()):
    if datei.suffix != ".webp" or datei.stem not in karten:
        fehler.append(f"{datei.name}: gehört zu keiner Karte oder ist kein .webp")
        continue
    if datei.stem in VORHANDEN:
        continue
    with Image.open(datei) as bild:
        if bild.format != "WEBP":
            fehler.append(f"{datei.name}: ist in Wahrheit {bild.format}")
        if bild.size != (SEITE, SEITE):
            fehler.append(f"{datei.name}: {bild.width} × {bild.height} statt {SEITE} × {SEITE}")
    if datei.stat().st_size > MAX_KB * 1024:
        fehler.append(f"{datei.name}: {datei.stat().st_size // 1024} KB, höchstens {MAX_KB}")

fehlt = [k for k in karten if not (BILDER / f"{k}.webp").exists()]
print(f"{len(karten) - len(fehlt)} von {len(karten)} Bildern da.")
if fehlt:
    print("Fehlt noch: " + ", ".join(fehlt))
for f in fehler:
    print("FEHLER " + f)
sys.exit(1 if fehler else 0)
