// Store layouts for the 3D case view, kept apart from the renderer so they can be checked without a browser.
// Units: metres. Room is w x d, centred on the origin; the camera looks at the back wall (-z) and the left wall (-x),
// so tall units (wall cabinets, shelves) stand only on those two walls.
// Each spot: [x, z, rotY]. rotY 0 = front faces +z, PI/2 = front faces +x, PI = -z, -PI/2 = -x.

export const R90 = Math.PI / 2, R180 = Math.PI;

// Plan footprint of each fixture in its own axes: [minX, maxX, minZ, maxZ] (front = +z), from the model bounds.
export const FOOT = {
  glass_display: [-0.4, 0.4, -0.25, 0.28],
  mesh_storage: [-0.2, 0.2, -0.25, 0.28],
  powered_ws: [-0.4, 0.4, -0.25, 0.26],
  work_bar: [-0.4, 0.4, -0.25, 0.25],
  cashier: [-1.6, 1.0, -0.42, 0.4],
  shelf: [-0.45, 0.45, -0.3, 0.3],
  wall_cabinet: [-0.4, 0.4, -0.125, 0.125],
};
export const TYPE_OF = (id) => ({ wc: 'wall_cabinet', g: 'glass_display', m: 'mesh_storage', p: 'powered_ws', b: 'work_bar', c: 'cashier', s: 'shelf' })[id.replace(/\d+$/, '')];

const GAP = 0.01; // clearance to a wall

// A row of units along a wall or an island line. items: list of [id, width]; starts at x0 (or z0), runs +x or +z.
function run(items, start, fixed, axis, rot) {
  const out = {};
  let p = start;
  for (const [id, w] of items) {
    const c = p + w / 2;
    out[id] = axis === 'x' ? [c, fixed, rot] : [fixed, c, rot];
    p += w;
  }
  return out;
}
// A back-to-back island: two rows of the same units, centred on (cx, cz); back row faces -z, front row faces +z.
function island(cx, cz, back, front) {
  const width = back.reduce((s, [, w]) => s + w, 0);
  return { ...run(back, cx - width / 2, cz - 0.25, 'x', R180), ...run(front, cx - width / 2, cz + 0.25, 'x', 0) };
}
const W8 = 0.8, W4 = 0.4, W9 = 0.9;

const AISLE = 1.1; // clear walkway between rows, everywhere

function small() {
  const w = 5.2, d = 5.2, hx = w / 2, hz = d / 2;
  const backFront = -hz + 0.25 + GAP;            // front face of the wall cabinets
  const isl = backFront + AISLE + 0.53;          // island centre (rows reach 0.53 either side)
  const cx = -hx + 0.6 + GAP + AISLE + 1.0;      // one aisle clear of the shelves
  return { w, d, spots: {
    // back wall: five W800 display cabinets, flush with the shelf run on the left wall
    ...run([['wc1', W8], ['wc2', W8], ['wc3', W8], ['wc4', W8], ['wc5', W8]], -hx + 0.6 + GAP, -hz + 0.125 + GAP, 'x', 0),
    // left wall, one continuous run: two shelves, the socket worktable, the work bar
    ...run([['s1', W9], ['s2', W9]], -hz + GAP, -hx + 0.3 + GAP, 'z', R90),
    ...run([['p1', W8], ['b1', W8]], -hz + GAP + 1.8, -hx + 0.25 + GAP, 'z', R90),
    // one back-to-back island: glass / W400 / glass
    ...island(cx, isl, [['g1', W8], ['m1', W4], ['g2', W8]], [['g3', W8], ['m2', W4], ['g4', W8]]),
    // counter across the front, customers on the island side
    c1: [cx + 0.3, isl + 0.53 + AISLE + 0.42, 0],
  } };
}

function medium() {
  const w = 7.6, d = 5.4, hx = w / 2, hz = d / 2;
  const backFront = -hz + 0.6 + GAP;             // shelves are the deepest units on the back wall
  const isl = backFront + AISLE + 0.53;
  const leftFront = -hx + 0.5 + GAP;
  const a = leftFront + AISLE + 1.0, b = a + 1.0 + AISLE + 1.0; // island centres, equal aisles
  return { w, d, spots: {
    // back wall: three shelves, then six display cabinets in one line
    ...run([['s1', W9], ['s2', W9], ['s3', W9]], -hx, -hz + 0.3 + GAP, 'x', 0),
    ...run([['wc1', W8], ['wc2', W8], ['wc3', W8], ['wc4', W8], ['wc5', W8], ['wc6', W8]], -hx + 2.7, -hz + 0.125 + GAP, 'x', 0),
    // left wall: socket worktable, work bar, two glass displays, starting clear of the shelves
    ...run([['p1', W8], ['b1', W8], ['g9', W8], ['g10', W8]], backFront + 0.01, -hx + 0.25 + GAP, 'z', R90),
    // two back-to-back islands side by side
    ...island(a, isl, [['g1', W8], ['m1', W4], ['g2', W8]], [['g3', W8], ['m2', W4], ['g4', W8]]),
    ...island(b, isl, [['g5', W8], ['m3', W4], ['g6', W8]], [['g7', W8], ['m4', W4], ['g8', W8]]),
    // counter across the front, lined up with the right island
    c1: [b + 0.3, isl + 0.53 + AISLE + 0.42, 0],
  } };
}

