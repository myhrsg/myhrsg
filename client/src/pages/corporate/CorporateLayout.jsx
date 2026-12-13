import React, { useEffect, useState, useCallback } from "react";
import { Link, NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Eye,
  GraduationCap,
  Briefcase,
  Award,
  Building2,
  ClipboardList,
  Compass,
  Menu,
  X,
  LogOut,
  User,
  Bell,
  ShieldCheck,
  Loader2,
  ChevronDown,
} from "lucide-react";
import SEOHead from "../../components/SEOHead.jsx";
import { api } from "../../services/api.js";
import { getTierConfig } from "../../config/corporateMembershipConfig.js";
import {
  hasIndividualAccess,
  getIndividualDestination,
} from "../../utils/authRedirect.js";

const SIDEBAR_ITEMS = [
  { label: "Dashboard", path: "/corporate/dashboard", icon: LayoutDashboard },
  {
    label: "Knowledge",
    path: "/corporate/pillars/knowledge",
    icon: BookOpen,
  },
  {
    label: "Networking",
    path: "/corporate/pillars/networking",
    icon: Users,
  },
  {
    label: "Visibility",
    path: "/corporate/pillars/visibility",
    icon: Eye,
  },
  {
    label: "Talent",
    path: "/corporate/pillars/talent",
    icon: GraduationCap,
  },
  {
    label: "TalentX Trainers",
    path: "/corporate/trainers",
    icon: Compass,
  },
  {
    label: "Business Opportunities",
    path: "/corporate/pillars/business-opportunities",
    icon: Briefcase,
  },
  { label: "My Membership", path: "/corporate/membership", icon: Award },
  {
    label: "My Benefits & Activity",
    path: "/corporate/activity",
    icon: ClipboardList,
  },
  {
    label: "Explore Opportunities",
    path: "/corporate/opportunities",
    icon: Compass,
  },
  { label: "My Organisation", path: "/corporate/organisation", icon: Building2 },
];

const CorporateLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dashboardData, setDashboardData] = useState(null);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    try {
      const data = await api.getCorporateDashboard();
      setDashboardData(data);
      setError("");
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }
      if (err.response?.status === 403) {
        try {
          const meData = await api.getMe();
          if (meData?.user) {
            localStorage.setItem("user", JSON.stringify(meData.user));
            if (hasIndividualAccess(meData.user)) {
              navigate(getIndividualDestination(meData.user), { replace: true });
              return;
            }
          }
        } catch {
          try {
            const raw = localStorage.getItem("user");
            if (raw) {
              const parsed = JSON.parse(raw);
              if (hasIndividualAccess(parsed)) {
                navigate(getIndividualDestination(parsed), { replace: true });
                return;
              }
            }
          } catch {
            // ignore
          }
        }
        setError(
          "No active corporate organisation membership is linked to this account."
        );
      } else {
        setError("Unable to load corporate workspace right now.");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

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
          title="Corporate Dashboard – Organisation Portal"
          description="Manage your organisation's myHRSG corporate membership."
          path={location.pathname}
          noindex
        />
        <Loader2 size={36} className="animate-spin text-primary mb-3" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Loading Corporate Workspace...
        </p>
      </div>
    );
  }

  if (error || !dashboardData?.activeMembership) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] px-4 flex items-center justify-center">
        <SEOHead
          title="Corporate Access Required – myHRSG"
          description="Corporate membership access required."
          path={location.pathname}
          noindex
        />
        <div className="max-w-md w-full bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 text-center">
          <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Building2 size={26} />
          </div>
          <h1 className="text-2xl font-serif font-bold text-slate-900 mb-3">
            Corporate Access Required
          </h1>
          <p className="text-sm text-slate-500 font-medium mb-6 leading-relaxed">
            {error ||
              "Your account does not currently have an active corporate membership."}
          </p>
          <div className="flex flex-col gap-3">
            <Link
              to="/corporate-membership"
              className="w-full bg-primary text-white py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-primary-dark transition-colors"
            >
              Explore Corporate Membership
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

  const { activeMembership, organisation, representativeCounts, recentActivities } =
    dashboardData;
  const user = dashboardData.user;
  const tierConfig = getTierConfig(organisation?.tier);
  const isCorpAdmin = activeMembership?.role === "corp_admin";

  let storedUser = user;
  try {
    const raw = localStorage.getItem("user");
    if (raw) storedUser = { ...JSON.parse(raw), ...(user || {}) };
  } catch {
    // ignore
  }
  const canSwitchToIndividual = hasIndividualAccess(storedUser);

  const renderNavContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-3 py-4 mb-2 border-b border-slate-100">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
          Organisation
        </p>
        <p className="font-bold text-sm text-slate-900 truncate">
          {organisation?.name}
        </p>
        <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-primary/10 text-primary">
          {tierConfig.name}
        </span>
      </div>

      <nav aria-label="Corporate Dashboard Navigation" className="space-y-1 flex-1 overflow-y-auto py-2">
        <p className="px-3 pb-1 text-[10px] font-black uppercase tracking-widest text-slate-400">
          Workspace
        </p>
        {SIDEBAR_ITEMS.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? "bg-primary text-white shadow-md shadow-primary/20"
                  : "text-slate-600 hover:bg-slate-50 hover:text-primary"
              }`
            }
          >
            <Icon size={16} className="shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="pt-3 border-t border-slate-100 space-y-1">
        {canSwitchToIndividual && (
          <Link
            to={getIndividualDestination(storedUser)}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-primary transition-colors"
          >
            <User size={16} />
            <span>Switch to Individual View</span>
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
        title="Corporate Dashboard – Organisation Portal"
        description="Manage your organisation's myHRSG corporate membership, benefits, and nominated representatives."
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
            <span className="font-bold text-sm text-slate-900 truncate max-w-[220px]">
              {organisation?.name}
            </span>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-900 text-white shrink-0">
              {tierConfig.name}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {canSwitchToIndividual && (
            <Link
              to={getIndividualDestination(storedUser)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors"
            >
              <User size={14} />
              Individual View
            </Link>
          )}

          <Link
            to="/corporate/activity"
            aria-label="Recent notifications and activity"
            className="relative p-2.5 rounded-xl text-slate-500 hover:text-primary hover:bg-slate-100 transition-colors"
          >
            <Bell size={18} />
            {(recentActivities?.length || 0) > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />
            )}
          </Link>

          {/* Profile Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsProfileMenuOpen((v) => !v)}
              className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-primary/40 transition-colors cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary font-black text-xs flex items-center justify-center">
                {user?.name?.charAt(0)?.toUpperCase() || "C"}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-900 leading-tight max-w-[140px] truncate">
                  {user?.name}
                </p>
                <p className="text-[10px] font-black uppercase tracking-wider text-primary leading-tight">
                  {isCorpAdmin ? "Admin" : "Representative"}
                </p>
              </div>
              <ChevronDown size={14} className="text-slate-400" />
            </button>

            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50">
                <div className="px-3 py-2.5 border-b border-slate-100 mb-1">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {user?.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {user?.email}
                  </p>
                  <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-primary/10 text-primary">
                    <ShieldCheck size={10} />
                    {isCorpAdmin ? "Corp Admin" : "Corp Rep"}
                  </span>
                </div>
                <Link
                  to="/corporate/organisation"
                  className="block px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-primary"
                >
                  My Organisation
                </Link>
                <Link
                  to="/corporate/membership"
                  className="block px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-primary"
                >
                  My Membership
                </Link>
                {canSwitchToIndividual && (
                  <Link
                    to={getIndividualDestination(storedUser)}
                    className="block px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-primary"
                  >
                    Switch to Individual View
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

      {/* Body Layout: Left Sidebar + Main Content */}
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
                  my<span className="text-primary">HRSG</span> Corporate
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

        {/* Main View */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10">
          <div className="max-w-6xl mx-auto">
            <Outlet
              context={{
                user,
                activeMembership,
                organisation,
                representativeCounts,
                recentActivities,
                recentRequests: dashboardData.recentRequests || [],
                refreshDashboard: loadDashboard,
                isCorpAdmin,
                tierConfig,
              }}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default CorporateLayout;
