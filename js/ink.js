/* Mal-Renderer: weiches Sonnen- und Himmelslicht, echte Schatten und Verschattung in Winkeln.
   Danach macht ein zweiter Durchgang daraus ein gemaltes Bild: Pinselstrich, Luftperspektive,
   weicher Hintergrund, Lichtschein und Filmfarben. Konturen entstehen aus Licht, nicht aus Linien. */
THREE.ColorManagement.enabled = false;
const Ink = {};
Ink.light = new THREE.Vector3(-0.60, 0.68, 0.46).normalize();

// Rauschen kommt aus einer vorberechneten 3D-Textur: ein Zugriff statt acht Zufallsrechnungen je Bildpunkt
Ink.noiseTex = (() => { const n = 64, d = new Uint8Array(n * n * n * 4); let s = 1234567; for (let i = 0; i < d.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; d[i] = s >>> 11; } const t = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
Ink.nz = { value: Ink.noiseTex };
Ink.noise = `
uniform highp sampler3D uNz;
float vn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(uNz,(i+f+.5)/64.).r;}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.1+5.)*.3+vn(p*4.3+9.)*.15;}
vec2 vor(vec3 p){vec3 i=floor(p),f=p-i;float d=9.,id=0.;ivec3 b=ivec3(i);
 for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ivec3 g=ivec3(x,y,z);vec4 r=texelFetch(uNz,(b+g)&63,0);float q=length(vec3(g)+r.xyz*.8+.1-f);if(q<d){d=q;id=r.w;}}
 return vec2(d,id);}
`;
Ink.vert = `
#include <skinning_pars_vertex>
attribute vec4 aC; attribute vec3 aP;
varying vec3 vN,vW,vR,vCol,vP; varying vec4 vC; varying float vD;
uniform float uSway,uT,uWind;
#ifdef USE_INSTANCING
attribute vec3 iCol;
#endif
#ifdef BAKED
attribute vec4 aCol;
#endif
#ifdef HAIR
attribute vec4 aR; uniform vec4 uFlow; uniform vec3 uKehl; uniform vec3 uLippe;
#endif
void main(){
 vec3 transformed=position; vec3 objectNormal=normal; vec3 rest=position,hT=vec3(0.); float kehl=0.;
 #ifdef HAIR
 if(aP.x<.5&&aR.w<0.&&uLippe.z>.001&&aC.y>.8) transformed.xy+=uLippe.xy*uLippe.z*smoothstep(.90,1.05,aC.y)*smoothstep(-.085,-.045,aC.z); // Oberlippe wird lang
 if(aP.x<.5&&aR.w<0.&&uKehl.z>0.){ // Klappt der Kopf nach vorn auf, zieht sich die Haut an der Kehle ein. So bleibt die Backe vom Hals abgesetzt
  kehl=uKehl.z*smoothstep(.10,.75,aC.w*(1.-aC.w)*4.)*smoothstep(-.02,-.12,aC.z); transformed.xy+=uKehl.xy*kehl; }
 #endif
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 #ifdef HAIR
 if(aR.w>=0.){ // Mähnensträhne: Wurzel sitzt fest auf der Haut des Mähnenkamms, der Rest hängt nach der Schwerkraft und liegt am Hals an
  mat4 S=bindMatrixInverse*(boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w)*bindMatrix; mat3 S3=mat3(S);
  float u=aR.w,s=aC.w,ca=cos(aC.z),sa=sin(aC.z),ph=aR.x*31.+aR.y*17.; vec3 r=(S*vec4(aR.xyz,1.)).xyz;
  vec3 ax=normalize(S3*vec3(ca,sa,0.)),up=normalize(S3*vec3(-sa,ca,0.)),sd=normalize(S3*vec3(0.,0.,1.));
  float fl=sin(uT*7.-u*4.+ph)*uFlow.z; vec3 g=normalize(vec3(-uFlow.x*(.35+u*1.1)+fl*.35,-1.+uFlow.y*u,0.));
  vec3 o=g*s; float a=dot(o,ax)+sin(u*uFlow.w+ph)*.010*u*(1.+step(8.,uFlow.w)*1.4),b=-dot(o,up)+.004;
  float R=max(aC.x-a*.13,.05),W=aC.y*R/aC.x,q=1.-clamp(b/R,0.,1.),h=W*pow(max(1e-4,1.-q*q),aP.y); // Halsquerschnitt an dieser Stelle
  float z=(b<R?h:W-(b-R)*.12)+.006+.016*smoothstep(0.,.25,u)+(uFlow.x*.05+fl*.06)*u*u;
  vec3 nn=normalize(sd*(h/(W*W)+.35/W*step(R,b))+up*(q/R)*step(0.,b)+up*.02); vec3 T=normalize(g-nn*dot(g,nn)),wd=normalize(cross(T,nn));
  transformed=r+ax*a-up*b+sd*z+up*.012*sin(min(1.,u*6.)*3.1416)+wd*position.x+nn*position.y;
  objectNormal=normalize(nn+(wd*normal.x+nn*normal.y)*.55); rest=aR.xyz+vec3(position.x,-s,.1); hT=T;
 }
 #endif
 #ifdef SHADOWS
 if(aR.w>=0.) transformed=(bindMatrixInverse*(boneMatX*skinWeight.x+boneMatY*skinWeight.y+boneMatZ*skinWeight.z+boneMatW*skinWeight.w)*bindMatrix*vec4(aR.xyz,1.)).xyz; // Mähnensträhnen werfen keinen harten Schatten aufs Fell
 #endif
 vec4 p=vec4(transformed,1.); vec3 n=objectNormal; vCol=vec3(1.);
 #ifdef USE_INSTANCING
  p=instanceMatrix*p; n=mat3(instanceMatrix)*n; vCol=iCol;
 #endif
 #ifdef BAKED
  vCol=aCol.rgb;
 #endif
 p=modelMatrix*p; vN=normalize(mat3(modelMatrix)*n);
 if(uSway>0.) p.x+=(sin(uT*1.3+p.x*.7+p.z)+max(0.,uWind-1.)*(.55*sin(uT*3.7+p.x*1.9+p.z*1.3)-.8))*uSway*uWind*max(p.y,0.);
 vW=p.xyz; vR=rest; vC=aC; vP=aP; vP.z*=1.-.45*kehl; if(dot(hT,hT)>.1) vC=vec4(mat3(modelMatrix)*hT,0.);
 vec4 mv=viewMatrix*p; vD=-mv.z; gl_Position=projectionMatrix*mv;
}`;
Ink.lin = `vec3 lin(vec3 c){c=max(c,0.);return c*(c*(c*.305306+.682171)+.012523);}`;
Ink.fragHead = `
precision highp float; precision highp sampler2DShadow;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN;
varying vec3 vN,vW,vR,vCol,vP; varying vec4 vC; varying float vD;
uniform vec3 uL,uCol,uSky,uSun,uBnc; uniform float uT; uniform sampler2DShadow uSM0,uSM1; uniform mat4 uS0,uS1; uniform vec2 uSO; uniform float uLn; uniform vec4 uLp[8];
${Ink.noise}
${Ink.lin}
float smap(sampler2DShadow m,mat4 M,vec3 p,float t){vec3 q=(M*vec4(p,1.)).xyz;vec2 e=abs(q.xy-.5);float k=max(e.x,e.y);if(k>.495||q.z>.999)return 1.;
 float s=texture(m,q)*.24+(texture(m,q+vec3(t,t*.4,0.))+texture(m,q+vec3(-t*.4,t,0.))+texture(m,q+vec3(-t,-t*.4,0.))+texture(m,q+vec3(t*.4,-t,0.)))*.19;return mix(s,1.,smoothstep(.43,.495,k));}
float shadowAt(vec3 p,vec3 N){vec3 q=p+N*.030+uL*.012;float s=1.;if(uSO.x>.5)s=smap(uSM0,uS0,q+uL*.05,1.15/2048.);if(uSO.y>.5)s=min(s,smap(uSM1,uS1,q,1.7/2048.));return s;}
// c Farbe, lift verschiebt das Licht, ao Verschattung, gloss Glanz, soft wie weich der Verlauf um die Form läuft, thru durchscheinendes Blattwerk
vec3 paint(vec3 c,vec3 N,float sh,float lift,float ao,vec3 gloss,float soft,float thru){
 vec3 a=lin(c),V=normalize(cameraPosition-vW); float nl=dot(N,uL)+lift;
 float br=vn(vR*vec3(6.,9.,6.)+3.)-.5; // Pinselspur am Übergang von Licht zu Schatten
 float d=clamp((nl+soft)/(1.+soft),0.,1.),s=mix(d,smoothstep(.10,.62,d+br*.10),.45); float lit=s*mix(sh,1.,.02);
 vec3 amb=mix(uBnc,uSky,smoothstep(-.9,.8,N.y))*ao; float fr=pow(1.-clamp(dot(N,V),0.,1.),3.);
 vec3 r=a*(uSun*lit+amb);
 float tm=smoothstep(.0,.35,d)*smoothstep(.75,.35,d)*sh; r+=a*vec3(.34,.13,.04)*tm*(1.-thru);       // warmer Saum an der Schattengrenze
 r+=(a*.55+.045)*uSky*fr*ao*smoothstep(-.5,.6,N.y+.25)*1.1;                                        // Himmelslicht an den Rändern
 r+=a*uSun*thru*sh*(.30+.55*pow(clamp(dot(-V,uL)*.5+.5,0.,1.),2.))*(1.-s*.6);
 // Laternen: bis zu acht warme Lichter (Ort, Stärke), nur im Dunkeln gebraucht
 if(uLn>.5)for(int i=0;i<8;i++){vec3 e_=uLp[i].xyz-vW;float q_=dot(e_,e_);r+=a*vec3(2.3,1.28,.50)*uLp[i].w*clamp(dot(N,e_/sqrt(q_+.001))*.65+.35,0.,1.)/(1.+q_*1.7);}
 return r+gloss*(sh*(.35+.65*s)+.22);
}
float gDepth=-1.;
// Halme und Blumen melden die Tiefe des Bodens dahinter, so bleiben sie frei von Rändern und Verschattung
float onGround(){return vD*cameraPosition.y/max(cameraPosition.y-vW.y,.1);}
uniform vec4 uFog;uniform float uFar,uFogK,uKl; // Luftperspektive: Ferne nimmt die Farbe des Horizonts an
void put(vec3 c,vec3 N){if(vD<440.)c=mix(c,uFog.rgb,uFog.a*(1.-exp(-max(0.,vD-uFar)*uFogK)));oC=vec4(min(c,24.),1.-uKl);oN=vec4(N,1./(gDepth>0.?gDepth:vD));} // Kehrwert der Tiefe: Randpunkte gehören so zum nahen Ding; uKl meldet Tiere, die der Pinselstrich in Ruhe lassen soll
// Unebenheit aus einem Höhenfeld h: kippt die Normale, ohne Geometrie zu brauchen
vec3 bump(vec3 N,float h,float k){vec3 dx=dFdx(vW),dy=dFdy(vW);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);vec3 g=sign(det)*(hx*r1+hy*r2);float m=abs(det)+1e-9;vec3 q=g/m*k;float l=length(q);return normalize(N-q/(1.+l*.6));}
`;
Ink.time = { value: 0 }; Ink.lampen = { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -99, 0, 0)) }; Ink.lampAn = { value: 0 };
Ink.sky = { value: new THREE.Color(.30, .38, .52) };
Ink.sun = { value: new THREE.Color(1, 1, 1) };
Ink.far = { value: 22 }; Ink.fogK = { value: .0066 }; Ink.wet = { value: 0 }; Ink.wind = { value: 1 }; Ink.fog = { value: new THREE.Vector4(.7, .85, .9, .84) };
Ink.bounce = { value: new THREE.Color(.17, .19, .11) };
// Zwei Schattenkarten: 0 für alles Feste (nur bei Änderungen neu), 1 für alles, was sich bewegt
Ink.smap = [0, 1].map(i => { const n = 2048, d = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; const cam = new THREE.OrthographicCamera(-20, 20, 20, -20, 0, 160); cam.layers.set(i + 1); return { rt: new THREE.WebGLRenderTarget(n, n, { depthTexture: d, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), cam, tex: { value: d }, mat: { value: new THREE.Matrix4() }, n }; });
Ink.shadowOn = { value: new THREE.Vector2(0, 0) };
Ink.shadowBox = (i, x, y, z, r) => { // Ausschnitt um einen Punkt, auf ganze Bildpunkte gerastet, damit Schattenkanten nicht flimmern
  const s = Ink.smap[i], c = s.cam, q = new THREE.Vector3(x, y, z); c.left = c.bottom = -r; c.right = c.top = r; c.position.copy(Ink.light).multiplyScalar(80); c.up.set(0, 1, 0); c.lookAt(0, 0, 0); c.updateMatrixWorld(true); const inv = c.matrixWorld.clone().invert(); q.applyMatrix4(inv); const t = 2 * r / s.n; q.x = Math.round(q.x / t) * t; q.y = Math.round(q.y / t) * t; q.z = 0; q.applyMatrix4(c.matrixWorld); const o = new THREE.Vector3(0, 0, 0).applyMatrix4(c.matrixWorld); c.position.add(q).sub(o); c.updateMatrixWorld(true); c.updateProjectionMatrix(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
  s.mat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
};
Ink.drawShadow = (ren, i, scene) => { const s = Ink.smap[i]; ren.setRenderTarget(s.rt); ren.setClearColor(0xffffff, 1); ren.clear(); ren.render(scene, s.cam); ren.setRenderTarget(null); };
let inkKeys = 0; const inkBaked = new Map();
Ink.mat = function (o = {}) {
  const defines = {}; if (o.hair) defines.HAIR = 1; if (o.baked) defines.BAKED = 1;
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: Ink.vert, defines,
    fragmentShader: Ink.fragHead + (o.pars || '') + `void main(){vec3 N=normalize(gl_FrontFacing?vN:-vN);vec3 c=uCol*vCol;
      float lift=0.,ao=1.,soft=${(o.soft ?? .12).toFixed(2)},thru=${(o.thru ?? 0).toFixed(2)};vec3 gloss=vec3(0.);float sh=${o.unlit ? '1.' : 'shadowAt(vW,N)'};${o.frag || ''}
      ${o.unlit ? 'c=lin(c);' : 'c=paint(c,N,sh,lift,ao,gloss,soft,thru);'} put(c,N);}`,
    side: o.side ?? THREE.FrontSide, blending: THREE.NoBlending,
    uniforms: Object.assign({
      uL: { value: Ink.light }, uCol: { value: new THREE.Color(o.baked ? 0xffffff : o.color ?? 0xffffff) }, uSky: Ink.sky, uSun: Ink.sun, uBnc: Ink.bounce, uFog: Ink.fog, uFar: Ink.far, uFogK: Ink.fogK, uLn: Ink.lampAn, uLp: Ink.lampen, uWind: Ink.wind, uNz: Ink.nz,
      uSM0: Ink.smap[0].tex, uSM1: Ink.smap[1].tex, uS0: Ink.smap[0].mat, uS1: Ink.smap[1].mat, uSO: Ink.shadowOn, uT: Ink.time, uSway: { value: o.sway || 0 }, uKl: { value: o.hair || o.klar ? 1 : 0 }
    }, o.uniforms || {})
  });
  m.userData.o = o; return m;
};
// Schattenwerfer: nur Tiefe, wird ausschließlich aus Sicht der Sonne gezeichnet (Ebene 1 fest, 2 beweglich)
Ink.shadow = flow => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3, vertexShader: Ink.vert, defines: flow ? { HAIR: 1, SHADOWS: 1 } : {}, side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2,
  fragmentShader: 'precision mediump float;layout(location=0) out vec4 o;void main(){o=vec4(1.);}', uniforms: { uT: Ink.time, uSway: { value: 0 }, uWind: Ink.wind, ...(flow ? { uFlow: flow } : {}) }
});

