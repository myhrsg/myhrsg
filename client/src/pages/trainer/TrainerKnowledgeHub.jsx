import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Cpu,
  FileText,
  Sparkles,
} from "lucide-react";
import { KNOWLEDGE_HUB_RESOURCES } from "../../config/trainerNetworkConfig.js";

const CATEGORIES = [
  "All",
  "Training Methodologies",
  "AI Tools for Trainers",
  "Session Design Templates",
  "Monthly Trainer Development Calendar",
];

const CATEGORY_ICONS = {
  "Training Methodologies": BookOpen,
  "AI Tools for Trainers": Cpu,
  "Session Design Templates": FileText,
  "Monthly Trainer Development Calendar": Calendar,
};

export default function TrainerKnowledgeHub() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredResources = useMemo(() => {
    if (selectedCategory === "All") return KNOWLEDGE_HUB_RESOURCES;
    return KNOWLEDGE_HUB_RESOURCES.filter(
      (r) => r.category === selectedCategory
    );
  }, [selectedCategory]);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-1">
          Capability &amp; Craft
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          Trainer Knowledge Hub
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Curated facilitation playbooks, AI productivity prompts, workshop canvases, and monthly trainer development sessions.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              selectedCategory === cat
                ? "bg-[#0A66C2] text-white border-[#0A66C2]"
                : "bg-white text-slate-600 border-slate-200 hover:border-primary/40"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Resource Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredResources.map((item) => {
          const Icon = CATEGORY_ICONS[item.category] || Sparkles;
          return (
            <div
              key={item.id}
              className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#0A66C2] text-[11px] font-bold">
                    <Icon size={12} />
                    {item.format}
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {item.duration}
                  </span>
                </div>

                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                  {item.category}
                </p>
                <h2 className="font-serif text-lg font-bold text-slate-900 leading-snug">
                  {item.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100">
                {item.linkTo ? (
                  <Link
                    to={item.linkTo}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A66C2] hover:underline"
                  >
                    {item.actionLabel}
                    <ArrowRight size={13} />
                  </Link>
                ) : (
                  <Link
                    to="/hr-certifications"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0A66C2]"
                  >
                    Explore myHRSG Knowledge Hub
                    <ArrowRight size={13} />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
