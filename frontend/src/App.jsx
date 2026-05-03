import { AnimatePresence } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { AmbientBackground } from './components/AmbientBackground';
import { Navbar } from './components/Navbar';
import { Toast } from './components/Toast';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { ConnectionsPage } from './pages/ConnectionsPage';
import { CoupleModePage } from './pages/CoupleModePage';
import { DashboardPage } from './pages/DashboardPage';
import { GalleryPage } from './pages/GalleryPage';
import { LandingPage } from './pages/LandingPage';
import { ProfilePage } from './pages/ProfilePage';
import { clearAuthSession, getSavedUser, hasAuthToken, imageApi, saveUserSession, userApi } from './services/api';

const pages = {
  landing: LandingPage,
  auth: AuthPage,
  dashboard: DashboardPage,
  gallery: GalleryPage,
  couple: CoupleModePage,
  admin: AdminPage,
  profile: ProfilePage,
  connections: ConnectionsPage,
};

const pagePaths = {
  auth: '/login',
  signup: '/signup',
  dashboard: '/dashboard',
  gallery: '/gallery',
  couple: '/couple',
  admin: '/admin',
  profile: '/profile',
  connections: '/connections',
};

const pathPages = {
  '/login': 'auth',
  '/signup': 'auth',
  '/dashboard': 'dashboard',
  '/gallery': 'gallery',
  '/couple': 'couple',
  '/admin': 'admin',
  '/profile': 'profile',
  '/connections': 'connections',
};

const basePath = import.meta.env.BASE_URL === '/' ? '' : import.meta.env.BASE_URL.replace(/\/$/, '');

function currentPath() {
  const pathname = window.location.pathname;
  return basePath && pathname.startsWith(basePath) ? pathname.slice(basePath.length) || '/' : pathname;
}

function routePath(path) {
  return `${basePath}${path}`;
}

function defaultPageForUser(user) {
  return user?.role === 'ADMIN' ? 'admin' : 'dashboard';
}

function initialPage() {
  if (!hasAuthToken()) {
    if (!['/login', '/signup'].includes(currentPath())) {
      window.history.replaceState({}, '', routePath(pagePaths.auth));
    }
    return 'auth';
  }

  const pathPage = pathPages[currentPath()];
  const savedUser = getSavedUser();

  if (!pathPage || pathPage === 'auth') {
    const destination = defaultPageForUser(savedUser);
    window.history.replaceState({}, '', routePath(pagePaths[destination]));
    return destination;
  }

  if (pathPage === 'admin' && savedUser?.role !== 'ADMIN') {
    window.history.replaceState({}, '', routePath(pagePaths.dashboard));
    return 'dashboard';
  }

  return pathPage;
}

export default function App() {
  const [activePage, setActivePage] = useState(initialPage);
  const [authUser, setAuthUser] = useState(() => getSavedUser());
  const [images, setImages] = useState([]);
  const [imagesLoading, setImagesLoading] = useState(() => hasAuthToken());
  const [imageError, setImageError] = useState('');
  const [toast, setToast] = useState(null);
  const ActivePage = pages[activePage] || LandingPage;

  function showToast(message, type = 'success') {
    setToast({ message, type, id: Date.now() });
  }

  function navigate(page, sessionUser = authUser || getSavedUser()) {
    if (page !== 'auth' && !hasAuthToken()) {
      setActivePage('auth');
      window.history.pushState({}, '', routePath(pagePaths.auth));
      showToast('Please log in to continue', 'error');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (page === 'auth' && hasAuthToken()) {
      const destination = defaultPageForUser(sessionUser);
      setActivePage(destination);
      window.history.pushState({}, '', routePath(pagePaths[destination]));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (page === 'admin' && sessionUser?.role !== 'ADMIN') {
      showToast('Admin access required', 'error');
      return;
    }

    const nextPage = page === 'signup' ? 'auth' : page;
    setActivePage(nextPage);
    const nextPath = page === 'signup' ? pagePaths.signup : pagePaths[nextPage] || '/dashboard';
    const nextRoutePath = routePath(nextPath);
    if (window.location.pathname !== nextRoutePath) {
      window.history.pushState({}, '', nextRoutePath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const refreshImages = useCallback(async () => {
    if (!hasAuthToken()) {
      setImages([]);
      setImagesLoading(false);
      setImageError('');
      return;
    }

    setImagesLoading(true);
    setImageError('');

    try {
      setImages(await imageApi.listMine());
    } catch (error) {
      setImageError(error.message || 'Unable to load images');
      if (error.message?.toLowerCase().includes('authentication')) {
        clearAuthSession();
        setAuthUser(null);
        setActivePage('auth');
      }
    } finally {
      setImagesLoading(false);
    }
  }, []);

  async function uploadImage(file) {
    const uploaded = await imageApi.upload(file);
    setImages((current) => [uploaded, ...current]);
    return uploaded;
  }

  function handleAuthSuccess(response) {
    const nextUser = saveUserSession({
      id: response.userId,
      email: response.email,
      role: response.role,
      status: response.status,
      expiresAt: response.expiresAt,
    });
    setAuthUser(nextUser);
    return nextUser;
  }

  function logout() {
    clearAuthSession();
    setAuthUser(null);
    setImages([]);
    setActivePage('auth');
    window.history.pushState({}, '', routePath(pagePaths.auth));
    showToast('Logged out');
  }

  useEffect(() => {
    if (!toast) {
      return undefined;
    }
    const timeout = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    refreshImages();
  }, [refreshImages, authUser?.id]);

  useEffect(() => {
    if (!hasAuthToken()) {
      if (currentPath() !== pagePaths.auth) {
        window.history.replaceState({}, '', routePath(pagePaths.auth));
      }
      return;
    }

    userApi
      .me()
      .then((profile) => {
        const nextUser = saveUserSession(profile);
        setAuthUser((current) => ({ ...current, ...nextUser }));
      })
      .catch(() => {
        clearAuthSession();
        setAuthUser(null);
        setActivePage('auth');
        window.history.replaceState({}, '', routePath(pagePaths.auth));
      });
  }, []);

  useEffect(() => {
    function syncRoute() {
      setActivePage(initialPage());
    }

    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  return (
    <>
      <AmbientBackground />
      <Navbar activePage={activePage} authUser={authUser} onNavigate={navigate} onLogout={logout} />
      <AnimatePresence mode="wait">
        <ActivePage
          key={activePage}
          images={images}
          setImages={setImages}
          imagesLoading={imagesLoading}
          imageError={imageError}
          onRefreshImages={refreshImages}
          onUploadImage={uploadImage}
          authUser={authUser}
          setAuthUser={setAuthUser}
          onAuthSuccess={handleAuthSuccess}
          onLogout={logout}
          onToast={showToast}
          onNavigate={navigate}
        />
      </AnimatePresence>
      <Toast toast={toast} />
    </>
  );
}
