// LAYER 7: Realistic 3D Living Anime City, Roaming NPCs, Dojo Trainer, 16-Arc Canon Timeline & Guarded Loot
import * as THREE from "three";
import { QUALITY_PRESETS, cfg, profile } from "./config.js";
import { LEGENDARY_WEAPONS } from "../data/roster.js";
import { SFX } from "./audio.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist2D = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

// --- 16 CANON ANIME TIMELINE ARCS (Defeat Canon Bosses + Guards to Unlock Forms, Characters & Relics!) ---
export const TIMELINE_ARCS = [
  // ONE PIECE TIMELINE
  {
    id: "op_1", anime: "One Piece", order: 1, requires: null,
    title: "Enies Lobby: Leopard Ambush",
    npcName: "Galley-La Shipwright", npcPos: [-11, 9], bossPos: [30, -24],
    enemyName: "Leopard Hybrid Lucci", minionName: "CP9 Agent", minionCount: 3, arena: 1,
    rewardWeapon: "enma", rewardXp: 120,
    unlockChars: ["Rob Lucci", "Roronoa Zoro", "Vinsmoke Sanji", "Nami", "Usopp"],
    unlockForms: ["Gear Second Luffy", "Gear Third Luffy", "Leopard Hybrid Lucci", "Diable Jambe Sanji"],
    npcLine: "Rob Lucci's Leopard form is tearing up the East Pier! Defeat him and his CP9 juniors to push Luffy's body into Gear Second & Gear Third!"
  },
  {
    id: "op_2", anime: "One Piece", order: 2, requires: "op_1",
    title: "Dressrosa: Birdcage Tyrant",
    npcName: "Colosseum Gladiator", npcPos: [-11, 9], bossPos: [-32, -26],
    enemyName: "Awakened Doflamingo", minionName: "Donquixote Officer", minionCount: 4, arena: 3,
    rewardWeapon: "sea_prism_rod", rewardXp: 160,
    unlockChars: ["Donquixote Doflamingo", "Trafalgar D. Water Law", "Eustass Kid", "Portgas D. Ace", "Sabo"],
    unlockForms: ["Gear Fourth Boundman Luffy", "Gear Fourth Tankman Luffy", "Gear Fourth Snakeman Luffy", "Awakened Doflamingo", "Awakened Law"],
    npcLine: "Doflamingo locked down the West Plaza with strings! Break him and clear his officers to awaken Gear Fourth Boundman & Snakeman!"
  },
  {
    id: "op_3", anime: "One Piece", order: 3, requires: "op_2",
    title: "Onigashima: Emperor Kaido",
    npcName: "Wano Samurai Scout", npcPos: [-11, 9], bossPos: [36, 26],
    enemyName: "Flaming Drum Dragon Kaido", minionName: "Beast Pirate Gifter", minionCount: 4, arena: 0,
    rewardWeapon: "yoru", rewardXp: 220,
    unlockChars: ["Kaido", "Big Mom", "Yamato", "King", "Charlotte Katakuri", "Dracule Mihawk"],
    unlockForms: ["Gear Fifth Luffy (Uncontrolled)", "King of Hell Zoro", "Asura Zoro", "Ifrit Jambe Sanji", "Hybrid Form Kaido", "Flaming Drum Dragon Kaido"],
    npcLine: "Kaido's Flaming Drum Dragon is scorching the North-East Roof! Beat him and survive his Beast Pirates to awaken Uncontrolled Gear Fifth Nika!"
  },
  {
    id: "op_4", anime: "One Piece", order: 4, requires: "op_3",
    title: "Empty Throne: Sovereign Imu",
    npcName: "Revolutionary Informant", npcPos: [-11, 9], bossPos: [0, -40],
    enemyName: "Imu", minionName: "Holy Knight", minionCount: 5, arena: 2,
    rewardWeapon: "mother_core", rewardXp: 300,
    unlockChars: ["Imu", "Shanks", "Gol D. Roger", "Whitebeard", "Blackbeard", "Monkey D. Garp", "Akainu", "Kizaru", "Aokiji"],
    unlockForms: ["Gear Fifth Luffy (Controlled · Reality Bend)", "Dual Devil Fruit Blackbeard", "Distorted Future Nika Bonney"],
    npcLine: "Imu descended into the Southern Citadel! Conquer the Empty Throne and slay the Holy Knights to master Controlled Reality-Bending Gear 5!"
  },

  // DRAGON BALL TIMELINE
  {
    id: "db_1", anime: "Dragon Ball", order: 1, requires: null,
    title: "Namek Crisis: Emperor Frieza",
    npcName: "Capsule Corp Scout", npcPos: [11, 9], bossPos: [32, -14],
    enemyName: "Final Form Frieza", minionName: "Frieza Force Soldier", minionCount: 3, arena: 3,
    rewardWeapon: null, rewardXp: 120,
    unlockChars: ["Frieza", "Vegeta", "Piccolo", "Krillin", "Bardock"],
    unlockForms: ["Kaioken Goku", "False Super Saiyan Goku", "Super Saiyan Goku", "Full Power Super Saiyan Goku", "Super Saiyan Vegeta", "Final Form Frieza", "100% Full Power Frieza"],
    npcLine: "Frieza landed on the East Sector! Defeat him and his Frieza Force squad to awaken Goku's legendary Super Saiyan transformation!"
  },
  {
    id: "db_2", anime: "Dragon Ball", order: 2, requires: "db_1",
    title: "Cell Games: Bio-Android",
    npcName: "Time Patrol Trunks", npcPos: [11, 9], bossPos: [-34, 24],
    enemyName: "Super Perfect Cell", minionName: "Cell Jr.", minionCount: 4, arena: 2,
    rewardWeapon: null, rewardXp: 170,
    unlockChars: ["Cell", "Son Gohan", "Trunks", "Android 17", "Android 18", "Majin Buu", "Gotenks"],
    unlockForms: ["Super Saiyan 2 Goku", "Super Saiyan 3 Goku", "Super Saiyan 2 Gohan", "Ultimate Gohan", "Majin Vegeta", "Super Saiyan 2 Vegeta", "Perfect Cell", "Super Perfect Cell", "Kid Buu"],
    npcLine: "Cell is hosting his arena in the North-West! Watch out—his Cell Jrs. guard the drop after he falls. Victory unlocks SSJ2, SSJ3 & Gohan!"
  },
  {
    id: "db_3", anime: "Dragon Ball", order: 3, requires: "db_2",
    title: "Tournament of Power: Jiren",
    npcName: "Universe 7 Oracle", npcPos: [11, 9], bossPos: [36, 16],
    enemyName: "Full Power Jiren", minionName: "Pride Trooper", minionCount: 5, arena: 3,
    rewardWeapon: "gryphon", rewardXp: 240,
    unlockChars: ["Jiren", "Broly", "Beerus", "Whis", "Hit", "Goku Black", "Zamasu", "Kefla"],
    unlockForms: ["Super Saiyan 4 Goku", "Super Saiyan God Goku", "Super Saiyan Blue Goku", "Super Saiyan Blue Kaioken Goku", "Ultra Instinct Sign Goku", "Mastered Ultra Instinct Goku", "Super Saiyan Blue Evolved Vegeta", "Full Power Jiren", "Full Power Super Saiyan Broly (Super)"],
    npcLine: "Jiren's blazing heat is shaking the Eastern Overlook! Break through your limits against Jiren & his Pride Troopers to master Ultra Instinct!"
  },
  {
    id: "db_4", anime: "Dragon Ball", order: 4, requires: "db_3",
    title: "Manga Singularity: Black Frieza",
    npcName: "Galactic Patrol Merus", npcPos: [11, 9], bossPos: [-38, 0],
    enemyName: "Black Frieza", minionName: "Heeter Mercenary", minionCount: 5, arena: 0,
    rewardWeapon: "eclipse_edge", rewardXp: 320,
    unlockChars: ["Vegito", "Gogeta", "Moro", "Granolah", "Gas", "Cooler", "Janemba"],
    unlockForms: ["True Ultra Instinct Goku", "Ultra Ego Vegeta", "Gohan Beast", "Orange Piccolo", "Black Frieza", "Golden Frieza", "Super Saiyan Blue Vegito", "Super Saiyan Blue Gogeta"],
    npcLine: "Black Frieza trained 10 years to conquer the Western Gate! Beat him and his Mercenaries to unlock True UI, Ultra Ego, Gohan Beast & the Apex Godblade!"
  },

  // NARUTO & BORUTO TIMELINE
  {
    id: "nb_1", anime: "Naruto & Boruto", order: 1, requires: null,
    title: "Konoha Assault: Six Paths Pain",
    npcName: "Leaf Anbu Scout", npcPos: [-11, -11], bossPos: [-28, -28],
    enemyName: "Deva Path Pain", minionName: "Akatsuki Puppet", minionCount: 3, arena: 0,
    rewardWeapon: null, rewardXp: 140,
    unlockChars: ["Pain", "Sasuke Uchiha", "Kakashi Hatake", "Itachi Uchiha", "Jiraiya", "Minato Namikaze", "Gaara", "Might Guy"],
    unlockForms: ["Sage Mode Naruto", "Four-Tailed Naruto", "Six-Tailed Naruto", "Nine-Tails Chakra Mode Naruto", "Kurama Mode Naruto", "Mangekyo Sharingan Sasuke", "Deva Path Pain"],
    npcLine: "Pain hovers over the South-West Crater! Stop him and his Akatsuki puppets to master Sage Mode and Kurama Chakra Link!"
  },
  {
    id: "nb_2", anime: "Naruto & Boruto", order: 2, requires: "nb_1",
    title: "Shinobi War: Three-Eyed Madara",
    npcName: "Hokage Messenger", npcPos: [-11, -11], bossPos: [18, -36],
    enemyName: "Three-Eyed Madara", minionName: "White Zetsu Clone", minionCount: 5, arena: 2,
    rewardWeapon: "truth_staff", rewardXp: 240,
    unlockChars: ["Madara Uchiha", "Obito Uchiha", "Hashirama Senju", "Kaguya Otsutsuki", "Boruto Uzumaki", "Kawaki", "Isshiki Otsutsuki", "Momoshiki Otsutsuki"],
    unlockForms: ["Six Paths Sage Mode Naruto", "Baryon Mode Naruto", "Rinnegan Sasuke", "Indra Susanoo Sasuke", "Three-Eyed Madara", "Eighth Gate Guy", "Timeskip Boruto (Two Blue Vortex)"],
    npcLine: "Madara activated Infinite Tsukuyomi in the South Sector! Defeat him and every Zetsu guard to claim Baryon Mode & the Truth-Seeking Rod!"
  },

  // JUJUTSU KAISEN TIMELINE
  {
    id: "jjk_1", anime: "Jujutsu Kaisen", order: 1, requires: null,
    title: "Shinjuku: King of Curses Sukuna",
    npcName: "Jujutsu High Scout", npcPos: [11, -11], bossPos: [-32, 10],
    enemyName: "True Form Heian Era Sukuna", minionName: "Cursed Fingerling", minionCount: 4, arena: 1,
    rewardWeapon: "isoh", rewardXp: 200,
    unlockChars: ["Satoru Gojo", "Ryomen Sukuna", "Megumi Fushiguro", "Yuta Okkotsu", "Toji Fushiguro", "Maki Zenin", "Mahoraga", "Hajime Kashimo", "Mahito"],
    unlockForms: ["Awakened Yuji Itadori", "Awakened Teen Gojo", "Adult Satoru Gojo", "15-Finger Sukuna", "Ten Shadows Meguna", "True Form Heian Era Sukuna", "Rika Manifested Yuta"],
    npcLine: "Sukuna opened Malevolent Shrine on the West Avenue! Defeat him and his Cursed Fingerlings to unlock Gojo, Heian Sukuna & Inverted Spear of Heaven!"
  },

  // BLEACH TIMELINE
  {
    id: "bl_1", anime: "Bleach", order: 1, requires: null,
    title: "Thousand-Year Blood: Yhwach",
    npcName: "Soul Reaper Messenger", npcPos: [11, -11], bossPos: [0, 38],
    enemyName: "Soul King Yhwach", minionName: "Sternritter Guard", minionCount: 4, arena: 1,
    rewardWeapon: "zangetsu_true", rewardXp: 220,
    unlockChars: ["Sosuke Aizen", "Yhwach", "Kenpachi Zaraki", "Byakuya Kuchiki", "Yamamoto Genryusai", "Ulquiorra Cifer", "Toshiro Hitsugaya"],
    unlockForms: ["Shikai Ichigo", "Bankai Ichigo", "Vasto Lorde Ichigo", "Final Getsuga Tensho Mugetsu Ichigo", "Horn of Salvation Ichigo", "True Bankai Ichigo", "Muken Chair Aizen", "Soul King Yhwach"],
    npcLine: "Yhwach's Vandenreich Spire rose in the North! Defeat him and his Sternritters to awaken Mugetsu, True Bankai Ichigo & Twin Zangetsu!"
  },

  // DEMON SLAYER TIMELINE
  {
    id: "ds_1", anime: "Demon Slayer", order: 1, requires: null,
    title: "Infinity Castle: Progenitor Muzan",
    npcName: "Kasugai Corps Scout", npcPos: [-11, -11], bossPos: [-18, 34],
    enemyName: "Combat Form Muzan", minionName: "Lower Moon Demon", minionCount: 4, arena: 0,
    rewardWeapon: "red_nichirin", rewardXp: 190,
    unlockChars: ["Muzan Kibutsuji", "Kokushibo", "Akaza", "Yoriichi Tsugikuni", "Kyojuro Rengoku", "Zenitsu Agatsuma", "Nezuko Kamado"],
    unlockForms: ["Demon King Tanjiro", "Combat Form Muzan", "Awakened Demon Nezuko"],
    npcLine: "Muzan lurks in the North-West Courtyard! Slay him and his Lower Moon Demons before touching the Crimson Sun Nichirin!"
  },

  // SOLO LEVELING TIMELINE
  {
    id: "sl_1", anime: "Solo Leveling", order: 1, requires: null,
    title: "Jeju Red Gate: Shadow Monarch",
    npcName: "Hunters Assoc. Guide", npcPos: [11, -11], bossPos: [30, 26],
    enemyName: "Shadow Monarch Jinwoo", minionName: "Shadow Knight", minionCount: 4, arena: 2,
    rewardWeapon: "kamish", rewardXp: 200,
    unlockChars: ["Sung Jinwoo"],
    unlockForms: ["Shadow Monarch Jinwoo"],
    npcLine: "A purple S-Rank Gate opened North-East! Prove yourself against the Shadow Monarch and his Shadow Knights to claim Kamish's Wrath!"
  },

  // ONE-PUNCH MAN TIMELINE
  {
    id: "opm_1", anime: "One-Punch Man", order: 1, requires: null,
    title: "Cosmic Crater: Fear Garou",
    npcName: "Hero Assoc. Drone", npcPos: [11, 9], bossPos: [38, 0],
    enemyName: "Cosmic Fear Garou", minionName: "Monster Cadre", minionCount: 5, arena: 3,
    rewardWeapon: "cosmic_fist", rewardXp: 230,
    unlockChars: ["Garou", "Boros", "Tatsumaki", "Genos"],
    unlockForms: ["Serious Saitama", "Monster Garou", "Cosmic Fear Garou", "Meteoric Burst Boros"],
    npcLine: "Cosmic radiation spiked at the East Crater! Defeat Cosmic Fear Garou and his Monster Cadres to unlock Serious Saitama & Cosmic Gauntlets!"
  },

  // MULTIVERSE ALLIANCE TIMELINE (MHA, HxH, AoT, Black Clover, Chainsaw Man)
  {
    id: "mv_1", anime: "Black Clover", order: 1, requires: null,
    title: "Multiverse Spire: Lucius & Villains",
    npcName: "Multiverse Chronicler", npcPos: [-11, 9], bossPos: [-36, 16],
    enemyName: "Lucius Zogratis", minionName: "Paladin Enforcer", minionCount: 5, arena: 0,
    rewardWeapon: "almighty_blade", rewardXp: 240,
    unlockChars: ["All Might", "Katsuki Bakugo", "Shoto Todoroki", "Tomura Shigaraki", "All For One", "Killua Zoldyck", "Hisoka Morow", "Meruem", "Levi Ackerman", "Mikasa Ackerman", "Yuno Grinberryall", "Yami Sukehiro", "Lucius Zogratis", "Makima"],
    unlockForms: ["Full Cowling 100% Deku", "Dark Deku", "Gearshift Deku", "Adult Gon", "Godspeed Killua", "Post-Rose Meruem", "Attack Titan Eren", "Founding Titan Eren", "Black Asta", "Devil Union Asta", "True Devil Union Asta", "Hero of Hell Chainsaw Man"],
    npcLine: "Lucius opened a dimensional rift in the West Plaza! Conquer him and his Paladins to unlock heroes & forms across MHA, HxH, AoT, Black Clover & CSM!"
  }
];

