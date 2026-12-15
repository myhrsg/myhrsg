import React, { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import ImageKit from "imagekit-javascript";
import {
  AlertCircle,
  CheckCircle2,
  FileDown,
  GraduationCap,
  Layers,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { api } from "../../services/api.js";
import {
  DELIVERY_MODES,
  TRAINER_SPECIALIZATIONS,
} from "../../config/trainerNetworkConfig.js";
import { downloadTrainerPortfolioPdf } from "../../utils/trainerPdfExport.js";
import {
  validateTrainerForm,
  getValidationBannerText,
  scrollToFirstInvalidField,
} from "../../utils/formValidation.js";

const imagekit = new ImageKit({
  publicKey: "public_B+2/j8qQP/Gd5dggjt/QYzhXTTs=",
  urlEndpoint: "https://ik.imagekit.io/eghvqjnt4",
});

const EMPTY_MODULE = {
  title: "",
  targetAudience: "",
  duration: "",
  methodology: "",
  keyOutcomes: "",
};

export default function TrainerProfileEditor() {
  const { trainer, setTrainer, refreshTrainerWorkspace } = useOutletContext();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("identity"); // "identity" | "portfolio"
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    linkedinUrl: "",
    city: "",
    pincode: "",
    profilePicture: "",
    headline: "",
    designation: "",
    organizationOrIndependent: "Independent Trainer",
    totalExperienceYears: "0",
    trainingExperienceYears: "0",
    specializations: [],
    industryExperience: "",
    geographicalCoverage: "",
    deliveryModes: ["Online"],
    languages: "",
    corporateClientsServed: "",
    certifications: "",
    bio: "",
    portfolioUrl: "",
    commercialsNote: "",
    speakingTopics: "",
    portfolioModules: [],
  });

  const resetFormFromTrainer = (t = trainer) => {
    if (!t) return;
    setFormData({
      name: t.name || "",
      email: t.email || "",
      linkedinUrl: t.linkedinUrl || "",
      city: t.city || "",
      pincode: t.pincode || "",
      profilePicture: t.profilePicture || "",
      headline: t.headline || "",
      designation: t.designation || "",
      organizationOrIndependent:
        t.organizationOrIndependent || "Independent Trainer",
      totalExperienceYears: String(t.totalExperienceYears ?? 0),
      trainingExperienceYears: String(t.trainingExperienceYears ?? 0),
      specializations: t.specializations || [],
      industryExperience: (t.industryExperience || []).join(", "),
      geographicalCoverage: t.geographicalCoverage || "",
      deliveryModes:
        t.deliveryModes?.length > 0 ? t.deliveryModes : ["Online"],
      languages: (t.languages || []).join(", "),
      corporateClientsServed: (t.corporateClientsServed || []).join(", "),
      certifications: (t.certifications || []).join(", "),
      bio: t.bio || "",
      portfolioUrl: t.portfolioUrl || "",
      commercialsNote: t.commercialsNote || "",
      speakingTopics: (t.speakingTopics || []).join(", "),
      portfolioModules: (t.portfolioModules || []).map((m) => ({
        title: m.title || "",
        targetAudience: m.targetAudience || "",
        duration: m.duration || "",
        methodology: m.methodology || "",
        keyOutcomes: m.keyOutcomes || "",
      })),
    });
    setFieldErrors({});
  };

  useEffect(() => {
    resetFormFromTrainer(trainer);
  }, [trainer]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setFeedback(null);
    try {
      const authParams = await api.getImageKitAuth();
      const response = await imagekit.upload({
        file,
        fileName: file.name,
        signature: authParams.signature,
        token: authParams.token,
        expire: authParams.expire,
        folder: "/TrainerProfiles",
      });
      setFormData((prev) => ({ ...prev, profilePicture: response.url }));
      setFieldErrors((prev) => {
        if (!prev.profilePicture) return prev;
        const next = { ...prev };
        delete next.profilePicture;
        return next;
      });
      setFeedback({ type: "success", text: "Profile photo uploaded. Save to apply changes." });
    } catch {
      setFeedback({
        type: "error",
        text: "Photo upload failed. Please try again or paste a valid URL.",
      });
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const toggleSpec = (title) => {
    setFormData((prev) => {
      const exists = prev.specializations.includes(title);
      return {
        ...prev,
        specializations: exists
          ? prev.specializations.filter((s) => s !== title)
          : [...prev.specializations, title],
      };
    });
    if (fieldErrors.specializations) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.specializations;
        return next;
      });
    }
  };

  const toggleMode = (mode) => {
    setFormData((prev) => {
      const exists = prev.deliveryModes.includes(mode);
      const next = exists
        ? prev.deliveryModes.filter((m) => m !== mode)
        : [...prev.deliveryModes, mode];
      return { ...prev, deliveryModes: next };
    });
    if (fieldErrors.deliveryModes) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.deliveryModes;
        return next;
      });
    }
  };

  const addModule = () => {
    setFormData((prev) => ({
      ...prev,
      portfolioModules: [...prev.portfolioModules, { ...EMPTY_MODULE }],
    }));
  };

  const updateModule = (idx, key, val) => {
    setFormData((prev) => ({
      ...prev,
      portfolioModules: prev.portfolioModules.map((mod, i) =>
        i === idx ? { ...mod, [key]: val } : mod
      ),
    }));
  };

  const removeModule = (idx) => {
    setFormData((prev) => ({
      ...prev,
      portfolioModules: prev.portfolioModules.filter((_, i) => i !== idx),
    }));
  };

  const PROFILE_FIELD_ORDER = [
    "profilePicture",
    "name",
    "email",
    "designation",
    "city",
    "pincode",
    "linkedinUrl",
    "totalExperienceYears",
    "trainingExperienceYears",
    "specializations",
    "deliveryModes",
  ];

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving || uploadingPhoto) return;
    setFeedback(null);

    const errors = validateTrainerForm(formData, { requireConsent: false });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setActiveTab("identity");
      setTimeout(() => scrollToFirstInvalidField(errors, PROFILE_FIELD_ORDER), 60);
      return;
    }

    setFieldErrors({});

    try {
      setSaving(true);
      const payload = {
        ...formData,
        totalExperienceYears: Number(formData.totalExperienceYears || 0),
        trainingExperienceYears: Number(formData.trainingExperienceYears || 0),
        portfolioModules: formData.portfolioModules.filter((m) =>
          m.title.trim()
        ),
      };
      const res = await api.updateMyTrainerProfile(payload);
      if (res.trainerProfile) {
        setTrainer(res.trainerProfile);
      }
      if (refreshTrainerWorkspace) refreshTrainerWorkspace();
      setIsEditing(false);
      setFeedback({
        type: "success",
        text: res.message || "Trainer profile & portfolio saved successfully.",
      });
    } catch (err) {
      const serverErrors = err?.response?.data?.errors;
      if (serverErrors && Object.keys(serverErrors).length > 0) {
        setFieldErrors(serverErrors);
        setActiveTab("identity");
        setTimeout(() => scrollToFirstInvalidField(serverErrors, PROFILE_FIELD_ORDER), 60);
      } else {
        setFeedback({
          type: "error",
          text:
            err?.response?.data?.error ||
            "Could not save profile changes. Please verify all mandatory fields.",
        });
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap mb-1">
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2]">
              Profile &amp; Dossier
            </span>
            {!isEditing && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                <Lock size={11} />
                Locked (Read-Only)
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            My Trainer Profile &amp; Portfolio
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {isEditing
              ? "Edit Mode active — update your details below and click Save Changes."
              : "Your live profile is locked by default to prevent accidental overwrites. Click Edit Profile to make changes."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => downloadTrainerPortfolioPdf(trainer)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:border-[#0A66C2] hover:text-[#0A66C2] transition-colors cursor-pointer"
          >
            <FileDown size={15} />
            Portfolio PDF
          </button>
          {!isEditing && (
            <button
              type="button"
              onClick={() => {
                resetFormFromTrainer(trainer);
                setFeedback(null);
                setIsEditing(true);
              }}
              aria-label="Edit Profile"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-[#0A66C2] transition-colors cursor-pointer shadow-sm"
            >
              <Pencil size={14} />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("identity")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "identity"
              ? "bg-[#0A66C2] text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <User size={14} />
          Identity &amp; Expertise
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("portfolio")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "portfolio"
              ? "bg-[#0A66C2] text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Layers size={14} />
          My Training Portfolio ({formData.portfolioModules.length})
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 size={16} className="shrink-0" />
          ) : (
            <AlertCircle size={16} className="shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {Object.keys(fieldErrors).length > 0 && (
        <div
          role="alert"
          className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-red-300 bg-red-50 text-red-700 text-xs sm:text-sm font-bold"
        >
          <AlertCircle size={16} className="shrink-0 text-red-600" />
          <span>{getValidationBannerText(fieldErrors)}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        noValidate
        className="bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
      >
        {activeTab === "identity" ? (
          <div className="space-y-6">
            {/* Photo + Core 6 Fields */}
            <div
              data-field="profilePicture"
              className={`flex flex-col sm:flex-row sm:items-center gap-5 bg-slate-50 rounded-2xl p-5 border ${
                fieldErrors.profilePicture ? "border-red-500" : "border-slate-200"
              }`}
            >
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white border border-slate-200 shrink-0 flex items-center justify-center">
                {formData.profilePicture ? (
                  <img
                    src={formData.profilePicture}
                    alt={formData.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <GraduationCap size={28} className="text-slate-300" />
                )}
              </div>

              <div className="flex-1 space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Profile Picture {isEditing && <span className="text-red-500">*</span>}
                </label>
                {isEditing && (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={uploadingPhoto}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-60"
                    >
                      {uploadingPhoto ? (
                        <Loader2 size={13} className="animate-spin" />
                      ) : (
                        <Upload size={13} />
                      )}
                      {uploadingPhoto ? "Uploading..." : "Change Photo"}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </div>
                )}
                <input
                  type="url"
                  name="profilePicture"
                  disabled={!isEditing}
                  required
                  value={formData.profilePicture}
                  onChange={(e) => updateField("profilePicture", e.target.value)}
                  className={`w-full px-3 py-2 text-xs bg-white border ${
                    fieldErrors.profilePicture
                      ? "border-red-500"
                      : "border-slate-200"
                  } rounded-xl outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed`}
                />
                {fieldErrors.profilePicture && (
                  <p className="text-xs font-semibold text-red-600">
                    {fieldErrors.profilePicture}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Professional Headline
                </label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={formData.headline}
                  onChange={(e) => updateField("headline", e.target.value)}
                  placeholder="Executive Coach & Generative AI Leadership Facilitator"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                />
              </div>

              <div data-field="name">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name {isEditing && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  disabled={!isEditing}
                  required
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-sm border ${
                    fieldErrors.name
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-200"
                  } rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed`}
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div data-field="email">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email ID {isEditing && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  disabled={!isEditing}
                  required
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-sm border ${
                    fieldErrors.email
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-200"
                  } rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed`}
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div data-field="designation">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Designation {isEditing && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="text"
                  name="designation"
                  autoComplete="organization-title"
                  disabled={!isEditing}
                  required
                  value={formData.designation}
                  onChange={(e) => updateField("designation", e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-sm border ${
                    fieldErrors.designation
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-200"
                  } rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed`}
                />
                {fieldErrors.designation && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {fieldErrors.designation}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Organization / Independent Status
                </label>
                <input
                  type="text"
                  name="organizationOrIndependent"
                  autoComplete="organization"
                  disabled={!isEditing}
                  value={formData.organizationOrIndependent}
                  onChange={(e) =>
                    updateField("organizationOrIndependent", e.target.value)
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                />
              </div>

              <div data-field="city">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  City {isEditing && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="text"
                  name="city"
                  autoComplete="address-level2"
                  disabled={!isEditing}
                  required
                  value={formData.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-sm border ${
                    fieldErrors.city
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-200"
                  } rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed`}
                />
                {fieldErrors.city && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {fieldErrors.city}
                  </p>
                )}
              </div>

              <div data-field="pincode">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pincode {isEditing && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="text"
                  name="pincode"
                  autoComplete="postal-code"
                  disabled={!isEditing}
                  required
                  value={formData.pincode}
                  onChange={(e) => updateField("pincode", e.target.value)}
                  className={`w-full px-3.5 py-2.5 text-sm border ${
                    fieldErrors.pincode
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-200"
                  } rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed`}
                />
                {fieldErrors.pincode && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {fieldErrors.pincode}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2" data-field="linkedinUrl">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="block text-xs font-bold text-slate-700">
                    LinkedIn Profile URL
                  </label>
                  <span
                    title="LinkedIn URL cannot be edited after registration. Contact hello@myhrsg.org for admin review"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full"
                  >
                    <Lock size={10} />
                    Permanently Locked
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="url"
                    name="linkedinUrl"
                    autoComplete="url"
                    readOnly
                    disabled
                    title="LinkedIn URL cannot be edited after registration. Contact hello@myhrsg.org for admin review"
                    value={formData.linkedinUrl}
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-100 text-slate-600 outline-none cursor-not-allowed"
                  />
                  <Lock
                    size={15}
                    className="text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  LinkedIn URL cannot be edited after registration. Contact hello@myhrsg.org for admin review.
                </p>
              </div>

              <div data-field="totalExperienceYears">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Total Experience (Years) {isEditing && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="number"
                  name="totalExperienceYears"
                  min="0"
                  disabled={!isEditing}
                  value={formData.totalExperienceYears}
                  onChange={(e) =>
                    updateField("totalExperienceYears", e.target.value)
                  }
                  className={`w-full px-3.5 py-2.5 text-sm border ${
                    fieldErrors.totalExperienceYears
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-200"
                  } rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed`}
                />
                {fieldErrors.totalExperienceYears && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {fieldErrors.totalExperienceYears}
                  </p>
                )}
              </div>

              <div data-field="trainingExperienceYears">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Training Experience (Years) {isEditing && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="number"
                  name="trainingExperienceYears"
                  min="0"
                  disabled={!isEditing}
                  value={formData.trainingExperienceYears}
                  onChange={(e) =>
                    updateField("trainingExperienceYears", e.target.value)
                  }
                  className={`w-full px-3.5 py-2.5 text-sm border ${
                    fieldErrors.trainingExperienceYears
                      ? "border-red-500 focus:border-red-500"
                      : "border-slate-200"
                  } rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed`}
                />
                {fieldErrors.trainingExperienceYears && (
                  <p className="mt-1 text-xs font-semibold text-red-600">
                    {fieldErrors.trainingExperienceYears}
                  </p>
                )}
              </div>
            </div>

            <div
              data-field="specializations"
              className={
                fieldErrors.specializations
                  ? "p-3 rounded-xl border border-red-400 bg-red-50/30"
                  : ""
              }
            >
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Specializations {isEditing && <span className="text-red-500">*</span>}
              </label>
              <div className="flex flex-wrap gap-2">
                {TRAINER_SPECIALIZATIONS.map((spec) => {
                  const selected = formData.specializations.includes(spec.title);
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      disabled={!isEditing}
                      onClick={() => toggleSpec(spec.title)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all disabled:opacity-75 disabled:cursor-not-allowed ${
                        selected
                          ? "bg-[#0A66C2] text-white border-[#0A66C2]"
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      {spec.title}
                    </button>
                  );
                })}
              </div>
              {fieldErrors.specializations && (
                <p className="mt-2 text-xs font-semibold text-red-600">
                  {fieldErrors.specializations}
                </p>
              )}
            </div>

            <div
              data-field="deliveryModes"
              className={
                fieldErrors.deliveryModes
                  ? "p-3 rounded-xl border border-red-400 bg-red-50/30"
                  : ""
              }
            >
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Delivery Modes {isEditing && <span className="text-red-500">*</span>}
              </label>
              <div className="flex flex-wrap gap-2">
                {DELIVERY_MODES.map((mode) => {
                  const selected = formData.deliveryModes.includes(mode);
                  return (
                    <button
                      key={mode}
                      type="button"
                      disabled={!isEditing}
                      onClick={() => toggleMode(mode)}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold border transition-all disabled:opacity-75 disabled:cursor-not-allowed ${
                        selected
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>
              {fieldErrors.deliveryModes && (
                <p className="mt-2 text-xs font-semibold text-red-600">
                  {fieldErrors.deliveryModes}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Languages Spoken
                </label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={formData.languages}
                  onChange={(e) =>
                    setFormData({ ...formData, languages: e.target.value })
                  }
                  placeholder="English, Hindi"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Geographical Coverage
                </label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={formData.geographicalCoverage}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      geographicalCoverage: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Industries Served
                </label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={formData.industryExperience}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      industryExperience: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Certifications
                </label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={formData.certifications}
                  onChange={(e) =>
                    setFormData({ ...formData, certifications: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Corporate Clients Served
                </label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={formData.corporateClientsServed}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      corporateClientsServed: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Facilitator Bio
                </label>
                <textarea
                  rows={4}
                  disabled={!isEditing}
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Private Commercials Note (Visible only to myHRSG Admins — Never Public)
                </label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={formData.commercialsNote}
                  onChange={(e) =>
                    setFormData({ ...formData, commercialsNote: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Speaking &amp; Keynote Topics (Comma-separated)
              </label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.speakingTopics}
                onChange={(e) =>
                  setFormData({ ...formData, speakingTopics: e.target.value })
                }
                placeholder="AI Readiness for HRBPs, Leading Hybrid Teams, POSH Culture Building"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
              />
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-lg font-bold text-slate-900">
                    Structured Training Modules
                  </h2>
                  <p className="text-xs text-slate-500">
                    Each module appears on your downloadable Corporate Trainer Portfolio PDF.
                  </p>
                </div>
                {isEditing && (
                  <button
                    type="button"
                    onClick={addModule}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b]"
                  >
                    <Plus size={14} />
                    Add Training Module
                  </button>
                )}
              </div>

              {formData.portfolioModules.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
                  <p className="text-sm font-semibold text-slate-700">
                    No training modules added yet
                  </p>
                  <p className="text-xs text-slate-500 mt-1 mb-4">
                    Add structured workshops with target audience, duration, methodology, and outcomes.
                  </p>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={addModule}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                    >
                      <Plus size={14} />
                      Add First Module
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.portfolioModules.map((mod, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black uppercase tracking-wider text-[#0A66C2]">
                          Module #{idx + 1}
                        </span>
                        {isEditing && (
                          <button
                            type="button"
                            onClick={() => removeModule(idx)}
                            className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
                          >
                            <Trash2 size={13} />
                            Remove
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Module Title {isEditing && <span className="text-red-500">*</span>}
                          </label>
                          <input
                            type="text"
                            disabled={!isEditing}
                            required
                            value={mod.title}
                            onChange={(e) =>
                              updateModule(idx, "title", e.target.value)
                            }
                            placeholder="First-Time Managers Transition Lab"
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Target Audience
                          </label>
                          <input
                            type="text"
                            disabled={!isEditing}
                            value={mod.targetAudience}
                            onChange={(e) =>
                              updateModule(idx, "targetAudience", e.target.value)
                            }
                            placeholder="Newly promoted team leads & mid-managers"
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Duration
                          </label>
                          <input
                            type="text"
                            disabled={!isEditing}
                            value={mod.duration}
                            onChange={(e) =>
                              updateModule(idx, "duration", e.target.value)
                            }
                            placeholder="Half-day / 2 Days"
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Methodology
                          </label>
                          <input
                            type="text"
                            disabled={!isEditing}
                            value={mod.methodology}
                            onChange={(e) =>
                              updateModule(idx, "methodology", e.target.value)
                            }
                            placeholder="Case studies, role-play labs, 30-day action charter"
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Key Outcomes
                          </label>
                          <textarea
                            rows={2}
                            disabled={!isEditing}
                            value={mod.keyOutcomes}
                            onChange={(e) =>
                              updateModule(idx, "keyOutcomes", e.target.value)
                            }
                            placeholder="Participants leave with delegation frameworks and 1:1 coaching templates..."
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl disabled:bg-slate-100/80 disabled:text-slate-600 disabled:cursor-not-allowed"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            Approval status &amp; recognition badges are moderated by myHRSG admins.
          </span>
          {isEditing && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={saving || uploadingPhoto}
                onClick={() => {
                  resetFormFromTrainer(trainer);
                  setIsEditing(false);
                }}
                className="px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploadingPhoto}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0A66C2] text-white text-xs font-black uppercase tracking-wider hover:bg-[#08529b] disabled:opacity-60 cursor-pointer"
              >
                {saving ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Save size={14} />
                )}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
