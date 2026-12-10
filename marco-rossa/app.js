// Страница рассылки «Аппарат Марко Росса» (09.12.2026): 3D-примерочная на первом экране, демо-показ, галерея, форма заявки.
// 3D-часть взята из примерочная_3d/template.html (модель, материалы, блёстки, картинки-наклейки, экспорт PNG).
import * as THREE from 'three';
import { OrbitControls } from './lib/OrbitControls.js';
import { DecalGeometry } from './lib/DecalGeometry.js';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

// Ключ Web3Forms для отправки заявок на почту лаборатории. Пока пусто — форма честно предлагает написать технику.
const FORM_KEY = '';

const COLORS = [['red','Красный','красная','#C8162A'],['pink','Розовый','розовая','#E64E9C'],['purple','Фиолетовый','фиолетовая','#7A3CC4'],
  ['blue','Синий','синяя','#1A47C8'],['lightblue','Голубой','голубая','#3FB2EA'],['green','Зелёный','зелёная','#22A048'],
  ['yellow','Жёлтый','жёлтая','#F2C21A'],['clear','Прозрачный','прозрачная','#E4F1F4']];
const RAINBOW = ['#C8162A','#F08A1C','#F2C21A','#22A048','#3FB2EA','#1A47C8','#7A3CC4','#E64E9C'];
const PAWS = [['silver','Серебряные','серебряные','#D3D8DD'],['gold','Золотые','золотые','#E2B04A'],['purple','Фиолетовые','фиолетовые','#8C55D6'],
  ['blue','Синие','синие','#3A6BE0'],['pink','Розовые','розовые','#E862AE']];
const HEROES = Array.from({ length:54 }, (_, i) => i + 1);
const FIRST = [18, 3, 7, 12, 25, 31, 40];        // заметные картинки в первом ряду
const MASK = { lo:[-40, -33], size:[82, 70] };
const PRESETS = {                                 // наборы с фото галереи (стороны — как у пациента)
  two:  { mode:'2', cR:'yellow', cL:'red', glitter:true, paw:'silver', heroL:0, heroR:0 },
  blue: { mode:'1', c1:'blue', glitter:true, paw:'blue', heroL:0, heroR:0 },
  pink: { mode:'1', c1:'pink', glitter:true, paw:'silver', heroL:0, heroR:0 },
  red:  { mode:'1', c1:'red', glitter:true, paw:'gold', heroL:0, heroR:0 },
};
const START = () => ({ paw:'silver', mode:'2', c1:'blue', cL:'pink', cR:'blue', glitter:true, heroL:18, heroR:0, sideC:'R', sideP:'L' });   // как последний кадр ролика на первом экране
let st = START();
let userDesign = false;                            // посетитель сам что-то выбрал (результат демо-показа не считается)
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const col = k => COLORS.find(c => c[0] === k), paw = k => PAWS.find(c => c[0] === k);
const num = n => String(n).padStart(2, '0');
const ball = h => `background:radial-gradient(circle at 35% 30%, color-mix(in srgb, ${h} 55%, white), ${h} 55%, color-mix(in srgb, ${h} 55%, black))`;
function toast(m){ const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2200); }

// ---------- панель выбора ----------
$('#swBase').innerHTML = COLORS.map(([k, n, , h]) => `<button type="button" data-k="${k}" aria-label="${n}"><i class="${k === 'clear' ? 'clear' : ''}" style="${ball(h)}"></i>${n}</button>`).join('');
$('#swPaw').innerHTML = PAWS.map(([k, n, , h]) => `<button type="button" data-k="${k}" aria-label="Лапки: ${n}"><i style="${ball(h)}"></i>${n}</button>`).join('');
const picBtn = (n, lazy = true) => n ? `<button type="button" data-h="${n}" aria-label="Картинка № ${n}"><img src="h/${num(n)}.webp" alt=""${lazy ? ' loading="lazy"' : ''}></button>` : `<button type="button" data-h="0">Без рисунка</button>`;
$('#picsFirst').innerHTML = picBtn(0) + FIRST.map(n => picBtn(n, false)).join('');
$('#picsAll').innerHTML = HEROES.filter(n => !FIRST.includes(n)).map(picBtn).join('');

