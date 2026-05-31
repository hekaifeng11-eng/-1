import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { staggerConfig, fadeInUp } from '../hooks';
import profile from '../data/profile';

function ParallaxCard({ index, children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const startScale = index % 2 === 0 ? 0.85 : 0.8;
  const scale = useTransform(scrollYProgress, [0, 0.35], [startScale, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.2], [0.6, 1]);

  return (
    <motion.div
      ref={ref}
      className="project-card overflow-hidden"
      style={{ scale, opacity }}
      whileHover={{ scale: 1.02 }}
    >
      {children}
    </motion.div>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="section-wrap" data-theme="light">
      <div className="grid-8 sticky-panel">
        <motion.div
          className="col-span-full flex flex-col gap-10 pointer-events-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-10%' }}
          variants={staggerConfig}
        >
          <motion.h2 className="section-title text-dark" variants={fadeInUp}>
            项目展示
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {profile.projects.map((p, i) => (
              <ParallaxCard key={p.id} index={i}>
                <div className="flex flex-col gap-4">
                  <div className="relative aspect-[16/9] rounded-md overflow-hidden bg-[#ECECEC]">
                    {p.videoPlaceholder ? (
                      <div className="absolute inset-0 flex items-center justify-center bg-dark/60">
                        <div className="flex flex-col items-center gap-2 text-light/60">
                          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="5 3 19 12 5 21 5 3" />
                          </svg>
                          <span className="font-mono text-xs">Video coming soon</span>
                        </div>
                      </div>
                    ) : (
                      <img
                        src={p.image}
                        alt={p.title}
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                      />
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-accent">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h3 className="font-display font-bold text-lg text-dark leading-snug">
                      {p.title}
                    </h3>
                  </div>

                  <p className="font-sans text-sm text-muted-light leading-relaxed">
                    {p.desc}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {p.tags.map((t) => (
                      <span key={t} className="skill-tag">{t}</span>
                    ))}
                  </div>
                </div>
              </ParallaxCard>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
