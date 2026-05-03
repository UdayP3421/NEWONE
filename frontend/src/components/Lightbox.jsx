import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { softSpring } from '../animations/variants';
import { useSwipe } from '../hooks/useSwipe';

export function Lightbox({ image, onClose, onNext, onPrevious }) {
  const swipeHandlers = useSwipe({ onLeft: onNext, onRight: onPrevious });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [image?.id]);

  useEffect(() => {
    if (!image) {
      return undefined;
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
      if (event.key === 'ArrowRight') {
        onNext();
      }
      if (event.key === 'ArrowLeft') {
        onPrevious();
      }
    }

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [image, onClose, onNext, onPrevious]);

  return (
    <AnimatePresence>
      {image && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-black/[0.66] p-3 backdrop-blur-2xl sm:p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          {...swipeHandlers}
          onClick={onClose}
        >
          <motion.div
            className="absolute inset-0 bg-[radial-gradient(circle_at_22%_12%,rgba(255,111,174,0.22),transparent_34rem),radial-gradient(circle_at_82%_24%,rgba(121,232,255,0.16),transparent_32rem)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <button
            className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-xl transition hover:bg-white/[0.18]"
            onClick={onClose}
            aria-label="Close modal"
            type="button"
          >
            <X size={20} />
          </button>
          <button
            className="absolute left-4 z-10 hidden h-12 w-12 place-items-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-xl transition hover:bg-white/[0.18] md:grid"
            onClick={(event) => {
              event.stopPropagation();
              onPrevious();
            }}
            aria-label="Previous image"
            type="button"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            className="absolute right-4 z-10 hidden h-12 w-12 place-items-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-xl transition hover:bg-white/[0.18] md:grid"
            onClick={(event) => {
              event.stopPropagation();
              onNext();
            }}
            aria-label="Next image"
            type="button"
          >
            <ChevronRight size={22} />
          </button>

          <motion.div
            initial={{ scale: 0.96, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: 18, opacity: 0 }}
            transition={softSpring}
            className="glass relative max-h-[92vh] w-full max-w-6xl overflow-hidden rounded-[2rem]"
            onClick={(event) => event.stopPropagation()}
          >
            <motion.div layoutId={`gallery-image-${image.id}`} className="relative overflow-hidden bg-white/[0.06]">
              {!loaded && (
                <div className="absolute inset-0 overflow-hidden bg-white/[0.06]">
                  <div className="absolute inset-y-0 -left-1/2 w-1/2 animate-[shimmer_1.7s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/[0.14] to-transparent" />
                </div>
              )}
              <img
                src={image.url}
                alt={image.title}
                loading="eager"
                decoding="async"
                onLoad={() => setLoaded(true)}
                className={`max-h-[72vh] w-full object-contain transition duration-700 ease-out ${loaded ? 'scale-100 blur-0' : 'scale-[1.02] blur-xl'}`}
              />
            </motion.div>
            <div className="flex flex-col gap-4 border-t border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-2xl font-bold text-white">{image.title}</p>
                <p className="mt-1 text-sm text-white/[0.56]">{image.caption}</p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-roseglass">{image.date}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-roseglass">
                  <Heart size={17} />
                </span>
                <p className="rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-sm font-semibold text-white/60">{image.sizeLabel}</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
