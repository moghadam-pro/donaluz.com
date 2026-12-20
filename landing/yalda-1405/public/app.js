/* Dependency-free, progressively enhanced Yalda campaign. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const loader = $('#loader');
  const hero = $('#hero-image');
  const audio = $('#yalda-audio');
  const status = $('#audio-status');
  const seek = $('#seek');
  const progress = $('.scroll-progress');
  let ready = false, userPaused = false, audioActive = false;
  let needsGesture = false, playPending = false, playGeneration = 0;
  let toastTimer;
  // Optional first-party campaign event hooks; no tracker or network request is installed.
  const track = (name, extra = {}) => {
    if (!Array.isArray(window.dataLayer)) window.dataLayer = [];
    window.dataLayer.push({event: name, ...extra});
  };
  const formatTime = (seconds) => {
    const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
    return (Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')).replace(/\d/g, n => '۰۱۲۳۴۵۶۷۸۹'[n]);
  };
  const toast = (message) => {
    const el = $('#toast'); el.textContent = message; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2900);
  };
  const activateAudio = () => {
    if (audioActive) return;
    audio.src = audio.dataset.src;
    audioActive = true;
  };
  const updateAudioControls = () => {
    const playing = audioActive && !audio.paused && !audio.ended;
    const canStop = playing || playPending;
    document.body.classList.toggle('body-playing', playing);
    $$('[data-sound]').forEach(el => {
      el.classList.toggle('playing', playing);
      el.setAttribute('aria-pressed', String(canStop));
      el.setAttribute('aria-label', canStop ? 'توقف موسیقی' : 'پخش موسیقی');
      const label = $('[data-sound-label]', el);
      if (label) label.textContent = canStop ? 'توقف موسیقی' : 'پخش موسیقی';
      const icon = $('[data-play-icon]', el);
      if (icon) icon.textContent = canStop ? 'Ⅱ' : '▶';
    });
  };
  const play = async (explicit = false) => {
    if (!ready || playPending || (audioActive && !audio.paused) || (!explicit && userPaused)) return;
    if (explicit) userPaused = false;
    needsGesture = false;
    const generation = ++playGeneration;
    playPending = true;
    activateAudio();
    if (explicit && audio.error) audio.load();
    audio.volume = 0.55;
    status.textContent = 'در حال آماده‌سازی موسیقی…';
    updateAudioControls();
    try {
      // Call synchronously in gesture handlers, before any await, for mobile browsers.
      await audio.play();
      if (generation !== playGeneration) return;
      playPending = false;
      updateAudioControls();
    } catch (error) {
      if (generation !== playGeneration) return;
      playPending = false;
      needsGesture = error.name === 'NotAllowedError' && !userPaused;
      status.textContent = needsGesture ? 'با اولین لمس، موسیقی پخش می‌شود' : 'پخش انجام نشد؛ دوباره امتحان کن';
      updateAudioControls();
      if (explicit && !needsGesture) toast('فعلاً امکان پخش موسیقی وجود ندارد.');
    }
  };
  const pause = () => {
    userPaused = true;
    needsGesture = false;
    playPending = false;
    ++playGeneration; // Ignore a stale play promise if the user stopped while buffering.
    audio.pause();
    status.textContent = 'متوقف شده';
    updateAudioControls();
  };
  $$('[data-sound]').forEach(button => button.addEventListener('click', () => {
    if (playPending || (audioActive && !audio.paused)) pause();
    else play(true);
  }));
  const initialGesture = event => {
    if (!ready || userPaused || !needsGesture || playPending || !audio.paused) return;
    if (event.target instanceof Element && event.target.closest('[data-sound]')) return;
    if (event.type === 'keydown' && (event.key === 'Escape' || event.ctrlKey || event.metaKey || event.altKey || event.repeat)) return;
    // A real tap/click/key press can unlock audio that autoplay policy blocked.
    play();
  };
  for (const type of ['pointerup', 'touchend', 'click', 'keydown']) {
    document.addEventListener(type, initialGesture, {passive:true, capture:true});
  }
  const removeLoader = () => {
    if (ready) return;
    ready = true;
    loader.classList.add('done');
    // Attempt audible autoplay immediately, never during the critical loader.
    play();
  };
  const imageReady = hero.complete ? Promise.resolve() : new Promise(resolve => {
    hero.addEventListener('load', resolve, {once:true});
    hero.addEventListener('error', resolve, {once:true});
  });
  const fontsReady = document.fonts ? (typeof document.fonts.load === 'function' ? document.fonts.load('700 64px Abar','یلدا') : document.fonts.ready).catch(() => {}) : Promise.resolve();
  // Only critical above-the-fold assets gate the opening. Never gate on MP3 or below-the-fold gallery.
  Promise.all([imageReady, fontsReady]).then(removeLoader);
  setTimeout(removeLoader, 4500);
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, max > 0 ? scrollY / max : 0)) + ')';
      if (!reducedMotion.matches && scrollY < innerHeight * 1.2) document.documentElement.style.setProperty('--parallax', Math.min(scrollY * .13, 115) + 'px');
      document.body.classList.toggle('scrolled', scrollY > 190);
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), {rootMargin:'0px 0px -35px 0px', threshold:.08});
    document.documentElement.classList.add('motion-ready');
    $$('.reveal').forEach(el => observer.observe(el));
  }
  audio.addEventListener('playing', () => { if (userPaused) { audio.pause(); return; } playPending = false; needsGesture = false; status.textContent = 'در حال پخش'; updateAudioControls(); });
  audio.addEventListener('pause', () => { status.textContent = 'متوقف شده'; updateAudioControls(); });
  audio.addEventListener('waiting', () => { status.textContent = 'در حال دریافت موسیقی…'; });
  audio.addEventListener('error', () => { status.textContent = 'خطا در دریافت موسیقی؛ دوباره تلاش کن'; updateAudioControls(); });
  audio.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(audio.duration)) { seek.max = String(Math.floor(audio.duration)); $('#duration').textContent = formatTime(audio.duration); }
  });
  audio.addEventListener('timeupdate', () => { seek.value = String(Math.floor(audio.currentTime)); $('#current').textContent = formatTime(audio.currentTime); });
  seek.addEventListener('input', () => { if (audioActive && audio.readyState >= 1) audio.currentTime = Number(seek.value); else seek.value = '0'; });
  const copyText = async (value) => {
    let success = false;
    if (navigator.clipboard && isSecureContext) {
      try { await navigator.clipboard.writeText(value); success = true; } catch { /* In-app browsers may deny the API. */ }
    }
    if (!success) {
      const text = document.createElement('textarea'); text.value = value; text.setAttribute('readonly', '');
      text.style.cssText = 'position:fixed;opacity:0;left:0;top:0;width:1px;height:1px';
      const container = $('#prompt-dialog').open ? $('#prompt-dialog') : document.body;
      container.append(text); text.select(); text.setSelectionRange(0, value.length);
      try { success = document.execCommand('copy'); } catch { success = false; }
      finally { text.remove(); }
    }
    if (success) { toast('کپی شد! حالا قصه‌ات رو بساز ✦'); return true; }
    toast('کپی انجام نشد؛ متن کامل را باز و دستی انتخاب کن.');
    return false;
  };
  const dialog = $('#prompt-dialog');
  let selectedCard = null, lastFocus = null;
  const getPrompt = card => $('.prompt-data', card).content.textContent;
  const openPrompt = card => {
    selectedCard = card; lastFocus = document.activeElement;
    $('#dialog-title').textContent = $('h3', card).textContent;
    $('#dialog-description').textContent = $('.card-content > p', card).textContent;
    $('#full-prompt').textContent = getPrompt(card);
    $('#dialog-status').textContent = '';
    track('yalda_prompt_view', {prompt_id: card.dataset.promptId});
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    $('#close-dialog').focus();
  };
  const copyTimers = new WeakMap();
  $$('.prompt-card').forEach(card => {
    $('.copy-prompt',card).addEventListener('click', async event => {
      if (await copyText(getPrompt(card))) {
        track('yalda_prompt_copy', {prompt_id: card.dataset.promptId});
        const button = event.currentTarget || $('.copy-prompt', card);
        const label = $('.copy-label', button);
        clearTimeout(copyTimers.get(button));
        label.textContent = 'کپی شد';
        copyTimers.set(button, setTimeout(() => { label.textContent = 'کپی پرامپت'; }, 1600));
      } else openPrompt(card);
    });
    $('.view-prompt',card).addEventListener('click',() => openPrompt(card));
  });
  $('#close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => { document.body.style.overflow = ''; if (lastFocus instanceof HTMLElement) lastFocus.focus(); });
  $('#dialog-copy').addEventListener('click', async () => {
    if (!selectedCard) return;
    const success = await copyText(getPrompt(selectedCard));
    $('#dialog-status').textContent = success ? 'کپی شد! حالا قصه‌ات رو بساز.' : 'کپی انجام نشد. متن بالا را انتخاب کن و دستی کپی کن.';
    if (success) track('yalda_prompt_copy', {prompt_id:selectedCard.dataset.promptId});
  });
  $('#download-music').addEventListener('click', () => track('yalda_music_download'));
  $('#instagram').addEventListener('click', () => track('yalda_instagram_click'));
  $('#share').addEventListener('click', async () => {
    const url = 'https://donaluz.com/landing/yalda-1405/';
    track('yalda_share_click');
    if (navigator.share) {
      try { await navigator.share({title:'یلدا، به روایت تو | دونالوز',text:'این یلدا، قصه‌ات رو خودت بساز.',url}); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    if (await copyText(url)) toast('لینک صفحه کپی شد.');
  });
})();
