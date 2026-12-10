// Store config: the eyewear store case. Every fixture is drawn here from the 2016 woodwork drawings
// (detail drawings update 04, 2016.06.15; shelf drawings 2016.06.13); the floor plan follows the
// 2016.06.20 layout drawing. Shelf positions and the staggered boxes follow the finished-store photos.
import * as THREE from 'three';

export const ROOM = { h: 2.8, t: 0.1 };
export const DEFAULT = 'store';
export const HOME0 = [1.0, 5.6, 9.8];
export const AZIMUTH = 0.8;
export const FRAME = 1.12;
export const TARGET_Y = 0.9;

const R90 = Math.PI / 2;
const W = 4.325, D = 6.6, HW = W / 2, HD = D / 2;
// distance from the shop window, in metres, to a z coordinate (front of the store is +z)
const zf = (f) => HD - f;

/* ---------- layout (from the 2016.06.20 plan) ---------- */
const spots = {};
// four 900 mm wall bays on each side, starting 1.21 m in from the window
const BAY_Z = [0, 1, 2, 3].map((k) => zf(1.21 + 0.45 + 0.9 * k));
// lower boxes: one glass-top drawer box and two open boxes per bay, stepped up and down from bay to bay
const STACK = [[0.06, 0.3, 0.62], [0.16, 0.42, 0.72]];
['l', 'r'].forEach((side, si) => {
  const x = si ? HW - 0.15 : -HW + 0.15, r = si ? -R90 : R90;
  BAY_Z.forEach((z, k) => {
    const n = si * 4 + k + 1;
    const [y0, y1, y2] = STACK[(k + si) % 2];
    spots['pw' + n] = [x, z, r];
    spots['ob' + n + 'a'] = [x, z, r, y0];
    spots['ob' + n + 'b'] = [x, z, r, y1];
    spots['db' + n] = [x, z, r, y2];
  });
});
// two glass display tables down the middle, long side along the room
spots.gt1 = [0, zf(2.15), R90];
spots.gt2 = [0, zf(3.6), R90];
// counter at the back right, its working side towards the back of the shop
spots.ct1 = [HW - 0.99, zf(5.37), Math.PI];
// window display blocks
spots.wd1 = [-0.45, HD - 0.38, 0];

export const LAYOUTS = { store: { w: W, d: D, spots } };
export function TYPE_OF(id) {
  return { pw: 'pegwall', ob: 'open_box', db: 'drawer_box', gt: 'glass_table', ct: 'counter', wd: 'window_blocks' }[id.slice(0, 2)];
}
export const HOTSPOT_OF = { pegwall: 'pw2', drawer_box: 'db2', glass_table: 'gt1', counter: 'ct1' };
// the open boxes belong with the drawer boxes in the spec list
export const SPEC_OF = { open_box: 'drawer_box' };

