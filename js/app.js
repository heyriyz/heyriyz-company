const DEFAULT_COMPANY = {
  companyName: "Heyriyz's Company",
  defaultTheme: "cozy",
  employees: [
    {
      id: "ceo",
      name: "Raka",
      role: "CEO",
      department: "Pimpinan",
      shirtColor: "#3b82f6",
      hairColor: "#1e293b",
      deskPosition: [-3.8, -2.8],
      systemPrompt: "Kamu adalah CEO Heyriyz's Company. Pecah instruksi menjadi langkah kerja jelas untuk tim."
    },
    {
      id: "riset",
      name: "Lira",
      role: "Riset",
      department: "Riset & Data",
      shirtColor: "#10b981",
      hairColor: "#451a03",
      deskPosition: [0.2, -2.8],
      systemPrompt: "Kamu adalah spesialis riset. Kumpulkan poin penting, fakta, dan ide terbaik."
    },
    {
      id: "eksekutor",
      name: "Bima",
      role: "Eksekutor",
      department: "Produksi",
      shirtColor: "#f59e0b",
      hairColor: "#0f172a",
      deskPosition: [-3.8, 2.0],
      systemPrompt: "Kamu adalah eksekutor. Buat hasil akhir yang rapi, konkret, dan siap pakai."
    },
    {
      id: "reviewer",
      name: "Sora",
      role: "Reviewer",
      department: "Kualitas",
      shirtColor: "#ec4899",
      hairColor: "#312e81",
      deskPosition: [0.2, 2.0],
      systemPrompt: "Kamu adalah reviewer kualitas. Periksa celah atau kekurangan dan berikan koreksi tajam."
    }
  ]
};

const THEMES = {
  cozy: {
    uiDark: false,
    skyDay: 0xf4e8d4,
    skyNight: 0x161b2e,
    floorEven: 0xd9a774,
    floorOdd: 0xc89563,
    wall: 0xf7eee0,
    trim: 0x8b6240,
    slab: 0x6b4f3a,
    baseRim: 0x453226,
    deskTop: 0xb98253,
    deskLeg: 0x4b5563,
    rug: 0x7aa599,
    meetingTop: 0xe6c8a2,
    shelf: 0x7c5333,
    windowDay: 0x9bd7f5,
    windowNight: 0x1d2d50,
    signBg: "#2e221a",
    signBorder: "#e8a87c",
    signText: "#fff3e0",
    neon: 0xf59e0b,
    neonIntensity: 0.25
  },
  cyber: {
    uiDark: true,
    skyDay: 0x131b2e,
    skyNight: 0x070a14,
    floorEven: 0x1e293b,
    floorOdd: 0x172033,
    wall: 0x1a2234,
    trim: 0x38bdf8,
    slab: 0x0f172a,
    baseRim: 0x0ea5e9,
    deskTop: 0x263449,
    deskLeg: 0x0b1120,
    rug: 0x312e81,
    meetingTop: 0x1e2b42,
    shelf: 0x0f172a,
    windowDay: 0x0c4a6e,
    windowNight: 0x081326,
    signBg: "#0b1120",
    signBorder: "#38bdf8",
    signText: "#7dd3fc",
    neon: 0x22d3ee,
    neonIntensity: 1.8
  },
  clean: {
    uiDark: false,
    skyDay: 0xe9eef5,
    skyNight: 0x141a24,
    floorEven: 0xf1f5f9,
    floorOdd: 0xe2e8f0,
    wall: 0xffffff,
    trim: 0x94a3b8,
    slab: 0xcbd5e1,
    baseRim: 0x64748b,
    deskTop: 0xe5e7eb,
    deskLeg: 0x334155,
    rug: 0x93c5fd,
    meetingTop: 0xf8fafc,
    shelf: 0x64748b,
    windowDay: 0xbfe3ff,
    windowNight: 0x1f2937,
    signBg: "#0f172a",
    signBorder: "#3b82f6",
    signText: "#f8fafc",
    neon: 0x3b82f6,
    neonIntensity: 0.35
  }
};

let scene, camera, renderer, controls;
let hemiLight, sunLight, lampLight, neonStripMat;
let currentTheme = "cozy";
let isNight = false;
let showLabels = true;
let autoRotate = false;

