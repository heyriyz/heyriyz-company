const STORAGE_KEY = "heyriyz_company_v2";
const PREFS_KEY = "heyriyz_prefs_v1";

const DEFAULT_COMPANY = {
  companyName: "Heyriyz's Company",
  defaultTheme: "cozy",
  employees: [
    {
      id: "ceo",
      name: "Raka",
      role: "Showrunner",
      department: "Executive Suite",
      shirtColor: "#3b82f6",
      hairColor: "#1e293b",
      hairStyle: "spiky",
      accessory: "tie",
      skinColor: "#e0ac69",
      deskPosition: [-8.0, -5.8],
      systemPrompt: "Kamu adalah CEO & Showrunner Heyriyz's Company. Tentukan topik harian, bagi tugas ke tim, dan rangkum keputusan final siap eksekusi."
    },
    {
      id: "riset",
      name: "Lira",
      role: "Trend Researcher",
      department: "Intel Lab",
      shirtColor: "#10b981",
      hairColor: "#451a03",
      hairStyle: "bob",
      accessory: "glasses",
      skinColor: "#f1c27d",
      deskPosition: [0.0, -5.8],
      systemPrompt: "Kamu adalah Trend Researcher di Intel Lab. Cari ide topik viral, sudut pandang unik, dan target audiens untuk TikTok, Shorts, dan Reels."
    },
    {
      id: "script",
      name: "Nadia",
      role: "Scriptwriter",
      department: "Writers' Room",
      shirtColor: "#f43f5e",
      hairColor: "#3b0764",
      hairStyle: "bun",
      accessory: "badge",
      skinColor: "#ffdbac",
      deskPosition: [6.3, -5.8],
      systemPrompt: "Kamu adalah Scriptwriter & Hook Specialist. Tulis naskah video 30-60 detik dengan hook 3 detik pertama yang kuat, judul, caption, dan hashtag."
    },
    {
      id: "director",
      name: "Bima",
      role: "Voxel Director",
      department: "Writers' Room",
      shirtColor: "#f59e0b",
      hairColor: "#0f172a",
      hairStyle: "cap",
      accessory: "headset",
      skinColor: "#c68642",
      deskPosition: [9.7, -5.8],
      systemPrompt: "Kamu adalah Voxel Director. Ubah naskah menjadi storyboard visual animasi pixel 3D: daftar adegan, karakter, ekspresi, gerak kamera, dan durasi."
    },
    {
      id: "sound",
      name: "Sora",
      role: "Sound & TTS",
      department: "Studio 3D & Audio",
      shirtColor: "#ec4899",
      hairColor: "#312e81",
      hairStyle: "bob",
      accessory: "headset",
      skinColor: "#ffdbac",
      deskPosition: [-2.3, 6.0],
      systemPrompt: "Kamu adalah Sound & TTS Engineer. Tentukan karakter suara, intonasi, efek suara (SFX), dan suasana musik latar untuk setiap adegan."
    },
    {
      id: "editor",
      name: "Arga",
      role: "3D Render & Editor",
      department: "Studio 3D & Audio",
      shirtColor: "#06b6d4",
      hairColor: "#1e293b",
      hairStyle: "short",
      accessory: "glasses",
      skinColor: "#e0ac69",
      deskPosition: [2.3, 6.0],
      systemPrompt: "Kamu adalah 3D Render & Editor. Rancang pacing potongan adegan, gaya subtitle dinamis, thumbnail, dan checklist akhir sebelum export MP4 9:16."
    }
  ]
};

// 6 meja inti + 3 slot ekspansi (Broadcast & Server)
const DESK_SLOTS = [
  [-8.0, -5.8], [0.0, -5.8], [6.3, -5.8], [9.7, -5.8],
  [-2.3, 6.0], [2.3, 6.0],
  [6.4, 5.8], [9.6, 5.8], [-8.0, 5.8]
];

const ZONES = [
  { id: "exec", label: "EXECUTIVE SUITE", x: -8.0, z: -4.75, rugColor: 0x3b82f6, cam: [-8.0, 8.2, 3.8], target: [-8.0, 0.8, -4.8] },
  { id: "intel", label: "INTEL LAB", x: 0.0, z: -4.75, rugColor: 0x10b981, cam: [0.0, 8.2, 3.8], target: [0.0, 0.8, -4.8] },
  { id: "writers", label: "WRITERS' ROOM", x: 8.0, z: -4.75, rugColor: 0xf59e0b, cam: [8.0, 8.5, 4.0], target: [8.0, 0.8, -4.8] },
  { id: "lounge", label: "SERVER & LOUNGE", x: -8.0, z: 4.75, rugColor: 0x64748b, cam: [-8.0, 8.2, 13.0], target: [-8.0, 0.8, 4.6] },
  { id: "studio", label: "STUDIO 3D & AUDIO", x: 0.0, z: 4.75, rugColor: 0x8b5cf6, cam: [0.0, 8.2, 13.2], target: [0.0, 1.0, 4.1] },
  { id: "broadcast", label: "BROADCAST & QC", x: 8.0, z: 4.75, rugColor: 0x06b6d4, cam: [8.0, 8.2, 13.0], target: [8.0, 0.8, 4.6] }
];

// Titik kumpul briefing di panggung Studio 3D
const MEETING_SPOTS = [
  { x: -1.1, z: 3.1, sit: false },
  { x: 0.0, z: 2.9, sit: false },
  { x: 1.1, z: 3.1, sit: false },
  { x: -1.2, z: 4.1, sit: false },
  { x: 0.0, z: 4.2, sit: false },
  { x: 1.2, z: 4.1, sit: false },
  { x: -1.9, z: 0.0, sit: false },
  { x: 1.9, z: 0.0, sit: false }
];

const ROLE_PRESETS = {
  dev: {
    role: "QC & Compliance", department: "Broadcast & QC", shirtColor: "#0ea5e9",
    hairStyle: "short", accessory: "glasses",
    prompt: "Kamu adalah QC & Compliance Specialist. Audit durasi, ejaan subtitle, kualitas hook, dan kepatuhan aturan TikTok, YouTube, serta Instagram."
  },
  design: {
    role: "Social Publisher", department: "Broadcast & QC", shirtColor: "#a855f7",
    hairStyle: "bob", accessory: "badge",
    prompt: "Kamu adalah Social Publisher. Susun jadwal tayang terbaik, optimasi judul/deskripsi SEO, dan checklist upload lintas platform."
  },
  copy: {
    role: "Growth & Affiliate", department: "Executive Suite", shirtColor: "#f43f5e",
    hairStyle: "bun", accessory: "tie",
    prompt: "Kamu adalah Growth & Monetization Lead. Rancang strategi affiliate, CTA natural, dan analisis peningkatan retensi penonton."
  },
  finance: {
    role: "Ops & Quota Guard", department: "Server & Lounge", shirtColor: "#16a34a",
    hairStyle: "short", accessory: "headset",
    prompt: "Kamu adalah Ops & Quota Guard. Pantau antrean render, pemakaian kuota API gratis, serta pencadangan file proyek."
  },
  qa: {
    role: "Programmer", department: "Intel Lab", shirtColor: "#eab308",
    hairStyle: "cap", accessory: "headset",
    prompt: "Kamu adalah Automation Engineer. Bantu rancang skrip Python, FFmpeg, dan alur otomatis n8n untuk produksi video."
  }
};

const WORK_BUBBLES = {
  Showrunner: ["Susun jadwal...", "Cek target harian", "Arahkan tim", "Approve draft"],
  "Trend Researcher": ["Cari topik viral", "Cek tren FYP", "Riset kompetitor", "Catat insight"],
  Scriptwriter: ["Tulis hook 3 dtk", "Rapikan dialog", "Buat caption", "Pilih hashtag"],
  "Voxel Director": ["Atur sudut kamera", "Susun scene.json", "Posisi aktor", "Cek pacing"],
  "Sound & TTS": ["Set suara karakter", "Pilih SFX", "Mix musik latar", "Cek subtitle"],
  "3D Render & Editor": ["Render panggung", "Cek frame 9:16", "Siapkan thumbnail", "Export MP4"]
};

const MEETING_LINES = [
  "Topik hari ini siap!", "Hook 3 detik aman.", "Scene 3D sudah disusun.",
  "Audio & SFX beres!", "Siap masuk panggung.", "Gas menuju upload!"
];

const THEMES = {
  cozy: {
    uiDark: false, skyDay: 0xf4e8d4, skyNight: 0x161b2e,
    floorEven: 0xd9a774, floorOdd: 0xc89563, corridor: 0xead7be,
    wall: 0xf7eee0, trim: 0x8b6240, slab: 0x6b4f3a, baseRim: 0x453226,
    deskTop: 0xb98253, deskLeg: 0x4b5563, shelf: 0x7c5333,
    windowDay: 0x9bd7f5, windowNight: 0x1d2d50,
    signBg: "#2e221a", signBorder: "#e8a87c", signText: "#fff3e0",
    neon: 0xf59e0b, neonIntensity: 0.25, glass: 0x93c5fd
  },
  cyber: {
    uiDark: true, skyDay: 0x131b2e, skyNight: 0x070a14,
    floorEven: 0x1e293b, floorOdd: 0x172033, corridor: 0x0f172a,
    wall: 0x1a2234, trim: 0x38bdf8, slab: 0x0f172a, baseRim: 0x0ea5e9,
    deskTop: 0x263449, deskLeg: 0x0b1120, shelf: 0x0f172a,
    windowDay: 0x0c4a6e, windowNight: 0x081326,
    signBg: "#0b1120", signBorder: "#38bdf8", signText: "#7dd3fc",
    neon: 0x22d3ee, neonIntensity: 1.8, glass: 0x38bdf8
  },
  clean: {
    uiDark: false, skyDay: 0xe9eef5, skyNight: 0x141a24,
    floorEven: 0xf1f5f9, floorOdd: 0xe2e8f0, corridor: 0xffffff,
    wall: 0xffffff, trim: 0x94a3b8, slab: 0xcbd5e1, baseRim: 0x64748b,
    deskTop: 0xe5e7eb, deskLeg: 0x334155, shelf: 0x64748b,
    windowDay: 0xbfe3ff, windowNight: 0x1f2937,
    signBg: "#0f172a", signBorder: "#3b82f6", signText: "#f8fafc",
    neon: 0x3b82f6, neonIntensity: 0.35, glass: 0x60a5fa
  }
};

const STATE_LABELS = {
  typing: "Bekerja di divisi",
  thinking: "Cek papan ide",
  coffee: "Istirahat di Lounge",
  water: "Cek Server & Ops",
  meeting: "Briefing di Studio 3D",
  wave: "Menyapa",
  walking: "Berjalan lewat koridor",
  ai_wait: "Menunggu giliran AI",
  speaking: "Menjawab misi AI"
};

let scene, camera, renderer, controls;
let hemiLight, sunLight, lampLight, studioSpotMat, neonStripMat;
let currentTheme = "cozy";
let isNight = false;
let showLabels = true;
let soundEnabled = true;
let autoRotate = false;
let selectedId = null;
let focusGoal = null;
let meetingTicker = 0;
let meetingSpeakerIdx = 0;
let toastTimer = null;
let audioCtx = null;

let aiSettings = window.HeyriyzAI.loadSettings();
let isMissionRunning = false;
let activeSpeakerId = null;
let missionAbortController = null;
let currentMissionRecord = null;

const themeRefs = {
  floorEven: [], floorOdd: [], corridor: [], walls: [], trims: [], slabs: [], baseRims: [],
  deskTops: [], deskLegs: [], shelves: [], windows: [], glass: []
};

const serverLeds = [];
const steamParticles = [];
const dustMotes = [];
const clickableMeshes = [];
const runtimes = [];

let signCanvas, signCtx, signTex;
let clockHourGroup, clockMinGroup;
let companyData = JSON.parse(JSON.stringify(DEFAULT_COMPANY));
let repoBaseline = JSON.parse(JSON.stringify(DEFAULT_COMPANY));

const DEFAULT_CAM_POS = new THREE.Vector3(21.5, 17.5, 22.0);
const DEFAULT_TARGET = new THREE.Vector3(0.0, 0.8, 0.0);
const FLOOR_Y = 0.04;

function escapeHtml(str) {
  return window.HeyriyzAI.escapeHtml(str);
}

