/* Pendaftaran usaha oleh pemilik */
(() => {
  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby0uZJ3Frb0n006Tt9KSDEFAbLhhwigLT9WhfbjUmO4Wd01A4vD3H6D6CAjA2Md89CA/exec';
  const CLOUD = 'dr6r9pkjw', PRESET = 'mojosari_pengajuan';
  const { $, konfeti } = window.MH;
  const form = $('#form-daftar'), file = $('#foto'), lihat = $('#pratinjau'), pesan = $('#pesan'), btn = $('#kirim');
  let sudahUpload = null; // agar kirim ulang tidak upload dua kali

  file.addEventListener('change', () => {
    const f = file.files[0];
    sudahUpload = null;
    lihat.hidden = !f;
    if (f) lihat.src = URL.createObjectURL(f);
  });

  // Perkecil di HP dulu: hemat kuota dan data lokasi di foto ikut terbuang
  const kecilkan = async f => {
    const bmp = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('Foto tidak bisa diproses')), 'image/jpeg', .82));
  };

  const upload = async f => {
    const body = new FormData();
    body.append('file', await kecilkan(f), 'foto.jpg');
    body.append('upload_preset', PRESET);
    const r = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: 'POST', body });
    const j = await r.json();
    if (!r.ok) throw new Error('Upload foto gagal: ' + (j.error?.message || r.status));
    return j.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form)), f = file.files[0];
    const gagal = t => { pesan.textContent = '⚠️ ' + t; };
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 8 * 1024 * 1024) return gagal('Foto harus JPG, PNG, atau WebP, maksimal 8 MB.');
    if (!!d.buka !== !!d.tutup) return gagal('Isi jam buka dan tutup, atau kosongkan keduanya.');
    btn.disabled = true; pesan.textContent = '⏳ Mengupload foto…';
    try {
      sudahUpload = sudahUpload || await upload(f);
      pesan.textContent = '⏳ Mengirim data…';
      const res = await fetch(SCRIPT_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'ajukan', nama: d.nama, jenis: d.jenis, maps: d.maps, desc: d.desc, wa: d.wa, situs: d.situs,
          jam: d.buka ? `${d.buka}-${d.tutup}` : '', foto: sudahUpload }) });
      const j = await res.json().catch(() => ({ ok: false, error: 'Server belum siap menerima pendaftaran.' }));
      if (!j.ok) throw new Error(j.error);
      form.reset(); lihat.hidden = true; sudahUpload = null;
      pesan.textContent = '🎉 Terkirim! Admin akan mengecek dan menghubungi kamu.';
      const b = btn.getBoundingClientRect(); konfeti(b.left + b.width / 2, b.top);
    } catch (err) {
      gagal(err.message === 'Failed to fetch' ? 'Koneksi bermasalah, coba lagi.' : err.message);
    } finally { btn.disabled = false; }
  });
})();