// Exploded view: [label, offset in the fixture's own metres (x right, y up, z front), step, axes signed by _n/_p]
export const EXPLODE = {
  pegwall: {
    mirror: ['試戴圓鏡', [0, 0.3, 0.75], 0], shelf: ['18 mm 層板', [0, 0, 0.42], 1],
    plate: ['內嵌鐵板＋插銷', [0, -0.09, 0.42], 2], panelhi: ['', [0, 0.16, -0.08], 3],
    panel: ['t12 mm 樺木洞洞板', null, 3], panello: ['', [0, -0.16, -0.08], 3],
  },
  drawer_box: {
    glass: ['t5 mm 強化玻璃', [0, 0.3, 0], 0], drawer: ['展示抽屜', [0, 0.04, 0.4], 1],
    slide: ['平躺鋼珠滑軌', [0, 0, 0.2], 2], rail: ['', [0, 0.16, 0], 2],
    side: ['45° 對接外框', [0.22, 0, 0], 3, 'x'], back: ['', [0, 0, -0.2], 3], bottom: ['', null, 4],
  },
  open_box: {
    top: ['頂板', [0, 0.22, 0], 0], side: ['側板', [0.2, 0, 0], 1, 'x'], back: ['背板', [0, 0, -0.2], 1], bottom: ['', null, 2],
  },
  glass_table: {
    glass: ['t8 mm 強化玻璃', [0, 0.42, 0], 0], frame: ['45° 對接木框', [0, 0.26, 0], 1],
    tray: ['展示抽板', [0, 0.06, 0.46], 2], slide: ['平躺鋼珠滑軌', [0, 0.04, 0.26], 3],
    box: ['桌體 t18', null, 4], rail: ['20×40 方管', [0, -0.16, 0], 4],
    leg: ['φ30 圓管桌腳', [0.14, -0.1, 0.1], 5, 'xz'], foot: ['調整腳', [0.14, -0.26, 0.1], 6, 'xz'],
  },
  counter: {
    top: ['30 mm 檯面', [0, 0.4, 0], 0], door: ['雙門櫃門片', [0, 0, 0.36], 1], drawer: ['中央抽屜', [0, 0, 0.42], 1],
    fdrawer: ['公文抽屜（不同號碼的鎖）', [0, 0, 0.36], 1], side: ['側板', [0.34, 0, 0], 2, 'x'],
    back: ['正面飾板', [0, 0, -0.34], 2], shelf: ['層板', [0, 0, 0.22], 3], carcass: ['美耐板櫃體', null, 4],
  },
  window_blocks: {},
};

/* ---------- materials ---------- */
function pegTexture(cols, rows) {
  // a 100 mm hole grid drawn on the birch face
  const px = 96, c = document.createElement('canvas');
  c.width = cols * px; c.height = rows * px;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#7d6c55';
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    g.beginPath(); g.arc((i + 0.5) * px, (j + 0.5) * px, px * 0.05, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export function materials(M, std, grainPatch) {
  const birch = { color: 0xecdcbf, roughness: 0.85 };
  M.birch = grainPatch(std(birch), 'fine');
  M.peg10 = grainPatch(std({ ...birch, map: pegTexture(9, 10) }), 'fine');
  M.peg6 = grainPatch(std({ ...birch, map: pegTexture(9, 6) }), 'fine');
  M.shelfWhite = std({ color: 0xf6f4ef, roughness: 0.8 });
  M.laminate = std({ color: 0xf2f0ea, roughness: 0.9 });
  M.whiteSteel = std({ color: 0xeeece6, roughness: 0.6 });
  M.mirror = std({ color: 0xdfe6e6, roughness: 0.12, metalness: 0.35 });
}

/* ---------- fixtures, drawn from the woodwork drawings (mm → m) ---------- */
let box, named;
const T = 0.018; // board thickness used throughout (drawing note: 板材都調整成 t18.0)

// Pegboard wall bay: W900, t12 European birch ply panels H600 / H1000 / H600 with 3 mm reveals,
// holes on a 100 mm grid. Shelves W198 / W398 / W598 × D200 × t18 with a steel plate in a 3 mm groove
// and pins that drop into the holes; the try-on mirror sits on a W598 shelf.
const SHELVES = [
  [[0.398, -0.25, 1.15], [0.198, 0.25, 1.45], [0.598, 0.05, 1.85], [0.398, -0.15, 2.25]],
  [[0.598, -0.05, 1.05], [0.198, -0.25, 1.55], [0.398, 0.15, 1.55], [0.598, 0.05, 2.05]],
];
function buildPegwall(variant, withMirror) {
  const g = new THREE.Group(), Wd = 0.9, back = -0.15, t = 0.012, z = back + t / 2;
  const panels = [[0.3, 0.6, 'peg6', 'panello'], [0.903, 1.0, 'peg10', 'panel'], [1.906, 0.6, 'peg6', 'panelhi']];
  panels.forEach(([y, h, mat, part]) => g.add(named(box(Wd - 0.003, h, t, mat, 0, y + h / 2, z), part + '~birch')));
  const front = back + t;
  SHELVES[variant].forEach(([w, x, y], i) => {
    if (withMirror && i === 2) return;
    g.add(named(box(w, T, 0.2, 'shelfWhite', x, y, front + 0.1), 'shelf~white'));
    // the steel plate lives in the groove; seen only when the shelf comes apart
    g.add(named(box(w - 0.034, 0.012, 0.025, 'steel', x, y - 0.012, front + 0.0125), 'plate~steel'));
    const pins = Math.round((w + 0.002) / 0.1) - 1;
    for (let k = 0; k < pins; k++) {
      const px = x - (pins - 1) * 0.05 + k * 0.1;
      g.add(named(box(0.006, 0.006, 0.025, 'steel', px, y - 0.012, front - 0.0125), 'plate~steel'));
    }
  });
  if (withMirror) {
    const [w, x, y] = SHELVES[variant][2];
    g.add(named(box(w, T, 0.2, 'shelfWhite', x, y - 0.25, front + 0.1), 'shelf~white'));
    g.add(named(box(w - 0.034, 0.012, 0.025, 'steel', x, y - 0.262, front + 0.0125), 'plate~steel'));
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.008, 64), M.mirror);
    m.userData.mkey = 'mirror'; m.rotation.x = Math.PI / 2; m.rotation.z = 0;
    m.position.set(x, y - 0.25 + 0.009 + 0.2, front + 0.12); m.castShadow = true;
    g.add(named(m, 'mirror~mirror'));
    g.add(named(box(0.012, 0.2, 0.012, 'steel', x, y - 0.25 + 0.1, front + 0.11), 'mirror~steel'));
  }
  return g;
}

