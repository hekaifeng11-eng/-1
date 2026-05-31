import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import defaultProfile from '../../data/profile';

function makeShard(index, total, images, colors) {
  const ring = index / Math.max(1, total - 1);
  const angle = ring * Math.PI * 2.8;
  const distance = 34 + (index % 7) * 9;
  const size = 46 + (index % 5) * 18;

  return {
    id: `generation-shard-${index}`,
    image: images[index % images.length],
    color: colors[index % colors.length],
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance * 0.72,
    rotate: -18 + (index % 9) * 5,
    delay: index * 0.014,
    size,
  };
}

export default function IntroCurtain({ profile = defaultProfile }) {
  const root = useRef(null);
  const theme = profile.galleryTheme;
  const images = [profile.avatar, ...profile.projects.slice(0, 3).map((project) => project.image)];

  const shards = useMemo(() => {
    return Array.from({ length: theme.introFragments }, (_, index) => (
      makeShard(index, theme.introFragments, images, theme.candy)
    ));
  }, [images, theme.candy, theme.introFragments]);

  useGSAP(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      gsap.set(root.current, { autoAlpha: 0, pointerEvents: 'none' });
      return undefined;
    }

    const hideIntro = () => {
      gsap.to(root.current, { autoAlpha: 0, duration: 0.34, pointerEvents: 'none', overwrite: true });
    };

    const tl = gsap.timeline({ defaults: { ease: 'power4.out' }, onComplete: hideIntro });
    const fallback = gsap.delayedCall(4.8, hideIntro);

    tl.set('[data-intro-shard]', {
      xPercent: -50,
      yPercent: -50,
      transformOrigin: '50% 50%',
      autoAlpha: 0,
      scale: 0.2,
      rotate: 0,
    })
      .fromTo('[data-intro-scan]', { scaleX: 0 }, { scaleX: 1, duration: 0.52, stagger: 0.06, ease: 'expo.inOut' })
      .to('[data-intro-shard]', {
        autoAlpha: 1,
        scale: 1,
        x: (index, node) => node.dataset.x,
        y: (index, node) => node.dataset.y,
        rotate: (index, node) => node.dataset.rotate,
        duration: 0.82,
        stagger: {
          each: 0.012,
          from: 'center',
        },
      }, '-=0.22')
      .fromTo('[data-intro-word]', { yPercent: 120, rotateX: -28 }, { yPercent: 0, rotateX: 0, duration: 0.74, stagger: 0.06 }, '-=0.46')
      .to('[data-intro-shard]', {
        x: 0,
        y: 0,
        rotate: 0,
        scale: (index) => 0.72 + (index % 4) * 0.04,
        duration: 0.72,
        stagger: {
          each: 0.009,
          from: 'edges',
        },
        ease: 'expo.inOut',
      }, '+=0.04')
      .to('[data-intro-iris]', { scale: 1.16, autoAlpha: 0.92, duration: 0.48, ease: 'power3.out' }, '-=0.38')
      .to('[data-intro-copy]', { y: -26, autoAlpha: 0, duration: 0.42, ease: 'power2.in' }, '+=0.18')
      .to('[data-intro-shard]', {
        autoAlpha: 0,
        scale: 1.8,
        filter: 'blur(14px)',
        duration: 0.5,
        stagger: 0.004,
      }, '-=0.2')
      .to(root.current, { autoAlpha: 0, duration: 0.34, pointerEvents: 'none' }, '-=0.2');

    return () => {
      fallback.kill();
      tl.kill();
    };
  }, { scope: root });

  return (
    <div ref={root} className="intro-curtain" aria-hidden="true">
      <div className="intro-scan intro-scan--top" data-intro-scan />
      <div className="intro-scan intro-scan--middle" data-intro-scan />
      <div className="intro-scan intro-scan--bottom" data-intro-scan />

      <div className="intro-generator">
        <div className="intro-iris" data-intro-iris />
        {shards.map((shard) => (
          <span
            key={shard.id}
            className="generation-shard"
            data-intro-shard
            data-x={`${shard.x}vw`}
            data-y={`${shard.y}vh`}
            data-rotate={`${shard.rotate}deg`}
            style={{
              '--shard-size': `${shard.size}px`,
              '--shard-color': shard.color,
              '--shard-image': `url(${shard.image})`,
              '--shard-delay': `${shard.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="intro-copy" data-intro-copy>
        <p>AI VIDEO PORTFOLIO</p>
        <h2>
          <span><i data-intro-word>图像生成</i></span>
          <span><i data-intro-word>爆开成展厅</i></span>
          <span><i data-intro-word>{profile.name}</i></span>
        </h2>
      </div>
    </div>
  );
}
