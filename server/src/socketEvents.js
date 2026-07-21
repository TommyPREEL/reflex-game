// Liste centralisee des noms d'evenements Socket.IO.
// Ce fichier est duplique a l'identique cote client (src/socketEvents.js)
// afin d'eviter toute divergence de nommage entre le front et le back.

export const SOCKET_EVENTS = {
  // Cycle de connexion
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  CONNECT_ERROR: 'connect_error',

  // Identification du joueur (reconnexion persistante)
  IDENTIFY: 'identify',
  IDENTIFIED: 'identified',

  // Lobby
  ROOMS_LIST: 'rooms:list',
  ROOM_CREATE: 'room:create',
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',

  // Salle de jeu
  ROOM_STATE: 'room:state',
  ROOM_ERROR: 'room:error',

  // Partie
  GAME_START_ROUND: 'game:startRound',
  GAME_LIGHT_ON: 'game:lightOn',
  GAME_REACTION: 'game:reaction',
  GAME_ROUND_RESULT: 'game:roundResult',
  GAME_COUNTDOWN: 'game:countdown',
};

export const ROOM_STATUS = {
  IDLE: 'idle', // en attente que l'hote lance une manche
  COUNTDOWN: 'countdown', // delai aleatoire avant l'apparition du point lumineux
  LIVE: 'live', // le point lumineux est affiche, on attend les reactions
  RESULT: 'result', // resultats de la manche affiches
};