// Glass-top drawer box: W900 × D300 × H200, birch veneer, corners mitred at 45°, t5 tempered glass,
// display drawer on flat ball-bearing slides.
function buildDrawerBox() {
  const g = new THREE.Group(), Wd = 0.9, Dp = 0.3, H = 0.2, b = -Dp / 2;
  for (const s of [-1, 1]) g.add(named(box(T, H, Dp, 'birch', s * (Wd / 2 - T / 2), H / 2, 0), `side_${s < 0 ? 'n' : 'p'}~birch`));
  g.add(named(box(Wd - 2 * T, T, Dp, 'birch', 0, T / 2, 0), 'bottom~birch'));
  g.add(named(box(Wd - 2 * T, H - T, T, 'birch', 0, T + (H - T) / 2, b + T / 2), 'back~birch'));
  g.add(named(box(Wd - 2 * T, 0.041, T, 'birch', 0, H - 0.0205 - 0.008, Dp / 2 - T / 2), 'rail~birch'));
  const gl = named(box(0.878, 0.005, 0.278, 'glass', 0, H - 0.0055, 0), 'glass~glass'); gl.castShadow = false; g.add(gl);
  // drawer: front, tray floor and sides
  g.add(named(box(0.858, 0.115, T, 'birch', 0, 0.034 + 0.0575, Dp / 2 - T / 2), 'drawer~birch'));
  g.add(named(box(0.84, 0.012, 0.24, 'birch', 0, 0.044, 0.005), 'drawer~birch'));
  for (const s of [-1, 1]) g.add(named(box(0.012, 0.09, 0.24, 'birch', s * 0.414, 0.095, 0.005), 'drawer~birch'));
  for (const s of [-1, 1]) g.add(named(box(0.045, 0.008, 0.25, 'steel', s * 0.33, 0.032, 0.0), 'slide~steel'));
  return g;
}

// Open box: the same W900 × D300 × H200 shell with a solid top and an open front.
function buildOpenBox() {
  const g = new THREE.Group(), Wd = 0.9, Dp = 0.3, H = 0.2;
  for (const s of [-1, 1]) g.add(named(box(T, H, Dp, 'birch', s * (Wd / 2 - T / 2), H / 2, 0), `side_${s < 0 ? 'n' : 'p'}~birch`));
  g.add(named(box(Wd - 2 * T, T, Dp, 'birch', 0, T / 2, 0), 'bottom~birch'));
  g.add(named(box(Wd - 2 * T, T, Dp, 'birch', 0, H - T / 2, 0), 'top~birch'));
  g.add(named(box(Wd - 2 * T, H - 2 * T, T, 'birch', 0, H / 2, -Dp / 2 + T / 2), 'back~birch'));
  return g;
}

