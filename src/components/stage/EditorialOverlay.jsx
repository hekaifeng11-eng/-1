import { forwardRef, useMemo } from 'react';

function ProjectActions({ project }) {
  if (!project) return null;

  return (
    <div className="project-actions">
      <a className="stage-link" href={project.href} aria-label={`${project.title} project link`}>
        {project.cta}
      </a>
      <span className="stage-note">{project.status}</span>
    </div>
  );
}

function SkillRail({ profile }) {
  return (
    <aside className="skill-rail" aria-label="AI workflow stack">
      {profile.skills.map((group) => (
        <div className="skill-rail-group" key={group.category}>
          <span>{group.category}</span>
          <div>
            {group.items.map((item) => (
              <b key={item}>{item}</b>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}

function GuidePanel({ chapter, children, className = '' }) {
  return (
    <article className={`guide-panel ${className}`} data-guide-panel>
      <p className="chapter-eyebrow">{chapter.eyebrow}</p>
      {children || (
        <>
          <h2 data-split-title>{chapter.title}</h2>
          <p className="chapter-body">{chapter.body}</p>
          <p className="chapter-meta">{chapter.meta}</p>
        </>
      )}
    </article>
  );
}

const EditorialOverlay = forwardRef(function EditorialOverlay({ artRefs, chapters, profile, progress }, ref) {
  const hero = chapters[0];
  const about = chapters[1];
  const projectChapters = chapters.slice(2, 2 + profile.projects.length);
  const skills = chapters[2 + profile.projects.length];
  const contact = chapters[3 + profile.projects.length];

  const activeIndex = useMemo(() => {
    return Math.min(chapters.length - 1, Math.max(0, Math.round(progress * (chapters.length - 1))));
  }, [chapters.length, progress]);

  const navItems = [
    { id: 'about', label: '方法' },
    { id: 'air-motion', label: '作品' },
    { id: 'asset-library', label: '资产' },
    { id: 'rasengan', label: '代码' },
    { id: 'contact', label: '联系' },
  ];

  return (
    <main ref={ref} className="editorial-scroll">
      <header className="stage-header">
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          何凯锋
        </button>
        <nav aria-label="Section navigation">
          {navItems.map((item) => (
            <a key={item.id} href={`#${item.id}`}>
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <div className="stage-progress" aria-hidden="true">
        <span style={{ transform: `scaleY(${Math.max(0.035, progress)})` }} />
      </div>

      <section id="hero" className={`stage-chapter hero-chapter ${activeIndex === 0 ? 'is-active' : ''}`}>
        <GuidePanel chapter={hero} className="hero-guide">
          <div className="hero-lockup">
            <div className="hero-portrait">
              <img src={profile.avatar} alt={profile.name} />
            </div>
            <div>
              <p className="hero-kicker">{hero.kicker}</p>
              <h1 data-split-title>{hero.title}</h1>
            </div>
          </div>
          <p className="chapter-body">{hero.body}</p>
          <p className="chapter-meta">{hero.meta}</p>
        </GuidePanel>
      </section>

      <section id={about.id} className={`stage-chapter about-chapter ${activeIndex === 1 ? 'is-active' : ''}`}>
        <GuidePanel chapter={about} className="about-guide" />
      </section>

      {projectChapters.map((chapter, index) => {
        const project = chapter.project;
        const visual = project.visual;
        const palette = visual.palette;
        const guideSide = visual.side === 'left' ? 'guide-left' : 'guide-right';
        const isActive = activeIndex === index + 2;

        return (
          <section
            id={chapter.id}
            className={`stage-chapter gallery-section ${guideSide} ${isActive ? 'is-active' : ''}`}
            key={chapter.id}
            style={{
              '--accent': palette.primary,
              '--chapter-bg': palette.bg,
              '--chapter-ink': palette.ink,
              '--chapter-secondary': palette.secondary,
              '--chapter-tertiary': palette.tertiary,
              '--chapter-glow': palette.glow,
              '--art-aspect': visual.imageAspect,
              '--art-max': visual.artMax,
            }}
          >
            <div className="gallery-art-slot" ref={artRefs[index]} data-art-slot aria-hidden="true">
              <img src={project.image} alt="" />
            </div>
            <GuidePanel chapter={chapter} className="project-guide">
              <div className="project-index">0{project.id}</div>
              <h2 data-split-title>{chapter.title}</h2>
              <p className="chapter-body">{chapter.body}</p>
              <p className="chapter-meta">{chapter.meta}</p>
              <ProjectActions project={project} />
            </GuidePanel>
          </section>
        );
      })}

      <section id={skills.id} className={`stage-chapter utility-chapter ${activeIndex === chapters.length - 2 ? 'is-active' : ''}`}>
        <GuidePanel chapter={skills} className="skills-guide">
          <h2 data-split-title>{skills.title}</h2>
          <p className="chapter-body">{skills.body}</p>
          <p className="chapter-meta">{skills.meta}</p>
          <SkillRail profile={profile} />
        </GuidePanel>
      </section>

      <section id={contact.id} className={`stage-chapter contact-chapter ${activeIndex === chapters.length - 1 ? 'is-active' : ''}`}>
        <GuidePanel chapter={contact} className="contact-guide">
          <h2 data-split-title>{contact.title}</h2>
          <p className="chapter-body">{contact.body}</p>
          <p className="chapter-meta">{contact.meta}</p>
          <div className="contact-actions">
            {profile.socials.map((social) => (
              <a key={social.platform} href={social.url}>
                {social.platform}
              </a>
            ))}
          </div>
        </GuidePanel>
      </section>
    </main>
  );
});

export default EditorialOverlay;
