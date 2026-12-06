// LAYER 4: Render Cloud Auth, ELO Leaderboard, WebSocket Matchmaking, Live Chat & WebRTC PUBG Voice Mic
import { cfg, profile, STORAGE_KEYS, saveSettings, mergeServerProfile } from "./config.js";

class OnlineVoiceManager {
  constructor() {
    this.token = localStorage.getItem(STORAGE_KEYS.TOKEN) || "";
    this.ws = null;
    this.role = null;       // "host" | "guest" | null
    this.roomCode = null;
    this.opponentName = "Opponent";
    this.handlers = {};

    // PUBG-Style WebRTC Voice State
    this.voicePC = null;
    this.localStream = null;
    this.micEnabled = false;
    this.speakerEnabled = true;
    this.micAnalyzer = null;
    this.micData = null;
    this.remoteAudioEl = null;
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

  async checkHealth() {
    return this.api("/health", "GET");
  }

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
    await this.connectSocket();
    this.sendWS({
      type: "CREATE_ROOM",
      name: profile.username || "Host",
      fighter,
      form,
      weapon,
      arena
    });
  }

  async joinRoom(code, { fighter, form, weapon }) {
    await this.connectSocket();
    this.sendWS({
      type: "JOIN_ROOM",
      code: String(code || "").toUpperCase().trim(),
      name: profile.username || "Guest",
      fighter,
      form,
      weapon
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
        // Host initiates silent WebRTC voice channel immediately so PUBG mic toggle is instant
        if (this.role === "host") this.initVoiceConnection(true);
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
        this.handleVoiceIce(msg.candidate);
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

  // --- PUBG-Style Live Voice Mic (WebRTC Audio Stream with Echo Cancellation) ---
  async ensurePeerConnection() {
    if (this.voicePC) return this.voicePC;
    this.remoteAudioEl = document.getElementById("remoteAudio");

    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" }
      ]
    });

    pc.onicecandidate = (e) => {
      if (e.candidate) this.sendWS({ type: "VOICE_ICE", candidate: e.candidate });
    };

    pc.ontrack = (e) => {
      if (this.remoteAudioEl && e.streams[0]) {
        this.remoteAudioEl.srcObject = e.streams[0];
        this.remoteAudioEl.muted = !this.speakerEnabled;
        this.remoteAudioEl.play().catch(() => {});
        this.emit("voiceConnected");
      }
    };

    // Reserve audio transceiver so mic can be toggled ON at any moment mid-fight
    pc.addTransceiver("audio", { direction: "sendrecv" });
    this.voicePC = pc;
    return pc;
  }

  async initVoiceConnection(isInitiator) {
    try {
      const pc = await this.ensurePeerConnection();
      if (isInitiator) {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        this.sendWS({ type: "VOICE_OFFER", sdp: pc.localDescription });
      }
    } catch (err) {
      console.warn("Voice init warning:", err.message);
    }
  }

  async handleVoiceOffer(sdp) {
    try {
      const pc = await this.ensurePeerConnection();
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      this.sendWS({ type: "VOICE_ANSWER", sdp: pc.localDescription });
    } catch (err) {
      console.warn("Voice offer error:", err.message);
    }
  }

  async handleVoiceAnswer(sdp) {
    try {
      if (this.voicePC) await this.voicePC.setRemoteDescription(new RTCSessionDescription(sdp));
    } catch (_) {}
  }

  async handleVoiceIce(candidate) {
    try {
      if (this.voicePC && candidate) await this.voicePC.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (_) {}
  }

  async toggleMic() {
    if (!this.roomCode) return false;
    try {
      const pc = await this.ensurePeerConnection();
      if (!this.localStream) {
        this.localStream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
          video: false
        });
        const track = this.localStream.getAudioTracks()[0];
        const sender = pc.getSenders().find((s) => s.track?.kind === "audio" || !s.track);
        if (sender) await sender.replaceTrack(track);
        else pc.addTrack(track, this.localStream);

        // Renegotiate so opponent hears newly enabled mic
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        this.sendWS({ type: "VOICE_OFFER", sdp: pc.localDescription });
        this.micEnabled = true;
      } else {
        this.micEnabled = !this.micEnabled;
        this.localStream.getAudioTracks().forEach((t) => { t.enabled = this.micEnabled; });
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
    if (this.remoteAudioEl) this.remoteAudioEl.muted = !this.speakerEnabled;
    return this.speakerEnabled;
  }

  stopVoice() {
    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
      this.localStream = null;
    }
    if (this.voicePC) {
      this.voicePC.close();
      this.voicePC = null;
    }
    this.micEnabled = false;
  }
}

export const net = new OnlineVoiceManager();
