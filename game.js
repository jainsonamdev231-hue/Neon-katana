import * as THREE from "three";

const $ = (id) => document.getElementById(id);
const viewport = $("viewport");

// --- Roster ---
const ROSTER = [
  { id: 0, name: "KAIRO",   title: "RONIN",    color: 0x00eaff, hp: 100, speed: 0.145, dmgMul: 1.0,  scale: 1.0,  weapon: "katana", hat: "kasa" },
  { id: 1, name: "VEX",     title: "ASSASSIN", color: 0xff2255, hp: 92,  speed: 0.175, dmgMul: 0.95, scale: 0.94, weapon: "sai",    hat: "hood" },
  { id: 2, name: "TITAN-X", title: "SHOGUN",   color: 0xff9900, hp: 130, speed: 0.118, dmgMul: 1.25, scale: 1.15, weapon: "odachi", hat: "kabuto" },
  { id: 3, name: "APEX-0",  title: "SHADOW",   color: 0xb44cff, hp: 110, speed: 0.155, dmgMul: 1.15, scale: 1.04, weapon: "glaive", hat: "horns" }
];

const DEFAULT_SETTINGS = {
  ctrlMode: matchMedia("(pointer:coarse)").matches ? "CORNERS" : "OFF", // CORNERS, ARCADE, OFF
  quality: "HIGH", // ULTRA, HIGH, LITE
  difficulty: 1,   // 0.75, 1, 1.5, 2
  sound: true,
  showFps: false,
  touchOpacity: 55,
  touchScale: 100,
  p1Keys: { left: "KeyA", right: "KeyD", jump: "KeyW", block: "KeyS", light: "KeyF", heavy: "KeyG", plasma: "KeyH", super: "KeyR", dash: "ShiftLeft" }
};

function loadSettings() {
  try {
    const raw = localStorage.getItem("shadow_warfare_cfg_v1");
    if (!raw) return structuredClone(DEFAULT_SETTINGS);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_SETTINGS), ...parsed, p1Keys: { ...DEFAULT_SETTINGS.p1Keys, ...(parsed.p1Keys || {}) } };
  } catch (_) {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

let cfg = loadSettings();
function saveSettings() {
  try { localStorage.setItem("shadow_warfare_cfg_v1", JSON.stringify(cfg)); } catch (_) {}
}

const ui = {
  menu: $("menu"),
  settings: $("settingsModal"),
  connection: $("connection"),
  over: $("gameOver"),
  pause: $("pauseMenu"),
  announcement: $("announcement"),
  hitmarker: $("hitmarker")
};

// --- Core Engine State ---
const ARENA_HALF = 9.0, STEP = 1000 / 60;
let p1Choice = 0, p2Choice = 1;
let mode = "menu", prevModeBeforeSettings = "menu", onlineRole = null, connection = null, channel = null;
let aiMode = true, audio = null, listeningAction = null;
let round = 1, wins1 = 0, wins2 = 0, timer = 99, timerTicks = 0;
let frame = 0, hitStop = 0, shake = 0, shadowRealm = 0, slowMo = 0, lastTime = 0, acc = 0;
let fpsFrames = 0, fpsLast = performance.now();

const keys = new Set(), justPressed = new Set();
const emptyInput = () => ({ left: false, right: false, jump: false, block: false, light: false, heavy: false, plasma: false, super: false, dash: false });
let remoteInput = emptyInput();
const prevPadBtns = [{}, {}];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);

// --- Three.js Hybrid Arena (Shadow Dojo + Biohazard Rain + Neon Skyline) ---
const scene = new THREE.Scene();
const normalSky = new THREE.Color(0x160711);
const shadowSky = new THREE.Color(0x060312);
scene.background = normalSky.clone();
scene.fog = new THREE.FogExp2(0x220a14, 0.025);

const camera = new THREE.PerspectiveCamera(42, viewport.clientWidth / viewport.clientHeight, 0.1, 160);
camera.position.set(0, 3.2, 12.8);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setSize(viewport.clientWidth, viewport.clientHeight);
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  viewport.appendChild(renderer.domElement);
} catch (err) {
  viewport.innerHTML = `<div style="padding:32px;text-align:center;color:#ff2255"><h2>WebGL Required</h2><p>Enable hardware acceleration to play.</p></div>`;
  throw err;
}

window.addEventListener("resize", () => {
  camera.aspect = viewport.clientWidth / viewport.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(viewport.clientWidth, viewport.clientHeight);
});

// Lighting
scene.add(new THREE.HemisphereLight(0xff7744, 0x12081c, 0.65));

const backSunLight = new THREE.DirectionalLight(0xff4422, 2.5);
backSunLight.position.set(0, 9, -12);
scene.add(backSunLight);

const frontKey = new THREE.DirectionalLight(0xffd2b5, 0.95);
frontKey.position.set(4, 12, 10);
frontKey.castShadow = true;
frontKey.shadow.mapSize.set(1024, 1024);
frontKey.shadow.camera.left = -13;
frontKey.shadow.camera.right = 13;
frontKey.shadow.camera.top = 10;
frontKey.shadow.camera.bottom = -4;
scene.add(frontKey);

// Resident Evil / COD Tactical Biohazard Strobe Light
const hazardLight = new THREE.PointLight(0xff1133, 14, 18);
hazardLight.position.set(-8.5, 3.5, -5);
scene.add(hazardLight);

// Wet Reflective Rooftop Dojo Floor
const floorMesh = new THREE.Mesh(
  new THREE.BoxGeometry(24, 0.8, 9),
  new THREE.MeshStandardMaterial({ color: 0x10080d, roughness: 0.22, metalness: 0.6 })
);
floorMesh.position.set(0, -0.4, 0);
floorMesh.receiveShadow = true;
scene.add(floorMesh);

const plankMat = new THREE.MeshStandardMaterial({ color: 0x1b0e14, roughness: 0.55 });
for (let x = -10.5; x <= 10.5; x += 1.4) {
  const plank = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.04, 8.6), plankMat);
  plank.position.set(x, 0.01, 0);
  plank.receiveShadow = true;
  scene.add(plank);
}

// Crimson Eclipse Sun
const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(7.2, 36), new THREE.MeshBasicMaterial({ color: 0xff331a }));
sunDisc.position.set(0, 7.6, -28);
scene.add(sunDisc);

const eclipseCore = new THREE.Mesh(new THREE.CircleGeometry(6.3, 36), new THREE.MeshBasicMaterial({ color: 0x14050c }));
eclipseCore.position.set(0, 7.6, -27.8);
scene.add(eclipseCore);

// Torii Gate + Neon Cyberpunk Skyline
const darkMat = new THREE.MeshStandardMaterial({ color: 0x090408, roughness: 0.85 });
const torii = new THREE.Group();
torii.position.set(0, 0, -10.5);
const pillarGeo = new THREE.CylinderGeometry(0.32, 0.38, 10.5, 10);
const pL = new THREE.Mesh(pillarGeo, darkMat); pL.position.set(-4.6, 5.2, 0);
const pR = new THREE.Mesh(pillarGeo, darkMat); pR.position.set(4.6, 5.2, 0);
const topBar = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.65, 0.8), darkMat); topBar.position.set(0, 10.2, 0);
const subBar = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.45, 0.6), darkMat); subBar.position.set(0, 8.6, 0);
torii.add(pL, pR, topBar, subBar);
scene.add(torii);

