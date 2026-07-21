function formatTime(ms) {
  if (typeof ms !== 'number') return '—';
  return `${ms} ms`;
}

export default function PlayerList({ players, hostId, playerId }) {
  const sorted = [...players].sort((a, b) => b.wins - a.wins);

  return (
    <ul className="player-list">
      {sorted.map((p) => (
        <li key={p.id} className={`player-row ${p.connected ? '' : 'is-disconnected'}`}>
          <div className="player-row-identity">
            <span className={`player-dot ${p.connected ? 'is-connected' : ''}`} />
            <span className="player-row-name">
              {p.name}
              {p.id === playerId && <span className="tag-you">toi</span>}
              {p.id === hostId && <span className="tag-host">hote</span>}
            </span>
          </div>
          <div className="player-row-stats">
            <span className="player-row-wins">{p.wins} victoire{p.wins > 1 ? 's' : ''}</span>
            <span className={`player-row-time ${p.falseStart ? 'is-false-start' : ''}`}>
              {p.falseStart ? 'faux depart' : formatTime(p.lastTimeMs)}
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