function choose(fn){ stopDemo(); userDesign = true; fn(); render(); }
$('#mode').onclick = e => { const b = e.target.closest('button'); if (b) choose(() => {
  if (b.dataset.m === '2' && st.mode !== '2'){ const c = st.mode === '1' ? st.c1 : 'blue'; st.cL = st.cR = c; }
  if (b.dataset.m === '1' && st.mode === '2') st.c1 = st.sideC === 'L' ? st.cL : st.cR;
  st.mode = b.dataset.m; }); };
$('#sideC').onclick = e => { const b = e.target.closest('button'); if (b){ st.sideC = b.dataset.s; render(); } };
$('#swBase').onclick = e => { const b = e.target.closest('button'); if (b) choose(() => {
  if (st.mode === 'r') st.mode = '1';
  if (st.mode === '2') st['c' + st.sideC] = b.dataset.k; else st.c1 = b.dataset.k; }); };
$('#glit').onclick = e => { const b = e.target.closest('button'); if (b) choose(() => st.glitter = b.dataset.g === '1'); };
$('#swPaw').onclick = e => { const b = e.target.closest('button'); if (b) choose(() => st.paw = b.dataset.k); };
$('#sideP').onclick = e => { const b = e.target.closest('button'); if (b){ st.sideP = b.dataset.s; render(); } };
const onPic = e => { const b = e.target.closest('button'); if (b) choose(() => { const n = +b.dataset.h; for (const s of st.sideP) st['hero' + s] = n; }); };
$('#picsFirst').onclick = onPic; $('#picsAll').onclick = onPic;
$('#morePics').onclick = () => { const a = $('#picsAll'), open = a.hidden; a.hidden = !open; $('#morePics').setAttribute('aria-expanded', open);
  $('#morePics').textContent = open ? 'Свернуть картинки' : 'Все картинки'; };
$('#reset').onclick = () => { stopDemo(); st = START(); userDesign = false; render(); toast('Вернули исходный вариант'); };

const heroTxt = n => n ? `№ ${n}` : 'без рисунка';
function lines(){
  let base = st.mode === 'r' ? 'радуга' : st.mode === '2' ? `правая половинка ${col(st.cR)[2]}, левая ${col(st.cL)[2]}` : col(st.c1)[1].toLowerCase();
  const pics = st.heroL === st.heroR ? (st.heroL ? `№ ${st.heroL} на обеих половинках` : 'без рисунка') : `правая ${heroTxt(st.heroR)}, левая ${heroTxt(st.heroL)}`;
  return [['Базис', base], ['Блёстки', st.glitter ? 'есть' : 'нет'], ['Картинки', pics], ['Лапки', paw(st.paw)[2]]];
}
const designText = () => 'Аппарат Марко Росса\n' + lines().map(([a, b]) => `${a}: ${b}`).join('\n');
async function copy(text){ try { await navigator.clipboard.writeText(text); return true; } catch(e){ return false; } }
$('#copy').onclick = async () => toast(await copy(designText()) ? 'Описание скопировано' : 'Не удалось скопировать');
$('#save').onclick = () => {
  if (!ready){ toast('Модель ещё загружается'); return; }
  exportCanvas().toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'Марко_Росса_дизайн.png'; a.click(); });
};

