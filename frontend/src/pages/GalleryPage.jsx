import { motion } from 'framer-motion';
import { RefreshCw, Search, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { pageVariants, revealItem, staggerContainer } from '../animations/variants';
import { GalleryGrid } from '../components/GalleryGrid';
import { Lightbox } from '../components/Lightbox';
import { SectionHeader } from '../components/SectionHeader';
import { imageApi } from '../services/api';

export function GalleryPage({ images, setImages, imagesLoading, imageError, onRefreshImages, onToast }) {
  const [query, setQuery] = useState('');
  const [activeImage, setActiveImage] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const filteredImages = useMemo(() => {
    return images.filter((image) => {
      const searchable = `${image.title || ''} ${image.caption || ''} ${image.ownerEmail || ''}`.toLowerCase();
      return searchable.includes(query.toLowerCase());
    });
  }, [images, query]);

  async function remove(id) {
    setDeletingId(id);
    try {
      await imageApi.delete(id);
      setImages((current) => current.filter((image) => image.id !== id));
      setActiveImage(null);
      onToast('Image deleted');
    } catch (error) {
      onToast(error.message || 'Unable to delete image', 'error');
    } finally {
      setDeletingId(null);
    }
  }

  function move(direction) {
    if (!activeImage || filteredImages.length === 0) {
      return;
    }
    const index = filteredImages.findIndex((image) => image.id === activeImage.id);
    const nextIndex = (index + direction + filteredImages.length) % filteredImages.length;
    setActiveImage(filteredImages[nextIndex]);
  }

  return (
    <motion.main variants={pageVariants} initial="initial" animate="animate" exit="exit" className="mx-auto max-w-7xl px-4 pb-28 pt-32 sm:px-6">
      <SectionHeader
        eyebrow="Main Gallery"
        title="A living wall of your uploaded images."
        subtitle="Images are loaded from the Spring Boot image service through the API gateway."
      />

      <motion.div
        variants={revealItem}
        initial="initial"
        animate="animate"
        className="glass mb-7 flex flex-col gap-3 rounded-[1.6rem] p-3 shadow-[0_24px_90px_rgba(0,0,0,0.28)] md:flex-row md:items-center"
      >
        <label className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35" size={17} />
          <input
            className="field pl-11"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by filename, owner, or metadata"
          />
        </label>
        <div className="flex gap-2 overflow-x-auto">
          <button className="ghost-button shrink-0 border-roseglass/50 bg-petal/[0.12] text-white" type="button">
            <SlidersHorizontal size={16} />
            All
          </button>
          <button className="ghost-button shrink-0" onClick={onRefreshImages} type="button">
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </motion.div>

      {imageError && (
        <div className="mb-5 rounded-3xl border border-red-400/25 bg-red-500/10 p-4 text-sm font-semibold text-red-100">
          {imageError}
        </div>
      )}

      {imagesLoading && (
        <motion.div variants={staggerContainer} initial="initial" animate="animate" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, item) => (
            <motion.div
              key={item}
              variants={revealItem}
              className="glass-soft relative aspect-[4/5] overflow-hidden rounded-[1.75rem] shadow-[0_22px_70px_rgba(0,0,0,0.22)] sm:aspect-[5/6]"
            >
              <div className="absolute inset-0 bg-white/[0.06]" />
              <div className="absolute inset-y-0 -left-1/2 w-1/2 animate-[shimmer_1.7s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/[0.14] to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 space-y-3">
                <div className="h-4 w-2/3 rounded-full bg-white/[0.10]" />
                <div className="h-3 w-1/3 rounded-full bg-white/[0.08]" />
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {!imagesLoading && filteredImages.length > 0 && <GalleryGrid images={filteredImages} onOpen={setActiveImage} onDelete={remove} deletingId={deletingId} />}

      {!imagesLoading && filteredImages.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          className="glass-soft rounded-[1.75rem] p-8 text-center shadow-[0_22px_70px_rgba(0,0,0,0.22)]"
        >
          <p className="text-lg font-bold text-white">{images.length === 0 ? 'No images uploaded yet' : 'No images match your search'}</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/55">
            {images.length === 0 ? 'Upload an image from the studio and it will appear here.' : 'Try a different filename, owner email, or metadata search.'}
          </p>
        </motion.div>
      )}

      <Lightbox image={activeImage} onClose={() => setActiveImage(null)} onNext={() => move(1)} onPrevious={() => move(-1)} />
    </motion.main>
  );
}
