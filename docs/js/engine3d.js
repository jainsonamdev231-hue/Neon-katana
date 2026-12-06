// LAYER 5: Three.js 3D Renderer (Shadow Fight x Sunset Showdown Visuals)
import * as THREE from "three";
import { ARENAS, QUALITY_PRESETS, cfg } from "./config.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);

// Domain Expansion palettes
const DOMAIN_THEMES = {
  void:    { sky: 0x060416, fog: 0x120836, rim: 0x00eaff, ring: 0xc05cff },
  shrine:  { sky: 0x1c0206, fog: 0x33040a, rim: 0xff1133, ring: 0xff0022 },
  drums:   { sky: 0x1c1a2e, fog: 0x2e2a4a, rim: 0xffffff, ring: 0xfff4c2 },
  silver:  { sky: 0x0d1220, fog: 0x1a2438, rim: 0xdbeeff, ring: 0xffffff },
  monarch: { sky: 0x080316, fog: 0x160630, rim: 0x9b30ff, ring: 0x6a4cff },
  eclipse: { sky: 0x1f0408, fog: 0x380810, rim: 0xff3322, ring: 0xff2255 },
  hell:    { sky: 0x0a140d, fog: 0x112416, rim: 0x3dff8b, ring: 0x9b30ff },
  solar:   { sky: 0x260c04, fog: 0x3d1606, rim: 0xff8800, ring: 0xffd34d }
};

// Articulated Martial Arts Pose Library (radians)
const POSES = {
  idle:    { hY: 1.06, tP: -0.08, tY: 0.32, shR: 0.65, elR: 1.25, shL: 0.25, elL: 1.05, hipR: 0.32, knR: -0.45, hipL: -0.35, knL: -0.25 },
  block:   { hY: 0.98, tP: 0.05,  tY: 0.55, shR: 1.35, elR: 1.65, shL: 1.15, elL: 1.55, hipR: 0.42, knR: -0.62, hipL: -0.42, knL: -0.35 },
  jump:    { hY: 1.15, tP: -0.18, tY: 0.20, shR: 1.10, elR: 1.30, shL: -0.4, elL: 1.10, hipR: 1.05, knR: -1.45, hipL: -0.25, knL: -0.85 },
  dash:    { hY: 0.92, tP: -0.48, tY: 0.40, shR: -0.8, elR: 0.90, shL: 0.90, elL: 1.20, hipR: 0.75, knR: -0.95, hipL: -0.85, knL: -0.45 },
  stun:    { hY: 1.00, tP: 0.42,  tY: -0.3, shR: -0.4, elR: 0.60, shL: 0.80, elL: 0.50, hipR: 0.15, knR: -0.25, hipL: -0.30, knL: -0.40 },
  ko:      { hY: 0.25, tP: 1.48,  tY: 0.20, shR: 0.40, elR: 0.30, shL: -0.5, elL: 0.40, hipR: 0.15, knR: -0.20, hipL: -0.10, knL: -0.15 },
  c1Wind:  { hY: 1.02, tP: -0.10, tY: -0.7, shR: -0.9, elR: 1.30, shL: 0.80, elL: 1.10, hipR: 0.35, knR: -0.50, hipL: -0.40, knL: -0.30 },
  c1Hit:   { hY: 1.04, tP: -0.26, tY: 0.85, shR: 1.65, elR: 0.22, shL: -0.6, elL: 1.10, hipR: 0.55, knR: -0.65, hipL: -0.55, knL: -0.20 },
  c2Wind:  { hY: 0.96, tP: -0.20, tY: 0.95, shR: 0.40, elR: 1.10, shL: 1.20, elL: 1.40, hipR: 0.48, knR: -0.60, hipL: -0.45, knL: -0.35 },
  c2Hit:   { hY: 1.10, tP: 0.10,  tY: -0.8, shR: 2.35, elR: 0.35, shL: -0.5, elL: 0.90, hipR: 0.40, knR: -0.35, hipL: -0.35, knL: -0.25 },
  c3Wind:  { hY: 1.02, tP: 0.18,  tY: -0.9, shR: 0.60, elR: 1.40, shL: 0.50, elL: 1.40, hipR: 0.90, knR: -1.50, hipL: -0.20, knL: -0.35 },
  c3Hit:   { hY: 1.12, tP: 0.42,  tY: 1.05, shR: -0.5, elR: 1.10, shL: 0.90, elL: 1.20, hipR: 1.85, knR: -0.08, hipL: -0.15, knL: -0.15 },
  hvWind:  { hY: 0.98, tP: 0.25,  tY: -0.6, shR: 2.85, elR: 0.85, shL: 2.40, elL: 0.90, hipR: 0.45, knR: -0.65, hipL: -0.50, knL: -0.35 },
  hvHit:   { hY: 0.92, tP: -0.42, tY: 0.90, shR: 1.05, elR: 0.15, shL: -0.7, elL: 0.90, hipR: 0.68, knR: -0.75, hipL: -0.65, knL: -0.25 },
  sweep:   { hY: 0.62, tP: 0.45,  tY: 0.95, shR: -0.6, elR: 0.80, shL: 0.80, elL: 0.90, hipR: 1.55, knR: -0.08, hipL: -0.80, knL: -1.35 },
  airKick: { hY: 1.18, tP: 0.32,  tY: 0.60, shR: -0.6, elR: 1.20, shL: 0.90, elL: 1.10, hipR: 1.55, knR: -0.08, hipL: 0.35,  knL: -1.45 },
  wave:    { hY: 0.98, tP: -0.22, tY: 0.15, shR: 1.55, elR: 0.20, shL: 1.50, elL: 0.25, hipR: 0.55, knR: -0.70, hipL: -0.55, knL: -0.25 }
};

