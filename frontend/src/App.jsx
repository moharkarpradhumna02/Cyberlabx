import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import useAuthStore from './store/authStore'
import Layout from './components/Layout/Layout'
import ErrorBoundary from './components/UI/ErrorBoundary'
import LoadingSpinner from './components/UI/LoadingSpinner'

// Auth pages
import LoginPage from './pages/auth/LoginPage'
import SignupPage from './pages/auth/SignupPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'

// App pages
import DashboardPage from './pages/dashboard/DashboardPage'
import PasswordAnalyzerPage from './pages/analyzer/PasswordAnalyzerPage'
import PasswordGeneratorPage from './pages/generator/PasswordGeneratorPage'
import AttackSimulatorPage from './pages/attack/AttackSimulatorPage'
import HashLabPage from './pages/hash/HashLabPage'
import USBLabPage from './pages/usb/USBLabPage'
import MobileIntelligencePage from './pages/mobile/MobileIntelligencePage'
import ReportsPage from './pages/reports/ReportsPage'
import LearningCenterPage from './pages/learning/LearningCenterPage'
import AdminPage from './pages/admin/AdminPage'

function AuthGuard({ children }) {
  const { user, loading } = useAuthStore()
  if (loading) return <LoadingSpinner fullScreen text="Authenticating..." />
  if (!user) return <Navigate to="/login" replace />
  return <Layout>{children}</Layout>
}

function GuestGuard({ children }) {
  const { user, loading } = useAuthStore()
  if (loading) return <LoadingSpinner fullScreen text="Loading..." />
  if (user) return <Navigate to="/" replace />
  return children
}

export default function App() {
  const { initialize } = useAuthStore()

  useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<GuestGuard><LoginPage /></GuestGuard>} />
          <Route path="/signup" element={<GuestGuard><SignupPage /></GuestGuard>} />
          <Route path="/forgot-password" element={<GuestGuard><ForgotPasswordPage /></GuestGuard>} />

          {/* Protected routes */}
          <Route path="/" element={<AuthGuard><DashboardPage /></AuthGuard>} />
          <Route path="/analyzer" element={<AuthGuard><PasswordAnalyzerPage /></AuthGuard>} />
          <Route path="/generator" element={<AuthGuard><PasswordGeneratorPage /></AuthGuard>} />
          <Route path="/attack" element={<AuthGuard><AttackSimulatorPage /></AuthGuard>} />
          <Route path="/hash" element={<AuthGuard><HashLabPage /></AuthGuard>} />
          <Route path="/usb" element={<AuthGuard><USBLabPage /></AuthGuard>} />
          <Route path="/mobile" element={<AuthGuard><MobileIntelligencePage /></AuthGuard>} />
          <Route path="/reports" element={<AuthGuard><ReportsPage /></AuthGuard>} />
          <Route path="/learning" element={<AuthGuard><LearningCenterPage /></AuthGuard>} />
          <Route path="/admin" element={<AuthGuard><AdminPage /></AuthGuard>} />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
