"""Förbereder produktbilden UTAN att ändra produkten: bakgrunden blir ren vit och tomma marginaler beskärs.
Friläggning används aldrig, den åt upp delar av vita förpackningar (Kérastase, prov 2026-12-29)."""
import numpy as np
from PIL import Image


def forbered(im, marg=6):
    a = np.asarray(im.convert('RGB')).astype(float)
    kant = np.concatenate([a[:3].reshape(-1, 3), a[-3:].reshape(-1, 3)])
    bg = np.median(kant, 0)
    assert bg.min() >= 238, 'Produktbilden har inte vit bakgrund'
    a = np.clip(a * 255 / bg, 0, 255)
    m = a.min(2) < 246
    y = np.where(m.sum(1) > 1)[0]
    x = np.where(m.sum(0) > 1)[0]
    H, W = m.shape
    b = (max(0, x[0] - marg), max(0, y[0] - marg), min(W, x[-1] + marg), min(H, y[-1] + marg))
    return Image.fromarray(a.astype('uint8')).crop(b)
