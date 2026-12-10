// Store config: the 3C retail chain case. Real fixture models from the design files (GLB),
// two procedural ones drawn from the order dimensions, and three store sizes built from the same modules.
import * as THREE from 'three';
import { GLTFLoader } from './vendor/three/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/three/meshopt_decoder.module.js';
export { LAYOUTS, TYPE_OF } from './store3d-layouts.js';

export const DEFAULT = 's';
export const ROOM = { h: 2.7, t: 0.1 };
// Which instance carries the numbered hotspot of each fixture type.
export const HOTSPOT_OF = { glass_display: 'g1', mesh_storage: 'm1', powered_ws: 'p1', work_bar: 'b1', cashier: 'c1', shelf: 's1', wall_cabinet: 'wc2' };

// Exploded view: each named part group moves off in the order it would come apart.
// [label, offset in the fixture's own metres (x right, y up, z front), step, axes whose sign comes from the group's _n/_p suffix]
export const EXPLODE = {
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
export function partGroup(name) {
  const g = (name || '').split('~')[0];
  const m = g.match(/^(.*?)_([np]+)$/);
  return m ? { key: m[1], signs: m[2] } : { key: g, signs: '' };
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
let box, named;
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


export async function build(ctx) {
  ({ box, named } = ctx);
  const { M, stage, status, labels } = ctx;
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
  return proto;
}
