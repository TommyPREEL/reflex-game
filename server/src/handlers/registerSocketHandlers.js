import { nanoid } from 'nanoid';
import { SOCKET_EVENTS } from '../socketEvents.js';

/**
 * Attache tous les listeners Socket.IO pour une connexion donnee.
 * `socket.data` porte l'etat propre a la connexion : playerId (persistant
 * cote client via localStorage), name et roomId courant.
 */
export function registerSocketHandlers(io, socket, roomManager) {
  // ---- Identification -----------------------------------------------
  socket.on(SOCKET_EVENTS.IDENTIFY, ({ playerId, name } = {}) => {
    const id = playerId || nanoid(10);
    socket.data.playerId = id;
    socket.data.name = (name || 'Joueur').slice(0, 24);

    socket.emit(SOCKET_EVENTS.IDENTIFIED, { playerId: id });
    socket.emit(SOCKET_EVENTS.ROOMS_LIST, roomManager.getLobbySummaries());
  });

  // ---- Lobby ------------------------------------------------------------
  socket.on(SOCKET_EVENTS.ROOM_CREATE, ({ roomName } = {}, ack) => {
    if (!socket.data.playerId) return ack?.({ error: 'Non identifie.' });

    const room = roomManager.createRoom(roomName);
    joinRoom(room.id);
    ack?.({ roomId: room.id });
  });

  socket.on(SOCKET_EVENTS.ROOM_JOIN, ({ roomId } = {}, ack) => {
    if (!socket.data.playerId) return ack?.({ error: 'Non identifie.' });
    joinRoom(roomId, ack);
  });

  socket.on(SOCKET_EVENTS.ROOM_LEAVE, () => {
    leaveCurrentRoom();
  });

  function joinRoom(roomId, ack) {
    const room = roomManager.getRoom(roomId);
    if (!room) {
      ack?.({ error: "Cette room n'existe plus." });
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: "Cette room n'existe plus." });
      return;
    }

    // Quitte une eventuelle room precedente avant de rejoindre la nouvelle.
    if (socket.data.roomId && socket.data.roomId !== roomId) {
      leaveCurrentRoom();
    }

    try {
      room.addPlayer({
        id: socket.data.playerId,
        name: socket.data.name,
        socketId: socket.id,
      });
    } catch (err) {
      ack?.({ error: err.message });
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, { message: err.message });
      return;
    }

    socket.data.roomId = roomId;
    socket.join(roomId);

    io.to(roomId).emit(SOCKET_EVENTS.ROOM_STATE, room.toPublicJSON());
    roomManager.broadcastLobby();
    ack?.({ room: room.toPublicJSON() });
  }

  function leaveCurrentRoom() {
    const roomId = socket.data.roomId;
    if (!roomId) return;
    const room = roomManager.getRoom(roomId);

    socket.leave(roomId);
    socket.data.roomId = null;

    if (room) {
      room.removePlayer(socket.data.playerId);
      io.to(roomId).emit(SOCKET_EVENTS.ROOM_STATE, room.toPublicJSON());
      roomManager.deleteRoomIfEmpty(roomId);
      roomManager.broadcastLobby();
    }
  }

  // ---- Jeu ---------------------------------------------------------------
  socket.on(SOCKET_EVENTS.GAME_START_ROUND, () => {
    const room = roomManager.getRoom(socket.data.roomId);
    if (!room) return;
    if (room.hostId !== socket.data.playerId) {
      socket.emit(SOCKET_EVENTS.ROOM_ERROR, {
        message: "Seul le maitre de la room peut lancer une manche.",
      });
      return;
    }
    room.startRound();
  });

  socket.on(SOCKET_EVENTS.GAME_REACTION, () => {
    const room = roomManager.getRoom(socket.data.roomId);
    if (!room) return;
    room.handleReaction(socket.data.playerId, Date.now());
  });

  // ---- Deconnexion / reconnexion -----------------------------------------
  socket.on(SOCKET_EVENTS.DISCONNECT, () => {
    const roomId = socket.data.roomId;
    const playerId = socket.data.playerId;
    if (!roomId || !playerId) return;

    const room = roomManager.getRoom(roomId);
    if (!room) return;

    io.to(roomId).emit(SOCKET_EVENTS.ROOM_STATE, room.toPublicJSON());

    room.markPlayerDisconnected(playerId, () => {
      // Le joueur n'est jamais revenu dans le delai de grace : on nettoie.
      io.to(roomId).emit(SOCKET_EVENTS.ROOM_STATE, room.toPublicJSON());
      roomManager.deleteRoomIfEmpty(roomId);
      roomManager.broadcastLobby();
    });

    roomManager.broadcastLobby();
  });
}