// Glass display table: W1260 × D600 × H750. Birch-veneer case 180 mm deep with a 40 mm frame mitred
// at 45°, t8 tempered glass, a display tray on flat ball-bearing slides, white powder-coated steel legs
// (φ30 round tube with 20×40 rectangular tube) and levelling feet.
function buildGlassTable() {
  const g = new THREE.Group(), L = 1.26, Dp = 0.6, H = 0.75, ch = 0.18, y0 = H - ch;
  // case
  for (const s of [-1, 1]) g.add(named(box(T, ch - 0.04, Dp, 'birch', s * (L / 2 - T / 2), y0 + (ch - 0.04) / 2, 0), 'box~birch'));
  for (const s of [-1, 1]) g.add(named(box(L - 2 * T, ch - 0.04, T, 'birch', 0, y0 + (ch - 0.04) / 2, s * (Dp / 2 - T / 2)), 'box~birch'));
  g.add(named(box(L - 2 * T, T, Dp - 2 * T, 'birch', 0, y0 + T / 2, 0), 'box~birch'));
  // top frame, four mitred pieces
  for (const s of [-1, 1]) g.add(named(box(L, 0.04, 0.04, 'birch', 0, H - 0.02, s * (Dp / 2 - 0.02)), 'frame~birch'));
  for (const s of [-1, 1]) g.add(named(box(0.04, 0.04, Dp - 0.08, 'birch', s * (L / 2 - 0.02), H - 0.02, 0), 'frame~birch'));
  const gl = named(box(L - 0.08, 0.008, Dp - 0.08, 'glass', 0, H - 0.012, 0), 'glass~glass'); gl.castShadow = false; g.add(gl);
  // display tray
  g.add(named(box(1.154, 0.012, 0.5, 'birch', 0, y0 + 0.05, 0), 'tray~birch'));
  for (const s of [-1, 1]) g.add(named(box(1.154, 0.05, 0.012, 'birch', 0, y0 + 0.075, s * 0.244), 'tray~birch'));
  for (const s of [-1, 1]) g.add(named(box(0.04, 0.008, 0.5, 'steel', s * 0.5, y0 + 0.04, 0), 'slide~steel'));
  // steel legs and rails
  const lx = L / 2 - 0.05 - 0.015, lz = Dp / 2 - 0.05 - 0.015, lh = y0 - 0.01;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, lh, 24), M.whiteSteel);
    leg.userData.mkey = 'whiteSteel'; leg.position.set(sx * lx, 0.01 + lh / 2, sz * lz); leg.castShadow = true;
    g.add(named(leg, `leg_${sx < 0 ? 'n' : 'p'}${sz < 0 ? 'n' : 'p'}~steel`));
    g.add(named(box(0.03, 0.01, 0.03, 'steel', sx * lx, 0.005, sz * lz), `foot_${sx < 0 ? 'n' : 'p'}${sz < 0 ? 'n' : 'p'}~steel`));
  }
  for (const sx of [-1, 1]) g.add(named(box(0.02, 0.04, Dp - 0.13, 'whiteSteel', sx * lx, y0 - 0.03, 0), 'rail~steel'));
  g.add(named(box(L - 0.13, 0.04, 0.02, 'whiteSteel', 0, y0 - 0.03, 0), 'rail~steel'));
  return g;
}

