// Первый экран: цифровая модель и работы плавно перетекают одна в другую (решение Карины 28.12.2026, вариант «скан»).
// Данные собирает первый_экран/скан/на_главную.py. Если 3D в браузере не работает, показываем фото.
const BASE='hero/',cv=document.getElementById('scan'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
try{
const T=await import('./three.module.min.js'),R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});R.setClearColor(0x060809,1);
const [DATA,BIN]=await Promise.all([fetch(BASE+'scan.json').then(r=>r.json()),fetch(BASE+'scan.bin').then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()})]);
const u8=a=>new Uint8Array(BIN,a[0],a[1]),u16=a=>new Uint16Array(BIN,a[0],a[1]/2),un=a=>Float32Array.from(u16(a),v=>v/65535*2.4-1.2);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,40),G=new T.Group();sc.add(G);


// Одна мягкая волна: перед ней прежняя работа, в ней поток точек, за ней следующая работа
const AX=0,c3=AX?'p.y':'p.x',PER=7,WAVE=5,N5=DATA.length,SUM=PER*N5;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*x*(x*(x*6-15)+10)};
const geo=o=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(un(o.v),3));g.setIndex(new T.BufferAttribute(u16(o.f),1));g.computeVertexNormals();return g};
const load=s=>new Promise(r=>{const i=new Image;i.onload=()=>{const t=new T.Texture(i);t.needsUpdate=true;t.anisotropy=8;r(t)};i.src=BASE+s});
const CUT='if(p.z<mix(-.40,-.26,smoothstep(.30,.85,abs(p.x))))discard;';
// I — волна появления, O — волна ухода; band: насколько видна форма и сколько в ней света
const BAND=`uniform float I,O;float vis(float s){return smoothstep(.28,.88,I-s)*(1.-smoothstep(-.12,.42,O-s));}float hot(float s){return max(1.-smoothstep(.45,1.35,I-s),smoothstep(-.55,.25,O-s));}`;
const glow=new T.Mesh(new T.PlaneGeometry(9,9),new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){float d=length(v*vec2(1.,1.25));gl_FragColor=vec4(.05,.3,.38,exp(-d*d*26.)*.42);}'}));glow.position.z=-1.8;glow.renderOrder=-1;sc.add(glow);
const LN=AX?'abs(fract(p.y*44.)-.5)*2.':'abs(fract(ZZ*22.)-.5)*2.',LW=AX?'fwidth(p.y*44.)*2.':'fwidth(ZZ*22.)*2.4';
const mats=[];const J=DATA[0],ju={I:{value:9},O:{value:-9}};mats[0]=ju;
const jv='varying vec3 n,w,p;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);w=-q.xyz;gl_Position=projectionMatrix*q;}',jg=geo(J.mesh);
const pre=new T.Mesh(jg,new T.ShaderMaterial({uniforms:ju,side:T.DoubleSide,colorWrite:false,vertexShader:jv,fragmentShader:`varying vec3 n,w,p;${BAND}void main(){${CUT}if(vis(${c3})<.01)discard;gl_FragColor=vec4(1.);}`}));pre.renderOrder=1;
const jaw=new T.Mesh(jg,new T.ShaderMaterial({uniforms:ju,side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:jv,fragmentShader:`varying vec3 n,w,p;${BAND}void main(){${CUT}float a=vis(${c3});if(a<.01)discard;vec3 N=normalize(n),V=normalize(w);if(dot(N,V)<0.)N=-N;vec3 l=normalize(vec3(-.45,.75,.6));float k=max(dot(N,l),0.),k2=max(dot(N,normalize(vec3(.8,-.1,.35))),0.),f=pow(1.-max(dot(N,V),0.),2.6),s=pow(max(dot(N,normalize(l+V)),0.),46.);
vec3 c=vec3(.80,.77,.72)*(k*.82+.07)+vec3(.10,.42,.5)*k2*.55+vec3(.34,.86,.95)*f*.5+s*.32;float h=hot(${c3});float ln=smoothstep(1.-${LW.replace(/ZZ/g,'p.z')},1.,${LN.replace(/ZZ/g,'p.z')});c=mix(c,vec3(.03,.13,.16)+vec3(.25,.8,.9)*(ln*${AX?'.8':'.35'}+f*.7+k*.18),h*.92);gl_FragColor=vec4(c,a);}`}));jaw.renderOrder=2;G.add(pre,jaw);
const wire=new T.LineSegments(new T.WireframeGeometry(geo(J.wire)),new T.ShaderMaterial({uniforms:ju,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;${BAND}void main(){${CUT}float s=${c3},i=I-s,o=O-s;float a=smoothstep(.0,.4,i)*(1.-smoothstep(.55,1.15,i))+smoothstep(-.6,-.05,o)*(1.-smoothstep(.05,.45,o));if(a<.01)discard;gl_FragColor=vec4(.3,.85,.95,a*${AX?'.12':'.3'});}`}));wire.renderOrder=3;G.add(wire);
const obj=[[pre,jaw,wire]];
for(let i=1;i<N5;i++){const o=DATA[i],[a,b]=await Promise.all([load(o.img),load(o.d)]);const u={m:{value:a},d:{value:b},I:{value:9},O:{value:-9}};mats[i]=u;
const m=new T.Mesh(new T.PlaneGeometry(o.w,o.h,150,100),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:false,vertexShader:'uniform sampler2D d;varying vec2 v;varying vec3 p;void main(){v=uv;p=position;p.z=texture2D(d,uv).r*.42-.16;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
fragmentShader:`uniform sampler2D m,d;varying vec2 v;varying vec3 p;${BAND}void main(){vec4 t=texture2D(m,v);float a=vis(${c3})*t.a;if(a<.005)discard;float z=texture2D(d,v).r,h=hot(${c3}),l=dot(t.rgb,vec3(.3,.59,.11));float ln=smoothstep(1.-${LW.replace(/ZZ/g,'z')},1.,${LN.replace(/ZZ/g,'z')});
vec3 g=vec3(.02,.10,.13)+vec3(.22,.76,.86)*(ln*.62+l*.42);gl_FragColor=vec4(mix(t.rgb,g,h*.92),a);}`}));m.renderOrder=4;G.add(m);obj[i]=[m]}
// точки: рядом стоящие переходят в рядом стоящие, поэтому рисунок перетекает, а не разлетается
const N=innerWidth<=640?9000:15000,CO=innerWidth<=640?90:120,PC=N/CO;
const P=DATA.map(o=>{const p=un(o.p),c=u8(o.c),A=AX,B=1-AX,id=Array.from({length:N},(_,i)=>i).sort((a,b)=>p[a*3+A]-p[b*3+A]);const P=new Float32Array(N*3),C=new Float32Array(N*3);for(let k=0;k<CO;k++){id.slice(k*PC,(k+1)*PC).sort((a,b)=>p[a*3+B]-p[b*3+B]).forEach((s,j)=>{const q=(k*PC+j)*3;for(let e=0;e<3;e++){P[q+e]=p[s*3+e];C[q+e]=c[s*3+e]/255}})}return{p:P,c:C}});
let sd=7;const rnd=new Float32Array(N*4);for(let i=0;i<N*4;i++){sd=(sd*16807)%2147483647;rnd[i]=sd/2147483647}
const S0=new Float32Array(N*3),C0=new Float32Array(N*3);for(let i=0;i<N;i++){for(let e=0;e<3;e++)S0[i*3+e]=P[0].p[i*3+e]*1.25+(rnd[i*4+e]-.5)*1.1;C0.set([.25,.75,.85],i*3)}
const pg=new T.BufferGeometry(),A=(n,a,s)=>pg.setAttribute(n,new T.BufferAttribute(a,s));A('position',S0.slice(),3);A('b',P[0].p.slice(),3);A('ca',C0.slice(),3);A('cb',P[0].c.slice(),3);A('r',rnd,4);
const pU={W:{value:-9},uT:{value:0},px:{value:1},F:{value:0}},sA=AX?'position.y':'position.x',sB=AX?'b.y':'b.x';
const pts=new T.Points(pg,new T.ShaderMaterial({uniforms:pU,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,vertexShader:`attribute vec3 b,ca,cb;attribute vec4 r;uniform float W,uT,px,F;varying vec3 c;varying float a;
void main(){float s0=mix(${sA},${sB},F),e=${sB}+.62+r.x*.16,st=min(s0-.08+r.x*.1,e-.35);float t=clamp((W-st)/(e-st),0.,1.);t=t*t*(3.-2.*t);float s=sin(t*3.14159);vec3 p=mix(position,b,t);
vec3 fl=vec3(sin(p.y*3.1+uT*.7),cos(p.x*2.7+uT*.6),sin((p.x+p.y)*2.3+uT*.5));p+=fl*s*.075+vec3(0.,0.,s*(.10+.16*r.y));p+=sin(uT*.9+r.yzw*30.)*(.003+F*(1.-t)*.03);
c=mix(mix(ca,vec3(.3,.85,.95),.55),mix(cb,vec3(.3,.85,.95),.55),t);float on=mix(smoothstep(-.35,.12,W-s0),smoothstep(0.,1.,uT*1.5-r.y*.7)*(.6+.4*t),F),off=1.-smoothstep(.45,1.05,W-${sB});a=on*off*(.42+.58*r.w);
vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=px*(1.1+r.z*1.5+s*.7)*6.4/-q.z;}`,
fragmentShader:'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);if(d>.5||a<.004)discard;gl_FragColor=vec4(c,a*smoothstep(.5,.1,d)*.8);}'}));pts.frustumCulled=false;pts.renderOrder=5;G.add(pts);
// мягкий свет волны вместо резкого луча
const beam=new T.Mesh(new T.PlaneGeometry(3.4,3.4),new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,uniforms:{o:{value:0}},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float o;varying vec2 v;void main(){float x=${AX?'v.y':'v.x'},y=${AX?'v.x':'v.y'},e=pow(max(0.,1.-abs(y)/1.65),1.8);gl_FragColor=vec4(.4,.92,1.,(exp(-abs(x)*150.)*.42+exp(-x*x*22.)*.085)*e*o);}`}));beam.renderOrder=6;G.add(beam);
let W=0,H=0;function size(){W=cv.clientWidth;H=cv.clientHeight;const mob=W<=1000&&matchMedia('(max-width:640px)').matches,d=Math.min(devicePixelRatio,2);R.setPixelRatio(d);R.setSize(W,H,false);pU.px.value=d*(mob?.72:Math.min(1,H/820));
const pad=mob?20:Math.max(48,(W-1344)/2+48),iw=W-2*pad,top=mob?92:80,want=mob?iw:Math.min(iw*.5,(H-top)*.84),cx=mob?W/2:W-pad-want/2,cy=mob?top+W*.42:top+(H-top)/2;
cam.aspect=W/H;cam.position.set(0,0,2.08*H/(want*2*Math.tan(13*Math.PI/180)));cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);cam.updateProjectionMatrix();if(still&&obj[4])draw(5.9)}
addEventListener('resize',size);size();
let key='';
function draw(t,mx=0,my=0){pU.uT.value=t;const cyc=Math.floor(t/SUM),q=t-cyc*SUM,i=Math.floor(q/PER),r=q-i*PER,first=!cyc&&!i,pv=(i+N5-1)%N5;
const K=(first?'s':pv)+'>'+i;if(K!=key){key=K;const a=pg.attributes;a.position.array.set(first?S0:P[pv].p);a.ca.array.set(first?C0:P[pv].c);a.b.array.set(P[i].p);a.cb.array.set(P[i].c);for(const n of['position','b','ca','cb'])a[n].needsUpdate=true}
const x=cl(r/WAVE),W=-1.35+3.75*(.55*ss(x)+.45*x*x*(3-2*x));pU.W.value=W;pU.F.value=first?1:0;pts.visible=r<WAVE;
obj.forEach((l,j)=>l.forEach(o=>o.visible=j==i||(j==pv&&!first&&r<WAVE)));mats[pv].I.value=9;mats[pv].O.value=W;mats[i].I.value=r<WAVE?W:9;mats[i].O.value=-9;
AX?beam.position.set(0,W-.2,.1):beam.position.set(W-.2,0,.1);beam.material.uniforms.o.value=ss((W+1.3)/.7)*ss((1.55-W)/.7);
const jw=i==0?(first?1:ss(r/WAVE)):i==1?1-ss(r/WAVE):0,ph=q/SUM*Math.PI*4;
G.rotation.y=.13*Math.sin(ph-.6)*(1+.8*jw)+mx*.1;G.rotation.x=-.34*jw+.035*Math.sin(ph*1.5)+my*.07;G.position.y=.012*Math.sin(ph*2);
R.render(sc,cam)}
let tm=0,last=0,on=true,mx=0,my=0,tx=0,ty=0;
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1}},{passive:true});
new IntersectionObserver(e=>{on=e[0].isIntersecting}).observe(cv); // вне экрана не рисуем
function loop(n){if(window.scanStop)return;const dt=Math.min(.05,(n-last)/1000||0);last=n;if(on){tm+=dt;mx+=(tx-mx)*.04;my+=(ty-my)*.04;draw(tm,mx,my)}requestAnimationFrame(loop)}
window.scanAt=t=>{window.scanStop=1;draw(t)};
if(still)draw(5.9);else requestAnimationFrame(loop);cv.classList.add('on');
}catch(e){console.warn('3D не запустилось',e);const i=new Image;i.src='img/w/8700.webp';i.alt='Циркониевые коронки на модели';i.className='fb';cv.replaceWith(i)}
