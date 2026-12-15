import React from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowRight,
  Users,
  GraduationCap,
  Award,
  Calendar,
  Clock,
  Building2,
  FolderKanban,
  Mic,
  UserPlus,
} from "lucide-react";
import {
  CORPORATE_STATUS_META,
  CORPORATE_DISCLAIMER,
} from "../../config/corporateMembershipConfig.js";

const WORKSPACE_QUICK_CARDS = [
  {
    id: "trainers",
    title: "Trainers",
    subtitle: "Approved Corporate Trainers",
    description:
      "Browse vetted corporate trainers, L&D facilitators, and coaches across specializations and delivery modes.",
    path: "/corporate/trainers",
    icon: GraduationCap,
  },
  {
    id: "directory",
    title: "Corporate Directory",
    subtitle: "MoU Colleges, Partners & Sponsors",
    description:
      "Discover myHRSG partner institutions, gifting, insurance, background verification, MICE, and corporate banking partners.",
    path: "/corporate/directory",
    icon: FolderKanban,
  },
  {
    id: "speaker",
    title: "Become a Speaker",
    subtitle: "Events & Leadership Forums",
    description:
      "Browse upcoming myHRSG webinars and conclaves and submit speaker nominations for your leadership team.",
    path: "/corporate/become-speaker",
    icon: Mic,
  },
  {
    id: "networking",
    title: "Networking",
    subtitle: "Peer Corporate Members",
    description:
      "Connect with published Corporate Member organisations and explore peer HR initiatives and recognitions.",
    path: "/corporate/networking",
    icon: Users,
  },
  {
    id: "become-trainer",
    title: "Become a Trainer",
    subtitle: "Join the Trainers Network",
    description:
      "Apply to join the verified myHRSG Corporate Trainers Network with your profile details pre-filled.",
    path: "/corporate/become-trainer",
    icon: UserPlus,
  },
];

const STATUS_BADGE_STYLES = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  expired: "bg-red-50 text-red-700 border-red-200",
};

