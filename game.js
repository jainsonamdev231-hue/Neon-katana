import * as THREE from "three";

const $ = (id) => document.getElementById(id);
const viewport = $("viewport");

// --- Fighter Roster ("Battle Anything") ---
const ROSTER = [
  { id: 0, name: "KAIRO",   title: "RONIN",    color: 0x00efff, hex: "#00efff", hp: 100, speed: 0.145, dmgMul: 1.0,  scale: 1.0 },
  { id: 1, name: "VEX",     title: "ASSASSIN", color: 0xff3478, hex: "#ff3478", hp: 92,  speed: 0.175, dmgMul: 0.95, scale: 0.93 },
  { id: 2, name: "TITAN-X", title: "MECH",     color: 0xffaa00, hex: "#ffaa00", hp: 130, speed: 0.115, dmgMul: 1.25, scale: 1.18 },
  { id: 3, name: "APEX-0",  title: "SHADOW",   color: 0xb44cff, hex: "#b44cff", hp: 110, speed: 0.155, dmgMul: 1.15, scale: 1.05 }
];

const ui = {
  menu: $("menu"),
  connection: $("connection"),
  over: $("gameOver"),
  pause: $("pauseMenu"),
  announcement: $("announcement")
};

// --- Core State ---
const ARENA_HALF = 9.2, STEP = 1000 / 60;
let p1Choice = 0, p2Choice = 1;
let mode = "menu", onlineRole = null, connection = null, channel = null;
let aiMode = true, difficulty = 1, highFX = true, soundOn = true, audio = null;
let round = 1, wins1 = 0, wins2 = 0, timer = 99, timerTicks = 0;
let frame = 0, hitStop = 0, shake = 0, lastTime = 0, acc = 0;

const keys = new Set(), justPressed = new Set();
const emptyInput = () => ({ left: false, right: false, jump: false, block: false, light: false, heavy: false, plasma: false, super: false, dash: false });
let remoteInput = emptyInput();
const prevPadBtns = [{}, {}];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

// --- Three.js 3D Engine Setup ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070918);
scene.fog = new THREE.FogExp2(0x0c0e24, 0.022);

const camera = new THREE.PerspectiveCamera(44, viewport.clientWidth / viewport.clientHeight, 0.1, 160);
camera.position.set(0, 3.6, 13.5);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(viewport.clientWidth, viewport.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  viewport.appendChild(renderer.domElement);
} catch (err) {
  viewport.innerHTML = `<div style="padding:32px;text-align:center;color:#ff3478"><h2>WebGL Required</h2><p>Please enable hardware acceleration in your browser.</p></div>`;
  throw err;
}

window.addEventListener("resize", () => {
  camera.aspect = viewport.clientWidth / viewport.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(viewport.clientWidth, viewport.clientHeight);
});

// --- 3D Lighting & Cyberpunk Rooftop Arena ---
scene.add(new THREE.AmbientLight(0x6b7bb8, 0.85));

const keyLight = new THREE.DirectionalLight(0xeef6ff, 1.5);
keyLight.position.set(6, 14, 10);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.camera.left = -14;
keyLight.shadow.camera.right = 14;
keyLight.shadow.camera.top = 10;
keyLight.shadow.camera.bottom = -4;
scene.add(keyLight);

const cyanLight = new THREE.PointLight(0x00efff, 18, 26);
cyanLight.position.set(-9, 4, 3);
scene.add(cyanLight);

const pinkLight = new THREE.PointLight(0xff3478, 18, 26);
pinkLight.position.set(9, 4, 3);
scene.add(pinkLight);

// Floor + Neon Grid
const floorMesh = new THREE.Mesh(
  new THREE.BoxGeometry(22, 0.8, 10),
  new THREE.MeshStandardMaterial({ color: 0x10152a, roughness: 0.35, metalness: 0.65 })
);
floorMesh.position.set(0, -0.4, 0);
floorMesh.receiveShadow = true;
scene.add(floorMesh);

const grid = new THREE.GridHelper(22, 22, 0x00efff, 0x1c2b54);
grid.position.y = 0.01;
scene.add(grid);

