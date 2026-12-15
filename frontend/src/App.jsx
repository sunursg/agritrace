import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { GuestRoute, ProtectedRoute, VerifiedFarmerRoute } from './routes/RouteGuards';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import FarmerLayout from './layouts/FarmerLayout';
import AdminLayout from './layouts/AdminLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import TelusuriPage from './pages/public/TelusuriPage';
import TraceResultPage from './pages/public/TraceResultPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import { ForgotPasswordPage, ResetPasswordPage } from './pages/public/PasswordRecoveryPages';

// Farmer & Shared Pages
import ProfilePage from './pages/shared/ProfilePage';
import FarmerVerificationPage from './pages/farmer/FarmerVerificationPage';
import FarmerDashboardPage from './pages/farmer/FarmerDashboardPage';
import { LandListPage, LandFormPage } from './pages/farmer/LandPages';
import { ProductListPage, ProductFormPage } from './pages/farmer/ProductPages';
import { BatchListPage, BatchCreatePage } from './pages/farmer/BatchPages';
import BatchDetailPage from './pages/farmer/BatchDetailPage';
import FarmerQrListPage from './pages/farmer/FarmerQrListPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminQrCodesPage from './pages/admin/AdminQrCodesPage';
import AdminExplorerPage from './pages/admin/AdminExplorerPage';
import { AdminScanLogsPage, AdminAuditLogsPage } from './pages/admin/AdminLogsPages';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Rute Publik (Konsumen & Auth) */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/telusuri" element={<TelusuriPage />} />
              <Route path="/trace/:code" element={<TraceResultPage />} />

              <Route element={<GuestRoute />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/lupa-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
              </Route>
            </Route>

            {/* Rute Petani */}
            <Route element={<ProtectedRoute allowedRoles={['PETANI']} />}>
              <Route path="/petani" element={<FarmerLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="status-verifikasi" element={<FarmerVerificationPage />} />
                <Route path="profil" element={<ProfilePage />} />

                {/* Fitur Operasional Khusus Petani ACTIVE (Terverifikasi) */}
                <Route element={<VerifiedFarmerRoute />}>
                  <Route path="dashboard" element={<FarmerDashboardPage />} />
                  <Route path="lahan" element={<LandListPage />} />
                  <Route path="lahan/tambah" element={<LandFormPage />} />
                  <Route path="lahan/:id/edit" element={<LandFormPage />} />
                  <Route path="produk" element={<ProductListPage />} />
                  <Route path="produk/tambah" element={<ProductFormPage />} />
                  <Route path="produk/:id/edit" element={<ProductFormPage />} />
                  <Route path="batch" element={<BatchListPage />} />
                  <Route path="batch/tambah" element={<BatchCreatePage />} />
                  <Route path="batch/:id" element={<BatchDetailPage />} />
                  <Route path="qr-codes" element={<FarmerQrListPage />} />
                </Route>
              </Route>
            </Route>

            {/* Rute Administrator */}
            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="pengguna" element={<AdminUsersPage />} />
                <Route path="qr-codes" element={<AdminQrCodesPage />} />
                <Route path="data-sistem" element={<AdminExplorerPage />} />
                <Route path="scan-logs" element={<AdminScanLogsPage />} />
                <Route path="audit-logs" element={<AdminAuditLogsPage />} />
                <Route path="profil" element={<ProfilePage />} />
              </Route>
            </Route>

            {/* Fallback 404 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