const formatDateOrPending = (dateVal) => {
  if (!dateVal) return "Pending confirmation";
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return "Pending confirmation";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const CorporateHome = () => {
  const {
    user,
    organisation,
    recentActivities,
    recentRequests,
    tierConfig,
  } = useOutletContext();

  const membershipStatus = organisation?.membershipStatus || "pending";
  const statusStyle =
    STATUS_BADGE_STYLES[membershipStatus] || STATUS_BADGE_STYLES.pending;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="bg-white rounded-[2rem] p-7 sm:p-10 border border-slate-100 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-primary/10 text-primary mb-3">
            <Building2 size={12} />
            {organisation?.name}
          </span>
          <h1 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight mb-2">
            Welcome back, {user?.name || "Member"}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-medium max-w-2xl">
            Explore verified Trainers, the Corporate Directory, upcoming speaking forums, and peer Corporate Member organisations.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/corporate/organisation"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-primary transition-colors"
          >
            Manage Organisation
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* Membership Summary Card */}
      <section className="bg-white rounded-[2rem] p-7 sm:p-8 border border-slate-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 flex-1">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">
                Current Tier
              </p>
              <div className="flex items-center gap-2">
                <Award size={18} className="text-primary shrink-0" />
                <p className="text-lg font-black text-slate-900">
                  {tierConfig.name}
                </p>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">
                Membership Status
              </p>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border capitalize ${statusStyle}`}
              >
                {membershipStatus}
              </span>
            </div>

            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">
                Validity / Renewal
              </p>
              <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                <Calendar size={15} className="text-primary shrink-0" />
                <span>
                  {organisation?.validUntil
                    ? `Valid until ${formatDateOrPending(organisation.validUntil)}`
                    : "Pending confirmation"}
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/corporate/membership"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-primary/20 bg-primary/5 text-primary hover:bg-primary hover:text-white text-xs font-black uppercase tracking-wider transition-all shrink-0"
          >
            View membership details
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* Corporate Workspace Directory & Actions Grid */}
      <section aria-labelledby="workspace-grid-heading">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2
              id="workspace-grid-heading"
              className="text-xl sm:text-2xl font-serif font-bold text-slate-900"
            >
              Corporate Ecosystem Tools
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Quick access to directories, speaking forums, and corporate networking for {tierConfig.name}.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {WORKSPACE_QUICK_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.id}
                to={card.path}
                className="group bg-white p-6 rounded-[1.75rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white flex items-center justify-center mb-4 transition-colors">
                    <Icon size={20} />
                  </div>
                  <h3 className="font-sans font-black text-lg text-slate-900 mb-1 group-hover:text-primary transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                    {card.subtitle}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                    {card.description}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-black text-primary">
                  <span>Open {card.title}</span>
                  <ArrowRight
                    size={15}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Activity & Recommended Opportunities Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <section className="bg-white rounded-[2rem] p-7 border border-slate-100 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-serif font-bold text-slate-900">
              Recent Organisation Activity
            </h2>
            <Link
              to="/corporate/activity"
              className="text-xs font-bold text-primary hover:underline"
            >
              View All
            </Link>
          </div>

          {(!recentRequests || recentRequests.length === 0) &&
          (!recentActivities || recentActivities.length === 0) ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
              <Clock size={28} className="text-slate-300 mb-3" />
              <p className="text-sm font-bold text-slate-700 mb-1">
                No activity recorded yet
              </p>
              <p className="text-xs text-slate-500 font-medium mb-4 max-w-xs">
                Explore corporate opportunities or update your organisation profile to get
                started.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <Link
                  to="/corporate/become-speaker"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition-colors"
                >
                  Become a Speaker
                  <ArrowRight size={13} />
                </Link>
                <Link
                  to="/corporate/organisation"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
                >
                  Organisation Profile
                </Link>
              </div>
            </div>
          ) : (
            <ul className="space-y-3">
              {(recentRequests || []).slice(0, 3).map((req) => {
                const statusMeta = CORPORATE_STATUS_META[req.status] || {
                  label: req.status || "Submitted",
                  className: "bg-slate-100 text-slate-700 border-slate-200",
                };
                return (
                  <li
                    key={req.id}
                    className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {req.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">
                          {req.scheduledDate
                            ? formatDateOrPending(req.scheduledDate)
                            : formatDateOrPending(req.createdAt)}
                        </span>
                      </div>
                    </div>
                    <Link
                      to="/corporate/activity"
                      className="text-[11px] font-bold text-primary hover:underline shrink-0"
                    >
                      Details
                    </Link>
                  </li>
                );
              })}
              {(recentActivities || [])
                .slice(0, Math.max(0, 5 - (recentRequests?.length || 0)))
                .map((item) => (
                  <li
                    key={item.id}
                    className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-slate-900">
                        {item.title}
                      </p>
                      {item.description && (
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 shrink-0">
                      {formatDateOrPending(item.createdAt)}
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </section>

        {/* Quick Links & Directories */}
        <section className="bg-white rounded-[2rem] p-7 border border-slate-100 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-serif font-bold text-slate-900">
              Directories &amp; Programs
            </h2>
            <Link
              to="/corporate/directory"
              className="text-xs font-bold text-primary hover:underline"
            >
              Corporate Directory
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {WORKSPACE_QUICK_CARDS.slice(0, 3).map((card) => (
              <Link
                key={card.id}
                to={card.path}
                className="block p-4 rounded-2xl border border-slate-100 hover:border-primary/30 hover:bg-slate-50/60 transition-all"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="font-sans font-bold text-sm text-slate-900">
                    {card.title}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border bg-blue-50 text-[#0A66C2] border-blue-100">
                    {card.subtitle}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  {card.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <p className="text-xs text-slate-400 font-medium text-center">
        {CORPORATE_DISCLAIMER}
      </p>
    </div>
  );
};

export default CorporateHome;
