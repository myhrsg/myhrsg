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
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [feedback, setFeedback] = useState(null);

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

  useEffect(() => {
    if (!trainer) return;
    setFormData({
      name: trainer.name || "",
      email: trainer.email || "",
      linkedinUrl: trainer.linkedinUrl || "",
      city: trainer.city || "",
      pincode: trainer.pincode || "",
      profilePicture: trainer.profilePicture || "",
      headline: trainer.headline || "",
      designation: trainer.designation || "",
      organizationOrIndependent:
        trainer.organizationOrIndependent || "Independent Trainer",
      totalExperienceYears: String(trainer.totalExperienceYears ?? 0),
      trainingExperienceYears: String(trainer.trainingExperienceYears ?? 0),
      specializations: trainer.specializations || [],
      industryExperience: (trainer.industryExperience || []).join(", "),
      geographicalCoverage: trainer.geographicalCoverage || "",
      deliveryModes:
        trainer.deliveryModes?.length > 0 ? trainer.deliveryModes : ["Online"],
      languages: (trainer.languages || []).join(", "),
      corporateClientsServed: (trainer.corporateClientsServed || []).join(", "),
      certifications: (trainer.certifications || []).join(", "),
      bio: trainer.bio || "",
      portfolioUrl: trainer.portfolioUrl || "",
      commercialsNote: trainer.commercialsNote || "",
      speakingTopics: (trainer.speakingTopics || []).join(", "),
      portfolioModules: (trainer.portfolioModules || []).map((m) => ({
        title: m.title || "",
        targetAudience: m.targetAudience || "",
        duration: m.duration || "",
        methodology: m.methodology || "",
        keyOutcomes: m.keyOutcomes || "",
      })),
    });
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
  };

  const toggleMode = (mode) => {
    setFormData((prev) => {
      const exists = prev.deliveryModes.includes(mode);
      const next = exists
        ? prev.deliveryModes.filter((m) => m !== mode)
        : [...prev.deliveryModes, mode];
      return { ...prev, deliveryModes: next.length > 0 ? next : [mode] };
    });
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

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback(null);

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
      setFeedback({
        type: "success",
        text: res.message || "Trainer profile & portfolio saved successfully.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.error ||
          "Could not save profile changes. Please verify all mandatory fields.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-1">
            Profile &amp; Dossier
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            My Trainer Profile &amp; Portfolio
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Keep your expertise, training modules, and speaking topics current for corporate discovery and PDF export.
          </p>
        </div>

        <button
          type="button"
          onClick={() => downloadTrainerPortfolioPdf(trainer)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-[#0A66C2] transition-colors shrink-0 cursor-pointer"
        >
          <FileDown size={15} />
          Download Trainer Portfolio PDF
        </button>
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

      <form
        onSubmit={handleSave}
        className="bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
      >
        {activeTab === "identity" ? (
          <div className="space-y-6">
            {/* Photo + Core 6 Fields */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 bg-slate-50 rounded-2xl p-5 border border-slate-200">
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
                <input
                  type="url"
                  required
                  value={formData.profilePicture}
                  onChange={(e) =>
                    setFormData({ ...formData, profilePicture: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Professional Headline
                </label>
                <input
                  type="text"
                  value={formData.headline}
                  onChange={(e) =>
                    setFormData({ ...formData, headline: e.target.value })
                  }
                  placeholder="Executive Coach & Generative AI Leadership Facilitator"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email ID *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Designation *
                </label>
                <input
                  type="text"
                  required
                  value={formData.designation}
                  onChange={(e) =>
                    setFormData({ ...formData, designation: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Organization / Independent Status
                </label>
                <input
                  type="text"
                  value={formData.organizationOrIndependent}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      organizationOrIndependent: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pincode *
                </label>
                <input
                  type="text"
                  required
                  value={formData.pincode}
                  onChange={(e) =>
                    setFormData({ ...formData, pincode: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  LinkedIn Profile URL *
                </label>
                <input
                  type="url"
                  required
                  value={formData.linkedinUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, linkedinUrl: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Total Experience (Years)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.totalExperienceYears}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      totalExperienceYears: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Training Experience (Years)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.trainingExperienceYears}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      trainingExperienceYears: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Specializations *
              </label>
              <div className="flex flex-wrap gap-2">
                {TRAINER_SPECIALIZATIONS.map((spec) => {
                  const selected = formData.specializations.includes(spec.title);
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => toggleSpec(spec.title)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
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
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Delivery Modes
              </label>
              <div className="flex flex-wrap gap-2">
                {DELIVERY_MODES.map((mode) => {
                  const selected = formData.deliveryModes.includes(mode);
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => toggleMode(mode)}
                      className={`px-4 py-1.5 rounded-xl text-xs font-bold border transition-all ${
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Languages Spoken
                </label>
                <input
                  type="text"
                  value={formData.languages}
                  onChange={(e) =>
                    setFormData({ ...formData, languages: e.target.value })
                  }
                  placeholder="English, Hindi"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Geographical Coverage
                </label>
                <input
                  type="text"
                  value={formData.geographicalCoverage}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      geographicalCoverage: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Industries Served
                </label>
                <input
                  type="text"
                  value={formData.industryExperience}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      industryExperience: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Certifications
                </label>
                <input
                  type="text"
                  value={formData.certifications}
                  onChange={(e) =>
                    setFormData({ ...formData, certifications: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Corporate Clients Served
                </label>
                <input
                  type="text"
                  value={formData.corporateClientsServed}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      corporateClientsServed: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Facilitator Bio
                </label>
                <textarea
                  rows={4}
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Private Commercials Note (Visible only to myHRSG Admins — Never Public)
                </label>
                <input
                  type="text"
                  value={formData.commercialsNote}
                  onChange={(e) =>
                    setFormData({ ...formData, commercialsNote: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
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
                value={formData.speakingTopics}
                onChange={(e) =>
                  setFormData({ ...formData, speakingTopics: e.target.value })
                }
                placeholder="AI Readiness for HRBPs, Leading Hybrid Teams, POSH Culture Building"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white outline-none"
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
                <button
                  type="button"
                  onClick={addModule}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b]"
                >
                  <Plus size={14} />
                  Add Training Module
                </button>
              </div>

              {formData.portfolioModules.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center">
                  <p className="text-sm font-semibold text-slate-700">
                    No training modules added yet
                  </p>
                  <p className="text-xs text-slate-500 mt-1 mb-4">
                    Add structured workshops with target audience, duration, methodology, and outcomes.
                  </p>
                  <button
                    type="button"
                    onClick={addModule}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    <Plus size={14} />
                    Add First Module
                  </button>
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
                        <button
                          type="button"
                          onClick={() => removeModule(idx)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
                        >
                          <Trash2 size={13} />
                          Remove
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Module Title *
                          </label>
                          <input
                            type="text"
                            required
                            value={mod.title}
                            onChange={(e) =>
                              updateModule(idx, "title", e.target.value)
                            }
                            placeholder="First-Time Managers Transition Lab"
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Target Audience
                          </label>
                          <input
                            type="text"
                            value={mod.targetAudience}
                            onChange={(e) =>
                              updateModule(idx, "targetAudience", e.target.value)
                            }
                            placeholder="Newly promoted team leads & mid-managers"
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Duration
                          </label>
                          <input
                            type="text"
                            value={mod.duration}
                            onChange={(e) =>
                              updateModule(idx, "duration", e.target.value)
                            }
                            placeholder="Half-day / 2 Days"
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Methodology
                          </label>
                          <input
                            type="text"
                            value={mod.methodology}
                            onChange={(e) =>
                              updateModule(idx, "methodology", e.target.value)
                            }
                            placeholder="Case studies, role-play labs, 30-day action charter"
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                          />
                        </div>

                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Key Outcomes
                          </label>
                          <textarea
                            rows={2}
                            value={mod.keyOutcomes}
                            onChange={(e) =>
                              updateModule(idx, "keyOutcomes", e.target.value)
                            }
                            placeholder="Participants leave with delegation frameworks and 1:1 coaching templates..."
                            className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl"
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
            {saving ? "Saving..." : "Save Profile & Portfolio"}
          </button>
        </div>
      </form>
    </div>
  );
}
