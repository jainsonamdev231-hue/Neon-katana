// LAYER 6: 60Hz Fixed-Timestep Combat, Reality-Bend Engine, Strict Form Locks & Secret Arts
import { CLASSES, FIGHTERS, LEGENDARY_WEAPONS, SECRET_ARTS, findFighterId } from "../data/roster.js";
import { isFormUnlocked } from "./config.js";
import { SFX } from "./audio.js";

const ARENA_HALF = 9.0;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

export const emptyInput = () => ({
  left: false, right: false, jump: false, block: false,
  light: false, heavy: false, plasma: false, super: false,
  dash: false, transform: false
});

let nextProjId = 1;

function resolveFighter(fighterId) {
  if (fighterId && FIGHTERS[fighterId]) return FIGHTERS[fighterId];
  if (fighterId && typeof findFighterId === "function") {
    const matched = FIGHTERS[findFighterId(String(fighterId))];
    if (matched) return matched;
  }
  return Object.values(FIGHTERS)[0];
}

export class CombatFighter {
  constructor(slot, homeX, fighterId, formIndex = 0, weaponId = null) {
    this.slot = slot;
    this.homeX = homeX;
    this.setLoadout(fighterId, formIndex, weaponId);
    this.reset(true);
  }

  setLoadout(fighterId, formIndex = 0, weaponId = null) {
    this.spec = resolveFighter(fighterId);
    this.cls = CLASSES[this.spec.classId] || CLASSES.brawler;
    this.formIndex = clamp(formIndex, 0, this.spec.forms.length - 1);
    this.form = this.spec.forms[this.formIndex];
    this.weapon = weaponId && LEGENDARY_WEAPONS[weaponId] ? LEGENDARY_WEAPONS[weaponId] : null;
  }

  reset(first = false) {
    this.x = this.homeX;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.maxHp = this.form.stats.hp;
    this.hp = this.maxHp;
    this.energy = first ? 35 : Math.max(35, this.energy || 35);
    this.facing = this.homeX < 0 ? 1 : -1;
    this.state = "idle";
    this.attack = null;
    this.comboStep = 0;
    this.comboQueued = false;
    this.attackFrame = 0;
    this.hitApplied = false;
    this.stun = 0;
    this.dash = 0;
    this.dashCooldown = 0;
    this.blockFrames = 0;
    this.berserkActive = false;
    this.burnTicks = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.tick = 0;
    this.inputHistory = [];
  }

  grounded() { return this.y <= 0.001; }

  recordSecretInput(action) {
    const now = performance.now();
    this.inputHistory.push({ action, at: now });
    this.inputHistory = this.inputHistory.filter((e) => now - e.at <= 1500).slice(-8);

    for (const art of SECRET_ARTS) {
      if (this.energy < art.cost || this.inputHistory.length < art.seq.length) continue;
      const tail = this.inputHistory.slice(-art.seq.length).map((e) => e.action);
      if (art.seq.every((step, idx) => step === tail[idx])) {
        this.inputHistory.length = 0;
        return art;
      }
    }
    return null;
  }

  cycleForm(sim) {
    if (this.spec.forms.length <= 1 || this.state === "ko" || this.state === "stun") return false;

    // Enforce strict unlock checks for Player 1 so locked forms cannot be accessed mid-battle
    const enforceLock = this.slot === 1;
    let next = this.formIndex;
    for (let step = 1; step <= this.spec.forms.length; step++) {
      const cand = (this.formIndex + step) % this.spec.forms.length;
      if (!enforceLock || isFormUnlocked(this.spec, cand)) {
        next = cand;
        break;
      }
    }

    if (next === this.formIndex) {
      if (enforceLock) sim.emit("callout", { text: "UNLOCK MORE FORMS IN CITY TIMELINE / DOJO!", color: "#ff5577" });
      return false;
    }

    if (next > this.formIndex && this.energy < 15) {
      sim.emit("callout", { text: "NEED 15% ENERGY TO TRANSFORM!", color: "#ff5577" });
      return false;
    }

    const hpRatio = this.hp / Math.max(1, this.maxHp);
    if (next > this.formIndex) this.energy = Math.max(0, this.energy - 15);
    this.formIndex = next;
    this.form = this.spec.forms[next];
    this.maxHp = this.form.stats.hp;
    this.hp = Math.max(1, Math.round(this.maxHp * hpRatio));
    this.state = "idle";
    this.attack = null;

    SFX.transform();
    sim.engine.spawnShockwave(this.x, 0.12, this.form.color, true);
    sim.engine.burst(this.x, this.y + 1.4, this.form.color, 28);
    sim.engine.addShake(0.30);
    sim.hitStop = 6;

    if (this.form.realityBend) {
      sim.activateRealityBend(this, 160);
      sim.emit("callout", { text: "GEAR 5 CONTROLLED · REALITY BEND!", color: "#fff4c2" });
    } else {
      sim.emit("callout", {
        text: `${this.form.name.toUpperCase()}!`,
        color: this.form.control === "uncontrolled" ? "#ff2255" : "#ffd34d"
      });
    }
    return true;
  }

