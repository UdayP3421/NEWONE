import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, Eye, Heart, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { softSpring, staggerContainer } from '../animations/variants';

export function GalleryGrid({ images, onOpen, onDelete, deletingId }) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
    >
      {images.map((image, index) => (
        <GalleryCard
          key={image.id}
          image={image}
          index={index}
          onOpen={() => onOpen(image)}
          onDelete={() => onDelete(image.id)}
          isDeleting={deletingId === image.id}
        />
      ))}
    </motion.div>
  );
}

function GalleryCard({ image, index, onOpen, onDelete, isDeleting }) {
  const [loaded, setLoaded] = useState(false);
  const [liked, setLiked] = useState(false);
  const reduceMotion = useReducedMotion();
  const delay = reduceMotion ? 0 : Math.min(index * 0.035, 0.35);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: reduceMotion ? 0 : 28, filter: reduceMotion ? 'blur(0px)' : 'blur(12px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ ...softSpring, delay }}
      whileHover={reduceMotion ? undefined : { y: -8 }}
      className="group relative overflow-hidden rounded-[1.75rem] border border-white/[0.12] bg-white/[0.075] shadow-[0_22px_70px_rgba(0,0,0,0.28)] backdrop-blur-xl"
    >
      {!loaded && (
        <div className="absolute inset-0 overflow-hidden bg-white/[0.06]">
          <div className="absolute inset-y-0 -left-1/2 w-1/2 animate-[shimmer_1.7s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/[0.14] to-transparent" />
        </div>
      )}
      <button className="block w-full overflow-hidden text-left" onClick={onOpen} aria-label={`Open ${image.title}`}>
        <motion.div layoutId={`gallery-image-${image.id}`} className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] sm:aspect-[5/6]">
          <img
            src={image.url}
            alt={image.title}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            className={`h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105 ${
              loaded ? 'scale-100 blur-0 saturate-100' : 'scale-[1.03] blur-xl saturate-75'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/[0.82] via-black/[0.22] to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
          <div className="absolute inset-0 opacity-0 ring-1 ring-inset ring-white/20 transition duration-300 group-hover:opacity-100" />
          <div className="absolute inset-0 grid place-items-center opacity-0 transition duration-300 group-hover:opacity-100">
            <motion.span
              initial={false}
              animate={liked ? { scale: [1, 1.2, 1] } : { scale: 1 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="grid h-16 w-16 place-items-center rounded-full border border-white/20 bg-white/[0.14] text-white shadow-[0_18px_50px_rgba(0,0,0,0.34)] backdrop-blur-xl"
            >
              <Heart size={28} fill={liked ? 'currentColor' : 'none'} />
            </motion.span>
          </div>
        </motion.div>
      </button>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-5 p-4 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <p className="text-base font-bold text-white">{image.title}</p>
        <p className="mt-1 flex items-center gap-2 text-xs text-white/[0.65]">
          <Calendar size={13} />
          {image.date}
        </p>
      </div>

      <div className="absolute right-3 top-3 flex gap-2 opacity-0 transition duration-300 group-hover:opacity-100 focus-within:opacity-100">
        <IconButton label={liked ? 'Unlike' : 'Like'} onClick={() => setLiked((value) => !value)} active={liked}>
          <Heart size={17} fill={liked ? 'currentColor' : 'none'} />
        </IconButton>
        <IconButton label="View" onClick={onOpen}>
          <Eye size={17} />
        </IconButton>
        <IconButton label="Delete" onClick={onDelete} disabled={isDeleting}>
          <Trash2 size={17} />
        </IconButton>
      </div>
    </motion.article>
  );
}

function IconButton({ children, label, onClick, active, disabled }) {
  return (
    <motion.button
      whileTap={{ scale: 0.86 }}
      whileHover={{ scale: 1.08 }}
      className={`grid h-10 w-10 place-items-center rounded-full border border-white/15 backdrop-blur-xl transition ${
        active ? 'bg-petal text-white shadow-glow' : 'bg-black/35 text-white hover:bg-white/[0.18]'
      }`}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.();
      }}
      aria-label={label}
      title={label}
      disabled={disabled}
      type="button"
    >
      {children}
    </motion.button>
  );
}
