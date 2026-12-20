#!/usr/bin/env python3
"""Build SEO-friendly static campaign HTML from the seven prompt records."""
import html, json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
records = json.loads((ROOT / 'prompts/yalda/prompts.json').read_text())
assert len(records) == 7
assert len({item['id'] for item in records}) == 7
escape = html.escape
cards = []
for record in records:
    key = escape(record['id'], quote=True)
    title = escape(record['title'])
    description = escape(record['description'])
    image = escape(record['image'], quote=True)
    text = record.get('prompt')
    prompt = escape(text or 'پرامپت نهایی این قاب به‌زودی اضافه می‌شود.')
    preview = escape((text or "پرامپت نهایی این قاب به‌زودی اضافه می‌شود.").splitlines()[0][:200])
    disabled = '' if text else ' disabled'
    cards.append(f'''<article class="prompt-card reveal" data-prompt-id="{key}">
      <div class="card-image"><img src="assets/images/{image}.webp" alt="نمونه پرتره یلدایی؛ {title}" width="760" height="1350" loading="lazy" decoding="async"></div>
      <div class="card-content"><h3>{title}</h3><p>{description}</p>
      <div class="prompt-preview" dir="auto">{preview}</div>
      <div class="card-actions"><button type="button" class="button primary copy-prompt"{disabled}>کپی پرامپت <span aria-hidden="true">▢</span></button><button type="button" class="view-prompt"{disabled}>متن کامل</button></div>
      <template class="prompt-data">{prompt}</template>
      </div></article>''')
template = (ROOT / 'templates/yalda/index.html').read_text()
(ROOT / 'yalda/index.html').write_text(template.replace('<!-- PROMPT_CARDS -->', '\n'.join(cards)))
print('Built Yalda page:', sum(bool(r.get('prompt')) for r in records), '/ 7 final prompts')