  update(opponent, rawInput, sim) {
    this.tick++;
    if (this.dashCooldown > 0) this.dashCooldown--;
    if (this.comboTimer > 0 && --this.comboTimer === 0) this.combo = 0;

    if (this.burnTicks > 0 && this.tick % 20 === 0 && this.state !== "ko") {
      this.burnTicks--;
      this.hp = Math.max(1, this.hp - 2);
      sim.engine.burst(this.x, this.y + 1.3, 0xff5500, 5);
    }

    if (this.form.drain > 0 && this.state !== "ko") {
      this.energy = Math.max(0, this.energy - this.form.drain);
      if (this.form.hpBurn > 0 && this.hp > 5) this.hp = Math.max(5, this.hp - this.form.hpBurn);
      if (this.energy <= 0 && this.formIndex > 0) {
        const ratio = this.hp / Math.max(1, this.maxHp);
        this.formIndex = 0;
        this.form = this.spec.forms[0];
        this.maxHp = this.form.stats.hp;
        this.hp = Math.max(1, Math.round(this.maxHp * ratio));
        sim.emit("callout", { text: `${this.spec.name}: FORM EXHAUSTED`, color: "#ff8844" });
      }
    }

    let input = rawInput;
    this.berserkActive = false;
    if (this.form.berserkRate > 0 && this.state !== "ko" && this.state !== "stun") {
      if (this.form.control === "uncontrolled") {
        this.berserkActive = true;
        if (Math.random() < this.form.berserkRate) {
          const dir = opponent.x > this.x ? 1 : -1;
          const dist = Math.abs(opponent.x - this.x);
          input = {
            ...emptyInput(),
            left: dist > 2.2 && dir < 0,
            right: dist > 2.2 && dir > 0,
            light: dist < 3.1 && Math.random() < 0.48,
            heavy: dist < 3.6 && Math.random() < 0.28,
            dash: dist > 4.4 && Math.random() < 0.16,
            jump: dist < 2.6 && Math.random() < 0.08
          };
        } else {
          input = { ...rawInput, block: false };
        }
      } else if (this.form.control === "partial" && Math.random() < this.form.berserkRate) {
        this.berserkActive = true;
        input = { ...rawInput, light: true };
      }
    }

    for (const act of ["jump", "block", "dash", "light", "heavy", "plasma", "super"]) {
      if (input[act] && (act !== "block" || this.blockFrames === 0)) {
        const secret = this.recordSecretInput(act);
        if (secret && !["stun", "ko"].includes(this.state)) {
          this.startSecretArt(secret, sim);
          break;
        }
      }
    }

    if (["idle", "run", "jump", "block"].includes(this.state)) {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }

    this.blockFrames = this.state === "block" ? this.blockFrames + 1 : 0;

    if (input.transform && !["stun", "ko", "attack"].includes(this.state)) {
      this.cycleForm(sim);
    }

    const trappedInReality = sim.realityBendTimer > 0 && sim.realityOwner !== this;
    const speedTimeScale = trappedInReality ? 0.58 : 1.0;

    if (this.state === "ko") {
      this.vx *= 0.88;
    } else if (this.state === "stun") {
      this.stun--;
      this.vx *= 0.86;
      if (this.stun <= 0) this.state = "idle";
    } else if (this.state === "dash") {
      if (this.dash % 3 === 0) sim.engine.spawnAfterimage(this.x, this.y, this.form.color);
      if (--this.dash <= 0) { this.vx *= 0.35; this.state = "idle"; }
    } else if (this.state === "attack") {
      if (input.light && this.attack.startsWith("combo") && this.comboStep < 3 && this.attackFrame > 5) {
        this.comboQueued = true;
      }
      this.attackFrame++;
      this.vx *= 0.82;
      this.processAttack(opponent, sim);
    } else {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (input.super) this.startAttack("super", sim);
      else if (input.plasma) this.startAttack("plasma", sim);
      else if (!this.grounded() && (input.light || input.heavy)) this.startAttack("airKick", sim);
      else if (input.block && input.light && this.grounded()) this.startAttack("sweep", sim);
      else if (input.heavy) this.startAttack("heavy", sim);
      else if (input.light) { this.comboStep = 1; this.startAttack("combo1", sim); }
      else if (input.dash && this.dashCooldown === 0) {
        this.state = "dash";
        this.dash = 11;
        this.dashCooldown = 28;
        const dashBonus = this.spec.classId === "assassin" ? 1.14 : 1.0;
        this.vx = (dir || this.facing) * 0.40 * dashBonus * speedTimeScale;
        sim.engine.spawnShockwave(this.x, 0.08, this.form.color, true);
        SFX.dash();
      } else if (input.block && this.grounded()) {
        this.state = "block";
        this.vx *= 0.65;
      } else {
        const moveSpd = (this.form.stats.speed + (this.weapon?.speedBonus || 0)) * speedTimeScale;
        if (dir) { this.vx = dir * moveSpd; if (this.grounded()) this.state = "run"; }
        else { this.vx *= 0.72; if (this.grounded()) this.state = "idle"; }
        if (input.jump && this.grounded()) {
          this.vy = (this.form.stats.jump || 0.44) * (sim.realityOwner === this && sim.realityBendTimer > 0 ? 1.15 : 1.0);
          this.state = "jump";
          SFX.jump();
        }
      }
    }

    const grav = trappedInReality ? 0.011 : 0.022;
    this.vy -= grav;
    this.x += this.vx;
    this.y += this.vy;

    if (this.y <= 0) {
      this.y = 0;
      if (trappedInReality && this.vy < -0.14 && this.state !== "ko") {
        this.vy = Math.abs(this.vy) * 0.78;
        sim.engine.spawnShockwave(this.x, 0.06, 0xfff4c2, true);
        SFX.jump();
      } else {
        this.vy = 0;
        if (this.state === "jump") this.state = "idle";
      }
    }
    this.x = clamp(this.x, -ARENA_HALF, ARENA_HALF);
  }

