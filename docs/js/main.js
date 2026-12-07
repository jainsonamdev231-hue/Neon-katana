// LAYER 8: Main Controller — Minecraft D-Pad City, 3D Sandbox Camera, Anime-First Picker & Strict Unlocks
import {
  ARENAS, DEFAULT_P2_KEYS, cfg, profile,
  saveSettings, resetSettingsToDefault, saveProfileLocal,
  isCharUnlocked, isFormUnlocked, grantUnlocks
} from "./config.js";
import {
  ALL_CHARACTER_LIST, CLASSES, FIGHTERS, LEGENDARY_WEAPONS,
  UNIVERSES, WEAKNESS_TAGS, findFighterId, findFighterAndForm
} from "../data/roster.js";
import { SFX, stepBGM, unlockAudio } from "./audio.js";
import { net } from "./online-voice.js";
import { Engine3D } from "./engine3d.js";
import { CombatSimulation, emptyInput } from "./combat.js";
import { CityStoryWorld, TIMELINE_ARCS } from "./city-story.js";

const $ = (id) => document.getElementById(id);
const ANIME_LIST = UNIVERSES.filter((u) => u !== "ALL");
const COST_UNLOCK_CHAR = 100;
const COST_UNLOCK_FORM = 120;

export async function initGame() {
  const engine = new Engine3D($("viewport"));
  const sim = new CombatSimulation(engine);
  const city = new CityStoryWorld($("viewport"));

  window.addEventListener("resize", () => {
    const vp = $("viewport");
    city.camera.aspect = vp.clientWidth / Math.max(1, vp.clientHeight);
    city.camera.updateProjectionMatrix();
  });

  // Starter Selections (Always Unlocked Base Heroes)
  let p1Id = findFighterId("Monkey D. Luffy");
  let p1FormIdx = 0;
  let p2Id = findFighterId("Son Goku");
  let p2FormIdx = 0;
  let arenaIdx = 0;
  let equippedWeaponIdx = -1;

  let mode = "menu"; // menu | city | fight | roundEnd | over | paused | onlineHost | onlineGuest
  let gameType = "ai"; // ai | story | dojoSpar | survival | local | training | online
  let activeArc = null;
  let prevModeSettings = "menu";
  let dojoReturnMode = "menu";
  let dojoTab = "forms";
  let timelineFilter = "ALL";

  let round = 1, wins1 = 0, wins2 = 0, timer = 99, timerTicks = 0, survivalWave = 1;
  let frame = 0, lastTime = 0, acc = 0, fpsFrames = 0, fpsLast = performance.now();
  let listeningAction = null;

  // Anime-First Browser State: "anime" -> "character" OR "form"
  let browserStep = "anime";
  let browserTarget = "p1";
  let selectedAnime = null;
  let browserLimit = 60;

  const keys = new Set(), justPressed = new Set();
  const prevPadBtns = [{}, {}];
  let remoteInput = emptyInput();

  // Minecraft Cross D-Pad + City Action Touch State
  const cityPad = { up: false, down: false, left: false, right: false, dash: false, light: false, heavy: false, interact: false };

  const overlays = [
    "menu", "fighterModal", "storyModal", "dojoModal", "npcDialogue",
    "onlineModal", "accountModal", "leaderboardModal", "settingsModal", "gameOver", "pauseMenu"
  ];
  function setOverlay(id) {
    overlays.forEach((k) => $(k).classList.toggle("active", k === id));
  }

  function syncTouchLayers() {
    const inCity = mode === "city";
    const touchOn = cfg.ctrlMode !== "OFF";
    $("cityControls").classList.toggle("hidden", !(inCity && touchOn));
    $("cornerControls").classList.toggle("hidden", inCity || cfg.ctrlMode !== "CORNERS");
    $("arcadeControls").classList.toggle("hidden", inCity || cfg.ctrlMode !== "ARCADE");
  }

  function setHudMode(inCity) {
    $("hud").classList.toggle("hidden", inCity);
    $("cityHud").classList.toggle("hidden", !inCity);
    $("quickBar").classList.toggle("hidden", inCity);
    syncTouchLayers();
  }

  function refreshCamButtons() {
    $("btnCamMode").textContent = `👁 ${city.camMode}`;
    $("btnCamLock").textContent = city.camLocked ? "🔒 LOCK" : "🔓 FREE";
    $("btnCamLock").classList.toggle("locked", city.camLocked);
  }

  function showCallout(text, color = "#ffd34d") {
    const el = $("callout");
    el.textContent = text;
    el.style.color = color;
    el.classList.add("show");
    clearTimeout(showCallout.t);
    showCallout.t = setTimeout(() => el.classList.remove("show"), 1250);
  }

  function announce(text, ms = 900) {
    const el = $("announcement");
    el.textContent = text;
    el.classList.add("show");
    clearTimeout(announce.t);
    announce.t = setTimeout(() => el.classList.remove("show"), ms);
  }

  function popHitmarker() {
    const el = $("hitmarker");
    el.classList.add("pop");
    clearTimeout(popHitmarker.t);
    popHitmarker.t = setTimeout(() => el.classList.remove("pop"), 105);
  }

  function triggerParryFlash() {
    const el = $("parryFlash");
    el.classList.add("flash");
    setTimeout(() => el.classList.remove("flash"), 140);
  }

  sim.on("callout", ({ text, color }) => showCallout(text, color));
  sim.on("hit", popHitmarker);
  sim.on("parry", triggerParryFlash);

  function validateUnlockedSelection(slot = "p1") {
    const char = FIGHTERS[slot === "p1" ? p1Id : p2Id];
    const formIdx = slot === "p1" ? p1FormIdx : p2FormIdx;
    if (!isCharUnlocked(char)) {
      showCallout(`LOCKED: UNLOCK ${char.displayName.toUpperCase()} IN TIMELINE OR DOJO FIRST!`, "#ff3b6b");
      return false;
    }
    if (!isFormUnlocked(char, formIdx)) {
      showCallout(`LOCKED FORM: EARN ${char.forms[formIdx].name.toUpperCase()} IN TIMELINE / DOJO!`, "#ff3b6b");
      return false;
    }
    return true;
  }

  // --- Multi-Touch Free-Look & Pinch-to-Zoom on 3D City Viewport ---
  const vp = $("viewport");
  const camPointers = new Map();
  let lastPinchDist = 0;

  vp.addEventListener("pointerdown", (e) => {
    if (mode !== "city" || !city.active) return;
    vp.setPointerCapture(e.pointerId);
    camPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (camPointers.size === 2) {
      const pts = [...camPointers.values()];
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  });

  vp.addEventListener("pointermove", (e) => {
    if (mode !== "city" || !camPointers.has(e.pointerId)) return;
    const prev = camPointers.get(e.pointerId);
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    camPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (camPointers.size === 1) {
      city.rotateCamera(dx, dy);
    } else if (camPointers.size === 2) {
      const pts = [...camPointers.values()];
      const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist > 0) city.adjustZoom((lastPinchDist - d) * 0.04);
      lastPinchDist = d;
      refreshCamButtons();
    }
  });

  const endCamPointer = (e) => {
    camPointers.delete(e.pointerId);
    if (camPointers.size < 2) lastPinchDist = 0;
  };
  vp.addEventListener("pointerup", endCamPointer);
  vp.addEventListener("pointercancel", endCamPointer);
  vp.addEventListener("lostpointercapture", endCamPointer);

  vp.addEventListener("wheel", (e) => {
    if (mode !== "city" || !city.active) return;
    e.preventDefault();
    city.adjustZoom(Math.sign(e.deltaY) * 1.4);
    refreshCamButtons();
  }, { passive: false });

  // --- Minecraft-Style Cross D-Pad & City Action Touch Events ---
  document.querySelectorAll("[data-city-dir]").forEach((btn) => {
    const dir = btn.dataset.cityDir;
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.setPointerCapture(e.pointerId);
      btn.classList.add("pressed");
      cityPad[dir] = true;
    });
    const release = () => { btn.classList.remove("pressed"); cityPad[dir] = false; };
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("lostpointercapture", release);
  });

  document.querySelectorAll("[data-city-act]").forEach((btn) => {
    const act = btn.dataset.cityAct;
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.add("pressed");
      cityPad[act] = true;
    });
    const release = () => btn.classList.remove("pressed");
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
  });

  // --- Living 3D City Events ---
  city.on("toast", ({ text, color }) => showCallout(text, color));

  city.on("hudUpdate", (snap) => {
    if (!snap) return;
    $("cityHpFill").style.width = `${(snap.hp / Math.max(1, snap.maxHp)) * 100}%`;
    $("cityCompass").textContent = `${snap.compass} · ${snap.distance}m`;
    $("cityObjective").textContent = snap.objective;
    $("cityXpPill").textContent = `${snap.xp} XP`;
    $("cityPromptBtn").classList.toggle("hidden", !snap.prompt);
    if (snap.prompt) $("cityPromptBtn").textContent = snap.prompt;
  });

  city.on("dialogue", ({ speaker, text, objective }) => {
    $("npcSpeaker").textContent = speaker.toUpperCase();
    $("npcText").textContent = text;
    $("npcObjective").textContent = objective;
    setOverlay("npcDialogue");
  });

  city.on("openDojoTrainer", () => {
    dojoReturnMode = "city";
    openDojoModal();
  });

  city.on("startBossDuel", (arc) => {
    activeArc = arc;
    gameType = "story";
    mode = "fight";
    setHudMode(false);
    arenaIdx = arc.arena;
    engine.buildArena(arenaIdx);
    const unlockedWeps = getUnlockedWeaponList();
    const wepId = equippedWeaponIdx >= 0 ? unlockedWeps[equippedWeaponIdx] : null;
    sim.p1.setLoadout(p1Id, p1FormIdx, wepId);

    const { id: bossId, formIndex: bossFormIdx } = findFighterAndForm(arc.enemyName);
    const bossSpec = FIGHTERS[bossId];
    sim.p2.setLoadout(bossId, bossFormIdx, null);
    $("modeBadge").textContent = `BOSS · ${arc.anime.toUpperCase()}`;
    announce(`BOSS: ${bossSpec.forms[bossFormIdx].name.toUpperCase()}`, 1050);
    setTimeout(() => startMatchFlow("fight"), 950);
  });

  city.on("lootCollected", ({ arc, weapon }) => {
    mode = "over";
    setHudMode(false);
    grantUnlocks({
      chars: arc.unlockChars || [],
      forms: arc.unlockForms || [],
      weapon: weapon?.id || null,
      xp: arc.rewardXp || 120,
      arcId: arc.id
    });
    net.syncCloudSave().catch(() => {});

    const rewardSummary = [
      arc.unlockForms?.length ? `Forms: ${arc.unlockForms.slice(0, 3).join(", ")}${arc.unlockForms.length > 3 ? "..." : ""}` : "",
      arc.unlockChars?.length ? `+${arc.unlockChars.length} Characters` : "",
      weapon ? `Weapon: ${weapon.name}` : "",
      `+${arc.rewardXp || 120} Training XP`
    ].filter(Boolean).join(" · ");

    showGameOver(`${arc.anime.toUpperCase()} ARC CLEARED!`, arc.title.toUpperCase(), rewardSummary);
  });

  city.on("playerKilledInCity", (arc) => {
    mode = "over";
    setHudMode(false);
    showGameOver(
      "AMBUSHED IN CITY",
      "KILLED BY BOSS GUARDS",
      `Defeat every ${arc.minionName} BEFORE grabbing the dropped reward!`
    );
  });

  // --- ANIME-FIRST 2-TAP CHARACTER & FORM PICKER ---
  function openAnimeFirstPicker(target) {
    browserTarget = target;
    browserStep = "anime";
    selectedAnime = null;
    browserLimit = 60;
    $("fighterSearch").value = "";
    renderBrowser();
    setOverlay("fighterModal");
  }

  function openFormPicker(target) {
    const char = FIGHTERS[target === "p1" ? p1Id : p2Id];
    if (!char || char.forms.length <= 1) {
      showCallout(`${char ? char.displayName : "Fighter"} has only 1 form`, "#ffd34d");
      return;
    }
    browserTarget = target;
    browserStep = "form";
    $("fighterSearch").value = "";
    renderBrowser();
    setOverlay("fighterModal");
  }

  function renderBrowser() {
    const q = $("fighterSearch").value.trim().toLowerCase();
    const grid = $("fighterGrid");
    grid.innerHTML = "";
    $("btnLoadMoreFighters").classList.add("hidden");

    if (browserStep === "form") {
      const char = FIGHTERS[browserTarget === "p1" ? p1Id : p2Id];
      const activeIdx = browserTarget === "p1" ? p1FormIdx : p2FormIdx;
      $("fighterModalEyebrow").textContent = "SELECT TRANSFORMATION (UNLOCK MORE IN TIMELINE OR DOJO)";
      $("fighterModalTitle").textContent = `${char.displayName.toUpperCase()} — FORMS (${char.forms.length})`;
      $("btnBackToAnimes").classList.add("hidden");

      const list = char.forms
        .map((f, idx) => ({ f, idx, unlocked: isFormUnlocked(char, idx) }))
        .filter(({ f }) => !q || f.name.toLowerCase().includes(q) || f.special.name.toLowerCase().includes(q))
        .sort((a, b) => Number(b.unlocked) - Number(a.unlocked) || a.idx - b.idx);

      const unlockedCount = list.filter((x) => x.unlocked).length;
      $("fighterCount").textContent = `${unlockedCount} of ${char.forms.length} forms unlocked for ${char.displayName}`;

      for (const { f, idx, unlocked } of list) {
        const tile = document.createElement("button");
        tile.className = "fighter-tile" + (unlocked ? "" : " locked");
        if (idx === activeIdx) tile.style.borderColor = "#ffd34d";
        const badgeCls = !unlocked ? "lock" : f.control === "uncontrolled" ? "wild" : f.tier >= 3 ? "god" : "ok";
        const badgeTxt = !unlocked ? "🔒 LOCKED" : f.realityBend ? "★ REALITY BEND" : f.control === "uncontrolled" ? "⚠ UNCONTROLLED" : idx === activeIdx ? "EQUIPPED ✓" : "UNLOCKED";
        tile.innerHTML = `
          <span class="tier-pill ${badgeCls}">${badgeTxt}</span>
          <strong>${f.name}</strong>
          <span>⚡ ${f.special.name} · ★ ${f.ultimate.name}</span>
          <span>${unlocked ? `HP ${f.stats.hp} · DMG ${Math.round(f.stats.dmg * 100)}%` : "Defeat Canon Boss or Train at Dojo (120 XP)"}</span>
        `;
        tile.onclick = () => {
          if (!unlocked) {
            SFX.block();
            showCallout(`LOCKED! Beat ${char.anime} Timeline Boss or spend 120 XP in Dojo`, "#ff3b6b");
            return;
          }
          if (browserTarget === "p1") p1FormIdx = idx;
          else p2FormIdx = idx;
          SFX.uiClick();
          refreshMenuUI();
          setOverlay("menu");
        };
        grid.appendChild(tile);
      }
      return;
    }

    if (browserStep === "anime" && !q) {
      $("fighterModalEyebrow").textContent = "STEP 1: PICK AN ANIME TO SEE ONLY ITS CHARACTERS";
      $("fighterModalTitle").textContent = browserTarget === "p1" ? "CHOOSE P1 ANIME" : "CHOOSE P2 ANIME";
      $("btnBackToAnimes").classList.add("hidden");
      $("fighterCount").textContent = `${profile.unlockedChars.length} of ${ALL_CHARACTER_LIST.length} characters unlocked across ${ANIME_LIST.length} animes`;

      for (const anime of ANIME_LIST) {
        const chars = ALL_CHARACTER_LIST.filter((c) => c.anime === anime);
        const owned = chars.filter((c) => isCharUnlocked(c)).length;
        const tile = document.createElement("button");
        tile.className = "anime-tile";
        tile.innerHTML = `
          <span class="tier-pill ${owned > 1 ? "ok" : ""}">${owned} / ${chars.length} UNLOCKED</span>
          <strong>${anime.toUpperCase()}</strong>
          <span>Tap to browse ${anime} fighters</span>
        `;
        tile.onclick = () => {
          selectedAnime = anime;
          browserStep = "character";
          browserLimit = 60;
          SFX.uiClick();
          renderBrowser();
        };
        grid.appendChild(tile);
      }
      return;
    }

    $("fighterModalEyebrow").textContent = selectedAnime ? `${selectedAnime.toUpperCase()} ROSTER (UNLOCKED FIRST)` : "GLOBAL SEARCH RESULTS";
    $("fighterModalTitle").textContent = selectedAnime ? `${selectedAnime.toUpperCase()} FIGHTERS` : "SEARCH RESULTS";
    $("btnBackToAnimes").classList.remove("hidden");

    const filtered = ALL_CHARACTER_LIST.filter((c) => {
      if (selectedAnime && c.anime !== selectedAnime) return false;
      if (!q) return true;
      if (c.displayName.toLowerCase().includes(q) || c.anime.toLowerCase().includes(q)) return true;
      return c.forms.some((f) =>
        f.name.toLowerCase().includes(q) ||
        f.special.name.toLowerCase().includes(q) ||
        f.ultimate.name.toLowerCase().includes(q)
      );
    }).sort((a, b) => Number(isCharUnlocked(b)) - Number(isCharUnlocked(a)) || a.num - b.num);

    const ownedInList = filtered.filter((c) => isCharUnlocked(c)).length;
    $("fighterCount").textContent = `${ownedInList} unlocked of ${filtered.length} characters (Locked fighters cannot be used in AI or Online)`;

    for (const c of filtered.slice(0, browserLimit)) {
      const unlocked = isCharUnlocked(c);
      const unlockedForms = c.forms.filter((_, idx) => isFormUnlocked(c, idx)).length;
      const f0 = c.forms[0];
      const tile = document.createElement("button");
      tile.className = "fighter-tile" + (unlocked ? "" : " locked");
      tile.innerHTML = `
        <span class="tier-pill ${unlocked ? "ok" : "lock"}">${unlocked ? `UNLOCKED · ${unlockedForms}/${c.forms.length} FORMS` : "🔒 LOCKED"}</span>
        <strong>${c.displayName}</strong>
        <span>${c.anime} · ${CLASSES[c.classId].name}</span>
        <span>⚡ ${f0.special.name} · ★ ${f0.ultimate.name}</span>
      `;
      tile.onclick = () => {
        if (!unlocked) {
          SFX.block();
          showCallout(`LOCKED! Beat ${c.anime} Timeline or recruit ${c.displayName} in Dojo (100 XP)`, "#ff3b6b");
          return;
        }
        if (browserTarget === "p1") { p1Id = c.id; p1FormIdx = 0; }
        else { p2Id = c.id; p2FormIdx = 0; }
        SFX.uiClick();
        refreshMenuUI();
        setOverlay("menu");
      };
      grid.appendChild(tile);
    }

    $("btnLoadMoreFighters").classList.toggle("hidden", filtered.length <= browserLimit);
  }

  // --- DOJO TRAINING & XP UNLOCK MODAL ---
  function openDojoModal() {
    $("dojoSearch").value = "";
    renderDojoModal();
    setOverlay("dojoModal");
  }

  function renderDojoModal() {
    const xp = profile.trainingXp || 0;
    const p1 = FIGHTERS[p1Id];
    $("dojoXpBanner").textContent = `YOUR TRAINING XP: ${xp} XP · ACTIVE FIGHTER: ${p1.displayName.toUpperCase()}`;
    $("dojoTabForms").classList.toggle("gold-btn", dojoTab === "forms");
    $("dojoTabChars").classList.toggle("gold-btn", dojoTab === "chars");

    const q = $("dojoSearch").value.trim().toLowerCase();
    const grid = $("dojoGrid");
    grid.innerHTML = "";

    if (dojoTab === "forms") {
      const candidates = [];
      for (const c of ALL_CHARACTER_LIST) {
        if (!isCharUnlocked(c)) continue;
        c.forms.forEach((f, idx) => {
          if (idx === 0 || isFormUnlocked(c, idx)) return;
          if (q && !f.name.toLowerCase().includes(q) && !c.displayName.toLowerCase().includes(q)) return;
          candidates.push({ c, f, idx, isP1: c.id === p1Id });
        });
      }
      candidates.sort((a, b) => Number(b.isP1) - Number(a.isP1));
      $("dojoHint").textContent = candidates.length
        ? `Train to unlock locked forms (${COST_UNLOCK_FORM} XP each). Showing ${Math.min(40, candidates.length)} of ${candidates.length} locked forms.`
        : "Every form for your unlocked characters is already mastered! Switch to Recruit Fighters.";

      for (const { c, f, idx } of candidates.slice(0, 40)) {
        const canBuy = xp >= COST_UNLOCK_FORM;
        const tile = document.createElement("button");
        tile.className = "fighter-tile";
        tile.style.borderColor = canBuy ? "#3dff8b88" : "#ffffff22";
        tile.innerHTML = `
          <span class="tier-pill ${canBuy ? "ok" : "lock"}">${COST_UNLOCK_FORM} XP</span>
          <strong>${f.name}</strong>
          <span>${c.displayName} (${c.anime})</span>
          <span>⚡ ${f.special.name} · ★ ${f.ultimate.name}</span>
        `;
        tile.onclick = () => {
          if (profile.trainingXp < COST_UNLOCK_FORM) {
            SFX.block();
            showCallout(`NEED ${COST_UNLOCK_FORM} XP! TAP SPARRING MATCH TO TRAIN!`, "#ff5577");
            return;
          }
          profile.trainingXp -= COST_UNLOCK_FORM;
          grantUnlocks({ forms: [f.name] });
          if (c.id === p1Id) p1FormIdx = idx;
          SFX.transform();
          showCallout(`MASTERED: ${f.name.toUpperCase()}!`, "#3dff8b");
          net.syncCloudSave().catch(() => {});
          refreshMenuUI();
          renderDojoModal();
        };
        grid.appendChild(tile);
      }
    } else {
      const lockedChars = ALL_CHARACTER_LIST.filter((c) => {
        if (isCharUnlocked(c)) return false;
        if (!q) return true;
        return c.displayName.toLowerCase().includes(q) || c.anime.toLowerCase().includes(q);
      });
      $("dojoHint").textContent = `Recruit any locked fighter (${COST_UNLOCK_CHAR} XP each). Showing ${Math.min(48, lockedChars.length)} of ${lockedChars.length} locked fighters.`;

      for (const c of lockedChars.slice(0, 48)) {
        const canBuy = xp >= COST_UNLOCK_CHAR;
        const tile = document.createElement("button");
        tile.className = "fighter-tile";
        tile.style.borderColor = canBuy ? "#00eaff88" : "#ffffff22";
        tile.innerHTML = `
          <span class="tier-pill ${canBuy ? "ok" : "lock"}">${COST_UNLOCK_CHAR} XP</span>
          <strong>${c.displayName}</strong>
          <span>${c.anime} · ${c.forms.length} Form(s)</span>
          <span>⚡ ${c.forms[0].special.name}</span>
        `;
        tile.onclick = () => {
          if (profile.trainingXp < COST_UNLOCK_CHAR) {
            SFX.block();
            showCallout(`NEED ${COST_UNLOCK_CHAR} XP! SPAR IN DOJO TO EARN XP!`, "#ff5577");
            return;
          }
          profile.trainingXp -= COST_UNLOCK_CHAR;
          grantUnlocks({ chars: [c.displayName] });
          SFX.transform();
          showCallout(`RECRUITED: ${c.displayName.toUpperCase()}!`, "#00eaff");
          net.syncCloudSave().catch(() => {});
          refreshMenuUI();
          renderDojoModal();
        };
        grid.appendChild(tile);
      }
    }
  }

  function startDojoSparring() {
    if (!validateUnlockedSelection("p1")) return;
    gameType = "dojoSpar";
    arenaIdx = 0;
    engine.buildArena(0);
    const unlockedWeps = getUnlockedWeaponList();
    const wepId = equippedWeaponIdx >= 0 ? unlockedWeps[equippedWeaponIdx] : null;
    sim.p1.setLoadout(p1Id, p1FormIdx, wepId);

    const sparChar = ALL_CHARACTER_LIST[Math.floor(Math.random() * ALL_CHARACTER_LIST.length)];
    sim.p2.setLoadout(sparChar.id, 0, null);
    $("modeBadge").textContent = "DOJO TRAINING";
    startMatchFlow("fight");
  }

  // --- CANON TIMELINE STORY MODAL ---
  function renderTimelineModal() {
    const tabWrap = $("timelineTabs");
    const uniqueAnimes = ["ALL", ...new Set(TIMELINE_ARCS.map((a) => a.anime))];
    tabWrap.innerHTML = "";
    for (const ani of uniqueAnimes) {
      const b = document.createElement("button");
      b.className = "uni-tab" + (timelineFilter === ani ? " active" : "");
      b.textContent = ani;
      b.onclick = () => { timelineFilter = ani; renderTimelineModal(); };
      tabWrap.appendChild(b);
    }

    const listWrap = $("storyList");
    listWrap.innerHTML = "";
    const arcs = TIMELINE_ARCS.filter((a) => timelineFilter === "ALL" || a.anime === timelineFilter);

    for (const arc of arcs) {
      const cleared = profile.completedArcs.includes(arc.id);
      const unlocked = !arc.requires || profile.completedArcs.includes(arc.requires);
      const wep = arc.rewardWeapon ? LEGENDARY_WEAPONS[arc.rewardWeapon] : null;
      const card = document.createElement("div");
      card.className = "story-card" + (!unlocked ? " locked" : cleared ? " cleared" : "");
      card.innerHTML = `
        <strong>[${arc.anime}] ${arc.title} ${cleared ? "✓" : !unlocked ? "🔒" : ""}</strong>
        <p>NPC: ${arc.npcName} → Boss: <b>${arc.enemyName}</b> (+${arc.minionCount} ${arc.minionName}s)</p>
        <p style="color:#ffd34d">Unlocks: ${(arc.unlockForms || []).slice(0, 2).join(", ")}${arc.unlockForms?.length > 2 ? "..." : ""} ${wep ? `· ⚔ ${wep.name}` : ""} · +${arc.rewardXp} XP</p>
      `;
      if (unlocked) {
        const b = document.createElement("button");
        b.textContent = cleared ? "REPLAY ARC IN 3D CITY" : "ENTER 3D CITY FOR TASK";
        b.style.marginTop = "6px";
        b.onclick = () => enterLivingCity(arc);
        card.appendChild(b);
      }
      listWrap.appendChild(card);
    }
  }

  function enterLivingCity(arc = null) {
    if (!validateUnlockedSelection("p1")) return;
    unlockAudio();
    activeArc = arc;
    gameType = "story";
    mode = "city";
    setOverlay(null);
    setOnlineHudVisible(false);
    setHudMode(true);
    refreshCamButtons();
    city.enterCity(arc);
  }

  // --- Menu Pickers & Account Pill ---
  function getUnlockedWeaponList() {
    return profile.unlockedWeapons.filter((id) => Boolean(LEGENDARY_WEAPONS[id]));
  }

  function refreshMenuUI() {
    if (!isCharUnlocked(FIGHTERS[p1Id])) { p1Id = findFighterId("Monkey D. Luffy"); p1FormIdx = 0; }
    if (!isFormUnlocked(FIGHTERS[p1Id], p1FormIdx)) p1FormIdx = 0;
    if (!isCharUnlocked(FIGHTERS[p2Id])) { p2Id = findFighterId("Son Goku"); p2FormIdx = 0; }
    if (!isFormUnlocked(FIGHTERS[p2Id], p2FormIdx)) p2FormIdx = 0;

    const f1 = FIGHTERS[p1Id];
    const form1 = f1.forms[p1FormIdx] || f1.forms[0];
    const f2 = FIGHTERS[p2Id];
    const form2 = f2.forms[p2FormIdx] || f2.forms[0];
    const unlockedWeps = getUnlockedWeaponList();
    const wepId = equippedWeaponIdx >= 0 ? unlockedWeps[equippedWeaponIdx] : null;
    const wep = wepId ? LEGENDARY_WEAPONS[wepId] : null;

    const f1UnlockedCnt = f1.forms.filter((_, idx) => isFormUnlocked(f1, idx)).length;
    const f2UnlockedCnt = f2.forms.filter((_, idx) => isFormUnlocked(f2, idx)).length;

    $("pickP1").textContent = `🔍 ${f1.displayName} (${f1.anime})`;
    $("pickP1Form").textContent = `FORMS (${f1UnlockedCnt}/${f1.forms.length} UNLOCKED): ${form1.name}`;
    $("pickWeapon").textContent = wep ? `WEAPON: ${wep.name}` : `WEAPON: NONE (${unlockedWeps.length}/14)`;
    $("pickArena").textContent = ARENAS[arenaIdx].name;
    $("pickP2").textContent = `🔍 ${f2.displayName} (${f2.anime})`;
    $("pickP2Form").textContent = `FORMS (${f2UnlockedCnt}/${f2.forms.length} UNLOCKED): ${form2.name}`;

    const extra1 = form1.realityBend ? " · ★ REALITY BEND" : form1.control === "uncontrolled" ? " · ⚠ UNCONTROLLED" : "";
    $("fighterMeta").textContent = `⚡ ${form1.special.name} | ★ ${form1.ultimate.name} | Weak: ${WEAKNESS_TAGS[f1.weakTo]}${extra1}`;
    $("p2Meta").textContent = `⚡ ${form2.special.name} | ★ ${form2.ultimate.name}`;
    $("bestWave").textContent = profile.bestWave || 0;

    const loggedIn = profile.username && profile.username !== "GUEST";
    $("accountPill").textContent = loggedIn
      ? `${profile.username.toUpperCase()} · ${profile.elo} ELO · ${profile.trainingXp} XP · ${profile.unlockedChars.length} FIGHTERS`
      : `GUEST · ${profile.unlockedChars.length} FIGHTERS · ${profile.completedArcs.length}/16 ARCS · ${profile.trainingXp} XP`;

    sim.p1.setLoadout(f1.id, p1FormIdx, wepId);
    sim.p2.setLoadout(f2.id, p2FormIdx, null);
    engine.updateFighterVisual("p1", sim.p1);
    engine.updateFighterVisual("p2", sim.p2);
  }

  // --- GOAT Settings ---
  function applySettings() {
    document.documentElement.style.setProperty("--touch-alpha", cfg.touchOpacity / 100);
    document.documentElement.style.setProperty("--touch-scale", cfg.touchScale / 100);
    $("fpsCounter").classList.toggle("hidden", !cfg.showFps);

    $("setCtrlMode").textContent = cfg.ctrlMode;
    $("setQuality").textContent = cfg.quality;
    $("setDifficulty").textContent = cfg.difficulty === 0.75 ? "EASY" : cfg.difficulty === 1 ? "NORMAL" : cfg.difficulty === 1.5 ? "HARD" : "EXPERT";
    $("setSound").textContent = "SFX: " + (cfg.sound ? "ON" : "OFF");
    $("setBgm").textContent = "BGM: " + (cfg.bgm ? "ON" : "OFF");
    $("setFps").textContent = "FPS: " + (cfg.showFps ? "ON" : "OFF");
    $("setOpacity").value = cfg.touchOpacity;
    $("setScale").value = cfg.touchScale;
    $("serverUrlInput").value = cfg.serverUrl || "";

    syncTouchLayers();
    engine.applyQuality();
    renderRemapGrid();
    saveSettings();
  }

  function renderRemapGrid() {
    const labels = {
      left: "LEFT", right: "RIGHT", jump: "UP/JUMP", block: "DOWN/PARRY",
      light: "STRIKE", heavy: "HEAVY", plasma: "TECHNIQUE", super: "DOMAIN",
      dash: "DASH", transform: "FORM"
    };
    const grid = $("remapGrid");
    grid.innerHTML = "";
    for (const [act, label] of Object.entries(labels)) {
      const btn = document.createElement("button");
      btn.className = "remap-btn" + (listeningAction === act ? " listening" : "");
      btn.innerHTML = `<span>${label}</span><strong>${listeningAction === act ? "PRESS KEY..." : (cfg.p1Keys[act] || "").replace("Key", "")}</strong>`;
      btn.onclick = () => { listeningAction = act; renderRemapGrid(); };
      grid.appendChild(btn);
    }
  }

  // --- Match Flow ---
  function setOnlineHudVisible(show) {
    $("btnMic").classList.toggle("hidden", !show);
    $("btnSpeaker").classList.toggle("hidden", !show);
    $("btnChatToggle").classList.toggle("hidden", !show);
    $("voiceBanner").classList.toggle("hidden", !show);
    if (!show) $("chatDrawer").classList.add("hidden");
  }

  function startMatchFlow(targetMode) {
    unlockAudio();
    mode = targetMode;
    setHudMode(false);
    wins1 = 0; wins2 = 0; round = 1;
    setOverlay(null);
    setOnlineHudVisible(targetMode === "onlineHost" || targetMode === "onlineGuest");
    startRound(targetMode, true);
  }

  function startRound(targetMode, first = false) {
    const keepHp = gameType === "survival" && !first ? Math.round(sim.p1.hp + sim.p1.maxHp * 0.35) : null;
    sim.resetRound(first, keepHp);
    remoteInput = emptyInput();
    timer = 99; timerTicks = 0;
    mode = targetMode;

    if (mode === "onlineHost") {
      net.sendWS({ type: "MATCH_EVENT", data: { kind: "roundStart", round, wins1, wins2, first } });
    }
    const banner = gameType === "survival" ? `WAVE ${survivalWave}` : gameType === "training" ? "PRACTICE DOJO" : gameType === "dojoSpar" ? "DOJO SPARRING" : `ROUND ${round}`;
    announce(banner, 800);
    setTimeout(() => {
      if (["fight", "onlineHost", "onlineGuest"].includes(mode)) announce("FIGHT!", 650);
    }, 850);
  }

  async function endRound() {
    if (!["fight", "onlineHost"].includes(mode)) return;
    const wasHost = mode === "onlineHost";
    mode = "roundEnd";
    sim.slowMo = 45;
    SFX.ko();

    if (gameType === "dojoSpar") {
      const won = sim.p1.hp > sim.p2.hp;
      const earned = won ? 80 : 30;
      grantUnlocks({ xp: earned });
      net.syncCloudSave().catch(() => {});
      announce(won ? "TRAINING COMPLETE!" : "GOOD EFFORT!", 1200);
      setTimeout(() => {
        mode = dojoReturnMode === "city" ? "city" : "menu";
        if (dojoReturnMode === "city") {
          setHudMode(true);
          city.active = true;
        }
        refreshMenuUI();
        openDojoModal();
        showCallout(`+${earned} TRAINING XP EARNED!`, "#3dff8b");
      }, 1500);
      return;
    }

    if (gameType === "survival") {
      if (sim.p1.hp > 0) {
        announce("WAVE CLEARED!", 1300);
        grantUnlocks({ xp: 25 });
        if (survivalWave > profile.bestWave) {
          profile.bestWave = survivalWave;
          saveProfileLocal();
          net.syncCloudSave().catch(() => {});
        }
        setTimeout(() => {
          survivalWave++;
          $("modeBadge").textContent = `SURVIVAL W${survivalWave}`;
          const nextEnemy = ALL_CHARACTER_LIST[(survivalWave * 19) % ALL_CHARACTER_LIST.length];
          const formIdx = Math.min(nextEnemy.forms.length - 1, Math.floor(survivalWave / 2));
          sim.p2.setLoadout(nextEnemy.id, formIdx, null);
          engine.buildArena((survivalWave - 1) % ARENAS.length);
          startRound("fight", false);
        }, 1750);
      } else {
        announce("K.O.!", 1300);
        setTimeout(() => showGameOver("SURVIVAL ENDED", `REACHED WAVE ${survivalWave}`, `Best Wave: ${profile.bestWave} · +XP saved!`), 1800);
      }
      return;
    }

    if (sim.p1.hp > sim.p2.hp) wins1++;
    else if (sim.p2.hp > sim.p1.hp) wins2++;
    updateHUD();
    announce(sim.p1.hp === sim.p1.maxHp || sim.p2.hp === sim.p2.maxHp ? "PERFECT K.O.!" : "K.O.!", 1400);
    if (wasHost) net.sendWS({ type: "GAME_STATE", data: sim.packNetworkState({ timer, wins1, wins2, round }) });

    setTimeout(async () => {
      if (wins1 >= 2 || wins2 >= 2) {
        const p1Won = wins1 >= 2;
        if (gameType === "story" && activeArc && p1Won) {
          mode = "city";
          setHudMode(true);
          refreshCamButtons();
          city.spawnGuardedLootAfterBoss();
          return;
        }

        mode = "over";
        const winText = (p1Won ? sim.p1.spec.name : sim.p2.spec.name) + " WINS";
        if (p1Won && (gameType === "ai" || wasHost)) grantUnlocks({ xp: 35 });

        if (wasHost) {
          net.sendWS({ type: "MATCH_EVENT", data: { kind: "gameOver", winText, wins1, wins2 } });
          await net.reportMatchResult({ won: p1Won, opponent: net.opponentName, fighter: sim.p1.spec.id, mode: "online" });
        } else if (gameType === "ai" || gameType === "story") {
          await net.reportMatchResult({ won: p1Won, opponent: sim.p2.spec.name, fighter: sim.p1.spec.id, mode: gameType });
        }
        showGameOver("MATCH COMPLETE", winText, p1Won ? "+35 Training XP earned!" : "");
      } else {
        round++;
        startRound(wasHost ? "onlineHost" : "fight", false);
      }
    }, 1850);
  }

  function showGameOver(eyebrow, title, stats) {
    $("overEyebrow").textContent = eyebrow;
    $("winner").textContent = title;
    $("overStats").textContent = stats;
    setOverlay("gameOver");
    refreshMenuUI();
  }

  function updateHUD() {
    if (mode === "city") return;
    const f1 = sim.p1, f2 = sim.p2;
    $("name1").textContent = f1.spec.name;
    $("form1Label").textContent = f1.form.name;
    $("name2").textContent = f2.spec.name;
    $("form2Label").textContent = f2.form.name;

    const p1Pct = (f1.hp / Math.max(1, f1.maxHp)) * 100 + "%";
    const p2Pct = (f2.hp / Math.max(1, f2.maxHp)) * 100 + "%";
    $("hp1").style.width = p1Pct; $("hp1Trail").style.width = p1Pct;
    $("hp2").style.width = p2Pct; $("hp2Trail").style.width = p2Pct;

    $("energy1").style.width = f1.energy + "%"; $("energy1").classList.toggle("maxed", f1.energy >= 100);
    $("energy2").style.width = f2.energy + "%"; $("energy2").classList.toggle("maxed", f2.energy >= 100);
    $("rounds1").textContent = gameType === "survival" ? `W${survivalWave}` : gameType === "dojoSpar" ? "SPAR" : "◆ ".repeat(wins1) + "◇ ".repeat(2 - wins1);
    $("rounds2").textContent = gameType === "dojoSpar" ? "SPAR" : "◆ ".repeat(wins2) + "◇ ".repeat(2 - wins2);
    $("timer").textContent = gameType === "training" ? "∞" : timer;

    $("control1Badge").classList.toggle("hidden", f1.form.control === "full" && !f1.form.realityBend);
    $("control1Badge").textContent = f1.form.realityBend ? "★ REALITY BEND" : f1.form.control === "uncontrolled" ? "⚠ UNCONTROLLED" : "PARTIAL CONTROL";
    $("control2Badge").classList.toggle("hidden", f2.form.control === "full" && !f2.form.realityBend);
    $("control2Badge").textContent = f2.form.realityBend ? "★ REALITY BEND" : f2.form.control === "uncontrolled" ? "⚠ UNCONTROLLED" : "PARTIAL CONTROL";

    $("combo1").textContent = f1.combo >= 2 ? `${f1.combo} HIT!` : "";
    $("combo2").textContent = f2.combo >= 2 ? `${f2.combo} HIT!` : "";
  }

  function readInput(keyMap, padIndex) {
    const inp = {
      left: keys.has(keyMap.left), right: keys.has(keyMap.right), jump: justPressed.has(keyMap.jump),
      block: keys.has(keyMap.block), light: justPressed.has(keyMap.light), heavy: justPressed.has(keyMap.heavy),
      plasma: justPressed.has(keyMap.plasma), super: justPressed.has(keyMap.super),
      dash: justPressed.has(keyMap.dash), transform: justPressed.has(keyMap.transform)
    };
    const pad = navigator.getGamepads ? navigator.getGamepads()[padIndex] : null;
    if (pad) {
      const prev = prevPadBtns[padIndex];
      const edge = (i) => { const d = !!pad.buttons[i]?.pressed; const h = d && !prev[i]; prev[i] = d; return h; };
      if (pad.axes[0] < -0.35 || pad.buttons[14]?.pressed) inp.left = true;
      if (pad.axes[0] > 0.35 || pad.buttons[15]?.pressed) inp.right = true;
      if (pad.buttons[6]?.pressed || pad.buttons[4]?.pressed) inp.block = true;
      if (edge(0) || edge(12)) inp.jump = true;
      if (edge(2)) inp.light = true;
      if (edge(3)) inp.heavy = true;
      if (edge(1)) inp.plasma = true;
      if (edge(5)) inp.dash = true;
      if (edge(7)) inp.super = true;
      if (edge(8) || edge(9)) inp.transform = true;
    }
    return inp;
  }

  function tickSim() {
    frame++;

    if (mode === "city") {
      const modalBlocking = $("npcDialogue").classList.contains("active") || $("dojoModal").classList.contains("active") || $("storyModal").classList.contains("active");
      if (!modalBlocking) {
        const in1 = readInput(cfg.p1Keys, 0);
        city.step({
          left: in1.left || cityPad.left,
          right: in1.right || cityPad.right,
          up: keys.has(cfg.p1Keys.jump) || keys.has("ArrowUp") || cityPad.up,
          down: in1.block || keys.has("ArrowDown") || cityPad.down,
          dash: in1.dash || cityPad.dash,
          light: in1.light || cityPad.light,
          heavy: in1.heavy || cityPad.heavy,
          interact: justPressed.has("KeyE") || cityPad.interact
        });
      }
      cityPad.dash = cityPad.light = cityPad.heavy = cityPad.interact = false;
      justPressed.clear();
      return;
    }

    engine.stepEffects();
    if ((mode === "fight" || mode === "onlineHost") && frame % 16 === 0) {
      stepBGM(engine.domainTimer > 0);
    }

    if (mode === "fight" || mode === "onlineHost") {
      if (gameType === "training") {
        if (sim.p1.hp < sim.p1.maxHp && frame % 12 === 0) sim.p1.hp++;
        if (sim.p2.hp < sim.p2.maxHp && frame % 12 === 0) sim.p2.hp++;
        sim.p1.energy = Math.min(100, sim.p1.energy + 0.5);
      } else if (++timerTicks >= 60) {
        timerTicks = 0;
        timer = Math.max(0, timer - 1);
        if (timer === 0) endRound();
      }

      const in1 = readInput(cfg.p1Keys, 0);
      let in2;
      if (mode === "onlineHost") {
        in2 = { ...remoteInput };
        remoteInput.jump = remoteInput.light = remoteInput.heavy = remoteInput.plasma = remoteInput.super = remoteInput.dash = remoteInput.transform = false;
      } else if (gameType === "local") {
        in2 = readInput(DEFAULT_P2_KEYS, 1);
      } else {
        const diffScale = cfg.difficulty + (gameType === "story" ? (activeArc?.order || 1) * 0.14 : gameType === "survival" ? survivalWave * 0.1 : 0);
        in2 = sim.computeAI(diffScale, gameType === "training");
      }

      sim.step(in1, in2);

      if (mode === "onlineHost" && frame % 2 === 0) {
        net.sendWS({ type: "GAME_STATE", data: sim.packNetworkState({ timer, wins1, wins2, round }) });
      }
      if (gameType !== "training" && (sim.p1.hp <= 0 || sim.p2.hp <= 0)) endRound();
    } else if (mode === "onlineGuest") {
      net.sendWS({ type: "GAME_INPUT", data: readInput(cfg.p1Keys, 0) });
    } else if (mode === "roundEnd") {
      sim.step(emptyInput(), emptyInput());
    }

    justPressed.clear();
  }

  function loop(now) {
    requestAnimationFrame(loop);
    if (!lastTime) lastTime = now;
    acc = Math.min(acc + (now - lastTime), 100);
    lastTime = now;
    while (acc >= 1000 / 60) {
      tickSim();
      acc -= 1000 / 60;
    }

    if (mode === "city") {
      city.render(engine.renderer);
    } else {
      updateHUD();
      engine.render(sim.p1, sim.p2, sim.slowMo > 0);
    }

    fpsFrames++;
    if (now - fpsLast >= 500) {
      if (cfg.showFps) $("fpsCounter").textContent = Math.round((fpsFrames * 1000) / (now - fpsLast)) + " FPS";
      fpsFrames = 0; fpsLast = now;
    }
  }

  // --- Online Multiplayer, Chat & PUBG Mic Events ---
  function appendChat(sender, text) {
    const box = $("chatMessages");
    const div = document.createElement("div");
    div.className = "chat-msg";
    const b = document.createElement("b");
    b.textContent = `${sender}:`;
    div.appendChild(b);
    div.appendChild(document.createTextNode(" " + text));
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  net.on("roomCreated", ({ code }) => {
    $("createdRoomCode").textContent = code;
    $("onlineStatus").textContent = `Room ${code} created! Share this 4-letter code with your friend.`;
  });

  net.on("matchReady", (msg) => {
    gameType = "online";
    arenaIdx = msg.arena || 0;
    engine.buildArena(arenaIdx);
    const unlockedWeps = getUnlockedWeaponList();
    const myWep = equippedWeaponIdx >= 0 ? unlockedWeps[equippedWeaponIdx] : null;

    if (msg.role === "host") {
      sim.p1.setLoadout(p1Id, p1FormIdx, myWep);
      sim.p2.setLoadout(msg.guest.fighter, msg.guest.form, msg.guest.weapon);
      $("modeBadge").textContent = `HOST · ${msg.code}`;
      startMatchFlow("onlineHost");
    } else {
      sim.p1.setLoadout(msg.host.fighter, msg.host.form, msg.host.weapon);
      sim.p2.setLoadout(p1Id, p1FormIdx, myWep);
      $("modeBadge").textContent = `GUEST · ${msg.code}`;
      startMatchFlow("onlineGuest");
    }
    $("voiceLabel").textContent = `ROOM ${msg.code} · VS ${msg.opponent}`;
    appendChat("SYSTEM", `Connected to ${msg.opponent}. Tap 🎤 MIC to talk live!`);
  });

  net.on("gameInput", (d) => {
    remoteInput.left = !!d.left; remoteInput.right = !!d.right; remoteInput.block = !!d.block;
    if (d.jump) remoteInput.jump = true; if (d.light) remoteInput.light = true; if (d.heavy) remoteInput.heavy = true;
    if (d.plasma) remoteInput.plasma = true; if (d.super) remoteInput.super = true;
    if (d.dash) remoteInput.dash = true; if (d.transform) remoteInput.transform = true;
  });

  net.on("gameState", (data) => {
    sim.applyNetworkState(data);
    timer = data.timer; wins1 = data.wins1; wins2 = data.wins2; round = data.round;
  });

  net.on("matchEvent", (ev) => {
    if (ev.kind === "roundStart") {
      round = ev.round; wins1 = ev.wins1; wins2 = ev.wins2;
      setOverlay(null);
      startRound("onlineGuest", ev.first);
    } else if (ev.kind === "gameOver") {
      wins1 = ev.wins1; wins2 = ev.wins2; mode = "over";
      const guestWon = wins2 >= 2;
      if (guestWon) grantUnlocks({ xp: 35 });
      net.reportMatchResult({ won: guestWon, opponent: net.opponentName, fighter: sim.p2.spec.id, mode: "online" });
      showGameOver("ONLINE MATCH COMPLETE", ev.winText, guestWon ? "+35 Training XP!" : "");
    }
  });

  net.on("rematchReq", () => { if (net.role === "host") startMatchFlow("onlineHost"); });
  net.on("chat", ({ sender, text }) => {
    appendChat(sender, text);
    if ($("chatDrawer").classList.contains("hidden")) showCallout(`💬 ${sender}: ${text.slice(0, 28)}`, "#00eaff");
  });
  net.on("peerMicState", ({ active, sender }) => {
    $("voiceBanner").classList.toggle("talking", !!active);
    $("voiceLabel").textContent = active ? `🎙 ${sender || net.opponentName} MIC ON` : `VOICE CONNECTED`;
  });
  net.on("voiceConnected", () => { $("voiceLabel").textContent = "🔊 VOICE CHANNEL READY"; });
  net.on("opponentLeft", (msg) => {
    announce("OPPONENT LEFT", 1400);
    setOnlineHudVisible(false);
    setTimeout(() => { mode = "menu"; setOverlay("menu"); }, 1500);
    $("onlineStatus").textContent = msg || "Opponent disconnected.";
  });
  net.on("error", (msg) => { $("onlineStatus").textContent = msg; showCallout(msg, "#ff3b6b"); });

  // --- Keyboard & Arena Touch Wiring ---
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (listeningAction) {
      e.preventDefault(); cfg.p1Keys[listeningAction] = e.code; listeningAction = null; applySettings(); return;
    }
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    if (!keys.has(e.code)) justPressed.add(e.code);
    keys.add(e.code);
    if (e.code === "Escape" || e.code === "KeyP") togglePause();
    // City Sandbox Camera Keyboard Shortcuts (V = View, C = Lock, +/- = Zoom)
    if (mode === "city") {
      if (e.code === "KeyV") { city.cycleCameraMode(); refreshCamButtons(); }
      else if (e.code === "KeyC") { city.toggleCameraLock(); refreshCamButtons(); }
      else if (e.code === "Equal") { city.adjustZoom(-1.5); refreshCamButtons(); }
      else if (e.code === "Minus") { city.adjustZoom(1.5); refreshCamButtons(); }
    }
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));

  document.querySelectorAll("[data-control]").forEach((btn) => {
    let activeCode = null;
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault(); btn.setPointerCapture(e.pointerId);
      activeCode = cfg.p1Keys[btn.dataset.control];
      keys.add(activeCode); justPressed.add(activeCode);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => {
      btn.addEventListener(ev, () => { if (activeCode) keys.delete(activeCode); activeCode = null; });
    });
  });

  function togglePause() {
    if (mode === "fight") { mode = "paused"; setOverlay("pauseMenu"); }
    else if (mode === "paused") { mode = "fight"; setOverlay(null); }
  }

  // --- Sandbox Camera Toolbar Buttons ---
  $("btnCamMode").onclick = () => {
    const m = city.cycleCameraMode();
    refreshCamButtons();
    showCallout(`CAMERA: ${m} PERSON`, "#00eaff");
  };
  $("btnCamLock").onclick = () => {
    const locked = city.toggleCameraLock();
    refreshCamButtons();
    showCallout(locked ? "CAMERA LOCKED" : "CAMERA UNLOCKED (FREE LOOK)", "#ffd34d");
  };
  $("btnCamZoomIn").onclick = () => { city.adjustZoom(-2.0); refreshCamButtons(); };
  $("btnCamZoomOut").onclick = () => { city.adjustZoom(2.0); refreshCamButtons(); };
  $("btnCamUp").onclick = () => city.rotateCamera(0, -34);
  $("btnCamDown").onclick = () => city.rotateCamera(0, 34);
  $("btnCamReset").onclick = () => { city.resetCamera(); refreshCamButtons(); };

  // --- Main Menu & Modal Wiring ---
  $("pickP1").onclick = () => openAnimeFirstPicker("p1");
  $("pickP2").onclick = () => openAnimeFirstPicker("p2");
  $("pickP1Form").onclick = () => openFormPicker("p1");
  $("pickP2Form").onclick = () => openFormPicker("p2");
  $("btnBackToAnimes").onclick = () => { browserStep = "anime"; selectedAnime = null; $("fighterSearch").value = ""; renderBrowser(); };
  $("fighterSearch").oninput = () => { browserLimit = 60; renderBrowser(); };
  $("btnLoadMoreFighters").onclick = () => { browserLimit += 60; renderBrowser(); };
  $("closeFighterModal").onclick = () => setOverlay("menu");

  $("pickWeapon").onclick = () => {
    const list = getUnlockedWeaponList();
    if (!list.length) { showCallout("BEAT 3D CITY TIMELINE ARCS TO UNLOCK WEAPONS!", "#ffd34d"); return; }
    equippedWeaponIdx = equippedWeaponIdx >= list.length - 1 ? -1 : equippedWeaponIdx + 1;
    SFX.uiClick(); refreshMenuUI();
  };
  $("pickArena").onclick = () => { arenaIdx = (arenaIdx + 1) % ARENAS.length; engine.buildArena(arenaIdx); SFX.uiClick(); refreshMenuUI(); };

  $("openStory").onclick = () => { renderTimelineModal(); setOverlay("storyModal"); };
  $("btnCityTimeline").onclick = () => { renderTimelineModal(); setOverlay("storyModal"); };
  $("btnFreeRoamCity").onclick = () => enterLivingCity(null);
  $("closeStory").onclick = () => setOverlay(mode === "city" ? null : "menu");
  $("cityPromptBtn").onclick = () => city.interactNearbyNPC();
  $("btnNpcClose").onclick = () => setOverlay(null);
  $("btnExitCity").onclick = () => { city.active = false; mode = "menu"; setHudMode(false); setOverlay("menu"); };

  $("openDojoMenu").onclick = () => { dojoReturnMode = "menu"; openDojoModal(); };
  $("btnStoryDojo").onclick = () => { dojoReturnMode = mode === "city" ? "city" : "menu"; openDojoModal(); };
  $("btnDojoSpar").onclick = startDojoSparring;
  $("dojoTabForms").onclick = () => { dojoTab = "forms"; renderDojoModal(); };
  $("dojoTabChars").onclick = () => { dojoTab = "chars"; renderDojoModal(); };
  $("dojoSearch").oninput = renderDojoModal;
  $("closeDojo").onclick = () => setOverlay(dojoReturnMode === "city" ? null : "menu");

  $("startAI").onclick = () => {
    if (!validateUnlockedSelection("p1") || !validateUnlockedSelection("p2")) return;
    gameType = "ai"; $("modeBadge").textContent = "VS AI"; refreshMenuUI(); startMatchFlow("fight");
  };
  $("startLocal").onclick = () => {
    if (!validateUnlockedSelection("p1") || !validateUnlockedSelection("p2")) return;
    gameType = "local"; $("modeBadge").textContent = "2P LOCAL"; refreshMenuUI(); startMatchFlow("fight");
  };
  $("startTraining").onclick = () => {
    if (!validateUnlockedSelection("p1")) return;
    gameType = "training"; $("modeBadge").textContent = "PRACTICE"; refreshMenuUI(); startMatchFlow("fight");
  };
  $("startSurvival").onclick = () => {
    if (!validateUnlockedSelection("p1")) return;
    gameType = "survival"; survivalWave = 1; $("modeBadge").textContent = "SURVIVAL W1";
    refreshMenuUI(); startMatchFlow("fight");
  };

  $("openOnline").onclick = () => {
    if (!validateUnlockedSelection("p1")) return;
    setOverlay("onlineModal");
    if (cfg.serverUrl) checkServerBadge();
  };
  $("closeOnline").onclick = () => { net.leaveRoom(); setOverlay("menu"); };
  async function checkServerBadge() {
    $("serverHealth").textContent = "Checking Render server...";
    try {
      const h = await net.checkHealth();
      $("serverHealth").textContent = `ONLINE ✓ (v${h.version} · ${h.onlineClients} online · ${h.activeRooms} rooms)`;
    } catch (e) { $("serverHealth").textContent = `Offline/Unreachable: ${e.message}`; }
  }
  $("saveServerUrl").onclick = () => { net.setServerUrl($("serverUrlInput").value); checkServerBadge(); };
  $("btnCreateRoom").onclick = async () => {
    if (!validateUnlockedSelection("p1")) return;
    try {
      net.setServerUrl($("serverUrlInput").value);
      const wep = equippedWeaponIdx >= 0 ? getUnlockedWeaponList()[equippedWeaponIdx] : null;
      await net.createRoom({ fighter: p1Id, form: p1FormIdx, weapon: wep, arena: arenaIdx });
    } catch (e) { $("onlineStatus").textContent = e.message; }
  };
  $("btnJoinRoom").onclick = async () => {
    if (!validateUnlockedSelection("p1")) return;
    try {
      net.setServerUrl($("serverUrlInput").value);
      const wep = equippedWeaponIdx >= 0 ? getUnlockedWeaponList()[equippedWeaponIdx] : null;
      await net.joinRoom($("joinCodeInput").value, { fighter: p1Id, form: p1FormIdx, weapon: wep });
    } catch (e) { $("onlineStatus").textContent = e.message; }
  };

  $("btnMic").onclick = async () => {
    const live = await net.toggleMic();
    $("btnMic").textContent = live ? "🎤 LIVE" : "🎤 OFF";
    $("btnMic").classList.toggle("live", live);
  };
  $("btnSpeaker").onclick = () => {
    const on = net.toggleSpeaker();
    $("btnSpeaker").textContent = on ? "🔊 ON" : "🔇 MUTE";
  };
  $("btnChatToggle").onclick = () => $("chatDrawer").classList.toggle("hidden");
  $("btnChatClose").onclick = () => $("chatDrawer").classList.add("hidden");
  $("chatForm").onsubmit = (e) => {
    e.preventDefault();
    const txt = $("chatInput").value.trim();
    if (txt) { net.sendChat(txt); $("chatInput").value = ""; }
  };

  function refreshAccountModal() {
    const loggedIn = Boolean(net.token && profile.username !== "GUEST");
    $("authFormWrap").classList.toggle("hidden", loggedIn);
    $("profileWrap").classList.toggle("hidden", !loggedIn);
    if (loggedIn) {
      $("profileCard").innerHTML = `
        <strong>${profile.username.toUpperCase()}</strong> · <span style="color:#ffd34d">${profile.rankTitle}</span><br>
        ELO: <b>${profile.elo}</b> | Record: <b>${profile.wins}W - ${profile.losses}L</b> | Training XP: <b>${profile.trainingXp}</b><br>
        Fighters Unlocked: <b>${profile.unlockedChars.length}/${ALL_CHARACTER_LIST.length}</b> | Forms: <b>${profile.unlockedForms.length}</b> | Arcs: <b>${profile.completedArcs.length}/16</b>
      `;
    }
  }
  $("openAccount").onclick = () => { refreshAccountModal(); setOverlay("accountModal"); };
  $("closeAccount").onclick = () => setOverlay("menu");
  $("btnLogin").onclick = async () => {
    try { $("authStatus").textContent = "Logging in..."; await net.login($("authUser").value, $("authPass").value); $("authStatus").textContent = "Logged in & synced!"; refreshAccountModal(); refreshMenuUI(); }
    catch (e) { $("authStatus").textContent = e.message; }
  };
  $("btnRegister").onclick = async () => {
    try { $("authStatus").textContent = "Registering..."; await net.register($("authUser").value, $("authPass").value); $("authStatus").textContent = "Account created!"; refreshAccountModal(); refreshMenuUI(); }
    catch (e) { $("authStatus").textContent = e.message; }
  };
  $("btnCloudSync").onclick = async () => {
    try { await net.syncCloudSave(); $("authStatus").textContent = "Cloud save synced ✓"; refreshAccountModal(); }
    catch (e) { $("authStatus").textContent = e.message; }
  };
  $("btnLogout").onclick = () => { net.logout(); refreshAccountModal(); refreshMenuUI(); $("authStatus").textContent = "Logged out."; };

  async function loadLeaderboard() {
    $("leaderboardList").textContent = "Loading rankings...";
    try {
      const rows = await net.fetchLeaderboard();
      if (!rows.length) { $("leaderboardList").textContent = "No ranked fighters yet."; return; }
      $("leaderboardList").innerHTML = rows.map((r, i) => `
        <div class="lb-row">
          <strong style="color:#ffd34d">#${i + 1}</strong>
          <span><b>${r.username.toUpperCase()}</b> · ${r.rankTitle}</span>
          <span>${r.wins}W/${r.losses}L</span>
          <strong style="color:#00eaff">${r.elo} ELO</strong>
        </div>
      `).join("");
    } catch (e) { $("leaderboardList").textContent = `Connect your Render URL first (${e.message})`; }
  }
  $("openLeaderboard").onclick = () => { setOverlay("leaderboardModal"); loadLeaderboard(); };
  $("refreshLeaderboard").onclick = loadLeaderboard;
  $("closeLeaderboard").onclick = () => setOverlay("menu");

  function openSettings() { prevModeSettings = mode; if (mode === "fight") mode = "paused"; setOverlay("settingsModal"); }
  $("openSettings").onclick = openSettings;
  $("pauseSettings").onclick = openSettings;
  $("btnSettingsHud").onclick = openSettings;
  $("closeSettings").onclick = () => {
    listeningAction = null;
    if (prevModeSettings === "fight") { mode = "fight"; setOverlay(null); }
    else if (prevModeSettings === "city") { mode = "city"; setOverlay(null); }
    else if (prevModeSettings === "paused") setOverlay("pauseMenu");
    else setOverlay("menu");
  };
  $("setCtrlMode").onclick = () => { cfg.ctrlMode = cfg.ctrlMode === "CORNERS" ? "ARCADE" : cfg.ctrlMode === "ARCADE" ? "OFF" : "CORNERS"; applySettings(); };
  $("setQuality").onclick = () => { cfg.quality = cfg.quality === "ULTRA" ? "HIGH" : cfg.quality === "HIGH" ? "LITE" : "ULTRA"; applySettings(); };
  $("setDifficulty").onclick = () => { cfg.difficulty = cfg.difficulty === 1 ? 1.5 : cfg.difficulty === 1.5 ? 2 : cfg.difficulty === 2 ? 0.75 : 1; applySettings(); };
  $("setSound").onclick = () => { cfg.sound = !cfg.sound; applySettings(); if (cfg.sound) SFX.uiClick(); };
  $("setBgm").onclick = () => { cfg.bgm = !cfg.bgm; applySettings(); };
  $("setFps").onclick = () => { cfg.showFps = !cfg.showFps; applySettings(); };
  $("setOpacity").oninput = (e) => { cfg.touchOpacity = Number(e.target.value); applySettings(); };
  $("setScale").oninput = (e) => { cfg.touchScale = Number(e.target.value); applySettings(); };
  $("resetSettings").onclick = () => { resetSettingsToDefault(); listeningAction = null; applySettings(); };

  $("rematch").onclick = () => {
    if (net.role === "host") startMatchFlow("onlineHost");
    else if (net.role === "guest") { net.sendWS({ type: "REMATCH_REQ" }); showCallout("REMATCH REQUESTED", "#00eaff"); }
    else if (gameType === "story" && activeArc) enterLivingCity(activeArc);
    else startMatchFlow("fight");
  };
  $("mainMenu").onclick = () => { net.leaveRoom(); city.active = false; mode = "menu"; setHudMode(false); setOnlineHudVisible(false); setOverlay("menu"); };
  $("pauseButton").onclick = togglePause;
  $("resume").onclick = togglePause;
  $("quit").onclick = () => { net.leaveRoom(); city.active = false; mode = "menu"; setHudMode(false); setOnlineHudVisible(false); setOverlay("menu"); };
  document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "fight") togglePause(); });

  applySettings();
  refreshMenuUI();
  requestAnimationFrame(loop);
}
