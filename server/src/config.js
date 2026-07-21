export const CONFIG = {
  PORT: process.env.PORT || 4000,
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || 'http://localhost:5173',

  // Duree pendant laquelle un joueur deconnecte reste "en attente"
  // dans la room avant d'etre definitivement retire (en ms).
  RECONNECT_GRACE_MS: Number(process.env.RECONNECT_GRACE_MS || 30_000),

  // Delai aleatoire (ms) entre le lancement d'une manche et l'apparition
  // du point lumineux.
  MIN_COUNTDOWN_MS: 2000,
  MAX_COUNTDOWN_MS: 6000,

  // Temps max (ms) laisse aux joueurs pour reagir une fois le point allume
  // avant que la manche ne soit cloturee automatiquement.
  ROUND_TIMEOUT_MS: 5000,

  // Nombre de joueurs max par room.
  MAX_PLAYERS_PER_ROOM: 8,
};
