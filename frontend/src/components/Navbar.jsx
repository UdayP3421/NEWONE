import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Heart, LayoutDashboard, LogOut, Shield, UserRound, UsersRound } from 'lucide-react';
import clsx from 'clsx';

export function Navbar({ activePage, authUser, onNavigate, onLogout }) {
  if (!authUser) {
    return null;
  }

  const navItems = [
    { id: 'dashboard', label: 'Studio', icon: LayoutDashboard },
    { id: 'gallery', label: 'Gallery', icon: Camera },
    { id: 'profile', label: 'Profile', icon: UserRound },
    { id: 'connections', label: 'Connections', icon: UsersRound },
    ...(authUser.role === 'ADMIN' ? [{ id: 'admin', label: 'Admin', icon: Shield }] : []),
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6">
      <nav className="glass mx-auto flex max-w-7xl items-center justify-between rounded-[1.75rem] px-4 py-3">
        <button
          className="flex items-center gap-3 text-left"
          onClick={() => onNavigate('dashboard')}
          aria-label="Go to dashboard"
        >
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/10 text-petal shadow-glow">
            <Heart size={19} fill="currentColor" />
          </span>
          <span>
            <span className="block text-sm font-bold text-white">Digital Love Album</span>
            <span className="hidden text-xs text-white/[0.48] sm:block">{authUser.email}</span>
          </span>
        </button>

        <div className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavButton key={item.id} item={item} active={activePage === item.id} onNavigate={onNavigate} />
          ))}
        </div>

        <button className="ghost-button px-4 py-2.5" onClick={onLogout} type="button">
          <LogOut size={16} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </nav>

      <div className="fixed inset-x-3 bottom-4 z-40 rounded-full border border-white/[0.12] bg-midnight/80 p-1 shadow-2xl backdrop-blur-2xl lg:hidden">
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}>
          {navItems.map((item) => (
            <NavButton key={item.id} item={item} active={activePage === item.id} onNavigate={onNavigate} compact />
          ))}
        </div>
      </div>
    </header>
  );
}

function NavButton({ item, active, onNavigate, compact = false }) {
  const Icon = item.icon;
  return (
    <button
      className={clsx(
        'relative inline-flex items-center justify-center gap-2 rounded-full px-3 py-2 text-xs font-semibold transition',
        active ? 'text-white' : 'text-white/55 hover:bg-white/[0.08] hover:text-white',
        compact && 'h-11 px-0',
      )}
      onClick={() => onNavigate(item.id)}
      aria-label={item.label}
      title={item.label}
      type="button"
    >
      <AnimatePresence>
        {active && (
          <motion.span
            className="absolute inset-0 rounded-full bg-white/[0.12]"
            layoutId={compact ? 'mobile-active-pill' : 'active-pill'}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          />
        )}
      </AnimatePresence>
      <Icon className="relative" size={compact ? 18 : 15} />
      {!compact && <span className="relative">{item.label}</span>}
    </button>
  );
}
