// LAYER 1: Global Config, GOAT Settings, Starter Roster & Strict Progression Unlocks

export const RENDER_SERVER_URL = "https://neon-katana.onrender.com";

export const STORAGE_KEYS = {
  SETTINGS: "shadow_eclipse_settings_v4",
  PROFILE: "shadow_eclipse_profile_v4",
  TOKEN: "shadow_eclipse_token_v2"
};

export const ARENAS = [
  { id: 0, name: "ECLIPSE DOJO",     sky: 0x180711, fog: 0x240b15, sun: 0xff3b1f, key: 0xffd2b5 },
  { id: 1, name: "NEON ROOFTOP",     sky: 0x060b1c, fog: 0x0a1330, sun: 0x00eaff, key: 0xd0e8ff },
  { id: 2, name: "BIOHAZARD BUNKER", sky: 0x090c0a, fog: 0x101c14, sun: 0x3dff8b, key: 0xd8ffe6 },
  { id: 3, name: "SUNSET CANYON",    sky: 0x2b0e12, fog: 0x421712, sun: 0xff7722, key: 0xffe0b2 }
];

export const QUALITY_PRESETS = {
  ULTRA: { dprCap: 2.0,  shadows: true,  particleScale: 1.0,  rain: true,  embers: true,  afterimages: true  },
  HIGH:  { dprCap: 1.25, shadows: true,  particleScale: 0.65, rain: false, embers: true,  afterimages: true  },
  LITE:  { dprCap: 0.85, shadows: false, particleScale: 0.35, rain: false, embers: false, afterimages: false }
};

export const DEFAULT_P1_KEYS = {
  left: "KeyA", right: "KeyD", jump: "KeyW", block: "KeyS",
  light: "KeyF", heavy: "KeyG", plasma: "KeyH", super: "KeyR",
  dash: "ShiftLeft", transform: "KeyT"
};

export const DEFAULT_P2_KEYS = {
  left: "ArrowLeft", right: "ArrowRight", jump: "ArrowUp", block: "ArrowDown",
  light: "KeyJ", heavy: "KeyK", plasma: "KeyL", super: "KeyU",
  dash: "ShiftRight", transform: "KeyO"
};

// 1 Starter Base Hero per Anime Universe (All other characters & forms MUST be earned in Timeline / Dojo!)
export const STARTER_CHARACTERS = [
  "son goku",
  "monkey d. luffy",
  "naruto uzumaki",
  "yuji itadori",
  "ichigo kurosaki",
  "tanjiro kamado",
  "izuku midoriya",
  "saitama",
  "gon freecss",
  "eren yeager",
  "asta",
  "sung jinwoo",
  "denji"
];

export const DEFAULT_SETTINGS = {
  serverUrl: RENDER_SERVER_URL,
  ctrlMode: matchMedia("(pointer:coarse)").matches ? "CORNERS" : "OFF",
  quality: "HIGH",
  difficulty: 1,
  sound: true,
  bgm: true,
  showFps: false,
  touchOpacity: 58,
  touchScale: 100,
  p1Keys: { ...DEFAULT_P1_KEYS }
};

export const DEFAULT_PROFILE = {
  username: "GUEST",
  elo: 1000,
  rankTitle: "GENIN",
  wins: 0,
  losses: 0,
  winStreak: 0,
  bestStreak: 0,
  storyChapter: 1,
  completedChapters: [],
  completedArcs: [],
  unlockedChars: [...STARTER_CHARACTERS],
  unlockedForms: [],
  unlockedWeapons: [],
  masteredForms: [],
  trainingXp: 0,
  equippedWeapon: null,
  favoriteFighter: "monkey d. luffy",
  bestWave: 0
};

export const cfg = loadSettings();
export const profile = loadProfile();

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return structuredClone(DEFAULT_SETTINGS);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_SETTINGS),
      ...parsed,
      serverUrl: parsed.serverUrl || RENDER_SERVER_URL,
      p1Keys: { ...DEFAULT_P1_KEYS, ...(parsed.p1Keys || {}) }
    };
  } catch (_) {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

export function saveSettings() {
  try { localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(cfg)); } catch (_) {}
}

export function resetSettingsToDefault() {
  Object.assign(cfg, structuredClone(DEFAULT_SETTINGS));
  saveSettings();
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return structuredClone(DEFAULT_PROFILE);
    const p = { ...structuredClone(DEFAULT_PROFILE), ...JSON.parse(raw) };
    // Always guarantee starter base heroes remain unlocked
    p.unlockedChars = [...new Set([...STARTER_CHARACTERS, ...(p.unlockedChars || []).map((s) => String(s).toLowerCase())])];
    p.unlockedForms = [...new Set((p.unlockedForms || []).map((s) => String(s).toLowerCase()))];
    p.completedArcs = [...new Set((p.completedArcs || []).map(String))];
    p.trainingXp = Number(p.trainingXp || 0);
    return p;
  } catch (_) {
    return structuredClone(DEFAULT_PROFILE);
  }
}

export function saveProfileLocal() {
  try { localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile)); } catch (_) {}
}

export function mergeServerProfile(remote) {
  if (!remote) return;
  const keepLocal = {
    unlockedChars: profile.unlockedChars,
    unlockedForms: profile.unlockedForms,
    completedArcs: profile.completedArcs,
    trainingXp: profile.trainingXp
  };
  Object.assign(profile, remote);
  profile.unlockedChars = [...new Set([...STARTER_CHARACTERS, ...keepLocal.unlockedChars, ...(remote.unlockedChars || [])])];
  profile.unlockedForms = [...new Set([...keepLocal.unlockedForms, ...(remote.masteredForms || []), ...(remote.unlockedForms || [])])];
  profile.completedArcs = [...new Set([...keepLocal.completedArcs, ...(remote.completedChapters || [])])];
  profile.trainingXp = Math.max(keepLocal.trainingXp, Number(remote.trainingXp || 0));
  saveProfileLocal();
}

// --- Strict Unlock Helpers (Enforced in VS AI, Local, Story & Online Multiplayer) ---
export function isCharUnlocked(charObj) {
  if (!charObj) return false;
  const key = (charObj.displayName || charObj.name || "").toLowerCase();
  return profile.unlockedChars.includes(key);
}

export function isFormUnlocked(charObj, formIndex) {
  if (!charObj || !isCharUnlocked(charObj)) return false;
  if (formIndex === 0) return true; // Base form is always playable once the character is unlocked
  const form = charObj.forms?.[formIndex];
  if (!form) return false;
  return profile.unlockedForms.includes(form.name.toLowerCase());
}

export function grantUnlocks({ chars = [], forms = [], weapon = null, xp = 0, arcId = null }) {
  for (const c of chars) {
    const key = String(c).toLowerCase();
    if (!profile.unlockedChars.includes(key)) profile.unlockedChars.push(key);
  }
  for (const f of forms) {
    const key = String(f).toLowerCase();
    if (!profile.unlockedForms.includes(key)) profile.unlockedForms.push(key);
    if (!profile.masteredForms.includes(key)) profile.masteredForms.push(key);
  }
  if (weapon && !profile.unlockedWeapons.includes(weapon)) {
    profile.unlockedWeapons.push(weapon);
  }
  if (arcId && !profile.completedArcs.includes(String(arcId))) {
    profile.completedArcs.push(String(arcId));
    if (!profile.completedChapters.includes(String(arcId))) profile.completedChapters.push(String(arcId));
  }
  if (xp > 0) profile.trainingXp = Number(profile.trainingXp || 0) + xp;
  saveProfileLocal();
}
