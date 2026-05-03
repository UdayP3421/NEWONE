export function SkeletonCard({ tall = false }) {
  return (
    <div className={`glass-soft overflow-hidden rounded-[1.75rem] ${tall ? 'h-80' : 'h-56'}`}>
      <div className="h-full w-full animate-pulse bg-gradient-to-br from-white/10 via-white/5 to-transparent" />
    </div>
  );
}