function removeFromArray(arr, item) {
  const idx = arr.indexOf(item);
  if (idx !== -1) arr.splice(idx, 1);
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 2900);
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({
      theme: currentTheme, isNight, showLabels, soundEnabled
    }));
  } catch (_) {}
}

function playSound(type) {
  if (!soundEnabled) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});

    const now = audioCtx.currentTime;
    const tone = (freq, start, dur, gainVal, endFreq = null) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + start);
      if (endFreq !== null) osc.frequency.linearRampToValueAtTime(endFreq, now + start + dur);
      gain.gain.setValueAtTime(0.0001, now + start);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    };

    if (type === "step") tone(480, 0, 0.09, 0.04, 620);
    else if (type === "done") {
      tone(523.25, 0, 0.14, 0.05);
      tone(659.25, 0.11, 0.15, 0.05);
      tone(783.99, 0.22, 0.24, 0.055);
    } else if (type === "recruit") {
      tone(440, 0, 0.09, 0.045, 660);
      tone(660, 0.09, 0.14, 0.045, 880);
    } else if (type === "error") {
      tone(240, 0, 0.14, 0.045, 200);
      tone(190, 0.16, 0.16, 0.04, 160);
    } else if (type === "click") tone(600, 0, 0.045, 0.022);
  } catch (_) {}
}

function lerpAngle(current, target, alpha) {
  const diff = ((target - current + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return current + diff * alpha;
}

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
  const mat = colorOrMat && colorOrMat.isMaterial
    ? colorOrMat
    : new THREE.MeshStandardMaterial({
        color: colorOrMat,
        roughness: opts.roughness !== undefined ? opts.roughness : 0.78,
        metalness: opts.metalness !== undefined ? opts.metalness : 0.08,
        emissive: opts.emissive !== undefined ? opts.emissive : 0x000000,
        emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0,
        transparent: !!opts.transparent,
        opacity: opts.opacity !== undefined ? opts.opacity : 1
      });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = opts.castShadow !== false;
  mesh.receiveShadow = opts.receiveShadow !== false;
  parent.add(mesh);
  if (opts.themeKey && themeRefs[opts.themeKey]) themeRefs[opts.themeKey].push(mat);
  if (opts.trackMats) opts.trackMats.push({ key: opts.themeKey || null, mat });
  return mesh;
}

function createSignTexture(title, theme) {
  if (!signCanvas) {
    signCanvas = document.createElement("canvas");
    signCanvas.width = 640;
    signCanvas.height = 144;
    signCtx = signCanvas.getContext("2d");
    signTex = new THREE.CanvasTexture(signCanvas);
    signTex.encoding = THREE.sRGBEncoding;
  }
  signCtx.clearRect(0, 0, 640, 144);
  roundRectPath(signCtx, 6, 6, 628, 132, 18);
  signCtx.fillStyle = theme.signBg;
  signCtx.fill();
  signCtx.lineWidth = 8;
  signCtx.strokeStyle = theme.signBorder;
  signCtx.stroke();
  signCtx.fillStyle = theme.signText;
  signCtx.font = "bold 40px monospace";
  signCtx.textAlign = "center";
  signCtx.textBaseline = "middle";
  signCtx.fillText(title.toUpperCase(), 320, 62);
  signCtx.fillStyle = theme.signBorder;
  signCtx.font = "600 18px monospace";
  signCtx.fillText("6-DIVISION AI VIDEO STUDIO • EST. 2026", 320, 108);
  signTex.needsUpdate = true;
  return signTex;
}

function createZonePlaque(text, accentHex) {
  const c = document.createElement("canvas");
  c.width = 360;
  c.height = 68;
  const ctx = c.getContext("2d");
  roundRectPath(ctx, 6, 6, 348, 56, 14);
  ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#" + accentHex.toString(16).padStart(6, "0");
  ctx.stroke();
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 24px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 180, 35);

  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.6), mat);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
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
  c.height = 82;
  const ctx = c.getContext("2d");
  roundRectPath(ctx, 10, 8, 236, 64, 22);
  ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = emp.shirtColor;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(emp.name.slice(0, 14), 128, 36);
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "bold 15px monospace";
  ctx.fillText(emp.role.toUpperCase().slice(0, 18), 128, 58);

  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.9, 0.61, 1);
  sprite.position.set(0, 2.22, 0);
  sprite.renderOrder = 18;
  sprite.visible = showLabels;
  return sprite;
}

function wrapTwoLines(ctx, text, maxWidth) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  if (!words.length) return [""];
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (ctx.measureText(test).width <= maxWidth) line = test;
    else {
      if (line) lines.push(line);
      line = w;
      if (lines.length === 1) break;
    }
  }
  if (line && lines.length < 2) lines.push(line);
  if (lines.length === 2 && ctx.measureText(lines[1]).width > maxWidth) {
    while (lines[1].length > 3 && ctx.measureText(lines[1] + "…").width > maxWidth) {
      lines[1] = lines[1].slice(0, -1);
    }
    lines[1] += "…";
  }
  return lines;
}

function createBubbleSystem(accentColor) {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.encoding = THREE.sRGBEncoding;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, opacity: 0 });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.75, 0.88, 1);
  sprite.position.set(0, 3.0, 0);
  sprite.renderOrder = 24;
  sprite.visible = false;

  return {
    sprite, lastKey: "", timer: 0, sticky: false,
    set(text, duration = 3.2, opts = {}) {
      const sticky = !!opts.sticky;
      const borderCol = opts.borderColor || accentColor;
      const bgCol = opts.bgColor || "#ffffff";
      const textCol = opts.textColor || "#0f172a";
      const key = text + "|" + borderCol + "|" + bgCol;
      this.timer = duration;
      this.sticky = sticky;

      if (this.lastKey !== key) {
        this.lastKey = key;
        ctx.clearRect(0, 0, 400, 128);
        roundRectPath(ctx, 14, 10, 372, 88, 24);
        ctx.fillStyle = bgCol;
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = borderCol;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(184, 96);
        ctx.lineTo(200, 120);
        ctx.lineTo(216, 96);
        ctx.closePath();
        ctx.fillStyle = bgCol;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = borderCol;
        ctx.stroke();
        ctx.fillRect(187, 91, 26, 9);

        ctx.fillStyle = textCol;
        ctx.font = "bold 23px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const lines = wrapTwoLines(ctx, text, 332);
        if (lines.length === 1) ctx.fillText(lines[0], 200, 54);
        else {
          ctx.fillText(lines[0], 200, 40);
          ctx.fillText(lines[1], 200, 68);
        }
        tex.needsUpdate = true;
      }
      sprite.visible = true;
      mat.opacity = 1;
    },
    clear() {
      this.sticky = false;
      this.timer = 0;
      sprite.visible = false;
      mat.opacity = 0;
    },
    tick(dt) {
      if (this.sticky) {
        mat.opacity = 1;
        return;
      }
      if (this.timer > 0) {
        this.timer -= dt;
        mat.opacity = this.timer < 0.45 ? Math.max(0, this.timer / 0.45) : 1;
        if (this.timer <= 0) {
          sprite.visible = false;
          mat.opacity = 0;
        }
      }
    }
  };
}

function addGlassDivider(parent, w, h, d, x, y, z) {
  addBox(parent, w, 0.14, d, THEMES.cozy.trim, x, 0.08, z, { themeKey: "trims", castShadow: false });
  addBox(parent, w, h, d * 0.6, THEMES.cozy.glass, x, y, z, {
    themeKey: "glass", transparent: true, opacity: 0.24, roughness: 0.12, castShadow: false
  });
  addBox(parent, w, 0.07, d, THEMES.cozy.trim, x, y + h / 2 + 0.03, z, { themeKey: "trims", castShadow: false });
}

