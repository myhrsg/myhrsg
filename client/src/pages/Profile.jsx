import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  Linkedin,
  LayoutDashboard,
  Calendar,
  Users,
  LogOut,
  Clock,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Building2,
  Mail,
  ExternalLink,
  Star,
  Settings,
  Menu,
  X,
  Sparkles,
  Pencil,
  Save,
  Lock
} from "lucide-react";
import { api } from "../services/api.js";
import SEOHead from "../components/SEOHead.jsx";
import DeleteAccountSection from "../components/DeleteAccountSection.jsx";
import {
  validateCompleteProfile,
  getValidationBannerText,
  scrollToFirstInvalidField,
} from "../utils/formValidation.js";

const StatusBadge = ({ status }) => {
  const map = {
    accepted: {
      cls: "bg-green-50 text-green-700 border-green-200",
      icon: <CheckCircle2 size={12} />,
      label: "Active Member",
    },
    pending: {
      cls: "bg-amber-50 text-amber-700 border-amber-200",
      icon: <Clock size={12} />,
      label: "On Waitlist",
    },
    rejected: {
      cls: "bg-red-50 text-red-600 border-red-200",
      icon: <AlertCircle size={12} />,
      label: "Declined",
    },
  };
  const s = map[status] || map.pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${s.cls}`}
    >
      {s.icon}
      {s.label}
    </span>
  );
};

export const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [activeTab, setActiveTab] = useState("Overview");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', message: '' }
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [profileForm, setProfileForm] = useState({
    name: "",
    dob: "",
    company: "",
    city: "",
    pincode: "",
    position: "",
    linkedin: "",
  });

  const syncProfileForm = (u) => {
    if (!u) return;
    setProfileForm({
      name: u.name || "",
      dob: u.dob ? new Date(u.dob).toISOString().split("T")[0] : "",
      company: u.company || "",
      city: u.city || "",
      pincode: u.pincode || "",
      position: u.position || "",
      linkedin: u.linkedin || "",
    });
    setFieldErrors({});
  };

  const sidebarItems = [
    { icon: LayoutDashboard, label: "Overview" },
    { icon: Calendar, label: "Events" },
    { icon: Settings, label: "Settings" },
  ];

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await api.getMe();
        setUser(data.user);
        syncProfileForm(data.user);
        // Sync localStorage
        localStorage.setItem("user", JSON.stringify(data.user));
      } catch (err) {
        console.error("Failed to fetch user:", err);
        const stored = localStorage.getItem("user");
        if (stored) {
          const parsed = JSON.parse(stored);
          setUser(parsed);
          syncProfileForm(parsed);
        } else navigate("/login");
      }
    };

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    fetchUser();

    api
      .getEvents()
      .then((data) => {
        if (Array.isArray(data)) setEvents(data);
      })
      .catch(() => { });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) return null;

  const initials =
    user.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "?";

  const currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);
  const upcomingEvents = events.filter(ev => new Date(ev.date) >= currentDate).slice(0, 5);

  return (
    <div className="h-screen bg-white pt-24 flex flex-col">
      <SEOHead
        title="Member Dashboard – Your myHRSG Profile & Events"
        description="Manage your myHRSG member profile, upcoming HR events, and community access."
        path="/profile"
        noindex
      />
      {/* ── Mobile Header ─────────────────────────────────────────── */}
      <header className="xl:hidden h-16 flex items-center px-6 bg-white z-40 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 -ml-2 text-slate-600"><Menu size={24} /></button>
          <h1 className="font-black text-slate-900 tracking-tight text-lg">Member Dashboard</h1>
        </div>
      </header>

      <div className="flex flex-grow overflow-hidden relative">
        {/* Mobile Backdrop */}
        {isSidebarOpen && (
          <div
            className="fixed inset-0 bg-slate-900/50 z-40 xl:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* ── Sidebar ─────────────────────────────────────────── */}
        <aside className={`fixed inset-y-0 left-0 z-50 xl:relative w-64 bg-white border-r border-slate-100 flex flex-col p-4 gap-1 shrink-0 transform transition-transform duration-300 xl:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          {/* Avatar card */}
          <div className="px-3 py-5 mb-2">
            <div className="flex flex-col items-center gap-3 text-center">
              {user.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user.name}
                  className="w-16 h-16 rounded-2xl object-cover shadow-lg ring-2 ring-primary/10"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary/25">
                  {initials}
                </div>
              )}
              <div>
                <p className="font-black text-slate-900 text-sm leading-tight">
                  {user.name}
                </p>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                  {user.role}
                </p>
              </div>
              <StatusBadge status={user.status} />
            </div>
          </div>

          <div className="h-px bg-slate-100 mx-3 mb-2" />

          {sidebarItems.map(({ icon: Icon, label }) => (
            <button
              key={label}
              onClick={() => setActiveTab(label)}
              className={`flex items-center gap-3 px-5 py-3 rounded-xl font-bold text-xs transition-all ${activeTab === label
                  ? "bg-primary/5 text-primary"
                  : "text-slate-400 hover:text-slate-700 hover:bg-slate-50"
                }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}

          <div className="mt-auto">
            <div className="h-px bg-slate-100 mx-3 mb-3" />
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-5 py-3 rounded-xl font-bold text-xs text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </aside>

        {/* ── Main Content ─────────────────────────────────────── */}
        <div className="flex-grow overflow-y-auto bg-slate-50/30 p-8 pt-6">
          <div className="max-w-5xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  Welcome back, {user.name?.split(" ")[0]}! 👋
                </h2>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                  Member Dashboard
                </p>
              </div>
              <a
                href={user.linkedin ? (user.linkedin.startsWith('http') ? user.linkedin : `https://${user.linkedin}`) : `https://linkedin.com`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-[#0A66C2] text-white px-5 py-2.5 rounded-xl text-xs font-black hover:bg-primary-dark transition-all shadow-lg shadow-primary/20"
              >
                <Linkedin size={14} fill="currentColor" />
                LinkedIn Profile
                <ExternalLink size={12} />
              </a>
            </div>

            {/* ── Overview Tab ─────────────────────────────────── */}
            {activeTab === "Overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Waitlist Notice */}
                {user.status === "pending" && (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl px-6 py-4 flex items-start gap-4">
                    <Clock className="text-amber-500 mt-0.5 shrink-0" size={20} />
                    <div>
                      <p className="font-black text-amber-800 text-sm">
                        Your application is under review
                      </p>
                      <p className="text-amber-700 text-xs font-medium mt-1 leading-relaxed">
                        Our team is reviewing your profile. You'll receive an
                        email once your membership is approved. In the meantime
                        feel free to explore our public events and knowledge hub!
                      </p>
                    </div>
                  </div>
                )}

                {/* Stats Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      label: "Events Available",
                      value: events.length || "—",
                      icon: Calendar,
                      color: "text-violet-600 bg-violet-50",
                    },
                    {
                      label: "Membership Status",
                      value:
                        user.status === "accepted"
                          ? "Active"
                          : user.status === "pending"
                            ? "Pending"
                            : "Inactive",
                      icon: Star,
                      color: "text-primary bg-primary/5",
                    },
                    {
                      label: "Member Since",
                      value: user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString("en-IN", {
                          month: "short",
                          year: "numeric",
                        })
                        : "—",
                      icon: Users,
                      color: "text-emerald-600 bg-emerald-50",
                    },
                  ].map(({ label, value, icon: Icon, color }) => (
                    <div
                      key={label}
                      className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${color}`}
                      >
                        <Icon size={18} />
                      </div>
                      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                        {label}
                      </p>
                      <p className="text-2xl font-black text-slate-900 mt-1">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Profile Card + Upcoming Events */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Profile Info */}
                  <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-7">
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <h3 className="text-sm font-black text-slate-900">
                        Your Profile
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          syncProfileForm(user);
                          setActiveTab("Settings");
                          setIsEditingProfile(true);
                        }}
                        aria-label="Edit Profile"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-primary hover:text-white hover:border-primary text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Pencil size={13} />
                        Edit Profile
                      </button>
                    </div>
                    <div className="space-y-4">
                      {[
                        { icon: Mail, label: "Email", value: user.email },

                        {
                          icon: Building2,
                          label: "Company",
                          value: user.company,
                        },
                        { icon: MapPin, label: "City", value: user.city },
                      ]
                        .filter((r) => r.value)
                        .map(({ icon: Icon, label, value }) => (
                          <div
                            key={label}
                            className="flex items-center gap-4 p-3 bg-slate-50/70 rounded-xl"
                          >
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-primary shadow-sm shrink-0">
                              <Icon size={14} />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                {label}
                              </p>
                              <p className="text-sm font-bold text-slate-800 leading-tight break-all">
                                {value}
                              </p>
                            </div>
                          </div>
                        ))}
                      {!user.company && !user.city && (
                        <p className="text-slate-400 text-xs font-medium text-center py-4">
                          Profile details are pulled from your LinkedIn account.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Upcoming Events */}
                  <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-7">
                    <div className="flex justify-between items-center mb-5">
                      <h3 className="text-sm font-black text-slate-900">
                        Upcoming Events
                      </h3>
                      <Link
                        to="/events"

                        className="text-primary font-black text-[10px] uppercase tracking-widest hover:underline"
                      >
                        View All
                      </Link>
                    </div>
                    <div className="space-y-3">
                      {upcomingEvents.length === 0 ? (
                        <div className="text-center py-8 text-slate-400">
                          <Calendar
                            size={32}
                            className="mx-auto mb-3 opacity-30"
                          />
                          <p className="text-xs font-bold">
                            No upcoming events yet
                          </p>
                        </div>
                      ) : (
                        upcomingEvents.map((ev, i) => (
                          <div
                            key={ev._id || i}
                            className="flex items-start gap-3 p-3 bg-slate-50/70 rounded-xl hover:bg-primary/5 transition-colors group"
                          >
                            <div className="w-10 h-10 bg-primary/5 text-primary rounded-xl flex items-center justify-center shrink-0 font-black text-xs group-hover:bg-primary group-hover:text-white transition-all">
                              {new Date(ev.date).getDate?.() || i + 1}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-800 text-sm truncate">
                                {ev.title || ev.name || "Event"}
                              </p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">
                                {ev.date
                                  ? new Date(ev.date).toLocaleDateString(
                                    "en-IN",
                                    {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    },
                                  )
                                  : "TBA"}
                                {ev.location ? ` · ${ev.location}` : ""}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <DeleteAccountSection accountLabel="Individual Member account" />
              </motion.div>
            )}

            {/* ── Events Tab ───────────────────────────────────── */}
            {activeTab === "Events" && (
              <motion.div
                key="events"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="px-8 py-5 border-b border-slate-50">
                    <h3 className="text-sm font-black text-slate-900">
                      All Events
                    </h3>
                  </div>
                  <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {events.length === 0 ? (
                      <p className="text-slate-400 text-sm font-medium col-span-2 text-center py-12">
                        No events announced yet. Check back soon!
                      </p>
                    ) : (
                      events.map((ev, i) => (
                        <div
                          key={ev._id || i}
                          className="p-5 rounded-2xl border border-slate-100 hover:border-primary/30 hover:shadow-lg transition-all group"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[9px] font-black uppercase tracking-widest text-primary bg-primary/5 px-2 py-1 rounded-full">
                              {ev.Event || "myHRSG"}
                            </span>
                            <Calendar
                              size={14}
                              className="text-slate-300 group-hover:text-primary transition-colors"
                            />
                          </div>
                          <h4 className="font-black text-slate-900 mb-1">
                            {ev.title || ev.name || "Event"}
                          </h4>
                          <p className="text-xs text-slate-500 mb-3 line-clamp-2">
                            {ev.description || "Details to be announced."}
                          </p>
                          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                            <Clock size={11} />
                            {ev.date
                              ? new Date(ev.date).toLocaleDateString("en-IN", {
                                weekday: "short",
                                month: "short",
                                day: "numeric",
                              })
                              : "TBA"}
                            {ev.location && (
                              <>
                                <MapPin size={11} className="ml-2" />
                                {ev.location}
                              </>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <DeleteAccountSection accountLabel="Individual Member account" />
              </motion.div>
            )}

            {/* ── Settings Tab (Profile Edit) ───────────────────── */}
            {activeTab === "Settings" && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Success/Error Overlay Modal */}
                {toast && (
                  <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 25 }}
                      className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden"
                    >
                      <div className={`h-1.5 ${toast.type === 'success'
                          ? 'bg-gradient-to-r from-emerald-400 to-green-500'
                          : 'bg-gradient-to-r from-red-400 to-rose-500'
                        }`} />
                      <div className="p-8 text-center">
                        <div className={`w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-5 ${toast.type === 'success'
                            ? 'bg-emerald-50 text-emerald-500'
                            : 'bg-red-50 text-red-500'
                          }`}>
                          {toast.type === 'success' ? <Sparkles size={28} /> : <AlertCircle size={28} />}
                        </div>
                        <h3 className="text-xl font-black text-slate-900 mb-2">
                          {toast.type === 'success' ? 'All Done!' : 'Oops!'}
                        </h3>
                        <p className="text-sm text-slate-500 font-medium mb-6">
                          {toast.message}
                        </p>
                        <button
                          onClick={() => setToast(null)}
                          className={`w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest text-white transition-all shadow-lg ${toast.type === 'success'
                              ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-200/50'
                              : 'bg-red-500 hover:bg-red-600 shadow-red-200/50'
                            }`}
                        >
                          OK
                        </button>
                      </div>
                    </motion.div>
                  </div>
                )}

                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="px-8 py-6 border-b border-slate-50 flex flex-wrap justify-between items-center gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-lg font-black text-slate-900">
                          Profile Settings
                        </h3>
                        {!isEditingProfile && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                            <Lock size={11} />
                            Locked
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                        {isEditingProfile
                          ? "Editing unlocked — update mandatory fields and click Save Changes"
                          : "Profile fields are locked to prevent accidental edits"}
                      </p>
                    </div>

                    {!isEditingProfile && (
                      <button
                        type="button"
                        onClick={() => {
                          syncProfileForm(user);
                          setIsEditingProfile(true);
                        }}
                        aria-label="Edit Profile"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-primary text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
                      >
                        <Pencil size={14} />
                        Edit Profile
                      </button>
                    )}
                  </div>

                  {/* Missing Info Alert */}
                  {!user.isProfileComplete && (
                    <div className="mx-8 mt-6 bg-red-50 border border-red-100 rounded-2xl p-5 flex items-start gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-red-500 shadow-sm shrink-0">
                        <AlertCircle size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-red-800">Action Required: Profile Incomplete</p>
                        <p className="text-xs text-red-700/80 font-medium mt-1 leading-relaxed">
                          Your profile is missing some mandatory professional details (including your LinkedIn URL). 
                          Click Edit Profile in the top-right corner to update your details.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="p-8">
                    <form
                      noValidate
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!isEditingProfile || savingProfile) return;

                        const errors = validateCompleteProfile(profileForm, {
                          isMemberRole: user?.role?.toLowerCase() === "member",
                          requireName: true,
                        });
                        if (Object.keys(errors).length > 0) {
                          setFieldErrors(errors);
                          scrollToFirstInvalidField(errors, [
                            "name",
                            "dob",
                            "company",
                            "city",
                            "pincode",
                            "position",
                            "linkedin",
                          ]);
                          return;
                        }

                        setFieldErrors({});
                        setSavingProfile(true);
                        try {
                          const res = await api.completeProfile(profileForm);
                          setUser(res.user);
                          localStorage.setItem("user", JSON.stringify(res.user));
                          syncProfileForm(res.user);
                          setIsEditingProfile(false);
                          setToast({ type: "success", message: "Profile updated successfully!" });
                        } catch (err) {
                          setToast({
                            type: "error",
                            message:
                              err?.response?.data?.error ||
                              "Failed to update profile. Please try again.",
                          });
                        } finally {
                          setSavingProfile(false);
                        }
                      }}
                      className="space-y-8"
                    >
                      {isEditingProfile && Object.keys(fieldErrors).length > 0 && (
                        <div
                          role="alert"
                          className="flex items-start gap-2.5 p-4 rounded-2xl bg-red-50 border border-red-300 text-red-700 text-xs font-bold"
                        >
                          <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
                          <span>{getValidationBannerText(fieldErrors)}</span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2" data-field="name">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">
                            Full Name {isEditingProfile && <span className="text-red-500">*</span>}
                          </label>
                          <input
                            name="name"
                            autoComplete="name"
                            disabled={!isEditingProfile}
                            value={profileForm.name}
                            onChange={(e) => {
                              setProfileForm((prev) => ({ ...prev, name: e.target.value }));
                              if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                            }}
                            className={`w-full bg-slate-50 border ${
                              fieldErrors.name ? "border-red-500" : "border-slate-100 focus:border-primary"
                            } rounded-2xl py-4 px-6 text-sm font-bold outline-none transition-all disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed`}
                          />
                          {fieldErrors.name && (
                            <p className="text-[11px] font-bold text-red-600 pl-2">{fieldErrors.name}</p>
                          )}
                        </div>

                        <div className="space-y-2" data-field="dob">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">
                            Date of Birth {isEditingProfile && <span className="text-red-500">*</span>}
                          </label>
                          <input
                            type="date"
                            name="dob"
                            autoComplete="bday"
                            disabled={!isEditingProfile}
                            value={profileForm.dob}
                            onChange={(e) => {
                              setProfileForm((prev) => ({ ...prev, dob: e.target.value }));
                              if (fieldErrors.dob) setFieldErrors((prev) => ({ ...prev, dob: undefined }));
                            }}
                            className={`w-full bg-slate-50 border ${
                              fieldErrors.dob ? "border-red-500" : "border-slate-100 focus:border-primary"
                            } rounded-2xl py-4 px-6 text-sm font-bold outline-none transition-all text-slate-700 disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed`}
                          />
                          {fieldErrors.dob && (
                            <p className="text-[11px] font-bold text-red-600 pl-2">{fieldErrors.dob}</p>
                          )}
                        </div>

                        <div className="space-y-2" data-field="company">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">
                            Company {isEditingProfile && <span className="text-red-500">*</span>}
                          </label>
                          <input
                            name="company"
                            autoComplete="organization"
                            disabled={!isEditingProfile}
                            value={profileForm.company}
                            onChange={(e) => {
                              setProfileForm((prev) => ({ ...prev, company: e.target.value }));
                              if (fieldErrors.company) setFieldErrors((prev) => ({ ...prev, company: undefined }));
                            }}
                            className={`w-full bg-slate-50 border ${
                              fieldErrors.company ? "border-red-500" : "border-slate-100 focus:border-primary"
                            } rounded-2xl py-4 px-6 text-sm font-bold outline-none transition-all disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed`}
                          />
                          {fieldErrors.company && (
                            <p className="text-[11px] font-bold text-red-600 pl-2">{fieldErrors.company}</p>
                          )}
                        </div>

                        <div className="space-y-2" data-field="city">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">
                            City {isEditingProfile && <span className="text-red-500">*</span>}
                          </label>
                          <input
                            name="city"
                            autoComplete="address-level2"
                            disabled={!isEditingProfile}
                            value={profileForm.city}
                            onChange={(e) => {
                              setProfileForm((prev) => ({ ...prev, city: e.target.value }));
                              if (fieldErrors.city) setFieldErrors((prev) => ({ ...prev, city: undefined }));
                            }}
                            className={`w-full bg-slate-50 border ${
                              fieldErrors.city ? "border-red-500" : "border-slate-100 focus:border-primary"
                            } rounded-2xl py-4 px-6 text-sm font-bold outline-none transition-all disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed`}
                          />
                          {fieldErrors.city && (
                            <p className="text-[11px] font-bold text-red-600 pl-2">{fieldErrors.city}</p>
                          )}
                        </div>

                        <div className="space-y-2" data-field="pincode">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">
                            Pincode {isEditingProfile && <span className="text-red-500">*</span>}
                          </label>
                          <input
                            name="pincode"
                            autoComplete="postal-code"
                            disabled={!isEditingProfile}
                            value={profileForm.pincode}
                            onChange={(e) => {
                              setProfileForm((prev) => ({ ...prev, pincode: e.target.value }));
                              if (fieldErrors.pincode) setFieldErrors((prev) => ({ ...prev, pincode: undefined }));
                            }}
                            className={`w-full bg-slate-50 border ${
                              fieldErrors.pincode ? "border-red-500" : "border-slate-100 focus:border-primary"
                            } rounded-2xl py-4 px-6 text-sm font-bold outline-none transition-all disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed`}
                          />
                          {fieldErrors.pincode && (
                            <p className="text-[11px] font-bold text-red-600 pl-2">{fieldErrors.pincode}</p>
                          )}
                        </div>

                        <div className="space-y-2" data-field="position">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">
                            Position / Role {isEditingProfile && <span className="text-red-500">*</span>}
                          </label>
                          <input
                            name="position"
                            autoComplete="organization-title"
                            disabled={!isEditingProfile}
                            value={profileForm.position}
                            onChange={(e) => {
                              setProfileForm((prev) => ({ ...prev, position: e.target.value }));
                              if (fieldErrors.position) setFieldErrors((prev) => ({ ...prev, position: undefined }));
                            }}
                            placeholder="e.g. HR Manager"
                            className={`w-full bg-slate-50 border ${
                              fieldErrors.position ? "border-red-500" : "border-slate-100 focus:border-primary"
                            } rounded-2xl py-4 px-6 text-sm font-bold outline-none transition-all disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed`}
                          />
                          {fieldErrors.position && (
                            <p className="text-[11px] font-bold text-red-600 pl-2">{fieldErrors.position}</p>
                          )}
                        </div>

                        <div className="space-y-2 md:col-span-2" data-field="linkedin">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">
                            LinkedIn URL {isEditingProfile && <span className="text-red-500">*</span>}
                          </label>
                          <input
                            name="linkedin"
                            autoComplete="url"
                            disabled={!isEditingProfile}
                            value={profileForm.linkedin}
                            onChange={(e) => {
                              setProfileForm((prev) => ({ ...prev, linkedin: e.target.value }));
                              if (fieldErrors.linkedin) setFieldErrors((prev) => ({ ...prev, linkedin: undefined }));
                            }}
                            placeholder="https://linkedin.com/in/..."
                            className={`w-full bg-slate-50 border ${
                              fieldErrors.linkedin ? "border-red-500" : "border-slate-100 focus:border-primary"
                            } rounded-2xl py-4 px-6 text-sm font-bold outline-none transition-all disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed`}
                          />
                          {fieldErrors.linkedin && (
                            <p className="mt-1 text-[11px] font-bold text-red-600 pl-2">
                              {fieldErrors.linkedin}
                            </p>
                          )}
                        </div>
                      </div>

                      {isEditingProfile && (
                        <div className="pt-4 flex flex-wrap items-center gap-3">
                          <button
                            type="submit"
                            disabled={savingProfile}
                            className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 hover:bg-primary-dark transition-all disabled:opacity-60 cursor-pointer"
                          >
                            <Save size={15} />
                            {savingProfile ? "Saving..." : "Save Changes"}
                          </button>
                          <button
                            type="button"
                            disabled={savingProfile}
                            onClick={() => {
                              syncProfileForm(user);
                              setIsEditingProfile(false);
                            }}
                            className="px-6 py-4 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-widest transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </form>
                  </div>
                </div>

                <DeleteAccountSection accountLabel="Individual Member account" />
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

