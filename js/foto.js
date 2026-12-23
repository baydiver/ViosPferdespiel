/* Fotos: nimmt das aktuelle 3D-Bild in hoher Auflösung auf, setzt es in einen Rahmen und verwaltet das Album im Browser. */
const Foto = (() => {
  const KEY = 'pferdezucht1album', MAX = 30; let album = null;
  const load = () => { if (album) return album; try { album = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(album)) album = []; } catch { album = []; } return album; };
  // Ist der Speicher voll, weichen die ältesten Bilder
  const store = () => { for (; ;) { try { localStorage.setItem(KEY, JSON.stringify(album)); return true; } catch { if (album.length < 2) return false; album.pop(); } } };
  // Aufnahme als Leinwand, lange Seite in Bildpunkten
  function shoot(long = 1500) {
    const k = World.kit, { T3, Ink } = k, [vw, vh] = k.size, s = Math.min(long / Math.max(vw, vh), 3), w = Math.round(vw * s), h = Math.round(vh * s), rt = new T3.WebGLRenderTarget(w, h), u = k.pipe.mat.uniforms, buf = new Uint8Array(w * h * 4);
    u.uFlipY.value = 1; k.pipe.render(k.scene, k.cam, w, h, Math.max(1.2, s), rt, 'foto', 44); u.uFlipY.value = 0; k.ren.readRenderTargetPixels(rt, 0, 0, w, h, buf); rt.dispose();
    for (let i = 3; i < buf.length; i += 4) buf[i] = 255; const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(buf.buffer), w, h), 0, 0); return c; }
  // Rahmen wie bei einem Sofortbild, Ausschnitt 4:3 oder 4:5
  function frame(src, title, sub, W = 1200) { const tall = src.height > src.width, r = tall ? 4 / 5 : 4 / 3, H = Math.round(W / r), p = Math.round(W * .045), foot = Math.round(W * .15), c = document.createElement('canvas'); c.width = W + p * 2; c.height = H + p + foot; const x = c.getContext('2d'); x.fillStyle = '#fffdf6'; x.fillRect(0, 0, c.width, c.height); let sw = src.width, sh = sw / r; if (sh > src.height) { sh = src.height; sw = sh * r; } x.imageSmoothingQuality = 'high'; x.drawImage(src, (src.width - sw) / 2, (src.height - sh) / 2, sw, sh, p, p, W, H); x.fillStyle = '#2b2430'; x.font = `600 ${Math.round(W * .052)}px Georgia, serif`; x.textBaseline = 'middle'; x.fillText(title, p, H + p + foot * .40, W); x.fillStyle = '#7b7064'; x.font = `${Math.round(W * .031)}px Georgia, serif`; x.fillText(sub, p, H + p + foot * .74, W); return c; }
  return { shoot, frame, all: load, max: MAX, add(c, n, s) { load(); const k = Math.min(1, 640 / Math.max(c.width, c.height)), m = document.createElement('canvas'); m.width = Math.round(c.width * k); m.height = Math.round(c.height * k); const x = m.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, m.width, m.height); album.unshift({ i: m.toDataURL('image/jpeg', .82), n, s }); album.length = Math.min(album.length, MAX); return store(); }, del(i) { load().splice(i, 1); store(); },
    blob: c => new Promise(r => c.toBlob(r, 'image/jpeg', .92)) };
})();
