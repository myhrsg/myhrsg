import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  AlertCircle,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  MapPin,
  Search,
  Send,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import { api } from "../../services/api.js";
import {
  ASSIGNMENT_APPLICATION_STATUS_META,
  DELIVERY_MODES,
  REQUIREMENT_STATUS_META,
  TRAINER_SPECIALIZATIONS,
} from "../../config/trainerNetworkConfig.js";

function formatDate(val) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TrainerOpportunities() {
  const {
    trainer,
    setOpportunitiesCount,
    setApplicationsCount,
  } = useOutletContext();

  const [activeTab, setActiveTab] = useState("open"); // "open" | "applications"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [opportunities, setOpportunities] = useState([]);
  const [applications, setApplications] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [specFilter, setSpecFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");

  const [applyModal, setApplyModal] = useState(null);
  const [applyForm, setApplyForm] = useState({
    proposedApproach: "",
    availability: "",
    proposedCommercials: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [oppRes, appRes] = await Promise.all([
        api.getOpenTrainerOpportunities(),
        api.getMyAssignmentApplications(),
      ]);
      const opps = oppRes.opportunities || [];
      const apps = appRes.applications || [];
      setOpportunities(opps);
      setApplications(apps);
      if (setOpportunitiesCount) setOpportunitiesCount(opps.length);
      if (setApplicationsCount) setApplicationsCount(apps.length);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          "Unable to load corporate training opportunities right now."
      );
    } finally {
      setLoading(false);
    }
  }, [setOpportunitiesCount, setApplicationsCount]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredOpportunities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return opportunities.filter((opp) => {
      if (specFilter !== "all" && opp.specialization !== specFilter) return false;
      if (modeFilter !== "all" && opp.deliveryMode !== modeFilter) return false;
      if (q) {
        const hay = [
          opp.title,
          opp.organizationName,
          opp.specialization,
          opp.city,
          opp.targetAudience,
          opp.description,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [opportunities, searchQuery, specFilter, modeFilter]);

  const isApproved = trainer?.approvalStatus === "approved";

  const openApplyModal = (opp) => {
    setApplyModal(opp);
    setApplyForm({
      proposedApproach: "",
      availability: "",
      proposedCommercials: "",
    });
    setFeedback(null);
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!applyModal) return;

    try {
      setSubmitting(true);
      setFeedback(null);
      const res = await api.applyToTrainerOpportunity(applyModal.id, applyForm);
      setApplyModal(null);
      await loadData();
      setFeedback({
        type: "success",
        text:
          res.message ||
          "Application submitted! The review team will review your proposal.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.error ||
          "Failed to submit application. Please check required fields.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-1">
            Curated Mandates
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            Training Opportunities &amp; Applications
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Curated corporate training requirements vetted by myHRSG. All engagements are subject to corporate review and shortlisting.
          </p>
        </div>
      </div>

      {!isApproved && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs sm:text-sm text-amber-900">
          <ShieldAlert size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Admin Verification Required Before Applying</p>
            <p className="mt-0.5 text-amber-800">
              You can browse open requirements now. Once an administrator approves your trainer profile, you can submit tailored proposals directly.
            </p>
          </div>
        </div>
      )}

      {feedback && !applyModal && (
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
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("open")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "open"
              ? "bg-[#0A66C2] text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Briefcase size={14} />
          Open Corporate Requirements ({opportunities.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("applications")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "applications"
              ? "bg-[#0A66C2] text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <ClipboardList size={14} />
          My Applications ({applications.length})
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-10 text-center">
          <Loader2 size={28} className="animate-spin text-primary mx-auto" />
          <p className="text-xs text-slate-500 mt-3">
            Loading training opportunities...
          </p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-sm text-rose-700">
          {error}
        </div>
      ) : activeTab === "open" ? (
        <div className="space-y-4">
          {/* Filters */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topic, city, audience, or organization..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A66C2]"
              />
            </div>

            <div className="md:col-span-4">
              <select
                value={specFilter}
                onChange={(e) => setSpecFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                <option value="all">All Specializations</option>
                {TRAINER_SPECIALIZATIONS.map((s) => (
                  <option key={s.id} value={s.title}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={modeFilter}
                onChange={(e) => setModeFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white"
              >
                <option value="all">All Delivery Modes</option>
                {DELIVERY_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredOpportunities.length === 0 ? (
            <div className="bg-white rounded-[2rem] border border-slate-200 p-10 text-center shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <Briefcase size={22} />
              </div>
              <h2 className="font-serif text-lg font-bold text-slate-900 mt-4">
                {opportunities.length === 0
                  ? "No open corporate training requirements right now"
                  : "No opportunities match your filters"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                {opportunities.length === 0
                  ? "Matching requirements will appear here once vetted and published by the myHRSG review team."
                  : "Adjust your specialization or delivery mode filter to see all open mandates."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredOpportunities.map((opp) => {
                const appStatusMeta = opp.applicationStatus
                  ? ASSIGNMENT_APPLICATION_STATUS_META[opp.applicationStatus]
                  : null;
                return (
                  <div
                    key={opp.id}
                    className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#0A66C2] text-[11px] font-bold">
                          {opp.specialization}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                          {opp.deliveryMode}
                        </span>
                      </div>

                      <div>
                        <h2 className="font-serif text-lg font-bold text-slate-900 leading-snug">
                          {opp.title}
                        </h2>
                        <p className="text-xs font-semibold text-slate-500 mt-0.5">
                          Client: {opp.organizationName}
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {opp.description}
                      </p>

                      <div className="flex flex-wrap gap-3 text-xs text-slate-500 pt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} className="text-[#0A66C2]" />
                          {opp.city}
                        </span>
                        {opp.participantCount && (
                          <span className="inline-flex items-center gap-1">
                            <Users size={13} className="text-[#0A66C2]" />
                            {opp.participantCount} participants
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={13} className="text-[#0A66C2]" />
                          {opp.preferredDates}
                        </span>
                      </div>
                      {opp.targetAudience && (
                        <p className="text-xs text-slate-500">
                          <strong>Target Audience:</strong> {opp.targetAudience}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      {opp.hasApplied ? (
                        <span
                          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border ${
                            appStatusMeta?.className ||
                            "bg-slate-100 text-slate-700 border-slate-200"
                          }`}
                        >
                          <CheckCircle2 size={14} />
                          Application {appStatusMeta?.label || opp.applicationStatus}
                        </span>
                      ) : isApproved ? (
                        <button
                          type="button"
                          onClick={() => openApplyModal(opp)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] transition-colors cursor-pointer"
                        >
                          Express Interest / Apply
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-100 text-slate-400 text-xs font-bold cursor-not-allowed"
                        >
                          Verification Required to Apply
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-10 text-center shadow-sm">
          <Clock size={28} className="text-slate-300 mx-auto mb-3" />
          <h2 className="font-serif text-lg font-bold text-slate-900">
            No assignment applications submitted yet
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-4">
            Browse Open Corporate Requirements to express interest in matching mandates.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab("open")}
            className="px-5 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold"
          >
            View Open Requirements
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-black uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Requirement &amp; Client</th>
                  <th className="py-3.5 px-4">Location / Mode</th>
                  <th className="py-3.5 px-4">Submitted</th>
                  <th className="py-3.5 px-4">Application Status</th>
                  <th className="py-3.5 px-6">Admin Feedback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {applications.map((app) => {
                  const statusMeta =
                    ASSIGNMENT_APPLICATION_STATUS_META[app.status] || {
                      label: app.status,
                      className: "bg-slate-100 text-slate-700 border-slate-200",
                    };
                  const reqMeta =
                    REQUIREMENT_STATUS_META[app.requirementStatus] || null;

                  return (
                    <tr key={app.id} className="hover:bg-slate-50/60">
                      <td className="py-4 px-6">
                        <p className="font-bold text-slate-900">
                          {app.requirementTitle}
                        </p>
                        <p className="text-xs text-slate-500">
                          {app.organizationName} &bull; {app.specialization}
                          {reqMeta ? ` (${reqMeta.label})` : ""}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-600">
                        {app.city || "Flexible"} &bull; {app.deliveryMode}
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(app.createdAt)}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-600">
                        {app.adminNotes || "Awaiting shortlisting update"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Express Interest Modal */}
      {applyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleApply}
            className="bg-white rounded-[2rem] border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0A66C2]">
                  {applyModal.specialization} &bull; {applyModal.deliveryMode}
                </p>
                <h3 className="font-serif text-xl font-bold text-slate-900 mt-0.5">
                  {applyModal.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Client: {applyModal.organizationName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApplyModal(null)}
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

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Proposed Facilitation Approach *
              </label>
              <textarea
                rows={4}
                required
                value={applyForm.proposedApproach}
                onChange={(e) =>
                  setApplyForm({
                    ...applyForm,
                    proposedApproach: e.target.value,
                  })
                }
                placeholder="Outline your workshop design, relevant client experience, and key learning outcomes..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Availability *
              </label>
              <input
                type="text"
                required
                value={applyForm.availability}
                onChange={(e) =>
                  setApplyForm({ ...applyForm, availability: e.target.value })
                }
                placeholder="e.g., Available weekdays in Jan–Feb 2027"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Proposed Commercial Quote (Optional — Confidential)
              </label>
              <input
                type="text"
                value={applyForm.proposedCommercials}
                onChange={(e) =>
                  setApplyForm({
                    ...applyForm,
                    proposedCommercials: e.target.value,
                  })
                }
                placeholder="Shared confidentially with myHRSG admins & client"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setApplyModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-60"
              >
                <Send size={14} />
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