function buildCampusStructure() {
  const campus = new THREE.Group();

  // Pondasi lantai besar 24 x 16
  addBox(campus, 24.8, 0.84, 16.8, THEMES.cozy.slab, 0, -0.42, 0, { themeKey: "slabs" });
  addBox(campus, 24.2, 0.3, 16.2, THEMES.cozy.baseRim, 0, -0.99, 0, { themeKey: "baseRims" });

  // Ubin dasar & koridor tengah
  for (let gx = 0; gx < 24; gx++) {
    for (let gz = 0; gz < 16; gz++) {
      const wx = -11.5 + gx;
      const wz = -7.5 + gz;
      const isCorridor = wz > -1.6 && wz < 1.6;
      const isEven = (gx + gz) % 2 === 0;
      const key = isCorridor ? "corridor" : (isEven ? "floorEven" : "floorOdd");
      addBox(campus, 0.97, 0.06, 0.97, THEMES.cozy[key], wx, 0.01, wz, {
        themeKey: key, castShadow: false, roughness: 0.72
      });
    }
  }

  // Karpet/aksen tipis per ruangan & plakat lantai
  ZONES.forEach((zone) => {
    addBox(campus, 7.1, 0.03, 5.6, zone.rugColor, zone.x, 0.045, zone.z, {
      transparent: true, opacity: 0.22, castShadow: false, roughness: 0.9
    });
    const plaqueZ = zone.z < 0 ? -1.85 : 1.85;
    const plaque = createZonePlaque(zone.label, zone.rugColor);
    plaque.position.set(zone.x, 0.075, plaqueZ);
    campus.add(plaque);
  });

  // Dinding belakang & kiri (model cutaway agar orbit selalu lega)
  addBox(campus, 24.8, 5.0, 0.5, THEMES.cozy.wall, 0, 2.5, -8.15, { themeKey: "walls" });
  addBox(campus, 0.5, 5.0, 16.8, THEMES.cozy.wall, -12.15, 2.5, 0, { themeKey: "walls" });
  addBox(campus, 24.9, 0.22, 0.56, THEMES.cozy.trim, 0, 5.08, -8.15, { themeKey: "trims" });
  addBox(campus, 0.56, 0.22, 16.9, THEMES.cozy.trim, -12.15, 5.08, 0, { themeKey: "trims" });

  neonStripMat = new THREE.MeshStandardMaterial({
    color: THEMES.cozy.neon, emissive: THEMES.cozy.neon,
    emissiveIntensity: THEMES.cozy.neonIntensity, roughness: 0.3
  });
  addBox(campus, 23.6, 0.08, 0.08, neonStripMat, 0, 4.82, -7.86, { castShadow: false });
  addBox(campus, 0.08, 0.08, 15.8, neonStripMat, -11.86, 4.82, 0, { castShadow: false });

  // Sekat kaca antar ruangan (menyisakan koridor tengah & pintu masuk lega)
  // Vertikal belakang: x = -4 dan x = +4
  addGlassDivider(campus, 0.14, 1.5, 6.2, -4.0, 0.85, -4.8);
  addGlassDivider(campus, 0.14, 1.5, 6.2, 4.0, 0.85, -4.8);
  // Vertikal depan: x = -4 dan x = +4
  addGlassDivider(campus, 0.14, 1.2, 6.0, -4.0, 0.7, 4.8);
  addGlassDivider(campus, 0.14, 1.2, 6.0, 4.0, 0.7, 4.8);
  // Horizontal pemisah koridor (berlubang di tengah tiap ruangan!)
  [-10.4, -5.6, -2.4, 2.4, 5.6, 10.4].forEach((px) => {
    addGlassDivider(campus, 2.5, 1.1, 0.14, px, 0.65, -1.55);
    addGlassDivider(campus, 2.5, 0.85, 0.14, px, 0.52, 1.55);
  });

  // Papan nama utama perusahaan di dinding belakang tengah
  const tex = createSignTexture(companyData.companyName || "Heyriyz's Company", THEMES[currentTheme]);
  const signEdgeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  const signMesh = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.25, 0.14),
    [signEdgeMat, signEdgeMat, signEdgeMat, signEdgeMat, new THREE.MeshBasicMaterial({ map: tex }), signEdgeMat]
  );
  signMesh.position.set(0.0, 4.05, -7.83);
  campus.add(signMesh);

  // Jendela besar di Executive Suite & Writers' Room
  [-8.0, 8.0].forEach((wx) => {
    const win = new THREE.Group();
    win.position.set(wx, 2.9, -7.84);
    addBox(win, 4.2, 2.2, 0.16, THEMES.cozy.trim, 0, 0, 0, { themeKey: "trims" });
    addBox(win, 3.85, 1.85, 0.08, THEMES.cozy.windowDay, 0, 0, 0.05, {
      themeKey: "windows", emissive: 0x3b82f6, emissiveIntensity: 0.12, roughness: 0.2, castShadow: false
    });
    addBox(win, 0.1, 1.9, 0.14, THEMES.cozy.trim, 0, 0, 0.07, { themeKey: "trims" });
    campus.add(win);
  });

  // Papan Kanban di Intel Lab (belakang tengah)
  const board = new THREE.Group();
  board.position.set(0.0, 2.25, -7.83);
  addBox(board, 3.8, 1.85, 0.1, THEMES.cozy.trim, 0, 0, 0, { themeKey: "trims" });
  addBox(board, 3.56, 1.6, 0.08, 0xf8fafc, 0, 0, 0.04, { roughness: 0.35, castShadow: false });
  [
    [-1.2, 0.42, 0xfef08a], [-0.55, 0.42, 0x93c5fd], [0.15, 0.42, 0x86efac],
    [0.85, 0.42, 0xf9a8d4], [-1.15, -0.08, 0xfdba74], [-0.4, -0.08, 0xfef08a],
    [0.45, -0.1, 0xa5b4fc], [1.1, -0.05, 0x86efac], [-0.8, -0.5, 0xf9a8d4]
  ].forEach(([nx, ny, col]) => addBox(board, 0.42, 0.32, 0.04, col, nx, ny, 0.09, { castShadow: false }));
  campus.add(board);

  // Jam dinding di dekat Writers' Room
  const clockGroup = new THREE.Group();
  clockGroup.position.set(4.1, 3.95, -7.83);
  addBox(clockGroup, 1.0, 1.0, 0.12, THEMES.cozy.trim, 0, 0, 0, { themeKey: "trims" });
  addBox(clockGroup, 0.8, 0.8, 0.06, 0xffffff, 0, 0, 0.06, { castShadow: false });
  clockHourGroup = new THREE.Group();
  clockHourGroup.position.set(0, 0, 0.11);
  addBox(clockHourGroup, 0.07, 0.22, 0.04, 0x1e293b, 0, 0.09, 0, { castShadow: false });
  clockMinGroup = new THREE.Group();
  clockMinGroup.position.set(0, 0, 0.13);
  addBox(clockMinGroup, 0.05, 0.32, 0.04, 0xef4444, 0, 0.13, 0, { castShadow: false });
  clockGroup.add(clockHourGroup, clockMinGroup);
  campus.add(clockGroup);

  // === ZONA 4: PANGGUNG SYUTING STUDIO 3D & AUDIO ===
  const studio = new THREE.Group();
  studio.position.set(0.0, 0, 3.45);
  addBox(studio, 4.1, 0.2, 2.7, 0x1e293b, 0, 0.1, 0, { roughness: 0.55 });
  studioSpotMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.0, roughness: 0.25
  });
  addBox(studio, 4.2, 0.06, 0.08, studioSpotMat, 0, 0.2, 1.38, { castShadow: false });
  addBox(studio, 4.2, 0.06, 0.08, studioSpotMat, 0, 0.2, -1.38, { castShadow: false });
  addBox(studio, 0.08, 0.06, 2.8, studioSpotMat, -2.08, 0.2, 0, { castShadow: false });
  addBox(studio, 0.08, 0.06, 2.8, studioSpotMat, 2.08, 0.2, 0, { castShadow: false });

  // Lampu sorot studio di dua sudut depan panggung
  [-2.45, 2.45].forEach((lx) => {
    addBox(studio, 0.1, 2.0, 0.1, 0x334155, lx, 1.0, -0.95);
    addBox(studio, 0.5, 0.08, 0.5, 0x1e293b, lx, 0.05, -0.95);
    addBox(studio, 0.36, 0.28, 0.32, 0xfef08a, lx, 2.08, -0.82, {
      emissive: 0xfde047, emissiveIntensity: 1.2, castShadow: false
    });
  });

  // Kamera rig di atas tripod menghadap panggung
  addBox(studio, 0.08, 1.15, 0.08, 0x334155, 0, 0.58, 2.15);
  addBox(studio, 0.48, 0.32, 0.52, 0x0f172a, 0, 1.28, 2.12);
  addBox(studio, 0.22, 0.22, 0.22, 0x38bdf8, 0, 1.28, 1.82, { emissive: 0x38bdf8, emissiveIntensity: 0.7 });
  addBox(studio, 0.1, 0.1, 0.1, 0xef4444, 0.18, 1.46, 2.08, { emissive: 0xef4444, emissiveIntensity: 1.4, castShadow: false });
  campus.add(studio);

  // === ZONA 5: BROADCAST & QC ===
  const broadcast = new THREE.Group();
  broadcast.position.set(8.0, 0, 3.6);
  addBox(broadcast, 4.6, 0.14, 1.1, THEMES.cozy.deskTop, 0, 0.95, 0, { themeKey: "deskTops" });
  addBox(broadcast, 0.16, 0.9, 0.9, THEMES.cozy.deskLeg, -2.0, 0.45, 0, { themeKey: "deskLegs" });
  addBox(broadcast, 0.16, 0.9, 0.9, THEMES.cozy.deskLeg, 2.0, 0.45, 0, { themeKey: "deskLegs" });
  // 3 monitor status platform: TikTok, YouTube Shorts, Reels
  [[-1.4, 0xec4899], [0.0, 0xef4444], [1.4, 0xa855f7]].forEach(([mx, col]) => {
    const mMat = new THREE.MeshStandardMaterial({
      map: createMonitorTexture("#" + col.toString(16).padStart(6, "0")),
      emissive: new THREE.Color(col), emissiveIntensity: 0.45, roughness: 0.25
    });
    addBox(broadcast, 1.2, 0.85, 0.1, 0x0f172a, mx, 1.5, -0.15);
    addBox(broadcast, 1.08, 0.72, 0.04, mMat, mx, 1.5, -0.09, { castShadow: false });
  });
  campus.add(broadcast);

  // === ZONA 6: SERVER & LOUNGE ===
  const srv = new THREE.Group();
  srv.position.set(-10.8, 0, 3.2);
  addBox(srv, 1.05, 2.95, 1.35, 0x1e293b, 0, 1.48, 0, { roughness: 0.45, metalness: 0.35 });
  for (let i = 0; i < 6; i++) {
    const ledMat = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? 0x22c55e : 0x38bdf8,
      emissive: i % 2 === 0 ? 0x22c55e : 0x38bdf8,
      emissiveIntensity: 1.5
    });
    addBox(srv, 0.06, 0.08, 0.1, ledMat, 0.54, 0.65 + i * 0.36, -0.26, { castShadow: false });
    addBox(srv, 0.04, 0.08, 0.65, 0x0f172a, 0.53, 0.65 + i * 0.36, 0.18, { castShadow: false });
    serverLeds.push({ mat: ledMat, phase: i * 1.1, speed: 2.2 + (i % 3) * 0.9 });
  }
  campus.add(srv);

  const coffee = new THREE.Group();
  coffee.position.set(-10.75, 0, 5.9);
  addBox(coffee, 1.15, 1.18, 2.5, THEMES.cozy.shelf, 0, 0.59, 0, { themeKey: "shelves" });
  addBox(coffee, 1.22, 0.1, 2.6, THEMES.cozy.deskTop, 0, 1.22, 0, { themeKey: "deskTops" });
  addBox(coffee, 0.55, 0.62, 0.62, 0x334155, -0.1, 1.58, -0.5, { metalness: 0.3 });
  addBox(coffee, 0.18, 0.18, 0.18, 0xffffff, 0.24, 1.36, -0.5);
  addBox(coffee, 0.22, 0.22, 0.22, 0xf97316, 0.15, 1.38, 0.4);
  addBox(coffee, 0.22, 0.22, 0.22, 0x38bdf8, 0.15, 1.38, 0.8);
  campus.add(coffee);

  for (let i = 0; i < 4; i++) {
    const s = addBox(campus, 0.12, 0.12, 0.12, 0xffffff, -10.52, 1.55 + i * 0.28, 5.4, {
      transparent: true, opacity: 0.45, castShadow: false
    });
    steamParticles.push({ mesh: s, baseY: 1.52, offset: i * 0.35 });
  }

  // Rak buku di Executive Suite
  const shelf = new THREE.Group();
  shelf.position.set(-10.9, 0, -6.4);
  addBox(shelf, 1.0, 2.8, 2.2, THEMES.cozy.shelf, 0, 1.4, 0, { themeKey: "shelves" });
  const bookCols = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0xa855f7];
  [0.65, 1.35, 2.05].forEach((rowY, rIdx) => {
    for (let i = 0; i < 5; i++) {
      addBox(shelf, 0.45, 0.35, 0.22, bookCols[(i + rIdx) % bookCols.length], 0.3, rowY, -0.7 + i * 0.35, { castShadow: false });
    }
  });
  campus.add(shelf);

  // Tanaman hias & lampu sudut
  buildPlant(campus, 11.1, -6.8, 1.15);
  buildPlant(campus, -11.0, 0.0, 1.0);
  buildPlant(campus, 11.0, 0.0, 1.0);

  const lamp = new THREE.Group();
  lamp.position.set(-5.0, 0, 6.7);
  addBox(lamp, 0.52, 0.12, 0.52, 0x334155, 0, 0.06, 0);
  addBox(lamp, 0.1, 2.65, 0.1, 0x475569, 0, 1.4, 0);
  addBox(lamp, 0.68, 0.58, 0.68, 0xfef3c7, 0, 2.75, 0, { emissive: 0xfbbf24, emissiveIntensity: 0.75, roughness: 0.4 });
  campus.add(lamp);

  scene.add(campus);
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

function buildDeskMesh(emp) {
  const t = THEMES[currentTheme];
  const [dx, dz] = emp.deskPosition;
  const desk = new THREE.Group();
  desk.position.set(dx, 0, dz);
  const trackMats = [];

  addBox(desk, 2.6, 0.14, 1.28, t.deskTop, 0, 1.08, 0, { themeKey: "deskTops", trackMats });
  [[-1.12, -0.48], [1.12, -0.48], [-1.12, 0.48], [1.12, 0.48]].forEach(([lx, lz]) => {
    addBox(desk, 0.14, 1.02, 0.14, t.deskLeg, lx, 0.51, lz, { themeKey: "deskLegs", trackMats });
  });
  addBox(desk, 2.62, 0.05, 0.08, emp.shirtColor, 0, 1.03, 0.62, {
    emissive: emp.shirtColor, emissiveIntensity: 0.25, castShadow: false
  });
  addBox(desk, 0.36, 0.06, 0.26, 0x1e293b, 0, 1.18, -0.32);
  addBox(desk, 0.12, 0.28, 0.12, 0x1e293b, 0, 1.33, -0.36);
  addBox(desk, 1.22, 0.74, 0.09, 0x0f172a, 0, 1.72, -0.32);
  const monitorMat = new THREE.MeshStandardMaterial({
    map: createMonitorTexture(emp.shirtColor),
    emissive: new THREE.Color(emp.shirtColor),
    emissiveIntensity: 0.32, roughness: 0.25
  });
  addBox(desk, 1.08, 0.6, 0.03, monitorMat, 0, 1.72, -0.26, { castShadow: false });
  addBox(desk, 0.74, 0.04, 0.26, 0x334155, -0.05, 1.17, 0.16, { castShadow: false });
  addBox(desk, 0.14, 0.04, 0.2, 0x475569, 0.54, 1.17, 0.18, { castShadow: false });
  addBox(desk, 0.2, 0.22, 0.2, emp.shirtColor, -0.9, 1.26, 0.18);

  const chair = new THREE.Group();
  chair.position.set(0, 0, 1.0);
  addBox(chair, 0.86, 0.14, 0.8, emp.shirtColor, 0, 0.62, 0);
  addBox(chair, 0.82, 0.7, 0.14, emp.shirtColor, 0, 1.0, 0.33);
  addBox(chair, 0.14, 0.5, 0.14, 0x334155, 0, 0.31, 0);
  addBox(chair, 0.72, 0.08, 0.12, 0x334155, 0, 0.08, 0);
  addBox(chair, 0.12, 0.08, 0.72, 0x334155, 0, 0.08, 0);
  desk.add(chair);

  desk.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.employeeId = emp.id;
      clickableMeshes.push(obj);
    }
  });
  scene.add(desk);
  return { desk, trackMats, monitorMat };
}

