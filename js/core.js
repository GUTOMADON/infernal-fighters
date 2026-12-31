// Shared helpers, asset loading and materials
const T=THREE,TAU=Math.PI*2,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},ease=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)},damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
let seed=5;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*(seed/2147483647)};
const wob=(t,s=0)=>Math.sin(t*1.1+s)*.5+Math.sin(t*2.3+s*1.7)*.3+Math.sin(t*4.1+s*2.9)*.2;
const U={fa:{value:new T.Vector2(99,99)},fb:{value:new T.Vector2(99,99)},time:{value:0},heat:{value:1},throne:{value:0}};
const load={n:0,all:1,tick(){this.n++;const b=document.getElementById('bar');if(b)b.style.transform=`scaleX(${Math.min(1,this.n/this.all)})`}};
// Files that travel together come in one bundle
const PHONE=matchMedia('(pointer:coarse)').matches;
const PKC='aldosson azrakiel benito carla djinnara draevok florentia kiko malvena morgrath nyxara seraphyne siryntha sunmoon thalyss venus xerakh zoryn'.split(' '),PK={},pkOf=n=>{const a=n.split('_');return a[0]==='t'?'t_'+a[1]:a[0]==='g'?'fig':(a[0]==='k'||a[0]==='rig')&&PKC.includes(a[1])?a[1]:null};
// Every file that was fetched once stays on the device. FILES (files.js) holds size, version and who needs it
const own=(n,x)=>PHONE&&FILES[n+'_m'+x]?n+'_m'+x:n+x;
const DB={p:null,open(){return this.p??=new Promise((ok,no)=>{const r=indexedDB.open('infernal',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('blocked'))})},async run(m,f){const d=await this.open();return new Promise((ok,no)=>{const t=d.transaction('f',m),q=f(t.objectStore('f'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})},get(k){return this.run('readonly',s=>s.get(k))},put(k,v){return this.run('readwrite',s=>s.put(v,k))},del(k){return this.run('readwrite',s=>s.delete(k))},keys(){return this.run('readonly',s=>s.getAllKeys())}};
const TYPE=n=>n.endsWith('.webp')?'image/webp':'text/plain';
async function net(n){let er;for(let i=0;i<3;i++){try{const r=await fetch('assets/'+n);if(!r.ok)throw Error(r.status);return await r.arrayBuffer()}catch(e){er=e;if(!navigator.onLine)break;await new Promise(r=>setTimeout(r,400*(i+1)))}}throw er}
async function grab(n){const v=FILES[n]?.[1];try{const c=await DB.get(n);if(c&&c.v===v&&c.b?.byteLength)return new Blob([c.b],{type:TYPE(n)})}catch(e){}const b=await net(n);DB.put(n,{v,b}).catch(()=>{});return new Blob([b],{type:TYPE(n)})}
// Brings everything that is still missing. up(bytes done, bytes in total)
const OFF={list:()=>Object.keys(FILES).filter(n=>FILES[n][2]!==(PHONE?2:1)),
  async missing(){const h=new Set(await DB.keys()),L=[];for(const n of this.list()){if(!h.has(n)){L.push(n);continue}const c=await DB.get(n+'').catch(()=>null);if(!c||c.v!==FILES[n][1])L.push(n)}return L},
  async all(up){const L=this.list(),T_=L.reduce((a,n)=>a+FILES[n][0],0),M=await this.missing();let d=T_-M.reduce((a,n)=>a+FILES[n][0],0);up(d,T_);try{navigator.storage?.persist?.()}catch(e){}const one=async()=>{for(let n;n=M.pop();){await DB.put(n,{v:FILES[n][1],b:await net(n)});d+=FILES[n][0];up(d,T_)}};await Promise.all([one(),one(),one()]);for(const k of await DB.keys())if(!FILES[k])DB.del(k).catch(()=>{})}};
const pkGet=async(n,f)=>{const k=pkOf(n);if(!k)return null;PK[k]??=grab(own('pk_'+k,'.json')).then(b=>b.text()).then(JSON.parse).catch(e=>{delete PK[k];throw e});return(await PK[k])[f]};
const pkFree=k=>{delete PK[k]};
const getJ=async n=>{const p=await pkGet(n,n+'.json');return JSON.parse(p||await(await grab(n+'.json')).text())};
async function getG(n){
  const h=await getJ(n),raw=await pkGet(n,n+'.txt')||await(await grab(n+'.txt')).text(),bin=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
  const buf=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();load.tick();
  const TY={'<u2':Uint16Array,'|i1':Int8Array,'|u1':Uint8Array,'<u4':Uint32Array},A=k=>{const b=h.b[k];return b&&new TY[b[1]](buf,b[0],b[2])};
  const g=new T.BufferGeometry(),q=A('p'),P=new Float32Array(q.length);for(let i=0;i<q.length;i++)P[i]=h.lo[i%3]+(h.hi[i%3]-h.lo[i%3])*q[i]/65535;
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(A('n'),3,true));g.setAttribute('uv',new T.BufferAttribute(A('u'),2,true));
  if(h.b.j){const w=A('w');for(let i=0;i<w.length;i+=4){let m=i;for(let q=1;q<4;q++)if(w[i+q]>w[m])m=i+q;w[m]+=255-w[i]-w[i+1]-w[i+2]-w[i+3]}/* weights must add up to one, or points jump away from the body */g.setAttribute('skinIndex',new T.BufferAttribute(A('j'),4));g.setAttribute('skinWeight',new T.BufferAttribute(A('w'),4,true))}
  for(const k in h.b)if(k.startsWith('x_'))g.setAttribute('a_'+k.slice(2),new T.BufferAttribute(A(k),h.b[k][2]/h.n,true));
  g.setIndex(new T.BufferAttribute(A('i'),1));g.computeBoundingSphere();return g}
const TL=new T.TextureLoader();
const getT=async(n,srgb,rep)=>{const d=await pkGet(n,n+'.webp'),url=URL.createObjectURL(d?new Blob([Uint8Array.from(atob(d),c=>c.charCodeAt(0))],{type:'image/webp'}):await grab(own(n,'.webp')));return new Promise((ok,no)=>TL.load(url,t=>{URL.revokeObjectURL(url);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;try{ren.initTexture(t)}catch(e){}/* sent to the graphics chip now, behind the loading screen, and not in the middle of a blow */load.tick();ok(t)},undefined,no))};
// Molten rock: the blue channel of the sheet stores how hot each spot is
const NOISE=`float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*vn(p);p=p*2.03+vec3(7.1,3.7,1.9);a*=.5;}return r;}
vec3 fire(float x){x=clamp(x,0.,1.4);return vec3(1.,.17,.012)*smoothstep(.02,.45,x)*x*2.2+vec3(1.,.48,.10)*pow(max(x-.42,0.),1.5)*7.+vec3(1.,.85,.5)*pow(max(x-.82,0.),2.)*10.;}`;
function moltenMat(col,orm,nor,heat,o={}){
  const m=new T.MeshStandardMaterial({map:col,normalMap:nor,roughnessMap:orm,aoMap:orm,metalness:0,roughness:1,envMapIntensity:.7,...o.p});m.userData.u={uH:heat,uTime:U.time,...(o.u||{})};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;'+(o.vh||'')).replace('#include <project_vertex>',(o.v||'')+'\n#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uH,uTime;varying vec3 vWp;'+NOISE+(o.fh||'')).replace('#include <emissivemap_fragment>',`float ht=texture2D(roughnessMap,vRoughnessMapUv).b;float fl=.72+.5*vn(vWp*1.7+vec3(0,-uTime*.35,uTime*.1));float hx=ht*fl*uH;${o.f||''}totalEmissiveRadiance+=fire(hx)*${o.gain||'1.5'};`);if(o.det)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    {float dd=smoothstep(14.,3.,vViewPosition.z);if(dd>0.){vec3 g=vWp*7.;float a0=vn(g)+.5*vn(g*2.7)+.3*vn(g*6.3);vec2 e=vec2(.09,0.);vec3 gr=vec3(vn(g+e.xyy)+.5*vn((g+e.xyy)*2.7)+.3*vn((g+e.xyy)*6.3),vn(g+e.yxy)+.5*vn((g+e.yxy)*2.7)+.3*vn((g+e.yxy)*6.3),vn(g+e.yyx)+.5*vn((g+e.yyx)*2.7)+.3*vn((g+e.yyx)*6.3))-a0;gr=(viewMatrix*vec4(gr,0.)).xyz;normal=normalize(normal-(gr-normal*dot(gr,normal))*2.6*dd);diffuseColor.rgb*=mix(1.,.45+.8*smoothstep(.45,1.25,a0),dd);}}`)};
  m.customProgramCacheKey=()=>'molten'+(o.key||'')+(o.det?'d':'');return m}
const metalMat=(col,orm,nor,p={},fx)=>{const m=new T.MeshStandardMaterial({map:col,normalMap:nor,roughnessMap:orm,metalnessMap:orm,aoMap:orm,roughness:1,metalness:1,envMapIntensity:1.25,...p});if(fx)skinFx(m,fx);return m};
// Cracks that burn under the skin: their mask lives in the blue channel of the surface sheet
function emberFx(m){m.defines={...m.defines,EMBER:1};const o=m.onBeforeCompile;m.onBeforeCompile=s=>{o.call(m,s);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat em=texture2D(roughnessMap,vRoughnessMapUv).b;totalEmissiveRadiance+=mix(vec3(1.,.16,.01),vec3(1.,.62,.18),em)*em*uE*(1.9+.7*sin(uTime*2.1+vRp.y*6.)+.3*sin(uTime*5.3+vRp.x*11.));')}}
// Glow of the gems, hit flash and the burning away used by the finishing moves
function skinFx(m,f){const old=m.onBeforeCompile;m.onBeforeCompile=s=>{old?.call(m,s);if(m.defines?.HAIR)hairFx(s);Object.assign(s.uniforms,{uE:f.eye,uTime:U.time,uD:f.dis,uDC:f.disC,uGC:f.glow,uHit:f.hit});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n#ifdef GLOWA\nattribute float a_glow;\n#endif\nvarying float vg;varying vec3 vRp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvg=0.;\n#ifdef GLOWA\nvg=a_glow;\n#endif\nvRp=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vg;varying vec3 vRp;uniform float uE,uTime,uD,uHit;uniform vec3 uDC,uGC;'+NOISE).replace('#include <emissivemap_fragment>','\n#ifdef GLOWM\ntotalEmissiveRadiance+=diffuseColor.rgb*vg*uE*(2.7+.6*sin(uTime*7.));\n#else\ntotalEmissiveRadiance+=uGC*vg*uE*(2.6+.5*sin(uTime*7.)+.3*sin(uTime*17.));\n#endif\ntotalEmissiveRadiance+=uDC*uHit;if(uD>0.){float dn=fb(vRp*7.)*.75+vRp.y*.16;float e=dn-uD*1.05;if(e<0.)discard;totalEmissiveRadiance+=uDC*6.*smoothstep(.09,.0,e)*step(.001,uD);diffuseColor.rgb*=smoothstep(.0,.28,e);}')};m.customProgramCacheKey=()=>'fx'+(m.defines?.GLOWA?1:0)+(m.defines?.HAIR?'h':'')+(m.defines?.SKIN?'s':'')+(m.alphaTest||0)}
// Hair drawn strand by strand on wide locks: ragged edges, loose tips and a highlight that runs across the fibres
function hairFx(s){s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 a_h;varying vec4 vh;').replace('#include <begin_vertex>','#include <begin_vertex>\nvh=a_h;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vh;float hN=.5,hX=0.;').replace('#include <map_fragment>',`#include <map_fragment>
  if(vh.x>.25&&vh.x<.45){vec3 q=vRp*vec3(620.,430.,620.);q.y+=vh.z*3.;float w=1.-smoothstep(.5,1.6,length(fwidth(q)));float c=mix(.62,vn(q)*.7+vn(q*2.1+7.)*.3,w);hN=c;if(c<.30+.30*vh.z+(1.-vh.y)*.42)discard;diffuseColor.rgb*=.30+.75*vh.z+.5*(c-.5);}
  else if(vh.x>.25){bool cap=vh.x<.65;float id=vh.w*61.;float n=vh.x>.9?15.:7.;float x=cap?(vRp.z*430.+abs(vRp.x)*60.):vh.y*n+id*7.;hX=x;float v=cap?abs(vRp.x)*9.:vh.z*7.;float w=1.-smoothstep(.35,1.1,fwidth(x));
    float a=vn(vec3(x,v,id)),b=vn(vec3(x*2.6,v*1.4,id+9.));hN=mix(.5,a*.62+b*.38,w);diffuseColor.rgb*=.42+1.12*hN;
    if(!cap){float e=abs(vh.y-.5)*2.;float cut=smoothstep(.30,1.02,e)*.78+smoothstep(.55,1.,vh.z)*.62-.06;float c=vn(vec3(x*1.15,vh.z*3.2,id+3.));if(mix(.5+(.5-e)*.4,c,max(w,.25))<cut)discard;}}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  if(vh.x>.45){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 g=vec2(dFdx(hX),dFdy(hX));vec3 r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);vec3 gr=(r1*g.x+r2*g.y)*sign(dt);float gl=length(gr);if(gl>1e-6)normal=normalize(normal+gr/gl*(hN-.5)*1.5);}`)}
function canvasTex(w,h,f,srgb){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);f(d.data,w,h);x.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
const fromHeight=(w,h,H,k)=>canvasTex(w,h,d=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=(H((x+1)%w,y)-H((x+w-1)%w,y))*k,b=(H(x,(y+1)%h)-H(x,(y+h-1)%h))*k,l=1/Math.hypot(a,b,1),i=(y*w+x)*4;d[i]=(-a*l*.5+.5)*255;d[i+1]=(b*l*.5+.5)*255;d[i+2]=(l*.5+.5)*255;d[i+3]=255}});
