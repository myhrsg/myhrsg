import React from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  Edit2,
  FileDown,
  Lock,
  Mic,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  calculateTrainerCompleteness,
  TRAINER_POSITIONING,
  TRAINER_RECOGNITION_BADGES,
} from "../../config/trainerNetworkConfig.js";
import { downloadTrainerPortfolioPdf } from "../../utils/trainerPdfExport.js";

const STATUS_BANNERS = {
  approved: {
    title: "Verified Trainer — Active",
    description:
      "Your trainer profile is verified and live in the public myHRSG Explore Trainers directory.",
    className: "bg-emerald-50 border-emerald-200 text-emerald-900",
    iconClass: "text-emerald-600",
    Icon: CheckCircle2,
  },
  pending: {
    title: "Application Under Review",
    description:
      "Your Corporate Trainer application is in the review queue. Your profile will appear publicly in Explore Trainers once approved.",
    className: "bg-amber-50 border-amber-200 text-amber-900",
    iconClass: "text-amber-600",
    Icon: Clock,
  },
  rejected: {
    title: "Action Needed — Update Application",
    description:
      "Please review the feedback notes below and update your trainer profile details.",
    className: "bg-rose-50 border-rose-200 text-rose-900",
    iconClass: "text-rose-600",
    Icon: AlertCircle,
  },
  withdrawn: {
    title: "Application Withdrawn",
    description:
      "Your Corporate Trainer application was withdrawn from review. You can re-apply anytime from Trainer Onboarding.",
    className: "bg-slate-100 border-slate-200 text-slate-800",
    iconClass: "text-slate-600",
    Icon: Clock,
  },
};

export default function TrainerDashboard() {
  const {
    trainer,
    speakingCount,
    networkCount,
    opportunitiesCount,
    applicationsCount,
  } = useOutletContext();

  const banner =
    STATUS_BANNERS[trainer.approvalStatus] || STATUS_BANNERS.pending;
  const BannerIcon = banner.Icon;
  const completeness = calculateTrainerCompleteness(trainer);
  const earnedBadges = new Set(trainer.recognitionBadges || []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-1">
            Dashboard Overview
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
            Welcome, {trainer.name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {trainer.headline || trainer.designation}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => downloadTrainerPortfolioPdf(trainer)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] transition-colors cursor-pointer shadow-sm"
          >
            <FileDown size={15} />
            Download Portfolio PDF
          </button>
          <Link
            to="/trainer/profile"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
          >
            <Edit2 size={14} />
            Edit Profile &amp; Portfolio
          </Link>
        </div>
      </div>

      {/* Verification & Membership Banner */}
      <div
        className={`rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${banner.className}`}
      >
        <div className="flex items-start gap-3">
          <BannerIcon
            size={22}
            className={`shrink-0 mt-0.5 ${banner.iconClass}`}
          />
          <div>
            <h2 className="font-serif text-lg font-bold">{banner.title}</h2>
            <p className="text-xs sm:text-sm mt-1 leading-relaxed opacity-90">
              {banner.description}
            </p>
            {trainer.adminReviewNotes && (
              <p className="text-xs font-semibold mt-2 bg-white/70 rounded-xl px-3 py-2 border border-black/5">
                Admin Feedback: {trainer.adminReviewNotes}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          {trainer.approvalStatus === "approved" ? (
            <Link
              to="/trainers"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800"
            >
              <Compass size={14} />
              View Live Profile
            </Link>
          ) : (
            <Link
              to="/trainer/profile"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black"
            >
              Update Profile
              <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </div>

      {/* Quick Actions & Module Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Profile Completeness */}
        <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-500">
                Profile Completeness
              </span>
              <span className="text-lg font-black text-[#0A66C2]">
                {completeness.percent}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-[#0A66C2] rounded-full transition-all"
                style={{ width: `${completeness.percent}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {completeness.missing.length === 0
                ? "All profile & portfolio sections complete."
                : `Recommended: Add ${completeness.missing.slice(0, 2).join(", ")}`}
            </p>
          </div>
          <Link
            to="/trainer/profile"
            className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0A66C2] hover:underline"
          >
            Enhance Portfolio
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* Speaking Applications */}
        <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0A66C2] flex items-center justify-center mb-3">
              <Mic size={18} />
            </div>
            <p className="text-xs font-bold text-slate-500">
              Speaking Applications
            </p>
            <p className="text-2xl font-black text-slate-900 mt-1">
              {speakingCount}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Webinars, panels &amp; conclaves
            </p>
          </div>
          <Link
            to="/trainer/speaking"
            className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0A66C2] hover:underline"
          >
            Manage Proposals
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* Peer Network */}
        <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-3">
              <Users size={18} />
            </div>
            <p className="text-xs font-bold text-slate-500">
              Peer Trainers Network
            </p>
            <p className="text-2xl font-black text-slate-900 mt-1">
              {networkCount}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Verified peer facilitators
            </p>
          </div>
          <Link
            to="/trainer/network"
            className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0A66C2] hover:underline"
          >
            Browse Peer Network
            <ArrowRight size={13} />
          </Link>
        </div>

        {/* Training Opportunities */}
        <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0A66C2] flex items-center justify-center">
                <Briefcase size={18} />
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                {applicationsCount ?? 0} Applied
              </span>
            </div>
            <p className="text-xs font-bold text-slate-500">
              Open Corporate Requirements
            </p>
            <p className="text-2xl font-black text-slate-900 mt-1">
              {opportunitiesCount ?? 0}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Curated L&amp;D mandates open for proposals
            </p>
          </div>
          <Link
            to="/trainer/opportunities"
            className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0A66C2] hover:underline"
          >
            Browse &amp; Apply
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {/* Recognition Badges Showcase (Earned vs Locked) */}
      <section className="bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-bold text-slate-900 flex items-center gap-2">
              <Award size={20} className="text-[#0A66C2]" />
              Recognition Badges
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Badges are verified and assigned strictly by myHRSG administrators.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TRAINER_RECOGNITION_BADGES.map((badge) => {
            const isEarned = earnedBadges.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between transition-all ${
                  isEarned
                    ? "bg-white border-slate-200 shadow-sm"
                    : "bg-slate-50/70 border-slate-200/70 opacity-75"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        isEarned
                          ? badge.className
                          : "bg-slate-100 text-slate-500 border-slate-200"
                      }`}
                    >
                      {isEarned ? (
                        <ShieldCheck size={12} />
                      ) : (
                        <Lock size={11} />
                      )}
                      {badge.label}
                    </span>
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider ${
                        isEarned ? "text-emerald-700" : "text-slate-400"
                      }`}
                    >
                      {isEarned ? "Earned" : "Locked"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-slate-400">
          {TRAINER_POSITIONING.accreditationDisclaimer}
        </p>
      </section>
    </div>
  );
}
