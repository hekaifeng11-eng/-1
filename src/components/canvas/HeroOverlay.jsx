import { motion } from 'framer-motion';
import { staggerConfig } from '../../hooks';
import profile from '../../data/profile';

const charVariants = {
  hidden: { opacity: 0, y: 60 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.41, 0.19, 0.13, 0.95] } },
};

export default function HeroOverlay() {
  const nameChars = profile.name.split('');

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
      <div className="flex flex-col items-center text-center gap-6 px-5">
        <motion.img
          src={profile.avatar}
          alt={profile.name}
          className="w-[120px] h-[120px] rounded-full object-cover border-[3px] border-white/20 shadow-lg"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.34, 1.56, 0.64, 1], delay: 0.2 }}
        />

        <motion.h1
          className="font-display font-bold text-[clamp(3rem,8vw,6rem)] leading-none tracking-tight text-light"
          initial="hidden"
          animate="visible"
          variants={staggerConfig}
        >
          {nameChars.map((ch, i) => (
            <motion.span key={i} variants={charVariants} className="inline-block">
              {ch === ' ' ? ' ' : ch}
            </motion.span>
          ))}
        </motion.h1>

        <motion.p
          className="font-sans text-[clamp(1rem,2vw,1.25rem)] text-muted-dark"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6, ease: [0.41, 0.19, 0.13, 0.95] }}
        >
          {profile.title}
        </motion.p>

        <motion.p
          className="font-accent italic text-[clamp(0.875rem,1.5vw,1rem)] text-muted-dark mt-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          {profile.tagline}
        </motion.p>
      </div>
    </div>
  );
}
