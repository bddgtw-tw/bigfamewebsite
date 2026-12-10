// 3D store diorama: the real fixture models from the 3C retail chain case,
// shown as a cut-away miniature. Loaded only after the visitor asks for it.
import * as THREE from 'three';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';
import { MeshoptDecoder } from './vendor/three/meshopt_decoder.module.js';
import { LAYOUTS, TYPE_OF } from './store3d-layouts.js';

const ROOM = { h: 2.7, t: 0.1 };
// Layouts (and the checks that keep fixtures inside the walls and apart) live in their own module.
// Every id used by any layout becomes one instance; it slides between sizes and shrinks away when unused.
const INSTANCES = [...new Set(Object.values(LAYOUTS).flatMap((L) => Object.keys(L.spots)))].map((id) => [id, TYPE_OF(id)]);

// Which instance carries the numbered hotspot of each fixture type.
const HOTSPOT_OF = { glass_display: 'g1', mesh_storage: 'm1', powered_ws: 'p1', work_bar: 'b1', cashier: 'c1', shelf: 's1', wall_cabinet: 'wc2' };

// Exploded view: each named part group moves off in the order it would come apart.
// [label, offset in the fixture's own metres (x right, y up, z front), step, axes whose sign comes from the group's _n/_p suffix]
const EXPLODE = {
  glass_display: {
    hood: ['玻璃罩 t8 mm', [0, 0.5, 0], 0], top: ['檯面', [0, 0.28, 0], 1], door: ['玻璃門', [0, 0, 0.38], 1],
    frame: ['門框', [0, 0, 0.2], 2], side: ['側板', [0.3, 0, 0], 2, 'x'], back: ['背板', [0, 0, -0.3], 2],
    shelf: ['層板', [0, 0.02, 0.1], 3], caster: ['腳輪', [0, -0.14, 0], 3], base: ['底板', null, 4],
  },
  mesh_storage: {
    top: ['頂板', [0, 0.3, 0], 0], door: ['鐵框網片門', [0, 0, 0.38], 1], side: ['側板', [0.22, 0, 0], 2, 'x'],
    back: ['背板', [0, 0, -0.28], 2], shelf: ['層板（兩片）', [0, 0, 0.14], 3], caster: ['腳輪', [0, -0.14, 0], 3], base: ['底板', null, 4],
  },
  powered_ws: {
    outlet: ['雙孔插座', [0, 0.36, -0.12], 0], chase: ['後方走線', [0, 0.18, -0.3], 0], top: ['檯面', [0, 0.18, 0], 1],
    door: ['網門', [0, 0, 0.38], 1], frame: ['門框', [0, 0, 0.2], 2], side: ['側板', [0.3, 0, 0], 2, 'x'],
    back: ['背板', [0, 0, -0.3], 2], caster: ['腳輪', [0, -0.14, 0], 3], base: ['底板', null, 4],
  },
  work_bar: {
    top: ['桌面', [0, 0.32, 0], 0], apronx: ['牙板', [0.2, 0.14, 0], 1, 'x'], apronz: ['', [0, 0.14, 0.2], 1, 'z'],
    leg: ['實木桌腳', [0.16, 0, 0.16], 2, 'xz'], strx: ['橫撐', [0.08, 0, 0], 3, 'x'], base: ['', null, 4],
  },
  cashier: {
    top: ['檯面', [0, 0.5, 0], 0], drawer: ['抽屜', [0, 0.26, 0.4], 1], outlet: ['插座', [0, 0.26, 0.22], 1],
    upper: ['上櫃', [0, 0.26, 0], 1], ext: ['延伸檯', [-0.4, 0, 0], 2], cement: ['木纖水泥板', [0, 0, -0.35], 2],
    cementx: ['', [0.3, 0, 0], 2, 'x'], shelf: ['層板', [0, 0, 0.3], 3], base: ['下櫃', null, 4],
  },
  shelf: {
    board: ['9 mm 合板層板', [0, 0, 0], 0], beam: ['橫樑', [0, 0, 0.16], 1, 'z'], post: ['t2.0 mm 鐵件立柱', [0.22, 0, 0.12], 2, 'xz'],
  },
  wall_cabinet: {
    led: ['LED 條燈', [0, 0.3, 0.1], 0], door: ['玻璃門', [0, 0, 0.42], 0], gshelf: ['玻璃層板', [0, 0, 0.22], 1],
    side: ['側框', [0.24, 0, 0], 2, 'x'], back: ['背板', [0, 0, -0.24], 2], frame: ['鐵框', null, 3],
  },
};
function partGroup(name) {
  const g = (name || '').split('~')[0];
  const m = g.match(/^(.*?)_([np]+)$/);
  return m ? { key: m[1], signs: m[2] } : { key: g, signs: '' };
}

const TOP = new URLSearchParams(location.search).has('top');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = window.matchMedia('(max-width: 760px)').matches;

