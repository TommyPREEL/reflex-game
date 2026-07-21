import { CONFIG } from '../config.js';
import { ROOM_STATUS, SOCKET_EVENTS } from '../socketEvents.js';
import { Player } from './Player.js';

/**
 * Represente une room de jeu : ses joueurs, son hote et l'etat de la
 * manche de reflexe en cours. Chaque Room possede une reference vers
 * l'instance Socket.IO afin de diffuser ses evenements aux joueurs.
 */
export class Room {
  constructor({ id, name, io }) {
    this.id = id;
    this.name = name;
    this.io = io;

    /** @type {Map<string, Player>} playerId -> Player */
    this.players = new Map();
    this.hostId = null;

    this.status = ROOM_STATUS.IDLE;
    this.lightOnAt = null; // timestamp serveur (ms) de l'apparition du point

    this._countdownTimer = null;
    this._roundTimeoutTimer = null;
    this._disconnectTimers = new Map(); // playerId -> timeout de suppression
  }

  get playerCount() {
    return this.players.size;
  }

  get connectedPlayerCount() {
    return [...this.players.values()].filter((p) => p.connected).length;
  }

  isEmpty() {
    // Une room est consideree vide si plus personne n'est ni connecte
    // ni en attente de reconnexion.
    return this.players.size === 0;
  }

  // ---------------------------------------------------------------------
  // Gestion des joueurs
  // ---------------------------------------------------------------------

  addPlayer({ id, name, socketId }) {
    const existing = this.players.get(id);
    if (existing) {
      // Reconnexion d'un joueur deja connu de cette room
      existing.socketId = socketId;
      existing.connected = true;
      this._clearDisconnectTimer(id);
      return existing;
    }

    if (this.playerCount >= CONFIG.MAX_PLAYERS_PER_ROOM) {
      throw new Error('La room est complete.');
    }

    const player = new Player({ id, name, socketId });
    this.players.set(id, player);

    if (!this.hostId) {
      this.hostId = id;
    }

    return player;
  }

  /** Marque un joueur comme deconnecte mais le conserve un moment (grace period). */
  markPlayerDisconnected(playerId, onExpire) {
    const player = this.players.get(playerId);
    if (!player) return;

    player.connected = false;

    this._clearDisconnectTimer(playerId);
    const timer = setTimeout(() => {
      this.players.delete(playerId);
      this._disconnectTimers.delete(playerId);
      this._reassignHostIfNeeded();
      onExpire?.();
    }, CONFIG.RECONNECT_GRACE_MS);

    this._disconnectTimers.set(playerId, timer);
  }

  removePlayer(playerId) {
    this._clearDisconnectTimer(playerId);
    this.players.delete(playerId);
    this._reassignHostIfNeeded();
  }

  _clearDisconnectTimer(playerId) {
    const t = this._disconnectTimers.get(playerId);
    if (t) {
      clearTimeout(t);
      this._disconnectTimers.delete(playerId);
    }
  }

  _reassignHostIfNeeded() {
    if (this.hostId && this.players.has(this.hostId)) return;
    const next = [...this.players.values()].find((p) => p.connected) ?? [...this.players.values()][0];
    this.hostId = next ? next.id : null;
  }

  // ---------------------------------------------------------------------
  // Logique de jeu : manche de reflexe
  // ---------------------------------------------------------------------

  /** Lance une nouvelle manche. Reserve a l'hote (verifie par l'appelant). */
  startRound() {
    this._clearTimers();

    for (const player of this.players.values()) {
      player.resetForNewRound();
    }

    this.status = ROOM_STATUS.COUNTDOWN;
    this.lightOnAt = null;
    this._broadcastState();

    const delay =
      CONFIG.MIN_COUNTDOWN_MS +
      Math.random() * (CONFIG.MAX_COUNTDOWN_MS - CONFIG.MIN_COUNTDOWN_MS);

    this._countdownTimer = setTimeout(() => this._triggerLight(), delay);
  }

  _triggerLight() {
    this.status = ROOM_STATUS.LIVE;
    this.lightOnAt = Date.now();

    this.io.to(this.id).emit(SOCKET_EVENTS.GAME_LIGHT_ON, {
      lightOnAt: this.lightOnAt,
    });
    this._broadcastState();

    this._roundTimeoutTimer = setTimeout(() => this._finishRound(), CONFIG.ROUND_TIMEOUT_MS);
  }

  /** Traite l'appui sur espace d'un joueur. */
  handleReaction(playerId, clientSentAt) {
    const player = this.players.get(playerId);
    if (!player || !player.connected) return;
    if (player.hasReactedThisRound) return; // deja pris en compte

    if (this.status === ROOM_STATUS.COUNTDOWN) {
      // Appui avant l'apparition du point lumineux : faux depart.
      player.hasReactedThisRound = true;
      player.falseStart = true;
      player.lastTimeMs = null;
      this._broadcastState();
      return;
    }

    if (this.status !== ROOM_STATUS.LIVE) return;

    const elapsed = Date.now() - this.lightOnAt;
    player.hasReactedThisRound = true;
    player.falseStart = false;
    player.lastTimeMs = elapsed;
    this._broadcastState();

    const allConnectedReacted = [...this.players.values()]
      .filter((p) => p.connected)
      .every((p) => p.hasReactedThisRound);

    if (allConnectedReacted) {
      this._finishRound();
    }
  }

  _finishRound() {
    if (this.status === ROOM_STATUS.RESULT) return; // deja finalisee
    clearTimeout(this._roundTimeoutTimer);
    clearTimeout(this._countdownTimer);

    this.status = ROOM_STATUS.RESULT;

    const validTimes = [...this.players.values()].filter(
      (p) => p.connected && !p.falseStart && typeof p.lastTimeMs === 'number'
    );

    let winner = null;
    if (validTimes.length > 0) {
      winner = validTimes.reduce((best, p) => (p.lastTimeMs < best.lastTimeMs ? p : best));
      winner.wins += 1;
    }

    this.io.to(this.id).emit(SOCKET_EVENTS.GAME_ROUND_RESULT, {
      winnerId: winner ? winner.id : null,
      results: [...this.players.values()].map((p) => p.toPublicJSON()),
    });
    this._broadcastState();
  }

  _clearTimers() {
    if (this._countdownTimer) clearTimeout(this._countdownTimer);
    if (this._roundTimeoutTimer) clearTimeout(this._roundTimeoutTimer);
    this._countdownTimer = null;
    this._roundTimeoutTimer = null;
  }

  destroy() {
    this._clearTimers();
    for (const t of this._disconnectTimers.values()) clearTimeout(t);
    this._disconnectTimers.clear();
  }

  // ---------------------------------------------------------------------
  // Serialisation
  // ---------------------------------------------------------------------

  _broadcastState() {
    this.io.to(this.id).emit(SOCKET_EVENTS.ROOM_STATE, this.toPublicJSON());
  }

  toPublicJSON() {
    return {
      id: this.id,
      name: this.name,
      hostId: this.hostId,
      status: this.status,
      players: [...this.players.values()].map((p) => p.toPublicJSON()),
    };
  }

  toLobbySummaryJSON() {
    return {
      id: this.id,
      name: this.name,
      playerCount: this.playerCount,
      connectedPlayerCount: this.connectedPlayerCount,
      status: this.status,
      maxPlayers: CONFIG.MAX_PLAYERS_PER_ROOM,
    };
  }
}
