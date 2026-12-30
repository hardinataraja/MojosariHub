/* Beranda */
(() => {
  const { $, $$, gs, tenang, mouse, esc, url, rating, getJSON, kartuBisnis, barisBerita, muncul, konfeti, loader } = window.MH;
  let berita = [], bisnis = [], kategori = 'all', semua = false;

  /* ---------- Hero ---------- */
  loader().then(() => {
    if (!gs) return;
    gs.timeline()
      .from('.hero .huruf', { yPercent: 120, opacity: 0, rotation: () => gs.utils.random(-40, 40), duration: .7, stagger: .035, ease: 'back.out(2.2)', clearProps: 'all' })
      .from('.rotator', { scale: 0, duration: .6, ease: 'elastic.out(1,.5)', clearProps: 'transform' }, '-=.4')
      .from('.hero .lead, .hero .aksi, .hero .stats', { y: 40, opacity: 0, stagger: .12, duration: .6, clearProps: 'all' }, '-=.4')
      .from('.panggung', { scale: .5, rotation: -20, opacity: 0, duration: 1, ease: 'back.out(1.4)', clearProps: 'all' }, .2);
  });

  const putar = $('.rotator span');
  const kata = ['Kuliner?', 'Loker?', 'Event?', 'Bengkel?', 'Toko?'];
  let k = 0;
  if (!tenang) setInterval(() => {
    k = (k + 1) % kata.length;
    putar.textContent = kata[k];
    putar.classList.remove('ganti'); void putar.offsetWidth; putar.classList.add('ganti');
  }, 2200);

  // Parallax mengikuti mouse
  if (mouse && !tenang) $('.hero').addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    $$('[data-depth]').forEach(el => { el.style.translate = `${x * el.dataset.depth}px ${y * el.dataset.depth}px`; });
  });

  // Stiker bisa digeser
  $$('.stiker').forEach(s => {
    let sx, sy, ox = 0, oy = 0, drag = false;
    s.addEventListener('pointerdown', e => { drag = true; sx = e.clientX - ox; sy = e.clientY - oy; s.setPointerCapture(e.pointerId); });
    s.addEventListener('pointermove', e => { if (!drag) return; ox = e.clientX - sx; oy = e.clientY - sy; s.style.translate = `${ox}px ${oy}px`; });
    s.addEventListener('pointerup', e => { drag = false; konfeti(e.clientX, e.clientY); });
    s.addEventListener('pointercancel', () => { drag = false; });
  });

  // Placeholder pencarian mengetik sendiri
  const input = $('#biz-search');
  if (!tenang) {
    const frasa = ['Cari restoran…', 'Cari toko…', 'Cari bengkel…', 'Cari layanan…'];
    let f = 0, i = 0, hapus = false;
    const ketik = () => {
      const t = frasa[f];
      i += hapus ? -1 : 1;
      input.placeholder = t.slice(0, i);
      let jeda = hapus ? 40 : 90;
      if (i === t.length) { hapus = true; jeda = 1400; }
      else if (i === 0) { hapus = false; f = (f + 1) % frasa.length; }
      setTimeout(ketik, jeda);
    };
    ketik();
  }

  const hitung = (el, n) => {
    if (!gs) { el.textContent = n; return; }
    const o = { v: 0 };
    gs.to(o, { v: n, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } });
  };

  /* ---------- Berita ---------- */
  const renderBerita = () => {
    const data = kategori === 'all' ? berita : berita.filter(i => String(i.kategori).toLowerCase().includes(kategori));
    const box = $('#news'), more = $('#news-more');
    if (!data.length) {
      box.innerHTML = '<div class="kosong-data"><span class="emo">🫥</span>Belum ada berita di kategori ini. Cek lagi nanti, ya!</div>';
      more.hidden = true; return;
    }
    const main = data.find(i => String(i.kategori).toLowerCase().includes('premium')) || data[0];
    const lain = data.filter(i => i !== main);
    box.innerHTML = `
      <a class="utama" href="baca.html?judul=${encodeURIComponent(main.judul)}">
        <img src="${url(main.gambar)}" alt="">
        <div class="isi"><span class="tag">${esc(main.kategori)}</span><h3>${esc(main.judul)}</h3>
          <small>👀 ${esc(main.views || 0)} dilihat • Baca selengkapnya →</small></div>
      </a>
      <div class="daftar">${lain.slice(0, semua ? lain.length : 3).map(barisBerita).join('')}</div>`;
    more.hidden = lain.length <= 3;
    more.textContent = semua ? 'Ringkas lagi ↑' : 'Lihat semua berita ↓';
    muncul($$('.utama,.baris-berita', box));
  };

  const pilih = (cat, btn) => {
    kategori = cat; semua = false;
    $$('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.cat === cat));
    if (btn) { const b = btn.getBoundingClientRect(); konfeti(b.left + b.width / 2, b.top); }
    renderBerita();
  };
  $$('.chip').forEach(c => c.addEventListener('click', () => pilih(c.dataset.cat, c)));
  $$('[data-event]').forEach(a => a.addEventListener('click', () => pilih('event kota')));
  $('#news-more').addEventListener('click', () => { semua = !semua; renderBerita(); });

  /* ---------- Direktori ---------- */
  const renderDir = data => {
    const box = $('#directory');
    const top = [...data].sort((a, b) => rating(b.rating) - rating(a.rating)).slice(0, 4);
    box.innerHTML = top.map(kartuBisnis).join('') || '<div class="kosong-data"><span class="emo">🔍</span>Belum ketemu. Coba kata kunci lain!</div>';
    muncul([...box.children]);
  };
  let tunda;
  input.addEventListener('input', () => {
    clearTimeout(tunda);
    tunda = setTimeout(() => {
      const q = input.value.trim().toLowerCase();
      renderDir(bisnis.filter(i => `${i.nama} ${i.jenis}`.toLowerCase().includes(q)));
    }, 300);
  });

  /* ---------- Muat data (tiap bagian mandiri) ---------- */
  const gagal = id => { $(id).innerHTML = '<div class="kosong-data"><span class="emo">📡</span>Sinyalnya lagi ngambek. Coba muat ulang halaman, ya.</div>'; };

  getJSON('trending').then(d => { berita = d || []; renderBerita(); hitung($('#n-berita'), berita.length); })
    .catch(e => { console.error(e); gagal('#news'); });

  getJSON('directory').then(d => {
    bisnis = d || [];
    renderDir(bisnis);
    hitung($('#n-bisnis'), bisnis.length);
    hitung($('#n-kategori'), new Set(bisnis.map(i => i.jenis)).size);
  }).catch(e => { console.error(e); gagal('#directory'); });

  getJSON('ads').then(ads => {
    const ad = ads && ads.Beranda_Tengah;
    if (!ad) return;
    const el = $('#ad-home');
    el.href = ad.link || '#'; el.target = '_blank';
    if (url(ad.link) === '#') el.removeAttribute('href');
    el.innerHTML = `<img src="${url(ad.image)}" alt="Iklan sponsor">`;
  }).catch(e => console.error(e));
})();
