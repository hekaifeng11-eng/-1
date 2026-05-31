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

  const LenisConfig = useMemo(() => ({
    lerp: 0.08,
    duration: 1.22,
    smoothWheel: true,
    syncTouch: true,
    touchMultiplier: 0.72,
  }), []);

  const chapters = useMemo(() => [
    {
      id: 'hero',
      eyebrow: 'AI VIDEO CREATOR',
      title: profile.name,
      kicker: profile.title,
      body: profile.tagline,
      meta: profile.credentials,
      theme: 'dark',
    },
    {
      id: 'about',
      eyebrow: 'ABOUT / METHOD',
      title: '把模糊想法拆成 AI 能执行的步骤',
      body: profile.bio,
      meta: '闽南理工学院 · 小学教育专业 2024 级 · AI 工作流自学实践',
      theme: 'light',
    },
    ...profile.projects.map((project, index) => ({
      id: project.slug,
      eyebrow: `PROJECT ${String(index + 1).padStart(2, '0')}`,
      title: project.title,
      body: project.desc,
      meta: project.tags.join(' / '),
      project,
      theme: index % 2 === 0 ? 'dark' : 'light',
    })),
    {
      id: 'skills',
      eyebrow: 'STACK / WORKFLOW',
      title: '从视频生成到 Vibe Coding 的创作链路',
      body: '工具不是清单，而是一条稳定产出链路：模型追踪、图片生成、动作迁移、人物替换、代码实现和双模型审查。',
      meta: profile.skills.flatMap((group) => group.items).join(' / '),
      theme: 'light',
    },
    {
      id: 'contact',
      eyebrow: 'CONTACT',
      title: '一起做点有画面感的东西',
      body: '如果有兴趣合作，或者只是想聊聊 AI 视频、工作流和创意开发，欢迎随时联系。',
      meta: profile.footerTagline,
      theme: 'dark',
    },
  ], []);

  const handleSmoothScroll = useCallback(({ progress }) => {
    setScrollProgress(progress || 0);
    ScrollTrigger.update();
  }, []);

  useGSAP(() => {
    const panels = gsap.utils.toArray('[data-guide-panel]');
    panels.forEach((panel) => {
      gsap.fromTo(
        panel,
        { autoAlpha: 0, y: 44, filter: 'blur(10px)', clipPath: 'inset(0 0 18% 0)' },
        {
          autoAlpha: 1,
          y: 0,
          filter: 'blur(0px)',
          clipPath: 'inset(0 0 0% 0)',
          duration: 1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: panel,
            start: 'top 82%',
            end: 'top 48%',
            scrub: 0.65,
          },
        },
      );
    });

    return () => {
      ScrollTrigger.getAll().forEach((item) => item.kill());
    };
  }, { scope: rootRef });

  return (
    <div ref={rootRef} className="portfolio-shell">
      <SmoothScrollbar config={LenisConfig} onScroll={handleSmoothScroll} />
      <CursorSpotlight />
      <ScrollStage artRefs={artRefs} profile={profile} />
      <EditorialOverlay ref={scrollRef} artRefs={artRefs} chapters={chapters} profile={profile} progress={scrollProgress} />
      <IntroCurtain />
    </div>
  );
}
