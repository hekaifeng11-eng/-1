import { useEffect } from 'react';

export default function CursorSpotlight() {
  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;

    const onMove = (event) => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const x = `${event.clientX}px`;
        const y = `${event.clientY}px`;
        root.style.setProperty('--cursor-x', x);
        root.style.setProperty('--cursor-y', y);
        root.style.setProperty('--cursor-nx', String((event.clientX / window.innerWidth - 0.5) * 2));
        root.style.setProperty('--cursor-ny', String((event.clientY / window.innerHeight - 0.5) * 2));
      });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div className="cursor-camera" aria-hidden="true">
      <span />
      <span />
    </div>
  );
}
