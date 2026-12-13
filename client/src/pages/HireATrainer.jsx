import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  Handshake,
  Loader2,
  Lock,
  Send,
  ShieldCheck,
} from "lucide-react";
import SEOHead from "../components/SEOHead.jsx";
import { api } from "../services/api.js";
import {
  hasCorporateMembership,
  hasTrainerProfile,
} from "../utils/authRedirect.js";
import {
  DELIVERY_MODES,
  TRAINER_POSITIONING,
  TRAINER_SPECIALIZATIONS,
} from "../config/trainerNetworkConfig.js";

export default function HireATrainer() {
  const navigate = useNavigate();
  const [authChecking, setAuthChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  const [formData, setFormData] = useState({
    organizationName: "",
    contactName: "",
    contactEmail: "",
    contactPhone: "",
    title: "",
    specialization: TRAINER_SPECIALIZATIONS[0].title,
    participantCount: "",
    targetAudience: "",
    city: "",
    deliveryMode: "Online",
    preferredDates: "",
    budgetRange: "",
    description: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login?role=trainer", { replace: true });
      return;
    }

    const checkAccess = async () => {
      try {
        setAuthChecking(true);
        const meRes = await api.getMe();
        const user = meRes?.user;
        if (user) {
          localStorage.setItem("user", JSON.stringify(user));
          const isAllowed =
            hasTrainerProfile(user) ||
            hasCorporateMembership(user) ||
            user.role?.toLowerCase() === "admin";
          setAuthorized(isAllowed);
          const corpName = user?.corporateMemberships?.[0]?.organisation?.name;
          setFormData((prev) => ({
            ...prev,
            contactName: prev.contactName || user.name || "",
            contactEmail: prev.contactEmail || user.email || "",
            organizationName:
              prev.organizationName || corpName || user.company || "",
          }));
        } else {
          setAuthorized(false);
        }
      } catch (err) {
        if (err?.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login?role=trainer", { replace: true });
          return;
        }
        setAuthorized(false);
      } finally {
        setAuthChecking(false);
      }
    };

    checkAccess();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    try {
      setSubmitting(true);
      const res = await api.submitTrainingRequirement({
        ...formData,
        participantCount: formData.participantCount
          ? Number(formData.participantCount)
          : null,
      });

      setStatus({
        type: "success",
        message:
          res.message ||
          "Your corporate training requirement has been submitted to myHRSG.",
      });
      setFormData((prev) => ({
        ...prev,
        title: "",
        participantCount: "",
        targetAudience: "",
        city: "",
        preferredDates: "",
        budgetRange: "",
        description: "",
      }));
    } catch (err) {
      setStatus({
        type: "error",
        message:
          err?.response?.data?.error ||
          "Unable to submit requirement. Please verify all required fields.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (authChecking) {
    return (
      <div className="bg-[#F8FAFC] min-h-screen pt-32 pb-20 px-4 flex flex-col items-center justify-center">
        <SEOHead
          title="Hire a Corporate Trainer – Submit L&D Training Requirement | myHRSG"
          description="Submit your organization's workshop or leadership development requirements to connect with verified corporate trainers via myHRSG."
          path="/hire-a-trainer"
          noindex
        />
        <Loader2 size={30} className="animate-spin text-[#0A66C2]" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-3">
          Verifying Session...
        </p>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="bg-[#F8FAFC] min-h-screen pt-32 pb-20 px-4 flex items-center justify-center">
        <SEOHead
          title="Trainer or Corporate Sign-In Required – Hire a Trainer | myHRSG"
          description="Sign in as a Trainer, Corporate Member, or Admin to submit training requirements on myHRSG."
          path="/hire-a-trainer"
          noindex
        />
        <div className="max-w-md w-full bg-white rounded-[2.5rem] border border-slate-200 p-8 text-center shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#0A66C2] flex items-center justify-center mx-auto">
            <Lock size={24} />
          </div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">
            Trainer / Corporate Sign-In Required
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Please complete Trainer onboarding or sign in with a Corporate Member or Admin account to submit training requirements.
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <Link
              to="/trainer/onboarding"
              className="w-full py-3 rounded-xl bg-[#0A66C2] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#08529b]"
            >
              Complete Trainer Onboarding
            </Link>
            <Link
              to="/trainer-membership"
              className="w-full py-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider hover:bg-slate-50"
            >
              Back to Trainer Membership
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen pt-32 pb-20 px-4 sm:px-6 lg:px-8 text-slate-900">
      <SEOHead
        title="Hire a Corporate Trainer – Submit L&D Training Requirement | myHRSG"
        description="Submit your organization's workshop or leadership development requirements to connect with verified corporate trainers via myHRSG."
        path="/hire-a-trainer"
        noindex
      />

      <div className="max-w-5xl mx-auto space-y-10">
        {/* Hero */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-[#0A66C2] border border-primary/20 text-[10px] font-black uppercase tracking-[0.25em]">
            <Handshake size={14} />
            Corporate L&amp;D Connect
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold text-slate-900 tracking-tight">
            Hire a Verified Corporate Trainer
          </h1>
          <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
            Share your capability-building goals below. Our curation team vets each requirement, matches it with verified facilitators across the myHRSG Corporate Trainers Network, and assists with shortlisting.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/trainers"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:border-[#0A66C2] hover:text-[#0A66C2]"
            >
              <Compass size={14} />
              Browse Approved Trainers
            </Link>
            <Link
              to="/corporate-membership"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black"
            >
              <Building2 size={14} />
              Explore Corporate Membership
            </Link>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-6 sm:p-10 shadow-sm">
          {status.message && (
            <div
              className={`mb-6 flex items-start gap-3 p-4 rounded-2xl border text-sm font-semibold ${
                status.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-rose-50 border-rose-200 text-rose-800"
              }`}
            >
              {status.type === "success" ? (
                <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
              ) : (
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
              )}
              <span>{status.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="font-serif text-xl font-bold text-slate-900">
                1. Organization &amp; Contact Information
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Company / Organization Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.organizationName}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      organizationName: e.target.value,
                    })
                  }
                  placeholder="Acme Technologies Pvt Ltd"
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Person Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.contactName}
                  onChange={(e) =>
                    setFormData({ ...formData, contactName: e.target.value })
                  }
                  placeholder="Priya Kulkarni"
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.contactEmail}
                  onChange={(e) =>
                    setFormData({ ...formData, contactEmail: e.target.value })
                  }
                  placeholder="ld@company.com"
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phone Number (Optional)
                </label>
                <input
                  type="text"
                  value={formData.contactPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, contactPhone: e.target.value })
                  }
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>
            </div>

            <div className="border-b border-slate-100 pb-3 pt-2">
              <h2 className="font-serif text-xl font-bold text-slate-900">
                2. Training Requirement Scope
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Training Requirement Title / Topic *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="e.g., Need a Leadership Development Trainer in Pune for 30 First-Time Managers"
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Specialization Category *
                </label>
                <select
                  value={formData.specialization}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      specialization: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white outline-none focus:border-[#0A66C2]"
                >
                  {TRAINER_SPECIALIZATIONS.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Delivery Mode
                </label>
                <select
                  value={formData.deliveryMode}
                  onChange={(e) =>
                    setFormData({ ...formData, deliveryMode: e.target.value })
                  }
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-white outline-none focus:border-[#0A66C2]"
                >
                  {DELIVERY_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  City / Location
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                  placeholder="Pune / Mumbai / Remote"
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Estimated Participant Count
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.participantCount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      participantCount: e.target.value,
                    })
                  }
                  placeholder="30"
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Target Audience Level
                </label>
                <input
                  type="text"
                  value={formData.targetAudience}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      targetAudience: e.target.value,
                    })
                  }
                  placeholder="First-Time Managers / HRBPs / Sales Leads"
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Preferred Timeline / Dates
                </label>
                <input
                  type="text"
                  value={formData.preferredDates}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      preferredDates: e.target.value,
                    })
                  }
                  placeholder="e.g., Q1 2027 / 2-day workshop"
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Indicative Budget Range (Optional — Confidential to myHRSG Curation Team)
                </label>
                <input
                  type="text"
                  value={formData.budgetRange}
                  onChange={(e) =>
                    setFormData({ ...formData, budgetRange: e.target.value })
                  }
                  placeholder="Optional budget guidance (never shared publicly)"
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Requirement Details &amp; Expected Outcomes *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Describe business context, core learning objectives, language needs, and workshop format..."
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <ShieldCheck size={15} className="text-[#0A66C2] shrink-0" />
                Curated matching with verified trainers — budget details remain confidential.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#0A66C2] text-white text-xs font-black uppercase tracking-wider hover:bg-[#08529b] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Send size={15} />
                )}
                {submitting ? "Submitting..." : "Submit Requirement"}
              </button>
            </div>
          </form>
        </div>

        <p className="text-xs text-slate-400 text-center">
          {TRAINER_POSITIONING.accreditationDisclaimer}
        </p>
      </div>
    </div>
  );
}