// Edge Neon Strips
const stripGeo = new THREE.BoxGeometry(22, 0.08, 0.12);
const frontStrip = new THREE.Mesh(stripGeo, new THREE.MeshBasicMaterial({ color: 0x00efff }));
frontStrip.position.set(0, 0.04, 4.9);
scene.add(frontStrip);

// Neon Moon & Skyline
const moon = new THREE.Mesh(
  new THREE.SphereGeometry(5.5, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0xff3478 })
);
moon.position.set(0, 10, -34);
scene.add(moon);

const bldgMat = new THREE.MeshStandardMaterial({ color: 0x0b0f22, roughness: 0.8 });
for (let i = -8; i <= 8; i++) {
  const h = 6 + ((Math.abs(i * 17) + 5) % 14);
  const w = 2.4 + (Math.abs(i) % 3) * 0.6;
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3), bldgMat);
  b.position.set(i * 3.8, h / 2 - 4, -14 - (Math.abs(i) % 3) * 4);
  scene.add(b);

  const trim = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.8, 0.18, 0.1),
    new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x00efff : 0xff3478 })
  );
  trim.position.set(b.position.x, h - 4.8, b.position.z + 1.55);
  scene.add(trim);
}

// --- Web Audio Synth ---
function sound(freq = 200, duration = 0.1, wave = "sawtooth") {
  if (!soundOn) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const now = audio.currentTime;
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(35, freq * 0.35), now + duration);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration);
  } catch (_) {}
}

function announce(text, ms = 900) {
  ui.announcement.textContent = text;
  ui.announcement.classList.add("show");
  clearTimeout(announce.timer);
  announce.timer = setTimeout(() => ui.announcement.classList.remove("show"), ms);
}

// --- 3D Particles & Projectiles ---
const particles = [];
const projectiles = [];
const sparkGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
const projGeo = new THREE.SphereGeometry(0.38, 12, 12);

function burst(x, y, colorHex, count = 14) {
  const n = highFX ? count : Math.ceil(count * 0.4);
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  for (let i = 0; i < n; i++) {
    const mesh = new THREE.Mesh(sparkGeo, mat);
    mesh.position.set(x, y, rand(-0.4, 0.4));
    scene.add(mesh);
    particles.push({
      mesh,
      vx: rand(-0.22, 0.22),
      vy: rand(0.04, 0.28),
      vz: rand(-0.18, 0.18),
      life: 1,
      decay: rand(0.03, 0.06)
    });
  }
}

function spawnProjectile(owner, x, y, vx, colorHex) {
  const mesh = new THREE.Mesh(projGeo, new THREE.MeshBasicMaterial({ color: colorHex }));
  mesh.scale.set(1.5, 0.85, 0.85);
  mesh.position.set(x, y, 0);
  scene.add(mesh);
  projectiles.push({ owner, mesh, x, y, vx, color: colorHex });
}

function clearEntities() {
  for (const p of particles) scene.remove(p.mesh);
  for (const s of projectiles) scene.remove(s.mesh);
  particles.length = 0;
  projectiles.length = 0;
}

// --- 3D Articulated Fighter ---
class Fighter3D {
  constructor(homeX, controls, rosterIndex) {
    this.home = homeX;
    this.controls = controls;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.setCharacter(rosterIndex);
    this.reset(true);
  }