for (let i = -7; i <= 7; i++) {
  if (Math.abs(i) < 3) continue;
  const h = 7 + ((Math.abs(i * 19) + 3) % 12);
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.3, h, 2.8), darkMat);
  b.position.set(i * 3.1, h / 2 - 3, -15 - (Math.abs(i) % 3) * 3.5);
  scene.add(b);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.1), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff2255 : 0x00eaff }));
  strip.position.set(b.position.x, h - 3.8, b.position.z + 1.45);
  scene.add(strip);
}

// Embers & Rain (Pooled for low RAM)
const embers = [];
const emberGeo = new THREE.PlaneGeometry(0.14, 0.14);
const emberMat = new THREE.MeshBasicMaterial({ color: 0xff7733, side: THREE.DoubleSide, transparent: true, opacity: 0.78 });
for (let i = 0; i < 36; i++) {
  const m = new THREE.Mesh(emberGeo, emberMat);
  m.position.set(rand(-14, 14), rand(0.5, 9), rand(-10, 4));
  scene.add(m);
  embers.push({ m, vx: rand(-0.035, -0.01), vy: rand(-0.015, 0.01), spin: rand(0.02, 0.07) });
}

const rainDrops = [];
const rainGeo = new THREE.BoxGeometry(0.02, 0.55, 0.02);
const rainMat = new THREE.MeshBasicMaterial({ color: 0xaad8ff, transparent: true, opacity: 0.25 });
for (let i = 0; i < 48; i++) {
  const r = new THREE.Mesh(rainGeo, rainMat);
  r.position.set(rand(-13, 13), rand(1, 11), rand(-6, 5));
  scene.add(r);
  rainDrops.push(r);
}

// --- Audio & Hitmarker ---
function sound(freq = 200, duration = 0.1, wave = "sawtooth", vol = 0.09) {
  if (!cfg.sound) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const now = audio.currentTime;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * 0.3), now + duration);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch (_) {}
}

function popHitmarker() {
  ui.hitmarker.classList.add("pop");
  clearTimeout(popHitmarker.t);
  popHitmarker.t = setTimeout(() => ui.hitmarker.classList.remove("pop"), 110);
}

function announce(text, ms = 900) {
  ui.announcement.textContent = text;
  ui.announcement.classList.add("show");
  clearTimeout(announce.timer);
  announce.timer = setTimeout(() => ui.announcement.classList.remove("show"), ms);
}

// --- Pooled Sparks, Slashes & Projectiles (4GB RAM Safe) ---
const particles = [], slashes = [], projectiles = [];
const sparkGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
const slashGeo = new THREE.RingGeometry(1.15, 2.05, 18, 1, -0.8, 2.1);
const matCache = new Map();
const getBasicMat = (hex) => {
  if (!matCache.has(hex)) matCache.set(hex, new THREE.MeshBasicMaterial({ color: hex }));
  return matCache.get(hex);
};

function burst(x, y, colorHex, count = 16) {
  const mult = cfg.quality === "ULTRA" ? 1 : cfg.quality === "HIGH" ? 0.65 : 0.35;
  const n = Math.ceil(count * mult);
  const mat = getBasicMat(colorHex);
  for (let i = 0; i < n; i++) {
    const mesh = new THREE.Mesh(sparkGeo, mat);
    mesh.position.set(x, y, rand(-0.35, 0.35));
    scene.add(mesh);
    particles.push({ mesh, vx: rand(-0.26, 0.26), vy: rand(0.05, 0.3), vz: rand(-0.18, 0.18), life: 1, decay: rand(0.035, 0.065) });
  }
}

function spawnSlashArc(x, y, facing, colorHex, tilt = 0, scale = 1) {
  const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.92, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(slashGeo, mat);
  mesh.position.set(x + facing * 0.45, y + 1.4, 0.15);
  mesh.scale.set(facing * scale, scale, scale);
  mesh.rotation.z = tilt;
  scene.add(mesh);
  slashes.push({ mesh, mat, life: 1, spin: facing * 0.12 });
}

function spawnProjectile(owner, x, y, vx, colorHex) {
  const mat = new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.9 });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(0.45, 1.05, 14, 1, -1.0, 2.0), mat);
  mesh.position.set(x, y, 0);
  mesh.scale.x = Math.sign(vx) || 1;
  scene.add(mesh);
  projectiles.push({ owner, mesh, mat, x, y, vx, color: colorHex });
}

function clearEntities() {
  for (const p of particles) scene.remove(p.mesh);
  for (const s of slashes) { scene.remove(s.mesh); s.mat.dispose(); }
  for (const pr of projectiles) { scene.remove(pr.mesh); pr.mat.dispose(); }
  particles.length = slashes.length = projectiles.length = 0;
}

// --- Martial Arts Pose Library ---
const POSES = {
  idle:   { hY: 1.06, tP: -0.08, tY: 0.32, shR: 0.65, elR: 1.25, shL: 0.25, elL: 1.05, hipR: 0.32, knR: -0.45, hipL: -0.35, knL: -0.25 },
  block:  { hY: 0.98, tP: 0.05,  tY: 0.55, shR: 1.35, elR: 1.65, shL: 1.15, elL: 1.55, hipR: 0.42, knR: -0.62, hipL: -0.42, knL: -0.35 },
  jump:   { hY: 1.15, tP: -0.18, tY: 0.2,  shR: 1.1,  elR: 1.3,  shL: -0.4, elL: 1.1,  hipR: 1.05, knR: -1.45, hipL: -0.25, knL: -0.85 },
  dash:   { hY: 0.92, tP: -0.48, tY: 0.4,  shR: -0.8, elR: 0.9,  shL: 0.9,  elL: 1.2,  hipR: 0.75, knR: -0.95, hipL: -0.85, knL: -0.45 },
  stun:   { hY: 1.0,  tP: 0.38,  tY: -0.3, shR: -0.4, elR: 0.6,  shL: 0.8,  elL: 0.5,  hipR: 0.15, knR: -0.25, hipL: -0.3,  knL: -0.4 },
  ko:     { hY: 0.25, tP: 1.48,  tY: 0.2,  shR: 0.4,  elR: 0.3,  shL: -0.5, elL: 0.4,  hipR: 0.15, knR: -0.2,  hipL: -0.1,  knL: -0.15 },
  c1Wind: { hY: 1.02, tP: -0.1,  tY: -0.7, shR: -0.9, elR: 1.3,  shL: 0.8,  elL: 1.1,  hipR: 0.35, knR: -0.5,  hipL: -0.4,  knL: -0.3 },
  c1Hit:  { hY: 1.04, tP: -0.26, tY: 0.85, shR: 1.65, elR: 0.22, shL: -0.6, elL: 1.1,  hipR: 0.55, knR: -0.65, hipL: -0.55, knL: -0.2 },
  c2Wind: { hY: 0.96, tP: -0.2,  tY: 0.95, shR: 0.4,  elR: 1.1,  shL: 1.2,  elL: 1.4,  hipR: 0.48, knR: -0.6,  hipL: -0.45, knL: -0.35 },
  c2Hit:  { hY: 1.1,  tP: 0.1,   tY: -0.8, shR: 2.35, elR: 0.35, shL: -0.5, elL: 0.9,  hipR: 0.4,  knR: -0.35, hipL: -0.35, knL: -0.25 },
  c3Wind: { hY: 1.02, tP: 0.18,  tY: -0.9, shR: 0.6,  elR: 1.4,  shL: 0.5,  elL: 1.4,  hipR: 0.9,  knR: -1.5,  hipL: -0.2,  knL: -0.35 },
  c3Hit:  { hY: 1.12, tP: 0.42,  tY: 1.05, shR: -0.5, elR: 1.1,  shL: 0.9,  elL: 1.2,  hipR: 1.85, knR: -0.08, hipL: -0.15, knL: -0.15 },
  hvWind: { hY: 0.98, tP: 0.25,  tY: -0.6, shR: 2.85, elR: 0.85, shL: 2.4,  elL: 0.9,  hipR: 0.45, knR: -0.65, hipL: -0.5,  knL: -0.35 },
  hvHit:  { hY: 0.94, tP: -0.38, tY: 0.9,  shR: 1.05, elR: 0.15, shL: -0.7, elL: 0.9,  hipR: 0.68, knR: -0.75, hipL: -0.65, knL: -0.25 },
  airKick:{ hY: 1.18, tP: 0.32,  tY: 0.6,  shR: -0.6, elR: 1.2,  shL: 0.9,  elL: 1.1,  hipR: 1.55, knR: -0.08, hipL: 0.35,  knL: -1.45 },
  wave:   { hY: 0.98, tP: -0.22, tY: 0.15, shR: 1.55, elR: 0.2,  shL: 1.5,  elL: 0.25, hipR: 0.55, knR: -0.7,  hipL: -0.55, knL: -0.25 }
};