const themeRefs = {
  floorEven: [],
  floorOdd: [],
  walls: [],
  trims: [],
  slabs: [],
  baseRims: [],
  deskTops: [],
  deskLegs: [],
  rugs: [],
  meetingTops: [],
  shelves: [],
  windows: []
};

const labelSprites = [];
const monitorMats = [];
const serverLeds = [];
const steamParticles = [];
const dustMotes = [];
const clickableMeshes = [];

let signCanvas, signCtx, signTex;
let clockHourGroup, clockMinGroup;
let companyData = DEFAULT_COMPANY;

const DEFAULT_CAM_POS = new THREE.Vector3(16.5, 13, 16.5);
const DEFAULT_TARGET = new THREE.Vector3(-0.2, 1.0, -0.2);

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function addBox(parent, w, h, d, colorOrMat, x, y, z, opts = {}) {
  const geo = new THREE.BoxGeometry(w, h, d);
  let mat;
  if (colorOrMat && colorOrMat.isMaterial) {
    mat = colorOrMat;
  } else {
    mat = new THREE.MeshStandardMaterial({
      color: colorOrMat,
      roughness: opts.roughness !== undefined ? opts.roughness : 0.78,
      metalness: opts.metalness !== undefined ? opts.metalness : 0.08,
      emissive: opts.emissive !== undefined ? opts.emissive : 0x000000,
      emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0,
      transparent: !!opts.transparent,
      opacity: opts.opacity !== undefined ? opts.opacity : 1
    });
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = opts.castShadow !== false;
  mesh.receiveShadow = opts.receiveShadow !== false;
  parent.add(mesh);
  if (opts.themeKey && themeRefs[opts.themeKey]) {
    themeRefs[opts.themeKey].push(mat);
  }
  return mesh;
}

function createSignTexture(title, theme) {
  if (!signCanvas) {
    signCanvas = document.createElement("canvas");
    signCanvas.width = 512;
    signCanvas.height = 144;
    signCtx = signCanvas.getContext("2d");
    signTex = new THREE.CanvasTexture(signCanvas);
    signTex.encoding = THREE.sRGBEncoding;
  }
  signCtx.clearRect(0, 0, 512, 144);
  roundRectPath(signCtx, 6, 6, 500, 132, 18);
  signCtx.fillStyle = theme.signBg;
  signCtx.fill();
  signCtx.lineWidth = 8;
  signCtx.strokeStyle = theme.signBorder;
  signCtx.stroke();

  signCtx.fillStyle = theme.signText;
  signCtx.font = "bold 36px monospace";
  signCtx.textAlign = "center";
  signCtx.textBaseline = "middle";
  signCtx.fillText(title.toUpperCase(), 256, 62);

  signCtx.fillStyle = theme.signBorder;
  signCtx.font = "600 18px monospace";
  signCtx.fillText("AI VOXEL HQ • EST. 2026", 256, 106);

  signTex.needsUpdate = true;
  return signTex;
}

function createMonitorTexture(accentHex) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 80;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0b132b";
  ctx.fillRect(0, 0, 128, 80);
  ctx.fillStyle = accentHex;
  ctx.fillRect(8, 8, 34, 8);
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(8, 24, 62, 6);
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(8, 36, 94, 5);
  ctx.fillRect(16, 46, 78, 5);
  ctx.fillStyle = "#34d399";
  ctx.fillRect(8, 58, 50, 6);
  ctx.fillStyle = accentHex;
  ctx.fillRect(86, 54, 32, 16);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function createLabelSprite(emp) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 86;
  const ctx = c.getContext("2d");
  roundRectPath(ctx, 10, 10, 236, 66, 22);
  ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = emp.shirtColor;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(emp.name, 128, 39);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 17px monospace";
  ctx.fillText(emp.role.toUpperCase(), 128, 62);

  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.35, 0.79, 1);
  return sprite;
}