  setCharacter(rosterIndex) {
    this.spec = ROSTER[rosterIndex % ROSTER.length];
    while (this.root.children.length) this.root.remove(this.root.children[0]);

    const armorMat = new THREE.MeshStandardMaterial({ color: 0x151c36, roughness: 0.35, metalness: 0.7 });
    const glowMat = new THREE.MeshBasicMaterial({ color: this.spec.color });
    const jointMat = new THREE.MeshStandardMaterial({ color: 0x263156, roughness: 0.5, metalness: 0.4 });

    this.bodyGroup = new THREE.Group();
    this.bodyGroup.scale.setScalar(this.spec.scale);
    this.root.add(this.bodyGroup);

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.05, 0.55), armorMat);
    torso.position.y = 1.45;
    torso.castShadow = true;
    this.bodyGroup.add(torso);

    const core = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.6), glowMat);
    core.position.set(0.18, 1.5, 0);
    this.bodyGroup.add(core);

    // Head + Glowing Visor
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), armorMat);
    head.position.y = 2.28;
    head.castShadow = true;
    this.bodyGroup.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.54), glowMat);
    visor.position.set(0.16, 2.3, 0);
    this.bodyGroup.add(visor);

    // Pivoted Limbs
    const makeLimb = (w, h, mat, x, y, z) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, y, z);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat);
      mesh.position.y = -h / 2;
      mesh.castShadow = true;
      pivot.add(mesh);
      this.bodyGroup.add(pivot);
      return pivot;
    };

    this.armFront = makeLimb(0.24, 0.88, jointMat, 0.05, 1.85, 0.42);
    this.armBack = makeLimb(0.24, 0.88, jointMat, -0.05, 1.85, -0.42);
    this.legFront = makeLimb(0.28, 0.95, jointMat, 0.05, 0.95, 0.2);
    this.legBack = makeLimb(0.28, 0.95, jointMat, -0.05, 0.95, -0.2);

    // Energy Fist / Blade Accent
    const gauntlet = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.32), glowMat);
    gauntlet.position.y = -0.78;
    this.armFront.add(gauntlet);

    // Block Energy Shield
    this.shield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 2.1, 14, 1, true, -0.9, 1.8),
      new THREE.MeshBasicMaterial({ color: this.spec.color, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
    );
    this.shield.position.set(0.6, 1.35, 0);
    this.shield.rotation.y = Math.PI / 2;
    this.shield.visible = false;
    this.bodyGroup.add(this.shield);

    // Super Beam
    this.superBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 5.2, 12),
      new THREE.MeshBasicMaterial({ color: this.spec.color, transparent: true, opacity: 0.82 })
    );
    this.superBeam.rotation.z = Math.PI / 2;
    this.superBeam.position.set(3.0, 1.5, 0);
    this.superBeam.visible = false;
    this.bodyGroup.add(this.superBeam);
  }

  reset(first = false) {
    this.x = this.home;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = this.spec.hp;
    this.hp = this.maxHp;
    this.energy = first ? 25 : Math.max(25, this.energy || 25);
    this.facing = this.home < 0 ? 1 : -1;
    this.state = "idle";
    this.attack = null;
    this.attackFrame = 0;
    this.hitApplied = false;
    this.stun = 0;
    this.dash = 0;
    this.dashCooldown = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.tick = 0;
    this.syncMesh();
  }

  grounded() { return this.y <= 0.001; }

  readInput(padIndex) {
    const c = this.controls;
    const inp = {
      left: keys.has(c.left),
      right: keys.has(c.right),
      jump: justPressed.has(c.jump),
      block: keys.has(c.block),
      light: justPressed.has(c.light),
      heavy: justPressed.has(c.heavy),
      plasma: justPressed.has(c.plasma),
      super: justPressed.has(c.super),
      dash: justPressed.has(c.dash)
    };
    // Universal Gamepad Support (Xbox / PS / Generic)
    const pad = navigator.getGamepads ? navigator.getGamepads()[padIndex] : null;
    if (pad) {
      const prev = prevPadBtns[padIndex];
      const edge = (i) => {
        const down = !!pad.buttons[i]?.pressed;
        const hit = down && !prev[i];
        prev[i] = down;
        return hit;
      };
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
      this.attackFrame++;
      this.vx *= 0.8;
      this.attackFrames(opponent);
    } else {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (input.super) this.startAttack("super");
      else if (input.plasma) this.startAttack("plasma");
      else if (input.heavy) this.startAttack("heavy");
      else if (input.light) this.startAttack("light");
      else if (input.dash && this.dashCooldown === 0) {
        this.state = "dash";
        this.dash = 10;
        this.dashCooldown = 34;
        this.vx = (dir || this.facing) * 0.36;
        sound(310, 0.08, "sine");
      } else if (input.block && this.grounded()) {
        this.state = "block";
        this.vx *= 0.65;
      } else {
        if (dir) {
          this.vx = dir * this.spec.speed;
          if (this.grounded()) this.state = "run";
        } else {
          this.vx *= 0.72;
          if (this.grounded()) this.state = "idle";
        }
        if (input.jump && this.grounded()) {
          this.vy = 0.42;
          this.state = "jump";
          sound(260, 0.07, "sine");
        }
      }
    }

    this.vy -= 0.022;
    this.x += this.vx;
    this.y += this.vy;
    if (this.y <= 0) {
      this.y = 0;
      this.vy = 0;
      if (this.state === "jump") this.state = "idle";
    }
    this.x = clamp(this.x, -ARENA_HALF, ARENA_HALF);
  }

  startAttack(type) {
    if (["stun", "ko", "attack"].includes(this.state)) return;
    if ((type === "plasma" && this.energy < 25) || (type === "super" && this.energy < 100)) return;
    this.state = "attack";
    this.attack = type;
    this.attackFrame = 0;
    this.hitApplied = false;
    if (type === "plasma") this.energy -= 25;
    if (type === "super") {
      this.energy = 0;
      shake = 0.35;
      hitStop = 6;
      burst(this.x, this.y + 1.5, this.spec.color, 24);
    }
    sound(type === "super" ? 520 : type === "heavy" ? 130 : 260, 0.14);
  }

  attackFrames(opponent) {
    const m = this.spec.dmgMul;
    const spec = {
      light: [4, 6, 16, 2.2, 8 * m, 0.15, 0.08],
      heavy: [8, 7, 25, 2.6, 16 * m, 0.28, 0.18],
      super: [10, 18, 35, 5.6, 30 * m, 0.4, 0.26]
    }[this.attack];

    if (this.attack === "plasma") {
      if (this.attackFrame === 10 && !this.hitApplied) {
        this.hitApplied = true;
        spawnProjectile(this, this.x + this.facing * 1.1, this.y + 1.45, this.facing * 0.32, this.spec.color);
      }
    } else if (this.attack === "super") {
      if (this.attackFrame >= spec[0] && this.attackFrame <= spec[0] + spec[1]) {
        this.vx = this.facing * 0.2;
        if (!this.hitApplied && this.melee(opponent, spec[3])) {
          this.hitApplied = true;
          opponent.takeDamage(spec[4], this.facing * spec[5], spec[6], this);
        }
      }
    } else if (this.attackFrame >= spec[0] && this.attackFrame <= spec[0] + spec[1] && !this.hitApplied && this.melee(opponent, spec[3])) {
      this.hitApplied = true;
      opponent.takeDamage(spec[4], this.facing * spec[5], spec[6], this);
    }

    if (this.attackFrame >= (spec ? spec[2] : 24)) {
      this.state = "idle";
      this.attack = null;
    }
  }

  melee(opponent, range) {
    const dx = (opponent.x - this.x) * this.facing;
    return dx > -0.4 && dx < range && Math.abs(opponent.y - this.y) < 2.2;
  }

  takeDamage(damage, kx, ky, attacker) {
    if (this.state === "ko") return;
    const blocking = this.state === "block" && this.facing !== attacker.facing;
    if (blocking) {
      this.hp = Math.max(1, this.hp - Math.max(1, Math.round(damage * 0.2)));
      this.vx = kx * 0.4;
      attacker.energy = clamp(attacker.energy + 4, 0, 100);
      this.energy = clamp(this.energy + 6, 0, 100);
      burst(this.x, this.y + 1.4, 0xffffff, 8);
      sound(600, 0.07, "triangle");
      return;
    }
    this.hp = Math.max(0, this.hp - Math.round(damage));
    this.vx = kx;
    this.vy = ky;
    this.state = this.hp === 0 ? "ko" : "stun";
    this.stun = damage >= 14 ? 19 : 13;
    this.attack = null;
    attacker.energy = clamp(attacker.energy + (damage >= 14 ? 14 : 9), 0, 100);
    this.energy = clamp(this.energy + 7, 0, 100);
    attacker.combo++;
    attacker.comboTimer = 85;
    hitStop = damage >= 14 ? 5 : 3;
    shake = damage >= 14 ? 0.35 : 0.16;
    burst(this.x, this.y + 1.45, attacker.spec.color, damage >= 14 ? 22 : 12);
    sound(damage >= 14 ? 110 : 190, 0.14);
  }

  syncMesh() {
    this.root.position.set(this.x, this.y, 0);
    this.root.rotation.y = this.facing === 1 ? 0 : Math.PI;

    const bob = this.state === "idle" ? Math.sin(this.tick * 0.12) * 0.06 : 0;
    const run = this.state === "run" ? Math.sin(this.tick * 0.34) * 0.75 : 0;

    this.bodyGroup.position.y = bob;
    this.bodyGroup.rotation.z = this.state === "ko" ? 1.45 : this.state === "stun" ? 0.28 : this.state === "dash" ? -0.25 : 0;

    this.legFront.rotation.z = run;
    this.legBack.rotation.z = -run;
    this.armFront.rotation.z = -run * 0.6 + 0.35;
    this.armBack.rotation.z = run * 0.6 - 0.2;

    if (this.state === "attack") {
      if (this.attack === "heavy" && this.attackFrame > 5 && this.attackFrame < 19) {
        this.legFront.rotation.z = 1.45;
      } else if (this.attack === "light" || this.attack === "plasma" || this.attack === "super") {
        this.armFront.rotation.z = 1.55;
      }
    } else if (this.state === "block") {
      this.armFront.rotation.z = 1.1;
      this.armBack.rotation.z = 1.1;
    }

    this.shield.visible = this.state === "block";
    this.superBeam.visible = this.state === "attack" && this.attack === "super" && this.attackFrame > 10 && this.attackFrame < 29;
  }
}