/* Fasst alle festen Teile einer Gruppe zu wenigen Netzen zusammen: ein Zeichenaufruf je Materialart
   statt hunderter. Die Farbe wandert dabei in die Eckpunkte. */
Ink.bake = function (group, shadowMat) {
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), sets = new Map(), rm = [], m4 = new THREE.Matrix4(), m3 = new THREE.Matrix3(), v = new THREE.Vector3(), uid = u => u.__k ??= ++inkKeys;
  group.traverse(x => {
    if (!x.isMesh || x.isSkinnedMesh || x.isInstancedMesh || x.userData.live || x.userData.baked) return; for (let p = x.parent; p && p !== group; p = p.parent) if (p.userData.live) return;
    const o = x.material.userData.o; let key, col; if (x.material === shadowMat) key = 'shadow'; else { if (!o || o.live) return; const own = o.uniforms || {}; key = [o.frag, o.pars, o.unlit, o.side, o.soft, o.thru, o.sway, ...Object.entries(own).map(([k, u]) => k + uid(u))].join('|'); col = own.uCol ? null : x.material.uniforms.uCol.value; }
    if (!sets.has(key)) sets.set(key, { key, L: [], o, sh: key === 'shadow' }); sets.get(key).L.push([x, col]); rm.push(x);
  });
  const made = []; for (const s of sets.values()) {
    let nv = 0, ni = 0; for (const [x] of s.L) { nv += x.geometry.attributes.position.count; ni += x.geometry.index ? x.geometry.index.count : x.geometry.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = s.sh ? null : new Float32Array(nv * 4), I = new Uint32Array(ni); let o = 0, q = 0;
    for (const [x, col] of s.L) { const g = x.geometry, p = g.attributes.position, n = g.attributes.normal, tn = g.attributes.tint /* Tönung einzelner Punkte */, flip = m4.multiplyMatrices(inv, x.matrixWorld).determinant() < 0; m3.getNormalMatrix(m4);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m4).toArray(P, (o + i) * 3); v.fromBufferAttribute(n, i).applyMatrix3(m3).normalize().toArray(N, (o + i) * 3); if (C) { C[(o + i) * 4] = col ? col.r : 1; C[(o + i) * 4 + 1] = col ? col.g : 1; C[(o + i) * 4 + 2] = col ? col.b : 1; C[(o + i) * 4 + 3] = 1; if (tn) for (let q = 0; q < 3; q++) C[(o + i) * 4 + q] *= tn.array[i * 3 + q]; } }
      const c = g.index ? g.index.count : p.count; for (let i = 0; i < c; i++) I[q + (flip ? i - i % 3 + 2 - i % 3 : i)] = o + (g.index ? g.index.getX(i) : i); o += p.count; q += c; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (C) g.setAttribute('aCol', new THREE.BufferAttribute(C, 4)); g.setIndex(new THREE.BufferAttribute(I, 1));
    let mat = shadowMat; if (!s.sh) { mat = inkBaked.get(s.key); if (!mat) inkBaked.set(s.key, mat = Ink.mat({ ...s.o, baked: 1 })); } const mesh = new THREE.Mesh(g, mat); if (s.sh) { mesh.frustumCulled = false; mesh.layers.set(1); mesh.userData.cast = 1; } mesh.userData.baked = 1; made.push(mesh);
  }
  for (const x of rm) { x.removeFromParent(); } for (const m of made) group.add(m); return made;
};
Ink.unbake = group => group.traverse(x => { if (x.userData.baked) x.geometry.dispose(); });
// Alles unterhalb von root wirft bewegliche Schatten
Ink.moving = root => root.traverse(x => { if (x.userData.cast) x.layers.set(2); });

