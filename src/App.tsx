import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { onPageChange } from './lib/updates';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import { isStaff } from './lib/types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Toaster } from './components/Toaster';
import { ConfirmDialog } from './components/ConfirmDialog';
import { PhotoViewer } from './components/PhotoViewer';
import Home from './pages/Home';

const About = lazy(() => import('./pages/About'));
const Rules = lazy(() => import('./pages/Rules'));
const SongList = lazy(() => import('./pages/SongList'));
const Gallery = lazy(() => import('./pages/Gallery'));
const News = lazy(() => import('./pages/News'));
const NewsPost = lazy(() => import('./pages/NewsPost'));
const Sponsors = lazy(() => import('./pages/Sponsors'));
const Events = lazy(() => import('./pages/Events'));
const Results = lazy(() => import('./pages/Results'));
const Contact = lazy(() => import('./pages/Contact'));
const Register = lazy(() => import('./pages/Register'));
const Account = lazy(() => import('./pages/Account'));
const Login = lazy(() => import('./pages/Login'));
const Legal = lazy(() => import('./pages/Legal'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Admin = lazy(() => import('./admin/AdminApp'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => { onPageChange(); }, [pathname]);
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { setTimeout(() => el.scrollIntoView(), 50); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function PageLoading() {
  return (
    <div className="container-page py-24" role="status" aria-label="Loading">
      <div className="skeleton h-14 w-2/3 max-w-xl" />
      <div className="skeleton h-5 w-full max-w-2xl mt-8" />
      <div className="skeleton h-5 w-5/6 max-w-2xl mt-3" />
    </div>
  );
}

export function RequireAuth({ children, staff = false }: { children: ReactNode; staff?: boolean }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (staff && !isStaff(profile?.role)) return <Navigate to="/account" replace />;
  return <>{children}</>;
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <main id="main" className="min-h-[100svh]">{children}</main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ScrollToTop />
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/admin/*" element={<RequireAuth staff><Admin /></RequireAuth>} />
          <Route path="*" element={
            <Shell>
              <Suspense fallback={<PageLoading />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/rules" element={<Rules />} />
                  <Route path="/prescribed-music" element={<SongList />} />
                  <Route path="/song-list" element={<Navigate to="/prescribed-music" replace />} />
                  <Route path="/gallery" element={<Gallery />} />
                  <Route path="/news" element={<News />} />
                  <Route path="/news/:id" element={<NewsPost />} />
                  <Route path="/sponsors" element={<Sponsors />} />
                  <Route path="/events" element={<Events />} />
                  <Route path="/results" element={<Results />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/legal" element={<Legal />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </Shell>
          } />
        </Routes>
      </Suspense>
      <Toaster />
      <ConfirmDialog />
      <PhotoViewer />
    </AuthProvider>
  );
}
