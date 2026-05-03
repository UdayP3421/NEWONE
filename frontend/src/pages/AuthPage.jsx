import { AnimatePresence, motion } from 'framer-motion';
import { Heart, LogIn, Mail, Shield, UserRound, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { pageVariants } from '../animations/variants';
import { authApi, getRoleFromJwt, saveAuthSession } from '../services/api';

const initialForm = {
  displayName: '',
  email: '',
  password: '',
};

const basePath = import.meta.env.BASE_URL === '/' ? '' : import.meta.env.BASE_URL.replace(/\/$/, '');

function currentPath() {
  const pathname = window.location.pathname;
  return basePath && pathname.startsWith(basePath) ? pathname.slice(basePath.length) || '/' : pathname;
}

function routePath(path) {
  return `${basePath}${path}`;
}

export function AuthPage({ onToast, onNavigate, onAuthSuccess }) {
  const [mode, setMode] = useState(() => (currentPath() === '/signup' ? 'signup' : 'login'));
  const [loginType, setLoginType] = useState('user');
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setError('');
    setSuccess('');
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      if (mode === 'signup') {
        await authApi.signup({
          displayName: form.displayName.trim(),
          email: form.email.trim(),
          password: form.password,
        });
        setSuccess('Signup successful. Waiting for admin approval.');
        onToast('Signup successful. Waiting for admin approval.');
        setForm(initialForm);
        return;
      }

      const response = await authApi.login({ email: form.email.trim(), password: form.password });

      if (!response.accessToken || response.status !== 'APPROVED') {
        setError('Waiting for admin approval');
        onToast('Waiting for admin approval', 'error');
        setForm((current) => ({ ...current, password: '' }));
        return;
      }

      const jwtRole = getRoleFromJwt(response.accessToken) || response.role;
      const destination = jwtRole === 'ADMIN' ? 'admin' : 'dashboard';

      if (loginType === 'admin' && jwtRole !== 'ADMIN') {
        setError('Admin role required for admin login');
        onToast('Admin role required', 'error');
        return;
      }

      const savedUser = saveAuthSession({ ...response, role: jwtRole });
      const nextUser = onAuthSuccess?.({ ...response, role: jwtRole }) || savedUser;
      onToast(jwtRole === 'ADMIN' ? 'Welcome to the admin dashboard' : 'Welcome back to your album');
      onNavigate(destination, nextUser);
      setForm(initialForm);
    } catch (submitError) {
      setError(submitError.message || 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setSuccess('');
    window.history.replaceState({}, '', routePath(nextMode === 'signup' ? '/signup' : '/login'));
  }

  return (
    <motion.main variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.45 }} className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 pb-24 pt-32 sm:px-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-bold uppercase tracking-[0.26em] text-roseglass">
          <Heart size={14} fill="currentColor" />
          Private Access
        </p>
        <h1 className="font-display text-5xl font-bold leading-tight text-white md:text-6xl">Step into the album softly.</h1>
        <p className="mt-5 text-base leading-8 text-white/[0.58]">
          Sign in to keep your uploaded images wrapped inside your private story.
        </p>
      </div>

      <div className="glass rounded-[2rem] p-5 sm:p-7">
        <div className="mb-6 grid grid-cols-2 rounded-full bg-white/[0.08] p-1">
          {[
            ['login', 'Login', LogIn],
            ['signup', 'Signup', UserPlus],
          ].map(([id, label, Icon]) => (
            <button
              key={id}
              className={`relative rounded-full px-4 py-3 text-sm font-bold transition ${mode === id ? 'text-white' : 'text-white/45'}`}
              onClick={() => switchMode(id)}
              type="button"
              disabled={isSubmitting}
            >
              {mode === id && <motion.span layoutId="auth-tab" className="absolute inset-0 rounded-full bg-white/[0.12]" />}
              <span className="relative inline-flex items-center gap-2">
                <Icon size={16} />
                {label}
              </span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.form
            key={mode}
            initial={{ opacity: 0, x: mode === 'login' ? -24 : 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: mode === 'login' ? 24 : -24 }}
            transition={{ duration: 0.32 }}
            className="space-y-4"
            onSubmit={submit}
          >
            {mode === 'login' ? (
              <LoginForm
                form={form}
                loginType={loginType}
                isSubmitting={isSubmitting}
                onLoginTypeChange={(nextLoginType) => {
                  setLoginType(nextLoginType);
                  setError('');
                }}
                onFieldChange={updateField}
              />
            ) : (
              <SignupForm form={form} isSubmitting={isSubmitting} onFieldChange={updateField} />
            )}
            {error && (
              <div className="rounded-2xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-100" role="alert">
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-2xl border border-emerald-300/25 bg-emerald-400/10 px-4 py-3 text-sm font-semibold text-emerald-100" role="status">
                {success}
              </div>
            )}
            <motion.button whileTap={{ scale: 0.98 }} className="premium-button mt-2 w-full text-base disabled:cursor-not-allowed disabled:opacity-60" disabled={isSubmitting}>
              {isSubmitting ? 'Please wait...' : mode === 'login' ? (loginType === 'admin' ? 'Enter Admin Dashboard' : 'Enter User Dashboard') : 'Create Love Album'}
            </motion.button>
          </motion.form>
        </AnimatePresence>
      </div>
    </motion.main>
  );
}

function LoginForm({ form, loginType, isSubmitting, onLoginTypeChange, onFieldChange }) {
  return (
    <>
      <div className="grid grid-cols-2 rounded-[1.35rem] border border-white/10 bg-white/[0.06] p-1">
        {[
          ['user', 'User Login', UserRound],
          ['admin', 'Admin Login', Shield],
        ].map(([id, label, Icon]) => (
          <button
            key={id}
            className={`relative rounded-[1.1rem] px-3 py-3 text-sm font-bold transition ${loginType === id ? 'text-white' : 'text-white/45'}`}
            onClick={() => onLoginTypeChange(id)}
            type="button"
            disabled={isSubmitting}
          >
            {loginType === id && <motion.span layoutId="login-type-tab" className="absolute inset-0 rounded-[1.1rem] bg-white/[0.12]" />}
            <span className="relative inline-flex items-center gap-2">
              <Icon size={16} />
              {label}
            </span>
          </button>
        ))}
      </div>
      <AuthFields form={form} isSubmitting={isSubmitting} onFieldChange={onFieldChange} />
    </>
  );
}

function SignupForm({ form, isSubmitting, onFieldChange }) {
  return (
    <>
      <label className="block">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-white/[0.42]">Name</span>
        <input
          className="field"
          placeholder="Display name"
          value={form.displayName}
          onChange={(event) => onFieldChange('displayName', event.target.value)}
          required
          disabled={isSubmitting}
        />
      </label>
      <AuthFields form={form} isSubmitting={isSubmitting} onFieldChange={onFieldChange} />
    </>
  );
}

function AuthFields({ form, isSubmitting, onFieldChange }) {
  return (
    <>
      <label className="block">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-white/[0.42]">Email</span>
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35" size={17} />
          <input
            className="field pl-11"
            placeholder="you@example.com"
            type="email"
            value={form.email}
            onChange={(event) => onFieldChange('email', event.target.value)}
            required
            disabled={isSubmitting}
          />
        </div>
      </label>
      <label className="block">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-white/[0.42]">Password</span>
        <input
          className="field"
          placeholder="Password"
          type="password"
          minLength={8}
          value={form.password}
          onChange={(event) => onFieldChange('password', event.target.value)}
          required
          disabled={isSubmitting}
        />
      </label>
    </>
  );
}
