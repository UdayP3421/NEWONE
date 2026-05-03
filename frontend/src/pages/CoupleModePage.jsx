import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { pageVariants } from '../animations/variants';
import { CoupleSlideshow } from '../components/CoupleSlideshow';
import { SectionHeader } from '../components/SectionHeader';

export function CoupleModePage({ images }) {
  const recentImages = images.slice(0, 3);

  return (
    <motion.main variants={pageVariants} initial="initial" animate="animate" exit="exit" className="mx-auto max-w-7xl px-4 pb-28 pt-32 sm:px-6">
      <SectionHeader
        eyebrow="Couple Mode"
        title="The album inside the album."
        subtitle="A slower space for the photos returned by your image service."
      />

      <CoupleSlideshow images={images} />

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {recentImages.map((image) => (
          <motion.article key={image.id} whileHover={{ y: -5 }} className="glass-soft rounded-[1.75rem] p-4">
            <img src={image.url} alt={image.title} className="h-52 w-full rounded-[1.35rem] object-cover" loading="lazy" />
            <div className="mt-4 flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-petal/15 text-roseglass">
                <Heart size={17} fill="currentColor" />
              </span>
              <div>
                <p className="font-bold text-white">{image.title}</p>
                <p className="mt-1 text-sm leading-6 text-white/[0.54]">{image.caption}</p>
              </div>
            </div>
          </motion.article>
        ))}
        {recentImages.length === 0 && (
          <div className="glass-soft rounded-[1.75rem] p-6 text-sm text-white/55 md:col-span-3">
            Upload images from the studio to fill this view.
          </div>
        )}
      </div>
    </motion.main>
  );
}
