export class Player {
  constructor({ id, name, socketId }) {
    this.id = id; // identifiant persistant (survit aux reconnexions)
    this.name = name;
    this.socketId = socketId;
    this.connected = true;
    this.wins = 0;

    // Etat de la manche en cours
    this.lastTimeMs = null; // temps de reaction de la derniere manche jouee
    this.hasReactedThisRound = false;
    this.falseStart = false;
  }

  resetForNewRound() {
    this.lastTimeMs = null;
    this.hasReactedThisRound = false;
    this.falseStart = false;
  }

  toPublicJSON() {
    return {
      id: this.id,
      name: this.name,
      connected: this.connected,
      wins: this.wins,
      lastTimeMs: this.lastTimeMs,
      falseStart: this.falseStart,
      hasReactedThisRound: this.hasReactedThisRound,
    };
  }
}
