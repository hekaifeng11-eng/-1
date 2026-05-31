import { motion } from 'framer-motion';
import { staggerConfig, fadeInUp } from '../hooks';
import profile from '../data/profile';

export default function Skills() {
  return (
    <section id="skills" className="section-wrap" data-theme="light">
      <div className="grid-8 sticky-panel">
        <motion.div
          className="col-span-full flex flex-col gap-10 pointer-events-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-10%' }}
          variants={staggerConfig}
        >
          <motion.h2 className="section-title text-dark" variants={fadeInUp}>
            技能栈
          </motion.h2>

          <div className="flex flex-col gap-8">
            {profile.skills.map((group) => (
              <motion.div key={group.category} className="flex flex-col gap-3" variants={fadeInUp}>
                <h3 className="font-mono text-xs text-muted-light uppercase tracking-wider">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span key={item} className="skill-tag">
                      {item}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
