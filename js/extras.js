/* GRESANOVA · extras: koi y águila real 3D de fondo, inclinación de paneles, navegación y botones.
   Sin librerías ni peticiones externas. Si WebGL no está disponible, la página queda como antes. */
(() => {
'use strict';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOVER = matchMedia('(hover:hover)').matches;
const clamp = (v,a,b) => v<a?a:v>b?b:v;
const $$ = (s,r=document) => [...r.querySelectorAll(s)];

/* ═══ AJUSTES RÁPIDOS ═══ */
const KOI    = { presencia: 1, tamano: 1 };                // 0.5 = más sutil o chico · 1.4 = más
const AGUILA = { presencia: 1, tamano: 1, activa: true };  // activa:false la quita

/* ── Navegación: lente deslizante y avance ── */
const nav = document.getElementById('nav'), list = document.querySelector('.nav-links');
if (nav && list) {
  const lens = document.createElement('li'); lens.className = 'nv-lens'; lens.setAttribute('aria-hidden','true');
  list.append(lens);
  const links = $$('a:not(.nav-cta)', list);
  const secs = links.map(a => { const h = a.getAttribute('href'); return h[0]==='#' ? document.querySelector(h) : null; });
  let act = links.find(a => a.getAttribute('aria-current')) || null, over = null;
  const place = () => {
    const a = over || act;
    links.forEach(l => l.classList.toggle('fx-act', l===act));
    if (!a) { lens.style.opacity = 0; return; }
    const r = a.getBoundingClientRect(), p = list.getBoundingClientRect();
    lens.style.width = r.width+'px'; lens.style.transform = `translateX(${r.left-p.left}px)`; lens.style.opacity = 1;
  };
  links.forEach(a => {
    a.addEventListener('pointerenter', () => { over = a; place(); });
    a.addEventListener('focus', () => { over = a; place(); });
    a.addEventListener('blur', () => { over = null; place(); });
  });
  list.addEventListener('pointerleave', () => { over = null; place(); });
  const spy = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    nav.style.setProperty('--leido', max>0 ? clamp(scrollY/max,0,1) : 0);
    if (!secs.some(Boolean)) return;
    let cur = null;
    secs.forEach((s,i) => { if (s) { const r = s.getBoundingClientRect(); if (r.top<=innerHeight*.45 && r.bottom>innerHeight*.45) cur = links[i]; } });
    if (cur !== act) { act = cur; place(); }
  };
  addEventListener('scroll', spy, {passive:true});
  addEventListener('resize', () => { spy(); place(); });
  if (document.fonts) document.fonts.ready.then(place);
  spy(); place();
}

/* ── Botones con inercia (el principal ya la tenía) ── */
if (HOVER && !RM) $$('.btn:not(#magnet):not(.submit),.link-b,.nav-cta').forEach(b => {
  b.addEventListener('pointermove', e => {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--tx', ((e.clientX-r.left)/r.width-.5)*8+'px');
    b.style.setProperty('--ty', ((e.clientY-r.top)/r.height-.5)*6+'px');
  });
  b.addEventListener('pointerleave', () => { b.style.setProperty('--tx','0px'); b.style.setProperty('--ty','0px'); });
});

/* ── Paneles que se inclinan hacia el cursor ── */
if (HOVER && !RM) $$('.card,.esp-c,.abt-c,.val,.step,.guar-in').forEach(c => {
  c.classList.add('fx-tilt');
  const ready = () => c.classList.add('fx-ok');
  if (c.classList.contains('rv')) {
    const wait = () => c.classList.contains('in') ? setTimeout(ready,1400) : null;
    new MutationObserver((m,o) => { if (c.classList.contains('in')) { o.disconnect(); wait(); } }).observe(c,{attributes:true,attributeFilter:['class']});
    wait();
  } else ready();
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(), x = (e.clientX-r.left)/r.width, y = (e.clientY-r.top)/r.height;
    const k = r.width > 600 ? 1.6 : 3.2;
    c.style.setProperty('--mx', x*100+'%'); c.style.setProperty('--my', y*100+'%');
    c.style.setProperty('--ry', (x-.5)*k+'deg'); c.style.setProperty('--rx', (.5-y)*k+'deg');
  });
  c.addEventListener('pointerleave', () => { c.style.setProperty('--rx','0deg'); c.style.setProperty('--ry','0deg'); });
});

/* ═══════════════════════ KOI Y ÁGUILA ═══════════════════════
   Mallas 3D reales. El koi tiene columna articulada: la cola sigue el camino de la cabeza.
   Sobre banda oscura es latón y vidrio; sobre papel, tinta y ámbar.   */
const cv = document.createElement('canvas'); cv.id = 'koi'; cv.setAttribute('aria-hidden','true');
const gl = cv.getContext('webgl', {alpha:true, premultipliedAlpha:true, antialias:true, powerPreference:'low-power'});
if (!gl) return;
document.body.prepend(cv);

const BANDS = `
uniform vec2 uB[8]; uniform float uH; uniform vec4 uR[10];
float dark(float y){ float d=0.; for(int i=0;i<8;i++){ d=max(d, step(uB[i].x,y)*step(y,uB[i].y)); } return d; }
// neblina de lectura: el koi se atenúa donde hay texto sin panel
float calm(vec2 p){ float k=0.; for(int i=0;i<10;i++){ vec2 q=max(abs(p-uR[i].xy)-uR[i].zw,0.); k=max(k,1.-smoothstep(0.,46.,length(q))); } return 1.-k*.72; }`;

