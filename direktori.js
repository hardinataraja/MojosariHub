/* Halaman direktori */
(() => {
  const { $, $$, gs, esc, url, rating, getJSON, kartuBisnis, muncul, konfeti } = window.MH;
  let data = [], sponsor = null, aktif = null;
  const box = $('#directory'), input = $('#biz-search'), tabs = $('#tabs');

  if (gs) gs.from('.page-hero .kata', { yPercent: 120, opacity: 0, rotation: 10, stagger: .08, duration: .7, ease: 'back.out(2)', delay: .2 });

  const render = () => {
    const q = input.value.trim().toLowerCase();
    const list = data.filter(i => (aktif === null || String(i.jenis) === aktif) && `${i.nama} ${i.jenis}`.toLowerCase().includes(q));
    const html = list.map(kartuBisnis);
    if (sponsor && html.length >= 3) html.splice(3, 0,
      `<a class="iklan iklan-grid" href="${url(sponsor.link)}" target="_blank" rel="noopener sponsored"><img src="${url(sponsor.image)}" alt="Rekomendasi sponsor"></a>`);
    box.innerHTML = html.join('') || '<div class="kosong-data"><span class="emo">🫥</span>Belum ada bisnis yang cocok.</div>';
    muncul([...box.children]);
    $('#hasil').textContent = `${list.length} bisnis ditampilkan`;
  };

  let tunda;
  input.addEventListener('input', () => { clearTimeout(tunda); tunda = setTimeout(render, 250); });

  tabs.addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    aktif = 'semua' in b.dataset ? null : b.dataset.cat;
    $$('.chip', tabs).forEach(c => c.setAttribute('aria-pressed', c === b));
    konfeti(e.clientX || b.getBoundingClientRect().left, e.clientY || b.getBoundingClientRect().top);
    render();
  });

  Promise.all([getJSON('directory'), getJSON('ads').catch(() => ({}))]).then(([dir, ads]) => {
    sponsor = ads && ads.Baca_Bawah;
    data = (dir || []).sort((a, b) => rating(b.rating) - rating(a.rating));
    const cats = [...new Set(data.map(i => String(i.jenis)))];
    tabs.insertAdjacentHTML('beforeend', cats.map(c => `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join(''));
    $('#total-count').textContent = data.length;
    $('#premium-count').textContent = data.filter(i => rating(i.rating) > 5).length;
    render();
  }).catch(e => {
    console.error(e);
    box.innerHTML = '<div class="kosong-data"><span class="emo">📡</span>Database belum bisa dihubungi. Coba muat ulang halaman, ya.</div>';
  });
})();
