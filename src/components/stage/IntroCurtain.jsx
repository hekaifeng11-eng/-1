import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

export default function IntroCurtain() {
  const root = useRef(null);

  useGSAP(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      gsap.set(root.current, { autoAlpha: 0, pointerEvents: 'none' });
      return;
    }

    const tl = gsap.timeline({ defaults: { ease: 'power4.inOut' } });
    tl.fromTo('[data-intro-ribbon]', { scaleX: 0 }, { scaleX: 1, duration: 0.86, stagger: 0.08 })
      .fromTo('[data-intro-frame]', { autoAlpha: 0, y: 32, rotateX: -18 }, { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.82, stagger: 0.08 }, '-=0.42')
      .fromTo('[data-intro-aperture]', { scale: 0.72, autoAlpha: 0, filter: 'blur(14px)' }, { scale: 1, autoAlpha: 1, filter: 'blur(0px)', duration: 0.72 }, '-=0.36')
      .fromTo('[data-intro-title]', { yPercent: 105 }, { yPercent: 0, duration: 0.88, stagger: 0.075 }, '-=0.48')
      .to('[data-intro-frame]', { autoAlpha: 0, y: -26, duration: 0.58, stagger: 0.04 }, '+=0.24')
      .to('[data-intro-ribbon]', { scaleX: 0.18, opacity: 0, duration: 0.56 }, '-=0.42')
      .to(root.current, { autoAlpha: 0, duration: 0.38, pointerEvents: 'none' }, '-=0.26');
  }, { scope: root });

  return (
    <div ref={root} className="intro-curtain" aria-hidden="true">
      <div className="intro-ribbon intro-ribbon-top" data-intro-ribbon />
      <div className="intro-ribbon intro-ribbon-mid" data-intro-ribbon />
      <div className="intro-ribbon intro-ribbon-bottom" data-intro-ribbon />
      <div className="intro-gallery">
        <div className="intro-frame intro-frame-left" data-intro-frame />
        <div className="intro-frame intro-frame-center" data-intro-frame>
          <div className="intro-aperture" data-intro-aperture />
        </div>
        <div className="intro-frame intro-frame-right" data-intro-frame />
      </div>
      <div className="intro-copy">
        <p>AI VIDEO PORTFOLIO</p>
        <h2>
          <span><i data-intro-title>何凯锋</i></span>
          <span><i data-intro-title>影像展厅</i></span>
          <span><i data-intro-title>工作流实验场</i></span>
        </h2>
      </div>
    </div>
  );
}