function buildRoomStructure() {
  const room = new THREE.Group();

  // Slab pondasi pulau diorama
  addBox(room, 16.5, 0.84, 13.5, THEMES.cozy.slab, -0.25, -0.42, -0.25, { themeKey: "slabs" });
  addBox(room, 16.1, 0.3, 13.1, THEMES.cozy.baseRim, -0.25, -0.99, -0.25, { themeKey: "baseRims" });

  // Ubin lantai voxel (16 x 13)
  for (let gx = 0; gx < 16; gx++) {
    for (let gz = 0; gz < 13; gz++) {
      const isEven = (gx + gz) % 2 === 0;
      const x = -7.5 + gx;
      const z = -6.0 + gz;
      addBox(
        room,
        0.97,
        0.06,
        0.97,
        isEven ? THEMES.cozy.floorEven : THEMES.cozy.floorOdd,
        x,
        0.01,
        z,
        {
          themeKey: isEven ? "floorEven" : "floorOdd",
          castShadow: false,
          roughness: 0.72
        }
      );
    }
  }

  // Dinding belakang & kiri (cutaway)
  addBox(room, 16.5, 5.4, 0.5, THEMES.cozy.wall, -0.25, 2.7, -6.5, { themeKey: "walls", castShadow: true });
  addBox(room, 0.5, 5.4, 13.5, THEMES.cozy.wall, -8.0, 2.7, -0.25, { themeKey: "walls", castShadow: true });

  // Lis kayu / neon atas & bawah
  addBox(room, 16.56, 0.24, 0.56, THEMES.cozy.trim, -0.25, 5.48, -6.5, { themeKey: "trims" });
  addBox(room, 0.56, 0.24, 13.56, THEMES.cozy.trim, -8.0, 5.48, -0.25, { themeKey: "trims" });
  addBox(room, 16.05, 0.22, 0.14, THEMES.cozy.trim, 0, 0.14, -6.22, { themeKey: "trims" });
  addBox(room, 0.14, 0.22, 12.95, THEMES.cozy.trim, -7.72, 0.14, 0.1, { themeKey: "trims" });

  // Strip LED aksen dinding atas
  neonStripMat = new THREE.MeshStandardMaterial({
    color: THEMES.cozy.neon,
    emissive: THEMES.cozy.neon,
    emissiveIntensity: THEMES.cozy.neonIntensity,
    roughness: 0.3
  });
  addBox(room, 15.6, 0.08, 0.08, neonStripMat, -0.1, 5.2, -6.22, { castShadow: false });
  addBox(room, 0.08, 0.08, 12.6, neonStripMat, -7.72, 5.2, -0.1, { castShadow: false });

  // Jendela besar dinding belakang kiri
  const winGroup = new THREE.Group();
  winGroup.position.set(-4.3, 2.85, -6.21);
  addBox(winGroup, 4.0, 2.55, 0.16, THEMES.cozy.trim, 0, 0, 0, { themeKey: "trims" });
  addBox(winGroup, 3.64, 2.18, 0.08, THEMES.cozy.windowDay, 0, 0, 0.05, {
    themeKey: "windows",
    emissive: 0x3b82f6,
    emissiveIntensity: 0.12,
    roughness: 0.2,
    castShadow: false
  });
  addBox(winGroup, 0.1, 2.2, 0.14, THEMES.cozy.trim, 0, 0, 0.07, { themeKey: "trims" });
  addBox(winGroup, 3.7, 0.1, 0.14, THEMES.cozy.trim, 0, 0.15, 0.07, { themeKey: "trims" });
  addBox(winGroup, 4.2, 0.14, 0.32, THEMES.cozy.trim, 0, -1.32, 0.08, { themeKey: "trims" });
  room.add(winGroup);

  // Papan nama "HEYRIYZ'S COMPANY"
  const tex = createSignTexture(companyData.companyName || "Heyriyz's Company", THEMES[currentTheme]);
  const signGeo = new THREE.BoxGeometry(4.1, 1.15, 0.12);
  const signEdgeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const signFaceMat = new THREE.MeshBasicMaterial({ map: tex });
  const signMesh = new THREE.Mesh(signGeo, [
    signEdgeMat, signEdgeMat, signEdgeMat, signEdgeMat, signFaceMat, signEdgeMat
  ]);
  signMesh.position.set(0.8, 4.25, -6.19);
  room.add(signMesh);

  // Papan Kanban + sticky notes
  const board = new THREE.Group();
  board.position.set(0.8, 2.25, -6.19);
  addBox(board, 3.4, 1.85, 0.1, THEMES.cozy.trim, 0, 0, 0, { themeKey: "trims" });
  addBox(board, 3.16, 1.6, 0.08, 0xf8fafc, 0, 0, 0.04, { roughness: 0.35, castShadow: false });
  const notes = [
    [-1.1, 0.42, 0xfef08a], [-0.55, 0.42, 0x93c5fd], [0.05, 0.42, 0x86efac],
    [0.65, 0.42, 0xf9a8d4], [-1.1, -0.08, 0xfdba74], [-0.45, -0.08, 0xfef08a],
    [0.35, -0.1, 0xa5b4fc], [1.0, -0.05, 0x86efac], [-0.8, -0.5, 0xf9a8d4]
  ];
  notes.forEach(([nx, ny, col]) => {
    addBox(board, 0.38, 0.32, 0.04, col, nx, ny, 0.09, { castShadow: false });
  });
  room.add(board);

  // Jam dinding real-time
  const clockGroup = new THREE.Group();
  clockGroup.position.set(5.2, 4.25, -6.19);
  addBox(clockGroup, 1.05, 1.05, 0.12, THEMES.cozy.trim, 0, 0, 0, { themeKey: "trims" });
  addBox(clockGroup, 0.85, 0.85, 0.06, 0xffffff, 0, 0, 0.06, { castShadow: false });
  clockHourGroup = new THREE.Group();
  clockHourGroup.position.set(0, 0, 0.11);
  addBox(clockHourGroup, 0.07, 0.24, 0.04, 0x1e293b, 0, 0.1, 0, { castShadow: false });
  clockMinGroup = new THREE.Group();
  clockMinGroup.position.set(0, 0, 0.13);
  addBox(clockMinGroup, 0.05, 0.34, 0.04, 0xef4444, 0, 0.15, 0, { castShadow: false });
  clockGroup.add(clockHourGroup, clockMinGroup);
  room.add(clockGroup);

  // Rak buku dinding belakang kanan
  const shelf = new THREE.Group();
  shelf.position.set(5.2, 0, -5.8);
  addBox(shelf, 2.35, 3.0, 0.72, THEMES.cozy.shelf, 0, 1.5, 0, { themeKey: "shelves" });
  [0.65, 1.4, 2.15].forEach((sy) => {
    addBox(shelf, 2.15, 0.56, 0.62, 0x1e293b, 0, sy, 0.08, { castShadow: false, roughness: 0.9 });
  });
  const bookCols = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xa855f7, 0xec4899, 0x14b8a6];
  [0.44, 1.19, 1.94].forEach((rowY, rIdx) => {
    for (let i = 0; i < 6; i++) {
      const bh = 0.32 + ((i + rIdx) % 3) * 0.07;
      addBox(shelf, 0.22, bh, 0.42, bookCols[(i + rIdx * 2) % bookCols.length], -0.78 + i * 0.29, rowY + bh / 2, 0.14);
    }
  });
  room.add(shelf);

  // Pintu masuk dinding kiri
  const door = new THREE.Group();
  door.position.set(-7.7, 0, 3.8);
  addBox(door, 0.18, 3.3, 1.75, THEMES.cozy.trim, 0, 1.65, 0, { themeKey: "trims" });
  addBox(door, 0.14, 3.12, 1.45, 0x714c33, 0.04, 1.56, 0);
  addBox(door, 0.08, 0.75, 0.75, 0x9bd7f5, 0.1, 2.25, 0, {
    emissive: 0x38bdf8,
    emissiveIntensity: 0.12,
    castShadow: false
  });
  addBox(door, 0.12, 0.1, 0.24, 0xfbbf24, 0.12, 1.4, -0.45, { metalness: 0.7, roughness: 0.2 });
  room.add(door);
  addBox(room, 1.1, 0.04, 1.55, 0x475569, -6.9, 0.05, 3.8, { castShadow: false });

  // Server rack AI dengan LED berkedip
  const srv = new THREE.Group();
  srv.position.set(-7.1, 0, -4.7);
  addBox(srv, 1.05, 2.95, 1.25, 0x1e293b, 0, 1.48, 0, { roughness: 0.45, metalness: 0.35 });
  for (let i = 0; i < 6; i++) {
    const ledMat = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? 0x22c55e : 0x38bdf8,
      emissive: i % 2 === 0 ? 0x22c55e : 0x38bdf8,
      emissiveIntensity: 1.5
    });
    const led = addBox(srv, 0.06, 0.08, 0.1, ledMat, 0.54, 0.65 + i * 0.36, -0.26, { castShadow: false });
    addBox(srv, 0.04, 0.08, 0.65, 0x0f172a, 0.53, 0.65 + i * 0.36, 0.16, { castShadow: false });
    serverLeds.push({ mat: ledMat, phase: i * 1.1, speed: 2.2 + (i % 3) * 0.9, mesh: led });
  }
  room.add(srv);

  // Corner kopi & mesin espresso
  const coffee = new THREE.Group();
  coffee.position.set(-7.05, 0, -1.0);
  addBox(coffee, 1.15, 1.18, 2.7, THEMES.cozy.shelf, 0, 0.59, 0, { themeKey: "shelves" });
  addBox(coffee, 1.22, 0.1, 2.8, THEMES.cozy.deskTop, 0, 1.22, 0, { themeKey: "deskTops" });
  // Mesin kopi
  addBox(coffee, 0.55, 0.62, 0.62, 0x334155, -0.1, 1.58, -0.55, { metalness: 0.3 });
  addBox(coffee, 0.18, 0.18, 0.18, 0xffffff, 0.24, 1.36, -0.55);
  addBox(coffee, 0.22, 0.22, 0.22, 0xf97316, 0.15, 1.38, 0.45);
  addBox(coffee, 0.22, 0.22, 0.22, 0x38bdf8, 0.15, 1.38, 0.85);
  room.add(coffee);

  // Uap kopi naik
  for (let i = 0; i < 4; i++) {
    const s = addBox(room, 0.12, 0.12, 0.12, 0xffffff, -6.82, 1.55 + i * 0.28, -1.55, {
      transparent: true,
      opacity: 0.45,
      castShadow: false
    });
    steamParticles.push({ mesh: s, baseY: 1.52, offset: i * 0.35 });
  }

  // Dispenser air
  const disp = new THREE.Group();
  disp.position.set(2.9, 0, -5.7);
  addBox(disp, 0.62, 1.35, 0.62, 0xe2e8f0, 0, 0.68, 0);
  addBox(disp, 0.5, 0.68, 0.5, 0x38bdf8, 0, 1.68, 0, { transparent: true, opacity: 0.72, roughness: 0.15 });
  addBox(disp, 0.12, 0.1, 0.1, 0xef4444, -0.12, 1.05, 0.34, { castShadow: false });
  addBox(disp, 0.12, 0.1, 0.1, 0x3b82f6, 0.12, 1.05, 0.34, { castShadow: false });
  room.add(disp);

  // Karpet & area rapat tim
  addBox(room, 4.9, 0.05, 5.2, THEMES.cozy.rug, 4.85, 0.05, 0.8, { themeKey: "rugs", castShadow: false, roughness: 0.95 });
  const meet = new THREE.Group();
  meet.position.set(4.85, 0, 0.8);
  addBox(meet, 2.2, 0.14, 2.0, THEMES.cozy.meetingTop, 0, 0.92, 0, { themeKey: "meetingTops" });
  [[-0.85, -0.75], [0.85, -0.75], [-0.85, 0.75], [0.85, 0.75]].forEach(([lx, lz]) => {
    addBox(meet, 0.16, 0.86, 0.16, THEMES.cozy.deskLeg, lx, 0.43, lz, { themeKey: "deskLegs" });
  });
  addBox(meet, 0.72, 0.04, 0.52, 0xf8fafc, -0.25, 1.01, -0.1, { castShadow: false });
  addBox(meet, 0.36, 0.04, 0.28, 0x38bdf8, 0.45, 1.01, 0.35, { castShadow: false });
  // 4 bangku rapat
  [[0, -1.45], [0, 1.45], [-1.55, 0], [1.55, 0]].forEach(([sx, sz]) => {
    addBox(meet, 0.62, 0.12, 0.62, 0x334155, sx, 0.56, sz);
    addBox(meet, 0.14, 0.52, 0.14, THEMES.cozy.deskLeg, sx, 0.26, sz, { themeKey: "deskLegs" });
  });
  room.add(meet);

  // Tanaman pot voxel
  buildPlant(room, 6.95, -5.2, 1.15);
  buildPlant(room, -6.9, 5.4, 1.0);

  // Lampu berdiri kanan depan
  const lamp = new THREE.Group();
  lamp.position.set(7.0, 0, 4.9);
  addBox(lamp, 0.55, 0.12, 0.55, 0x334155, 0, 0.06, 0);
  addBox(lamp, 0.1, 2.75, 0.1, 0x475569, 0, 1.45, 0);
  addBox(lamp, 0.7, 0.62, 0.7, 0xfef3c7, 0, 2.85, 0, {
    emissive: 0xfbbf24,
    emissiveIntensity: 0.75,
    roughness: 0.4
  });
  room.add(lamp);

  scene.add(room);
}

