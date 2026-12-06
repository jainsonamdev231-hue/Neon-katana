import express from "express";
import cors from "cors";
import http from "http";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { WebSocketServer } from "ws";

const PORT = Number(process.env.PORT || 3000);
const SECRET = process.env.AUTH_SECRET || "dev-secret-replace-in-render-env";
const MAX_ROOMS = Number(process.env.MAX_ROOMS || 250);
const RATE_LIMIT = Number(process.env.RATE_LIMIT_PER_MIN || 120);
const DB_FILE = path.resolve("./users-db.json");
const DB_TMP = path.resolve("./users-db.tmp.json");

const app = express();
app.use(cors());
app.use(express.json({ limit: "300kb" }));

// --- Simple Memory Rate Limiter (Protects Free Tier From Spam) ---
const ipHits = new Map();
setInterval(() => ipHits.clear(), 60_000);

app.use((req, res, next) => {
  if (req.path === "/health") return next();
  const ip = req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() || req.socket.remoteAddress || "unknown";
  const count = (ipHits.get(ip) || 0) + 1;
  ipHits.set(ip, count);
  if (count > RATE_LIMIT) return res.status(429).json({ error: "Too many requests. Slow down." });
  next();
});

// --- Atomic Persistent User Database ---
let users = new Map();
let saveTimer = null;

async function loadDB() {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw);
    users = new Map(Object.entries(parsed));
    console.log(`Loaded ${users.size} accounts from disk.`);
  } catch (_) {
    users = new Map();
  }
}

function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    try {
      const payload = JSON.stringify(Object.fromEntries(users), null, 2);
      await fs.writeFile(DB_TMP, payload, "utf8");
      await fs.rename(DB_TMP, DB_FILE);
    } catch (err) {
      console.error("DB save warning:", err.message);
    }
  }, 400);
}

// --- Crypto Helpers ---
function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, key] = stored.split(":");
  const hashBuf = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  return keyBuf.length === hashBuf.length && crypto.timingSafeEqual(keyBuf, hashBuf);
}

function signToken(username) {
  const payload = Buffer.from(JSON.stringify({ u: username, iat: Date.now() })).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")).u;
  } catch (_) {
    return null;
  }
}

function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "").trim();
  const username = verifyToken(token);
  if (!username || !users.has(username)) return res.status(401).json({ error: "Invalid or expired session." });
  req.username = username;
  req.userRecord = users.get(username);
  next();
}

function createDefaultProfile(username) {
  return {
    username,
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
    bestWave: 0,
    matchHistory: [],
    updatedAt: Date.now()
  };
}

function getRankTitle(elo) {
  if (elo >= 2000) return "GOD OF ECLIPSE";
  if (elo >= 1700) return "YONKO / MONARCH";
  if (elo >= 1450) return "SPECIAL GRADE";
  if (elo >= 1250) return "HASHIRA / CAPTAIN";
  if (elo >= 1100) return "JONIN";
  return "GENIN";
}

function calcEloDelta(winnerElo, loserElo) {
  const expected = 1 / (1 + Math.pow(10, (loserElo - winnerElo) / 400));
  return Math.max(8, Math.round(32 * (1 - expected)));
}

// --- REST Endpoints ---
app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    version: "2.0.0-apex",
    uptimeSec: Math.floor(process.uptime()),
    accounts: users.size,
    activeRooms: rooms.size,
    onlineClients: wss.clients.size
  });
});

app.post("/api/register", (req, res) => {
  const username = String(req.body?.username || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return res.status(400).json({ error: "Username must be 3-20 lowercase letters, numbers, or underscores." });
  }
  if (password.length < 6 || password.length > 64) {
    return res.status(400).json({ error: "Password must be 6-64 characters." });
  }
  if (users.has(username)) return res.status(409).json({ error: "Username already exists." });

  const profile = createDefaultProfile(username);
  users.set(username, { passHash: hashPassword(password), profile });
  scheduleSave();
  res.json({ token: signToken(username), profile });
});

