import { useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion';
import { useRef } from 'react';

export function useScrollProgress() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  return { ref, scrollYProgress };
}

export function useParallax(range = [0, 1], output = [0, 50]) {
  const { scrollYProgress } = useScroll();
  return useTransform(scrollYProgress, range, output);
}

export function useMouseParallax(strength = 20) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 100, damping: 30 });
  const springY = useSpring(y, { stiffness: 100, damping: 30 });

  const onMouseMove = (e) => {
    const { clientX, clientY } = e;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    x.set((clientX - cx) / cx * strength);
    y.set((clientY - cy) / cy * strength);
  };

  return { x: springX, y: springY, onMouseMove };
}

export const staggerConfig = {
  staggerChildren: 0.075,
  delayChildren: 0.1,
};

export const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.41, 0.19, 0.13, 0.95],
    },
  },
};

export const fadeInScale = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.34, 1.56, 0.64, 1],
    },
  },
};
