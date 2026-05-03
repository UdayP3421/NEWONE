import { motion } from 'framer-motion';
import { ImagePlus, Loader2, UploadCloud, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

export function UploadDropzone({ onUpload, onUploaded }) {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFile = useCallback(
    (nextFile) => {
      if (!nextFile || !nextFile.type.startsWith('image/')) {
        onUploaded?.(null, 'Please choose an image file');
        return;
      }

      setPreview({
        name: nextFile.name,
        size: `${(nextFile.size / 1024 / 1024).toFixed(2)} MB`,
        url: URL.createObjectURL(nextFile),
      });
      setFile(nextFile);
    },
    [onUploaded],
  );

  async function publish() {
    if (!file || !onUpload) {
      onUploaded?.(null, 'Please choose an image file');
      return;
    }

    setIsUploading(true);
    try {
      const uploaded = await onUpload(file);
      onUploaded?.(uploaded);
      clearPreview();
    } catch (error) {
      onUploaded?.(null, error.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  }

  function clearPreview() {
    setPreview(null);
    setFile(null);
  }

  useEffect(() => {
    return () => {
      if (preview?.url) {
        URL.revokeObjectURL(preview.url);
      }
    };
  }, [preview?.url]);

  const inputId = useMemo(() => `upload-${Math.random().toString(36).slice(2)}`, []);

  return (
    <motion.div
      className="glass relative overflow-hidden rounded-[2rem] p-5"
      whileHover={{ y: -3 }}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsDragging(false);
        handleFile(event.dataTransfer.files?.[0]);
      }}
    >
      <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-petal/20 blur-3xl" />
      <input
        id={inputId}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => handleFile(event.target.files?.[0])}
        disabled={isUploading}
      />

      {preview ? (
        <div className="relative">
          <img src={preview.url} alt={preview.name} className="h-72 w-full rounded-[1.45rem] object-cover" />
          <button
            className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur"
            onClick={clearPreview}
            aria-label="Remove preview"
            type="button"
            disabled={isUploading}
          >
            <X size={18} />
          </button>
          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{preview.name}</p>
              <p className="text-xs text-white/45">{preview.size}</p>
            </div>
            <button className="premium-button animate-pulseGlow px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-60" onClick={publish} type="button" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin" size={16} /> : <UploadCloud size={16} />}
              {isUploading ? 'Uploading' : 'Publish'}
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`grid min-h-80 cursor-pointer place-items-center rounded-[1.5rem] border border-dashed p-8 text-center transition ${
            isDragging ? 'border-petal/80 bg-petal/10' : 'border-white/15 bg-white/5 hover:border-white/[0.28]'
          }`}
        >
          <motion.div animate={{ y: [0, -9, 0] }} transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}>
            <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-3xl bg-white/10 text-roseglass shadow-glow">
              <ImagePlus size={28} />
            </span>
            <p className="text-lg font-bold text-white">Drop a memory here</p>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-white/50">Upload a photo to the backend and add it to your album.</p>
          </motion.div>
        </label>
      )}
    </motion.div>
  );
}