app.post("/api/login", (req, res) => {
  const username = String(req.body?.username || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const record = users.get(username);
  if (!record || !verifyPassword(password, record.passHash)) {
    return res.status(401).json({ error: "Invalid username or password." });
  }
  res.json({ token: signToken(username), profile: record.profile });
});

app.get("/api/profile", requireAuth, (req, res) => {
  res.json({ profile: req.userRecord.profile });
});

app.post("/api/save", requireAuth, (req, res) => {
  const p = req.userRecord.profile;
  const inc = req.body?.profile || {};
  const uniq = (arr, max) => [...new Set((Array.isArray(arr) ? arr : []).map(String))].slice(0, max);

  p.storyChapter = Math.max(p.storyChapter, clampInt(inc.storyChapter, 1, 20, p.storyChapter));
  p.completedChapters = uniq([...p.completedChapters, ...(inc.completedChapters || [])], 20);
  p.unlockedWeapons = uniq([...p.unlockedWeapons, ...(inc.unlockedWeapons || [])], 40);
  p.masteredForms = uniq([...p.masteredForms, ...(inc.masteredForms || [])], 60);
  p.equippedWeapon = inc.equippedWeapon ? String(inc.equippedWeapon).slice(0, 40) : null;
  p.favoriteFighter = inc.favoriteFighter ? String(inc.favoriteFighter).slice(0, 30) : p.favoriteFighter;
  p.bestWave = Math.max(p.bestWave, clampInt(inc.bestWave, 0, 999, p.bestWave));
  p.updatedAt = Date.now();
  scheduleSave();
  res.json({ ok: true, profile: p });
});

app.post("/api/match-result", requireAuth, (req, res) => {
  const p = req.userRecord.profile;
  const won = Boolean(req.body?.won);
  const opponentName = String(req.body?.opponent || "AI").slice(0, 20);
  const fighterUsed = String(req.body?.fighter || "luffy").slice(0, 24);
  const modePlayed = String(req.body?.mode || "versus").slice(0, 20);
  const opponentElo = clampInt(req.body?.opponentElo, 600, 3000, p.elo);

  if (modePlayed === "online" || modePlayed === "ranked") {
    const delta = calcEloDelta(won ? p.elo : opponentElo, won ? opponentElo : p.elo);
    p.elo = clampInt(won ? p.elo + delta : p.elo - Math.round(delta * 0.8), 600, 3500, p.elo);
    p.rankTitle = getRankTitle(p.elo);
  }
  if (won) {
    p.wins++;
    p.winStreak++;
    p.bestStreak = Math.max(p.bestStreak, p.winStreak);
  } else {
    p.losses++;
    p.winStreak = 0;
  }

  p.matchHistory.unshift({ won, opponent: opponentName, fighter: fighterUsed, mode: modePlayed, at: Date.now() });
  p.matchHistory = p.matchHistory.slice(0, 20);
  p.updatedAt = Date.now();
  scheduleSave();
  res.json({ ok: true, profile: p });
});

app.get("/api/leaderboard", (_req, res) => {
  const list = [...users.values()]
    .map((u) => ({
      username: u.profile.username,
      elo: u.profile.elo,
      rankTitle: u.profile.rankTitle,
      wins: u.profile.wins,
      losses: u.profile.losses,
      bestWave: u.profile.bestWave,
      favoriteFighter: u.profile.favoriteFighter
    }))
    .sort((a, b) => b.elo - a.elo || b.wins - a.wins)
    .slice(0, 30);
  res.json({ leaderboard: list });
});

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : fallback;
}

// --- Real-Time WebSocket Hub (Rooms, Matchmaking, Live Chat & PUBG Voice Mic Signaling) ---
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });
const rooms = new Map();

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return rooms.has(code) ? generateRoomCode() : code;
}

function sendWS(ws, data) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(data));
}

function getPeer(ws) {
  const room = rooms.get(ws.roomCode);
  if (!room) return null;
  return room.host === ws ? room.guest : room.host;
}