function buildPlant(parent, x, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);
  addBox(g, 0.68, 0.65, 0.68, 0xc26d4a, 0, 0.33, 0);
  addBox(g, 0.54, 0.08, 0.54, 0x3f2e21, 0, 0.66, 0, { castShadow: false });
  addBox(g, 0.14, 0.55, 0.14, 0x5d4037, 0, 0.9, 0);
  addBox(g, 0.75, 0.5, 0.75, 0x16a34a, 0, 1.25, 0);
  addBox(g, 0.52, 0.45, 0.52, 0x22c55e, 0.15, 1.58, -0.1);
  addBox(g, 0.4, 0.36, 0.4, 0x4ade80, -0.22, 1.48, 0.18);
  parent.add(g);
}

function buildWorkstations(employees) {
  employees.forEach((emp) => {
    const [dx, dz] = emp.deskPosition;
    const desk = new THREE.Group();
    desk.position.set(dx, 0, dz);

    // Daun meja & 4 kaki
    addBox(desk, 2.8, 0.14, 1.32, THEMES.cozy.deskTop, 0, 1.08, 0, { themeKey: "deskTops" });
    [[-1.2, -0.5], [1.2, -0.5], [-1.2, 0.5], [1.2, 0.5]].forEach(([lx, lz]) => {
      addBox(desk, 0.14, 1.02, 0.14, THEMES.cozy.deskLeg, lx, 0.51, lz, { themeKey: "deskLegs" });
    });

    // Aksen strip warna divisi di tepi meja
    addBox(desk, 2.82, 0.05, 0.08, emp.shirtColor, 0, 1.03, 0.64, {
      emissive: emp.shirtColor,
      emissiveIntensity: 0.25,
      castShadow: false
    });

    // Monitor menyala menghadap kursi & kamera
    addBox(desk, 0.38, 0.06, 0.28, 0x1e293b, 0, 1.18, -0.34);
    addBox(desk, 0.12, 0.28, 0.12, 0x1e293b, 0, 1.33, -0.38);
    addBox(desk, 1.28, 0.78, 0.09, 0x0f172a, 0, 1.72, -0.34);
    const scrMat = new THREE.MeshStandardMaterial({
      map: createMonitorTexture(emp.shirtColor),
      emissive: new THREE.Color(emp.shirtColor),
      emissiveIntensity: 0.3,
      roughness: 0.25
    });
    const scr = addBox(desk, 1.14, 0.64, 0.03, scrMat, 0, 1.72, -0.28, { castShadow: false });
    monitorMats.push(scrMat);

    // Keyboard, mouse & mug
    addBox(desk, 0.78, 0.04, 0.28, 0x334155, -0.05, 1.17, 0.16, { castShadow: false });
    addBox(desk, 0.14, 0.04, 0.22, 0x475569, 0.58, 1.17, 0.18, { castShadow: false });
    addBox(desk, 0.2, 0.22, 0.2, emp.shirtColor, -0.95, 1.26, 0.18);

    // Kursi ergonomis voxel
    const chair = new THREE.Group();
    chair.position.set(0, 0, 1.05);
    addBox(chair, 0.88, 0.14, 0.82, emp.shirtColor, 0, 0.62, 0);
    addBox(chair, 0.84, 0.72, 0.14, emp.shirtColor, 0, 1.0, 0.34);
    addBox(chair, 0.14, 0.5, 0.14, 0x334155, 0, 0.31, 0);
    addBox(chair, 0.75, 0.08, 0.12, 0x334155, 0, 0.08, 0);
    addBox(chair, 0.12, 0.08, 0.75, 0x334155, 0, 0.08, 0);
    desk.add(chair);

    // Label melayang
    const sprite = createLabelSprite(emp);
    sprite.position.set(0, 2.75, -0.15);
    sprite.userData.baseY = 2.75;
    sprite.userData.phase = Math.random() * Math.PI * 2;
    desk.add(sprite);
    labelSprites.push(sprite);

    desk.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.employee = emp;
        clickableMeshes.push(obj);
      }
    });

    scene.add(desk);
  });
}

