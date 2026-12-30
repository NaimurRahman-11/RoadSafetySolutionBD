import { useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { FloatingWhatsApp } from './components/layout/FloatingWhatsApp';
import { PageTransition, ScrollProgressBar } from './components/ui/MotionPrimitives';
import { LanguageProvider } from './context/LanguageContext';
import { SiteProvider } from './context/SiteContext';
import { initAnalytics, trackPageView } from './lib/analytics';
import { dataService } from './lib/dataService';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { GalleryPage } from './pages/GalleryPage';
import { EquipmentsPage } from './pages/EquipmentsPage';
import { AboutPage } from './pages/AboutPage';
import { ClientsPage } from './pages/ClientsPage';
import { ContactPage } from './pages/ContactPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminEquipmentsPage } from './pages/admin/AdminEquipmentsPage';
import { AdminInquiriesPage } from './pages/admin/AdminInquiriesPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

function ScrollAndTrack() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    trackPageView(pathname);
  }, [pathname]);
  return null;
}

function PublicShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <ScrollProgressBar />
      <Header />
      <main className="flex-1">
        <PageTransition key={pathname}>{children}</PageTransition>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<'checking' | 'ok' | 'no'>('checking');

  useEffect(() => {
    let active = true;
    dataService.getSession().then((session) => {
      if (active) setStatus(session ? 'ok' : 'no');
    });
    return () => {
      active = false;
    };
  }, []);

  if (status === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-500 text-sm">
        Loading admin...
      </div>
    );
  }
  if (status === 'no') {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
}

export function App() {
  useEffect(() => {
    initAnalytics();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <SiteProvider>
          <BrowserRouter>
            <ScrollAndTrack />
            <Routes>
              {/* Public Website */}
              <Route path="/" element={<PublicShell><HomePage /></PublicShell>} />
              <Route path="/projects" element={<PublicShell><ProjectsPage /></PublicShell>} />
              <Route path="/projects/:slug" element={<PublicShell><ProjectDetailPage /></PublicShell>} />
              <Route path="/gallery" element={<PublicShell><GalleryPage /></PublicShell>} />
              <Route path="/equipments" element={<PublicShell><EquipmentsPage /></PublicShell>} />
              <Route path="/about" element={<PublicShell><AboutPage /></PublicShell>} />
              <Route path="/clients" element={<PublicShell><ClientsPage /></PublicShell>} />
              <Route path="/contact" element={<PublicShell><ContactPage /></PublicShell>} />
              <Route path="/privacy-policy" element={<PublicShell><LegalPage type="privacy" /></PublicShell>} />
              <Route path="/terms-conditions" element={<PublicShell><LegalPage type="terms" /></PublicShell>} />

              {/* Admin Panel */}
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin" element={<ProtectedRoute><AdminDashboardPage /></ProtectedRoute>} />
              <Route path="/admin/equipments" element={<ProtectedRoute><AdminEquipmentsPage /></ProtectedRoute>} />
              <Route path="/admin/inquiries" element={<ProtectedRoute><AdminInquiriesPage /></ProtectedRoute>} />
              <Route path="/admin/settings" element={<ProtectedRoute><AdminSettingsPage /></ProtectedRoute>} />

              {/* 404 */}
              <Route path="*" element={<PublicShell><NotFoundPage /></PublicShell>} />
            </Routes>
          </BrowserRouter>
        </SiteProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}

export default App;
