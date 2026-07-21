const STATUS_LABELS = {
  idle: 'en attente',
  countdown: 'en cours',
  live: 'en cours',
  result: 'en cours',
};

export default function RoomList({ rooms, onJoin, joiningRoomId }) {
  if (rooms.length === 0) {
    return (
      <div className="empty-state">
        <p>Aucune room ouverte pour le moment.</p>
        <p className="empty-state-sub">Cree la premiere et invite d&apos;autres joueurs.</p>
      </div>
    );
  }

  return (
    <ul className="room-list">
      {rooms.map((r) => (
        <li key={r.id} className="room-row">
          <div className="room-row-main">
            <span className="room-row-name">{r.name}</span>
            <span className={`room-row-status status-${r.status}`}>
              {STATUS_LABELS[r.status] ?? r.status}
            </span>
          </div>
          <div className="room-row-meta">
            <span className="room-row-players">
              {r.connectedPlayerCount}/{r.maxPlayers} joueurs
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-small"
              disabled={joiningRoomId === r.id || r.connectedPlayerCount >= r.maxPlayers}
              onClick={() => onJoin(r.id)}
            >
              {joiningRoomId === r.id ? 'Connexion...' : 'Rejoindre'}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