function large() {
  const w = 10.4, d = 5.8, hx = w / 2, hz = d / 2;
  const backFront = -hz + 0.6 + GAP;
  const isl = backFront + AISLE + 0.53;
  const leftFront = -hx + 0.5 + GAP;
  const a = leftFront + AISLE + 1.0, b = a + 1.0 + AISLE + 1.0, c = b + 1.0 + AISLE + 1.0;
  return { w, d, spots: {
    // back wall: four shelves, then eight display cabinets
    ...run([['s1', W9], ['s2', W9], ['s3', W9], ['s4', W9]], -hx, -hz + 0.3 + GAP, 'x', 0),
    ...run([['wc1', W8], ['wc2', W8], ['wc3', W8], ['wc4', W8], ['wc5', W8], ['wc6', W8], ['wc7', W8], ['wc8', W8]], -hx + 3.6, -hz + 0.125 + GAP, 'x', 0),
    // left wall: four W400 storage units, socket worktable, work bar
    ...run([['m7', W4], ['m8', W4], ['p1', W8], ['b1', W8]], backFront + 0.01, -hx + 0.25 + GAP, 'z', R90),
    // three back-to-back islands in a row, equal aisles
    ...island(a, isl, [['g1', W8], ['m1', W4], ['g2', W8]], [['g3', W8], ['m2', W4], ['g4', W8]]),
    ...island(b, isl, [['g5', W8], ['m3', W4], ['g6', W8]], [['g7', W8], ['m4', W4], ['g8', W8]]),
    ...island(c, isl, [['g9', W8], ['m5', W4], ['g10', W8]], [['g11', W8], ['m6', W4], ['g12', W8]]),
    // counter across the front, centred on the middle island
    c1: [b + 0.3, isl + 0.53 + AISLE + 0.42, 0],
  } };
}

export const LAYOUTS = { s: small(), m: medium(), l: large() };

// Footprint of one placed fixture as a world-space box [x0, x1, z0, z1] (rotations are quarter turns).
export function footprint(type, [x, z, r]) {
  const [a, b, c, e] = FOOT[type];
  const pts = [[a, c], [b, c], [a, e], [b, e]].map(([u, v]) => [x + u * Math.cos(r) + v * Math.sin(r), z - u * Math.sin(r) + v * Math.cos(r)]);
  const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
}

// Checks: every fixture inside the room, no two overlapping. Returns a list of problems (empty = clean).
export function check(L, tol = 0.002) {
  const probs = [];
  const boxes = Object.entries(L.spots).map(([id, s]) => [id, footprint(TYPE_OF(id), s)]);
  for (const [id, [x0, x1, z0, z1]] of boxes) {
    if (x0 < -L.w / 2 - tol || x1 > L.w / 2 + tol || z0 < -L.d / 2 - tol || z1 > L.d / 2 + tol) probs.push(`${id} crosses a wall`);
  }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const [a, A] = boxes[i], [b, B] = boxes[j];
    const ox = Math.min(A[1], B[1]) - Math.max(A[0], B[0]), oz = Math.min(A[3], B[3]) - Math.max(A[2], B[2]);
    if (ox > tol && oz > tol) probs.push(`${a} overlaps ${b}`);
  }
  return probs;
}

// Narrowest walkway: the smallest clear distance between two fixtures that face each other across open floor
// (nothing else in between). Gaps under 0.3 m are joints inside one run, not walkways.
export function narrowest(L) {
  const boxes = Object.entries(L.spots).map(([id, s]) => footprint(TYPE_OF(id), s));
  const hit = (R, skip) => boxes.some((B, k) => !skip.includes(k) && Math.min(R[1], B[1]) - Math.max(R[0], B[0]) > 0.01 && Math.min(R[3], B[3]) - Math.max(R[2], B[2]) > 0.01);
  let min = Infinity;
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const A = boxes[i], B = boxes[j];
    const ox = Math.min(A[1], B[1]) - Math.max(A[0], B[0]), oz = Math.min(A[3], B[3]) - Math.max(A[2], B[2]);
    let gap = null, R = null;
    if (ox > 0.05) { gap = Math.max(A[2], B[2]) - Math.min(A[3], B[3]); R = [Math.max(A[0], B[0]), Math.min(A[1], B[1]), Math.min(A[3], B[3]), Math.max(A[2], B[2])]; }
    else if (oz > 0.05) { gap = Math.max(A[0], B[0]) - Math.min(A[1], B[1]); R = [Math.min(A[1], B[1]), Math.max(A[0], B[0]), Math.max(A[2], B[2]), Math.min(A[3], B[3])]; }
    if (gap !== null && gap > 0.3 && !hit(R, [i, j])) min = Math.min(min, gap);
  }
  return min;
}