const NODES = 24, SEG = 1.5/(NODES-1);   // 1.5 = cuerpo + cola
const VS = `#define NODES ${NODES}
#define SEG ${SEG.toFixed(6)}
attribute vec3 aP; attribute vec3 aN; attribute vec3 aT; // aT: u, v, tipo (0 cuerpo · 1 aleta · 2 dorsal)
uniform vec2 uRes; uniform float uSize,uPh,uRoll,uAmp; uniform vec2 uTilt; uniform vec3 uS[NODES];
varying vec3 vN,vT; varying vec2 vL;
mat2 R(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
void main(){
  vec3 p=aP, n=aN; float xi=.5-p.x, q=max(xi,0.);
  if(aT.z>.5 && aT.z<1.5){ // aletas: ondulan con retraso hacia la punta
    float f=aT.x;
    p.z+=sin(uPh*.55-f*2.6+p.y*7.)*.045*f;
    if(xi>.9) p.y+=sin(uPh-xi*5.2-f*1.3)*.05*f*f;
  }
  p.yz=R(uRoll)*p.yz; n.yz=R(uRoll)*n.yz;       // alabeo sobre su propio eje
  // onda de nado, montada sobre la columna
  float am=uAmp*(.010+.100*pow(q,1.7)), ws=5.2;
  float off=am*sin(q*ws-uPh);
  float sl=-(am*ws*cos(q*ws-uPh)+uAmp*.17*pow(q,.7)*sin(q*ws-uPh));
  // columna: posición y rumbo en cada punto del cuerpo
  float k=clamp(q/SEG,0.,float(NODES)-1.001); int i=int(k); float t=fract(k);
  vec3 a=uS[i], b=uS[i+1]; vec3 sp=mix(a,b,t);
  vec2 ax=vec2(cos(sp.z),sin(sp.z)), lat=vec2(-ax.y,ax.x);
  float g=sp.z+atan(sl); vec2 la=vec2(-sin(g),cos(g));
  vec3 w=vec3(sp.xy+ax*max(-xi,0.)*uSize+lat*off*uSize+la*p.y*uSize, p.z);
  n.xy=R(g)*n.xy;
  // el cursor mueve la cámara apenas, alrededor del centro del cuerpo
  vec2 c=uS[NODES/3].xy; w.xy=c+(w.xy-c)*(1.+w.z*.45)+uTilt*w.z*uSize;
  gl_Position=vec4(w.x/uRes.x*2.-1.,w.y/uRes.y*2.-1.,0.,1.);
  vN=n; vT=aT; vL=aP.xy;
}`;

const FS = `
precision highp float;
varying vec3 vN,vT; varying vec2 vL; uniform float uA,uSeed,uDpr,uT;
${BANDS}
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return ns(p)*.6+ns(p*2.1+3.)*.28+ns(p*4.3+7.)*.12; }
void main(){
  float d=dark(uH-gl_FragCoord.y/uDpr);
  vec3 N=normalize(vN);
  vec3 L=normalize(vec3(.45,.55,.75));
  float patchN=fb(vL*vec2(5.2,8.)+uSeed);
  float pt=smoothstep(.49,.55,patchN);
  vec3 col; float a;
  if(vT.z<.5){
    if(N.z<0.) discard;
    float u=vT.x, fr=pow(1.-clamp(N.z,0.,1.),1.7);
    float dif=clamp(dot(N,L),0.,1.);
    float sp=pow(clamp(dot(reflect(-L,N),vec3(0,0,1)),0.,1.),26.);
    // escamas en hileras alternadas
    vec2 s=vec2(u*46.,vT.y*26.); s.y+=.5*mod(floor(s.x),2.);
    vec2 c=fract(s)-vec2(0.,.5); float e=c.x-(.42+.56*sqrt(max(0.,1.-4.*c.y*c.y)));
    float sc=smoothstep(-.20,-.03,e)*(1.-smoothstep(-.03,.10,e));
    float zone=smoothstep(.19,.25,u)*(1.-smoothstep(.9,.98,u));
    sc*=zone; float sh=(1.-smoothstep(-.9,-.1,e))*zone;
    // branquia y ojos
    float gill=smoothstep(.012,.0,abs(u-.185-.03*cos(vT.y*12.566)))*.7;
    float side=abs(vL.y);
    float eye=1.-smoothstep(.009,.014,length(vec2(vL.x-.418,side-.052)));
    float glint=1.-smoothstep(.002,.005,length(vec2(vL.x-.422,side-.049)));
    // piel oscura: vidrio y latón
    vec3 pearl=mix(vec3(.30,.38,.45),vec3(.86,.91,.95),dif*.55+fr*.75);
    vec3 brass=mix(vec3(.52,.27,.05),vec3(.98,.74,.34),dif*.75+fr*.45);
    vec3 cd=mix(pearl,brass,pt); cd+=sh*.07; cd=mix(cd,cd*1.55+.06,sc*.6); cd+=sp*vec3(1.,.93,.78)*.75;
    cd*=1.-gill*.5; cd=mix(cd,vec3(.02,.025,.03),eye); cd+=glint*.9;
    float ad=mix(.40,.66,pt)+fr*.38+sc*.16+sp*.4; ad=max(ad,eye*.95);
    // piel clara: tinta y ámbar
    vec3 ci=mix(vec3(.13,.18,.22),vec3(.70,.37,.02),pt);
    float ai=mix(.10,.34,pt)+fr*.42+sc*.20+gill*.16+(1.-dif)*.07; ai=max(ai,eye*.8)-glint*.4;
    col=mix(ci,cd,d); a=mix(ai,ad,d);
  } else {
    float f=vT.x, b=vT.y;
    float ray=.5+.5*sin(b*(vT.z>1.5?70.:92.)); ray=pow(ray,3.);
    float edge=smoothstep(1.,.86,f);
    float rim=smoothstep(.84,.95,f)*smoothstep(1.,.97,f);
    float root=1.-f;
    vec3 cd=mix(vec3(.62,.72,.80),vec3(.98,.76,.38),clamp(root*.9+pt*.35,0.,1.));
    float ad=(.10+.26*root+ray*.26*(1.-.4*f)+rim*.24)*edge;
    vec3 ci=mix(vec3(.13,.18,.22),vec3(.66,.36,.03),root*.8);
    float ai=(.05+.15*root+ray*.20+rim*.16)*edge;
    col=mix(ci,cd,d); a=mix(ai,ad,d);
  }
  a=clamp(a*uA*mix(.82,.92,d),0.,1.)*calm(vec2(gl_FragCoord.x/uDpr,uH-gl_FragCoord.y/uDpr));
  gl_FragColor=vec4(col*a,a*mix(1.,.86,d));
}`;

