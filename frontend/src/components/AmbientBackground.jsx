import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

const particles = Array.from({ length: 18 }, (_, index) => ({
  id: index,
  left: `${(index * 37) % 100}%`,
  top: `${(index * 19) % 88}%`,
  delay: (index % 6) * 0.45,
  size: 10 + (index % 5) * 5,
}));

export function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_18%,rgba(255,111,174,0.27),transparent_28rem),radial-gradient(circle_at_78%_8%,rgba(121,232,255,0.16),transparent_30rem),radial-gradient(circle_at_60%_78%,rgba(255,216,155,0.12),transparent_34rem)]" />
      <motion.div
        className="absolute left-1/2 top-0 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-violetglass/10 blur-3xl"
        animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="absolute inset-0 opacity-[0.13] [background-image:linear-gradient(rgba(255,255,255,.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.16)_1px,transparent_1px)] [background-size:64px_64px]" />
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute text-roseglass/35 drop-shadow-[0_0_16px_rgba(255,111,174,0.55)]"
          style={{ left: particle.left, top: particle.top }}
          animate={{ y: [-14, -64, -14], x: [0, particle.id % 2 ? 18 : -18, 0], opacity: [0, 0.75, 0] }}
          transition={{ duration: 7 + (particle.id % 4), delay: particle.delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Heart size={particle.size} fill="currentColor" />
        </motion.div>
      ))}
    </div>
  );
}
