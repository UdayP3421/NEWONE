import { motion } from 'framer-motion';
import { LogOut, Mail, Shield, UserRound, UsersRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { pageVariants } from '../animations/variants';
import { SectionHeader } from '../components/SectionHeader';
import { connectionApi, userApi } from '../services/api';

export function ProfilePage({ authUser, setAuthUser, onLogout, onToast }) {
  const [profile, setProfile] = useState(authUser);
  const [connections, setConnections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [displayName, setDisplayName] = useState(authUser?.displayName || '');
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      setError('');
      try {
        const [nextProfile, nextConnections] = await Promise.all([userApi.me(), connectionApi.list()]);
        setProfile(nextProfile);
        setAuthUser?.((current) => ({ ...current, ...nextProfile }));
        setDisplayName(nextProfile.displayName || '');
        setConnections(nextConnections.filter((connection) => connection.status === 'APPROVED'));
      } catch (loadError) {
        setError(loadError.message || 'Unable to load profile');
      } finally {
        setIsLoading(false);
      }
    }

    load();
  }, [setAuthUser]);

  async function updateProfile(event) {
    event.preventDefault();
    setError('');
    try {
      const updated = await userApi.updateMe({ displayName });
      setProfile(updated);
      setAuthUser?.((current) => ({ ...current, ...updated }));
      onToast('Profile updated');
    } catch (updateError) {
      setError(updateError.message || 'Unable to update profile');
    }
  }

  return (
    <motion.main variants={pageVariants} initial="initial" animate="animate" exit="exit" className="mx-auto max-w-5xl px-4 pb-28 pt-32 sm:px-6">
      <SectionHeader eyebrow="Profile" title="Your account, connections, and access." subtitle="Profile data is loaded from the user service." />

      {error && <div className="mb-5 rounded-3xl border border-red-400/25 bg-red-500/10 p-4 text-sm font-semibold text-red-100">{error}</div>}

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="glass rounded-[2rem] p-6">
          <div className="grid h-16 w-16 place-items-center rounded-3xl bg-white/10 text-roseglass">
            <UserRound size={28} />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-white">{isLoading ? 'Loading...' : profile?.displayName || 'Unnamed user'}</h2>
          <div className="mt-5 space-y-3 text-sm text-white/60">
            <p className="flex items-center gap-2">
              <Mail size={16} />
              {profile?.email}
            </p>
            <p className="flex items-center gap-2">
              <Shield size={16} />
              {profile?.role} / {profile?.status}
            </p>
            <p className="flex items-center gap-2">
              <UsersRound size={16} />
              {connections.length} approved connections
            </p>
          </div>
          <button className="ghost-button mt-7" onClick={onLogout} type="button">
            <LogOut size={16} />
            Logout
          </button>
        </section>

        <section className="glass rounded-[2rem] p-6">
          <h3 className="text-2xl font-bold text-white">Profile details</h3>
          <form className="mt-5 space-y-4" onSubmit={updateProfile}>
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-white/[0.42]">Display name</span>
              <input className="field" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
            </label>
            <button className="premium-button" type="submit">
              Save Profile
            </button>
          </form>

          <div className="mt-8">
            <h3 className="text-lg font-bold text-white">Connections</h3>
            <div className="mt-3 space-y-2">
              {connections.map((connection) => {
                const other = connection.sender.id === profile?.id ? connection.receiver : connection.sender;
                return (
                  <div key={connection.id} className="rounded-2xl bg-white/[0.06] p-3 text-sm text-white/65">
                    <p className="font-bold text-white">{other.displayName || other.email}</p>
                    <p className="mt-1 text-xs text-white/45">{other.email}</p>
                  </div>
                );
              })}
              {!isLoading && connections.length === 0 && <p className="rounded-2xl bg-white/[0.06] p-4 text-sm text-white/55">No approved connections yet.</p>}
            </div>
          </div>
        </section>
      </div>
    </motion.main>
  );
}
