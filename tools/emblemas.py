#!/usr/bin/env python3
"""Refaz assets/badges/lista.json, que diz ao app quais emblemas baixar e quais mudaram.
Uso: python3 tools/emblemas.py   (sempre que trocar uma imagem em assets/badges; depois suba a versão em sw.js)"""
import glob, hashlib, json, os
P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'badges')
def lista():
    fs = sorted(glob.glob(P + '/*.webp') + glob.glob(P + '/g/*.webp'))
    return {os.path.relpath(f, P).replace(os.sep, '/'): hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8] for f in fs}
if __name__ == '__main__':
    l = lista(); json.dump(l, open(P + '/lista.json', 'w'), separators=(',', ':')); print(len(l), 'arquivos')
