import { Builder, mat, Pattern } from './geometry';
import type { V3 } from './math';

export interface Camera { target: V3; yaw: number; pitch: number; dist: number }
export interface SceneDef { build: () => Builder; cameras: Record<string, Camera> }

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

function plenum() {
  const b = new Builder();
  const beams = [-2.2, 1.3];
  b.part('floor', 'structure', [0, 0, 0], () => b.use(C.floor).box([X0 - 0.4, -0.2, -2.5], [X1 + 0.5, 0, 2.3]));
  b.part('slab', 'structure', [-0.4, 4.0, 0.3], () => b.use(C.concrete).box([X0 - 0.4, 4.0, -2.5], [X1 + 0.5, 4.2, 2.3]));
  b.part('beam', 'structure', [-2.2, 3.42, 1.9], () => { b.use(C.beam); beams.forEach((x) => b.box([x - 0.15, 3.4, -2.3], [x + 0.15, 4.0, 2.3])); });
  b.part('corridor-wall', 'architecture', [-3.3, 1.6, -2.3], () => {
    b.use(C.plaster).box([X0 - 0.4, 0, -2.5], [X1 + 0.5, 4.0, -2.3]);
    b.use(C.white).box([X0 - 0.4, 0, -2.3], [X1 + 0.5, 0.1, -2.285]);
    // Door in the corridor wall
    b.use(C.dark).box([-1.05, 0, -2.3], [0.05, 2.18, -2.28]);
    b.use(mat('#9c8a74', 0, 0.6)).box([-1, 0, -2.28], [0, 2.13, -2.26]);
    b.use(C.zinc).bar([-0.14, 1.02, -2.23], [-0.02, 1.02, -2.23], 0.011, 10);
  });
  b.part('wall', 'architecture', [3.2, 3.75, 1.9], () => b.use(C.block).box([3.2, 0, -2.3], [3.4, 4.0, 2.3]));
  b.part('ceiling', 'architecture', [2.95, 2.7, 0.9], () => {
    b.use(C.tile).box([1.5, 2.7, -2.3], [3.2, 2.72, 1.3]);
    b.use(C.white).box([1.48, 2.685, -2.3], [1.51, 2.74, 1.3]).box([1.5, 2.685, 1.28], [3.2, 2.74, 1.31]);
    b.use(C.rod); for (const x of [1.7, 2.9]) for (const z of [-2, 1.2]) b.bar([x, 2.74, z], [x, 4, z], 0.003, 6);
  });
  // Mechanical
  const dz = -0.7;
  b.part('duct', 'mechanical', [-1.75, 3.125, -0.3], () => {
    b.use(C.galv).box([X0, 2.925, dz - 0.4], [X1, 3.325, dz + 0.4]);
    b.use(C.flange);
    for (let x = X0; x < X1; x += 1.2) if (x < -1.2) {
      b.box([x - 0.02, 2.89, dz - 0.435], [x + 0.02, 3.36, dz - 0.4]).box([x - 0.02, 2.89, dz + 0.4], [x + 0.02, 3.36, dz + 0.435]);
      b.box([x - 0.02, 3.325, dz - 0.435], [x + 0.02, 3.36, dz + 0.435]).box([x - 0.02, 2.89, dz - 0.435], [x + 0.02, 2.925, dz + 0.435]);
      b.use(C.rod); for (const [y, z] of [[2.905, -0.415], [2.905, 0.415], [3.345, 0.415], [3.345, -0.415]]) b.bar([x - 0.035, y, dz + z], [x + 0.035, y, dz + z], 0.008, 6);
      b.use(C.flange);
    }
    // Air flow label band
    b.use(mat('#2f7fb5', 0, 0.5)).box([-3.75, 3.09, dz + 0.4], [-3.3, 3.16, dz + 0.403]);
  });
  b.part('duct-insulation', 'mechanical', [0, 3.13, -0.27], () => {
    b.use(C.foil).box([-1.2, 2.9, dz - 0.425], [X1 - 0.35, 3.35, dz + 0.425]);
    b.use(C.zinc); for (let x = -0.7; x < 3; x += 1) b.box([x, 2.896, dz - 0.43], [x + 0.03, 3.354, dz + 0.43]);
  });
  b.part('diffuser', 'mechanical', [2.4, 2.68, -0.4], () => {
    b.use(C.galv).bar([2.4, 2.92, dz], [2.4, 2.78, dz], 0.125, 28);
    b.use(C.white).box([2.12, 2.68, dz - 0.28], [2.68, 2.7, dz + 0.28]);
    b.use(C.dark); for (let i = 0; i < 3; i++) { const s = 0.24 - i * 0.075; b.box([2.4 - s, 2.674, dz - s], [2.4 + s, 2.681, dz + s]); b.use(C.white).box([2.4 - s + 0.02, 2.67, dz - s + 0.02], [2.4 + s - 0.02, 2.677, dz + s - 0.02]).use(C.dark); }
  });
  b.part('chw-pipe', 'mechanical', [-1.0, 3.2, 0.42], () => {
    for (const [z, m] of [[0.09, C.chwFlow], [0.36, C.chwRet]] as const) {
      b.use(m).pipe([[X0 + 0.35, 3.2, z], [X1 - 0.3, 3.2, z]], 0.097, 0, 28);
      b.use(C.steel).bar([X0, 3.2, z], [X0 + 0.4, 3.2, z], 0.057, 24).bar([X1 - 0.35, 3.2, z], [X1, 3.2, z], 0.057, 24);
      b.collar([X0 + 0.15, 3.2, z], [1, 0, 0], 0.1, 0.025).collar([X0 + 0.18, 3.2, z], [1, 0, 0], 0.1, 0.025);
      b.use(C.white); for (const x of [-2.6, 0.2, 2.4]) b.bar([x, 3.2, z], [x + 0.12, 3.2, z], 0.0985, 28);
    }
  });
  // Plumbing
  b.part('drain-pipe', 'plumbing', [-2.9, 3.24, -1.94], () => {
    b.use(C.upvc).pipe([[X0, 3.28, -2.0], [X1, 3.2, -2.0]], 0.055, 0, 24);
    for (const x of [-3, -1, 1, 2.9]) b.collar([x, 3.28 - (x - X0) * 0.01, -2.0], [1, 0, 0], 0.066, 0.09);
    b.pipe([[-0.4, 3.244, -2.0], [-0.2, 3.36, -2.0], [-0.2, 4.0, -2.0]], 0.05, 0.08);
  });
  b.part('dcw-pipe', 'plumbing', [-0.7, 3.2, -1.45], () => {
    b.use(C.copper);
    for (const z of [-1.62, -1.45]) { b.pipe([[X0, 3.2, z], [X1, 3.2, z]], 0.014, 0, 14); for (const x of [-2.8, 0.2, 2.8]) b.collar([x, 3.2, z], [1, 0, 0], 0.017, 0.05); }
    b.pipe([[-1.5, 3.2, -1.45], [-1.5, 3.05, -1.45], [-1.5, 3.05, -2.24], [-1.5, 1.2, -2.24]], 0.011, 0.04, 12);
    b.use(C.brass).bar([-1.5, 3.05, -1.75], [-1.5, 3.05, -1.67], 0.022, 14); b.use(C.red).box([-1.51, 3.075, -1.76], [-1.49, 3.085, -1.62]);
  });
  // Fire protection
  b.part('sprinkler', 'fire', [-2.6, 3.15, 0.75], () => {
    b.use(C.red).pipe([[X0, 3.22, 0.75], [X1, 3.22, 0.75]], 0.057, 0, 26);
    b.use(mat('#8d1218', 0.2, 0.4)); for (const x of [-3.4, -1.4, 0.6, 2.9]) { b.collar([x, 3.22, 0.75], [1, 0, 0], 0.074, 0.055); b.box([x - 0.02, 3.285, 0.72], [x + 0.02, 3.31, 0.78]); }
    for (const x of [-2.4, 1.95]) {
      b.use(C.red).pipe([[x, 3.17, 0.75], [x, 2.99, 0.75], [x, 2.99, 0.2], [x, 2.75, 0.2]], 0.0165, 0.045, 14).collar([x, 3.155, 0.75], [0, 1, 0], 0.028, 0.05);
      b.use(C.brass).bar([x, 2.77, 0.2], [x, 2.7, 0.2], 0.014, 14).bar([x, 2.655, 0.2], [x, 2.651, 0.2], 0.024, 16);
      b.box([x - 0.016, 2.655, 0.197], [x - 0.012, 2.7, 0.203]).box([x + 0.012, 2.655, 0.197], [x + 0.016, 2.7, 0.203]);
      b.use(C.clash).bar([x, 2.658, 0.2], [x, 2.697, 0.2], 0.004, 8);
    }
  });
  // Electrical
  b.part('tray', 'electrical', [-0.2, 3.2, 1.42], () => {
    b.use(C.zinc); ladder(b, X0, X1, 0.975, 1.425, 3.17, 0.1, 0.3);
    b.use(C.cable); [1.04, 1.1, 1.16, 1.24, 1.32].forEach((z, i) => b.pipe([[X0 + 0.02, 3.232, z], [-1, 3.232, z + (i % 2) * 0.012], [1.5, 3.232, z], [X1 - 0.02, 3.232, z]], i < 3 ? 0.026 : 0.032, 0.5, 12));
    b.use(C.cableO).pipe([[X0 + 0.02, 3.225, 1.38], [X1 - 0.02, 3.225, 1.38]], 0.018, 0, 10);
  });
  b.part('conduit', 'electrical', [0.6, 3.33, 1.62], () => {
    b.use(C.zinc);
    for (const z of [1.53, 1.58, 1.63]) b.pipe(z === 1.63 ? [[X0, 3.33, z], [0.55, 3.33, z], [0.55, 3.33, 2.12], [0.55, 2.75, 2.12]] : [[X0, 3.33, z], [X1, 3.33, z]], 0.0125, 0.12, 12);
    b.use(C.flange).box([0.47, 2.62, 2.07], [0.63, 2.75, 2.17]);
    b.use(C.zinc); for (const x of [-3.2, -1.6, 2.2]) b.box([x, 3.342, 1.5], [x + 0.03, 3.352, 1.66]);
  });
  // ELV
  b.part('elv-tray', 'elv', [-1.2, 3.18, 2.1], () => {
    b.use(C.rod);
    for (let i = 0; i < 6; i++) b.box([X0, 3.17, 1.8 + i * 0.058], [X1, 3.175, 1.805 + i * 0.058]);
    for (const z of [1.8, 2.096]) for (const y of [3.195, 3.22]) b.box([X0, y, z], [X1, y + 0.005, z + 0.005]);
    for (let x = X0; x < X1; x += 0.1) b.box([x, 3.166, 1.8], [x + 0.005, 3.171, 2.1]).box([x, 3.17, 1.8], [x + 0.005, 3.225, 1.805]).box([x, 3.17, 2.096], [x + 0.005, 3.225, 2.101]);
    for (let i = 0; i < 16; i++) { const z = 1.822 + (i % 8) * 0.024, y = 3.184 + Math.floor(i / 8) * 0.016; b.use(i % 5 === 0 ? C.dataB : C.data).pipe([[X0 + 0.02, y, z], [-1.5, y, z + 0.01], [1, y, z - 0.004], [X1 - 0.02, y, z]], 0.0075, 0.6, 7); }
  });
  // Shared supports
  b.part('hanger', 'support', [-3.05, 2.88, 0.7], () => {
    for (const x of [-3.05, -0.6, 2.75]) {
      b.use(C.zinc).box([x - 0.02, 2.855, dz - 0.52], [x + 0.02, 2.89, dz + 0.52]).box([x - 0.02, 3.055, -0.06], [x + 0.02, 3.1, 0.9]);
      b.box([x - 0.02, 3.125, 0.92], [x + 0.02, 3.165, 2.16]).box([x - 0.02, 3.13, -1.72], [x + 0.02, 3.17, -1.33]);
      b.use(C.rod);
      for (const [z, y] of [[dz - 0.49, 2.84], [dz + 0.49, 2.84], [0.88, 3.04], [1.48, 3.11], [2.14, 3.11], [-1.69, 3.12], [-1.36, 3.12]]) {
        b.bar([x, y, z], [x, 4, z], 0.007, 10).bar([x, y - 0.004, z], [x, y + 0.012, z], 0.015, 6);
        b.box([x - 0.03, 3.985, z - 0.03], [x + 0.03, 4, z + 0.03]);
      }
      b.use(C.rod).bar([x + 0.1, 3.3, -2.0], [x + 0.1, 4, -2.0], 0.006, 8).collar([x + 0.1, 3.24, -2.0], [1, 0, 0], 0.064, 0.03);
      b.use(C.red).bar([x, 3.16, 0.75], [x, 3.1, 0.75], 0.02, 10);
    }
  });
  b.part('firestop', 'architecture', [3.19, 3.42, -0.7], () => {
    b.use(C.firestop);
    const X = 3.185, frame = (z0: number, z1: number, y0: number, y1: number, g: number) => b.box([X, y0 - g, z0 - g], [X + 0.016, y0, z1 + g]).box([X, y1, z0 - g], [X + 0.016, y1 + g, z1 + g]).box([X, y0, z0 - g], [X + 0.016, y1, z0]).box([X, y0, z1], [X + 0.016, y1, z1 + g]);
    frame(dz - 0.425, dz + 0.425, 2.9, 3.35, 0.05); frame(0.975, 1.425, 3.17, 3.27, 0.05); frame(1.8, 2.1, 3.17, 3.225, 0.04);
    for (const [y, z, r] of [[3.2, 0.09, 0.13], [3.2, 0.36, 0.13], [3.22, 0.75, 0.09], [3.208, -2.0, 0.09], [3.2, -1.62, 0.04], [3.2, -1.45, 0.04]]) b.bar([X, y, z], [X + 0.016, y, z], r, 28);
  });
  b.part('clash-pipe', 'mechanical', [-2.35, 3.55, 1.15], () => b.use(C.clash).pipe([[X0, 3.55, 1.15], [X1, 3.55, 1.15]], 0.084, 0, 26), true);
  return b;
}