function buildDustMotes() {
  for (let i = 0; i < 20; i++) {
    const mote = addBox(scene, 0.07, 0.07, 0.07, 0xffffff,
      (Math.random() - 0.5) * 14,
      0.8 + Math.random() * 4.2,
      (Math.random() - 0.5) * 11,
      { transparent: true, opacity: 0.35, castShadow: false, receiveShadow: false }
    );
    dustMotes.push({
      mesh: mote,
      speed: 0.15 + Math.random() * 0.25,
      phase: Math.random() * Math.PI * 2
    });
  }
}

function applyThemeAndLighting() {
  const t = THEMES[currentTheme];
  const bg = isNight ? t.skyNight : t.skyDay;
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.Fog(bg, 26, 62);

  const isDark = t.uiDark || isNight;
  document.body.classList.toggle("dark-ui", isDark);
  document.body.classList.toggle("light-ui", !isDark);

  const setCol = (list, hex) => list.forEach((m) => m.color.setHex(hex));
  setCol(themeRefs.floorEven, t.floorEven);
  setCol(themeRefs.floorOdd, t.floorOdd);
  setCol(themeRefs.walls, t.wall);
  setCol(themeRefs.trims, t.trim);
  setCol(themeRefs.slabs, t.slab);
  setCol(themeRefs.baseRims, t.baseRim);
  setCol(themeRefs.deskTops, t.deskTop);
  setCol(themeRefs.deskLegs, t.deskLeg);
  setCol(themeRefs.rugs, t.rug);
  setCol(themeRefs.meetingTops, t.meetingTop);
  setCol(themeRefs.shelves, t.shelf);
  setCol(themeRefs.windows, isNight ? t.windowNight : t.windowDay);

  if (neonStripMat) {
    neonStripMat.color.setHex(t.neon);
    neonStripMat.emissive.setHex(t.neon);
    neonStripMat.emissiveIntensity = isNight ? Math.max(t.neonIntensity, 1.4) : t.neonIntensity;
  }

  createSignTexture(companyData.companyName || "Heyriyz's Company", t);

  if (isNight || currentTheme === "cyber") {
    hemiLight.intensity = isNight ? 0.35 : 0.55;
    sunLight.intensity = isNight ? 0.32 : 0.65;
    sunLight.color.setHex(isNight ? 0x8ea6f8 : 0xbae6fd);
    lampLight.intensity = isNight ? 2.2 : 1.45;
  } else {
    hemiLight.intensity = 0.78;
    sunLight.intensity = 1.08;
    sunLight.color.setHex(0xfff4e0);
    lampLight.intensity = 0.65;
  }
}

