import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import ServicesPage from './pages/public/ServicesPage';
import ProfessionalDetailPage from './pages/public/ProfessionalDetailPage';

// Auth Pages
import CustomerLoginPage from './pages/auth/CustomerLoginPage';
import CustomerRegisterPage from './pages/auth/CustomerRegisterPage';
import ProfessionalLoginPage from './pages/auth/ProfessionalLoginPage';
import ProfessionalRegisterPage from './pages/auth/ProfessionalRegisterPage';
import AdminLoginPage from './pages/auth/AdminLoginPage';

// Customer Dashboard Pages
import CustomerOverviewPage from './pages/customer/CustomerOverviewPage';
import CustomerFindServicesPage from './pages/customer/CustomerFindServicesPage';
import CustomerBookingsPage from './pages/customer/CustomerBookingsPage';
import CustomerSavedProfessionalsPage from './pages/customer/CustomerSavedProfessionalsPage';
import CustomerReviewsPage from './pages/customer/CustomerReviewsPage';
import CustomerProfilePage from './pages/customer/CustomerProfilePage';

// Professional Dashboard Pages
import ProOverviewPage from './pages/professional/ProOverviewPage';
import ProServicesPage from './pages/professional/ProServicesPage';
import ProBookingRequestsPage from './pages/professional/ProBookingRequestsPage';
import ProActiveJobsPage from './pages/professional/ProActiveJobsPage';
import ProCompletedJobsPage from './pages/professional/ProCompletedJobsPage';
import ProAvailabilityPage from './pages/professional/ProAvailabilityPage';
import ProEarningsPage from './pages/professional/ProEarningsPage';
import ProReviewsPage from './pages/professional/ProReviewsPage';
import ProProfilePage from './pages/professional/ProProfilePage';

// Admin Dashboard
import AdminVerificationPage from './pages/admin/AdminVerificationPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '10px',
              border: '1px solid #E5E7EB',
              fontSize: '14px',
            },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/professionals/:id" element={<ProfessionalDetailPage />} />

          {/* Auth Routes */}
          <Route path="/login/customer" element={<CustomerLoginPage />} />
          <Route path="/register/customer" element={<CustomerRegisterPage />} />
          <Route path="/login/professional" element={<ProfessionalLoginPage />} />
          <Route path="/register/professional" element={<ProfessionalRegisterPage />} />
          <Route path="/login/admin" element={<AdminLoginPage />} />

          {/* Customer Protected Routes */}
          <Route
            path="/customer/dashboard"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerOverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/services"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerFindServicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/bookings"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/saved"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerSavedProfessionalsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/reviews"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerReviewsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer/profile"
            element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Professional Protected Routes */}
          <Route
            path="/professional/dashboard"
            element={
              <ProtectedRoute allowedRoles={['professional']}>
                <ProOverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/professional/services"
            element={
              <ProtectedRoute allowedRoles={['professional']}>
                <ProServicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/professional/requests"
            element={
              <ProtectedRoute allowedRoles={['professional']}>
                <ProBookingRequestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/professional/active-jobs"
            element={
              <ProtectedRoute allowedRoles={['professional']}>
                <ProActiveJobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/professional/completed-jobs"
            element={
              <ProtectedRoute allowedRoles={['professional']}>
                <ProCompletedJobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/professional/availability"
            element={
              <ProtectedRoute allowedRoles={['professional']}>
                <ProAvailabilityPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/professional/earnings"
            element={
              <ProtectedRoute allowedRoles={['professional']}>
                <ProEarningsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/professional/reviews"
            element={
              <ProtectedRoute allowedRoles={['professional']}>
                <ProReviewsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/professional/profile"
            element={
              <ProtectedRoute allowedRoles={['professional']}>
                <ProProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Admin Protected Route */}
          <Route
            path="/admin/verification"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminVerificationPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
