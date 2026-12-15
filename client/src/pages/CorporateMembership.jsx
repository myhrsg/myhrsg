import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  Users,
  Eye,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  Building2,
  Sparkles,
  Award,
  Mic,
  Handshake,
  Layers,
  AlertCircle,
  Loader2,
  Info,
} from "lucide-react";
import SEOHead from "../components/SEOHead.jsx";
import DPDPConsentBlock from "../components/DPDPConsentBlock.jsx";
import { api } from "../services/api.js";
import {
  validateCorporateInquiry,
  getValidationBannerText,
  scrollToFirstInvalidField,
} from "../utils/formValidation.js";
import {
  CORPORATE_DISCLAIMER,
  ECOSYSTEM_PILLARS,
  CORPORATE_BENEFIT_CATEGORIES,
  CORPORATE_TIERS,
  CORPORATE_INITIATIVES,
  LAUNCH_STATUS_META,
} from "../config/corporateMembershipConfig.js";

const PILLAR_ICONS = {
  knowledge: BookOpen,
  networking: Users,
  visibility: Eye,
  talent: GraduationCap,
  "business-opportunities": Briefcase,
};

const BENEFIT_ICONS = [
  Users,
  BookOpen,
  GraduationCap,
  Eye,
  Mic,
  Handshake,
  Layers,
  Award,
];

