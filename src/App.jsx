// Daftar alamat (route) aplikasi dan halaman yang ditampilkan di setiap alamat.
import { useEffect, useRef } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { useAppData } from './context/AppDataContext.jsx';
import { useI18n } from './hooks/useI18n.js';
import AppLayout from './components/navigation/AppLayout.jsx';
import WelcomePage from './pages/landing/WelcomePage.jsx';
import OnboardingPage from './pages/onboarding/OnboardingPage.jsx';
import DashboardPage from './pages/dashboard/DashboardPage.jsx';
import AuthCallbackPage from './pages/account/AuthCallbackPage.jsx';
import SignInPage from './pages/account/SignInPage.jsx';
import LearningPathPage from './pages/path/LearningPathPage.jsx';
import LessonPage from './pages/lesson/LessonPage.jsx';
import StepPage from './pages/lesson/StepPage.jsx';
import ProgressPage from './pages/progress/ProgressPage.jsx';
import FavoritesPage from './pages/favorites/FavoritesPage.jsx';
import SettingsPage from './pages/profile/SettingsPage.jsx';
import PrivacyPage from './pages/PrivacyPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// Halaman utama hanya bisa dibuka setelah onboarding selesai.
function RequireOnboarding() {
  const { data } = useAppData();
  return data.settings.onboarded ? <Outlet /> : <Navigate to="/" replace />;
}

// Sebaliknya, pengguna lama tidak perlu melihat Welcome dan onboarding lagi.
function OnlyNewLearners() {
  const { data } = useAppData();
  return data.settings.onboarded ? <Navigate to="/dashboard" replace /> : <Outlet />;
}

// Setiap pindah halaman: gulir ke atas dan pindahkan fokus ke judul,
// supaya pengguna keyboard dan pembaca layar tahu halamannya sudah berganti.
function usePageChange() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.scrollTo(0, 0);
    document.querySelector('h1')?.focus({ preventScroll: true });
  }, [pathname]);
}

export default function App() {
  const { language } = useI18n();
  usePageChange();

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <Routes>
      <Route element={<OnlyNewLearners />}>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/onboarding" element={<Navigate to="/onboarding/name" replace />} />
        <Route path="/onboarding/:step" element={<OnboardingPage />} />
      </Route>
      <Route element={<RequireOnboarding />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/learn" element={<LearningPathPage />} />
          <Route path="/learn/:unitId" element={<LessonPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route element={<AppLayout focus />}>
          <Route path="/learn/:unitId/:step" element={<StepPage />} />
        </Route>
      </Route>
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
