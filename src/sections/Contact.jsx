import { motion } from 'framer-motion';
import { staggerConfig, fadeInUp } from '../hooks';
import profile from '../data/profile';

export default function Contact() {
  return (
    <section id="contact" className="section-wrap" data-theme="dark">
      <div className="grid-8 sticky-panel">
        <motion.div
          className="col-span-8 md:col-span-4 md:col-start-3 flex flex-col items-center text-center gap-8 pointer-events-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-20%' }}
          variants={staggerConfig}
        >
          <motion.h2 className="section-title text-light" variants={fadeInUp}>联系方式</motion.h2>

          <motion.p className="font-sans text-base text-muted-dark leading-relaxed" variants={fadeInUp}>
            如果有兴趣合作或只是想打个招呼，欢迎随时联系。
          </motion.p>

          <motion.div className="flex flex-col items-center gap-4 mt-4" variants={staggerConfig}>
            {profile.socials.map((s) => (
              <motion.a
                key={s.platform}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link"
                variants={fadeInUp}
              >
                {s.platform} &rarr;
              </motion.a>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