// --- Articulated Shadow Fighter ---
class ShadowFighter {
  constructor(homeX, getControls, rosterIndex) {
    this.home = homeX;
    this.getControls = getControls;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.pose = { ...POSES.idle };
    this.setCharacter(rosterIndex);
    this.reset(true);
  }

  setCharacter(rosterIndex) {
    this.spec = ROSTER[rosterIndex % ROSTER.length];
    while (this.root.children.length) this.root.remove(this.root.children[0]);

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0b0a10, roughness: 0.38, metalness: 0.55 });
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x18141e, roughness: 0.28, metalness: 0.78 });
    const glowMat = getBasicMat(this.spec.color);

    this.scaleRoot = new THREE.Group();
    this.scaleRoot.scale.setScalar(this.spec.scale);
    this.root.add(this.scaleRoot);

    this.hips = new THREE.Group();
    this.hips.position.y = 1.06;
    this.scaleRoot.add(this.hips);

    const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.12, 6, 10), armorMat);
    pelvis.castShadow = true;
    this.hips.add(pelvis);

    this.torso = new THREE.Group();
    this.torso.position.y = 0.12;
    this.hips.add(this.torso);

    const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.23, 0.38, 6, 12), bodyMat);
    chest.position.y = 0.38;
    chest.castShadow = true;
    this.torso.add(chest);

    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.44), armorMat);
    chestPlate.position.y = 0.44;
    this.torso.add(chestPlate);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.12, 10), glowMat);
    belt.position.y = 0.08;
    this.torso.add(belt);

    this.head = new THREE.Group();
    this.head.position.y = 0.84;
    this.torso.add(this.head);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), bodyMat);
    skull.castShadow = true;
    this.head.add(skull);

    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.14), glowMat);
    eyes.position.set(0.14, 0.02, 0);
    this.head.add(eyes);

    if (this.spec.hat === "kasa") {
      const kasa = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.24, 16), armorMat);
      kasa.position.y = 0.16;
      this.head.add(kasa);
    } else if (this.spec.hat === "kabuto") {
      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 6, 12, Math.PI), glowMat);
      crest.position.set(0.14, 0.2, 0);
      crest.rotation.y = Math.PI / 2;
      crest.rotation.x = Math.PI;
      this.head.add(crest);
    } else if (this.spec.hat === "horns") {
      [-0.14, 0.14].forEach((z) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.32, 6), glowMat);
        horn.position.set(0.06, 0.22, z);
        horn.rotation.z = -0.35;
        this.head.add(horn);
      });
    }

    // 3-Segment Flowing Scarf
    this.scarfSegs = [];
    let parent = this.torso;
    for (let i = 0; i < 3; i++) {
      const seg = new THREE.Group();
      seg.position.set(i === 0 ? -0.18 : -0.32, i === 0 ? 0.66 : 0, 0);
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.055, 0.16), glowMat);
      ribbon.position.x = -0.16;
      seg.add(ribbon);
      parent.add(seg);
      this.scarfSegs.push(seg);
      parent = seg;
    }

    const buildLimb = (upperLen, lowerLen, rad, px, py, pz, attachTo) => {
      const upper = new THREE.Group();
      upper.position.set(px, py, pz);
      const uMesh = new THREE.Mesh(new THREE.CapsuleGeometry(rad, upperLen - rad * 2, 5, 8), bodyMat);
      uMesh.position.y = -upperLen / 2;
      uMesh.castShadow = true;
      upper.add(uMesh);

      const lower = new THREE.Group();
      lower.position.y = -upperLen;
      const lMesh = new THREE.Mesh(new THREE.CapsuleGeometry(rad * 0.85, lowerLen - rad * 1.7, 5, 8), armorMat);
      lMesh.position.y = -lowerLen / 2;
      lMesh.castShadow = true;
      lower.add(lMesh);

      upper.add(lower);
      attachTo.add(upper);
      return { upper, lower };
    };

    const armR = buildLimb(0.42, 0.42, 0.085, 0, 0.62, 0.28, this.torso);
    const armL = buildLimb(0.42, 0.42, 0.085, 0, 0.62, -0.28, this.torso);
    this.shR = armR.upper; this.elR = armR.lower;
    this.shL = armL.upper; this.elL = armL.lower;

    const legR = buildLimb(0.52, 0.52, 0.105, 0, -0.04, 0.14, this.hips);
    const legL = buildLimb(0.52, 0.52, 0.105, 0, -0.04, -0.14, this.hips);
    this.hipR = legR.upper; this.knR = legR.lower;
    this.hipL = legL.upper; this.knL = legL.lower;

    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xe6f2ff, emissive: this.spec.color, emissiveIntensity: 0.65, metalness: 0.9, roughness: 0.15 });
    const addBlade = (hand, len, width) => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(len, width, 0.03), bladeMat);
      blade.position.set(len / 2 + 0.05, -0.4, 0);
      hand.add(blade);
    };
    if (this.spec.weapon === "katana") addBlade(this.elR, 1.35, 0.07);
    else if (this.spec.weapon === "odachi") addBlade(this.elR, 1.75, 0.13);
    else if (this.spec.weapon === "glaive") addBlade(this.elR, 1.85, 0.1);
    else if (this.spec.weapon === "sai") { addBlade(this.elR, 0.72, 0.06); addBlade(this.elL, 0.72, 0.06); }

    this.shield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 2.0, 14, 1, true, -0.85, 1.7),
      new THREE.MeshBasicMaterial({ color: this.spec.color, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    this.shield.position.set(0.65, 1.25, 0);
    this.shield.rotation.y = Math.PI / 2;
    this.shield.visible = false;
    this.scaleRoot.add(this.shield);
  }

  reset(first = false) {
    this.x = this.home; this.y = 0; this.vx = 0; this.vy = 0;
    this.maxHp = this.spec.hp; this.hp = this.maxHp;
    this.energy = first ? 25 : Math.max(25, this.energy || 25);
    this.facing = this.home < 0 ? 1 : -1;
    this.state = "idle"; this.attack = null; this.comboStep = 0; this.comboQueued = false;
    this.attackFrame = 0; this.hitApplied = false; this.stun = 0; this.dash = 0; this.dashCooldown = 0;
    this.combo = 0; this.comboTimer = 0; this.tick = 0;
    this.pose = { ...POSES.idle };
    this.syncMesh();
  }

  grounded() { return this.y <= 0.001; }

  readInput(padIndex) {
    const c = this.getControls();
    const inp = {
      left: keys.has(c.left), right: keys.has(c.right), jump: justPressed.has(c.jump),
      block: keys.has(c.block), light: justPressed.has(c.light), heavy: justPressed.has(c.heavy),
      plasma: justPressed.has(c.plasma), super: justPressed.has(c.super), dash: justPressed.has(c.dash)
    };
    const pad = navigator.getGamepads ? navigator.getGamepads()[padIndex] : null;
    if (pad) {
      const prev = prevPadBtns[padIndex];
      const edge = (i) => { const down = !!pad.buttons[i]?.pressed; const hit = down && !prev[i]; prev[i] = down; return hit; };
      if (pad.axes[0] < -0.35 || pad.buttons[14]?.pressed) inp.left = true;
      if (pad.axes[0] > 0.35 || pad.buttons[15]?.pressed) inp.right = true;
      if (pad.buttons[6]?.pressed || pad.buttons[4]?.pressed) inp.block = true;
      if (edge(0) || edge(12)) inp.jump = true;
      if (edge(2)) inp.light = true;
      if (edge(3)) inp.heavy = true;
      if (edge(1)) inp.plasma = true;
      if (edge(5)) inp.dash = true;
      if (edge(7)) inp.super = true;
    }
    return inp;
  }

  update(opponent, input) {
    this.tick++;
    if (this.dashCooldown > 0) this.dashCooldown--;
    if (this.comboTimer > 0 && --this.comboTimer === 0) this.combo = 0;
    if (["idle", "run", "jump", "block"].includes(this.state)) {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }

    if (this.state === "ko") {
      this.vx *= 0.88;
    } else if (this.state === "stun") {
      this.stun--;
      this.vx *= 0.86;
      if (this.stun <= 0) this.state = "idle";
    } else if (this.state === "dash") {
      if (--this.dash <= 0) { this.vx *= 0.35; this.state = "idle"; }
    } else if (this.state === "attack") {
      if (input.light && this.attack.startsWith("combo") && this.comboStep < 3 && this.attackFrame > 5) {
        this.comboQueued = true;
      }
      this.attackFrame++;
      this.vx *= 0.82;
      this.attackFrames(opponent);
    } else {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (input.super) this.startAttack("super");
      else if (input.plasma) this.startAttack("plasma");
      else if (!this.grounded() && (input.light || input.heavy)) this.startAttack("airKick");
      else if (input.heavy) this.startAttack("heavy");
      else if (input.light) { this.comboStep = 1; this.startAttack("combo1"); }
      else if (input.dash && this.dashCooldown === 0) {
        this.state = "dash"; this.dash = 11; this.dashCooldown = 32;
        this.vx = (dir || this.facing) * 0.38;
        burst(this.x, this.y + 1.0, this.spec.color, 8);
        sound(320, 0.08, "sine");
      } else if (input.block && this.grounded()) {
        this.state = "block"; this.vx *= 0.65;
      } else {
        if (dir) { this.vx = dir * this.spec.speed; if (this.grounded()) this.state = "run"; }
        else { this.vx *= 0.72; if (this.grounded()) this.state = "idle"; }
        if (input.jump && this.grounded()) { this.vy = 0.43; this.state = "jump"; sound(250, 0.07, "sine"); }
      }
    }

    this.vy -= 0.022;
    this.x += this.vx;
    this.y += this.vy;
    if (this.y <= 0) { this.y = 0; this.vy = 0; if (this.state === "jump") this.state = "idle"; }
    this.x = clamp(this.x, -ARENA_HALF, ARENA_HALF);
  }

  startAttack(type) {
    if (["stun", "ko"].includes(this.state)) return;
    if ((type === "plasma" && this.energy < 25) || (type === "super" && this.energy < 100)) return;
    this.state = "attack"; this.attack = type; this.attackFrame = 0;
    this.hitApplied = false; this.comboQueued = false;
    if (type === "plasma") this.energy -= 25;
    if (type === "super") {
      this.energy = 0; shadowRealm = 55; shake = 0.35; hitStop = 8;
      burst(this.x, this.y + 1.4, this.spec.color, 26);
    }
    sound(type === "super" ? 560 : type === "heavy" ? 140 : 280, 0.13);
  }

  attackFrames(opponent) {
    const m = this.spec.dmgMul;
    const specs = {
      combo1:  { s: 5,  a: 6,  t: 17, r: 2.5, dmg: 7 * m,  kx: 0.14, ky: 0.06, tilt: -0.35, sc: 0.95 },
      combo2:  { s: 5,  a: 6,  t: 18, r: 2.6, dmg: 9 * m,  kx: 0.16, ky: 0.10, tilt: 0.45,  sc: 1.05 },
      combo3:  { s: 7,  a: 7,  t: 24, r: 2.8, dmg: 14 * m, kx: 0.32, ky: 0.22, tilt: 0.2,   sc: 1.2  },
      heavy:   { s: 10, a: 8,  t: 28, r: 3.1, dmg: 18 * m, kx: 0.34, ky: 0.20, tilt: -0.65, sc: 1.35 },
      airKick: { s: 4,  a: 10, t: 20, r: 2.6, dmg: 11 * m, kx: 0.22, ky: 0.12, tilt: 0.1,   sc: 1.0  },
      super:   { s: 10, a: 22, t: 40, r: 5.5, dmg: 32 * m, kx: 0.44, ky: 0.28, tilt: -0.2,  sc: 1.7  }
    };
    const sp = specs[this.attack];

    if (this.attack === "plasma") {
      if (this.attackFrame === 10 && !this.hitApplied) {
        this.hitApplied = true;
        spawnProjectile(this, this.x + this.facing * 1.1, this.y + 1.4, this.facing * 0.34, this.spec.color);
      }
      if (this.attackFrame >= 24) { this.state = "idle"; this.attack = null; }
      return;
    }

    if (this.attackFrame === sp.s) {
      this.vx = this.facing * (this.attack === "super" ? 0.42 : 0.12);
      spawnSlashArc(this.x, this.y, this.facing, this.spec.color, sp.tilt, sp.sc);
    }
    if (this.attack === "super" && (this.attackFrame === 16 || this.attackFrame === 22)) {
      this.vx = this.facing * 0.35;
      spawnSlashArc(this.x, this.y, this.facing, 0xffffff, rand(-0.8, 0.8), 1.6);
    }

    if (this.attackFrame >= sp.s && this.attackFrame <= sp.s + sp.a && !this.hitApplied) {
      if (this.melee(opponent, sp.r)) {
        this.hitApplied = true;
        opponent.takeDamage(sp.dmg, this.facing * sp.kx, sp.ky, this);
      }
    }

    if (this.comboQueued && this.attackFrame >= sp.s + sp.a + 1) {
      this.comboStep++;
      this.startAttack("combo" + this.comboStep);
      return;
    }
    if (this.attackFrame >= sp.t) { this.state = "idle"; this.attack = null; this.comboStep = 0; }
  }

  melee(opponent, range) {
    const dx = (opponent.x - this.x) * this.facing;
    return dx > -0.4 && dx < range && Math.abs(opponent.y - this.y) < 2.3;
  }

  takeDamage(damage, kx, ky, attacker) {
    if (this.state === "ko") return;
    const blocking = this.state === "block" && this.facing !== attacker.facing;
    if (blocking) {
      this.hp = Math.max(1, this.hp - Math.max(1, Math.round(damage * 0.18)));
      this.vx = kx * 0.4;
      attacker.energy = clamp(attacker.energy + 4, 0, 100);
      this.energy = clamp(this.energy + 7, 0, 100);
      burst(this.x + this.facing * 0.5, this.y + 1.4, 0xffdd88, 10);
      sound(680, 0.08, "triangle");
      return;
    }
    this.hp = Math.max(0, this.hp - Math.round(damage));
    this.vx = kx; this.vy = ky;
    this.state = this.hp === 0 ? "ko" : "stun";
    this.stun = damage >= 14 ? 19 : 13;
    this.attack = null;
    attacker.energy = clamp(attacker.energy + (damage >= 14 ? 15 : 9), 0, 100);
    this.energy = clamp(this.energy + 8, 0, 100);
    attacker.combo++; attacker.comboTimer = 90;
    hitStop = damage >= 14 ? 6 : 3;
    shake = damage >= 14 ? 0.36 : 0.16;
    popHitmarker();
    burst(this.x, this.y + 1.45, attacker.spec.color, damage >= 14 ? 22 : 12);
    sound(damage >= 14 ? 105 : 185, 0.15);
  }

  getTargetPose() {
    if (this.state === "ko") return POSES.ko;
    if (this.state === "stun") return POSES.stun;
    if (this.state === "block") return POSES.block;
    if (this.state === "dash") return POSES.dash;
    if (this.state === "jump") return POSES.jump;
    if (this.state === "attack") {
      const f = this.attackFrame;
      if (this.attack === "combo1") return f < 5 ? POSES.c1Wind : POSES.c1Hit;
      if (this.attack === "combo2") return f < 5 ? POSES.c2Wind : POSES.c2Hit;
      if (this.attack === "combo3") return f < 7 ? POSES.c3Wind : POSES.c3Hit;
      if (this.attack === "heavy")  return f < 10 ? POSES.hvWind : POSES.hvHit;
      if (this.attack === "airKick") return POSES.airKick;
      if (this.attack === "plasma") return POSES.wave;
      if (this.attack === "super")  return f < 10 ? POSES.hvWind : (f % 10 < 5 ? POSES.c1Hit : POSES.c2Hit);
    }
    if (this.state === "run") {
      const cyc = this.tick * 0.32, s = Math.sin(cyc);
      return {
        hY: 1.0 + Math.abs(Math.cos(cyc)) * 0.08, tP: -0.28, tY: s * 0.25,
        shR: -s * 0.75 + 0.2, elR: 1.15, shL: s * 0.75 + 0.2, elL: 1.15,
        hipR: s * 0.95, knR: Math.min(-0.15, -Math.cos(cyc) * 0.9 - 0.55),
        hipL: -s * 0.95, knL: Math.min(-0.15, Math.cos(cyc) * 0.9 - 0.55)
      };
    }
    const b = Math.sin(this.tick * 0.09);
    return { ...POSES.idle, hY: POSES.idle.hY + b * 0.035, shR: POSES.idle.shR + b * 0.08, shL: POSES.idle.shL - b * 0.06 };
  }

  syncMesh() {
    this.root.position.set(this.x, this.y, 0);
    this.root.rotation.y = this.facing === 1 ? 0 : Math.PI;
    const target = this.getTargetPose();
    const rate = this.state === "attack" ? 0.42 : 0.22;
    for (const k in target) this.pose[k] = lerp(this.pose[k], target[k], rate);

    this.hips.position.y = this.pose.hY;
    this.hips.rotation.z = this.state === "ko" ? 1.48 : 0;
    this.torso.rotation.z = this.state === "ko" ? 0 : this.pose.tP;
    this.torso.rotation.y = this.pose.tY;
    this.shR.rotation.z = this.pose.shR; this.elR.rotation.z = this.pose.elR;
    this.shL.rotation.z = this.pose.shL; this.elL.rotation.z = this.pose.elL;
    this.hipR.rotation.z = this.pose.hipR; this.knR.rotation.z = this.pose.knR;
    this.hipL.rotation.z = this.pose.hipL; this.knL.rotation.z = this.pose.knL;

    this.scarfSegs.forEach((seg, i) => {
      seg.rotation.z = Math.sin(this.tick * 0.16 - i * 0.9) * 0.22 + (this.state === "run" || this.state === "dash" ? 0.15 : -0.1);
    });
    this.shield.visible = this.state === "block";
  }
}

