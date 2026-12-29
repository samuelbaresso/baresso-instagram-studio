"""Förbereder produktbilden UTAN att ändra produkten: bakgrunden blir ren vit och tomma marginaler beskärs.
Friläggning används aldrig, den åt upp delar av vita förpackningar (Kérastase, prov 2026-12-29)."""
import numpy as np
from PIL import Image


def forbered(im, marg=6):
    # Genomskinlig bakgrund läggs på vitt, annars blir den svart
    im = im.convert('RGBA')
    vit = Image.new('RGBA', im.size, (255, 255, 255, 255))
    vit.alpha_composite(im)
    a = np.asarray(vit.convert('RGB')).astype(float)
    H, W = a.shape[:2]
    # Hörnen avgör bakgrunden. Tätt beskurna bilder har produkten ända ut i kanten, men sällan i hörnen
    n = max(2, min(H, W) // 60)
    horn = [np.median(r.reshape(-1, 3), 0) for r in (a[:n, :n], a[:n, -n:], a[-n:, :n], a[-n:, -n:])]
    ljusa = [h for h in horn if h.min() >= 238]
    assert len(ljusa) >= 2, f'Produktbilden har inte vit bakgrund, hörn: {[int(h.min()) for h in horn]}'
    a = np.clip(a * 255 / np.median(ljusa, 0), 0, 255)
    m = a.min(2) < 246
    y = np.where(m.sum(1) > 1)[0]
    x = np.where(m.sum(0) > 1)[0]
    b = (max(0, x[0] - marg), max(0, y[0] - marg), min(W, x[-1] + marg), min(H, y[-1] + marg))
    return Image.fromarray(a.astype('uint8')).crop(b)
