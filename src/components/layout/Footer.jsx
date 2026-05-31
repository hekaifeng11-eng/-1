export default function Footer({ profile, scrollTo }) {
  return (
    <footer className="bg-dark text-light py-16 px-5">
      <div className="max-w-[75rem] mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-dark">&copy; {new Date().getFullYear()} 何凯锋</p>
          <p className="text-xs text-muted-dark/60">{profile.footerTagline}</p>
        </div>

        <div className="flex items-center gap-6">
          {profile.socials.map((s) => (
            <a key={s.platform} href={s.url} target="_blank" rel="noopener noreferrer" className="footer-link">
              {s.platform}
            </a>
          ))}
        </div>

        <button
          onClick={() => scrollTo('hero')}
          className="footer-link text-accent bg-transparent border-none cursor-pointer"
        >
          &uarr; 回到顶部
        </button>
      </div>
    </footer>
  );
}