const p2Keys = { left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", block: "ArrowDown", light: "KeyJ", heavy: "KeyK", plasma: "KeyL", super: "KeyU", dash: "ShiftRight" };
const p1 = new ShadowFighter(-4.2, () => cfg.p1Keys, p1Choice);
const p2 = new ShadowFighter(4.2, () => p2Keys, p2Choice);

// --- Tactical AI ---
let aiClock = 0, aiMove = { left: false, right: false };
function getAIInput() {
  const dist = Math.abs(p1.x - p2.x), dir = p1.x > p2.x ? 1 : -1;
  const input = emptyInput();
  if (p1.state === "attack" && dist < 3.2 && Math.random() < 0.2 * cfg.difficulty) { input.block = true; return input; }
  if (--aiClock <= 0) {
    aiClock = rand(8, 18) / cfg.difficulty;
    aiMove = { left: dist > 2.4 && dir < 0, right: dist > 2.4 && dir > 0 };
    if (dist < 1.3 && Math.random() < 0.3) aiMove = { left: dir > 0, right: dir < 0 };
  }
  Object.assign(input, aiMove);
  const c = 0.085 * cfg.difficulty;
  if (p2.energy >= 100 && dist < 5.4 && Math.random() < c * 0.7) input.super = true;
  else if (dist < 2.5 && Math.random() < c * 1.15) input.light = true;
  else if (dist < 3.0 && Math.random() < c * 0.45) input.heavy = true;
  else if (dist > 4.6 && p2.energy >= 25 && Math.random() < c * 0.25) input.plasma = true;
  else if (dist > 5.8 && Math.random() < 0.025 * cfg.difficulty) input.dash = true;
  return input;
}

// --- Apply GOAT Settings ---
function applySettings() {
  document.documentElement.style.setProperty("--touch-alpha", cfg.touchOpacity / 100);
  document.documentElement.style.setProperty("--touch-scale", cfg.touchScale / 100);

  $("cornerControls").classList.toggle("hidden", cfg.ctrlMode !== "CORNERS");
  $("arcadeControls").classList.toggle("hidden", cfg.ctrlMode !== "ARCADE");
  $("fpsCounter").classList.toggle("hidden", !cfg.showFps);

  const isUltra = cfg.quality === "ULTRA";
  const isLite = cfg.quality === "LITE";
  renderer.shadowMap.enabled = !isLite;
  renderer.setPixelRatio(isUltra ? Math.min(window.devicePixelRatio || 1, 2) : isLite ? 0.85 : 1.25);
  embers.forEach((e) => { e.m.visible = !isLite; });
  rainDrops.forEach((r) => { r.visible = isUltra; });

  $("setCtrlMode").textContent = cfg.ctrlMode;
  $("setQuality").textContent = cfg.quality;
  $("setDifficulty").textContent = cfg.difficulty === 0.75 ? "EASY" : cfg.difficulty === 1 ? "NORMAL" : cfg.difficulty === 1.5 ? "HARD" : "EXPERT";
  $("setSound").textContent = "SFX: " + (cfg.sound ? "ON" : "OFF");
  $("setFps").textContent = "FPS: " + (cfg.showFps ? "ON" : "OFF");
  $("setOpacity").value = cfg.touchOpacity;
  $("setScale").value = cfg.touchScale;
  renderRemapButtons();
  saveSettings();
}

function renderRemapButtons() {
  const labels = { left: "LEFT", right: "RIGHT", jump: "JUMP", block: "BLOCK", light: "STRIKE", heavy: "HEAVY", plasma: "WAVE", super: "SHADOW", dash: "DASH" };
  const grid = $("remapGrid");
  grid.innerHTML = "";
  for (const [action, label] of Object.entries(labels)) {
    const btn = document.createElement("button");
    btn.className = "remap-btn" + (listeningAction === action ? " listening" : "");
    btn.innerHTML = `<span>${label}</span><strong>${listeningAction === action ? "PRESS KEY..." : cfg.p1Keys[action].replace("Key", "")}</strong>`;
    btn.onclick = () => { listeningAction = action; renderRemapButtons(); };
    grid.appendChild(btn);
  }
}

// --- HUD & Match Flow ---
function setOverlay(active) {
  [ui.menu, ui.settings, ui.connection, ui.over, ui.pause].forEach((el) => el.classList.remove("active"));
  if (active) active.classList.add("active");
}

function updateHUD() {
  $("name1").textContent = p1.spec.name;
  $("name2").textContent = p2.spec.name;
  $("hp1").style.width = (p1.hp / p1.maxHp) * 100 + "%";
  $("hp2").style.width = (p2.hp / p2.maxHp) * 100 + "%";
  $("energy1").style.width = p1.energy + "%";
  $("energy2").style.width = p2.energy + "%";
  $("rounds1").textContent = "◆ ".repeat(wins1) + "◇ ".repeat(2 - wins1);
  $("rounds2").textContent = "◆ ".repeat(wins2) + "◇ ".repeat(2 - wins2);
  $("timer").textContent = timer;
  $("combo1").textContent = p1.combo >= 2 ? `${p1.combo} HIT COMBO!` : "";
  $("combo2").textContent = p2.combo >= 2 ? `${p2.combo} HIT COMBO!` : "";
}

function startMatch(newMode) {
  p1.setCharacter(p1Choice); p2.setCharacter(p2Choice);
  mode = newMode; aiMode = newMode === "ai";
  onlineRole = newMode === "onlineHost" ? "host" : newMode === "onlineGuest" ? "guest" : null;
  wins1 = 0; wins2 = 0; round = 1;
  setOverlay(null);
  startRound(true);
}

function startRound(first = false) {
  p1.reset(first); p2.reset(first);
  clearEntities();
  remoteInput = emptyInput();
  timer = 99; timerTicks = 0; shadowRealm = 0; slowMo = 0;
  mode = onlineRole ? (onlineRole === "host" ? "onlineHost" : "onlineGuest") : "fight";
  if (onlineRole === "host") send("roundStart", { first, round, wins1, wins2, p1Choice, p2Choice });
  announce("ROUND " + round, 800);
  setTimeout(() => { if (["fight", "onlineHost", "onlineGuest"].includes(mode)) announce("FIGHT!", 650); }, 900);
}

function endRound() {
  if (!["fight", "onlineHost"].includes(mode)) return;
  mode = "roundEnd";
  slowMo = 45; // Cinematic Slow-Motion KO!
  if (p1.hp > p2.hp) wins1++;
  else if (p2.hp > p1.hp) wins2++;
  updateHUD();
  announce("K.O.!", 1400);
  sound(85, 0.6);
  if (onlineRole === "host") send("state", packState());
  setTimeout(() => {
    if (wins1 >= 2 || wins2 >= 2) {
      mode = "over";
      const winText = (wins1 >= 2 ? p1.spec.name : p2.spec.name) + " WINS";
      $("winner").textContent = winText;
      if (onlineRole === "host") send("gameOver", { winText, wins1, wins2 });
      setOverlay(ui.over);
    } else {
      round++;
      startRound(false);
    }
  }, 1900);
}

// --- WebRTC Peer-to-Peer ---
function packState() {
  return {
    p1: { x: p1.x, y: p1.y, hp: p1.hp, energy: p1.energy, facing: p1.facing, state: p1.state, attack: p1.attack, attackFrame: p1.attackFrame, tick: p1.tick, combo: p1.combo },
    p2: { x: p2.x, y: p2.y, hp: p2.hp, energy: p2.energy, facing: p2.facing, state: p2.state, attack: p2.attack, attackFrame: p2.attackFrame, tick: p2.tick, combo: p2.combo },
    timer, wins1, wins2, round, shadowRealm,
    shots: projectiles.map((s) => ({ x: s.x, y: s.y, vx: s.vx, color: s.color }))
  };
}

function applyRemoteState(data) {
  if (!data || !data.p1 || !data.p2) return;
  Object.assign(p1, data.p1); Object.assign(p2, data.p2);
  timer = data.timer; wins1 = data.wins1; wins2 = data.wins2; round = data.round; shadowRealm = data.shadowRealm || 0;
  for (const s of projectiles) { scene.remove(s.mesh); s.mat.dispose(); }
  projectiles.length = 0;
  for (const s of data.shots || []) spawnProjectile(null, s.x, s.y, s.vx, s.color);
}

function send(type, data) { if (channel && channel.readyState === "open") channel.send(JSON.stringify({ type, data })); }

function receiveMessage(message) {
  let packet;
  try { packet = JSON.parse(message.data); } catch (_) { return; }
  if (packet.type === "input" && onlineRole === "host") {
    const d = packet.data;
    remoteInput.left = d.left; remoteInput.right = d.right; remoteInput.block = d.block;
    if (d.jump) remoteInput.jump = true; if (d.light) remoteInput.light = true; if (d.heavy) remoteInput.heavy = true;
    if (d.plasma) remoteInput.plasma = true; if (d.super) remoteInput.super = true; if (d.dash) remoteInput.dash = true;
  } else if (packet.type === "state" && onlineRole === "guest") {
    applyRemoteState(packet.data);
  } else if (packet.type === "roundStart" && onlineRole === "guest") {
    p1Choice = packet.data.p1Choice; p2Choice = packet.data.p2Choice;
    p1.setCharacter(p1Choice); p2.setCharacter(p2Choice);
    wins1 = packet.data.wins1; wins2 = packet.data.wins2; round = packet.data.round;
    setOverlay(null);
    startRound(!!packet.data.first);
  } else if (packet.type === "gameOver" && onlineRole === "guest") {
    wins1 = packet.data.wins1; wins2 = packet.data.wins2; mode = "over";
    $("winner").textContent = packet.data.winText;
    setOverlay(ui.over);
  }
}

function setupChannel(ch) {
  channel = ch;
  channel.onopen = () => { $("connectionStatus").textContent = "Connected! Starting match..."; startMatch(onlineRole === "host" ? "onlineHost" : "onlineGuest"); };
  channel.onclose = () => { $("connectionStatus").textContent = "Connection closed."; };
  channel.onmessage = receiveMessage;
}

async function createPeer() {
  if (!window.RTCPeerConnection) throw new Error("WebRTC not supported in this browser.");
  connection = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
  connection.onconnectionstatechange = () => { $("connectionStatus").textContent = "Connection: " + connection.connectionState; };
  connection.ondatachannel = (e) => setupChannel(e.channel);
  return connection;
}

async function waitIce(pc) {
  if (pc.iceGatheringState === "complete") return;
  await new Promise((resolve) => {
    const t = setTimeout(resolve, 7000);
    pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { clearTimeout(t); resolve(); } });
  });
}