export class Engine3D {
  constructor(containerEl) {
    this.el = containerEl;
    this.scene = new THREE.Scene();
    this.baseSky = new THREE.Color(ARENAS[0].sky);
    this.baseFog = new THREE.Color(ARENAS[0].fog);
    this.scene.background = this.baseSky.clone();
    this.scene.fog = new THREE.FogExp2(ARENAS[0].fog, 0.023);

    this.camera = new THREE.PerspectiveCamera(42, this.el.clientWidth / Math.max(1, this.el.clientHeight), 0.1, 160);
    this.camera.position.set(0, 3.2, 12.8);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setSize(this.el.clientWidth, this.el.clientHeight);
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.el.appendChild(this.renderer.domElement);

    window.addEventListener("resize", () => {
      this.camera.aspect = this.el.clientWidth / Math.max(1, this.el.clientHeight);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(this.el.clientWidth, this.el.clientHeight);
    });

    this.matCache = new Map();
    this.sparkGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
    this.slashGeo = new THREE.RingGeometry(1.15, 2.1, 18, 1, -0.85, 2.15);
    this.waveGeo = new THREE.RingGeometry(0.2, 0.58, 20);
    this.ghostGeo = new THREE.CapsuleGeometry(0.28, 1.12, 4, 8);
    this.projGeo = new THREE.RingGeometry(0.45, 1.1, 14, 1, -1.0, 2.0);

    this.particles = [];
    this.slashes = [];
    this.shockwaves = [];
    this.afterimages = [];
    this.projMeshes = new Map();
    this.animatedProps = [];
    this.rigs = new Map();

    this.shake = 0;
    this.domainTimer = 0;
    this.activeDomain = null;
    this.tick = 0;

    this.setupLighting();
    this.setupFloorAndWeather();
    this.arenaGroup = new THREE.Group();
    this.scene.add(this.arenaGroup);
    this.buildArena(0);
    this.applyQuality();
  }

  getBasicMat(hex) {
    if (!this.matCache.has(hex)) this.matCache.set(hex, new THREE.MeshBasicMaterial({ color: hex }));
    return this.matCache.get(hex);
  }

  setupLighting() {
    this.hemi = new THREE.HemisphereLight(0xff7744, 0x12081c, 0.72);
    this.scene.add(this.hemi);

    this.backRim = new THREE.DirectionalLight(0xff4422, 2.7);
    this.backRim.position.set(0, 9, -12);
    this.scene.add(this.backRim);

    this.frontKey = new THREE.DirectionalLight(0xffd2b5, 1.0);
    this.frontKey.position.set(4, 12, 10);
    this.frontKey.castShadow = true;
    this.frontKey.shadow.mapSize.set(1024, 1024);
    this.frontKey.shadow.camera.left = -13;
    this.frontKey.shadow.camera.right = 13;
    this.frontKey.shadow.camera.top = 10;
    this.frontKey.shadow.camera.bottom = -4;
    this.scene.add(this.frontKey);

    this.dynamicSpot = new THREE.PointLight(0xff2244, 14, 22);
    this.dynamicSpot.position.set(-7, 5, -4);
    this.scene.add(this.dynamicSpot);
  }