/* ── Águila real ── */
const EV = `
attribute vec3 aP,aN; attribute vec4 aT; // aT: f, b, tipo, lado del ala (0 = cuerpo)
uniform vec2 uRes,uPos,uTilt; uniform float uSize,uHead,uRoll,uPitch,uA1,uA2,uTip,uFold,uTail,uLook;
varying vec3 vN,vP; varying vec4 vT; varying float vI;
mat2 R(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
void main(){
  vec3 p=aP,n=aN; float id=0.;
  if(abs(aT.w)>.5){ // ala: hombro, muñeca y punta con su propio ángulo
    float s=aT.w, y=abs(p.y), y0=.07, yw=.52; id=aN.x;
    p.x-=max(y-yw,0.)*uFold+max(y-y0,0.)*uFold*.18;
    float m=smoothstep(yw-.14,yw+.14,y);
    float th=mix(uA1,uA2,m);
    float yi=min(y,yw)-y0, yo=max(y-yw,0.);
    float Y=y0+yi*cos(uA1)+yo*cos(uA2), Z=yi*sin(uA1)+yo*sin(uA2);
    if(y<y0){ Y=y; Z=0.; }
    Z+=uTip*yo*yo*1.5; th+=uTip*yo*2.;
    n=normalize(vec3(-.10,-s*sin(th),cos(th)));
    p=vec3(p.x,s*Y,p.z*cos(th)+Z+.035);
  } else if(aT.z>2.5 && aT.z<3.5){ // cola: timón
    id=aN.x; float f=max(-.30-p.x,0.);
    p.y*=1.+uTail*f*1.2; p.z+=p.y*uRoll*.5-f*.05; n=vec3(0.,0.,1.);
  }
  else if(aT.z>4.5 && aT.z<6.5){ // la cabeza gira de perfil: se ve el gancho del pico
    float k=uLook*smoothstep(.10,.31,p.x); p.yz=R(k)*p.yz; n.yz=R(k)*n.yz;
  }
  p.xz=R(uPitch)*p.xz; n.xz=R(uPitch)*n.xz;
  p.yz=R(uRoll)*p.yz; n.yz=R(uRoll)*n.yz;
  p.xy=R(uHead)*p.xy; n.xy=R(uHead)*n.xy;
  vec2 px=uPos+(p.xy*(1.+p.z*.32)+uTilt*p.z)*uSize;
  gl_Position=vec4(px.x/uRes.x*2.-1.,px.y/uRes.y*2.-1.,0.,1.);
  vN=n; vT=aT; vP=aP; vI=id;
}`;
const EF = `
precision highp float;
varying vec3 vN,vP; varying vec4 vT; varying float vI; uniform float uA,uDpr;
${BANDS}
float h1(float x){ return fract(sin(x*91.7)*4375.5); }
float bit(float v,float x){ return mod(floor(v/exp2(9.-x)),2.); }
float greca(vec2 c){ // xicalcoliuhqui: voluta y escalera, 10 x 6
  float x=floor(c.x), y=floor(c.y), v=0.;
  if(y<1.) v=1023.; else if(y<2.) v=519.; else if(y<3.) v=627.; else if(y<4.) v=593.; else if(y<5.) v=528.; else v=1008.;
  return bit(v,x);
}
void main(){
  float d=dark(uH-gl_FragCoord.y/uDpr);
  vec3 N=normalize(vN); float face=abs(N.z);
  vec3 L=normalize(vec3(.45,.55,.75));
  float dif=clamp(dot(N,L)*sign(N.z+.0001),0.,1.);
  float f=vT.x,b=vT.y,k=vT.z; vec3 cd,ci; float ad,ai;
  if(k<4.5){ // plumas
    float x=b*2.-1., ed=1.-smoothstep(.82,1.,abs(x));
    float tip=1.-smoothstep(.95,1.,f);
    float rach=1.-smoothstep(.03,.12,abs(x+.12));
    float barb=pow(.5+.5*sin((f*1.15+abs(x)*.10)*150.),2.);
    float rim=smoothstep(.60,.86,abs(x))*ed+smoothstep(.86,.95,f)*tip*.8;
    float v=h1(vI);
    if(k<3.5){ // remeras y cola: vidrio ahumado con barras
      float bar=smoothstep(.35,.65,.5+.5*sin(f*17.+v*1.4))*smoothstep(.12,.25,f)*(1.-smoothstep(.62,.8,f));
      float term=smoothstep(.70,.86,f);
      cd=mix(vec3(.34,.42,.50),vec3(.84,.90,.95),dif*.45+rim*.45);
      cd=mix(cd,vec3(.95,.70,.32),bar*.42+(1.-smoothstep(0.,.35,f))*.55);
      cd*=1.-term*.38; cd+=rach*.22;
      ad=.34+barb*.10+rim*.34+rach*.26+bar*.13+term*.06;
      ci=mix(vec3(.12,.17,.21),vec3(.62,.34,.03),bar*.5+(1.-smoothstep(0.,.35,f))*.5);
      ai=.085+barb*.05+rim*.17+rach*.17+term*.13+bar*.05;
    } else { // coberteras: latón
      cd=mix(vec3(.38,.27,.13),vec3(1.,.78,.40),dif*.42+rim*.46+v*.12);
      cd=mix(cd,vec3(.72,.80,.87),.30*v);
      ad=.40+rim*.36+rach*.14+barb*.05;
      ci=mix(vec3(.17,.17,.16),vec3(.70,.38,.03),.45+v*.35);
      ai=.10+rim*.22+rach*.10;
    }
    ad*=ed*tip; ai*=ed*tip;
  } else if(k<5.5){ // cuerpo y cabeza
    if(N.z<0.) discard;
    float fr=pow(1.-clamp(N.z,0.,1.),1.7);
    float sp=pow(clamp(dot(reflect(-L,N),vec3(0,0,1)),0.,1.),20.);
    vec2 s=vec2(f*30.,b*22.); s.y+=.5*mod(floor(s.x),2.);
    vec2 c=fract(s)-vec2(0.,.5); float e=c.x-(.38+.6*sqrt(max(0.,1.-4.*c.y*c.y)));
    float sc=smoothstep(-.28,-.04,e)*(1.-smoothstep(-.04,.10,e))*smoothstep(.05,.14,f);
    float nape=1.-smoothstep(.22,.42,f); // nuca dorada: sello del águila real
    vec3 g=mix(vec3(.55,.31,.07),vec3(1.,.80,.42),dif*.75+fr*.4);
    vec3 br=mix(vec3(.17,.17,.18),vec3(.66,.60,.52),dif*.5+fr*.6);
    cd=mix(br,g,nape*.9+.12)+sc*.20+sp*vec3(1.,.93,.78)*.5;
    ad=.72+fr*.2+sc*.12;
    ci=mix(vec3(.13,.16,.19),vec3(.70,.38,.02),nape*.85);
    ai=.20+fr*.34+sc*.18+nape*.10;
    float ey=1.-smoothstep(.007,.0105,length(vec2(vP.x-.338,(abs(vP.y)-.046)*.9)));
    float ring=1.-smoothstep(.011,.0145,length(vec2(vP.x-.338,(abs(vP.y)-.046)*.9)));
    cd=mix(mix(cd,vec3(1.,.82,.38),ring),vec3(.02),ey); ad=max(ad,ring*.95);
    ci=mix(ci,vec3(.08,.09,.10),ey); ai=max(ai,ring*.6);
  } else if(k<6.5){ // pico
    float hk=smoothstep(.35,.8,f);
    cd=mix(vec3(.98,.76,.30),vec3(.20,.23,.27),hk)+pow(clamp(dot(reflect(-L,N),vec3(0,0,1)),0.,1.),14.)*.6;
    ad=.95; ci=mix(vec3(.72,.42,.04),vec3(.10,.12,.14),hk); ai=.62;
  } else { // greca luminosa sobre el ala
    vec2 u=vec2(f*50.,b*6.); u.x=mod(u.x,10.);
    float g=greca(u); vec2 q=abs(fract(u)-.5);
    cd=vec3(1.,.86,.52); ad=g*.80; ci=vec3(.56,.29,.0); ai=g*.40;
    float en=smoothstep(0.,.03,f)*(1.-smoothstep(.97,1.,f)); ad*=en; ai*=en;
  }
  float a=clamp(mix(ai,ad,d)*uA,0.,1.)*calm(vec2(gl_FragCoord.x/uDpr,uH-gl_FragCoord.y/uDpr));
  a*=mix(.55,1.,smoothstep(.0,.35,face));
  gl_FragColor=vec4(mix(ci,cd,d)*a,a*mix(1.,.9,d));
}`;

