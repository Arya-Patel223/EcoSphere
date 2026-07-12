import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/contexts/AuthContext'
import { AICopilotProvider } from '@/contexts/AICopilotContext'
import { SubscriptionProvider } from '@/contexts/SubscriptionContext'
import { UnifiedDataProvider } from '@/contexts/UnifiedDataContext'
import { ThemeProvider } from '@/components/theme-provider'
import { ProtectedRoute } from '@/components/shared/ProtectedRoute'
import { AppLayout } from '@/components/layout/AppLayout'
import { AICommandPalette } from '@/components/ai/AICommandPalette'
import { ErrorBoundary } from '@/components/shared/ErrorBoundary'

// Pages
import LandingPage from '@/pages/LandingPage'
import LoginPage from '@/pages/LoginPage'
import SignupPage from '@/pages/SignupPage'
import ForgotPasswordPage from '@/pages/ForgotPasswordPage'
import PricingPage from '@/pages/PricingPage'
import OnboardingPage from '@/pages/OnboardingPage'
import SubscriptionPage from '@/pages/SubscriptionPage'
import DashboardPage from '@/pages/DashboardPage'
import EnvironmentalPage from '@/pages/EnvironmentalPage'
import SocialPage from '@/pages/SocialPage'
import GovernancePage from '@/pages/GovernancePage'
import GamificationPage from '@/pages/GamificationPage'
import ReportsPage from '@/pages/ReportsPage'
import SettingsPage from '@/pages/SettingsPage'
import ProfilePage from '@/pages/ProfilePage'
import NotificationsPage from '@/pages/NotificationsPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30 * 1000,
    },
  },
})

export default function App() {
  return (
    <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="ecosphere-theme">
        <BrowserRouter>
          <AuthProvider>
          <SubscriptionProvider>
            <AICopilotProvider>
              <UnifiedDataProvider>
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/onboarding" element={<OnboardingPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                {/* Protected app routes */}
                <Route element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/environmental" element={<EnvironmentalPage />} />
                  <Route path="/social" element={<SocialPage />} />
                  <Route path="/governance" element={<GovernancePage />} />
                  <Route path="/gamification" element={<GamificationPage />} />
                  <Route path="/reports" element={<ReportsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/subscription" element={<SubscriptionPage />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <AICommandPalette />
              </UnifiedDataProvider>
            </AICopilotProvider>
          </SubscriptionProvider>
          </AuthProvider>
        </BrowserRouter>
        <Toaster position="bottom-right" richColors />
      </ThemeProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  )
}
