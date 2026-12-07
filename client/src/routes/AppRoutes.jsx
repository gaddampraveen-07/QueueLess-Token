import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';

// Public Pages
import { HomePage } from '../pages/public/HomePage';
import { BusinessDirectoryPage } from '../pages/public/BusinessDirectoryPage';
import { BusinessDetailsPage } from '../pages/public/BusinessDetailsPage';
import { LoginPage } from '../pages/public/LoginPage';
import { ForgotPasswordPage } from '../pages/public/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/public/ResetPasswordPage';
import { RegisterCustomerPage } from '../pages/public/RegisterCustomerPage';
import { RegisterBusinessPage } from '../pages/public/RegisterBusinessPage';
import { AboutPage } from '../pages/public/AboutPage';

// Customer Pages
import { CustomerDashboard } from '../pages/customer/CustomerDashboard';
import { MyTokensPage } from '../pages/customer/MyTokensPage';
import { LiveTokenTrackPage } from '../pages/customer/LiveTokenTrackPage';
import { CustomerProfilePage } from '../pages/customer/CustomerProfilePage';

// Business Owner Pages
import { BusinessDashboard } from '../pages/business/BusinessDashboard';
import { QueueManagementPage } from '../pages/business/QueueManagementPage';
import { ServiceManagementPage } from '../pages/business/ServiceManagementPage';
import { StaffManagementPage } from '../pages/business/StaffManagementPage';
import { BusinessAnalyticsPage } from '../pages/business/BusinessAnalyticsPage';
import { BusinessFeedbackPage } from '../pages/business/BusinessFeedbackPage';
import { BusinessSettingsPage } from '../pages/business/BusinessSettingsPage';
import { QueueHistoryPage } from '../pages/business/QueueHistoryPage';

// Staff Pages
import { StaffDashboard } from '../pages/staff/StaffDashboard';

// Admin Pages
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { AdminBusinessesPage } from '../pages/admin/AdminBusinessesPage';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/businesses" element={<BusinessDirectoryPage />} />
      <Route path="/businesses/:id" element={<BusinessDetailsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      <Route path="/register-customer" element={<RegisterCustomerPage />} />
      <Route path="/register-business" element={<RegisterBusinessPage />} />
      <Route path="/about" element={<AboutPage />} />

      {/* Customer Routes */}
      <Route
        path="/customer/dashboard"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/tokens"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <MyTokensPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/tokens/:id"
        element={
          <ProtectedRoute>
            <LiveTokenTrackPage />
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

      {/* Business Owner Routes */}
      <Route
        path="/business/dashboard"
        element={
          <ProtectedRoute allowedRoles={['business_owner', 'admin']}>
            <BusinessDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/queue"
        element={
          <ProtectedRoute allowedRoles={['business_owner', 'staff', 'admin']}>
            <QueueManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/services"
        element={
          <ProtectedRoute allowedRoles={['business_owner', 'admin']}>
            <ServiceManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/staff"
        element={
          <ProtectedRoute allowedRoles={['business_owner', 'admin']}>
            <StaffManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/analytics"
        element={
          <ProtectedRoute allowedRoles={['business_owner', 'admin']}>
            <BusinessAnalyticsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/feedback"
        element={
          <ProtectedRoute allowedRoles={['business_owner', 'admin']}>
            <BusinessFeedbackPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/settings"
        element={
          <ProtectedRoute allowedRoles={['business_owner', 'admin']}>
            <BusinessSettingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/business/history"
        element={
          <ProtectedRoute allowedRoles={['business_owner', 'admin']}>
            <QueueHistoryPage />
          </ProtectedRoute>
        }
      />

      {/* Staff Routes */}
      <Route
        path="/staff/dashboard"
        element={
          <ProtectedRoute allowedRoles={['staff', 'business_owner', 'admin']}>
            <StaffDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff/queue"
        element={
          <ProtectedRoute allowedRoles={['staff', 'business_owner', 'admin']}>
            <QueueManagementPage />
          </ProtectedRoute>
        }
      />

      {/* Platform Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/businesses"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminBusinessesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUsersPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
