// LAYER 1: Global Config, GOAT Settings & Profile Persistence

export const STORAGE_KEYS = {
  SETTINGS: "shadow_eclipse_settings_v2",
  PROFILE: "shadow_eclipse_profile_v2",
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
  left: "KeyA",
  right: "KeyD",
  jump: "KeyW",
  block: "KeyS",
  light: "KeyF",
  heavy: "KeyG",
  plasma: "KeyH",
  super: "KeyR",
  dash: "ShiftLeft",
  transform: "KeyT"
};

export const DEFAULT_P2_KEYS = {
  left: "ArrowLeft",
  right: "ArrowRight",
  jump: "ArrowUp",
  block: "ArrowDown",
  light: "KeyJ",
  heavy: "KeyK",
  plasma: "KeyL",
  super: "KeyU",
  dash: "ShiftRight",
  transform: "KeyO"
};

export const DEFAULT_SETTINGS = {
  // Replace this default with your deployed Render URL or set it live in the Online menu
  serverUrl: "https://neon-katana.onrender.com",
  ctrlMode: matchMedia("(pointer:coarse)").matches ? "CORNERS" : "OFF", // CORNERS | ARCADE | OFF
  quality: "HIGH",   // ULTRA | HIGH | LITE (LITE targets 4GB RAM budget phones)
  difficulty: 1,     // 0.75 EASY | 1 NORMAL | 1.5 HARD | 2 EXPERT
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
  unlockedWeapons: [],
  masteredForms: [],
  equippedWeapon: null,
  favoriteFighter: "luffy",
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
  const keepUrl = cfg.serverUrl;
  Object.assign(cfg, structuredClone(DEFAULT_SETTINGS), { serverUrl: keepUrl });
  saveSettings();
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return structuredClone(DEFAULT_PROFILE);
    return { ...structuredClone(DEFAULT_PROFILE), ...JSON.parse(raw) };
  } catch (_) {
    return structuredClone(DEFAULT_PROFILE);
  }
}

export function saveProfileLocal() {
  try { localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile)); } catch (_) {}
}

export function mergeServerProfile(remote) {
  if (!remote) return;
  Object.assign(profile, remote);
  saveProfileLocal();
}
