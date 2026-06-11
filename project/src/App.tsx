import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { AuthProvider } from './lib/auth';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { AdminLayout } from './components/AdminLayout';
import { AdminGuard } from './components/AuthGuard';
import { HomePage } from './pages/HomePage';
import { GearPage } from './pages/GearPage';
import { GearDetailPage } from './pages/GearDetailPage';
import { PackagesPage } from './pages/PackagesPage';
import { PackageDetailPage } from './pages/PackageDetailPage';
import { ProxyBuyingPage } from './pages/ProxyBuyingPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminGearItemsPage } from './pages/admin/AdminGearItemsPage';
import { AdminPackagesPage } from './pages/admin/AdminPackagesPage';
import { AdminRentalOrdersPage } from './pages/admin/AdminRentalOrdersPage';
import { AdminProxyOrdersPage } from './pages/admin/AdminProxyOrdersPage';

function FrontendLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function NavigateToGear() {
  return <Navigate to="/admin/gear" replace />;
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Frontend routes */}
            <Route element={<FrontendLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/gear" element={<GearPage />} />
              <Route path="/gear/:id" element={<GearDetailPage />} />
              <Route path="/packages" element={<PackagesPage />} />
              <Route path="/packages/:id" element={<PackageDetailPage />} />
              <Route path="/proxy-buying" element={<ProxyBuyingPage />} />
            </Route>

            {/* Admin login - public */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Admin routes - protected */}
            <Route
              path="/admin"
              element={
                <AdminGuard>
                  <AdminLayout />
                </AdminGuard>
              }
            >
              <Route index element={<NavigateToGear />} />
              <Route path="gear" element={<AdminGearItemsPage />} />
              <Route path="packages" element={<AdminPackagesPage />} />
              <Route path="rental-orders" element={<AdminRentalOrdersPage />} />
              <Route path="proxy-orders" element={<AdminProxyOrdersPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
