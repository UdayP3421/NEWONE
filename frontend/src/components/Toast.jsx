import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';

export function Toast({ toast }) {
  const Icon = toast?.type === 'error' ? XCircle : CheckCircle2;

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          className="fixed right-4 top-24 z-50 max-w-sm rounded-3xl border border-white/[0.12] bg-midnight/[0.85] p-4 shadow-glow backdrop-blur-2xl"
        >
          <div className="flex items-center gap-3">
            <Icon className={toast.type === 'error' ? 'text-red-300' : 'text-aurora'} size={20} />
            <p className="text-sm font-semibold text-white">{toast.message}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
