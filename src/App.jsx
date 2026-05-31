import { createRef, useCallback, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SmoothScrollbar } from '@14islands/r3f-scroll-rig';
import ScrollStage from './components/stage/ScrollStage';
import EditorialOverlay from './components/stage/EditorialOverlay';
import IntroCurtain from './components/stage/IntroCurtain';
import CursorSpotlight from './components/stage/CursorSpotlight';
import profile from './data/profile';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function App() {
  const rootRef = useRef(null);
  const scrollRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const artRefs = useMemo(() => profile.projects.map(() => createRef()), []);
  const theme = profile.galleryTheme;

  const LenisConfig = useMemo(() => ({
    lerp: 0.075,
    duration: 1.28,
    smoothWheel: true,
    syncTouch: true,
    wheelMultiplier: 0.92,
    touchMultiplier: 0.68,
  }), []);

  const chapters = useMemo(() => [
    {
      id: 'hero',
      eyebrow: 'AI VIDEO CREATOR',
      title: profile.name,
      kicker: profile.title,
      body: profile.tagline,
      meta: profile.credentials,
      theme: theme,
    },
    {
      id: 'about',
      eyebrow: 'ABOUT / METHOD',
      title: '把模糊想法拆成 AI 能执行的镜头链路',
      body: profile.bio,
      meta: '闽南理工学院 · 小学教育专业 2024 级 · AI 工作流自学实践',
      theme: {
        bg: '#fffdf3',
        ink: '#19131f',
        primary: '#ffe24a',
        secondary: '#ff4fa3',
        tertiary: '#00b7ff',
        glow: '#fff1a8',
      },
    },
    ...profile.projects.map((project, index) => ({
      id: project.slug,
      eyebrow: `PROJECT ${String(index + 1).padStart(2, '0')}`,
      title: project.title,
      body: project.desc,
      meta: project.tags.join(' / '),
      project,
      theme: project.visual.palette,
    })),
    {
      id: 'skills',
      eyebrow: 'STACK / WORKFLOW',
      title: '从视频生成到 Vibe Coding 的创作链路',
      body: '工具不是清单，而是一条稳定产出链路：模型追踪、图片生成、动作迁移、人物替换、代码实现和多模型审查。',
      meta: profile.skills.flatMap((group) => group.items).join(' / '),
      theme: {
        bg: '#eafffb',
        ink: '#121a2b',
        primary: '#7cff61',
        secondary: '#00b7ff',
        tertiary: '#9b5cff',
        glow: '#baffad',
      },
    },
    {
      id: 'contact',
      eyebrow: 'CONTACT',
      title: '一起做点有画面感的东西',
      body: '如果有兴趣合作，或者只是想聊聊 AI 视频、工作流和创意开发，欢迎随时联系。',
      meta: profile.footerTagline,
      theme: {
        bg: '#f5efff',
        ink: '#181125',
        primary: '#9b5cff',
        secondary: '#ff4fa3',
        tertiary: '#ffe24a',
        glow: '#d7c2ff',
      },
    },
  ], [theme]);

  const activeIndex = useMemo(() => {
    return Math.min(chapters.length - 1, Math.max(0, Math.round(scrollProgress * (chapters.length - 1))));
  }, [chapters.length, scrollProgress]);

  const activeTheme = chapters[activeIndex]?.theme || theme;

  const handleSmoothScroll = useCallback(({ progress }) => {
    setScrollProgress(progress || 0);
    ScrollTrigger.update();
  }, []);

  useGSAP(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const panels = gsap.utils.toArray('[data-guide-panel]');
    panels.forEach((panel) => {
      gsap.fromTo(
        panel,
        { autoAlpha: 0, y: 54, rotateX: -8, filter: 'blur(12px)', clipPath: 'inset(0 0 30% 0)' },
        {
          autoAlpha: 1,
          y: 0,
          rotateX: 0,
          filter: 'blur(0px)',
          clipPath: 'inset(0 0 0% 0)',
          duration: 1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: panel,
            start: 'top 82%',
            end: 'top 46%',
            scrub: 0.7,
          },
        },
      );
    });

    const titles = gsap.utils.toArray('[data-split-title]');
    titles.forEach((title) => {
      gsap.fromTo(
        title,
        { letterSpacing: '0.08em', yPercent: 20 },
        {
          letterSpacing: '0em',
          yPercent: 0,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: title,
            start: 'top 84%',
            end: 'top 48%',
            scrub: 0.85,
          },
        },
      );
    });

    return () => {
      ScrollTrigger.getAll().forEach((item) => item.kill());
    };
  }, { scope: rootRef });

  return (
    <div
      ref={rootRef}
      className="portfolio-shell"
      style={{
        '--theme-bg': activeTheme.bg || theme.bg,
        '--theme-ink': activeTheme.ink || theme.ink,
        '--theme-primary': activeTheme.primary || theme.candy[0],
        '--theme-secondary': activeTheme.secondary || theme.candy[1],
        '--theme-tertiary': activeTheme.tertiary || theme.candy[2],
        '--theme-glow': activeTheme.glow || theme.candy[0],
      }}
    >
      <SmoothScrollbar config={LenisConfig} onScroll={handleSmoothScroll} />
      <CursorSpotlight />
      <ScrollStage artRefs={artRefs} profile={profile} activeTheme={activeTheme} />
      <EditorialOverlay ref={scrollRef} artRefs={artRefs} chapters={chapters} profile={profile} progress={scrollProgress} />
      <IntroCurtain profile={profile} />
    </div>
  );
}
