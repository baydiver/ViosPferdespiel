/* Zeichen-Renderer: Alle Dinge werden mit flachen Farben, Normalen, Tiefe und einer
   Linien-Kennung gerendert; ein zweiter Durchgang zieht daraus Tuschelinien auf Papier. */
THREE.ColorManagement.enabled = false;
const Ink = {};
Ink.light = new THREE.Vector3(-0.45, 0.8, 0.55).normalize();

Ink.noise = `
float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h33(vec3 p){return vec3(h31(p),h31(p+31.7),h31(p+71.3));}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.1+5.)*.3+vn(p*4.3+9.)*.15;}
vec2 vor(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.,id=0.;
 for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z);vec3 o=h33(i+g);float q=length(g+o*.8+.1-f);if(q<d){d=q;id=h31(i+g+3.3);}}
 return vec2(d,id);}
`;
Ink.vert = `
#include <skinning_pars_vertex>
attribute vec4 aC; attribute vec2 aP; attribute vec3 iCol;
varying vec3 vN,vW,vR,vCol; varying vec4 vC; varying vec2 vP; varying float vD;
uniform float uFlat; uniform vec3 uL; uniform float uSway,uT;
void main(){
 vec3 transformed=position; vec3 objectNormal=normal;
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 vec4 p=vec4(transformed,1.); vec3 n=objectNormal; vCol=vec3(1.);
 #ifdef USE_INSTANCING
  p=instanceMatrix*p; n=mat3(instanceMatrix)*n; vCol=iCol;
 #endif
 p=modelMatrix*p; vN=normalize(mat3(modelMatrix)*n);
 if(uSway>0.) p.x+=sin(uT*1.3+p.x*.7+p.z)*uSway*max(p.y,0.);
 if(uFlat>.5){p.xyz-=uL*(max(p.y,0.)/uL.y); p.y=.012;}
 vW=p.xyz; vR=position; vC=aC; vP=aP;
 vec4 mv=viewMatrix*p; vD=-mv.z; gl_Position=projectionMatrix*mv;
}`;
Ink.fragHead = `
precision highp float;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oN;
varying vec3 vN,vW,vR,vCol; varying vec4 vC; varying vec2 vP; varying float vD;
uniform vec3 uL,uCol,uShade; uniform float uId,uT,uHatch;
${Ink.noise}
vec3 inkShade(vec3 c,vec3 N,float lift){
 float l=dot(N,uL)*.5+.5; l+= (vn(vW*5.)-.5)*.10+lift;
 float s=smoothstep(.40,.56,l), hi=smoothstep(.86,.95,l);
 vec3 sh=c*uShade; vec3 r=mix(sh,c,s); r=mix(r,min(c*1.10+.035,1.),hi);
 vec2 q=gl_FragCoord.xy; float a=(q.x+q.y)*.7071; float w=vn(vec3(q*.03,2.))*5.;
 float hatch=smoothstep(.62,.9,sin((a+w)*.95)*.5+.5)*smoothstep(.50,.26,l);
 return mix(r,r*.80,hatch*uHatch);
}
float gDepth=-1.;
// Grashalme und Blumen melden die Tiefe des Bodens dahinter: gemalt, ohne Umriss
float onGround(){return vD*cameraPosition.y/max(cameraPosition.y-vW.y,.1);}
void put(vec3 c,vec3 N,float id){oC=vec4(c,id);oN=vec4(N,gDepth>0.?gDepth:vD);}
`;
Ink.time = { value: 0 };
Ink.shade = { value: new THREE.Color(0.66, 0.66, 0.83) };
Ink.mat = function (o = {}) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: Ink.vert,
    fragmentShader: Ink.fragHead + (o.pars || '') + `void main(){vec3 N=normalize(gl_FrontFacing?vN:-vN);vec3 c=uCol*vCol;float id=uId;float lift=0.;${o.frag || ''}
      ${o.unlit ? '' : 'c=inkShade(c,N,lift);'} put(c,N,id);}`,
    side: o.side ?? THREE.FrontSide, blending: THREE.NoBlending,
    uniforms: Object.assign({
      uL: { value: Ink.light }, uCol: { value: new THREE.Color(o.color ?? 0xffffff) }, uShade: Ink.shade,
      uId: { value: o.id ?? Math.random() * .6 + .1 }, uT: Ink.time, uFlat: { value: o.flat ? 1 : 0 },
      uSway: { value: o.sway || 0 }, uHatch: { value: o.hatch ?? 1 }
    }, o.uniforms || {})
  });
};
Ink.shadowMat = (col) => Ink.mat({ flat: true, unlit: true, id: .5, uniforms: { uCol: col }, side: THREE.DoubleSide,
  frag: `vec2 q=gl_FragCoord.xy;float h=smoothstep(.55,.9,sin((q.x+q.y)*.67+vn(vec3(q*.03,2.))*5.)*.5+.5);c*=1.-h*.1;N=vec3(0.,1.,0.);` });