/* polvo de estrellas y estela */
const PV = `
attribute vec4 aS; attribute float aK; uniform vec2 uRes; uniform float uDpr; varying float vA,vK;
void main(){ gl_Position=vec4(aS.x/uRes.x*2.-1.,1.-aS.y/uRes.y*2.,0.,1.); gl_PointSize=aS.z*uDpr; vA=aS.w; vK=aK; }`;
const PF = `
precision highp float; varying float vA,vK; uniform float uDpr;
${BANDS}
void main(){ float d=dark(uH-gl_FragCoord.y/uDpr); float r=length(gl_PointCoord-.5)*2.;
  float a=(smoothstep(1.,.0,r)*.45+smoothstep(.45,.1,r)*.55)*vA*mix(.34,1.,d);
  vec3 c=mix(mix(vec3(.25,.31,.36),vec3(.66,.38,.04),vK),mix(vec3(.80,.88,.95),vec3(1.,.77,.40),vK),d);
  gl_FragColor=vec4(c*a,a*mix(1.,.5,d)); }`;

const mk = (v,f) => {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s]) => {
    const o = gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o);
    if (!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
    gl.attachShader(p,o);
  });
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const U = {}, n = gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for (let i=0;i<n;i++) { const a = gl.getActiveUniform(p,i); U[a.name.replace('[0]','')] = gl.getUniformLocation(p,a.name); }
  return {p,U};
};
let fish, dots, bird;
try { fish = mk(VS,FS); dots = mk(PV,PF); bird = mk(EV,EF); } catch (e) { console.warn('Koi desactivado:', e.message); cv.remove(); return; }

