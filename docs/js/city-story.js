// LAYER 6.5: Realistic 3D Open-City Exploration, Informant NPCs, Waypoint Markers & Guarded Loot Ambush
import * as THREE from "three";
import { QUALITY_PRESETS, cfg } from "./config.js";
import { LEGENDARY_WEAPONS } from "../data/roster.js";
import { SFX } from "./audio.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist2D = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);

export class CityStoryWorld {
  constructor(containerEl) {
    this.el = containerEl;
    this.active = false;
    this.phase = "FIND_NPC"; // FIND_NPC -> GO_TO_BOSS -> GUARDED_LOOT -> CLEARED
    this.chapter = null;
    this.callbacks = {};

    // Player 3D Roaming State
    this.player = { x: 0, z: 2, vx: 0, vz: 0, yaw: 0, hp: 100, maxHp: 100, atkCd: 0, atkAnim: 0, dashCd: 0, hitCd: 0, tick: 0 };
    this.minions = [];
    this.loot = null;
    this.colliders = [];
    this.tick = 0;

    // Dedicated Three.js City Scene (shares WebGL renderer via swap or lightweight overlay)
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0a18);
    this.scene.fog = new THREE.FogExp2(0x130d20, 0.0145);

    this.camera = new THREE.PerspectiveCamera(52, this.el.clientWidth / Math.max(1, this.el.clientHeight), 0.1, 220);