function render(){
  $$('#mode button').forEach(b => b.classList.toggle('on', b.dataset.m === st.mode));
  $('#sideC').hidden = st.mode !== '2';
  $$('#sideC button').forEach(b => b.classList.toggle('on', b.dataset.s === st.sideC));
  const cur = st.mode === '2' ? st['c' + st.sideC] : st.mode === '1' ? st.c1 : null;
  $$('#swBase button').forEach(b => b.classList.toggle('on', b.dataset.k === cur));
  $('#rbNote').hidden = st.mode !== 'r';
  $$('#glit button').forEach(b => b.classList.toggle('on', (b.dataset.g === '1') === st.glitter));
  $$('#swPaw button').forEach(b => b.classList.toggle('on', b.dataset.k === st.paw));
  $$('#sideP button').forEach(b => b.classList.toggle('on', b.dataset.s === st.sideP));
  const curP = st.sideP === 'LR' ? (st.heroL === st.heroR ? st.heroL : -1) : st['hero' + st.sideP];
  $$('.pics button').forEach(b => b.classList.toggle('on', +b.dataset.h === curP));
  renderDesign();
  if (ready) apply3D();
}

// ---------- 3D ----------
const view = $('#view');
let renderer, scene, camera, controls, ready = false, baseL, baseR, glitterPts, center = new THREE.Vector3(), radius = 60;
const matModel = new THREE.MeshStandardMaterial({ color:0xEADCC2, roughness:.82, metalness:0, envMapIntensity:.55, side:THREE.DoubleSide });
const maskTex = new THREE.TextureLoader().load('m/mask.png'); maskTex.generateMipmaps = false; maskTex.minFilter = THREE.LinearFilter;
matModel.precision = 'highp';
matModel.onBeforeCompile = sh => {
  sh.uniforms.uMask = { value:maskTex }; sh.uniforms.uMaskBox = { value:new THREE.Vector4(MASK.lo[0], MASK.lo[1], MASK.size[0], MASK.size[1]) };
  sh.vertexShader = 'varying vec2 vMk;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMk = position.xy;');
  sh.fragmentShader = 'uniform sampler2D uMask; uniform vec4 uMaskBox; varying vec2 vMk;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>',
    '#include <clipping_planes_fragment>\n if (texture2D(uMask, (vMk - uMaskBox.xy) / uMaskBox.zw).r < .5) discard;');
};
const matScrew = new THREE.MeshStandardMaterial({ color:0xC9CFD5, roughness:.24, metalness:1, envMapIntensity:1.1 });
const matPaw = new THREE.MeshStandardMaterial({ color:0xC9CFD5, roughness:.26, metalness:1, envMapIntensity:1.15 });
const rbU = { uRainbow:{ value:0 }, uTime:{ value:0 } };
const rbCols = RAINBOW.map(h => new THREE.Color(h));
const glslPal = `vec3 rbPal(float t){ t = fract(t) * ${RAINBOW.length}.; int i = int(floor(t)); float f = smoothstep(0., 1., fract(t)); vec3 a, b;
  ${rbCols.map((c, i) => { const d = rbCols[(i + 1) % rbCols.length]; return `if (i == ${i}){ a = vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)}); b = vec3(${d.r.toFixed(4)}, ${d.g.toFixed(4)}, ${d.b.toFixed(4)}); }`; }).join('\n  ')}
  return mix(a, b, f); }`;
