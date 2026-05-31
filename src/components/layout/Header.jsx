export default function Header({ scrollTo, sections }) {
  return (
    <header className="fixed top-0 left-0 w-full z-50 h-[50px] bg-dark/90 backdrop-blur-[8px] border-b border-white/10">
      <nav className="max-w-[75rem] mx-auto h-full flex items-center justify-between px-5">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="font-display font-bold text-lg text-light bg-transparent border-none cursor-pointer tracking-tight"
        >
          Portfolio
        </button>
        <div className="flex items-center gap-1">
          {sections.filter(s => s.id !== 'hero').map((s) => (
            <button
              key={s.id}
              onClick={() => scrollTo(s.id)}
              className="nav-link bg-transparent border-none cursor-pointer"
            >
              {s.title}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}