const CITIZEN_RUMORS = [
  { name: "Town Merchant", text: "Did you see the glowing Blue Dojo Master near the central fountain? Train with him to earn XP and unlock ANY fighter or form!" },
  { name: "Ramen Chef", text: "Word is Rob Lucci is guarding the East Pier. Beat him to awaken Luffy's Gear 2 & Gear 3!" },
  { name: "Street Swordsman", text: "Never rush straight for a boss's dropped weapon—their juniors will jump you and drain your HP instantly!" },
  { name: "Capsule Tech", text: "Frieza's ship was spotted in the East Sector. Only someone who beats him unlocks Super Saiyan for PvP!" },
  { name: "Shibuya Civilian", text: "Watch the glowing neon signs at night... Strong warriors from 13 universes are roaming these streets." },
  { name: "Sakura Watcher", text: "You can only bring fighters & forms you've unlocked into Online PvP and VS AI. Build your legend here first!" },
  { name: "Dojo Student", text: "Press STRIKE or HEAVY to fight minions in the streets. Use DASH (») to dodge around their ambushes!" },
  { name: "Grand Line Sailor", text: "Once you beat Imu in the Southern Citadel, Luffy's Controlled Gear 5 can literally bend reality and reflect blasts!" }
];

export class CityStoryWorld {
  constructor(containerEl) {
    this.el = containerEl;
    this.active = false;
    this.phase = "ROAM"; // ROAM | GO_TO_BOSS | GUARDED_LOOT | CLEARED
    this.arc = null;
    this.callbacks = {};

    this.player = { x: 0, z: 11, vx: 0, vz: 0, yaw: Math.PI, hp: 100, maxHp: 100, atkCd: 0, atkAnim: 0, dashCd: 0, hitCd: 0, tick: 0 };
    this.minions = [];
    this.citizens = [];
    this.questNpcs = [];
    this.fountainDrops = [];
    this.sakuraPetals = [];
    this.skyLanterns = [];
    this.colliders = [];
    this.loot = null;
    this.nearbyNpc = null;
    this.tick = 0;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x140d24);
    this.scene.fog = new THREE.FogExp2(0x1e132c, 0.0115);

