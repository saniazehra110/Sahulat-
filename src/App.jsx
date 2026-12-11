import { Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import ToastContainer from './components/ToastContainer.jsx';
import AccountSessionPage from './pages/AccountSessionPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import ProviderVerificationPage from './pages/ProviderVerificationPage.jsx';
import AdminCategoriesPage from './pages/AdminCategoriesPage.jsx';
import ProviderServicesPage from './pages/ProviderServicesPage.jsx';
import ServiceCatalogPage from './pages/ServiceCatalogPage.jsx';
import ServiceDetailsPage from './pages/ServiceDetailsPage.jsx';
import BookingsPage from './pages/BookingsPage.jsx';
import ProviderAvailabilityPage from './pages/ProviderAvailabilityPage.jsx';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/services" element={<ServiceCatalogPage />} />
        <Route path="/services/:serviceId" element={<ServiceDetailsPage />} />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute allowedRoles={['customer', 'provider']}>
              <BookingsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <AccountSessionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/verification"
          element={
            <ProtectedRoute allowedRoles={['provider']}>
              <ProviderVerificationPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/services"
          element={
            <ProtectedRoute allowedRoles={['provider']}>
              <ProviderServicesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/provider/availability"
          element={
            <ProtectedRoute allowedRoles={['provider']}>
              <ProviderAvailabilityPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/categories"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminCategoriesPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </MotionConfig>
  );
}