/* ── Malla del koi ── */
let V = [], I = [], ST = 9;
const grid = (nu,nv,fn) => {
  const o = V.length/ST;
  for (let i=0;i<=nu;i++) for (let j=0;j<=nv;j++) V.push(...fn(i/nu,j/nv));
  for (let i=0;i<nu;i++) for (let j=0;j<nv;j++) { const a=o+i*(nv+1)+j, b=a+nv+1; I.push(a,b,a+1,b,b+1,a+1); }
};
let KEYS = [[0,.012],[.012,.034],[.04,.053],[.09,.072],[.16,.09],[.26,.105],[.38,.107],[.52,.094],[.68,.067],[.82,.041],[.93,.027],[1,.022]];
const prof = u => {
  let k = 0; while (k<KEYS.length-2 && u>KEYS[k+1][0]) k++;
  const P = i => KEYS[clamp(i,0,KEYS.length-1)], [x1,y1]=P(k),[x2,y2]=P(k+1),[x0,y0]=P(k-1),[x3,y3]=P(k+2);
  const t=(u-x1)/(x2-x1), h=x2-x1, m1=k?(y2-y0)/(x2-x0)*h:(y2-y1), m2=(y3-y1)/(x3-x1)*h, t2=t*t,t3=t2*t;
  return (2*t3-3*t2+1)*y1+(t3-2*t2+t)*m1+(-2*t3+3*t2)*y2+(t3-t2)*m2;
};
const fan = (ox,oy,oz,a0,a1,len,lift,n=26) => grid(16,n,(f,b) => {
  const a = a0+(a1-a0)*b, L = len(b)*f;
  return [ox+Math.cos(a)*L, oy+Math.sin(a)*L, oz+lift*f*f, 0,0,1, f,b,1];
});
const PI = Math.PI;
// pectorales, pélvicas y cola (primero: quedan debajo del cuerpo)
[1,-1].forEach(s => {
  fan(.27,.078*s,-.02, s*PI*.50, s*PI*.86, b => .235*Math.pow(Math.sin(PI*(.16+b*.72)),.65), -.03);
  fan(-.06,.07*s,-.03, s*PI*.62, s*PI*.90, b => .13*Math.pow(Math.sin(PI*(.16+b*.72)),.65), -.03, 16);
  fan(.488,.014*s,-.01, s*.95, s*1.12, () => .07, 0, 2); // barbillones
});
fan(-.485,0,0, PI-.62, PI+.62, b => { const k=Math.abs(b*2-1); return .20+.19*Math.pow(k,1.25)-.05*Math.pow(k,7); }, .02, 60);
const nFin = I.length;
grid(110,44,(u,v) => {
  const e=.004, w=prof(u), dw=(prof(Math.min(1,u+e))-prof(Math.max(0,u-e)))/(2*e), a=v*2*PI, c=Math.cos(a), s=Math.sin(a);
  const k=1.02, m=Math.hypot(1,dw);
  return [.5-u, w*c, w*k*s, dw/m, c/m, s/m, u,v,0];
});
const nBody = I.length-nFin;
// dorsal: vela sobre el lomo, vencida hacia un lado
grid(12,34,(f,b) => { const u=.30+b*.40, hgt=.085*Math.pow(Math.sin(PI*(.1+.86*(1-b))),.6)*(1-.25*b);
  return [.5-u-f*.045, f*hgt*.62, prof(u)*.98+f*hgt*.6, 0,-.5,.86, f,b,2]; });
const nDor = I.length-nFin-nBody;

const mesh = () => {
  const vb = gl.createBuffer(), ib = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vb); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
  return {vb,ib,n:I.length};
};
const mKoi = mesh(), sb = gl.createBuffer();

/* ── Malla del águila: cada pluma es una pieza ── */
V = []; I = []; ST = 10;
let fid = 0;
const feather = (x,y,ang,len,wd,z,k,s,em=0) => { const id = ++fid, c=Math.cos(ang), n=Math.sin(ang);
  grid(12,4,(f,b) => {
    const round = Math.sqrt(Math.max(0,1-Math.pow(clamp((f-.72)/.28,0,1),2.4)));
    const w = wd*(.42+.58*Math.min(1,f*3.2))*round*(1-em*clamp((f-.38)/.16,0,1))*(b*2-1);
    const bow = em? -.05*f*f*len : 0;  // las puntas se curvan hacia atrás
    const px = x+c*len*f-n*w+bow, py = y+n*len*f+c*w;
    return [px, s? s*Math.max(.02,py):py, z+f*.004, id,0,1, f,b,k,s];
  }); };
const mix = (a,b,t) => a+(b-a)*t, D = PI/180;
const LE = y => y<.52 ? mix(.17,.275,Math.pow(clamp((y-.07)/.45,0,1),.8)) : mix(.275,.20,clamp((y-.52)/.26,0,1)); // borde de ataque
for (let i=0;i<12;i++) { const j = i<6? i : 17-i, t=j/11*2-1; feather(-.30,t*.040,PI-t*27*D,.40-.03*Math.abs(t),.045,-.02,3,0); }
[1,-1].forEach(s => {
  const PL=[.42,.50,.54,.55,.53,.49,.44,.40,.36,.34];
  for (let i=0;i<10;i++) { const t=i/9; feather(mix(.165,.15,t), mix(.76,.53,t), mix(84,157,Math.pow(t,.82))*D, PL[i], .040, -.012-t*.004, 3, s, i<6?.38:0); }
  for (let i=0;i<14;i++) { const t=i/13; feather(mix(.13,.03,t), mix(.52,.09,t), mix(159,180,t)*D, mix(.375,.335,t), .036, -.006, 3, s); }
  [[22,.175,.030,.130],[24,.130,.026,.085],[26,.092,.022,.042]].forEach(([n,len,wd,back],q) => {
    for (let i=0;i<n;i++) { const t=i/(n-1), y=mix(.79,.075,t); feather(LE(y)-back, y, mix(118,178,Math.pow(t,.6))*D, len*(y>.6?1.12:1), wd, .002+q*.003, 4, s); } });
  for (let i=0;i<30;i++) { const y=mix(.80,.07,i/29); feather(LE(y)-.006, y, mix(108,176,Math.pow(i/29,.6))*D, .058, .018, .012, 4, s); }
  grid(60,1,(f,b) => { const y=mix(.13,.60,f); return [LE(y)-.140+b*.068, s*y, .016, 0,0,1, f,b,7,s]; }); // greca
});
KEYS = [[0,.028],[.025,.050],[.07,.064],[.13,.068],[.19,.070],[.28,.096],[.42,.122],[.58,.112],[.76,.074],[.92,.044],[1,.018]];
grid(64,32,(u,v) => { const e=.004, w=prof(u), dw=(prof(Math.min(1,u+e))-prof(Math.max(0,u-e)))/(2*e)/.78, a=v*2*PI, c=Math.cos(a), n=Math.sin(a), m=Math.hypot(1,dw);
  return [.385-u*.78, w*c, w*.86*n, dw/m, c/m, n/m, u,v,5,0]; });
