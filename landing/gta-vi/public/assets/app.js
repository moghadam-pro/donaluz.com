/* donaluz × GTA VI release-day prompt landing */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const PAGE_URL = 'https://donaluz.com/landing/gta-vi';
  const PROMPT = $('#promptText').textContent.trim();

  /* ---------------- i18n ---------------- */
  const T = {
    en: {
      chip: 'Release day · Free prompt',
      t1: 'Become', t2: 'the poster.',
      sub: 'Copy our prompt, upload your photo to your favorite AI image tool, and get your own Vice City key-art.',
      hint: 'Made with this exact prompt · tap to shuffle',
      ph: 'The prompt', chars: 'characters',
      note: 'Keep it in English for the best results.',
      more: 'Show full prompt', less: 'Show less',
      copy: 'Copy prompt', copied: 'Copied!', share: 'Share',
      s1: 'Copy the prompt', s2: 'Open your AI image app & upload your photo', s3: 'Paste, generate, repeat for new scenes',
      tag: 'Made yours? Post it and tag us — we’ll repost our favorites.',
      disc: 'Fan-made prompt by donaluz. Not affiliated with or endorsed by Rockstar Games or Take-Two Interactive. All trademarks belong to their owners.',
      sheet: 'Share the prompt', sms: 'Messages', email: 'Email', link: 'Copy link', close: 'Close',
      tCopied: 'Prompt copied ✓ Now paste it with your photo.',
      tLink: 'Link copied ✓',
      tFail: 'Couldn’t copy automatically — long-press the prompt to copy.',
      shareTitle: 'GTA VI-style poster prompt — donaluz',
      shareShort: 'Turn yourself into a GTA VI-style poster 🌴 Free prompt by @donaluz_hs',
      more2: 'Get the prompt',
      title: 'Become the Poster: Free GTA VI-Style AI Photo Prompt | donaluz',
    },
    fa: {
      chip: 'روز انتشار · پرامپت رایگان',
      t1: 'خودت رو', t2: 'پوستر کن.',
      sub: 'پرامپت ما رو کپی کن، عکست رو توی ابزار هوش مصنوعی دلخواهت آپلود کن و پوستر وایس‌سیتی خودت رو بساز.',
      hint: 'ساخته‌شده با همین پرامپت · برای جابه‌جایی لمس کن',
      ph: 'پرامپت', chars: 'کاراکتر',
      note: 'پرامپت رو انگلیسی نگه دار تا بهترین نتیجه رو بگیری.',
      more: 'نمایش کامل پرامپت', less: 'بستن',
      copy: 'کپی پرامپت', copied: 'کپی شد!', share: 'اشتراک‌گذاری',
      s1: 'پرامپت رو کپی کن', s2: 'اپ هوش مصنوعی‌ات رو باز کن و عکست رو آپلود کن', s3: 'پیست کن، بساز و برای صحنه‌های جدید تکرار کن',
      tag: 'پوسترت رو ساختی؟ پستش کن و ما رو تگ کن؛ بهترین‌ها رو ریپست می‌کنیم.',
      disc: 'پرامپت غیررسمی، ساخته‌ی donaluz. هیچ ارتباطی با Rockstar Games یا Take-Two Interactive ندارد و مورد تأیید آن‌ها نیست. همه‌ی علائم تجاری متعلق به صاحبانشان است.',
      sheet: 'اشتراک‌گذاری پرامپت', sms: 'پیامک', email: 'ایمیل', link: 'کپی لینک', close: 'بستن',
      tCopied: 'پرامپت کپی شد ✓ حالا همراه عکست پیستش کن.',
      tLink: 'لینک کپی شد ✓',
      tFail: 'کپی خودکار نشد؛ روی متن پرامپت انگشتت رو نگه دار و کپی کن.',
      shareTitle: 'پرامپت پوستر به سبک GTA VI — donaluz',
      shareShort: 'خودت رو پوستر GTA VI کن 🌴 پرامپت رایگان از @donaluz_hs',
      title: 'خودت رو پوستر کن — پرامپت GTA VI · donaluz',
    },
  };
  let lang = 'en';
  const t = (k) => (T[lang] && T[lang][k]) || T.en[k] || k;

  function applyLang(next, persist = true) {
    lang = T[next] ? next : 'en';
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.title = t('title');
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    const more = $('.prompt__more span');
    more.textContent = box.dataset.open === 'true' ? t('less') : t('more');
    $('.prompt__count').textContent = PROMPT.length.toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US');
    if (persist) {
      try { localStorage.setItem('dlz-lang', lang); } catch {}
      const u = new URL(location.href);
      if (lang === 'fa') u.searchParams.set('lang', 'fa'); else u.searchParams.delete('lang');
      history.replaceState(null, '', u);
    }
  }
  $$('.lang button').forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.lang)));

  /* ---------------- prompt expand ---------------- */
  const box = $('.prompt__box');
  const text = $('#promptText');
  const moreBtn = $('.prompt__more');
  const collapsedH = () => getComputedStyle(text).maxHeight;
  let baseMax = null;
  moreBtn.addEventListener('click', () => {
    const open = box.dataset.open !== 'true';
    if (baseMax === null) baseMax = collapsedH();
    box.dataset.open = String(open);
    moreBtn.setAttribute('aria-expanded', String(open));
    text.style.maxHeight = open ? text.scrollHeight + 24 + 'px' : baseMax;
    $('span', moreBtn).textContent = open ? t('less') : t('more');
    if (!open) $('#prompt').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  addEventListener('resize', () => { if (box.dataset.open === 'true') text.style.maxHeight = text.scrollHeight + 24 + 'px'; });

  /* ---------------- toast ---------------- */
  const toast = $('.toast');
  let toastTimer;
  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2600);
  }

  /* ---------------- copy ---------------- */
  async function writeClipboard(str) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(str);
        return true;
      }
    } catch {}
    // fallback for in-app browsers (Instagram, Telegram webviews)
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, str.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    ta.remove();
    return ok;
  }

  function selectPromptText() {
    if (box.dataset.open !== 'true') moreBtn.click();
    const r = document.createRange();
    r.selectNodeContents(text);
    const sel = getSelection();
    sel.removeAllRanges();
    sel.addRange(r);
  }

  $$('[data-copy]').forEach((btn) => btn.addEventListener('click', async () => {
    const ok = await writeClipboard(PROMPT);
    if (ok) {
      say(t('tCopied'));
      if (navigator.vibrate) navigator.vibrate(25);
      $$('[data-copy]').forEach((b) => {
        b.classList.add('is-done');
        const s = $('span', b);
        s.textContent = t('copied');
        clearTimeout(b._t);
        b._t = setTimeout(() => { b.classList.remove('is-done'); s.textContent = t('copy'); }, 2200);
      });
      track('copy');
    } else {
      selectPromptText();
      say(t('tFail'));
    }
  }));

  /* ---------------- share ---------------- */
  const sheet = $('#sheet');
  const shareBody = () => `${PROMPT}\n\n— ${t('shareTitle')}\n${PAGE_URL}`;

  function openSheet() {
    const e = encodeURIComponent;
    const links = {
      telegram: `https://t.me/share/url?url=${e(PAGE_URL)}&text=${e(PROMPT)}`,
      whatsapp: `https://wa.me/?text=${e(shareBody())}`,
      sms: `sms:?&body=${e(shareBody())}`,
      x: `https://x.com/intent/post?text=${e(t('shareShort'))}&url=${e(PAGE_URL)}`,
      email: `mailto:?subject=${e(t('shareTitle'))}&body=${e(shareBody())}`,
    };
    $$('[data-net]', sheet).forEach((a) => { if (links[a.dataset.net]) a.href = links[a.dataset.net]; });
    sheet.hidden = false;
    dock.classList.add('is-hidden');
    setTimeout(() => $('.sheet__close', sheet).focus(), 50);
  }
  function closeSheet() { sheet.hidden = true; updateDock(); }
  $$('[data-close]', sheet).forEach((el) => el.addEventListener('click', closeSheet));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.hidden) closeSheet(); });
  $$('[data-net]', sheet).forEach((a) => a.addEventListener('click', async (ev) => {
    track('share_' + a.dataset.net);
    if (a.dataset.net === 'link') {
      ev.preventDefault();
      if (await writeClipboard(PAGE_URL)) say(t('tLink'));
      closeSheet();
    } else {
      setTimeout(closeSheet, 300);
    }
  }));

  $$('[data-share]').forEach((btn) => btn.addEventListener('click', async () => {
    const data = { title: t('shareTitle'), text: shareBody() };
    if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
      try { await navigator.share(data); track('share_native'); return; }
      catch (err) { if (err && err.name === 'AbortError') return; }
    }
    openSheet();
  }));

  /* ---------------- mobile dock ---------------- */
  const dock = $('.dock');
  let actionsVisible = false;
  function updateDock() { dock.classList.toggle('is-hidden', actionsVisible || !sheet.hidden); }
  new IntersectionObserver(([e]) => { actionsVisible = e.isIntersecting; updateDock(); }, { threshold: 0.4 }).observe($('#actions'));

  /* ---------------- poster deck ---------------- */
  const cards = $$('.deck__card');
  const dots = $$('.deck__dots i');
  let order = cards.map((_, i) => i);
  function layout() {
    order.forEach((ci, pos) => { cards[ci].dataset.pos = String(Math.min(pos, 3)); });
    dots.forEach((d, i) => d.classList.toggle('on', i === order[0]));
  }
  let busy = false;
  function next(dir = 1) {
    if (busy) return;
    busy = true;
    if (dir > 0) {
      const front = cards[order[0]];
      front.dataset.pos = 'out';
      setTimeout(() => { order.push(order.shift()); layout(); busy = false; }, 380);
    } else {
      order.unshift(order.pop());
      layout();
      setTimeout(() => (busy = false), 380);
    }
  }
  layout();
  const deck = $('.deck');
  let auto = setInterval(() => !document.hidden && next(), 3400);
  const restart = () => { clearInterval(auto); auto = setInterval(() => !document.hidden && next(), 4200); };
  let sx = null;
  deck.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  deck.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    sx = null;
    if (Math.abs(dx) > 40) next(dx < 0 ? 1 : -1); else next(1);
    restart();
  });

  /* ---------------- tiny analytics hook (optional) ---------------- */
  function track(name) {
    try { if (window.gtag) window.gtag('event', name, { page: 'gta-vi' }); } catch {}
  }

  /* ---------------- init language ---------------- */
  let initial = new URL(location.href).searchParams.get('lang');
  if (!initial) { try { initial = localStorage.getItem('dlz-lang'); } catch {} }
  applyLang(initial || 'en', false);
})();