const inkQuad = `out vec2 v;uniform float uFlipY;void main(){v=uv;gl_Position=vec4(position.x,uFlipY>.5?-position.y:position.y,0.,1.);}`;
Ink.Pipeline = class {
  constructor(renderer) {
    this.r = renderer; this.rts = {}; this.samples = 4; this.ao = this.brush = true; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); for (const s of Ink.smap) { renderer.setRenderTarget(s.rt); renderer.setClearColor(0xffffff, 1); renderer.clear(); } renderer.setRenderTarget(null);
    const M = (frag, u, multi) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, side: THREE.DoubleSide, vertexShader: inkQuad, uniforms: { uFlipY: { value: 0 }, ...u }, fragmentShader: `precision highp float;in vec2 v;layout(location=0) out vec4 o;${multi ? 'layout(location=1) out vec4 o1;' : ''}${frag}` }), T = () => ({ value: null }), V2 = () => ({ value: new THREE.Vector2() });
    // Verschattung in Winkeln und unter Dingen, aus Tiefe und Normalen
    this.mAO = M(`uniform sampler2D tN;uniform vec4 uP;uniform mat3 uV;uniform vec2 uR;uniform float uRad;
      vec3 pos(vec2 u,float d){return vec3((u*2.-1.+uP.zw)*d/uP.xy,-d);}
      void main(){vec4 n=texture(tN,v);float d=1./max(n.w,1e-3);if(d>70.){o=vec4(1.,d,0.,1.);return;}vec3 P=pos(v,d),N=normalize(uV*n.xyz);vec2 q=floor(gl_FragCoord.xy);float a0=fract(52.98*fract(dot(q,vec2(.0671,.00584))))*6.283;
       float rad=uRad*(1.+d*.02),sc=min(rad*uP.y*.5/d,.12),s=0.;for(int i=0;i<10;i++){float f=(float(i)+.6)/10.,a=a0+float(i)*2.4;vec2 u=v+vec2(cos(a)*uR.y/uR.x,sin(a))*sc*f;float e=1./max(texture(tN,u).w,1e-3);vec3 w=pos(u,e)-P;float l=length(w);s+=max(0.,dot(w,N)/(l+1e-4)-.12)*smoothstep(rad*1.3,rad*.3,l);}
       o=vec4(clamp(1.-s*.22,0.,1.),d,0.,1.);}`, { tN: T(), uP: { value: new THREE.Vector4() }, uV: { value: new THREE.Matrix3() }, uR: V2(), uRad: { value: .42 } });
    this.mAOb = M(`uniform sampler2D tA;uniform vec2 uR;void main(){vec2 e=1./uR,c=texture(tA,v).rg;float s=0.,w=0.;for(int x=-2;x<2;x++)for(int y=-2;y<2;y++){vec2 q=texture(tA,v+(vec2(x,y)+.5)*e).rg;float k=exp(-abs(q.g-c.g)*9./(1.+c.g*.12))+1e-4;s+=q.r*k;w+=k;}o=vec4(s/w,c.g,0.,1.);}`, { tA: T(), uR: V2() });
    // Viertelbild: Lichtschein (o) und weichgezeichneter Hintergrund (o1, mit Gewicht)
    this.mDn = M(`uniform sampler2D tC,tN;uniform vec2 uR;uniform float uNear;void main(){vec2 e=1./uR;vec3 c=vec3(0.);vec4 b=vec4(0.);for(int i=0;i<4;i++){vec2 u=v+(vec2(i&1,i>>1)*2.-1.)*e;vec3 q=min(texture(tC,u).rgb,vec3(6.));float d=1./max(texture(tN,u).w,1e-3),k=smoothstep(uNear,uNear*2.6,d);c+=q*smoothstep(.75,1.7,dot(q,vec3(.3,.5,.2)));b+=vec4(q,1.)*(k+1e-4);}o=vec4(c*.25,1.);o1=b*.25;}`, { tC: T(), tN: T(), uR: V2(), uNear: { value: 20 } }, 1);
    this.mBl = M(`uniform sampler2D tC,tN;uniform vec2 uD;void main(){const float W[5]=float[](.227,.194,.121,.054,.016);vec4 a=texture(tC,v)*W[0],b=texture(tN,v)*W[0];for(int i=1;i<5;i++){vec2 q=uD*float(i);a+=(texture(tC,v+q*1.9)+texture(tC,v-q*1.9))*W[i];b+=(texture(tN,v+q*.85)+texture(tN,v-q*.85))*W[i];}o=a;o1=b;}`, { tC: T(), tN: T(), uD: V2() }, 1);
    this.mat = M(`uniform sampler2D tC,tN,tA,tG,tB;uniform vec2 uR;uniform float uPx,uNear,uAO,uBrush,uFrame,uFx,uSpd;uniform vec4 uFok;
      bool pferd(vec2 q,float z){vec2 m=(q-uFok.xy)*vec2(uR.x/uR.y,1.)/uFok.z;return z<uFok.w&&dot(m,m)<1.;}
      ${Ink.noise}
      ${Ink.lin}
      vec3 cen;
      // Pinsel: jeder Bildpunkt nimmt die Farbe des ruhigsten Nachbarfeldes an, so entstehen gemalte Flächen mit klaren Kanten
      // Kantenglättung für Geräte, auf denen die Grafikkarte sie nicht selbst übernimmt
      float lu(vec3 c){ return sqrt(min(dot(c,vec3(.3,.59,.11)),4.)); }
      vec3 smoothEdge(vec2 u,vec2 e){ vec3 M=texture(tC,u).rgb; float a=lu(texture(tC,u+e*vec2(-1.,-1.)).rgb),b=lu(texture(tC,u+e*vec2(1.,-1.)).rgb),c=lu(texture(tC,u+e*vec2(-1.,1.)).rgb),d=lu(texture(tC,u+e).rgb),m=lu(M);
       float lo=min(m,min(min(a,b),min(c,d))),hi=max(m,max(max(a,b),max(c,d))); if(hi-lo<.03+.06*hi) return M; vec2 D=vec2((c+d)-(a+b),(a+c)-(b+d)); float rd=max((a+b+c+d)*.03,.008); D=clamp(D/(min(abs(D.x),abs(D.y))+rd),-7.,7.)*e;
       vec3 A=.5*(texture(tC,u+D*(1./3.-.5)).rgb+texture(tC,u+D*(2./3.-.5)).rgb),B=A*.5+.25*(texture(tC,u-D*.5).rgb+texture(tC,u+D*.5).rgb); float l=lu(B); return l<lo||l>hi?A:B; }
      vec3 brush(vec2 u,vec2 e){vec3 sum=vec3(0.);float ws=0.;for(int k=0;k<4;k++){vec2 s=vec2(k&1,k>>1)*2.-1.;vec3 m=vec3(0.),q=vec3(0.);for(int i=0;i<4;i++){vec2 f=vec2(i&1,i>>1);vec3 c=sqrt(min(texture(tC,u+s*(f*1.5+.4)*e).rgb,vec3(8.)));m+=c;q+=c*c;}m*=.25;q=abs(q*.25-m*m);float w=1./(1.+pow((q.r+q.g+q.b)*900.,2.));sum+=m*w;ws+=w;}sum/=ws;return sum*sum;}
      vec3 tone(vec3 c){float x=min(c.r,min(c.g,c.b)),f=x<.08?x-6.25*x*x:.04;c-=f;float p=max(c.r,max(c.g,c.b));const float S=.74;if(p>S){float d=1.-S,n=1.-d*d/(p+d-S);c*=n/p;c=mix(c,vec3(n),1.-1./(.13*(p-n)+1.));}return c;}
      void main(){
       vec2 e=uPx/uR,px=v*uR/uPx; float fw=smoothstep(7.,30.,1./max(texture(tN,v).w,1e-3)); vec2 wob=(texture(uNz,vec3(px*.10,1.)/64.).rg-.5)*1.1*uBrush*fw; vec2 u=v+wob*e;
       vec4 n=texture(tN,v); float d=1./max(n.w,1e-3); vec3 raw=uFx>.5?smoothEdge(v,1./uR):texture(tC,v).rgb,c; float kl=1.-texture(tC,v).a; // In der Nähe bleiben die Formen klar, der Pinselstrich wächst mit der Entfernung. Tiere (kl) bleiben immer klar
       if(kl>.4){ vec3 m=vec3(0.);float w=0.;for(int k=0;k<4;k++){vec2 s=vec2(k==0?1.:k==1?-1.:0.,k==2?1.:k==3?-1.:0.)/uR;vec4 q=texture(tC,v+s);float g=step(q.a,.6);m+=min(q.rgb,vec3(8.))*g;w+=g;} if(w>0.) raw=max(raw+clamp((raw-m/w)*mix(.12,.30,fw),-.05,.05),0.); }
       c=uBrush>.5?mix(raw,brush(u,e),mix(.28,.80,fw)*(1.-.80*kl)):raw;
       float ao=uAO>.5?texture(tA,v).r:1.; vec3 aoc=mix(vec3(.16,.12,.17),vec3(1.),ao); c*=mix(aoc,vec3(1.),smoothstep(30.,70.,d)*.8);
       if(uSpd>.01&&!pferd(v,d)){float L=uSpd*(.012+.34/max(d,4.)),j=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))-.5,ws=0.;vec3 a=vec3(0.);for(int i=-4;i<=4;i++){vec2 q=v+vec2((float(i)+j)*.25*L,0.);if(pferd(q,1./max(texture(tN,q).w,1e-3)))continue;a+=min(texture(tC,q).rgb,vec3(6.));ws+=1.;}if(ws>0.)c=mix(c,a/ws,smoothstep(0.,.2,uSpd));} // Fahrtwind: die Landschaft verwischt
       // hauchzarte Kante in der eigenen Farbe, nur wo etwas Nahes vor etwas Fernem steht
       float D=0.;for(int k=0;k<4;k++){vec2 s=vec2(k==0?1.:k==1?-1.:0.,k==2?1.:k==3?-1.:0.)*e*.9;float z=1./max(texture(tN,u+s).w,1e-3);D=max(D,z-d);} c*=1.-.26*smoothstep(.05,.30,D/max(d,1.)*3.)*smoothstep(34.,8.,d);
       vec4 far=texture(tB,v); float k=smoothstep(uNear,uNear*2.6,d); c=mix(c,far.rgb/max(far.a,1e-4),k*.9*(1.-.8*kl)*step(1e-3,far.a));
       c+=texture(tG,v).rgb*.16;
       c=tone(c*1.06); c=pow(max(c,0.),vec3(1./2.2));
       float l=dot(c,vec3(.3,.55,.15)); c=mix(vec3(l),c,.96); c=mix(c,c*c*(3.-2.*c),.24); c+=mix(vec3(-.006,.0,.018),vec3(.014,.006,-.014),smoothstep(.15,.85,l));
       float pig=vn(vec3(px*.020,3.))*.6+vn(vec3(px*.062,7.))*.4,g=vn(vec3(px*.8,px.x*.31))-.5; c*=1.+(pig-.5)*.045*uBrush+g*.022;
       vec2 q=v-.5; c*=1.-uFrame*dot(q,q)*.30; o=vec4(c,1.);
      }`, { tC: T(), tN: T(), tA: T(), tG: T(), tB: T(), uNz: Ink.nz, uR: V2(), uPx: { value: 1 }, uNear: { value: 20 }, uAO: { value: 1 }, uBrush: { value: 1 }, uFrame: { value: 1 }, uFx: { value: 0 }, uSpd: { value: 0 }, uFok: { value: new THREE.Vector4(.5, .5, .2, 15) } });
    this.quad = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); this.q.frustumCulled = false; this.quad.add(this.q);
  }
  rt(key, w, h, multi = 0, samples = 0, depth = false) {
    let t = this.rts[key]; if (t && t.samples !== samples) { t.dispose(); t = null; }
    if (!t) { const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, samples, depthBuffer: depth }; t = this.rts[key] = multi ? new THREE.WebGLMultipleRenderTargets(w, h, multi, o) : new THREE.WebGLRenderTarget(w, h, o); }
    if (t.width !== w || t.height !== h) t.setSize(w, h);
    return t;
  }
  pass(mat, target) { this.q.material = mat; this.r.setRenderTarget(target); this.r.render(this.quad, this.cam); }
  render(scene, cam, w, h, px, target = null, key = 'main', near = 20) {
    const t = this.rt(key, w, h, 2, this.samples, true), R = this.r; R.setRenderTarget(t); R.setClearColor(0xffffff, 1); R.clear(); R.render(scene, cam);
    const [C, N] = t.texture, u = this.mat.uniforms, hw = w >> 1, hh = h >> 1, qw = Math.max(2, w >> 2), qh = Math.max(2, h >> 2), p = cam.projectionMatrix.elements;
    if (this.ao) { const a = this.rt(key + 'a', hw, hh), b = this.rt(key + 'b', hw, hh), m = this.mAO.uniforms; m.tN.value = N; m.uP.value.set(p[0], p[5], p[8], p[9]); m.uV.value.setFromMatrix4(cam.matrixWorldInverse); m.uR.value.set(hw, hh); this.pass(this.mAO, a); this.mAOb.uniforms.tA.value = a.texture; this.mAOb.uniforms.uR.value.set(hw, hh); this.pass(this.mAOb, b); u.tA.value = b.texture; }
    const g1 = this.rt(key + 'g', qw, qh, 2), g2 = this.rt(key + 'h', qw, qh, 2), d = this.mDn.uniforms, B = this.mBl.uniforms; d.tC.value = C; d.tN.value = N; d.uR.value.set(w, h); d.uNear.value = u.uNear.value = near; this.pass(this.mDn, g1); for (const [a, b, x, y] of [[g1, g2, 1 / qw, 0], [g2, g1, 0, 1 / qh]]) { B.tC.value = a.texture[0]; B.tN.value = a.texture[1]; B.uD.value.set(x, y); this.pass(this.mBl, b); }
    u.tG.value = g1.texture[0]; u.tB.value = g1.texture[1]; u.tC.value = C; u.tN.value = N; u.uR.value.set(w, h); u.uPx.value = px; u.uAO.value = this.ao ? 1 : 0; u.uBrush.value = this.brush ? 1 : 0; u.uFx.value = this.samples ? 0 : 1; this.pass(this.mat, target); R.setRenderTarget(null);
  }
};
