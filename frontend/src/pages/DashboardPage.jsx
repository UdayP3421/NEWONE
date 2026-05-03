import { motion } from 'framer-motion';
import { CalendarHeart, HardDrive, ImageUp, Images, RefreshCw, Sparkles, UserCircle } from 'lucide-react';
import { useMemo } from 'react';
import { SectionHeader } from '../components/SectionHeader';
import { UploadDropzone } from '../components/UploadDropzone';
import { pageVariants, revealItem, staggerContainer } from '../animations/variants';

function isThisMonth(image) {
  if (!image.createdAt) {
    return false;
  }

  const uploaded = new Date(image.createdAt);
  const now = new Date();
  return uploaded.getMonth() === now.getMonth() && uploaded.getFullYear() === now.getFullYear();
}

function formatStorage(images) {
  const bytes = images.reduce((total, image) => total + Number(image.sizeBytes || 0), 0);
  if (!bytes) {
    return '0 MB';
  }
  return bytes >= 1024 * 1024 * 1024 ? `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB` : `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function DashboardPage({ images, imagesLoading, imageError, onRefreshImages, onUploadImage, onToast, onNavigate, authUser }) {
  const stats = useMemo(
    () => [
      ['Images', images.length, Images],
      ['This Month', images.filter(isThisMonth).length, CalendarHeart],
      ['Storage', formatStorage(images), HardDrive],
      ['Role', authUser?.role || 'USER', UserCircle],
    ],
    [authUser?.role, images],
  );

  return (
    <motion.main variants={pageVariants} initial="initial" animate="animate" exit="exit" className="mx-auto max-w-7xl px-4 pb-28 pt-32 sm:px-6">
      <SectionHeader
        eyebrow="Memory Studio"
        title="Today feels worth keeping."
        subtitle="Upload the newest frame and revisit moments loaded directly from your backend."
        action={
          <button className="premium-button animate-pulseGlow" onClick={() => onNavigate('gallery')}>
            <Images size={18} />
            Open Gallery
          </button>
        }
      />

      {imageError && (
        <div className="mb-5 flex flex-col gap-3 rounded-3xl border border-red-400/25 bg-red-500/10 p-4 text-sm font-semibold text-red-100 sm:flex-row sm:items-center sm:justify-between">
          <span>{imageError}</span>
          <button className="ghost-button px-3 py-2" onClick={onRefreshImages}>
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      )}

      <motion.div variants={staggerContainer} initial="initial" animate="animate" className="grid gap-4 md:grid-cols-4">
        {stats.map(([label, value, Icon]) => (
          <motion.div variants={revealItem} key={label} className="glass-soft rounded-[1.6rem] p-5">
            <Icon className="mb-7 text-roseglass" size={22} />
            <p className="break-words text-3xl font-extrabold text-white">{imagesLoading ? '...' : value}</p>
            <p className="mt-1 text-sm text-white/[0.48]">{label}</p>
          </motion.div>
        ))}
      </motion.div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <UploadDropzone
          onUpload={onUploadImage}
          onUploaded={(uploaded, error) => {
            if (error) {
              onToast(error, 'error');
              return;
            }
            onToast(`${uploaded.title} uploaded successfully`);
          }}
        />

        <div className="space-y-5">
          <div className="glass rounded-[2rem] p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-roseglass">Latest Pulse</p>
                <h3 className="mt-2 text-2xl font-bold text-white">Album activity</h3>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-aurora">
                <Sparkles size={20} />
              </span>
            </div>
            <div className="space-y-3">
              {imagesLoading &&
                [0, 1, 2].map((item) => (
                  <div key={item} className="h-20 animate-pulse rounded-2xl bg-white/[0.06]" />
                ))}

              {!imagesLoading &&
                images.slice(0, 3).map((image) => (
                  <div key={image.id} className="flex items-center gap-3 rounded-2xl bg-white/[0.06] p-3">
                    <img src={image.url} alt={image.title} className="h-14 w-14 rounded-2xl object-cover" loading="lazy" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-white">{image.title}</p>
                      <p className="text-xs text-white/45">{image.date}</p>
                    </div>
                    <ImageUp className="text-white/35" size={18} />
                  </div>
                ))}

              {!imagesLoading && images.length === 0 && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 text-sm text-white/55">
                  No images have been uploaded yet.
                </div>
              )}
            </div>
          </div>
          <div className="glass-soft rounded-[1.75rem] p-5">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-roseglass">Backend Images</p>
            {imagesLoading ? (
              <div className="mt-4 space-y-3">
                <div className="h-5 w-2/3 animate-pulse rounded-full bg-white/[0.08]" />
                <div className="h-5 w-1/2 animate-pulse rounded-full bg-white/[0.08]" />
              </div>
            ) : images.length > 0 ? (
              <div className="mt-4 text-sm leading-7 text-white/60">
                Showing {images.length} image{images.length === 1 ? '' : 's'} fetched from <span className="font-semibold text-white">/api/images</span>.
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.05] p-4 text-sm leading-6 text-white/55">
                Your gallery is empty. Upload your first image and the dashboard will update from the API response.
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.main>
  );
}
