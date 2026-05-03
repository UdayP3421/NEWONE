import { motion } from 'framer-motion';
import { Check, RefreshCw, Send, UserPlus, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { pageVariants } from '../animations/variants';
import { SectionHeader } from '../components/SectionHeader';
import { connectionApi, userApi } from '../services/api';

export function ConnectionsPage({ authUser, onToast }) {
  const [connections, setConnections] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function load() {
    setIsLoading(true);
    setError('');
    try {
      const [nextConnections, nextUsers] = await Promise.all([connectionApi.list(), userApi.available()]);
      setConnections(nextConnections);
      setUsers(nextUsers);
    } catch (loadError) {
      setError(loadError.message || 'Unable to load connections');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const connectedIds = useMemo(() => {
    return new Set(
      connections.flatMap((connection) => [connection.sender.id, connection.receiver.id]).filter((id) => id !== authUser?.id),
    );
  }, [authUser?.id, connections]);

  const requestableUsers = users.filter((user) => !connectedIds.has(user.id));
  const incoming = connections.filter((connection) => connection.status === 'PENDING' && connection.receiver.id === authUser?.id);
  const outgoing = connections.filter((connection) => connection.status === 'PENDING' && connection.sender.id === authUser?.id);
  const approved = connections.filter((connection) => connection.status === 'APPROVED');

  async function sendRequest(event) {
    event.preventDefault();
    if (!selectedUserId) {
      return;
    }

    setIsSubmitting(true);
    try {
      await connectionApi.request(selectedUserId);
      setSelectedUserId('');
      onToast('Connection request sent');
      await load();
    } catch (requestError) {
      onToast(requestError.message || 'Unable to send request', 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function updateRequest(id, action) {
    setIsSubmitting(true);
    try {
      await connectionApi[action](id);
      onToast(action === 'accept' ? 'Connection approved' : 'Connection rejected');
      await load();
    } catch (requestError) {
      onToast(requestError.message || 'Unable to update request', 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <motion.main variants={pageVariants} initial="initial" animate="animate" exit="exit" className="mx-auto max-w-6xl px-4 pb-28 pt-32 sm:px-6">
      <SectionHeader
        eyebrow="Connections"
        title="Choose who can see your shared image wall."
        subtitle="Approved connections can view each other's uploaded images."
        action={
          <button className="ghost-button" onClick={load} disabled={isLoading} type="button">
            <RefreshCw className={isLoading ? 'animate-spin' : ''} size={17} />
            Refresh
          </button>
        }
      />

      {error && <div className="mb-5 rounded-3xl border border-red-400/25 bg-red-500/10 p-4 text-sm font-semibold text-red-100">{error}</div>}

      <section className="glass rounded-[2rem] p-6">
        <h2 className="text-2xl font-bold text-white">Send request</h2>
        <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={sendRequest}>
          <select className="field" value={selectedUserId} onChange={(event) => setSelectedUserId(event.target.value)} disabled={isLoading || isSubmitting}>
            <option value="">Select an approved user</option>
            {requestableUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.displayName || user.email} ({user.email})
              </option>
            ))}
          </select>
          <button className="premium-button shrink-0" type="submit" disabled={!selectedUserId || isSubmitting}>
            <Send size={16} />
            Send
          </button>
        </form>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <ConnectionList title="Incoming" items={incoming} authUser={authUser} empty="No incoming requests.">
          {(connection) => (
            <div className="mt-3 flex gap-2">
              <button className="premium-button px-3 py-2" onClick={() => updateRequest(connection.id, 'accept')} disabled={isSubmitting} type="button">
                <Check size={16} />
                Accept
              </button>
              <button className="ghost-button px-3 py-2" onClick={() => updateRequest(connection.id, 'reject')} disabled={isSubmitting} type="button">
                <X size={16} />
                Reject
              </button>
            </div>
          )}
        </ConnectionList>
        <ConnectionList title="Outgoing" items={outgoing} authUser={authUser} empty="No outgoing requests." />
        <ConnectionList title="Approved" items={approved} authUser={authUser} empty="No approved connections yet." />
      </div>
    </motion.main>
  );
}

function ConnectionList({ title, items, authUser, empty, children }) {
  return (
    <section className="glass-soft rounded-[1.75rem] p-5">
      <h3 className="flex items-center gap-2 text-lg font-bold text-white">
        <UserPlus size={18} />
        {title}
      </h3>
      <div className="mt-4 space-y-3">
        {items.map((connection) => {
          const other = connection.sender.id === authUser?.id ? connection.receiver : connection.sender;
          return (
            <div key={connection.id} className="rounded-2xl bg-white/[0.06] p-4">
              <p className="font-bold text-white">{other.displayName || other.email}</p>
              <p className="mt-1 text-xs text-white/45">{other.email}</p>
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-roseglass">{connection.status}</p>
              {children?.(connection)}
            </div>
          );
        })}
        {items.length === 0 && <p className="rounded-2xl bg-white/[0.05] p-4 text-sm text-white/55">{empty}</p>}
      </div>
    </section>
  );
}
