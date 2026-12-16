import { useState, useEffect, createContext, useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate, useLocation } from "react-router-dom";

export const ConfigContext = createContext();
import { ArrowRight } from "lucide-react";

// --- Components ---            //  
import { Navbar } from "./components/Navbar.jsx";
import { Footer } from "./components/Footer.jsx";
import { Hero } from "./components/Hero.jsx";
import { MentorCards } from "./components/MentorCards.jsx";
import DomeGallery from "./components/DomeGallery.jsx";
import ScrollToTop from "./components/ScrollToTop.jsx";

// --- Features ---
import { EventsList } from "./features/events/EventsList.jsx";
import { HRQuiz } from "./features/quiz/HRQuiz.jsx";
import { AdminDashboard } from "./features/admin/Dashboard.jsx";
import { api } from "./services/api.js";

// --- Pages ---
import About from "./pages/About.jsx";
import Home from "./pages/Home.jsx";
import Partners from "./pages/Partners.jsx";
import Login from "./pages/Login.jsx";
import Profile from "./pages/Profile.jsx";
import HRCertifications from "./pages/HRCertifications.jsx";
import Contact from "./pages/Contact.jsx";
import Membership from "./pages/Membership.jsx";
import Waitlist from "./pages/Waitlist.jsx";
import { CompleteProfile } from "./pages/CompleteProfile.jsx";
import { VerifyOTP } from "./pages/VerifyOTP.jsx";
import Articles from "./pages/Articles.jsx";
import Blog from "./pages/Blog.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import DPDPLegalPage from "./pages/legal/DPDPLegalPage.jsx";
import CorporateMembership from "./pages/CorporateMembership.jsx";
import CorporateLayout from "./pages/corporate/CorporateLayout.jsx";
import CorporateHome from "./pages/corporate/CorporateHome.jsx";
import MyMembership from "./pages/corporate/MyMembership.jsx";
import MyOrganisation from "./pages/corporate/MyOrganisation.jsx";
import MyActivity from "./pages/corporate/MyActivity.jsx";
import CorporateTrainers from "./pages/corporate/CorporateTrainers.jsx";
import CorporateDirectory from "./pages/corporate/CorporateDirectory.jsx";
import CorporateBecomeSpeaker from "./pages/corporate/CorporateBecomeSpeaker.jsx";
import CorporateNetworking from "./pages/corporate/CorporateNetworking.jsx";
import CorporateBecomeTrainer from "./pages/corporate/CorporateBecomeTrainer.jsx";
import TrainerMembership from "./pages/TrainerMembership.jsx";
import ExploreTrainers from "./pages/ExploreTrainers.jsx";
import HireATrainer from "./pages/HireATrainer.jsx";
import TrainerOnboarding from "./pages/trainer/TrainerOnboarding.jsx";
import TrainerLayout from "./pages/trainer/TrainerLayout.jsx";
import TrainerDashboard from "./pages/trainer/TrainerDashboard.jsx";
import TrainerProfileEditor from "./pages/trainer/TrainerProfileEditor.jsx";
import TrainerSpeaking from "./pages/trainer/TrainerSpeaking.jsx";
import TrainerNetwork from "./pages/trainer/TrainerNetwork.jsx";
import TrainerOpportunities from "./pages/trainer/TrainerOpportunities.jsx";
import TrainerSettings from "./pages/trainer/TrainerSettings.jsx";
import SEOHead from "./components/SEOHead.jsx";
import { hasCorporateMembership, hasIndividualAccess, hasTrainerProfile } from "./utils/authRedirect.js";