grid(14,12,(u,v) => { const a=v*2*PI, w=.043*Math.pow(1-u,.72)+.001, c=Math.cos(a), n=Math.sin(a);
  return [.362+.108*Math.sin(u*2.0), w*.66*c, w*n-.088*Math.pow(u,2.6)+.002, .35,c*.94,n*.94, u,v,6,0]; });
const mAve = mesh();

/* ── Escena ── */
let W=0,H=0,dpr=1,q=1;
const bandsEl = $$('.band-dark'), bandU = new Float32Array(16);
const size = () => {
  W = document.documentElement.clientWidth; H = innerHeight;
  dpr = Math.min(devicePixelRatio||1, W<700?1.5:1.75)*q;
  cv.width = W*dpr|0; cv.height = H*dpr|0; gl.viewport(0,0,cv.width,cv.height);
};
size();
const small = W < 700;
const NS = small?70:170, NW = small?36:90;
const stars = Array.from({length:NS}, () => ({x:Math.random(),y:Math.random(),z:Math.pow(Math.random(),2.2),p:Math.random()*6.28,k:Math.random()<.16?1:0}));
const wake = Array.from({length:NW}, () => ({x:0,y:0,vx:0,vy:0,l:0,s:1})); let wi = 0;
const buf = new Float32Array((NS+NW)*5);

const body = () => clamp(W*.27,190,430)*KOI.tamano;
const koi = {h:.15,tr:0,v:120,ph:0,roll:0,amp:1,S:[],px:0,py:0};
const ave = {x:W*1.15,y:H*.25,h:2.9,tr:0,v:120,ph:0,g:1,roll:0,pitch:0,look:1.1};
const seedKoi = (x,y,h) => { const g=body()*SEG; koi.h=h; koi.S=Array.from({length:NODES},(_,i)=>({x:x-Math.cos(h)*g*i,y:y+Math.sin(h)*g*i,a:h})); };
seedKoi(-W*.02,H*.74,.15);
const wing = () => clamp(W*.185,150,300)*AGUILA.tamano;

const ptr = {x:0,y:0,t:-1e9,nx:0,ny:0,sx:0,sy:0};
addEventListener('pointermove', e => { if (e.pointerType==='touch') return;
  ptr.x=e.clientX; ptr.y=e.clientY; ptr.t=performance.now(); ptr.nx=e.clientX/W-.5; ptr.ny=e.clientY/H-.5; }, {passive:true});

let ly = scrollY, T = 0, sv = 0, scS = scrollY/H;
const TXT = $$('.nav-links,.hero h1,.lede,.fineprint,.head h2,.head>p,.head>div:first-child .head-tag,.stage-head h2,.ctx p,.tags,.globe-cap,.cta-grid h2,.cta-grid>div>p,.facts,.phead h1,.phead p,.met-l,.f-in,.two-col p,.barlist');
const calmU = new Float32Array(40);
const wrapA = a => Math.atan2(Math.sin(a),Math.cos(a));
/* Rumbo con radio mínimo: nadie gira sobre su eje. Curva = velocidad / radio. */
const steer = (o,x,y,tx,ty,tvx,tvy,L,rMin,vLo,vHi,dt) => {
  const dx=tx-x, dy=ty-y, dist=Math.hypot(dx,dy), near=clamp(dist/(L*.9),0,1);
  // lejos: hacia el objetivo · cerca: paralelo a su trayectoria (evita trompos)
  const ax=dx/(dist||1)*near+tvx*(1-near), ay=dy/(dist||1)*near+tvy*(1-near);
  let da = wrapA(Math.atan2(-ay,ax)-o.h);
  if (Math.abs(da) > 2.6 && Math.abs(o.tr) > .05) da = Math.abs(da)*Math.sign(o.tr); // no duda a media vuelta
  if (Math.abs(da) > .9) { // vuelta amplia: gira hacia el lado donde el círculo sí cabe
    const R=rMin*1.25, fuera = sg => { const cx=x-Math.sin(o.h)*R*sg, cy=y-Math.cos(o.h)*R*sg;
      return Math.max(0,R-cy)+Math.max(0,cy+R-H)+.5*(Math.max(0,R-L*.3-cx)+Math.max(0,cx+R-L*.3-W)); };
    const sg = Math.sign(da)||1;
    if (fuera(sg) > fuera(-sg)+rMin*.25) da -= sg*2*PI;
  }
  const v = clamp(dist*.75,vLo,vHi)*(1-.42*Math.min(1,Math.abs(da)/1.4));
  o.v += (v-o.v)*Math.min(1,dt*1.7);
  const lim = o.v/rMin, want = clamp(da*1.25,-lim,lim);
  o.tr += (want-o.tr)*Math.min(1,dt*3.6);
  o.h += o.tr*dt;
};
// si se acercan al borde de arriba o abajo, el objetivo se jala al centro
const home = (x,y,tx,ty,m) => { const o=clamp(Math.max(H*.12-y,y-H*.90)/(H*.10),0,1), u=clamp(Math.max(-m-x,x-W-m)/(W*.1),0,1);
  return [mixN(tx,W*.5,u), mixN(ty,H*.5,Math.max(o,u))]; };