  startSecretArt(art, sim) {
    this.energy = Math.max(0, this.energy - art.cost);
    this.state = "attack";
    this.attack = "secret";
    this.activeSecret = art;
    this.attackFrame = 0;
    this.hitApplied = false;
    sim.hitStop = 10;
    sim.engine.addShake(0.45);
    sim.engine.triggerDomain("eclipse", 100);
    sim.engine.spawnShockwave(this.x, 0.12, art.color, true);
    sim.engine.burst(this.x, this.y + 1.4, art.color, 34);
    SFX.secretArt();
    sim.emit("callout", { text: art.name, color: "#ffd34d" });
  }

  startAttack(type, sim) {
    if (["stun", "ko"].includes(this.state)) return;
    if (type === "plasma" && this.energy < (this.form.special.cost || 25)) return;
    if (type === "super" && this.energy < 100) return;

    this.state = "attack";
    this.attack = type;
    this.attackFrame = 0;
    this.hitApplied = false;
    this.comboQueued = false;

    if (type === "plasma") {
      this.energy -= this.form.special.cost || 25;
      SFX.wave();
      if (this.form.realityBend) {
        sim.activateRealityBend(this, 180);
        sim.emit("callout", { text: "REALITY BEND: RUBBER WORLD!", color: "#fff4c2" });
      }
    } else if (type === "super") {
      this.energy = 0;
      sim.hitStop = 10;
      sim.engine.addShake(0.44);
      if (this.form.realityBend) {
        sim.activateRealityBend(this, 240);
      } else {
        sim.engine.triggerDomain(this.form.ultimate.domain || "void", 150);
      }
      sim.engine.spawnShockwave(this.x, 0.12, this.form.color, true);
      sim.engine.burst(this.x, this.y + 1.4, this.form.color, 34);
      SFX.domain();
      sim.emit("callout", { text: this.form.ultimate.name.toUpperCase(), color: "#00eaff" });
    } else {
      SFX.whoosh();
    }
  }

