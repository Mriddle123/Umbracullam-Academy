import { board, gland, office, earthing, room, transformer } from './electrical';
import { Builder, mat, Pattern, type Material } from './geometry';
import type { V3 } from './math';

export interface Camera { target: V3; yaw: number; pitch: number; dist: number }
export type Lod = 100 | 200 | 300 | 350 | 400 | 500;
export interface SceneDef { build: (lod?: Lod) => Builder; cameras: Record<string, Camera> }

const C = {
  concrete: mat('#b4b3ae', 0, 0.92, Pattern.concrete), beam: mat('#a6a6a2', 0, 0.9, Pattern.concrete), plaster: mat('#d6d7d5', 0, 0.95),
  block: mat('#b9b8b4', 0, 0.95, Pattern.block), floor: mat('#c9c9c6', 0, 0.55, Pattern.concrete), tile: mat('#f0f0ee', 0, 0.95, Pattern.tile),
  galv: mat('#aeb6bc', 0.85, 0.36, Pattern.galvanised), flange: mat('#8b949b', 0.9, 0.35), foil: mat('#bcc3c8', 0.6, 0.42, Pattern.foil),
  zinc: mat('#b2b7ba', 0.9, 0.4), rod: mat('#8f9599', 0.95, 0.35), chwFlow: mat('#2c6a96', 0, 0.5), chwRet: mat('#7aa3bd', 0, 0.5), steel: mat('#7d8388', 0.9, 0.4),
  copper: mat('#c77b4e', 0.95, 0.28), upvc: mat('#8d9499', 0, 0.45), red: mat('#b3181f', 0.1, 0.36), brass: mat('#c9a35a', 0.95, 0.3),
  cable: mat('#24272b', 0, 0.6, Pattern.cable), cableO: mat('#c56a1c', 0, 0.55), data: mat('#5a4590', 0, 0.55), dataB: mat('#33639c', 0, 0.55), firestop: mat('#a8372c', 0, 0.9), white: mat('#f4f5f5', 0, 0.4), dark: mat('#3a3f44', 0.3, 0.5), clash: mat('#c81e2b', 0.1, 0.4),
};
const X0 = -4, X1 = 4.1;

/** Ladder containment along x. */
function ladder(b: Builder, x0: number, x1: number, z0: number, z1: number, y: number, h: number, step: number) {
  b.box([x0, y, z0], [x1, y + h, z0 + 0.012]).box([x0, y, z1 - 0.012], [x1, y + h, z1]);
  b.box([x0, y + h - 0.012, z0], [x1, y + h, z0 + 0.03]).box([x0, y + h - 0.012, z1 - 0.03], [x1, y + h, z1]);
  for (let x = x0 + 0.1; x < x1; x += step) b.box([x, y + 0.015, z0], [x + 0.04, y + 0.035, z1]);
}