function showConnection(title, help) {
  $("connectionTitle").textContent = title; $("connectionHelp").textContent = help;
  $("localCode").value = ""; $("remoteCode").value = ""; $("connectionStatus").textContent = "";
  setOverlay(ui.connection);
}

async function hostOnline() {
  try {
    onlineRole = "host";
    showConnection("HOST ONLINE MATCH", "Copy your offer code and send it to your opponent. Then paste their answer below.");
    const pc = await createPeer();
    setupChannel(pc.createDataChannel("shadow-warfare", { ordered: true }));
    await pc.setLocalDescription(await pc.createOffer());
    await waitIce(pc);
    $("localCode").value = JSON.stringify(pc.localDescription);
    $("connectionStatus").textContent = "Offer ready. Send it to your opponent.";
  } catch (e) { $("connectionStatus").textContent = e.message; }
}

async function joinOnline() {
  try {
    onlineRole = "guest";
    showConnection("JOIN ONLINE MATCH", "Paste the host's offer code and press SUBMIT CODE. Then send your answer back.");
    await createPeer();
  } catch (e) { $("connectionStatus").textContent = e.message; }
}

async function submitCode() {
  try {
    const value = JSON.parse($("remoteCode").value.trim());
    if (!connection) throw new Error("Start host or join mode first.");
    if (onlineRole === "guest") {
      await connection.setRemoteDescription(value);
      await connection.setLocalDescription(await connection.createAnswer());
      await waitIce(connection);
      $("localCode").value = JSON.stringify(connection.localDescription);
      $("connectionStatus").textContent = "Answer created. Send it to the host.";
    } else if (onlineRole === "host") {
      await connection.setRemoteDescription(value);
      $("connectionStatus").textContent = "Answer received. Connecting...";
    }
  } catch (e) { $("connectionStatus").textContent = "Invalid code: " + e.message; }
}