const CorporateMembership = () => {
  const [formData, setFormData] = useState({
    companyName: "",
    contactName: "",
    workEmail: "",
    phone: "",
    designation: "",
    preferredTier: "plus",
    teamSize: "",
    message: "",
    privacyNoticeAccepted: false,
    publicProfileConsent: false,
    marketingConsent: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: "", message: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        const user = JSON.parse(stored);
        setFormData((prev) => ({
          ...prev,
          contactName: prev.contactName || user.name || "",
          workEmail: prev.workEmail || user.email || "",
          companyName: prev.companyName || user.company || "",
          designation: prev.designation || user.position || "",
        }));
      }
    } catch {
      // Ignore storage parse errors
    }
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const offset = 96;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = el.getBoundingClientRect().top;
      window.scrollTo({
        top: elementRect - bodyRect - offset,
        behavior: "smooth",
      });
    }
  };

  const handleSelectTier = (tierId) => {
    setFormData((prev) => ({ ...prev, preferredTier: tierId }));
    scrollToSection("corporate-inquiry-form");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleConsentChange = (field, checked) => {
    setFormData((prev) => ({ ...prev, [field]: checked }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setStatus({ type: "", message: "" });

    const errors = validateCorporateInquiry(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      scrollToFirstInvalidField(errors, [
        "companyName",
        "contactName",
        "workEmail",
        "phone",
        "designation",
        "preferredTier",
        "privacyNoticeAccepted",
        "publicProfileConsent",
      ]);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    try {
      const response = await api.submitCorporateInquiry(formData);
      setStatus({
        type: "success",
        message:
          response.message ||
          "Thank you! Your Corporate Membership inquiry has been submitted.",
      });
      setFormData({
        companyName: "",
        contactName: "",
        workEmail: "",
        phone: "",
        designation: "",
        preferredTier: "plus",
        teamSize: "",
        message: "",
        privacyNoticeAccepted: false,
        publicProfileConsent: false,
        marketingConsent: false,
      });
    } catch (error) {
      const serverErrors = error.response?.data?.errors;
      if (serverErrors && Object.keys(serverErrors).length > 0) {
        setFieldErrors(serverErrors);
        scrollToFirstInvalidField(serverErrors, [
          "companyName",
          "contactName",
          "workEmail",
          "phone",
          "designation",
          "preferredTier",
          "privacyNoticeAccepted",
          "publicProfileConsent",
        ]);
      } else {
        setStatus({
          type: "error",
          message:
            error.response?.data?.error ||
            "Unable to submit your request right now. Please try again shortly.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen relative z-0 overflow-x-hidden text-slate-900">
      <SEOHead
        title="Corporate Membership for Organizations & HR Teams"
        description="Join myHRSG Corporate Membership to connect your HR team with India's HR leaders, TalentX trainers, branding, speaking forums & strategic growth."
        path="/corporate-membership"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "myHRSG Corporate Membership",
          url: "https://myhrsg.org/corporate-membership",
          description:
            "Stronger Organizations. Stronger Relationships. Partner with India's growing HR & leadership community.",
        }}
      />

      {/* Background Image with Subtle Overlay */}
      <div className="absolute top-0 left-0 w-full h-[65vh] -z-10 overflow-hidden">
        <img
          src="/membership-background.jpg"
          alt="Corporate HR leaders collaborating within the myHRSG ecosystem"
          className="w-full h-full object-cover object-[center_20%] opacity-50 grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F8FAFC]/50 via-[#F8FAFC]/40 to-[#F8FAFC]" />
      </div>

      {/* Hero Section */}
      <section className="relative pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-5xl mx-auto text-center"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary/10 text-primary border border-primary/20 text-[10px] font-black uppercase tracking-[0.25em] rounded-full mb-6">
            <Building2 size={14} />
            Corporate Membership
          </span>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-slate-900 tracking-tight mb-6 leading-tight">
            Stronger Organizations.{" "}
            <span className="text-primary italic">Stronger Relationships.</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 max-w-3xl mx-auto font-medium leading-relaxed mb-10">
            More Than Membership. A Partnership for Growth — Be a part of
            India's growing HR &amp; leadership community.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="#corporate-inquiry-form"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("corporate-inquiry-form");
              }}
              className="btn-primary text-xs uppercase tracking-[0.2em] font-black py-4 px-8 shadow-xl shadow-primary/25 hover:scale-[1.02] transition-all"
            >
              Request Corporate Membership
              <ArrowRight size={16} />
            </a>
            <a
              href="#tiers"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection("tiers");
              }}
              className="bg-white border-2 border-slate-200 text-slate-800 px-8 py-3.5 rounded-full font-bold text-sm hover:border-primary/40 hover:text-primary transition-all shadow-sm"
            >
              Explore Tiers
            </a>
          </div>
        </motion.div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24 space-y-24">
        {/* 5 Core Ecosystem Pillars */}
        <section aria-labelledby="pillars-heading">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-primary font-black uppercase tracking-[0.25em] text-[10px] mb-3 block">
              Why Partner With Us
            </span>
            <h2
              id="pillars-heading"
              className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mb-3"
            >
              Five Core Ecosystem Pillars
            </h2>
            <p className="text-slate-500 font-medium">
              Designed for organizations investing in people excellence, brand
              visibility, and meaningful industry relationships.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {ECOSYSTEM_PILLARS.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[pillar.id] || Sparkles;
              return (
                <motion.div
                  key={pillar.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.06 }}
                  className="bg-white p-7 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all flex flex-col"
                >
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5">
                    <Icon size={22} />
                  </div>
                  <h3 className="font-sans font-black text-lg text-slate-900 mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed">
                    {pillar.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 8 Benefit Categories */}
        <section aria-labelledby="benefits-heading">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-primary font-black uppercase tracking-[0.25em] text-[10px] mb-3 block">
              Value Across Every Dimension
            </span>
            <h2
              id="benefits-heading"
              className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mb-3"
            >
              Eight Corporate Benefit Areas
            </h2>
            <p className="text-slate-500 font-medium">
              Comprehensive engagement spanning learning, TalentX capability
              building, leadership visibility, and ecosystem partnerships.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {CORPORATE_BENEFIT_CATEGORIES.map((benefit, idx) => {
              const Icon = BENEFIT_ICONS[idx % BENEFIT_ICONS.length];
              return (
                <motion.div
                  key={benefit.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.04 }}
                  className="bg-white p-7 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-lg transition-all group"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-slate-50 group-hover:bg-primary/10 text-slate-700 group-hover:text-primary flex items-center justify-center transition-colors">
                      <Icon size={20} />
                    </div>
                    <span className="text-xs font-black text-slate-300 tracking-widest">
                      {benefit.number}
                    </span>
                  </div>
                  <h3 className="font-sans font-black text-base text-slate-900 mb-2 leading-snug">
                    {benefit.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
                    {benefit.summary}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Tier Comparison Cards */}
        <section id="tiers" aria-labelledby="tiers-heading" className="scroll-mt-28">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-primary font-black uppercase tracking-[0.25em] text-[10px] mb-3 block">
              Membership Tiers
            </span>
            <h2
              id="tiers-heading"
              className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mb-3"
            >
              Choose Your Corporate Tier
            </h2>
            <p className="text-slate-500 font-medium">
              Flexible membership pathways tailored to your organization's
              stage of growth and community engagement goals.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
            {CORPORATE_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`rounded-[2.5rem] p-8 sm:p-10 flex flex-col justify-between transition-all ${
                  tier.highlighted
                    ? "bg-slate-900 text-white shadow-2xl border-2 border-primary/50 relative"
                    : "bg-white text-slate-900 shadow-xl shadow-slate-200/40 border border-slate-100"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-6">
                    <span
                      className={`px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        tier.highlighted
                          ? "bg-primary text-white"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      {tier.badge}
                    </span>
                  </div>

                  <h3
                    className={`text-2xl sm:text-3xl font-serif font-bold mb-2 ${
                      tier.highlighted ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {tier.name}
                  </h3>
                  <p
                    className={`text-sm font-medium mb-6 ${
                      tier.highlighted ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {tier.tagline}
                  </p>

                  <div
                    className={`text-xs font-bold px-4 py-2.5 rounded-xl mb-8 border ${
                      tier.highlighted
                        ? "bg-white/5 border-white/10 text-slate-200"
                        : "bg-slate-50 border-slate-100 text-slate-600"
                    }`}
                  >
                    {tier.seatPolicyNote}
                  </div>

                  <ul className="space-y-4 mb-10">
                    {tier.features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <CheckCircle2
                          size={18}
                          className={`mt-0.5 shrink-0 ${
                            tier.highlighted ? "text-cyan-400" : "text-primary"
                          }`}
                        />
                        <span
                          className={`text-sm font-medium leading-relaxed ${
                            tier.highlighted ? "text-slate-200" : "text-slate-600"
                          }`}
                        >
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectTier(tier.id)}
                  className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    tier.highlighted
                      ? "bg-primary text-white hover:bg-primary-dark shadow-lg shadow-primary/30"
                      : "bg-slate-900 text-white hover:bg-primary"
                  }`}
                >
                  Request {tier.name}
                  <ArrowRight size={16} />
                </button>
              </div>
            ))}
          </div>

          {/* Disclaimer Banner */}
          <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3 max-w-4xl mx-auto shadow-sm">
            <Info size={18} className="text-primary shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
              {CORPORATE_DISCLAIMER}
            </p>
          </div>
        </section>

        {/* 6 Differentiating Initiatives */}
        <section aria-labelledby="initiatives-heading">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-primary font-black uppercase tracking-[0.25em] text-[10px] mb-3 block">
              Ecosystem Roadmap
            </span>
            <h2
              id="initiatives-heading"
              className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mb-3"
            >
              Differentiating Corporate Initiatives
            </h2>
            <p className="text-slate-500 font-medium">
              Signature forums and programs crafted to create deep peer learning
              and measurable value for corporate HR teams.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CORPORATE_INITIATIVES.map((initiative) => {
              const statusMeta =
                LAUNCH_STATUS_META[initiative.launchStatus] ||
                LAUNCH_STATUS_META.planned;
              return (
                <div
                  key={initiative.id}
                  className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <h3 className="font-sans font-black text-xl text-slate-900 mb-3">
                      {initiative.title}
                    </h3>
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">
                      {initiative.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Request Corporate Membership Inquiry Form */}
        <section
          id="corporate-inquiry-form"
          aria-labelledby="inquiry-heading"
          className="scroll-mt-28 max-w-4xl mx-auto"
        >
          <div className="bg-white p-8 sm:p-12 lg:p-14 rounded-[2.5rem] sm:rounded-[3.5rem] shadow-[0_30px_90px_rgba(0,0,0,0.07)] border border-slate-100">
            <div className="text-center mb-10">
              <span className="text-primary font-black uppercase tracking-[0.25em] text-[10px] mb-3 block">
                Onboarding Enquiry
              </span>
              <h2
                id="inquiry-heading"
                className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mb-3"
              >
                Request Corporate Membership
              </h2>
              <p className="text-slate-500 font-medium max-w-xl mx-auto">
                Share your organization's details below and our corporate
                onboarding team will reach out to tailor your membership.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {Object.keys(fieldErrors).length > 0 && (
                <div
                  role="alert"
                  className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-300 text-red-700 text-sm font-bold"
                >
                  <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
                  <span>{getValidationBannerText(fieldErrors)}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2" data-field="companyName">
                  <label
                    htmlFor="companyName"
                    className="text-[10px] font-black uppercase text-slate-500 tracking-widest pl-2"
                  >
                    Company / Organisation Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="companyName"
                    name="companyName"
                    type="text"
                    autoComplete="organization"
                    required
                    value={formData.companyName}
                    onChange={handleChange}
                    placeholder="Acme Technologies Pvt. Ltd."
                    className={`w-full px-5 py-4 bg-slate-50 border ${
                      fieldErrors.companyName
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-primary"
                    } rounded-2xl focus:bg-white outline-none transition-all text-sm font-semibold`}
                  />
                  {fieldErrors.companyName && (
                    <p className="text-xs font-semibold text-red-600 pl-2">
                      {fieldErrors.companyName}
                    </p>
                  )}
                </div>

                <div className="space-y-2" data-field="contactName">
                  <label
                    htmlFor="contactName"
                    className="text-[10px] font-black uppercase text-slate-500 tracking-widest pl-2"
                  >
                    Contact Person Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contactName"
                    name="contactName"
                    type="text"
                    autoComplete="name"
                    required
                    value={formData.contactName}
                    onChange={handleChange}
                    placeholder="Ananya Sharma"
                    className={`w-full px-5 py-4 bg-slate-50 border ${
                      fieldErrors.contactName
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-primary"
                    } rounded-2xl focus:bg-white outline-none transition-all text-sm font-semibold`}
                  />
                  {fieldErrors.contactName && (
                    <p className="text-xs font-semibold text-red-600 pl-2">
                      {fieldErrors.contactName}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2" data-field="workEmail">
                  <label
                    htmlFor="workEmail"
                    className="text-[10px] font-black uppercase text-slate-500 tracking-widest pl-2"
                  >
                    Official Work Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="workEmail"
                    name="workEmail"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.workEmail}
                    onChange={handleChange}
                    placeholder="ananya@company.com"
                    className={`w-full px-5 py-4 bg-slate-50 border ${
                      fieldErrors.workEmail
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-primary"
                    } rounded-2xl focus:bg-white outline-none transition-all text-sm font-semibold`}
                  />
                  {fieldErrors.workEmail && (
                    <p className="text-xs font-semibold text-red-600 pl-2">
                      {fieldErrors.workEmail}
                    </p>
                  )}
                </div>

                <div className="space-y-2" data-field="phone">
                  <label
                    htmlFor="phone"
                    className="text-[10px] font-black uppercase text-slate-500 tracking-widest pl-2"
                  >
                    Phone <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className={`w-full px-5 py-4 bg-slate-50 border ${
                      fieldErrors.phone
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-primary"
                    } rounded-2xl focus:bg-white outline-none transition-all text-sm font-semibold`}
                  />
                  {fieldErrors.phone && (
                    <p className="text-xs font-semibold text-red-600 pl-2">
                      {fieldErrors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2" data-field="designation">
                  <label
                    htmlFor="designation"
                    className="text-[10px] font-black uppercase text-slate-500 tracking-widest pl-2"
                  >
                    Designation <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="designation"
                    name="designation"
                    type="text"
                    autoComplete="organization-title"
                    required
                    value={formData.designation}
                    onChange={handleChange}
                    placeholder="Head of HR / CHRO"
                    className={`w-full px-5 py-4 bg-slate-50 border ${
                      fieldErrors.designation
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-primary"
                    } rounded-2xl focus:bg-white outline-none transition-all text-sm font-semibold`}
                  />
                  {fieldErrors.designation && (
                    <p className="text-xs font-semibold text-red-600 pl-2">
                      {fieldErrors.designation}
                    </p>
                  )}
                </div>

                <div className="space-y-2" data-field="preferredTier">
                  <label
                    htmlFor="preferredTier"
                    className="text-[10px] font-black uppercase text-slate-500 tracking-widest pl-2"
                  >
                    Preferred Tier <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="preferredTier"
                    name="preferredTier"
                    value={formData.preferredTier}
                    onChange={handleChange}
                    className={`w-full px-5 py-4 bg-slate-50 border ${
                      fieldErrors.preferredTier
                        ? "border-red-500 focus:border-red-500"
                        : "border-slate-200 focus:border-primary"
                    } rounded-2xl focus:bg-white outline-none transition-all text-sm font-semibold text-slate-800`}
                  >
                    {CORPORATE_TIERS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.preferredTier && (
                    <p className="text-xs font-semibold text-red-600 pl-2">
                      {fieldErrors.preferredTier}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="teamSize"
                    className="text-[10px] font-black uppercase text-slate-500 tracking-widest pl-2"
                  >
                    Team Size
                  </label>
                  <select
                    id="teamSize"
                    name="teamSize"
                    value={formData.teamSize}
                    onChange={handleChange}
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-primary focus:bg-white outline-none transition-all text-sm font-semibold text-slate-800"
                  >
                    <option value="">Select team size</option>
                    <option value="1-50">1 – 50 employees</option>
                    <option value="51-250">51 – 250 employees</option>
                    <option value="251-1000">251 – 1,000 employees</option>
                    <option value="1000+">1,000+ employees</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="message"
                  className="text-[10px] font-black uppercase text-slate-500 tracking-widest pl-2"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about your organization's HR goals, events, or TalentX interests..."
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:border-primary focus:bg-white outline-none transition-all text-sm font-semibold resize-none"
                />
              </div>

              <DPDPConsentBlock
                variant="corporate"
                values={formData}
                onChange={handleConsentChange}
                errors={fieldErrors}
              />

              <AnimatePresence>
                {status.message && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`flex items-start gap-3 p-4 rounded-2xl text-sm font-bold ${
                      status.type === "success"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {status.type === "success" ? (
                      <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle size={18} className="shrink-0 mt-0.5" />
                    )}
                    <span>{status.message}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs hover:bg-primary-dark transition-all flex items-center justify-center gap-3 shadow-xl shadow-primary/20 disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <>
                    Submit Corporate Membership Request
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <p className="text-center text-xs text-slate-400 font-medium pt-1">
                {CORPORATE_DISCLAIMER}
              </p>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CorporateMembership;
