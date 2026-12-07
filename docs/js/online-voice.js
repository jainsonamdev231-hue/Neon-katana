// LAYER 4: Render Auth, Cloud Saves, Leaderboard, Rooms, Chat & Fixed PUBG Live Voice (WebRTC + Auto WS Relay)
import { cfg, profile, STORAGE_KEYS, saveSettings, mergeServerProfile } from "./config.js";

const RELAY_SAMPLE_RATE = 8000;
const RELAY_CHUNK_SAMPLES = 1200; // 150ms chunks (~8 KB/sec)

class OnlineVoiceManager {
  constructor() {
    this.token = localStorage.getItem(STORAGE_KEYS.TOKEN) || "";
    this.ws = null;
    this.role = null;       // "host" | "guest" | null
    this.roomCode = null;
    this.opponentName = "Opponent";
    this.handlers = {};

    // WebRTC Voice State
    this.voicePC = null;
    this.localStream = null;
    this.micEnabled = false;
    this.speakerEnabled = true;
    this.remoteAudioEl = null;
    this.pendingIce = [];
    this.p2pConnected = false;
    this.makingOffer = false;

    // Automatic WebSocket Voice Relay Fallback (guarantees voice works on 4G/5G CGNAT)
    this.captureCtx = null;
    this.captureNode = null;
    this.captureGain = null;
    this.captureSource = null;
    this.relayBuffer = [];
    this.playCtx = null;
    this.nextPlayTime = 0;

    // Unlock mobile audio playback on first screen tap so incoming voice is never muted by Chrome/Safari
    window.addEventListener("pointerdown", () => this.unlockVoicePlayback(), { passive: true });
  }

  on(event, fn) { this.handlers[event] = fn; }
  emit(event, data) { if (this.handlers[event]) this.handlers[event](data); }

  getBaseUrl() {
    return (cfg.serverUrl || "").trim().replace(/\/+$/, "");
  }

  setServerUrl(url) {
    cfg.serverUrl = String(url || "").trim().replace(/\/+$/, "");
    saveSettings();
  }

  unlockVoicePlayback() {
    try {
      if (!this.playCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.playCtx = new AC();
      }
      if (this.playCtx && this.playCtx.state === "suspended") {
        this.playCtx.resume().catch(() => {});
      }
      if (this.remoteAudioEl && this.remoteAudioEl.srcObject && this.remoteAudioEl.paused) {
        this.remoteAudioEl.muted = !this.speakerEnabled;
        this.remoteAudioEl.play().catch(() => {});
      }
    } catch (_) {}
  }

  // --- REST API (Auth, Cloud Saves, Match Results, Global Leaderboard) ---
  async api(path, method = "GET", body = null) {
    const base = this.getBaseUrl();
    if (!base) throw new Error("Enter your Render Server URL in Online menu first.");
    const headers = { "Content-Type": "application/json" };
    if (this.token) headers.Authorization = `Bearer ${this.token}`;
    const res = await fetch(`${base}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : null
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Server error (${res.status})`);
    return data;
  }

  async checkHealth() { return this.api("/health", "GET"); }

  async register(username, password) {
    const data = await this.api("/api/register", "POST", { username, password });
    this.token = data.token;
    localStorage.setItem(STORAGE_KEYS.TOKEN, this.token);
    mergeServerProfile(data.profile);
    return data.profile;
  }

  async login(username, password) {
    const data = await this.api("/api/login", "POST", { username, password });
    this.token = data.token;
    localStorage.setItem(STORAGE_KEYS.TOKEN, this.token);
    mergeServerProfile(data.profile);
    return data.profile;
  }

  async syncCloudSave() {
    if (!this.token || !this.getBaseUrl()) return null;
    const data = await this.api("/api/save", "POST", { profile });
    mergeServerProfile(data.profile);
    return data.profile;
  }

  async reportMatchResult({ won, opponent, fighter, mode }) {
    if (!this.token || !this.getBaseUrl()) return null;
    try {
      const data = await this.api("/api/match-result", "POST", { won, opponent, fighter, mode });
      mergeServerProfile(data.profile);
      return data.profile;
    } catch (_) {
      return null;
    }
  }

