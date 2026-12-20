/* DONALUZ Yalda — local Hafez corpus, random draw, native PNG story. */
(() => {
  'use strict';
  const STORY_WIDTH = 1080, STORY_HEIGHT = 1920, EXCERPT_COUNT = 5;
  const POEM_FONT = 'DabirJadoo, DonDisplay, serif';
  const BODY_FONT = 'Abar, DonBody, sans-serif';
  const fa = value => String(value).replace(/\d/g, n => '۰۱۲۳۴۵۶۷۸۹'[Number(n)]);
  const preview = poem => poem.couplets.slice(0, EXCERPT_COUNT);
  function randomIndex(length, rng = globalThis.crypto) {
    if (!Number.isInteger(length) || length < 1) throw new RangeError('Invalid random choice size');
    if (!rng || typeof rng.getRandomValues !== 'function') return Math.floor(Math.random() * length);
    const max = 0x100000000, limit = max - max % length, sample = new Uint32Array(1);
    do { rng.getRandomValues(sample); } while (sample[0] >= limit);
    return sample[0] % length;
  }
  function makeBag(poems, choose = randomIndex) {
    if (!Array.isArray(poems) || !poems.length) throw new Error('Empty poem collection');
    let remaining = [], last = null;
    return () => {
      if (!remaining.length) remaining = poems.slice();
      const previous = remaining.indexOf(last);
      const excludePrevious = previous >= 0 && remaining.length > 1;
      let index = choose(remaining.length - (excludePrevious ? 1 : 0));
      if (excludePrevious && index >= previous) index++;
      const result = remaining.splice(index, 1)[0];
      last = result;
      return result;
    };
  }
  function lineMetrics(ctx, line, size) {
    const metrics = ctx.measureText(line);
    const asc = Number.isFinite(metrics.actualBoundingBoxAscent) ? metrics.actualBoundingBoxAscent : size * 2.5;
    const desc = Number.isFinite(metrics.actualBoundingBoxDescent) ? metrics.actualBoundingBoxDescent : size;
    const visualWidth = Number.isFinite(metrics.actualBoundingBoxLeft) && Number.isFinite(metrics.actualBoundingBoxRight)
      ? metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight : metrics.width;
    return {asc, desc, height:Math.max(1, asc + desc), width:Math.max(metrics.width, visualWidth)};
  }
  function fitLayout(ctx, lines, maxWidth = 820, maxHeight = 850, largest = 62, smallest = 16) {
    let size = largest, metrics, total;
    for (; size >= smallest; size--) {
      ctx.font = `400 ${size}px ${POEM_FONT}`;
      metrics = lines.map(line => lineMetrics(ctx, line, size));
      total = metrics.reduce((sum, m, i) => sum + m.height + (i === lines.length - 1 ? 0 : i % 2 === 0 ? 8 : 23), 0);
      if (metrics.every(m => m.width <= maxWidth) && total <= maxHeight) return {size,metrics,total};
    }
    // Font metrics vary by browser; retain a bounded fallback with actual measured glyph boxes.
    return {size:smallest,metrics,total};
  }
  function centered(ctx, text, x, y, size, family, weight = 400) {
    ctx.font = `${weight} ${size}px ${family}`;
    const m = lineMetrics(ctx, text, size);
    ctx.fillText(text,x,y + (m.asc - m.desc) / 2);
  }
  function validateCollection(data) {
    if (!data || data.count !== 495 || !Array.isArray(data.poems) || data.poems.length !== data.count)
      throw new Error('Invalid Hafez collection');
    const ids = new Set();
    for (const poem of data.poems) {
      if (!Number.isInteger(poem.id) || poem.id < 1 || poem.id > 495 || ids.has(poem.id) ||
          !Array.isArray(poem.couplets) || poem.couplets.length < EXCERPT_COUNT ||
          !poem.couplets.every(c => Array.isArray(c) && c.length === 2 && c.every(v => typeof v === 'string' && v.trim())))
        throw new Error('Invalid ghazal');
      ids.add(poem.id);
    }
    return data.poems;
  }
  function paintStory(ctx, artwork, poem) {
    const lines = preview(poem).flat();
    ctx.fillStyle = '#3c1221'; ctx.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);
    ctx.drawImage(artwork, 0, 0, STORY_WIDTH, STORY_HEIGHT);
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.direction = 'ltr'; ctx.fillStyle = '#783923';
    centered(ctx,'DONALUZ',540,310,30,BODY_FONT,700);
    ctx.direction = 'rtl'; ctx.fillStyle = '#642717';
    centered(ctx,'فال حافظ',540,410,103,POEM_FONT);
    ctx.fillStyle = '#70452a';
    centered(ctx,`گزیدهٔ غزل شمارهٔ ${fa(poem.id)}`,540,505,32,BODY_FONT);
    ctx.strokeStyle = '#9b6137b0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(300, 552); ctx.lineTo(780, 552); ctx.stroke();
    // Dabir Jadoo has unusually tall glyphs. Fit both visual glyph bounds and
    // line width, not just em size, so ascenders/descenders never collide.
    const layout = fitLayout(ctx, lines, 820, 850);
    ctx.font = `400 ${layout.size}px ${POEM_FONT}`;
    ctx.fillStyle = '#472719';
    let top = 1000 - layout.total / 2;
    for(let i=0;i<lines.length;i++) {
      const m=layout.metrics[i];
      ctx.fillText(lines[i],540,top+m.asc,820);
      top += m.height + (i % 2 === 0 ? 8 : 23);
    }
    ctx.fillStyle = '#713e25';
    centered(ctx,'یلدا، به روایت تو',540,1510,30,BODY_FONT);
    centered(ctx,'متن غزل: گنجور · CC BY 4.0',540,1565,24,BODY_FONT);
    ctx.direction = 'ltr';
    centered(ctx,'donaluz.com/landing/yalda-1405',540,1608,22,BODY_FONT);
    return layout.size;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {randomIndex, makeBag, preview, validateCollection, fitLayout, paintStory, STORY_WIDTH, STORY_HEIGHT};
  }
  if (typeof document === 'undefined') return;
  const section = document.getElementById('fal');
  if (!section) return;
  const $ = id => document.getElementById(id);
  const button = $('fal-draw'), paper = $('fal-paper'), status = $('fal-status'), artwork = $('fal-parchment');
  const actions = $('fal-actions'), download = $('fal-download'), imageDialog = $('fal-image-dialog');
  const full = $('fal-full'), poemBox = $('fal-poem'), rendered = $('fal-rendered');
  let poolPromise, pick, resultUrl, selected;
  const track = (event, poem) => {
    if (!Array.isArray(window.dataLayer)) window.dataLayer = [];
    window.dataLayer.push({event, ghazal_number:poem.id});
  };
  function loadPool() {
    if (!poolPromise) {
      poolPromise = fetch(section.dataset.poems, {credentials:'same-origin'})
        .then(response => { if (!response.ok) throw new Error('Poetry load failed'); return response.json(); })
        .then(validateCollection)
        .catch(error => { poolPromise = null; throw error; });
    }
    return poolPromise;
  }
  function renderCouplets(parent, couplets) {
    const fragment = document.createDocumentFragment();
    for (const couplet of couplets) {
      const line = document.createElement('p'); line.className = 'fal-couplet';
      for (const verse of couplet) {
        const span = document.createElement('span'); span.textContent = verse; line.appendChild(span);
      }
      fragment.appendChild(line);
    }
    parent.replaceChildren(fragment);
  }
  async function loadFonts(poem) {
    if (!document.fonts || typeof document.fonts.load !== 'function') return;
    const sample = preview(poem).flat().join(' ');
    // Await the actual font before drawing to Canvas rather than taking a screenshot of fallback glyphs.
    await Promise.all([
      document.fonts.load('400 62px DabirJadoo', sample),
      document.fonts.load('400 32px Abar', 'یلدا، غزل شماره منابع'),
    ]);
  }
  async function createStory(poem) {
    artwork.loading = 'eager';
    if (!artwork.complete || !artwork.naturalWidth) {
      if (typeof artwork.decode === 'function') await artwork.decode();
      else await new Promise((resolve,reject) => {
        artwork.addEventListener('load', resolve, {once:true}); artwork.addEventListener('error', reject, {once:true});
      });
    }
    if (!artwork.naturalWidth) throw new Error('Story artwork unavailable');
    await loadFonts(poem);
    const canvas = document.createElement('canvas'); canvas.width=STORY_WIDTH; canvas.height=STORY_HEIGHT;
    const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Canvas unavailable');
    const size = paintStory(ctx, artwork, poem);
    paper.style.setProperty('--poem-size', `${(size / STORY_WIDTH * 100 * .97).toFixed(3)}cqw`);
    // Blob is memory-local; no poem, image or input is sent to a server.
    const blob = await new Promise((resolve,reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('PNG unavailable')), 'image/png'));
    return URL.createObjectURL(blob);
  }
  function publishStory(poem, url) {
    download.href = url; download.download = `DONALUZ-Fal-Hafez-${poem.id}.png`;
    rendered.src = url; rendered.alt = `فال حافظ، غزل شمارهٔ ${fa(poem.id)}: ${preview(poem).flat().join(' — ')}`;
    rendered.hidden = false; paper.classList.add('is-image-ready'); actions.hidden = false;
  }
  function showPoem(poem) {
    selected = poem;
    rendered.hidden = true; rendered.removeAttribute('src'); paper.classList.remove('is-image-ready');
    $('fal-invitation').hidden = true;
    $('fal-paper-caption').textContent = `گزیدهٔ غزل شمارهٔ ${fa(poem.id)}`;
    $('fal-paper-footer').textContent = 'یلدا، به روایت تو';
    renderCouplets(poemBox, preview(poem)); poemBox.hidden = false;
    renderCouplets($('fal-full-poem'), poem.couplets);
    full.hidden = false; full.open = false;
    $('fal-poem-source').href = `https://ganjoor.net/hafez/ghazal/sh${poem.id}`;
    paper.classList.remove('is-revealed'); void paper.offsetWidth;
    paper.classList.add('is-revealed');
    track('yalda_fal_draw', poem);
    $('fal-draw-label').textContent = 'فال دیگری بگیر';
  }
  async function onDraw() {
    button.disabled = true;
    status.textContent = 'دیوان حافظ را باز می‌کنیم…';
    try {
      if (!pick) pick = makeBag(await loadPool());
      actions.hidden = true;
      if (resultUrl) { URL.revokeObjectURL(resultUrl); resultUrl = null; download.removeAttribute('href'); }
      const poem = pick(); showPoem(poem);
      status.textContent = 'فال تو آماده است؛ تصویر استوری را می‌سازیم…';
      try {
        resultUrl = await createStory(poem);
        publishStory(poem, resultUrl);
        status.textContent = 'فال تو آماده است. تصویر را ذخیره و به اشتراک بگذار.';
      } catch (error) {
        status.textContent = 'فال نمایش داده شد؛ ساخت تصویر ممکن نشد. دوباره تلاش کن.';
        // Retry the same poem with a separate button, rather than drawing a different fortune.
        $('fal-draw-label').textContent = 'تلاش مجدد برای تصویر';
        button.dataset.retryStory = 'true';
      }
      if (matchMedia('(max-width:700px)').matches) paper.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
    } catch (error) {
      status.textContent = 'دیوان در دسترس نیست؛ دوباره تلاش کن.';
    } finally { button.disabled = false; }
  }
  button.addEventListener('click', async () => {
    if (button.dataset.retryStory && selected) {
      button.disabled = true;
      try {
        resultUrl = await createStory(selected); publishStory(selected, resultUrl);
        status.textContent='تصویر فال تو آماده است.'; delete button.dataset.retryStory;
        $('fal-draw-label').textContent='فال دیگری بگیر';
      } catch { status.textContent='ساخت تصویر ممکن نشد؛ دوباره تلاش کن.'; }
      finally { button.disabled=false; }
      return;
    }
    onDraw();
  });
  download.addEventListener('click', () => { if (selected && resultUrl) track('yalda_fal_download', selected); });
  $('fal-preview').addEventListener('click', () => {
    if (!resultUrl) return;
    $('fal-preview-image').src = resultUrl;
    if (selected) track('yalda_fal_story_preview', selected);
    if (typeof imageDialog.showModal === 'function') imageDialog.showModal();
    else window.open(resultUrl, '_blank', 'noopener');
  });
  $('fal-close-preview').addEventListener('click', () => imageDialog.close());
})();
