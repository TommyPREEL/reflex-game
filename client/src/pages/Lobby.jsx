import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import CreateRoomModal from '../components/CreateRoomModal.jsx';
import RoomList from '../components/RoomList.jsx';
import { useSocketContext } from '../context/SocketContext.jsx';

export default function Lobby() {
  const { playerName, updateName, rooms, createRoom, joinRoom, errorMessage, clearError } =
    useSocketContext();
  const navigate = useNavigate();

  const [nameDraft, setNameDraft] = useState(playerName);
  const [editingName, setEditingName] = useState(false);
  const [creating, setCreating] = useState(false);
  const [joiningRoomId, setJoiningRoomId] = useState(null);

  const hasName = playerName.trim().length > 0 && !editingName;

  const handleSaveName = (e) => {
    e.preventDefault();
    const trimmed = nameDraft.trim();
    if (trimmed) {
      updateName(trimmed);
      setEditingName(false);
    }
  };

  const handleCreate = async (roomName) => {
    setCreating(true);
    try {
      const roomId = await createRoom(roomName);
      navigate(`/room/${roomId}`);
    } catch (err) {
      // errorMessage est deja gere via le contexte pour les erreurs serveur ;
      // ce catch couvre les erreurs de transport locales.
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  const handleJoin = async (roomId) => {
    setJoiningRoomId(roomId);
    try {
      await joinRoom(roomId);
      navigate(`/room/${roomId}`);
    } catch (err) {
      console.error(err);
    } finally {
      setJoiningRoomId(null);
    }
  };

  return (
    <div className="lobby">
      <section className="hero-panel">
        <p className="eyebrow">Duel de reflexes</p>
        <h1>
          Le point s&apos;allume.
          <br />
          Le plus rapide gagne.
        </h1>
        <p className="hero-copy">
          Cree une room, invite tes adversaires et appuie sur <kbd>Espace</kbd> a l&apos;instant
          ou le disque s&apos;illumine. Un faux depart et c&apos;est termine pour la manche.
        </p>
      </section>

      {!hasName ? (
        <form className="name-form" onSubmit={handleSaveName}>
          <label className="field-label" htmlFor="player-name">
            Ton pseudo
          </label>
          <div className="create-room-row">
            <input
              id="player-name"
              type="text"
              maxLength={24}
              placeholder="Ex. Nova"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              autoFocus
            />
            <button type="submit" className="btn btn-primary">
              Valider
            </button>
          </div>
        </form>
      ) : (
        <>
          {errorMessage && (
            <div className="error-banner" role="alert">
              {errorMessage}
              <button type="button" onClick={clearError} aria-label="Fermer">
                &times;
              </button>
            </div>
          )}

          <section className="panel">
            <div className="panel-header">
              <h2>Creer une room</h2>
            </div>
            <CreateRoomModal onCreate={handleCreate} creating={creating} />
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>Rooms ouvertes</h2>
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  setNameDraft(playerName);
                  setEditingName(true);
                }}
              >
                Pseudo : {playerName} (modifier)
              </button>
            </div>
            <RoomList rooms={rooms} onJoin={handleJoin} joiningRoomId={joiningRoomId} />
          </section>
        </>
      )}
    </div>
  );
}
