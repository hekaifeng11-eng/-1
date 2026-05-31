import { motion } from 'framer-motion';
import { staggerConfig, fadeInUp } from '../hooks';
import profile from '../data/profile';

export default function About() {
  const paragraphs = profile.bio.split('\n\n').filter(Boolean);

  return (
    <section id="about" className="section-wrap" data-theme="light">
      <div className="grid-8 sticky-panel">
        <motion.div
          className="col-span-8 md:col-span-5 md:col-start-4 flex flex-col gap-6 pointer-events-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-20%' }}
          variants={staggerConfig}
        >
          <motion.h2 className="section-title text-dark" variants={fadeInUp}>关于我</motion.h2>
          <div className="flex flex-col gap-5">
            {paragraphs.map((para, i) => (
              <motion.div key={i} variants={fadeInUp}>
                {i === 0 ? (
                  <p className="font-accent text-[clamp(1rem,1.8vw,1.25rem)] leading-relaxed text-muted-light">
                    <span className="float-left font-accent italic text-[4.5em] leading-[0.8] pr-[0.15em] pt-[0.05em] text-accent">
                      {para.charAt(0)}
                    </span>
                    {para.slice(1).replace(/\n/g, ' ')}
                  </p>
                ) : (
                  <p className="font-accent text-[clamp(1rem,1.8vw,1.25rem)] leading-relaxed text-muted-light">
                    {para.replace(/\n/g, ' ')}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