Ink.Pipeline = class {
  constructor(renderer) {
    this.r = renderer; this.rts = {};
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { tC: { value: null }, tN: { value: null }, uR: { value: new THREE.Vector2() }, uPx: { value: 1 },
        uInk: { value: new THREE.Color(0x2b2740) }, uPaper: { value: new THREE.Color(0xfffdf7) }, uEdge: { value: 1 }, uFlipY: { value: 0 } },
      vertexShader: `out vec2 v;uniform float uFlipY;void main(){v=uv;gl_Position=vec4(position.x,uFlipY>.5?-position.y:position.y,0.,1.);}`,
      fragmentShader: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D tC,tN;uniform vec2 uR;uniform float uPx,uEdge;uniform vec3 uInk,uPaper;
      ${Ink.noise}
      void main(){
       vec2 px=v*uR/uPx; vec2 e=uPx/uR;
       vec2 wob=(vec2(vn(vec3(px*.045,1.)),vn(vec3(px*.045,7.)))-.5)*3.2+(vec2(vn(vec3(px*.25,3.)),vn(vec3(px*.25,5.)))-.5)*.9;
       vec2 u=v+wob*e;
       float th=.55+vn(vec3(px*.02,11.))*.75;
       vec4 n0=texture(tN,u); float i0=texture(tC,u).a; float ed=0.;
       vec2 dv[4]; dv[0]=vec2(1,0);dv[1]=vec2(0,1);dv[2]=vec2(.7,.7);dv[3]=vec2(.7,-.7);
       float D=0.,Nn=0.,I=0.;
       for(int k=0;k<4;k++){vec2 s=dv[k]*e*th; vec4 a=texture(tN,u+s),b=texture(tN,u-s);
         D=max(D,abs(a.w+b.w-2.*n0.w)/min(n0.w,min(a.w,b.w)));
         Nn=max(Nn,max(1.-dot(a.xyz,n0.xyz),1.-dot(b.xyz,n0.xyz)));
         I=max(I,max(abs(texture(tC,u+s).a-i0),abs(texture(tC,u-s).a-i0)));}
       float nd=min(n0.w,min(texture(tN,u+e).w,texture(tN,u-e).w));
       ed=max(smoothstep(.02,.06,D),max(smoothstep(.35,.8,Nn)*.75,smoothstep(.015,.04,I)));
       float far=smoothstep(14.,90.,nd); ed*=mix(1.,.28,far);
       ed*=.72+.4*vn(vec3(px*.09,4.)); 
       vec2 cu=v+wob*e*.45+vec2(.6,-.5)*e; vec3 c=texture(tC,cu).rgb;
       float g=vn(vec3(px*.9,1.))*.5+vn(vec3(px*.42,8.))*.5; float pig=fbm(vec3(px*.011,3.));
       c+=(pig-.5)*.10; c*=1.-(g-.5)*.10;
       c=mix(c,uPaper,smoothstep(.62,.86,g)*.16);
       vec3 ink=mix(uInk,c*.35,.35);
       c=mix(c,ink,clamp(ed*uEdge,0.,1.)*(.86+.14*g));
       vec2 b=min(px,uR/uPx-px); float fr=min(b.x,b.y)+ (fbm(vec3(px*.03,2.))-.5)*26.;
       c=mix(uPaper,c,smoothstep(2.,9.,fr)*.999);
       o=vec4(c,1.);
      }`
    });
    this.quad = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); q.frustumCulled = false; this.quad.add(q);
  }
  rt(key, w, h) {
    let t = this.rts[key];
    if (!t) { t = this.rts[key] = new THREE.WebGLMultipleRenderTargets(w, h, 2, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, samples: 4 }); }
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
