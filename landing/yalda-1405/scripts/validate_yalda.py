#!/usr/bin/env python3
"""Offline structural and asset tests. --release additionally requires final prompts."""
import argparse, hashlib, json, re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
R = Path(__file__).resolve().parents[1]
Y = R / 'public'
parser=argparse.ArgumentParser()
parser.add_argument('--release', action='store_true')
parser.add_argument('--require-abar', action='store_true')
args=parser.parse_args()
release=args.release
class CampaignParser(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=set(); self.refs=[]; self.meta={}; self.h1=0;self.disabled=0; self.prompt_texts=[]; self.inside_prompt=False
    def handle_starttag(self, tag, attributes):
        a=dict(attributes)
        if 'id' in a:
            assert a['id'] not in self.ids, f"Duplicate id: {a['id']}"
            self.ids.add(a['id'])
        if tag=='h1': self.h1+=1
        if tag=='template' and a.get('class')=='prompt-data':
            self.prompt_texts.append(''); self.inside_prompt=True
        if tag=='meta': self.meta[a.get('property',a.get('name',''))]=a.get('content')
        if 'disabled' in a: self.disabled+=1
        for attr in ('href','src','srcset','data-src'):
            if attr in a:
                value=a[attr]
                if value and not value.startswith(('http','#','mailto:','data:')):
                    self.refs.append(urlsplit(value).path)
        if tag=='audio': assert a.get('preload')=='none' and 'src' not in a, 'Audio must not load initially'
    def handle_endtag(self, tag):
        if tag=='template': self.inside_prompt=False
    def handle_data(self, data):
        if self.inside_prompt: self.prompt_texts[-1]+=data
html=Y.joinpath('index.html').read_text()
p=CampaignParser();p.feed(html)
assert p.h1==1
assert re.search(r'<html lang="fa" dir="rtl"(?: data-abar)?>', html)
if args.require_abar:
    assert 'data-abar' in html and 'font-family:Abar' in html, 'Abar not enabled'
    for name, magic in [('Abar-VF.woff2', b'wOF2'), ('Abar-VF.woff', b'wOFF')]:
        assert (Y/'assets/fonts'/name).read_bytes()[:4] == magic, f'Missing/invalid {name}'
for ref in p.refs: assert (Y/ref).is_file(),f'Missing asset: {ref}'
for anchor in re.findall(r'href="#([^"]+)"',html): assert anchor in p.ids, f'Missing anchor: {anchor}'
for key in ('description','og:title','og:description','og:image','og:url','twitter:card','twitter:image'):
    assert p.meta.get(key),key
assert 'https://donaluz.com/landing/yalda-1405/' in html
records=json.loads((R/'prompts/prompts.json').read_text())
assert len(records)==7 and len({r['id'] for r in records})==7
assert html.count('class="prompt-card reveal"')==7
assert html.count('class="prompt-data"')==7
if release:
    assert all(isinstance(r.get('prompt'),str) and r['prompt'].strip() for r in records), 'Missing final prompts'
    assert p.disabled==0
    assert p.prompt_texts==[r['prompt'] for r in records], 'Prompt text changed during generation'
else:
    assert p.disabled==sum(2 for r in records if not r.get('prompt')), 'Incorrect disabled prompt buttons'
manifest=json.loads((R/'media/manifest.json').read_text())
audio=Y/'assets/audio/yalda.mp3'
assert audio.stat().st_size==manifest['size']
assert hashlib.sha256(audio.read_bytes()).hexdigest()==manifest['sha256']
assert 'https://www.instagram.com/donaluz_hs/' in html
assert p.meta['og:image:width']=='1200' and p.meta['og:image:height']=='630'
# Art direction and social preview must refer to the correct campaign assets.
assert '<source media="(max-width: 700px)" srcset="assets/images/garden.webp">' in html
assert 'id="hero-image" src="assets/images/hero-pomegranate-wide.webp"' in html
assert '<img src="assets/images/woven-garden.webp" alt="باغ بافته‌شده' in html
cover = 'https://donaluz.com/landing/yalda-1405/assets/images/social-cover-pomegranate.jpg'
assert p.meta['og:image'] == p.meta['og:image:secure_url'] == p.meta['twitter:image'] == cover
assert (Y/'assets/images/social-cover-pomegranate.jpg').is_file()
assert 'style.css?v=3' in html

print(f'OK: RTL, 7 cards, unique IDs, local assets, navigation, share metadata, deferred MP3, audio SHA256; {sum(bool(r.get("prompt")) for r in records)}/7 prompts ready.')
