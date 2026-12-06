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
    this.
