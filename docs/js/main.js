// LAYER 7: Main Application Controller, Story Campaign, Online Lobby, Voice Mic UI & 60Hz Loop
import { ARENAS, DEFAULT_P2_KEYS, cfg, profile, saveSettings, resetSettingsToDefault, saveProfileLocal } from "./config.js";
import { CLASSES, FIGHTERS, LEGENDARY_WEAPONS, STORY_CHAPTERS, WEAKNESS_TAGS } from "../data/roster.js";
import { SFX, stepBGM, unlockAudio } from "./audio.js";
import { net } from "./online-voice.js";
import { Engine3D } from "./engine3d.js";
import { CombatSimulation, emptyInput } from "./combat.js";

const $ = (id) => document.getElementById(id);
const FIGHTER_IDS = Object.keys(FIGHTERS);

export async function initGame() {
  const engine = new Engine3D($("viewport"));
  const sim = new CombatSimulation(engine);

  // Selection & Match State
  let p1Idx = 0, p1FormIdx = 0, p2Idx = 2, p2FormIdx = 0, arenaIdx = 0;
  let equippedWeaponIdx = -1; // -1 = None
  let mode = "menu";          // menu | fight | roundEnd | over | paused | onlineHost | onlineGuest
  let gameType = "ai";        // ai | story | survival | local | training | online
  let activeStoryChapter = null;
  let prevModeSettings = "menu";

  let round = 1, wins1 = 0, wins2 = 0, timer = 99, timerTicks = 0, survivalWave = 1;
  let frame = 0, lastTime = 0, acc = 0, fpsFrames = 0, fpsLast = performance.now();
  let listeningAction = null;

  const keys = new Set(), justPressed = new Set();
  const prevPadBtns = [{}, {}];
  let remoteInput = emptyInput();

  // --- UI Helpers ---
  const overlays = ["menu", "storyModal", "onlineModal", "accountModal", "leaderboardModal", "settingsModal", "gameOver", "pauseMenu"];
  function setOverlay(id) {
    overlays.forEach((k) => $(k).classList.toggle("active", k === id));
  }

  function showCallout(text, color = "#ffd34d") {
    const el = $("callout");
    el.textContent = text;
    el.style.color = color;
    el.classList.add("show");
    clearTimeout(showCallout.t);
    showCallout.t = setTimeout(() => el.classList.remove("show"), 900);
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

  // --- Menu Pickers & Account Pill ---
  function getUnlockedWeaponList() {
    return profile.unlockedWeapons.filter((id) => Boolean(LEGENDARY_WEAPONS[id]));
  }

  function refreshMenuUI() {
    const f1 = FIGHTERS[FIGHTER_IDS[p1Idx]];
    const form1 = f1.forms[p1FormIdx] || f1.forms[0];
    const f2 = FIGHTERS[FIGHTER_IDS[p2Idx]];
    const form2 = f2.forms[p2FormIdx] || f2.forms[0];
    const unlockedWeps = getUnlockedWeaponList();
    const wepId = equippedWeaponIdx >= 0 ? unlockedWeps[equippedWeaponIdx] : null;
    const wep = wepId ? LEGENDARY_WEAPONS[wepId] : null;

    $("pickP1").textContent = `${f1.name} (${f1.anime})`;
    $("pickP1Form").textContent = `FORM: ${form1.name}`;
    $("pickWeapon").textContent = wep ? `WEAPON: ${wep.name}` : `WEAPON: NONE (${unlockedWeps.length}/12 UNLOCKED)`;
    $("pickArena").textContent = ARENAS[arenaIdx].name;
    $("pickP2").textContent = `${f2.name} (${f2.anime})`;
    $("pickP2Form").textContent = `FORM: ${form2.name}`;

    const cls1 = CLASSES[f1.classId];
    $("fighterMeta").textContent = `Class: ${cls1.name} · Weak: ${WEAKNESS_TAGS[f1.weakTo]} · ${form1.control === "uncontrolled" ? "⚠ UNCONTROLLED" : "CONTROLLED"}`;
    $("p2Meta").textContent = `Weak: ${WEAKNESS_TAGS[f2.weakTo]} · Ultimate: ${form2.ultimate.name}`;
    $("bestWave").textContent = profile.bestWave || 0;

    const loggedIn = profile.username && profile.username !== "GUEST";
    $("accountPill").textContent = loggedIn
      ? `${profile.username.toUpperCase()} · ${profile.rankTitle} (${profile.elo} ELO)`
      : `GUEST · CH ${profile.storyChapter}/10 · OFFLINE SAVE`;

    sim.p1.setLoadout(f1.id, p1FormIdx, wepId);
    sim.p2.setLoadout(f2.id, p2FormIdx, null);
    engine.updateFighterVisual("p1", sim.p1);
    engine.updateFighterVisual("p2", sim.p2);
  }

  // --- GOAT Settings Application ---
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
      left: "LEFT", right: "RIGHT", jump: "JUMP", block: "PARRY/BLK",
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

  // --- Story Mode Modal ---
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
        <p>${ch.lore}</p>
        <p style="color:#ffd34d">Reward: ${wep ? wep.name : "Relic"} ${ch.unlockForm ? "+ Mastered Form" : ""}</p>
      `;
      if (unlocked) {
        const b = document.createElement("button");
        b.textContent = cleared ? "REPLAY CHAPTER" : "START BATTLE";
        b.style.marginTop = "6px";
        b.onclick = () => startStoryChapter(ch);
        card.appendChild(b);
      }
      wrap.appendChild(card);
    }
  }

  function startStoryChapter(ch) {
    activeStoryChapter = ch;
    gameType = "story";
    arenaIdx = ch.arena;
    engine.buildArena(arenaIdx);
    const unlockedWeps = getUnlockedWeaponList();
    const wepId = equippedWeaponIdx >= 0 ? unlockedWeps[equippedWeaponIdx] : null;
    sim.p1.setLoadout(FIGHTER_IDS[p1Idx], p1FormIdx, wepId);
    sim.p2.setLoadout(ch.enemy, ch.enemyForm, null);
    $("modeBadge").textContent = `STORY CH ${ch.chapter}`;
    startMatchFlow("fight");
  }

  // --- Match Lifecycle ---
  function setOnlineHudVisible(show) {
    $("btnMic").classList.toggle("hidden", !show);
    $("btnSpeaker").classList.toggle("hidden", !show);
    $("btnChatToggle").classList.toggle("hidden", !show);
    $("voiceBanner").classList.toggle("hidden", !show);
    if (!show) $("chatDrawer").classList.add("hidden");
  }

  function startMatchFlow(targetMode) {
    unlockAudio();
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
          const nextEnemy = FIGHTER_IDS[(p1Idx + survivalWave) % FIGHTER_IDS.length];
          const eSpec = FIGHTERS[nextEnemy];
          sim.p2.setLoadout(nextEnemy, Math.min(eSpec.forms.length - 1, Math.floor(survivalWave / 2)), null);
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
        mode = "over";
        const p1Won = wins1 >= 2;
        const winText = (p1Won ? sim.p1.spec.name : sim.p2.spec.name) + " WINS";
        let statsNote = "";

        // Story Chapter Unlocks (Legendary Weapons & Mastered Forms)
        if (gameType === "story" && activeStoryChapter && p1Won) {
          const ch = activeStoryChapter;
          if (!profile.completedChapters.includes(String(ch.chapter))) {
            profile.completedChapters.push(String(ch.chapter));
          }
          if (ch.chapter >= profile.storyChapter && ch.chapter < STORY_CHAPTERS.length) {
            profile.storyChapter = ch.chapter + 1;
          }
          if (ch.rewardWeapon && !profile.unlockedWeapons.includes(ch.rewardWeapon)) {
            profile.unlockedWeapons.push(ch.rewardWeapon);
          }
          if (ch.unlockForm && !profile.masteredForms.includes(ch.unlockForm)) {
            profile.masteredForms.push(ch.unlockForm);
          }
          saveProfileLocal();
          net.syncCloudSave().catch(() => {});
          const wep = LEGENDARY_WEAPONS[ch.rewardWeapon];
          statsNote = `UNLOCKED LEGENDARY WEAPON: ${wep ? wep.name : "Relic"}!`;
        }

        if (wasHost) {
          net.sendWS({ type: "MATCH_EVENT", data: { kind: "gameOver", winText, wins1, wins2 } });
          await net.reportMatchResult({ won: p1Won, opponent: net.opponentName, fighter: sim.p1.spec.id, mode: "online" });
        } else if (gameType === "ai" || gameType === "story") {
          await net.reportMatchResult({ won: p1Won, opponent: sim.p2.spec.name, fighter: sim.p1.spec.id, mode: gameType });
        }

        showGameOver(p1Won && gameType === "story" ? "CHAPTER CLEARED!" : "MATCH COMPLETE", winText, statsNote);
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

  // --- HUD Sync ---
  function updateHUD() {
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

    $("control1Badge").classList.toggle("hidden", f1.form.control === "full");
    $("control1Badge").textContent = f1.form.control === "uncontrolled" ? "⚠ UNCONTROLLED" : "PARTIAL CONTROL";
    $("control2Badge").classList.toggle("hidden", f2.form.control === "full");
    $("control2Badge").textContent = f2.form.control === "uncontrolled" ? "⚠ UNCONTROLLED" : "PARTIAL CONTROL";

    $("combo1").textContent = f1.combo >= 2 ? `${f1.combo} HIT!` : "";
    $("combo2").textContent = f2.combo >= 2 ? `${f2.combo} HIT!` : "";
  }

  // --- Input Reader (Keyboard + Touch + Universal Gamepad) ---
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

  // --- Main 60Hz Fixed-Timestep Loop ---
  function tickSim() {
    frame++;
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
        const diffScale = cfg.difficulty + (gameType === "story" ? (activeStoryChapter?.chapter || 1) * 0.1 : gameType === "survival" ? survivalWave * 0.1 : 0);
        in2 = sim.computeAI(diffScale, gameType === "training");
      }

      sim.step(in1, in2, profile.masteredForms);

      if (mode === "onlineHost" && frame % 2 === 0) {
        net.sendWS({ type: "GAME_STATE", data: sim.packNetworkState({ timer, wins1, wins2, round }) });
      }
      if (gameType !== "training" && (sim.p1.hp <= 0 || sim.p2.hp <= 0)) endRound();
    } else if (mode === "onlineGuest") {
      net.sendWS({ type: "GAME_INPUT", data: readInput(cfg.p1Keys, 0) });
    } else if (mode === "roundEnd") {
      sim.step(emptyInput(), emptyInput(), profile.masteredForms);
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
    updateHUD();
    engine.render(sim.p1, sim.p2, sim.slowMo > 0);

    fpsFrames++;
    if (now - fpsLast >= 500) {
      if (cfg.showFps) $("fpsCounter").textContent = Math.round((fpsFrames * 1000) / (now - fpsLast)) + " FPS";
      fpsFrames = 0; fpsLast = now;
    }
  }

  // --- Online Multiplayer, Live Chat & PUBG Mic Events ---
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
      sim.p1.setLoadout(FIGHTER_IDS[p1Idx], p1FormIdx, myWep);
      sim.p2.setLoadout(msg.guest.fighter, msg.guest.form, msg.guest.weapon);
      $("modeBadge").textContent = `HOST · ${msg.code}`;
      startMatchFlow("onlineHost");
    } else {
      sim.p1.setLoadout(msg.host.fighter, msg.host.form, msg.host.weapon);
      sim.p2.setLoadout(FIGHTER_IDS[p1Idx], p1FormIdx, myWep);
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
      net.reportMatchResult({ won: guestWon, opponent: net.opponentName, fighter: sim.p2.spec.id, mode: "online" });
      showGameOver("ONLINE MATCH COMPLETE", ev.winText, "");
    }
  });

  net.on("rematchReq", () => {
    if (net.role === "host") startMatchFlow("onlineHost");
  });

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

  net.on("error", (msg) => {
    $("onlineStatus").textContent = msg;
    showCallout(msg, "#ff3b6b");
  });

  // --- Keyboard & Touch Wiring ---
  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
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
      activeCode = cfg.p1Keys[btn.dataset.control];
      keys.add(activeCode);
      justPressed.add(activeCode);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => {
      btn.addEventListener(ev, () => { if (activeCode) keys.delete(activeCode); activeCode = null; });
    });
  });

  function togglePause() {
    if (mode === "fight") { mode = "paused"; setOverlay("pauseMenu"); }
    else if (mode === "paused") { mode = "fight"; setOverlay(null); }
  }

  // --- Button Events ---
  $("pickP1").onclick = () => { p1Idx = (p1Idx + 1) % FIGHTER_IDS.length; p1FormIdx = 0; SFX.uiClick(); refreshMenuUI(); };
  $("pickP1Form").onclick = () => {
    const f = FIGHTERS[FIGHTER_IDS[p1Idx]];
    let next = (p1FormIdx + 1) % f.forms.length;
    const cand = f.forms[next];
    if (cand.unlockChapter && !profile.masteredForms.includes(`${f.id}:${cand.id}`)) {
      showCallout(`LOCKED: CLEAR STORY CH ${cand.unlockChapter}`, "#ff5577");
      next = 0;
    }
    p1FormIdx = next; SFX.uiClick(); refreshMenuUI();
  };
  $("pickWeapon").onclick = () => {
    const list = getUnlockedWeaponList();
    if (!list.length) { showCallout("CLEAR STORY CHAPTERS TO UNLOCK WEAPONS!", "#ffd34d"); return; }
    equippedWeaponIdx = equippedWeaponIdx >= list.length - 1 ? -1 : equippedWeaponIdx + 1;
    SFX.uiClick(); refreshMenuUI();
  };
  $("pickArena").onclick = () => { arenaIdx = (arenaIdx + 1) % ARENAS.length; engine.buildArena(arenaIdx); SFX.uiClick(); refreshMenuUI(); };
  $("pickP2").onclick = () => { p2Idx = (p2Idx + 1) % FIGHTER_IDS.length; p2FormIdx = 0; SFX.uiClick(); refreshMenuUI(); };
  $("pickP2Form").onclick = () => { const f = FIGHTERS[FIGHTER_IDS[p2Idx]]; p2FormIdx = (p2FormIdx + 1) % f.forms.length; SFX.uiClick(); refreshMenuUI(); };

  $("openStory").onclick = () => { renderStoryList(); setOverlay("storyModal"); };
  $("closeStory").onclick = () => setOverlay("menu");

  $("startAI").onclick = () => { gameType = "ai"; $("modeBadge").textContent = "VS AI"; refreshMenuUI(); startMatchFlow("fight"); };
  $("startLocal").onclick = () => { gameType = "local"; $("modeBadge").textContent = "2P LOCAL"; refreshMenuUI(); startMatchFlow("fight"); };
  $("startTraining").onclick = () => { gameType = "training"; $("modeBadge").textContent = "TRAINING"; refreshMenuUI(); startMatchFlow("fight"); };
  $("startSurvival").onclick = () => {
    gameType = "survival"; survivalWave = 1; $("modeBadge").textContent = "SURVIVAL W1";
    refreshMenuUI(); startMatchFlow("fight");
  };

  // Online Modal & Mic / Chat Buttons
  $("openOnline").onclick = () => { setOverlay("onlineModal"); if (cfg.serverUrl) checkServerBadge(); };
  $("closeOnline").onclick = () => { net.leaveRoom(); setOverlay("menu"); };
  async function checkServerBadge() {
    $("serverHealth").textContent = "Checking Render server...";
    try {
      const h = await net.checkHealth();
      $("serverHealth").textContent = `ONLINE ✓ (v${h.version} · ${h.onlineClients} online · ${h.activeRooms} rooms)`;
    } catch (e) {
      $("serverHealth").textContent = `Offline/Unreachable: ${e.message}`;
    }
  }
  $("saveServerUrl").onclick = () => { net.setServerUrl($("serverUrlInput").value); checkServerBadge(); };
  $("btnCreateRoom").onclick = async () => {
    try {
      net.setServerUrl($("serverUrlInput").value);
      const wep = equippedWeaponIdx >= 0 ? getUnlockedWeaponList()[equippedWeaponIdx] : null;
      await net.createRoom({ fighter: FIGHTER_IDS[p1Idx], form: p1FormIdx, weapon: wep, arena: arenaIdx });
    } catch (e) { $("onlineStatus").textContent = e.message; }
  };
  $("btnJoinRoom").onclick = async () => {
    try {
      net.setServerUrl($("serverUrlInput").value);
      const wep = equippedWeaponIdx >= 0 ? getUnlockedWeaponList()[equippedWeaponIdx] : null;
      await net.joinRoom($("joinCodeInput").value, { fighter: FIGHTER_IDS[p1Idx], form: p1FormIdx, weapon: wep });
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

  // Account & Leaderboard Modals
  function refreshAccountModal() {
    const loggedIn = Boolean(net.token && profile.username !== "GUEST");
    $("authFormWrap").classList.toggle("hidden", loggedIn);
    $("profileWrap").classList.toggle("hidden", !loggedIn);
    if (loggedIn) {
      $("profileCard").innerHTML = `
        <strong>${profile.username.toUpperCase()}</strong> · <span style="color:#ffd34d">${profile.rankTitle}</span><br>
        ELO Rating: <b>${profile.elo}</b> | Record: <b>${profile.wins}W - ${profile.losses}L</b><br>
        Story Chapter: <b>${profile.storyChapter}/10</b> | Legendary Weapons: <b>${profile.unlockedWeapons.length}/12</b><br>
        Survival Best Wave: <b>${profile.bestWave}</b>
      `;
    }
  }
  $("openAccount").onclick = () => { refreshAccountModal(); setOverlay("accountModal"); };
  $("closeAccount").onclick = () => setOverlay("menu");
  $("btnLogin").onclick = async () => {
    try {
      $("authStatus").textContent = "Logging in...";
      await net.login($("authUser").value, $("authPass").value);
      $("authStatus").textContent = "Logged in & synced from cloud!";
      refreshAccountModal(); refreshMenuUI();
    } catch (e) { $("authStatus").textContent = e.message; }
  };
  $("btnRegister").onclick = async () => {
    try {
      $("authStatus").textContent = "Creating account...";
      await net.register($("authUser").value, $("authPass").value);
      $("authStatus").textContent = "Account created! Progress now saves across devices.";
      refreshAccountModal(); refreshMenuUI();
    } catch (e) { $("authStatus").textContent = e.message; }
  };
  $("btnCloudSync").onclick = async () => {
    try { await net.syncCloudSave(); $("authStatus").textContent = "Cloud save synced ✓"; refreshAccountModal(); }
    catch (e) { $("authStatus").textContent = e.message; }
  };
  $("btnLogout").onclick = () => { net.logout(); refreshAccountModal(); refreshMenuUI(); $("authStatus").textContent = "Logged out."; };

  async function loadLeaderboard() {
    $("leaderboardList").textContent = "Loading global rankings...";
    try {
      const rows = await net.fetchLeaderboard();
      if (!rows.length) { $("leaderboardList").textContent = "No ranked fighters yet. Register & win a match!"; return; }
      $("leaderboardList").innerHTML = rows.map((r, i) => `
        <div class="lb-row">
          <strong style="color:#ffd34d">#${i + 1}</strong>
          <span><b>${r.username.toUpperCase()}</b> · ${r.rankTitle}</span>
          <span>${r.wins}W/${r.losses}L</span>
          <strong style="color:#00eaff">${r.elo} ELO</strong>
        </div>
      `).join("");
    } catch (e) {
      $("leaderboardList").textContent = `Connect your Render Server URL in Online menu first (${e.message})`;
    }
  }
  $("openLeaderboard").onclick = () => { setOverlay("leaderboardModal"); loadLeaderboard(); };
  $("refreshLeaderboard").onclick = loadLeaderboard;
  $("closeLeaderboard").onclick = () => setOverlay("menu");

  // GOAT Settings & Pause / Game Over Controls
  function openSettings() { prevModeSettings = mode; if (mode === "fight") mode = "paused"; setOverlay("settingsModal"); }
  $("openSettings").onclick = openSettings;
  $("pauseSettings").onclick = openSettings;
  $("btnSettingsHud").onclick = openSettings;
  $("closeSettings").onclick = () => {
    listeningAction = null;
    if (prevModeSettings === "fight") { mode = "fight"; setOverlay(null); }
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
    else if (gameType === "story" && activeStoryChapter) startStoryChapter(activeStoryChapter);
    else startMatchFlow("fight");
  };
  $("mainMenu").onclick = () => { net.leaveRoom(); setOnlineHudVisible(false); mode = "menu"; setOverlay("menu"); };
  $("pauseButton").onclick = togglePause;
  $("resume").onclick = togglePause;
  $("quit").onclick = () => { net.leaveRoom(); setOnlineHudVisible(false); mode = "menu"; setOverlay("menu"); };
  document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "fight") togglePause(); });

  // Initial Setup & Launch Loop
  applySettings();
  refreshMenuUI();
  requestAnimationFrame(loop);
}
