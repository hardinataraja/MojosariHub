/* Halaman baca berita */
(() => {
  const { $, $$, gs, esc, url, getJSON, barisBerita, muncul, toast, konfeti } = window.MH;
  const judul = new URLSearchParams(location.search).get('judul');
  const meta = (id, v) => { const m = document.getElementById(id); if (m) m.content = v; };

  const pesan = (emo, teks) => {
    $('#article-title').textContent = teks;
    $('#article-category').textContent = 'Ups';
    $('#cover').hidden = true; $('.meta').hidden = true; $('.share').hidden = true;
    $('#article-content').innerHTML = `<div class="kosong-data"><span class="emo">${emo}</span><p>Balik ke beranda buat lihat berita lainnya.</p><p><a class="btn btn--biru" href="index.html">← Ke Beranda</a></p></div>`;
  };

  getJSON('trending').then(data => {
    const art = data.find(i => i.judul === judul);
    if (!art) pesan('🕵️', 'Artikelnya nggak ketemu');
    else {
      $('#article-category').textContent = art.kategori;
      $('#article-title').textContent = art.judul;
      $('#view-count').textContent = art.views || 0;
      const isi = String(art.isi || '');
      $('#read-time').textContent = Math.max(1, Math.ceil(isi.split(/\s+/).length / 200));
      $('#cover').innerHTML = `<img src="${url(art.gambar)}" alt="${esc(art.judul)}">`;
      // Catatan: isi artikel berasal dari spreadsheet admin dan dirender sebagai HTML seperti versi lama
      $('#article-content').innerHTML = isi.split('\n').filter(p => p.trim()).map(p => `<p>${p}</p>`).join('');
      document.title = `${art.judul} - Mojosari Hub`;
      meta('og-title', art.judul); meta('og-image', art.gambar); meta('og-url', location.href);
      if (gs) {
        gs.from('#article-title', { y: 60, opacity: 0, rotation: 3, duration: .8, ease: 'back.out(1.8)' });
        gs.fromTo('#cover', { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 1.1, ease: 'power3.inOut', clearProps: 'clipPath' });
        $$('#article-content p').forEach(p => gs.from(p, { y: 36, opacity: 0, duration: .6, scrollTrigger: { trigger: p, start: 'top 94%', once: true } }));
      }
    }
    const lain = data.filter(i => i.judul !== judul).slice(0, 4);
    $('#related').innerHTML = lain.map(barisBerita).join('') || '<div class="kosong-data">Belum ada artikel lain.</div>';
    muncul([...$('#related').children]);
  }).catch(e => { console.error(e); pesan('📡', 'Gagal memuat artikel'); $('#related').innerHTML = ''; });

  getJSON('ads').then(ads => {
    const ad = ads && ads.Baca_Bawah;
    if (ad) $('#ad-baca').innerHTML = `<a class="iklan" style="display:block" href="${url(ad.link)}" target="_blank" rel="noopener sponsored"><img src="${url(ad.image)}" alt="Iklan sponsor"></a>`;
  }).catch(e => console.error(e));

  const buka = u => window.open(u, '_blank', 'noopener');
  $('#share-fb').addEventListener('click', () => buka(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.href)}`));
  $('#share-wa').addEventListener('click', () => buka(`https://api.whatsapp.com/send?text=${encodeURIComponent('Wajib baca nih! Info terbaru dari Mojosari Hub: ' + location.href)}`));
  $('#copy').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText(location.href); toast('Link disalin! ✨'); konfeti(e.clientX, e.clientY); }
    catch { toast('Gagal menyalin, salin dari address bar ya'); }
  });
})();
