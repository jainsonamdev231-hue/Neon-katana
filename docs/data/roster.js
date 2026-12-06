// LAYER 2: Full Multiverse Combat Database
// Loaded strictly after Layer 1 (config.js) via boot-manifest.json

export const CLASSES = {
  brawler:      { name: "Brawler",       passive: "+12% Guard Break damage & high stun resistance",   gbBonus: 0.12, energyRate: 1.05, parryBonus: 0 },
  swordsman:    { name: "Swordsman",     passive: "+15% Slash reach & bleeding crit strikes",         gbBonus: 0.05, energyRate: 1.0,  parryBonus: 2 },
  sorcerer:     { name: "Sorcerer",      passive: "+22% Energy regeneration & wider Domain radius",   gbBonus: 0.04, energyRate: 1.22, parryBonus: 0 },
  assassin:     { name: "Assassin",      passive: "+14% Dash distance & lethal counter-hit crits",    gbBonus: 0.0,  energyRate: 1.08, parryBonus: 1 },
  mastermind:   { name: "Mastermind",    passive: "+4 frames Perfect Parry window & counter damage",  gbBonus: 0.06, energyRate: 1.15, parryBonus: 4 },
  limitbreaker: { name: "Limit-Breaker", passive: "+20% Heavy impact knockback & armor on charge",    gbBonus: 0.20, energyRate: 0.95, parryBonus: 0 }
};

// Mechanical Weakness Tags (If attacker's technique or weapon matches defender's weakTo tag -> 1.25x Weakness Hit!)
export const WEAKNESS_TAGS = {
  sea_prism: "Sea-Prism / Water",
  soul_cut:  "Soul / Barrier Pierce",
  solar:     "Solar / Purifying Flame",
  taijutsu:  "Pure Physical Rushdown",
  exhaust:   "Self-Drain / Stamina Burn",
  heavy_cc:  "Guard-Break / Heavy Stagger"
};

