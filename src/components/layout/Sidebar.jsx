export default function Sidebar({ sections, activeIndex, scrollTo }) {
  return (
    <nav className="fixed right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-3">
      {sections.map((s, i) => (
        <button
          key={s.id}
          onClick={() => scrollTo(s.id)}
          className={`sidebar-dot border-none cursor-pointer ${i === activeIndex ? 'active' : ''}`}
          aria-label={s.title}
        />
      ))}
    </nav>
  );
}
