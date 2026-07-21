import { useEffect, useRef, useState } from 'react';

import { ROOM_STATUS } from '../socketEvents.js';

const STATUS_TEXT = {
  [ROOM_STATUS.IDLE]: "En attente du lancement de la manche",
  [ROOM_STATUS.COUNTDOWN]: 'Prepare-toi... ne clique pas trop tot',
  [ROOM_STATUS.LIVE]: 'MAINTENANT !',
  [ROOM_STATUS.RESULT]: 'Manche terminee',
};

export default function ReflexArena({ status, onReact, myResult, winnerName }) {
  const [pulseKey, setPulseKey] = useState(0);
  const hasReactedRef = useRef(false);

  useEffect(() => {
    if (status === ROOM_STATUS.COUNTDOWN) {
      hasReactedRef.current = false;
    }
  }, [status]);

  useEffect(() => {
    const handleKeydown = (e) => {
      if (e.code !== 'Space') return;
      e.preventDefault();
      if (status !== ROOM_STATUS.COUNTDOWN && status !== ROOM_STATUS.LIVE) return;
      if (hasReactedRef.current) return;
      hasReactedRef.current = true;
      setPulseKey((k) => k + 1);
      onReact();
    };

    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [status, onReact]);

  const handleDiscClick = () => {
    if (status !== ROOM_STATUS.COUNTDOWN && status !== ROOM_STATUS.LIVE) return;
    if (hasReactedRef.current) return;
    hasReactedRef.current = true;
    setPulseKey((k) => k + 1);
    onReact();
  };

  return (
    <div className="arena">
      <button
        type="button"
        className={`arena-disc status-${status}`}
        onClick={handleDiscClick}
        aria-live="polite"
        aria-label={STATUS_TEXT[status]}
        key={pulseKey}
      >
        <span className="arena-disc-inner">
          {status === ROOM_STATUS.RESULT ? (
            <>
              <span className="arena-result-label">
                {winnerName ? `${winnerName} gagne` : 'Aucun gagnant'}
              </span>
              {myResult?.falseStart ? (
                <span className="arena-result-time is-false-start">faux depart</span>
              ) : typeof myResult?.lastTimeMs === 'number' ? (
                <span className="arena-result-time">{myResult.lastTimeMs} ms</span>
              ) : (
                <span className="arena-result-time">—</span>
              )}
            </>
          ) : (
            <span className="arena-status-label">{STATUS_TEXT[status]}</span>
          )}
        </span>
      </button>
      <p className="arena-hint">
        Appuie sur <kbd>Espace</kbd> (ou clique le disque) des qu&apos;il s&apos;illumine.
      </p>
    </div>
  );
}
