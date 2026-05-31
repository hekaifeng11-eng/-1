import { useEffect } from 'react';

export default function CursorSpotlight() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    let target = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    let current = { ...target };

    const publish = () => {
      current.x += (target.x - current.x) * 0.16;
      current.y += (target.y - current.y) * 0.16;
      const nx = (current.x / window.innerWidth - 0.5) * 2;
      const ny = (current.y / window.innerHeight - 0.5) * 2;

      root.style.setProperty('--cursor-x', `${current.x}px`);
      root.style.setProperty('--cursor-y', `${current.y}px`);
      root.style.setProperty('--cursor-nx', nx.toFixed(4));
      root.style.setProperty('--cursor-ny', ny.toFixed(4));
      root.style.setProperty('--proximity-x', (current.x / window.innerWidth).toFixed(4));
      root.style.setProperty('--proximity-y', (current.y / window.innerHeight).toFixed(4));

      frame = window.requestAnimationFrame(publish);
    };

    const onMove = (event) => {
      target = { x: event.clientX, y: event.clientY };
    };

    const onLeave = () => {
      target = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 };
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave, { passive: true });
    frame = window.requestAnimationFrame(publish);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className="camera-field" aria-hidden="true">
      <span className="camera-field__focus" />
      <span className="camera-field__edge camera-field__edge--x" />
      <span className="camera-field__edge camera-field__edge--y" />
    </div>
  );
}
