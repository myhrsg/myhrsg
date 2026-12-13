import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  GraduationCap,
  Layers,
  Linkedin,
  Loader2,
  MapPin,
  Plus,
  Search,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { api } from "../services/api.js";
import {
  DELIVERY_MODES,
  getBadgeMeta,
  TRAINER_POSITIONING,
  TRAINER_SPECIALIZATIONS,
} from "../config/trainerNetworkConfig.js";

export default function DashboardTrainerDirectory({
  mode = "corporate", // "corporate" | "trainer"
  defaultOrganizationName = "",
  defaultContactName = "",
  defaultContactEmail = "",
  isCorporateActive = true,
  onRequestSubmitted,
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trainers, setTrainers] = useState([]);
  const [cities, setCities] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [specializationFilter, setSpecializationFilter] = useState("all");
  const [deliveryModeFilter, setDeliveryModeFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");

  const [portfolioTrainer, setPortfolioTrainer] = useState(null);
  const [hireModal, setHireModal] = useState(null); // { trainer: obj | null }
  const [hireForm, setHireForm] = useState({
    title: "",
    specialization: TRAINER_SPECIALIZATIONS[0].title,
    organizationName: defaultOrganizationName || "",
    contactName: defaultContactName || "",
    contactEmail: defaultContactEmail || "",
    participantCount: "",
    deliveryMode: "Online",
    city: "",
    preferredDates: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setHireForm((prev) => ({
      ...prev,
      organizationName: prev.organizationName || defaultOrganizationName || "",
      contactName: prev.contactName || defaultContactName || "",
      contactEmail: prev.contactEmail || defaultContactEmail || "",
    }));
  }, [defaultOrganizationName, defaultContactName, defaultContactEmail]);

  useEffect(() => {
    const loadTrainers = async () => {
      try {
        setLoading(true);
        setError("");
        const data =
          mode === "corporate"
            ? await api.getCorporateTrainers()
            : await api.getDirectoryTrainers();
        setTrainers(data.trainers || []);
        setCities(data.cities || []);
      } catch (err) {
        setError(
          err?.response?.data?.error ||
            "Unable to load verified corporate trainers right now."
        );
      } finally {
        setLoading(false);
      }
    };
    loadTrainers();
  }, [mode]);

  const filteredTrainers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trainers.filter((t) => {
      if (
        specializationFilter !== "all" &&
        !(t.specializations || []).includes(specializationFilter)
      ) {
        return false;
      }
      if (
        deliveryModeFilter !== "all" &&
        !(t.deliveryModes || []).includes(deliveryModeFilter)
      ) {
        return false;
      }
      if (
        cityFilter !== "all" &&
        (t.city || "").toLowerCase() !== cityFilter.toLowerCase()
      ) {
        return false;
      }
      if (q) {
        const hay = [
          t.name,
          t.headline,
          t.designation,
          t.city,
          t.organizationOrIndependent,
          t.bio,
          ...(t.specializations || []),
          ...(t.industryExperience || []),
          ...(t.languages || []),
          ...(t.portfolioModules || []).map((m) => m.title),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    trainers,
    searchQuery,
    specializationFilter,
    deliveryModeFilter,
    cityFilter,
  ]);

  const canSubmitHire = mode !== "corporate" || isCorporateActive;

  const openHireModal = (trainer = null) => {
    setFeedback(null);
    setHireForm({
      title: "",
      specialization:
        trainer?.specializations?.[0] || TRAINER_SPECIALIZATIONS[0].title,
      organizationName: defaultOrganizationName || "",
      contactName: defaultContactName || "",
      contactEmail: defaultContactEmail || "",
      participantCount: "",
      deliveryMode: trainer?.deliveryModes?.[0] || "Online",
      city: trainer?.city || "",
      preferredDates: "",
      notes: "",
    });
    setHireModal({ trainer });
  };

  const handleHireSubmit = async (e) => {
    e.preventDefault();
    if (!hireModal) return;

    try {
      setSubmitting(true);
      setFeedback(null);

      const payload = {
        trainerId: hireModal.trainer?.id || hireModal.trainer?._id || null,
        trainerName: hireModal.trainer?.name || "",
        organizationName: hireForm.organizationName.trim(),
        contactName: hireForm.contactName.trim(),
        contactEmail: hireForm.contactEmail.trim(),
        title: hireForm.title.trim(),
        specialization: hireForm.specialization,
        participantCount: hireForm.participantCount
          ? Number(hireForm.participantCount)
          : null,
        deliveryMode: hireForm.deliveryMode,
        city: hireForm.city.trim(),
        preferredDates: hireForm.preferredDates.trim(),
        notes: hireForm.notes.trim(),
      };

      const res =
        mode === "corporate"
          ? await api.submitCorporateTrainerHireRequest(payload)
          : await api.submitTrainerDashboardHireRequest(payload);

      setHireModal(null);
      setFeedback({
        type: "success",
        text:
          res.message ||
          "Trainer inquiry submitted with status Submitted. The myHRSG team will coordinate next steps.",
      });
      if (onRequestSubmitted) onRequestSubmitted();
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.error ||
          "Could not submit your trainer request. Please check required fields.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSpecializationFilter("all");
    setDeliveryModeFilter("all");
    setCityFilter("all");
  };

  return (
    <div className="space-y-6">
      {/* Header & Primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-1">
            myHRSG TalentX Directory
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            Available Corporate Trainers
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Browse approved, active facilitators across specializations and submit curated training inquiries through myHRSG.
          </p>
        </div>

        <button
          type="button"
          disabled={!canSubmitHire}
          onClick={() => openHireModal(null)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
        >
          <Plus size={15} />
          Submit Custom Training Requirement
        </button>
      </div>

      {!canSubmitHire && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs sm:text-sm text-amber-900">
          <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <span>
            You can browse verified trainers below. Submitting hire inquiries becomes available once your organisation&apos;s membership status is Active.
          </span>
        </div>
      )}

      {feedback && !hireModal && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded-lg hover:bg-black/5"
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, skill, industry, or module..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A66C2]"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={specializationFilter}
            onChange={(e) => setSpecializationFilter(e.target.value)}
            aria-label="Filter by specialization"
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
          >
            <option value="all">All Specializations</option>
            {TRAINER_SPECIALIZATIONS.map((s) => (
              <option key={s.id} value={s.title}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={deliveryModeFilter}
            onChange={(e) => setDeliveryModeFilter(e.target.value)}
            aria-label="Filter by delivery mode"
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
          >
            <option value="all">All Modes</option>
            {DELIVERY_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            aria-label="Filter by city"
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
          >
            <option value="all">All Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-1 flex justify-end">
          {(searchQuery ||
            specializationFilter !== "all" ||
            deliveryModeFilter !== "all" ||
            cityFilter !== "all") && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-bold text-[#0A66C2] hover:underline"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Directory Grid */}
      {loading ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-12 text-center">
          <Loader2 size={28} className="animate-spin text-primary mx-auto" />
          <p className="text-xs text-slate-500 mt-3 font-medium">
            Loading verified trainers...
          </p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-sm text-rose-700">
          {error}
        </div>
      ) : filteredTrainers.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-12 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <GraduationCap size={24} />
          </div>
          <h2 className="font-serif text-lg font-bold text-slate-900 mt-4">
            {trainers.length === 0
              ? "Verified trainers will appear here soon"
              : "No trainers match your selected filters"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {trainers.length === 0
              ? "Approved trainers will be listed here once verified by myHRSG. Meanwhile, you can submit a custom training requirement."
              : "Try broadening your specialization, city, or delivery mode filters."}
          </p>
          {trainers.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 px-5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTrainers.map((t) => (
            <div
              key={t.id || t._id}
              className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4 hover:border-primary/40 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start gap-3.5">
                  <img
                    src={t.profilePicture}
                    alt={t.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                  />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-serif text-lg font-bold text-slate-900 truncate">
                      {t.name}
                    </h2>
                    <p className="text-xs font-semibold text-slate-600 line-clamp-1">
                      {t.headline || t.designation}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                      <MapPin size={12} className="text-[#0A66C2] shrink-0" />
                      <span>{t.city}</span>
                      <span className="text-slate-300">&bull;</span>
                      <span>
                        {t.trainingExperienceYears || t.totalExperienceYears || 0} yrs exp
                      </span>
                    </p>
                  </div>
                </div>

                {t.recognitionBadges?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {t.recognitionBadges.map((badgeId) => {
                      const meta = getBadgeMeta(badgeId);
                      return (
                        <span
                          key={badgeId}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.className}`}
                        >
                          <ShieldCheck size={10} />
                          {meta.label}
                        </span>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {(t.specializations || []).slice(0, 3).map((spec) => (
                    <span
                      key={spec}
                      className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium"
                    >
                      {spec}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {t.bio || t.designation}
                </p>

                <p className="text-[11px] text-slate-400 font-medium">
                  Modes: {(t.deliveryModes || []).join(" / ") || "Online"}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPortfolioTrainer(t)}
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  View Portfolio
                </button>
                <button
                  type="button"
                  disabled={!canSubmitHire}
                  onClick={() => openHireModal(t)}
                  className="px-3 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  Hire / Request
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Portfolio Modal (Zero commercialsNote / email / pincode exposed) */}
      {portfolioTrainer && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-2xl w-full p-6 sm:p-8 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={portfolioTrainer.profilePicture}
                  alt={portfolioTrainer.name}
                  className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                />
                <div>
                  <h2 className="font-serif text-2xl font-bold text-slate-900">
                    {portfolioTrainer.name}
                  </h2>
                  {portfolioTrainer.headline && (
                    <p className="text-xs font-bold text-[#0A66C2] mt-0.5">
                      {portfolioTrainer.headline}
                    </p>
                  )}
                  <p className="text-xs font-semibold text-slate-600 mt-0.5">
                    {portfolioTrainer.designation} &bull;{" "}
                    {portfolioTrainer.organizationOrIndependent}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                    <MapPin size={12} />
                    {portfolioTrainer.city}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPortfolioTrainer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {portfolioTrainer.recognitionBadges?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {portfolioTrainer.recognitionBadges.map((bId) => {
                  const meta = getBadgeMeta(bId);
                  return (
                    <span
                      key={bId}
                      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${meta.className}`}
                    >
                      <ShieldCheck size={12} />
                      {meta.label}
                    </span>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 rounded-2xl p-4 text-xs">
              <div>
                <span className="text-slate-400 block">Total Experience</span>
                <span className="font-bold text-slate-900">
                  {portfolioTrainer.totalExperienceYears ?? 0} Years
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Training Experience</span>
                <span className="font-bold text-slate-900">
                  {portfolioTrainer.trainingExperienceYears ?? 0} Years
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Delivery Modes</span>
                <span className="font-bold text-slate-900">
                  {(portfolioTrainer.deliveryModes || []).join(", ") || "Online"}
                </span>
              </div>
            </div>

            {portfolioTrainer.bio && (
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-1.5">
                  Facilitator Profile
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {portfolioTrainer.bio}
                </p>
              </div>
            )}

            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                Specializations
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(portfolioTrainer.specializations || []).map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1 rounded-xl bg-blue-50 text-[#0A66C2] text-xs font-semibold"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {portfolioTrainer.portfolioModules?.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Layers size={13} />
                  Structured Training Modules
                </h3>
                <div className="space-y-2.5">
                  {portfolioTrainer.portfolioModules.map((mod, idx) => (
                    <div
                      key={mod.id || idx}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs space-y-1"
                    >
                      <p className="font-bold text-slate-900 text-sm">
                        {mod.title}
                      </p>
                      {(mod.targetAudience || mod.duration) && (
                        <p className="text-[#0A66C2] font-semibold">
                          {mod.targetAudience}
                          {mod.targetAudience && mod.duration ? " • " : ""}
                          {mod.duration}
                        </p>
                      )}
                      {mod.methodology && (
                        <p className="text-slate-600">
                          <strong>Methodology:</strong> {mod.methodology}
                        </p>
                      )}
                      {mod.keyOutcomes && (
                        <p className="text-slate-600">
                          <strong>Outcomes:</strong> {mod.keyOutcomes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {portfolioTrainer.certifications?.length > 0 && (
                <div>
                  <h4 className="font-black uppercase tracking-wider text-slate-500 mb-1">
                    Certifications
                  </h4>
                  <p className="text-slate-700 font-medium">
                    {portfolioTrainer.certifications.join(", ")}
                  </p>
                </div>
              )}
              {portfolioTrainer.corporateClientsServed?.length > 0 && (
                <div>
                  <h4 className="font-black uppercase tracking-wider text-slate-500 mb-1">
                    Corporate Clients Served
                  </h4>
                  <p className="text-slate-700 font-medium">
                    {portfolioTrainer.corporateClientsServed.join(", ")}
                  </p>
                </div>
              )}
              {portfolioTrainer.speakingTopics?.length > 0 && (
                <div className="sm:col-span-2">
                  <h4 className="font-black uppercase tracking-wider text-slate-500 mb-1">
                    Speaking Topics
                  </h4>
                  <p className="text-slate-700 font-medium">
                    {portfolioTrainer.speakingTopics.join(" • ")}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <div className="flex flex-wrap gap-2">
                {portfolioTrainer.linkedinUrl && (
                  <a
                    href={portfolioTrainer.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
                  >
                    <Linkedin size={14} className="text-[#0A66C2]" />
                    LinkedIn Profile
                  </a>
                )}
                {canSubmitHire && (
                  <button
                    type="button"
                    onClick={() => {
                      const chosen = portfolioTrainer;
                      setPortfolioTrainer(null);
                      openHireModal(chosen);
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] cursor-pointer"
                  >
                    Hire / Request This Trainer
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setPortfolioTrainer(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
              >
                Close
              </button>
            </div>

            <p className="text-[11px] text-slate-400">
              {TRAINER_POSITIONING.accreditationDisclaimer} Commercial terms are facilitated confidentially via myHRSG.
            </p>
          </div>
        </div>
      )}

      {/* Hire / Request Trainer Modal */}
      {hireModal && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleHireSubmit}
            className="bg-white rounded-[2rem] border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#0A66C2]">
                  {hireModal.trainer
                    ? `Requesting: ${hireModal.trainer.name}`
                    : "Custom Training Requirement"}
                </span>
                <h3 className="font-serif text-xl font-bold text-slate-900 mt-0.5">
                  {hireModal.trainer
                    ? `Hire / Request ${hireModal.trainer.name}`
                    : "Submit Training Requirement"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Requests are logged with status Submitted; myHRSG coordinates availability &amp; commercials confidentially.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHireModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {feedback?.type === "error" && (
              <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {feedback.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Training Topic / Title *
                </label>
                <input
                  type="text"
                  required
                  value={hireForm.title}
                  onChange={(e) =>
                    setHireForm({ ...hireForm, title: e.target.value })
                  }
                  placeholder="e.g., Executive Presence & Stakeholder Management"
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Specialization
                </label>
                <select
                  value={hireForm.specialization}
                  onChange={(e) =>
                    setHireForm({ ...hireForm, specialization: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  {TRAINER_SPECIALIZATIONS.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Delivery Mode
                </label>
                <select
                  value={hireForm.deliveryMode}
                  onChange={(e) =>
                    setHireForm({ ...hireForm, deliveryMode: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  {DELIVERY_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Organization Name
                </label>
                <input
                  type="text"
                  value={hireForm.organizationName}
                  onChange={(e) =>
                    setHireForm({
                      ...hireForm,
                      organizationName: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Name
                </label>
                <input
                  type="text"
                  value={hireForm.contactName}
                  onChange={(e) =>
                    setHireForm({ ...hireForm, contactName: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Work Email
                </label>
                <input
                  type="email"
                  value={hireForm.contactEmail}
                  onChange={(e) =>
                    setHireForm({ ...hireForm, contactEmail: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Participant Count
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="30"
                  value={hireForm.participantCount}
                  onChange={(e) =>
                    setHireForm({
                      ...hireForm,
                      participantCount: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  City / Location
                </label>
                <input
                  type="text"
                  placeholder="Pune / Virtual"
                  value={hireForm.city}
                  onChange={(e) =>
                    setHireForm({ ...hireForm, city: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred Dates
                </label>
                <input
                  type="text"
                  placeholder="e.g., Feb 2027"
                  value={hireForm.preferredDates}
                  onChange={(e) =>
                    setHireForm({ ...hireForm, preferredDates: e.target.value })
                  }
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Notes &amp; Objectives
                </label>
                <textarea
                  rows={3}
                  value={hireForm.notes}
                  onChange={(e) =>
                    setHireForm({ ...hireForm, notes: e.target.value })
                  }
                  placeholder="Share target audience level, workshop goals, or logistics..."
                  className="w-full px-3.5 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setHireModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Send size={14} />
                )}
                {submitting ? "Submitting..." : "Submit Trainer Request"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