    this.setupLighting();
    this.buildRealisticCity();
    this.buildDynamicActors();
  }

  on(evt, fn) { this.callbacks[evt] = fn; }
  emit(evt, data) { if (this.callbacks[evt]) this.callbacks[evt](data); }

  setupLighting() {
    this.scene.add(new THREE.HemisphereLight(0xff8c5a, 0x16142a, 0.85));
    const moonSun = new THREE.DirectionalLight(0xffaa77, 1.35);
    moonSun.position.set(28, 42, -25);
    moonSun.castShadow = true;
    moonSun.shadow.mapSize.set(1024, 1024);
    moonSun.shadow.camera.left = -45; moonSun.shadow.camera.right = 45;
    moonSun.shadow.camera.top = 45; moonSun.shadow.camera.bottom = -45;
    this.scene.add(moonSun);

    // Player personal rim lantern
    this.playerLight = new THREE.PointLight(0x00eaff, 6, 14);
    this.scene.add(this.playerLight);
  }

  makeRoadTexture() {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    const g = c.getContext("2d");
    g.fillStyle = "#161722"; g.fillRect(0, 0, 512, 512);
    // Asphalt grain
    for (let i = 0; i < 900; i++) {
      g.fillStyle = i % 2 ? "#1f202d" : "#11121b";
      g.fillRect((i * 73) % 512, (i * 137) % 512, 3, 3);
    }
    // Cross-avenue road lanes
    g.fillStyle = "#262838";
    g.fillRect(216, 0, 80, 512);
    g.fillRect(0, 216, 512, 80);
    g.strokeStyle = "#ffd34d88";
    g.lineWidth = 4;
    g.setLineDash([18, 16]);
    g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke();
    g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }

  makeBuildingTexture(accentHex) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 512;
    const g = c.getContext("2d");
    g.fillStyle = "#121320"; g.fillRect(0, 0, 256, 512);
    for (let y = 18; y < 490; y += 34) {
      for (let x = 18; x < 235; x += 42) {
        const lit = ((x * 13 + y * 7) % 11) > 3;
        g.fillStyle = lit ? (y % 68 === 18 ? accentHex : "#ffe4b5") : "#080912";
        g.fillRect(x, y, 26, 18);
      }
    }
    return new THREE.CanvasTexture(c);
  }

  buildRealisticCity() {
    // Ground & wet asphalt streets
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(130, 130),
      new THREE.MeshStandardMaterial({ map: this.makeRoadTexture(), roughness: 0.32, metalness: 0.45 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Central Town Plaza Ring
    const plaza = new THREE.Mesh(
      new THREE.RingGeometry(6.5, 8.2, 32),
      new THREE.MeshBasicMaterial({ color: 0xff7b29, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 0.03;
    this.scene.add(plaza);

    // Giant Twilight Eclipse Sun on the Horizon
    const eclipse = new THREE.Mesh(new THREE.CircleGeometry(18, 40), new THREE.MeshBasicMaterial({ color: 0xff3b1f }));
    eclipse.position.set(0, 24, -85);
    const eCore = new THREE.Mesh(new THREE.CircleGeometry(15.5, 40), new THREE.MeshBasicMaterial({ color: 0x0b0714 }));
    eCore.position.set(0, 24, -84.6);
    this.scene.add(eclipse, eCore);

    // Procedural City Blocks (Leaving Open Avenues & Boss Plazas Clear)
    const texCyan = this.makeBuildingTexture("#00eaff");
    const texPink = this.makeBuildingTexture("#ff3366");
    const texGold = this.makeBuildingTexture("#ffaa33");
    const mats = [
      new THREE.MeshStandardMaterial({ map: texCyan, roughness: 0.5, metalness: 0.4 }),
      new THREE.MeshStandardMaterial({ map: texPink, roughness: 0.5, metalness: 0.4 }),
      new THREE.MeshStandardMaterial({ map: texGold, roughness: 0.5, metalness: 0.4 })
    ];

    const blocks = [
      [-22, -14, 7, 16, 7], [-22, 14, 8, 19, 7], [22, -14, 7, 18, 8], [22, 14, 8, 15, 7],
      [-44, -22, 10, 24, 9], [-44, 22, 9, 22, 10], [44, -22, 10, 26, 9], [44, 22, 9, 21, 10],
      [-14, -44, 9, 20, 8], [14, -44, 8, 24, 9], [-14, 44, 9, 22, 8], [14, 44, 8, 19, 9],
      [-46, 0, 8, 28, 10], [46, 0, 8, 25, 10]
    ];

    blocks.forEach(([x, z, w, h, d], i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats[i % mats.length]);
      b.position.set(x, h / 2, z);
      b.castShadow = true;
      b.receiveShadow = true;
      this.scene.add(b);

      // Rooftop neon trim
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.2, 0.25, d + 0.2),
        new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0x00eaff : i % 3 === 1 ? 0xff2255 : 0xffaa33 })
      );
      trim.position.set(x, h + 0.15, z);
      this.scene.add(trim);
      this.colliders.push({ x, z, hw: w / 2 + 0.8, hd: d / 2 + 0.8 });
    });

    // Streetlamps along main roads
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x262838, metalness: 0.8 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffd28a });
    for (let s = -34; s <= 34; s += 17) {
      if (Math.abs(s) < 8) continue;
      [[s, -6], [s, 6], [-6, s], [6, s]].forEach(([lx, lz]) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 5.2, 6), poleMat);
        pole.position.set(lx, 2.6, lz);
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), bulbMat);
        bulb.position.set(lx, 5.2, lz);
        this.scene.add(pole, bulb);
      });
    }
  }

  makeHumanoidMesh(bodyColor, accentColor, scale = 1) {
    const g = new THREE.Group();
    g.scale.setScalar(scale);
    const dark = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.35, metalness: 0.55 });
    const glow = new THREE.MeshBasicMaterial({ color: accentColor });

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.62, 5, 10), dark);
    torso.position.y = 1.25; torso.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), dark);
    head.position.y = 1.92; head.castShadow = true;
    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.12), glow);
    eyes.position.set(0, 1.94, 0.18);
    const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.58, 4, 8), dark);
    legL.position.set(-0.15, 0.45, 0);
    const legR = legL.clone(); legR.position.x = 0.15;
    const slashRing = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.9, 16, 1, -1.1, 2.2),
      new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    slashRing.rotation.x = -Math.PI / 2;
    slashRing.position.set(0, 1.15, 0.4);
    slashRing.visible = false;

    g.add(torso, head, eyes, legL, legR, slashRing);
    return { group: g, legL, legR, slashRing };
  }

  buildDynamicActors() {
    this.playerMesh = this.makeHumanoidMesh(0x101322, 0x00eaff, 1.0);
    this.scene.add(this.playerMesh.group);

    // Informant NPC + Floating Cyan Marker
    this.npcMesh = this.makeHumanoidMesh(0x1b2438, 0x3dff8b, 1.0);
    const npcMarker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshBasicMaterial({ color: 0x3dff8b })
    );
    npcMarker.position.y = 2.75;
    this.npcMesh.group.add(npcMarker);
    this.npcMarker = npcMarker;
    this.scene.add(this.npcMesh.group);

    // Boss Marker + Giant Vertical Crimson Waypoint Beam
    this.bossBeacon = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 1.35, 36, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff2244, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
    );
    beam.position.y = 18;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.8, 24),
      new THREE.MeshBasicMaterial({ color: 0xff2244, transparent: true, opacity: 0.8, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    this.bossBeacon.add(beam, ring);
    this.bossBeacon.visible = false;
    this.scene.add(this.bossBeacon);

    // Dropped Legendary Weapon Loot Relic + Guarded Curse Ring
    this.lootGroup = new THREE.Group();
    const relicBlade = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 1.9, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xffd34d })
    );
    relicBlade.position.y = 1.35;
    this.relicBlade = relicBlade;

    const lootBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.75, 18, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    lootBeam.position.y = 9;

    this.curseRing = new THREE.Mesh(
      new THREE.RingGeometry(2.2, 2.7, 24),
      new THREE.MeshBasicMaterial({ color: 0xff1133, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
    );
    this.curseRing.rotation.x = -Math.PI / 2;
    this.curseRing.position.y = 0.09;

    this.lootGroup.add(relicBlade, lootBeam, this.curseRing);
    this.lootGroup.visible = false;
    this.scene.add(this.lootGroup);

    this.minionGroup = new THREE.Group();
    this.scene.add(this.minionGroup);
  }

  // --- Start / Resume Chapter in Open City ---
  enterChapter(chapter, playerColor = 0x00eaff) {
    this.chapter = chapter;
    this.active = true;
    this.phase = "FIND_NPC";
    this.clearMinions();
    this.lootGroup.visible = false;
    this.bossBeacon.visible = false;

    this.player.x = 0; this.player.z = 2; this.player.hp = 100; this.player.maxHp = 100;
    this.player.atkCd = 0; this.player.dashCd = 0; this.player.hitCd = 0;
    this.playerLight.color.setHex(playerColor);

    this.npcMesh.group.position.set(chapter.npcPos[0], 0, chapter.npcPos[1]);
    this.npcMesh.group.visible = true;
    this.bossBeacon.position.set(chapter.bossPos[0], 0, chapter.bossPos[1]);

    this.emit("hudUpdate", this.getHudSnapshot());
    this.emit("toast", { text: `ROAM TOWN: FIND ${chapter.npcName.toUpperCase()}`, color: "#3dff8b" });
  }

  // Called immediately after player defeats the Chapter Boss!
  spawnGuardedLootAfterBoss() {
    this.active = true;
    this.phase = "GUARDED_LOOT";
    const [bx, bz] = this.chapter.bossPos;
    this.bossBeacon.visible = false;
    this.npcMesh.group.visible = false;

    this.player.x = bx;
    this.player.z = bz + 6.5;
    this.player.hp = 100;
    this.player.hitCd = 30;

    // Drop Legendary Weapon at Boss's defeat spot
    const wep = LEGENDARY_WEAPONS[this.chapter.rewardWeapon];
    this.relicBlade.material.color.setHex(wep?.color || 0xffd34d);
    this.loot = { x: bx, z: bz, weapon: wep };
    this.lootGroup.position.set(bx, 0, bz);
    this.lootGroup.visible = true;
    this.curseRing.material.color.setHex(0xff1133); // Red = Lethal Guarded Trap!

    // Spawn Boss's Juniors / Minions surrounding the dropped item!
    this.clearMinions();
    const count = this.chapter.minionCount || 3;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      const mx = bx + Math.cos(ang) * 3.2;
      const mz = bz + Math.sin(ang) * 3.2;
      const vis = this.makeHumanoidMesh(0x220912, 0xff2244, 0.92);
      vis.group.position.set(mx, 0, mz);
      this.minionGroup.add(vis.group);
      this.minions.push({
        x: mx, z: mz, hp: 45 + this.chapter.chapter * 4, maxHp: 45 + this.chapter.chapter * 4,
        atkCd: 30 + i * 12, hitFlash: 0, vis, dead: false
      });
    }

    SFX.domain();
    this.emit("toast", {
      text: `BOSS DEFEATED! ${count} ${this.chapter.minionName.toUpperCase()}S GUARD THE DROP — DEFEAT THEM FIRST!`,
      color: "#ff3b6b"
    });
    this.emit("hudUpdate", this.getHudSnapshot());
  }

  clearMinions() {
    while (this.minionGroup.children.length) this.minionGroup.remove(this.minionGroup.children[0]);
    this.minions = [];
  }

  talkToNPC() {
    if (this.phase !== "FIND_NPC") return;
    this.phase = "GO_TO_BOSS";
    this.bossBeacon.visible = true;
    SFX.uiClick();
    this.emit("dialogue", {
      speaker: this.chapter.npcName,
      text: this.chapter.npcLine,
      objective: `Follow the RED BEACON to defeat ${this.chapter.enemyName}!`
    });
    this.emit("hudUpdate", this.getHudSnapshot());
  }

  // Player City Attack (Strikes nearby Boss Minions!)
  triggerCityAttack(heavy = false) {
    if (this.player.atkCd > 0) return;
    this.player.atkCd = heavy ? 22 : 13;
    this.player.atkAnim = 10;
    this.playerMesh.slashRing.visible = true;
    SFX.whoosh();

    const range = heavy ? 4.2 : 3.2;
    const dmg = heavy ? 32 : 18;
    let hitAny = false;

    for (const m of this.minions) {
      if (m.dead) continue;
      if (dist2D(this.player.x, this.player.z, m.x, m.z) <= range) {
        m.hp -= dmg;
        m.hitFlash = 10;
        hitAny = true;
        // Knockback away from player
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

    if (hitAny) {
      const alive = this.minions.filter((m) => !m.dead).length;
      if (alive === 0 && this.phase === "GUARDED_LOOT") {
        this.curseRing.material.color.setHex(0x3dff8b); // Green = Safe to Pick Up!
        SFX.parry();
        this.emit("toast", { text: "ALL GUARDS DEFEATED! PICK UP THE LEGENDARY ITEM!", color: "#3dff8b" });
      }
    }
  }

  resolveCollisions(nx, nz) {
    let x = clamp(nx, -54, 54);
    let z = clamp(nz, -54, 54);
    for (const c of this.colliders) {
      if (Math.abs(x - c.x) < c.hw && Math.abs(z - c.z) < c.hd) {
        const dx = (c.hw - Math.abs(x - c.x));
        const dz = (c.hd - Math.abs(z - c.z));
        if (dx < dz) x += x < c.x ? -dx : dx;
        else z += z < c.z ? -dz : dz;
      }
    }
    return [x, z];
  }

  step(input) {
    if (!this.active || !this.chapter) return;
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

    // 360-degree Town Movement (W/S/A/D or Touch)
    let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    let mz = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    const len = Math.hypot(mx, mz);
    const spd = input.dash && p.dashCd === 0 ? 0.62 : 0.24;
    if (input.dash && p.dashCd === 0) { p.dashCd = 34; SFX.dash(); }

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

    if (input.light) this.triggerCityAttack(false);
    else if (input.heavy) this.triggerCityAttack(true);

    this.playerMesh.group.position.set(p.x, 0, p.z);
    this.playerMesh.group.rotation.y = p.yaw;
    this.playerLight.position.set(p.x, 2.6, p.z);

    // Animate NPC Marker, Boss Beacon & Dropped Relic
    this.npcMarker.rotation.y += 0.05;
    this.npcMarker.position.y = 2.75 + Math.sin(this.tick * 0.08) * 0.2;
    this.relicBlade.rotation.y += 0.06;
    this.relicBlade.position.y = 1.35 + Math.sin(this.tick * 0.1) * 0.18;

    // Phase 1: Find & Talk to Informant NPC
    if (this.phase === "FIND_NPC") {
      const dNpc = dist2D(p.x, p.z, this.chapter.npcPos[0], this.chapter.npcPos[1]);
      if (dNpc < 3.4 && (input.interact || input.light)) {
        this.talkToNPC();
      }
    }

    // Phase 2: Reach Marked Boss Location -> Launch 3D 1v1 Boss Fight!
    if (this.phase === "GO_TO_BOSS") {
      const dBoss = dist2D(p.x, p.z, this.chapter.bossPos[0], this.chapter.bossPos[1]);
      if (dBoss < 3.4) {
        this.active = false;
        this.emit("startBossDuel", this.chapter);
        return;
      }
    }

    // Phase 3: Guarded Legendary Drop + Lethal Minion Ambush!
    if (this.phase === "GUARDED_LOOT" && this.loot) {
      const aliveMinions = this.minions.filter((m) => !m.dead);

      // Minions chase & attack player!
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
          m.atkCd = 42;
          p.hitCd = 20;
          p.hp = Math.max(0, p.hp - 12);
          SFX.lightHit();
          this.emit("toast", { text: `${this.chapter.minionName.toUpperCase()} STRUCK YOU! (${p.hp} HP)`, color: "#ff3b6b" });
        }
        if (m.atkCd > 0) m.atkCd--;
        m.vis.group.position.set(m.x, 0, m.z);
      }

      // CRITICAL RULE: Trying to pick up the item BEFORE killing all juniors damages & kills you!
      const dLoot = dist2D(p.x, p.z, this.loot.x, this.loot.z);
      if (dLoot < 2.5) {
        if (aliveMinions.length > 0) {
          if (p.hitCd <= 0) {
            p.hitCd = 26;
            p.hp = Math.max(0, p.hp - 36);
            // Knock player back violently from the guarded relic!
            const pushAng = Math.atan2(p.z - this.loot.z, p.x - this.loot.x);
            p.x += Math.cos(pushAng) * 3.8;
            p.z += Math.sin(pushAng) * 3.8;
            SFX.guardBreak();
            this.emit("toast", {
              text: `GUARDED TRAP! DEFEAT ALL ${aliveMinions.length} GUARDS FIRST OR DIE! (-36 HP)`,
              color: "#ff1133"
            });
          }
        } else {
          // ALL GUARDS DEFEATED -> Safe Pickup!
          this.phase = "CLEARED";
          this.active = false;
          this.lootGroup.visible = false;
          SFX.transform();
          this.emit("lootCollected", { chapter: this.chapter, weapon: this.loot.weapon });
          return;
        }
      }

      // Player killed by Minions / Guarded Trap!
      if (p.hp <= 0) {
        this.active = false;
        SFX.ko();
        this.emit("playerKilledInCity", this.chapter);
        return;
      }
    }

    if (this.tick % 6 === 0) this.emit("hudUpdate", this.getHudSnapshot());
  }

  getHudSnapshot() {
    if (!this.chapter) return null;
    const p = this.player;
    const alive = this.minions.filter((m) => !m.dead).length;
    let targetPos = this.chapter.npcPos;
    let objText = `Find ${this.chapter.npcName} (Green Marker)`;
    let prompt = "";

    if (this.phase === "FIND_NPC") {
      if (dist2D(p.x, p.z, targetPos[0], targetPos[1]) < 3.6) prompt = "TAP STRIKE / E TO TALK";
    } else if (this.phase === "GO_TO_BOSS") {
      targetPos = this.chapter.bossPos;
      objText = `Go to Red Beacon: Defeat ${this.chapter.enemyName}`;
    } else if (this.phase === "GUARDED_LOOT") {
      targetPos = [this.loot.x, this.loot.z];
      objText = alive > 0
        ? `DEFEAT ${alive} ${this.chapter.minionName}(s) BEFORE LOOTING!`
        : `SAFE! Walk to Gold Relic to claim ${this.loot.weapon?.name || "Item"}`;
    }

    const d = Math.round(dist2D(p.x, p.z, targetPos[0], targetPos[1]));
    const dx = targetPos[0] - p.x, dz = targetPos[1] - p.z;
    const dirNS = dz < -3 ? "N" : dz > 3 ? "S" : "";
    const dirEW = dx > 3 ? "E" : dx < -3 ? "W" : "";

    return {
      hp: p.hp,
      maxHp: p.maxHp,
      guardsAlive: alive,
      distance: d,
      compass: (dirNS + dirEW) || "HERE",
      objective: objText,
      prompt
    };
  }

  render(sharedRenderer) {
    if (!this.active) return;
    const p = this.player;
    const targetCamX = p.x;
    const targetCamY = 8.5;
    const targetCamZ = p.z + 11.5;

    this.camera.position.x += (targetCamX - this.camera.position.x) * 0.12;
    this.camera.position.y += (targetCamY - this.camera.position.y) * 0.12;
    this.camera.position.z += (targetCamZ - this.camera.position.z) * 0.12;
    this.camera.lookAt(p.x, 1.3, p.z);

    sharedRenderer.render(this.scene, this.camera);
  }
}
