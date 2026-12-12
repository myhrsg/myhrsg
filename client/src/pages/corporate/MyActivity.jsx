import React, { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  FileText,
  Search,
  Send,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { api } from "../../services/api";
import {
  CORPORATE_REQUEST_TYPE_LABELS,
  CORPORATE_STATUS_META,
  ECOSYSTEM_PILLARS,
  getPillarConfig,
} from "../../config/corporateMembershipConfig";

const STATUS_OPTIONS = Object.entries(CORPORATE_STATUS_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

function formatDate(dateVal) {
  if (!dateVal) return "—";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  const meta = CORPORATE_STATUS_META[status] || {
    label: status || "Unknown",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

export default function MyActivity() {
  const { refreshDashboard } = useOutletContext();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requests, setRequests] = useState([]);
  const [activities, setActivities] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    submittedOrUnderReview: 0,
    confirmedOrUpcoming: 0,
    completed: 0,
    actionRequired: 0,
  });

  const [pillarFilter, setPillarFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [modalMode, setModalMode] = useState("view"); // "view" | "action"
  const [actionNotes, setActionNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  const loadActivity = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await api.getCorporateActivity();
      setRequests(data.requests || []);
      setActivities(data.activities || []);
      setCounts(
        data.counts || {
          total: 0,
          submittedOrUnderReview: 0,
          confirmedOrUpcoming: 0,
          completed: 0,
          actionRequired: 0,
        }
      );
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to load corporate activity."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadActivity();
  }, []);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      if (pillarFilter !== "all" && req.pillarId !== pillarFilter) return false;
      if (statusFilter !== "all" && req.status !== statusFilter) return false;
      if (q) {
        const pillarTitle = getPillarConfig(req.pillarId)?.title || "";
        const haystack = [
          req.title,
          req.category,
          req.notes,
          req.adminNotes,
          req.submittedBy?.name,
          pillarTitle,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [requests, pillarFilter, statusFilter, searchQuery]);

  const openModal = (req, mode = "view") => {
    setSelectedRequest(req);
    setModalMode(mode);
    setActionNotes("");
    setConfirmWithdraw(false);
    setFeedback(null);
  };

  const closeModal = () => {
    setSelectedRequest(null);
    setActionNotes("");
    setConfirmWithdraw(false);
  };

  const handleCompleteAction = async (e) => {
    e.preventDefault();
    if (!selectedRequest) return;
    if (!actionNotes.trim()) {
      setFeedback({ type: "error", text: "Please provide the requested details before submitting." });
      return;
    }

    try {
      setSubmitting(true);
      setFeedback(null);
      await api.updateCorporateRequest(selectedRequest.id, {
        notes: actionNotes.trim(),
      });
      await loadActivity();
      if (refreshDashboard) refreshDashboard();
      closeModal();
      setFeedback({
        type: "success",
        text: `"${selectedRequest.title}" updated and moved to Under review.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Could not submit your response.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async () => {
    if (!selectedRequest) return;
    try {
      setSubmitting(true);
      setFeedback(null);
      await api.updateCorporateRequest(selectedRequest.id, { action: "withdraw" });
      await loadActivity();
      if (refreshDashboard) refreshDashboard();
      const removedTitle = selectedRequest.title;
      closeModal();
      setFeedback({
        type: "success",
        text: `Request "${removedTitle}" has been withdrawn.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Could not withdraw request.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const clearFilters = () => {
    setPillarFilter("all");
    setStatusFilter("all");
    setSearchQuery("");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#0A66C2]">
            Organisation Tracker
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            My Benefits &amp; Activity
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track your organisation&apos;s registrations, nominations, TalentX requests, and benefit inquiries.
          </p>
        </div>

        <Link
          to="/corporate/opportunities"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A66C2] text-white text-sm font-medium hover:bg-[#08529b] transition-colors shrink-0"
        >
          <Compass className="w-4 h-4" />
          Explore Opportunities
        </Link>
      </div>

      {/* Feedback Banner */}
      {feedback && !selectedRequest && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 rounded-lg hover:bg-black/5"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Submitted / Under Review</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{counts.submittedOrUnderReview}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Confirmed / Upcoming</span>
            <Calendar className="w-4 h-4 text-[#0A66C2]" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{counts.confirmedOrUpcoming}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Completed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-bold text-slate-900 mt-2">{counts.completed}</p>
        </div>

        <div
          className={`rounded-2xl border p-4 shadow-sm ${
            counts.actionRequired > 0
              ? "bg-rose-50/70 border-rose-200"
              : "bg-white border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-medium ${
                counts.actionRequired > 0 ? "text-rose-700" : "text-slate-500"
              }`}
            >
              Action Required
            </span>
            <AlertCircle
              className={`w-4 h-4 ${
                counts.actionRequired > 0 ? "text-rose-600" : "text-slate-400"
              }`}
            />
          </div>
          <p
            className={`text-2xl font-bold mt-2 ${
              counts.actionRequired > 0 ? "text-rose-800" : "text-slate-900"
            }`}
          >
            {counts.actionRequired}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by activity, category, or representative..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/20 focus:border-[#0A66C2]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={pillarFilter}
              onChange={(e) => setPillarFilter(e.target.value)}
              aria-label="Filter by pillar"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/20 focus:border-[#0A66C2]"
            >
              <option value="all">All Pillars</option>
              {ECOSYSTEM_PILLARS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/20 focus:border-[#0A66C2]"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-end">
            {(pillarFilter !== "all" || statusFilter !== "all" || searchQuery) && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-[#0A66C2] hover:underline whitespace-nowrap"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-10 text-center">
          <div className="w-8 h-8 border-2 border-[#0A66C2] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-500 mt-3">Loading organisation activity...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-sm text-rose-700">
          {error}
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-10 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#0A66C2] flex items-center justify-center mx-auto">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-lg font-bold text-slate-900 mt-4">
            {requests.length === 0
              ? "No corporate requests or registrations yet"
              : "No matching activities found"}
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto mt-1.5">
            {requests.length === 0
              ? "Explore included corporate benefits, roundtables, speaker nominations, and TalentX services to get started."
              : "Try adjusting your search or filter criteria to see all organisation submissions."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {requests.length > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}
            <Link
              to="/corporate/opportunities"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A66C2] text-white text-sm font-medium hover:bg-[#08529b] transition-colors"
            >
              Browse Opportunities
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Activity / Benefit</th>
                  <th className="py-3.5 px-4">Pillar</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Submitted By</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Next Step</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRequests.map((req) => {
                  const pillar = getPillarConfig(req.pillarId);
                  const typeLabel =
                    CORPORATE_REQUEST_TYPE_LABELS[req.requestType] || req.category || "Request";
                  return (
                    <tr key={req.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-6">
                        <p className="font-semibold text-slate-900">{req.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{typeLabel}</p>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                          {pillar?.title || req.pillarId}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                        {req.scheduledDate ? (
                          <div>
                            <span className="text-slate-900 font-medium">
                              {formatDate(req.scheduledDate)}
                            </span>
                            <span className="block text-[11px] text-slate-400">Scheduled</span>
                          </div>
                        ) : (
                          <div>
                            <span>{formatDate(req.createdAt)}</span>
                            <span className="block text-[11px] text-slate-400">Submitted</span>
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 text-slate-700">
                        {req.submittedBy?.name || "Member"}
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        {req.status === "action_required" ? (
                          <button
                            type="button"
                            onClick={() => openModal(req, "action")}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 transition-colors"
                          >
                            Complete Required Action
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openModal(req, "view")}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors"
                          >
                            View Details
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-slate-100">
            {filteredRequests.map((req) => {
              const pillar = getPillarConfig(req.pillarId);
              const typeLabel =
                CORPORATE_REQUEST_TYPE_LABELS[req.requestType] || req.category || "Request";
              return (
                <div key={req.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900 text-sm">{req.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {pillar?.title || req.pillarId} &bull; {typeLabel}
                      </p>
                    </div>
                    <StatusBadge status={req.status} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>
                      {req.scheduledDate
                        ? `Scheduled: ${formatDate(req.scheduledDate)}`
                        : `Submitted: ${formatDate(req.createdAt)}`}
                    </span>
                    <span>By {req.submittedBy?.name || "Member"}</span>
                  </div>
                  <div className="pt-1">
                    {req.status === "action_required" ? (
                      <button
                        type="button"
                        onClick={() => openModal(req, "action")}
                        className="w-full py-2 rounded-xl bg-rose-600 text-white text-xs font-medium hover:bg-rose-700"
                      >
                        Complete Required Action
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openModal(req, "view")}
                        className="w-full py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50"
                      >
                        View Details
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Organisation Audit Log */}
      {!loading && activities.length > 0 && (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-lg font-bold text-slate-900">
              Recent Organisation Events
            </h2>
            <span className="text-xs text-slate-500">Latest updates</span>
          </div>
          <div className="space-y-3">
            {activities.slice(0, 6).map((act) => (
              <div
                key={act._id || act.id}
                className="flex items-start justify-between gap-3 py-2.5 border-b border-slate-100 last:border-0"
              >
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-0.5">
                    <UserCheck className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{act.title}</p>
                    {act.description && (
                      <p className="text-xs text-slate-500 mt-0.5">{act.description}</p>
                    )}
                  </div>
                </div>
                <span className="text-xs text-slate-400 whitespace-nowrap">
                  {formatDate(act.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Details / Action Required Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <StatusBadge status={selectedRequest.status} />
                <h2 className="font-serif text-xl font-bold text-slate-900 mt-2">
                  {selectedRequest.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {getPillarConfig(selectedRequest.pillarId)?.title || selectedRequest.pillarId} &bull;{" "}
                  {CORPORATE_REQUEST_TYPE_LABELS[selectedRequest.requestType] ||
                    selectedRequest.category ||
                    "Request"}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedback && (
              <div
                className={`px-3.5 py-2.5 rounded-xl border text-xs ${
                  feedback.type === "error"
                    ? "bg-rose-50 border-rose-200 text-rose-700"
                    : "bg-emerald-50 border-emerald-200 text-emerald-700"
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 bg-slate-50 rounded-xl p-3.5 text-xs">
              <div>
                <span className="text-slate-400 block">Submitted On</span>
                <span className="font-medium text-slate-800">
                  {formatDate(selectedRequest.createdAt)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Submitted By</span>
                <span className="font-medium text-slate-800">
                  {selectedRequest.submittedBy?.name || "Organisation Member"}
                </span>
              </div>
              {selectedRequest.scheduledDate && (
                <div>
                  <span className="text-slate-400 block">Scheduled Date</span>
                  <span className="font-medium text-slate-800">
                    {formatDate(selectedRequest.scheduledDate)}
                  </span>
                </div>
              )}
              {selectedRequest.locationOrFormat && (
                <div>
                  <span className="text-slate-400 block">Format / Location</span>
                  <span className="font-medium text-slate-800">
                    {selectedRequest.locationOrFormat}
                  </span>
                </div>
              )}
            </div>

            {selectedRequest.notes && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" />
                  Submission Notes
                </h3>
                <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3 whitespace-pre-line">
                  {selectedRequest.notes}
                </p>
              </div>
            )}

            {selectedRequest.adminNotes && (
              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0A66C2] mb-1">
                  myHRSG Team Update
                </h3>
                <p className="text-sm text-slate-700 whitespace-pre-line">
                  {selectedRequest.adminNotes}
                </p>
              </div>
            )}

            {modalMode === "action" && selectedRequest.status === "action_required" ? (
              <form onSubmit={handleCompleteAction} className="space-y-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Provide Requested Information
                  </label>
                  <textarea
                    rows={4}
                    value={actionNotes}
                    onChange={(e) => setActionNotes(e.target.value)}
                    placeholder="Enter the requested participant details, confirmation, or additional notes..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/20 focus:border-[#0A66C2]"
                    required
                  />
                </div>
                <div className="flex justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A66C2] text-white text-sm font-medium hover:bg-[#08529b] disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? "Submitting..." : "Submit Update"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                {selectedRequest.status === "submitted" ? (
                  confirmWithdraw ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-rose-700 font-medium">Confirm withdraw?</span>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleWithdraw}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 disabled:opacity-60"
                      >
                        {submitting ? "Withdrawing..." : "Yes, Withdraw"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmWithdraw(false)}
                        className="px-2.5 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-100"
                      >
                        Keep
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmWithdraw(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:text-rose-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Withdraw Request
                    </button>
                  )
                ) : selectedRequest.status === "action_required" ? (
                  <button
                    type="button"
                    onClick={() => setModalMode("action")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-medium hover:bg-rose-700"
                  >
                    Complete Required Action
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">Status is managed by myHRSG</span>
                )}

                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-medium hover:bg-slate-200 ml-auto"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