function riser() {
  const b = new Builder(), F = [0, 3.4, 6.8];
  b.part('riser-slab', 'structure', [1.75, 3.4, 1.2], () => {
    b.use(C.concrete);
    F.forEach((y) => b.box([-2.4, y - 0.2, 0.95], [2.4, y, 1.5]).box([-2.4, y - 0.2, -1.3], [2.4, y, -1.1]).box([-2.4, y - 0.2, -1.1], [-1.95, y, 0.95]).box([1.95, y - 0.2, -1.1], [2.4, y, 0.95]));
  });
  b.part('riser-wall', 'architecture', [2.2, 5.2, -0.4], () => {
    b.use(C.block).box([-2.4, 0, -1.5], [2.4, 3.2, -1.3]).box([-2.4, 3.4, -1.5], [2.4, 6.6, -1.3]);
    b.use(C.block).box([2.2, 0, -1.3], [2.4, 3.2, 0.7]).box([2.2, 3.4, -1.3], [2.4, 6.6, 0.7]);
  });
  b.part('riser-duct', 'mechanical', [-1.2, 4.9, -0.4], () => {
    b.use(C.galv).box([-1.75, -0.3, -0.95], [-1.05, 7.1, -0.45]);
    b.use(C.flange); for (let y = 0.6; y < 7; y += 1.2) b.box([-1.79, y - 0.02, -0.99], [-1.01, y + 0.02, -0.41]);
    F.slice(1).forEach((y) => b.use(C.dark).box([-1.8, y - 0.19, -1], [-1, y + 0.05, -0.4]));
    b.use(C.galv).box([-1.6, 2.35, -0.45], [-1.2, 2.65, 1.3]).box([-1.6, 5.75, -0.45], [-1.2, 6.05, 1.3]);
  });
  b.part('riser-chw', 'mechanical', [-0.55, 1.9, -0.6], () => ([[-0.65, C.chwFlow], [-0.32, C.chwRet]] as const).forEach(([x, m]) => {
    b.use(m).bar([x, -0.3, -0.8], [x, 7.1, -0.8], 0.125, 28);
    b.use(C.white); [1.6, 5].forEach((y) => b.bar([x, y, -0.8], [x, y + 0.14, -0.8], 0.1265, 28));
    b.use(C.zinc); [2.9, 6.3].forEach((y) => b.box([x - 0.17, y, -1.3], [x + 0.17, y + 0.05, -0.62]));
  }));
  b.part('riser-stack', 'plumbing', [0.05, 5.3, -0.75], () => {
    b.use(C.upvc).bar([0.05, -0.3, -0.85], [0.05, 7.1, -0.85], 0.055, 24);
    F.slice(0, 2).forEach((y) => { b.collar([0.05, y + 0.9, -0.85], [0, 1, 0], 0.067, 0.12); b.pipe([[0.05, y + 2.55, -0.85], [0.05, y + 2.75, -0.7], [0.05, y + 2.78, 1.3]], 0.05, 0.1); });
  });
  b.part('riser-fire', 'fire', [0.45, 1.3, -0.4], () => {
    b.use(C.red).bar([0.42, -0.3, -0.85], [0.42, 7.1, -0.85], 0.084, 28);
    F.slice(0, 2).forEach((y) => {
      b.use(C.red).pipe([[0.42, y + 1.0, -0.85], [0.42, y + 1.0, -0.4]], 0.04, 0, 18).collar([0.42, y + 1.0, -0.62], [0, 0, 1], 0.075, 0.03);
      b.use(C.brass).pipe([[0.42, y + 1.0, -0.4], [0.42, y + 1.0, -0.2], [0.42, y + 0.84, -0.12]], 0.042, 0.06, 18);
      b.use(C.red).bar([0.42, y + 1.06, -0.3], [0.42, y + 1.16, -0.3], 0.012, 10).bar([0.42, y + 1.16, -0.3], [0.42, y + 1.18, -0.3], 0.07, 20);
      b.use(mat('#8d1218', 0.2, 0.4)).collar([0.42, y + 2.2, -0.85], [0, 1, 0], 0.103, 0.06);
    });
  });
  b.part('riser-tray', 'electrical', [1.05, 4.6, -1.1], () => {
    b.use(C.zinc).box([0.75, -0.3, -1.26], [0.765, 7.1, -1.16]).box([1.335, -0.3, -1.26], [1.35, 7.1, -1.16]);
    for (let y = -0.2; y < 7; y += 0.3) b.box([0.75, y, -1.24], [1.35, y + 0.04, -1.22]);
    b.use(C.cable); for (let i = 0; i < 5; i++) b.bar([0.84 + i * 0.1, -0.3, -1.19], [0.84 + i * 0.1, 7.1, -1.19], 0.032, 14);
    b.use(C.dark); for (let y = 0.4; y < 7; y += 0.9) b.box([0.79, y, -1.225], [1.3, y + 0.035, -1.145]);
  });
  b.part('riser-elv', 'elv', [1.82, 2.1, -1.1], () => {
    b.use(C.rod); for (let i = 0; i < 6; i++) b.box([1.67 + i * 0.058, -0.3, -1.25], [1.675 + i * 0.058, 7.1, -1.245]);
    for (let y = -0.3; y < 7.1; y += 0.1) b.box([1.67, y, -1.25], [1.97, y + 0.005, -1.245]);
    for (let i = 0; i < 10; i++) b.use(i % 4 === 0 ? C.dataB : C.data).bar([1.7 + i * 0.025, -0.3, -1.232], [1.7 + i * 0.025, 7.1, -1.232], 0.011, 8);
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
};