function closePeer() {
  if (channel) { channel.close(); channel = null; }
  if (connection) { connection.close(); connection = null; }
  onlineRole = null;
}

// --- 60 FPS Simulation & Render ---
function stepSimulation() {
  frame++;
  if (slowMo > 0) {
    slowMo--;
    if (slowMo % 3 !== 0) return; // Cinematic 1/3 speed KO
  }
  if (hitStop > 0) { hitStop--; justPressed.clear(); return; }

  if (shadowRealm > 0) shadowRealm--;
  scene.background.lerp(shadowRealm > 0 ? shadowSky : normalSky, 0.12);
  backSunLight.intensity = lerp(backSunLight.intensity, shadowRealm > 0 ? 0.5 : 2.5, 0.12);
  hazardLight.intensity = 8 + Math.sin(frame * 0.12) * 8;

  if (cfg.quality !== "LITE") {
    for (const e of embers) {
      e.m.position.x += e.vx;
      e.m.position.y += e.vy + Math.sin(frame * 0.04 + e.m.position.x) * 0.005;
      e.m.rotation.z += e.spin;
      if (e.m.position.x < -14) e.m.position.x = 14;
      if (e.m.position.y < 0.2) e.m.position.y = 9;
    }
  }
  if (cfg.quality === "ULTRA") {
    for (const r of rainDrops) {
      r.position.y -= 0.45;
      if (r.position.y < 0.2) { r.position.y = 11; r.position.x = rand(-13, 13); }
    }
  }

  if (mode === "fight" || mode === "onlineHost") {
    if (++timerTicks >= 60) {
      timerTicks = 0;
      timer = Math.max(0, timer - 1);
      if (timer === 0) endRound();
    }
    const input1 = p1.readInput(0);
    let input2;
    if (mode === "onlineHost") {
      input2 = { ...remoteInput };
      remoteInput.jump = remoteInput.light = remoteInput.heavy = remoteInput.plasma = remoteInput.super = remoteInput.dash = false;
    } else {
      input2 = aiMode ? getAIInput() : p2.readInput(1);
    }

    p1.update(p2, input1);
    p2.update(p1, input2);

    const overlap = 1.25 - Math.abs(p1.x - p2.x);
    if (overlap > 0 && Math.abs(p1.y - p2.y) < 2.0) {
      const push = overlap / 2;
      if (p1.x <= p2.x) { p1.x -= push; p2.x += push; } else { p1.x += push; p2.x -= push; }
    }

    for (let i = projectiles.length - 1; i >= 0; i--) {
      const s = projectiles[i];
      s.x += s.vx; s.mesh.position.x = s.x;
      const target = s.owner === p1 ? p2 : p1;
      if (Math.abs(s.x - target.x) < 0.95 && Math.abs(s.y - (target.y + 1.4)) < 1.35) {
        target.takeDamage(13 * s.owner.spec.dmgMul, Math.sign(s.vx) * 0.22, 0.1, s.owner);
        scene.remove(s.mesh); s.mat.dispose(); projectiles.splice(i, 1);
      } else if (Math.abs(s.x) > ARENA_HALF + 2) {
        scene.remove(s.mesh); s.mat.dispose(); projectiles.splice(i, 1);
      }
    }

    if (mode === "onlineHost" && frame % 2 === 0) send("state", packState());
    if (p1.hp <= 0 || p2.hp <= 0) endRound();
  } else if (mode === "onlineGuest") {
    send("input", p2.readInput(0));
  } else if (mode === "roundEnd") {
    p1.update(p2, emptyInput()); p2.update(p1, emptyInput());
  }

  for (let i = slashes.length - 1; i >= 0; i--) {
    const sl = slashes[i];
    sl.life -= 0.11; sl.mesh.rotation.z += sl.spin; sl.mat.opacity = Math.max(0, sl.life);
    if (sl.life <= 0) { scene.remove(sl.mesh); sl.mat.dispose(); slashes.splice(i, 1); }
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.mesh.position.x += p.vx; p.mesh.position.y += p.vy; p.mesh.position.z += p.vz;
    p.vy -= 0.014; p.life -= p.decay; p.mesh.scale.setScalar(Math.max(0.01, p.life));
    if (p.life <= 0) { scene.remove(p.mesh); particles.splice(i, 1); }
  }

  p1.syncMesh(); p2.syncMesh();
  justPressed.clear();
}

