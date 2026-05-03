import { AnimatePresence, motion } from 'framer-motion';
import { Captions, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSwipe } from '../hooks/useSwipe';

export function CoupleSlideshow({ images }) {
  const slideshowImages = useMemo(() => images, [images]);
  const [index, setIndex] = useState(0);
  const active = slideshowImages[index] || slideshowImages[0];
  const swipeHandlers = useSwipe({ onLeft: next, onRight: previous });

  function next() {
    if (slideshowImages.length === 0) {
      return;
    }
    setIndex((value) => (value + 1) % slideshowImages.length);
  }

  function previous() {
    if (slideshowImages.length === 0) {
      return;
    }
    setIndex((value) => (value - 1 + slideshowImages.length) % slideshowImages.length);
  }

  useEffect(() => {
    if (index >= slideshowImages.length) {
      setIndex(0);
    }
  }, [index, slideshowImages.length]);

  if (!active) {
    return (
      <div className="glass grid min-h-96 place-items-center rounded-[2rem] p-8 text-center">
        <div>
          <p className="text-xl font-bold text-white">No uploaded images yet</p>
          <p className="mt-2 max-w-md text-sm leading-6 text-white/55">Upload images from the studio to start the slideshow.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass overflow-hidden rounded-[2rem]">
      <div className="grid gap-0 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="relative min-h-[32rem] overflow-hidden" {...swipeHandlers}>
          <AnimatePresence mode="wait">
            <motion.img
              key={active.id}
              src={active.url}
              alt={active.title}
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.72, ease: 'easeOut' }}
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-t from-black/[0.78] via-black/[0.12] to-transparent" />
          <div className="absolute bottom-5 left-5 right-5">
            <motion.div
              key={`${active.id}-caption`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-xl"
            >
              <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/[0.12] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white backdrop-blur-xl">
                <Heart size={13} fill="currentColor" />
                Story Mode
              </p>
              <h3 className="font-display text-4xl font-bold text-white">{active.title}</h3>
              <p className="mt-3 text-base leading-7 text-white/[0.72]">{active.caption}</p>
            </motion.div>
          </div>
        </div>

        <div className="flex flex-col justify-between p-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-roseglass">Slideshow</p>
            <h3 className="mt-3 text-2xl font-bold text-white">A private cinema for two</h3>
            <p className="mt-3 text-sm leading-7 text-white/55">
              Swipe on mobile or use the controls to move through uploaded images with soft transitions and backend metadata.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-2">
              <button className="ghost-button h-12 w-12 px-0" onClick={previous} aria-label="Previous slide">
                <ChevronLeft size={18} />
              </button>
              <div className="grid h-12 flex-1 place-items-center rounded-full border border-white/10 bg-white/[0.06] text-sm font-bold text-white/70">
                {index + 1} / {slideshowImages.length}
              </div>
              <button className="ghost-button h-12 w-12 px-0" onClick={next} aria-label="Next slide">
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-white">
                <Captions size={16} />
                Caption
              </p>
              <p className="mt-2 text-sm leading-6 text-white/[0.58]">{active.caption}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