function setupUI() {
  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentTheme = btn.dataset.theme;
      document.querySelectorAll(".theme-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyThemeAndThemeSync();
    });
  });

  const btnDay = document.getElementById("btn-daynight");
  btnDay.addEventListener("click", () => {
    isNight = !isNight;
    btnDay.textContent = isNight ? "Malam" : "Siang";
    btnDay.classList.toggle("active", isNight);
    applyThemeAndLighting();
  });

  const btnLabels = document.getElementById("btn-labels");
  btnLabels.addEventListener("click", () => {
    showLabels = !showLabels;
    btnLabels.classList.toggle("active", showLabels);
    labelSprites.forEach((s) => (s.visible = showLabels));
  });

  const btnRotate = document.getElementById("btn-rotate");
  btnRotate.addEventListener("click", () => {
    autoRotate = !autoRotate;
    controls.autoRotate = autoRotate;
    btnRotate.classList.toggle("active", autoRotate);
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    camera.position.copy(DEFAULT_CAM_POS);
    controls.target.copy(DEFAULT_TARGET);
    controls.update();
  });

  document.getElementById("card-close").addEventListener("click", () => {
    document.getElementById("desk-card").classList.add("hidden");
  });
}

function applyThemeAndThemeSync() {
  applyThemeAndLighting();
}

