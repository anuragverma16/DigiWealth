import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import ChatbotWidget from './components/ChatbotWidget';
import LeadCaptureModal from './components/LeadCaptureModal';
import { AuthProvider } from './contexts/AuthContext';
import { api } from './lib/api';
import { applyPageMeta } from './config/seo';
import ErrorBoundary from './components/ErrorBoundary';

// Home is loaded up front (landing page). Every other page is loaded on first visit
// so the initial JavaScript bundle stays small.
import Home from './pages/Home';

const Courses = lazy(() => import('./pages/Courses'));
const CourseDetails = lazy(() => import('./pages/CourseDetails'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const RefundPolicy = lazy(() => import('./pages/RefundPolicy'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogPost = lazy(() => import('./pages/BlogPost'));
const Software = lazy(() => import('./pages/Software'));
const SoftwareDetails = lazy(() => import('./pages/SoftwareDetails'));
const Activation = lazy(() => import('./pages/Activation'));
const MyCourses = lazy(() => import('./pages/MyCourses'));
const Profile = lazy(() => import('./pages/Profile'));
const ThankYou = lazy(() => import('./pages/ThankYou'));
const PaymentSuccess = lazy(() => import('./pages/PaymentSuccess'));

// ScrollToTop component
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    applyPageMeta(pathname);
  }, [pathname]);

  return null;
}

function AppLayout() {
  return (
    <>
      <Header />

      <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <Routes>
            {/* MAIN ROUTES */}
            <Route path="/" element={<Home />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/course/:id" element={<CourseDetails />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:id" element={<BlogPost />} />
            <Route path="/checkout/:id" element={<Checkout />} />



            {/* SOFTWARE TDP ROUTES */}
            <Route path="/software" element={<Software />} />
            {/* Must come before /software/:id, or "activate" is read as a product id */}
            <Route path="/software/activate" element={<Activation />} />
            <Route path="/software/:id" element={<SoftwareDetails />} />
            <Route path="/checkout/software/:softwareId/:planId" element={<Checkout />} />

            {/* USER ROUTES */}
            <Route path="/profile" element={<Profile />} />
            <Route path="/my-courses" element={<MyCourses />} />

            {/* AUTHENTICATION ROUTES */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />

            {/* ADMIN ROUTES */}
            <Route path="/admin/*" element={<AdminDashboard />} />

            <Route path="/thank-you" element={<ThankYou />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />

            {/* NEW POLICY PAGES */}
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
            <Route path="/refund-policy" element={<RefundPolicy />} />

            {/* Real 404 for unknown URLs (noindex, via config/seo.js) */}
            <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>

      <Footer />
      <ChatbotWidget />
      <LeadCaptureModal />
    </>
  );
}

// Keeps a render crash on one page from blanking the whole app.
// Resets automatically when the user navigates to another page.
function AppShell() {
  const { pathname } = useLocation();
  return (
    <ErrorBoundary resetKey={pathname}>
      <AppLayout />
    </ErrorBoundary>
  );
}

function App() {
  // Warm the caches for the public pages so the first visit is instant too
  useEffect(() => {
    api.prefetch('/api/courses');
    api.prefetch('/api/public/blogs');
    api.prefetch('/api/software/plans');
  }, []);

  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <div className="min-h-screen bg-black text-gray-100">
          <AppShell />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
