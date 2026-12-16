import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  GraduationCap,
  Handshake,
  Info,
  Layers,
  Mic,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import SEOHead from "../components/SEOHead.jsx";
import {
  TRAINER_BENEFIT_PILLARS,
  TRAINER_COMPARISON_ROWS,
  TRAINER_POSITIONING,
  TRAINER_RECOGNITION_BADGES,
  TRAINER_SPECIALIZATIONS,
  TRAINER_VERIFICATION_STAGES,
} from "../config/trainerNetworkConfig.js";

const BENEFIT_ICONS = [
  Sparkles,
  Briefcase,
  Users,
  Mic,
  BookOpen,
  Award,
];

export default function TrainerMembership() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen relative z-0 overflow-x-hidden text-slate-900">
      <SEOHead
        title="Trainer Membership – myHRSG Corporate Trainers Network"
        description="Join the myHRSG Corporate Trainers Network to connect with HR leaders, gain verified trainer visibility, and collaborate with corporate L&D teams."
        path="/trainer-membership"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "myHRSG Corporate Trainers Network",
          url: "https://myhrsg.org/trainer-membership",
          description: TRAINER_POSITIONING.heroSubheadline,
        }}
      />

      {/* Hero Section */}
      <section className="relative pt-32 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-blue-50/70 via-[#F8FAFC] to-[#F8FAFC]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-5xl mx-auto text-center"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-[0.25em] rounded-full mb-6">
            <GraduationCap size={14} />
            myHRSG Corporate Trainers Network
          </span>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-slate-900 tracking-tight mb-5 leading-tight">
            {TRAINER_POSITIONING.heroHeadline}
          </h1>

          <p className="text-sm sm:text-base font-bold uppercase tracking-widest text-[#0A66C2] mb-4">
            {TRAINER_POSITIONING.tagline}
          </p>

          <p className="text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto font-medium leading-relaxed mb-10">
            {TRAINER_POSITIONING.heroSubheadline}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/trainer/onboarding"
              className="btn-primary text-xs uppercase tracking-[0.18em] font-black py-4 px-8 shadow-xl shadow-primary/25 hover:scale-[1.02] transition-all"
            >
              Become a Corporate Trainer
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/trainers"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-white border border-slate-200 text-slate-800 hover:border-primary/40 hover:text-primary text-xs uppercase tracking-[0.18em] font-black shadow-sm transition-all"
            >
              <Compass size={16} />
              Explore Trainers
            </Link>
            <Link
              to="/hire-a-trainer"
              className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-slate-900 text-white hover:bg-black text-xs uppercase tracking-[0.18em] font-black shadow-sm transition-all"
            >
              <Handshake size={16} />
              Hire a Trainer
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Phase 1 Pricing & Disclaimer Callout */}
      <section className="px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-5xl mx-auto bg-white rounded-2xl border border-blue-100 p-5 sm:p-6 shadow-sm flex items-start gap-3">
          <Info size={18} className="text-[#0A66C2] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
            <strong className="text-slate-900">Phase 1 Membership Policy: </strong>
            {TRAINER_POSITIONING.pricingPhaseNote}
          </p>
        </div>
      </section>

      {/* 8 Trainer Specializations */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-2">
              Expertise Areas
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mb-3">
              8 Trainer Specializations
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-medium">
              Represented across corporate capability building, leadership workshops, compliance, and technical upskilling.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRAINER_SPECIALIZATIONS.map((spec, idx) => (
              <div
                key={spec.id}
                className="bg-[#F8FAFC] rounded-[1.75rem] border border-slate-100 p-6 hover:border-primary/30 transition-colors"
              >
                <span className="inline-flex w-8 h-8 rounded-xl bg-primary/10 text-primary text-xs font-black items-center justify-center mb-4">
                  0{idx + 1}
                </span>
                <h3 className="font-serif text-lg font-bold text-slate-900 mb-2">
                  {spec.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                  {spec.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6 Benefit Pillars */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-2">
              Why Join
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mb-3">
              6 Benefit Pillars for Corporate Trainers
            </h2>
            <p className="text-sm sm:text-base text-slate-600 font-medium">
              Built to strengthen credibility, peer collaboration, and visibility across the myHRSG corporate network.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TRAINER_BENEFIT_PILLARS.map((pillar, idx) => {
              const Icon = BENEFIT_ICONS[idx % BENEFIT_ICONS.length];
              return (
                <div
                  key={pillar.id}
                  className="bg-white rounded-[2rem] border border-slate-100 p-7 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5">
                    <Icon size={22} />
                  </div>
                  <h3 className="font-serif text-xl font-bold text-slate-900 mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-600 font-medium leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4 Recognition Badges */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white border-y border-slate-100">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-2">
              Credibility &amp; Recognition
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mb-3">
              Network Recognition Badges
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {TRAINER_RECOGNITION_BADGES.map((badge) => (
              <div
                key={badge.id}
                className="rounded-[1.75rem] border border-slate-100 bg-[#F8FAFC] p-6 flex flex-col justify-between"
              >
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border mb-4 ${badge.className}`}
                  >
                    <ShieldCheck size={13} />
                    {badge.label}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-500 font-medium text-center max-w-3xl mx-auto bg-slate-50 border border-slate-200 rounded-xl p-4">
            {TRAINER_POSITIONING.accreditationDisclaimer}
          </p>
        </div>
      </section>

      {/* Regular Member vs Corporate Trainer Comparison */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-serif font-bold text-slate-900 mb-2">
              Regular Member vs. Corporate Trainer
            </h2>
            <p className="text-sm text-slate-600 font-medium">
              Understand how Trainer Membership complements our individual HR fraternity membership.
            </p>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-black uppercase tracking-wider text-slate-500">
                    <th className="py-4 px-6">Dimension</th>
                    <th className="py-4 px-6">Individual HR Member</th>
                    <th className="py-4 px-6 text-[#0A66C2]">Corporate Trainer Network</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {TRAINER_COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-4 px-6 font-bold text-slate-900">{row.feature}</td>
                      <td className="py-4 px-6 text-slate-600">{row.regularMember}</td>
                      <td className="py-4 px-6 text-slate-800 font-medium bg-blue-50/30">
                        {row.corporateTrainer}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 6-Stage Verification Workflow */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-blue-300 block mb-2">
              Quality &amp; Trust Governance
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold mb-3">
              6-Stage Verification Workflow
            </h2>
            <p className="text-sm sm:text-base text-slate-300 font-medium">
              Only verified trainer profiles appear in the public directory, ensuring high trust for participating organizations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TRAINER_VERIFICATION_STAGES.map((stage) => (
              <div
                key={stage.step}
                className="rounded-2xl bg-white/5 border border-white/10 p-6"
              >
                <span className="text-xs font-black text-blue-300 tracking-widest">
                  STAGE {stage.step}
                </span>
                <h3 className="font-serif text-lg font-bold text-white mt-1.5 mb-2">
                  {stage.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {stage.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/login?role=trainer"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-[#0A66C2] text-white font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-600 transition-colors shadow-xl"
            >
              Apply to Join as a Corporate Trainer
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