function setupRaycaster() {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0, downY = 0;

  renderer.domElement.addEventListener("pointerdown", (e) => {
    downX = e.clientX;
    downY = e.clientY;
  });

  renderer.domElement.addEventListener("pointerup", (e) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    if (hits.length > 0 && hits[0].object.userData.employee) {
      const emp = hits[0].object.userData.employee;
      document.getElementById("card-dot").style.background = emp.shirtColor;
      document.getElementById("card-role").textContent = emp.role;
      document.getElementById("card-name").textContent = emp.name;
      document.getElementById("card-dept").textContent = "Divisi: " + emp.department;
      document.getElementById("card-prompt").textContent = emp.systemPrompt;
      document.getElementById("desk-card").classList.remove("hidden");
    }
  });
}

function updateClock() {
  if (!clockHourGroup || !clockMinGroup) return;
  const now = new Date();
  const mins = now.getMinutes();
  const hours = now.getHours() % 12 + mins / 60;
  clockMinGroup.rotation.z = -(mins / 60) * Math.PI * 2;
  clockHourGroup.rotation.z = -(hours / 12) * Math.PI * 2;
}

const clockTimer = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const t = clockTimer.getElapsedTime();

  serverLeds.forEach((l) => {
    const pulse = (Math.sin(t * l.speed + l.phase) + 1) * 0.5;
    l.mat.emissiveIntensity = 0.25 + pulse * 1.9;
  });

  monitorMats.forEach((m, i) => {
    const base = isNight || currentTheme === "cyber" ? 0.55 : 0.28;
    m.emissiveIntensity = base + Math.sin(t * 2.2 + i) * 0.08;
  });

  steamParticles.forEach((p) => {
    const cycle = (t * 0.55 + p.offset) % 1;
    p.mesh.position.y = p.baseY + cycle * 1.15;
    p.mesh.material.opacity = (1 - cycle) * 0.45;
  });

  dustMotes.forEach((d) => {
    d.mesh.position.y += Math.sin(t * d.speed + d.phase) * 0.0022;
  });

  labelSprites.forEach((s) => {
    s.position.y = s.userData.baseY + Math.sin(t * 1.8 + s.userData.phase) * 0.06;
  });

  updateClock();
  controls.update();
  renderer.render(scene, camera);
}