function cleanupRoom(ws) {
  if (!ws.roomCode) return;
  const room = rooms.get(ws.roomCode);
  if (!room) return;
  const peer = room.host === ws ? room.guest : room.host;
  sendWS(peer, { type: "OPPONENT_LEFT", message: `${ws.playerName} disconnected.` });
  if (peer) peer.roomCode = null;
  rooms.delete(ws.roomCode);
  ws.roomCode = null;
}

// Heartbeat prevents dead sockets from freezing rooms
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) {
      cleanupRoom(ws);
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, 25_000);

wss.on("connection", (ws) => {
  ws.isAlive = true;
  ws.roomCode = null;
  ws.role = null;
  ws.playerName = "Fighter";
  ws.on("pong", () => { ws.isAlive = true; });

  ws.on("message", (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch (_) { return; }

    if (msg.type === "CREATE_ROOM") {
      if (rooms.size >= MAX_ROOMS) return sendWS(ws, { type: "ERROR", message: "Server rooms full. Try again shortly." });
      cleanupRoom(ws);
      const code = generateRoomCode();
      ws.roomCode = code;
      ws.role = "host";
      ws.playerName = String(msg.name || "Host").slice(0, 18);
      rooms.set(code, {
        code,
        host: ws,
        guest: null,
        hostFighter: String(msg.fighter || "luffy"),
        hostForm: Number(msg.form || 0),
        hostWeapon: msg.weapon || null,
        arena: Number(msg.arena || 0),
        allowBerserk: msg.allowBerserk !== false,
        createdAt: Date.now()
      });
      sendWS(ws, { type: "ROOM_CREATED", code });
      return;
    }

    if (msg.type === "JOIN_ROOM") {
      const code = String(msg.code || "").toUpperCase().trim();
      const room = rooms.get(code);
      if (!room) return sendWS(ws, { type: "ERROR", message: `Room ${code} not found.` });
      if (room.guest) return sendWS(ws, { type: "ERROR", message: `Room ${code} is already full.` });
      cleanupRoom(ws);
      ws.roomCode = code;
      ws.role = "guest";
      ws.playerName = String(msg.name || "Guest").slice(0, 18);
      room.guest = ws;

      const guestPayload = {
        fighter: String(msg.fighter || "gojo"),
        form: Number(msg.form || 0),
        weapon: msg.weapon || null
      };

      sendWS(room.host, {
        type: "MATCH_READY",
        role: "host",
        code,
        opponent: ws.playerName,
        guest: guestPayload,
        arena: room.arena
      });
      sendWS(room.guest, {
        type: "MATCH_READY",
        role: "guest",
        code,
        opponent: room.host.playerName,
        host: { fighter: room.hostFighter, form: room.hostForm, weapon: room.hostWeapon },
        arena: room.arena
      });
      return;
    }

    if (msg.type === "LEAVE_ROOM") {
      cleanupRoom(ws);
      return;
    }

    const peer = getPeer(ws);
    if (!peer) return;

    // Gameplay sync, Rematch, & WebRTC PUBG-Mic Audio Signaling (SDP / ICE / Mute State)
    if (["GAME_INPUT", "GAME_STATE", "MATCH_EVENT", "REMATCH_REQ", "VOICE_OFFER", "VOICE_ANSWER", "VOICE_ICE", "MIC_STATE"].includes(msg.type)) {
      sendWS(peer, msg);
      return;
    }

    if (msg.type === "CHAT") {
      const text = String(msg.text || "").trim().slice(0, 140);
      if (!text) return;
      const chatPacket = { type: "CHAT", sender: ws.playerName, role: ws.role, text, at: Date.now() };
      sendWS(ws, chatPacket);
      sendWS(peer, chatPacket);
    }
  });

  ws.on("close", () => cleanupRoom(ws));
});

await loadDB();
server.listen(PORT, () => console.log(`Shadow Warfare Apex Server online on port ${PORT}`));
