/* Zeichen-Renderer: Alle Dinge werden mit weich gemaltem Licht, Normalen, Tiefe und einer
   Linien-Kennung gerendert; ein zweiter Durchgang zieht daraus Tuschelinien auf Papier. */
THREE.ColorManagement.enabled = false;
const Ink = {};
Ink.light = new THREE.Vector3(-0.45, 0.8, 0.55).normalize();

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
uniform float uFlat,uSway,uT; uniform vec3 uL;
#ifdef USE_INSTANCING
attribute vec3 iCol;
#endif
#ifdef BAKED
attribute vec4 aCol; varying float vId;
#endif
#ifdef HAIR
attribute vec4 aR; uniform vec4 uFlow;
#endif
void main(){
 vec3 transformed=position; vec3 objectNormal=normal;
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 #ifdef HAIR
 if(aR.w>=0.){ // Strähne: hängt am Ansatz, sonst wirken Schwerkraft und Wind
  vec4 rv=bindMatrix*vec4(aR.xyz,1.); vec3 rs=(bindMatrixInverse*(boneMatX*rv*skinWeight.x+boneMatY*rv*skinWeight.y+boneMatZ*rv*skinWeight.z+boneMatW*rv*skinWeight.w)).xyz;
  float u=aR.w; vec3 off=position-aR.xyz; float L=length(off)+1e-4; vec3 o=mix(transformed-rs,off,smoothstep(0.,.4,u)*.85);
  o.x-=uFlow.x*L*u*1.1; o.y+=uFlow.y*L*u; float wv=sin(uT*5.+aR.x*9.+u*3.)*uFlow.z; o.x+=wv*L*u; o.z+=sin(uT*3.7+aR.x*14.+u*2.5)*uFlow.z*L*u*.5;
  transformed=rs+normalize(o)*L; objectNormal=normalize(mix(objectNormal,normal,.6*u));
 }
 #endif
 vec4 p=vec4(transformed,1.); vec3 n=objectNormal; vCol=vec3(1.);
 #ifdef USE_INSTANCING
  p=instanceMatrix*p; n=mat3(instanceMatrix)*n; vCol=iCol;
 #endif
 #ifdef BAKED
  vCol=aCol.rgb; vId=aCol.a;
 #endif
 p=modelMatrix*p; vN=normalize(mat3(modelMatrix)*n);
 if(uSway>0.) p.x+=sin(uT*1.3+p.x*.7+p.z)*uSway*max(p.y,0.);
 if(uFlat>.5){p.xyz-=uL*(max(p.y,0.)/uL.y); p.y=.014;}
 vW=p.xyz; vR=position; vC=aC; vP=aP;
 vec4 mv=viewMatrix*p; vD=-mv.z; gl_Position=projectionMatrix*mv;
}`;
Ink.fragHead = `
precision highp float;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN;
varying vec3 vN,vW,vR,vCol,vP; varying vec4 vC; varying float vD;
#ifdef BAKED
varying float vId;
#endif
uniform vec3 uL,uCol,uShade,uSun; uniform float uId,uT,uHatch;
${Ink.noise}
vec3 inkShade(vec3 c,vec3 N,float lift,float ao,vec3 gloss){
 float l=dot(N,uL)*.5+.5+(vn(vW*5.)-.5)*.08+lift;
 float s=mix(smoothstep(.28,.90,l),smoothstep(.45,.56,l),.34); // weicher Verlauf mit gemalter Kante
 vec3 sky=uShade*mix(vec3(1.03,.96,.90),vec3(1.02,1.05,1.12),N.y*.5+.5);
 vec3 r=c*mix(sky,uSun,s); r*=mix(vec3(.50,.46,.58),vec3(1.),smoothstep(-.05,.92,ao));
 float hi=smoothstep(.80,1.,l); r+=(c*.10+.018)*hi*ao;
 vec3 V=normalize(cameraPosition-vW); float rim=1.-max(dot(N,V),0.); r+=uShade*rim*rim*rim*.13*smoothstep(-.4,.7,N.y)*ao;
 vec2 q=gl_FragCoord.xy; float w=vn(vec3(q*.03,2.))*5.;
 float hatch=smoothstep(.55,.95,sin(((q.x+q.y)*.7071+w)*.95)*.5+.5)*smoothstep(.46,.18,l);
 r*=1.-.13*hatch*uHatch;
 return min(r+gloss*(.25+.75*s),1.);
}
float gDepth=-1.;
// Grashalme und Blumen melden die Tiefe des Bodens dahinter: gemalt, ohne Umriss
float onGround(){return vD*cameraPosition.y/max(cameraPosition.y-vW.y,.1);}
void put(vec3 c,vec3 N,float id){oC=vec4(c,id);oN=vec4(N,gDepth>0.?gDepth:vD);}
`;
Ink.time = { value: 0 };
Ink.shade = { value: new THREE.Color(0.66, 0.66, 0.83) };
Ink.sun = { value: new THREE.Color(1.04, 1.01, .96) };
let inkKeys = 0; const inkBaked = new Map();
Ink.mat = function (o = {}) {
  const defines = {}; if (o.hair) defines.HAIR = 1; if (o.baked) defines.BAKED = 1;
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: Ink.vert, defines,
    fragmentShader: Ink.fragHead + (o.pars || '') + `void main(){vec3 N=normalize(gl_FrontFacing?vN:-vN);vec3 c=uCol*vCol;float id=uId;
      #ifdef BAKED
      id=vId;
      #endif
      float lift=0.,ao=1.;vec3 gloss=vec3(0.);${o.frag || ''}
      ${o.unlit ? '' : 'c=inkShade(c,N,lift,ao,gloss);'} put(c,N,id);}`,
    side: o.side ?? THREE.FrontSide, blending: THREE.NoBlending,
    uniforms: Object.assign({
      uL: { value: Ink.light }, uCol: { value: new THREE.Color(o.baked ? 0xffffff : o.color ?? 0xffffff) }, uShade: Ink.shade, uSun: Ink.sun, uNz: Ink.nz,
      uId: { value: o.id ?? Math.random() * .6 + .1 }, uT: Ink.time, uFlat: { value: 0 },
      uSway: { value: o.sway || 0 }, uHatch: { value: o.hatch ?? 1 }
    }, o.uniforms || {})
  });
  m.userData.o = o; return m;
};
// Schatten: dunkelt jeden Untergrund genau einmal ab (Stencil), auch Sand und Wege
Ink.shadow = flow => {
  const m = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: Ink.vert, defines: flow ? { HAIR: 1 } : {}, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    fragmentShader: `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oN;uniform vec3 uShade;varying vec3 vW;${Ink.noise}
     void main(){vec2 q=gl_FragCoord.xy;float h=smoothstep(.5,.95,sin((q.x+q.y)*.67+vn(vec3(q*.03,2.))*5.)*.5+.5);oC=vec4(mix(uShade,vec3(1.),.12)*(1.-h*.07),1.);oN=vec4(1.);}`,
    uniforms: { uL: { value: Ink.light }, uShade: Ink.shade, uNz: Ink.nz, uT: Ink.time, uFlat: { value: 1 }, uSway: { value: 0 }, ...(flow ? { uFlow: flow } : {}) }
  }); return m;
};

/* Fasst alle festen Teile einer Gruppe zu wenigen Netzen zusammen: ein Zeichenaufruf je Materialart
   statt hunderter. Farbe und Linien-Kennung wandern dabei in die Eckpunkte. */
Ink.bake = function (group, shadowMat) {
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), sets = new Map(), rm = [], m4 = new THREE.Matrix4(), m3 = new THREE.Matrix3(), v = new THREE.Vector3(), uid = u => u.__k ??= ++inkKeys;
  group.traverse(x => {
    if (!x.isMesh || x.isSkinnedMesh || x.isInstancedMesh || x.userData.live || x.userData.baked) return; for (let p = x.parent; p && p !== group; p = p.parent) if (p.userData.live) return;
    const o = x.material.userData.o; let key, col, id; if (x.material === shadowMat) key = 'shadow'; else { if (!o || o.live) return; const own = o.uniforms || {}; key = [o.frag, o.pars, o.unlit, o.side, o.hatch, o.sway, ...Object.entries(own).map(([k, u]) => k + uid(u))].join('|'); col = own.uCol ? null : x.material.uniforms.uCol.value; id = x.material.uniforms.uId.value; }
    if (!sets.has(key)) sets.set(key, { key, L: [], o, sh: key === 'shadow' }); sets.get(key).L.push([x, col, id]); rm.push(x);
  });
  const made = []; for (const s of sets.values()) {
    let nv = 0, ni = 0; for (const [x] of s.L) { nv += x.geometry.attributes.position.count; ni += x.geometry.index ? x.geometry.index.count : x.geometry.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = s.sh ? null : new Float32Array(nv * 4), I = new Uint32Array(ni); let o = 0, q = 0;
    for (const [x, col, id] of s.L) { const g = x.geometry, p = g.attributes.position, n = g.attributes.normal, flip = m4.multiplyMatrices(inv, x.matrixWorld).determinant() < 0; m3.getNormalMatrix(m4);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m4).toArray(P, (o + i) * 3); v.fromBufferAttribute(n, i).applyMatrix3(m3).normalize().toArray(N, (o + i) * 3); if (C) { C[(o + i) * 4] = col ? col.r : 1; C[(o + i) * 4 + 1] = col ? col.g : 1; C[(o + i) * 4 + 2] = col ? col.b : 1; C[(o + i) * 4 + 3] = id; } }
      const c = g.index ? g.index.count : p.count; for (let i = 0; i < c; i++) I[q + (flip ? i - i % 3 + 2 - i % 3 : i)] = o + (g.index ? g.index.getX(i) : i); o += p.count; q += c; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (C) g.setAttribute('aCol', new THREE.BufferAttribute(C, 4)); g.setIndex(new THREE.BufferAttribute(I, 1));
    let mat = shadowMat; if (!s.sh) { mat = inkBaked.get(s.key); if (!mat) inkBaked.set(s.key, mat = Ink.mat({ ...s.o, baked: 1 })); } const mesh = new THREE.Mesh(g, mat); if (s.sh) mesh.frustumCulled = false; mesh.userData.baked = 1; made.push(mesh);
  }
  for (const x of rm) { x.removeFromParent(); } for (const m of made) group.add(m); return made;
};
Ink.unbake = group => group.traverse(x => { if (x.userData.baked) x.geometry.dispose(); });

Ink.Pipeline = class {
  constructor(renderer) {
    this.r = renderer; this.rts = {}; this.samples = 4;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { tC: { value: null }, tN: { value: null }, uNz: Ink.nz, uR: { value: new THREE.Vector2() }, uPx: { value: 1 },
        uInk: { value: new THREE.Color(0x2f2a40) }, uPaper: { value: new THREE.Color(0xfffdf7) }, uFog: { value: new THREE.Color(0xe9f4f2) }, uFogK: { value: 1 }, uFlipY: { value: 0 } },
      vertexShader: `out vec2 v;uniform float uFlipY;void main(){v=uv;gl_Position=vec4(position.x,uFlipY>.5?-position.y:position.y,0.,1.);}`,
      fragmentShader: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D tC,tN;uniform vec2 uR;uniform float uPx,uFogK;uniform vec3 uInk,uPaper,uFog;
      ${Ink.noise}
      void main(){
       vec2 px=v*uR/uPx; vec2 e=uPx/uR;
       vec2 wob=(texture(uNz,vec3(px*.045,1.)/64.).rg-.5)*2.6+(texture(uNz,vec3(px*.25,3.)/64.).rg-.5)*.7;
       vec2 u=v+wob*e;
       float th=.50+vn(vec3(px*.02,11.))*.55;
       vec4 n0=texture(tN,u); vec4 c0=texture(tC,u); float i0=c0.a;
       vec2 dv[4]; dv[0]=vec2(1,0);dv[1]=vec2(0,1);dv[2]=vec2(.7,.7);dv[3]=vec2(.7,-.7);
       float D=0.,Nn=0.,I=0.,nd=n0.w;
       for(int k=0;k<4;k++){vec2 s=dv[k]*e*th; vec4 a=texture(tN,u+s),b=texture(tN,u-s);
         float m=min(n0.w,min(a.w,b.w)); nd=min(nd,m); D=max(D,abs(a.w+b.w-2.*n0.w)/m);
         Nn=max(Nn,max(1.-dot(a.xyz,n0.xyz),1.-dot(b.xyz,n0.xyz)));
         I=max(I,max(abs(texture(tC,u+s).a-i0),abs(texture(tC,u-s).a-i0)));}
       float far=smoothstep(14.,80.,nd);
       float sil=smoothstep(.02,.06,D), inner=max(smoothstep(.40,.95,Nn)*.55,smoothstep(.015,.04,I)*.80);
       float ed=max(sil,inner)*mix(1.,.22,far)*(.70+.42*vn(vec3(px*.09,4.)));
       vec4 cc=texture(tC,v+wob*e*.35); vec3 c=cc.rgb; float d=texture(tN,v).w;
       c=mix(c,uFog,uFogK*.62*smoothstep(22.,170.,d)*step(d,450.));
       vec3 gp=vec3(px,px.x*.31+px.y*.23); float g=vn(gp*.9)*.5+vn(gp.yxz*.42)*.5; float pig=fbm(vec3(px*.011,3.));
       c+=(pig-.5)*.055; c*=1.-(g-.5)*.075;
       c=mix(c,uPaper,smoothstep(.62,.88,g)*.10);
       vec3 ink=mix(uInk,c*.30,mix(.62,.30,sil));
       c=mix(c,ink,clamp(ed,0.,1.)*(.84+.14*g));
       vec2 b=min(px,uR/uPx-px); float fr=min(b.x,b.y)+(fbm(vec3(px*.03,2.))-.5)*26.;
       c=mix(uPaper,c,smoothstep(2.,9.,fr)*.999);
       o=vec4(c,1.);
      }`
    });
    this.quad = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); q.frustumCulled = false; this.quad.add(q);
  }
  rt(key, w, h) {
    let t = this.rts[key]; if (t && t.samples !== this.samples) { t.dispose(); t = null; }
    if (!t) { t = this.rts[key] = new THREE.WebGLMultipleRenderTargets(w, h, 2, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, samples: this.samples, stencilBuffer: true }); }
    if (t.width !== w || t.height !== h) t.setSize(w, h);
    return t;
  }
  render(scene, cam, w, h, px, target = null, key = 'main') {
    const t = this.rt(key, w, h);
    this.r.setRenderTarget(t); this.r.setClearColor(0xfffdf7, 1); this.r.clear(); this.r.render(scene, cam);
    const u = this.mat.uniforms; u.tC.value = t.texture[0]; u.tN.value = t.texture[1]; u.uR.value.set(w, h); u.uPx.value = px;
    this.r.setRenderTarget(target); this.r.render(this.quad, this.cam); this.r.setRenderTarget(null);
  }
};