function buildVoxelCharacter(emp) {
  const skin = emp.skinColor || "#f1c27d";
  const hair = emp.hairColor || "#1e293b";
  const hairStyle = emp.hairStyle || "short";
  const accessory = emp.accessory || "badge";

  const root = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.46, 0.62, 24),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(emp.shirtColor), transparent: true, opacity: 0.9, side: THREE.DoubleSide
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  ring.visible = false;
  root.add(ring);

  const body = new THREE.Group();
  root.add(body);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(0.13, 0.52, 0);
  addBox(leftLeg, 0.21, 0.42, 0.22, 0x1f2937, 0, -0.21, 0);
  addBox(leftLeg, 0.22, 0.12, 0.28, 0x0f172a, 0, -0.46, 0.03);
  body.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(-0.13, 0.52, 0);
  addBox(rightLeg, 0.21, 0.42, 0.22, 0x1f2937, 0, -0.21, 0);
  addBox(rightLeg, 0.22, 0.12, 0.28, 0x0f172a, 0, -0.46, 0.03);
  body.add(rightLeg);

  addBox(body, 0.52, 0.52, 0.3, emp.shirtColor, 0, 0.78, 0);
  addBox(body, 0.22, 0.08, 0.22, skin, 0, 1.05, 0);

  if (accessory === "tie") {
    addBox(body, 0.24, 0.07, 0.04, 0xffffff, 0, 1.0, 0.15);
    addBox(body, 0.08, 0.32, 0.04, 0x0f172a, 0, 0.8, 0.16);
    addBox(body, 0.1, 0.07, 0.04, 0xef4444, 0, 0.65, 0.16);
  } else {
    addBox(body, 0.11, 0.14, 0.03, 0xffffff, 0.14, 0.85, 0.16, { castShadow: false });
    addBox(body, 0.08, 0.04, 0.035, 0x38bdf8, 0.14, 0.89, 0.162, { castShadow: false });
  }

  const leftArm = new THREE.Group();
  leftArm.position.set(0.35, 1.0, 0);
  addBox(leftArm, 0.18, 0.32, 0.18, emp.shirtColor, 0, -0.16, 0);
  addBox(leftArm, 0.16, 0.13, 0.16, skin, 0, -0.37, 0);
  body.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.35, 1.0, 0);
  addBox(rightArm, 0.18, 0.32, 0.18, emp.shirtColor, 0, -0.16, 0);
  addBox(rightArm, 0.16, 0.13, 0.16, skin, 0, -0.37, 0);
  const heldCup = new THREE.Group();
  heldCup.position.set(0, -0.4, 0.12);
  addBox(heldCup, 0.14, 0.16, 0.14, 0xffffff, 0, 0, 0, { castShadow: false });
  addBox(heldCup, 0.1, 0.04, 0.1, 0x6f4e37, 0, 0.07, 0, { castShadow: false });
  heldCup.visible = false;
  rightArm.add(heldCup);
  body.add(rightArm);

  const head = new THREE.Group();
  head.position.set(0, 1.08, 0);
  addBox(head, 0.56, 0.52, 0.52, skin, 0, 0.26, 0);

  const leftEye = addBox(head, 0.08, 0.1, 0.03, 0x0f172a, 0.12, 0.26, 0.262, { castShadow: false });
  const rightEye = addBox(head, 0.08, 0.1, 0.03, 0x0f172a, -0.12, 0.26, 0.262, { castShadow: false });
  addBox(head, 0.03, 0.03, 0.032, 0xffffff, 0.135, 0.285, 0.268, { castShadow: false });
  addBox(head, 0.03, 0.03, 0.032, 0xffffff, -0.105, 0.285, 0.268, { castShadow: false });
  addBox(head, 0.08, 0.045, 0.025, 0xfda4af, 0.19, 0.18, 0.26, { transparent: true, opacity: 0.7, castShadow: false });
  addBox(head, 0.08, 0.045, 0.025, 0xfda4af, -0.19, 0.18, 0.26, { transparent: true, opacity: 0.7, castShadow: false });
  addBox(head, 0.12, 0.03, 0.025, 0x7c2d12, 0, 0.14, 0.262, { castShadow: false });

  if (hairStyle === "cap") {
    addBox(head, 0.6, 0.18, 0.56, emp.shirtColor, 0, 0.49, 0);
    addBox(head, 0.54, 0.06, 0.26, emp.shirtColor, 0, 0.42, 0.34);
    addBox(head, 0.58, 0.22, 0.1, hair, 0, 0.29, -0.25);
  } else {
    addBox(head, 0.6, 0.16, 0.56, hair, 0, 0.5, 0);
    addBox(head, 0.6, 0.36, 0.11, hair, 0, 0.28, -0.25);
    addBox(head, 0.58, 0.09, 0.09, hair, 0, 0.41, 0.24);
    if (hairStyle === "bob") {
      addBox(head, 0.1, 0.44, 0.48, hair, 0.29, 0.24, -0.02);
      addBox(head, 0.1, 0.44, 0.48, hair, -0.29, 0.24, -0.02);
    } else if (hairStyle === "spiky") {
      addBox(head, 0.16, 0.16, 0.16, hair, -0.14, 0.62, 0.08);
      addBox(head, 0.18, 0.2, 0.18, hair, 0.04, 0.65, -0.02);
      addBox(head, 0.15, 0.14, 0.15, hair, 0.18, 0.6, 0.1);
    } else if (hairStyle === "bun") {
      addBox(head, 0.26, 0.24, 0.22, hair, 0, 0.52, -0.35);
      addBox(head, 0.1, 0.3, 0.22, hair, 0.29, 0.3, -0.1);
      addBox(head, 0.1, 0.3, 0.22, hair, -0.29, 0.3, -0.1);
    } else {
      addBox(head, 0.08, 0.2, 0.22, hair, 0.28, 0.34, -0.12);
      addBox(head, 0.08, 0.2, 0.22, hair, -0.28, 0.34, -0.12);
    }
  }

  if (accessory === "glasses") {
    addBox(head, 0.17, 0.13, 0.03, 0x0f172a, 0.125, 0.26, 0.278, { transparent: true, opacity: 0.45, castShadow: false });
    addBox(head, 0.17, 0.13, 0.03, 0x0f172a, -0.125, 0.26, 0.278, { transparent: true, opacity: 0.45, castShadow: false });
    addBox(head, 0.08, 0.03, 0.03, 0x0f172a, 0, 0.27, 0.28, { castShadow: false });
  } else if (accessory === "headset") {
    addBox(head, 0.68, 0.06, 0.09, 0x1e293b, 0, 0.6, 0);
    addBox(head, 0.1, 0.22, 0.22, 0x38bdf8, 0.33, 0.26, 0, { emissive: 0x38bdf8, emissiveIntensity: 0.45, castShadow: false });
    addBox(head, 0.1, 0.22, 0.22, 0x38bdf8, -0.33, 0.26, 0, { emissive: 0x38bdf8, emissiveIntensity: 0.45, castShadow: false });
    addBox(head, 0.03, 0.03, 0.22, 0x1e293b, 0.32, 0.18, 0.16, { castShadow: false });
  }

  body.add(head);

  const labelSprite = createLabelSprite(emp);
  root.add(labelSprite);
  const bubble = createBubbleSystem(emp.shirtColor);
  root.add(bubble.sprite);

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.userData.employeeId = emp.id;
      clickableMeshes.push(obj);
    }
  });
  scene.add(root);

  return {
    root, body, head, leftLeg, rightLeg, leftArm, rightArm,
    leftEye, rightEye, heldCup, ring, labelSprite, bubble
  };
}

function findFreeDeskSlot() {
  for (const [sx, sz] of DESK_SLOTS) {
    const taken = runtimes.some(
      (r) => r.data.deskPosition && Math.hypot(r.data.deskPosition[0] - sx, r.data.deskPosition[1] - sz) < 0.8
    );
    if (!taken) return [sx, sz];
  }
  return null;
}

// Jalur pintar lewat pintu masing-masing ruangan & koridor tengah (Z = 0)
function roomDoorX(x) {
  if (x < -4.0) return -8.0;
  if (x > 4.0) return 8.0;
  return 0.0;
}

function buildPath(fx, fz, tx, tz) {
  const pts = [];
  const sameRoom = Math.sign(fz) === Math.sign(tz) && roomDoorX(fx) === roomDoorX(tx);
  if (sameRoom || Math.hypot(tx - fx, tz - fz) < 2.2) {
    pts.push({ x: tx, z: tz });
    return pts;
  }

  const startDoorX = roomDoorX(fx);
  const endDoorX = roomDoorX(tx);

  // Keluar ke koridor tengah
  if (Math.abs(fz) > 1.2) {
    pts.push({ x: startDoorX, z: fz < 0 ? -3.0 : 2.6 });
    pts.push({ x: startDoorX, z: 0.0 });
  }
  // Jalan di koridor tengah ke pintu ruangan tujuan
  if (Math.abs(endDoorX - startDoorX) > 0.3) {
    pts.push({ x: endDoorX, z: 0.0 });
  }
  // Masuk ke ruangan tujuan
  if (Math.abs(tz) > 1.2) {
    pts.push({ x: endDoorX, z: tz < 0 ? -3.0 : 2.6 });
  }
  pts.push({ x: tx, z: tz });

  const cleaned = [];
  for (const p of pts) {
    const prev = cleaned[cleaned.length - 1];
    if (!prev || Math.hypot(p.x - prev.x, p.z - prev.z) > 0.2) cleaned.push(p);
  }
  return cleaned;
}

function setPose(rt, dt, t) {
  const c = rt.char;
  c.heldCup.visible = false;

  if (rt.state === "walking") {
    rt.walkPhase += dt * 10.5;
    const sw = Math.sin(rt.walkPhase);
    c.leftLeg.rotation.x = sw * 0.62;
    c.rightLeg.rotation.x = -sw * 0.62;
    c.leftArm.rotation.x = -sw * 0.48;
    c.rightArm.rotation.x = sw * 0.48;
    c.rightArm.rotation.z = 0;
    c.leftArm.rotation.z = 0;
    c.body.position.y = Math.abs(sw) * 0.08;
    c.head.rotation.y = Math.sin(t * 2 + rt.phase) * 0.06;
    c.root.position.y = THREE.MathUtils.lerp(c.root.position.y, FLOOR_Y, Math.min(1, dt * 12));
  } else if (rt.isSpeaking) {
    if (rt.state === "typing") {
      c.leftLeg.rotation.x = -Math.PI / 2;
      c.rightLeg.rotation.x = -Math.PI / 2;
      c.root.position.y = THREE.MathUtils.lerp(c.root.position.y, 0.28, Math.min(1, dt * 10));
    } else {
      c.leftLeg.rotation.x = 0;
      c.rightLeg.rotation.x = 0;
      c.root.position.y = THREE.MathUtils.lerp(c.root.position.y, FLOOR_Y + (rt.onStage ? 0.16 : 0), Math.min(1, dt * 10));
    }
    c.leftArm.rotation.x = -0.85 + Math.sin(t * 7 + rt.phase) * 0.35;
    c.rightArm.rotation.x = -0.85 - Math.sin(t * 6.5 + rt.phase) * 0.35;
    c.rightArm.rotation.z = -0.18;
    c.leftArm.rotation.z = 0.18;
    c.body.position.y = Math.abs(Math.sin(t * 5.2 + rt.phase)) * 0.05;
    c.head.rotation.y = Math.sin(t * 2.8 + rt.phase) * 0.18;
  } else if (rt.state === "typing" || (rt.state === "ai_wait" && rt.data.deskPosition && !rt.onStage)) {
    c.leftLeg.rotation.x = -Math.PI / 2;
    c.rightLeg.rotation.x = -Math.PI / 2;
    const tap = Math.sin(t * 14 + rt.phase);
    c.leftArm.rotation.x = -1.24 + tap * 0.14;
    c.rightArm.rotation.x = -1.24 - tap * 0.14;
    c.rightArm.rotation.z = 0;
    c.leftArm.rotation.z = 0;
    c.body.position.y = Math.sin(t * 3 + rt.phase) * 0.015;
    c.head.rotation.y = Math.sin(t * 1.1 + rt.phase) * 0.14;
    c.root.position.y = THREE.MathUtils.lerp(c.root.position.y, 0.28, Math.min(1, dt * 10));
  } else if (rt.state === "coffee") {
    c.heldCup.visible = true;
    c.leftLeg.rotation.x = 0;
    c.rightLeg.rotation.x = 0;
    c.leftArm.rotation.x = 0;
    const sip = Math.max(0, Math.sin(t * 1.7 + rt.phase));
    c.rightArm.rotation.x = -1.1 - sip * 0.55;
    c.rightArm.rotation.z = 0;
    c.body.position.y = Math.sin(t * 2.2 + rt.phase) * 0.015;
    c.head.rotation.y = Math.sin(t * 1.1 + rt.phase) * 0.18;
    c.root.position.y = THREE.MathUtils.lerp(c.root.position.y, FLOOR_Y, Math.min(1, dt * 10));
  } else if (rt.state === "wave") {
    c.leftLeg.rotation.x = 0;
    c.rightLeg.rotation.x = 0;
    c.leftArm.rotation.x = 0;
    c.rightArm.rotation.x = -0.15;
    c.rightArm.rotation.z = -2.45 + Math.sin(t * 11) * 0.32;
    c.body.position.y = Math.abs(Math.sin(t * 7)) * 0.14;
    c.head.rotation.y = 0;
    c.root.position.y = THREE.MathUtils.lerp(c.root.position.y, FLOOR_Y, Math.min(1, dt * 10));
  } else {
    c.leftLeg.rotation.x = 0;
    c.rightLeg.rotation.x = 0;
    c.leftArm.rotation.x = Math.sin(t * 2 + rt.phase) * 0.12;
    c.rightArm.rotation.x = -0.35 + Math.sin(t * 2.5 + rt.phase) * 0.16;
    c.rightArm.rotation.z = 0;
    c.leftArm.rotation.z = 0;
    c.body.position.y = Math.sin(t * 2.2 + rt.phase) * 0.02;
    c.head.rotation.y = Math.sin(t * 1.3 + rt.phase) * 0.22;
    c.root.position.y = THREE.MathUtils.lerp(c.root.position.y, FLOOR_Y + (rt.onStage ? 0.16 : 0), Math.min(1, dt * 10));
  }

  rt.blinkTimer -= dt;
  if (rt.blinkTimer <= 0) rt.blinkTimer = 3.2 + Math.random() * 3.5;
  const eyeY = rt.blinkTimer < 0.14 ? 0.12 : 1;
  c.leftEye.scale.y = eyeY;
  c.rightEye.scale.y = eyeY;
}

