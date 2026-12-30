import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import WhatsAppFloat from './components/WhatsAppFloat';
import Home from './pages/Home';
import Destinations from './pages/Destinations';
import DestinationDetailPage from './pages/DestinationDetailPage';
import Packages from './pages/Packages';
import PackageDetailPage from './pages/PackageDetailPage';
import Contact from './pages/Contact';
import InquiryPage from './pages/InquiryPage';
import ExploreIndia from './pages/ExploreIndia';
import TripPlanner from './pages/TripPlanner';
import DestinationPage from './pages/DestinationPage';
import SearchResults from './pages/SearchResults';
import ScrollToTop from './components/ScrollToTop';
import SeoManager from './components/SeoManager.jsx';
import ErrorBoundary from './components/ErrorBoundary';
import NotFound from './pages/NotFound';
import { PageLoader } from './components/ui/StatusStates.jsx';
import { ROUTES } from './config/routes.js';

const AboutPage = lazy(() => import('./pages/AboutPage.jsx'));
const FaqsPage = lazy(() => import('./pages/FaqsPage.jsx'));
const LegalPolicyPage = lazy(() => import('./pages/LegalPolicyPage.jsx'));
const PhotoCredits = lazy(() => import('./pages/PhotoCredits.jsx'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage.jsx'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage.jsx'));

// Development-only design system showcase (excluded from production builds).
const DesignSystemShowcase = import.meta.env.DEV
  ? lazy(() => import('./pages/dev/DesignSystemShowcase.jsx'))
  : null;

function App() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname === ROUTES.ADMIN || pathname.startsWith('/admin/');

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F8F5EF] text-[#172822]">
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <ScrollToTop />
        <SeoManager />
        {!isAdminRoute && <Navbar />}
        <main id="main-content" tabIndex={-1} className="flex-grow focus:outline-none">
          {/* Keyed by path so an error on one page does not stick to the next. */}
          <ErrorBoundary key={pathname}>
            <Routes>
              <Route path={ROUTES.HOME} element={<Home />} />
              <Route path={ROUTES.DESTINATIONS} element={<Destinations />} />
              <Route path={ROUTES.DESTINATION_LIST_ITEM} element={<DestinationDetailPage />} />
              <Route path={ROUTES.EXPLORE_INDIA} element={<ExploreIndia />} />
              <Route path={ROUTES.PLAN_TRIP} element={<TripPlanner />} />
              <Route path={ROUTES.INQUIRY} element={<InquiryPage mode="general" />} />
              <Route path={ROUTES.INQUIRY_PACKAGE} element={<InquiryPage mode="package" />} />
              <Route path={ROUTES.INQUIRY_DESTINATION} element={<InquiryPage mode="destination" />} />
              <Route path={ROUTES.PACKAGES} element={<Packages />} />
              <Route path={ROUTES.PACKAGE_DETAIL} element={<PackageDetailPage />} />
              <Route
                path={ROUTES.ABOUT}
                element={
                  <Suspense fallback={<PageLoader label="Loading About Safar Hamara…" />}>
                    <AboutPage />
                  </Suspense>
                }
              />
              <Route
                path={ROUTES.FAQS}
                element={
                  <Suspense fallback={<PageLoader label="Loading FAQs…" />}>
                    <FaqsPage />
                  </Suspense>
                }
              />
              <Route
                path={ROUTES.PRIVACY}
                element={
                  <Suspense fallback={<PageLoader label="Loading Privacy Policy…" />}>
                    <LegalPolicyPage policyKey="privacy" />
                  </Suspense>
                }
              />
              <Route
                path={ROUTES.TERMS}
                element={
                  <Suspense fallback={<PageLoader label="Loading Terms and Conditions…" />}>
                    <LegalPolicyPage policyKey="terms" />
                  </Suspense>
                }
              />
              <Route
                path={ROUTES.BOOKING_POLICY}
                element={
                  <Suspense fallback={<PageLoader label="Loading Booking Policy…" />}>
                    <LegalPolicyPage policyKey="booking" />
                  </Suspense>
                }
              />
              <Route
                path={ROUTES.CANCELLATION_POLICY}
                element={
                  <Suspense fallback={<PageLoader label="Loading Cancellation Policy…" />}>
                    <LegalPolicyPage policyKey="cancellation" />
                  </Suspense>
                }
              />
              <Route
                path={ROUTES.REFUND_POLICY}
                element={
                  <Suspense fallback={<PageLoader label="Loading Refund Policy…" />}>
                    <LegalPolicyPage policyKey="refund" />
                  </Suspense>
                }
              />
              <Route
                path={ROUTES.COOKIE_POLICY}
                element={
                  <Suspense fallback={<PageLoader label="Loading Cookie Policy…" />}>
                    <LegalPolicyPage policyKey="cookies" />
                  </Suspense>
                }
              />
              <Route path={ROUTES.CONTACT} element={<Contact />} />
              <Route path={ROUTES.DESTINATION_DETAIL} element={<DestinationPage />} />
              <Route path={ROUTES.SEARCH} element={<SearchResults />} />
              <Route
                path={ROUTES.PHOTO_CREDITS}
                element={
                  <Suspense fallback={<PageLoader label="Loading photo credits…" />}>
                    <PhotoCredits />
                  </Suspense>
                }
              />
              {DesignSystemShowcase && (
                <Route
                  path="/dev/design-system"
                  element={
                    <Suspense fallback={<PageLoader label="Loading design showcase…" />}>
                      <DesignSystemShowcase />
                    </Suspense>
                  }
                />
              )}
              <Route
                path={ROUTES.ADMIN_LOGIN}
                element={
                  <Suspense fallback={<PageLoader label="Loading sign in…" />}>
                    <AdminLoginPage />
                  </Suspense>
                }
              />
              <Route
                path={ROUTES.ADMIN}
                element={
                  <Suspense fallback={<PageLoader label="Loading dashboard…" />}>
                    <AdminDashboardPage />
                  </Suspense>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </main>
        {!isAdminRoute && <Footer showPreFooter={pathname !== ROUTES.HOME} />}
        {!isAdminRoute && <WhatsAppFloat />}
      </div>
    </MotionConfig>
  );
}

export default App;
