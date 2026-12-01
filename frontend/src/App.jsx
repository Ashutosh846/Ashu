import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext.jsx';
import { PortfolioProvider } from './context/PortfolioContext.jsx';
import { PublicLayout } from './layouts/PublicLayout.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { ProjectsPage } from './pages/ProjectsPage.jsx';
import { ProjectDetailPage } from './pages/ProjectDetailPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';
import { ProtectedAdminRoute } from './admin/components/ProtectedAdminRoute.jsx';

const AdminLoginPage = lazy(() =>
  import('./admin/pages/AdminLoginPage.jsx').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminLayout = lazy(() =>
  import('./admin/components/AdminLayout.jsx').then((m) => ({ default: m.AdminLayout }))
);
const AdminOverviewPage = lazy(() =>
  import('./admin/pages/AdminOverviewPage.jsx').then((m) => ({ default: m.AdminOverviewPage }))
);
const ProfileAdminPage = lazy(() =>
  import('./admin/pages/ProfileAdminPage.jsx').then((m) => ({ default: m.ProfileAdminPage }))
);
const HeroAdminPage = lazy(() =>
  import('./admin/pages/HeroAdminPage.jsx').then((m) => ({ default: m.HeroAdminPage }))
);
const AboutAdminPage = lazy(() =>
  import('./admin/pages/AboutAdminPage.jsx').then((m) => ({ default: m.AboutAdminPage }))
);
const SkillsAdminPage = lazy(() =>
  import('./admin/pages/SkillsAdminPage.jsx').then((m) => ({ default: m.SkillsAdminPage }))
);
const ProjectsAdminPage = lazy(() =>
  import('./admin/pages/ProjectsAdminPage.jsx').then((m) => ({ default: m.ProjectsAdminPage }))
);
const ExperienceAdminPage = lazy(() =>
  import('./admin/pages/ExperienceAdminPage.jsx').then((m) => ({ default: m.ExperienceAdminPage }))
);
const EducationAdminPage = lazy(() =>
  import('./admin/pages/EducationAdminPage.jsx').then((m) => ({ default: m.EducationAdminPage }))
);
const CertificationsAdminPage = lazy(() =>
  import('./admin/pages/CertificationsAdminPage.jsx').then((m) => ({
    default: m.CertificationsAdminPage,
  }))
);
const ServicesAdminPage = lazy(() =>
  import('./admin/pages/ServicesAdminPage.jsx').then((m) => ({ default: m.ServicesAdminPage }))
);
const SocialLinksAdminPage = lazy(() =>
  import('./admin/pages/SocialLinksAdminPage.jsx').then((m) => ({
    default: m.SocialLinksAdminPage,
  }))
);
const MessagesAdminPage = lazy(() =>
  import('./admin/pages/MessagesAdminPage.jsx').then((m) => ({ default: m.MessagesAdminPage }))
);
const MediaLibraryPage = lazy(() =>
  import('./admin/pages/MediaLibraryPage.jsx').then((m) => ({ default: m.MediaLibraryPage }))
);
const SettingsAdminPage = lazy(() =>
  import('./admin/pages/SettingsAdminPage.jsx').then((m) => ({ default: m.SettingsAdminPage }))
);

const AdminLoader = () => (
  <div className="min-h-screen bg-[#FFD23F] flex items-center justify-center p-6">
    <div className="pg-card p-6 font-extrabold text-[#14213D]">Loading Admin Module...</div>
  </div>
);

export default function App() {
  return (
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <PortfolioProvider>
            <BrowserRouter>
              <Toaster
                position="bottom-right"
                toastOptions={{
                  style: {
                    border: '2px solid #14213D',
                    boxShadow: '4px 4px 0 #14213D',
                    borderRadius: '11.2px',
                    fontFamily: 'Bricolage Grotesque, sans-serif',
                    fontWeight: 700,
                    color: '#14213D',
                  },
                }}
              />
              <Suspense fallback={<AdminLoader />}>
                <Routes>
                  {/* Public Portfolio Routes */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/projects" element={<ProjectsPage />} />
                    <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                  </Route>

                  {/* Admin Auth */}
                  <Route path="/admin/login" element={<AdminLoginPage />} />

                  {/* Protected Admin CMS Routes */}
                  <Route
                    path="/admin"
                    element={
                      <ProtectedAdminRoute>
                        <AdminLayout />
                      </ProtectedAdminRoute>
                    }
                  >
                    <Route index element={<AdminOverviewPage />} />
                    <Route path="profile" element={<ProfileAdminPage />} />
                    <Route path="hero" element={<HeroAdminPage />} />
                    <Route path="about" element={<AboutAdminPage />} />
                    <Route path="skills" element={<SkillsAdminPage />} />
                    <Route path="projects" element={<ProjectsAdminPage />} />
                    <Route path="experience" element={<ExperienceAdminPage />} />
                    <Route path="education" element={<EducationAdminPage />} />
                    <Route path="certifications" element={<CertificationsAdminPage />} />
                    <Route path="services" element={<ServicesAdminPage />} />
                    <Route path="social-links" element={<SocialLinksAdminPage />} />
                    <Route path="messages" element={<MessagesAdminPage />} />
                    <Route path="media" element={<MediaLibraryPage />} />
                    <Route path="settings" element={<SettingsAdminPage />} />
                    <Route path="*" element={<Navigate to="/admin" replace />} />
                  </Route>

                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </PortfolioProvider>
        </AuthProvider>
      </MotionConfig>
    </HelmetProvider>
  );
}