function updateCamera() {
  const midX = (p1.x + p2.x) * 0.5;
  const dist = Math.abs(p1.x - p2.x);
  const targetZ = slowMo > 0 ? 8.2 : clamp(8.8 + dist * 0.65, 9.5, 16.5);
  const targetY = 2.75 + Math.max(p1.y, p2.y) * 0.28;

  camera.position.x += (midX - camera.position.x) * 0.1;
  camera.position.y += (targetY - camera.position.y) * 0.1;
  camera.position.z += (targetZ - camera.position.z) * 0.1;

  if (shake > 0.01) { camera.position.x += rand(-shake, shake); camera.position.y += rand(-shake, shake); shake *= 0.82; }
  else shake = 0;
  camera.lookAt(midX, 1.55, 0);
}

function loop(now) {
  requestAnimationFrame(loop);
  if (!lastTime) lastTime = now;
  acc = Math.min(acc + (now - lastTime), 100);
  lastTime = now;
  while (acc >= STEP) { stepSimulation(); acc -= STEP; }
  updateCamera();
  updateHUD();
  renderer.render(scene, camera);

  fpsFrames++;
  if (now - fpsLast >= 500) {
    if (cfg.showFps) $("fpsCounter").textContent = Math.round((fpsFrames * 1000) / (now - fpsLast)) + " FPS";
    fpsFrames = 0; fpsLast = now;
  }
}