// --- Waitlist Gate: redirects pending members away from protected routes ---
// --- Also forces incomplete profiles to /complete-profile ---
const WaitlistGate = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const stored = localStorage.getItem("user");
    if (!token || !stored) return;

    try {
      const user = JSON.parse(stored);
      const isProfileComplete = user.isProfileComplete;

      // Pages that should never be redirected away from
      const exemptPaths = [
        "/login",
        "/verify-otp",
        "/complete-profile",
        "/waitlist",
        "/privacy-policy",
        "/legal/",
        "/corporate-membership",
        "/corporate/",
        "/trainer-membership",
        "/trainers",
        "/hire-a-trainer",
        "/trainer/",
      ];
      const isExempt = exemptPaths.some(p => location.pathname.startsWith(p));
      if (isExempt) return;

      // Corporate-only or Trainer-only accounts should not be forced into individual onboarding
      if (
        (hasCorporateMembership(user) || hasTrainerProfile(user)) &&
        !hasIndividualAccess(user)
      ) {
        return;
      }

      // If profile is NOT complete, redirect to complete-profile
      if (!isProfileComplete) {
        navigate("/complete-profile", { replace: true });
        return;
      }

      // Protected routes that pending members cannot access
      const protectedPaths = ["/profile", "/admin", "/quiz"];
      const isProtected = protectedPaths.some(p => location.pathname.startsWith(p));

      if (user.status === "pending" && isProfileComplete && isProtected) {
        navigate("/waitlist", { replace: true });
      }
    } catch (e) {
      // Ignore parse errors
    }
  }, [location.pathname, navigate]);

  return children;
};

