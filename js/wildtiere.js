/* Wildtiere der Auffangstation: Wolf, Rotfuchs, Manul, Nebelparder und Luchs.
   Körpermaße, Köpfe, Ohren, Augen und Fellzeichnung sind nach Fotos wild lebender Tiere eigens geformt, nicht von Haushund und Hauskatze abgeleitet.
   pets.js baut daraus das Modell. Kopfmaße: t nach vorn zur Nase, q nach oben, z zur Seite, alles in Anteilen der Kopfgröße. */
const Wildform = (() => {
  const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;

  // Rumpfmaße, Bedeutung wie in BAU und KAT in pets.js. pf Pfotengröße, kr höhere Kruppe, hal Kopfhaltung [vor, tief]
  const HUND = {
    wolf:  { nk: 1.12, tf: .450, wk: .026, hs: 1.06, br: [.190, .78], len: 1.08, hal: [.485, .095], lt: 1.12, pf: 1.22, kr: .022, rute: [.55, .036, .40, .22], haar: [.078, .044, .050, .115, .062, .018, .020, .08] },
    fuchs: { nk: .96, tf: .430, wk: .016, hs: 1.12, br: [.166, .82], len: 1.26, hal: [.455, .135], lt: .84, pf: 1.0, kr: .012, rute: [.90, .048, .40, .12], haar: [.072, .040, .052, .170, .050, .012, .020, .06] }
  };
  const KATZE = {
    manul: { bulk: [1.10, .92], hs: 1.20, len: 1.22, bein: .74, lt: 1.22, pf: 1.12, nk: 1.26, hal: [.340, .020], rute: [.66, .052, .42, .10], spitz: 1.05, haar: [.095, .072, .125, .085, .110, .040, 0, .09] },
    nebel: { bulk: [.62, .36], hs: 1.12, len: 1.42, bein: .84, lt: 1.42, pf: 1.42, nk: 1.16, hal: [.385, .000], rute: [1.30, .050, .52, .10], spitz: .88, haar: null },
    luchs: { bulk: [.62, .38], hs: 1.22, len: 1.12, bein: 1.34, lt: 1.52, pf: 1.52, nk: 1.02, kr: .035, rute: [.24, .040, .10, .05], spitz: 1.05, haar: [.052, .026, .052, .034, .045, .014, 0, .09] }
  };

  /* Merkmale am Kopf. nase [vor, hoch, Länge, Höhe, Breite]; auge: Lage, Blickrichtung, Größe, wie tief eingebettet, Lidöffnung oben und unten, Schrägstellung;
     pu Pupille [quer, hoch, Größe]; ir Farbe innen und außen; ohr: Ansatz, Richtung nach oben, Öffnung nach vorn, Länge, halbe Breite, Rundung 0 bis 1, Wölbung */
  const KOPF = {
    wolf:  { nase: [.298, -.010, .016, .016, .023], nf: '#17141a', auge: { p: [.112, .024, .044], d: [.86, .14, .46], r: .0265, tief: .70, oben: .46, unten: .38, neig: .36 }, pu: [1, 1, .27], ir: ['#f0c868', '#b98236'], ohr: { p: [-.008, .060, .066], auf: [-.08, 1, .32], vor: [.88, .05, .46], l: .124, w: .056, rund: .20, tief: .72 }, oa: '#a07a55', oi: '#cfc1aa', or: '#3a2f28' },
    fuchs: { nase: [.282, -.013, .016, .015, .019], nf: '#17141a', auge: { p: [.108, .020, .042], d: [.86, .12, .46], r: .0260, tief: .70, oben: .48, unten: .38, neig: .40 }, pu: [2.5, .95, .36], ir: ['#f0b24c', '#b26a26'], ohr: { p: [-.004, .062, .062], auf: [-.06, 1, .34], vor: [.88, .02, .46], l: .168, w: .072, rund: .12, tief: .68 }, oa: '#1d1918', oi: '#efe4d0', or: '#241c19' },
    manul: { nase: [.142, -.012, .010, .009, .0165], nf: '#8d5a4e', auge: { p: [.090, .016, .050], d: [.95, .05, .30], r: .0300, tief: .70, oben: .36, unten: .40, neig: .16 }, pu: [1, 1, .25], ir: ['#f2d95e', '#b9b045'], ohr: { p: [-.016, .040, .118], auf: [-.05, .66, .75], vor: [.92, .14, .30], l: .068, w: .046, rund: 1, tief: .62 }, oa: '#8b7f6c', oi: '#d8cdb8', or: '#6b5f50' },
    nebel: { nase: [.240, -.012, .013, .013, .0225], nf: '#b57868', auge: { p: [.112, .022, .044], d: [.92, .06, .38], r: .0315, tief: .72, oben: .44, unten: .42, neig: .26 }, pu: [1.5, .95, .28], ir: ['#d8b25c', '#8e7236'], ohr: { p: [-.022, .070, .066], auf: [-.10, .92, .50], vor: [.90, .10, .42], l: .062, w: .044, rund: 1, tief: .60 }, oa: '#241d19', oi: '#cdbb9c', or: '#1f1916' },
    luchs: { nase: [.176, -.012, .011, .011, .0180], nf: '#a26a5a', auge: { p: [.102, .020, .046], d: [.93, .06, .36], r: .0280, tief: .72, oben: .44, unten: .42, neig: .28 }, pu: [1.05, 1, .26], ir: ['#efcb66', '#a88b3c'], ohr: { p: [-.010, .078, .066], auf: [-.08, 1, .30], vor: [.88, .04, .46], l: .118, w: .052, rund: .08, tief: .68 }, pinsel: .085, oa: '#3a332e', oi: '#d9cfbf', or: '#1c1817' }
  };

  // Köpfe: ad(von, bis, Radius, Radius, Breite, Übergang)
  const FORM = {
    wolf(ad, H) {
      ad(H(-.036, .006), H(.056, .013), .094, .085, 1.22, .05); ad(H(.074, .036), H(.112, .026), .052, .044, 1.24, .035); ad(H(.094, .042, .038), H(.122, .031, .040), .030, .023, 1, .03);
      ad(H(.030, -.030, .062), H(.110, -.032, .046), .064, .048, 1, .045); ad(H(-.030, -.040, .092), H(.018, -.070, .076), .070, .054, 1, .05);
      ad(H(.140, -.020), H(.256, -.030), .060, .046, .92, .035); ad(H(.150, .006), H(.270, -.008), .034, .027, 1.05, .025); ad(H(.196, -.040, .018), H(.262, -.042, .012), .036, .031, .95, .02); ad(H(.080, -.070), H(.240, -.072), .046, .030, .88, .022); return .300;
    },
    fuchs(ad, H) {
      ad(H(-.030, .008), H(.056, .014), .090, .080, 1.22, .05); ad(H(.078, .026), H(.132, .002), .050, .032, 1.18, .04); ad(H(.090, .034, .034), H(.118, .024, .034), .028, .020, 1, .03);
      ad(H(.022, -.028, .062), H(.092, -.028, .040), .056, .038, 1, .045); ad(H(-.020, -.042, .086), H(.014, -.062, .068), .060, .042, 1, .05);
      ad(H(.124, -.016), H(.246, -.028), .045, .027, .88, .035); ad(H(.130, .002), H(.256, -.014), .026, .018, 1, .022); ad(H(.074, -.058), H(.230, -.055), .036, .018, .86, .02); return .282;
    },
    manul(ad, H) {
      ad(H(-.018, .002), H(.034, .008), .088, .084, 1.46, .05); ad(H(.056, .032), H(.100, .002), .050, .030, 1.48, .04); ad(H(.014, -.030, .080), H(.062, -.038, .058), .064, .054, 1, .05);
      ad(H(-.030, -.040, .126), H(.008, -.088, .104), .062, .050, 1, .05); ad(H(-.030, .010, .120), H(.000, -.030, .128), .044, .050, 1, .05); ad(H(.066, .044, .046), H(.084, .040, .052), .030, .026, 1, .03);
      ad(H(.074, -.030, .022), H(.108, -.038, .018), .046, .035, 1.05, .03); ad(H(.108, -.040, .022), H(.124, -.042, .018), .026, .021, 1.05, .014); ad(H(.054, -.072), H(.108, -.070), .044, .025, 1.15, .025); return .144;
    },
    nebel(ad, H) {
      ad(H(-.040, .010), H(.040, .018), .084, .079, 1.12, .05); ad(H(.070, .038), H(.196, -.002), .046, .036, 1.24, .04); ad(H(.088, .042, .036), H(.110, .034, .040), .027, .023, 1, .03);
      ad(H(.022, -.026, .056), H(.090, -.034, .044), .056, .048, 1, .045); ad(H(.100, -.030, .020), H(.196, -.038, .017), .052, .041, 1.05, .03);
      ad(H(.186, -.042, .028), H(.218, -.046, .023), .032, .026, 1.05, .016); ad(H(.066, -.072), H(.194, -.084), .047, .030, 1.12, .024); return .240;
    },
    luchs(ad, H) {
      ad(H(-.024, .014), H(.044, .020), .090, .084, 1.18, .05); ad(H(.066, .040), H(.136, .000), .048, .031, 1.28, .04); ad(H(.080, .046, .040), H(.098, .040, .044), .029, .025, 1, .03);
      ad(H(.020, -.028, .062), H(.076, -.036, .048), .060, .049, 1, .045); ad(H(-.020, -.056, .092), H(.004, -.126, .080), .054, .034, .9, .045);
      ad(H(.086, -.030, .020), H(.140, -.036, .016), .048, .035, 1.05, .03); ad(H(.136, -.040, .024), H(.158, -.044, .020), .028, .022, 1.05, .014); ad(H(.060, -.072), H(.138, -.078), .045, .026, 1.12, .024); return .176;
    }
  };

  /* Haare am Kopf: liefert [Länge, Richtung, wie steil, Dichte, Fall] oder nichts. Gesicht und Stirn bleiben kurz, dahinter wächst der Backenbart */
  function kopfhaar(k, t, q, z, m) {
    if (k === 'nebel') return null;
    const az = Math.abs(z), f = k === 'manul' ? cl(Math.max((.050 - t) / .07, (az - .085) / .03)) : cl((.070 - t) / .10); if (f <= 0) return null;
    if (m[1] > .55 && q > .02) return [mix(.006, k === 'manul' ? .030 : .022, f), [-1, -.15, 0], .32, .8, .1];
    const bart = { wolf: .100, fuchs: .064, manul: .072, luchs: .110 }[k], unter = cl((.03 - q) / .08); return [bart * f * (.35 + .65 * unter), k === 'luchs' ? [-.40, -1.20, 0] : k === 'manul' ? [-.55, -.30, 0] : [-.85, -.60, 0], k === 'manul' ? 1.15 : .55, .96, k === 'manul' ? .10 : .20];
  }

  // Ohr als Schale mit gewölbter Rückseite und ausgehöhlter Innenseite, dazu feine Haare von den Rändern
  function ohren(k, G) {
    const { push, idx, K, norm, cross, V, strang, rn, pos } = G, o = KOPF[k].ohr, hs = K.hs, N = 12, M = 14, wur = [];
    for (const sg of [1, -1]) {
      const bone = sg > 0 ? 19 : 20, D = v => norm([v[0] * K.hd[0] + v[1] * K.hf[0], v[0] * K.hd[1] + v[1] * K.hf[1], v[2] * sg]), P0 = K.H(...o.p); P0[2] *= sg;
      const U = D(o.auf), F0 = D(o.vor), W = norm(cross(U, F0)), F = norm(cross(W, U)).map((v, i, a) => (a[0] * F0[0] + a[1] * F0[1] + a[2] * F0[2] < 0 ? -v : v));
      const breit = v => { const x = cl(v); return o.w * hs * mix((1 - x) ** .80 * (1 + .55 * x), Math.sqrt(Math.max(0, 1 - x ** 2.6)), o.rund) * (v < 0 ? 1 - v * .4 : 1); };
      const punkt = (v, u, lage) => { const w = breit(v), t = o.tief * Math.cos(u * 1.5708) ** .8 * w * (lage ? .62 : 1), P = V(V(P0, U, o.l * hs * v), W, w * Math.sin(u * 1.25) / Math.sin(1.25)); return V(P, F, -t + o.tief * o.w * hs * .30 * (1 - v)); };
      const gitter = [0, 1].map(lage => { const b0 = pos.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const v = mix(-.20, 1, i / N), u = j / M * 2 - 1, e = .01, a = punkt(Math.min(1, v + e), u, lage), b = punkt(v - e, u, lage), c = punkt(v, Math.min(1, u + e), lage), d = punkt(v, Math.max(-1, u - e), lage); let n = norm(cross(V(a, b, -1), V(c, d, -1))); const s = n[0] * F[0] + n[1] * F[1] + n[2] * F[2]; if (lage ? s < 0 : s > 0) n = n.map(x => -x); const h = cl(cl(v) * 2.2 + .15); push(punkt(v, u, lage), n, 3, [Math.abs(u), cl(v), lage, 1], [[bone, 3, 0, 0], [h, 1 - h, 0, 0]], lage ? .80 + .20 * cl(v * 1.4) : 1); }
        const P = q => pos.slice(q * 3, q * 3 + 3); for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = b0 + i * (M + 1) + j, nn = cross(V(P(a + 1), P(a), -1), V(P(a + M + 1), P(a), -1)), s = nn[0] * F[0] + nn[1] * F[1] + nn[2] * F[2]; (lage ? s > 0 : s < 0) ? idx.push(a, a + 1, a + M + 1, a + 1, a + M + 2, a + M + 1) : idx.push(a, a + M + 1, a + 1, a + 1, a + M + 1, a + M + 2); } return b0; });
      // Haare im Ohr: wachsen vom inneren Rand schräg nach oben über die Öffnung
      const innen = { wolf: .050, fuchs: .046, manul: .040, nebel: .026, luchs: .052 }[k]; for (let j = 0; j < 34; j++) { const v = .02 + rn() * .50, u = (rn() < .5 ? 1 : -1) * (.30 + rn() * .48), i = Math.round((v + .20) / 1.20 * N), jj = Math.round((u + 1) / 2 * M), id = gitter[1] + i * (M + 1) + jj; strang(id, V(punkt(v, u, 1), F, .002 * hs), F, innen * (1 - v * .6) * (.6 + rn() * .6), V(V(V([0, 0, 0], U, 1), W, -u * 1.1), F, .35), .20, 0, .42, 3); }
      if (KOPF[k].pinsel) for (let j = 0; j < 16; j++) { const b0 = pos.length / 3, sp = punkt(1, 0, 0); push(sp, U, 3, [0, 1.6, 0, 1], [[bone, 3, 0, 0], [1, 0, 0, 0]], 1, .1); strang(b0, V(sp, U, -.010 * hs), U, KOPF[k].pinsel * (.65 + rn() * .5), V(V(U, [-1, 0, 0], .10 + rn() * .10), [0, 0, sg], -.05 + rn() * .16), .10, -.02, .50, 3); }
      wur.push(P0);
    }
    return wur;
  }

  // Schnurrhaare: lang, leicht nach unten gebogen, aus den Lippenpolstern
  function schnurr(k, G) {
    const { push, idx, K, norm, V, pos, HS, field, b } = G, sn = K.snL, n = { wolf: 0, fuchs: 5, manul: 9, nebel: 9, luchs: 8 }[k], lang = { fuchs: .10, manul: .17, nebel: .19, luchs: .15 }[k];
    for (const sg of [1, -1]) for (let i = 0; i < n; i++) { const r = i % 3, s = i / 3 | 0, p = K.H(sn - .016 - s * .012, -.030 - r * .009, .02); p[2] *= sg; let g = 0; while (field(...p) < 0 && g++ < 90) p[2] += sg * .0015 * b; const d = norm(V(V([0, 0, sg], [K.hd[0], K.hd[1], 0], .28 - s * .22), [K.hf[0], K.hf[1], 0], .16 - r * .16)), L = lang * K.hs * (.7 + .3 * ((i * 7) % 5) / 4), b0 = pos.length / 3, w = .0008 * b; for (let j = 0; j <= 4; j++) { const u = j / 4, q = V(V(p, d, L * u), [0, -1, 0], L * .22 * u * u), ww = w * (1 - u * .85); push([q[0], q[1] + ww, q[2]], [0, 1, 0], 4, [0, 0, 0, 1], HS); push([q[0], q[1] - ww, q[2]], [0, 1, 0], 4, [0, 0, 0, 1], HS); } for (let j = 0; j < 4; j++) { const a = b0 + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  }

  const ARTEN = ['wolf', 'fuchs', 'manul', 'nebel', 'luchs'];
  function werte(k, K, T3) {
    const o = KOPF[k], col = c => ({ value: new T3.Color(c) }), a = o.auge;
    return { uArt: { value: ARTEN.indexOf(k) }, uKP: { value: new T3.Vector3(K.nB[0], K.nB[1], K.hs) }, uKD: { value: new T3.Vector2(...K.hd) }, uIr1: col(o.ir[0]), uIr2: col(o.ir[1]), uNase: col(o.nf), uOhrA: col(o.oa), uOhrI: col(o.oi), uOhrR: col(o.or), uAP: { value: new T3.Vector3(...a.p) }, uAug: { value: new T3.Vector4(a.oben, a.unten, a.neig, a.r) }, uPu: { value: new T3.Vector3(...o.pu) }, uSnL: { value: K.snL } };
  }

  const PARS = `uniform vec3 uB,uW2,uIr1,uIr2,uNase,uOhrA,uOhrI,uOhrR,uKP,uAP,uPu;uniform vec4 uDim,uAug;uniform vec2 uKD;uniform float uArt,uSeed,uFur,uBlink,uWetP,uSnL;
  float strich(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t);}
  /* wie strich, aber zu den Enden hin auslaufend: 1 auf der Linie, 0 außerhalb. w Breite, h Weichheit */
  float zug(vec2 p,vec2 a,vec2 b,float w,float h){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.),l=length(p-a-d*t);return smoothstep(w+h,w-h,l/(.35+.65*sin(3.14159*mix(.12,.88,t))));}
  float fleck(vec2 p,vec2 r){return length(p/r);}
  float zel(vec3 p,out float e,out float id,out vec3 v){vec3 i=floor(p),f=p-i;float a=9.;e=9.;id=0.;v=vec3(0.);ivec3 b=ivec3(i);
   for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ivec3 g=ivec3(x,y,z);vec4 r=texelFetch(uNz,(b+g)&63,0);vec3 d=vec3(g)+r.xyz*.62+.19-f;float l=length(d);if(l<a){e=a;a=l;id=r.w;v=d;}else if(l<e)e=l;}return a;}
  vec4 wolken(vec2 p,int lage){ivec2 b=ivec2(floor(p));vec2 f=p-vec2(b),v=vec2(0.),c;float a=9.,id=0.;ivec2 n0=ivec2(0);
   for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){ivec2 g=ivec2(x,y);vec4 r=texelFetch(uNz,ivec3((b+g)&63,lage),0);vec2 d=vec2(g)+r.xy*.60+.20-f;float l=dot(d,d);if(l<a){a=l;v=d;id=r.w;n0=g;}}
   float su=0.;for(int x=-2;x<3;x++)for(int y=-2;y<3;y++){ivec2 g=n0+ivec2(x,y);if(g==n0)continue;vec4 r=texelFetch(uNz,ivec3((b+g)&63,lage),0);c=vec2(g)+r.xy*.60+.20-f;vec2 m=c-v;su+=exp(-13.*dot(.5*(v+c),m)/length(m));}
   return vec4(-log(su)/13.,v,id);}
  vec3 fell(vec3 q,float hw,float T,float Q,float Z,vec3 n,float tail,float fu,float n1,float n2){
   float y=q.y,el=uDim.y,xb=uDim.w,bx=(q.x-xb)/(uDim.z-xb),az=abs(q.z),k=1.-hw,f=fu-.5,rumpf=k*(1.-tail),lauf=(1.-smoothstep(el*.82,el*1.06,y+(n2-.5)*.06))*rumpf,bauch=smoothstep(el*1.34,el*1.04,y+(n2-.5)*.07+f*.05)*rumpf*(1.-.85*smoothstep(.50,.88,n.z*sign(q.z))),brust=smoothstep(.70,.82,bx+(n1-.5)*.06)*rumpf;
   float m1=vn(vec3(T,Q,Z)*17.+uSeed)-.5; vec2 s=vec2(T,Q+m1*.010),v=vec2(Z,Q); vec3 c=uB,weiss=vec3(.92,.89,.83),dkl=vec3(.12,.10,.09); float A=length(vec3((T-uAP.x)*.9,Q-uAP.y,Z-uAP.z));
   if(uArt<.5){ /* Wolf: heller Bauch, ockergraue Flanken, schwarz gestichelter Rücken und Sattel, helle Wangen */
    vec3 gr=uB,hell=mix(vec3(.83,.77,.67),gr*1.2,.25),ock=mix(vec3(.68,.555,.42),gr,.38); float gst=smoothstep(.36,.64,fu),ob=smoothstep(.58,.92,y+(n1-.5)*.18);
    c=mix(hell,mix(ock,gr,.50),smoothstep(.42,.68,y+(n1-.5)*.14+f*.12)); c*=.86+.28*fu; c=mix(c,dkl*1.25,rumpf*ob*(.10+.62*gst*(.55+.9*n2)));
    c=mix(c,hell*.95,rumpf*smoothstep(.10,.0,abs(bx-.755+(y-.8)*.30+(n1-.5)*.12))*smoothstep(.60,.80,y)*.30); c=mix(c,dkl,rumpf*smoothstep(.10,.0,abs(bx-.645+(y-.8)*.30+(n1-.5)*.12))*smoothstep(.60,.82,y)*.30*(.3+gst));
    c=mix(c,mix(ock,hell,.52)*(.92+.16*fu),lauf); c=mix(c,vec3(.36,.30,.25),lauf*smoothstep(.45,.95,n.x)*step(.5,bx)*smoothstep(el*.25,el*.55,y)*.38);
    c=mix(c,mix(ock,gr,.6)*(.75+.45*fu),tail); c=mix(c,dkl,tail*max(smoothstep(.40,.66,fu)*.38,smoothstep(xb-.27,xb-.36,q.x+(fu-.5)*.10)));
    vec3 h=mix(gr,vec3(.60,.55,.48),.45)*(.80+.38*fu); h=mix(h,dkl*1.7,smoothstep(-.01,.05,Q)*smoothstep(.16,.05,T)*gst*.46); h=mix(h,vec3(.62,.48,.35)*(.88+.24*fu),smoothstep(.115,.165,T)*smoothstep(-.020,.012,Q+f*.02)*.85);
    float gz=T>.13?mix(-.002,-.012,smoothstep(.13,.28,T)):mix(-.040,-.002,smoothstep(-.06,.10,T)); h=mix(h,weiss*(.93+.14*fu),smoothstep(.034,-.024,Q-gz+f*.044+m1*.045+.10*max(0.,.06-T)*step(.0,Q))*smoothstep(-.11,.01,T+f*.08)*.94);
    h=mix(h,weiss*.97,smoothstep(1.,.30,fleck(vec2(T-.120,Q-.050+f*.012),vec2(.030,.018)))*smoothstep(.014,.026,Z)*.72); h=mix(h,vec3(.33,.28,.24),zug(s,vec2(.092,.016),vec2(-.030,.004),.016,.014)*smoothstep(.034,.050,Z)*.55);
    h=mix(h,vec3(.34,.29,.25),smoothstep(.016,.0,Z)*smoothstep(.06,.11,T)*smoothstep(.015,.045,Q)*.50); h=mix(h,vec3(.16,.12,.10),zug(vec2(T,Q),vec2(.120,.020),vec2(.150,.004),.007,.007)*.60); c=mix(c,h,hw); }
   else if(uArt<1.5){ /* Rotfuchs: rostrot, Rücken dunkler gestichelt, weiße Kehle und Lefzen, schwarze Strümpfe, weiße Rutenspitze */
    vec3 rot=uB,hr=vec3(.80,.50,.25); c=mix(hr,rot,smoothstep(.55,.85,y+(n1-.5)*.12)); c*=.82+.36*fu; c=mix(c,vec3(.34,.20,.13),rumpf*smoothstep(.84,1.02,y+(n1-.5)*.10)*(.16+.55*smoothstep(.42,.70,fu))); c=mix(c,vec3(.78,.68,.56),rumpf*smoothstep(.55,.10,bx)*smoothstep(.56,.80,fu)*.42);
    c=mix(c,vec3(.80,.77,.73),clamp(bauch*(1.-lauf)*smoothstep(.2,-.5,n.y)*.9,0.,1.)); c=mix(c,weiss,rumpf*smoothstep(.79,.92,bx+(n1-.5)*.05+f*.08)*smoothstep(.25,.80,n.x+f*.3)*smoothstep(1.02,.86,y));
    float st=smoothstep(el*1.00,el*.62,y+(n2-.5)*.10+f*.12-smoothstep(.0,.9,n.x)*.06); c=mix(c,vec3(.085,.070,.068)*(.8+.5*fu),st*rumpf*mix(.80+.2*smoothstep(-.6,.4,n.x),1.,smoothstep(el*.55,el*.30,y)));
    c=mix(c,mix(rot,hr,.4)*(.76+.44*fu),tail); c=mix(c,vec3(.24,.15,.11),tail*smoothstep(.50,.74,fu)*.55*smoothstep(xb-.02,xb-.25,q.x)); c=mix(c,weiss*1.02,tail*smoothstep(xb-.530,xb-.605,q.x+f*.14));
    vec3 h=mix(rot,hr,.42)*(.84+.32*fu); h=mix(h,vec3(.93,.76,.55),smoothstep(.45,.75,fu)*smoothstep(-.01,.06,Q)*smoothstep(.13,.05,T)*.45); h=mix(h,vec3(.60,.31,.14),smoothstep(.09,.15,T)*smoothstep(.026,.006,Z)*.50);
    float gz=mix(-.022,-.012,smoothstep(.02,.13,T))-smoothstep(.02,-.05,T)*.020; h=mix(h,weiss*1.02,smoothstep(.020,-.014,Q-gz+f*.036+m1*.030)); h=mix(h,vec3(.20,.12,.09),zug(vec2(T,Q),vec2(.128,.008),vec2(.200,-.016),.0085,.008)*smoothstep(.006,.014,Z)*.62); h=mix(h,vec3(.22,.12,.08),smoothstep(uAug.w*1.6,uAug.w*1.0,A)*.50); c=mix(c,h,hw); }
   else if(uArt<2.5){ /* Manul: silbrig bereiftes Steppengrau, wenige schmale Querstreifen hinten, zwei schwarze Wangenstreifen mit Weiß dazwischen, Stirn mit kleinen Punkten */
    vec3 frost=vec3(.86,.83,.77),sand=vec3(.71,.61,.47),grund=uB; float gst=smoothstep(.26,.74,fu); c=mix(grund*.76,frost,gst*.60); c=mix(c,sand*(.80+.40*fu),rumpf*smoothstep(.80,.50,y+(n1-.5)*.16)*.50); c=mix(c,vec3(.33,.30,.28)*(.65+.8*fu),rumpf*smoothstep(.74,.86,bx+(n1-.5)*.06)*smoothstep(.1,.7,n.x)*smoothstep(.50,.66,y)*.60);
    float qs=abs(fract((q.x-xb)*8.2+n1*.6)-.5); c=mix(c,vec3(.22,.19,.17),rumpf*smoothstep(.38,.49,qs+f*.10)*smoothstep(.68,.92,y+(n2-.5)*.2)*smoothstep(.58,.30,bx)*.46); c=mix(c,mix(sand,frost,.30)*(.88+.24*fu),lauf); c=mix(c,vec3(.30,.25,.21),lauf*smoothstep(.38,.48,abs(fract(y*9.5+n1*.5)-.5)+f*.10)*smoothstep(el*.25,el*.5,y)*.42);
    float r=length(q.xy-vec2(xb,1.)); c=mix(c,mix(grund,frost,.35)*(.72+.56*fu),tail); c=mix(c,dkl,tail*max(smoothstep(.32,.44,abs(fract(r*7.6)-.5)+f*.12)*.70,smoothstep(xb-.42,xb-.48,q.x+f*.06)));
    vec3 h=mix(grund*.82,frost,gst*.55); h=mix(h,sand*(.90+.25*fu),smoothstep(.060,.100,T)*smoothstep(.034,.008,Z)*smoothstep(-.03,.0,Q)*.80); h=mix(h,frost*(.86+.22*fu),smoothstep(.085,.115,Z)*.55);
    float e,id;vec3 w;float d=zel(vec3(T*36.,Q*36.,(vR.z/uKP.z)*36.),e,id,w); h=mix(h,dkl*1.3,smoothstep(.36,.20,d+f*.26)*smoothstep(.034,.050,Q)*smoothstep(.100,.080,Z)*step(.25,id)*.82);
    h=mix(h,weiss,smoothstep(.013,.0,abs(A-uAug.w*1.42))*smoothstep(.0,.012,abs(Q-uAP.y))*.60); h=mix(h,weiss*(.94+.1*fu),smoothstep(-.024,-.046,Q+f*.026)*.95); h=mix(h,weiss,smoothstep(.080,.105,T)*smoothstep(-.010,-.026,Q+f*.01)*smoothstep(.004,.012,Z)*.9);
    vec2 g=vec2(T-Z*.10,Q+m1*.012+f*.010+max(0.,.02-T)*.35); float an=smoothstep(.050,.062,Z); h=mix(h,weiss,zug(g,vec2(.070,-.010),vec2(-.050,-.026),.0110,.006)*an*.9); h=mix(h,dkl,zug(g,vec2(.082,.008),vec2(-.050,-.004),.0070,.0040)*an*.90); h=mix(h,dkl,zug(g,vec2(.068,-.024),vec2(-.040,-.046),.0066,.0040)*an*.88); h=mix(h,vec3(.20,.16,.14),zug(vec2(T,Q),vec2(.096,.010),vec2(.118,-.012),.0050,.0045)*.55); c=mix(c,h,hw); }
   else if(uArt<3.5){ /* Nebelparder: große wolkenförmige Flecken, zum hinteren Rand hin dunkler und dort schwarz gesäumt, dazwischen die ockergelbe Grundfarbe */
    vec3 hell=vec3(.90,.84,.71),grund=uB; c=mix(hell,grund,smoothstep(.38,.62,y+(n1-.5)*.10)); c=mix(c,mix(grund,hell,.30),lauf*smoothstep(-.6,.5,n.z*sign(q.z)+.4)); float vb=rumpf*smoothstep(.72,.86,bx)*smoothstep(.30,.80,n.x); c=mix(c,hell,vb*.9); c*=.91+.18*fu; vec3 gc=c;
    float da=rumpf*(1.-lauf)*smoothstep(el*1.04,el*1.26,y+(n2-.5)*.08)*(1.-vb*.85); vec2 p=vec2(q.x*4.9-y*1.1+.22*sin(q.x*3.1+uSeed),(y-az*.75*smoothstep(.80,1.,y))*4.4)+vec2(uSeed+(vn(q*7.+3.)-.5)*.70,.35+(vn(q*7.+uSeed)-.5)*.70); vec4 w=wolken(p,q.z>0.?7:23);
    float st=w.x+f*.018+(n2-.5)*.035,hint=smoothstep(-.28,.34,w.y*.95+w.z*.60),in_=smoothstep(.022,.060,st),dick=mix(.014,.150,smoothstep(.20,.85,hint+(n2-.5)*.45)); c=mix(c,mix(gc*.96,gc*vec3(.62,.60,.57),smoothstep(.0,.95,hint+(n1-.5)*.3)),da*in_); c=mix(c,dkl*.75,da*smoothstep(.022,.050,st)*smoothstep(.050+dick+.022,.050+dick-.018,st)*mix(.10,.97,smoothstep(.12,.46,hint+(n2-.5)*.30)));
    c=mix(c,dkl*.8,da*smoothstep(.13,.07,length(w.yz-vec2(.06,.10)+(n2-.5)*.10))*step(.52,w.w)*.75); c=mix(c,dkl*.8,rumpf*smoothstep(.020,.010,abs(az-.030+(n1-.5)*.03))*smoothstep(.90,.97,y)*smoothstep(.40,.60,vn(vec3(q.x*7.,uSeed,2.))+.1)*.9);
    if(da<.98){ float e2,i2;vec3 w2;vec3 p2=vec3(q.x*10.5,q.y*8.4,q.z*9.)+uSeed+(vec3(n2,n1,n2)-.5)*.6;float d2=zel(p2,e2,i2,w2),g2=mix(.32,.50,fract(i2*5.7)); c=mix(c,dkl*.8,rumpf*(1.-da)*smoothstep(g2+.03,g2-.05,d2+f*.08)*mix(.95,.62,bauch*(1.-lauf))*smoothstep(el*.06,el*.20,y)); }
    c=mix(c,dkl,rumpf*smoothstep(.78,.90,bx)*smoothstep(.72,.84,y)*smoothstep(.026,.012,abs(az-.050-(1.-bx)*.10+(n1-.5)*.05))*.88);
    float r=length(q.xy-vec2(xb,.93)); c=mix(c,mix(grund,hell,.18)*(.90+.20*fu),tail); c=mix(c,dkl,tail*smoothstep(.22,.32,abs(fract(r*5.0+(n2-.5)*.5)-.5)+f*.08)*smoothstep(.02,.25,r)*.88);
    vec3 h=mix(grund,vec3(.76,.58,.37),.40)*(.88+.24*fu); h=mix(h,hell,smoothstep(-.004,-.034,Q+f*.016)*.92); h=mix(h,hell*1.03,smoothstep(.115,.165,T)*smoothstep(.008,.022,Z)*smoothstep(.006,-.016,Q)); h=mix(h,hell*1.04,smoothstep(.028,.010,length(vec2(T-.124,(Z-.026)*.9)))*smoothstep(.056,.034,Q)*smoothstep(-.006,.010,Q)*.80); h=mix(h,hell*1.02,smoothstep(1.,.4,fleck(vec2(T-.108,Q-.050),vec2(.020,.010)))*smoothstep(.026,.040,Z)*.70);
    if(hw>.01&&Q>.03){ float e3,i3;vec3 w3;float d3=zel(vec3(T*30.,Q*30.,(vR.z/uKP.z)*46.)+m1*.8,e3,i3,w3),g3=mix(.28,.46,fract(i3*7.1)); h=mix(h,dkl*.8,smoothstep(g3+.05,g3-.05,d3+f*.14)*smoothstep(.034,.048,Q)*.95); }
    vec2 g=vec2(T,Q+m1*.016+f*.006); float an=smoothstep(.040,.054,Z); h=mix(h,dkl*.7,smoothstep(.0145,.0095,strich(g,vec2(.074,.014),vec2(-.060,.008))+.0065*smoothstep(.03,.085,T))*an*.96); h=mix(h,dkl*.7,smoothstep(.0115,.0070,strich(g,vec2(.070,-.030),vec2(-.040,-.046))+.004*sin(T*80.))*an*.93); h=mix(h,dkl,zug(vec2(T,Q),vec2(.124,.016),vec2(.146,-.004),.0050,.0045)*.70); c=mix(c,h,hw); }
   else { /* Luchs: rötliches Graubraun, klare kleine Tupfen, weißer Bauch, weißer Bart mit schwarzen Streifen, schwarze Rutenspitze */
    vec3 grund=uB,rb=vec3(.69,.53,.38),hell=vec3(.90,.86,.79); c=mix(mix(grund,vec3(.80,.72,.61),.30),mix(grund,rb,.70),smoothstep(.60,.90,y+(n1-.5)*.12)); c*=.84+.32*fu; c=mix(c,hell,clamp(bauch*(1.-lauf*.75)*1.05+rumpf*smoothstep(.80,.92,bx+f*.06)*smoothstep(.25,.85,n.x)*.85,0.,1.));
    c=mix(c,mix(mix(grund,rb,.25),hell,.18+.45*smoothstep(.2,-.6,n.z*sign(q.z)))*(.88+.24*fu),lauf*.90); float e,id;vec3 w;vec3 p=vec3(q.x*mix(12.,16.,lauf),q.y*17.,q.z*15.)+uSeed+vec3(0.,q.x*3.,0.)+(vec3(n2,n1,n2)-.5)*.6; float d=zel(p,e,id,w),gr=mix(.17,.34,fract(id*7.3)); c=mix(c,vec3(.17,.115,.085),rumpf*smoothstep(gr+.06,gr-.05,d+f*.20)*step(.10,id)*mix(.90,.50,bauch*(1.-lauf))*smoothstep(el*.05,el*.2,y));
    c=mix(c,mix(grund,rb,.5)*(.86+.28*fu),tail); c=mix(c,dkl,tail*smoothstep(xb-.045,xb-.085,q.x+f*.04));
    vec3 h=mix(grund,rb,.55)*(.82+.36*fu); float str=smoothstep(.30,.46,abs(fract(Z*42.+m1*1.2+.5)-.5)+f*.22); h=mix(h,vec3(.26,.18,.13),str*smoothstep(.034,.056,Q)*smoothstep(.060,.044,Z)*.55); h=mix(h,mix(grund,hell,.60)*(.88+.24*fu),smoothstep(.046,.080,Z)*smoothstep(.05,.0,Q)*.70);
    h=mix(h,weiss*(.94+.10*fu),smoothstep(-.018,-.044,Q+f*.026)*.96); h=mix(h,weiss,smoothstep(.095,.13,T)*smoothstep(.006,.016,Z)*smoothstep(-.002,-.022,Q)); h=mix(h,weiss,smoothstep(uAug.w*1.75,uAug.w*1.05,A+f*.012)*.62); h=mix(h,vec3(.64,.43,.28)*(.9+.2*fu),smoothstep(.085,.12,T)*smoothstep(.020,.008,Z)*smoothstep(-.02,.0,Q)*.75);
    vec2 g=vec2(T,Q+m1*.014+f*.008+max(0.,.02-T)*.25); float an=smoothstep(.044,.056,Z); h=mix(h,dkl,zug(g,vec2(.080,.012),vec2(-.010,.004),.0042,.0032)*an*.80); h=mix(h,dkl,zug(g,vec2(.064,-.022),vec2(-.024,-.038),.0042,.0034)*an*.70); h=mix(h,dkl*1.1,zug(g,vec2(.040,-.064),vec2(-.016,-.128),.0120,.0085)*an*.85); h=mix(h,vec3(.20,.15,.12),zug(vec2(T,Q),vec2(.108,.012),vec2(.130,-.006),.0046,.0042)*.60); c=mix(c,h,hw); }
   return c; }`;

  const FRAG = `
   float part=vP.x; ao=vP.z; vec3 q=vR/uDim.x; float sg=sign(q.z),hw=part<.5?vC.w:1.,tail=part<.5?vC.z:0.; vec2 hp=(vR.xy-uKP.xy)/uKP.z; float T=dot(hp,uKD),Q=dot(hp,vec2(-uKD.y,uKD.x)),Z=abs(vR.z)/uKP.z;
   float n1=vn(q*vec3(4.2,4.2,4.2)+uSeed),n2=vn(q*11.+uSeed*3.),lgs=smoothstep(uDim.y*1.1,uDim.y*.8,q.y),fein=mix(1.,1.35,smoothstep(.35,.8,uDim.x)); vec3 fs=mix(vec3(9.,52.,52.),vec3(52.,9.,52.),lgs)*fein,fq=q+vec3(q.y*.12,q.x*.35,q.x*.22+q.y*.27)+.02*n1; float fu=vn(fq*fs)*.5+vn(fq*fs*vec3(2.3))*.5;
   vec2 kr=vec2(Z+.012,Q+.012); vec3 kq=vec3(atan(kr.y,kr.x)*9.5+n2*.6,(length(kr)*1.1-T)*17.,vR.z/uKP.z*5.+uSeed); float fk=vn(kq)*.5+vn(kq*vec3(2.3,1.7,1.))*.5; fk=smoothstep(.14,.86,fk); fu=mix(fu,fk,hw);
   if(part<1.5){ c=fell(q,hw,T,Q,Z,normalize(vN),tail,fu,n1,n2); }
   if(part<.5){
    if(uArt>1.5&&hw>.5){ /* Mund, Nasenrinne und Schnurrhaarpunkte der Katzen, von vorn gesehen */ float mq=-.050,vo=smoothstep(uSnL-.075,uSnL-.055,T); vec2 v=vec2(Z,Q); float ml=min(strich(v,vec2(0.,mq),vec2(.015,mq-.0065)),strich(v,vec2(.015,mq-.0065),vec2(.034,mq-.001))); ml=min(ml,strich(v,vec2(0.,mq),vec2(0.,-.020))); c=mix(c,vec3(.13,.09,.08),smoothstep(.0030,.0010,ml)*vo*.80); c=mix(c,vec3(.42,.34,.30),smoothstep(.010,.003,ml)*step(Q,mq-.002)*vo*.35);
     vec2 r=vec2((uSnL-T)*80.+(Q+.036)*30.,(Q+.036)*105.); float pk=length(fract(r)-.5); c=mix(c,vec3(.18,.13,.115),smoothstep(.22,.10,pk)*smoothstep(.014,.020,Z)*step(.6,r.x)*step(r.x,4.2)*step(abs(r.y),1.55)*(uArt>2.5&&uArt<3.5?.80:.55)); }
    else if(uArt<1.5&&hw>.5){ float mq=uArt<.5?-.050:-.046,mt=uArt<.5?.150:.140; float ml=smoothstep(.0045,.0015,abs(Q-mq+.055*max(0.,T-(uSnL-.05))-.10*max(0.,uSnL-.10-T)))*smoothstep(mt,mt+.03,T); c=mix(c,vec3(.12,.09,.085),ml*.78); c=mix(c,vec3(.16,.11,.10),smoothstep(.20,.08,length(fract(vec2((uSnL-T)*62.,(Q+.028)*90.))-.5))*step(.018,uSnL-T)*step(uSnL-T,.075)*step(abs(Q+.026),.016)*.45); }
    float str=uFur; c=mix(vec3(dot(c,vec3(.32,.52,.16))),c,.95); c*=mix(.93,.88,str)+mix(.12,.22,str)*fu; if(vP.y>0.){ c*=mix(.84,1.08,vP.y); N=normalize(vN); sh=max(sh,.50); } N=bump(N,fu*mix(mix(.0004,.0036,uFur),.0014,hw)*uDim.x*2.,1.); soft=vP.y>0.?.36:.22; thru=vP.y>0.?.20:.06;
    if(hw>.5){ float A=length(vec3((T-uAP.x)*.9,Q-uAP.y,Z-uAP.z)); c=mix(c,vec3(.09,.07,.065),smoothstep(uAug.w*1.04,uAug.w*.90,A)*.75); }
    { float hk_=max(dot(N,normalize(normalize(cameraPosition-vW)+uL)),0.); gloss+=vec3(.05)*pow(hk_,18.)*(1.-uFur*.6)*(1.+uWetP*2.); } c*=1.-.22*uWetP; }
   else if(part<1.5){ /* Auge: mandelförmige Öffnung, dunkler Lidrand, außen herum Fell */
    float o=-vC.z*sg,x=o*cos(uAug.z)+vC.y*sin(uAug.z),u=-o*sin(uAug.z)+vC.y*cos(uAug.z),ho=uAug.x*(1.-uBlink*.98),e=(u>0.?u/ho:-u/uAug.y)+x*x/.56; vec3 haut=c*(.92+.16*fu);
    float r=length(vec2(x*.94,u-.02)); vec3 ir=mix(uIr1,uIr2,smoothstep(.12,.58,r)); float sp=atan(u,x); ir*=.82+.36*vn(vec3(sp*7.,r*5.,uSeed)); ir=mix(ir,uIr2*.40,smoothstep(.48,.60,r)); ir=mix(ir,vec3(.10,.07,.06),smoothstep(.58,.68,r));
    float pu=length(vec2(x*uPu.x,(u-.02)*uPu.y)); ir=mix(ir,vec3(.015),smoothstep(uPu.z*.86+.03,uPu.z*.86-.03,pu)); ir*=mix(1.,.55,smoothstep(ho*.30,ho*1.0,u+x*x*ho/.56)); ir*=step(0.,vC.x);
    c=mix(ir,vec3(.055,.042,.040),smoothstep(.88,1.02,e)); c=mix(c,haut,smoothstep(1.16,1.42,e-(u>0.?.16:0.))); if(uBlink>.5) c=mix(haut,vec3(.055,.042,.040),smoothstep(.10,.05,abs(u+.05+x*x*.18))*step(abs(x),.75));
    float offen=smoothstep(1.02,.86,e)*(1.-uBlink); vec3 Hv=normalize(normalize(cameraPosition-vW)+uL); gloss=vec3(.8)*pow(max(dot(N,Hv),0.),160.)*offen; c+=vec3(.62)*smoothstep(.080,.045,length(vec2(o*sg*-1.-.15,vC.y-ho*.36)))*offen; lift=.08*offen; soft=.22; }
   else if(part<2.5){ c=uNase*(.92+.16*vn(vR*900.)); c=mix(c,vec3(.03,.02,.025),smoothstep(.34,.22,length(vec2(abs(vC.z)-.52,vC.y+.12)*vec2(1.,1.25)))*step(.1,vC.x)); c=mix(c,c*.45,smoothstep(.09,.03,abs(vC.z))*step(vC.y,-.05)); if(uArt>1.5) c=mix(c,c*.30,smoothstep(.62,.92,abs(vC.y))*.8); gloss=vec3(.20)*pow(max(dot(N,normalize(normalize(cameraPosition-vW)+uL)),0.),26.); }
   else if(part<3.5){ float a=vC.x,v=vC.y,inn=step(.5,vC.z),fo=vn(vR/uKP.z*vec3(70.,24.,70.)); vec3 au=uOhrA; if(uArt<.5) au=mix(uOhrA,uB*.8,smoothstep(.45,.0,v)); else if(uArt<1.5) au=mix(uB,uOhrA,smoothstep(.16,.40,v+(fo-.5)*.2)); else if(uArt>2.5&&uArt<3.5) au=mix(uOhrA,vec3(.62,.54,.42),smoothstep(.55,.25,length(vec2(a*.9,(v-.50)*2.)))*.85); else if(uArt>3.5) au=mix(uOhrA,vec3(.80,.76,.69),smoothstep(.62,.30,length(vec2(a*.95,(v-.42)*1.9)))*.9);
    vec3 in_=mix(uOhrI,vec3(.47,.33,.28),smoothstep(.70,.05,a)*smoothstep(1.0,.10,v)*.80); in_=mix(in_,uOhrR,smoothstep(uArt>1.5&&uArt<2.5?.97:.86,.99,a+(fo-.5)*.08)*.85); c=mix(au*(.82+.36*fo),in_*(.88+.24*fo),inn); if(v>1.2) c=vec3(.075,.062,.060)*(.9+.4*fo);
    if(vP.y>0.){ if(v<1.2) c=uOhrI*(.86+.20*vP.y); N=normalize(normalize(vN)+uL*1.2); sh=max(sh,.62); soft=.36; thru=.2; } else { soft=.30; thru=.16; if(inn>.5){ sh=max(sh,.55); lift=.08; N=normalize(N+uL*.9); } } }
   else { c=vec3(.96); lift=.35; }`;

  return { HUND, KATZE, KOPF, FORM, kopfhaar, ohren, schnurr, werte, PARS, FRAG, hat: k => !!KOPF[k] };
})();