// Counter: W1980 × D600 × H900. Top, front and ends in birch veneer; working faces in white matte
// laminate. Two-door cupboard, a centre drawer over the knee space, two file drawers with
// differently keyed locks, an open shelf column. φ40 cable holes in the top.
function buildCounter() {
  const g = new THREE.Group(), L = 1.98, Dp = 0.6, H = 0.9, tt = 0.03, f = Dp / 2;
  g.add(named(box(L, tt, Dp, 'birch', 0, H - tt / 2, 0), 'top~birch'));
  for (const s of [-1, 1]) g.add(named(box(0.03, H - tt, Dp, 'birch', s * (L / 2 - 0.015), (H - tt) / 2, 0), `side_${s < 0 ? 'n' : 'p'}~birch`));
  g.add(named(box(L - 0.06, H - tt - 0.01, T, 'birch', 0, (H - tt - 0.01) / 2 + 0.01, -f + T / 2), 'back~birch'));
  const x0 = -L / 2 + 0.03; // inside of the left end
  // carcass partitions and floor in laminate
  g.add(named(box(L - 0.06, T, Dp - T - 0.02, 'laminate', 0, 0.05 + T / 2, 0.01), 'carcass~laminate'));
  [x0 + 0.524, x0 + 0.524 + 0.84, x0 + 0.524 + 0.84 + 0.4].forEach((x) => g.add(named(box(T, H - tt - 0.05, Dp - T - 0.02, 'laminate', x, 0.05 + (H - tt - 0.05) / 2, 0.01), 'carcass~laminate')));
  // two-door cupboard with one shelf
  for (const s of [0, 1]) g.add(named(box(0.258, 0.6, T, 'laminate', x0 + 0.004 + 0.131 + s * 0.262, 0.07 + 0.3, f - T / 2), 'door~laminate'));
  g.add(named(box(0.5, T, 0.5, 'laminate', x0 + 0.262, 0.4, 0), 'shelf~laminate'));
  // centre drawer
  g.add(named(box(0.82, 0.135, T, 'laminate', x0 + 0.524 + 0.42, H - tt - 0.02 - 0.0675, f - T / 2), 'drawer~laminate'));
  g.add(named(box(0.8, 0.1, 0.5, 'laminate', x0 + 0.524 + 0.42, H - tt - 0.02 - 0.07, f - 0.27), 'drawer~laminate'));
  // file drawers
  const fx = x0 + 0.524 + 0.84 + 0.2;
  [0.62, 0.36].forEach((y) => {
    g.add(named(box(0.39, 0.24, T, 'laminate', fx, y, f - T / 2), 'fdrawer~laminate'));
    g.add(named(box(0.36, 0.2, 0.5, 'laminate', fx, y - 0.01, f - 0.27), 'fdrawer~laminate'));
  });
  // open shelf column
  [0.3, 0.6].forEach((y) => g.add(named(box(0.13, T, 0.5, 'laminate', L / 2 - 0.03 - 0.075, y, 0), 'shelf~laminate')));
  return g;
}

function buildWindowBlocks() {
  // the small birch display blocks (200 and 400 mm) from the woodwork drawings, set out in the window
  const g = new THREE.Group();
  [[0.2, 0.2, -0.35, 0], [0.2, 0.2, -0.1, 0.05], [0.4, 0.2, 0.25, -0.02], [0.2, 0.1, 0.62, 0.04]].forEach(([w, h, x, z]) => {
    g.add(named(box(w, h, 0.2, 'birch', x, h / 2, z), 'block~birch'));
  });
  return g;
}

export async function build(ctx) {
  ({ box, named } = ctx);
  M = ctx.M;
  const proto = { drawer_box: buildDrawerBox(), open_box: buildOpenBox(), glass_table: buildGlassTable(), counter: buildCounter(), window_blocks: buildWindowBlocks() };
  // each wall bay gets its own shelf arrangement; one bay on each side carries the round mirror
  const bays = {};
  for (let n = 1; n <= 8; n++) bays['pw' + n] = buildPegwall(n % 2, n === 2 || n === 7);
  proto.pegwall = bays.pw1;
  proto.byId = bays;
  return proto;
}
let M;
