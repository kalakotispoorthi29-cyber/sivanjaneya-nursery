import React, { useEffect, useState, Suspense, lazy } from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { NurseryProvider } from './context/NurseryContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Loader from './components/Loader';
import AIAssistantWidget from './components/AIAssistantWidget';
import MobileBottomNav from './components/MobileBottomNav';

import { AdminRoute } from './components/ProtectedRoutes';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Catalog from './pages/Catalog';
import PlantDetails from './pages/PlantDetails';
import Cart from './pages/Cart';
import Services from './pages/Services';
import Quality from './pages/Quality';
import Gallery from './pages/Gallery';
import Blog from './pages/Blog';
import Contact from './pages/Contact';
import Admin from './pages/Admin';

// Lazy Loaded Admin Components
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const DashboardOverview = lazy(() => import('./pages/admin/DashboardOverview'));
const PlantManagement = lazy(() => import('./pages/admin/PlantManagement'));
const GalleryManagement = lazy(() => import('./pages/admin/GalleryManagement'));
const BlogManagement = lazy(() => import('./pages/admin/BlogManagement'));
const ReviewsManagement = lazy(() => import('./pages/admin/ReviewsManagement'));
const InquiryManagement = lazy(() => import('./pages/admin/InquiryManagement'));
const BusinessSettings = lazy(() => import('./pages/admin/BusinessSettings'));
const AISettings = lazy(() => import('./pages/admin/AISettings'));

// Admin Loader fallback
const AdminSuspenseLoader = () => (
  <div className="h-full w-full flex items-center justify-center bg-[#020a05] text-white absolute inset-0 z-50">
    <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
  </div>
);

// Scroll Restoration helper component
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppContent = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-[#020a05] text-gray-800 dark:text-gray-100 transition-theme">
      
      {/* Header Sticky Navigation */}
      {!isAdminRoute && <Navbar />}
      
      {/* Main Routing Panel */}
      <main className="flex-grow pb-32 md:pb-0">
        <Routes>
          {/* Main Website Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/plant/:id" element={<PlantDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/services" element={<Services />} />
          <Route path="/quality" element={<Quality />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/contact" element={<Contact />} />

          {/* Legacy Admin Route (will delete later once full extraction is done) */}
          <Route path="/legacy-admin" element={<AdminRoute><Admin /></AdminRoute>} />

          {/* New Admin Routes with nested layout */}
          <Route path="/admin" element={<AdminRoute><Suspense fallback={<AdminSuspenseLoader />}><AdminLayout /></Suspense></AdminRoute>}>
            <Route index element={<Suspense fallback={<AdminSuspenseLoader />}><DashboardOverview /></Suspense>} />
            <Route path="dashboard" element={<Suspense fallback={<AdminSuspenseLoader />}><DashboardOverview /></Suspense>} />
            <Route path="plants" element={<Suspense fallback={<AdminSuspenseLoader />}><PlantManagement /></Suspense>} />
            <Route path="gallery" element={<Suspense fallback={<AdminSuspenseLoader />}><GalleryManagement /></Suspense>} />
            <Route path="blog" element={<Suspense fallback={<AdminSuspenseLoader />}><BlogManagement /></Suspense>} />
            <Route path="reviews" element={<Suspense fallback={<AdminSuspenseLoader />}><ReviewsManagement /></Suspense>} />
            <Route path="inquiries" element={<Suspense fallback={<AdminSuspenseLoader />}><InquiryManagement /></Suspense>} />
            <Route path="settings" element={<Suspense fallback={<AdminSuspenseLoader />}><BusinessSettings /></Suspense>} />
            <Route path="ai-settings" element={<Suspense fallback={<AdminSuspenseLoader />}><AISettings /></Suspense>} />
          </Route>
        </Routes>
      </main>
      
      {/* Footer Navigation Information */}
      {!isAdminRoute && <Footer />}

      {/* Floating AI Assistant */}
      {!isAdminRoute && <AIAssistantWidget />}

      {/* Mobile Bottom Navigation */}
      {!isAdminRoute && <MobileBottomNav />}

    </div>
  );
};

function App() {
  const [isIntroLoading, setIsIntroLoading] = useState(true);

  return (
    <NurseryProvider>
      <Loader onComplete={() => setIsIntroLoading(false)} />
      
      {!isIntroLoading && (
        <Router>
          <ScrollToTop />
          <AppContent />
        </Router>
      )}
    </NurseryProvider>
  );
}

export default App;

