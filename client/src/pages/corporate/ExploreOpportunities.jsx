import React, { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  Lock,
  MapPin,
  Search,
  Send,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { api } from "../../services/api";
import {
  CORPORATE_INITIATIVES,
  CORPORATE_STATUS_META,
  ECOSYSTEM_PILLARS,
  LAUNCH_STATUS_META,
  getPillarConfig,
  getTierConfig,
} from "../../config/corporateMembershipConfig";

const ACTION_LABELS = {
  register: "Register",
  nominate: "Submit Nomination",
  request_info: "Request Connect",
};

function mapActionToRequestType(opp) {
  if (!opp) return "benefit_request";
  if (opp.actionType === "register") return "registration";
  if (opp.actionType === "nominate") return "nomination";
  const cat = (opp.category || "").toLowerCase();
  if (cat.includes("talentx") || cat.includes("trainer") || opp.pillarId === "talent") {
    return "trainer_request";
  }
  if (cat.includes("showcase")) return "showcase";
  return "benefit_request";
}

function formatDate(dateVal) {
  if (!dateVal) return null;
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }) {
  const meta = CORPORATE_STATUS_META[status] || {
    label: status || "Available",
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

export default function ExploreOpportunities() {
  const { user, organisation, tierConfig, refreshDashboard } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialPillar = searchParams.get("pillar");
  const validInitialPillar = ECOSYSTEM_PILLARS.some((p) => p.id === initialPillar)
    ? initialPillar
    : "all";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [opportunities, setOpportunities] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [pillarFilter, setPillarFilter] = useState(validInitialPillar);
  const [eligibilityFilter, setEligibilityFilter] = useState("all"); // "all" | "included" | "upgrade"
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpp, setModalOpp] = useState(null);
  const [requestNotes, setRequestNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [bannerFeedback, setBannerFeedback] = useState(null);

  useEffect(() => {
    const paramPillar = searchParams.get("pillar");
    if (paramPillar && ECOSYSTEM_PILLARS.some((p) => p.id === paramPillar)) {
      setPillarFilter(paramPillar);
    }
  }, [searchParams]);

  const loadOpportunities = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await api.getCorporateOpportunities();
      setOpportunities(data.opportunities || []);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to load corporate opportunities."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOpportunities();
  }, []);

  const handlePillarChange = (value) => {
    setPillarFilter(value);
    const next = new URLSearchParams(searchParams);
    if (value === "all") {
      next.delete("pillar");
    } else {
      next.set("pillar", value);
    }
    setSearchParams(next, { replace: true });
  };

  const filteredOpportunities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return opportunities.filter((opp) => {
      if (pillarFilter !== "all" && opp.pillarId !== pillarFilter) return false;
      if (eligibilityFilter === "included" && !opp.isEligible) return false;
      if (eligibilityFilter === "upgrade" && opp.isEligible) return false;
      if (statusFilter !== "all" && opp.status !== statusFilter) return false;
      if (q) {
        const pillarTitle = getPillarConfig(opp.pillarId)?.title || "";
        const haystack = [opp.title, opp.category, opp.summary, opp.description, pillarTitle]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [opportunities, pillarFilter, eligibilityFilter, statusFilter, searchQuery]);

  const isMembershipActive = organisation?.membershipStatus === "active";

  const openSubmitModal = (opp) => {
    setModalOpp(opp);
    setRequestNotes("");
    setSubmitError("");
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!modalOpp) return;

    try {
      setSubmitting(true);
      setSubmitError("");
      const payload = {
        opportunityId: modalOpp.id,
        title: modalOpp.title,
        pillarId: modalOpp.pillarId,
        requestType: mapActionToRequestType(modalOpp),
        notes: requestNotes.trim(),
      };
      const res = await api.createCorporateRequest(payload);

      setOpportunities((prev) =>
        prev.map((item) =>
          item.id === modalOpp.id
            ? {
                ...item,
                existingRequestStatus: res.request?.status || "submitted",
                existingRequestId: res.request?.id || item.existingRequestId,
              }
            : item
        )
      );

      if (refreshDashboard) refreshDashboard();
      const submittedTitle = modalOpp.title;
      setModalOpp(null);
      setBannerFeedback({
        type: "success",
        text: `Your request for "${submittedTitle}" has been recorded with status Submitted.`,
      });
    } catch (err) {
      setSubmitError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Unable to submit request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetFilters = () => {
    handlePillarChange("all");
    setEligibilityFilter("all");
    setStatusFilter("all");
    setSearchQuery("");
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#0A66C2]">
            Corporate Member Catalogue
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Explore Opportunities
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Discover ongoing {tierConfig?.name || "Corporate"} benefits, upcoming events, speaker nominations, and TalentX connections.
          </p>
        </div>

        <Link
          to="/corporate/activity"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors shrink-0"
        >
          View My Activity
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Membership Status Notice if inactive */}
      {!isMembershipActive && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-900">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">
              Corporate membership status: {organisation?.membershipStatus || "Pending"}
            </p>
            <p className="text-xs text-amber-800 mt-0.5">
              You can browse all opportunities now. Submissions become available once your organisation&apos;s membership is marked Active.
            </p>
          </div>
        </div>
      )}

      {/* Confirmation Banner */}
      {bannerFeedback && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border bg-emerald-50 border-emerald-200 text-emerald-800 text-sm">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{bannerFeedback.text}</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/corporate/activity"
              className="text-xs font-semibold underline underline-offset-2 hover:text-emerald-950"
            >
              View in My Activity
            </Link>
            <button
              type="button"
              onClick={() => setBannerFeedback(null)}
              className="p-1 rounded-lg hover:bg-black/5"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Filter Controls */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search benefits, roundtables, TalentX..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/20 focus:border-[#0A66C2]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={pillarFilter}
              onChange={(e) => handlePillarChange(e.target.value)}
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
              value={eligibilityFilter}
              onChange={(e) => setEligibilityFilter(e.target.value)}
              aria-label="Filter by membership eligibility"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/20 focus:border-[#0A66C2]"
            >
              <option value="all">All Opportunities</option>
              <option value="included">Included in My Tier</option>
              <option value="upgrade">Upgrade Required</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/20 focus:border-[#0A66C2]"
            >
              <option value="all">All Statuses</option>
              <option value="available">Available</option>
              <option value="registration_open">Registration open</option>
              <option value="upcoming">Upcoming</option>
              <option value="not_currently_available">Not currently available</option>
            </select>
          </div>
        </div>
      </div>

      {/* Opportunities Grid */}
      {loading ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-10 text-center">
          <div className="w-8 h-8 border-2 border-[#0A66C2] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-500 mt-3">Loading opportunities...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-sm text-rose-700">
          {error}
        </div>
      ) : filteredOpportunities.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-10 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Compass className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-lg font-bold text-slate-900 mt-4">
            No opportunities match your filters
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Reset filters to view all included benefits and upcoming ecosystem activities.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 rounded-xl bg-[#0A66C2] text-white text-sm font-medium hover:bg-[#08529b]"
          >
            Show All Opportunities
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOpportunities.map((opp) => {
            const pillar = getPillarConfig(opp.pillarId);
            const formattedDate = formatDate(opp.eventDate);
            const existingLabel = opp.existingRequestStatus
              ? CORPORATE_STATUS_META[opp.existingRequestStatus]?.label ||
                opp.existingRequestStatus
              : null;
            const eligibleTierNames = (opp.eligibleTiers || [])
              .map((t) => getTierConfig(t)?.name)
              .filter(Boolean)
              .join(", ");

            const isActionableStatus =
              opp.status === "available" || opp.status === "registration_open";
            const canSubmit =
              isMembershipActive &&
              opp.isEligible &&
              !opp.existingRequestStatus &&
              isActionableStatus &&
              opp.actionType !== "view_only";

            return (
              <div
                key={opp.id}
                className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between hover:border-[#0A66C2]/40 transition-colors"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                      {pillar?.title || opp.pillarId}
                    </span>
                    <StatusBadge status={opp.status} />
                  </div>

                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0A66C2] mb-1">
                    {opp.category}
                  </p>
                  <h2 className="font-serif text-lg font-bold text-slate-900 leading-snug">
                    {opp.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {opp.summary || opp.description}
                  </p>

                  {(formattedDate || opp.locationOrFormat) && (
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      {formattedDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {formattedDate}
                        </span>
                      )}
                      {opp.locationOrFormat && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {opp.locationOrFormat}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-5 mt-5 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Eligibility</span>
                    {opp.isEligible ? (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Included in {tierConfig?.name}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                        <Lock className="w-3.5 h-3.5" />
                        {eligibleTierNames || "Higher Tier"}
                      </span>
                    )}
                  </div>

                  {opp.existingRequestStatus ? (
                    <Link
                      to="/corporate/activity"
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold hover:bg-slate-200 transition-colors"
                    >
                      Already Submitted ({existingLabel})
                    </Link>
                  ) : !opp.isEligible ? (
                    <Link
                      to="/corporate/membership"
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0A66C2] text-[#0A66C2] text-xs font-semibold hover:bg-blue-50 transition-colors"
                    >
                      Upgrade Tier to Unlock
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : opp.status === "not_currently_available" ? (
                    <button
                      type="button"
                      disabled
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-100 text-slate-400 text-xs font-semibold cursor-not-allowed"
                    >
                      Not currently available
                    </button>
                  ) : opp.status === "upcoming" || opp.actionType === "view_only" ? (
                    <button
                      type="button"
                      disabled
                      className="w-full px-4 py-2.5 rounded-xl bg-indigo-50 text-indigo-600 text-xs font-semibold cursor-not-allowed"
                    >
                      Upcoming — Planned Release
                    </button>
                  ) : canSubmit ? (
                    <button
                      type="button"
                      onClick={() => openSubmitModal(opp)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-semibold hover:bg-[#08529b] transition-colors"
                    >
                      {ACTION_LABELS[opp.actionType] || "Submit Request"}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-100 text-slate-500 text-xs font-semibold cursor-not-allowed"
                    >
                      Active Membership Required
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Featured Differentiating Concepts Section */}
      <section className="bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0A66C2]">
              <Sparkles className="w-3.5 h-3.5" />
              Flagship Ecosystem Initiatives
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              Differentiating Programmes
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Upcoming and planned signature initiatives designed for the myHRSG corporate community.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CORPORATE_INITIATIVES.map((initiative) => {
            const statusMeta =
              LAUNCH_STATUS_META[initiative.launchStatus] || LAUNCH_STATUS_META.planned;
            const pillar = getPillarConfig(initiative.pillarId);
            const isAvailable = initiative.launchStatus === "available";

            return (
              <div
                key={initiative.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {pillar?.title || initiative.pillarId}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusMeta.className}`}
                    >
                      {statusMeta.label}
                    </span>
                  </div>
                  <h3 className="font-serif text-base font-bold text-slate-900">
                    {initiative.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {initiative.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/70">
                  {isAvailable ? (
                    <span className="text-xs font-semibold text-emerald-700">
                      Available — See open opportunities above
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-slate-500">
                      {statusMeta.label} — Registration opens upon launch
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Submission Drawer / Modal */}
      {modalOpp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <StatusBadge status={modalOpp.status} />
                <h2 className="font-serif text-xl font-bold text-slate-900 mt-2">
                  {modalOpp.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {getPillarConfig(modalOpp.pillarId)?.title || modalOpp.pillarId} &bull;{" "}
                  {modalOpp.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpp(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitError && (
              <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {submitError}
              </div>
            )}

            {/* Pre-filled Organisation & Representative Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 rounded-xl p-3.5 text-xs border border-slate-100">
              <div className="flex items-start gap-2">
                <Building2 className="w-4 h-4 text-[#0A66C2] shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block">Organisation</span>
                  <span className="font-semibold text-slate-800">{organisation?.name}</span>
                  <span className="block text-[11px] text-slate-500">{tierConfig?.name}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <User className="w-4 h-4 text-[#0A66C2] shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 block">Submitted By</span>
                  <span className="font-semibold text-slate-800">{user?.name}</span>
                  <span className="block text-[11px] text-slate-500">{user?.email}</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Submission Details / Notes
                </label>
                <textarea
                  rows={4}
                  value={requestNotes}
                  onChange={(e) => setRequestNotes(e.target.value)}
                  placeholder="Share participant or nominee details, preferred dates, training goals, or context for the myHRSG team..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/20 focus:border-[#0A66C2]"
                />
              </div>

              <div className="rounded-xl bg-blue-50/70 border border-blue-100 px-3.5 py-2.5 text-xs text-slate-600">
                Your submission will be saved with status{" "}
                <strong className="text-[#0A66C2]">Submitted</strong>. The myHRSG team will review your request and share confirmation updates in My Benefits &amp; Activity.
              </div>

              <div className="flex justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpp(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0A66C2] text-white text-sm font-medium hover:bg-[#08529b] disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  {submitting
                    ? "Submitting..."
                    : ACTION_LABELS[modalOpp.actionType] || "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
