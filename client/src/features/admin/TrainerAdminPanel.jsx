import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Mic,
  Search,
  Send,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { api } from "../../services/api.js";
import {
  ASSIGNMENT_APPLICATION_STATUS_META,
  getBadgeMeta,
  REQUIREMENT_STATUS_META,
  SPEAKING_STATUS_META,
  TRAINER_RECOGNITION_BADGES,
} from "../../config/trainerNetworkConfig.js";

const SUB_TABS = [
  { id: "profiles", label: "Trainer Applications & Badges", icon: GraduationCap },
  {
    id: "requirements",
    label: "Corporate Requirements & Shortlisting",
    icon: Briefcase,
  },
  { id: "speaking", label: "Speaking & Webinar Proposals", icon: Mic },
];

const APPROVAL_STYLES = {
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-rose-50 text-rose-700 border-rose-200",
  withdrawn: "bg-slate-100 text-slate-600 border-slate-200",
};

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

export default function TrainerAdminPanel({ addToast, currentUser }) {
  const [subTab, setSubTab] = useState("profiles");

  const [profiles, setProfiles] = useState([]);
  const [profileCounts, setProfileCounts] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [profilesLoading, setProfilesLoading] = useState(false);
  const [profileFilter, setProfileFilter] = useState("all");
  const [showRejectedProfiles, setShowRejectedProfiles] = useState(false);
  const [profileSearch, setProfileSearch] = useState("");

  const [requirements, setRequirements] = useState([]);
  const [reqsLoading, setReqsLoading] = useState(false);
  const [reqFilter, setReqFilter] = useState("all");
  const [reqSearch, setReqSearch] = useState("");

  const [speakingApps, setSpeakingApps] = useState([]);
  const [speakingLoading, setSpeakingLoading] = useState(false);

  // Modals
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [trainerSaving, setTrainerSaving] = useState(false);

  const [selectedReq, setSelectedReq] = useState(null);
  const [reqSaving, setReqSaving] = useState(false);

  const [selectedSpeaking, setSelectedSpeaking] = useState(null);
  const [speakingSaving, setSpeakingSaving] = useState(false);

  const loadProfiles = useCallback(async () => {
    try {
      setProfilesLoading(true);
      const data = await api.getAdminTrainerProfiles();
      setProfiles(data.trainers || []);
      setProfileCounts(
        data.counts || { pending: 0, approved: 0, rejected: 0 }
      );
    } catch (err) {
      addToast(
        err?.response?.data?.error || "Failed to load trainer profiles.",
        "error"
      );
    } finally {
      setProfilesLoading(false);
    }
  }, [addToast]);

  const loadRequirements = useCallback(async () => {
    try {
      setReqsLoading(true);
      const data = await api.getAdminTrainingRequirements();
      setRequirements(data.requirements || []);
    } catch (err) {
      addToast(
        err?.response?.data?.error || "Failed to load training requirements.",
        "error"
      );
    } finally {
      setReqsLoading(false);
    }
  }, [addToast]);

  const loadSpeaking = useCallback(async () => {
    try {
      setSpeakingLoading(true);
      const data = await api.getAdminTrainerSpeakingApplications();
      setSpeakingApps(data.applications || []);
    } catch (err) {
      addToast(
        err?.response?.data?.error || "Failed to load speaking proposals.",
        "error"
      );
    } finally {
      setSpeakingLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadProfiles();
    loadRequirements();
    loadSpeaking();
  }, [loadProfiles, loadRequirements, loadSpeaking]);

  const filteredProfiles = useMemo(() => {
    const q = profileSearch.trim().toLowerCase();
    return profiles.filter((t) => {
      if (profileFilter === "all" && !showRejectedProfiles && t.approvalStatus === "rejected") {
        return false;
      }
      if (profileFilter !== "all" && t.approvalStatus !== profileFilter) {
        return false;
      }
      if (q) {
        const match = [t.name, t.email, t.city, t.designation, ...(t.specializations || [])]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [profiles, profileFilter, showRejectedProfiles, profileSearch]);

  const filteredRequirements = useMemo(() => {
    const q = reqSearch.trim().toLowerCase();
    return requirements.filter((r) => {
      if (reqFilter !== "all" && r.status !== reqFilter) return false;
      if (q) {
        const match = [
          r.title,
          r.organizationName,
          r.contactName,
          r.specialization,
          r.city,
        ]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [requirements, reqFilter, reqSearch]);

  // Modal helpers: Trainer Approval & Badges
  const openTrainerModal = (t) => {
    setSelectedTrainer({
      ...t,
      editBadges: [...(t.recognitionBadges || [])],
      editFeatured: Boolean(t.isFeaturedOfMonth),
      editMembershipStatus: t.membershipStatus || "active",
      editNotes: t.adminReviewNotes || "",
    });
  };

  const toggleBadge = (badgeId) => {
    setSelectedTrainer((prev) => {
      if (!prev) return prev;
      const exists = prev.editBadges.includes(badgeId);
      return {
        ...prev,
        editBadges: exists
          ? prev.editBadges.filter((b) => b !== badgeId)
          : [...prev.editBadges, badgeId],
      };
    });
  };

  const handleTrainerDecision = async (approvalStatus = null) => {
    if (!selectedTrainer) return;
    try {
      setTrainerSaving(true);
      const payload = {
        membershipStatus: selectedTrainer.editMembershipStatus,
        isFeaturedOfMonth: selectedTrainer.editFeatured,
        recognitionBadges: selectedTrainer.editBadges,
        adminReviewNotes: selectedTrainer.editNotes,
      };
      if (approvalStatus) payload.approvalStatus = approvalStatus;

      const res = await api.updateAdminTrainerProfile(selectedTrainer.id, payload);
      addToast(res.message || "Trainer updated.", "success");
      setSelectedTrainer(null);
      loadProfiles();
    } catch (err) {
      addToast(
        err?.response?.data?.error || "Failed to update trainer profile.",
        "error"
      );
    } finally {
      setTrainerSaving(false);
    }
  };

  // Modal helpers: Requirement & Application Shortlisting
  const openRequirementModal = (r) => {
    setSelectedReq({
      ...r,
      editStatus: r.status,
      editAdminNotes: r.adminNotes || "",
      editCorporateFeedback: r.corporateFeedback || "",
    });
  };

  const handleSaveRequirement = async (overrideStatus = null) => {
    if (!selectedReq) return;
    try {
      setReqSaving(true);
      const res = await api.updateAdminTrainingRequirement(selectedReq.id, {
        status: overrideStatus || selectedReq.editStatus,
        adminNotes: selectedReq.editAdminNotes,
        corporateFeedback: selectedReq.editCorporateFeedback,
      });
      addToast(res.message || "Requirement updated.", "success");
      setSelectedReq(null);
      loadRequirements();
    } catch (err) {
      addToast(
        err?.response?.data?.error || "Failed to update requirement.",
        "error"
      );
    } finally {
      setReqSaving(false);
    }
  };

  const handleApplicationStatus = async (appId, status, adminNotes = "") => {
    try {
      const res = await api.updateAdminAssignmentApplication(appId, {
        status,
        adminNotes,
      });
      addToast(res.message || `Trainer marked as ${status}.`, "success");
      await loadRequirements();
      if (selectedReq) {
        setSelectedReq((prev) =>
          prev
            ? {
                ...prev,
                status: status === "selected" ? "assigned" : prev.status,
                editStatus: status === "selected" ? "assigned" : prev.editStatus,
                applications: (prev.applications || []).map((a) =>
                  a.id === appId ? { ...a, status } : a
                ),
              }
            : prev
        );
      }
    } catch (err) {
      addToast(
        err?.response?.data?.error || "Failed to update trainer application.",
        "error"
      );
    }
  };

  // Modal helpers: Speaking
  const openSpeakingModal = (app) => {
    setSelectedSpeaking({
      ...app,
      editStatus: app.status,
      editNotes: app.adminNotes || "",
    });
  };

  const handleSaveSpeaking = async (e) => {
    e.preventDefault();
    if (!selectedSpeaking) return;
    try {
      setSpeakingSaving(true);
      const res = await api.updateAdminTrainerSpeakingApplication(
        selectedSpeaking.id,
        {
          status: selectedSpeaking.editStatus,
          adminNotes: selectedSpeaking.editNotes,
        }
      );
      addToast(res.message || "Speaking proposal updated.", "success");
      setSelectedSpeaking(null);
      loadSpeaking();
    } catch (err) {
      addToast(
        err?.response?.data?.error || "Failed to update speaking proposal.",
        "error"
      );
    } finally {
      setSpeakingSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Governance Role Notice */}
      <div className="bg-blue-50/70 border border-blue-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-slate-700">
          <ShieldCheck size={16} className="text-[#0A66C2] shrink-0" />
          <span>
            <strong>
              {currentUser?.isMainAdmin
                ? "Main Administrator Oversight"
                : "Committee / Admin Trainer Selection"}
              :
            </strong>{" "}
            {currentUser?.isMainAdmin
              ? "Overview Committee Admin trainer approvals & selections below, and approve/manage Secondary Admins in the Secondary Admins tab."
              : "Review trainer onboarding applications, shortlist candidates, and select trainers for corporate requirements."}
          </span>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="flex flex-wrap gap-1.5 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm w-fit">
        {SUB_TABS.map(({ id, label, icon: Icon }) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                active
                  ? "bg-[#0A66C2] text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Icon size={15} />
              <span>{label}</span>
              {id === "profiles" && profileCounts.pending > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    active
                      ? "bg-white text-[#0A66C2]"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {profileCounts.pending}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ============================================================ */}
      {/* SUB-TAB 1: TRAINER APPLICATIONS & BADGES                     */}
      {/* ============================================================ */}
      {subTab === "profiles" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-col sm:flex-row gap-3 items-center justify-between shadow-sm">
            <div className="relative w-full sm:max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={profileSearch}
                onChange={(e) => setProfileSearch(e.target.value)}
                placeholder="Search trainer name, city, specialization..."
                className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-200 rounded-xl outline-none focus:border-[#0A66C2]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {["all", "pending", "approved"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setProfileFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer ${
                    profileFilter === st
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
                  const next = !showRejectedProfiles;
                  setShowRejectedProfiles(next);
                  if (!next && profileFilter === "rejected") {
                    setProfileFilter("all");
                  } else if (next) {
                    setProfileFilter("rejected");
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider border cursor-pointer transition-all ${
                  showRejectedProfiles || profileFilter === "rejected"
                    ? "bg-rose-600 text-white border-rose-600"
                    : "bg-white text-slate-500 border-slate-200 hover:border-rose-300 hover:text-rose-600"
                }`}
              >
                {showRejectedProfiles || profileFilter === "rejected"
                  ? "Hide Rejected"
                  : `Show Rejected (${profileCounts.rejected || 0})`}
              </button>
            </div>
          </div>

          {profilesLoading ? (
            <div className="bg-white rounded-[2rem] border border-slate-100 p-10 text-center text-xs font-bold text-slate-400">
              Loading trainer profiles...
            </div>
          ) : filteredProfiles.length === 0 ? (
            <div className="bg-white rounded-[2rem] border border-slate-100 p-10 text-center text-xs font-bold text-slate-400">
              No trainer profiles match your filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProfiles.map((t) => {
                const badgeStyle =
                  APPROVAL_STYLES[t.approvalStatus] || APPROVAL_STYLES.pending;
                return (
                  <div
                    key={t.id}
                    className={`bg-white rounded-[2rem] border p-6 shadow-sm flex flex-col justify-between gap-4 ${
                      t.approvalStatus === "pending"
                        ? "border-amber-300 ring-1 ring-amber-200/60"
                        : "border-slate-100"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={t.profilePicture}
                            alt={t.name}
                            className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                          />
                          <div className="min-w-0">
                            <h3 className="font-serif text-lg font-bold text-slate-900 truncate">
                              {t.name}
                            </h3>
                            <p className="text-xs text-slate-500 truncate">
                              {t.designation}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {t.city} ({t.pincode}) &bull; {t.email}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border shrink-0 ${badgeStyle}`}
                        >
                          {t.approvalStatus}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {(t.specializations || []).slice(0, 3).map((s) => (
                          <span
                            key={s}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                          >
                            {s}
                          </span>
                        ))}
                      </div>

                      {t.recognitionBadges?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {t.recognitionBadges.map((bId) => {
                            const meta = getBadgeMeta(bId);
                            return (
                              <span
                                key={bId}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.className}`}
                              >
                                {meta.label}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {t.reviewedByName && (
                        <p className="text-[11px] text-slate-400">
                          Moderated by: <strong>{t.reviewedByName}</strong>
                          {t.reviewedAt ? ` on ${formatDate(t.reviewedAt)}` : ""}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openTrainerModal(t)}
                        className="px-4 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] cursor-pointer"
                      >
                        Review Profile &amp; Badges
                      </button>

                      {t.linkedinUrl && (
                        <a
                          href={t.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0A66C2] hover:underline"
                        >
                          <Linkedin size={13} />
                          LinkedIn
                        </a>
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
      {/* SUB-TAB 2: CORPORATE REQUIREMENTS & SHORTLISTING             */}
      {/* ============================================================ */}
      {subTab === "requirements" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center shadow-sm">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={reqSearch}
                onChange={(e) => setReqSearch(e.target.value)}
                placeholder="Search requirement, organization, specialization..."
                className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-200 rounded-xl outline-none focus:border-[#0A66C2]"
              />
            </div>

            <div className="md:col-span-6">
              <select
                value={reqFilter}
                onChange={(e) => setReqFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white"
              >
                <option value="all">All Requirement Statuses</option>
                {Object.entries(REQUIREMENT_STATUS_META).map(([k, meta]) => (
                  <option key={k} value={k}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {reqsLoading ? (
            <div className="bg-white rounded-[2rem] border border-slate-100 p-10 text-center text-xs font-bold text-slate-400">
              Loading training requirements...
            </div>
          ) : filteredRequirements.length === 0 ? (
            <div className="bg-white rounded-[2rem] border border-slate-100 p-10 text-center text-xs font-bold text-slate-400">
              No corporate training requirements found.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredRequirements.map((r) => {
                const stMeta = REQUIREMENT_STATUS_META[r.status] || {
                  label: r.status,
                  className: "bg-slate-100 text-slate-700 border-slate-200",
                };

                return (
                  <div
                    key={r.id}
                    className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-lg font-bold text-slate-900">
                          {r.title}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${stMeta.className}`}
                        >
                          {stMeta.label}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#0A66C2] text-[11px] font-bold">
                          {r.specialization}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                        <span className="font-semibold text-slate-800">
                          {r.organizationName}
                        </span>
                        <span>
                          Contact: {r.contactName} ({r.contactEmail})
                        </span>
                        <span>
                          {r.city || "Flexible"} &bull; {r.deliveryMode}
                        </span>
                        <span>
                          Proposals: <strong>{r.applications?.length || 0}</strong>
                        </span>
                      </div>

                      {r.assignedTrainer && (
                        <p className="text-xs font-semibold text-emerald-700">
                          Selected Trainer: {r.assignedTrainer.name} ({r.assignedTrainer.city})
                          {r.reviewedByName ? ` • Selected by ${r.reviewedByName}` : ""}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openRequirementModal(r)}
                        className="px-4 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] cursor-pointer"
                      >
                        Manage &amp; Select Trainer ({r.applications?.length || 0})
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
      {/* SUB-TAB 3: SPEAKING & WEBINAR PROPOSALS                      */}
      {/* ============================================================ */}
      {subTab === "speaking" && (
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
          {speakingLoading ? (
            <div className="p-10 text-center text-xs font-bold text-slate-400">
              Loading speaking proposals...
            </div>
          ) : speakingApps.length === 0 ? (
            <div className="p-10 text-center text-xs font-bold text-slate-400">
              No trainer speaking or webinar proposals submitted yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-black uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-6">Trainer</th>
                    <th className="py-3.5 px-4">Proposed Topic</th>
                    <th className="py-3.5 px-4">Format</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {speakingApps.map((app) => {
                    const stMeta = SPEAKING_STATUS_META[app.status] || {
                      label: app.status,
                      className: "bg-slate-100 text-slate-700 border-slate-200",
                    };
                    return (
                      <tr key={app.id} className="hover:bg-slate-50/60">
                        <td className="py-4 px-6">
                          <p className="font-bold text-slate-900">
                            {app.trainer?.name || "Trainer"}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {app.trainer?.city} &bull; {app.trainer?.email}
                          </p>
                        </td>
                        <td className="py-4 px-4">
                          <p className="font-semibold text-slate-900">
                            {app.proposedTopic}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {app.opportunityTitle}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-slate-600">
                          {app.eventType}
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${stMeta.className}`}
                          >
                            {stMeta.label}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <button
                            type="button"
                            onClick={() => openSpeakingModal(app)}
                            className="px-3.5 py-1.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b]"
                          >
                            Review
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: TRAINER APPROVAL & BADGES (COMPLETE DATA + STICKY FOOTER) */}
      {/* ============================================================ */}
      {selectedTrainer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col">
            {/* Fixed Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-start justify-between gap-4 bg-white">
              <div className="flex items-center gap-3.5">
                {selectedTrainer.profilePicture ? (
                  <img
                    src={selectedTrainer.profilePicture}
                    alt={selectedTrainer.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center font-bold text-slate-400 shrink-0">
                    {selectedTrainer.name?.charAt(0)?.toUpperCase() || "T"}
                  </div>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-xl font-bold text-slate-900">
                      {selectedTrainer.name}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                        APPROVAL_STYLES[selectedTrainer.approvalStatus] ||
                        APPROVAL_STYLES.pending
                      }`}
                    >
                      {selectedTrainer.approvalStatus}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 font-semibold mt-0.5">
                    {selectedTrainer.designation || "Not provided"}{" "}
                    {selectedTrainer.organizationOrIndependent
                      ? `· ${selectedTrainer.organizationOrIndependent}`
                      : ""}
                  </p>
                  {selectedTrainer.applicationReference && (
                    <p className="text-[11px] font-mono text-[#0A66C2] mt-0.5">
                      Ref: {selectedTrainer.applicationReference}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrainer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Close trainer review modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Independently Scrollable Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto overscroll-contain">
              {/* 1. Personal & Contact Details */}
              <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-2.5 text-xs">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  1. Personal &amp; Contact Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block">Full Name</span>
                    <span className="font-bold text-slate-900">
                      {selectedTrainer.name || "Not provided"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Email Address</span>
                    <span className="font-bold text-slate-900 break-all">
                      {selectedTrainer.email || "Not provided"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">City</span>
                    <span className="font-bold text-slate-900">
                      {selectedTrainer.city || "Not provided"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Pincode / Postal Code</span>
                    <span className="font-bold text-slate-900">
                      {selectedTrainer.pincode || "Not provided"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Professional & Practice Details */}
              <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-2.5 text-xs">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  2. Professional &amp; Practice Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block">Designation</span>
                    <span className="font-bold text-slate-900">
                      {selectedTrainer.designation || "Not provided"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Organisation / Practice</span>
                    <span className="font-bold text-slate-900">
                      {selectedTrainer.organizationOrIndependent || "Not provided"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Headline</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTrainer.headline || "Not provided"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Geographical Coverage</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTrainer.geographicalCoverage || "Not provided"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Delivery Modes</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTrainer.deliveryModes?.length
                        ? selectedTrainer.deliveryModes.join(", ")
                        : "Not provided"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Languages</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTrainer.languages?.length
                        ? selectedTrainer.languages.join(", ")
                        : "Not provided"}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block">Industry Experience</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTrainer.industryExperience?.length
                        ? selectedTrainer.industryExperience.join(", ")
                        : "Not provided"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Qualifications & Experience */}
              <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-2.5 text-xs">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  3. Qualifications &amp; Experience
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block">Total Work Experience</span>
                    <span className="font-bold text-slate-900">
                      {selectedTrainer.totalExperienceYears ?? "Not provided"} yrs
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Training Facilitation Experience</span>
                    <span className="font-bold text-slate-900">
                      {selectedTrainer.trainingExperienceYears ?? "Not provided"} yrs
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-slate-400 block mb-1">Specializations</span>
                    {selectedTrainer.specializations?.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {selectedTrainer.specializations.map((s) => (
                          <span
                            key={s}
                            className="px-2.5 py-0.5 rounded-lg bg-white border border-slate-200 font-semibold text-slate-800"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-500">Not provided</span>
                    )}
                  </div>
                  <div>
                    <span className="text-slate-400 block">Certifications</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTrainer.certifications?.length
                        ? selectedTrainer.certifications.join(", ")
                        : "Not provided"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Corporate Clients Served</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTrainer.corporateClientsServed?.length
                        ? selectedTrainer.corporateClientsServed.join(", ")
                        : "Not provided"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4. Profile & Portfolio Content */}
              <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-3 text-xs">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  4. Profile &amp; Portfolio Content
                </h4>
                <div>
                  <span className="text-slate-400 block mb-1">Facilitator Bio</span>
                  <p className="text-slate-700 whitespace-pre-line">
                    {selectedTrainer.bio || "Not provided"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">Speaking Topics</span>
                  <p className="font-semibold text-slate-800">
                    {selectedTrainer.speakingTopics?.length
                      ? selectedTrainer.speakingTopics.join(", ")
                      : "Not provided"}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">
                    Structured Training Portfolio Modules ({selectedTrainer.portfolioModules?.length || 0})
                  </span>
                  {selectedTrainer.portfolioModules?.length ? (
                    <div className="space-y-2">
                      {selectedTrainer.portfolioModules.map((mod, idx) => (
                        <div
                          key={mod.id || idx}
                          className="p-3 rounded-xl bg-white border border-slate-200 space-y-1"
                        >
                          <p className="font-bold text-slate-900">{mod.title}</p>
                          <p className="text-slate-500">
                            Audience: {mod.targetAudience || "Not provided"} · Duration:{" "}
                            {mod.duration || "Not provided"}
                          </p>
                          {mod.methodology && (
                            <p className="text-slate-600">
                              Methodology: {mod.methodology}
                            </p>
                          )}
                          {mod.keyOutcomes && (
                            <p className="text-slate-600">
                              Outcomes: {mod.keyOutcomes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-slate-500">Not provided</span>
                  )}
                </div>
                <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-2.5 text-slate-800">
                  <strong>Private Commercials Note (Admin Only): </strong>
                  {selectedTrainer.commercialsNote || "Not provided"}
                </div>
              </div>

              {/* 5. Supporting Documents & Links */}
              <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-2.5 text-xs">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  5. Supporting Documents &amp; Links
                </h4>
                <div className="flex flex-wrap gap-3">
                  {selectedTrainer.linkedinUrl ? (
                    <a
                      href={selectedTrainer.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 font-bold text-[#0A66C2] hover:border-[#0A66C2]"
                    >
                      <Linkedin size={13} />
                      LinkedIn Profile
                      <ExternalLink size={12} />
                    </a>
                  ) : (
                    <span className="text-slate-500">LinkedIn: Not provided</span>
                  )}

                  {selectedTrainer.portfolioUrl ? (
                    <a
                      href={selectedTrainer.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 font-bold text-[#0A66C2] hover:border-[#0A66C2]"
                    >
                      Portfolio / Website
                      <ExternalLink size={12} />
                    </a>
                  ) : (
                    <span className="text-slate-500">
                      Portfolio Website: Not provided
                    </span>
                  )}

                  {selectedTrainer.profilePicture ? (
                    <a
                      href={selectedTrainer.profilePicture}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 hover:border-slate-400"
                    >
                      View Full Profile Photo
                      <ExternalLink size={12} />
                    </a>
                  ) : (
                    <span className="text-slate-500">Photo: Not provided</span>
                  )}
                </div>
              </div>

              {/* 6. Privacy & Consent Choices */}
              <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-2 text-xs">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  6. Privacy &amp; DPDP Consent Choices
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block">Privacy Notice</span>
                    <span className="font-bold text-slate-800">
                      {selectedTrainer.privacyNoticeAccepted
                        ? "Acknowledged"
                        : "Not Recorded"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Public Profile Consent</span>
                    <span className="font-bold text-slate-800">
                      {selectedTrainer.publicProfileConsent
                        ? selectedTrainer.isProfilePublished === false
                          ? "Granted (Currently Unpublished by Trainer)"
                          : "Granted"
                        : "Declined / Not Recorded"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Marketing Opt-In</span>
                    <span className="font-bold text-slate-800">
                      {selectedTrainer.marketingConsent
                        ? "Opted In"
                        : "Not Opted In / Declined"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 7. Application & Review History */}
              <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-2 text-xs">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                  7. Application &amp; Review History
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block">Submitted On</span>
                    <span className="font-semibold text-slate-800">
                      {formatDate(selectedTrainer.createdAt)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Last Reviewed By</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTrainer.reviewedByName || "Not yet reviewed"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Reviewed At</span>
                    <span className="font-semibold text-slate-800">
                      {selectedTrainer.reviewedAt
                        ? formatDate(selectedTrainer.reviewedAt)
                        : "Not yet reviewed"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Badges & Moderation Controls */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-700">
                  Recognition Badges
                </label>
                <div className="flex flex-wrap gap-2">
                  {TRAINER_RECOGNITION_BADGES.map((b) => {
                    const active = selectedTrainer.editBadges.includes(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => toggleBadge(b.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          active
                            ? "bg-[#0A66C2] text-white border-[#0A66C2]"
                            : "bg-white text-slate-600 border-slate-200"
                        }`}
                      >
                        {b.label}
                      </button>
                    );
                  })}
                </div>
                <label className="flex items-center gap-2 pt-1 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={selectedTrainer.editFeatured}
                    onChange={(e) =>
                      setSelectedTrainer({
                        ...selectedTrainer,
                        editFeatured: e.target.checked,
                      })
                    }
                  />
                  Feature this Trainer of the Month (prioritized in directory)
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Admin Review Notes (Visible to Trainer)
                </label>
                <textarea
                  rows={2}
                  value={selectedTrainer.editNotes}
                  onChange={(e) =>
                    setSelectedTrainer({
                      ...selectedTrainer,
                      editNotes: e.target.value,
                    })
                  }
                  placeholder="Notes on profile verification or feedback..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            {/* Sticky Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={trainerSaving}
                  onClick={() => handleTrainerDecision("approved")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
                >
                  <CheckCircle2 size={14} />
                  Approve Trainer
                </button>
                <button
                  type="button"
                  disabled={trainerSaving}
                  onClick={() => handleTrainerDecision("rejected")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 disabled:opacity-60 cursor-pointer"
                >
                  <XCircle size={14} />
                  Reject with Notes
                </button>
              </div>

              <button
                type="button"
                disabled={trainerSaving}
                onClick={() => handleTrainerDecision(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black disabled:opacity-60 cursor-pointer"
              >
                {trainerSaving ? "Saving..." : "Save Badges & Settings"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: REQUIREMENT REVIEW & TRAINER SHORTLISTING/SELECTION   */}
      {/* ============================================================ */}
      {selectedReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-3xl w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#0A66C2]">
                  {selectedReq.organizationName} &bull; {selectedReq.specialization}
                </span>
                <h3 className="font-serif text-xl font-bold text-slate-900 mt-0.5">
                  {selectedReq.title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Contact: {selectedReq.contactName} ({selectedReq.contactEmail}
                  {selectedReq.contactPhone ? ` • ${selectedReq.contactPhone}` : ""})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReq(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="bg-slate-50 rounded-2xl border border-slate-100 p-4 space-y-2 text-xs">
              <div className="flex flex-wrap gap-4">
                <span>
                  <strong>City:</strong> {selectedReq.city || "Flexible"}
                </span>
                <span>
                  <strong>Mode:</strong> {selectedReq.deliveryMode}
                </span>
                <span>
                  <strong>Participants:</strong>{" "}
                  {selectedReq.participantCount || "Not specified"}
                </span>
                <span>
                  <strong>Dates:</strong> {selectedReq.preferredDates || "Flexible"}
                </span>
              </div>
              {selectedReq.budgetRange && (
                <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                  <strong>Private Budget Range:</strong> {selectedReq.budgetRange}
                </p>
              )}
              <p className="text-slate-700 whitespace-pre-line">
                {selectedReq.description}
              </p>
            </div>

            {/* Workflow Status Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Requirement Workflow Status
                </label>
                <select
                  value={selectedReq.editStatus}
                  onChange={(e) =>
                    setSelectedReq({ ...selectedReq, editStatus: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
                >
                  {Object.entries(REQUIREMENT_STATUS_META).map(([k, meta]) => (
                    <option key={k} value={k}>
                      {meta.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Internal / Admin Notes
                </label>
                <input
                  type="text"
                  value={selectedReq.editAdminNotes}
                  onChange={(e) =>
                    setSelectedReq({
                      ...selectedReq,
                      editAdminNotes: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap gap-2">
                {selectedReq.status !== "open_for_trainers" && (
                  <button
                    type="button"
                    disabled={reqSaving}
                    onClick={() => handleSaveRequirement("open_for_trainers")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700"
                  >
                    Publish as Open for Trainers
                  </button>
                )}
                <button
                  type="button"
                  disabled={reqSaving}
                  onClick={() => handleSaveRequirement(null)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black"
                >
                  {reqSaving ? "Saving..." : "Save Requirement Status"}
                </button>
              </div>
            </div>

            {/* Trainer Proposals / Shortlisting */}
            <div className="border-t border-slate-100 pt-4 space-y-3">
              <h4 className="font-serif text-base font-bold text-slate-900">
                Trainer Applications ({selectedReq.applications?.length || 0})
              </h4>

              {!selectedReq.applications || selectedReq.applications.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No trainer proposals yet. Publish this requirement as &ldquo;Open for Trainers&rdquo; so matching approved trainers can apply.
                </p>
              ) : (
                <div className="space-y-3">
                  {selectedReq.applications.map((app) => {
                    const appMeta =
                      ASSIGNMENT_APPLICATION_STATUS_META[app.status] || {
                        label: app.status,
                        className: "bg-slate-100 text-slate-700 border-slate-200",
                      };
                    return (
                      <div
                        key={app.id}
                        className="rounded-2xl border border-slate-200 p-4 space-y-2 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-slate-900">
                              {app.trainer?.name || "Trainer"} ({app.trainer?.city})
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {app.trainer?.designation} &bull; {app.trainer?.email}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${appMeta.className}`}
                          >
                            {appMeta.label}
                          </span>
                        </div>

                        <p className="text-slate-700">
                          <strong>Approach:</strong> {app.proposedApproach}
                        </p>
                        <div className="flex flex-wrap gap-4 text-slate-600">
                          <span>
                            <strong>Availability:</strong> {app.availability}
                          </span>
                          {app.proposedCommercials && (
                            <span className="text-amber-800">
                              <strong>Quote:</strong> {app.proposedCommercials}
                            </span>
                          )}
                        </div>
                        {app.reviewedByName && (
                          <p className="text-[11px] text-slate-400">
                            Reviewed by: {app.reviewedByName}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleApplicationStatus(app.id, "shortlisted")
                            }
                            className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold hover:bg-indigo-100"
                          >
                            Shortlist
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleApplicationStatus(app.id, "selected")
                            }
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700"
                          >
                            Select Trainer
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleApplicationStatus(app.id, "not_selected")
                            }
                            className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold hover:bg-rose-100"
                          >
                            Not Selected
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: SPEAKING PROPOSAL REVIEW                              */}
      {/* ============================================================ */}
      {selectedSpeaking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveSpeaking}
            className="bg-white rounded-[2rem] border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold text-[#0A66C2]">
                  {selectedSpeaking.trainer?.name} &bull;{" "}
                  {selectedSpeaking.eventType}
                </p>
                <h3 className="font-serif text-xl font-bold text-slate-900 mt-0.5">
                  {selectedSpeaking.proposedTopic}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSpeaking(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {selectedSpeaking.abstract && (
              <p className="text-xs text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-100">
                {selectedSpeaking.abstract}
              </p>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Proposal Status
              </label>
              <select
                value={selectedSpeaking.editStatus}
                onChange={(e) =>
                  setSelectedSpeaking({
                    ...selectedSpeaking,
                    editStatus: e.target.value,
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white"
              >
                {Object.entries(SPEAKING_STATUS_META).map(([k, meta]) => (
                  <option key={k} value={k}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Review / Scheduling Notes
              </label>
              <textarea
                rows={3}
                value={selectedSpeaking.editNotes}
                onChange={(e) =>
                  setSelectedSpeaking({
                    ...selectedSpeaking,
                    editNotes: e.target.value,
                  })
                }
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedSpeaking(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={speakingSaving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-60"
              >
                <Send size={14} />
                {speakingSaving ? "Saving..." : "Save Proposal Status"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