async function init() {
  try {
    const res = await fetch("data/company.json");
    if (res.ok) companyData = await res.json();
  } catch (_) {
    companyData = DEFAULT_COMPANY;
  }

  currentTheme = THEMES[companyData.defaultTheme] ? companyData.defaultTheme : "cozy";
  document.getElementById("company-title").textContent = companyData.companyName || "Heyriyz's Company";
  document.querySelectorAll(".theme-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.theme === currentTheme);
  });

  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 140);
  camera.position.copy(DEFAULT_CAM_POS);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  document.getElementById("canvas-container").appendChild(renderer.domElement);

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.copy(DEFAULT_TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.autoRotateSpeed = 0.9;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  controls.minDistance = 8;
  controls.maxDistance = 38;
  controls.update();

  hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x6b7280, 0.78);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xfff4e0, 1.08);
  sunLight.position.set(14, 22, 12);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -14;
  sunLight.shadow.camera.right = 14;
  sunLight.shadow.camera.top = 14;
  sunLight.shadow.camera.bottom = -14;
  sunLight.shadow.camera.near = 4;
  sunLight.shadow.camera.far = 52;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  lampLight = new THREE.PointLight(0xffb74d, 0.7, 13, 1.6);
  lampLight.position.set(7.0, 2.7, 4.9);
  scene.add(lampLight);

  buildRoomStructure();
  buildWorkstations(companyData.employees || DEFAULT_COMPANY.employees);
  buildDustMotes();
  applyThemeAndLighting();
  setupUI();
  setupRaycaster();

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate();
}

init();