function sendToGoal(rt, goalState, targetX, targetZ, faceYaw, duration, bubbleText = null, onStage = false) {
  rt.pendingState = goalState;
  rt.pendingFaceYaw = faceYaw;
  rt.pendingDuration = duration;
  rt.pendingBubble = bubbleText;
  rt.pendingOnStage = onStage;
  rt.onStage = false;

  const fx = rt.char.root.position.x;
  const fz = rt.char.root.position.z;
  if (Math.hypot(targetX - fx, targetZ - fz) < 0.25) {
    rt.path = [];
    rt.state = goalState;
    rt.targetYaw = faceYaw;
    rt.stateTimer = duration;
    rt.onStage = onStage;
    if (bubbleText) rt.char.bubble.set(bubbleText, Math.min(duration, 3.8));
  } else {
    rt.path = buildPath(fx, fz, targetX, targetZ);
    rt.state = "walking";
  }
  refreshCardIfSelected(rt.data.id);
}

function assignAction(rt, action, customBubble = null) {
  if (rt.isMissionLocked && action !== "meeting") return;
  if (action === "work") {
    if (rt.data.deskPosition) {
      const [dx, dz] = rt.data.deskPosition;
      const pool = WORK_BUBBLES[rt.data.role] || ["Fokus kerja...", "Lagi eksekusi", "Proses tugas"];
      sendToGoal(rt, "typing", dx, dz + 0.9, Math.PI, 12 + Math.random() * 12, customBubble || pool[Math.floor(Math.random() * pool.length)], false);
    } else {
      sendToGoal(rt, "thinking", 0.0 + (Math.random() - 0.5) * 1.4, -3.5, Math.PI, 9 + Math.random() * 6, customBubble || "Mobile mode!", false);
    }
  } else if (action === "coffee") {
    sendToGoal(rt, "coffee", -9.2, 5.7 + (Math.random() - 0.5) * 1.0, -Math.PI / 2, 6 + Math.random() * 3, customBubble || "Ngopi dulu~", false);
  } else if (action === "water") {
    sendToGoal(rt, "water", -9.2, 3.2, -Math.PI / 2, 5 + Math.random() * 2, customBubble || "Cek server & API", false);
  } else if (action === "kanban") {
    sendToGoal(rt, "thinking", 0.0 + (Math.random() - 0.5) * 1.4, -3.6, Math.PI, 6 + Math.random() * 3, customBubble || "Cek papan ide!", false);
  } else if (action === "wave") {
    rt.path = [];
    rt.state = "wave";
    rt.onStage = false;
    rt.targetYaw = Math.atan2(camera.position.x - rt.char.root.position.x, camera.position.z - rt.char.root.position.z);
    rt.stateTimer = 3.2;
    rt.char.bubble.set(customBubble || "Halo bos!", 3.2);
    refreshCardIfSelected(rt.data.id);
  } else if (action === "meeting") {
    const idx = Math.max(0, runtimes.indexOf(rt)) % MEETING_SPOTS.length;
    const spot = MEETING_SPOTS[idx];
    const onStg = idx < 6;
    sendToGoal(rt, "meeting", spot.x, spot.z, 0, rt.isMissionLocked ? 600 : 18, customBubble || null, onStg);
  }
}

function triggerAllMeeting() {
  if (runtimes.length === 0) return;
  if (isMissionRunning) {
    showToast("Tunggu misi AI selesai atau klik Hentikan.");
    return;
  }
  playSound("click");
  runtimes.forEach((rt, idx) => {
    const spot = MEETING_SPOTS[idx % MEETING_SPOTS.length];
    sendToGoal(rt, "meeting", spot.x, spot.z, 0, 20, idx === 0 ? "Kumpul di Studio 3D!" : null, idx < 6);
  });
  meetingTicker = 3.5;
  focusZone("studio");
  showToast("Semua karyawan menuju panggung Studio 3D!");
}

function focusCameraOn(rt) {
  if (!rt) return;
  const p = rt.char.root.position;
  focusGoal = {
    target: new THREE.Vector3(p.x, 1.0, p.z),
    cam: new THREE.Vector3(p.x + 6.5, 6.2, p.z + 6.8)
  };
}

function focusZone(zoneId) {
  document.querySelectorAll(".zone-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.zone === zoneId);
  });
  if (zoneId === "all") {
    focusGoal = { target: DEFAULT_TARGET.clone(), cam: DEFAULT_CAM_POS.clone() };
    return;
  }
  const z = ZONES.find((item) => item.id === zoneId);
  if (!z) return;
  focusGoal = {
    target: new THREE.Vector3(...z.target),
    cam: new THREE.Vector3(...z.cam)
  };
  playSound("click");
}

function syncMissionTargetDropdown() {
  const sel = document.getElementById("mission-target");
  if (!sel) return;
  const prev = sel.value;
  sel.innerHTML = "";
  runtimes.forEach((rt) => {
    const opt = document.createElement("option");
    opt.value = rt.data.id;
    opt.textContent = rt.data.name + " — " + rt.data.role;
    sel.appendChild(opt);
  });
  if (prev && runtimes.some((r) => r.data.id === prev)) sel.value = prev;
}

function updateProviderBadge() {
  const info = window.HeyriyzAI.PROVIDERS[aiSettings.provider] || window.HeyriyzAI.PROVIDERS.mock;
  const badge = document.getElementById("ai-provider-badge");
  badge.textContent = "AI: " + info.label;
  badge.title = "Model: " + (aiSettings.provider === "mock" ? "Simulasi offline" : aiSettings.model) + " — klik untuk buka AI Set";
}

function spawnEmployee(emp, enterFromDoor = false) {
  let deskInfo = null;
  if (emp.deskPosition) {
    deskInfo = buildDeskMesh(emp);
    if (enterFromDoor) deskInfo.desk.scale.set(0.01, 0.01, 0.01);
  }

  const char = buildVoxelCharacter(emp);
  const rt = {
    data: emp,
    deskGroup: deskInfo ? deskInfo.desk : null,
    deskMats: deskInfo ? deskInfo.trackMats : [],
    monitorMat: deskInfo ? deskInfo.monitorMat : null,
    deskPopProgress: enterFromDoor ? 0 : 1,
    char,
    state: "typing",
    pendingState: "typing",
    pendingFaceYaw: Math.PI,
    pendingDuration: 12,
    pendingBubble: null,
    pendingOnStage: false,
    onStage: false,
    isMissionLocked: false,
    isSpeaking: false,
    path: [],
    targetYaw: Math.PI,
    stateTimer: 8 + Math.random() * 10,
    walkPhase: Math.random() * 6,
    blinkTimer: 1.5 + Math.random() * 4,
    phase: Math.random() * Math.PI * 2
  };

  if (enterFromDoor) {
    char.root.position.set(0, FLOOR_Y, 0.0);
    char.root.rotation.y = 0;
    runtimes.push(rt);
    assignAction(rt, "work", "Halo tim, aku gabung!");
  } else if (emp.deskPosition) {
    char.root.position.set(emp.deskPosition[0], 0.28, emp.deskPosition[1] + 0.9);
    char.root.rotation.y = Math.PI;
    rt.state = "typing";
    runtimes.push(rt);
  } else {
    char.root.position.set(0.0 + (Math.random() - 0.5) * 1.6, FLOOR_Y, 0.0);
    rt.state = "thinking";
    runtimes.push(rt);
  }

  updateSubtitle();
  renderRosterList();
  syncMissionTargetDropdown();
  return rt;
}

function disposeRuntime(rt) {
  if (rt.deskGroup) {
    rt.deskGroup.traverse((obj) => obj.isMesh && removeFromArray(clickableMeshes, obj));
    scene.remove(rt.deskGroup);
    rt.deskMats.forEach((m) => m.key && themeRefs[m.key] && removeFromArray(themeRefs[m.key], m.mat));
  }
  rt.char.root.traverse((obj) => obj.isMesh && removeFromArray(clickableMeshes, obj));
  scene.remove(rt.char.root);
}

function rebuildEmployees(nextEmployees) {
  while (runtimes.length > 0) disposeRuntime(runtimes.pop());
  companyData.employees = nextEmployees;
  nextEmployees.forEach((emp) => spawnEmployee(emp, false));
  document.getElementById("desk-card").classList.add("hidden");
  selectedId = null;
  updateSubtitle();
  renderRosterList();
  syncMissionTargetDropdown();
}

function removeEmployeeById(id) {
  if (isMissionRunning) {
    showToast("Tidak bisa memberhentikan karyawan saat misi berjalan.");
    return;
  }
  const idx = runtimes.findIndex((r) => r.data.id === id);
  if (idx === -1) return;
  const rt = runtimes[idx];
  disposeRuntime(rt);
  runtimes.splice(idx, 1);
  companyData.employees = runtimes.map((r) => r.data);
  saveToStorage();
  if (selectedId === id) {
    selectedId = null;
    document.getElementById("desk-card").classList.add("hidden");
  }
  updateSubtitle();
  renderRosterList();
  syncMissionTargetDropdown();
  showToast(rt.data.name + " telah keluar dari kantor.");
}

function sanitizeEmployees(rawList) {
  if (!Array.isArray(rawList) || rawList.length === 0) return null;
  const usedSlots = [];
  const clean = [];
  rawList.forEach((raw, idx) => {
    if (!raw || typeof raw !== "object") return;
    const name = String(raw.name || "").trim().slice(0, 24);
    const role = String(raw.role || "").trim().slice(0, 28);
    if (!name || !role) return;

    let deskPos = null;
    if (Array.isArray(raw.deskPosition) && raw.deskPosition.length === 2 &&
        Number.isFinite(Number(raw.deskPosition[0])) && Number.isFinite(Number(raw.deskPosition[1]))) {
      deskPos = [Number(raw.deskPosition[0]), Number(raw.deskPosition[1])];
    } else if (raw.deskPosition !== null) {
      const slot = DESK_SLOTS.find(
        ([sx, sz]) => !usedSlots.some((u) => Math.hypot(u[0] - sx, u[1] - sz) < 0.8)
      );
      if (slot) deskPos = slot;
    }
    if (deskPos) usedSlots.push(deskPos);

    clean.push({
      id: String(raw.id || ("emp_" + Date.now().toString(36) + "_" + idx)),
      name, role,
      department: String(raw.department || "Umum").trim().slice(0, 32),
      shirtColor: /^#[0-9a-fA-F]{6}$/.test(raw.shirtColor || "") ? raw.shirtColor : "#3b82f6",
      hairColor: /^#[0-9a-fA-F]{6}$/.test(raw.hairColor || "") ? raw.hairColor : "#1e293b",
      hairStyle: ["short", "bob", "spiky", "bun", "cap"].includes(raw.hairStyle) ? raw.hairStyle : "short",
      accessory: ["badge", "glasses", "headset", "tie"].includes(raw.accessory) ? raw.accessory : "badge",
      skinColor: /^#[0-9a-fA-F]{6}$/.test(raw.skinColor || "") ? raw.skinColor : "#f1c27d",
      deskPosition: deskPos,
      systemPrompt: String(raw.systemPrompt || ("Kamu adalah " + role + " di Heyriyz's Company.")).trim()
    });
  });
  return clean.length > 0 ? clean : null;
}

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(companyData));
  } catch (_) {}
}

