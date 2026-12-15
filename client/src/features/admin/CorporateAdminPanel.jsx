import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Compass,
  Edit2,
  Eye,
  FileCheck2,
  Globe,
  Inbox,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { api } from "../../services/api.js";
import {
  CORPORATE_REQUEST_TYPE_LABELS,
  CORPORATE_STATUS_META,
  ECOSYSTEM_PILLARS,
  getPillarConfig,
  getTierConfig,
} from "../../config/corporateMembershipConfig.js";

const SUB_TABS = [
  { id: "inquiries", label: "Inquiries & Onboarding", icon: Inbox },
  { id: "organisations", label: "Organisations & Profiles", icon: Building2 },
  { id: "requests", label: "Member Requests", icon: ClipboardList },
  { id: "opportunities", label: "Opportunities Manager", icon: Compass },
];

const INQUIRY_STATUS_STYLES = {
  new: "bg-blue-50 text-[#0A66C2] border-blue-200",
  contacted: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  onboarded: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-rose-50 text-rose-700 border-rose-200",
  archived: "bg-slate-100 text-slate-600 border-slate-200",
};

const PROFILE_STATUS_STYLES = {
  draft: "bg-slate-100 text-slate-700 border-slate-200",
  pending_review: "bg-amber-50 text-amber-800 border-amber-300",
  published: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const PROFILE_STATUS_LABELS = {
  draft: "Draft",
  pending_review: "Pending Review",
  published: "Published",
};

const MEMBERSHIP_STATUS_STYLES = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  expired: "bg-rose-50 text-rose-700 border-rose-200",
};

const ALL_REQUEST_STATUSES = Object.entries(CORPORATE_STATUS_META).map(
  ([value, meta]) => ({ value, label: meta.label })
);

const OPPORTUNITY_STATUS_OPTIONS = [
  { value: "available", label: "Available" },
  { value: "registration_open", label: "Registration open" },
  { value: "upcoming", label: "Upcoming" },
  { value: "not_currently_available", label: "Not currently available" },
];

const ACTION_TYPE_OPTIONS = [
  { value: "register", label: "Register" },
  { value: "nominate", label: "Nominate" },
  { value: "request_info", label: "Request Info / Connect" },
  { value: "view_only", label: "View Only (No Submission)" },
];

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

function toInputDate(val) {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().split("T")[0];
}

