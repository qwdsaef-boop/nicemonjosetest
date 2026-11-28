/* Nicemon Jose portfolio: interactions. Vanilla JS, no dependencies. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const fineMQ = matchMedia('(hover: hover) and (pointer: fine)');
  const motionOK = () => !reduceMQ.matches;
  const smooth = () => (motionOK() ? 'smooth' : 'auto');

  /* ---------- Navigation ---------- */
  const nav = $('#nav');
  const onScroll = () => nav && nav.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const menuBtn = $('.menu-btn');
  const menu = $('#nav-menu');
  const setMenu = (open) => {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
    const label = $('.sr', menuBtn);
    if (label) label.textContent = open ? 'Close menu' : 'Open menu';
  };
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
    });
    matchMedia('(min-width: 981px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  // Highlight the nav link for the section in view
  const navLinks = new Map($$('.nav-menu a').map((a) => [a.getAttribute('href').slice(1), a]));
  const navAlias = { 'case-studies': 'projects', tools: 'experience', faq: null };
  if ('IntersectionObserver' in window) {
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const id = en.target.id;
        const key = id in navAlias ? navAlias[id] : id;
        navLinks.forEach((a, k) => {
          const on = k === key;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach((s) => navIO.observe(s));
  }

  /* ---------- Custom cursor ---------- */
  const cursor = $('.cursor');
  if (cursor && fineMQ.matches && motionOK()) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, shown = false;
    const loop = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!shown) { shown = true; cx = tx; cy = ty; cursor.classList.add('is-on'); }
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { shown = false; cursor.classList.remove('is-on'); });
    document.addEventListener('pointerover', (e) => {
      const hit = e.target.closest && e.target.closest('a, button, summary, select, input, textarea, .win, .proj');
      cursor.classList.toggle('is-hover', Boolean(hit));
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (fineMQ.matches && motionOK()) {
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${(e.clientX - (r.left + r.width / 2)) * 0.22}px`);
        el.style.setProperty('--my', `${(e.clientY - (r.top + r.height / 2)) * 0.32}px`);
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
      });
    });
  }

  /* ---------- Hero grid spotlight ---------- */
  const hero = $('.hero');
  const heroGrid = $('.hero-grid');
  if (hero && heroGrid && fineMQ.matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      heroGrid.style.setProperty('--mx', `${e.clientX - r.left}px`);
      heroGrid.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  /* ---------- Movable hero cards ---------- */
  const stage = $('#stage');
  if (stage) {
    const wins = $$('.win', stage);
    const resetBtn = $('.stage-reset', stage);
    const hint = $('.stage-hint', stage);
    const pos = new Map();
    let z = 20;

    const setPos = (w, x, y) => {
      pos.set(w, { x, y });
      w.style.setProperty('--dx', `${x}px`);
      w.style.setProperty('--dy', `${y}px`);
    };
    // Keep a card inside the stage so it never covers the hero copy or leaves the screen
    const clampPos = (w, x, y) => {
      const s = stage.getBoundingClientRect();
      const r = w.getBoundingClientRect();
      const cur = pos.get(w) || { x: 0, y: 0 };
      const baseL = r.left - cur.x - s.left;
      const baseT = r.top - cur.y - s.top;
      const minX = -baseL;
      const maxX = Math.max(minX, s.width - r.width - baseL);
      const minY = -baseT - 12;
      const maxY = Math.max(minY, s.height - r.height - baseT + 12);
      return [Math.min(Math.max(x, minX), maxX), Math.min(Math.max(y, minY), maxY)];
    };
    const showReset = () => {
      if (resetBtn) resetBtn.hidden = false;
      if (hint) hint.hidden = true;
    };

    wins.forEach((w) => {
      setPos(w, 0, 0);

      w.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        // On touch screens only the top bar drags, so the page still scrolls normally
        if (e.pointerType === 'touch' && !e.target.closest('.win-bar')) return;
        e.preventDefault();
        const start = pos.get(w);
        const sx = e.clientX;
        const sy = e.clientY;
        let moved = false;
        try { w.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        w.classList.remove('is-resetting');
        w.classList.add('is-dragging');
        w.style.zIndex = String(++z);
        if (cursor) cursor.classList.add('is-drag');

        const move = (ev) => {
          const dx = ev.clientX - sx;
          const dy = ev.clientY - sy;
          if (!moved && Math.hypot(dx, dy) > 3) moved = true;
          const [x, y] = clampPos(w, start.x + dx, start.y + dy);
          setPos(w, x, y);
        };
        const up = () => {
          w.classList.remove('is-dragging');
          if (cursor) cursor.classList.remove('is-drag');
          w.removeEventListener('pointermove', move);
          w.removeEventListener('pointerup', up);
          w.removeEventListener('pointercancel', up);
          if (moved) showReset();
        };
        w.addEventListener('pointermove', move);
        w.addEventListener('pointerup', up);
        w.addEventListener('pointercancel', up);
      });

      w.addEventListener('keydown', (e) => {
        const step = e.shiftKey ? 48 : 12;
        const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (!d) return;
        e.preventDefault();
        const cur = pos.get(w);
        const [x, y] = clampPos(w, cur.x + d[0], cur.y + d[1]);
        w.style.zIndex = String(++z);
        setPos(w, x, y);
        showReset();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        wins.forEach((w) => {
          w.classList.add('is-resetting');
          setPos(w, 0, 0);
          w.style.zIndex = '';
        });
        resetBtn.hidden = true;
        if (hint) hint.hidden = false;
        window.setTimeout(() => wins.forEach((w) => w.classList.remove('is-resetting')), 700);
      });
    }

    let resizeRaf = 0;
    window.addEventListener('resize', () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        wins.forEach((w) => { const p = pos.get(w); const [x, y] = clampPos(w, p.x, p.y); setPos(w, x, y); });
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('[data-reveal], .viz');
  if ('IntersectionObserver' in window && motionOK()) {
    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.15 });
    revealEls.forEach((el) => revealIO.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Animated counters ---------- */
  const counters = $$('[data-count]');
  const fmt = (v, dec) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const runCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    const dur = target > 100 ? 1600 : 1100;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased, dec);
      if (p < 1) requestAnimationFrame(tick); else el.textContent = fmt(target, dec);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && motionOK()) {
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { runCount(en.target); countIO.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => {
      el.textContent = fmt(0, parseInt(el.dataset.decimals || '0', 10));
      countIO.observe(el);
    });
  }

  /* ---------- Skill tags that move away from the cursor ---------- */
  const tags = $('#tags');
  if (tags && fineMQ.matches && motionOK()) {
    const items = $$('li', tags);
    let px = -999, py = -999, raf = 0;
    const update = () => {
      raf = 0;
      const R = 130;
      items.forEach((li) => {
        const cx = li.offsetLeft + li.offsetWidth / 2;
        const cy = li.offsetTop + li.offsetHeight / 2;
        const dx = cx - px;
        const dy = cy - py;
        const d = Math.hypot(dx, dy) || 1;
        if (d < R) {
          const f = (1 - d / R) * 16;
          li.style.setProperty('--tx', `${(dx / d) * f}px`);
          li.style.setProperty('--ty', `${(dy / d) * f}px`);
          li.classList.toggle('is-near', d < 70);
        } else {
          li.style.setProperty('--tx', '0px');
          li.style.setProperty('--ty', '0px');
          li.classList.remove('is-near');
        }
      });
    };
    tags.addEventListener('pointermove', (e) => {
      const r = tags.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(update);
    });
    tags.addEventListener('pointerleave', () => { px = -999; py = -999; update(); });
  }

  /* ---------- Expertise index ---------- */
  const exp = $('#exp');
  if (exp) {
    const btns = $$('.exp-btn', exp);
    const desktopMQ = matchMedia('(min-width: 901px)');
    const panelOf = (b) => document.getElementById(b.getAttribute('aria-controls'));
    const setOpen = (b, open) => {
      b.setAttribute('aria-expanded', String(open));
      panelOf(b).classList.toggle('is-open', open);
    };
    const select = (btn) => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      if (desktopMQ.matches) {
        if (isOpen) return;
        btns.forEach((b) => setOpen(b, b === btn));
      } else {
        btns.forEach((b) => { if (b !== btn) setOpen(b, false); });
        setOpen(btn, !isOpen);
      }
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => select(b));
      b.addEventListener('keydown', (e) => {
        const k = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (!k) return;
        e.preventDefault();
        btns[(i + k + btns.length) % btns.length].focus();
      });
    });
    desktopMQ.addEventListener('change', (e) => {
      if (e.matches && !btns.some((b) => b.getAttribute('aria-expanded') === 'true')) setOpen(btns[0], true);
    });
  }

  /* ---------- Project gallery ---------- */
  const track = $('#track');
  let galleryDrag = null;
  if (track) {
    const slides = $$('.slide', track);
    const bar = $('#gallery-bar');
    const [prevBtn, nextBtn] = $$('.gallery-btns .round-btn');
    const stepSize = () => slides[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(track).columnGap) || 20);

    const updateUI = () => {
      const max = track.scrollWidth - track.clientWidth;
      const p = max > 0 ? track.scrollLeft / max : 0;
      const vis = Math.min(1, track.clientWidth / track.scrollWidth);
      if (bar) {
        bar.style.width = `${vis * 100}%`;
        bar.style.marginLeft = `${p * (1 - vis) * 100}%`;
      }
      if (prevBtn) prevBtn.disabled = track.scrollLeft < 4;
      if (nextBtn) nextBtn.disabled = track.scrollLeft > max - 4;
    };
    let uiRaf = 0;
    track.addEventListener('scroll', () => {
      if (!uiRaf) uiRaf = requestAnimationFrame(() => { uiRaf = 0; updateUI(); });
    }, { passive: true });
    window.addEventListener('resize', updateUI);
    updateUI();

    [prevBtn, nextBtn].forEach((b) => b && b.addEventListener('click', () => {
      track.scrollBy({ left: stepSize() * Number(b.dataset.dir), behavior: smooth() });
    }));
    track.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      track.scrollBy({ left: stepSize() * (e.key === 'ArrowRight' ? 1 : -1), behavior: smooth() });
    });

    // Click-and-drag with a mouse; touch uses native swiping
    let suppressClick = false;
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      galleryDrag = { x: e.clientX, left: track.scrollLeft, moved: false, id: e.pointerId };
    });
    track.addEventListener('pointermove', (e) => {
      if (!galleryDrag) return;
      const dx = e.clientX - galleryDrag.x;
      if (!galleryDrag.moved && Math.abs(dx) > 6) {
        galleryDrag.moved = true;
        track.classList.add('is-grabbing');
        try { track.setPointerCapture(galleryDrag.id); } catch (err) { /* ignore */ }
      }
      if (galleryDrag.moved) track.scrollLeft = galleryDrag.left - dx;
    });
    const endDrag = () => {
      if (!galleryDrag) return;
      if (galleryDrag.moved) {
        suppressClick = true;
        const s = stepSize();
        const target = Math.round(track.scrollLeft / s) * s;
        track.classList.remove('is-grabbing');
        track.scrollTo({ left: target, behavior: smooth() });
        window.setTimeout(() => { suppressClick = false; }, 60);
      }
      galleryDrag = null;
    };
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('click', (e) => {
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    // Subtle tilt on hover
    if (fineMQ.matches && motionOK()) {
      $$('.proj', track).forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          if (galleryDrag && galleryDrag.moved) return;
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          card.style.setProperty('--ry', `${px * 6}deg`);
          card.style.setProperty('--rx', `${-py * 6}deg`);
        });
        card.addEventListener('pointerleave', () => {
          card.style.setProperty('--ry', '0deg');
          card.style.setProperty('--rx', '0deg');
        });
      });
    }
  }

  /* ---------- Project details dialog ---------- */
  const dlg = $('#project-dialog');
  if (dlg && typeof dlg.showModal === 'function') {
    const panel = $('.pd-panel', dlg);
    const shot = $('#pd-shot');
    const title = $('#pd-title');
    const body = $('#pd-body');
    let trigger = null;

    const openProject = (card, btn) => {
      trigger = btn;
      title.textContent = $('h3', card).textContent;
      shot.replaceChildren($('.proj-shot', card).cloneNode(true));
      const detail = $('.proj-detail', card).cloneNode(true);
      detail.hidden = false;
      body.replaceChildren(detail);
      const from = card.getBoundingClientRect();
      dlg.showModal();
      panel.scrollTop = 0;
      if (motionOK() && panel.animate) {
        const to = panel.getBoundingClientRect();
        const s = Math.min(1, from.width / to.width);
        panel.animate([
          { transformOrigin: 'top left', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${s})`, opacity: 0.2 },
          { transformOrigin: 'top left', transform: 'none', opacity: 1 }
        ], { duration: 560, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
      }
    };
    const closeProject = () => {
      if (!dlg.open) return;
      const done = () => {
        dlg.close();
        if (trigger) trigger.focus({ preventScroll: true });
      };
      if (motionOK() && panel.animate) {
        const a = panel.animate([
          { opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translateY(14px) scale(0.98)' }
        ], { duration: 200, easing: 'ease-in' });
        a.onfinish = done;
      } else {
        done();
      }
    };

    $$('.proj').forEach((card) => {
      const btn = $('.proj-open', card);
      if (btn) btn.addEventListener('click', () => openProject(card, btn));
    });
    $('.pd-close', dlg).addEventListener('click', closeProject);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) closeProject(); });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); closeProject(); });
  }

  /* ---------- Experience timeline ---------- */
  const rows = $$('.tl-row');
  rows.forEach((row) => {
    const btn = $('.tl-btn', row);
    btn.addEventListener('click', () => {
      const wasOpen = row.classList.contains('is-open');
      rows.forEach((r) => {
        r.classList.remove('is-open');
        $('.tl-btn', r).setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        row.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- Tools caption ---------- */
  const tcName = $('#tc-name');
  const tcUse = $('#tc-use');
  let activeTool = null;
  $$('.tool').forEach((t) => {
    const name = (($('.mono', t) || {}).nextSibling || {}).textContent || t.textContent;
    const show = () => {
      if (activeTool) activeTool.classList.remove('is-active');
      t.classList.add('is-active');
      activeTool = t;
      tcName.textContent = name.trim();
      tcUse.textContent = t.dataset.use;
    };
    t.addEventListener('click', show);
    t.addEventListener('focus', show);
    if (fineMQ.matches) t.addEventListener('pointerenter', show);
  });

  /* ---------- Contact form ---------- */
  const form = $('#contact-form');
  if (form) {
    const status = $('#form-status');
    const setStatus = (msg, kind) => {
      status.textContent = msg;
      status.classList.toggle('is-ok', kind === 'ok');
      status.classList.toggle('is-err', kind === 'err');
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let firstBad = null;
      $$('[required]', form).forEach((f) => {
        const v = f.value.trim();
        const bad = !v || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
        f.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad && !firstBad) firstBad = f;
      });
      const site = $('#f-site');
      if (site && site.value.trim() && !/^https?:\/\//i.test(site.value.trim())) site.value = `https://${site.value.trim()}`;
      if (firstBad) {
        setStatus('Add your name, a valid email and a few lines about the project.', 'err');
        firstBad.focus();
        return;
      }
      const submit = $('button[type="submit"]', form);
      const label = submit.textContent;
      submit.disabled = true;
      submit.textContent = 'Sending';
      setStatus('', null);
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        $$('[aria-invalid]', form).forEach((f) => f.removeAttribute('aria-invalid'));
        setStatus("Message sent. I'll get back to you the same day.", 'ok');
      } catch (err) {
        setStatus("The message didn't send. Email contact@nicemonjose.com or WhatsApp +91 85906 51594 instead.", 'err');
      } finally {
        submit.disabled = false;
        submit.textContent = label;
      }
    });
    $$('[required]', form).forEach((f) => f.addEventListener('input', () => {
      if (f.getAttribute('aria-invalid') === 'true' && f.value.trim()) f.setAttribute('aria-invalid', 'false');
    }));
  }
})();