  processAttack(opponent, sim) {
    const missingHpPct = 1 - this.hp / Math.max(1, this.maxHp);
    const rageBonus = this.form.rageScale ? 1 + missingHpPct * 0.35 : 1.0;
    const dmgMul = this.form.stats.dmg * (1 + (this.weapon?.dmgBonus || 0)) * rageBonus;
    const reachBonus = this.spec.classId === "swordsman" ? 0.35 : 0;

    if (this.attack === "plasma") {
      if (this.attackFrame === 9 && !this.hitApplied) {
        this.hitApplied = true;
        const sp = this.form.special;
        if (sp.type === "projectile") {
          sim.projectiles.push({
            id: nextProjId++,
            owner: this,
            x: this.x + this.facing * 1.1,
            y: this.y + 1.4,
            vx: this.facing * 0.37,
            dmg: sp.dmg * dmgMul,
            tag: sp.tag,
            color: this.form.color
          });
        } else {
          this.vx = this.facing * 0.42;
          sim.engine.spawnSlash(this.x, this.y, this.facing, this.form.color, 0, 1.45);
          if (this.inRange(opponent, 4.4 + reachBonus)) {
            const liftY = this.form.realityBend ? 0.38 : 0.18;
            opponent.takeDamage(sp.dmg * dmgMul, this.facing * 0.32, liftY, this, sim, true, sp.tag);
          }
        }
      }
      if (this.attackFrame >= 24) { this.state = "idle"; this.attack = null; }
      return;
    }

    const table = {
      combo1:  { s: 5,  a: 6,  t: 17, r: (this.form.normal.range || 2.7) + reachBonus, dmg: this.form.normal.dmg * dmgMul, kx: 0.14, ky: 0.06, tilt: -0.35, sc: 0.95, gb: false, tag: this.form.normal.tag },
      combo2:  { s: 5,  a: 6,  t: 18, r: (this.form.normal.range || 2.8) + reachBonus, dmg: (this.form.normal.dmg + 2) * dmgMul, kx: 0.16, ky: 0.10, tilt: 0.45, sc: 1.05, gb: false, tag: this.form.normal.tag },
      combo3:  { s: 7,  a: 7,  t: 24, r: (this.form.normal.range || 3.0) + reachBonus, dmg: (this.form.normal.dmg + 5) * dmgMul, kx: 0.34, ky: 0.24, tilt: 0.2, sc: 1.24, gb: false, tag: this.form.normal.tag },
      sweep:   { s: 6,  a: 7,  t: 22, r: 2.7 + reachBonus, dmg: 10 * dmgMul, kx: 0.22, ky: 0.26, tilt: 0.05, sc: 0.92, gb: false, tag: "taijutsu" },
      heavy:   { s: 10, a: 8,  t: 28, r: (this.form.heavy.range || 3.3) + reachBonus, dmg: this.form.heavy.dmg * dmgMul, kx: 0.36, ky: 0.24, tilt: -0.65, sc: 1.42, gb: true, tag: this.form.heavy.tag },
      airKick: { s: 4,  a: 10, t: 20, r: 2.7, dmg: 12 * dmgMul, kx: 0.22, ky: 0.12, tilt: 0.1, sc: 1.0, gb: false, tag: "taijutsu" },
      super:   { s: 10, a: 24, t: 42, r: 6.4, dmg: this.form.ultimate.dmg * dmgMul, kx: 0.48, ky: 0.34, tilt: -0.2, sc: 1.9, gb: true, tag: this.form.ultimate.tag },
      secret:  { s: 8,  a: 20, t: 36, r: 6.5, dmg: 22 * (this.activeSecret?.dmgMul || 2.2) * dmgMul, kx: 0.50, ky: 0.34, tilt: 0.1, sc: 1.95, gb: true, tag: this.activeSecret?.tag || "soul_cut" }
    };

    const sp = table[this.attack];
    if (!sp) { this.state = "idle"; this.attack = null; return; }

    if (this.attackFrame === sp.s) {
      this.vx = this.facing * (this.attack === "super" || this.attack === "secret" ? 0.45 : 0.13);
      sim.engine.spawnSlash(this.x, this.y, this.facing, this.activeSecret?.color || this.form.color, sp.tilt, sp.sc);
    }
    if ((this.attack === "super" || this.attack === "secret") && (this.attackFrame === 16 || this.attackFrame === 22)) {
      this.vx = this.facing * 0.35;
      sim.engine.spawnAfterimage(this.x, this.y, this.form.color);
      sim.engine.spawnSlash(this.x, this.y, this.facing, 0xffffff, rand(-0.8, 0.8), 1.75);
    }

    if (this.attackFrame >= sp.s && this.attackFrame <= sp.s + sp.a && !this.hitApplied) {
      if (this.inRange(opponent, sp.r)) {
        this.hitApplied = true;
        if ((this.spec.displayName || "").toLowerCase() === "imu" && this.attack === "super") {
          opponent.energy = Math.max(0, opponent.energy - 40);
        }
        opponent.takeDamage(sp.dmg, this.facing * sp.kx, sp.ky, this, sim, sp.gb, sp.tag);
      }
    }

    if (this.comboQueued && this.attackFrame >= sp.s + sp.a + 1) {
      this.comboStep++;
      this.startAttack("combo" + this.comboStep, sim);
      return;
    }

    if (this.attackFrame >= sp.t) {
      this.state = "idle";
      this.attack = null;
      this.activeSecret = null;
      this.comboStep = 0;
    }
  }

