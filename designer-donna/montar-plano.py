"""Gera plano.js a partir de plano.src.js, embutindo os roteiros dos carrosséis da Donna.
Uso: python3 designer-donna/montar-plano.py"""
import json, glob, os
aqui = os.path.dirname(os.path.abspath(__file__))
pasta = os.path.join(aqui, '..', 'clientes', 'donna-cerimonial', 'dezembro-2026', 'carrosseis')
rot = {os.path.basename(f).replace('.roteiro.txt', ''): open(f, encoding='utf-8').read().strip()
       for f in sorted(glob.glob(os.path.join(pasta, '*.roteiro.txt')))}
src = open(os.path.join(aqui, 'plano.src.js'), encoding='utf-8').read()
src = src.replace('__ROTEIROS__', json.dumps(rot, ensure_ascii=False).replace('<', '\\u003c'))
open(os.path.join(aqui, 'plano.js'), 'w', encoding='utf-8').write(src)
print('plano.js gerado com', len(rot), 'roteiros')
