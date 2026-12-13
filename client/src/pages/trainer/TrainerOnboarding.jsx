import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ImageKit from "imagekit-javascript";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Loader2,
  ShieldCheck,
  Upload,
} from "lucide-react";
import SEOHead from "../../components/SEOHead.jsx";
import { api } from "../../services/api.js";
import {
  DELIVERY_MODES,
  TRAINER_POSITIONING,
  TRAINER_SPECIALIZATIONS,
} from "../../config/trainerNetworkConfig.js";

const imagekit = new ImageKit({
  publicKey: "public_B+2/j8qQP/Gd5dggjt/QYzhXTTs=",
  urlEndpoint: "https://ik.imagekit.io/eghvqjnt4",
});

const LINKEDIN_REGEX =
  /^https?:\/\/(www\.)?linkedin\.com\/(in|company)\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+$/i;
const PINCODE_REGEX = /^[1-9][0-9]{5}$|^[A-Za-z0-9\s-]{4,10}$/;

export default function TrainerOnboarding() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState("");
  const [existingStatus, setExistingStatus] = useState(null);

  const [formData, setFormData] = useState({
    // 6 Mandatory Identity & Location Fields
    name: "",
    email: "",
    linkedinUrl: "",
    city: "",
    pincode: "",
    profilePicture: "",
    // Professional & Expertise Fields
    designation: "",
    organizationOrIndependent: "Independent Trainer",
    totalExperienceYears: "",
    trainingExperienceYears: "",
    specializations: [],
    industryExperience: "",
    geographicalCoverage: "",
    deliveryModes: ["Online"],
    languages: "English",
    corporateClientsServed: "",
    certifications: "",
    bio: "",
    portfolioUrl: "",
    commercialsNote: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login?role=trainer", { replace: true });
      return;
    }

    const loadInitial = async () => {
      try {
        setLoading(true);
        let storedUser = null;
        try {
          const raw = localStorage.getItem("user");
          if (raw) storedUser = JSON.parse(raw);
        } catch {
          // ignore
        }

        const data = await api.getMyTrainerProfile();
        const existing = data?.trainerProfile;

        if (existing) {
          setExistingStatus(existing.approvalStatus);
          setFormData({
            name: existing.name || "",
            email: existing.email || "",
            linkedinUrl: existing.linkedinUrl || "",
            city: existing.city || "",
            pincode: existing.pincode || "",
            profilePicture: existing.profilePicture || "",
            designation: existing.designation || "",
            organizationOrIndependent:
              existing.organizationOrIndependent || "Independent Trainer",
            totalExperienceYears: String(existing.totalExperienceYears ?? ""),
            trainingExperienceYears: String(
              existing.trainingExperienceYears ?? ""
            ),
            specializations: existing.specializations || [],
            industryExperience: (existing.industryExperience || []).join(", "),
            geographicalCoverage: existing.geographicalCoverage || "",
            deliveryModes:
              existing.deliveryModes?.length > 0
                ? existing.deliveryModes
                : ["Online"],
            languages: (existing.languages || []).join(", "),
            corporateClientsServed: (
              existing.corporateClientsServed || []
            ).join(", "),
            certifications: (existing.certifications || []).join(", "),
            bio: existing.bio || "",
            portfolioUrl: existing.portfolioUrl || "",
            commercialsNote: existing.commercialsNote || "",
          });
        } else if (storedUser) {
          setFormData((prev) => ({
            ...prev,
            name: storedUser.name || "",
            email: storedUser.email || "",
            linkedinUrl: storedUser.linkedin || "",
            city: storedUser.city || "",
            pincode: storedUser.pincode || "",
            profilePicture: storedUser.profileImage || "",
            designation: storedUser.position || "",
          }));
        }
      } catch (err) {
        if (err?.response?.status === 401) {
          navigate("/login?role=trainer", { replace: true });
          return;
        }
        setError("Unable to load your onboarding state.");
      } finally {
        setLoading(false);
      }
    };

    loadInitial();
  }, [navigate]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setError("");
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
    } catch {
      setError(
        "Profile photo upload failed. Please retry or paste a valid image URL."
      );
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const toggleSpecialization = (title) => {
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

  const toggleDeliveryMode = (mode) => {
    setFormData((prev) => {
      const exists = prev.deliveryModes.includes(mode);
      const next = exists
        ? prev.deliveryModes.filter((m) => m !== mode)
        : [...prev.deliveryModes, mode];
      return { ...prev, deliveryModes: next.length > 0 ? next : [mode] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Frontend validation for all 6 mandatory fields + expertise
    if (!formData.name.trim()) return setError("Full Name is required.");
    if (!formData.email.trim()) return setError("Email ID is required.");
    if (!LINKEDIN_REGEX.test(formData.linkedinUrl.trim())) {
      return setError(
        "Please enter a valid LinkedIn Profile URL (e.g. https://www.linkedin.com/in/username)."
      );
    }
    if (!formData.city.trim()) return setError("City is required.");
    if (!PINCODE_REGEX.test(formData.pincode.trim())) {
      return setError(
        "Please enter a valid 6-digit Indian pincode or postal code."
      );
    }
    if (!/^https?:\/\/.+/i.test(formData.profilePicture.trim())) {
      return setError(
        "A Profile Picture upload (or valid image URL) is required."
      );
    }
    if (!formData.designation.trim()) {
      return setError("Current Designation / Trainer Title is required.");
    }
    if (formData.specializations.length === 0) {
      return setError("Please select at least one Trainer Specialization.");
    }

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        totalExperienceYears: Number(formData.totalExperienceYears || 0),
        trainingExperienceYears: Number(formData.trainingExperienceYears || 0),
      };
      const res = await api.submitTrainerOnboarding(payload);

      // Keep localStorage user synced cleanly with trainerProfile summary
      try {
        const raw = localStorage.getItem("user");
        if (raw && res.trainerProfile) {
          const parsed = JSON.parse(raw);
          localStorage.setItem(
            "user",
            JSON.stringify({
              ...parsed,
              trainerProfile: {
                id: res.trainerProfile.id,
                name: res.trainerProfile.name,
                city: res.trainerProfile.city,
                approvalStatus: res.trainerProfile.approvalStatus,
                recognitionBadges: res.trainerProfile.recognitionBadges || [],
                isFeaturedOfMonth: Boolean(
                  res.trainerProfile.isFeaturedOfMonth
                ),
                membershipStatus:
                  res.trainerProfile.membershipStatus || "active",
              },
            })
          );
        }
      } catch {
        // ignore storage error
      }

      navigate("/trainer/dashboard", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          "Could not submit your trainer application. Please check all fields."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] pt-32 flex flex-col items-center justify-center">
        <Loader2 size={36} className="animate-spin text-primary mb-3" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Loading Trainer Onboarding...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-32 pb-20 px-4 sm:px-6 lg:px-8 text-slate-900">
      <SEOHead
        title="Trainer Onboarding – Apply to myHRSG Corporate Trainers Network"
        description="Complete your mandatory trainer profile details to apply for the myHRSG Corporate Trainers Network."
        path="/trainer/onboarding"
        noindex
      />

      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-white rounded-[2rem] border border-slate-200 p-7 sm:p-10 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2]">
                <GraduationCap size={14} />
                Corporate Trainers Network
              </span>
              <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mt-1">
                Trainer Onboarding Application
              </h1>
              <p className="text-sm text-slate-600 mt-1.5">
                All 6 core identity &amp; location fields plus your specializations are required for verification.
              </p>
            </div>

            {existingStatus && (
              <Link
                to="/trainer/dashboard"
                className="text-xs font-bold text-[#0A66C2] hover:underline"
              >
                Back to Trainer Dashboard
              </Link>
            )}
          </div>

          <div className="rounded-2xl bg-blue-50/70 border border-blue-100 p-4 text-xs text-slate-700 mb-6">
            <strong>Approval Gating:</strong> {TRAINER_POSITIONING.pricingPhaseNote} Your profile appears in the public{" "}
            <Link to="/trainers" className="text-[#0A66C2] font-bold underline">
              Explore Trainers
            </Link>{" "}
            directory only after myHRSG admin approval.
          </div>

          {error && (
            <div className="mb-6 flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Section 1: 6 Mandatory Identity & Location Fields */}
            <section className="space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="font-serif text-xl font-bold text-slate-900">
                  1. Mandatory Identity &amp; Location Details
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Required for all Corporate Trainers prior to admin verification.
                </p>
              </div>

              {/* Profile Picture Upload */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-5 bg-slate-50 rounded-2xl p-5 border border-slate-200">
                <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white border border-slate-200 flex items-center justify-center shrink-0">
                  {formData.profilePicture ? (
                    <img
                      src={formData.profilePicture}
                      alt="Trainer profile preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <GraduationCap size={32} className="text-slate-300" />
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <label className="block text-xs font-bold text-slate-800">
                    Profile Picture *
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={uploadingPhoto}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-60"
                    >
                      {uploadingPhoto ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Upload size={14} />
                      )}
                      {uploadingPhoto ? "Uploading..." : "Upload Photo"}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <span className="text-[11px] text-slate-500">or paste image URL below</span>
                  </div>
                  <input
                    type="url"
                    required
                    value={formData.profilePicture}
                    onChange={(e) =>
                      setFormData({ ...formData, profilePicture: e.target.value })
                    }
                    placeholder="https://ik.imagekit.io/..."
                    className="w-full px-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                    placeholder="Dr. Ananya Deshmukh"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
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
                    placeholder="trainer@example.com"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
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
                    placeholder="https://www.linkedin.com/in/your-profile"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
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
                    placeholder="Pune"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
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
                    placeholder="411001"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Professional & Expertise Details */}
            <section className="space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="font-serif text-xl font-bold text-slate-900">
                  2. Training Specializations &amp; Experience
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Current Designation / Trainer Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.designation}
                    onChange={(e) =>
                      setFormData({ ...formData, designation: e.target.value })
                    }
                    placeholder="Principal Leadership Facilitator & Coach"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Organization / Practice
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
                    placeholder="Independent Trainer"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Total Work Experience (Years)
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
                    placeholder="12"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Corporate Training Experience (Years)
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
                    placeholder="8"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Trainer Specializations * (Select all that apply)
                </label>
                <div className="flex flex-wrap gap-2">
                  {TRAINER_SPECIALIZATIONS.map((spec) => {
                    const selected = formData.specializations.includes(
                      spec.title
                    );
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => toggleSpecialization(spec.title)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                          selected
                            ? "bg-[#0A66C2] text-white border-[#0A66C2] shadow-sm"
                            : "bg-white text-slate-600 border-slate-200 hover:border-primary/40"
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
                        onClick={() => toggleDeliveryMode(mode)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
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
                    Industries Served (Comma-separated)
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
                    placeholder="IT/SaaS, BFSI, Manufacturing"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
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
                    placeholder="Pan-India / West India / Global Virtual"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Languages Spoken (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.languages}
                    onChange={(e) =>
                      setFormData({ ...formData, languages: e.target.value })
                    }
                    placeholder="English, Hindi, Marathi"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Certifications (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.certifications}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        certifications: e.target.value,
                      })
                    }
                    placeholder="ICF PCC, SHRM-SCP, POSH Certified"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Notable Corporate Clients (Optional)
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
                    placeholder="Comma-separated client names"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Portfolio / Website URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={formData.portfolioUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, portfolioUrl: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Trainer Bio &amp; Signature Workshops
                </label>
                <textarea
                  rows={4}
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  placeholder="Summarize your facilitation philosophy, target audience levels, and signature workshops..."
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Private Commercials Note (Visible only to myHRSG Review Team)
                </label>
                <input
                  type="text"
                  value={formData.commercialsNote}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      commercialsNote: e.target.value,
                    })
                  }
                  placeholder="Indicative workshop preferences / availability notes (never published)"
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>
            </section>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-slate-500 max-w-md">
                {TRAINER_POSITIONING.accreditationDisclaimer}
              </p>

              <button
                type="submit"
                disabled={submitting || uploadingPhoto}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#0A66C2] text-white text-xs font-black uppercase tracking-wider hover:bg-[#08529b] disabled:opacity-60 transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={16} />
                    Submit Trainer Application
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
