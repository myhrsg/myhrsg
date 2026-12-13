import React from "react";
import { Link, useParams, useOutletContext } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Users,
  Eye,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import {
  getPillarConfig,
  CORPORATE_BENEFIT_CATEGORIES,
  CORPORATE_INITIATIVES,
  LAUNCH_STATUS_META,
  CORPORATE_DISCLAIMER,
} from "../../config/corporateMembershipConfig.js";

const PILLAR_ICONS = {
  knowledge: BookOpen,
  networking: Users,
  visibility: Eye,
  talent: GraduationCap,
  "business-opportunities": Briefcase,
};

const PillarDetail = () => {
  const { pillarSlug } = useParams();
  const { tierConfig } = useOutletContext();
  const pillar = getPillarConfig(pillarSlug);

  if (!pillar) {
    return (
      <div className="bg-white rounded-[2rem] p-10 border border-slate-100 text-center">
        <h1 className="text-2xl font-serif font-bold text-slate-900 mb-3">
          Pillar Not Found
        </h1>
        <p className="text-sm text-slate-500 mb-6">
          The requested ecosystem pillar could not be located.
        </p>
        <Link
          to="/corporate/dashboard"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white text-xs font-bold"
        >
          <ArrowLeft size={14} />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const Icon = PILLAR_ICONS[pillar.id] || Sparkles;
  const relatedBenefits = CORPORATE_BENEFIT_CATEGORIES.filter(
    (b) => b.pillarId === pillar.id
  );
  const relatedInitiatives = CORPORATE_INITIATIVES.filter(
    (init) =>
      init.pillarId === pillar.id ||
      (Array.isArray(init.relatedPillars) &&
        init.relatedPillars.includes(pillar.id))
  );
  const tierInclusions = tierConfig?.pillarEntitlements?.[pillar.id] || [];

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/corporate/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-primary mb-4"
        >
          <ArrowLeft size={14} />
          Back to Dashboard
        </Link>

        <div className="bg-white rounded-[2rem] p-7 sm:p-10 border border-slate-100 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Icon size={26} />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.25em] text-primary block mb-1">
                Ecosystem Pillar
              </span>
              <h1 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900 mb-2">
                {pillar.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 font-medium max-w-3xl leading-relaxed">
                {pillar.description}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Included for Current Tier */}
      <section className="bg-white rounded-[2rem] p-7 sm:p-8 border border-slate-100 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="text-xl font-serif font-bold text-slate-900">
            Included in Your {tierConfig.name} Tier
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            {pillar.id === "talent" && (
              <Link
                to="/corporate/trainers"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark transition-colors"
              >
                Browse &amp; Hire TalentX Trainers
                <ArrowRight size={13} />
              </Link>
            )}
            <Link
              to="/corporate/membership"
              className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
            >
              Compare All Tiers
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        <ul className="space-y-3">
          {tierInclusions.map((item, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50/70 border border-slate-100"
            >
              <CheckCircle2 size={18} className="text-primary shrink-0 mt-0.5" />
              <span className="text-sm font-medium text-slate-700">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Mapped Original Benefit Categories */}
      <section className="space-y-4">
        <h2 className="text-xl font-serif font-bold text-slate-900">
          Benefit Categories Under {pillar.title}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {relatedBenefits.map((benefit) => (
            <div
              key={benefit.number}
              className="bg-white p-6 rounded-[1.75rem] border border-slate-100 shadow-sm"
            >
              <span className="text-xs font-black text-slate-300 tracking-widest block mb-2">
                CATEGORY {benefit.number}
              </span>
              <h3 className="font-sans font-black text-base text-slate-900 mb-2">
                {benefit.title}
              </h3>
              <p className="text-sm text-slate-600 font-medium leading-relaxed">
                {benefit.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Related Differentiating Initiatives */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-serif font-bold text-slate-900">
            Related Initiatives
          </h2>
          <Link
            to={`/corporate/opportunities?pillar=${pillar.id}`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
          >
            Explore {pillar.title} Opportunities
            <ArrowRight size={15} />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {relatedInitiatives.map((initiative) => {
            const statusMeta =
              LAUNCH_STATUS_META[initiative.launchStatus] ||
              LAUNCH_STATUS_META.planned;
            return (
              <div
                key={initiative.id}
                className="bg-white p-6 rounded-[1.75rem] border border-slate-100 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="font-sans font-black text-base text-slate-900">
                      {initiative.title}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${statusMeta.className}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 font-medium leading-relaxed">
                    {initiative.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <p className="text-xs text-slate-400 font-medium text-center">
        {CORPORATE_DISCLAIMER}
      </p>
    </div>
  );
};

export default PillarDetail;