export const FIGHTERS = {
  // 1. ONE PIECE — HERO (All Gears + Uncontrolled & Partially Controlled Nika)
  luffy: {
    id: "luffy",
    name: "MONKEY D. LUFFY",
    anime: "One Piece",
    faction: "hero",
    classId: "brawler",
    hat: "strawhat",
    weaponStyle: "fists",
    weakTo: "sea_prism",
    weaknessNote: "Vulnerable to Sea-Prism/Water hits; Gear 4 & Uncontrolled Gear 5 burn energy rapidly.",
    forms: [
      {
        id: "g1", name: "Base (Gear 1)", type: "heroic", control: "full",
        color: 0xff3b30, aura: 0xff8844, scale: 1.0,
        stats: { hp: 108, speed: 0.148, jump: 0.44, dmg: 1.0, def: 1.0, crit: 0.12 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Gum-Gum Pistol",    dmg: 8,  range: 2.8,  tag: "taijutsu" },
        heavy:    { name: "Gum-Gum Red Hawk",  dmg: 18, range: 3.1,  tag: "solar", guardBreak: true },
        special:  { name: "Gum-Gum Gatling",   dmg: 15, cost: 25, type: "rush", tag: "taijutsu" },
        ultimate: { name: "Conqueror's Haki Burst", dmg: 32, cost: 100, type: "aoe", tag: "heavy_cc" }
      },
      {
        id: "g2", name: "Gear 2: Second", type: "heroic", control: "full",
        color: 0xff5577, aura: 0xffaacc, scale: 1.0,
        stats: { hp: 108, speed: 0.192, jump: 0.47, dmg: 1.16, def: 0.96, crit: 0.18 },
        drain: 0.04, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Jet Pistol",        dmg: 9,  range: 3.0,  tag: "taijutsu" },
        heavy:    { name: "Jet Bazooka",       dmg: 19, range: 3.2,  tag: "taijutsu", guardBreak: true },
        special:  { name: "Jet Gatling Blitz", dmg: 17, cost: 25, type: "rush", tag: "taijutsu" },
        ultimate: { name: "Red Roc",           dmg: 36, cost: 100, type: "aoe", tag: "solar" }
      },
      {
        id: "g3", name: "Gear 3: Bone Balloon", type: "heroic", control: "full",
        color: 0xff9900, aura: 0xffcc44, scale: 1.14,
        stats: { hp: 120, speed: 0.122, jump: 0.40, dmg: 1.40, def: 1.15, crit: 0.15 },
        drain: 0.05, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Giant Pistol",      dmg: 12, range: 3.4,  tag: "heavy_cc" },
        heavy:    { name: "Elephant Gun",      dmg: 24, range: 3.6,  tag: "heavy_cc", guardBreak: true },
        special:  { name: "Elephant Gatling",  dmg: 20, cost: 25, type: "rush", tag: "heavy_cc" },
        ultimate: { name: "Grizzly Magnum",    dmg: 40, cost: 100, type: "aoe", tag: "heavy_cc" }
      },
      {
        id: "g4", name: "Gear 4: Bound / Snakeman", type: "heroic", control: "full",
        color: 0xd91c48, aura: 0x330814, scale: 1.18,
        stats: { hp: 126, speed: 0.182, jump: 0.50, dmg: 1.52, def: 1.18, crit: 0.22 },
        drain: 0.14, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Kong Gun",          dmg: 13, range: 3.3,  tag: "taijutsu" },
        heavy:    { name: "Culverin Ricochet", dmg: 23, range: 4.0,  tag: "taijutsu", guardBreak: true },
        special:  { name: "Black Mamba",       dmg: 22, cost: 25, type: "rush", tag: "taijutsu" },
        ultimate: { name: "King Kong Gun",     dmg: 44, cost: 100, type: "aoe", tag: "heavy_cc" }
      },
      {
        id: "g5_wild", name: "Gear 5: Nika (Uncontrolled)", type: "berserk", control: "uncontrolled",
        color: 0xffffff, aura: 0xe6f7ff, scale: 1.06,
        stats: { hp: 136, speed: 0.208, jump: 0.54, dmg: 1.76, def: 1.12, crit: 0.30 },
        drain: 0.26, hpBurn: 0, berserkRate: 0.38,
        normal:   { name: "Toon Rubber Whip",  dmg: 14, range: 3.8,  tag: "taijutsu" },
        heavy:    { name: "Giant Stomp",       dmg: 26, range: 3.9,  tag: "heavy_cc", guardBreak: true },
        special:  { name: "Lightning Bolt Throw", dmg: 24, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "Wild Drums of Liberation", dmg: 50, cost: 100, type: "domain", domain: "drums", tag: "heavy_cc" }
      },
      {
        id: "g5_ctrl", name: "Gear 5: Sun God (Partial Control)", type: "awakened", control: "partial", unlockChapter: 5,
        color: 0xfff4c2, aura: 0xffffff, scale: 1.08,
        stats: { hp: 144, speed: 0.202, jump: 0.52, dmg: 1.90, def: 1.22, crit: 0.34 },
        drain: 0.15, hpBurn: 0, berserkRate: 0.09,
        normal:   { name: "Dawn Whip",         dmg: 15, range: 3.9,  tag: "solar" },
        heavy:    { name: "White Star Gun",    dmg: 28, range: 3.8,  tag: "heavy_cc", guardBreak: true },
        special:  { name: "Dawn Cymbal",       dmg: 25, cost: 25, type: "aoe", tag: "heavy_cc" },
        ultimate: { name: "Bajrang Gun",       dmg: 58, cost: 100, type: "domain", domain: "drums", tag: "solar" }
      }
    ]
  },

  // 2. ONE PIECE — SIDE HERO
  zoro: {
    id: "zoro",
    name: "RORONOA ZORO",
    anime: "One Piece",
    faction: "side_hero",
    classId: "swordsman",
    hat: "bandana",
    weaponStyle: "dual_katana",
    weakTo: "heavy_cc",
    weaknessNote: "King of Hell drains Haki fast if swings miss.",
    forms: [
      {
        id: "santoryu", name: "Three-Sword Style", type: "heroic", control: "full",
        color: 0x22dd77, aura: 0x116633, scale: 1.02,
        stats: { hp: 112, speed: 0.156, jump: 0.43, dmg: 1.15, def: 1.05, crit: 0.20 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Oni Giri",          dmg: 10, range: 3.0,  tag: "soul_cut" },
        heavy:    { name: "1080 Pound Phoenix",dmg: 20, range: 3.4,  tag: "soul_cut", guardBreak: true },
        special:  { name: "Dragon Twister",    dmg: 18, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "Purgatory Onigiri", dmg: 38, cost: 100, type: "rush", tag: "soul_cut" }
      },
      {
        id: "koh", name: "King of Hell (Enma)", type: "awakened", control: "full", unlockChapter: 1,
        color: 0x3dff8b, aura: 0x9b30ff, scale: 1.05,
        stats: { hp: 126, speed: 0.178, jump: 0.45, dmg: 1.68, def: 1.12, crit: 0.34 },
        drain: 0.14, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Hellfire Slash",    dmg: 13, range: 3.3,  tag: "soul_cut" },
        heavy:    { name: "Dragon Damnation",  dmg: 26, range: 3.7,  tag: "soul_cut", guardBreak: true },
        special:  { name: "Nine-Sword Ashura", dmg: 24, cost: 25, type: "rush", tag: "soul_cut" },
        ultimate: { name: "Dead Man's Game",   dmg: 52, cost: 100, type: "domain", domain: "hell", tag: "soul_cut" }
      }
    ]
  },

  // 3. JUJUTSU KAISEN — HERO / GENIUS
  gojo: {
    id: "gojo",
    name: "SATORU GOJO",
    anime: "Jujutsu Kaisen",
    faction: "hero",
    classId: "sorcerer",
    hat: "blindfold",
    weaponStyle: "cursed_fists",
    weakTo: "soul_cut",
    weaknessNote: "Inverted Spear of Heaven & Soul-Cutting Slashes pierce Infinity.",
    forms: [
      {
        id: "base", name: "Limitless Sorcerer", type: "heroic", control: "full",
        color: 0x00eaff, aura: 0x66f5ff, scale: 1.02,
        stats: { hp: 108, speed: 0.166, jump: 0.46, dmg: 1.15, def: 1.16, crit: 0.18 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Blue-Infused Strike", dmg: 10, range: 2.7, tag: "taijutsu" },
        heavy:    { name: "Reversal: Red",       dmg: 20, range: 3.4, tag: "heavy_cc", guardBreak: true },
        special:  { name: "Lapse: Blue Pull",    dmg: 16, cost: 25, type: "projectile", tag: "heavy_cc" },
        ultimate: { name: "Maximum Output: Blue",dmg: 38, cost: 100, type: "aoe", tag: "heavy_cc" }
      },
      {
        id: "honored", name: "Awakened Honored One", type: "awakened", control: "full",
        color: 0xc05cff, aura: 0x00eaff, scale: 1.04,
        stats: { hp: 126, speed: 0.188, jump: 0.50, dmg: 1.62, def: 1.24, crit: 0.28 },
        drain: 0.12, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Black Flash Combo",   dmg: 13, range: 2.9, tag: "taijutsu" },
        heavy:    { name: "200% Hollow Purple",  dmg: 27, range: 4.5, tag: "soul_cut", guardBreak: true },
        special:  { name: "Hollow Purple Orb",   dmg: 24, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "Domain: Unlimited Void", dmg: 54, cost: 100, type: "domain", domain: "void", tag: "soul_cut" }
      }
    ]
  },

  // 4. JUJUTSU KAISEN — VILLAIN
  sukuna: {
    id: "sukuna",
    name: "RYOMEN SUKUNA",
    anime: "Jujutsu Kaisen",
    faction: "villain",
    classId: "sorcerer",
    hat: "horns",
    weaponStyle: "cleave",
    weakTo: "soul_cut",
    weaknessNote: "Soul-disrupting strikes interrupt Cursed Technique output.",
    forms: [
      {
        id: "vessel", name: "15-Finger Vessel", type: "villain", control: "full",
        color: 0xff2244, aura: 0x800018, scale: 1.02,
        stats: { hp: 114, speed: 0.172, jump: 0.45, dmg: 1.28, def: 1.08, crit: 0.22 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Cleave Palm",         dmg: 11, range: 2.8, tag: "soul_cut" },
        heavy:    { name: "Dismantle Web",       dmg: 21, range: 3.6, tag: "soul_cut", guardBreak: true },
        special:  { name: "Fuga: Flame Arrow",   dmg: 19, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "Divine Flame Pillar", dmg: 42, cost: 100, type: "aoe", tag: "solar" }
      },
      {
        id: "heian", name: "Heian Era True Form", type: "villain", control: "full",
        color: 0xff0033, aura: 0x33000a, scale: 1.14,
        stats: { hp: 140, speed: 0.180, jump: 0.46, dmg: 1.76, def: 1.20, crit: 0.30 },
        drain: 0.14, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Four-Arm Rend",       dmg: 14, range: 3.1, tag: "soul_cut" },
        heavy:    { name: "World-Cutting Slash", dmg: 29, range: 4.8, tag: "soul_cut", guardBreak: true },
        special:  { name: "Kamutoke Lightning",  dmg: 24, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "Domain: Malevolent Shrine", dmg: 56, cost: 100, type: "domain", domain: "shrine", tag: "soul_cut" }
      }
    ]
  },

  // 5. JUJUTSU KAISEN — SIDE ANTI-HERO
  toji: {
    id: "toji",
    name: "TOJI FUSHIGURO",
    anime: "Jujutsu Kaisen",
    faction: "side_hero",
    classId: "assassin",
    hat: "none",
    weaponStyle: "spear",
    weakTo: "heavy_cc",
    weaknessNote: "Zero cursed energy—cannot spam ranged waves, relies on pure close-range speed.",
    forms: [
      {
        id: "sorcerer_killer", name: "Heavenly Restriction", type: "heroic", control: "full",
        color: 0x99aacc, aura: 0x222a3a, scale: 1.03,
        stats: { hp: 104, speed: 0.205, jump: 0.50, dmg: 1.32, def: 1.02, crit: 0.32 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Playful Cloud Smash", dmg: 11, range: 3.1, tag: "taijutsu" },
        heavy:    { name: "Split Soul Katana",   dmg: 23, range: 3.4, tag: "soul_cut", guardBreak: true },
        special:  { name: "Chain of a Thousand Miles", dmg: 19, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "Inverted Spear Execution", dmg: 46, cost: 100, type: "rush", tag: "soul_cut" }
      }
    ]
  },

  // 6. DRAGON BALL — HERO (Base -> SSJ -> SSB -> UI Sign -> Mastered UI)
  goku: {
    id: "goku",
    name: "SON GOKU",
    anime: "Dragon Ball",
    faction: "hero",
    classId: "limitbreaker",
    hat: "spiky",
    weaponStyle: "ki_fists",
    weakTo: "exhaust",
    weaknessNote: "Ultra Instinct burns high energy if attacks miss; drops guard when taunting.",
    forms: [
      {
        id: "base", name: "Base Saiyan", type: "heroic", control: "full",
        color: 0xff8800, aura: 0xffcc44, scale: 1.0,
        stats: { hp: 110, speed: 0.158, jump: 0.46, dmg: 1.06, def: 1.04, crit: 0.15 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Meteor Combination",  dmg: 9,  range: 2.7, tag: "taijutsu" },
        heavy:    { name: "Dragon Fist Strike",  dmg: 19, range: 3.1, tag: "heavy_cc", guardBreak: true },
        special:  { name: "Kamehameha",          dmg: 18, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "Spirit Bomb",         dmg: 40, cost: 100, type: "aoe", tag: "solar" }
      },
      {
        id: "ssj", name: "Super Saiyan", type: "heroic", control: "full",
        color: 0xffd34d, aura: 0xffee77, scale: 1.01,
        stats: { hp: 116, speed: 0.178, jump: 0.48, dmg: 1.30, def: 1.08, crit: 0.20 },
        drain: 0.05, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Golden Flurry",       dmg: 11, range: 2.8, tag: "taijutsu" },
        heavy:    { name: "Instant Transmission Kick", dmg: 21, range: 3.4, tag: "taijutsu", guardBreak: true },
        special:  { name: "Super Kamehameha",    dmg: 21, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "Angry Kamehameha",    dmg: 44, cost: 100, type: "aoe", tag: "solar" }
      },
      {
        id: "ssb", name: "Super Saiyan Blue", type: "heroic", control: "full",
        color: 0x00b7ff, aura: 0x66e0ff, scale: 1.02,
        stats: { hp: 124, speed: 0.190, jump: 0.50, dmg: 1.50, def: 1.14, crit: 0.25 },
        drain: 0.10, hpBurn: 0, berserkRate: 0,
        normal:   { name: "God Ki Rush",         dmg: 12, range: 2.9, tag: "taijutsu" },
        heavy:    { name: "Kaioken x20 Smash",   dmg: 24, range: 3.3, tag: "heavy_cc", guardBreak: true },
        special:  { name: "God Kamehameha",      dmg: 24, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "Kaioken x20 Finish",  dmg: 48, cost: 100, type: "rush", tag: "solar" }
      },
      {
        id: "ui_sign", name: "Ultra Instinct Sign (Partial)", type: "awakened", control: "partial",
        color: 0xcceeff, aura: 0x88bbff, scale: 1.02,
        stats: { hp: 130, speed: 0.206, jump: 0.52, dmg: 1.66, def: 1.20, crit: 0.30 },
        drain: 0.16, hpBurn: 0, berserkRate: 0.08,
        normal:   { name: "Autonomous Strike",   dmg: 14, range: 3.0, tag: "taijutsu" },
        heavy:    { name: "Unspoken Impact",     dmg: 26, range: 3.5, tag: "taijutsu", guardBreak: true },
        special:  { name: "Sliding Kamehameha",  dmg: 25, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "Silver Roar",         dmg: 52, cost: 100, type: "aoe", tag: "solar" }
      },
      {
        id: "mui", name: "Mastered Ultra Instinct", type: "awakened", control: "full", unlockChapter: 7,
        color: 0xffffff, aura: 0xdbeeff, scale: 1.04,
        stats: { hp: 138, speed: 0.216, jump: 0.54, dmg: 1.88, def: 1.26, crit: 0.36 },
        drain: 0.18, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Divine Air Fist",     dmg: 15, range: 3.3, tag: "taijutsu" },
        heavy:    { name: "Supreme Counter",     dmg: 29, range: 3.7, tag: "taijutsu", guardBreak: true },
        special:  { name: "Divine Kamehameha",   dmg: 27, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "True UI Avatar",      dmg: 58, cost: 100, type: "domain", domain: "silver", tag: "solar" }
      }
    ]
  },

  // 7. DRAGON BALL — SIDE HERO
  vegeta: {
    id: "vegeta",
    name: "VEGETA",
    anime: "Dragon Ball",
    faction: "side_hero",
    classId: "limitbreaker",
    hat: "spiky",
    weaponStyle: "ki_fists",
    weakTo: "exhaust",
    weaknessNote: "Ultra Ego takes heavier damage to fuel its destruction multiplier.",
    forms: [
      {
        id: "ssbe", name: "Super Saiyan Blue Evolved", type: "heroic", control: "full",
        color: 0x1a66ff, aura: 0x6699ff, scale: 0.98,
        stats: { hp: 118, speed: 0.184, jump: 0.48, dmg: 1.46, def: 1.12, crit: 0.24 },
        drain: 0.08, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Royal Combo",         dmg: 11, range: 2.8, tag: "taijutsu" },
        heavy:    { name: "Galick Impact",       dmg: 23, range: 3.3, tag: "heavy_cc", guardBreak: true },
        special:  { name: "Final Flash",         dmg: 23, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "Final Explosion",     dmg: 48, cost: 100, type: "aoe", tag: "solar" }
      },
      {
        id: "ue", name: "Ultra Ego (Destruction)", type: "berserk", control: "partial", unlockChapter: 6,
        color: 0xb44cff, aura: 0x4b0082, scale: 1.02,
        stats: { hp: 136, speed: 0.194, jump: 0.49, dmg: 1.84, def: 0.92, crit: 0.34 },
        drain: 0.16, hpBurn: 0, berserkRate: 0.14,
        normal:   { name: "Hakai Palm",          dmg: 15, range: 3.0, tag: "soul_cut" },
        heavy:    { name: "Sphere of Destruction", dmg: 28, range: 3.8, tag: "soul_cut", guardBreak: true },
        special:  { name: "Hakai Barrage",       dmg: 26, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "God of Destruction Verdict", dmg: 56, cost: 100, type: "domain", domain: "void", tag: "soul_cut" }
      }
    ]
  },

  // 8. NARUTO — HERO (Sage -> Rampage Uncontrolled -> KCM -> Baryon)
  naruto: {
    id: "naruto",
    name: "NARUTO UZUMAKI",
    anime: "Naruto Shippuden",
    faction: "hero",
    classId: "brawler",
    hat: "headband",
    weaponStyle: "rasengan",
    weakTo: "exhaust",
    weaknessNote: "6-Tails loses control; Baryon Mode constantly burns user HP for supreme power.",
    forms: [
      {
        id: "sage", name: "Sage Mode", type: "heroic", control: "full",
        color: 0xff8c1a, aura: 0xffaa33, scale: 1.0,
        stats: { hp: 110, speed: 0.160, jump: 0.46, dmg: 1.10, def: 1.06, crit: 0.18 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Frog Kumite",         dmg: 9,  range: 2.9, tag: "taijutsu" },
        heavy:    { name: "Giant Rasengan",      dmg: 20, range: 3.1, tag: "heavy_cc", guardBreak: true },
        special:  { name: "Rasenshuriken",       dmg: 19, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "Massive Rasengan Barrage", dmg: 40, cost: 100, type: "rush", tag: "heavy_cc" }
      },
      {
        id: "rampage", name: "Nine-Tails Rampage (Uncontrolled)", type: "berserk", control: "uncontrolled",
        color: 0xcc0011, aura: 0xff2200, scale: 1.08,
        stats: { hp: 128, speed: 0.194, jump: 0.50, dmg: 1.62, def: 1.02, crit: 0.28 },
        drain: 0.22, hpBurn: 0.02, berserkRate: 0.42,
        normal:   { name: "Chakra Claw Slash",   dmg: 13, range: 3.4, tag: "taijutsu" },
        heavy:    { name: "Tailed Beast Roar",   dmg: 24, range: 3.8, tag: "heavy_cc", guardBreak: true },
        special:  { name: "Wild Tailed Beast Ball", dmg: 24, cost: 25, type: "projectile", tag: "heavy_cc" },
        ultimate: { name: "Unleashed Kurama Beam", dmg: 50, cost: 100, type: "aoe", tag: "solar" }
      },
      {
        id: "kcm", name: "Six Paths Kurama Link", type: "heroic", control: "full",
        color: 0xffcc00, aura: 0xffe066, scale: 1.02,
        stats: { hp: 124, speed: 0.188, jump: 0.49, dmg: 1.52, def: 1.16, crit: 0.24 },
        drain: 0.09, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Truth-Seeking Rod",   dmg: 12, range: 3.1, tag: "soul_cut" },
        heavy:    { name: "Lava Rasenshuriken",  dmg: 24, range: 3.6, tag: "solar", guardBreak: true },
        special:  { name: "Tailed Beast Rasenshuriken", dmg: 23, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "Asura Kurama Avatar", dmg: 50, cost: 100, type: "domain", domain: "solar", tag: "solar" }
      },
      {
        id: "baryon", name: "Baryon Mode", type: "awakened", control: "full", unlockChapter: 6,
        color: 0xff3300, aura: 0xff6600, scale: 1.04,
        stats: { hp: 132, speed: 0.220, jump: 0.54, dmg: 1.94, def: 1.18, crit: 0.36 },
        drain: 0.28, hpBurn: 0.045, berserkRate: 0,
        normal:   { name: "Life-Drain Strike",   dmg: 16, range: 3.0, tag: "exhaust" },
        heavy:    { name: "Nuclear Tail Whip",   dmg: 29, range: 3.8, tag: "exhaust", guardBreak: true },
        special:  { name: "Baryon Blitz",        dmg: 27, cost: 25, type: "rush", tag: "exhaust" },
        ultimate: { name: "Final Baryon Rasengan", dmg: 58, cost: 100, type: "rush", tag: "exhaust" }
      }
    ]
  },

  // 9. NARUTO — SIDE HERO
  sasuke: {
    id: "sasuke",
    name: "SASUKE UCHIHA",
    anime: "Naruto Shippuden",
    faction: "side_hero",
    classId: "swordsman",
    hat: "none",
    weaponStyle: "katana",
    weakTo: "taijutsu",
    weaknessNote: "Lower HP pool than brawlers; excels at precision parries and teleports.",
    forms: [
      {
        id: "rinnegan", name: "Rinnegan Shadow Kage", type: "heroic", control: "full",
        color: 0x7744ff, aura: 0x00ccff, scale: 1.0,
        stats: { hp: 106, speed: 0.184, jump: 0.48, dmg: 1.34, def: 1.05, crit: 0.26 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Kusanagi Chidori",    dmg: 11, range: 3.0, tag: "soul_cut" },
        heavy:    { name: "Amenotejikara Strike",dmg: 22, range: 3.6, tag: "soul_cut", guardBreak: true },
        special:  { name: "Amaterasu Flame",     dmg: 19, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "Indra's Arrow",       dmg: 48, cost: 100, type: "domain", domain: "void", tag: "solar" }
      }
    ]
  },

  // 10. NARUTO — VILLAIN / WARLORD
  madara: {
    id: "madara",
    name: "MADARA UCHIHA",
    anime: "Naruto Shippuden",
    faction: "villain",
    classId: "mastermind",
    hat: "kabuto",
    weaponStyle: "scythe",
    weakTo: "taijutsu",
    weaknessNote: "Pure Taijutsu rushdown bypasses Rinnegan energy absorption.",
    forms: [
      {
        id: "ems", name: "Eternal Mangekyo", type: "villain", control: "full",
        color: 0x4466ff, aura: 0x2233aa, scale: 1.05,
        stats: { hp: 120, speed: 0.168, jump: 0.45, dmg: 1.32, def: 1.14, crit: 0.22 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Gunbai Deflect",      dmg: 11, range: 3.1, tag: "heavy_cc" },
        heavy:    { name: "Susanoo Twin Blade",  dmg: 23, range: 3.8, tag: "soul_cut", guardBreak: true },
        special:  { name: "Majestic Destroyer Flame", dmg: 21, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "Tengai Shinsei (Meteor)", dmg: 46, cost: 100, type: "aoe", tag: "heavy_cc" }
      },
      {
        id: "juubidara", name: "Ten-Tails Jinchuriki", type: "villain", control: "full",
        color: 0xeeffff, aura: 0xb44cff, scale: 1.08,
        stats: { hp: 144, speed: 0.194, jump: 0.49, dmg: 1.80, def: 1.24, crit: 0.30 },
        drain: 0.14, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Limbo Clone Hit",     dmg: 14, range: 3.3, tag: "soul_cut" },
        heavy:    { name: "Light Fang Cut",      dmg: 28, range: 4.2, tag: "solar", guardBreak: true },
        special:  { name: "Storm Release Fang",  dmg: 25, cost: 25, type: "projectile", tag: "solar" },
        ultimate: { name: "Infinite Tsukuyomi",  dmg: 56, cost: 100, type: "domain", domain: "eclipse", tag: "soul_cut" }
      }
    ]
  },

  // 11. BLEACH — HERO (Shikai -> Bankai -> Vasto Lorde Uncontrolled -> True Bankai)
  ichigo: {
    id: "ichigo",
    name: "ICHIGO KUROSAKI",
    anime: "Bleach",
    faction: "hero",
    classId: "swordsman",
    hat: "none",
    weaponStyle: "odachi",
    weakTo: "heavy_cc",
    weaknessNote: "Vasto Lorde Hollow cannot guard—relentless berserk offense only.",
    forms: [
      {
        id: "shikai", name: "Shikai Zangetsu", type: "heroic", control: "full",
        color: 0x00d9ff, aura: 0x44eeff, scale: 1.02,
        stats: { hp: 110, speed: 0.164, jump: 0.46, dmg: 1.14, def: 1.06, crit: 0.18 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Zangetsu Cleave",     dmg: 10, range: 3.2, tag: "soul_cut" },
        heavy:    { name: "Heavy Crescent",      dmg: 20, range: 3.5, tag: "soul_cut", guardBreak: true },
        special:  { name: "Getsuga Tensho",      dmg: 19, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "Final Getsuga Wave",  dmg: 40, cost: 100, type: "aoe", tag: "soul_cut" }
      },
      {
        id: "bankai", name: "Tensa Zangetsu Bankai", type: "heroic", control: "full",
        color: 0xff1e42, aura: 0x110008, scale: 1.02,
        stats: { hp: 118, speed: 0.198, jump: 0.50, dmg: 1.44, def: 1.08, crit: 0.25 },
        drain: 0.08, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Flash Step Cut",      dmg: 12, range: 3.2, tag: "soul_cut" },
        heavy:    { name: "Black Getsuga Slash", dmg: 24, range: 3.7, tag: "soul_cut", guardBreak: true },
        special:  { name: "Black Getsuga Wave",  dmg: 22, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "Getsuga Jujisho",     dmg: 48, cost: 100, type: "aoe", tag: "soul_cut" }
      },
      {
        id: "vasto", name: "Vasto Lorde (Uncontrolled Hollow)", type: "berserk", control: "uncontrolled",
        color: 0xffffff, aura: 0xff0022, scale: 1.08,
        stats: { hp: 134, speed: 0.210, jump: 0.52, dmg: 1.78, def: 1.05, crit: 0.34 },
        drain: 0.24, hpBurn: 0, berserkRate: 0.45,
        normal:   { name: "Hollow Rend",         dmg: 14, range: 3.4, tag: "soul_cut" },
        heavy:    { name: "Sonido Guillotine",   dmg: 27, range: 3.9, tag: "soul_cut", guardBreak: true },
        special:  { name: "Gran Rey Cero",       dmg: 26, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "Oblivion Cero",       dmg: 54, cost: 100, type: "domain", domain: "hell", tag: "soul_cut" }
      },
      {
        id: "hos", name: "Horn of Salvation (True Bankai)", type: "awakened", control: "full", unlockChapter: 8,
        color: 0xffd34d, aura: 0xffffff, scale: 1.06,
        stats: { hp: 140, speed: 0.206, jump: 0.52, dmg: 1.88, def: 1.22, crit: 0.34 },
        drain: 0.15, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Twin Blade Dance",    dmg: 15, range: 3.4, tag: "soul_cut" },
        heavy:    { name: "Gran Rey Getsuga",    dmg: 29, range: 4.2, tag: "soul_cut", guardBreak: true },
        special:  { name: "Cero Oscuras Getsuga",dmg: 27, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "Shatter Fate Slash",  dmg: 58, cost: 100, type: "domain", domain: "silver", tag: "soul_cut" }
      }
    ]
  },

  // 12. BLEACH — GENIUS VILLAIN
  aizen: {
    id: "aizen",
    name: "SOSUKE AIZEN",
    anime: "Bleach",
    faction: "villain",
    classId: "mastermind",
    hat: "none",
    weaponStyle: "katana",
    weakTo: "heavy_cc",
    weaknessNote: "Built around Perfect Parries and Hypnosis counters; slower dash recovery.",
    forms: [
      {
        id: "captain", name: "Kyoka Suigetsu", type: "villain", control: "full",
        color: 0x9966ff, aura: 0xcc99ff, scale: 1.03,
        stats: { hp: 114, speed: 0.165, jump: 0.44, dmg: 1.28, def: 1.16, crit: 0.24 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Illusion Thrust",     dmg: 11, range: 3.1, tag: "soul_cut" },
        heavy:    { name: "Hado #90: Kurohitsugi", dmg: 23, range: 3.8, tag: "soul_cut", guardBreak: true },
        special:  { name: "Hado #99: Goryutenmetsu", dmg: 21, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "Complete Hypnosis",   dmg: 46, cost: 100, type: "domain", domain: "void", tag: "soul_cut" }
      },
      {
        id: "transcendent", name: "Hogyoku Transcendent", type: "villain", control: "full",
        color: 0xe6ccff, aura: 0x7722ff, scale: 1.08,
        stats: { hp: 142, speed: 0.190, jump: 0.48, dmg: 1.80, def: 1.26, crit: 0.30 },
        drain: 0.13, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Transcendent Reiatsu",dmg: 14, range: 3.3, tag: "soul_cut" },
        heavy:    { name: "Ultrafragor Blast",   dmg: 28, range: 4.4, tag: "soul_cut", guardBreak: true },
        special:  { name: "Fragor Beam",         dmg: 25, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "Full Incantation Kurohitsugi", dmg: 56, cost: 100, type: "domain", domain: "void", tag: "soul_cut" }
      }
    ]
  },

  // 13. SOLO LEVELING — HERO / SHADOW MONARCH
  jinwoo: {
    id: "jinwoo",
    name: "SUNG JIN-WOO",
    anime: "Solo Leveling",
    faction: "hero",
    classId: "assassin",
    hat: "hood",
    weaponStyle: "daggers",
    weakTo: "solar",
    weaknessNote: "Lower base defense before Awakening; Solar/Purifying hits deal extra damage to shadows.",
    forms: [
      {
        id: "hunter", name: "S-Rank Assassin", type: "heroic", control: "full",
        color: 0x6a4cff, aura: 0x3311aa, scale: 1.0,
        stats: { hp: 102, speed: 0.190, jump: 0.48, dmg: 1.22, def: 0.98, crit: 0.28 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Vital Strike",        dmg: 10, range: 2.8, tag: "soul_cut" },
        heavy:    { name: "Mutilate Blitz",      dmg: 21, range: 3.3, tag: "soul_cut", guardBreak: true },
        special:  { name: "Dagger Rush",         dmg: 19, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "Ruler's Authority",   dmg: 42, cost: 100, type: "aoe", tag: "heavy_cc" }
      },
      {
        id: "monarch", name: "Shadow Monarch (ARISE)", type: "awakened", control: "full",
        color: 0x9b30ff, aura: 0x160033, scale: 1.05,
        stats: { hp: 132, speed: 0.208, jump: 0.51, dmg: 1.78, def: 1.16, crit: 0.36 },
        drain: 0.14, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Kamish Fang Slash",   dmg: 14, range: 3.1, tag: "soul_cut" },
        heavy:    { name: "Igris & Beru Combo",  dmg: 27, range: 4.0, tag: "soul_cut", guardBreak: true },
        special:  { name: "Shadow Exchange Ambush", dmg: 24, cost: 25, type: "rush", tag: "soul_cut" },
        ultimate: { name: "Domain of the Monarch (ARISE)", dmg: 56, cost: 100, type: "domain", domain: "monarch", tag: "soul_cut" }
      }
    ]
  },

  // 14. DEMON SLAYER — HERO & UNCONTROLLED VILLAIN FORM
  tanjiro: {
    id: "tanjiro",
    name: "TANJIRO KAMADO",
    anime: "Demon Slayer",
    faction: "hero",
    classId: "swordsman",
    hat: "kasa",
    weaponStyle: "katana",
    weakTo: "solar",
    weaknessNote: "Demon King Tanjiro is berserk and takes extra damage from Solar / Sun-blade strikes.",
    forms: [
      {
        id: "water", name: "Water Breathing", type: "heroic", control: "full",
        color: 0x00b7ff, aura: 0x66e0ff, scale: 0.96,
        stats: { hp: 104, speed: 0.166, jump: 0.46, dmg: 1.08, def: 1.08, crit: 0.18 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Water Surface Slash", dmg: 9,  range: 2.9, tag: "sea_prism" },
        heavy:    { name: "Water Wheel",         dmg: 19, range: 3.2, tag: "sea_prism", guardBreak: true },
        special:  { name: "Striking Tide",       dmg: 17, cost: 25, type: "rush", tag: "sea_prism" },
        ultimate: { name: "Constant Flux Dragon",dmg: 38, cost: 100, type: "aoe", tag: "sea_prism" }
      },
      {
        id: "sun", name: "Sun Breathing: Hinokami", type: "heroic", control: "full",
        color: 0xff5500, aura: 0xffaa00, scale: 0.98,
        stats: { hp: 118, speed: 0.188, jump: 0.49, dmg: 1.50, def: 1.10, crit: 0.26 },
        drain: 0.10, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Dance (Enbu)",        dmg: 12, range: 3.1, tag: "solar" },
        heavy:    { name: "Solar Heat Haze",     dmg: 24, range: 3.5, tag: "solar", guardBreak: true },
        special:  { name: "Dragon Sun Halo Head Dance", dmg: 22, cost: 25, type: "rush", tag: "solar" },
        ultimate: { name: "Thirteenth Form",     dmg: 48, cost: 100, type: "domain", domain: "solar", tag: "solar" }
      },
      {
        id: "dkt", name: "Demon King Tanjiro (Uncontrolled)", type: "villain", control: "uncontrolled",
        color: 0xff1144, aura: 0x22000a, scale: 1.04,
        stats: { hp: 138, speed: 0.198, jump: 0.50, dmg: 1.72, def: 1.18, crit: 0.30 },
        drain: 0.22, hpBurn: 0, berserkRate: 0.40,
        normal:   { name: "Blood Tendril Whip",  dmg: 14, range: 3.5, tag: "soul_cut" },
        heavy:    { name: "Abyssal Claw",        dmg: 26, range: 3.8, tag: "heavy_cc", guardBreak: true },
        special:  { name: "Crimson Energy Blast",dmg: 24, cost: 25, type: "projectile", tag: "soul_cut" },
        ultimate: { name: "Progenitor Shockwave",dmg: 52, cost: 100, type: "aoe", tag: "heavy_cc" }
      }
    ]
  },

  // 15. ATTACK ON TITAN — ANTI-HERO / VILLAIN
  eren: {
    id: "eren",
    name: "EREN YEAGER",
    anime: "Attack on Titan",
    faction: "villain",
    classId: "brawler",
    hat: "hood",
    weaponStyle: "daggers",
    weakTo: "soul_cut",
    weaknessNote: "Titan forms have larger hurtboxes and slower jump recovery.",
    forms: [
      {
        id: "scout", name: "ODM Survey Corps", type: "heroic", control: "full",
        color: 0x3dff8b, aura: 0x118844, scale: 1.0,
        stats: { hp: 102, speed: 0.188, jump: 0.52, dmg: 1.12, def: 0.98, crit: 0.22 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Dual Ultrahard Slash",dmg: 9,  range: 2.9, tag: "soul_cut" },
        heavy:    { name: "Spinning Nape Cut",   dmg: 20, range: 3.3, tag: "soul_cut", guardBreak: true },
        special:  { name: "Thunder Spear Volley",dmg: 20, cost: 25, type: "projectile", tag: "heavy_cc" },
        ultimate: { name: "ODM Omni-Blitz",      dmg: 40, cost: 100, type: "rush", tag: "soul_cut" }
      },
      {
        id: "titan", name: "Attack Titan (Berserk)", type: "berserk", control: "partial",
        color: 0xff4422, aura: 0xff8800, scale: 1.24,
        stats: { hp: 150, speed: 0.145, jump: 0.40, dmg: 1.68, def: 1.24, crit: 0.24 },
        drain: 0.14, hpBurn: 0, berserkRate: 0.18,
        normal:   { name: "Hardened Knuckle",    dmg: 14, range: 3.5, tag: "heavy_cc" },
        heavy:    { name: "Warhammer Crystal Spike", dmg: 27, range: 4.2, tag: "heavy_cc", guardBreak: true },
        special:  { name: "Titan Roar Quake",    dmg: 22, cost: 25, type: "aoe", tag: "heavy_cc" },
        ultimate: { name: "The Rumbling",        dmg: 54, cost: 100, type: "domain", domain: "eclipse", tag: "heavy_cc" }
      }
    ]
  },

  // 16. ONE-PUNCH MAN — LIMIT-BREAKER
  saitama: {
    id: "saitama",
    name: "SAITAMA",
    anime: "One-Punch Man",
    faction: "hero",
    classId: "limitbreaker",
    hat: "none",
    weaponStyle: "fists",
    weakTo: "exhaust",
    weaknessNote: "Casual Hero holds back until Serious Mode unlocks; slower energy gain.",
    forms: [
      {
        id: "casual", name: "Casual Hero", type: "heroic", control: "full",
        color: 0xffd34d, aura: 0xffffff, scale: 1.0,
        stats: { hp: 130, speed: 0.160, jump: 0.48, dmg: 1.05, def: 1.22, crit: 0.16 },
        drain: 0, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Normal Punch",        dmg: 10, range: 2.8, tag: "taijutsu" },
        heavy:    { name: "Consecutive Normal Punches", dmg: 21, range: 3.2, tag: "taijutsu", guardBreak: true },
        special:  { name: "Serious Sideways Jumps", dmg: 18, cost: 25, type: "rush", tag: "taijutsu" },
        ultimate: { name: "Serious Table Flip",  dmg: 44, cost: 100, type: "aoe", tag: "heavy_cc" }
      },
      {
        id: "serious", name: "Serious Series", type: "awakened", control: "full", unlockChapter: 10,
        color: 0xff2200, aura: 0xffcc00, scale: 1.03,
        stats: { hp: 150, speed: 0.215, jump: 0.56, dmg: 1.98, def: 1.32, crit: 0.35 },
        drain: 0.22, hpBurn: 0, berserkRate: 0,
        normal:   { name: "Zero-Limiter Jab",    dmg: 16, range: 3.1, tag: "taijutsu" },
        heavy:    { name: "Serious Headbutt",    dmg: 30, range: 3.5, tag: "heavy_cc", guardBreak: true },
        special:  { name: "Omni-Directional Serious Punch", dmg: 28, cost: 25, type: "rush", tag: "taijutsu" },
        ultimate: { name: "SERIOUS PUNCH",       dmg: 62, cost: 100, type: "domain", domain: "silver", tag: "heavy_cc" }
      }
    ]
  }
};

// --- 12 Legendary Weapons (Unlocked Exclusively Through Story Chapters) ---
export const LEGENDARY_WEAPONS = {
  enma:          { id: "enma",          name: "Enma (Great Grade Blade)",    unlockChapter: 1,  dmgBonus: 0.14, speedBonus: 0,     energyBonus: 0.10, parryBonus: 0, tag: "soul_cut",  color: 0xc05cff, perk: "+14% Damage & Haki Surge" },
  isoh:          { id: "isoh",          name: "Inverted Spear of Heaven",    unlockChapter: 2,  dmgBonus: 0.12, speedBonus: 0.01,  energyBonus: 0.05, parryBonus: 1, tag: "soul_cut",  guardPierce: true, color: 0x00eaff, perk: "Pierces Guards & Infinity Barriers" },
  kamish:        { id: "kamish",        name: "Kamish's Wrath Daggers",      unlockChapter: 3,  dmgBonus: 0.15, speedBonus: 0.022, energyBonus: 0.05, parryBonus: 0, tag: "soul_cut",  color: 0x9b30ff, perk: "+Speed & High Assassin Crits" },
  red_nichirin:  { id: "red_nichirin",  name: "Crimson Sun Nichirin",        unlockChapter: 4,  dmgBonus: 0.16, speedBonus: 0.008, energyBonus: 0.06, parryBonus: 1, tag: "solar",     burnDmg: 3, color: 0xff4411, perk: "Applies Solar Burn on Heavy Hits" },
  yoru:          { id: "yoru",          name: "Supreme Blade Yoru",          unlockChapter: 5,  dmgBonus: 0.18, speedBonus: 0,     energyBonus: 0.08, parryBonus: 2, tag: "soul_cut",  color: 0x3dff8b, perk: "+18% Slash Power & Extended Reach" },
  truth_staff:   { id: "truth_staff",   name: "Six Paths Truth-Seeking Rod", unlockChapter: 6,  dmgBonus: 0.16, speedBonus: 0.01,  energyBonus: 0.16, parryBonus: 2, tag: "exhaust",   color: 0xffd34d, perk: "Drains Enemy Shadow Energy on Hit" },
  kyoka:         { id: "kyoka",         name: "Kyoka Suigetsu",              unlockChapter: 7,  dmgBonus: 0.15, speedBonus: 0.012, energyBonus: 0.12, parryBonus: 6, tag: "soul_cut",  color: 0xe6ccff, perk: "+6 Frames Perfect Parry Window" },
  zangetsu_true: { id: "zangetsu_true", name: "True Twin Zangetsu",          unlockChapter: 8,  dmgBonus: 0.20, speedBonus: 0.014, energyBonus: 0.18, parryBonus: 2, tag: "soul_cut",  color: 0xffd34d, perk: "+20% Damage & +18% Energy Gain" },
  sea_prism_rod: { id: "sea_prism_rod", name: "Admiral Sea-Prism Jitte",     unlockChapter: 9,  dmgBonus: 0.15, speedBonus: 0.005, energyBonus: 0.10, parryBonus: 3, tag: "sea_prism", color: 0x00b7ff, perk: "Counters Devil Fruit & Awakened Forms" },
  eclipse_edge:  { id: "eclipse_edge",  name: "APEX ECLIPSE GODBLADE",       unlockChapter: 10, dmgBonus: 0.24, speedBonus: 0.018, energyBonus: 0.22, parryBonus: 4, tag: "solar",     guardPierce: true, color: 0xffffff, perk: "Final Story Relic: Pierces Guards + Max Surge" },
  playful_cloud: { id: "playful_cloud", name: "Playful Cloud (3-Section)",   unlockChapter: 2,  dmgBonus: 0.17, speedBonus: 0.012, energyBonus: 0.0,  parryBonus: 0, tag: "taijutsu",  color: 0xff3b30, perk: "Pure Taijutsu Multiplier" },
  hakai_gauntlet:{ id: "hakai_gauntlet",name: "Destroyer Hakai Gauntlets",   unlockChapter: 7,  dmgBonus: 0.21, speedBonus: 0.006, energyBonus: 0.10, parryBonus: 0, tag: "heavy_cc",  color: 0xb44cff, perk: "Massive Guard-Break Impact" }
};

// --- 10-Chapter Storyline Campaign (Unlocks Legendary Weapons & Mastered Forms) ---
export const STORY_CHAPTERS = [
  { chapter: 1,  title: "CH 1: Wano Eclipse",        enemy: "zoro",    enemyForm: 1, arena: 0, rewardWeapon: "enma",          unlockForm: "zoro:koh",       lore: "Best the King of Hell beneath the Crimson Eclipse to claim Enma." },
  { chapter: 2,  title: "CH 2: Shibuya Massacre",    enemy: "sukuna",  enemyForm: 1, arena: 1, rewardWeapon: "isoh",          unlockForm: null,             lore: "Survive Malevolent Shrine to forge the Inverted Spear of Heaven." },
  { chapter: 3,  title: "CH 3: Jeju Shadow Gate",    enemy: "jinwoo",  enemyForm: 1, arena: 2, rewardWeapon: "kamish",        unlockForm: null,             lore: "Overcome the Shadow Monarch's army to claim Kamish's Wrath." },
  { chapter: 4,  title: "CH 4: Infinity Fortress",   enemy: "tanjiro", enemyForm: 2, arena: 0, rewardWeapon: "red_nichirin",  unlockForm: null,             lore: "Purify Demon King Tanjiro to temper the Crimson Sun Nichirin." },
  { chapter: 5,  title: "CH 5: Drums of Onigashima", enemy: "luffy",   enemyForm: 4, arena: 1, rewardWeapon: "yoru",          unlockForm: "luffy:g5_ctrl",  lore: "Tame Uncontrolled Gear 5 Nika to unlock Partial Control & Yoru." },
  { chapter: 6,  title: "CH 6: Fourth Great War",    enemy: "madara",  enemyForm: 1, arena: 2, rewardWeapon: "truth_staff",   unlockForm: "naruto:baryon",  lore: "Shatter Infinite Tsukuyomi to unlock Baryon Mode & Ultra Ego." },
  { chapter: 7,  title: "CH 7: Hueco Hypnosis",      enemy: "aizen",   enemyForm: 1, arena: 0, rewardWeapon: "kyoka",         unlockForm: "goku:mui",       lore: "See past Complete Hypnosis to unlock Mastered Ultra Instinct." },
  { chapter: 8,  title: "CH 8: Thousand-Year Blood", enemy: "ichigo",  enemyForm: 2, arena: 1, rewardWeapon: "zangetsu_true", unlockForm: "ichigo:hos",     lore: "Subdue Vasto Lorde Hollow to forge True Twin Zangetsu." },
  { chapter: 9,  title: "CH 9: The Rumbling Wall",   enemy: "eren",    enemyForm: 1, arena: 2, rewardWeapon: "sea_prism_rod", unlockForm: null,             lore: "Halt the Attack Titan's rampage to claim the Admiral Jitte." },
  { chapter: 10, title: "CH 10: Limitless Apex",     enemy: "saitama", enemyForm: 1, arena: 0, rewardWeapon: "eclipse_edge",  unlockForm: "saitama:serious",lore: "Endure Serious Series in the final singularity to claim the Apex Godblade." }
];

// --- 5 Hidden Secret Arts Combos (Input sequence within 1.5s triggers Secret Finisher) ---
export const SECRET_ARTS = [
  { id: "eclipse_zero",  name: "SECRET ART: ECLIPSE ZERO",     seq: ["block", "dash", "heavy", "plasma"], dmgMul: 2.35, cost: 40, color: 0xffd34d, tag: "soul_cut" },
  { id: "nika_reality",  name: "SECRET ART: REALITY CRUSH",    seq: ["jump", "light", "light", "heavy"],  dmgMul: 2.15, cost: 35, color: 0xffffff, tag: "heavy_cc" },
  { id: "godslayer_cut", name: "SECRET ART: GODSLAYER CUT",    seq: ["dash", "block", "light", "super"],  dmgMul: 2.60, cost: 60, color: 0xff2255, tag: "soul_cut" },
  { id: "void_paradox",  name: "SECRET ART: INFINITY PARADOX", seq: ["plasma", "dash", "light", "heavy"], dmgMul: 2.25, cost: 45, color: 0x00eaff, tag: "solar" },
  { id: "shadow_arise",  name: "SECRET ART: SOVEREIGN ARISE",  seq: ["block", "light", "dash", "super"],  dmgMul: 2.50, cost: 55, color: 0xb44cff, tag: "exhaust" }
];
