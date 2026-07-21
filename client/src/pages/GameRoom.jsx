import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import PlayerList from '../components/PlayerList.jsx';
import ReflexArena from '../components/ReflexArena.jsx';
import { useSocketContext } from '../context/SocketContext.jsx';
import { ROOM_STATUS } from '../socketEvents.js';

export default function GameRoom() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const {
    playerId,
    playerName,
    room,
    roundResult,
    joinRoom,
    leaveRoom,
    startRound,
    sendReaction,
    errorMessage,
    clearError,
  } = useSocketContext();

  useEffect(() => {
    if (!playerName) {
      navigate('/');
      return;
    }
    joinRoom(roomId).catch(() => navigate('/'));
    // On ne quitte pas la room au demontage : la reconnexion socket s'en
    // charge (voir SocketContext). handleLeave gere la sortie explicite.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  if (!room || room.id !== roomId) {
    return (
      <div className="room-loading">
        <p>Connexion a la room...</p>
      </div>
    );
  }

  const isHost = room.hostId === playerId;
  const myResult = room.players.find((p) => p.id === playerId);
  const winner = roundResult?.winnerId
    ? room.players.find((p) => p.id === roundResult.winnerId)
    : null;

  const handleLeave = () => {
    leaveRoom();
    navigate('/');
  };

  return (
    <div className="game-room">
      {errorMessage && (
        <div className="error-banner" role="alert">
          {errorMessage}
          <button type="button" onClick={clearError} aria-label="Fermer">
            &times;
          </button>
        </div>
      )}

      <div className="game-room-header">
        <div>
          <p className="eyebrow">Room</p>
          <h1>{room.name}</h1>
        </div>
        <div className="game-room-actions">
          {isHost && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={startRound}
              disabled={room.status === ROOM_STATUS.COUNTDOWN || room.status === ROOM_STATUS.LIVE}
            >
              {room.status === ROOM_STATUS.IDLE ? 'Lancer la manche' : 'Relancer une manche'}
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={handleLeave}>
            Quitter
          </button>
        </div>
      </div>

      {!isHost && room.status === ROOM_STATUS.IDLE && (
        <p className="host-wait-hint">En attente que l&apos;hote lance la manche...</p>
      )}

      <div className="game-room-body">
        <ReflexArena
          status={room.status}
          onReact={sendReaction}
          myResult={myResult}
          winnerName={winner?.name}
        />

        <aside className="scoreboard panel">
          <div className="panel-header">
            <h2>Joueurs ({room.players.length})</h2>
          </div>
          <PlayerList players={room.players} hostId={room.hostId} playerId={playerId} />
        </aside>
      </div>
    </div>
  );
}
