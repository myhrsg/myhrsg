import React, { useCallback, useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  BookOpen,
  Briefcase,
  Building2,
  ChevronDown,
  Compass,
  FileDown,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Mic,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";
import SEOHead from "../../components/SEOHead.jsx";
import { api } from "../../services/api.js";
import { downloadTrainerPortfolioPdf } from "../../utils/trainerPdfExport.js";
import {
  getIndividualDestination,
  hasCorporateMembership,
  hasIndividualAccess,
} from "../../utils/authRedirect.js";

const SIDEBAR_ITEMS = [
  { label: "Dashboard", path: "/trainer/dashboard", icon: LayoutDashboard },
  {
    label: "My Profile & Portfolio",
    path: "/trainer/profile",
    icon: FileText,
  },
  { label: "Events & Speaking", path: "/trainer/speaking", icon: Mic },
  { label: "Knowledge Hub", path: "/trainer/knowledge-hub", icon: BookOpen },
  { label: "My Network", path: "/trainer/network", icon: Users },
  {
    label: "Training Opportunities",
    path: "/trainer/opportunities",
    icon: Briefcase,
  },
  {
    label: "Browse & Hire Trainers",
    path: "/trainer/trainers",
    icon: Compass,
  },
];

const APPROVAL_PILL = {
  approved: {
    label: "Verified Trainer",
    className: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  },
  pending: {
    label: "Pending Verification",
    className: "bg-amber-50 text-amber-800 border border-amber-200",
  },
  rejected: {
    label: "Action Needed",
    className: "bg-rose-50 text-rose-700 border border-rose-200",
  },
};

export default function TrainerLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trainer, setTrainer] = useState(null);
  const [speakingCount, setSpeakingCount] = useState(0);
  const [networkCount, setNetworkCount] = useState(0);
  const [opportunitiesCount, setOpportunitiesCount] = useState(0);
  const [applicationsCount, setApplicationsCount] = useState(0);

  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const loadWorkspace = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login?role=trainer", { replace: true });
      return;
    }

    try {
      setError("");
      const profileRes = await api.getMyTrainerProfile();
      if (!profileRes?.trainerProfile) {
        navigate("/trainer/onboarding", { replace: true });
        return;
      }
      setTrainer(profileRes.trainerProfile);

      const [speakingRes, networkRes, oppsRes, appsRes] =
        await Promise.allSettled([
          api.getTrainerSpeakingApplications(),
          api.getTrainerNetwork(),
          api.getOpenTrainerOpportunities(),
          api.getMyAssignmentApplications(),
        ]);

      if (speakingRes.status === "fulfilled") {
        setSpeakingCount((speakingRes.value?.applications || []).length);
      }
      if (networkRes.status === "fulfilled") {
        setNetworkCount((networkRes.value?.peers || []).length);
      }
      if (oppsRes.status === "fulfilled") {
        setOpportunitiesCount((oppsRes.value?.opportunities || []).length);
      }
      if (appsRes.status === "fulfilled") {
        setApplicationsCount((appsRes.value?.applications || []).length);
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login?role=trainer", { replace: true });
        return;
      }
      setError(
        err?.response?.data?.error ||
          "Unable to load Corporate Trainer workspace right now."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadWorkspace();
  }, [loadWorkspace]);

  useEffect(() => {
    setIsMobileDrawerOpen(false);
    setIsProfileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center">
        <SEOHead
          title="Trainer Dashboard – Corporate Trainers Network"
          description="Manage your myHRSG Corporate Trainer profile, portfolio, speaking proposals, and peer network."
          path={location.pathname}
          noindex
        />
        <Loader2 size={36} className="animate-spin text-primary mb-3" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Loading Trainer Workspace...
        </p>
      </div>
    );
  }

  if (error || !trainer) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-4 flex items-center justify-center">
        <SEOHead
          title="Trainer Onboarding Required – myHRSG"
          description="Complete trainer onboarding to access your dashboard."
          path={location.pathname}
          noindex
        />
        <div className="max-w-md w-full bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 text-center">
          <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-5">
            <GraduationCap size={26} />
          </div>
          <h1 className="text-2xl font-serif font-bold text-slate-900 mb-3">
            Trainer Access Required
          </h1>
          <p className="text-sm text-slate-500 font-medium mb-6 leading-relaxed">
            {error || "Complete your Corporate Trainer onboarding to continue."}
          </p>
          <div className="flex flex-col gap-3">
            <Link
              to="/trainer/onboarding"
              className="w-full bg-primary text-white py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-primary-dark transition-colors"
            >
              Complete Onboarding
            </Link>
            <Link
              to="/"
              className="w-full bg-slate-100 text-slate-700 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-200 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  let storedUser = null;
  try {
    const raw = localStorage.getItem("user");
    if (raw) storedUser = JSON.parse(raw);
  } catch {
    // ignore
  }
  const canSwitchToIndividual = hasIndividualAccess(storedUser);
  const canSwitchToCorporate = hasCorporateMembership(storedUser);
  const statusPill =
    APPROVAL_PILL[trainer.approvalStatus] || APPROVAL_PILL.pending;

  const renderNavContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-3 py-4 mb-2 border-b border-slate-100">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
          Trainers Network
        </p>
        <p className="font-bold text-sm text-slate-900 truncate">
          {trainer.name}
        </p>
        <span
          className={`inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${statusPill.className}`}
        >
          {statusPill.label}
        </span>
      </div>

      <nav
        aria-label="Trainer Dashboard Navigation"
        className="space-y-1 flex-1 overflow-y-auto py-2"
      >
        <p className="px-3 pb-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
          Workspace
        </p>
        {SIDEBAR_ITEMS.map(({ label, path, icon: Icon, badge }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-slate-600 hover:bg-slate-50 hover:text-primary"
              }`
            }
          >
            <span className="flex items-center gap-3 min-w-0">
              <Icon size={16} className="shrink-0" />
              <span className="truncate">{label}</span>
            </span>
            {badge && (
              <span className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 shrink-0">
                {badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="pt-3 border-t border-slate-100 space-y-1">
        <button
          type="button"
          onClick={() => downloadTrainerPortfolioPdf(trainer)}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-[#0A66C2] bg-blue-50/70 hover:bg-blue-100/80 transition-colors cursor-pointer"
        >
          <FileDown size={16} />
          <span>Download Portfolio PDF</span>
        </button>

        {canSwitchToCorporate && (
          <Link
            to="/corporate/dashboard"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-primary transition-colors"
          >
            <Building2 size={16} />
            <span>Corporate Dashboard</span>
          </Link>
        )}

        {canSwitchToIndividual && (
          <Link
            to={getIndividualDestination(storedUser)}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-primary transition-colors"
          >
            <User size={16} />
            <span>Individual View</span>
          </Link>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col pt-24">
      <SEOHead
        title="Trainer Dashboard – myHRSG Corporate Trainers Network"
        description="Manage your Corporate Trainer profile, portfolio PDF, speaking proposals, and peer network."
        path={location.pathname}
        noindex
      />

      {/* Persistent Top Header */}
      <header className="sticky top-24 z-40 h-18 bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
          >
            <Menu size={22} />
          </button>

          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/logo-myHRSG.jpeg"
              alt="myHRSG Logo"
              className="h-10 w-auto rounded-lg"
            />
            <span className="hidden sm:inline font-black text-lg tracking-tight text-slate-900">
              my<span className="text-primary">HRSG</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-2.5 pl-4 ml-2 border-l border-slate-200 min-w-0">
            <span className="font-bold text-sm text-slate-900 truncate max-w-[240px]">
              Corporate Trainers Network
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${statusPill.className}`}
            >
              {statusPill.label}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => downloadTrainerPortfolioPdf(trainer)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A66C2] text-white hover:bg-[#08529b] text-xs font-bold transition-colors cursor-pointer"
          >
            <FileDown size={14} />
            Portfolio PDF
          </button>

          {canSwitchToIndividual && (
            <Link
              to={getIndividualDestination(storedUser)}
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors"
            >
              <User size={14} />
              Individual View
            </Link>
          )}

          {/* Profile Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsProfileMenuOpen((v) => !v)}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-primary/40 transition-colors cursor-pointer"
            >
              <img
                src={trainer.profilePicture}
                alt={trainer.name}
                className="w-8 h-8 rounded-lg object-cover bg-slate-100"
              />
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-900 leading-tight max-w-[140px] truncate">
                  {trainer.name}
                </p>
                <p className="text-[10px] font-black uppercase tracking-wider text-primary leading-tight">
                  Trainer
                </p>
              </div>
              <ChevronDown size={14} className="text-slate-400" />
            </button>

            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50">
                <div className="px-3 py-2.5 border-b border-slate-100 mb-1">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {trainer.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {trainer.email}
                  </p>
                  <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-primary/10 text-primary">
                    <ShieldCheck size={10} />
                    {statusPill.label}
                  </span>
                </div>
                <Link
                  to="/trainer/profile"
                  className="block px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-primary"
                >
                  My Profile &amp; Portfolio
                </Link>
                <Link
                  to="/trainers"
                  className="block px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-primary"
                >
                  Public Trainers Directory
                </Link>
                {canSwitchToCorporate && (
                  <Link
                    to="/corporate/dashboard"
                    className="block px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-primary"
                  >
                    Corporate Dashboard
                  </Link>
                )}
                {canSwitchToIndividual && (
                  <Link
                    to={getIndividualDestination(storedUser)}
                    className="block px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-primary"
                  >
                    Individual View
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 mt-1 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Body Layout */}
      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 bg-white border-r border-slate-200/80 p-4 sticky top-[10.5rem] h-[calc(100vh-10.5rem)]">
          {renderNavContent()}
        </aside>

        {/* Mobile Drawer */}
        {isMobileDrawerOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
              onClick={() => setIsMobileDrawerOpen(false)}
            />
            <aside className="relative w-72 max-w-[85vw] bg-white h-full p-4 shadow-2xl z-10 flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="font-black text-base text-slate-900">
                  my<span className="text-primary">HRSG</span> Trainer
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 min-h-0 pt-2">{renderNavContent()}</div>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10">
          <div className="max-w-6xl mx-auto">
            <Outlet
              context={{
                trainer,
                setTrainer,
                speakingCount,
                setSpeakingCount,
                networkCount,
                opportunitiesCount,
                setOpportunitiesCount,
                applicationsCount,
                setApplicationsCount,
                refreshTrainerWorkspace: loadWorkspace,
              }}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
