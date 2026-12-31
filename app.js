/* Mojosari Hub — inti bersama: data, komponen, animasi */
(() => {
  'use strict';
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby0uZJ3Frb0n006Tt9KSDEFAbLhhwigLT9WhfbjUmO4Wd01A4vD3H6D6CAjA2Md89CA/exec';
  const ADMIN_WA = '6282111887939';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(pointer: fine)').matches;
  const gs = !tenang && window.gsap && window.ScrollTrigger ? window.gsap : null;
  if (gs) gs.registerPlugin(window.ScrollTrigger);

  /* ---------- Utilitas data ---------- */
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const url = v => {
    const s = String(v ?? '').trim();
    if (!s) return '#';
    try { return ['http:', 'https:'].includes(new URL(s, location.href).protocol) ? esc(s) : '#'; }
    catch { return '#'; }
  };
  const rating = v => {
    const raw = String(v ?? '0').replace(',', '.').trim();
    const r = parseFloat(raw) || 0;
    return r > 10 ? parseFloat(raw.substring(0, 3)) || 4.5 : r;
  };
  const getJSON = async type => {
    const res = await fetch(`${SCRIPT_URL}?type=${type}`);
    if (!res.ok) throw new Error(`Gagal memuat ${type}: ${res.status}`);
    return res.json();
  };
  const recordView = (category, judul) =>
    fetch(`${SCRIPT_URL}?type=incrementView&category=${encodeURIComponent(category)}&judul=${encodeURIComponent(judul)}`, { mode: 'no-cors', keepalive: true }).catch(() => {});

  const status = jam => {
    if (!jam || jam === '-') return { text: 'Jam belum ada', cls: '' };
    const m = String(jam).match(/^\s*(\d{1,2})[:.](\d{2})\s*-\s*(\d{1,2})[:.](\d{2})/);
    if (!m) return { text: 'Cek Maps', cls: '' };
    const start = +m[1] * 60 + +m[2], end = +m[3] * 60 + +m[4];
    const d = new Date(), now = d.getHours() * 60 + d.getMinutes();
    const buka = start <= end ? now >= start && now <= end : now >= start || now <= end; // dukung jam lewat tengah malam
    return buka ? { text: 'Buka', cls: 'buka' } : { text: 'Tutup', cls: 'tutup' };
  };

  const kartuBisnis = item => {
    const r = rating(item.rating), premium = r > 5, s = status(item.jam);
    return `<div class="kartu-wrap"><article class="kartu">
      <div class="foto"><img src="${url(item.foto)}" alt="${esc(item.nama)}" loading="lazy">
        <span class="badge ${premium ? 'badge--premium' : ''}">${premium ? '★ Premium Partner' : r ? '⭐ ' + r.toFixed(1) : '✨ Baru'}</span>
        <span class="badge status ${s.cls}"><i></i>${s.text}</span></div>
      <div class="badan"><span class="jenis">${esc(item.jenis)}</span><h3>${esc(item.nama)}</h3>
        <p class="desc">${esc(item.desc)}</p>
        <div class="kaki">
          <a class="btn ${premium ? 'btn--kuning' : 'btn--biru'}" href="${url(item.maps)}" target="_blank" rel="noopener" data-view="${esc(item.nama)}">📍 Buka Maps</a>
          <small><b>${esc(item.views || 0)}</b> views</small>
          <button type="button" class="lapor" data-lapor="${esc(item.nama)}">⚠ Laporkan Update</button>
        </div></div></article></div>`;
  };

  const barisBerita = item => `<a class="baris-berita" href="baca.html?judul=${encodeURIComponent(item.judul)}">
      <img src="${url(item.gambar)}" alt="" loading="lazy">
      <div><small>${esc(item.kategori)} • ${esc(item.views || 0)} views</small><h3>${esc(item.judul)}</h3></div>
      <span class="panah" aria-hidden="true">→</span></a>`;

  /* ---------- Animasi masuk untuk konten dinamis ---------- */
  const muncul = els => {
    if (!gs || !els.length) return;
    gs.fromTo(els, { y: 70, opacity: 0, rotation: () => gs.utils.random(-5, 5), scale: .92 },
      { y: 0, opacity: 1, rotation: 0, scale: 1, duration: .8, ease: 'back.out(1.6)', stagger: .09, overwrite: true, clearProps: 'transform,opacity',
        scrollTrigger: { trigger: els[0], start: 'top 92%', once: true } });
    window.ScrollTrigger.refresh();
  };

  const toast = pesan => {
    const t = $('.toast'); t.textContent = pesan; t.classList.add('tampil');
    clearTimeout(t._w); t._w = setTimeout(() => t.classList.remove('tampil'), 2200);
  };

  const konfeti = (x, y) => {
    if (tenang) return;
    const warna = ['#ffc414', '#0868b5', '#ff5c8a', '#35d6a4'];
    for (let i = 0; i < 22; i++) {
      const p = document.createElement('i');
      p.className = 'konfeti';
      p.style.cssText = `left:${x}px;top:${y}px;background:${warna[i % 4]}`;
      document.body.append(p);
      const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 110;
      p.animate([{ transform: 'none', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 90}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }],
        { duration: 900, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove();
    }
  };

  /* ---------- Loader ---------- */
  const loader = () => {
    const el = $('.loader');
    if (!el) return Promise.resolve();
    let sudah = false;
    try { sudah = sessionStorage.getItem('mh-intro'); sessionStorage.setItem('mh-intro', '1'); } catch {}
    if (sudah || tenang) { el.remove(); return Promise.resolve(); }
    return new Promise(done => {
      const out = $('output', el), t0 = performance.now();
      const step = t => {
        const p = Math.min((t - t0) / 1100, 1);
        out.textContent = Math.round(p * 100) + '%';
        if (p < 1) return requestAnimationFrame(step);
        el.classList.add('selesai'); setTimeout(() => el.remove(), 800); done();
      };
      requestAnimationFrame(step);
    });
  };

  /* ---------- Interaksi global ---------- */
  const menu = $('.menu'), burger = $('.burger');
  const tutupMenu = () => { menu.classList.remove('buka'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const buka = menu.classList.toggle('buka');
    burger.setAttribute('aria-expanded', buka);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('buka')) { tutupMenu(); burger.focus(); } });

  const wipe = $('.wipe');
  addEventListener('pageshow', () => wipe.classList.remove('aktif'));

  document.addEventListener('click', e => {
    const btn = e.target.closest('.btn,.chip');
    if (btn && !tenang) {
      const box = btn.getBoundingClientRect(), r = document.createElement('span');
      r.className = 'ripple';
      r.style.left = (e.clientX - box.left) + 'px'; r.style.top = (e.clientY - box.top) + 'px';
      if (btn.classList.contains('btn')) { btn.append(r); setTimeout(() => r.remove(), 600); }
    }
    const lapor = e.target.closest('[data-lapor]');
    if (lapor) window.open(`https://wa.me/${ADMIN_WA}?text=${encodeURIComponent(`Halo Admin Mojosari Hub, saya ingin melaporkan pembaruan data untuk bisnis: ${lapor.dataset.lapor}.`)}`, '_blank', 'noopener');
    const view = e.target.closest('[data-view]');
    if (view) recordView('directory', view.dataset.view);

    const a = e.target.closest('a[href]');
    if (!a) return;
    if (menu.contains(a)) tutupMenu();
    // Transisi antar halaman
    if (tenang || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const to = new URL(a.href, location.href);
    if (to.origin !== location.origin || !/(\.html|\/)$/.test(to.pathname)) return;
    if (to.pathname === location.pathname && to.search === location.search) return;
    e.preventDefault();
    wipe.classList.add('aktif');
    setTimeout(() => { location.href = a.href; }, 420);
  });

  // Progress, header sembunyi, tombol naik
  const bar = $('.progress'), header = $('.header'), naik = $('.naik');
  let last = scrollY;
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.scale = `${h > 0 ? scrollY / h : 0} 1`;
    header.classList.toggle('sembunyi', scrollY > last && scrollY > 200 && !menu.classList.contains('buka'));
    naik.classList.toggle('tampil', scrollY > 600);
    last = scrollY;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  naik.addEventListener('click', () => scrollTo({ top: 0, behavior: tenang ? 'auto' : 'smooth' }));

  // Kursor, magnet, tilt — hanya mouse
  if (mouse && !tenang) {
    const c = $('.cursor');
    let x = 0, y = 0, cx = 0, cy = 0, jalan = false;
    const loop = () => {
      cx += (x - cx) * .2; cy += (y - cy) * .2;
      c.style.translate = `${cx}px ${cy}px`;
      jalan = Math.abs(x - cx) + Math.abs(y - cy) > .5;
      if (jalan) requestAnimationFrame(loop);
    };
    addEventListener('pointermove', e => {
      x = e.clientX; y = e.clientY; c.classList.add('hidup');
      if (!jalan) { jalan = true; requestAnimationFrame(loop); }
      c.classList.toggle('besar', !!e.target.closest('a,button,input,.stiker'));
      const k = e.target.closest('.kartu');
      $$('.kartu[data-tilt]').forEach(o => { if (o !== k) { o.style.setProperty('--rx', '0deg'); o.style.setProperty('--ry', '0deg'); delete o.dataset.tilt; } });
      if (k) {
        const b = k.getBoundingClientRect(), px = (x - b.left) / b.width, py = (y - b.top) / b.height;
        k.dataset.tilt = 1;
        k.style.setProperty('--ry', `${(px - .5) * 10}deg`); k.style.setProperty('--rx', `${(.5 - py) * 10}deg`);
        k.style.setProperty('--mx', `${px * 100}%`); k.style.setProperty('--my', `${py * 100}%`);
      }
    }, { passive: true });
    $$('[data-magnet]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const b = el.getBoundingClientRect();
        el.style.translate = `${(e.clientX - b.left - b.width / 2) * .25}px ${(e.clientY - b.top - b.height / 2) * .35}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  /* ---------- Animasi scroll ---------- */
  if (gs) {
    // Judul muncul per kata
    $$('[data-split]').forEach(el => {
      gs.from($$('.kata', el).length ? $$('.kata', el) : el, { yPercent: 110, opacity: 0, rotation: 8, duration: .7, stagger: .09, ease: 'back.out(2)',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
    $$('[data-reveal]').forEach(el => gs.from(el, { y: 80, opacity: 0, scale: .94, duration: .9, ease: 'back.out(1.5)',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
    // Garis stabilo tergambar
    $$('.stabilo path').forEach(p => {
      const len = p.getTotalLength();
      gs.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.1, delay: .4, ease: 'power2.out',
        scrollTrigger: { trigger: p.closest('.stabilo'), start: 'top 90%', once: true } });
    });
    // Pita berjalan, makin ngebut saat discroll
    $$('.pita > div').forEach((track, i) => {
      const t = gs.fromTo(track, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 22, ease: 'none', repeat: -1 });
      window.ScrollTrigger.create({ onUpdate: s => {
        const v = 1 + Math.min(Math.abs(s.getVelocity()) / 300, 5);
        gs.fromTo(t, { timeScale: v }, { timeScale: 1, duration: .8, overwrite: true });
      } });
    });
    const raksasa = $('.raksasa');
    if (raksasa) gs.from(raksasa, { xPercent: 25, ease: 'none', scrollTrigger: { trigger: raksasa, start: 'top bottom', end: 'bottom bottom', scrub: 1 } });
    addEventListener('load', () => window.ScrollTrigger.refresh());
  }

  window.MH = { $, $$, gs, tenang, mouse, esc, url, rating, getJSON, recordView, kartuBisnis, barisBerita, muncul, toast, konfeti, loader, ADMIN_WA };
})();