// --- Input, Remapper & UI Events ---
window.addEventListener("keydown", (e) => {
  if (listeningAction) {
    e.preventDefault();
    cfg.p1Keys[listeningAction] = e.code;
    listeningAction = null;
    applySettings();
    return;
  }
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  if (!keys.has(e.code)) justPressed.add(e.code);
  keys.add(e.code);
  if (e.code === "Escape" || e.code === "KeyP") togglePause();
});
window.addEventListener("keyup", (e) => keys.delete(e.code));

document.querySelectorAll("[data-control]").forEach((btn) => {
  let activeCode = null;
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    const map = onlineRole === "guest" ? p2Keys : cfg.p1Keys;
    activeCode = map[btn.dataset.control];
    keys.add(activeCode); justPressed.add(activeCode);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => {
    btn.addEventListener(ev, () => { if (activeCode) keys.delete(activeCode); activeCode = null; });
  });
});

function togglePause() {
  if (mode === "fight") { mode = "paused"; setOverlay(ui.pause); }
  else if (mode === "paused") { mode = "fight"; setOverlay(null); }
}

function openGoatSettings() {
  prevModeBeforeSettings = mode;
  if (mode === "fight") mode = "paused";
  setOverlay(ui.settings);
}

$("openSettings").onclick = openGoatSettings;
$("pauseSettings").onclick = openGoatSettings;
$("btnSettingsHud").onclick = openGoatSettings;
$("closeSettings").onclick = () => {
  listeningAction = null;
  if (prevModeBeforeSettings === "fight") { mode = "fight"; setOverlay(null); }
  else if (prevModeBeforeSettings === "paused") setOverlay(ui.pause);
  else setOverlay(ui.menu);
};

$("setCtrlMode").onclick = () => {
  cfg.ctrlMode = cfg.ctrlMode === "CORNERS" ? "ARCADE" : cfg.ctrlMode === "ARCADE" ? "OFF" : "CORNERS";
  applySettings();
};
$("setQuality").onclick = () => {
  cfg.quality = cfg.quality === "ULTRA" ? "HIGH" : cfg.quality === "HIGH" ? "LITE" : "ULTRA";
  applySettings();
};
$("setDifficulty").onclick = () => {
  cfg.difficulty = cfg.difficulty === 1 ? 1.5 : cfg.difficulty === 1.5 ? 2 : cfg.difficulty === 2 ? 0.75 : 1;
  applySettings();
};
$("setSound").onclick = () => { cfg.sound = !cfg.sound; applySettings(); if (cfg.sound) sound(440, 0.08, "sine"); };
$("setFps").onclick = () => { cfg.showFps = !cfg.showFps; applySettings(); };
$("setOpacity").oninput = (e) => { cfg.touchOpacity = Number(e.target.value); applySettings(); };
$("setScale").oninput = (e) => { cfg.touchScale = Number(e.target.value); applySettings(); };
$("resetSettings").onclick = () => { cfg = structuredClone(DEFAULT_SETTINGS); listeningAction = null; applySettings(); };

$("pickP1").onclick = () => { p1Choice = (p1Choice + 1) % ROSTER.length; const r = ROSTER[p1Choice]; $("pickP1").textContent = `${r.name} (${r.title})`; p1.setCharacter(p1Choice); };
$("pickP2").onclick = () => { p2Choice = (p2Choice + 1) % ROSTER.length; const r = ROSTER[p2Choice]; $("pickP2").textContent = `${r.name} (${r.title})`; p2.setCharacter(p2Choice); };
$("startAI").onclick = () => { closePeer(); startMatch("ai"); };
$("startLocal").onclick = () => { closePeer(); startMatch("local"); };
$("hostOnline").onclick = hostOnline;
$("joinOnline").onclick = joinOnline;
$("applyCode").onclick = submitCode;
$("copyCode").onclick = async () => {
  try { await navigator.clipboard.writeText($("localCode").value); $("connectionStatus").textContent = "Code copied."; }
  catch (_) { $("localCode").select(); $("connectionStatus").textContent = "Select and copy manually."; }
};
$("cancelConnection").onclick = () => { closePeer(); setOverlay(ui.menu); };
$("rematch").onclick = () => {
  if (onlineRole === "host") startMatch("onlineHost");
  else if (onlineRole === "guest") announce("WAITING FOR HOST...", 1200);
  else startMatch(aiMode ? "ai" : "local");
};
$("mainMenu").onclick = () => { closePeer(); mode = "menu"; setOverlay(ui.menu); };
$("pauseButton").onclick = togglePause;
$("resume").onclick = togglePause;
$("quit").onclick = () => { closePeer(); mode = "menu"; setOverlay(ui.menu); };
document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "fight") togglePause(); });

applySettings();
requestAnimationFrame(loop);