/** Plain trade colours for the generic solids used at LOD 100 and 200. */
const Z = { arch: mat('#c4c6c9', 0, 0.9), struct: mat('#8b939b', 0, 0.9), mechanical: mat('#2f7fb5', 0, 0.75), electrical: mat('#d9822b', 0, 0.75), plumbing: mat('#2f8f5b', 0, 0.75), fire: mat('#c0282d', 0, 0.75), elv: mat('#7a5bb0', 0, 0.75) };
const TAG = mat('#f4f5f5', 0, 0.4), TAG_INK = mat('#1e1b29', 0, 0.5), TAG_OK = mat('#c98a1a', 0, 0.5);
type Box = [V3, V3];
/** LOD 100 draws space zones, LOD 200 draws generic solids. Returns true when the part is finished. */
function generic(b: Builder, lod: Lod, m: Material, zones: Box[], approx: () => void) {
  if (lod === 100) { b.use(m); zones.forEach(([p, q]) => b.box(p, q)); return true; }
  if (lod === 200) { b.use(m); approx(); return true; }
  return false;
}
/** LOD 500 asset tag facing the viewer: a plate with a code pattern and a verified mark. */
function assetTag(b: Builder, x: number, y: number, z: number, k = 1) {
  b.use(TAG).box([x, y, z], [x + 0.26 * k, y + 0.11 * k, z + 0.006]);
  b.use(TAG_INK); [0.02, 0.035, 0.06, 0.07, 0.095, 0.11].forEach((d, i) => b.box([x + d * k, y + 0.02 * k, z + 0.006], [x + (d + (i % 2 ? 0.006 : 0.011)) * k, y + 0.09 * k, z + 0.008]));
  b.use(TAG_OK).box([x + 0.15 * k, y + 0.025 * k, z + 0.006], [x + 0.24 * k, y + 0.085 * k, z + 0.008]);
}
function plenum(lod: Lod = 400) {
  const b = new Builder(), at = (n: number) => lod >= n;
  const beams = [-2.2, 1.3];
  b.part('floor', 'structure', [0, 0, 0], () => b.use(C.floor).box([X0 - 0.4, -0.2, -2.5], [X1 + 0.5, 0, 2.3]));
  b.part('slab', 'structure', [-0.4, 4.0, 0.3], () => {
    // At LOD 100 the framing is only an allowance inside one floor assembly.
    if (lod === 100) { b.use(Z.struct).box([X0 - 0.4, 3.4, -2.5], [X1 + 0.5, 4.2, 2.3]); return; }
    b.use(lod === 200 ? Z.struct : C.concrete).box([X0 - 0.4, 4.0, -2.5], [X1 + 0.5, 4.2, 2.3]);
    if (at(500)) assetTag(b, -3.9, 4.05, 2.3);
  });
  b.part('beam', 'structure', [-2.2, 3.42, 1.9], () => {
    if (generic(b, lod, Z.struct, [], () => beams.forEach((x) => b.box([x - 0.2, 3.4, -2.3], [x + 0.2, 4.0, 2.3])))) return;
    b.use(C.beam); beams.forEach((x) => b.box([x - 0.15, 3.4, -2.3], [x + 0.15, 4.0, 2.3]));
    // Cast-in plates for shared supports, then their bolts
    if (at(350)) { b.use(C.zinc); beams.forEach((x) => [-0.2, 1.2].forEach((z) => b.box([x - 0.1, 3.394, z], [x + 0.1, 3.4, z + 0.2]))); }
    if (at(400)) { b.use(C.rod); beams.forEach((x) => [-0.2, 1.2].forEach((z) => [-0.07, 0.07].forEach((d) => [0.04, 0.16].forEach((e) => b.bar([x + d, 3.38, z + e], [x + d, 3.394, z + e], 0.012, 6))))); }
    if (at(500)) beams.forEach((x) => assetTag(b, x - 0.13, 3.6, 2.3));
  });
  b.part('corridor-wall', 'architecture', [-3.3, 1.6, -2.3], () => {
    if (generic(b, lod, Z.arch, [[[X0 - 0.4, 0, -2.5], [X1 + 0.5, 4, -2.3]]], () => { b.box([X0 - 0.4, 0, -2.5], [X1 + 0.5, 4, -2.3]); b.use(Z.struct).box([-1, 0, -2.3], [0, 2.1, -2.27]); })) return;
    b.use(C.plaster).box([X0 - 0.4, 0, -2.5], [X1 + 0.5, 4.0, -2.3]);
    if (at(350)) b.use(C.white).box([X0 - 0.4, 0, -2.3], [X1 + 0.5, 0.1, -2.285]);
    // Door in the corridor wall
    b.use(C.dark).box([-1.05, 0, -2.3], [0.05, 2.18, -2.28]);
    b.use(mat('#9c8a74', 0, 0.6)).box([-1, 0, -2.28], [0, 2.13, -2.26]);
    if (at(400)) b.use(C.zinc).bar([-0.14, 1.02, -2.23], [-0.02, 1.02, -2.23], 0.011, 10);
    if (at(500)) assetTag(b, 0.12, 1.5, -2.3);
  });
  b.part('wall', 'architecture', [3.2, 3.75, 1.9], () => {
    b.use(at(300) ? C.block : Z.arch).box([3.2, 0, -2.3], [3.4, 4.0, 2.3]);
    // Deflection joint at the soffit, sealed for fire
    if (at(350)) b.use(C.firestop).box([3.185, 3.96, -2.3], [3.2, 4.0, 2.3]);
    if (at(500)) assetTag(b, 3.05, 1.9, 2.3, 0.8);
  });
  b.part('ceiling', 'architecture', [2.95, 2.7, 0.9], () => {
    if (generic(b, lod, Z.arch, [], () => b.box([1.5, 2.7, -2.3], [3.2, 2.74, 1.3]))) return;
    b.use(C.tile).box([1.5, 2.7, -2.3], [3.2, 2.72, 1.3]);
    b.use(C.white).box([1.48, 2.685, -2.3], [1.51, 2.74, 1.3]).box([1.5, 2.685, 1.28], [3.2, 2.74, 1.31]);
    if (at(350)) b.use(C.rod); if (at(350)) for (const x of [1.7, 2.9]) for (const z of [-2, 1.2]) b.bar([x, 2.74, z], [x, 4, z], 0.003, 6);
  });
  // Mechanical
  const dz = -0.7;
  b.part('duct', 'mechanical', [-1.75, 3.125, -0.3], () => {
    if (generic(b, lod, Z.mechanical, [[[X0, 2.85, -1.2], [X1, 3.38, 0.55]]], () => b.box([X0, 2.9, dz - 0.45], [X1, 3.35, dz + 0.45]))) return;
    b.use(C.galv).box([X0, 2.925, dz - 0.4], [X1, 3.325, dz + 0.4]);
    b.use(C.flange);
    if (at(350)) for (let x = X0; x < X1; x += 1.2) if (x < -1.2) {
      b.box([x - 0.02, 2.89, dz - 0.435], [x + 0.02, 3.36, dz - 0.4]).box([x - 0.02, 2.89, dz + 0.4], [x + 0.02, 3.36, dz + 0.435]);
      b.box([x - 0.02, 3.325, dz - 0.435], [x + 0.02, 3.36, dz + 0.435]).box([x - 0.02, 2.89, dz - 0.435], [x + 0.02, 2.925, dz + 0.435]);
      if (at(400)) b.use(C.rod); if (at(400)) for (const [y, z] of [[2.905, -0.415], [2.905, 0.415], [3.345, 0.415], [3.345, -0.415]]) b.bar([x - 0.035, y, dz + z], [x + 0.035, y, dz + z], 0.008, 6);
      b.use(C.flange);
    }
    if (at(500)) { assetTag(b, -3.0, 3.07, dz + 0.4); assetTag(b, 0.4, 3.07, dz + 0.426); }
    // Air flow label band
    if (at(400)) b.use(mat('#2f7fb5', 0, 0.5)).box([-3.75, 3.09, dz + 0.4], [-3.3, 3.16, dz + 0.403]);
  });
  b.part('duct-insulation', 'mechanical', [0, 3.13, -0.27], () => {
    if (!at(300)) return;
    b.use(C.foil).box([-1.2, 2.9, dz - 0.425], [X1 - 0.35, 3.35, dz + 0.425]);
    if (at(400)) b.use(C.zinc); if (at(400)) for (let x = -0.7; x < 3; x += 1) b.box([x, 2.896, dz - 0.43], [x + 0.03, 3.354, dz + 0.43]);
  });
  b.part('diffuser', 'mechanical', [2.4, 2.68, -0.4], () => {
    if (generic(b, lod, Z.mechanical, [], () => b.box([2.1, 2.62, dz - 0.3], [2.7, 2.72, dz + 0.3]))) return;
    b.use(C.galv).bar([2.4, 2.92, dz], [2.4, 2.78, dz], 0.125, 28);
    b.use(C.white).box([2.12, 2.68, dz - 0.28], [2.68, 2.7, dz + 0.28]);
    if (at(500)) assetTag(b, 2.3, 2.56, dz + 0.29, 0.8);
    b.use(C.dark); for (let i = 0; i < (at(400) ? 3 : 1); i++) { const s = 0.24 - i * 0.075; b.box([2.4 - s, 2.674, dz - s], [2.4 + s, 2.681, dz + s]); b.use(C.white).box([2.4 - s + 0.02, 2.67, dz - s + 0.02], [2.4 + s - 0.02, 2.677, dz + s - 0.02]).use(C.dark); }
  });
  b.part('chw-pipe', 'mechanical', [-1.0, 3.2, 0.42], () => {
    if (generic(b, lod, Z.mechanical, [], () => [0.09, 0.36].forEach((z) => b.bar([X0, 3.2, z], [X1, 3.2, z], 0.06, 12)))) return;
    if (at(500)) assetTag(b, -0.2, 3.14, 0.46);
    for (const [z, m] of [[0.09, C.chwFlow], [0.36, C.chwRet]] as const) {
      b.use(m).pipe([[X0 + 0.35, 3.2, z], [X1 - 0.3, 3.2, z]], 0.097, 0, 28);
      if (!at(350)) continue;
      b.use(C.steel).bar([X0, 3.2, z], [X0 + 0.4, 3.2, z], 0.057, 24).bar([X1 - 0.35, 3.2, z], [X1, 3.2, z], 0.057, 24);
      b.collar([X0 + 0.15, 3.2, z], [1, 0, 0], 0.1, 0.025).collar([X0 + 0.18, 3.2, z], [1, 0, 0], 0.1, 0.025);
      if (at(400)) b.use(C.brass); if (at(400)) for (let k = 0; k < 8; k++) { const t = (k * Math.PI) / 4; b.bar([X0 + 0.13, 3.2 + Math.sin(t) * 0.082, z + Math.cos(t) * 0.082], [X0 + 0.2, 3.2 + Math.sin(t) * 0.082, z + Math.cos(t) * 0.082], 0.008, 6); }
      if (at(400)) b.use(C.white); if (at(400)) for (const x of [-2.6, 0.2, 2.4]) b.bar([x, 3.2, z], [x + 0.12, 3.2, z], 0.0985, 28);
    }
  });
  // Plumbing
  b.part('drain-pipe', 'plumbing', [-2.9, 3.24, -1.94], () => {
    if (generic(b, lod, Z.plumbing, [[[X0, 3.05, -2.15], [X1, 3.38, -1.35]]], () => b.bar([X0, 3.24, -2], [X1, 3.24, -2], 0.055, 12))) return;
    if (at(500)) assetTag(b, -2.3, 3.2, -1.93);
    b.use(C.upvc).pipe([[X0, 3.28, -2.0], [X1, 3.2, -2.0]], 0.055, 0, 24);
    if (at(400)) for (const x of [-3, -1, 1, 2.9]) b.collar([x, 3.28 - (x - X0) * 0.01, -2.0], [1, 0, 0], 0.066, 0.09);
    b.pipe([[-0.4, 3.244, -2.0], [-0.2, 3.36, -2.0], [-0.2, 4.0, -2.0]], 0.05, 0.08);
  });
  b.part('dcw-pipe', 'plumbing', [-0.7, 3.2, -1.45], () => {
    if (generic(b, lod, Z.plumbing, [], () => [-1.62, -1.45].forEach((z) => b.bar([X0, 3.2, z], [X1, 3.2, z], 0.018, 10)))) return;
    if (at(500)) assetTag(b, 0.5, 3.16, -1.42, 0.8);
    b.use(C.copper);
    for (const z of [-1.62, -1.45]) { b.pipe([[X0, 3.2, z], [X1, 3.2, z]], 0.014, 0, 14); if (at(400)) for (const x of [-2.8, 0.2, 2.8]) b.collar([x, 3.2, z], [1, 0, 0], 0.017, 0.05); }
    b.pipe([[-1.5, 3.2, -1.45], [-1.5, 3.05, -1.45], [-1.5, 3.05, -2.24], [-1.5, 1.2, -2.24]], 0.011, 0.04, 12);
    if (at(350)) b.use(C.brass).bar([-1.5, 3.05, -1.75], [-1.5, 3.05, -1.67], 0.022, 14); if (at(400)) b.use(C.red).box([-1.51, 3.075, -1.76], [-1.49, 3.085, -1.62]);
  });
  // Fire protection
  b.part('sprinkler', 'fire', [-2.6, 3.15, 0.75], () => {
    if (generic(b, lod, Z.fire, [[[X0, 3.05, 0.6], [X1, 3.38, 0.88]]], () => b.bar([X0, 3.22, 0.75], [X1, 3.22, 0.75], 0.055, 12))) return;
    if (at(500)) assetTag(b, -0.9, 3.16, 0.81);
    b.use(C.red).pipe([[X0, 3.22, 0.75], [X1, 3.22, 0.75]], 0.057, 0, 26);
    b.use(mat('#8d1218', 0.2, 0.4)); if (at(400)) for (const x of [-3.4, -1.4, 0.6, 2.9]) { b.collar([x, 3.22, 0.75], [1, 0, 0], 0.074, 0.055); b.box([x - 0.02, 3.285, 0.72], [x + 0.02, 3.31, 0.78]); }
    for (const x of [-2.4, 1.95]) {
      b.use(C.red).pipe([[x, 3.17, 0.75], [x, 2.99, 0.75], [x, 2.99, 0.2], [x, 2.75, 0.2]], 0.0165, 0.045, 14); if (at(350)) b.collar([x, 3.155, 0.75], [0, 1, 0], 0.028, 0.05);
      b.use(C.brass).bar([x, 2.77, 0.2], [x, 2.7, 0.2], 0.014, 14).bar([x, 2.655, 0.2], [x, 2.651, 0.2], 0.024, 16);
      if (!at(400)) continue;
      b.box([x - 0.016, 2.655, 0.197], [x - 0.012, 2.7, 0.203]).box([x + 0.012, 2.655, 0.197], [x + 0.016, 2.7, 0.203]);
      b.use(C.clash).bar([x, 2.658, 0.2], [x, 2.697, 0.2], 0.004, 8);
    }
  });
  // Electrical
  b.part('tray', 'electrical', [-0.2, 3.2, 1.42], () => {
    if (generic(b, lod, Z.electrical, [[[X0, 3.1, 0.94], [X1, 3.38, 1.7]]], () => b.box([X0, 3.17, 0.975], [X1, 3.27, 1.425]))) return;
    if (at(500)) assetTag(b, -2.6, 3.165, 1.427, 0.95);
    b.use(C.zinc); ladder(b, X0, X1, 0.975, 1.425, 3.17, 0.1, 0.3);
    // Splice plates where ladder lengths join
    if (at(350)) b.use(C.flange); if (at(350)) for (const x of [-1.5, 1.5]) b.box([x - 0.1, 3.185, 1.425], [x + 0.1, 3.255, 1.431]);
    if (!at(400)) return;
    b.use(C.cable); [1.04, 1.1, 1.16, 1.24, 1.32].forEach((z, i) => b.pipe([[X0 + 0.02, 3.232, z], [-1, 3.232, z + (i % 2) * 0.012], [1.5, 3.232, z], [X1 - 0.02, 3.232, z]], i < 3 ? 0.026 : 0.032, 0.5, 12));
    b.use(C.cableO).pipe([[X0 + 0.02, 3.225, 1.38], [X1 - 0.02, 3.225, 1.38]], 0.018, 0, 10);
  });
  b.part('conduit', 'electrical', [0.6, 3.33, 1.62], () => {
    if (!at(300)) return;
    if (at(500)) assetTag(b, 0.42, 2.48, 2.17, 0.9);
    b.use(C.zinc);
    for (const z of [1.53, 1.58, 1.63]) b.pipe(z === 1.63 ? [[X0, 3.33, z], [0.55, 3.33, z], [0.55, 3.33, 2.12], [0.55, 2.75, 2.12]] : [[X0, 3.33, z], [X1, 3.33, z]], 0.0125, 0.12, 12);
    if (at(350)) b.use(C.flange).box([0.47, 2.62, 2.07], [0.63, 2.75, 2.17]);
    if (at(400)) b.use(C.zinc); if (at(400)) for (const x of [-3.2, -1.6, 2.2]) b.box([x, 3.342, 1.5], [x + 0.03, 3.352, 1.66]);
  });
  // ELV
  b.part('elv-tray', 'elv', [-1.2, 3.18, 2.1], () => {
    if (generic(b, lod, Z.elv, [[[X0, 3.1, 1.76], [X1, 3.38, 2.14]]], () => b.box([X0, 3.17, 1.8], [X1, 3.225, 2.1]))) return;
    if (at(500)) assetTag(b, 1.6, 3.15, 2.102, 0.9);
    b.use(C.rod);
    for (let i = 0; i < 6; i++) b.box([X0, 3.17, 1.8 + i * 0.058], [X1, 3.175, 1.805 + i * 0.058]);
    for (const z of [1.8, 2.096]) for (const y of [3.195, 3.22]) b.box([X0, y, z], [X1, y + 0.005, z + 0.005]);
    for (let x = X0; x < X1; x += 0.1) b.box([x, 3.166, 1.8], [x + 0.005, 3.171, 2.1]).box([x, 3.17, 1.8], [x + 0.005, 3.225, 1.805]).box([x, 3.17, 2.096], [x + 0.005, 3.225, 2.101]);
    if (at(400)) for (let i = 0; i < 16; i++) { const z = 1.822 + (i % 8) * 0.024, y = 3.184 + Math.floor(i / 8) * 0.016; b.use(i % 5 === 0 ? C.dataB : C.data).pipe([[X0 + 0.02, y, z], [-1.5, y, z + 0.01], [1, y, z - 0.004], [X1 - 0.02, y, z]], 0.0075, 0.6, 7); }
  });
  // Shared supports
  b.part('hanger', 'support', [-3.05, 2.88, 0.7], () => {
    if (!at(350)) return;
    for (const x of [-3.05, -0.6, 2.75]) {
      b.use(C.zinc).box([x - 0.02, 2.855, dz - 0.52], [x + 0.02, 2.89, dz + 0.52]).box([x - 0.02, 3.055, -0.06], [x + 0.02, 3.1, 0.9]);
      b.box([x - 0.02, 3.125, 0.92], [x + 0.02, 3.165, 2.16]).box([x - 0.02, 3.13, -1.72], [x + 0.02, 3.17, -1.33]);
      b.use(C.rod);
      for (const [z, y] of [[dz - 0.49, 2.84], [dz + 0.49, 2.84], [0.88, 3.04], [1.48, 3.11], [2.14, 3.11], [-1.69, 3.12], [-1.36, 3.12]]) {
        b.bar([x, y, z], [x, 4, z], 0.007, 10); if (!at(400)) continue;
        b.bar([x, y - 0.004, z], [x, y + 0.012, z], 0.015, 6);
        b.box([x - 0.03, 3.985, z - 0.03], [x + 0.03, 4, z + 0.03]);
      }
      b.use(C.rod).bar([x + 0.1, 3.3, -2.0], [x + 0.1, 4, -2.0], 0.006, 8).collar([x + 0.1, 3.24, -2.0], [1, 0, 0], 0.064, 0.03);
      b.use(C.red).bar([x, 3.16, 0.75], [x, 3.1, 0.75], 0.02, 10);
    }
  });
  b.part('firestop', 'architecture', [3.19, 3.42, -0.7], () => {
    if (!at(350)) return;
    b.use(C.firestop);
    const X = 3.185, frame = (z0: number, z1: number, y0: number, y1: number, g: number) => b.box([X, y0 - g, z0 - g], [X + 0.016, y0, z1 + g]).box([X, y1, z0 - g], [X + 0.016, y1 + g, z1 + g]).box([X, y0, z0 - g], [X + 0.016, y1, z0]).box([X, y0, z1], [X + 0.016, y1, z1 + g]);
    frame(dz - 0.425, dz + 0.425, 2.9, 3.35, 0.05); frame(0.975, 1.425, 3.17, 3.27, 0.05); frame(1.8, 2.1, 3.17, 3.225, 0.04);
    for (const [y, z, r] of [[3.2, 0.09, 0.13], [3.2, 0.36, 0.13], [3.22, 0.75, 0.09], [3.208, -2.0, 0.09], [3.2, -1.62, 0.04], [3.2, -1.45, 0.04]]) b.bar([X, y, z], [X + 0.016, y, z], r, 28);
  });
  b.part('clash-pipe', 'mechanical', [-2.35, 3.55, 1.15], () => b.use(C.clash).pipe([[X0, 3.55, 1.15], [X1, 3.55, 1.15]], 0.084, 0, 26), true);
  return b;
}

