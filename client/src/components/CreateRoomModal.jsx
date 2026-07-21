import { useState } from 'react';

export default function CreateRoomModal({ onCreate, creating }) {
  const [roomName, setRoomName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate(roomName.trim());
    setRoomName('');
  };

  return (
    <form className="create-room-form" onSubmit={handleSubmit}>
      <label className="field-label" htmlFor="room-name">
        Nom de la room
      </label>
      <div className="create-room-row">
        <input
          id="room-name"
          type="text"
          maxLength={32}
          placeholder="Ex. Arene rapide"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={creating}>
          {creating ? 'Creation...' : 'Creer la room'}
        </button>
      </div>
    </form>
  );
}
