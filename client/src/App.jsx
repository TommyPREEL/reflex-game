import { Navigate, Route, Routes } from 'react-router-dom';

import { useSocketContext } from './context/SocketContext.jsx';
import GameRoom from './pages/GameRoom.jsx';
import Lobby from './pages/Lobby.jsx';

export default function App() {
  const { connected } = useSocketContext();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">REFLEX</span>
        </div>
        <div className={`conn-pill ${connected ? 'is-online' : 'is-offline'}`}>
          <span className="conn-dot" />
          {connected ? 'connecte' : 'connexion...'}
        </div>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Lobby />} />
          <Route path="/room/:roomId" element={<GameRoom />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
