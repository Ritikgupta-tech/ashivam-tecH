import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { AuthProvider } from './context/AuthContext';
import ErrorBoundary from './components/ErrorBoundary';
import HomePage from './pages/HomePage';
import NotFoundPage from './pages/NotFoundPage';
import LegalPage from './pages/LegalPage';
import RouteScrollWatcher from './components/RouteScrollWatcher';

// Route-level code splitting keeps the initial public homepage bundle lean
// while fetching secondary routes and workspaces on demand.
const IndustriesPage = lazy(() => import('./pages/IndustriesPage'));
const SolutionsPage = lazy(() => import('./pages/SolutionsPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
const CareersPage = lazy(() => import('./pages/CareersPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const EmployeePortalSelector = lazy(() => import('./pages/EmployeePortalSelector'));
const EmployeeLoginPage = lazy(() => import('./pages/EmployeeLoginPage'));
const ActivateAccountPage = lazy(() => import('./pages/ActivateAccountPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));

// PERF-01: Lazy-load admin and employee portal workspaces so public visitors never download
// the AdminDashboard or portal gateway chunks.
const AdminLogin = lazy(() => import('./components/Admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./components/Admin/AdminDashboard'));
const EmployeePortalPage = lazy(() => import('./pages/EmployeePortalPage'));

/** Minimal loading fallback — keeps the viewport stable during chunk fetch. */
function RouteLoadingFallback({ label = 'Loading page' }) {
  return (
    <div
      role="status"
      aria-label={label}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        fontSize: '1rem',
        color: '#6b7280',
      }}
    >
      Loading…
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <RouteScrollWatcher />
      <div className="page-bg" aria-hidden="true" />
      <ErrorBoundary>
        <AuthProvider>
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              {/* Core Corporate Multi-Page Architecture */}
              <Route path="/" element={<HomePage />} />
              <Route path="/industries" element={<IndustriesPage />} />
              <Route path="/industries/:sector" element={<IndustriesPage />} />
              <Route path="/solutions" element={<SolutionsPage />} />
              <Route path="/solutions/:category" element={<SolutionsPage />} />
              <Route path="/careers" element={<CareersPage />} />

              {/* Legal Governance & Enterprise Compliance Pages */}
              <Route path="/privacy-policy" element={<LegalPage initialTab="privacy" />} />
              <Route path="/privacy" element={<LegalPage initialTab="privacy" />} />
              <Route path="/terms-of-service" element={<LegalPage initialTab="terms" />} />
              <Route path="/terms" element={<LegalPage initialTab="terms" />} />
              <Route path="/security" element={<LegalPage initialTab="security" />} />
              <Route path="/sla" element={<LegalPage initialTab="terms" />} />
              <Route path="/legal" element={<LegalPage initialTab="privacy" />} />

              {/* Dedicated Employee & Admin Authentication Gateways */}
              <Route path="/employee-login" element={<EmployeePortalSelector />} />
              <Route path="/employee-login/employee" element={<EmployeeLoginPage />} />
              <Route path="/activate-account" element={<ActivateAccountPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/employee-login/admin" element={<AdminLogin />} />

              {/* Dedicated Employee Attendance Workspace & Portal */}
              <Route path="/employee" element={<EmployeePortalPage />} />
              <Route path="/employee/*" element={<EmployeePortalPage />} />

              {/* Legacy & Direct Section Aliases + Dedicated Service / Case Study Pages */}
              <Route path="/about" element={<HomePage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:slug" element={<ServiceDetailPage />} />
              <Route path="/projects" element={<HomePage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/admin/login" element={<AdminLogin />} />

              {/* Protected Administrative Dashboard (Preserved) */}
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/*" element={<AdminDashboard />} />

              {/* Unknown Route Catch-All (404 Experience) */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AuthProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}

export default App;
