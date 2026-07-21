// Doit rester strictement identique a server/src/socketEvents.js

export const SOCKET_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  CONNECT_ERROR: 'connect_error',

  IDENTIFY: 'identify',
  IDENTIFIED: 'identified',

  ROOMS_LIST: 'rooms:list',
  ROOM_CREATE: 'room:create',
  ROOM_JOIN: 'room:join',
  ROOM_LEAVE: 'room:leave',

  ROOM_STATE: 'room:state',
  ROOM_ERROR: 'room:error',

  GAME_START_ROUND: 'game:startRound',
  GAME_LIGHT_ON: 'game:lightOn',
  GAME_REACTION: 'game:reaction',
  GAME_ROUND_RESULT: 'game:roundResult',
};

export const ROOM_STATUS = {
  IDLE: 'idle',
  COUNTDOWN: 'countdown',
  LIVE: 'live',
  RESULT: 'result',
};