const p1 = new Fighter3D(-4.2, { left: "KeyA", right: "KeyD", jump: "KeyW", block: "KeyS", light: "KeyF", heavy: "KeyG", plasma: "KeyH", super: "KeyR", dash: "ShiftLeft" }, p1Choice);
const p2 = new Fighter3D(4.2, { left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", block: "ArrowDown", light: "KeyJ", heavy: "KeyK", plasma: "KeyL", super: "KeyU", dash: "ShiftRight" }, p2Choice);

// --- Tactical AI ---
let aiClock = 0, aiMove = { left: false, right: false };
function getAIInput() {
  const dist = Math.abs(p1.x - p2.x), dir = p1.x > p2.x ? 1 : -1;
  const input = emptyInput();
  if (p1.state === "attack" && dist < 3.0 && Math.random() < 0.18 * difficulty) {
    input.block = true;
    return input;
  }
  if (--aiClock <= 0) {
    aiClock = rand(8, 18) / difficulty;
    aiMove = { left: dist > 2.5 && dir < 0, right: dist > 2.5 && dir > 0 };
    if (dist < 1.3 && Math.random() < 0.3) aiMove = { left: dir > 0, right: dir < 0 };
  }
  Object.assign(input, aiMove);
  const c = 0.08 * difficulty;
  if (p2.energy >= 100 && dist < 5.4 && Math.random() < c * 0.7) input.super = true;
  else if (dist < 2.2 && Math.random() < c) input.light = true;
  else if (dist < 2.8 && Math.random() < c * 0.45) input.heavy = true;
  else if (dist > 4.8 && p2.energy >= 25 && Math.random() < c * 0.25) input.plasma = true;
  else if (dist > 6.0 && Math.random() < 0.025 * difficulty) input.dash = true;
  return input;
}

// --- HUD & Match Flow ---
function setOverlay(active) {
  [ui.menu, ui.connection, ui.over, ui.pause].forEach((el) => el.classList.remove("active"));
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
  p1.setCharacter(p1Choice);
  p2.setCharacter(p2Choice);
  mode = newMode;
  aiMode = newMode === "ai";
  onlineRole = newMode === "onlineHost" ? "host" : newMode === "onlineGuest" ? "guest" : null;
  wins1 = 0;
  wins2 = 0;
  round = 1;
  setOverlay(null);
  startRound(true);
}

function startRound(first = false) {
  p1.reset(first);
  p2.reset(first);
  clearEntities();
  remoteInput = emptyInput();
  timer = 99;
  timerTicks = 0;
  mode = onlineRole ? (onlineRole === "host" ? "onlineHost" : "onlineGuest") : "fight";
  if (onlineRole === "host") send("roundStart", { first, round, wins1, wins2, p1Choice, p2Choice });
  announce("ROUND " + round, 800);
  setTimeout(() => {
    if (["fight", "onlineHost", "onlineGuest"].includes(mode)) announce("FIGHT!", 650);
  }, 900);
}

function endRound() {
  if (!["fight", "onlineHost"].includes(mode)) return;
  mode = "roundEnd";
  if (p1.hp > p2.hp) wins1++;
  else if (p2.hp > p1.hp) wins2++;
  updateHUD();
  announce("K.O.!", 1300);
  sound(90, 0.5);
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
  }, 1600);
}

