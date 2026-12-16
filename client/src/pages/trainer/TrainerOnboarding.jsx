import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ImageKit from "imagekit-javascript";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Mail,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import SEOHead from "../../components/SEOHead.jsx";
import DPDPConsentBlock from "../../components/DPDPConsentBlock.jsx";
import { api } from "../../services/api.js";
import {
  DELIVERY_MODES,
  TRAINER_POSITIONING,
  TRAINER_SPECIALIZATIONS,
} from "../../config/trainerNetworkConfig.js";
import {
  validateTrainerForm,
  getValidationBannerText,
  scrollToFirstInvalidField,
} from "../../utils/formValidation.js";

const imagekit = new ImageKit({
  publicKey: "public_B+2/j8qQP/Gd5dggjt/QYzhXTTs=",
  urlEndpoint: "https://ik.imagekit.io/eghvqjnt4",
});

export default function TrainerOnboarding() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [existingStatus, setExistingStatus] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Form-First Pre-OTP Modal & Confirmation State (unauthenticated applicants)
  const [existingAccountNotice, setExistingAccountNotice] = useState("");
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [preOtpToken, setPreOtpToken] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState("");
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("");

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
    // DPDP Consents
    privacyNoticeAccepted: false,
    publicProfileConsent: false,
    marketingConsent: false,
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setIsAuthenticated(false);
      setLoading(false);
      return;
    }

    setIsAuthenticated(true);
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
            privacyNoticeAccepted: Boolean(existing.privacyNoticeAccepted),
            publicProfileConsent: Boolean(existing.publicProfileConsent),
            marketingConsent: Boolean(existing.marketingConsent),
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
          setIsAuthenticated(false);
        } else {
          setError("Unable to load your onboarding state.");
        }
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
      setFieldErrors((prev) => {
        if (!prev.profilePicture) return prev;
        const next = { ...prev };
        delete next.profilePicture;
        return next;
      });
    } catch {
      setError(
        "Profile photo upload failed. Please retry or paste a valid image URL."
      );
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field === "email") setExistingAccountNotice("");
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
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
    if (fieldErrors.specializations) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.specializations;
        return next;
      });
    }
  };

  const toggleDeliveryMode = (mode) => {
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

  const TRAINER_FIELD_ORDER = [
    "profilePicture",
    "name",
    "email",
    "linkedinUrl",
    "city",
    "pincode",
    "designation",
    "totalExperienceYears",
    "trainingExperienceYears",
    "specializations",
    "deliveryModes",
    "privacyNoticeAccepted",
    "publicProfileConsent",
  ];

  const buildPayload = () => ({
    ...formData,
    totalExperienceYears: Number(formData.totalExperienceYears || 0),
    trainingExperienceYears: Number(formData.trainingExperienceYears || 0),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || uploadingPhoto) return;
    setError("");
    setExistingAccountNotice("");

    const errors = validateTrainerForm(formData, { requireConsent: true });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      scrollToFirstInvalidField(errors, TRAINER_FIELD_ORDER);
      return;
    }

    setFieldErrors({});
    const payload = buildPayload();

    try {
      setSubmitting(true);

      // Form-First Pre-OTP flow for unauthenticated visitors
      if (!isAuthenticated || !localStorage.getItem("token")) {
        const otpRes = await api.sendTrainerPreOtp(payload);
        setPreOtpToken(otpRes.preOtpToken || "");
        setOtpCode("");
        setOtpError("");
        setOtpModalOpen(true);
        return;
      }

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
      if (err?.response?.status === 409 && err?.response?.data?.exists) {
        setExistingAccountNotice(
          err.response.data.error ||
            "An account with this email already exists — please sign in to continue."
        );
        return;
      }
      const serverErrors = err?.response?.data?.errors;
      if (serverErrors && Object.keys(serverErrors).length > 0) {
        setFieldErrors(serverErrors);
        scrollToFirstInvalidField(serverErrors, TRAINER_FIELD_ORDER);
      } else {
        setError(
          err?.response?.data?.error ||
            "Could not submit your trainer application. Please check all fields."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyTrainerOtp = async (e) => {
    e.preventDefault();
    if (verifyingOtp) return;
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setOtpError("Please enter the 6-digit verification code sent to your email.");
      return;
    }

    try {
      setVerifyingOtp(true);
      setOtpError("");
      const res = await api.registerTrainerWithOtp({
        ...buildPayload(),
        preOtpToken,
        otp: otpCode.trim(),
      });
      if (res?.token && res?.user) {
        localStorage.setItem("token", res.token);
        localStorage.setItem("user", JSON.stringify(res.user));
        setIsAuthenticated(true);
      }
      setOtpModalOpen(false);
      setSubmittedRef(res?.applicationReference || "HRSG-TRN-SUBMITTED");
    } catch (err) {
      setOtpError(
        err?.response?.data?.error || "Invalid or expired verification code."
      );
    } finally {
      setVerifyingOtp(false);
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

          {Object.keys(fieldErrors).length > 0 && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-300 text-red-700 text-sm font-bold"
            >
              <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
              <span>{getValidationBannerText(fieldErrors)}</span>
            </div>
          )}

          {existingAccountNotice && (
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm font-semibold">
              <div className="flex items-center gap-2">
                <AlertCircle size={18} className="shrink-0 text-amber-700" />
                <span>{existingAccountNotice}</span>
              </div>
              <Link
                to={`/login?role=trainer&email=${encodeURIComponent(formData.email.trim())}`}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold shrink-0 text-center"
              >
                Sign In Instead
              </Link>
            </div>
          )}

          {error && (
            <div className="mb-6 flex items-start gap-2.5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {submittedRef ? (
            <div className="py-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 size={32} />
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                Corporate Trainer Application Submitted
              </h2>
              <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                Your email is verified and your trainer dossier is currently <strong>Pending Admin Approval</strong>.
              </p>
              <div className="inline-flex flex-col items-center px-6 py-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Application Reference Number
                </span>
                <span className="text-lg font-black text-[#0A66C2] tracking-wider mt-0.5">
                  {submittedRef}
                </span>
              </div>
              <div>
                <Link
                  to="/trainer/dashboard"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#0A66C2] hover:bg-[#084d91] text-white text-xs font-black uppercase tracking-wider"
                >
                  Open Trainer Dashboard
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-8">
            {/* Section 1: 6 Mandatory Identity & Location Fields */}
            <section
              className={`space-y-5 rounded-2xl transition-colors ${
                fieldErrors.profilePicture ||
                fieldErrors.name ||
                fieldErrors.email ||
                fieldErrors.linkedinUrl ||
                fieldErrors.city ||
                fieldErrors.pincode
                  ? "p-4 sm:p-5 bg-red-50/30 border border-red-200"
                  : ""
              }`}
            >
              <div className="border-b border-slate-100 pb-3">
                <h2 className="font-serif text-xl font-bold text-slate-900">
                  1. Mandatory Identity &amp; Location Details
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Required for all Corporate Trainers prior to admin verification.
                </p>
              </div>

              {/* Profile Picture Upload */}
              <div
                data-field="profilePicture"
                className={`flex flex-col sm:flex-row sm:items-center gap-5 bg-slate-50 rounded-2xl p-5 border ${
                  fieldErrors.profilePicture
                    ? "border-red-500"
                    : "border-slate-200"
                }`}
              >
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
                    Profile Picture <span className="text-red-500">*</span>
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
                    name="profilePicture"
                    autoComplete="photo"
                    required
                    value={formData.profilePicture}
                    onChange={(e) => updateField("profilePicture", e.target.value)}
                    placeholder="https://ik.imagekit.io/..."
                    className={`w-full px-3.5 py-2 text-xs bg-white border ${
                      fieldErrors.profilePicture
                        ? "border-red-500"
                        : "border-slate-200"
                    } rounded-xl outline-none`}
                  />
                  {fieldErrors.profilePicture && (
                    <p className="text-xs font-semibold text-red-600">
                      {fieldErrors.profilePicture}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div data-field="name">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Dr. Ananya Deshmukh"
                    className={`w-full px-4 py-2.5 text-sm border ${
                      fieldErrors.name
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-[#0A66C2]"
                    } rounded-xl bg-slate-50 focus:bg-white outline-none`}
                  />
                  {fieldErrors.name && (
                    <p className="mt-1 text-xs font-semibold text-red-600">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div data-field="email">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="trainer@example.com"
                    className={`w-full px-4 py-2.5 text-sm border ${
                      fieldErrors.email
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-[#0A66C2]"
                    } rounded-xl bg-slate-50 focus:bg-white outline-none`}
                  />
                  {fieldErrors.email && (
                    <p className="mt-1 text-xs font-semibold text-red-600">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2" data-field="linkedinUrl">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    LinkedIn Profile URL <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="url"
                    name="linkedinUrl"
                    autoComplete="url"
                    required
                    value={formData.linkedinUrl}
                    onChange={(e) => updateField("linkedinUrl", e.target.value)}
                    placeholder="https://www.linkedin.com/in/your-profile"
                    className={`w-full px-4 py-2.5 text-sm border ${
                      fieldErrors.linkedinUrl
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-[#0A66C2]"
                    } rounded-xl bg-slate-50 focus:bg-white outline-none`}
                  />
                  {fieldErrors.linkedinUrl && (
                    <p className="mt-1 text-xs font-semibold text-red-600">
                      {fieldErrors.linkedinUrl}
                    </p>
                  )}
                </div>

                <div data-field="city">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    autoComplete="address-level2"
                    required
                    value={formData.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder="Pune"
                    className={`w-full px-4 py-2.5 text-sm border ${
                      fieldErrors.city
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-[#0A66C2]"
                    } rounded-xl bg-slate-50 focus:bg-white outline-none`}
                  />
                  {fieldErrors.city && (
                    <p className="mt-1 text-xs font-semibold text-red-600">
                      {fieldErrors.city}
                    </p>
                  )}
                </div>

                <div data-field="pincode">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Pincode <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    autoComplete="postal-code"
                    required
                    value={formData.pincode}
                    onChange={(e) => updateField("pincode", e.target.value)}
                    placeholder="411001"
                    className={`w-full px-4 py-2.5 text-sm border ${
                      fieldErrors.pincode
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-[#0A66C2]"
                    } rounded-xl bg-slate-50 focus:bg-white outline-none`}
                  />
                  {fieldErrors.pincode && (
                    <p className="mt-1 text-xs font-semibold text-red-600">
                      {fieldErrors.pincode}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Section 2: Professional & Expertise Details */}
            <section
              className={`space-y-5 rounded-2xl transition-colors ${
                fieldErrors.designation ||
                fieldErrors.totalExperienceYears ||
                fieldErrors.trainingExperienceYears ||
                fieldErrors.specializations ||
                fieldErrors.deliveryModes
                  ? "p-4 sm:p-5 bg-red-50/30 border border-red-200"
                  : ""
              }`}
            >
              <div className="border-b border-slate-100 pb-3">
                <h2 className="font-serif text-xl font-bold text-slate-900">
                  2. Training Specializations &amp; Experience
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div data-field="designation">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Current Designation / Trainer Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="designation"
                    autoComplete="organization-title"
                    required
                    value={formData.designation}
                    onChange={(e) => updateField("designation", e.target.value)}
                    placeholder="Principal Leadership Facilitator & Coach"
                    className={`w-full px-4 py-2.5 text-sm border ${
                      fieldErrors.designation
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-[#0A66C2]"
                    } rounded-xl bg-slate-50 focus:bg-white outline-none`}
                  />
                  {fieldErrors.designation && (
                    <p className="mt-1 text-xs font-semibold text-red-600">
                      {fieldErrors.designation}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Organization / Practice
                  </label>
                  <input
                    type="text"
                    name="organizationOrIndependent"
                    autoComplete="organization"
                    value={formData.organizationOrIndependent}
                    onChange={(e) =>
                      updateField("organizationOrIndependent", e.target.value)
                    }
                    placeholder="Independent Trainer"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                  />
                </div>

                <div data-field="totalExperienceYears">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Total Work Experience (Years) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="totalExperienceYears"
                    min="0"
                    value={formData.totalExperienceYears}
                    onChange={(e) =>
                      updateField("totalExperienceYears", e.target.value)
                    }
                    placeholder="12"
                    className={`w-full px-4 py-2.5 text-sm border ${
                      fieldErrors.totalExperienceYears
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-[#0A66C2]"
                    } rounded-xl bg-slate-50 focus:bg-white outline-none`}
                  />
                  {fieldErrors.totalExperienceYears && (
                    <p className="mt-1 text-xs font-semibold text-red-600">
                      {fieldErrors.totalExperienceYears}
                    </p>
                  )}
                </div>

                <div data-field="trainingExperienceYears">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Corporate Training Experience (Years) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="trainingExperienceYears"
                    min="0"
                    value={formData.trainingExperienceYears}
                    onChange={(e) =>
                      updateField("trainingExperienceYears", e.target.value)
                    }
                    placeholder="8"
                    className={`w-full px-4 py-2.5 text-sm border ${
                      fieldErrors.trainingExperienceYears
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-[#0A66C2]"
                    } rounded-xl bg-slate-50 focus:bg-white outline-none`}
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
                    ? "p-3 rounded-xl border border-red-400 bg-white"
                    : ""
                }
              >
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Trainer Specializations <span className="text-red-500">*</span> (Select all that apply)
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
                    ? "p-3 rounded-xl border border-red-400 bg-white"
                    : ""
                }
              >
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Delivery Modes <span className="text-red-500">*</span>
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
                {fieldErrors.deliveryModes && (
                  <p className="mt-2 text-xs font-semibold text-red-600">
                    {fieldErrors.deliveryModes}
                  </p>
                )}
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

            <DPDPConsentBlock
              variant="trainer"
              values={formData}
              onChange={updateField}
              errors={fieldErrors}
            />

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
          )}
        </div>
      </div>

      {/* Inline Email Verification OTP Modal (Preserves 100% form data + uploaded photo preview) */}
      {otpModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleVerifyTrainerOtp}
            className="bg-white rounded-[2rem] border border-slate-200 max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-[#0A66C2]">
                  Trainer Email Verification
                </p>
                <h3 className="font-serif text-xl font-bold text-slate-900 mt-0.5">
                  Enter 6-Digit OTP
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOtpModalOpen(false)}
                disabled={verifyingOtp}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed flex items-start gap-2">
              <Mail size={16} className="text-[#0A66C2] shrink-0 mt-0.5" />
              <span>
                We sent a 6-digit verification code to <strong>{formData.email}</strong>. Enter it below to finalize your Corporate Trainer application.
              </span>
            </p>

            {otpError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle size={15} />
                <span>{otpError}</span>
              </div>
            )}

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="••••••"
              className="w-full px-4 py-3.5 text-center text-2xl font-black tracking-[0.4em] rounded-xl border border-slate-200 focus:outline-none focus:border-[#0A66C2]"
            />

            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || verifyingOtp}
                className="text-xs font-bold text-[#0A66C2] hover:underline cursor-pointer"
              >
                {submitting ? "Resending..." : "Resend Code"}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOtpModalOpen(false)}
                  disabled={verifyingOtp}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={verifyingOtp || otpCode.length !== 6}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A66C2] hover:bg-[#084d91] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {verifyingOtp ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={14} />
                  )}
                  {verifyingOtp ? "Submitting..." : "Verify & Submit"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