  makeFloorTexture(idx) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const g = c.getContext("2d");
    if (idx === 0) {
      g.fillStyle = "#180c10"; g.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 512; y += 32) {
        g.fillStyle = y % 64 === 0 ? "#241117" : "#15090d";
        g.fillRect(0, y, 512, 30);
      }
    } else if (idx === 1) {
      g.fillStyle = "#0b1224"; g.fillRect(0, 0, 512, 512);
      g.strokeStyle = "#00eaff44"; g.lineWidth = 3;
      for (let i = 0; i <= 512; i += 64) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
        g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
      }
    } else if (idx === 2) {
      g.fillStyle = "#101712"; g.fillRect(0, 0, 512, 512);
      g.strokeStyle = "#3dff8b33"; g.lineWidth = 4;
      for (let i = -512; i < 1024; i += 48) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 512, 512); g.stroke();
      }
    } else {
      g.fillStyle = "#2b120e"; g.fillRect(0, 0, 512, 512);
      g.fillStyle = "#3a1911";
      for (let i = 0; i < 60; i++) g.fillRect((i * 89) % 512, (i * 53) % 512, 34, 8);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 2);
    return tex;
  }

  setupFloorAndWeather() {
    this.floorTextures = [0, 1, 2, 3].map((i) => this.makeFloorTexture(i));
    this.floorMat = new THREE.MeshStandardMaterial({ map: this.floorTextures[0], roughness: 0.26, metalness: 0.55 });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.8, 9), this.floorMat);
    floor.position.set(0, -0.4, 0);
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Domain Expansion glowing floor seal
    this.domainRing = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 5.2, 36),
      new THREE.MeshBasicMaterial({ color: 0xc05cff, transparent: true, opacity: 0, side: THREE.DoubleSide })
    );
    this.domainRing.rotation.x = -Math.PI / 2;
    this.domainRing.position.y = 0.04;
    this.scene.add(this.domainRing);

    // Pooled Embers & Rain
    this.embers = [];
    const eGeo = new THREE.PlaneGeometry(0.13, 0.13);
    const eMat = new THREE.MeshBasicMaterial({ color: 0xff7733, side: THREE.DoubleSide, transparent: true, opacity: 0.78 });
    for (let i = 0; i < 34; i++) {
      const m = new THREE.Mesh(eGeo, eMat);
      m.position.set(rand(-14, 14), rand(0.5, 9), rand(-10, 4));
      this.scene.add(m);
      this.embers.push({ m, vx: rand(-0.035, -0.01), vy: rand(-0.015, 0.01), spin: rand(0.02, 0.07) });
    }

    this.rainDrops = [];
    const rGeo = new THREE.BoxGeometry(0.02, 0.55, 0.02);
    const rMat = new THREE.MeshBasicMaterial({ color: 0xaad8ff, transparent: true, opacity: 0.25 });
    for (let i = 0; i < 44; i++) {
      const r = new THREE.Mesh(rGeo, rMat);
      r.position.set(rand(-13, 13), rand(1, 11), rand(-6, 5));
      this.scene.add(r);
      this.rainDrops.push(r);
    }
  }

  buildArena(index) {
    const idx = clamp(index, 0, ARENAS.length - 1);
    while (this.arenaGroup.children.length) this.arenaGroup.remove(this.arenaGroup.children[0]);
    this.animatedProps = [];
    const a = ARENAS[idx];
    this.baseSky.setHex(a.sky);
    this.baseFog.setHex(a.fog);
    this.scene.background.copy(this.baseSky);
    this.scene.fog.color.copy(this.baseFog);
    this.backRim.color.setHex(a.sun);
    this.frontKey.color.setHex(a.key);
    this.floorMat.map = this.floorTextures[idx];
    this.floorMat.needsUpdate = true;

    const darkMat = new THREE.MeshStandardMaterial({ color: 0x09060b, roughness: 0.85 });

    if (idx === 0) {
      // ECLIPSE DOJO
      const sun = new THREE.Mesh(new THREE.CircleGeometry(7.2, 36), this.getBasicMat(0xff331a));
      sun.position.set(0, 7.6, -28);
      const core = new THREE.Mesh(new THREE.CircleGeometry(6.3, 36), this.getBasicMat(0x16050c));
      core.position.set(0, 7.6, -27.8);
      this.arenaGroup.add(sun, core);

      const pGeo = new THREE.CylinderGeometry(0.32, 0.38, 10.5, 10);
      const pL = new THREE.Mesh(pGeo, darkMat); pL.position.set(-4.6, 5.2, -10.5);
      const pR = new THREE.Mesh(pGeo, darkMat); pR.position.set(4.6, 5.2, -10.5);
      const tBar = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.65, 0.8), darkMat); tBar.position.set(0, 10.2, -10.5);
      const sBar = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.45, 0.6), darkMat); sBar.position.set(0, 8.6, -10.5);
      this.arenaGroup.add(pL, pR, tBar, sBar);

      [-4.6, 4.6].forEach((lx, i) => {
        const l = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.65, 8), this.getBasicMat(0xffaa33));
        l.position.set(lx, 7.4, -9.8);
        this.arenaGroup.add(l);
        this.animatedProps.push({ type: "lantern", mesh: l, baseX: lx, phase: i });
      });

      const stGeo = new THREE.CylinderGeometry(0.09, 0.13, 18, 6);
      for (let i = -12; i <= 12; i++) {
        if (Math.abs(i) < 4) continue;
        const st = new THREE.Mesh(stGeo, darkMat);
        st.position.set(i * 1.5, 8.5, -7 - (Math.abs(i) % 4) * 3);
        st.rotation.z = rand(-0.08, 0.08);
        this.arenaGroup.add(st);
      }
    } else if (idx === 1) {
      // NEON ROOFTOP
      const moon = new THREE.Mesh(new THREE.CircleGeometry(5.5, 32), this.getBasicMat(0x00eaff));
      moon.position.set(0, 9.5, -30);
      this.arenaGroup.add(moon);
      for (let i = -7; i <= 7; i++) {
        const h = 8 + ((Math.abs(i * 17) + 4) % 14);
        const b = new THREE.Mesh(new THREE.BoxGeometry(2.5, h, 3), darkMat);
        b.position.set(i * 3.1, h / 2 - 3, -13 - (Math.abs(i) % 3) * 4);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.1), this.getBasicMat(i % 2 ? 0xff2255 : 0x00eaff));
        trim.position.set(b.position.x, h - 3.6, b.position.z + 1.55);
        this.arenaGroup.add(b, trim);
      }
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(2.8, 16, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x88eeff, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
      );
      beam.position.set(0, 7, -8);
      this.arenaGroup.add(beam);
      this.animatedProps.push({ type: "searchlight", mesh: beam });
    } else if (idx === 2) {
      // BIOHAZARD BUNKER
      const wall = new THREE.Mesh(new THREE.BoxGeometry(28, 14, 1), new THREE.MeshStandardMaterial({ color: 0x111713, roughness: 0.9 }));
      wall.position.set(0, 6.5, -10);
      this.arenaGroup.add(wall);
      for (let x = -10; x <= 10; x += 5) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.9, 14, 1.4), darkMat);
        col.position.set(x, 6.5, -9.2);
        this.arenaGroup.add(col);
      }
      [-6, 6].forEach((sx, i) => {
        const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xff1122 }));
        beacon.position.set(sx, 8.2, -8.4);
        this.arenaGroup.add(beacon);
        this.animatedProps.push({ type: "siren", mesh: beacon, phase: i * Math.PI });
      });
      const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.5, 6.5, 16),
        new THREE.MeshBasicMaterial({ color: 0x3dff8b, transparent: true, opacity: 0.25 })
      );
      tank.position.set(0, 3.6, -8.2);
      this.arenaGroup.add(tank);
    } else {
      // SUNSET CANYON (Sunset Showdown style giant fiery sun + canyon mesas)
      const bigSun = new THREE.Mesh(new THREE.CircleGeometry(9.5, 40), this.getBasicMat(0xff6b22));
      bigSun.position.set(0, 5.2, -32);
      this.arenaGroup.add(bigSun);
      for (let i = -5; i <= 5; i++) {
        if (Math.abs(i) < 2) continue;
        const h = 5 + (Math.abs(i * 7) % 8);
        const mesa = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 3.2, h, 6), darkMat);
        mesa.position.set(i * 4.2, h / 2 - 1, -14 - (Math.abs(i) % 2) * 5);
        this.arenaGroup.add(mesa);
      }
    }
  }

  applyQuality() {
    const q = QUALITY_PRESETS[cfg.quality] || QUALITY_PRESETS.HIGH;
    this.renderer.shadowMap.enabled = q.shadows;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.dprCap));
    this.embers.forEach((e) => { e.m.visible = q.embers; });
    this.rainDrops.forEach((r) => { r.visible = q.rain; });
  }

  // --- Build / Rebuild 15-Bone Articulated Shadow Fighter Rig ---
  syncFighterRig(id, fighterSpec, formSpec, weaponSpec) {
    const key = `${fighterSpec.id}:${formSpec.id}:${weaponSpec?.id || "none"}`;
    let rig = this.rigs.get(id);
    if (rig && rig.buildKey === key) return rig;

    if (rig) this.scene.remove(rig.root);

    const root = new THREE.Group();
    this.scene.add(root);

    const isWhiteForm = formSpec.color === 0xffffff || formSpec.color === 0xfff4c2 || formSpec.color === 0xeeffff;
    const bodyColor = isWhiteForm ? 0x1e1d26 : 0x0b0a10;
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.36, metalness: 0.52 });
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x1a1522, roughness: 0.28, metalness: 0.78 });
    const glowColor = weaponSpec?.color || formSpec.color;
    const glowMat = this.getBasicMat(formSpec.color);

    const scaleRoot = new THREE.Group();
    scaleRoot.scale.setScalar(formSpec.scale || 1.0);
    root.add(scaleRoot);

    const hips = new THREE.Group();
    hips.position.y = 1.06;
    scaleRoot.add(hips);
    const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.12, 6, 10), armorMat);
    pelvis.castShadow = true;
    hips.add(pelvis);

    const torso = new THREE.Group();
    torso.position.y = 0.12;
    hips.add(torso);
    const chest = new THREE.Mesh(new THREE.CapsuleGeometry(0.23, 0.38, 6, 12), bodyMat);
    chest.position.y = 0.38; chest.castShadow = true;
    torso.add(chest);
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.44), armorMat);
    chestPlate.position.y = 0.44;
    torso.add(chestPlate);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.12, 10), glowMat);
    belt.position.y = 0.08;
    torso.add(belt);

    // Head + Glowing Eyes + Character Headgear
    const head = new THREE.Group();
    head.position.y = 0.84;
    torso.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), bodyMat);
    skull.castShadow = true;
    head.add(skull);
    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.038, 0.16), glowMat);
    eyes.position.set(0.14, 0.02, 0);
    head.add(eyes);

    const hat = fighterSpec.hat;
    if (hat === "strawhat") {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.04, 16), this.getBasicMat(0xe6b84c));
      brim.position.y = 0.12;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), this.getBasicMat(0xe6b84c));
      dome.position.y = 0.12;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.05, 14), this.getBasicMat(0xd91c28));
      band.position.y = 0.15;
      head.add(brim, dome, band);
    } else if (hat === "kasa") {
      const kasa = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.24, 16), armorMat);
      kasa.position.y = 0.16; head.add(kasa);
    } else if (hat === "blindfold") {
      const bf = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.11, 12), this.getBasicMat(0x0a0a12));
      bf.position.y = 0.03; head.add(bf);
    } else if (hat === "spiky") {
      for (let i = 0; i < 5; i++) {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.28, 5), glowMat);
        sp.position.set(-0.04 + (i - 2) * 0.05, 0.24, (i % 2 ? 0.06 : -0.06));
        sp.rotation.z = (i - 2) * 0.28;
        head.add(sp);
      }
    } else if (hat === "kabuto") {
      const crest = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 6, 12, Math.PI), glowMat);
      crest.position.set(0.14, 0.2, 0); crest.rotation.y = Math.PI / 2; crest.rotation.x = Math.PI;
      head.add(crest);
    } else if (hat === "horns") {
      [-0.14, 0.14].forEach((z) => {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.34, 6), glowMat);
        horn.position.set(0.06, 0.22, z); horn.rotation.z = -0.35; head.add(horn);
      });
    } else if (hat === "headband" || hat === "bandana") {
      const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 12), glowMat);
      hb.position.y = 0.09; head.add(hb);
    }

    // 3-Segment Flowing Scarf / Nika Cloud Ribbon
    const scarfSegs = [];
    let parent = torso;
    for (let i = 0; i < 3; i++) {
      const seg = new THREE.Group();
      seg.position.set(i === 0 ? -0.18 : -0.32, i === 0 ? 0.66 : 0, 0);
      const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.18), this.getBasicMat(formSpec.aura || formSpec.color));
      ribbon.position.x = -0.16; seg.add(ribbon);
      parent.add(seg); scarfSegs.push(seg); parent = seg;
    }

    const buildLimb = (uLen, lLen, rad, px, py, pz, attachTo) => {
      const upper = new THREE.Group(); upper.position.set(px, py, pz);
      const uMesh = new THREE.Mesh(new THREE.CapsuleGeometry(rad, uLen - rad * 2, 5, 8), bodyMat);
      uMesh.position.y = -uLen / 2; uMesh.castShadow = true; upper.add(uMesh);
      const lower = new THREE.Group(); lower.position.y = -uLen;
      const lMesh = new THREE.Mesh(new THREE.CapsuleGeometry(rad * 0.85, lLen - rad * 1.7, 5, 8), armorMat);
      lMesh.position.y = -lLen / 2; lMesh.castShadow = true; lower.add(lMesh);
      upper.add(lower); attachTo.add(upper);
      return { upper, lower };
    };

    const armR = buildLimb(0.42, 0.42, 0.085, 0, 0.62, 0.28, torso);
    const armL = buildLimb(0.42, 0.42, 0.085, 0, 0.62, -0.28, torso);
    const legR = buildLimb(0.52, 0.52, 0.105, 0, -0.04, 0.14, hips);
    const legL = buildLimb(0.52, 0.52, 0.105, 0, -0.04, -0.14, hips);

    // Weapon Mesh (or Glowing Fist Aura)
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xf0f6ff, emissive: glowColor, emissiveIntensity: 0.78, metalness: 0.9, roughness: 0.12 });
    const addBlade = (hand, len, w) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(len, w, 0.035), bladeMat);
      b.position.set(len / 2 + 0.05, -0.4, 0); hand.add(b);
    };
    const style = weaponSpec ? "katana" : fighterSpec.weaponStyle;
    if (style === "katana") addBlade(armR.lower, 1.42, 0.075);
    else if (style === "dual_katana") { addBlade(armR.lower, 1.35, 0.07); addBlade(armL.lower, 1.35, 0.07); }
    else if (style === "odachi") addBlade(armR.lower, 1.85, 0.14);
    else if (style === "spear") addBlade(armR.lower, 1.9, 0.09);
    else if (style === "daggers") { addBlade(armR.lower, 0.72, 0.065); addBlade(armL.lower, 0.72, 0.065); }
    else if (style === "scythe") {
      addBlade(armR.lower, 1.9, 0.06);
      const hook = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.78, 0.04), bladeMat);
      hook.position.set(1.85, -0.75, 0); hook.rotation.z = 0.25; armR.lower.add(hook);
    } else {
      // Glowing Ki / Haki / Rasengan Fist Gauntlets
      const fistR = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), this.getBasicMat(glowColor));
      fistR.position.y = -0.44; armR.lower.add(fistR);
      const fistL = fistR.clone(); armL.lower.add(fistL);
    }

    // Aura Ring + Block Shield
    const auraRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.88, 18),
      new THREE.MeshBasicMaterial({ color: formSpec.aura || formSpec.color, transparent: true, opacity: formSpec.drain > 0 ? 0.45 : 0.14, side: THREE.DoubleSide })
    );
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.05;
    scaleRoot.add(auraRing);

    const shield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 2.0, 14, 1, true, -0.85, 1.7),
      new THREE.MeshBasicMaterial({ color: formSpec.color, transparent: true, opacity: 0.38, side: THREE.DoubleSide })
    );
    shield.position.set(0.65, 1.25, 0);
    shield.rotation.y = Math.PI / 2;
    shield.visible = false;
    scaleRoot.add(shield);

    rig = {
      buildKey: key, root, scaleRoot, hips, torso, head, scarfSegs, auraRing, shield,
      shR: armR.upper, elR: armR.lower, shL: armL.upper, elL: armL.lower,
      hipR: legR.upper, knR: legR.lower, hipL: legL.upper, knL: legL.lower,
      pose: { ...POSES.idle }
    };
    this.rigs.set(id, rig);
    return rig;
  }

  updateFighterVisual(id, f) {
    const rig = this.syncFighterRig(id, f.spec, f.form, f.weapon);
    rig.root.position.set(f.x, f.y, 0);
    rig.root.rotation.y = f.facing === 1 ? 0 : Math.PI;

    let target = POSES.idle;
    if (f.state === "ko") target = POSES.ko;
    else if (f.state === "stun") target = POSES.stun;
    else if (f.state === "block") target = POSES.block;
    else if (f.state === "dash") target = POSES.dash;
    else if (f.state === "jump") target = POSES.jump;
    else if (f.state === "attack") {
      const af = f.attackFrame;
      if (f.attack === "combo1") target = af < 5 ? POSES.c1Wind : POSES.c1Hit;
      else if (f.attack === "combo2") target = af < 5 ? POSES.c2Wind : POSES.c2Hit;
      else if (f.attack === "combo3") target = af < 7 ? POSES.c3Wind : POSES.c3Hit;
      else if (f.attack === "sweep") target = POSES.sweep;
      else if (f.attack === "heavy") target = af < 10 ? POSES.hvWind : POSES.hvHit;
      else if (f.attack === "airKick") target = POSES.airKick;
      else if (f.attack === "plasma") target = POSES.wave;
      else target = af < 9 ? POSES.hvWind : (af % 8 < 4 ? POSES.c1Hit : POSES.c2Hit);
    } else if (f.state === "run") {
      const cyc = f.tick * 0.33, s = Math.sin(cyc);
      target = {
        hY: 1.0 + Math.abs(Math.cos(cyc)) * 0.08, tP: -0.28, tY: s * 0.25,
        shR: -s * 0.75 + 0.2, elR: 1.15, shL: s * 0.75 + 0.2, elL: 1.15,
        hipR: s * 0.95, knR: Math.min(-0.15, -Math.cos(cyc) * 0.9 - 0.55),
        hipL: -s * 0.95, knL: Math.min(-0.15, Math.cos(cyc) * 0.9 - 0.55)
      };
    } else {
      const b = Math.sin(f.tick * 0.09);
      target = { ...POSES.idle, hY: POSES.idle.hY + b * 0.035, shR: POSES.idle.shR + b * 0.08, shL: POSES.idle.shL - b * 0.06 };
    }

    const rate = f.state === "attack" ? 0.45 : 0.22;
    for (const k in target) rig.pose[k] = lerp(rig.pose[k], target[k], rate);

    rig.hips.position.y = rig.pose.hY;
    rig.hips.rotation.z = f.state === "ko" ? 1.48 : 0;
    rig.torso.rotation.z = f.state === "ko" ? 0 : rig.pose.tP;
    rig.torso.rotation.y = rig.pose.tY;
    rig.shR.rotation.z = rig.pose.shR; rig.elR.rotation.z = rig.pose.elR;
    rig.shL.rotation.z = rig.pose.shL; rig.elL.rotation.z = rig.pose.elL;
    rig.hipR.rotation.z = rig.pose.hipR; rig.knR.rotation.z = rig.pose.knR;
    rig.hipL.rotation.z = rig.pose.hipL; rig.knL.rotation.z = rig.pose.knL;

    rig.scarfSegs.forEach((seg, i) => {
      seg.rotation.z = Math.sin(f.tick * 0.18 - i * 0.9) * 0.24 + (f.state === "run" || f.state === "dash" ? 0.16 : -0.08);
    });
    rig.auraRing.rotation.z += 0.06;
    rig.shield.visible = f.state === "block";
  }

  // --- VFX Spawners ---
  addShake(amount) { this.shake = Math.max(this.shake, amount); }

  triggerDomain(domainKey, duration = 120) {
    this.activeDomain = DOMAIN_THEMES[domainKey] || DOMAIN_THEMES.void;
    this.domainTimer = duration;
    this.domainRing.material.color.setHex(this.activeDomain.ring);
    const vig = document.getElementById("domainVignette");
    if (vig) vig.classList.add("active");
  }

  burst(x, y, colorHex, count = 16) {
    const q = QUALITY_PRESETS[cfg.quality] || QUALITY_PRESETS.HIGH;
    const n = Math.ceil(count * q.particleScale);
    const mat = this.getBasicMat(colorHex);
    for (let i = 0; i < n; i++) {
      const mesh = new THREE.Mesh(this.sparkGeo, mat);
      mesh.position.set(x, y, rand(-0.35, 0.35));
      this.scene.add(mesh);
      this.particles.push({ mesh, vx: rand(-0.26, 0.26), vy: rand(0.05, 0.3), vz: rand(-0.18, 0.18), life: 1, decay: rand(0.035, 0.065) });
    }
  }

  spawnSlash(x, y, facing, colorHex, tilt = 0, scale = 1) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.92, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(this.slashGeo, mat);
    mesh.position.set(x + facing * 0.45, y + 1.4, 0.18);
    mesh.scale.set(facing * scale, scale, scale);
    mesh.rotation.z = tilt;
    this.scene.add(mesh);
    this.slashes.push({ mesh, mat, life: 1, spin: facing * 0.13 });
  }

  spawnShockwave(x, y, colorHex, horizontal = true) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(this.waveGeo, mat);
    mesh.position.set(x, y, 0.12);
    if (horizontal) mesh.rotation.x = -Math.PI / 2;
    this.scene.add(mesh);
    this.shockwaves.push({ mesh, mat, life: 1, grow: 0.24 });
  }

  spawnAfterimage(x, y, colorHex) {
    const q = QUALITY_PRESETS[cfg.quality] || QUALITY_PRESETS.HIGH;
    if (!q.afterimages) return;
    const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.42 });
    const mesh = new THREE.Mesh(this.ghostGeo, mat);
    mesh.position.set(x, y + 1.15, 0);
    this.scene.add(mesh);
    this.afterimages.push({ mesh, mat, life: 1 });
  }

  syncProjectiles(projList) {
    const liveIds = new Set();
    for (const p of projList) {
      liveIds.add(p.id);
      let entry = this.projMeshes.get(p.id);
      if (!entry) {
        const mat = new THREE.MeshBasicMaterial({ color: p.color, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
        const mesh = new THREE.Mesh(this.projGeo, mat);
        this.scene.add(mesh);
        entry = { mesh, mat };
        this.projMeshes.set(p.id, entry);
      }
      entry.mesh.position.set(p.x, p.y, 0);
      entry.mesh.scale.x = Math.sign(p.vx) || 1;
    }
    for (const [id, entry] of this.projMeshes) {
      if (!liveIds.has(id)) {
        this.scene.remove(entry.mesh);
        entry.mat.dispose();
        this.projMeshes.delete(id);
      }
    }
  }

  clearVFX() {
    for (const p of this.particles) this.scene.remove(p.mesh);
    for (const s of this.slashes) { this.scene.remove(s.mesh); s.mat.dispose(); }
    for (const w of this.shockwaves) { this.scene.remove(w.mesh); w.mat.dispose(); }
    for (const a of this.afterimages) { this.scene.remove(a.mesh); a.mat.dispose(); }
    for (const [, entry] of this.projMeshes) { this.scene.remove(entry.mesh); entry.mat.dispose(); }
    this.particles.length = this.slashes.length = this.shockwaves.length = this.afterimages.length = 0;
    this.projMeshes.clear();
    this.domainTimer = 0;
    const vig = document.getElementById("domainVignette");
    if (vig) vig.classList.remove("active");
  }

  stepEffects() {
    this.tick++;
    const q = QUALITY_PRESETS[cfg.quality] || QUALITY_PRESETS.HIGH;

    // Domain Expansion Sky / Ring Transition
    if (this.domainTimer > 0) {
      this.domainTimer--;
      this.scene.background.lerp(new THREE.Color(this.activeDomain.sky), 0.12);
      this.scene.fog.color.lerp(new THREE.Color(this.activeDomain.fog), 0.12);
      this.backRim.color.lerp(new THREE.Color(this.activeDomain.rim), 0.12);
      this.domainRing.material.opacity = lerp(this.domainRing.material.opacity, 0.55, 0.12);
      this.domainRing.rotation.z += 0.03;
      if (this.domainTimer === 0) {
        const vig = document.getElementById("domainVignette");
        if (vig) vig.classList.remove("active");
      }
    } else {
      this.scene.background.lerp(this.baseSky, 0.08);
      this.scene.fog.color.lerp(this.baseFog, 0.08);
      this.domainRing.material.opacity = lerp(this.domainRing.material.opacity, 0, 0.08);
    }

    this.dynamicSpot.intensity = 10 + Math.sin(this.tick * 0.14) * 7;

    for (const prop of this.animatedProps) {
      if (prop.type === "lantern") prop.mesh.position.x = prop.baseX + Math.sin(this.tick * 0.035 + prop.phase) * 0.14;
      else if (prop.type === "searchlight") prop.mesh.rotation.z = Math.sin(this.tick * 0.018) * 0.65;
      else if (prop.type === "siren") prop.mesh.material.color.setHex(Math.sin(this.tick * 0.18 + prop.phase) > 0 ? 0xff1122 : 0x330005);
    }

    if (q.embers) {
      for (const e of this.embers) {
        e.m.position.x += e.vx;
        e.m.position.y += e.vy + Math.sin(this.tick * 0.04 + e.m.position.x) * 0.005;
        e.m.rotation.z += e.spin;
        if (e.m.position.x < -14) e.m.position.x = 14;
        if (e.m.position.y < 0.2) e.m.position.y = 9;
      }
    }
    if (q.rain) {
      for (const r of this.rainDrops) {
        r.position.y -= 0.46;
        if (r.position.y < 0.2) { r.position.y = 11; r.position.x = rand(-13, 13); }
      }
    }

    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const sl = this.slashes[i];
      sl.life -= 0.11; sl.mesh.rotation.z += sl.spin; sl.mat.opacity = Math.max(0, sl.life);
      if (sl.life <= 0) { this.scene.remove(sl.mesh); sl.mat.dispose(); this.slashes.splice(i, 1); }
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const w = this.shockwaves[i];
      w.life -= 0.08; w.mesh.scale.addScalar(w.grow); w.mat.opacity = Math.max(0, w.life);
      if (w.life <= 0) { this.scene.remove(w.mesh); w.mat.dispose(); this.shockwaves.splice(i, 1); }
    }
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      const a = this.afterimages[i];
      a.life -= 0.08; a.mat.opacity = Math.max(0, a.life * 0.42);
      if (a.life <= 0) { this.scene.remove(a.mesh); a.mat.dispose(); this.afterimages.splice(i, 1); }
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.mesh.position.x += p.vx; p.mesh.position.y += p.vy; p.mesh.position.z += p.vz;
      p.vy -= 0.014; p.life -= p.decay; p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) { this.scene.remove(p.mesh); this.particles.splice(i, 1); }
    }
  }

  render(p1, p2, slowMoActive) {
    const midX = (p1.x + p2.x) * 0.5;
    const dist = Math.abs(p1.x - p2.x);
    const targetZ = slowMoActive ? 7.8 : this.domainTimer > 0 ? 8.8 : clamp(8.8 + dist * 0.65, 9.4, 16.5);
    const targetY = 2.75 + Math.max(p1.y, p2.y) * 0.28;

    this.camera.position.x += (midX - this.camera.position.x) * 0.1;
    this.camera.position.y += (targetY - this.camera.position.y) * 0.1;
    this.camera.position.z += (targetZ - this.camera.position.z) * 0.1;

    if (this.shake > 0.01) {
      this.camera.position.x += rand(-this.shake, this.shake);
      this.camera.position.y += rand(-this.shake, this.shake);
      this.shake *= 0.82;
    } else {
      this.shake = 0;
    }

    this.camera.lookAt(midX, 1.55, 0);
    this.renderer.render(this.scene, this.camera);
  }
}