function updateSubtitle() {
  const count = runtimes.length;
  document.getElementById("company-subtitle").textContent =
    "6 Divisi Studio • " + count + " Karyawan Aktif";
}

function refreshCardIfSelected(id) {
  if (selectedId !== id) return;
  const rt = runtimes.find((r) => r.data.id === id);
  if (!rt) return;
  const label = rt.isSpeaking ? STATE_LABELS.speaking : (STATE_LABELS[rt.state] || rt.state);
  document.getElementById("card-status").textContent = "Status: " + label;
}

function selectEmployee(id, shouldFocus = false) {
  const rt = runtimes.find((r) => r.data.id === id);
  if (!rt) return;
  selectedId = id;
  runtimes.forEach((item) => {
    item.char.ring.visible = item.data.id === id || item.data.id === activeSpeakerId;
  });

  const emp = rt.data;
  document.getElementById("card-dot").style.background = emp.shirtColor;
  document.getElementById("card-role").textContent = emp.role + (emp.deskPosition ? "" : " • Mobile");
  document.getElementById("card-name").textContent = emp.name;
  document.getElementById("card-dept").textContent = "Divisi: " + emp.department;
  refreshCardIfSelected(id);
  document.getElementById("card-prompt").textContent = emp.systemPrompt;
  document.getElementById("desk-card").classList.remove("hidden");
  if (shouldFocus) focusCameraOn(rt);
}

function renderRosterList() {
  const list = document.getElementById("roster-list");
  if (!list) return;
  list.innerHTML = "";
  runtimes.forEach((rt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "roster-item";
    const statusText = rt.isSpeaking ? "Bicara" : (STATE_LABELS[rt.state] || rt.state).split(" ")[0];
    btn.innerHTML =
      '<span class="card-dot" style="background:' + escapeHtml(rt.data.shirtColor) + '"></span>' +
      '<div class="roster-meta">' +
      '<div class="roster-name">' + escapeHtml(rt.data.name) + '</div>' +
      '<div class="roster-sub">' + escapeHtml(rt.data.role) + " • " + escapeHtml(rt.data.department) + '</div>' +
      '</div>' +
      '<span class="roster-state">' + escapeHtml(statusText) + '</span>';
    btn.addEventListener("click", () => selectEmployee(rt.data.id, true));
    list.appendChild(btn);
  });
}

function renderMessageCard(step) {
  const feed = document.getElementById("mission-feed");
  const empty = feed.querySelector(".feed-empty");
  if (empty) empty.remove();

  const card = document.createElement("div");
  card.className = "msg-card" + (step.isFinalSummary ? " final" : "");
  card.style.borderLeftColor = step.color || "#3b82f6";
  card.innerHTML =
    '<div class="msg-head">' +
    '<span class="msg-author">' + escapeHtml(step.name) + '</span>' +
    '<span class="msg-role">' + escapeHtml(step.role) + '</span>' +
    '</div>' +
    '<div class="msg-body">' + window.HeyriyzAI.formatMarkdownSafe(step.content) + '</div>';
  feed.appendChild(card);
  feed.scrollTop = feed.scrollHeight;
}

function renderHistoryList() {
  const list = document.getElementById("mission-history-list");
  const history = window.HeyriyzAI.loadHistory();
  list.innerHTML = "";
  if (history.length === 0) {
    list.innerHTML = '<div class="feed-empty">Belum ada riwayat misi tersimpan.</div>';
    return;
  }
  history.forEach((rec) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "history-item";
    const info = window.HeyriyzAI.PROVIDERS[rec.provider]?.label || rec.provider;
    btn.innerHTML =
      '<div class="history-title">' + escapeHtml(rec.mission.slice(0, 62)) + (rec.mission.length > 62 ? "…" : "") + '</div>' +
      '<div class="history-meta">' + escapeHtml(rec.timestamp) + " • " + escapeHtml(info) + " • " + rec.steps.length + ' pesan</div>';
    btn.addEventListener("click", () => {
      currentMissionRecord = rec;
      const feed = document.getElementById("mission-feed");
      feed.innerHTML = "";
      rec.steps.forEach((s) => renderMessageCard(s));
      document.getElementById("mission-actions-row").classList.remove("hidden");
      document.getElementById("tab-live").click();
    });
    list.appendChild(btn);
  });
}

function releaseMissionLocks(returnToWork = true) {
  isMissionRunning = false;
  activeSpeakerId = null;
  missionAbortController = null;
  document.getElementById("btn-run-mission").disabled = false;
  document.getElementById("btn-stop-mission").disabled = true;

  runtimes.forEach((rt) => {
    rt.isMissionLocked = false;
    rt.isSpeaking = false;
    rt.char.ring.visible = rt.data.id === selectedId;
    if (rt.char.bubble.sticky) rt.char.bubble.clear();
    if (returnToWork) rt.stateTimer = 2 + Math.random() * 6;
  });
  renderRosterList();
}

async function startMission(e) {
  e.preventDefault();
  if (isMissionRunning) return;

  const mission = document.getElementById("mission-input").value.trim();
  if (!mission) return;

  const mode = document.getElementById("mission-mode").value;
  const depth = document.getElementById("mission-depth").value;
  const targetEmployeeId = document.getElementById("mission-target").value;
  const includeFinalSummary = document.getElementById("mission-summary").checked;
  const followSpeaker = document.getElementById("mission-follow").checked;

  aiSettings = window.HeyriyzAI.loadSettings();
  updateProviderBadge();

  const errBox = document.getElementById("mission-error-box");
  const progWrap = document.getElementById("mission-progress-wrap");
  const progBar = document.getElementById("mission-progress-bar");
  const progText = document.getElementById("mission-progress-text");
  const feed = document.getElementById("mission-feed");
  const actionsRow = document.getElementById("mission-actions-row");

  errBox.classList.add("hidden");
  errBox.textContent = "";
  actionsRow.classList.add("hidden");
  feed.innerHTML = "";
  progWrap.classList.remove("hidden");
  progBar.style.width = "4%";
  progText.textContent = "Menyiapkan 6 divisi...";

  isMissionRunning = true;
  missionAbortController = new AbortController();
  document.getElementById("btn-run-mission").disabled = true;
  document.getElementById("btn-stop-mission").disabled = false;

  runtimes.forEach((rt, idx) => {
    const involved = mode !== "single" || rt.data.id === targetEmployeeId;
    rt.isSpeaking = false;
    rt.isMissionLocked = involved;
    if (!involved) return;
    if (mode === "meeting") {
      const spot = MEETING_SPOTS[idx % MEETING_SPOTS.length];
      sendToGoal(rt, "meeting", spot.x, spot.z, 0, 600, null, idx < 6);
    } else if (rt.data.deskPosition) {
      const [dx, dz] = rt.data.deskPosition;
      sendToGoal(rt, "ai_wait", dx, dz + 0.9, Math.PI, 600, null, false);
    }
  });

  const employees = runtimes.map((r) => r.data);
  const stepsDone = [];

  try {
    await window.HeyriyzAI.runPipeline({
      employees, mission, mode, targetEmployeeId, depth, includeFinalSummary,
      settings: aiSettings,
      signal: missionAbortController.signal,
      onStepStart({ index, total, employee, stepLabel }) {
        activeSpeakerId = employee.id;
        playSound("step");
        progBar.style.width = Math.max(8, Math.round((index / total) * 100)) + "%";
        progText.textContent = "Giliran " + (index + 1) + "/" + total + ": " + employee.name + " (" + stepLabel + ") bekerja...";

        runtimes.forEach((rt) => {
          const isActive = rt.data.id === employee.id;
          rt.isSpeaking = isActive;
          rt.char.ring.visible = isActive || rt.data.id === selectedId;
          if (isActive) {
            rt.char.bubble.set("Mengerjakan...", 120, {
              sticky: true, borderColor: "#38bdf8", bgColor: "#0f172a", textColor: "#f8fafc"
            });
            if (followSpeaker) focusCameraOn(rt);
          }
          refreshCardIfSelected(rt.data.id);
        });
        renderRosterList();
      },
      onRetry({ index, total, employee, attempt, maxRetries, status, waitMs }) {
        progText.textContent =
          "Giliran " + (index + 1) + "/" + total + " (" + employee.name + "): Server sibuk (" +
          status + "), ulang " + attempt + "/" + maxRetries + " dalam " + (waitMs / 1000).toFixed(1) + " dtk...";
      },
      onStepDone({ index, total, step }) {
        stepsDone.push(step);
        renderMessageCard(step);
        progBar.style.width = Math.round(((index + 1) / total) * 100) + "%";
        progText.textContent = "Selesai " + (index + 1) + "/" + total + ": " + step.name;
        const rt = runtimes.find((r) => r.data.id === step.employeeId);
        if (rt) {
          rt.char.bubble.set(window.HeyriyzAI.makeBubbleSummary(step.content), 6.5, { sticky: false });
          rt.isSpeaking = false;
        }
      }
    });

    const record = {
      id: "m_" + Date.now().toString(36),
      mission, mode, provider: aiSettings.provider,
      timestamp: new Date().toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
      steps: stepsDone
    };
    currentMissionRecord = record;
    const hist = window.HeyriyzAI.loadHistory();
    hist.unshift(record);
    window.HeyriyzAI.saveHistory(hist);
    renderHistoryList();
    actionsRow.classList.remove("hidden");
    progText.textContent = "Produksi teks & storyboard selesai (" + stepsDone.length + " divisi)!";
    playSound("done");
    showToast("Misi produksi selesai!");
    releaseMissionLocks(true);
  } catch (err) {
    if (err && err.name === "AbortError") {
      progText.textContent = "Misi dihentikan.";
      showToast("Misi AI dihentikan.");
    } else {
      playSound("error");
      errBox.textContent = err?.message || "Terjadi kendala saat memanggil AI.";
      errBox.classList.remove("hidden");
      progText.textContent = "Terjadi kendala pada panggilan AI.";
      if (stepsDone.length > 0) {
        currentMissionRecord = {
          id: "m_" + Date.now().toString(36), mission, mode,
          provider: aiSettings.provider, timestamp: new Date().toLocaleString("id-ID"), steps: stepsDone
        };
        actionsRow.classList.remove("hidden");
      }
    }
    releaseMissionLocks(true);
  }
}

function populateAISettingsForm(providerOverride = null) {
  const cur = window.HeyriyzAI.loadSettings();
  const provider = providerOverride || cur.provider;
  const info = window.HeyriyzAI.PROVIDERS[provider] || window.HeyriyzAI.PROVIDERS.mock;

  document.getElementById("ai-provider").value = provider;
  document.getElementById("ai-provider-note").textContent = info.note;
  document.getElementById("ai-endpoint-wrap").classList.toggle("hidden", !info.needsEndpoint);
  document.getElementById("ai-key-wrap").classList.toggle("hidden", provider === "mock");
  document.getElementById("ai-model-wrap").classList.toggle("hidden", provider === "mock");

  if (!providerOverride) {
    document.getElementById("ai-max-tokens").value = cur.maxTokens;
    document.getElementById("ai-delay-ms").value = cur.delayMs;
  }

  const keyEl = document.getElementById("ai-api-key");
  keyEl.type = "password";
  document.getElementById("btn-toggle-key").textContent = "Lihat";
  keyEl.value = provider === cur.provider ? cur.apiKey : "";
  keyEl.placeholder = "Tempel API Key / Token untuk " + info.label + "...";

  document.getElementById("ai-endpoint").value =
    (!providerOverride && cur.endpoint && provider === cur.provider) ? cur.endpoint : info.defaultEndpoint;

  document.getElementById("ai-model").value =
    (cur.model && cur.provider === provider) ? cur.model : info.defaultModel;

  const dl = document.getElementById("ai-model-list");
  dl.innerHTML = "";
  info.models.forEach((m) => {
    const opt = document.createElement("option");
    opt.value = m;
    dl.appendChild(opt);
  });
  document.getElementById("ai-test-result").classList.add("hidden");
}