function acrylic(){
  const m = new THREE.MeshPhysicalMaterial({ color:0x1A47C8, roughness:.12, metalness:0, clearcoat:1, clearcoatRoughness:.04, transparent:true, opacity:.96, envMapIntensity:.9, specularIntensity:.8 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, rbU);
    sh.vertexShader = 'varying vec3 vRbPos;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRbPos = position;');
    sh.fragmentShader = 'uniform float uRainbow; uniform float uTime; varying vec3 vRbPos;\n' + glslPal + '\n' + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n vec3 rbC = rbPal(vRbPos.x * .028 + vRbPos.y * .02 - uTime * .07); if (uRainbow > .5) diffuseColor.rgb = rbC;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (uRainbow > .5) totalEmissiveRadiance = rbC * .18;');
  };
  return m;
}
const matL = acrylic(), matR = acrylic();
const glitterMat = new THREE.ShaderMaterial({
  transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
  uniforms:{ uTime:{ value:0 }, uScale:{ value:1 }, uAlpha:{ value:0 } },
  vertexShader:`attribute vec3 aCol; attribute float aSeed; attribute vec3 aNorm; uniform float uTime; uniform float uScale;
    varying vec3 vCol; varying float vB;
    void main(){ vec4 mv = modelViewMatrix * vec4(position + aNorm * .03, 1.);
      vec3 n = normalize(normalMatrix * aNorm); vec3 vd = normalize(-mv.xyz);
      float facing = clamp(dot(n, vd), 0., 1.);
      float tw = .5 + .5 * sin(uTime * (1.5 + aSeed * 2.5) + aSeed * 40.);
      vB = pow(tw, 6.) * (.6 + 1.1 * pow(facing, 3.)) + .16 * facing; vCol = aCol;
      gl_PointSize = (1.3 + 2.6 * aSeed * aSeed) * uScale * (180. / -mv.z); gl_Position = projectionMatrix * mv; }`,
  fragmentShader:`uniform float uAlpha; varying vec3 vCol; varying float vB;
    void main(){ vec2 p = gl_PointCoord - .5; float d = length(p);
      float star = max(0., 1. - d * 2.2) + max(0., .9 - abs(p.x) * 14.) * max(0., .5 - abs(p.y)) + max(0., .9 - abs(p.y) * 14.) * max(0., .5 - abs(p.x));
      if (star <= .01) discard; gl_FragColor = vec4(vCol * vB * star * uAlpha, 1.); }`
});
function makeGlitter(meshes, count){
  const pos = [], nor = [], colr = [], seed = [], pal = [[1,1,1],[1,.92,.6],[.75,.95,1],[1,.75,.95],[.8,1,.8]];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (const m of meshes){
    const g = m.geometry, P = g.attributes.position, I = g.index, nt = I.count / 3, areas = new Float32Array(nt); let tot = 0;
    for (let t = 0; t < nt; t++){ a.fromBufferAttribute(P, I.getX(t*3)); b.fromBufferAttribute(P, I.getX(t*3+1)); c.fromBufferAttribute(P, I.getX(t*3+2));
      tot += b.sub(a).cross(c.sub(a)).length() / 2; areas[t] = tot; }
    for (let k = 0; k < count; k++){
      const r = Math.random() * tot; let lo = 0, hi = nt - 1; while (lo < hi){ const mid = (lo + hi) >> 1; if (areas[mid] < r) lo = mid + 1; else hi = mid; }
      a.fromBufferAttribute(P, I.getX(lo*3)); b.fromBufferAttribute(P, I.getX(lo*3+1)); c.fromBufferAttribute(P, I.getX(lo*3+2));
      let u = Math.random(), v = Math.random(); if (u + v > 1){ u = 1 - u; v = 1 - v; }
      const p = a.clone().add(b.clone().sub(a).multiplyScalar(u)).add(c.clone().sub(a).multiplyScalar(v));
      n.copy(b).sub(a).cross(c.clone().sub(a)).normalize();
      pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); colr.push(...pal[(Math.random() * pal.length) | 0]); seed.push(Math.random());
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aNorm', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aCol', new THREE.Float32BufferAttribute(colr, 3)); g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
  return new THREE.Points(g, glitterMat);
}
const texCache = {}, texLoader = new THREE.TextureLoader();
const heroTex = n => texCache[n] ||= new Promise(r => texLoader.load(`h/${num(n)}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; r(t); }));
const decals = { L:null, R:null }, spot = {}, tokens = { L:0, R:0 }, shown = { L:-1, R:-1 };
async function updateDecal(side){
  const n = st['hero' + side], mesh = side === 'L' ? baseL : baseR;
  if (!mesh || shown[side] === n) return; shown[side] = n;
  const my = ++tokens[side];
  if (decals[side]){ root.remove(decals[side]); decals[side].geometry.dispose(); decals[side] = null; }
  if (!n) return;
  const tex = await heroTex(n); if (my !== tokens[side]) return;
  const asp = tex.image.width / tex.image.height, S = 8.2, { p, nrm } = spot[side];
  const size = new THREE.Vector3(asp >= 1 ? S : S * asp, asp >= 1 ? S / asp : S, 6);
  const o = new THREE.Object3D(); o.position.copy(p); o.lookAt(p.clone().add(nrm));
  const d = new THREE.Mesh(new DecalGeometry(mesh, p, o.rotation, size), new THREE.MeshPhysicalMaterial({ map:tex, transparent:true, alphaTest:.05, depthWrite:false,
    polygonOffset:true, polygonOffsetFactor:-4, roughness:.2, clearcoat:1, clearcoatRoughness:.06, envMapIntensity:.6, opacity: reduce ? 1 : 0 }));
  d.renderOrder = 2; decals[side] = d; root.add(d);
}
// плавные переходы: цвет базиса, блёстки и картинка меняются мягко, без вспышек
const target = { L:new THREE.Color(), R:new THREE.Color(), glit:0 };
function apply3D(){
  matPaw.color.set(paw(st.paw)[3]);
  rbU.uRainbow.value = st.mode === 'r' ? 1 : 0;
  for (const [s, m] of [['L', matL], ['R', matR]]){
    const k = st.mode === '2' ? st['c' + s] : st.c1;
    target[s].set(col(k)[3]);
    m.opacity = st.mode !== 'r' && k === 'clear' ? .45 : .96; m.roughness = k === 'clear' ? .05 : .12; m.userData.k = k;
    if (reduce) m.color.copy(target[s]);
  }
  target.glit = st.glitter ? 1 : 0; if (reduce) glitterMat.uniforms.uAlpha.value = target.glit;
  updateDecal('L'); updateDecal('R');
}
const root = new THREE.Group();
async function loadMesh(name, onp){
  const res = await fetch(`m/${name}.bin`); if (!res.ok) throw new Error('mesh ' + name);
  const buf = await res.arrayBuffer(); onp();
  const dv = new DataView(buf), nv = dv.getUint32(0, true), nf = dv.getUint32(4, true);
  const h = new Float32Array(buf, 8, 6), q = new Uint16Array(buf, 32, nv * 3), pos = new Float32Array(nv * 3);
  for (let i = 0; i < nv * 3; i += 3){ pos[i] = h[0] + q[i] * h[3]; pos[i+1] = h[1] + q[i+1] * h[4]; pos[i+2] = h[2] + q[i+2] * h[5]; }
  const off = 32 + nv * 6, idx = new Uint32Array(buf.slice(off, off + nf * 12));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.computeVertexNormals(); return g;
}
const camDist = () => radius * 3.0 * Math.max(1, 1.05 / Math.max(.3, camera.aspect));
function resize(){
  if (!renderer) return;
  const r = view.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
  if (ready){ const off = camera.position.clone().sub(controls.target); off.setLength(camDist()); camera.position.copy(controls.target).add(off); controls.update(); }
  glitterMat.uniforms.uScale.value = r.height / 600 * Math.min(2, devicePixelRatio);
}
async function init(){
  $('#fail').hidden = true;
  try {
    if (!renderer){
      renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true, preserveDrawingBuffer:true });
      renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
      view.prepend(renderer.domElement);
      scene = new THREE.Scene();
      scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), .04).texture;
      camera = new THREE.PerspectiveCamera(30, 1, 1, 2000);
      controls = new OrbitControls(camera, renderer.domElement);
      renderer.domElement.style.touchAction = 'pan-y';   // листание страницы пальцем не блокируется моделью
      controls.enableDamping = true; controls.dampingFactor = .08; controls.enablePan = false; controls.enableZoom = false; controls.rotateSpeed = .8;
      controls.minPolarAngle = Math.PI / 2 - .6; controls.maxPolarAngle = Math.PI / 2 + .6; controls.minAzimuthAngle = -1; controls.maxAzimuthAngle = 1;
      controls.addEventListener('start', stopDemo);
      const key = new THREE.DirectionalLight(0xffffff, 1.6), fill = new THREE.DirectionalLight(0xdfeaff, .6);
      scene.add(key, fill, new THREE.HemisphereLight(0xffffff, 0x2a2622, .55), root);
      scene.userData.lights = [key, fill];
      new ResizeObserver(resize).observe(view);
    }
    const names = ['baseL', 'baseR', 'screw', 'paws', 'model']; let done = 0;
    const [gR, gL, gS, gP, gM] = await Promise.all(names.map(n => loadMesh(n, () => { $('#bar').style.width = (++done / names.length * 100) + '%'; })));
    root.clear();
    const model = new THREE.Mesh(gM, matModel);
    baseL = new THREE.Mesh(gL, matL); baseR = new THREE.Mesh(gR, matR); baseL.renderOrder = baseR.renderOrder = 1;
    root.add(model, new THREE.Mesh(gS, matScrew), new THREE.Mesh(gP, matPaw), baseL, baseR);
    glitterPts = makeGlitter([baseL, baseR], 2800); glitterPts.renderOrder = 3; root.add(glitterPts);
    for (const [s, m, g] of [['L', baseL, gL], ['R', baseR, gR]]){
      g.computeBoundingBox(); const bb = g.boundingBox, c = bb.getCenter(new THREE.Vector3());
      const hit = new THREE.Raycaster(new THREE.Vector3(c.x, c.y - 1.2, bb.max.z + 30), new THREE.Vector3(0, 0, -1)).intersectObject(m)[0];
      const nrm = hit ? hit.face.normal.clone().normalize() : new THREE.Vector3(0, 0, 1); if (nrm.z < 0) nrm.negate();
      spot[s] = { p: hit ? hit.point : c, nrm };
    }
    const box = new THREE.Box3().setFromObject(baseL).union(new THREE.Box3().setFromObject(baseR));
    center = box.getCenter(new THREE.Vector3()); center.z += 2;
    radius = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere()).radius;
    const [key, fill] = scene.userData.lights;
    key.position.set(center.x - 60, center.y + 40, center.z + 120); fill.position.set(center.x + 80, center.y - 60, center.z + 40);
    resize();
    camera.position.set(center.x, center.y, center.z + camDist()); camera.up.set(0, 1, 0); controls.target.copy(center); controls.update();  // один ракурс, камера сама не движется
    shown.L = shown.R = -1; ready = true;
    apply3D(); matL.color.copy(target.L); matR.color.copy(target.R); glitterMat.uniforms.uAlpha.value = target.glit;
    renderer.setAnimationLoop(tick);
    view.classList.add('ready'); window.__ready = true;
    // демо-показ теперь на первом экране роликом (img/hero_demo.webp), здесь модель сразу ждёт выбора посетителя
  } catch(err){
    console.warn('3D:', err); ready = false;
    $('#fail').hidden = false; $('#panel').hidden = true;
  }
}
$('#retry').onclick = () => { $('#panel').hidden = false; init(); };
const clock = new THREE.Clock();
function tick(){ step(Math.min(.05, clock.getDelta()), clock.elapsedTime); }
// запись ролика для первого экрана (rec.js): время идёт по кадрам, а не по часам
window.__rec = { start(){ renderer.setAnimationLoop(null); stopDemo(); demoState = 'done'; }, set(o){ Object.assign(st, o); render(); },
  pre: n => heroTex(n), step(dt, t){ step(dt, t); } };
function step(dt, t){
  const k = reduce ? 1 : 1 - Math.pow(.004, dt);   // ~0.8 с на переход
  if (!reduce){ glitterMat.uniforms.uTime.value = t; rbU.uTime.value = t; }
  matL.color.lerp(target.L, k); matR.color.lerp(target.R, k);
  for (const m of [matL, matR]) if (st.mode === 'r') m.emissive.setRGB(0, 0, 0); else m.emissive.copy(m.color).multiplyScalar(m.userData.k === 'clear' ? .04 : .16);
  const g = glitterMat.uniforms.uAlpha; g.value += (target.glit - g.value) * k; if (glitterPts) glitterPts.visible = g.value > .01;
  for (const s of ['L', 'R']) if (decals[s]){ const m = decals[s].material; m.opacity += (1 - m.opacity) * k; }
  controls.update(); renderer.render(scene, camera);
}

// ---------- демо-показ: один раз, пока модель видна; любое действие посетителя его отменяет ----------
const DEMO = [
  [1000, () => { st.c1 = 'pink'; }],
  [2000, () => { st.mode = '2'; st.cL = 'pink'; st.cR = 'blue'; st.sideC = 'R'; }],
  [3000, () => { st.glitter = true; }],
  [4000, () => { st.heroL = 18; st.sideP = 'L'; }],
];
let demoTimers = [], demoState = 'idle';   // idle → armed → running → done
function stopDemo(){ demoTimers.forEach(clearTimeout); demoTimers = []; if (demoState !== 'idle') demoState = 'done'; }
function runDemo(){
  if (demoState !== 'armed') return; demoState = 'running';
  if (reduce){ DEMO.forEach(([, f]) => f()); render(); demoState = 'done'; return; }   // без анимации — сразу итоговый вариант
  demoTimers = DEMO.map(([ms, f], i) => setTimeout(() => { f(); render(); if (i === DEMO.length - 1) demoState = 'done'; }, ms));
}
function armDemo(){
  if (demoState !== 'idle' || userDesign) return; demoState = 'armed';
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting){ io.disconnect(); runDemo(); } }, { threshold:.5 });
  io.observe(view);
}
// первый экран: ролик с настоящей модели играет один раз, когда попадает в кадр; при сокращении движения — сразу итоговый кадр
{ const im = $('#heroImg'); if (reduce) im.src = im.dataset.final;
  else new IntersectionObserver((es, io) => { if (es[0].isIntersecting){ io.disconnect(); const a = new Image(); a.onload = () => { im.src = a.src; }; a.src = im.dataset.anim; } }, { threshold:.4 }).observe(im); }
for (const ev of ['pointerdown', 'wheel', 'keydown']) $('#tryon').addEventListener(ev, () => { if (demoState === 'running' || demoState === 'armed') stopDemo(); }, { passive:true });

function exportCanvas(){
  const src = renderer.domElement, W = 1200, H = Math.round(W * src.height / src.width), L = lines(), F = 190 + 46 * L.length;
  const c = document.createElement('canvas'); c.width = W; c.height = H + F; const x = c.getContext('2d');
  const gr = x.createRadialGradient(W/2, H*.38, 10, W/2, H*.45, W*.75); gr.addColorStop(0, '#2A3238'); gr.addColorStop(.55, '#151A1E'); gr.addColorStop(1, '#0B0D0F');
  x.fillStyle = gr; x.fillRect(0, 0, W, H + F); x.drawImage(src, 0, 0, W, H);
  let y = H + 40; x.fillStyle = '#FFFFFF'; x.font = '600 42px Manrope, Arial'; x.fillText('Аппарат Марко Росса', 70, y += 30); y += 24;
  for (const [a, b] of L){ y += 46; x.fillStyle = '#9FB3BD'; x.font = '500 28px Manrope, Arial'; x.fillText(a, 70, y); x.fillStyle = '#FFFFFF'; x.font = '600 30px Manrope, Arial'; x.fillText(b, 260, y); }
  x.fillStyle = '#6E8794'; x.font = '500 22px Manrope, Arial'; x.fillText('PANINSKIY Digital Lab', 70, H + F - 36);
  return c;
}

// ---------- галерея ----------
$$('[data-preset]').forEach(a => a.onclick = e => { e.preventDefault(); stopDemo(); userDesign = true; Object.assign(st, PRESETS[a.dataset.preset], { sideC:'R', sideP:'LR' }); render();
  $('#tryon').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block:'start' }); toast('Дизайн из галереи — на модели'); });
$('#gal').onclick = e => { const b = e.target.closest('.tile'); if (!b) return; $('#lbImg').src = b.dataset.big; $('#lbImg').alt = b.querySelector('img').alt; $('#lb').hidden = false; $('#lbX').focus(); };
const closeLb = () => { $('#lb').hidden = true; };
$('#lb').onclick = e => { if (e.target.id === 'lb' || e.target.id === 'lbX') closeLb(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#lb').hidden) closeLb(); });
$('#gal').addEventListener('scroll', () => { const g = $('#gal'), w = g.firstElementChild.offsetWidth + 12; $('#count').textContent = `${Math.min(4, Math.round(g.scrollLeft / w) + 1)} / 4`; }, { passive:true });

// ---------- заявка ----------
const TOPICS = { order:['заказ аппарата', 'Оставить заявку'], price:['стоимость', 'Запросить стоимость'] };
let topic = 'order', attach = true;
function setTopic(t){ topic = t; $('#topicT').textContent = TOPICS[t][0]; $('#submit').textContent = TOPICS[t][1];
  $$('#topicSeg button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); }
$$('[data-topic]').forEach(a => a.addEventListener('click', () => setTopic(a.dataset.topic)));
$('#topicSeg').onclick = e => { const b = e.target.closest('button'); if (b) setTopic(b.dataset.t); };
function renderDesign(){
  const d = $('#design');
  if (!userDesign){ d.innerHTML = `<div class="ttl">Дизайн не выбран</div><p>Можно оставить заявку без него или <a href="#tryon">подобрать в примерочной</a>.</p>`; return; }
  d.innerHTML = `<label class="ttl"><input type="checkbox" id="att" ${attach ? 'checked' : ''}> Приложить выбранный дизайн</label><p>${lines().map(([a, b]) => `${a}: ${b}`).join(' · ')}</p>`;
  $('#att').onchange = e => { attach = e.target.checked; };
}
function status(kind, html){ const s = $('#status'); s.className = 'status ' + kind; s.innerHTML = html; s.hidden = false; }
$('#form').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, name = f.name.value.trim(), phone = f.phone.value.trim(), comment = f.comment.value.trim();
  if (!name || !phone){ status('err', 'Укажите имя и телефон.'); (name ? f.phone : f.name).focus(); return; }
  const text = [`Тема: ${TOPICS[topic][0]}`, `Имя: ${name}`, `Телефон: ${phone}`, comment && `Комментарий: ${comment}`,
    userDesign && attach ? '\n' + designText() : 'Дизайн: не выбран'].filter(Boolean).join('\n');
  if (!FORM_KEY){   // отправка на почту ещё не подключена — не делаем вид, что заявка ушла
    const ok = await copy(text);
    status('info', `Онлайн-отправка заявок пока не подключена. ${ok ? 'Текст заявки скопирован — ' : ''}отправьте его технику: <a href="https://t.me/Hodjiro" target="_blank" rel="noopener">Telegram @Hodjiro</a>.`);
    return;
  }
  const btn = $('#submit'), label = btn.textContent; btn.disabled = true; btn.textContent = 'Отправляем…';
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method:'POST', headers:{ 'Content-Type':'application/json', Accept:'application/json' },
      body: JSON.stringify({ access_key:FORM_KEY, subject:`Заявка с сайта: ${TOPICS[topic][0]} (Марко Росса)`, from_name:'paninskiy-lab.ru', message:text }) });
    const j = await r.json(); if (!r.ok || !j.success) throw new Error(j.message || r.status);
    status('ok', 'Заявка отправлена. Мы свяжемся с вами.'); f.reset(); setTopic(topic);
  } catch(err){
    status('err', 'Не удалось отправить заявку. Попробуйте ещё раз или напишите технику: <a href="https://t.me/Hodjiro" target="_blank" rel="noopener">Telegram @Hodjiro</a>.');
  } finally { btn.disabled = false; btn.textContent = label; }
};

setTopic('order'); render();
if (!window.WebGLRenderingContext){ $('#fail').hidden = false; $('#panel').hidden = true; } else init();
