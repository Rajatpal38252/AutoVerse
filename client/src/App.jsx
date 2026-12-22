import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CompareProvider } from './context/CompareContext';
import { AdminRoute, ProtectedRoute } from './routes/ProtectedRoute';

import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import AdminLayout from './layouts/AdminLayout';

import HomePage from './pages/HomePage';
import ExplorePage from './pages/ExplorePage';
import CarDetailsPage from './pages/CarDetailsPage';
import ComparePage from './pages/ComparePage';
import BrandsPage from './pages/BrandsPage';
import BrandDetailsPage from './pages/BrandDetailsPage';
import RecommendPage from './pages/RecommendPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PrivacyPage from './pages/PrivacyPage';
import NotFoundPage from './pages/NotFoundPage';

import DashboardPage from './pages/DashboardPage';
import GaragePage from './pages/GaragePage';
import ComparisonHistoryPage from './pages/ComparisonHistoryPage';
import MyReviewsPage from './pages/MyReviewsPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminVehiclesPage from './pages/admin/AdminVehiclesPage';
import AdminBrandsPage from './pages/admin/AdminBrandsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CompareProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/cars/:id" element={<CarDetailsPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="/brands" element={<BrandsPage />} />
                <Route path="/brands/:id" element={<BrandDetailsPage />} />
                <Route path="/recommend" element={<RecommendPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
              </Route>

              {/* Protected User Workspace */}
              <Route
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/garage" element={<GaragePage />} />
                <Route path="/comparisons" element={<ComparisonHistoryPage />} />
                <Route path="/my-reviews" element={<MyReviewsPage />} />
                <Route path="/settings" element={<ProfileSettingsPage />} />
              </Route>

              {/* Protected Admin Console */}
              <Route
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/vehicles" element={<AdminVehiclesPage />} />
                <Route path="/admin/brands" element={<AdminBrandsPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/reviews" element={<AdminReviewsPage />} />
              </Route>

              {/* Fallback 404 */}
              <Route element={<MainLayout />}>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: '#111827',
                  color: '#F8FAFC',
                  border: '1px solid #1F2937',
                  borderRadius: '12px',
                  fontSize: '13px',
                },
              }}
            />
          </BrowserRouter>
        </CompareProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
