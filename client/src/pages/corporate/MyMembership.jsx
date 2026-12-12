import React from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  Award,
  Calendar,
  Users,
  CheckCircle2,
  ArrowRight,
  Info,
  BookOpen,
  Eye,
  GraduationCap,
  Briefcase,
} from "lucide-react";
import {
  ECOSYSTEM_PILLARS,
  CORPORATE_TIERS,
  CORPORATE_DISCLAIMER,
} from "../../config/corporateMembershipConfig.js";

const PILLAR_ICONS = {
  knowledge: BookOpen,
  networking: Users,
  visibility: Eye,
  talent: GraduationCap,
  "business-opportunities": Briefcase,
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

const MyMembership = () => {
  const { organisation, representativeCounts, tierConfig } = useOutletContext();

  const membershipStatus = organisation?.membershipStatus || "pending";
  const maxReps = organisation?.maxRepresentatives;
  const occupiedSeats = representativeCounts?.occupiedSeats ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <span className="text-[10px] font-black uppercase tracking-[0.25em] text-primary block mb-1">
          Entitlements &amp; Policy
        </span>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900">
          My Membership &amp; Entitlements
        </h1>
      </div>

      {/* Membership Overview Card & Representative Allowance Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-[2rem] p-7 sm:p-8 border border-slate-100 shadow-sm flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-primary/10 text-primary mb-3">
                <Award size={12} />
                Active Tier
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                {tierConfig.name}
              </h2>
              <p className="text-sm text-slate-500 font-medium mt-1">
                {tierConfig.tagline}
              </p>
            </div>

            <span
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border capitalize ${
                membershipStatus === "active"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : membershipStatus === "expired"
                  ? "bg-red-50 text-red-700 border-red-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              {membershipStatus}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-slate-100">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
                Valid From
              </p>
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <Calendar size={15} className="text-primary" />
                <span>{formatDateOrPending(organisation?.validFrom)}</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
                Valid Until / Renewal
              </p>
              <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <Calendar size={15} className="text-primary" />
                <span>{formatDateOrPending(organisation?.validUntil)}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Representative Allowance Card */}
        <section className="bg-white rounded-[2rem] p-7 sm:p-8 border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
              <Users size={20} />
            </div>
            <h2 className="text-lg font-serif font-bold text-slate-900 mb-1">
              Representative Allowance
            </h2>
            <p className="text-3xl font-black text-slate-900 mt-3">
              {typeof maxReps === "number"
                ? `${occupiedSeats} / ${maxReps}`
                : `${occupiedSeats} Active / Invited`}
            </p>
            <p className="text-xs text-slate-500 font-medium mt-2 leading-relaxed">
              {typeof maxReps === "number"
                ? `${occupiedSeats} of ${maxReps} representative seats currently in use (${representativeCounts?.active || 0} active, ${representativeCounts?.invited || 0} invited).`
                : "Seat limit pending policy confirmation."}
            </p>
          </div>

          <Link
            to="/corporate/organisation#representatives"
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-900 text-white hover:bg-primary text-xs font-bold transition-colors"
          >
            Manage Representatives
            <ArrowRight size={14} />
          </Link>
        </section>
      </div>

      {/* Included Benefits by Pillar */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            Included Benefits by Pillar
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Overview of what your {tierConfig.name} membership includes across
            all five pillars.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {ECOSYSTEM_PILLARS.map((pillar) => {
            const Icon = PILLAR_ICONS[pillar.id] || Award;
            const items = tierConfig?.pillarEntitlements?.[pillar.id] || [];
            return (
              <div
                key={pillar.id}
                className="bg-white rounded-[1.75rem] p-6 border border-slate-100 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <Icon size={18} />
                    </div>
                    <h3 className="font-sans font-black text-base text-slate-900">
                      {pillar.title}
                    </h3>
                  </div>
                  <Link
                    to={`/corporate/pillars/${pillar.id}`}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Details
                  </Link>
                </div>

                <ul className="space-y-2.5">
                  {items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2
                        size={16}
                        className="text-primary shrink-0 mt-0.5"
                      />
                      <span className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tier Comparison Matrix */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            Corporate Tier Comparison
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Compare Corporate Associate, Corporate Plus, and Corporate Premier.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {CORPORATE_TIERS.map((tier) => {
            const isCurrent = tier.id === tierConfig.id;
            return (
              <div
                key={tier.id}
                className={`rounded-[2rem] p-7 flex flex-col justify-between transition-all ${
                  isCurrent
                    ? "bg-slate-900 text-white shadow-xl border-2 border-primary"
                    : "bg-white text-slate-900 border border-slate-100 shadow-sm"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        isCurrent
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {isCurrent ? "Current Tier" : tier.badge}
                    </span>
                  </div>

                  <h3
                    className={`text-xl font-serif font-bold mb-1 ${
                      isCurrent ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {tier.name}
                  </h3>
                  <p
                    className={`text-xs font-medium mb-5 ${
                      isCurrent ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {tier.tagline}
                  </p>

                  <ul className="space-y-3">
                    {tier.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <CheckCircle2
                          size={16}
                          className={`shrink-0 mt-0.5 ${
                            isCurrent ? "text-cyan-400" : "text-primary"
                          }`}
                        />
                        <span
                          className={`text-xs sm:text-sm font-medium leading-relaxed ${
                            isCurrent ? "text-slate-200" : "text-slate-600"
                          }`}
                        >
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className={`mt-6 pt-4 border-t text-[11px] font-medium ${
                    isCurrent
                      ? "border-white/10 text-slate-300"
                      : "border-slate-100 text-slate-400"
                  }`}
                >
                  {tier.seatPolicyNote}
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-start gap-3">
          <Info size={18} className="text-primary shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
            {CORPORATE_DISCLAIMER}
          </p>
        </div>
      </section>
    </div>
  );
};

export default MyMembership;