export default function CorporateAdminPanel({ addToast }) {
  const [subTab, setSubTab] = useState("inquiries");

  // Shared counts / datasets
  const [inquiries, setInquiries] = useState([]);
  const [inquiriesLoading, setInquiriesLoading] = useState(false);
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState("all");
  const [showRejectedInquiries, setShowRejectedInquiries] = useState(false);
  const [inquirySearch, setInquirySearch] = useState("");

  const [organisations, setOrganisations] = useState([]);
  const [pendingReviewCount, setPendingReviewCount] = useState(0);
  const [orgsLoading, setOrgsLoading] = useState(false);
  const [orgProfileFilter, setOrgProfileFilter] = useState("all");
  const [orgSearch, setOrgSearch] = useState("");

  const [requests, setRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestStatusFilter, setRequestStatusFilter] = useState("all");
  const [requestPillarFilter, setRequestPillarFilter] = useState("all");
  const [requestSearch, setRequestSearch] = useState("");

  const [opportunities, setOpportunities] = useState([]);
  const [oppsLoading, setOppsLoading] = useState(false);

  // Modals
  const [onboardModal, setOnboardModal] = useState(null); // { mode: "inquiry" | "direct", inquiryId?, ...fields }
  const [onboardSaving, setOnboardSaving] = useState(false);

  const [orgModal, setOrgModal] = useState(null); // selected org for moderation / terms edit
  const [orgSaving, setOrgSaving] = useState(false);

  const [reqModal, setReqModal] = useState(null); // selected request for review
  const [reqSaving, setReqSaving] = useState(false);

  const [oppModal, setOppModal] = useState(null); // null | { mode: "create" | "edit", ...fields }
  const [oppSaving, setOppSaving] = useState(false);

  const loadInquiries = useCallback(async () => {
    try {
      setInquiriesLoading(true);
      const data = await api.getAdminCorporateInquiries();
      setInquiries(data.inquiries || []);
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to load corporate inquiries.", "error");
    } finally {
      setInquiriesLoading(false);
    }
  }, [addToast]);

  const loadOrganisations = useCallback(async () => {
    try {
      setOrgsLoading(true);
      const data = await api.getAdminOrganisations();
      setOrganisations(data.organisations || []);
      setPendingReviewCount(data.pendingReviewCount || 0);
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to load organisations.", "error");
    } finally {
      setOrgsLoading(false);
    }
  }, [addToast]);

  const loadRequests = useCallback(async () => {
    try {
      setRequestsLoading(true);
      const data = await api.getAdminCorporateRequests();
      setRequests(data.requests || []);
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to load member requests.", "error");
    } finally {
      setRequestsLoading(false);
    }
  }, [addToast]);

  const loadOpportunities = useCallback(async () => {
    try {
      setOppsLoading(true);
      const data = await api.getAdminCorporateOpportunities();
      setOpportunities(data.opportunities || []);
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to load opportunities.", "error");
    } finally {
      setOppsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadInquiries();
    loadOrganisations();
    loadRequests();
    loadOpportunities();
  }, [loadInquiries, loadOrganisations, loadRequests, loadOpportunities]);

  // Filtered datasets
  const rejectedInquiryCount = useMemo(
    () => inquiries.filter((inq) => inq.status === "rejected").length,
    [inquiries]
  );

  const filteredInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    return inquiries.filter((inq) => {
      if (inquiryStatusFilter === "all" && !showRejectedInquiries && inq.status === "rejected") {
        return false;
      }
      if (inquiryStatusFilter !== "all" && inq.status !== inquiryStatusFilter) return false;
      if (q) {
        const match = [inq.companyName, inq.contactName, inq.workEmail, inq.designation]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [inquiries, inquiryStatusFilter, showRejectedInquiries, inquirySearch]);

  const filteredOrganisations = useMemo(() => {
    const q = orgSearch.trim().toLowerCase();
    return organisations.filter((org) => {
      if (orgProfileFilter !== "all" && org.profileStatus !== orgProfileFilter) return false;
      if (q) {
        const match = [org.name, org.website, org.description]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [organisations, orgProfileFilter, orgSearch]);

  const filteredRequests = useMemo(() => {
    const q = requestSearch.trim().toLowerCase();
    return requests.filter((req) => {
      if (requestStatusFilter !== "all" && req.status !== requestStatusFilter) return false;
      if (requestPillarFilter !== "all" && req.pillarId !== requestPillarFilter) return false;
      if (q) {
        const match = [
          req.title,
          req.notes,
          req.adminNotes,
          req.organisation?.name,
          req.submittedBy?.name,
          req.submittedBy?.email,
        ]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [requests, requestStatusFilter, requestPillarFilter, requestSearch]);

  // Handlers: Inquiries & Onboarding
  const handleQuickInquiryStatus = async (inquiryId, status) => {
    try {
      await api.updateAdminCorporateInquiry(inquiryId, { status });
      addToast(`Inquiry marked as ${status}.`, "success");
      loadInquiries();
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to update inquiry.", "error");
    }
  };

  const openOnboardFromInquiry = (inq) => {
    setOnboardModal({
      mode: "inquiry",
      inquiryId: inq.id,
      companyName: inq.companyName,
      website: "",
      contactName: inq.contactName,
      workEmail: inq.workEmail,
      designation: inq.designation || "",
      tier: inq.preferredTier || "associate",
      membershipStatus: "active",
      validFrom: toInputDate(new Date()),
      validUntil: "",
      maxRepresentatives: "",
      adminNotes: inq.adminNotes || "",
    });
  };

  const openDirectOrganisationModal = () => {
    setOnboardModal({
      mode: "direct",
      companyName: "",
      website: "",
      contactName: "",
      workEmail: "",
      designation: "",
      tier: "associate",
      membershipStatus: "active",
      validFrom: toInputDate(new Date()),
      validUntil: "",
      maxRepresentatives: "",
      adminNotes: "",
    });
  };

  const handleOnboardSubmit = async (e) => {
    e.preventDefault();
    if (!onboardModal) return;

    try {
      setOnboardSaving(true);
      const payload = {
        companyName: onboardModal.companyName,
        website: onboardModal.website,
        contactName: onboardModal.contactName,
        workEmail: onboardModal.workEmail,
        designation: onboardModal.designation,
        tier: onboardModal.tier,
        membershipStatus: onboardModal.membershipStatus,
        validFrom: onboardModal.validFrom || null,
        validUntil: onboardModal.validUntil || null,
        maxRepresentatives:
          onboardModal.maxRepresentatives === ""
            ? null
            : Number(onboardModal.maxRepresentatives),
        adminNotes: onboardModal.adminNotes,
      };

      if (onboardModal.mode === "inquiry") {
        const res = await api.onboardCorporateInquiry(onboardModal.inquiryId, payload);
        addToast(res.message || "Organisation onboarded.", "success");
      } else {
        const res = await api.createAdminOrganisation(payload);
        addToast(res.message || "Organisation created.", "success");
      }

      setOnboardModal(null);
      await Promise.all([loadInquiries(), loadOrganisations()]);
    } catch (err) {
      addToast(err?.response?.data?.error || "Onboarding failed.", "error");
    } finally {
      setOnboardSaving(false);
    }
  };

  // Handlers: Organisations & Moderation
  const openOrgModal = (org) => {
    setOrgModal({
      ...org,
      editTier: org.tier,
      editMembershipStatus: org.membershipStatus,
      editValidFrom: toInputDate(org.validFrom),
      editValidUntil: toInputDate(org.validUntil),
      editMaxReps:
        typeof org.maxRepresentatives === "number"
          ? String(org.maxRepresentatives)
          : "",
      editReviewNotes: org.profileReviewNotes || "",
    });
  };

  const handleUpdateOrg = async (overrideProfileStatus = null) => {
    if (!orgModal) return;
    try {
      setOrgSaving(true);
      const payload = {
        tier: orgModal.editTier,
        membershipStatus: orgModal.editMembershipStatus,
        validFrom: orgModal.editValidFrom || null,
        validUntil: orgModal.editValidUntil || null,
        maxRepresentatives:
          orgModal.editMaxReps === "" ? null : Number(orgModal.editMaxReps),
        profileReviewNotes: orgModal.editReviewNotes,
      };
      if (overrideProfileStatus) {
        payload.profileStatus = overrideProfileStatus;
      }

      const res = await api.updateAdminOrganisation(orgModal.id, payload);
      addToast(res.message || "Organisation updated.", "success");
      setOrgModal(null);
      loadOrganisations();
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to update organisation.", "error");
    } finally {
      setOrgSaving(false);
    }
  };

  // Handlers: Member Requests
  const openRequestModal = (req) => {
    setReqModal({
      ...req,
      editStatus: req.status,
      editScheduledDate: toInputDate(req.scheduledDate),
      editAdminNotes: req.adminNotes || "",
    });
  };

  const handleSaveRequestReview = async (e) => {
    e.preventDefault();
    if (!reqModal) return;
    try {
      setReqSaving(true);
      const res = await api.updateAdminCorporateRequest(reqModal.id, {
        status: reqModal.editStatus,
        scheduledDate: reqModal.editScheduledDate || null,
        adminNotes: reqModal.editAdminNotes,
      });
      addToast(res.message || "Request updated.", "success");
      setReqModal(null);
      loadRequests();
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to update request.", "error");
    } finally {
      setReqSaving(false);
    }
  };

  // Handlers: Opportunities Manager
  const openCreateOppModal = () => {
    setOppModal({
      mode: "create",
      title: "",
      pillarId: "knowledge",
      category: "Webinar",
      summary: "",
      description: "",
      eligibleTiers: ["associate", "plus", "premier"],
      status: "registration_open",
      eventDate: "",
      locationOrFormat: "Virtual",
      actionType: "register",
      isActive: true,
    });
  };

  const openEditOppModal = (opp) => {
    setOppModal({
      mode: "edit",
      id: opp.id,
      title: opp.title,
      pillarId: opp.pillarId,
      category: opp.category,
      summary: opp.summary || "",
      description: opp.description || "",
      eligibleTiers: opp.eligibleTiers || ["associate", "plus", "premier"],
      status: opp.status,
      eventDate: toInputDate(opp.eventDate),
      locationOrFormat: opp.locationOrFormat || "Virtual",
      actionType: opp.actionType,
      isActive: opp.isActive !== false,
    });
  };

  const toggleOppTier = (tierId) => {
    setOppModal((prev) => {
      if (!prev) return prev;
      const exists = prev.eligibleTiers.includes(tierId);
      const next = exists
        ? prev.eligibleTiers.filter((t) => t !== tierId)
        : [...prev.eligibleTiers, tierId];
      return { ...prev, eligibleTiers: next.length > 0 ? next : [tierId] };
    });
  };

  const handleSaveOpportunity = async (e) => {
    e.preventDefault();
    if (!oppModal) return;
    try {
      setOppSaving(true);
      const payload = {
        title: oppModal.title,
        pillarId: oppModal.pillarId,
        category: oppModal.category,
        summary: oppModal.summary,
        description: oppModal.description,
        eligibleTiers: oppModal.eligibleTiers,
        status: oppModal.status,
        eventDate: oppModal.eventDate || null,
        locationOrFormat: oppModal.locationOrFormat,
        actionType: oppModal.actionType,
        isActive: oppModal.isActive,
      };
      if (oppModal.mode === "create") {
        const res = await api.createAdminCorporateOpportunity(payload);
        addToast(res.message || "Opportunity created.", "success");
      } else {
        const res = await api.updateAdminCorporateOpportunity(oppModal.id, payload);
        addToast(res.message || "Opportunity updated.", "success");
      }
      setOppModal(null);
      loadOpportunities();
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to save opportunity.", "error");
    } finally {
      setOppSaving(false);
    }
  };

  const handleToggleOpportunityActive = async (opp) => {
    try {
      await api.updateAdminCorporateOpportunity(opp.id, {
        isActive: !opp.isActive,
      });
      addToast(
        `${opp.title} ${!opp.isActive ? "activated" : "hidden"} in member catalogue.`,
        "success"
      );
      loadOpportunities();
    } catch (err) {
      addToast(err?.response?.data?.error || "Failed to toggle opportunity.", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Sub-Navigation Pills */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {SUB_TABS.map(({ id, label, icon: Icon }) => {
            const active = subTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? "bg-[#0A66C2] text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`}
              >
                <Icon size={15} />
                <span>{label}</span>
                {id === "organisations" && pendingReviewCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      active
                        ? "bg-white text-[#0A66C2]"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {pendingReviewCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={openDirectOrganisationModal}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black transition-colors"
        >
          <Plus size={14} />
          Add Organisation Directly
        </button>
      </div>

      {/* ============================================================ */}
      {/* SUB-TAB 1: INQUIRIES & ONBOARDING                            */}
      {/* ============================================================ */}
      {subTab === "inquiries" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-col sm:flex-row gap-3 items-center justify-between shadow-sm">
            <div className="relative w-full sm:max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={inquirySearch}
                onChange={(e) => setInquirySearch(e.target.value)}
                placeholder="Search company, contact name, or email..."
                className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A66C2]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              {["all", "new", "contacted", "approved"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setInquiryStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                    inquiryStatusFilter === st
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  {st}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  const next = !showRejectedInquiries;
                  setShowRejectedInquiries(next);
                  if (!next && inquiryStatusFilter === "rejected") {
                    setInquiryStatusFilter("all");
                  } else if (next) {
                    setInquiryStatusFilter("rejected");
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border transition-all ${
                  showRejectedInquiries || inquiryStatusFilter === "rejected"
                    ? "bg-rose-600 text-white border-rose-600"
                    : "bg-white text-slate-500 border-slate-200 hover:border-rose-300 hover:text-rose-600"
                }`}
              >
                {showRejectedInquiries || inquiryStatusFilter === "rejected"
                  ? "Hide Rejected"
                  : `Show Rejected (${rejectedInquiryCount})`}
              </button>
            </div>
          </div>

          {inquiriesLoading ? (
            <div className="bg-white rounded-[2rem] border border-slate-100 p-10 text-center text-xs font-bold text-slate-400">
              Loading corporate inquiries...
            </div>
          ) : filteredInquiries.length === 0 ? (
            <div className="bg-white rounded-[2rem] border border-slate-100 p-10 text-center text-xs font-bold text-slate-400">
              No corporate membership inquiries match your filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredInquiries.map((inq) => {
                const isOnboarded = Boolean(inq.onboardedOrganisation);
                const tierLabel = getTierConfig(inq.preferredTier)?.name || inq.preferredTier;
                const badgeStyle =
                  INQUIRY_STATUS_STYLES[inq.status] || INQUIRY_STATUS_STYLES.new;

                return (
                  <div
                    key={inq.id}
                    className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-lg font-bold text-slate-900">
                          {inq.companyName}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${badgeStyle}`}
                        >
                          {inq.status}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#0A66C2] border border-blue-100">
                          Preferred: {tierLabel}
                        </span>
                        <span className="text-[11px] text-slate-400 font-medium">
                          {formatDate(inq.createdAt)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">
                          {inq.contactName}
                          {inq.designation ? ` (${inq.designation})` : ""}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Mail size={13} className="text-slate-400" />
                          {inq.workEmail}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone size={13} className="text-slate-400" />
                          {inq.phone}
                        </span>
                        {inq.teamSize && (
                          <span className="text-slate-500">Team: {inq.teamSize}</span>
                        )}
                      </div>

                      {inq.message && (
                        <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 border border-slate-100">
                          {inq.message}
                        </p>
                      )}
                      {inq.onboardedOrganisation && (
                        <p className="text-xs font-semibold text-emerald-700">
                          Onboarded as: {inq.onboardedOrganisation.name} (
                          {getTierConfig(inq.onboardedOrganisation.tier)?.name})
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {!isOnboarded && inq.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => openOnboardFromInquiry(inq)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] transition-colors shadow-sm"
                        >
                          <ShieldCheck size={15} />
                          Approve &amp; Create Organisation
                        </button>
                      )}

                      {!isOnboarded && inq.status === "new" && (
                        <button
                          type="button"
                          onClick={() => handleQuickInquiryStatus(inq.id, "contacted")}
                          className="px-3.5 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 text-xs font-bold hover:bg-amber-100"
                        >
                          Mark Contacted
                        </button>
                      )}

                      {!isOnboarded && inq.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => handleQuickInquiryStatus(inq.id, "rejected")}
                          className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* SUB-TAB 2: ORGANISATIONS & PROFILE MODERATION                */}
      {/* ============================================================ */}
      {subTab === "organisations" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-col sm:flex-row gap-3 items-center justify-between shadow-sm">
            <div className="relative w-full sm:max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orgSearch}
                onChange={(e) => setOrgSearch(e.target.value)}
                placeholder="Search organisation name or website..."
                className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A66C2]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all", label: "All Profiles" },
                { id: "pending_review", label: "Pending Review" },
                { id: "published", label: "Published" },
                { id: "draft", label: "Draft" },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setOrgProfileFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                    orgProfileFilter === f.id
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {orgsLoading ? (
            <div className="bg-white rounded-[2rem] border border-slate-100 p-10 text-center text-xs font-bold text-slate-400">
              Loading organisations...
            </div>
          ) : filteredOrganisations.length === 0 ? (
            <div className="bg-white rounded-[2rem] border border-slate-100 p-10 text-center text-xs font-bold text-slate-400">
              No organisations found.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredOrganisations.map((org) => {
                const profileStyle =
                  PROFILE_STATUS_STYLES[org.profileStatus] ||
                  PROFILE_STATUS_STYLES.draft;
                const membershipStyle =
                  MEMBERSHIP_STATUS_STYLES[org.membershipStatus] ||
                  MEMBERSHIP_STATUS_STYLES.pending;
                const tierLabel = getTierConfig(org.tier)?.name || org.tier;

                return (
                  <div
                    key={org.id}
                    className={`bg-white rounded-[2rem] border p-6 shadow-sm flex flex-col justify-between gap-4 ${
                      org.profileStatus === "pending_review"
                        ? "border-amber-300 ring-1 ring-amber-200/70"
                        : "border-slate-100"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {org.logoUrl ? (
                            <img
                              src={org.logoUrl}
                              alt={org.name}
                              className="w-12 h-12 rounded-xl object-contain border border-slate-200 bg-white shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0A66C2] flex items-center justify-center font-serif font-bold text-lg shrink-0">
                              {org.name?.charAt(0)?.toUpperCase() || "O"}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h3 className="font-serif text-lg font-bold text-slate-900 truncate">
                              {org.name}
                            </h3>
                            <p className="text-xs text-slate-500 truncate">
                              {org.website || "No website set"}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border shrink-0 ${profileStyle}`}
                        >
                          {PROFILE_STATUS_LABELS[org.profileStatus] || org.profileStatus}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                          {tierLabel}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${membershipStyle}`}
                        >
                          {org.membershipStatus}
                        </span>
                        <span className="text-slate-500 inline-flex items-center gap-1">
                          <Users size={13} />
                          {org.representativeCounts?.active || 0} active
                          {typeof org.maxRepresentatives === "number"
                            ? ` / ${org.maxRepresentatives} seats`
                            : " (policy pending)"}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2">
                        {org.description || "Company introduction not filled yet."}
                      </p>

                      <div className="text-[11px] text-slate-400">
                        Valid Until:{" "}
                        <span className="text-slate-700 font-medium">
                          {org.validUntil ? formatDate(org.validUntil) : "Pending confirmation"}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openOrgModal(org)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] transition-colors"
                      >
                        {org.profileStatus === "pending_review" ? (
                          <>
                            <FileCheck2 size={14} />
                            Review Profile &amp; Terms
                          </>
                        ) : (
                          <>
                            <Edit2 size={14} />
                            Moderate / Edit Terms
                          </>
                        )}
                      </button>

                      <span className="text-[11px] text-slate-400">
                        {org.representatives?.length || 0} total reps
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* SUB-TAB 3: MEMBER REQUESTS REVIEW                            */}
      {/* ============================================================ */}
      {subTab === "requests" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center shadow-sm">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={requestSearch}
                onChange={(e) => setRequestSearch(e.target.value)}
                placeholder="Search request title, organisation, or representative..."
                className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A66C2]"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={requestPillarFilter}
                onChange={(e) => setRequestPillarFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white"
              >
                <option value="all">All Pillars</option>
                {ECOSYSTEM_PILLARS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4">
              <select
                value={requestStatusFilter}
                onChange={(e) => setRequestStatusFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white"
              >
                <option value="all">All Statuses</option>
                {ALL_REQUEST_STATUSES.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {requestsLoading ? (
            <div className="bg-white rounded-[2rem] border border-slate-100 p-10 text-center text-xs font-bold text-slate-400">
              Loading member requests...
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="bg-white rounded-[2rem] border border-slate-100 p-10 text-center text-xs font-bold text-slate-400">
              No corporate member requests match your filters.
            </div>
          ) : (
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-black uppercase tracking-wider text-slate-500">
                      <th className="py-3.5 px-5">Organisation &amp; Member</th>
                      <th className="py-3.5 px-4">Request / Benefit</th>
                      <th className="py-3.5 px-4">Pillar</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredRequests.map((req) => {
                      const statusMeta = CORPORATE_STATUS_META[req.status] || {
                        label: req.status,
                        className: "bg-slate-100 text-slate-700 border-slate-200",
                      };
                      const pillar = getPillarConfig(req.pillarId);
                      return (
                        <tr key={req.id} className="hover:bg-slate-50/60">
                          <td className="py-4 px-5">
                            <p className="font-bold text-slate-900">
                              {req.organisation?.name || "Organisation"}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {req.submittedBy?.name} ({req.submittedBy?.email})
                            </p>
                          </td>
                          <td className="py-4 px-4">
                            <p className="font-semibold text-slate-900">{req.title}</p>
                            <p className="text-[11px] text-slate-500">
                              {CORPORATE_REQUEST_TYPE_LABELS[req.requestType] ||
                                req.requestType}
                            </p>
                          </td>
                          <td className="py-4 px-4">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                              {pillar?.title || req.pillarId}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${statusMeta.className}`}
                            >
                              {statusMeta.label}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-slate-500 whitespace-nowrap">
                            {req.scheduledDate
                              ? `Sched: ${formatDate(req.scheduledDate)}`
                              : formatDate(req.createdAt)}
                          </td>
                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openRequestModal(req)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b]"
                            >
                              Review / Update
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* SUB-TAB 4: OPPORTUNITIES MANAGER                             */}
      {/* ============================================================ */}
      {subTab === "opportunities" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <div>
              <h3 className="font-serif text-base font-bold text-slate-900">
                Corporate Ecosystem Catalogue
              </h3>
              <p className="text-xs text-slate-500">
                Manage ongoing corporate benefits, webinars, roundtables, speaker nominations, and TalentX programmes.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateOppModal}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] shrink-0"
            >
              <Plus size={14} />
              New Opportunity
            </button>
          </div>

          {oppsLoading ? (
            <div className="bg-white rounded-[2rem] border border-slate-100 p-10 text-center text-xs font-bold text-slate-400">
              Loading corporate opportunities...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {opportunities.map((opp) => {
                const statusMeta = CORPORATE_STATUS_META[opp.status] || {
                  label: opp.status,
                  className: "bg-slate-100 text-slate-700 border-slate-200",
                };
                const pillar = getPillarConfig(opp.pillarId);
                return (
                  <div
                    key={opp.id}
                    className={`bg-white rounded-[2rem] border p-5 shadow-sm flex flex-col justify-between gap-4 ${
                      opp.isActive ? "border-slate-100" : "border-slate-200 bg-slate-50/70 opacity-80"
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                          {pillar?.title || opp.pillarId}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#0A66C2]">
                        {opp.category}
                      </p>
                      <h4 className="font-serif text-base font-bold text-slate-900">
                        {opp.title}
                      </h4>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {opp.summary || opp.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {(opp.eligibleTiers || []).map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 rounded-md bg-blue-50 text-[#0A66C2] text-[10px] font-bold"
                          >
                            {getTierConfig(t)?.name}
                          </span>
                        ))}
                      </div>

                      {(opp.eventDate || opp.locationOrFormat) && (
                        <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
                          {opp.eventDate && (
                            <span className="inline-flex items-center gap-1">
                              <Calendar size={12} />
                              {formatDate(opp.eventDate)}
                            </span>
                          )}
                          {opp.locationOrFormat && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin size={12} />
                              {opp.locationOrFormat}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openEditOppModal(opp)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
                      >
                        <Edit2 size={13} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleOpportunityActive(opp)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                          opp.isActive
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-slate-200 text-slate-700 hover:bg-slate-300"
                        }`}
                      >
                        {opp.isActive ? "Visible to Members" : "Hidden"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: ONBOARD INQUIRY / CREATE ORGANISATION                 */}
      {/* ============================================================ */}
      {onboardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleOnboardSubmit}
            className="bg-white rounded-[2rem] border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-slate-900">
                  {onboardModal.mode === "inquiry"
                    ? "Approve & Create Organisation"
                    : "Create Corporate Organisation"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure approved commercial terms and assign the primary Corporate Account Admin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOnboardModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={onboardModal.companyName}
                  onChange={(e) =>
                    setOnboardModal({ ...onboardModal, companyName: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Primary Admin Name *
                </label>
                <input
                  type="text"
                  required
                  value={onboardModal.contactName}
                  onChange={(e) =>
                    setOnboardModal({ ...onboardModal, contactName: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Admin Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={onboardModal.workEmail}
                  onChange={(e) =>
                    setOnboardModal({ ...onboardModal, workEmail: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Designation
                </label>
                <input
                  type="text"
                  value={onboardModal.designation}
                  onChange={(e) =>
                    setOnboardModal({ ...onboardModal, designation: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Website
                </label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={onboardModal.website}
                  onChange={(e) =>
                    setOnboardModal({ ...onboardModal, website: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Membership Tier
                </label>
                <select
                  value={onboardModal.tier}
                  onChange={(e) =>
                    setOnboardModal({ ...onboardModal, tier: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  <option value="associate">Corporate Associate</option>
                  <option value="plus">Corporate Plus</option>
                  <option value="premier">Corporate Premier</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Membership Status
                </label>
                <select
                  value={onboardModal.membershipStatus}
                  onChange={(e) =>
                    setOnboardModal({
                      ...onboardModal,
                      membershipStatus: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="expired">Expired</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Valid From
                </label>
                <input
                  type="date"
                  value={onboardModal.validFrom}
                  onChange={(e) =>
                    setOnboardModal({ ...onboardModal, validFrom: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Valid Until (Optional)
                </label>
                <input
                  type="date"
                  value={onboardModal.validUntil}
                  onChange={(e) =>
                    setOnboardModal({ ...onboardModal, validUntil: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Max Representative Seats (leave blank for pending policy)
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="Blank = configured per membership policy"
                  value={onboardModal.maxRepresentatives}
                  onChange={(e) =>
                    setOnboardModal({
                      ...onboardModal,
                      maxRepresentatives: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setOnboardModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={onboardSaving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-60"
              >
                <CheckCircle2 size={14} />
                {onboardSaving ? "Creating..." : "Create Organisation"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: ORGANISATION PROFILE MODERATION & TERMS               */}
      {/* ============================================================ */}
      {orgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-2xl w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {orgModal.logoUrl ? (
                  <img
                    src={orgModal.logoUrl}
                    alt={orgModal.name}
                    className="w-12 h-12 rounded-xl object-contain border border-slate-200"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#0A66C2] flex items-center justify-center font-serif font-bold text-lg">
                    {orgModal.name?.charAt(0)?.toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="font-serif text-xl font-bold text-slate-900">
                    {orgModal.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                        PROFILE_STATUS_STYLES[orgModal.profileStatus]
                      }`}
                    >
                      {PROFILE_STATUS_LABELS[orgModal.profileStatus]}
                    </span>
                    {orgModal.website && (
                      <span className="inline-flex items-center gap-1">
                        <Globe size={12} />
                        {orgModal.website}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOrgModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {/* Company Profile Preview */}
            <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-3 text-xs">
              <div>
                <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
                  Company Introduction
                </p>
                <p className="text-slate-700 mt-1 whitespace-pre-line">
                  {orgModal.description || "Not provided yet."}
                </p>
              </div>
              <div>
                <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
                  Key HR Initiatives
                </p>
                <p className="text-slate-700 mt-1 whitespace-pre-line">
                  {orgModal.hrInitiatives || "Not provided yet."}
                </p>
              </div>
              <div>
                <p className="font-bold uppercase tracking-wider text-slate-400 text-[10px]">
                  Achievements &amp; Recognition
                </p>
                <p className="text-slate-700 mt-1 whitespace-pre-line">
                  {orgModal.achievements || "Not provided yet."}
                </p>
              </div>
            </div>

            {/* Moderation Notes + Explicit Publish / Draft Actions */}
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <label className="block text-xs font-bold text-slate-700">
                Profile Moderation Feedback Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={orgModal.editReviewNotes}
                onChange={(e) =>
                  setOrgModal({ ...orgModal, editReviewNotes: e.target.value })
                }
                placeholder="Share editorial feedback if returning to draft, or approval notes..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={orgSaving}
                  onClick={() => handleUpdateOrg("published")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60"
                >
                  <CheckCircle2 size={14} />
                  Approve &amp; Publish Profile
                </button>
                <button
                  type="button"
                  disabled={orgSaving}
                  onClick={() => handleUpdateOrg("draft")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold hover:bg-amber-100 disabled:opacity-60"
                >
                  <XCircle size={14} />
                  Send Back to Draft
                </button>
              </div>
            </div>

            {/* Commercial & Seat Terms */}
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                Commercial Tier, Validity &amp; Representative Quota
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Tier
                  </label>
                  <select
                    value={orgModal.editTier}
                    onChange={(e) =>
                      setOrgModal({ ...orgModal, editTier: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="associate">Corporate Associate</option>
                    <option value="plus">Corporate Plus</option>
                    <option value="premier">Corporate Premier</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Membership Status
                  </label>
                  <select
                    value={orgModal.editMembershipStatus}
                    onChange={(e) =>
                      setOrgModal({
                        ...orgModal,
                        editMembershipStatus: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Max Representatives
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="Blank = policy pending"
                    value={orgModal.editMaxReps}
                    onChange={(e) =>
                      setOrgModal({ ...orgModal, editMaxReps: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Valid From
                  </label>
                  <input
                    type="date"
                    value={orgModal.editValidFrom}
                    onChange={(e) =>
                      setOrgModal({ ...orgModal, editValidFrom: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Valid Until
                  </label>
                  <input
                    type="date"
                    value={orgModal.editValidUntil}
                    onChange={(e) =>
                      setOrgModal({ ...orgModal, editValidUntil: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                </div>
              </div>
            </div>

            {/* Representatives List */}
            {orgModal.representatives?.length > 0 && (
              <div className="border-t border-slate-100 pt-4">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                  Linked Representatives ({orgModal.representatives.length})
                </h4>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {orgModal.representatives.map((rep) => (
                    <div
                      key={rep.id}
                      className="flex items-center justify-between text-xs bg-slate-50 px-3 py-2 rounded-xl"
                    >
                      <div>
                        <span className="font-bold text-slate-800">{rep.name}</span>{" "}
                        <span className="text-slate-500">({rep.email})</span>
                      </div>
                      <span className="text-[10px] font-black uppercase text-slate-500">
                        {rep.role === "corp_admin" ? "Admin" : "Rep"} &bull; {rep.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setOrgModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                type="button"
                disabled={orgSaving}
                onClick={() => handleUpdateOrg(null)}
                className="px-5 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-60"
              >
                {orgSaving ? "Saving..." : "Save Membership Terms"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: REVIEW MEMBER REQUEST                                 */}
      {/* ============================================================ */}
      {reqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveRequestReview}
            className="bg-white rounded-[2rem] border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0A66C2]">
                  {reqModal.organisation?.name} &bull;{" "}
                  {getPillarConfig(reqModal.pillarId)?.title || reqModal.pillarId}
                </p>
                <h3 className="font-serif text-xl font-bold text-slate-900 mt-0.5">
                  {reqModal.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Submitted by {reqModal.submittedBy?.name} ({reqModal.submittedBy?.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReqModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {reqModal.notes && (
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100 text-xs">
                <span className="font-bold uppercase tracking-wider text-slate-400 text-[10px] block mb-1">
                  Member Submission Notes
                </span>
                <p className="text-slate-700 whitespace-pre-line">{reqModal.notes}</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Request Status
                </label>
                <select
                  value={reqModal.editStatus}
                  onChange={(e) =>
                    setReqModal({ ...reqModal, editStatus: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  {ALL_REQUEST_STATUSES.map((st) => (
                    <option key={st.value} value={st.value}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Scheduled Date (Optional)
                </label>
                <input
                  type="date"
                  value={reqModal.editScheduledDate}
                  onChange={(e) =>
                    setReqModal({ ...reqModal, editScheduledDate: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Admin Response Notes (Visible to Corporate Member)
              </label>
              <textarea
                rows={4}
                value={reqModal.editAdminNotes}
                onChange={(e) =>
                  setReqModal({ ...reqModal, editAdminNotes: e.target.value })
                }
                placeholder="Share confirmation details, meeting/webinar link instructions, or information needed from the member..."
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReqModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={reqSaving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-60"
              >
                <Send size={14} />
                {reqSaving ? "Saving..." : "Save & Notify Member"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: CREATE / EDIT OPPORTUNITY                             */}
      {/* ============================================================ */}
      {oppModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveOpportunity}
            className="bg-white rounded-[2rem] border border-slate-200 max-w-xl w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-serif text-xl font-bold text-slate-900">
                {oppModal.mode === "create"
                  ? "Create Corporate Opportunity"
                  : "Edit Corporate Opportunity"}
              </h3>
              <button
                type="button"
                onClick={() => setOppModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={oppModal.title}
                  onChange={(e) =>
                    setOppModal({ ...oppModal, title: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pillar *
                </label>
                <select
                  value={oppModal.pillarId}
                  onChange={(e) =>
                    setOppModal({ ...oppModal, pillarId: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  {ECOSYSTEM_PILLARS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Category *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Webinar, Roundtable, TalentX, Showcase..."
                  value={oppModal.category}
                  onChange={(e) =>
                    setOppModal({ ...oppModal, category: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Live Status *
                </label>
                <select
                  value={oppModal.status}
                  onChange={(e) =>
                    setOppModal({ ...oppModal, status: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  {OPPORTUNITY_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Primary Action Type
                </label>
                <select
                  value={oppModal.actionType}
                  onChange={(e) =>
                    setOppModal({ ...oppModal, actionType: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  {ACTION_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Event / Schedule Date
                </label>
                <input
                  type="date"
                  value={oppModal.eventDate}
                  onChange={(e) =>
                    setOppModal({ ...oppModal, eventDate: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Location / Format
                </label>
                <input
                  type="text"
                  value={oppModal.locationOrFormat}
                  onChange={(e) =>
                    setOppModal({ ...oppModal, locationOrFormat: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Eligible Tiers
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "associate", label: "Corporate Associate" },
                    { id: "plus", label: "Corporate Plus" },
                    { id: "premier", label: "Corporate Premier" },
                  ].map((tier) => {
                    const checked = oppModal.eligibleTiers.includes(tier.id);
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => toggleOppTier(tier.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                          checked
                            ? "bg-[#0A66C2] text-white border-[#0A66C2]"
                            : "bg-white text-slate-600 border-slate-200"
                        }`}
                      >
                        {tier.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Short Summary
                </label>
                <textarea
                  rows={2}
                  value={oppModal.summary}
                  onChange={(e) =>
                    setOppModal({ ...oppModal, summary: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  value={oppModal.description}
                  onChange={(e) =>
                    setOppModal({ ...oppModal, description: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2 flex items-center gap-2">
                <input
                  id="opp-active-toggle"
                  type="checkbox"
                  checked={oppModal.isActive}
                  onChange={(e) =>
                    setOppModal({ ...oppModal, isActive: e.target.checked })
                  }
                  className="rounded border-slate-300"
                />
                <label
                  htmlFor="opp-active-toggle"
                  className="text-xs font-bold text-slate-700"
                >
                  Visible in Corporate Member Catalogue
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setOppModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={oppSaving}
                className="px-5 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-60"
              >
                {oppSaving ? "Saving..." : "Save Opportunity"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