const mixN = (a,b,t) => a+(b-a)*t;
const step = (dt,now) => {
  T += dt;
  const y = scrollY, dy = clamp(y-ly,-260,260); ly = y;
  ptr.sx += (ptr.nx-ptr.sx)*.05; ptr.sy += (ptr.ny-ptr.sy)*.05;
  // el scroll llega suavizado: corriente que arrastra, no empujón
  sv += (dy/dt-sv)*Math.min(1,dt*3.2); const flow = clamp(sv,-1600,1600)*dt;
  scS += (y/H-scS)*Math.min(1,dt*1.8);
  const pull = clamp(1-(now-ptr.t)/2600,0,1);

  /* koi */
  const L = body(), S = koi.S, n0 = S[0];
  const P = t => [W*(.5+.43*Math.sin(t*.24+scS*1.35+.4)), H*(.62+.19*Math.sin(t*.37+scS*.9))];
  let [tx,ty] = P(T+1.2), [ux,uy] = P(T+1.7);
  let tvx=ux-tx, tvy=uy-ty; const tm=Math.hypot(tvx,tvy)||1; tvx/=tm; tvy/=tm;
  tx += (ptr.x-tx)*pull*.34; ty += (ptr.y-ty)*pull*.34;
  [tx,ty] = home(n0.x+Math.cos(koi.h)*L*.95,n0.y-Math.sin(koi.h)*L*.95,tx,ty,L*.45);
  steer(koi,n0.x,n0.y,tx,ty,tvx,tvy,L,L*.68,L*.24,L*.85,dt);
  const kick = 1+.16*Math.sin(koi.ph*.5);         // impulso y planeo
  S.forEach(n => { n.y -= flow*.12; });
  n0.x += Math.cos(koi.h)*koi.v*kick*dt; n0.y -= Math.sin(koi.h)*koi.v*kick*dt; n0.a = koi.h;
  const g = L*SEG, maxB = .17;                     // cada vértebra sigue a la anterior
  for (let i=1;i<NODES;i++) {
    const a=S[i-1], b=S[i]; let an = Math.atan2(-(a.y-b.y),a.x-b.x);
    an = a.a+clamp(wrapA(an-a.a),-maxB,maxB);
    b.a = an; b.x = a.x-Math.cos(an)*g; b.y = a.y+Math.sin(an)*g;
  }
  koi.roll += (.40*Math.cos(koi.h)-koi.tr*.32-koi.roll)*Math.min(1,dt*2);
  koi.amp += (.70+clamp(koi.v/L*.55,0,.5)-Math.min(.2,Math.abs(koi.tr)*.2)-koi.amp)*Math.min(1,dt*2);
  koi.ph += dt*(1.9+koi.v/L*5.2);

  /* águila: aleteos en ráfaga y planeo, inclina el cuerpo para girar */
  const E = wing();
  const Q = t => [W*(.5-.46*Math.sin(t*.19+scS*1.1+.2)), H*(.34+.17*Math.sin(t*.31+scS*.8+1.9))];
  let [ex,ey] = Q(T+1.4), [fx,fy] = Q(T+1.9);
  let evx=fx-ex, evy=fy-ey; const em=Math.hypot(evx,evy)||1; evx/=em; evy/=em;
  ex += (ptr.x-ex)*pull*.12; ey += (ptr.y-ey)*pull*.12;
  [ex,ey] = home(ave.x+Math.cos(ave.h)*E*1.35,ave.y-Math.sin(ave.h)*E*1.35,ex,ey,E*.8);
  steer(ave,ave.x,ave.y,ex,ey,evx,evy,E*1.3,E*.8,E*.42,E*1.1,dt);
  ave.y -= flow*.07;
  ave.x += Math.cos(ave.h)*ave.v*dt; ave.y -= Math.sin(ave.h)*ave.v*dt;
  const cyc = T%8.5, flap = cyc<3.6 || ave.v>E*.95 ? 1 : 0;
  ave.g += (flap-ave.g)*Math.min(1,dt*1.7);
  ave.ph += dt*(5.0+ave.g*1.6);
  ave.roll += (clamp(-ave.tr*.95,-.75,.75)+.26*Math.cos(ave.h)-ave.roll)*Math.min(1,dt*2.1);
  ave.look += (-1.2*Math.cos(ave.h)-ave.look)*Math.min(1,dt*1.8);
  ave.pitch = .05*ave.g*Math.sin(ave.ph+1.2);

  // estela de latón: cola del koi y puntas de las alas
  const drop = (x,y,sp) => { const p=wake[wi++%NW]; p.x=x+(Math.random()-.5)*sp; p.y=y+(Math.random()-.5)*sp;
    p.vx=(Math.random()-.5)*12; p.vy=(Math.random()-.5)*12-5; p.l=1; p.s=1.5+Math.random()*3.2; };
  if (Math.random() < dt*(4+koi.v/L*12)) { const n=S[NODES-4]; drop(n.x,n.y,L*.25); }
  if (AGUILA.activa && Math.random() < dt*7) { const s=Math.random()<.5?1:-1, a=ave.h+s*1.75; drop(ave.x+Math.cos(a)*E*1.05,ave.y-Math.sin(a)*E*1.05,E*.12); }
  wake.forEach(p => { if (p.l>0) { p.l-=dt*.38; p.x+=p.vx*dt; p.y+=p.vy*dt-flow*.12; } });
};
const spine = new Float32Array(NODES*3);

