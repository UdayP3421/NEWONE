import { motion } from 'framer-motion';
import { ArrowDown, Heart, Lock, Sparkles } from 'lucide-react';
import { revealItem, staggerContainer } from '../animations/variants';

export function LandingPage({ onNavigate, images }) {
  const previewImages = images.slice(0, 4);
  const heroImage = previewImages[0];

  return (
    <motion.main initial="initial" animate="animate" variants={staggerContainer} className="pt-24">
      <section className="relative flex min-h-[92vh] items-center overflow-hidden px-4 pb-16 sm:px-6">
        {heroImage && <img src={heroImage.url} alt={heroImage.title} className="absolute inset-0 h-full w-full object-cover opacity-36" />}
        <div className="absolute inset-0 bg-gradient-to-br from-ink/[0.88] via-midnight/70 to-ink/92" />
        <div className="absolute bottom-8 left-6 right-6 hidden h-px bg-gradient-to-r from-transparent via-white/[0.18] to-transparent md:block" />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_0.72fr]">
          <div>
            <motion.p variants={revealItem} className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.08] px-4 py-2 text-xs font-bold uppercase tracking-[0.28em] text-roseglass backdrop-blur-xl">
              <Sparkles size={14} />
              Digital Love Album
            </motion.p>
            <motion.h1 variants={revealItem} className="max-w-5xl font-display text-6xl font-extrabold leading-[0.95] text-white sm:text-7xl lg:text-8xl">
              Your Memories, Forever Alive
            </motion.h1>
            <motion.p variants={revealItem} className="mt-7 max-w-2xl text-lg leading-8 text-white/[0.68]">
              A private, cinematic place for the photographs, notes, and tiny seconds that made your story feel infinite.
            </motion.p>
            <motion.div variants={revealItem} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button className="premium-button text-base" onClick={() => onNavigate('dashboard')}>
                <Heart size={19} fill="currentColor" />
                Enter Your Album
              </button>
              <button className="ghost-button text-base" onClick={() => onNavigate('gallery')}>
                View Gallery
              </button>
            </motion.div>
          </div>

          {previewImages.length > 0 && (
            <motion.div variants={revealItem} className="relative hidden lg:block">
              <div className="absolute -left-8 top-10 h-28 w-28 rounded-full bg-aurora/20 blur-3xl" />
              <div className="grid rotate-2 grid-cols-2 gap-4">
                {previewImages.map((image, index) => (
                  <motion.img
                    key={image.id}
                    src={image.url}
                    alt={image.title}
                    loading="lazy"
                    className={`rounded-[1.65rem] border border-white/[0.12] object-cover shadow-2xl ${index % 2 ? 'mt-10 h-72' : 'h-80'}`}
                    animate={{ y: [0, index % 2 ? -12 : 12, 0] }}
                    transition={{ duration: 7 + index, repeat: Infinity, ease: 'easeInOut' }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </div>

        <motion.button
          className="absolute bottom-6 left-1/2 z-10 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full border border-white/[0.14] bg-white/[0.08] text-white/70 backdrop-blur-xl"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          onClick={() => onNavigate('auth')}
          aria-label="Next section"
        >
          <ArrowDown size={18} />
        </motion.button>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-16 sm:px-6 md:grid-cols-3">
        {[
          ['Private by default', Lock, 'Only your signed-in circle can open the album.'],
          ['Live gallery', Heart, 'Uploaded images, metadata, and dates stay close.'],
          ['Soft motion', Sparkles, 'Every transition is calm, fluid, and touch-friendly.'],
        ].map(([title, Icon, copy]) => (
          <motion.div key={title} variants={revealItem} className="glass-soft rounded-[1.6rem] p-5">
            <Icon className="mb-5 text-roseglass" size={22} />
            <h3 className="text-lg font-bold text-white">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-white/[0.52]">{copy}</p>
          </motion.div>
        ))}
      </section>
    </motion.main>
  );
}