  async fetchLeaderboard() {
    const data = await this.api("/api/leaderboard", "GET");
    return data.leaderboard || [];
  }

  logout() {
    this.token = "";
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    profile.username = "GUEST";
  }

  // --- WebSocket Matchmaking & Live Chat ---
  connectSocket() {
    return new Promise((resolve, reject) => {
      const base = this.getBaseUrl();
      if (!base) return reject(new Error("Set your Render Server URL first."));
      if (this.ws && this.ws.readyState === WebSocket.OPEN) return resolve();

      const wsUrl = base.replace(/^http/i, "ws") + "/ws";
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => resolve();
      this.ws.onerror = () => reject(new Error("WebSocket failed to connect to Render server."));
      this.ws.onclose = () => {
        this.stopVoice();
        this.emit("disconnected");
      };
      this.ws.onmessage = (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch (_) { return; }
        this.handleSocketMessage(msg);
      };
    });
  }

  sendWS(obj) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(obj));
    }
  }

  async createRoom({ fighter, form, weapon, arena }) {
    this.unlockVoicePlayback();
    await this.connectSocket();
    this.sendWS({
      type: "CREATE_ROOM",
      name: profile.username || "Host",
      fighter, form, weapon, arena
    });
  }

  async joinRoom(code, { fighter, form, weapon }) {
    this.unlockVoicePlayback();
    await this.connectSocket();
    this.sendWS({
      type: "JOIN_ROOM",
      code: String(code || "").toUpperCase().trim(),
      name: profile.username || "Guest",
      fighter, form, weapon
    });
  }

  leaveRoom() {
    this.sendWS({ type: "LEAVE_ROOM" });
    this.stopVoice();
    this.role = null;
    this.roomCode = null;
  }

  sendChat(text) {
    this.sendWS({ type: "CHAT", text });
  }

  handleSocketMessage(msg) {
    switch (msg.type) {
      case "ROOM_CREATED":
        this.roomCode = msg.code;
        this.role = "host";
        this.emit("roomCreated", msg);
        break;
      case "MATCH_READY":
        this.role = msg.role;
        this.roomCode = msg.code;
        this.opponentName = msg.opponent || "Opponent";
        this.emit("matchReady", msg);
        // Prepare peer connection on both sides cleanly without duplicate transceivers
        this.ensurePeerConnection();
        break;
      case "GAME_INPUT":
        this.emit("gameInput", msg.data);
        break;
      case "GAME_STATE":
        this.emit("gameState", msg.data);
        break;
      case "MATCH_EVENT":
        this.emit("matchEvent", msg.data);
        break;
      case "REMATCH_REQ":
        this.emit("rematchReq");
        break;
      case "CHAT":
        this.emit("chat", msg);
        break;
      case "MIC_STATE":
        this.emit("peerMicState", msg);
        break;
      case "VOICE_OFFER":
        this.handleVoiceOffer(msg.sdp);
        break;
      case "VOICE_ANSWER":
        this.handleVoiceAnswer(msg.sdp);
        break;
      case "VOICE_ICE":
        if (msg.relayAudio) {
          this.playRelayedAudio(msg.relayAudio, msg.sr || RELAY_SAMPLE_RATE);
        } else {
          this.handleVoiceIce(msg.candidate);
        }
        break;
      case "OPPONENT_LEFT":
        this.stopVoice();
        this.emit("opponentLeft", msg.message);
        break;
      case "ERROR":
        this.emit("error", msg.message);
        break;
    }
  }

  // --- Fixed WebRTC Voice Connection (Perfect Negotiation + Proper MediaStream + ICE Queue) ---
  ensurePeerConnection() {
    if (this.voicePC) return this.voicePC;
    this.remoteAudioEl = document.getElementById("remoteAudio");
    this.pendingIce = [];
    this.p2pConnected = false;

    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
        { urls: "stun:stun2.l.google.com:19302" },
        { urls: "stun:stun.cloudflare.com:3478" }
      ]
    });

    pc.onicecandidate = (e) => {
      if (e.candidate) this.sendWS({ type: "VOICE_ICE", candidate: e.candidate });
    };

    pc.oniceconnectionstatechange = () => {
      const st = pc.iceConnectionState;
      this.p2pConnected = (st === "connected" || st === "completed");
      if (this.p2pConnected) this.emit("voiceConnected");
    };

    // FIX 1: Always wrap e.track into a MediaStream if e.streams[0] is missing!
    pc.ontrack = (e) => {
      const stream = (e.streams && e.streams[0]) ? e.streams[0] : new MediaStream([e.track]);
      if (this.remoteAudioEl) {
        this.remoteAudioEl.srcObject = stream;
        this.remoteAudioEl.muted = !this.speakerEnabled;
        this.remoteAudioEl.volume = 1.0;
        this.remoteAudioEl.play().catch(() => {});
      }
      this.emit("voiceConnected");
    };

    pc.onnegotiationneeded = async () => {
      try {
        this.makingOffer = true;
        const offer = await pc.createOffer();
        if (pc.signalingState !== "stable") return;
        await pc.setLocalDescription(offer);
        this.sendWS({ type: "VOICE_OFFER", sdp: pc.localDescription });
      } catch (err) {
        console.warn("Voice negotiation warning:", err.message);
      } finally {
        this.makingOffer = false;
      }
    };

    this.voicePC = pc;
    return pc;
  }

  async flushPendingIce() {
    if (!this.voicePC || !this.voicePC.remoteDescription) return;
    while (this.pendingIce.length) {
      const c = this.pendingIce.shift();
      try { await this.voicePC.addIceCandidate(new RTCIceCandidate(c)); } catch (_) {}
    }
  }

  async handleVoiceOffer(sdp) {
    try {
      const pc = this.ensurePeerConnection();
      const polite = this.role === "guest";
      const offerCollision = this.makingOffer || pc.signalingState !== "stable";

      if (offerCollision) {
        if (!polite) return; // Host ignores colliding offer; Guest rolls back cleanly
        await pc.setLocalDescription({ type: "rollback" });
      }

      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      await this.flushPendingIce();
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      this.sendWS({ type: "VOICE_ANSWER", sdp: pc.localDescription });
    } catch (err) {
      console.warn("Voice offer error:", err.message);
    }
  }

  async handleVoiceAnswer(sdp) {
    try {
      if (!this.voicePC || this.voicePC.signalingState !== "have-local-offer") return;
      await this.voicePC.setRemoteDescription(new RTCSessionDescription(sdp));
      await this.flushPendingIce();
    } catch (err) {
      console.warn("Voice answer error:", err.message);
    }
  }

  async handleVoiceIce(candidate) {
    if (!candidate) return;
    try {
      const pc = this.ensurePeerConnection();
      if (pc.remoteDescription && pc.remoteDescription.type) {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } else {
        this.pendingIce.push(candidate);
      }
    } catch (_) {}
  }

  // --- Backup Low-Bandwidth WebSocket Voice Relay (Activates Automatically if P2P is Blocked) ---
  startRelayCapture() {
    if (this.captureCtx || !this.localStream) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.captureCtx = new AC();
      this.captureSource = this.captureCtx.createMediaStreamSource(this.localStream);
      this.captureNode = this.captureCtx.createScriptProcessor(2048, 1, 1);
      this.captureGain = this.captureCtx.createGain();
      this.captureGain.gain.value = 0; // Prevents hearing your own echo

      const srcRate = this.captureCtx.sampleRate || 48000;
      const ratio = srcRate / RELAY_SAMPLE_RATE;
      this.relayBuffer = [];

      this.captureNode.onaudioprocess = (ev) => {
        // Only send over WebSocket relay when mic is ON AND direct WebRTC P2P is not connected
        if (!this.micEnabled || this.p2pConnected || !this.roomCode) return;

        const input = ev.inputBuffer.getChannelData(0);
        for (let pos = 0; pos < input.length; pos += ratio) {
          this.relayBuffer.push(input[Math.floor(pos)]);
        }

        if (this.relayBuffer.length >= RELAY_CHUNK_SAMPLES) {
          const chunk = this.relayBuffer.splice(0, RELAY_CHUNK_SAMPLES);
          // Simple noise gate so background silence isn't sent
          let peak = 0;
          for (let i = 0; i < chunk.length; i++) {
            const a = Math.abs(chunk[i]);
            if (a > peak) peak = a;
          }
          if (peak < 0.012) return;

          // Companded 8-bit encoding for crisp speech at ~8 KB/s
          let bin = "";
          for (let i = 0; i < chunk.length; i++) {
            const s = Math.max(-1, Math.min(1, chunk[i]));
            const comp = (s < 0 ? -1 : 1) * Math.sqrt(Math.abs(s));
            const u8 = Math.max(0, Math.min(255, Math.round((comp * 0.5 + 0.5) * 255)));
            bin += String.fromCharCode(u8);
          }
          this.sendWS({ type: "VOICE_ICE", relayAudio: btoa(bin), sr: RELAY_SAMPLE_RATE });
        }
      };

      this.captureSource.connect(this.captureNode);
      this.captureNode.connect(this.captureGain);
      this.captureGain.connect(this.captureCtx.destination);
    } catch (err) {
      console.warn("Relay capture init skipped:", err.message);
    }
  }

  playRelayedAudio(b64, sampleRate) {
    if (!this.speakerEnabled || this.p2pConnected) return;
    try {
      this.unlockVoicePlayback();
      const ctx = this.playCtx;
      if (!ctx) return;

      const bin = atob(b64);
      const len = bin.length;
      const buf = ctx.createBuffer(1, len, sampleRate);
      const out = buf.getChannelData(0);

      for (let i = 0; i < len; i++) {
        const norm = (bin.charCodeAt(i) / 255) * 2 - 1;
        out[i] = (norm < 0 ? -1 : 1) * norm * norm;
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);

      const now = ctx.currentTime;
      if (this.nextPlayTime < now || this.nextPlayTime > now + 0.5) {
        this.nextPlayTime = now + 0.04;
      }
      src.start(this.nextPlayTime);
      this.nextPlayTime += buf.duration;
    } catch (_) {}
  }

  // --- PUBG-Style Toggle Mic & Speaker ---
  async toggleMic() {
    if (!this.roomCode) return false;
    this.unlockVoicePlayback();

    try {
      const pc = this.ensurePeerConnection();
      if (!this.localStream) {
        this.localStream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
          video: false
        });
        this.micEnabled = true;

        // Attach audio track to WebRTC PC (triggers onnegotiationneeded automatically)
        this.localStream.getAudioTracks().forEach((track) => {
          pc.addTrack(track, this.localStream);
        });

        // Start automatic WebSocket relay backup (stays silent if WebRTC P2P connects)
        this.startRelayCapture();
      } else {
        this.micEnabled = !this.micEnabled;
        this.localStream.getAudioTracks().forEach((t) => { t.enabled = this.micEnabled; });
        if (this.captureCtx && this.captureCtx.state === "suspended" && this.micEnabled) {
          this.captureCtx.resume().catch(() => {});
        }
      }

      this.sendWS({ type: "MIC_STATE", active: this.micEnabled, sender: profile.username });
      return this.micEnabled;
    } catch (err) {
      this.emit("error", "Mic permission denied or unavailable on this device.");
      return false;
    }
  }

  toggleSpeaker() {
    this.speakerEnabled = !this.speakerEnabled;
    this.unlockVoicePlayback();
    if (this.remoteAudioEl) this.remoteAudioEl.muted = !this.speakerEnabled;
    return this.speakerEnabled;
  }

  stopVoice() {
    if (this.captureNode) { try { this.captureNode.disconnect(); } catch (_) {} this.captureNode = null; }
    if (this.captureSource) { try { this.captureSource.disconnect(); } catch (_) {} this.captureSource = null; }
    if (this.captureGain) { try { this.captureGain.disconnect(); } catch (_) {} this.captureGain = null; }
    if (this.captureCtx) { try { this.captureCtx.close(); } catch (_) {} this.captureCtx = null; }
    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
      this.localStream = null;
    }
    if (this.voicePC) {
      this.voicePC.close();
      this.voicePC = null;
    }
    if (this.remoteAudioEl) this.remoteAudioEl.srcObject = null;
    this.pendingIce = [];
    this.relayBuffer = [];
    this.p2pConnected = false;
    this.micEnabled = false;
  }
}

export const net = new OnlineVoiceManager();
