#!/usr/bin/env python3
"""Build SEO-friendly static campaign HTML from the seven prompt records."""
import html, json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
version = (ROOT / 'VERSION').read_text().strip()
COPY_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" aria-hidden="true" focusable="false" class="copy-icon"><title>copy</title><path fill="currentColor" d="M20 2H10c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2m0 12H10V4h10z"/><path fill="currentColor" d="M14 20H4V10h2V8H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2v-2h-2z"/></svg>'
records = json.loads((ROOT / 'prompts/prompts.json').read_text())
assert len(records) == 7
assert len({item['id'] for item in records}) == 7
escape = html.escape
cards = []
for record in records:
    key = escape(record['id'], quote=True)
    title = escape(record['title'])
    description = escape(record['description'])
    image = escape(record['image'], quote=True)
    # Preserve intrinsic image ratios for the four new 4:5 portraits.
    height = 950 if record["image"] in {"woven-chamber", "runway", "woven-garden", "birth-of-light"} else 1350
    text = record.get('prompt')
    prompt = escape(text or 'پرامپت نهایی این قاب به‌زودی اضافه می‌شود.')
    preview = escape((text or "پرامپت نهایی این قاب به‌زودی اضافه می‌شود.").splitlines()[0][:200])
    disabled = '' if text else ' disabled'
    cards.append(f'''<article class="prompt-card reveal" data-prompt-id="{key}">
      <div class="card-image"><img src="assets/images/{image}.webp" alt="نمونه پرتره یلدایی؛ {title}" width="760" height="{height}" loading="lazy" decoding="async"></div>
      <div class="card-content"><h3>{title}</h3><p>{description}</p>
      <div class="prompt-preview" dir="auto">{preview}</div>
      <div class="card-actions"><button type="button" class="button primary copy-prompt"{disabled}><span class="copy-label">کپی پرامپت</span>{COPY_ICON}</button><button type="button" class="view-prompt"{disabled}>متن کامل</button></div>
      <template class="prompt-data">{prompt}</template>
      </div></article>''')
template = (ROOT / 'templates/index.html').read_text().replace('<!-- VERSION -->', version).replace('<!-- COPY_ICON -->', COPY_ICON)
# Use the supplied, redistribution-authorized Abar webfont pair; fallback for incomplete dev copies.
fonts = ROOT / 'public/assets/fonts'
abar = [fonts / 'Abar-VF.woff2', fonts / 'Abar-VF.woff']
if any(path.exists() for path in abar):
    assert all(path.is_file() for path in abar), 'Both Abar webfonts are required'
    for path, signature in zip(abar, (b'wOF2', b'wOFF')):
        assert path.read_bytes()[:4] == signature, f'Invalid font: {path.name}'
    preload = '<link rel="preload" href="assets/fonts/Abar-VF.woff2?v=free1" as="font" type="font/woff2" crossorigin>'
    style = """<style>@font-face{font-family:Abar;src:url('assets/fonts/Abar-VF.woff2?v=free1') format('woff2'),url('assets/fonts/Abar-VF.woff?v=free1') format('woff');font-weight:100 950;font-style:normal;font-display:swap}:root{--body:Abar,DonBody,Tahoma,sans-serif;--display:Abar,DonDisplay,Tahoma,sans-serif}</style>"""
    # The data attribute scopes typography adjustments without touching the SEO language/direction.
    template = template.replace('<html lang="fa" dir="rtl">', '<html lang="fa" dir="rtl" data-abar>')
else:
    preload = '<link rel="preload" href="assets/fonts/display.woff" as="font" type="font/woff" crossorigin>'
    style = ''
template = template.replace('<!-- CAMPAIGN_FONT_PRELOAD -->', preload).replace('<!-- CAMPAIGN_FONT_STYLE -->', style)
(ROOT / 'public/index.html').write_text(template.replace('<!-- PROMPT_CARDS -->', '\n'.join(cards)))
(ROOT / 'public/version.json').write_text(json.dumps({'version': version, 'campaign': 'yalda-1405'}, ensure_ascii=False) + '\n')
print(f'Built Yalda page v{version}:', sum(bool(r.get('prompt')) for r in records), '/ 7 final prompts')
