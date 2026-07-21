import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';

import { getOrCreatePlayerId, getStoredPlayerName, storePlayerName } from '../hooks/usePlayerId.js';
import { SOCKET_EVENTS } from '../socketEvents.js';

const configuredServerUrl = import.meta.env.VITE_SERVER_URL?.trim();
const SERVER_URL = configuredServerUrl || undefined;

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const socketRef = useRef(null);
  const currentRoomIdRef = useRef(null);
  const playerIdRef = useRef(getOrCreatePlayerId());

  const [connected, setConnected] = useState(false);
  const [playerName, setPlayerName] = useState(getStoredPlayerName());
  const [rooms, setRooms] = useState([]);
  const [room, setRoom] = useState(null);
  const [roundResult, setRoundResult] = useState(null);
  const [lightOnAt, setLightOnAt] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    const socket = io(SERVER_URL, {
      autoConnect: true,
      reconnectionDelay: 800,
      reconnectionDelayMax: 4000,
    });
    socketRef.current = socket;

    const identify = () => {
      socket.emit(SOCKET_EVENTS.IDENTIFY, {
        playerId: playerIdRef.current,
        name: getStoredPlayerName() || 'Joueur',
      });
    };

    socket.on(SOCKET_EVENTS.CONNECT, () => {
      setConnected(true);
      identify();
      // En cas de reconnexion, on retente de rejoindre la room courante.
      if (currentRoomIdRef.current) {
        socket.emit(SOCKET_EVENTS.ROOM_JOIN, { roomId: currentRoomIdRef.current });
      }
    });

    socket.on(SOCKET_EVENTS.DISCONNECT, () => setConnected(false));

    socket.on(SOCKET_EVENTS.ROOMS_LIST, (list) => setRooms(list));

    socket.on(SOCKET_EVENTS.ROOM_STATE, (state) => {
      setRoom(state);
      currentRoomIdRef.current = state.id;
      if (state.status !== 'result') setRoundResult(null);
      if (state.status !== 'live') setLightOnAt(null);
    });

    socket.on(SOCKET_EVENTS.GAME_LIGHT_ON, ({ lightOnAt: t }) => setLightOnAt(t));

    socket.on(SOCKET_EVENTS.GAME_ROUND_RESULT, (payload) => setRoundResult(payload));

    socket.on(SOCKET_EVENTS.ROOM_ERROR, ({ message }) => setErrorMessage(message));

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const updateName = useCallback((name) => {
    storePlayerName(name);
    setPlayerName(name);
    socketRef.current?.emit(SOCKET_EVENTS.IDENTIFY, {
      playerId: playerIdRef.current,
      name,
    });
  }, []);

  const createRoom = useCallback(
    (roomName) =>
      new Promise((resolve, reject) => {
        socketRef.current?.emit(SOCKET_EVENTS.ROOM_CREATE, { roomName }, (res) => {
          if (res?.error) reject(new Error(res.error));
          else resolve(res.roomId);
        });
      }),
    []
  );

  const joinRoom = useCallback(
    (roomId) =>
      new Promise((resolve, reject) => {
        currentRoomIdRef.current = roomId;
        socketRef.current?.emit(SOCKET_EVENTS.ROOM_JOIN, { roomId }, (res) => {
          if (res?.error) reject(new Error(res.error));
          else resolve(res.room);
        });
      }),
    []
  );

  const leaveRoom = useCallback(() => {
    currentRoomIdRef.current = null;
    socketRef.current?.emit(SOCKET_EVENTS.ROOM_LEAVE);
    setRoom(null);
    setRoundResult(null);
    setLightOnAt(null);
  }, []);

  const startRound = useCallback(() => {
    socketRef.current?.emit(SOCKET_EVENTS.GAME_START_ROUND);
  }, []);

  const sendReaction = useCallback(() => {
    socketRef.current?.emit(SOCKET_EVENTS.GAME_REACTION);
  }, []);

  const clearError = useCallback(() => setErrorMessage(null), []);

  const value = useMemo(
    () => ({
      connected,
      playerId: playerIdRef.current,
      playerName,
      updateName,
      rooms,
      room,
      roundResult,
      lightOnAt,
      errorMessage,
      clearError,
      createRoom,
      joinRoom,
      leaveRoom,
      startRound,
      sendReaction,
    }),
    [
      connected,
      playerName,
      updateName,
      rooms,
      room,
      roundResult,
      lightOnAt,
      errorMessage,
      clearError,
      createRoom,
      joinRoom,
      leaveRoom,
      startRound,
      sendReaction,
    ]
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocketContext() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocketContext doit etre utilise dans un SocketProvider');
  return ctx;
}
