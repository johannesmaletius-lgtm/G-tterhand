"""Verkleinert bilder/*.webp nach bilder-klein/ (360 Pixel, für Hand und Ablage am Handy). Nach jedem neuen Bild ausführen."""
from pathlib import Path
from PIL import Image

quelle = Path(__file__).resolve().parent.parent / 'bilder'
ziel = quelle.parent / 'bilder-klein'
ziel.mkdir(exist_ok=True)
summe = 0
for f in sorted(quelle.glob('*.webp')):
    Image.open(f).convert('RGB').resize((360, 360), Image.LANCZOS).save(ziel / f.name, 'WEBP', quality=74, method=6)
    summe += (ziel / f.name).stat().st_size
print(f'{len(list(ziel.glob("*.webp")))} Bilder, {summe / 1e6:.2f} MB')
