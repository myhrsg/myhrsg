import React, { useEffect, useState, useCallback, useRef } from "react";
import { useOutletContext } from "react-router-dom";
import ImageKit from "imagekit-javascript";
import {
  Building2,
  Globe,
  Save,
  Send,
  Eye,
  X,
  UserPlus,
  Mail,
  ShieldCheck,
  UserX,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Upload,
  Lock,
  Info,
  Pencil,
} from "lucide-react";
import { api } from "../../services/api.js";
import DeleteAccountSection from "../../components/DeleteAccountSection.jsx";

const imagekit = new ImageKit({
  publicKey: "public_B+2/j8qQP/Gd5dggjt/QYzhXTTs=",
  urlEndpoint: "https://ik.imagekit.io/eghvqjnt4",
});

const PROFILE_STATUS_BADGES = {
  draft: {
    label: "Draft",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
  pending_review: {
    label: "Pending Review",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  published: {
    label: "Published",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
};

const REP_STATUS_BADGES = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  invited: "bg-blue-50 text-[#0A66C2] border-blue-200",
  deactivated: "bg-slate-100 text-slate-500 border-slate-200",
};

const MyOrganisation = () => {
  const {
    organisation,
    isCorpAdmin,
    tierConfig,
    refreshDashboard,
  } = useOutletContext();

  const [formData, setFormData] = useState({
    name: "",
    website: "",
    logoUrl: "",
    description: "",
    hrInitiatives: "",
    achievements: "",
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [isEditingOrg, setIsEditingOrg] = useState(false);
  const [orgFieldErrors, setOrgFieldErrors] = useState({});
  const [logoUploading, setLogoUploading] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState({
    type: "",
    message: "",
  });
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const logoFileInputRef = useRef(null);

  // Representatives state (for corp_admin)
  const [reps, setReps] = useState([]);
  const [repCounts, setRepCounts] = useState(null);
  const [repsLoading, setRepsLoading] = useState(false);
  const [repFeedback, setRepFeedback] = useState({ type: "", message: "" });

  // Invite modal state
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    name: "",
    email: "",
    designation: "",
  });
  const [inviting, setInviting] = useState(false);

  // Deactivate confirmation state
  const [confirmDeactivate, setConfirmDeactivate] = useState(null);
  const [updatingRepId, setUpdatingRepId] = useState(null);

  useEffect(() => {
    if (organisation) {
      setFormData({
        name: organisation.name || "",
        website: organisation.website || "",
        logoUrl: organisation.logoUrl || "",
        description: organisation.description || "",
        hrInitiatives: organisation.hrInitiatives || "",
        achievements: organisation.achievements || "",
      });
    }
  }, [organisation]);

  const loadRepresentatives = useCallback(async () => {
    if (!isCorpAdmin) return;
    setRepsLoading(true);
    try {
      const data = await api.getCorporateRepresentatives();
      setReps(data.representatives || []);
      setRepCounts(data.counts || null);
    } catch (err) {
      setRepFeedback({
        type: "error",
        message:
          err.response?.data?.error || "Failed to load representatives.",
      });
    } finally {
      setRepsLoading(false);
    }
  }, [isCorpAdmin]);

  useEffect(() => {
    loadRepresentatives();
  }, [loadRepresentatives]);

  const resetOrgForm = () => {
    if (organisation) {
      setFormData({
        name: organisation.name || "",
        website: organisation.website || "",
        logoUrl: organisation.logoUrl || "",
        description: organisation.description || "",
        hrInitiatives: organisation.hrInitiatives || "",
        achievements: organisation.achievements || "",
      });
    }
    setOrgFieldErrors({});
  };

  const handleProfileSave = async (action) => {
    if (!isCorpAdmin || !isEditingOrg || profileSaving) return;
    if (!String(formData.name || "").trim()) {
      setOrgFieldErrors({ name: "Company Name is required." });
      return;
    }
    setOrgFieldErrors({});
    setProfileSaving(true);
    setProfileFeedback({ type: "", message: "" });
    try {
      const res = await api.updateCorporateOrganisation({
        ...formData,
        action,
      });
      setProfileFeedback({
        type: "success",
        message: res.message,
      });
      setIsEditingOrg(false);
      await refreshDashboard();
    } catch (err) {
      setProfileFeedback({
        type: "error",
        message:
          err.response?.data?.error || "Failed to save organisation profile.",
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUploading(true);
    setProfileFeedback({ type: "", message: "" });
    try {
      const authParams = await api.getImageKitAuth();
      const response = await imagekit.upload({
        file,
        fileName: file.name,
        signature: authParams.signature,
        token: authParams.token,
        expire: authParams.expire,
        folder: "/CorporateLogos",
      });
      setFormData((prev) => ({ ...prev, logoUrl: response.url }));
    } catch (err) {
      setProfileFeedback({
        type: "error",
        message: "Logo upload failed. You can paste a Logo URL directly.",
      });
    } finally {
      setLogoUploading(false);
      if (logoFileInputRef.current) logoFileInputRef.current.value = "";
    }
  };

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    setInviting(true);
    setRepFeedback({ type: "", message: "" });
    try {
      const res = await api.inviteCorporateRepresentative(inviteForm);
      setRepFeedback({ type: "success", message: res.message });
      setInviteForm({ name: "", email: "", designation: "" });
      setShowInviteModal(false);
      await Promise.all([loadRepresentatives(), refreshDashboard()]);
    } catch (err) {
      setRepFeedback({
        type: "error",
        message:
          err.response?.data?.error || "Failed to invite representative.",
      });
    } finally {
      setInviting(false);
    }
  };

  const handleResendInvite = async (memberId) => {
    setUpdatingRepId(memberId);
    setRepFeedback({ type: "", message: "" });
    try {
      const res = await api.updateCorporateRepresentative(memberId, {
        action: "resend_invite",
      });
      setRepFeedback({ type: "success", message: res.message });
    } catch (err) {
      setRepFeedback({
        type: "error",
        message: err.response?.data?.error || "Failed to resend invitation.",
      });
    } finally {
      setUpdatingRepId(null);
    }
  };

  const handleDeactivateConfirm = async () => {
    if (!confirmDeactivate) return;
    setUpdatingRepId(confirmDeactivate.id);
    setRepFeedback({ type: "", message: "" });
    try {
      const res = await api.updateCorporateRepresentative(
        confirmDeactivate.id,
        { status: "deactivated" }
      );
      setRepFeedback({ type: "success", message: res.message });
      setConfirmDeactivate(null);
      await Promise.all([loadRepresentatives(), refreshDashboard()]);
    } catch (err) {
      setRepFeedback({
        type: "error",
        message:
          err.response?.data?.error || "Failed to deactivate representative.",
      });
    } finally {
      setUpdatingRepId(null);
    }
  };

  const profileStatusMeta =
    PROFILE_STATUS_BADGES[organisation?.profileStatus] ||
    PROFILE_STATUS_BADGES.draft;

  return (
    <div className="space-y-10">
      <div>
        <span className="text-[10px] font-black uppercase tracking-[0.25em] text-primary block mb-1">
          Organisation Workspace
        </span>
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900">
          My Organisation
        </h1>
      </div>

      {/* Company Profile Section */}
      <section className="bg-white rounded-[2rem] p-7 sm:p-10 border border-slate-100 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
                Company Profile
              </h2>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold border ${profileStatusMeta.className}`}
              >
                Status: {profileStatusMeta.label}
              </span>
              {!isEditingOrg && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                  <Lock size={11} />
                  Locked
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              Changes submitted for review are moderated by the myHRSG admin
              team before public listing.
            </p>
          </div>
          {isCorpAdmin && !isEditingOrg && (
            <button
              type="button"
              onClick={() => {
                resetOrgForm();
                setProfileFeedback({ type: "", message: "" });
                setIsEditingOrg(true);
              }}
              aria-label="Edit Profile"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-primary text-white text-xs font-bold transition-colors shadow-sm cursor-pointer"
            >
              <Pencil size={14} />
              Edit Profile
            </button>
          )}
        </div>

        {organisation?.profileReviewNotes &&
          organisation?.profileStatus !== "published" && (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-medium">
              <AlertCircle size={16} className="text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">myHRSG Moderation Feedback</p>
                <p className="mt-0.5 text-amber-800 whitespace-pre-line">
                  {organisation.profileReviewNotes}
                </p>
              </div>
            </div>
          )}

        {!isCorpAdmin && (
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium">
            <Lock size={16} className="text-slate-500 shrink-0 mt-0.5" />
            <span>
              You are signed in as a <strong>Nominated Representative</strong>.
              Only the Corporate Account Admin can edit company details.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label
              htmlFor="orgName"
              className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1"
            >
              Company Name {isEditingOrg && <span className="text-red-500">*</span>}
            </label>
            <input
              id="orgName"
              type="text"
              autoComplete="organization"
              disabled={!isCorpAdmin || !isEditingOrg}
              value={formData.name}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, name: e.target.value }));
                if (orgFieldErrors.name) setOrgFieldErrors({});
              }}
              className={`w-full px-4 py-3.5 rounded-xl bg-slate-50 border ${
                orgFieldErrors.name ? "border-red-500" : "border-slate-200 focus:border-primary"
              } text-sm font-semibold text-slate-900 focus:bg-white outline-none disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed`}
            />
            {orgFieldErrors.name && (
              <p className="text-xs font-semibold text-red-600 pl-1">
                {orgFieldErrors.name}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="orgWebsite"
              className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1"
            >
              Website
            </label>
            <input
              id="orgWebsite"
              type="url"
              autoComplete="url"
              disabled={!isCorpAdmin || !isEditingOrg}
              value={formData.website}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, website: e.target.value }))
              }
              placeholder="https://company.com"
              className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:border-primary focus:bg-white outline-none disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        {/* Logo URL + Upload */}
        <div className="space-y-2">
          <label
            htmlFor="orgLogo"
            className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1"
          >
            Company Logo URL
          </label>
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            {formData.logoUrl && (
              <div className="w-12 h-12 rounded-xl border border-slate-200 bg-slate-50 p-1 shrink-0 flex items-center justify-center overflow-hidden">
                <img
                  src={formData.logoUrl}
                  alt={formData.name || "Organisation Logo"}
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            )}
            <input
              id="orgLogo"
              type="url"
              disabled={!isCorpAdmin || !isEditingOrg}
              value={formData.logoUrl}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, logoUrl: e.target.value }))
              }
              placeholder="https://..."
              className="flex-1 px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:border-primary focus:bg-white outline-none disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed"
            />
            {isCorpAdmin && isEditingOrg && (
              <>
                <input
                  ref={logoFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={logoUploading}
                  onClick={() => logoFileInputRef.current?.click()}
                  className="px-4 py-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                >
                  {logoUploading ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Upload size={15} />
                  )}
                  Upload Logo
                </button>
              </>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="orgDesc"
            className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1"
          >
            Company Introduction
          </label>
          <textarea
            id="orgDesc"
            rows={3}
            disabled={!isCorpAdmin || !isEditingOrg}
            value={formData.description}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="Describe your organisation, culture, and industry focus..."
            className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:border-primary focus:bg-white outline-none resize-none disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label
              htmlFor="orgInitiatives"
              className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1"
            >
              HR Initiatives
            </label>
            <textarea
              id="orgInitiatives"
              rows={3}
              disabled={!isCorpAdmin || !isEditingOrg}
              value={formData.hrInitiatives}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  hrInitiatives: e.target.value,
                }))
              }
              placeholder="Key L&D, DEI, wellness, or talent programs..."
              className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:border-primary focus:bg-white outline-none resize-none disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="orgAchievements"
              className="text-[10px] font-black uppercase tracking-widest text-slate-500 pl-1"
            >
              Achievements &amp; Recognition
            </label>
            <textarea
              id="orgAchievements"
              rows={3}
              disabled={!isCorpAdmin || !isEditingOrg}
              value={formData.achievements}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  achievements: e.target.value,
                }))
              }
              placeholder="Notable HR awards, milestones, or employer certifications..."
              className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:border-primary focus:bg-white outline-none resize-none disabled:bg-slate-100/70 disabled:text-slate-600 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        {profileFeedback.message && (
          <div
            className={`flex items-start gap-2.5 p-4 rounded-xl text-xs sm:text-sm font-bold ${
              profileFeedback.type === "success"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {profileFeedback.type === "success" ? (
              <CheckCircle2 size={17} className="shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={17} className="shrink-0 mt-0.5" />
            )}
            <span>{profileFeedback.message}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowPreviewModal(true)}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
          >
            <Eye size={15} />
            Preview Public Card
          </button>

          {isCorpAdmin && isEditingOrg && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={profileSaving}
                onClick={() => {
                  resetOrgForm();
                  setIsEditingOrg(false);
                }}
                className="px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={profileSaving}
                onClick={() => handleProfileSave("save_draft")}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Save size={15} />
                Save Draft
              </button>
              <button
                type="button"
                disabled={profileSaving}
                onClick={() => handleProfileSave("submit_review")}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-primary/20 transition-all disabled:opacity-60 cursor-pointer"
              >
                {profileSaving ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Send size={15} />
                )}
                Submit for Review
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Nominated Representatives Section */}
      <section
        id="representatives"
        className="bg-white rounded-[2rem] p-7 sm:p-10 border border-slate-100 shadow-sm space-y-6 scroll-mt-24"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
              Nominated Representatives
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
              Membership remains linked to your organisation even if
              representatives change.
            </p>
          </div>

          {isCorpAdmin && (
            <button
              type="button"
              onClick={() => {
                setRepFeedback({ type: "", message: "" });
                setShowInviteModal(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-primary/20 transition-all shrink-0 cursor-pointer"
            >
              <UserPlus size={15} />
              Invite Representative
            </button>
          )}
        </div>

        <div className="flex items-start gap-3 p-4 rounded-2xl bg-blue-50/70 border border-blue-100 text-xs sm:text-sm text-slate-700 font-medium">
          <Info size={17} className="text-primary shrink-0 mt-0.5" />
          <span>
            {typeof organisation?.maxRepresentatives === "number"
              ? `Configured representative limit: ${repCounts?.occupiedSeats ?? 0} of ${organisation.maxRepresentatives} seats used.`
              : "Representative seat limits are configured per your organisation's onboarding policy."}
          </span>
        </div>

        {repFeedback.message && (
          <div
            className={`flex items-start gap-2.5 p-4 rounded-xl text-xs sm:text-sm font-bold ${
              repFeedback.type === "success"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {repFeedback.type === "success" ? (
              <CheckCircle2 size={17} className="shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={17} className="shrink-0 mt-0.5" />
            )}
            <span>{repFeedback.message}</span>
          </div>
        )}

        {!isCorpAdmin ? (
          <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 text-sm text-slate-600 font-medium flex items-center gap-3">
            <Lock size={18} className="text-slate-400 shrink-0" />
            <span>
              Representative management is restricted to your Corporate Account
              Admin.
            </span>
          </div>
        ) : repsLoading ? (
          <div className="py-10 flex items-center justify-center text-slate-400 text-xs font-bold uppercase tracking-widest gap-2">
            <Loader2 size={18} className="animate-spin text-primary" />
            Loading Representatives...
          </div>
        ) : reps.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 font-medium">
            No representatives added yet. Invite your first colleague above.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 px-4">Designation</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {reps.map((rep) => (
                  <tr key={rep.id} className="hover:bg-slate-50/60">
                    <td className="py-4 pr-4 font-bold text-slate-900">
                      {rep.name}
                    </td>
                    <td className="py-4 px-4 text-slate-600 font-medium">
                      {rep.designation || "—"}
                    </td>
                    <td className="py-4 px-4 text-slate-600 font-medium">
                      {rep.email}
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700">
                        <ShieldCheck size={11} />
                        {rep.role === "corp_admin" ? "Admin" : "Representative"}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border capitalize ${
                          REP_STATUS_BADGES[rep.status] ||
                          REP_STATUS_BADGES.invited
                        }`}
                      >
                        {rep.status}
                      </span>
                    </td>
                    <td className="py-4 pl-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {rep.status === "invited" && (
                          <button
                            type="button"
                            disabled={updatingRepId === rep.id}
                            onClick={() => handleResendInvite(rep.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:border-primary hover:text-primary transition-colors cursor-pointer"
                          >
                            <RefreshCw size={12} />
                            Resend Invite
                          </button>
                        )}
                        {rep.status !== "deactivated" && (
                          <button
                            type="button"
                            disabled={updatingRepId === rep.id}
                            onClick={() => setConfirmDeactivate(rep)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          >
                            <UserX size={12} />
                            Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Account Deletion (Personal Representative Account Only — Keeps Organisation Intact) */}
      <DeleteAccountSection
        accountLabel="myHRSG corporate representative account"
        isCorporateRep
        organisationName={organisation?.name}
      />

      {/* Public Card Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-[2rem] max-w-lg w-full p-8 shadow-2xl border border-slate-100 relative">
            <button
              type="button"
              onClick={() => setShowPreviewModal(false)}
              aria-label="Close preview"
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X size={18} />
            </button>

            <span className="text-[10px] font-black uppercase tracking-widest text-primary block mb-4">
              Public Listing Card Preview
            </span>

            <div className="p-6 rounded-2xl border border-slate-200 bg-[#F8FAFC] space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden p-1.5 shrink-0">
                  {formData.logoUrl ? (
                    <img
                      src={formData.logoUrl}
                      alt={formData.name || "Logo"}
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <Building2 size={24} className="text-primary" />
                  )}
                </div>
                <div>
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-slate-900 text-white">
                    {tierConfig.name}
                  </span>
                  <h3 className="font-serif font-bold text-xl text-slate-900 mt-1">
                    {formData.name || "Your Organisation"}
                  </h3>
                </div>
              </div>

              <p className="text-sm text-slate-600 font-medium leading-relaxed">
                {formData.description ||
                  "Add a company introduction to showcase your organisation across the myHRSG ecosystem."}
              </p>

              {formData.website && (
                <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                  <Globe size={13} />
                  <span>{formData.website}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Invite Representative Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-[2rem] max-w-md w-full p-8 shadow-2xl border border-slate-100 relative">
            <button
              type="button"
              onClick={() => setShowInviteModal(false)}
              aria-label="Close modal"
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="text-2xl font-serif font-bold text-slate-900 mb-2">
              Invite Representative
            </h3>
            <p className="text-xs text-slate-500 font-medium mb-6">
              Nominate a colleague from {organisation?.name} to access the
              Corporate Dashboard.
            </p>

            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={inviteForm.name}
                  onChange={(e) =>
                    setInviteForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Rohan Verma"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:border-primary focus:bg-white outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={inviteForm.email}
                  onChange={(e) =>
                    setInviteForm((prev) => ({
                      ...prev,
                      email: e.target.value,
                    }))
                  }
                  placeholder="rohan@company.com"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:border-primary focus:bg-white outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                  Designation
                </label>
                <input
                  type="text"
                  value={inviteForm.designation}
                  onChange={(e) =>
                    setInviteForm((prev) => ({
                      ...prev,
                      designation: e.target.value,
                    }))
                  }
                  placeholder="HR Business Partner"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:border-primary focus:bg-white outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inviting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark disabled:opacity-60 cursor-pointer"
                >
                  {inviting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Mail size={14} />
                  )}
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deactivate Confirmation Modal */}
      {confirmDeactivate && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-[2rem] max-w-md w-full p-8 shadow-2xl border border-slate-100">
            <h3 className="text-xl font-serif font-bold text-slate-900 mb-2">
              Deactivate Representative?
            </h3>
            <p className="text-sm text-slate-600 font-medium mb-6 leading-relaxed">
              Are you sure you want to deactivate{" "}
              <strong>{confirmDeactivate.name}</strong> (
              {confirmDeactivate.email})? Their corporate portal access will be
              revoked, while your organisation's membership and data remain
              completely intact.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeactivate(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updatingRepId === confirmDeactivate.id}
                onClick={handleDeactivateConfirm}
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
              >
                {updatingRepId === confirmDeactivate.id
                  ? "Deactivating..."
                  : "Confirm Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrganisation;
