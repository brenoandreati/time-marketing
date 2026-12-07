#!/usr/bin/env python3
"""Renderiza um carrossel da Donna com dourado metálico (gradiente igual ao da logo).
Uso: python3 dourado.py carrossel-x.json
Gera a pasta carrossel-x/ com os PNG finais."""
import json, subprocess, sys, tempfile, shutil
from pathlib import Path
import numpy as np
from PIL import Image

RENDER = Path(__file__).resolve().parents[3] / ".claude/skills/carrossel/render.py"
FUNDO = "#0F0F12"  # fundo do tema escuro do render.py
STOPS = [(0, "#7E5F2A"), (.22, "#B8934C"), (.45, "#EAD597"), (.55, "#F3E3AE"), (.75, "#C4A05A"), (1, "#7E5F2A")]
PERIODO = 220  # px do ciclo do brilho na diagonal

def hexrgb(h): return np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float)

def textura(w, h):
    y, x = np.mgrid[0:h, 0:w]
    t = ((x * .35 + y) % PERIODO) / PERIODO
    out = np.zeros((h, w, 3))
    for (p0, c0), (p1, c1) in zip(STOPS, STOPS[1:]):
        m = (t >= p0) & (t <= p1)
        k = ((t - p0) / (p1 - p0))[..., None]
        out[m] = (hexrgb(c0) * (1 - k) + hexrgb(c1) * k)[m]
    return out

def render(dados, pasta):
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump(dados, f); nome = f.name
    subprocess.run([sys.executable, str(RENDER), nome, str(pasta)], check=True, stdout=subprocess.DEVNULL)

src = Path(sys.argv[1]); dados = json.loads(src.read_text())
saida = src.with_suffix(""); tmp = Path(tempfile.mkdtemp())
render({**dados, "cor": "#FF00FF"}, tmp / "m")
render({**dados, "cor": FUNDO}, tmp / "b")
saida.mkdir(exist_ok=True)
for p in sorted((tmp / "m").glob("*.png")):
    m = np.asarray(Image.open(p).convert("RGB"), float)
    b = np.asarray(Image.open(tmp / "b" / p.name).convert("RGB"), float)
    a = np.clip((m[..., 0] - m[..., 1]) / (255 - hexrgb(FUNDO)[1]), 0, 1)[..., None]
    out = b * (1 - a) + textura(m.shape[1], m.shape[0]) * a
    Image.fromarray(out.round().astype("uint8")).save(saida / p.name)
shutil.rmtree(tmp)
print(saida)
