import { nanoid } from 'nanoid';
import { SOCKET_EVENTS } from '../socketEvents.js';
import { Room } from './Room.js';

export class RoomManager {
  constructor(io) {
    this.io = io;
    /** @type {Map<string, Room>} */
    this.rooms = new Map();
  }

  createRoom(name) {
    const id = nanoid(8);
    const room = new Room({ id, name: name?.trim() || `Room ${id}`, io: this.io });
    this.rooms.set(id, room);
    this.broadcastLobby();
    return room;
  }

  getRoom(roomId) {
    return this.rooms.get(roomId);
  }

  deleteRoomIfEmpty(roomId) {
    const room = this.rooms.get(roomId);
    if (room && room.isEmpty()) {
      room.destroy();
      this.rooms.delete(roomId);
      this.broadcastLobby();
    }
  }

  getLobbySummaries() {
    return [...this.rooms.values()].map((r) => r.toLobbySummaryJSON());
  }

  broadcastLobby() {
    this.io.emit(SOCKET_EVENTS.ROOMS_LIST, this.getLobbySummaries());
  }
}