// Part labels are written in Chinese above; the Japanese and English pages show these instead.
const LANG = (document.documentElement.lang || 'zh').slice(0, 2);
const PART_I18N = {
  ja: {
    '玻璃罩 t8 mm': 'ガラスケース t8 mm', '檯面': '天板', '玻璃門': 'ガラス扉', '門框': '扉枠', '側板': '側板', '背板': '背板',
    '層板': '棚板', '腳輪': 'キャスター', '底板': '底板', '頂板': '天板', '鐵框網片門': 'スチール枠メッシュ扉',
    '層板（兩片）': '棚板（2 枚）', '雙孔插座': '2 口コンセント', '後方走線': '背面配線', '網門': 'メッシュ扉',
    '桌面': '天板', '牙板': '幕板', '實木桌腳': '無垢材の脚', '橫撐': '貫', '抽屜': '引き出し', '插座': 'コンセント',
    '上櫃': '上部キャビネット', '延伸檯': '延長天板', '木纖水泥板': '木毛セメント板', '下櫃': '下部キャビネット',
    '9 mm 合板層板': '9 mm 合板棚板', '橫樑': '横梁', 't2.0 mm 鐵件立柱': 't2.0 mm スチール支柱',
    'LED 條燈': 'LED ライン照明', '玻璃層板': 'ガラス棚板', '側框': '側面フレーム', '鐵框': 'スチールフレーム',
  },
  en: {
    '玻璃罩 t8 mm': 't8 mm glass case', '檯面': 'Top', '玻璃門': 'Glass door', '門框': 'Door frame', '側板': 'Side panel', '背板': 'Back panel',
    '層板': 'Shelf', '腳輪': 'Casters', '底板': 'Base', '頂板': 'Top', '鐵框網片門': 'Steel-framed mesh door',
    '層板（兩片）': 'Shelves (2)', '雙孔插座': 'Twin outlet', '後方走線': 'Rear cable run', '網門': 'Mesh door',
    '桌面': 'Top', '牙板': 'Apron', '實木桌腳': 'Solid timber legs', '橫撐': 'Stretcher', '抽屜': 'Drawers', '插座': 'Outlets',
    '上櫃': 'Upper unit', '延伸檯': 'Extension top', '木纖水泥板': 'Wood-wool cement board', '下櫃': 'Base unit',
    '9 mm 合板層板': '9 mm plywood shelf', '橫樑': 'Beam', 't2.0 mm 鐵件立柱': 't2.0 mm steel post',
    'LED 條燈': 'LED strip', '玻璃層板': 'Glass shelf', '側框': 'Side frame', '鐵框': 'Steel frame',
  },
};
const tr = (t) => (PART_I18N[LANG] && PART_I18N[LANG][t]) || t;