const draw = () => {
  gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  bandU.fill(-1);
  let n = 0;
  bandsEl.forEach(b => { const r=b.getBoundingClientRect(); if (n<8 && r.bottom>0 && r.top<H) { bandU[n*2]=r.top; bandU[n*2+1]=r.bottom; n++; } });

  calmU.fill(-9999); for (let i=0;i<10;i++) { calmU[i*4+2]=0; calmU[i*4+3]=0; }
  n = 0;
  for (const t of TXT) { if (n>9) break; const r=t.getBoundingClientRect(); if (r.bottom<-20||r.top>H+20||!r.width) continue;
    calmU.set([r.left+r.width/2,r.top+r.height/2,r.width/2-8,Math.max(0,r.height/2-4)],n*4); n++; }

  // estrellas y estela
  let o = 0;
  stars.forEach(s => {
    const y = ((s.y*H*1.1-scrollY*(.04+s.z*.22))%(H*1.1)+H*1.1)%(H*1.1);
    buf.set([s.x*W-ptr.sx*46*s.z, y-ptr.sy*30*s.z, 1.4+s.z*4.2, (.28+s.z*.5)*(.7+.3*Math.sin(T*1.1+s.p)), s.k], o); o+=5;
  });
  wake.forEach(p => { const a=Math.max(0,p.l); buf.set([p.x,p.y,p.s*(1.6-a*.6),a*a*.75,1],o); o+=5; });
  gl.useProgram(dots.p); gl.bindBuffer(gl.ARRAY_BUFFER,sb); gl.bufferData(gl.ARRAY_BUFFER,buf,gl.DYNAMIC_DRAW);
  const at = (p,nm,c,st,of) => { const l=gl.getAttribLocation(p,nm); if (l<0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l,c,gl.FLOAT,false,st,of); };
  for (let i=0;i<3;i++) gl.disableVertexAttribArray(i);
  at(dots.p,'aS',4,20,0); at(dots.p,'aK',1,20,16);
  gl.uniform2f(dots.U.uRes,W,H); gl.uniform1f(dots.U.uDpr,dpr); gl.uniform1f(dots.U.uH,H); gl.uniform2fv(dots.U.uB,bandU);
  gl.drawArrays(gl.POINTS,0,NS+NW);

  const common = (P) => { const U=P.U; gl.useProgram(P.p);
    gl.uniform2f(U.uRes,W,H); gl.uniform1f(U.uDpr,dpr); gl.uniform1f(U.uH,H); gl.uniform2fv(U.uB,bandU); gl.uniform4fv(U.uR,calmU); return U; };
  const bind = (P,m,c) => { for (let i=0;i<3;i++) gl.disableVertexAttribArray(i);
    gl.bindBuffer(gl.ARRAY_BUFFER,m.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);
    const st=(6+c)*4; at(P.p,'aP',3,st,0); at(P.p,'aN',3,st,12); at(P.p,'aT',c,st,24); };

  // koi
  let U = common(fish); bind(fish,mKoi,3);
  koi.S.forEach((n,i) => { spine[i*3]=n.x; spine[i*3+1]=H-n.y; spine[i*3+2]=n.a; });
  gl.uniform3fv(U.uS,spine); gl.uniform2f(U.uTilt,ptr.sx*.35,-ptr.sy*.35);
  gl.uniform1f(U.uSize,body()); gl.uniform1f(U.uPh,koi.ph); gl.uniform1f(U.uRoll,koi.roll); gl.uniform1f(U.uAmp,koi.amp);
  gl.uniform1f(U.uA,KOI.presencia); gl.uniform1f(U.uSeed,2.3);
  gl.drawElements(gl.TRIANGLES,mKoi.n,gl.UNSIGNED_SHORT,0);

  // águila: vuela por encima del koi
  if (!AGUILA.activa) return;
  U = common(bird); bind(bird,mAve,4);
  const s1=Math.sin(ave.ph), s2=Math.sin(ave.ph-.95), up=Math.max(0,Math.cos(ave.ph-.4));
  gl.uniform2f(U.uPos,ave.x,H-ave.y); gl.uniform2f(U.uTilt,ptr.sx*.3,-ptr.sy*.3); gl.uniform1f(U.uSize,wing()); gl.uniform1f(U.uHead,ave.h);
  gl.uniform1f(U.uRoll,ave.roll); gl.uniform1f(U.uPitch,ave.pitch);
  gl.uniform1f(U.uA1,.13+ave.g*.50*s1); gl.uniform1f(U.uA2,.05+ave.g*.66*s2);
  gl.uniform1f(U.uTip,.55-ave.g*.55*Math.cos(ave.ph-.5)); gl.uniform1f(U.uFold,.10+ave.g*.38*up);
  gl.uniform1f(U.uLook,ave.look);
  gl.uniform1f(U.uTail,.35+Math.min(1,Math.abs(ave.tr))*.9);
  gl.uniform1f(U.uA,AGUILA.presencia);
  gl.drawElements(gl.TRIANGLES,mAve.n,gl.UNSIGNED_SHORT,0);
};

/* ── Bucle: se detiene en pestañas ocultas y baja calidad si el equipo sufre ── */
let last = 0, slow = 0, frames = 0, raf = 0;
const loop = now => {
  const ms = last ? now-last : 16; last = now;
  if (ms < 200 && ++frames > 40) {
    slow = slow*.96+ms*.04;
    if (slow > 30 && q > .5) { q -= .2; slow = 16; frames = 0; size(); }
  }
  step(Math.min(ms,50)/1000, now); draw();
  raf = requestAnimationFrame(loop);
};
addEventListener('resize', () => { const w0=W; size(); if (w0!==W) { const n=koi.S[0]; seedKoi(clamp(n.x,0,W),clamp(n.y,0,H),koi.h); } if (RM) draw(); });
cv.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); cv.remove(); });
if (RM) { // sin movimiento: ambos quietos
  seedKoi(W*.86,H*.66,.5); Object.assign(ave,{x:W*.17,y:H*.3,h:.5,g:0}); draw();
  addEventListener('scroll', () => requestAnimationFrame(draw), {passive:true});
} else {
  raf = requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); last = 0; if (!document.hidden) raf = requestAnimationFrame(loop); });
}
})();