  inRange(opponent, range) {
    const dx = (opponent.x - this.x) * this.facing;
    return dx > -0.45 && dx < range && Math.abs(opponent.y - this.y) < 2.5;
  }

  takeDamage(rawDmg, kx, ky, attacker, sim, guardBreak = false, attackTag = null) {
    if (this.state === "ko" || this.state === "dash") return;

    const blocking = this.state === "block" && this.facing !== attacker.facing;
    const parryWindow = 11 + (this.cls.parryBonus || 0) + (this.weapon?.parryBonus || 0) + (this.form.futureSight || 0);
    const guardPierced = Boolean(attacker.weapon?.guardPierce) || guardBreak;

    if (blocking) {
      if (this.blockFrames <= parryWindow) {
        this.energy = clamp(this.energy + 25, 0, 100);
        attacker.state = "stun";
        attacker.stun = 34;
        attacker.vx = -Math.sign(kx) * 0.25;
        attacker.attack = null;
        sim.hitStop = 8;
        sim.slowMo = 16;
        sim.engine.addShake(0.26);
        sim.engine.spawnShockwave(this.x + this.facing * 0.5, this.y + 1.4, 0xffd34d, false);
        sim.engine.burst(this.x + this.facing * 0.5, this.y + 1.4, 0xffd34d, 22);
        SFX.parry();
        sim.emit("parry");
        sim.emit("callout", {
          text: this.form.futureSight >= 7 ? "FUTURE SIGHT PARRY!" : "PERFECT PARRY!",
          color: "#ffd34d"
        });
        return;
      }

      if (guardPierced) {
        SFX.guardBreak();
        sim.engine.spawnShockwave(this.x, this.y + 1.4, 0xff2255, false);
        sim.emit("callout", { text: "GUARD BREAK!", color: "#ff2255" });
        rawDmg *= (0.72 + (attacker.cls.gbBonus || 0));
      } else {
        this.hp = Math.max(1, this.hp - Math.max(1, Math.round(rawDmg * 0.18)));
        this.vx = kx * 0.4;
        attacker.energy = clamp(attacker.energy + 4, 0, 100);
        this.energy = clamp(this.energy + 7, 0, 100);
        sim.engine.burst(this.x + this.facing * 0.5, this.y + 1.4, 0xffdd88, 10);
        SFX.block();
        return;
      }
    }

    let dmg = rawDmg / (this.form.stats.def || 1.0);
    const hitWeakness = attackTag === this.spec.weakTo || attacker.weapon?.tag === this.spec.weakTo;
    if (hitWeakness) {
      dmg *= 1.25;
      SFX.weakness();
      sim.emit("callout", { text: "WEAKNESS EXPLOITED!", color: "#3dff8b" });
    }
    if (Math.random() < (attacker.form.stats.crit || 0.15)) dmg *= 1.2;

    if (attacker.weapon?.burnDmg && rawDmg >= 15) this.burnTicks = 4;
    if (attacker.weapon?.tag === "exhaust") this.energy = Math.max(0, this.energy - 8);

    this.hp = Math.max(0, this.hp - Math.round(dmg));
    this.vx = kx;
    this.vy = ky;
    this.state = this.hp <= 0 ? "ko" : "stun";
    this.stun = rawDmg >= 15 ? 20 : 13;
    this.attack = null;

    const eRate = (attacker.cls.energyRate || 1.0) * (1 + (attacker.weapon?.energyBonus || 0));
    attacker.energy = clamp(attacker.energy + (rawDmg >= 15 ? 15 : 9) * eRate, 0, 100);
    this.energy = clamp(this.energy + 8, 0, 100);
    attacker.combo++;
    attacker.comboTimer = 95;

    sim.hitStop = rawDmg >= 15 ? 6 : 3;
    sim.engine.addShake(rawDmg >= 15 ? 0.36 : 0.16);
    sim.emit("hit");
    sim.engine.burst(this.x, this.y + 1.45, attacker.form.color, rawDmg >= 15 ? 24 : 13);
    if (!hitWeakness) rawDmg >= 15 ? SFX.heavyHit() : SFX.lightHit();
  }
}