/* ---------- materials ---------- */
function grainPatch(mat, kind) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNrm;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed,1.0)).xyz; vWNrm = normalize(mat3(modelMatrix) * objectNormal);');
    const noise = `
      float h31(vec3 p){ p = fract(p*0.3183099+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float vn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f);
        return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
    const body = kind === 'fine'
      ? `float g = vn(vec3(vWPos.x*60.0, vWPos.y*60.0, vWPos.z*60.0));
         diffuseColor.rgb *= 0.97 + 0.05 * g;`
      : kind === 'wood'
      ? `vec3 n = abs(vWNrm);
         float along = n.y > 0.6 ? vWPos.x : vWPos.y;
         float across = n.y > 0.6 ? vWPos.z : (n.x > n.z ? vWPos.z : vWPos.x);
         float g = vn(vec3(across*38.0, along*1.6, 0.0)) * 0.6 + vn(vec3(across*140.0, along*4.0, 3.0)) * 0.4;
         diffuseColor.rgb *= 0.9 + 0.16 * g;`
      : `float g = vn(vWPos*90.0)*0.55 + vn(vWPos*23.0)*0.45;
         diffuseColor.rgb *= 0.82 + 0.3 * g;`;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNrm;' + noise)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + body);
  };
  mat.customProgramCacheKey = () => 'grain-' + kind;
  return mat;
}

// One look: an architectural model (basswood, card, acrylic) with crisp drawn edges.
const M = {};
function std(o) { return new THREE.MeshStandardMaterial({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, ...o }); }
function makeMaterials() {
  M.pine = grainPatch(std({ color: 0xebdfc7, roughness: 0.9 }), 'fine');
  M.darkVeneer = std({ color: 0x6d6a64, roughness: 0.95 });
  M.cement = std({ color: 0xaba69c, roughness: 0.95 });
  M.steel = std({ color: 0x3a3937, roughness: 0.85 });
  M.nickel = std({ color: 0x9d9a94, roughness: 0.7 });
  M.rubber = std({ color: 0x3a3937, roughness: 0.9 });
  M.outlet = std({ color: 0xf4f2ec, roughness: 0.9 });
  M.glass = std({ color: 0xf3f6f4, roughness: 0.35, transparent: true, opacity: 0.34, depthWrite: false, envMapIntensity: 0.6 });
  M.led = std({ color: 0xf7f2e6, emissive: 0xfff1d6, emissiveIntensity: 0.5 });
  M.floor = std({ color: 0xf4f1ea, roughness: 0.95 });
  M.wall = std({ color: 0xece7dd, roughness: 0.95 });
  M.wallCap = std({ color: 0xd9d2c4, roughness: 0.95 });
  M.plinth = std({ color: 0xf8f6f1, roughness: 0.95 });
}
function materialKey(name) {
  const n = (name || '').toLowerCase();
  if (n.includes('glass')) return 'glass';
  if (n.includes('black stained')) return 'darkVeneer';
  if (n.includes('veneer') || n.includes('fir')) return 'pine';
  if (n.includes('cement')) return 'cement';
  if (n.includes('nickel')) return 'nickel';
  if (n.includes('caster') || n.includes('brush')) return 'rubber';
  if (n.includes('outlet')) return 'outlet';
  return 'steel'; // charcoal frames, powder-coated steel, coated steel
}

/* ---------- procedural fixtures (built from the order's dimensions) ---------- */
function box(w, h, d, key, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M[key]);
  m.userData.mkey = key;
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
function named(m, n) { m.name = n; return m; }
function buildShelf() {
  // W900 x D600 x H2400, black steel uprights, five 9 mm plywood shelves
  const g = new THREE.Group(), W = 0.9, D = 0.6, H = 2.4, p = 0.035;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.add(named(box(p, H, p, 'steel', sx * (W / 2 - p / 2), H / 2, sz * (D / 2 - p / 2)), `post_${sx < 0 ? 'n' : 'p'}${sz < 0 ? 'n' : 'p'}~steel`));
  }
  [0.12, 0.62, 1.12, 1.62, 2.12].forEach((y) => {
    g.add(named(box(W, 0.009, D, 'pine', 0, y + 0.03, 0), 'board~pine'));
    g.add(named(box(W, 0.03, 0.02, 'steel', 0, y + 0.015, D / 2 - 0.01), 'beam_p~steel'));
    g.add(named(box(W, 0.03, 0.02, 'steel', 0, y + 0.015, -D / 2 + 0.01), 'beam_n~steel'));
  });
  return g;
}
function buildWallCabinet() {
  // W800 x D250 x H2400, black frame, wood back, glass doors and shelves, LED strip on top
  const g = new THREE.Group(), W = 0.8, D = 0.25, H = 2.4, f = 0.03;
  g.add(named(box(W, H, 0.012, 'pine', 0, H / 2, -D / 2 + 0.006), 'back~pine'));
  for (const sx of [-1, 1]) g.add(named(box(f, H, D, 'steel', sx * (W / 2 - f / 2), H / 2, 0), `side_${sx < 0 ? 'n' : 'p'}~steel`));
  g.add(named(box(W, f, D, 'steel', 0, H - f / 2, 0), 'frame~steel'));
  g.add(named(box(W, 0.1, D, 'steel', 0, 0.05, 0), 'frame~steel'));
  [0.78, 1.58].forEach((y) => g.add(named(box(W, f, D, 'steel', 0, y, 0), 'frame~steel')));
  [0.4, 1.18, 1.98].forEach((y) => g.add(named(box(W - 2 * f, 0.008, D - 0.04, 'glass', 0, y, 0), 'gshelf~glass')));
  g.add(named(box(W - 0.1, 0.012, 0.02, 'led', 0, H - f - 0.01, 0.06), 'led~led'));
  g.add(named(box(f * 0.6, H - 0.1, f, 'steel', 0, H / 2 + 0.05, D / 2 - f / 2), 'door~steel'));
  const glass = named(box(W - 2 * f, H - 0.13, 0.008, 'glass', 0, H / 2 + 0.035, D / 2 - 0.004), 'door~glass');
  glass.castShadow = false; g.add(glass);
  return g;
}

/* ---------- room (unit boxes, resized for each store size) ---------- */
function buildRoom(scene) {
  const room = new THREE.Group();
  const floor = box(1, 0.12, 1, 'floor', 0, -0.06, 0);
  room.add(floor);
  const walls = [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0)].map((n) => {
    const mesh = box(1, ROOM.h, 1, 'wall', 0, ROOM.h / 2, 0);
    const cap = box(1, 0.012, 1, 'wallCap', 0, ROOM.h + 0.006, 0);
    const grp = new THREE.Group(); grp.add(mesh); grp.add(cap); room.add(grp);
    return { n, mesh: grp, wall: mesh, cap };
  });
  function setSize(w, d) {
    const t = ROOM.t;
    floor.scale.set(w + 2 * t, 1, d + 2 * t);
    walls.forEach(({ n, wall, cap, mesh }) => {
      const sx = n.x ? t : w + 2 * t, sz = n.x ? d : t;
      wall.scale.set(sx, 1, sz); cap.scale.set(sx, 1, sz);
      mesh.position.set(-n.x * (w / 2 + t / 2), 0, -n.z * (d / 2 + t / 2));
    });
  }
  scene.add(room);
  return { walls, room, setSize };
}

/* ---------- main ---------- */
export async function start(stage) {
  const canvasWrap = stage.querySelector('[data-s3d-canvas]');
  const status = stage.querySelector('[data-s3d-status]');
  const card = stage.querySelector('[data-s3d-card]');
  const layoutBtns = [...stage.querySelectorAll('[data-s3d-layout]')];
  const hotLayer = stage.querySelector('[data-s3d-hotspots]');
  const specs = document.querySelectorAll('[data-s3d-spec]');
  const labels = JSON.parse(stage.dataset.labels || '{}');

  // phone drawer handle and the tap-a-part hint (styled only on small screens)
  const grab = document.createElement('button');
  grab.type = 'button'; grab.className = 's3d-grab';
  grab.setAttribute('aria-label', labels.more || 'More');
  card.prepend(grab);
  const tapHint = document.createElement('p');
  tapHint.className = 's3d-taphint'; tapHint.textContent = labels.tapPart || '';
  card.querySelector('[data-s3d-explode]').after(tapHint);

  makeMaterials();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  canvasWrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;

  const camera = new THREE.PerspectiveCamera(small ? 34 : 28, 1, 0.1, 60);
  // overview camera, scaled to the size of the store on show
  const HOME0 = new THREE.Vector3(7.6, 6.9, 9.0);
  const HOME = { pos: HOME0.clone(), target: new THREE.Vector3(0, 0.55, 0) };
  // one camera distance for every size (framed for the biggest), so a small store really looks small
  const FRAME = Math.max(...Object.values(LAYOUTS).map((L) => Math.max(L.w / 4.8, L.d / 3.6))) * 0.9;
  function setHome() { HOME.pos.copy(HOME0).multiplyScalar(FRAME); if (TOP) HOME.pos.set(0, 30, 0.001); }
  setHome(LAYOUTS.s);
  camera.position.copy(HOME.pos);

  const hemi = new THREE.HemisphereLight(0xfffaf0, 0xb8ae9e, 1.35);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dd, 1.6);
  sun.position.set(4.5, 8.5, 5.5);
  sun.castShadow = true;
  const sm = small ? 1024 : 2048;
  sun.shadow.mapSize.set(sm, sm);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 34 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 7;
  scene.add(sun);

  const { walls, room, setSize } = buildRoom(scene);
  const roomSize = { w: LAYOUTS.s.w, d: LAYOUTS.s.d };
  setSize(roomSize.w, roomSize.d);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(HOME.target);
  controls.enableDamping = true; controls.dampingFactor = 0.045;
  controls.rotateSpeed = 0.42; controls.zoomSpeed = 0.6;
  controls.enablePan = false;
  controls.minDistance = 2.2; controls.maxDistance = 40;
  controls.minPolarAngle = 0.15; controls.maxPolarAngle = 1.36;
  controls.autoRotate = !reduceMotion; controls.autoRotateSpeed = 0.18;
  // ?top: a straight-down plan view (used to check the layouts)
  if (TOP) { controls.autoRotate = false; controls.minPolarAngle = 0; }

  // load the real fixture models
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await new Promise((res, rej) => loader.load(stage.dataset.model, res, (e) => {
    if (e.total) status.textContent = (labels.loading || 'Loading') + ' ' + Math.round((e.loaded / e.total) * 100) + '%';
  }, rej));
  const proto = {};
  gltf.scene.traverse((o) => {
    if (o.isMesh) { o.userData.mkey = materialKey(o.material.name); o.material = M[o.userData.mkey]; o.castShadow = o.userData.mkey !== 'glass'; o.receiveShadow = true; }
  });
  gltf.scene.children.forEach((c) => { proto[c.name] = c; });
  proto.shelf = buildShelf();
  proto.wall_cabinet = buildWallCabinet();

  const pieces = {};
  for (const [id, type] of INSTANCES) {
    const node = proto[type].clone(true);
    const holder = new THREE.Group();
    holder.add(node);
    holder.userData = { id, type };
    node.traverse((o) => { o.userData.holder = holder; });
    scene.add(holder);
    pieces[id] = holder;
  }

  // crisp drawn edges, like a laser-cut architectural model
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x2b2a27, transparent: true, opacity: 0.62 });
  const edgeCache = new Map();
  function addEdges(root) {
    root.traverse((o) => {
      if (!o.isMesh || o.userData.mkey === 'glass' || o.userData.mkey === 'led' || o.userData.edged) return;
      o.userData.edged = true;
      let eg = edgeCache.get(o.geometry);
      if (!eg) { eg = new THREE.EdgesGeometry(o.geometry, 35); edgeCache.set(o.geometry, eg); }
      if (eg.attributes.position.count > 6000) return; // dense wire mesh: drawn lines would turn it solid
      const l = new THREE.LineSegments(eg, edgeMat);
      l.raycast = () => {};
      o.add(l);
    });
  }

  // the display plinth a fixture steps onto when it is picked
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.04, 96), M.plinth);
  plinth.userData.mkey = 'plinth';
  plinth.position.y = 0.02; plinth.receiveShadow = true; plinth.visible = false;
  scene.add(plinth);
  addEdges(scene);

  // fading: everything except the picked fixture swaps to see-through copies of its material
  const ghost = {};
  Object.entries(M).forEach(([k, m]) => {
    const g = m.clone();
    g.onBeforeCompile = m.onBeforeCompile; g.customProgramCacheKey = m.customProgramCacheKey;
    g.transparent = true; g.depthWrite = false; g.userData.base = m.transparent ? m.opacity : 1;
    ghost[k] = g;
  });
  const ghostEdge = edgeMat.clone();
  let fadeAmt = 1;
  function setGhost(roots, on) {
    roots.forEach((root) => root.traverse((o) => {
      if (o.isLineSegments) o.material = on ? ghostEdge : edgeMat;
      else if (o.isMesh && o.userData.mkey && o !== plinth) {
        o.material = on ? ghost[o.userData.mkey] : M[o.userData.mkey];
        if (o.userData.cast === undefined) o.userData.cast = o.castShadow;
        o.castShadow = on ? false : o.userData.cast;
      }
    }));
  }
  function setFade(v) {
    fadeAmt = v;
    Object.values(ghost).forEach((g) => { g.opacity = g.userData.base * v; });
    ghostEdge.opacity = edgeMat.opacity * v;
  }

  // hotspot dots
  const dots = {};
  const order = [...specs].map((s) => s.dataset.s3dSpec);
  order.forEach((type, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 's3d-dot'; b.textContent = String(i + 1);
    const title = document.querySelector(`[data-s3d-spec="${type}"] h3`);
    b.setAttribute('aria-label', title ? title.lastChild.textContent.trim() : type);
    b.addEventListener('click', (ev) => { ev.stopPropagation(); focusType(type); });
    hotLayer.appendChild(b);
    dots[type] = b;
  });

  // moves: one at a time per fixture, so a new move replaces an unfinished one
  let current = 'line';
  let exploded = null;
  let isolated = null;
  const anim = [];
  function move(h, to, delay = 0, dur = 900, arc = 0.18) {
    for (let i = anim.length - 1; i >= 0; i--) if (anim[i].h === h) anim.splice(i, 1);
    const from = { x: h.position.x, y: h.position.y, z: h.position.z, r: h.rotation.y, s: h.scale.x };
    if (to.s === undefined) to.s = 1;
    if (reduceMotion) { h.position.set(to.x, to.y, to.z); h.rotation.y = to.r; h.scale.setScalar(to.s); return; }
    anim.push({ h, from, to, arc, t0: performance.now() + delay, dur });
  }
  function fadeTo(v, done) {
    for (let i = anim.length - 1; i >= 0; i--) if (anim[i].fade) anim.splice(i, 1);
    if (reduceMotion) { setFade(v); if (done) done(); return; }
    anim.push({ fade: true, from: fadeAmt, to: v, t0: performance.now(), dur: 450, done });
  }

  // store sizes: the room resizes, unused modules shrink away, the rest slide to their places
  const countEl = stage.querySelector('[data-s3d-count]');
  const holderOf = (id) => pieces[id];
  function spotOf(id) { const sp = LAYOUTS[current].spots[id]; return sp ? { x: sp[0], y: 0, z: sp[1], r: sp[2], s: 1 } : null; }
  function applyLayout(name, instant) {
    closeCard();
    current = name;
    const L = LAYOUTS[name];
    layoutBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.s3dLayout === name)));
    if (countEl) countEl.textContent = (labels.count || '{n}').replace('{n}', Object.keys(L.spots).length);
    setHome(L);
    if (instant || reduceMotion) { roomSize.w = L.w; roomSize.d = L.d; setSize(L.w, L.d); }
    else anim.push({ room: true, from: { ...roomSize }, to: { w: L.w, d: L.d }, t0: performance.now(), dur: 900 });
    Object.entries(pieces).forEach(([id, h], i) => {
      const to = spotOf(id) || { x: h.position.x, y: 0, z: h.position.z, r: h.rotation.y, s: 0.001 };
      if (instant) { h.position.set(to.x, 0, to.z); h.rotation.y = to.r; h.scale.setScalar(to.s); return; }
      move(h, to, i * 30);
    });
  }
  layoutBtns.forEach((b) => b.addEventListener('click', () => { applyLayout(b.dataset.s3dLayout); goHome(); }));

  // camera flights
  let flight = null;
  function flyTo(pos, target, dur = 1000) {
    flight = { p0: camera.position.clone(), t0c: controls.target.clone(), p1: pos, t1: target, start: performance.now(), dur: reduceMotion ? 1 : dur };
  }

  // back to the overview: pivot on the floor centre, keep the current viewing direction
  function goHome() {
    const dir = camera.position.clone().sub(controls.target).setY(0);
    if (dir.lengthSq() < 1e-4) dir.set(HOME.pos.x, 0, HOME.pos.z);
    dir.normalize();
    const flat = Math.hypot(HOME.pos.x - HOME.target.x, HOME.pos.z - HOME.target.z);
    const pos = HOME.target.clone().add(dir.multiplyScalar(flat)).setY(HOME.pos.y);
    flyTo(pos, HOME.target.clone());
  }
  applyLayout('s', true);

  // exploded view: named part groups come off in order, each with a label
  const tagLayer = document.createElement('div');
  tagLayer.className = 's3d-tags';
  hotLayer.after(tagLayer);
  let tags = [];
  function setExplode(holder, on) {
    const node = holder.children[0];
    const table = EXPLODE[holder.userData.type] || {};
    const parts = node.children.filter((m) => m.isMesh);
    const offs = parts.map((m) => {
      if (m.userData.home === undefined) m.userData.home = m.position.clone();
      const { key, signs } = partGroup(m.name);
      const e = table[key];
      m.userData.part = key;
      if (!e || !e[1]) return { v: new THREE.Vector3(), step: e ? e[2] : 0 };
      const v = new THREE.Vector3(...e[1]);
      (e[3] || '').split('').forEach((ax, k) => { if (signs[k] === 'n') v[ax] = -v[ax]; });
      return { v, step: e[2] };
    });
    // lift the whole spread so the lowest part stays on the plinth
    const lift = Math.max(0, -Math.min(0, ...offs.map((o) => o.v.y)));
    const maxStep = Math.max(...offs.map((o) => o.step));
    parts.forEach((m, k) => {
      const d = offs[k].v.clone(); d.y += lift;
      m.userData.from = m.position.clone();
      m.userData.to = on ? m.userData.home.clone().add(d) : m.userData.home.clone();
      // apart: outer parts first; together: inner parts first, like assembling it
      m.userData.delay = (on ? offs[k].step : maxStep - offs[k].step) * 110;
    });
    exploded = on ? holder : null;
    anim.push({ explodeNode: node, t0: performance.now(), dur: reduceMotion ? 1 : 650, span: (maxStep + 1) * 110 });
    // labels, one per named group
    tags.forEach((t) => t.el.remove()); tags = [];
    if (on) {
      const seen = new Set();
      parts.forEach((m) => {
        const e = table[m.userData.part];
        if (!e || !e[0] || seen.has(e[0])) return;
        seen.add(e[0]);
        const el = document.createElement('span');
        el.className = 's3d-tag'; el.textContent = tr(e[0]);
        tagLayer.appendChild(el);
        tags.push({ el, meshes: parts.filter((q) => table[q.userData.part] && table[q.userData.part][0] === e[0]), born: performance.now() + 650 + e[2] * 110 });
      });
    }
  }

  // pick a fixture: it steps out onto a plinth in the middle, everything else fades away
  const UP = new THREE.Vector3(0, 1, 0);
  function isolate(holder) {
    if (isolated === holder) return;
    if (isolated) release();
    isolated = holder;
    controls.autoRotate = false;
    setGhost([room, ...Object.values(pieces).filter((h) => h !== holder)], true);
    fadeTo(0);
    // turn its front three-quarters towards the viewer, size the plinth to its footprint
    const az = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
    const r = az - 0.5;
    const bb = new THREE.Box3().setFromObject(holder.children[0]);
    const sz = bb.getSize(new THREE.Vector3());
    const local = Math.abs(Math.sin(holder.rotation.y)) > 0.5 ? new THREE.Vector3(sz.z, sz.y, sz.x) : sz;
    move(holder, { x: 0, y: 0.04, z: 0, r }, 0, 950, 0.45);
    const rad = Math.hypot(local.x, local.z) / 2 + 0.12;
    plinth.visible = true; plinth.scale.set(0.01, 1, 0.01);
    anim.push({ plinthTo: rad, plinthFrom: 0.01, t0: performance.now() + 250, dur: 650 });
    // frame it from the same side, a little above, close enough to read the detail
    const c = new THREE.Vector3(0, 0.04 + local.y / 2, 0);
    const fit = Math.max(local.y, Math.hypot(local.x, local.z)) * 1.15;
    const dist = fit / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * (small ? 1.9 : 1.5);
    const dir = new THREE.Vector3(Math.sin(az), 0, Math.cos(az)).multiplyScalar(Math.cos(0.38)).add(UP.clone().multiplyScalar(Math.sin(0.38)));
    flyTo(c.clone().add(dir.multiplyScalar(dist)), c, 1100);
  }
  function release() {
    const h = isolated;
    if (!h) return;
    isolated = null;
    if (exploded) setExplode(exploded, false);
    move(h, spotOf(h.userData.id), 0, 850, 0.35);
    anim.push({ plinthTo: 0.01, plinthFrom: plinth.scale.x, t0: performance.now(), dur: 400, hideAfter: true });
    fadeTo(1, () => { if (!isolated) setGhost([room, ...Object.values(pieces)], false); });
  }

  // info card
  function focusType(type) {
    const holder = pieces[HOTSPOT_OF[type]];
    const spec = document.querySelector(`[data-s3d-spec="${type}"]`);
    if (!holder || !spec) return;
    isolate(holder);
    card.querySelector('[data-s3d-card-body]').innerHTML = spec.innerHTML;
    const ex = card.querySelector('[data-s3d-explode]');
    ex.hidden = false;
    ex.textContent = exploded === holder ? labels.assemble : labels.explode;
    card.classList.toggle('is-apart', exploded === holder);
    ex.onclick = () => {
      const on = exploded !== holder;
      setExplode(holder, on);
      ex.textContent = on ? labels.assemble : labels.explode;
      card.classList.toggle('is-apart', on);
      if (small) updatePeek();
      const STEP = small ? 1.6 : 1.4;
      // step back (or in again) so the spread parts stay in frame
      const t = controls.target.clone().setY(on ? controls.target.y + 0.25 : controls.target.y - 0.25);
      flyTo(t.clone().add(camera.position.clone().sub(controls.target).multiplyScalar(on ? STEP : 1 / STEP)), t, 800);
    };
    card.hidden = false;
    stage.classList.add('has-card');
    if (small) {
      // phones: the card starts as a low drawer showing the name, size and the take-apart button
      setDrawer(false);
      requestAnimationFrame(() => {
        updatePeek();
        const r = stage.getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) stage.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      });
    }
  }
  function closeCard() {
    release();
    setDrawer(false);
    card.classList.remove('is-apart');
    card.hidden = true; stage.classList.remove('has-card');
  }
  // phone drawer: tap the handle or the title to pull the full spec up, tap again to lower it
  // how much of the lowered drawer shows: down to the take-apart button, or the hint under it
  function updatePeek() {
    const last = card.classList.contains('is-apart') ? tapHint : card.querySelector('[data-s3d-explode]');
    card.style.setProperty('--peek', Math.ceil(last.offsetTop + last.offsetHeight + 16) + 'px');
    frame();
  }
  function setDrawer(open) {
    card.classList.toggle('is-open', open);
    grab.setAttribute('aria-expanded', String(open));
    if (!open) card.scrollTop = 0;
  }
  grab.addEventListener('click', () => setDrawer(!card.classList.contains('is-open')));
  card.addEventListener('click', (e) => { if (small && e.target.closest('.s3d-spec-title')) setDrawer(!card.classList.contains('is-open')); });
  card.addEventListener('transitionend', () => frame());
  card.querySelector('[data-s3d-close]').addEventListener('click', () => { closeCard(); goHome(); });
  stage.querySelector('[data-s3d-reset]').addEventListener('click', () => { closeCard(); flyTo(HOME.pos.clone(), HOME.target.clone()); });

  // click a fixture
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; controls.autoRotate = false; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const targets = isolated ? [isolated] : Object.values(pieces);
    const hits = ray.intersectObjects(targets, true);
    const hit = hits.find((h) => h.object.userData.mkey !== 'glass');
    if (hit && hit.object.userData.holder && !isolated) focusType(hit.object.userData.holder.userData.type);
    // phones show part names one at a time: tap a part of the spread to name it
    if (small && exploded && isolated) {
      const any = hits.find((h) => tags.some((t) => t.meshes.includes(h.object)));
      tags.forEach((t) => t.el.classList.remove('is-pick'));
      const t = any && tags.find((q) => q.meshes.includes(any.object));
      if (t) { t.el.classList.add('is-pick'); clearTimeout(t.timer); t.timer = setTimeout(() => t.el.classList.remove('is-pick'), 2600); }
    }
  });

  // sizing; while the card is open the picked fixture sits in the free part of the stage
  let shift = 0;
  function frame() {
    const w = canvasWrap.clientWidth, h = canvasWrap.clientHeight;
    camera.aspect = w / h;
    if (shift > 0.001) {
      const cardRect = card.getBoundingClientRect();
      const side = !small;
      const dx = side ? (cardRect.width + 16) / 2 * shift : 0;
      const dy = side ? 0 : (Math.max(0, canvasWrap.getBoundingClientRect().bottom - cardRect.top) / 2) * shift;
      camera.setViewOffset(w, h, dx, dy, w, h);
    } else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  function resize() {
    renderer.setSize(canvasWrap.clientWidth, canvasWrap.clientHeight, false);
    frame();
  }
  new ResizeObserver(resize).observe(canvasWrap);
  resize();

  // render loop, paused when off screen
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0.01 }).observe(stage);
  const tmp = new THREE.Vector3(), camDir = new THREE.Vector3(), tagBox = new THREE.Box3();
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  function tick(now) {
    requestAnimationFrame(tick);
    if (!visible) return;
    for (let i = anim.length - 1; i >= 0; i--) {
      const a = anim[i];
      const t = Math.min(1, Math.max(0, (now - a.t0) / (a.dur + (a.span || 0)))), k = ease(t);
      if (a.explodeNode) {
        a.explodeNode.children.forEach((m) => {
          if (!m.userData.to) return;
          const tt = Math.min(1, Math.max(0, (now - a.t0 - (m.userData.delay || 0)) / a.dur));
          m.position.lerpVectors(m.userData.from, m.userData.to, ease(tt));
        });
      } else if (a.room) {
        roomSize.w = a.from.w + (a.to.w - a.from.w) * k; roomSize.d = a.from.d + (a.to.d - a.from.d) * k;
        setSize(roomSize.w, roomSize.d);
      } else if (a.fade) {
        setFade(a.from + (a.to - a.from) * k);
      } else if (a.plinthTo !== undefined) {
        const v = a.plinthFrom + (a.plinthTo - a.plinthFrom) * k;
        plinth.scale.set(v, 1, v);
      } else {
        a.h.position.x = a.from.x + (a.to.x - a.from.x) * k;
        a.h.position.z = a.from.z + (a.to.z - a.from.z) * k;
        let dr = a.to.r - a.from.r; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
        a.h.rotation.y = a.from.r + dr * k;
        a.h.position.y = a.from.y + (a.to.y - a.from.y) * k + Math.sin(k * Math.PI) * a.arc;
        a.h.scale.setScalar(a.from.s + (a.to.s - a.from.s) * k);
      }
      if (t >= 1) {
        anim.splice(i, 1);
        if (a.hideAfter) plinth.visible = false;
        if (a.done) a.done();
      }
    }
    if (flight) {
      const t = Math.min(1, (now - flight.start) / flight.dur), k = ease(t);
      camera.position.lerpVectors(flight.p0, flight.p1, k);
      controls.target.lerpVectors(flight.t0c, flight.t1, k);
      if (t >= 1) flight = null;
    }
    // ease the view sideways while the card is open
    const want = isolated ? 1 : 0;
    if (Math.abs(shift - want) > 0.001) { shift += (want - shift) * 0.08; frame(); }
    controls.update();
    // dollhouse: hide the walls standing between the camera and the room
    camDir.copy(camera.position).sub(controls.target).setY(0).normalize();
    walls.forEach((w) => { w.mesh.visible = TOP || w.n.dot(camDir) > -0.15; });
    // once faded out, stop drawing what is not on show
    const shown = fadeAmt > 0.01;
    room.visible = shown;
    Object.values(pieces).forEach((h) => { h.visible = h === isolated || (shown && h.scale.x > 0.01); });
    renderer.render(scene, camera);
    // place hotspot dots and part labels
    const r = canvasWrap.getBoundingClientRect();
    tags.forEach((t) => {
      tagBox.makeEmpty();
      t.meshes.forEach((m) => tagBox.expandByObject(m));
      tagBox.getCenter(tmp).project(camera);
      t.el.style.transform = `translate(${((tmp.x + 1) / 2) * r.width}px, ${((1 - tmp.y) / 2) * r.height}px) translate(-50%, -50%)`;
      t.el.classList.toggle('is-on', now > t.born);
    });
    Object.entries(dots).forEach(([type, d]) => {
      const h = pieces[HOTSPOT_OF[type]];
      const b = new THREE.Box3().setFromObject(h);
      tmp.set((b.min.x + b.max.x) / 2, b.max.y + 0.12, (b.min.z + b.max.z) / 2).project(camera);
      const hidden = !h.visible || tmp.z > 1 || Math.abs(tmp.x) > 1.05 || Math.abs(tmp.y) > 1.05;
      d.style.transform = `translate(${((tmp.x + 1) / 2) * r.width}px, ${((1 - tmp.y) / 2) * r.height}px) translate(-50%, -50%)`;
      d.style.visibility = hidden ? 'hidden' : 'visible';
    });
  }
  requestAnimationFrame(tick);
  status.textContent = '';
  stage.classList.add('is-live');
  return { applyLayout, focusType };
}

/* ---------- lazy start ---------- */
function canWebGL() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
}
document.querySelectorAll('[data-s3d]').forEach((stage) => {
  const btn = stage.querySelector('[data-s3d-start]');
  const status = stage.querySelector('[data-s3d-status]');
  const labels = JSON.parse(stage.dataset.labels || '{}');
  if (!canWebGL()) { btn.hidden = true; status.textContent = labels.nowebgl || ''; return; }
  const go = () => {
    btn.hidden = true;
    status.textContent = labels.loading || 'Loading';
    start(stage).catch((err) => { console.error(err); status.textContent = labels.error || 'Error'; });
  };
  btn.addEventListener('click', go);
  if (new URLSearchParams(location.search).has('3d')) go();
});
