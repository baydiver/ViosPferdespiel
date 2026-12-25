/* Weitere Ställe in 3D (Regeln in unterbringung.js): Boxentrakte westlich vom Hof, Offenställe und Paddocks dort, wo sie der Spieler aufgestellt hat. Paddocks auf dem Hof liegen im Osten.
   Auf dem Hof werden höchstens sechs Gebäude je Art gezeichnet, die Zahl der Plätze ist davon unabhängig. */
(W => {
  // Offener Unterstand mit Stroh und Heuraufe, Öffnung nach Süden
  W.offenstall = (par, x, z, sh) => { const { T3, M, add, box, cyl, limb, rot, plank, HAY, WOODY } = W.kit, g = new T3.Group(), wd = M('#8a6244', { frag: WOODY }), wa = plank('#b98d5f'); g.position.set(x, 0, z); par.add(g);
    add(g, box(6.8, 2.5, .10), wa, 0, 1.25, -1.55, sh); for (const s of [-1, 1]) { add(g, box(.10, 2.3, 2.0), wa, s * 3.35, 1.15, -.55, sh); limb(g, [s * 3.35, 0, 1.5], [s * 3.35, 2.75, 1.5], .08, .08, wd, sh); } limb(g, [0, 0, 1.5], [0, 2.75, 1.5], .08, .08, wd, sh);
    rot(add(g, box(7.6, .12, 4.1), M('#7f8a5a', { frag: 'c*=.80+.30*vn(vR*vec3(3.,1.,9.));c*=1.-.25*smoothstep(.44,.5,abs(fract(vR.z*2.2)-.5));' }), 0, 2.72, .1, sh), -.10, 0, 0); add(g, box(6.5, .10, 2.9), HAY, 0, .05, -.05);
    const r = new T3.Group(); r.position.set(-2.1, 0, -1.0); g.add(r); for (let i = 0; i < 7; i++) limb(r, [-.75 + i * .25, .55, .0], [-.75 + i * .25, 1.35, .32], .014, .014, wd, sh); for (const y of [[.55, 0], [1.35, .32]]) limb(r, [-.85, y[0], y[1]], [.85, y[0], y[1]], .025, .025, wd, sh); add(r, box(1.5, .5, .26), HAY, 0, 1.02, .02, sh); add(g, cyl(.30, .26, .5, 14), M('#5f8fa8'), 2.5, .25, -.7, sh); return g; };
  // Vier Boxen, davor je ein eingezäunter Auslauf auf Sand
  function paddock(par, x, z, sh) { const { T3, Ink, M, add, box, barn } = W.kit, g = new T3.Group(); g.position.set(x, 0, z); par.add(g); const b = barn(g, 0, 0, 10, sh, 4); b.scale.set(1, .92, .84); add(g, new T3.PlaneGeometry(10, 5.6).rotateX(-Math.PI / 2), Ink.mat({ color: '#e2c998', frag: 'c*=1.-.10*smoothstep(.45,.8,vn(vec3(vW.x*1.3,vW.z*3.,6.)));lift=.12;' }), 0, .008, 5.0); const w = M('#fbf8f1'); for (let i = 0; i <= 4; i++) { const X = -5 + i * 2.5; for (const Z of [2.3, 5.0, 7.7]) add(g, box(.10, 1.25, .10), w, X, .62, Z, sh); for (const y of [.55, 1.05]) add(g, box(.05, .09, 5.4), w, X, y, 5.0, sh); } for (const y of [.55, 1.05]) add(g, box(10, .09, .05), w, 0, y, 7.7, sh); return g; }
  // Drehung in Vierteln: Bei 0 schaut die offene Seite nach Süden, bei 1 nach Osten
  const dreh = (r, x, z) => [[x, z], [z, -x], [-x, -z], [-z, x]][r % 4];
  // Was Pferden im Weg steht: beim Offenstall nur Wände, Raufe und Pfosten, sie können also hineingehen
  W.stallHin = q => q.k === 'pad' ? [q.R] : [[-3.45, 3.45, -1.7, -.75], [-3.45, -3.25, -1.6, .5], [3.25, 3.45, -1.6, .5], [-3.45, -3.25, 1.4, 1.6], [3.25, 3.45, 1.4, 1.6], [-.1, .1, 1.4, 1.6]].map(([a, b, c, d]) => { const [x, z] = dreh(q.r, a, c), [X, Z] = dreh(q.r, b, d); return [q.x + Math.min(x, X), q.x + Math.max(x, X), q.z + Math.min(z, Z), q.z + Math.max(z, Z)]; });
  const stelle = (st, q, sh, big) => { const { T3 } = W.kit, g = new T3.Group(); g.position.set(q.x, 0, q.z); g.rotation.y = q.r * Math.PI / 2; st.add(g); q.k === 'offen' ? W.offenstall(g, 0, 0, sh) : paddock(g, 0, -2.65, sh); big(g, q.k === 'offen' ? 3.6 : 5.2, 1); };
  const alt = W.extraBuild; W.extraBuild = (st, s, sh, big) => { alt?.(st, s, sh, big); const L = W.stallListe(), n = s.platz?.box || 0; for (let i = 0; i < Math.min(6, n); i++) big(W.kit.barn(W.teil('box' + i), 0, 0, 13, sh, 8), 5.5); for (const q of L) if (q.w === 'hof') big(paddock(W.teil('pad' + q.i), 0, -2.65, sh), 5); W.teil(''); for (const q of L) if (q.R) stelle(st, q, sh, big); };
  // Wohin die Kamera bei „Ansehen“ schaut
  W.stallBlick = q => { if (q.R) return [q.x, q.z + (q.k === 'pad' ? 1 : .5), q.k === 'pad' ? 24 : 18]; const b = W.hofListe().find(b => b.k === 'pad' + q.i); return b ? [b.x, b.z + 1, 24] : [0, 0, 40]; };
  // Bäume der Kulisse, die hier im Weg stünden
  W.bauFrei = (L, H) => { const P = [...(H || []).map(b => [b.x, b.z, Math.hypot(...b.m) * .85 + 2.2]), ...L.filter(q => q.R).map(q => [q.x, q.z, q.k === 'pad' ? 7.5 : 5])]; return (x, z) => P.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2]); };
})(World);
