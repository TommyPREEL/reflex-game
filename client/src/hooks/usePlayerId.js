const PLAYER_ID_KEY = 'reflex.playerId';
const PLAYER_NAME_KEY = 'reflex.playerName';

function randomId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/** Recupere (ou cree) l'identifiant persistant du joueur, stocke en localStorage. */
export function getOrCreatePlayerId() {
  let id = localStorage.getItem(PLAYER_ID_KEY);
  if (!id) {
    id = randomId();
    localStorage.setItem(PLAYER_ID_KEY, id);
  }
  return id;
}

export function getStoredPlayerName() {
  return localStorage.getItem(PLAYER_NAME_KEY) || '';
}

export function storePlayerName(name) {
  localStorage.setItem(PLAYER_NAME_KEY, name);
}
