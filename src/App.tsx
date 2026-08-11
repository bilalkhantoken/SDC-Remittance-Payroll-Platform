import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from '@/context/AppContext';
import { AppLayout } from '@/components/AppLayout';
import { LandingPage } from '@/pages/LandingPage';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { SendMoneyPage } from '@/pages/SendMoneyPage';
import { PayrollPage } from '@/pages/PayrollPage';
import { HistoryPage } from '@/pages/HistoryPage';
import { HowItWorksPage } from '@/pages/HowItWorksPage';

function ProtectedRoutes() {
  const { isOnboarded } = useApp();
  if (!isOnboarded) return <Navigate to="/onboarding" replace />;
  return (
    <AppLayout>
      <Routes>
        <Route index element={<DashboardPage />} />
        <Route path="send" element={<SendMoneyPage />} />
        <Route path="payroll" element={<PayrollPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="how-it-works" element={<HowItWorksPage />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Routes>
    </AppLayout>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route path="/app/*" element={<ProtectedRoutes />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppProvider>
  );
}
