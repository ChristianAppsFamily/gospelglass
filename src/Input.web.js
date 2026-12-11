import React from 'react';

export default function Input({ begin, move, end }) {
  return (
    <div className="turn-surface" data-testid="turn-surface" aria-hidden="true"
      style={{ position: 'absolute', inset: 0, touchAction: 'none', userSelect: 'none',
        WebkitUserSelect: 'none', WebkitTouchCallout: 'none', cursor: 'grab' }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        const width = event.currentTarget.getBoundingClientRect().width;
        if (!begin(event.pointerId, event.clientX, width)) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.style.cursor = 'grabbing';
      }}
      onPointerMove={(event) => move(event.pointerId, event.clientX)}
      onPointerUp={(event) => {
        move(event.pointerId, event.clientX);
        end(event.pointerId);
      }}
      onLostPointerCapture={(event) => {
        end(event.pointerId);
        event.currentTarget.style.cursor = 'grab';
      }}
      onPointerCancel={(event) => end(event.pointerId)}
      onContextMenu={(event) => event.preventDefault()}
    />
  );
}
