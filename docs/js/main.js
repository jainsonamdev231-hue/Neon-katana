// LAYER 8: Main Controller — Grouped Character Search, 1-Tap Form Picker, 3D Open-City Story & Online Voice
import { ARENAS, DEFAULT_P2_KEYS, cfg, profile, saveSettings, resetSettingsToDefault, saveProfileLocal } from "./config.js";
import { ALL_CHARACTER_LIST, CLASSES, FIGHTERS, LEGENDARY_WEAPONS, STORY_CHAPTERS, UNIVERSES, WEAKNESS_TAGS, findFighterId, findFighterAndForm } from "../data/roster.js";
import { SFX, stepBGM, unlockAudio } from "./audio.js";
import { net } from "./online-voice.js";
import { Engine3D } from "./engine3d.js";
import { CombatSimulation, emptyInput } from "./combat.js";
import { CityStoryWorld } from "./city-story.js";

const $ = (id) => document.getElementById(id);

export async function initGame() {
  const engine = new Engine3D($("viewport"));
  const sim = new CombatSimulation(engine);
  const city = new CityStoryWorld($("viewport"));

  window.addEventListener("resize", () => {
    const vp = $("viewport");
    city.camera.aspect = vp.clientWidth / Math.max(1, vp.clientHeight);
    city.camera.updateProjectionMatrix();
  });

  // Selection & Match State
  let p1Id = findFighterId("Son Goku");
  let p1FormIdx = 0;
  let p2Id = findFighterId("Monkey D. Luffy");
  let p2FormIdx = 0;
  let arenaIdx = 0;
  let equippedWeaponIdx = -1;

  let mode = "menu"; // menu | city | fight | roundEnd | over | paused | onlineHost | onlineGuest
  let gameType = "ai"; // ai | story | survival | local | training | online
  let activeStoryChapter = null;
  let prevModeSettings = "menu";

  let round = 1, wins1 = 0, wins2 = 0, timer = 99, timerTicks = 0, survivalWave = 1;
  let frame = 0, lastTime = 0, acc = 0, fpsFrames = 0, fpsLast = performance.now();
  let listeningAction = null;

  // Browser State: "character" (unique characters only) OR "form" (all forms of selected character)
  let browserMode = "character";
  let browserTarget = "p1";
  let browserUniverse = "ALL";
  let browserLimit = 48;

  const keys = new Set(), justPressed = new Set();
  const prevPadBtns = [{}, {}];
  let remoteInput = emptyInput();

  const overlays = ["menu", "fighterModal", "storyModal", "npcDialogue", "onlineModal", "accountModal", "leaderboardModal", "settingsModal", "gameOver", "pauseMenu"];
  function setOverlay(id) {
    overlays.forEach((k) => $(k).classList.toggle("active", k === id));
  }

  function setHudMode(inCity) {
    $("hud").classList.toggle("hidden", inCity);
    $("cityHud").classList.toggle("hidden", !inCity);
  }

  function showCallout(text, color = "#ffd34d") {
    const el = $("callout");
    el.textContent = text;
    el.style.color = color;
    el.classList.add("show");
    clearTimeout(showCallout.t);
    showCallout.t = setTimeout(() => el.classList.remove("show"), 1100);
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

  // --- Open-City Storyline Events ---
  city.on("toast", ({ text, color }) => showCallout(text, color));

  city.on("hudUpdate", (snap) => {
    if (!snap) return;
    $("cityHpFill").style.width = `${(snap.hp / Math.max(1, snap.maxHp)) * 100}%`;
    $("cityCompass").textContent = `${snap.compass} · ${snap.distance}m`;
    $("cityObjective").textContent = snap.objective;
    $("cityPromptBtn").classList.toggle("hidden", !snap.prompt);
    if (snap.prompt) $("cityPromptBtn").textContent = `💬 ${snap.prompt}`;
  });

  city.on("dialogue", ({ speaker, text, objective }) => {
    $("npcSpeaker").textContent = speaker.toUpperCase();
    $("npcText").textContent = text;
    $("npcObjective").textContent = objective;
    setOverlay("npcDialogue");
  });

  city.on("startBossDuel", (ch) => {
    setHudMode(false);
    arenaIdx = ch.arena;
    engine.buildArena(arenaIdx);
    const unlockedWeps = getUnlockedWeaponList();
    const wepId = equippedWeaponIdx >= 0 ? unlockedWeps[equippedWeaponIdx] : null;
    sim.p1.setLoadout(p1Id, p1FormIdx, wepId);

    const { id: bossId, formIndex: bossFormIdx } = findFighterAndForm(ch.enemyName);
    const bossSpec = FIGHTERS[bossId];
    sim.p2.setLoadout(bossId, bossFormIdx, null);
    $("modeBadge").textContent = `BOSS CH ${ch.chapter}`;
    announce(`BOSS: ${bossSpec.forms[bossFormIdx].name.toUpperCase()}`, 1000);
    setTimeout(() => startMatchFlow("fight"), 900);
  });

  city.on("lootCollected", ({ chapter, weapon }) => {
    setHudMode(false);
    mode = "over";
    if (!profile.completedChapters.includes(String(chapter.chapter))) {
      profile.completedChapters.push(String(chapter.chapter));
    }
    if (chapter.chapter >= profile.storyChapter && chapter.chapter < STORY_CHAPTERS.length) {
      profile.storyChapter = chapter.chapter + 1;
    }
    if (weapon && !profile.unlockedWeapons.includes(weapon.id)) {
      profile.unlockedWeapons.push(weapon.id);
    }
    saveProfileLocal();
    net.syncCloudSave().catch(() => {});
    showGameOver(
      `CHAPTER ${chapter.chapter} COMPLETED!`,
      weapon ? `OBTAINED: ${weapon.name}` : "LEGENDARY RELIC CLAIMED",
      `${weapon ? weapon.perk : ""} · Chapter ${Math.min(STORY_CHAPTERS.length, chapter.chapter + 1)} unlocked!`
    );
  });

  city.on("playerKilledInCity", (ch) => {
    setHudMode(false);
    mode = "over";
    showGameOver(
      "AMBUSHED IN TOWN",
      "KILLED BY BOSS GUARDS",
      `Defeat all ${ch.minionName}s BEFORE touching the dropped Legendary Weapon!`
    );
  });

  // --- Character Search Browser (Unique Characters Only — No Separate Form Clutter) ---
  function openFighterBrowser(target) {
    browserMode = "character";
    browserTarget = target;
    browserUniverse = "ALL";
    browserLimit = 48;
    $("fighterModalTitle").textContent = target === "p1"
      ? `SEARCH P1 CHARACTER (${ALL_CHARACTER_LIST.length} CHARACTERS)`
      : `SEARCH P2 / AI CHARACTER (${ALL_CHARACTER_LIST.length} CHARACTERS)`;
    $("fighterSearch").placeholder = "Search character, anime, move (Kamehameha, Hollow Purple) or form (UI, Gear 5)...";
    $("fighterSearch").value = "";
    $("universeTabs").classList.remove("hidden");
    renderUniverseTabs();
    renderBrowserGrid();
    setOverlay("fighterModal");
  }

  // --- 1-Tap Form Selector (Opens All Forms of the Currently Chosen Character) ---
  function openFormSelector(target) {
    const char = FIGHTERS[target === "p1" ? p1Id : p2Id];
    if (!char || char.forms.length <= 1) {
      showCallout(`${char ? char.displayName : "Fighter"} has 1 form`, "#ffd34d");
      return;
    }
    browserMode = "form";
    browserTarget = target;
    $("fighterModalTitle").textContent = `${char.displayName.toUpperCase()} — CHOOSE FORM (${char.forms.length})`;
    $("fighterSearch").placeholder = `Filter ${char.displayName}'s forms (e.g., Ultra Instinct, Blue, Gear 5)...`;
    $("fighterSearch").value = "";
    $("universeTabs").classList.add("hidden");
    renderBrowserGrid();
    setOverlay("fighterModal");
  }

  function renderUniverseTabs() {
    const wrap = $("universeTabs");
    wrap.innerHTML = "";
    for (const uni of UNIVERSES) {
      const b = document.createElement("button");
      b.className = "uni-tab" + (browserUniverse === uni ? " active" : "");
      b.textContent = uni;
      b.onclick = () => { browserUniverse = uni; browserLimit = 48; renderUniverseTabs(); renderBrowserGrid(); };
      wrap.appendChild(b);
    }
  }

  function renderBrowserGrid() {
    const q = $("fighterSearch").value.trim().toLowerCase();
    const grid = $("fighterGrid");
    grid.innerHTML = "";

    if (browserMode === "form") {
      const char = FIGHTERS[browserTarget === "p1" ? p1Id : p2Id];
      const activeIdx = browserTarget === "p1" ? p1FormIdx : p2FormIdx;
      const formsWithIdx = char.forms
        .map((f, idx) => ({ f, idx }))
        .filter(({ f }) => !q || f.name.toLowerCase().includes(q) || f.special.name.toLowerCase().includes(q) || f.ultimate.name.toLowerCase().includes(q));

      $("fighterCount").textContent = `${formsWithIdx.length} of ${char.forms.length} forms for ${char.displayName} (Tap any form to equip)`;
      $("btnLoadMoreFighters").classList.add("hidden");

      for (const { f, idx } of formsWithIdx) {
        const badgeClass = f.control === "uncontrolled" ? "wild" : f.tier >= 3 ? "god" : "";
        const tag = f.realityBend ? "★ REALITY BEND" : f.control === "uncontrolled" ? "⚠ UNCONTROLLED" : idx === activeIdx ? "EQUIPPED ✓" : `FORM ${idx + 1}`;
        const tile = document.createElement("button");
        tile.className = "fighter-tile";
        if (idx === activeIdx) tile.style.borderColor = "#ffd34d";
        tile.innerHTML = `
          <span class="tier-pill ${badgeClass}">${tag}</span>
          <strong>${f.name}</strong>
          <span>⚡ ${f.special.name} · ★ ${f.ultimate.name}</span>
          <span>HP ${f.stats.hp} · DMG ${Math.round(f.stats.dmg * 100)}%</span>
        `;
        tile.onclick = () => {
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

    // CHARACTER MODE: Unique Base Characters Only (Matches name, universe, any form name, or any signature move)
    const filtered = ALL_CHARACTER_LIST.filter((c) => {
      if (browserUniverse !== "ALL" && c.anime !== browserUniverse) return false;
      if (!q) return true;
      if (c.displayName.toLowerCase().includes(q) || c.anime.toLowerCase().includes(q)) return true;
      return c.forms.some((f) =>
        f.name.toLowerCase().includes(q) ||
        f.special.name.toLowerCase().includes(q) ||
        f.ultimate.name.toLowerCase().includes(q)
      );
    });

    $("fighterCount").textContent = `Showing ${Math.min(browserLimit, filtered.length)} of ${filtered.length} characters (All 751 forms grouped inside)`;

    const slice = filtered.slice(0, browserLimit);
    for (const c of slice) {
      const f0 = c.forms[0];
      const hasReality = c.forms.some((f) => f.realityBend);
      const hasWild = c.forms.some((f) => f.control === "uncontrolled");
      const badgeClass = hasReality || c.tier >= 3 ? "god" : hasWild ? "wild" : "";
      const formLabel = c.forms.length > 1 ? `${c.forms.length} FORMS` : CLASSES[c.classId].name.toUpperCase();

      const tile = document.createElement("button");
      tile.className = "fighter-tile";
      tile.innerHTML = `
        <span class="tier-pill ${badgeClass}">#${c.num} · ${formLabel}</span>
        <strong>${c.displayName}</strong>
        <span>${c.anime}</span>
        <span>⚡ ${f0.special.name} · ★ ${f0.ultimate.name}</span>
      `;
      tile.onclick = () => {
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

  // --- Menu Pickers & Account Pill ---
  function getUnlockedWeaponList() {
    return profile.unlockedWeapons.filter((id) => Boolean(LEGENDARY_WEAPONS[id]));
  }

  function refreshMenuUI() {
    const f1 = FIGHTERS[p1Id] || ALL_CHARACTER_LIST[0];
    const form1 = f1.forms[p1FormIdx] || f1.forms[0];
    const f2 = FIGHTERS[p2Id] || ALL_CHARACTER_LIST[1];
    const form2 = f2.forms[p2FormIdx] || f2.forms[0];
    const unlockedWeps = getUnlockedWeaponList();
    const wepId = equippedWeaponIdx >= 0 ? unlockedWeps[equippedWeaponIdx] : null;
    const wep = wepId ? LEGENDARY_WEAPONS[wepId] : null;

    $("pickP1").textContent = `🔍 ${f1.displayName}`;
    $("pickP1Form").textContent = f1.forms.length > 1
      ? `FORMS (${p1FormIdx + 1}/${f1.forms.length}): ${form1.name}`
      : `FORM: ${form1.name}`;
    $("pickWeapon").textContent = wep ? `WEAPON: ${wep.name}` : `WEAPON: NONE (${unlockedWeps.length}/14 STORY)`;
    $("pickArena").textContent = ARENAS[arenaIdx].name;
    $("pickP2").textContent = `🔍 ${f2.displayName}`;
    $("pickP2Form").textContent = f2.forms.length > 1
      ? `FORMS (${p2FormIdx + 1}/${f2.forms.length}): ${form2.name}`
      : `FORM: ${form2.name}`;

    const extra1 = form1.realityBend ? " · ★ REALITY BEND" : form1.control === "uncontrolled" ? " · ⚠ UNCONTROLLED" : "";
    $("fighterMeta").textContent = `⚡ ${form1.special.name} | ★ ${form1.ultimate.name} | Weak: ${WEAKNESS_TAGS[f1.weakTo]}${extra1}`;
    $("p2Meta").textContent = `⚡ ${form2.special.name} | ★ ${form2.ultimate.name}`;
    $("bestWave").textContent = profile.bestWave || 0;

    const loggedIn = profile.username && profile.username !== "GUEST";
    $("accountPill").textContent = loggedIn
      ? `${profile.username.toUpperCase()} · ${profile.rankTitle} (${profile.elo} ELO)`
      : `GUEST · CH ${profile.storyChapter}/14 · OFFLINE SAVE`;

    sim.p1.setLoadout(f1.id, p1FormIdx, wepId);
    sim.p2.setLoadout(f2.id, p2FormIdx, null);
    engine.updateFighterVisual("p1", sim.p1);
    engine.updateFighterVisual("p2", sim.p2);
  }

  // --- GOAT Settings ---
  function applySettings() {
    document.documentElement.style.setProperty("--touch-alpha", cfg.touchOpacity / 100);
    document.documentElement.style.setProperty("--touch-scale", cfg.touchScale / 100);
    $("cornerControls").classList.toggle("hidden", cfg.ctrlMode !== "CORNERS");
    $("arcadeControls").classList.toggle("hidden", cfg.ctrlMode !== "ARCADE");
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

  // --- 3D Open-City Story Campaign ---
  function renderStoryList() {
    const wrap = $("storyList");
    wrap.innerHTML = "";
    for (const ch of STORY_CHAPTERS) {
      const unlocked = ch.chapter <= profile.storyChapter;
      const cleared = profile.completedChapters.includes(String(ch.chapter));
      const wep = LEGENDARY_WEAPONS[ch.rewardWeapon];
      const card = document.createElement("div");
      card.className = "story-card" + (!unlocked ? " locked" : cleared ? " cleared" : "");
      card.innerHTML = `
        <strong>${ch.title} ${cleared ? "✓" : !unlocked ? "🔒" : ""}</strong>
        <p>NPC: ${ch.npcName} → Boss: <b>${ch.enemyName}</b> (+${ch.minionCount} ${ch.minionName}s)</p>
        <p style="color:#ffd34d">Dropped Relic: ${wep ? wep.name : "Relic"}</p>
      `;
      if (unlocked) {
        const b = document.createElement("button");
        b.textContent = cleared ? "REPLAY IN 3D TOWN" : "ENTER 3D TOWN";
        b.style.marginTop = "6px";
        b.onclick = () => launchCityChapter(ch);
        card.appendChild(b);
      }
      wrap.appendChild(card);
    }
  }

  function launchCityChapter(ch) {
    unlockAudio();
    activeStoryChapter = ch;
    gameType = "story";
    mode = "city";
    setOverlay(null);
    setOnlineHudVisible(false);
    setHudMode(true);
    const p1Spec = FIGHTERS[p1Id] || ALL_CHARACTER_LIST[0];
    city.enterChapter(ch, p1Spec.forms[p1FormIdx]?.color || 0x00eaff);
  }

  // --- Fighting Match Flow ---
  function setOnlineHudVisible(show) {
    $("btnMic").classList.toggle("hidden", !show);
    $("btnSpeaker").classList.toggle("hidden", !show);
    $("btnChatToggle").classList.toggle("hidden", !show);
    $("voiceBanner").classList.toggle("hidden", !show);
    if (!show) $("chatDrawer").classList.add("hidden");
  }

  function startMatchFlow(targetMode) {
    unlockAudio();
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
    const banner = gameType === "survival" ? `WAVE ${survivalWave}` : gameType === "training" ? "TRAINING DOJO" : `ROUND ${round}`;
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

    if (gameType === "survival") {
      if (sim.p1.hp > 0) {
        announce("WAVE CLEARED!", 1300);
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
        setTimeout(() => showGameOver("SURVIVAL ENDED", `REACHED WAVE ${survivalWave}`, `Best Wave: ${profile.bestWave}`), 1800);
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
        if (gameType === "story" && activeStoryChapter && p1Won) {
          mode = "city";
          setHudMode(true);
          city.spawnGuardedLootAfterBoss();
          return;
        }

        mode = "over";
        const winText = (p1Won ? sim.p1.spec.name : sim.p2.spec.name) + " WINS";
        if (wasHost) {
          net.sendWS({ type: "MATCH_EVENT", data: { kind: "gameOver", winText, wins1, wins2 } });
          await net.reportMatchResult({ won: p1Won, opponent: net.opponentName, fighter: sim.p1.spec.id, mode: "online" });
        } else if (gameType === "ai" || gameType === "story") {
          await net.reportMatchResult({ won: p1Won, opponent: sim.p2.spec.name, fighter: sim.p1.spec.id, mode: gameType });
        }
        showGameOver("MATCH COMPLETE", winText, "");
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
    $("rounds1").textContent = gameType === "survival" ? `W${survivalWave}` : "◆ ".repeat(wins1) + "◇ ".repeat(2 - wins1);
    $("rounds2").textContent = "◆ ".repeat(wins2) + "◇ ".repeat(2 - wins2);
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
      if (!$("npcDialogue").classList.contains("active")) {
        const in1 = readInput(cfg.p1Keys, 0);
        city.step({
          left: in1.left, right: in1.right,
          up: keys.has(cfg.p1Keys.jump), down: in1.block,
          dash: in1.dash, light: in1.light, heavy: in1.heavy,
          interact: justPressed.has("KeyE")
        });
      }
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
        const diffScale = cfg.difficulty + (gameType === "story" ? (activeStoryChapter?.chapter || 1) * 0.08 : gameType === "survival" ? survivalWave * 0.1 : 0);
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
      net.reportMatchResult({ won: wins2 >= 2, opponent: net.opponentName, fighter: sim.p2.spec.id, mode: "online" });
      showGameOver("ONLINE MATCH COMPLETE", ev.winText, "");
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

  // --- Keyboard & Touch Wiring ---
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (listeningAction) {
      e.preventDefault(); cfg.p1Keys[listeningAction] = e.code; listeningAction = null; applySettings(); return;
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

  // --- Button Wiring ---
  $("pickP1").onclick = () => openFighterBrowser("p1");
  $("pickP2").onclick = () => openFighterBrowser("p2");
  $("pickP1Form").onclick = () => openFormSelector("p1");
  $("pickP2Form").onclick = () => openFormSelector("p2");
  $("fighterSearch").oninput = () => { browserLimit = 48; renderBrowserGrid(); };
  $("btnLoadMoreFighters").onclick = () => { browserLimit += 48; renderBrowserGrid(); };
  $("closeFighterModal").onclick = () => setOverlay("menu");

  $("pickWeapon").onclick = () => {
    const list = getUnlockedWeaponList();
    if (!list.length) { showCallout("BEAT 3D CITY STORY CHAPTERS TO UNLOCK WEAPONS!", "#ffd34d"); return; }
    equippedWeaponIdx = equippedWeaponIdx >= list.length - 1 ? -1 : equippedWeaponIdx + 1;
    SFX.uiClick(); refreshMenuUI();
  };
  $("pickArena").onclick = () => { arenaIdx = (arenaIdx + 1) % ARENAS.length; engine.buildArena(arenaIdx); SFX.uiClick(); refreshMenuUI(); };

  $("openStory").onclick = () => { renderStoryList(); setOverlay("storyModal"); };
  $("closeStory").onclick = () => setOverlay("menu");
  $("cityPromptBtn").onclick = () => city.talkToNPC();
  $("btnNpcClose").onclick = () => setOverlay(null);
  $("btnExitCity").onclick = () => { city.active = false; setHudMode(false); mode = "menu"; setOverlay("menu"); };

  $("startAI").onclick = () => { gameType = "ai"; $("modeBadge").textContent = "VS AI"; refreshMenuUI(); startMatchFlow("fight"); };
  $("startLocal").onclick = () => { gameType = "local"; $("modeBadge").textContent = "2P LOCAL"; refreshMenuUI(); startMatchFlow("fight"); };
  $("startTraining").onclick = () => { gameType = "training"; $("modeBadge").textContent = "TRAINING"; refreshMenuUI(); startMatchFlow("fight"); };
  $("startSurvival").onclick = () => {
    gameType = "survival"; survivalWave = 1; $("modeBadge").textContent = "SURVIVAL W1";
    refreshMenuUI(); startMatchFlow("fight");
  };

  // Online, Mic, Chat, Account, Leaderboard
  $("openOnline").onclick = () => { setOverlay("onlineModal"); if (cfg.serverUrl) checkServerBadge(); };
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
    try {
      net.setServerUrl($("serverUrlInput").value);
      const wep = equippedWeaponIdx >= 0 ? getUnlockedWeaponList()[equippedWeaponIdx] : null;
      await net.createRoom({ fighter: p1Id, form: p1FormIdx, weapon: wep, arena: arenaIdx });
    } catch (e) { $("onlineStatus").textContent = e.message; }
  };
  $("btnJoinRoom").onclick = async () => {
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
        ELO: <b>${profile.elo}</b> | Record: <b>${profile.wins}W - ${profile.losses}L</b><br>
        Story Chapter: <b>${profile.storyChapter}/14</b> | Legendary Weapons: <b>${profile.unlockedWeapons.length}/14</b>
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

  // GOAT Settings & Pause / Game Over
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
    else if (gameType === "story" && activeStoryChapter) launchCityChapter(activeStoryChapter);
    else startMatchFlow("fight");
  };
  $("mainMenu").onclick = () => { net.leaveRoom(); city.active = false; setHudMode(false); setOnlineHudVisible(false); mode = "menu"; setOverlay("menu"); };
  $("pauseButton").onclick = togglePause;
  $("resume").onclick = togglePause;
  $("quit").onclick = () => { net.leaveRoom(); city.active = false; setHudMode(false); setOnlineHudVisible(false); mode = "menu"; setOverlay("menu"); };
  document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "fight") togglePause(); });

  applySettings();
  refreshMenuUI();
  requestAnimationFrame(loop);
}
