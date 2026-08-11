import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom"
import Home from "./pages/LandingPage"
import Login from "./pages/Auth/Login"
import Register from "./pages/Auth/Register"
import DashboardPage from "./pages/Dashboard/DashboardPage"
import ProfilesPage from "./pages/Profiles/ProfilesPage"
import ScrapersPage from "./pages/Scrapers/ScrapersPage"
import ScrapingExecutionsPage from "./pages/Scrapers/ScrapingExecutionsPage"
import LiveScrapingPage from "./pages/Scrapers/LiveScrapingPage"
import JobsPage from "./pages/Dashboard/JobsPage"
import OpportunitiesPage from "./pages/Opportunities/OpportunitiesPage"

import MyAccount from "./pages/Dashboard/MyAccount"
import SentryTestPage from "./pages/Dashboard/SentryTestPage"
import { PortfolioPage } from "./pages/Portfolio/PortfolioPage"
import { PortfolioDetailPage } from "./pages/Portfolio/PortfolioDetailPage"
import NotFound from "./pages/NotFound"
import AdminRedirect from "./pages/AdminRedirect"
import { AuthProvider, useAuth } from "./contexts/AuthContext"
import SolutionsPage from "./pages/SolutionsPage"
import SolutionsBPage from "./pages/SolutionsBPage"
import SolutionsCPage from "./pages/SolutionsCPage"
import PricePage from "./pages/PricePage"
import RecoverPage from "./pages/Auth/RecoverPassword"
import SettingsPage from "./pages/Settings/SettingsPage"
import { PlatformProvider } from "./contexts/PlatformContext"
import ContactPage from "./pages/Contact/ContactPage"

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-primary"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
      />
    )
  }

  return <>{children}</>
}

const StaffRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-primary"></div>
      </div>
    )
  }

  if (!user?.is_staff) {
    return <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}

function App() {
  return (
    <AuthProvider>
      <PlatformProvider>
      <Router>
        <Routes>
          <Route
            path="/"
            element={<Home />}
          />
          <Route
            path="/login"
            element={<Login />}
          />
          <Route
            path="/register"
            element={<Register />}
          />
          <Route
            path="/recover-password"
            element={<RecoverPage />}
          />

          <Route
            path="/solutions"
            element={<SolutionsPage />}
          />

          <Route
            path="/solutions-b"
            element={<SolutionsBPage />}
          />

          <Route
            path="/solutions-c"
            element={<SolutionsCPage />}
          />

          <Route
            path="/price"
            element={<PricePage />}
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/me"
            element={
              <ProtectedRoute>
                <MyAccount />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sentry-test"
            element={
              <ProtectedRoute>
                <SentryTestPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profiles"
            element={
              <ProtectedRoute>
                <ProfilesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/scrapers"
            element={
              <ProtectedRoute>
                <ScrapersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/scrapers/executions"
            element={
              <ProtectedRoute>
                <ScrapingExecutionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/scrapers/jobs/:jobId"
            element={
              <ProtectedRoute>
                <LiveScrapingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs"
            element={
              <ProtectedRoute>
                <JobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/opportunities"
            element={
              <ProtectedRoute>
                <OpportunitiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contact"
            element={
              <ProtectedRoute>
                <ContactPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portfolio"
            element={
              <ProtectedRoute>
                <PortfolioPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/portfolio/:id"
            element={
              <ProtectedRoute>
                <PortfolioDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <StaffRoute>
                  <SettingsPage />
                </StaffRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/*"
            element={<AdminRedirect />}
          />
          <Route
            path="/control_panel/*"
            element={<AdminRedirect />}
          />
          <Route
            path="/panel_control/*"
            element={<AdminRedirect />}
          />
          <Route
            path="*"
            element={<NotFound />}
          />
        </Routes>
      </Router>
      </PlatformProvider>
    </AuthProvider>
  )
}

export default App