// --- WebRTC Peer-to-Peer Online ---
function packState() {
  return {
    p1: { x: p1.x, y: p1.y, hp: p1.hp, energy: p1.energy, facing: p1.facing, state: p1.state, attack: p1.attack, attackFrame: p1.attackFrame, tick: p1.tick, combo: p1.combo },
    p2: { x: p2.x, y: p2.y, hp: p2.hp, energy: p2.energy, facing: p2.facing, state: p2.state, attack: p2.attack, attackFrame: p2.attackFrame, tick: p2.tick, combo: p2.combo },
    timer, wins1, wins2, round,
    shots: projectiles.map((s) => ({ x: s.x, y: s.y, color: s.color }))
  };
}

function applyRemoteState(data) {
  if (!data || !data.p1 || !data.p2) return;
  Object.assign(p1, data.p1);
  Object.assign(p2, data.p2);
  timer = data.timer;
  wins1 = data.wins1;
  wins2 = data.wins2;
  round = data.round;
  for (const s of projectiles) scene.remove(s.mesh);
  projectiles.length = 0;
  for (const s of data.shots || []) spawnProjectile(null, s.x, s.y, 0, s.color);
}

function send(type, data) {
  if (channel && channel.readyState === "open") channel.send(JSON.stringify({ type, data }));
}

