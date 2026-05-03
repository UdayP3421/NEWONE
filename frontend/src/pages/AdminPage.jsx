import { motion } from 'framer-motion';
import { Check, Database, Image, RefreshCw, Shield, Trash2, Users, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { pageVariants, revealItem, staggerContainer } from '../animations/variants';
import { SectionHeader } from '../components/SectionHeader';
import { adminApi, imageApi } from '../services/api';

function formatStorage(images) {
  const bytes = images.reduce((total, image) => total + Number(image.sizeBytes || 0), 0);
  if (!bytes) {
    return '0 MB';
  }
  return bytes >= 1024 * 1024 * 1024 ? `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB` : `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function AdminPage({ authUser, onToast }) {
  const [users, setUsers] = useState([]);
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState('');

  async function loadAdminData() {
    setIsLoading(true);
    setError('');

    try {
      const nextUsers = await adminApi.listUsers();
      setUsers(nextUsers);
    } catch (loadError) {
      setError(loadError.message || 'Unable to load admin data');
      setIsLoading(false);
      return;
    }

    try {
      const nextImages = await imageApi.listAll();
      setImages(nextImages);
    } catch {
      setImages([]);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  const imageCountByOwner = useMemo(() => {
    return images.reduce((counts, image) => {
      counts[image.ownerId] = (counts[image.ownerId] || 0) + 1;
      return counts;
    }, {});
  }, [images]);

  const pendingUsers = useMemo(() => users.filter((user) => user.status === 'PENDING'), [users]);

  async function updateUser(id, action) {
    setIsMutating(true);
    try {
      const updated = action === 'approve' ? await adminApi.approveUser(id) : await adminApi.rejectUser(id);
      setUsers((current) => current.map((user) => (user.id === updated.id ? updated : user)));
      onToast(action === 'approve' ? 'User approved' : 'User rejected');
    } catch (updateError) {
      onToast(updateError.message || 'Unable to update user', 'error');
    } finally {
      setIsMutating(false);
    }
  }

  async function deleteImage(id) {
    setIsMutating(true);
    try {
      await imageApi.delete(id);
      setImages((current) => current.filter((image) => image.id !== id));
      onToast('Image deleted');
    } catch (deleteError) {
      onToast(deleteError.message || 'Unable to delete image', 'error');
    } finally {
      setIsMutating(false);
    }
  }

  if (authUser?.role !== 'ADMIN') {
    return (
      <motion.main variants={pageVariants} initial="initial" animate="animate" exit="exit" className="mx-auto max-w-4xl px-4 pb-28 pt-32 sm:px-6">
        <div className="glass rounded-[2rem] p-8 text-center">
          <Shield className="mx-auto text-roseglass" size={34} />
          <h1 className="mt-4 text-3xl font-bold text-white">Admin access required</h1>
          <p className="mt-2 text-sm text-white/55">Only users with the ADMIN role can open this dashboard.</p>
        </div>
      </motion.main>
    );
  }

  return (
    <motion.main variants={pageVariants} initial="initial" animate="animate" exit="exit" className="mx-auto max-w-7xl px-4 pb-28 pt-32 sm:px-6">
      <SectionHeader
        eyebrow="Admin Panel"
        title="Approve users and moderate uploads."
        subtitle="Admin data is loaded from protected backend endpoints."
        action={
          <button className="ghost-button" onClick={loadAdminData} disabled={isLoading} type="button">
            <RefreshCw className={isLoading ? 'animate-spin' : ''} size={17} />
            Refresh
          </button>
        }
      />

      {error && <div className="mb-5 rounded-3xl border border-red-400/25 bg-red-500/10 p-4 text-sm font-semibold text-red-100">{error}</div>}

      <motion.div variants={staggerContainer} initial="initial" animate="animate" className="grid gap-4 md:grid-cols-4">
        {[
          ['Users', users.length, Users, 'text-aurora'],
          ['Pending', pendingUsers.length, Shield, 'text-amber-100'],
          ['Images', images.length, Image, 'text-roseglass'],
          ['Storage', formatStorage(images), Database, 'text-champagne'],
        ].map(([label, value, Icon, color]) => (
          <motion.div variants={revealItem} key={label} className="glass-soft rounded-[1.6rem] p-5">
            <Icon className={color} size={22} />
            <p className="mt-8 break-words text-3xl font-extrabold text-white">{isLoading ? '...' : value}</p>
            <p className="mt-1 text-sm text-white/[0.48]">{label}</p>
          </motion.div>
        ))}
      </motion.div>

      <AdminTable title="Pending user approvals" icon={Shield}>
        <table className="w-full min-w-[860px] border-collapse">
          <thead>
            <tr className="text-left text-xs uppercase tracking-[0.2em] text-white/[0.38]">
              <th className="px-5 py-4">User</th>
              <th className="px-5 py-4">Role</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Images</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <LoadingRows columns={5} />}
            {!isLoading &&
              pendingUsers.map((user, index) => (
                <motion.tr key={user.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} className="border-t border-white/[0.08] text-sm text-white/[0.72]">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-white">{user.displayName || user.email}</p>
                    <p className="mt-1 text-xs text-white/45">{user.email}</p>
                  </td>
                  <td className="px-5 py-4">{user.role}</td>
                  <td className="px-5 py-4"><StatusPill status={user.status} /></td>
                  <td className="px-5 py-4">{imageCountByOwner[user.id] || 0}</td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button className="premium-button px-3 py-2" onClick={() => updateUser(user.id, 'approve')} disabled={isMutating || user.status === 'APPROVED'} type="button">
                        <Check size={15} />
                        Approve
                      </button>
                      <button className="ghost-button px-3 py-2" onClick={() => updateUser(user.id, 'reject')} disabled={isMutating || user.status === 'REJECTED'} type="button">
                        <X size={15} />
                        Reject
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            {!isLoading && pendingUsers.length === 0 && <EmptyRow columns={5} label="No pending users are waiting for approval." />}
          </tbody>
        </table>
      </AdminTable>

      <AdminTable title="Image moderation" icon={Image}>
        <table className="w-full min-w-[900px] border-collapse">
          <thead>
            <tr className="text-left text-xs uppercase tracking-[0.2em] text-white/[0.38]">
              <th className="px-5 py-4">Image</th>
              <th className="px-5 py-4">Owner</th>
              <th className="px-5 py-4">Size</th>
              <th className="px-5 py-4">Uploaded</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <LoadingRows columns={5} />}
            {!isLoading &&
              images.map((image) => (
                <tr key={image.id} className="border-t border-white/[0.08] text-sm text-white/[0.72]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img src={image.url} alt={image.title} className="h-12 w-12 rounded-2xl object-cover" loading="lazy" />
                      <span className="font-semibold text-white">{image.title}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">{image.ownerEmail}</td>
                  <td className="px-5 py-4">{image.sizeLabel}</td>
                  <td className="px-5 py-4">{image.date}</td>
                  <td className="px-5 py-4">
                    <button className="ghost-button px-3 py-2" onClick={() => deleteImage(image.id)} disabled={isMutating} type="button">
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            {!isLoading && images.length === 0 && <EmptyRow columns={5} label="No images returned by the image service." />}
          </tbody>
        </table>
      </AdminTable>
    </motion.main>
  );
}

function AdminTable({ title, icon: Icon, children }) {
  return (
    <div className="mt-8 glass overflow-hidden rounded-[2rem]">
      <div className="flex items-center justify-between border-b border-white/10 p-5">
        <h3 className="text-2xl font-bold text-white">{title}</h3>
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-aurora">
          <Icon size={20} />
        </span>
      </div>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

function StatusPill({ status }) {
  const color = status === 'APPROVED' ? 'bg-emerald-400/10 text-emerald-200' : status === 'REJECTED' ? 'bg-red-400/10 text-red-100' : 'bg-amber-300/10 text-amber-100';
  return <span className={`rounded-full px-3 py-1 text-xs font-bold ${color}`}>{status}</span>;
}

function LoadingRows({ columns }) {
  return [0, 1, 2].map((row) => (
    <tr key={row} className="border-t border-white/[0.08]">
      <td className="px-5 py-4" colSpan={columns}>
        <div className="h-8 animate-pulse rounded-full bg-white/[0.08]" />
      </td>
    </tr>
  ));
}

function EmptyRow({ columns, label }) {
  return (
    <tr className="border-t border-white/[0.08]">
      <td className="px-5 py-8 text-center text-sm text-white/55" colSpan={columns}>
        {label}
      </td>
    </tr>
  );
}