    this.camera = new THREE.PerspectiveCamera(54, this.el.clientWidth / Math.max(1, this.el.clientHeight), 0.1, 260);

    this.setupLighting();
    this.buildSkyDomeAndHorizon();
    this.buildRealisticCity();
    this.buildLivingNPCs();
    this.buildDynamicActors();
  }

  on(evt, fn) { this.callbacks[evt] = fn; }
  emit(evt, data) { if (this.callbacks[evt]) this.callbacks[evt](data); }

  setupLighting() {
    this.scene.add(new THREE.HemisphereLight(0xffa07a, 0x1a1836, 0.95));

    const sunsetSun = new THREE.DirectionalLight(0xffb580, 1.55);
    sunsetSun.position.set(34, 46, -38);
    sunsetSun.castShadow = true;
    sunsetSun.shadow.mapSize.set(1024, 1024);
    sunsetSun.shadow.camera.left = -50; sunsetSun.shadow.camera.right = 50;
    sunsetSun.shadow.camera.top = 50; sunsetSun.shadow.camera.bottom = -50;
    this.scene.add(sunsetSun);

    // Plaza central warm lantern glow
    const plazaLight = new THREE.PointLight(0xffaa55, 16, 26);
    plazaLight.position.set(0, 6.5, 0);
    this.scene.add(plazaLight);

    // Player rim glow
    this.playerLight = new THREE.PointLight(0x00eaff, 7, 15);
    this.scene.add(this.playerLight);
  }

  buildSkyDomeAndHorizon() {
    // Realistic twilight-sunset gradient sky dome
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, "#050614");
    grad.addColorStop(0.35, "#151236");
    grad.addColorStop(0.62, "#4a1c40");
    grad.addColorStop(0.80, "#b83b3a");
    grad.addColorStop(0.92, "#ff8c42");
    grad.addColorStop(1.0, "#1c1224");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    // Crisp stars in upper sky
    g.fillStyle = "#ffffffcc";
    for (let i = 0; i < 220; i++) {
      const sx = (i * 197) % 512;
      const sy = (i * 89) % 240;
      g.fillRect(sx, sy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
    }
    const skyTex = new THREE.CanvasTexture(c);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(165, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
    );
    this.scene.add(dome);

    // Glowing Crimson Eclipse Sun + Halo
    const halo = new THREE.Mesh(
      new THREE.CircleGeometry(24, 40),
      new THREE.MeshBasicMaterial({ color: 0xff5522, transparent: true, opacity: 0.28, fog: false })
    );
    halo.position.set(0, 26, -110);
    const sun = new THREE.Mesh(new THREE.CircleGeometry(15, 40), new THREE.MeshBasicMaterial({ color: 0xff4422, fog: false }));
    sun.position.set(0, 26, -109);
    const core = new THREE.Mesh(new THREE.CircleGeometry(12.6, 40), new THREE.MeshBasicMaterial({ color: 0x0e081a, fog: false }));
    core.position.set(0, 26, -108.5);
    this.scene.add(halo, sun, core);
  }

  makeStreetTexture() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const g = c.getContext("2d");
    // Sidewalk stone tiles base
    g.fillStyle = "#242433";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#323348";
    g.lineWidth = 2;
    for (let i = 0; i < 512; i += 32) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    // Wet asphalt avenues
    g.fillStyle = "#141520";
    g.fillRect(196, 0, 120, 512);
    g.fillRect(0, 196, 512, 120);
    // Raised curb borders
    g.fillStyle = "#484a62";
    g.fillRect(190, 0, 6, 512); g.fillRect(316, 0, 6, 512);
    g.fillRect(0, 190, 512, 6); g.fillRect(0, 316, 512, 6);
    // White crosswalk stripes
    g.fillStyle = "#dde2f0aa";
    for (let x = 206; x <= 298; x += 18) {
      g.fillRect(x, 162, 10, 26); g.fillRect(x, 324, 10, 26);
      g.fillRect(162, x, 26, 10); g.fillRect(324, x, 26, 10);
    }
    // Golden center lane dashes
    g.strokeStyle = "#ffd34dcc";
    g.lineWidth = 4;
    g.setLineDash([20, 18]);
    g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke();
    g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  makeBuildingTexture(accentHex, baseHex = "#161829") {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 512;
    const g = c.getContext("2d");
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 512);
    // Horizontal concrete floor bands
    g.fillStyle = "#0e101d";
    for (let y = 0; y < 512; y += 36) g.fillRect(0, y, 256, 5);
    // Illuminated windows with warm & neon reflections
    for (let y = 14; y < 440; y += 36) {
      for (let x = 16; x < 236; x += 38) {
        const hash = (x * 17 + y * 11) % 13;
        g.fillStyle = hash > 4 ? (hash === 12 ? accentHex : hash > 9 ? "#ffdca8" : "#9bd4ff") : "#090b16";
        g.fillRect(x, y, 24, 20);
      }
    }
    // Ground-floor illuminated shopfront
    g.fillStyle = "#1f1224";
    g.fillRect(0, 444, 256, 68);
    g.fillStyle = accentHex;
    g.fillRect(12, 452, 232, 8);
    g.fillStyle = "#ffe8c2cc";
    g.fillRect(20, 468, 92, 36);
    g.fillRect(140, 468, 92, 36);
    return new THREE.CanvasTexture(c);
  }

  makeNeonSign(label, bgHex, borderHex) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 96;
    const g = c.getContext("2d");
    g.fillStyle = bgHex;
    g.fillRect(0, 0, 256, 96);
    g.strokeStyle = borderHex;
    g.lineWidth = 8;
    g.strokeRect(4, 4, 248, 88);
    g.fillStyle = "#ffffff";
    g.font = "900 32px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, 128, 50);
    return new THREE.CanvasTexture(c);
  }

  buildSakuraTree(x, z, pinkTint = 0xff7eb3) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.30, 3.2, 7),
      new THREE.MeshStandardMaterial({ color: 0x3b2621, roughness: 0.9 })
    );
    trunk.position.y = 1.6; trunk.castShadow = true;
    g.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({ color: pinkTint, emissive: pinkTint, emissiveIntensity: 0.16, roughness: 0.7 });
    [[0, 3.7, 0, 1.55], [-0.9, 3.2, 0.5, 1.05], [0.95, 3.3, -0.4, 1.1], [0.2, 4.3, -0.5, 0.95]].forEach(([lx, ly, lz, rad]) => {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), leafMat);
      puff.position.set(lx, ly, lz);
      puff.castShadow = true;
      g.add(puff);
    });
    g.position.set(x, 0, z);
    this.scene.add(g);
    this.colliders.push({ x, z, hw: 0.7, hd: 0.7 });
  }

  buildRealisticCity() {
    // Wet reflective twilight streets
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 140),
      new THREE.MeshStandardMaterial({ map: this.makeStreetTexture(), roughness: 0.24, metalness: 0.52 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Central Grand Town Plaza (Marble Circle + Animated Glowing Fountain)
    const plazaFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(9.6, 10.0, 0.16, 32),
      new THREE.MeshStandardMaterial({ color: 0x262338, roughness: 0.3, metalness: 0.4 })
    );
    plazaFloor.position.y = 0.08;
    plazaFloor.receiveShadow = true;
    this.scene.add(plazaFloor);

    const plazaTrim = new THREE.Mesh(
      new THREE.RingGeometry(9.2, 9.7, 36),
      new THREE.MeshBasicMaterial({ color: 0xff9944, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
    );
    plazaTrim.rotation.x = -Math.PI / 2;
    plazaTrim.position.y = 0.18;
    this.scene.add(plazaTrim);

    // 3D Animated Water Fountain at Center (0, 0)
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x45465c, roughness: 0.45, metalness: 0.3 });
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.3, 0.9, 18), stoneMat);
    basin.position.y = 0.55; basin.castShadow = true;
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(2.7, 2.7, 0.15, 18),
      new THREE.MeshBasicMaterial({ color: 0x00d9ff, transparent: true, opacity: 0.72 })
    );
    water.position.y = 0.96;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.65, 2.8, 12), stoneMat);
    spire.position.y = 1.9;
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 1), new THREE.MeshBasicMaterial({ color: 0x66f5ff }));
    orb.position.y = 3.7;
    this.fountainOrb = orb;
    this.scene.add(basin, water, spire, orb);
    this.colliders.push({ x: 0, z: 0, hw: 3.4, hd: 3.4 });

    // Fountain sparkling water droplets
    const dropGeo = new THREE.SphereGeometry(0.09, 6, 6);
    const dropMat = new THREE.MeshBasicMaterial({ color: 0x99f2ff });
    for (let i = 0; i < 18; i++) {
      const d = new THREE.Mesh(dropGeo, dropMat);
      this.scene.add(d);
      this.fountainDrops.push({ mesh: d, ang: (i / 18) * Math.PI * 2, t: (i % 6) / 6 });
    }

    // Lush Sakura Cherry Blossom Trees Framing the Plaza & Parks
    [
      [-9.5, 4], [9.5, 4], [-9.5, -5], [9.5, -5],
      [-17, 19], [17, 19], [-17, -19], [17, -19],
      [-28, 6], [28, 6], [-28, -6], [28, -6]
    ].forEach(([tx, tz], i) => this.buildSakuraTree(tx, tz, i % 3 === 0 ? 0xff9ec7 : 0xff70a6));

    // Detailed Multi-Tier City Buildings + Glowing Neon Signs
    const mats = [
      new THREE.MeshStandardMaterial({ map: this.makeBuildingTexture("#00eaff", "#14182b"), roughness: 0.45, metalness: 0.42 }),
      new THREE.MeshStandardMaterial({ map: this.makeBuildingTexture("#ff3366", "#1c1324"), roughness: 0.45, metalness: 0.42 }),
      new THREE.MeshStandardMaterial({ map: this.makeBuildingTexture("#ffaa33", "#1b1722"), roughness: 0.45, metalness: 0.42 }),
      new THREE.MeshStandardMaterial({ map: this.makeBuildingTexture("#b44cff", "#161128"), roughness: 0.45, metalness: 0.42 })
    ];
    const signLabels = ["DOJO TRAINING", "RAMEN ICHIRAKU", "CAPSULE CORP", "GRAND LINE", "SHIBUYA", "SOUL GATE", "ECLIPSE ARENA", "HERO HQ"];
    const signColors = ["#00eaff", "#ff7b29", "#3dff8b", "#ff2266", "#ffd34d", "#b44cff"];

    const blocks = [
      [-22, -15, 8, 17, 8], [-22, 15, 8, 21, 8], [22, -15, 8, 19, 8], [22, 15, 8, 16, 8],
      [-46, -24, 10, 26, 10], [-46, 24, 10, 24, 10], [46, -24, 10, 28, 10], [46, 24, 10, 22, 10],
      [-15, -46, 9, 22, 9], [15, -46, 9, 25, 9], [-15, 46, 9, 24, 9], [15, 46, 9, 21, 9],
      [-48, 0, 9, 30, 10], [48, 0, 9, 27, 10]
    ];

    blocks.forEach(([x, z, w, h, d], i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats[i % mats.length]);
      b.position.set(x, h / 2, z);
      b.castShadow = true;
      b.receiveShadow = true;
      this.scene.add(b);

      // Upper skyscraper crown tier for realistic silhouette
      const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, 3.2, d * 0.65), mats[(i + 1) % mats.length]);
      crown.position.set(x, h + 1.6, z);
      this.scene.add(crown);

      // Rooftop neon trim
      const accent = [0x00eaff, 0xff3366, 0xffaa33, 0xb44cff][i % 4];
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.25, 0.24, d + 0.25), new THREE.MeshBasicMaterial({ color: accent }));
      trim.position.set(x, h + 0.14, z);
      this.scene.add(trim);

      // Street-level glowing holographic signboard on inner buildings
      if (i < 8) {
        const sTex = this.makeNeonSign(signLabels[i], "#12081a", signColors[i % signColors.length]);
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.55), new THREE.MeshBasicMaterial({ map: sTex }));
        sign.position.set(x, 4.4, z + (z < 0 ? d / 2 + 0.12 : -(d / 2 + 0.12)));
        if (z > 0) sign.rotation.y = Math.PI;
        this.scene.add(sign);
      }

      this.colliders.push({ x, z, hw: w / 2 + 0.85, hd: d / 2 + 0.85 });
    });

    // Warm Streetlamps with Translucent Volumetric Light Cones
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x262838, metalness: 0.85, roughness: 0.25 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe0a3 });
    const coneMat = new THREE.MeshBasicMaterial({ color: 0xffc878, transparent: true, opacity: 0.085, side: THREE.DoubleSide, depthWrite: false });

    for (let s = -34; s <= 34; s += 17) {
      if (Math.abs(s) < 9) continue;
      [[s, -6.5], [s, 6.5], [-6.5, s], [6.5, s]].forEach(([lx, lz]) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 5.4, 6), poleMat);
        pole.position.set(lx, 2.7, lz);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), bulbMat);
        bulb.position.set(lx, 5.4, lz);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.9, 5.2, 10, 1, true), coneMat);
        cone.position.set(lx, 2.7, lz);
        this.scene.add(pole, bulb, cone);
      });
    }

    // Floating Sakura Petals & Glowing Sky Lanterns
    const pGeo = new THREE.PlaneGeometry(0.18, 0.12);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xffa6c9, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 42; i++) {
      const m = new THREE.Mesh(pGeo, pMat);
      m.position.set((Math.random() - 0.5) * 70, 1 + Math.random() * 11, (Math.random() - 0.5) * 70);
      this.scene.add(m);
      this.sakuraPetals.push({ m, vx: -0.025 - Math.random() * 0.02, vy: -0.015 - Math.random() * 0.01, spin: 0.03 + Math.random() * 0.05 });
    }

    const lGeo = new THREE.CylinderGeometry(0.32, 0.26, 0.65, 8);
    const lMat = new THREE.MeshBasicMaterial({ color: 0xff9933, transparent: true, opacity: 0.82 });
    for (let i = 0; i < 14; i++) {
      const l = new THREE.Mesh(lGeo, lMat);
      l.position.set((Math.random() - 0.5) * 90, 14 + Math.random() * 14, (Math.random() - 0.5) * 90);
      this.scene.add(l);
      this.skyLanterns.push({ m: l, speed: 0.015 + Math.random() * 0.02, phase: i });
    }
  }

  makeHumanoidMesh(bodyColor, accentColor, scale = 1, hatType = "none") {
    const g = new THREE.Group();
    g.scale.setScalar(scale);
    const dark = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.35, metalness: 0.5 });
    const glow = new THREE.MeshBasicMaterial({ color: accentColor });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.62, 5, 10), dark);
    torso.position.y = 1.25; torso.castShadow = true;
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.30, 0.14, 10), glow);
    sash.position.y = 0.96;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), dark);
    head.position.y = 1.92; head.castShadow = true;
    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.12), glow);
    eyes.position.set(0, 1.94, 0.18);
    const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.58, 4, 8), dark);
    legL.position.set(-0.15, 0.45, 0);
    const legR = legL.clone(); legR.position.x = 0.15;

    if (hatType === "sensei") {
      const kasa = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.24, 14), glow);
      kasa.position.y = 2.12; g.add(kasa);
    }

    const slashRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 2.05, 16, 1, -1.1, 2.2),
      new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    slashRing.rotation.x = -Math.PI / 2;
    slashRing.position.set(0, 1.15, 0.4);
    slashRing.visible = false;

    g.add(torso, sash, head, eyes, legL, legR, slashRing);
    return { group: g, legL, legR, slashRing };
  }

  buildLivingNPCs() {
    // 1. DOJO TRAINING MASTER NPC (Right beside Central Plaza Fountain!)
    const trainerVis = this.makeHumanoidMesh(0x161b34, 0x00eaff, 1.08, "sensei");
    trainerVis.group.position.set(0, 0, -7.2);
    const trainerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.45, 20),
      new THREE.MeshBasicMaterial({ color: 0x00eaff, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
    );
    trainerRing.rotation.x = -Math.PI / 2; trainerRing.position.y = 0.2;
    const trainerIcon = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), new THREE.MeshBasicMaterial({ color: 0x00eaff }));
    trainerIcon.position.y = 2.95;
    trainerVis.group.add(trainerRing, trainerIcon);
    this.scene.add(trainerVis.group);
    this.dojoTrainer = { kind: "trainer", name: "GRAND DOJO MASTER", x: 0, z: -7.2, vis: trainerVis, icon: trainerIcon };

    // 2. FOUR DISTRICT QUEST INFORMANTS (Always standing in town to hand out Anime Timeline tasks!)
    const districts = [
      { id: "op",  name: "Grand Line Informant",  anime: "One Piece",       x: -11, z: 9,   color: 0xffaa33 },
      { id: "db",  name: "Capsule Corp Scout",    anime: "Dragon Ball",     x: 11,  z: 9,   color: 0xff5522 },
      { id: "nb",  name: "Leaf Anbu Informant",   anime: "Naruto & Boruto", x: -11, z: -11, color: 0x3dff8b },
      { id: "jjk", name: "Multiverse Sorcerer",   anime: "Jujutsu Kaisen",  x: 11,  z: -11, color: 0xc05cff }
    ];
    for (const d of districts) {
      const vis = this.makeHumanoidMesh(0x1e2036, d.color, 1.02);
      vis.group.position.set(d.x, 0, d.z);
      const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshBasicMaterial({ color: d.color }));
      marker.position.y = 2.85;
      vis.group.add(marker);
      this.scene.add(vis.group);
      this.questNpcs.push({ kind: "quest", ...d, vis, icon: marker });
    }

    // 3. 10 ROAMING TOWN CITIZENS (Walking sidewalks so the city feels alive!)
    const routes = [
      [[-8, 12], [8, 12], [8, -12], [-8, -12]],
      [[14, 4], [14, -26], [-14, -26], [-14, 4]],
      [[-14, 24], [14, 24], [14, 14], [-14, 14]],
      [[28, -8], [28, 10], [16, 10], [16, -8]],
      [[-28, -8], [-16, -8], [-16, 10], [-28, 10]],
      [[-6, 32], [6, 32], [6, 14], [-6, 14]],
      [[6, -14], [6, -32], [-6, -32], [-6, -14]],
      [[-32, -16], [-12, -16], [-12, -4], [-32, -4]],
      [[12, -4], [32, -4], [32, -16], [12, -16]],
      [[-9, 8], [9, 8], [9, 10], [-9, 10]]
    ];
    const shirtColors = [0x3b4d7a, 0x6e3550, 0x2f5e4c, 0x6b5230, 0x4b3b75];

    routes.forEach((wps, i) => {
      const rumor = CITIZEN_RUMORS[i % CITIZEN_RUMORS.length];
      const vis = this.makeHumanoidMesh(shirtColors[i % shirtColors.length], 0xffe4b5, 0.94);
      vis.group.position.set(wps[0][0], 0, wps[0][1]);
      this.scene.add(vis.group);
      this.citizens.push({
        kind: "citizen",
        name: rumor.name,
        text: rumor.text,
        x: wps[0][0], z: wps[0][1],
        wps, wpIdx: 1,
        speed: 0.045 + (i % 3) * 0.012,
        vis
      });
    });
  }

  buildDynamicActors() {
    this.playerMesh = this.makeHumanoidMesh(0x101322, 0x00eaff, 1.0);
    this.scene.add(this.playerMesh.group);

    // Boss Waypoint Beacon (Tall Crimson Beam + Pulsing Ground Seal)
    this.bossBeacon = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 1.45, 42, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff2244, transparent: true, opacity: 0.36, side: THREE.DoubleSide })
    );
    beam.position.y = 21;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 2.9, 24),
      new THREE.MeshBasicMaterial({ color: 0xff2244, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.12;
    this.bossBeacon.add(beam, ring);
    this.bossBeacon.visible = false;
    this.scene.add(this.bossBeacon);

    // Dropped Legendary Weapon / Awakening Scroll + Guarded Curse Trap Ring
    this.lootGroup = new THREE.Group();
    const relicBlade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.0, 0.09), new THREE.MeshBasicMaterial({ color: 0xffd34d }));
    relicBlade.position.y = 1.4;
    this.relicBlade = relicBlade;

    const lootBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.8, 22, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.32, side: THREE.DoubleSide })
    );
    lootBeam.position.y = 11;

    this.curseRing = new THREE.Mesh(
      new THREE.RingGeometry(2.3, 2.85, 24),
      new THREE.MeshBasicMaterial({ color: 0xff1133, transparent: true, opacity: 0.88, side: THREE.DoubleSide })
    );
    this.curseRing.rotation.x = -Math.PI / 2; this.curseRing.position.y = 0.12;

    this.lootGroup.add(relicBlade, lootBeam, this.curseRing);
    this.lootGroup.visible = false;
    this.scene.add(this.lootGroup);

    this.minionGroup = new THREE.Group();
    this.scene.add(this.minionGroup);
  }

  // Pick the next uncompleted Timeline Arc for a district/anime (or replay the latest)
  getNextArcForAnime(animeName) {
    const list = TIMELINE_ARCS.filter((a) => a.anime === animeName);
    const next = list.find((a) => !profile.completedArcs.includes(a.id));
    return next || list[list.length - 1] || TIMELINE_ARCS[0];
  }

  enterCity(arc = null, playerColor = 0x00eaff) {
    this.active = true;
    this.arc = arc;
    this.phase = arc ? "ROAM" : "ROAM";
    this.clearMinions();
    this.lootGroup.visible = false;
    this.bossBeacon.visible = false;

    this.player.x = 0; this.player.z = 11; this.player.hp = 100; this.player.maxHp = 100;
    this.player.atkCd = 0; this.player.dashCd = 0; this.player.hitCd = 0;
    this.playerLight.color.setHex(playerColor);

    if (arc) {
      // Auto-highlight target quest NPC or mark boss after talking
      this.bossBeacon.position.set(arc.bossPos[0], 0, arc.bossPos[1]);
      this.emit("toast", { text: `TALK TO ${arc.npcName.toUpperCase()} OR TRAIN AT THE BLUE DOJO MASTER!`, color: "#3dff8b" });
    } else {
      this.emit("toast", { text: "ROAM ECLIPSE CITY · TALK TO ANY NPC FOR TASKS OR TRAIN!", color: "#00eaff" });
    }
    this.emit("hudUpdate", this.getHudSnapshot());
  }

  acceptArcQuest(arc) {
    this.arc = arc;
    this.phase = "GO_TO_BOSS";
    this.bossBeacon.position.set(arc.bossPos[0], 0, arc.bossPos[1]);
    this.bossBeacon.visible = true;
    SFX.uiClick();
    this.emit("dialogue", {
      speaker: arc.npcName,
      text: arc.npcLine,
      objective: `TARGET: ${arc.enemyName} · Unlocks: ${(arc.unlockForms || []).slice(0, 2).join(", ") || "New Fighters"}`,
      isQuest: true
    });
    this.emit("hudUpdate", this.getHudSnapshot());
  }

  spawnGuardedLootAfterBoss() {
    if (!this.arc) return;
    this.active = true;
    this.phase = "GUARDED_LOOT";
    const [bx, bz] = this.arc.bossPos;
    this.bossBeacon.visible = false;

    this.player.x = bx;
    this.player.z = bz + 6.8;
    this.player.hp = 100;
    this.player.hitCd = 30;

    const wep = this.arc.rewardWeapon ? LEGENDARY_WEAPONS[this.arc.rewardWeapon] : null;
    this.relicBlade.material.color.setHex(wep?.color || 0xffd34d);
    this.loot = { x: bx, z: bz, weapon: wep };
    this.lootGroup.position.set(bx, 0, bz);
    this.lootGroup.visible = true;
    this.curseRing.material.color.setHex(0xff1133);

    this.clearMinions();
    const count = this.arc.minionCount || 3;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const mx = bx + Math.cos(ang) * 3.3;
      const mz = bz + Math.sin(ang) * 3.3;
      const vis = this.makeHumanoidMesh(0x250914, 0xff2244, 0.94);
      vis.group.position.set(mx, 0, mz);
      this.minionGroup.add(vis.group);
      this.minions.push({
        x: mx, z: mz, hp: 46 + (this.arc.order || 1) * 8, maxHp: 46 + (this.arc.order || 1) * 8,
        atkCd: 30 + i * 12, vis, dead: false
      });
    }

    SFX.domain();
    this.emit("toast", {
      text: `BOSS DOWN! DEFEAT ALL ${count} ${this.arc.minionName.toUpperCase()}S BEFORE GRABBING THE DROP!`,
      color: "#ff3b6b"
    });
    this.emit("hudUpdate", this.getHudSnapshot());
  }

  clearMinions() {
    while (this.minionGroup.children.length) this.minionGroup.remove(this.minionGroup.children[0]);
    this.minions = [];
  }

  interactNearbyNPC() {
    const npc = this.nearbyNpc;
    if (!npc) return;

    if (npc.kind === "trainer") {
      SFX.uiClick();
      this.emit("openDojoTrainer");
      return;
    }
    if (npc.kind === "quest") {
      const arc = this.arc && dist2D(npc.x, npc.z, this.arc.npcPos[0], this.arc.npcPos[1]) < 2
        ? this.arc
        : this.getNextArcForAnime(npc.anime);
      this.acceptArcQuest(arc);
      return;
    }
    if (npc.kind === "citizen") {
      SFX.uiClick();
      this.emit("dialogue", {
        speaker: npc.name,
        text: npc.text,
        objective: "Tip: Look for glowing Quest Informants or the Blue Dojo Master!",
        isQuest: false
      });
    }
  }

  triggerCityAttack(heavy = false) {
    if (this.player.atkCd > 0) return;
    this.player.atkCd = heavy ? 22 : 13;
    this.player.atkAnim = 10;
    this.playerMesh.slashRing.visible = true;
    SFX.whoosh();

    const range = heavy ? 4.3 : 3.3;
    const dmg = heavy ? 34 : 19;
    let hitAny = false;

    for (const m of this.minions) {
      if (m.dead) continue;
      if (dist2D(this.player.x, this.player.z, m.x, m.z) <= range) {
        m.hp -= dmg;
        hitAny = true;
        const ang = Math.atan2(m.z - this.player.z, m.x - this.player.x);
        m.x += Math.cos(ang) * 1.4;
        m.z += Math.sin(ang) * 1.4;
        if (m.hp <= 0) {
          m.dead = true;
          this.minionGroup.remove(m.vis.group);
          SFX.heavyHit();
        } else {
          SFX.lightHit();
        }
      }
    }

    if (hitAny && this.phase === "GUARDED_LOOT") {
      const alive = this.minions.filter((m) => !m.dead).length;
      if (alive === 0) {
        this.curseRing.material.color.setHex(0x3dff8b);
        SFX.parry();
        this.emit("toast", { text: "ALL GUARDS DEFEATED! WALK TO THE GOLDEN RELIC TO CLAIM IT!", color: "#3dff8b" });
      }
    }
  }

  resolveCollisions(nx, nz) {
    let x = clamp(nx, -56, 56);
    let z = clamp(nz, -56, 56);
    for (const c of this.colliders) {
      if (Math.abs(x - c.x) < c.hw && Math.abs(z - c.z) < c.hd) {
        const dx = c.hw - Math.abs(x - c.x);
        const dz = c.hd - Math.abs(z - c.z);
        if (dx < dz) x += x < c.x ? -dx : dx;
        else z += z < c.z ? -dz : dz;
      }
    }
    return [x, z];
  }

  step(input) {
    if (!this.active) return;
    this.tick++;
    const p = this.player;
    p.tick++;
    if (p.atkCd > 0) p.atkCd--;
    if (p.dashCd > 0) p.dashCd--;
    if (p.hitCd > 0) p.hitCd--;
    if (p.atkAnim > 0) {
      p.atkAnim--;
      this.playerMesh.slashRing.rotation.z += 0.35;
      if (p.atkAnim === 0) this.playerMesh.slashRing.visible = false;
    }

    // 360-Degree Town Roaming
    let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let mz = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    const len = Math.hypot(mx, mz);
    const spd = input.dash && p.dashCd === 0 ? 0.65 : 0.25;
    if (input.dash && p.dashCd === 0) { p.dashCd = 32; SFX.dash(); }

    if (len > 0) {
      mx /= len; mz /= len;
      const [nx, nz] = this.resolveCollisions(p.x + mx * spd, p.z + mz * spd);
      p.x = nx; p.z = nz;
      p.yaw = Math.atan2(mx, mz);
      const swing = Math.sin(p.tick * 0.32) * 0.7;
      this.playerMesh.legL.rotation.x = swing;
      this.playerMesh.legR.rotation.x = -swing;
    } else {
      this.playerMesh.legL.rotation.x *= 0.8;
      this.playerMesh.legR.rotation.x *= 0.8;
    }

    this.playerMesh.group.position.set(p.x, 0, p.z);
    this.playerMesh.group.rotation.y = p.yaw;
    this.playerLight.position.set(p.x, 2.7, p.z);

    // Animate Fountain, Sakura Petals, Sky Lanterns & NPC Markers
    this.fountainOrb.rotation.y += 0.04;
    this.fountainOrb.position.y = 3.7 + Math.sin(this.tick * 0.08) * 0.18;
    for (const d of this.fountainDrops) {
      d.t = (d.t + 0.025) % 1;
      const r = d.t * 2.1;
      d.mesh.position.set(Math.cos(d.ang) * r, 1.0 + Math.sin(d.t * Math.PI) * 2.1, Math.sin(d.ang) * r);
    }

    const q = QUALITY_PRESETS[cfg.quality] || QUALITY_PRESETS.HIGH;
    if (q.embers) {
      for (const s of this.sakuraPetals) {
        s.m.position.x += s.vx;
        s.m.position.y += s.vy;
        s.m.rotation.z += s.spin;
        if (s.m.position.y < 0.2) { s.m.position.y = 12; s.m.position.x = p.x + (Math.random() - 0.5) * 45; s.m.position.z = p.z + (Math.random() - 0.5) * 45; }
      }
    }
    for (const l of this.skyLanterns) {
      l.m.position.y += l.speed;
      l.m.position.x += Math.sin(this.tick * 0.015 + l.phase) * 0.01;
      if (l.m.position.y > 34) l.m.position.y = 12;
    }

    this.dojoTrainer.icon.rotation.y += 0.05;
    for (const qn of this.questNpcs) qn.icon.rotation.y += 0.05;
    this.relicBlade.rotation.y += 0.06;

    // Move Roaming Town Citizens
    for (const c of this.citizens) {
      const target = c.wps[c.wpIdx];
      const d = dist2D(c.x, c.z, target[0], target[1]);
      if (d < 0.8) {
        c.wpIdx = (c.wpIdx + 1) % c.wps.length;
      } else if (dist2D(c.x, c.z, p.x, p.z) > 2.2) {
        const ang = Math.atan2(target[1] - c.z, target[0] - c.x);
        c.x += Math.cos(ang) * c.speed;
        c.z += Math.sin(ang) * c.speed;
        c.vis.group.rotation.y = Math.atan2(Math.cos(ang), Math.sin(ang));
        const sw = Math.sin(this.tick * 0.22 + c.x) * 0.45;
        c.vis.legL.rotation.x = sw; c.vis.legR.rotation.x = -sw;
      }
      c.vis.group.position.set(c.x, 0, c.z);
    }

    // Find Closest Interactable NPC (Dojo Master, Quest Informant, or Citizen)
    let closest = null;
    let minD = 3.7;
    for (const candidate of [this.dojoTrainer, ...this.questNpcs, ...this.citizens]) {
      const d = dist2D(p.x, p.z, candidate.x, candidate.z);
      if (d < minD) { minD = d; closest = candidate; }
    }
    this.nearbyNpc = this.phase === "GUARDED_LOOT" ? null : closest;

    if (input.interact && this.nearbyNpc) {
      this.interactNearbyNPC();
    } else if (input.light) {
      if (this.nearbyNpc && this.phase !== "GUARDED_LOOT") this.interactNearbyNPC();
      else this.triggerCityAttack(false);
    } else if (input.heavy) {
      this.triggerCityAttack(true);
    }

    // Phase: Reach Boss Beacon -> Launch 3D Boss Duel
    if (this.phase === "GO_TO_BOSS" && this.arc) {
      if (dist2D(p.x, p.z, this.arc.bossPos[0], this.arc.bossPos[1]) < 3.6) {
        this.active = false;
        this.emit("startBossDuel", this.arc);
        return;
      }
    }

    // Phase: Guarded Minion Drop Ambush
    if (this.phase === "GUARDED_LOOT" && this.loot && this.arc) {
      const aliveMinions = this.minions.filter((m) => !m.dead);
      for (const m of aliveMinions) {
        const d = dist2D(m.x, m.z, p.x, p.z);
        const ang = Math.atan2(p.z - m.z, p.x - m.x);
        m.vis.group.rotation.y = Math.atan2(p.x - m.x, p.z - m.z);
        if (d > 1.7) {
          m.x += Math.cos(ang) * 0.145;
          m.z += Math.sin(ang) * 0.145;
          const sw = Math.sin(this.tick * 0.28 + m.x) * 0.6;
          m.vis.legL.rotation.x = sw; m.vis.legR.rotation.x = -sw;
        } else if (m.atkCd <= 0 && p.hitCd <= 0) {
          m.atkCd = 42; p.hitCd = 20;
          p.hp = Math.max(0, p.hp - 12);
          SFX.lightHit();
          this.emit("toast", { text: `${this.arc.minionName.toUpperCase()} HIT YOU! (${p.hp} HP)`, color: "#ff3b6b" });
        }
        if (m.atkCd > 0) m.atkCd--;
        m.vis.group.position.set(m.x, 0, m.z);
      }

      if (dist2D(p.x, p.z, this.loot.x, this.loot.z) < 2.6) {
        if (aliveMinions.length > 0) {
          if (p.hitCd <= 0) {
            p.hitCd = 26;
            p.hp = Math.max(0, p.hp - 36);
            const pushAng = Math.atan2(p.z - this.loot.z, p.x - this.loot.x);
            p.x += Math.cos(pushAng) * 4.0;
            p.z += Math.sin(pushAng) * 4.0;
            SFX.guardBreak();
            this.emit("toast", { text: `GUARDED TRAP! SLAY ALL ${aliveMinions.length} GUARDS FIRST! (-36 HP)`, color: "#ff1133" });
          }
        } else {
          this.phase = "CLEARED";
          this.active = false;
          this.lootGroup.visible = false;
          SFX.transform();
          this.emit("lootCollected", { arc: this.arc, weapon: this.loot.weapon });
          return;
        }
      }

      if (p.hp <= 0) {
        this.active = false;
        SFX.ko();
        this.emit("playerKilledInCity", this.arc);
        return;
      }
    }

    if (this.tick % 6 === 0) this.emit("hudUpdate", this.getHudSnapshot());
  }

  getHudSnapshot() {
    const p = this.player;
    const alive = this.minions.filter((m) => !m.dead).length;
    let targetPos = this.arc ? this.arc.npcPos : [0, -7.2];
    let objText = this.arc
      ? `Talk to ${this.arc.npcName} or Train at the Blue Dojo Master`
      : "Roam City · Talk to glowing Quest NPCs or the Blue Dojo Master";
    let prompt = "";

    if (this.nearbyNpc) {
      prompt = this.nearbyNpc.kind === "trainer"
        ? "🥋 TRAIN AT DOJO MASTER"
        : `💬 TALK: ${this.nearbyNpc.name.toUpperCase()}`;
    }

    if (this.phase === "GO_TO_BOSS" && this.arc) {
      targetPos = this.arc.bossPos;
      objText = `Follow RED BEACON → Defeat ${this.arc.enemyName}`;
    } else if (this.phase === "GUARDED_LOOT" && this.arc && this.loot) {
      targetPos = [this.loot.x, this.loot.z];
      objText = alive > 0
        ? `DEFEAT ${alive} ${this.arc.minionName}(s) BEFORE TOUCHING THE DROP!`
        : `SAFE! Collect Golden Drop to unlock ${this.arc.title} rewards!`;
    }

    const d = Math.round(dist2D(p.x, p.z, targetPos[0], targetPos[1]));
    const dx = targetPos[0] - p.x, dz = targetPos[1] - p.z;
    const dirNS = dz < -3 ? "N" : dz > 3 ? "S" : "";
    const dirEW = dx > 3 ? "E" : dx < -3 ? "W" : "";

    return {
      hp: p.hp,
      maxHp: p.maxHp,
      distance: d,
      compass: (dirNS + dirEW) || "HERE",
      objective: objText,
      prompt,
      xp: profile.trainingXp || 0
    };
  }

  render(sharedRenderer) {
    if (!this.active) return;
    const p = this.player;
    this.camera.position.x += (p.x - this.camera.position.x) * 0.12;
    this.camera.position.y += (8.8 - this.camera.position.y) * 0.12;
    this.camera.position.z += (p.z + 12.2 - this.camera.position.z) * 0.12;
    this.camera.lookAt(p.x, 1.5, p.z);
    sharedRenderer.render(this.scene, this.camera);
  }
}