function receiveMessage(message) {
  let packet;
  try { packet = JSON.parse(message.data); } catch (_) { return; }
  if (packet.type === "input" && onlineRole === "host") {
    const d = packet.data;
    remoteInput.left = d.left;
    remoteInput.right = d.right;
    remoteInput.block = d.block;
    if (d.jump) remoteInput.jump = true;
    if (d.light) remoteInput.light = true;
    if (d.heavy) remoteInput.heavy = true;
    if (d.plasma) remoteInput.plasma = true;
    if (d.super) remoteInput.super = true;
    if (d.dash) remoteInput.dash = true;
  } else if (packet.type === "state" && onlineRole === "guest") {
    applyRemoteState(packet.data);
  } else if (packet.type === "roundStart" && onlineRole === "guest") {
    p1Choice = packet.data.p1Choice;
    p2Choice = packet.data.p2Choice;
    p1.setCharacter(p1Choice);
    p2.setCharacter(p2Choice);
    wins1 = packet.data.wins1;
    wins2 = packet.data.wins2;
    round = packet.data.round;
    setOverlay(null);
    startRound(!!packet.data.first);
  } else if (packet.type === "gameOver" && onlineRole === "guest") {
    wins1 = packet.data.wins1;
    wins2 = packet.data.wins2;
    mode = "over";
    $("winner").textContent = packet.data.winText;
    setOverlay(ui.over);
  }
}

function setupChannel(ch) {
  channel = ch;
  channel.onopen = () => {
    $("connectionStatus").textContent = "Connected! Starting 3D match...";
    startMatch(onlineRole === "host" ? "onlineHost" : "onlineGuest");
  };
  channel.onclose = () => { $("connectionStatus").textContent = "Connection closed."; };
  channel.onmessage = receiveMessage;
}