function collectAISettingsFromForm() {
  return {
    provider: document.getElementById("ai-provider").value,
    endpoint: document.getElementById("ai-endpoint").value.trim(),
    apiKey: document.getElementById("ai-api-key").value.trim(),
    model: document.getElementById("ai-model").value.trim(),
    maxTokens: Number(document.getElementById("ai-max-tokens").value) || 900,
    delayMs: Number(document.getElementById("ai-delay-ms").value) || 0
  };
}

function buildDustMotes() {
  for (let i = 0; i < 24; i++) {
    const mote = addBox(
      scene, 0.07, 0.07, 0.07, 0xffffff,
      (Math.random() - 0.5) * 22, 0.9 + Math.random() * 4.0, (Math.random() - 0.5) * 14,
      { transparent: true, opacity: 0.35, castShadow: false, receiveShadow: false }
    );
    dustMotes.push({ mesh: mote, speed: 0.15 + Math.random() * 0.25, phase: Math.random() * Math.PI * 2 });
  }
}

function applyThemeAndLighting() {
  const t = THEMES[currentTheme] || THEMES.cozy;
  const bg = isNight ? t.skyNight : t.skyDay;
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.Fog(bg, 34, 78);

  const isDark = t.uiDark || isNight;
  document.body.classList.toggle("dark-ui", isDark);
  document.body.classList.toggle("light-ui", !isDark);

  const setCol = (list, hex) => list.forEach((m) => m.color.setHex(hex));
  setCol(themeRefs.floorEven, t.floorEven);
  setCol(themeRefs.floorOdd, t.floorOdd);
  setCol(themeRefs.corridor, t.corridor);
  setCol(themeRefs.walls, t.wall);
  setCol(themeRefs.trims, t.trim);
  setCol(themeRefs.slabs, t.slab);
  setCol(themeRefs.baseRims, t.baseRim);
  setCol(themeRefs.deskTops, t.deskTop);
  setCol(themeRefs.deskLegs, t.deskLeg);
  setCol(themeRefs.shelves, t.shelf);
  setCol(themeRefs.windows, isNight ? t.windowNight : t.windowDay);
  setCol(themeRefs.glass, t.glass);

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
    lampLight.intensity = isNight ? 2.4 : 1.5;
  } else {
    hemiLight.intensity = 0.82;
    sunLight.intensity = 1.05;
    sunLight.color.setHex(0xfff4e0);
    lampLight.intensity = 0.65;
  }
}

function syncToolbarState() {
  document.querySelectorAll(".theme-btn").forEach((b) => b.classList.toggle("active", b.dataset.theme === currentTheme));
  const btnDay = document.getElementById("btn-daynight");
  btnDay.textContent = isNight ? "Malam" : "Siang";
  btnDay.classList.toggle("active", isNight);
  const btnLabels = document.getElementById("btn-labels");
  btnLabels.classList.toggle("active", showLabels);
  runtimes.forEach((rt) => (rt.char.labelSprite.visible = showLabels));
  const btnSound = document.getElementById("btn-sound");
  btnSound.textContent = soundEnabled ? "Suara" : "Bisu";
  btnSound.classList.toggle("active", soundEnabled);
}

function setupUI() {
  document.querySelectorAll(".zone-btn").forEach((btn) => {
    btn.addEventListener("click", () => focusZone(btn.dataset.zone));
  });

  document.querySelectorAll(".theme-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentTheme = btn.dataset.theme;
      syncToolbarState();
      applyThemeAndLighting();
      savePrefs();
      playSound("click");
    });
  });

  document.getElementById("btn-daynight").addEventListener("click", () => {
    isNight = !isNight;
    syncToolbarState();
    applyThemeAndLighting();
    savePrefs();
    playSound("click");
  });

  document.getElementById("btn-labels").addEventListener("click", () => {
    showLabels = !showLabels;
    syncToolbarState();
    savePrefs();
  });

  document.getElementById("btn-sound").addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    syncToolbarState();
    savePrefs();
    if (soundEnabled) playSound("click");
    showToast(soundEnabled ? "Suara notifikasi aktif." : "Suara notifikasi dibisukan.");
  });

  const btnRotate = document.getElementById("btn-rotate");
  btnRotate.addEventListener("click", () => {
    autoRotate = !autoRotate;
    controls.autoRotate = autoRotate;
    btnRotate.classList.toggle("active", autoRotate);
  });

  document.getElementById("btn-reset").addEventListener("click", () => focusZone("all"));
  document.getElementById("btn-meeting").addEventListener("click", triggerAllMeeting);

  const roster = document.getElementById("roster-drawer");
  document.getElementById("btn-roster").addEventListener("click", () => {
    renderRosterList();
    roster.classList.toggle("hidden");
  });
  document.getElementById("roster-close").addEventListener("click", () => roster.classList.add("hidden"));

  const missionDrawer = document.getElementById("mission-drawer");
  document.getElementById("btn-mission").addEventListener("click", () => {
    missionDrawer.classList.toggle("hidden");
    renderHistoryList();
  });
  document.getElementById("mission-close").addEventListener("click", () => missionDrawer.classList.add("hidden"));

  document.getElementById("tab-live").addEventListener("click", () => {
    document.getElementById("tab-live").classList.add("active");
    document.getElementById("tab-history").classList.remove("active");
    document.getElementById("mission-live-panel").classList.remove("hidden");
    document.getElementById("mission-history-panel").classList.add("hidden");
  });
  document.getElementById("tab-history").addEventListener("click", () => {
    document.getElementById("tab-history").classList.add("active");
    document.getElementById("tab-live").classList.remove("active");
    document.getElementById("mission-history-panel").classList.remove("hidden");
    document.getElementById("mission-live-panel").classList.add("hidden");
    renderHistoryList();
  });

  const missionModeEl = document.getElementById("mission-mode");
  const syncMissionModeUI = () => {
    const mode = missionModeEl.value;
    document.getElementById("mission-target-wrap").classList.toggle("hidden", mode !== "single");
    document.getElementById("mission-summary").disabled = mode !== "pipeline";
  };
  missionModeEl.addEventListener("change", syncMissionModeUI);
  syncMissionModeUI();

  document.getElementById("mission-form").addEventListener("submit", startMission);
  document.getElementById("btn-stop-mission").addEventListener("click", () => {
    if (missionAbortController) missionAbortController.abort();
  });

  document.getElementById("btn-copy-mission").addEventListener("click", async () => {
    if (!currentMissionRecord) return;
    try {
      await navigator.clipboard.writeText(window.HeyriyzAI.exportMarkdown(currentMissionRecord));
      showToast("Hasil diskusi disalin!");
    } catch (_) {
      showToast("Gagal menyalin otomatis. Gunakan Unduh .md.");
    }
  });
  document.getElementById("btn-download-mission").addEventListener("click", () => {
    if (!currentMissionRecord) return;
    const blob = new Blob([window.HeyriyzAI.exportMarkdown(currentMissionRecord)], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "misi-heyriyz-company.md";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Laporan .md diunduh.");
  });
  document.getElementById("btn-clear-history").addEventListener("click", () => {
    window.HeyriyzAI.clearHistory();
    renderHistoryList();
    showToast("Riwayat misi dibersihkan.");
  });

  document.getElementById("card-close").addEventListener("click", () => {
    document.getElementById("desk-card").classList.add("hidden");
    selectedId = null;
    runtimes.forEach((r) => (r.char.ring.visible = r.data.id === activeSpeakerId));
  });
  document.querySelectorAll(".act-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!selectedId) return;
      const rt = runtimes.find((r) => r.data.id === selectedId);
      if (rt) assignAction(rt, btn.dataset.action);
    });
  });
  document.getElementById("card-assign-ai").addEventListener("click", () => {
    if (!selectedId) return;
    missionDrawer.classList.remove("hidden");
    document.getElementById("tab-live").click();
    missionModeEl.value = "single";
    syncMissionModeUI();
    document.getElementById("mission-target").value = selectedId;
    document.getElementById("mission-input").focus();
  });
  document.getElementById("card-delete").addEventListener("click", () => {
    if (!selectedId) return;
    if (runtimes.length <= 1) {
      showToast("Minimal harus ada 1 karyawan di kantor.");
      return;
    }
    removeEmployeeById(selectedId);
  });

  const aiModal = document.getElementById("ai-settings-modal");
  const openAISettings = () => {
    populateAISettingsForm();
    aiModal.classList.remove("hidden");
  };
  document.getElementById("btn-ai-settings").addEventListener("click", openAISettings);
  document.getElementById("ai-provider-badge").addEventListener("click", openAISettings);
  document.getElementById("ai-settings-close").addEventListener("click", () => aiModal.classList.add("hidden"));
  aiModal.addEventListener("click", (e) => { if (e.target === aiModal) aiModal.classList.add("hidden"); });
  document.getElementById("ai-provider").addEventListener("change", (e) => populateAISettingsForm(e.target.value));
  document.getElementById("btn-toggle-key").addEventListener("click", (e) => {
    const inp = document.getElementById("ai-api-key");
    const show = inp.type === "password";
    inp.type = show ? "text" : "password";
    e.target.textContent = show ? "Tutup" : "Lihat";
  });
  document.getElementById("btn-test-ai").addEventListener("click", async () => {
    const box = document.getElementById("ai-test-result");
    box.className = "span-2 test-result";
    box.textContent = "Menguji koneksi...";
    box.classList.remove("hidden");
    try {
      const msg = await window.HeyriyzAI.testConnection(collectAISettingsFromForm());
      box.classList.add("ok");
      box.textContent = msg;
      playSound("step");
    } catch (err) {
      box.classList.add("err");
      box.textContent = err?.message || "Tes koneksi gagal.";
      playSound("error");
    }
  });
  document.getElementById("ai-settings-form").addEventListener("submit", (e) => {
    e.preventDefault();
    aiSettings = window.HeyriyzAI.saveSettings(collectAISettingsFromForm());
    updateProviderBadge();
    aiModal.classList.add("hidden");
    playSound("step");
    showToast("Pengaturan AI disimpan (" + window.HeyriyzAI.PROVIDERS[aiSettings.provider].label + ").");
  });
  document.getElementById("btn-clear-key").addEventListener("click", () => {
    aiSettings = window.HeyriyzAI.clearApiKey();
    document.getElementById("ai-api-key").value = "";
    showToast("API Key dihapus dari browser.");
  });

  const recruitModal = document.getElementById("recruit-modal");
  document.getElementById("btn-recruit").addEventListener("click", () => recruitModal.classList.remove("hidden"));
  document.getElementById("recruit-close").addEventListener("click", () => recruitModal.classList.add("hidden"));
  recruitModal.addEventListener("click", (e) => { if (e.target === recruitModal) recruitModal.classList.add("hidden"); });
  document.querySelectorAll(".preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const p = ROLE_PRESETS[chip.dataset.preset];
      if (!p) return;
      document.getElementById("emp-role").value = p.role;
      document.getElementById("emp-dept").value = p.department;
      document.getElementById("emp-shirt").value = p.shirtColor;
      document.getElementById("emp-hairstyle").value = p.hairStyle;
      document.getElementById("emp-acc").value = p.accessory;
      document.getElementById("emp-prompt").value = p.prompt;
    });
  });
  document.querySelectorAll(".swatch-btn").forEach((sw) => {
    sw.addEventListener("click", () => {
      document.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("active"));
      sw.classList.add("active");
      document.getElementById("emp-skin").value = sw.dataset.skin;
    });
  });
  document.getElementById("recruit-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("emp-name").value.trim();
    const role = document.getElementById("emp-role").value.trim();
    const department = document.getElementById("emp-dept").value.trim();
    const systemPrompt = document.getElementById("emp-prompt").value.trim();
    if (!name || !role) return;

    const freeSlot = findFreeDeskSlot();
    const newEmp = {
      id: "emp_" + Date.now().toString(36),
      name, role, department,
      shirtColor: document.getElementById("emp-shirt").value,
      hairColor: document.getElementById("emp-hair").value,
      hairStyle: document.getElementById("emp-hairstyle").value,
      accessory: document.getElementById("emp-acc").value,
      skinColor: document.getElementById("emp-skin").value,
      deskPosition: freeSlot, systemPrompt
    };
    companyData.employees.push(newEmp);
    saveToStorage();
    spawnEmployee(newEmp, true);
    recruitModal.classList.add("hidden");
    e.target.reset();
    selectEmployee(newEmp.id, false);
    playSound("recruit");
    showToast(name + (freeSlot ? " masuk ke divisi barunya!" : " bergabung sebagai Mobile Agent!"));
  });

  const exportModal = document.getElementById("export-modal");
  document.getElementById("btn-export-json").addEventListener("click", () => {
    document.getElementById("export-textarea").value = JSON.stringify({
      companyName: companyData.companyName || "Heyriyz's Company",
      defaultTheme: currentTheme,
      employees: runtimes.map((r) => r.data)
    }, null, 2);
    exportModal.classList.remove("hidden");
  });
  document.getElementById("export-close").addEventListener("click", () => exportModal.classList.add("hidden"));
  exportModal.addEventListener("click", (e) => { if (e.target === exportModal) exportModal.classList.add("hidden"); });
  document.getElementById("btn-copy-json").addEventListener("click", async () => {
    const val = document.getElementById("export-textarea").value;
    try { await navigator.clipboard.writeText(val); showToast("JSON berhasil disalin!"); }
    catch (_) { document.getElementById("export-textarea").select(); document.execCommand("copy"); showToast("JSON disalin!"); }
  });
  document.getElementById("btn-download-json").addEventListener("click", () => {
    const blob = new Blob([document.getElementById("export-textarea").value], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "company.json"; a.click(); URL.revokeObjectURL(url);
    showToast("File company.json diunduh.");
  });

  document.getElementById("btn-export-backup").addEventListener("click", () => {
    const backup = {
      app: "Heyriyz's Company", version: 6, exportedAt: new Date().toISOString(),
      prefs: { theme: currentTheme, isNight, showLabels, soundEnabled },
      company: { companyName: companyData.companyName || "Heyriyz's Company", defaultTheme: currentTheme, employees: runtimes.map((r) => r.data) },
      history: window.HeyriyzAI.loadHistory()
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "heyriyz-company-backup.json"; a.click(); URL.revokeObjectURL(url);
    playSound("step");
    showToast("Backup penuh diunduh (tanpa API Key).");
  });

  const fileInput = document.getElementById("import-backup-file");
  document.getElementById("btn-import-backup").addEventListener("click", () => {
    if (isMissionRunning) { showToast("Hentikan misi AI dulu sebelum restore file."); return; }
    fileInput.value = "";
    fileInput.click();
  });
  fileInput.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const sourceCompany = parsed.company && Array.isArray(parsed.company.employees) ? parsed.company : parsed;
      const cleanEmps = sanitizeEmployees(sourceCompany.employees);
      if (!cleanEmps) throw new Error("Format file tidak valid.");
      if (parsed.prefs) {
        if (THEMES[parsed.prefs.theme]) currentTheme = parsed.prefs.theme;
        if (typeof parsed.prefs.isNight === "boolean") isNight = parsed.prefs.isNight;
        if (typeof parsed.prefs.showLabels === "boolean") showLabels = parsed.prefs.showLabels;
        if (typeof parsed.prefs.soundEnabled === "boolean") soundEnabled = parsed.prefs.soundEnabled;
        savePrefs();
      }
      if (Array.isArray(parsed.history)) { window.HeyriyzAI.saveHistory(parsed.history); renderHistoryList(); }
      rebuildEmployees(cleanEmps);
      saveToStorage(); syncToolbarState(); applyThemeAndLighting();
      playSound("done");
      showToast("Berhasil restore " + cleanEmps.length + " karyawan!");
    } catch (err) {
      playSound("error");
      showToast("Restore gagal: " + (err?.message || "File JSON tidak valid."));
    }
  });

  document.getElementById("btn-reset-team").addEventListener("click", () => {
    if (isMissionRunning) { showToast("Hentikan misi AI dulu sebelum reset tim."); return; }
    localStorage.removeItem(STORAGE_KEY);
    companyData = JSON.parse(JSON.stringify(repoBaseline));
    document.getElementById("company-title").textContent = companyData.companyName || "Heyriyz's Company";
    rebuildEmployees(companyData.employees || DEFAULT_COMPANY.employees);
    showToast("Tim dikembalikan ke default 6 divisi.");
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      recruitModal.classList.add("hidden");
      exportModal.classList.add("hidden");
      aiModal.classList.add("hidden");
    }
  });
}