export class CombatSimulation {
  constructor(engine) {
    this.engine = engine;
    this.p1 = new CombatFighter(1, -4.2, findFighterId("Monkey D. Luffy"), 0, null);
    this.p2 = new CombatFighter(2, 4.2, findFighterId("Son Goku"), 0, null);
    this.projectiles = [];
    this.hitStop = 0;
    this.slowMo = 0;
    this.realityBendTimer = 0;
    this.realityOwner = null;
    this.aiClock = 0;
    this.aiMove = { left: false, right: false };
    this.listeners = {};
  }

  on(evt, fn) { this.listeners[evt] = fn; }
  emit(evt, data) { if (this.listeners[evt]) this.listeners[evt](data); }

  activateRealityBend(owner, duration = 180) {
    this.realityOwner = owner;
    this.realityBendTimer = Math.max(this.realityBendTimer, duration);
    this.engine.triggerRealityBend(duration);
  }

  resetRound(first = false, keepP1Hp = null) {
    this.p1.reset(first);
    if (keepP1Hp !== null) this.p1.hp = clamp(keepP1Hp, 1, this.p1.maxHp);
    this.p2.reset(first);
    this.projectiles.length = 0;
    this.hitStop = 0;
    this.slowMo = 0;
    this.realityBendTimer = 0;
    this.realityOwner = null;
    this.engine.clearVFX();
    this.engine.updateFighterVisual("p1", this.p1);
    this.engine.updateFighterVisual("p2", this.p2);
  }

  computeAI(difficultyMul = 1.0, isTraining = false) {
    if (isTraining) return emptyInput();
    const ai = this.p2, foe = this.p1;
    const dist = Math.abs(foe.x - ai.x);
    const dir = foe.x > ai.x ? 1 : -1;
    const inp = emptyInput();

    if (foe.state === "attack" && dist < 3.4 && Math.random() < Math.min(0.48, 0.2 * difficultyMul)) {
      inp.block = true; return inp;
    }
    if (--this.aiClock <= 0) {
      this.aiClock = Math.max(5, rand(8, 17) / difficultyMul);
      this.aiMove = { left: dist > 2.4 && dir < 0, right: dist > 2.4 && dir > 0 };
      if (dist < 1.3 && Math.random() < 0.3) this.aiMove = { left: dir > 0, right: dir < 0 };
    }
    Object.assign(inp, this.aiMove);

    const c = 0.085 * difficultyMul;
    if (ai.energy >= 100 && dist < 5.6 && Math.random() < c * 0.7) inp.super = true;
    else if (ai.energy >= 40 && ai.formIndex < ai.spec.forms.length - 1 && Math.random() < 0.008 * difficultyMul) inp.transform = true;
    else if (dist < 2.6 && Math.random() < c * 1.15) inp.light = true;
    else if (dist < 3.2 && Math.random() < c * 0.45) inp.heavy = true;
    else if (dist > 4.6 && ai.energy >= 25 && Math.random() < c * 0.26) inp.plasma = true;
    else if (dist > 5.8 && Math.random() < 0.025 * difficultyMul) inp.dash = true;
    return inp;
  }