async function createPeer() {
  if (!window.RTCPeerConnection) throw new Error("WebRTC is not supported in this browser.");
  connection = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
  connection.onconnectionstatechange = () => { $("connectionStatus").textContent = "Connection: " + connection.connectionState; };
  connection.ondatachannel = (e) => setupChannel(e.channel);
  return connection;
}

async function waitIce(pc) {
  if (pc.iceGatheringState === "complete") return;
  await new Promise((resolve) => {
    const t = setTimeout(resolve, 7000);
    pc.addEventListener("icegatheringstatechange", () => {
      if (pc.iceGatheringState === "complete") { clearTimeout(t); resolve(); }
    });
  });
}

function showConnection(title, help) {
  $("connectionTitle").textContent = title;
  $("connectionHelp").textContent = help;
  $("localCode").value = "";
  $("remoteCode").value = "";
  $("connectionStatus").textContent = "";
  setOverlay(ui.connection);
}

async function hostOnline() {
  try {
    onlineRole = "host";
    showConnection("HOST 3D ONLINE MATCH", "Copy your offer code and send it to your opponent. Then paste their answer code below.");
    const pc = await createPeer();
    setupChannel(pc.createDataChannel("neon-kata-3d", { ordered: true }));
    await pc.setLocalDescription(await pc.createOffer());
    await waitIce(pc);
    $("localCode").value = JSON.stringify(pc.localDescription);
    $("connectionStatus").textContent = "Offer ready. Send it to your opponent.";
  } catch (e) { $("connectionStatus").textContent = e.message; }
}

async function joinOnline() {
  try {
    onlineRole = "guest";
    showConnection("JOIN 3D ONLINE MATCH", "Paste the host's offer code and press SUBMIT CODE. Then send your answer back.");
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
      $("connectionStatus").textContent = "Answer created. Send it to the host and wait.";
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

// --- 60 FPS Simulation & 3D Render Loop ---
function stepSimulation() {
  frame++;
  if (hitStop > 0) {
    hitStop--;
    justPressed.clear();
    return;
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

    // Pushbox
    const overlap = 1.25 - Math.abs(p1.x - p2.x);
    if (overlap > 0 && Math.abs(p1.y - p2.y) < 2.0) {
      const push = overlap / 2;
      if (p1.x <= p2.x) { p1.x -= push; p2.x += push; }
      else { p1.x += push; p2.x -= push; }
    }

    // Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const s = projectiles[i];
      s.x += s.vx;
      s.mesh.position.x = s.x;
      const target = s.owner === p1 ? p2 : p1;
      if (Math.abs(s.x - target.x) < 0.9 && Math.abs(s.y - (target.y + 1.4)) < 1.3) {
        target.takeDamage(13 * s.owner.spec.dmgMul, Math.sign(s.vx) * 0.2, 0.1, s.owner);
        scene.remove(s.mesh);
        projectiles.splice(i, 1);
      } else if (Math.abs(s.x) > ARENA_HALF + 2) {
        scene.remove(s.mesh);
        projectiles.splice(i, 1);
      }
    }

    if (mode === "onlineHost" && frame % 2 === 0) send("state", packState());
    if (p1.hp <= 0 || p2.hp <= 0) endRound();
  } else if (mode === "onlineGuest") {
    send("input", p2.readInput(0));
  } else if (mode === "roundEnd") {
    p1.update(p2, emptyInput());
    p2.update(p1, emptyInput());
  }

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.mesh.position.x += p.vx;
    p.mesh.position.y += p.vy;
    p.mesh.position.z += p.vz;
    p.vy -= 0.012;
    p.life -= p.decay;
    p.mesh.scale.setScalar(Math.max(0.01, p.life));
    if (p.life <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
    }
  }

  p1.syncMesh();
  p2.syncMesh();
  justPressed.clear();
}

function updateCamera() {
  const midX = (p1.x + p2.x) * 0.5;
  const dist = Math.abs(p1.x - p2.x);
  const targetZ = clamp(9.5 + dist * 0.65, 10.5, 17.5);
  const targetY = 3.1 + Math.max(p1.y, p2.y) * 0.25;

  camera.position.x += (midX - camera.position.x) * 0.1;
  camera.position.y += (targetY - camera.position.y) * 0.1;
  camera.position.z += (targetZ - camera.position.z) * 0.1;

  if (shake > 0.01) {
    camera.position.x += rand(-shake, shake);
    camera.position.y += rand(-shake, shake);
    shake *= 0.82;
  } else {
    shake = 0;
  }
  camera.lookAt(midX, 1.5, 0);
}