function setupRaycaster() {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0, downY = 0;
  renderer.domElement.addEventListener("pointerdown", (e) => { downX = e.clientX; downY = e.clientY; });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    if (hits.length > 0 && hits[0].object.userData.employeeId) {
      selectEmployee(hits[0].object.userData.employeeId, false);
    }
  });
}

function updateClock() {
  if (!clockHourGroup || !clockMinGroup) return;
  const now = new Date();
  const mins = now.getMinutes();
  const hours = (now.getHours() % 12) + mins / 60;
  clockMinGroup.rotation.z = -(mins / 60) * Math.PI * 2;
  clockHourGroup.rotation.z = -(hours / 12) * Math.PI * 2;
}

const clockTimer = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  if (document.hidden) return;

  const dt = Math.min(clockTimer.getDelta(), 0.05);
  const t = clockTimer.getElapsedTime();

  if (focusGoal) {
    controls.target.lerp(focusGoal.target, dt * 4.5);
    camera.position.lerp(focusGoal.cam, dt * 4.5);
    if (camera.position.distanceTo(focusGoal.cam) < 0.08 && controls.target.distanceTo(focusGoal.target) < 0.05) {
      focusGoal = null;
    }
  }

  serverLeds.forEach((l) => {
    const pulse = (Math.sin(t * l.speed + l.phase) + 1) * 0.5;
    l.mat.emissiveIntensity = 0.25 + pulse * 1.9;
  });

  if (studioSpotMat) {
    studioSpotMat.emissiveIntensity = isMissionRunning
      ? 1.1 + Math.sin(t * 6) * 0.55
      : 0.55 + Math.sin(t * 1.8) * 0.15;
  }

  steamParticles.forEach((p) => {
    const cycle = (t * 0.55 + p.offset) % 1;
    p.mesh.position.y = p.baseY + cycle * 1.15;
    p.mesh.material.opacity = (1 - cycle) * 0.45;
  });

  dustMotes.forEach((d) => {
    d.mesh.position.y += Math.sin(t * d.speed + d.phase) * 0.0022;
  });

  const meetingActive = [];
  runtimes.forEach((rt, idx) => {
    if (rt.deskGroup && rt.deskPopProgress < 1) {
      rt.deskPopProgress = Math.min(1, rt.deskPopProgress + dt * 2.8);
      const s = 1 - Math.pow(1 - rt.deskPopProgress, 3);
      rt.deskGroup.scale.set(s, s, s);
    }

    if (rt.monitorMat) {
      const base = isNight || currentTheme === "cyber" ? 0.55 : 0.28;
      const boost = rt.isSpeaking ? 0.48 : (rt.state === "typing" ? 0.16 : 0);
      rt.monitorMat.emissiveIntensity = base + boost + Math.sin(t * (rt.isSpeaking ? 5.5 : 2.2) + idx) * 0.08;
    }

    if (rt.char.ring.visible) {
      const rs = rt.isSpeaking ? 1.0 + Math.sin(t * 7) * 0.12 : 1.0;
      rt.char.ring.scale.set(rs, rs, 1);
    }

    if (rt.state === "walking" && rt.path.length > 0) {
      const wp = rt.path[0];
      const dx = wp.x - rt.char.root.position.x;
      const dz = wp.z - rt.char.root.position.z;
      const dist = Math.hypot(dx, dz);
      const speed = 3.1;
      if (dist <= speed * dt + 0.05) {
        rt.char.root.position.x = wp.x;
        rt.char.root.position.z = wp.z;
        rt.path.shift();
        if (rt.path.length === 0) {
          rt.state = rt.pendingState;
          rt.targetYaw = rt.pendingFaceYaw;
          rt.stateTimer = rt.pendingDuration;
          rt.onStage = rt.pendingOnStage;
          if (rt.pendingBubble) rt.char.bubble.set(rt.pendingBubble, Math.min(rt.pendingDuration, 3.8));
          refreshCardIfSelected(rt.data.id);
        }
      } else {
        rt.char.root.position.x += (dx / dist) * speed * dt;
        rt.char.root.position.z += (dz / dist) * speed * dt;
        rt.targetYaw = Math.atan2(dx, dz);
      }
    } else if (!rt.isMissionLocked) {
      rt.stateTimer -= dt;
      if (rt.stateTimer <= 0) {
        if (rt.state === "typing" || rt.state === "thinking") {
          const r = Math.random();
          if (r < 0.56) assignAction(rt, "work");
          else if (r < 0.72) assignAction(rt, "coffee");
          else if (r < 0.86) assignAction(rt, "kanban");
          else assignAction(rt, "water");
        } else {
          assignAction(rt, "work");
        }
      }
    }

    if (rt.state === "meeting" && !isMissionRunning) meetingActive.push(rt);
    rt.char.root.rotation.y = lerpAngle(rt.char.root.rotation.y, rt.targetYaw, Math.min(1, dt * 8));
    setPose(rt, dt, t);
    rt.char.bubble.tick(dt);
  });

  if (meetingActive.length >= 2) {
    meetingTicker -= dt;
    if (meetingTicker <= 0) {
      meetingTicker = 3.2;
      const speaker = meetingActive[meetingSpeakerIdx % meetingActive.length];
      speaker.char.bubble.set(MEETING_LINES[meetingSpeakerIdx % MEETING_LINES.length], 2.9);
      meetingSpeakerIdx++;
    }
  }

  updateClock();
  controls.update();
  renderer.render(scene, camera);
}

async function init() {
  try {
    const res = await fetch("data/company.json");
    if (res.ok) repoBaseline = await res.json();
  } catch (_) {}

  let loaded = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.employees) && parsed.employees.length > 0) loaded = parsed;
    }
  } catch (_) {}

  companyData = loaded || JSON.parse(JSON.stringify(repoBaseline));
  const prefs = loadPrefs();
  currentTheme = THEMES[prefs.theme]
    ? prefs.theme
    : (THEMES[companyData.defaultTheme] ? companyData.defaultTheme : "cozy");
  if (typeof prefs.isNight === "boolean") isNight = prefs.isNight;
  if (typeof prefs.showLabels === "boolean") showLabels = prefs.showLabels;
  if (typeof prefs.soundEnabled === "boolean") soundEnabled = prefs.soundEnabled;

  document.getElementById("company-title").textContent = companyData.companyName || "Heyriyz's Company";

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 160);
  camera.position.copy(DEFAULT_CAM_POS);

  const isMobile = window.innerWidth < 720;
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
  controls.autoRotateSpeed = 0.8;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  controls.minDistance = 7;
  controls.maxDistance = 46;
  controls.addEventListener("start", () => { focusGoal = null; });
  controls.update();

  hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x6b7280, 0.82);
  scene.add(hemiLight);

  sunLight = new THREE.DirectionalLight(0xfff4e0, 1.05);
  sunLight.position.set(18, 28, 16);
  sunLight.castShadow = true;
  const shadowSize = isMobile ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.left = -18;
  sunLight.shadow.camera.right = 18;
  sunLight.shadow.camera.top = 18;
  sunLight.shadow.camera.bottom = -18;
  sunLight.shadow.camera.near = 4;
  sunLight.shadow.camera.far = 65;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  lampLight = new THREE.PointLight(0xffb74d, 0.7, 16, 1.5);
  lampLight.position.set(0.0, 3.6, 3.4);
  scene.add(lampLight);

  buildCampusStructure();
  (companyData.employees || DEFAULT_COMPANY.employees).forEach((emp) => spawnEmployee(emp, false));
  buildDustMotes();
  syncToolbarState();
  applyThemeAndLighting();
  updateProviderBadge();
  setupUI();
  setupRaycaster();

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) clockTimer.getDelta();
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  animate();
}

init();