  step(input1, input2) {
    if (this.slowMo > 0) {
      this.slowMo--;
      if (this.slowMo % 3 !== 0) return false;
    }
    if (this.hitStop > 0) {
      this.hitStop--;
      return false;
    }

    if (this.realityBendTimer > 0) {
      this.realityBendTimer--;
      if (this.realityBendTimer === 0) this.realityOwner = null;
    }

    this.p1.update(this.p2, input1, this);
    this.p2.update(this.p1, input2, this);

    const overlap = 1.25 - Math.abs(this.p1.x - this.p2.x);
    if (overlap > 0 && Math.abs(this.p1.y - this.p2.y) < 2.0) {
      const push = overlap / 2;
      if (this.p1.x <= this.p2.x) { this.p1.x -= push; this.p2.x += push; }
      else { this.p1.x += push; this.p2.x -= push; }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const s = this.projectiles[i];
      s.x += s.vx;
      const target = s.owner === this.p1 ? this.p2 : this.p1;
      const distX = Math.abs(s.x - target.x);
      const distY = Math.abs(s.y - (target.y + 1.4));

      if (target.form.realityBend && !s.reflected && distX < 1.85 && distY < 1.6 && ["block", "attack", "dash"].includes(target.state)) {
        s.reflected = true;
        s.owner = target;
        s.vx = -s.vx * 1.45;
        s.dmg *= 1.45;
        s.color = 0xfff4c2;
        this.hitStop = 5;
        this.engine.spawnShockwave(s.x, s.y, 0xfff4c2, false);
        this.engine.burst(s.x, s.y, 0xffffff, 20);
        SFX.parry();
        this.emit("callout", { text: "REALITY BEND: RUBBER REFLECT!", color: "#fff4c2" });
        continue;
      }

      if (distX < 0.95 && distY < 1.35) {
        target.takeDamage(s.dmg, Math.sign(s.vx) * 0.24, 0.12, s.owner, this, false, s.tag);
        this.projectiles.splice(i, 1);
      } else if (Math.abs(s.x) > ARENA_HALF + 2.5) {
        this.projectiles.splice(i, 1);
      }
    }

    this.engine.syncProjectiles(this.projectiles);
    this.engine.updateFighterVisual("p1", this.p1);
    this.engine.updateFighterVisual("p2", this.p2);
    return true;
  }

  packNetworkState(meta) {
    const pick = (f) => ({
      id: f.spec.id, formIndex: f.formIndex, weaponId: f.weapon?.id || null,
      x: f.x, y: f.y, hp: f.hp, maxHp: f.maxHp, energy: f.energy,
      facing: f.facing, state: f.state, attack: f.attack, attackFrame: f.attackFrame,
      tick: f.tick, combo: f.combo, berserkActive: f.berserkActive
    });
    return {
      p1: pick(this.p1),
      p2: pick(this.p2),
      shots: this.projectiles.map((s) => ({ id: s.id, x: s.x, y: s.y, vx: s.vx, color: s.color })),
      realityBendTimer: this.realityBendTimer,
      ...meta
    };
  }

  applyNetworkState(data) {
    if (!data?.p1 || !data?.p2) return;
    const syncF = (f, d) => {
      if (f.spec.id !== d.id || f.formIndex !== d.formIndex || (f.weapon?.id || null) !== d.weaponId) {
        f.setLoadout(d.id, d.formIndex, d.weaponId);
      }
      Object.assign(f, d);
    };
    syncF(this.p1, data.p1);
    syncF(this.p2, data.p2);
    if (data.realityBendTimer > 0 && this.engine.realityTimer === 0) {
      this.engine.triggerRealityBend(data.realityBendTimer);
    }
    this.engine.syncProjectiles(data.shots || []);
    this.engine.updateFighterVisual("p1", this.p1);
    this.engine.updateFighterVisual("p2", this.p2);
  }
}