function loop(now) {
  requestAnimationFrame(loop);
  if (!lastTime) lastTime = now;
  acc = Math.min(acc + (now - lastTime), 100);
  lastTime = now;
  while (acc >= STEP) {
    stepSimulation();
    acc -= STEP;
  }
  updateCamera();
  updateHUD();
  renderer.render(scene, camera);
}

// --- Input & UI Wiring ---
window.addEventListener("keydown", (e) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
  if (!keys.has(e.code)) justPressed.add(e.code);
  keys.add(e.code);
  if (e.code === "Escape" || e.code === "KeyP") togglePause();
});
window.addEventListener("keyup", (e) => keys.delete(e.code));

document.querySelectorAll("[data-control]").forEach((btn) => {
  const p1Map = { left: "KeyA", right: "KeyD", jump: "KeyW", block: "KeyS", light: "KeyF", heavy: "KeyG", plasma: "KeyH", super: "KeyR", dash: "ShiftLeft" };
  const p2Map = { left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", block: "ArrowDown", light: "KeyJ", heavy: "KeyK", plasma: "KeyL", super: "KeyU", dash: "ShiftRight" };
  let activeCode = null;
  btn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    activeCode = (onlineRole === "guest" ? p2Map : p1Map)[btn.dataset.control];
    keys.add(activeCode);
    justPressed.add(activeCode);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => {
    btn.addEventListener(ev, () => {
      if (activeCode) keys.delete(activeCode);
      activeCode = null;
    });
  });
});

function togglePause() {
  if (mode === "fight") { mode = "paused"; setOverlay(ui.pause); }
  else if (mode === "paused") { mode = "fight"; setOverlay(null); }
}

$("pickP1").onclick = () => {
  p1Choice = (p1Choice + 1) % ROSTER.length;
  const r = ROSTER[p1Choice];
  $("pickP1").textContent = `${r.name} (${r.title})`;
  p1.setCharacter(p1Choice);
};
$("pickP2").onclick = () => {
  p2Choice = (p2Choice + 1) % ROSTER.length;
  const r = ROSTER[p2Choice];
  $("pickP2").textContent = `${r.name} (${r.title})`;
  p2.setCharacter(p2Choice);
};

$("startAI").onclick = () => { closePeer(); startMatch("ai"); };
$("startLocal").onclick = () => { closePeer(); startMatch("local"); };
$("hostOnline").onclick = hostOnline;
$("joinOnline").onclick = joinOnline;
$("applyCode").onclick = submitCode;
$("copyCode").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("localCode").value);
    $("connectionStatus").textContent = "Code copied.";
  } catch (_) {
    $("localCode").select();
    $("connectionStatus").textContent = "Select and copy the code manually.";
  }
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
$("sound").onclick = () => {
  soundOn = !soundOn;
  $("sound").textContent = "SOUND: " + (soundOn ? "ON" : "OFF");
  if (soundOn) sound(440, 0.08, "sine");
};
$("fxToggle").onclick = () => {
  highFX = !highFX;
  renderer.shadowMap.enabled = highFX;
  renderer.setPixelRatio(highFX ? Math.min(window.devicePixelRatio || 1, 2) : 1);
  $("fxToggle").textContent = "3D FX: " + (highFX ? "HIGH" : "LITE");
};
$("difficulty").onclick = () => {
  difficulty = difficulty === 1 ? 1.5 : difficulty === 1.5 ? 2 : 0.75;
  $("difficulty").textContent = "AI: " + (difficulty === 0.75 ? "EASY" : difficulty === 1 ? "NORMAL" : difficulty === 1.5 ? "HARD" : "EXPERT");
};

document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "fight") togglePause(); });
if (matchMedia("(pointer:coarse)").matches) $("touchControls").classList.remove("hidden");

requestAnimationFrame(loop);