const AppContent = () => {
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith("/admin");
  const isWaitlistPath = location.pathname === "/waitlist";
  const isCorporateDashboardPath =
    location.pathname === "/corporate" ||
    location.pathname.startsWith("/corporate/");
  const isTrainerDashboardPath =
    location.pathname === "/trainer" ||
    (location.pathname.startsWith("/trainer/") &&
      !location.pathname.startsWith("/trainer/onboarding"));

  const [isQuizEnabled, setIsQuizEnabled] = useState(true);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const data = await api.getConfig("isQuizEnabled");
        // If config exists and has a value, use it, else default to true
        if (data && data.value !== undefined) {
          setIsQuizEnabled(data.value);
        }
      } catch (error) {
        // Fallback to true if config not found
        setIsQuizEnabled(true);
      }
    };
    fetchConfig();
  }, []);

  // Waitlist page renders without Navbar/Footer for a clean isolated experience
  if (isWaitlistPath) {
    return (
      <WaitlistGate>
        <Routes>
          <Route path="/waitlist" element={<Waitlist />} />
        </Routes>
      </WaitlistGate>
    );
  }

  // Corporate Member Dashboard renders with the main website Navbar visible above its sub-header
  if (isCorporateDashboardPath) {
    return (
      <ConfigContext.Provider value={{ isQuizEnabled, setIsQuizEnabled }}>
        <div className="min-h-screen bg-white">
          <Navbar />
          <Routes>
            <Route path="/corporate" element={<CorporateLayout />}>
              <Route index element={<Navigate to="/corporate/dashboard" replace />} />
              <Route path="dashboard" element={<CorporateHome />} />
              <Route path="trainers" element={<CorporateTrainers />} />
              <Route path="directory" element={<CorporateDirectory />} />
              <Route path="become-speaker" element={<CorporateBecomeSpeaker />} />
              <Route path="networking" element={<CorporateNetworking />} />
              <Route path="become-trainer" element={<CorporateBecomeTrainer />} />
              <Route path="membership" element={<MyMembership />} />
              <Route path="organisation" element={<MyOrganisation />} />
              <Route path="activity" element={<MyActivity />} />
              <Route path="pillars/*" element={<Navigate to="/corporate/dashboard" replace />} />
              <Route path="opportunities" element={<Navigate to="/corporate/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/corporate/dashboard" replace />} />
            </Route>
          </Routes>
        </div>
      </ConfigContext.Provider>
    );
  }

  // Trainer Dashboard renders with the main website Navbar visible above its sub-header
  if (isTrainerDashboardPath) {
    return (
      <ConfigContext.Provider value={{ isQuizEnabled, setIsQuizEnabled }}>
        <div className="min-h-screen bg-white">
          <Navbar />
          <Routes>
            <Route path="/trainer" element={<TrainerLayout />}>
              <Route index element={<Navigate to="/trainer/dashboard" replace />} />
              <Route path="dashboard" element={<TrainerDashboard />} />
              <Route path="application-status" element={<TrainerDashboard />} />
              <Route path="profile" element={<TrainerProfileEditor />} />
              <Route path="speaking" element={<TrainerSpeaking />} />
              <Route path="network" element={<TrainerNetwork />} />
              <Route
                path="opportunities"
                element={<TrainerOpportunities />}
              />
              <Route path="settings" element={<TrainerSettings />} />
              <Route path="knowledge-hub" element={<Navigate to="/trainer/dashboard" replace />} />
              <Route path="trainers" element={<Navigate to="/trainer/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/trainer/dashboard" replace />} />
            </Route>
          </Routes>
        </div>
      </ConfigContext.Provider>
    );
  }

  return (
    <ConfigContext.Provider value={{ isQuizEnabled, setIsQuizEnabled }}>
      <div className="min-h-screen bg-white">
        <Navbar />
        <main>
          <WaitlistGate>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/events" element={<EventsList />} />
              <Route path="/hr-certifications" element={<HRCertifications />} />
              <Route path="/articles" element={<Articles />} />
              <Route path="/blog/:id" element={<Blog />} />
              <Route path="/partners" element={<Partners />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/membership" element={<Membership />} />
              <Route path="/corporate-membership" element={<CorporateMembership />} />
              <Route path="/trainer-membership" element={<TrainerMembership />} />
              <Route path="/trainers" element={<ExploreTrainers />} />
              <Route path="/hire-a-trainer" element={<HireATrainer />} />
              <Route path="/trainer/onboarding" element={<TrainerOnboarding />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route
                path="/legal/trainer-privacy-notice"
                element={<DPDPLegalPage slug="trainer-privacy-notice" />}
              />
              <Route
                path="/legal/trainer-public-profile"
                element={<DPDPLegalPage slug="trainer-public-profile" />}
              />
              <Route
                path="/legal/trainer-marketing-consent"
                element={<DPDPLegalPage slug="trainer-marketing-consent" />}
              />
              <Route
                path="/legal/corporate-privacy-notice"
                element={<DPDPLegalPage slug="corporate-privacy-notice" />}
              />
              <Route
                path="/legal/corporate-public-profile"
                element={<DPDPLegalPage slug="corporate-public-profile" />}
              />
              <Route
                path="/legal/corporate-marketing-consent"
                element={<DPDPLegalPage slug="corporate-marketing-consent" />}
              />
              <Route
                path="/legal/individual-privacy-notice"
                element={<DPDPLegalPage slug="individual-privacy-notice" />}
              />
              <Route
                path="/legal/individual-public-profile"
                element={<DPDPLegalPage slug="individual-public-profile" />}
              />
              <Route
                path="/legal/individual-marketing-consent"
                element={<DPDPLegalPage slug="individual-marketing-consent" />}
              />
              <Route path="/login" element={<Login />} />
              <Route path="/complete-profile" element={<CompleteProfile />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/verify-otp" element={<VerifyOTP />} />
              {isQuizEnabled && <Route path="/quiz" element={<HRQuiz />} />}
              <Route 
                path="/admin" 
                element={
                  typeof window !== "undefined" && localStorage.getItem("token") ? (
                    (() => {
                      try {
                        return JSON.parse(localStorage.getItem("user"))?.role?.toLowerCase() === "admin" ? (
                          <AdminDashboard />
                        ) : (
                          <Home />
                        );
                      } catch {
                        return <Login />;
                      }
                    })()
                  ) : (
                    <Login />
                  )
                } 
              />
              <Route
                path="*"
                element={
                  <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center py-32">
                    <SEOHead
                      title="Page Not Found – Return to myHRSG Home"
                      description="The page you are looking for could not be found on myHRSG."
                      path={location.pathname}
                      noindex
                    />
                    <h1 className="text-4xl font-black text-slate-900 mb-4">Page Not Found</h1>
                    <p className="text-slate-600 mb-8 max-w-md">
                      The page you are looking for doesn't exist or may have been moved.
                    </p>
                    <Link
                      to="/"
                      className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-dark transition-colors"
                    >
                      Back to Home
                    </Link>
                  </div>
                }
              />
            </Routes>
          </WaitlistGate>
        </main>
        <Footer />
      </div>
    </ConfigContext.Provider>
  );
};

export function AppShell() {
  return (
    <>
      <ScrollToTop />
      <AppContent />
    </>
  );
}

function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}

export default App;
