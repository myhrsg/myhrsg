import React from "react";
import { Link, useOutletContext } from "react-router-dom";
import { ArrowRight, CheckCircle2, GraduationCap, ShieldCheck } from "lucide-react";
import {
  TRAINER_BENEFIT_PILLARS,
  TRAINER_POSITIONING,
} from "../../config/trainerNetworkConfig.js";

export default function CorporateBecomeTrainer() {
  const { user } = useOutletContext();

  let hasExistingTrainer = false;
  try {
    const raw = localStorage.getItem("user");
    if (raw) {
      const parsed = JSON.parse(raw);
      hasExistingTrainer = Boolean(parsed?.trainerProfile?.id);
    }
  } catch {
    // ignore storage errors
  }

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-[2rem] border border-slate-200 p-7 sm:p-10 shadow-sm space-y-5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-blue-50 text-[#0A66C2] border border-blue-100">
          <GraduationCap size={13} />
          Corporate Trainers Network
        </span>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900">
          Become a Trainer on myHRSG
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
          Represent your expertise inside the verified myHRSG Corporate Trainers directory. Your existing myHRSG name (<strong>{user?.name}</strong>) and email (<strong>{user?.email}</strong>) will be pre-filled automatically in the onboarding application.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to={hasExistingTrainer ? "/trainer/dashboard" : "/trainer/onboarding"}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0A66C2] text-white text-xs font-black uppercase tracking-wider hover:bg-[#08529b] transition-colors shadow-md shadow-blue-900/10"
          >
            <ShieldCheck size={16} />
            {hasExistingTrainer
              ? "Open Trainer Dashboard"
              : "Apply to Join Trainers Network"}
            <ArrowRight size={15} />
          </Link>
        </div>

        <p className="text-xs text-slate-500 pt-1">
          {TRAINER_POSITIONING.pricingPhaseNote}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {TRAINER_BENEFIT_PILLARS.map((pillar) => (
          <div
            key={pillar.id}
            className="bg-white rounded-[1.75rem] border border-slate-200 p-6 shadow-sm space-y-2"
          >
            <div className="flex items-center gap-2 text-[#0A66C2]">
              <CheckCircle2 size={17} />
              <h2 className="font-sans font-black text-base text-slate-900">
                {pillar.title}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {pillar.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
