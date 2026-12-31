/* Halaman lowongan kerja: daftar + detail */
(() => {
  const { $, $$, gs, esc, url, getJSON, muncul, toast } = window.MH;
  const id = new URLSearchParams(location.search).get('id');
  const GAMBAR_KOSONG = 'logo-mojosarihub.png';
  const tanggal = v => { const d = new Date(v); return v && !isNaN(d) ? d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
  const gambar = x => x.gambar && url(x.gambar) !== '#' ? url(x.gambar) : GAMBAR_KOSONG;
  let data = [], tipe = '';

  const baris = x => `<a class="baris-berita" href="${x.lama ? 'baca.html?judul=' + encodeURIComponent(x.posisi) : 'loker.html?id=' + encodeURIComponent(x.id)}">
      <img src="${gambar(x)}" alt="" loading="lazy">
      <div><h3>${esc(x.posisi)}</h3>
        <small>${esc(x.perusahaan || 'Info lowongan')}${x.lokasi ? ' • 📍 ' + esc(x.lokasi) : ''}</small>
        <p class="label-loker">${x.tipe ? `<b>${esc(x.tipe)}</b>` : ''}${x.gaji ? `<b>💰 ${esc(x.gaji)}</b>` : ''}${x.batas ? `<b>⏳ s.d. ${esc(tanggal(x.batas))}</b>` : ''}</p></div>
      <span class="panah" aria-hidden="true">→</span></a>`;

  const render = () => {
    const q = $('#biz-search').value.trim().toLowerCase();
    const list = data.filter(x => (!tipe || x.tipe === tipe) && `${x.posisi} ${x.perusahaan || ''} ${x.lokasi || ''}`.toLowerCase().includes(q));
    const box = $('#list-loker');
    box.innerHTML = list.map(baris).join('') || '<div class="kosong-data"><span class="emo">🔍</span>Belum ada lowongan yang cocok.</div>';
    muncul([...box.children]);
  };

  const detail = x => {
    const el = $('#v-detail');
    $('#v-daftar').hidden = true; el.hidden = false;
    if (!x) {
      el.innerHTML = '<div class="kosong-data"><span class="emo">🕵️</span>Lowongan ini sudah ditutup atau tidak ditemukan.<p><a class="btn btn--biru" href="loker.html">← Lihat loker lain</a></p></div>';
      return;
    }
    const kontak = String(x.kontak || '').trim();
    const email = kontak.includes('@');
    const lamar = email ? `mailto:${encodeURIComponent(kontak).replace('%40', '@')}?subject=${encodeURIComponent('Lamaran: ' + x.posisi)}`
      : `https://wa.me/${kontak.replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(`Halo, saya tertarik melamar posisi ${x.posisi} yang saya lihat di Mojosari Hub.`)}`;
    const syarat = String(x.syarat || '').split('\n').map(s => s.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
    document.title = `${x.posisi} - ${x.perusahaan} | Mojosari Hub`;
    el.innerHTML = `<a class="btn" href="loker.html">← Semua loker</a>
      <h1>${esc(x.posisi)}</h1>
      <div class="meta"><span>🏢 ${esc(x.perusahaan)}</span><span>📍 ${esc(x.lokasi)}</span><span>🕒 ${esc(x.tipe)}</span>
        <span>💰 ${esc(x.gaji || 'Gaji tidak disebutkan')}</span>${x.batas ? `<span>⏳ Batas ${esc(tanggal(x.batas))}</span>` : ''}</div>
      ${x.gambar ? `<div class="cover"><img class="poster" src="${gambar(x)}" alt="Poster lowongan ${esc(x.posisi)}"></div>` : ''}
      <div class="teks isi-loker"><h2>Deskripsi</h2><p style="white-space:pre-line">${esc(x.deskripsi)}</p>
        ${syarat.length ? `<h2>Syarat</h2><ul>${syarat.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}</div>
      <p class="awas">⚠️ Jangan transfer uang dengan alasan apa pun saat melamar.</p>
      <div class="share">${kontak ? `<a class="btn btn--biru" href="${esc(lamar)}" target="_blank" rel="noopener">${email ? '✉️ Lamar via Email' : '💬 Lamar via WhatsApp'}</a>` : ''}
        <button type="button" class="btn" id="bagikan">🔗 Salin link</button></div>`;
    $('#bagikan').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(location.href); toast('Link disalin! ✨'); } catch { toast('Salin dari address bar, ya'); }
    });
    if (gs) gs.from(el.children, { y: 40, opacity: 0, stagger: .08, duration: .6, ease: 'back.out(1.6)', clearProps: 'all' });
  };

  Promise.all([getJSON('loker').catch(() => null), getJSON('trending').catch(() => null)]).then(([loker, berita]) => {
    if (!loker && !berita) throw new Error('gagal');
    const baru = Array.isArray(loker) ? loker : [];
    if (id) return detail(baru.find(x => String(x.id) === id));
    // berita lama berkategori Lowongan Kerja tetap ikut tampil
    const lama = (berita || []).filter(b => String(b.kategori).toLowerCase().includes('lowongan'))
      .map(b => ({ lama: true, posisi: b.judul, gambar: b.gambar }));
    data = [...baru, ...lama];
    const semua = [...new Set(baru.map(x => String(x.tipe)).filter(Boolean))];
    $('#tipe').insertAdjacentHTML('beforeend', semua.map(t => `<button type="button" class="chip" data-tipe="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join(''));
    render();
  }).catch(e => {
    console.error(e);
    $('#list-loker').innerHTML = '<div class="kosong-data"><span class="emo">📡</span>Gagal memuat lowongan. Coba muat ulang, ya.</div>';
  });

  $('#tipe').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    tipe = b.dataset.tipe;
    $$('#tipe .chip').forEach(c => c.setAttribute('aria-pressed', c === b));
    render();
  });
  $('#biz-search').addEventListener('input', render);
})();