function riser(lod: Lod = 400) {
  const b = new Builder(), at = (n: number) => lod >= n, F = [0, 3.4, 6.8];
  b.part('riser-slab', 'structure', [1.75, 3.4, 1.2], () => {
    b.use(at(300) ? C.concrete : Z.struct);
    if (lod === 100) { F.forEach((y) => b.box([-2.4, y - 0.3, -1.3], [2.4, y, -1.1]).box([-2.4, y - 0.3, 0.95], [2.4, y, 1.5]).box([-2.4, y - 0.3, -1.1], [-1.95, y, 0.95]).box([1.95, y - 0.3, -1.1], [2.4, y, 0.95])); return; }
    if (at(500)) F.slice(1).forEach((y) => assetTag(b, 1.6, y - 0.16, 1.5));
    b.use(at(300) ? C.concrete : Z.struct);
    F.forEach((y) => b.box([-2.4, y - 0.2, 0.95], [2.4, y, 1.5]).box([-2.4, y - 0.2, -1.3], [2.4, y, -1.1]).box([-2.4, y - 0.2, -1.1], [-1.95, y, 0.95]).box([1.95, y - 0.2, -1.1], [2.4, y, 0.95]));
  });
  b.part('riser-wall', 'architecture', [2.2, 5.2, -0.4], () => {
    if (at(350)) { b.use(C.firestop); [3.2, 6.6].forEach((y) => b.box([-2.4, y - 0.04, -1.3], [2.2, y, -1.285])); }
    const W = at(300) ? C.block : Z.arch;
    b.use(W).box([-2.4, 0, -1.5], [2.4, 3.2, -1.3]).box([-2.4, 3.4, -1.5], [2.4, 6.6, -1.3]);
    b.use(W).box([2.2, 0, -1.3], [2.4, 3.2, 0.7]).box([2.2, 3.4, -1.3], [2.4, 6.6, 0.7]);
  });
  b.part('riser-duct', 'mechanical', [-1.2, 4.9, -0.4], () => {
    if (generic(b, lod, Z.mechanical, [[[-1.85, -0.3, -1.05], [-0.15, 7.1, -0.4]]], () => b.box([-1.8, -0.3, -1], [-1, 7.1, -0.4]))) return;
    if (at(500)) [1.5, 4.9].forEach((y) => assetTag(b, -1.55, y, -0.45, 1.4));
    b.use(C.galv).box([-1.75, -0.3, -0.95], [-1.05, 7.1, -0.45]);
    if (at(350)) b.use(C.flange); if (at(350)) for (let y = 0.6; y < 7; y += 1.2) b.box([-1.79, y - 0.02, -0.99], [-1.01, y + 0.02, -0.41]);
    if (at(350)) F.slice(1).forEach((y) => b.use(C.dark).box([-1.8, y - 0.19, -1], [-1, y + 0.05, -0.4]));
    b.use(C.galv).box([-1.6, 2.35, -0.45], [-1.2, 2.65, 1.3]).box([-1.6, 5.75, -0.45], [-1.2, 6.05, 1.3]);
  });
  b.part('riser-chw', 'mechanical', [-0.55, 1.9, -0.6], () => ([[-0.65, C.chwFlow], [-0.32, C.chwRet]] as const).forEach(([x, m]) => {
    if (generic(b, lod, Z.mechanical, [], () => b.bar([x, -0.3, -0.8], [x, 7.1, -0.8], 0.085, 14))) return;
    if (at(500)) assetTag(b, x - 0.13, 2.1, -0.67);
    b.use(m).bar([x, -0.3, -0.8], [x, 7.1, -0.8], 0.125, 28);
    if (at(400)) b.use(C.white); if (at(400)) [1.6, 5].forEach((y) => b.bar([x, y, -0.8], [x, y + 0.14, -0.8], 0.1265, 28));
    if (at(350)) b.use(C.zinc); if (at(350)) [2.9, 6.3].forEach((y) => b.box([x - 0.17, y, -1.3], [x + 0.17, y + 0.05, -0.62]));
  }));
  b.part('riser-stack', 'plumbing', [0.05, 5.3, -0.75], () => {
    if (generic(b, lod, Z.plumbing, [[[-0.08, -0.3, -1.05], [0.2, 7.1, -0.65]]], () => b.bar([0.05, -0.3, -0.85], [0.05, 7.1, -0.85], 0.06, 12))) return;
    if (at(500)) assetTag(b, -0.05, 1.5, -0.79, 0.9);
    b.use(C.upvc).bar([0.05, -0.3, -0.85], [0.05, 7.1, -0.85], 0.055, 24);
    F.slice(0, 2).forEach((y) => { if (at(400)) b.collar([0.05, y + 0.9, -0.85], [0, 1, 0], 0.067, 0.12); b.pipe([[0.05, y + 2.55, -0.85], [0.05, y + 2.75, -0.7], [0.05, y + 2.78, 1.3]], 0.05, 0.1); });
  });
  b.part('riser-fire', 'fire', [0.45, 1.3, -0.4], () => {
    if (generic(b, lod, Z.fire, [[[0.27, -0.3, -1.05], [0.58, 7.1, -0.65]]], () => b.bar([0.42, -0.3, -0.85], [0.42, 7.1, -0.85], 0.085, 14))) return;
    if (at(500)) assetTag(b, 0.32, 1.7, -0.765);
    b.use(C.red).bar([0.42, -0.3, -0.85], [0.42, 7.1, -0.85], 0.084, 28);
    F.slice(0, 2).forEach((y) => {
      b.use(C.red).pipe([[0.42, y + 1.0, -0.85], [0.42, y + 1.0, -0.4]], 0.04, 0, 18).collar([0.42, y + 1.0, -0.62], [0, 0, 1], 0.075, 0.03);
      if (!at(350)) return;
      b.use(C.brass).pipe([[0.42, y + 1.0, -0.4], [0.42, y + 1.0, -0.2], [0.42, y + 0.84, -0.12]], 0.042, 0.06, 18);
      if (!at(400)) return;
      b.use(C.red).bar([0.42, y + 1.06, -0.3], [0.42, y + 1.16, -0.3], 0.012, 10).bar([0.42, y + 1.16, -0.3], [0.42, y + 1.18, -0.3], 0.07, 20);
      b.use(mat('#8d1218', 0.2, 0.4)).collar([0.42, y + 2.2, -0.85], [0, 1, 0], 0.103, 0.06);
    });
  });
  b.part('riser-tray', 'electrical', [1.05, 4.6, -1.1], () => {
    if (generic(b, lod, Z.electrical, [[[0.7, -0.3, -1.29], [1.42, 7.1, -0.95]]], () => b.box([0.75, -0.3, -1.26], [1.35, 7.1, -1.14]))) return;
    if (at(500)) assetTag(b, 0.92, 1.5, -1.14, 1.1);
    b.use(C.zinc).box([0.75, -0.3, -1.26], [0.765, 7.1, -1.16]).box([1.335, -0.3, -1.26], [1.35, 7.1, -1.16]);
    for (let y = -0.2; y < 7; y += 0.3) b.box([0.75, y, -1.24], [1.35, y + 0.04, -1.22]);
    if (at(350)) b.use(C.flange); if (at(350)) [2.9, 6.3].forEach((y) => b.box([0.68, y, -1.3], [1.42, y + 0.05, -1.24]));
    if (!at(400)) return;
    b.use(C.cable); for (let i = 0; i < 5; i++) b.bar([0.84 + i * 0.1, -0.3, -1.19], [0.84 + i * 0.1, 7.1, -1.19], 0.032, 14);
    b.use(C.dark); for (let y = 0.4; y < 7; y += 0.9) b.box([0.79, y, -1.225], [1.3, y + 0.035, -1.145]);
  });
  b.part('riser-elv', 'elv', [1.82, 2.1, -1.1], () => {
    if (generic(b, lod, Z.elv, [[[1.6, -0.3, -1.29], [2.05, 7.1, -0.95]]], () => b.box([1.67, -0.3, -1.25], [1.97, 7.1, -1.19]))) return;
    if (at(500)) assetTag(b, 1.68, 1.5, -1.2);
    b.use(C.rod); for (let i = 0; i < 6; i++) b.box([1.67 + i * 0.058, -0.3, -1.25], [1.675 + i * 0.058, 7.1, -1.245]);
    for (let y = -0.3; y < 7.1; y += 0.1) b.box([1.67, y, -1.25], [1.97, y + 0.005, -1.245]);
    if (at(400)) for (let i = 0; i < 10; i++) b.use(i % 4 === 0 ? C.dataB : C.data).bar([1.7 + i * 0.025, -0.3, -1.232], [1.7 + i * 0.025, 7.1, -1.232], 0.011, 8);
  });
  return b;
}

const cam = (target: V3, yaw: number, pitch: number, dist: number): Camera => ({ target, yaw, pitch, dist });
export const scenes: Record<string, SceneDef> = {
  plenum: { build: plenum, cameras: {
    hero: cam([-0.1, 3.0, 0.2], -28, -15, 6.3), wide: cam([0, 2.3, 0], -26, -4, 10.5), beam: cam([-1.9, 3.35, 0.5], -36, -12, 4.2), duct: cam([-1.7, 3.1, -0.5], -32, -16, 4.4),
    diffuser: cam([2.1, 2.9, -0.4], -24, -20, 3.6), pipes: cam([-1.6, 3.2, 0.4], -34, -14, 3.8), electrical: cam([-0.4, 3.2, 1.3], -30, 14, 3.6), plumbing: cam([-1.6, 3.1, -1.6], -30, -14, 4.2),
    fire: cam([0.4, 2.95, 0.5], -28, -12, 5.4), elv: cam([-1.2, 3.2, 1.6], -32, 16, 3.2), penetration: cam([2.9, 3.15, 0], -50, -8, 4.6),
  } },
  riser: { build: riser, cameras: { hero: cam([0, 3.3, -0.4], 20, 8, 11), floor: cam([0.1, 1.8, -0.5], 14, 6, 5) } },
  board: { build: board, cameras: { hero: cam([0, 2.4, 0.2], -28, 10, 5.3), front: cam([0, 2.4, 0], 0, 2, 5), exploded: cam([0, 2.4, 1], -48, 14, 7.8), incomer: cam([0, 3.2, 0.3], -24, 10, 3.6), bars: cam([0, 1.4, 0.2], -20, 10, 4) } },
  transformer: { build: transformer, cameras: { hero: cam([0, 2.3, 0], -32, 12, 6.4), exploded: cam([0, 2.6, 0.6], -46, 16, 9.4), top: cam([0, 3.8, 0], -30, 24, 5.4) } },
  gland: { build: gland, cameras: { hero: cam([0, 2.4, 0], 22, 16, 5.8), exploded: cam([0, 2.4, 0], 24, 18, 9.2), lug: cam([2.2, 2.4, 0], 30, 16, 4) } },
  office: { build: office, cameras: { hero: cam([0, 1.9, -0.4], -24, 6, 6.8), ceiling: cam([-0.3, 2.8, -0.7], -26, 20, 5.6), below: cam([0, 2.1, -0.8], -18, -10, 6), wall: cam([-1.6, 0.9, -1.8], -14, 4, 4.4), db: cam([2.5, 1.7, -1.9], -30, 6, 3.4) } },
  room: { build: room, cameras: { hero: cam([0, 1.5, -0.4], -30, 22, 8.6), mdb: cam([0.6, 1.4, -1.2], -22, 8, 5.6), tx: cam([-3, 1.6, -1], -34, 14, 5), ups: cam([3.2, 1.3, -1], -30, 10, 5), clear: cam([0.4, 0.8, 0.2], -24, 42, 9) } },
  earthing: { build: earthing, cameras: { hero: cam([0, 2.2, 0], -32, 14, 8.4), roof: cam([0, 4, 0], -30, 30, 7), ground: cam([-0.5, 0.9, 1], -30, 8, 6.2), met: cam([1.2, 1.6, 1.4], -24, 8, 3.8) } },
};
