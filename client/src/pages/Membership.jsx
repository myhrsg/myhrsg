import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { CheckCircle2, ArrowRight, Gem, BookOpen, Handshake, Rocket, MapPin, ExternalLink, Building2, AlertCircle, Loader2, Mail, ShieldCheck, X } from "lucide-react";
import SEOHead from "../components/SEOHead.jsx";
import DPDPConsentBlock from "../components/DPDPConsentBlock.jsx";
import { TestimonialSlider } from "../components/TestimonialSlider.jsx";
import { api } from "../services/api.js";
import { useLocation } from "react-router-dom";
import {
  validateIndividualApplication,
  getValidationBannerText,
  scrollToFirstInvalidField,
} from "../utils/formValidation.js";

const Membership = () => {
  const [user, setUser] = useState(null);
  const [testimonials, setTestimonials] = useState([]);
  const [whatsappCommunities, setWhatsappCommunities] = useState([]);
  const location = useLocation();

  // Form-First Individual Membership Application State
  const [indForm, setIndForm] = useState({
    name: "",
    email: "",
    dob: "",
    company: "",
    position: "",
    city: "",
    pincode: "",
    linkedin: "",
    privacyNoticeAccepted: false,
    publicProfileConsent: null, // explicit Yes/No required
    marketingConsent: false,
  });
  const [indErrors, setIndErrors] = useState({});
  const [indGeneralError, setIndGeneralError] = useState("");
  const [existingEmailNotice, setExistingEmailNotice] = useState("");
  const [sendingIndOtp, setSendingIndOtp] = useState(false);

  // Inline Pre-OTP Modal State
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [preOtpToken, setPreOtpToken] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState("");
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [submittedRef, setSubmittedRef] = useState("");

  const IND_FIELD_ORDER = [
    "name",
    "email",
    "dob",
    "company",
    "position",
    "city",
    "pincode",
    "linkedin",
    "privacyNoticeAccepted",
    "publicProfileConsent",
  ];

  const updateIndField = (field, value) => {
    setIndForm((prev) => ({ ...prev, [field]: value }));
    if (field === "email") setExistingEmailNotice("");
    if (indErrors[field]) {
      setIndErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const scrollToApplicationForm = () => {
    const el = document.getElementById("individual-application");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleIndFormSubmit = async (e) => {
    e.preventDefault();
    if (sendingIndOtp) return;
    setIndGeneralError("");
    setExistingEmailNotice("");

    const errors = validateIndividualApplication(indForm);
    if (Object.keys(errors).length > 0) {
      setIndErrors(errors);
      scrollToFirstInvalidField(errors, IND_FIELD_ORDER);
      return;
    }

    setIndErrors({});
    try {
      setSendingIndOtp(true);
      const res = await api.sendIndividualPreOtp(indForm);
      setPreOtpToken(res.preOtpToken || "");
      setOtpCode("");
      setOtpError("");
      setOtpModalOpen(true);
    } catch (err) {
      if (err?.response?.status === 409 && err?.response?.data?.exists) {
        setExistingEmailNotice(
          err.response.data.error ||
            "An account with this email already exists — please sign in to continue."
        );
      } else if (err?.response?.data?.errors) {
        setIndErrors(err.response.data.errors);
        scrollToFirstInvalidField(err.response.data.errors, IND_FIELD_ORDER);
      } else {
        setIndGeneralError(
          err?.response?.data?.error ||
            "Unable to send verification code right now. Please try again."
        );
      }
    } finally {
      setSendingIndOtp(false);
    }
  };

  const handleVerifyIndOtp = async (e) => {
    e.preventDefault();
    if (verifyingOtp) return;
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setOtpError("Please enter the 6-digit verification code sent to your email.");
      return;
    }

    try {
      setVerifyingOtp(true);
      setOtpError("");
      const res = await api.registerIndividualWithOtp({
        ...indForm,
        preOtpToken,
        otp: otpCode.trim(),
      });
      if (res?.token && res?.user) {
        localStorage.setItem("token", res.token);
        localStorage.setItem("user", JSON.stringify(res.user));
        setUser(res.user);
      }
      setOtpModalOpen(false);
      setSubmittedRef(res?.applicationReference || "HRSG-IND-SUBMITTED");
    } catch (err) {
      setOtpError(
        err?.response?.data?.error || "Invalid or expired verification code."
      );
    } finally {
      setVerifyingOtp(false);
    }
  };

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    }

    api.getTestimonials()
      .then(data => setTestimonials(data.filter(t => t.type === "member")))
      .catch(err => console.error(err));

    api.getWhatsAppCommunities()
      .then(data => setWhatsappCommunities(Array.isArray(data) ? data : []))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (location.hash === "#whatsapp") {
      setTimeout(() => {
        const el = document.getElementById("whatsapp");
        if (el) {
          const offset = 120;
          const bodyRect = document.body.getBoundingClientRect().top;
          const elementRect = el.getBoundingClientRect().top;
          const elementPosition = elementRect - bodyRect;
          window.scrollTo({ top: elementPosition - offset, behavior: "smooth" });
        }
      }, 300);
    }
  }, [location, whatsappCommunities]);

  const perksCategories = [
    {
      icon: Gem,
      title: "Impact & Privileges",
      items: [
        "Participation in Social Impact & HR for Good Initiatives",
        "Access to Partner Benefits & Exclusive Offers",
        "Entry to Conferences, Workshops & Premium Experiences"
      ]
    },
    {
      icon: BookOpen,
      title: "Learning & Insights",
      items: [
        "Curated HR Reports, Playbooks & Thought Leadership Publishing",
        "Expert-led Webinars, Masterclasses & Podcast Series",
        "Access to Research-driven Content & Industry Trends"
      ]
    },
    {
      icon: Handshake,
      title: "Community & Networking",
      items: [
        "Chapter Meetups, Local Events & Closed-door Roundtables",
        "Access to Peer Groups / Pods for focused discussions",
        "Mentorship Circles with Industry Leaders"
      ]
    },
    {
      icon: Rocket,
      title: "Career & Leadership Growth",
      items: [
        "Leadership Development Programs & Certification Access",
        "Opportunities to Speak, Present & Build Personal Brand",
        "Recognition through Spotlights, Awards & Community Visibility"
      ]
    },
  ];

  return (
    <div className="relative bg-[#F8FAFC] min-h-screen pt-32 pb-20 font-sans text-slate-900 z-0 overflow-x-hidden">
      {/* Background Image with Lighter Overlay */}
      <div className="absolute top-0 left-0 w-full h-[70vh] -z-10 overflow-hidden">
        <img
          src="/membership-background.jpg"
          alt="Membership background"
          className="w-full h-full object-cover object-[center_20%] opacity-60 grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F8FAFC]/40 via-[#F8FAFC]/20 to-[#F8FAFC]" />
      </div>
      <SEOHead
        title="Free HR Membership in India – Connect & Grow"
        description="Become a member of India's fastest-growing HR community. Enjoy free access to events, mentorship circles, HR certifications, and leadership growth."
        path="/membership"
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Hero Section */}
        <div className="text-center max-w-full mx-auto mb-20 relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-primary/10 rounded-full blur-[100px] -z-10" />
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-primary font-black uppercase tracking-[0.2em] text-xs mb-4 block"
          >
            Become a Member
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-[10vw] sm:text-[5vw] md:text-[4vw] lg:text-[3.5vw] xl:text-[4.5rem] font-black mb-6 tracking-tighter leading-tight"
          >
            Connect &middot; Collaborate &middot; <span className="text-blue-600">Contribute</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-slate-600 font-medium leading-relaxed max-w-2xl mx-auto"
          >
            Join a community of forward-thinking HR professionals dedicated to meaningful human connections and societal growth.
          </motion.p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {user ? (
              <Link
                to={user.role?.toLowerCase() === "admin" ? "/admin" : "/profile"}
                className="inline-flex items-center justify-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold text-sm transition-all hover:bg-slate-800 shadow-xl"
              >
                Open Member Portal
                <ArrowRight size={18} />
              </Link>
            ) : (
              <button
                type="button"
                onClick={scrollToApplicationForm}
                className="inline-flex items-center justify-center gap-3 bg-[#0A66C2] text-white px-8 py-4 rounded-2xl font-bold text-sm transition-all hover:bg-[#084d91] shadow-xl shadow-primary/25 cursor-pointer"
              >
                Become an Individual Member
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        </div>

        <div className="max-w-5xl mx-auto">
          <div className="space-y-12">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black mb-2">Membership Perks</h2>
              <p className="text-slate-500 font-medium">Everything you need to grow and make an impact.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {perksCategories.map((category, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/40 border border-slate-100 group hover:border-primary/20 transition-all flex flex-col"
                >
                  <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:scale-110 transition-transform">
                    <category.icon size={24} />
                  </div>
                  <h3 className="font-black text-xl mb-6 text-slate-900">{category.title}</h3>
                  <ul className="space-y-4 flex-grow">
                    {category.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <CheckCircle2 size={16} className="text-emerald-500 mt-1 shrink-0" />
                        <span className="text-sm text-slate-600 font-medium leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>

            {/* Testimonials Section */}
            <TestimonialSlider testimonials={testimonials} />

            {/* Corporate Membership Callout Banner */}
            <div className="mt-16 bg-slate-900 text-white p-8 sm:p-12 rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div className="absolute top-0 right-0 w-72 h-72 bg-primary/20 rounded-full blur-3xl -mr-24 -mt-24 pointer-events-none" />
              <div className="relative z-10 max-w-2xl">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-cyan-300 text-[10px] font-black uppercase tracking-[0.25em] mb-4 border border-white/10">
                  <Building2 size={13} />
                  For Organizations &amp; HR Teams
                </span>
                <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white mb-3 tracking-tight">
                  Looking for Corporate Membership?
                </h2>
                <p className="text-slate-300 font-medium text-sm sm:text-base leading-relaxed">
                  Empower your entire HR &amp; leadership team with Corporate Associate, Corporate Plus, and Corporate Premier pathways — including TalentX trainer access, branding, and flagship speaking opportunities.
                </p>
              </div>
              <Link
                to="/corporate-membership"
                className="relative z-10 shrink-0 inline-flex items-center gap-3 bg-primary hover:bg-primary-dark text-white px-7 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-xl shadow-primary/30"
              >
                Explore Corporate Membership
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Bottom CTA & Form-First Individual Membership Application */}
            <section
              id="individual-application"
              className="mt-20 pt-16 border-t border-slate-200 scroll-mt-28 pb-10 space-y-10"
            >
              <div className="flex flex-col md:flex-row items-center justify-between gap-10">
                <div>
                  <h2 className="text-4xl md:text-5xl font-serif font-black text-slate-900 mb-4 tracking-tight leading-tight">
                    Want to become an Individual Member?
                  </h2>
                  <p className="text-base md:text-lg text-slate-600 font-medium max-w-2xl">
                    Complete your application details below, confirm your DPDP privacy preferences, and verify your email with a one-time code.
                  </p>
                </div>

                <div className="w-full md:w-80 shrink-0">
                  <div className="bg-white border border-slate-100 p-6 rounded-[2rem] space-y-5 shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                      <span className="text-slate-400 font-bold text-sm">Mentorship</span>
                      <span className="text-primary font-black">Included</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-bold text-sm">Events Access</span>
                      <span className="text-slate-900 font-black">Unlimited</span>
                    </div>
                  </div>
                </div>
              </div>

              {submittedRef ? (
                <div className="bg-white rounded-[2rem] border border-emerald-200 p-8 sm:p-10 shadow-xl space-y-5 text-center max-w-2xl mx-auto">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
                    Individual Membership Application Submitted
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Thank you for applying to myHRSG. Your email is verified and your application is currently <strong>Pending Admin Review</strong>.
                  </p>
                  <div className="inline-flex flex-col items-center px-6 py-3 rounded-2xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Application Reference Number
                    </span>
                    <span className="text-lg font-black text-[#0A66C2] tracking-wider mt-0.5">
                      {submittedRef}
                    </span>
                  </div>
                  <div className="pt-2">
                    <Link
                      to="/waitlist"
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider"
                    >
                      View Application Status
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              ) : user ? (
                <div className="bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-xl font-bold text-slate-900">
                      You are already signed in as {user.name || user.email}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">
                      Manage your Individual Member account, events, and profile from your portal.
                    </p>
                  </div>
                  <Link
                    to={user.role?.toLowerCase() === "admin" ? "/admin" : "/profile"}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white text-xs font-bold shrink-0"
                  >
                    Go to My Portal
                    <ArrowRight size={15} />
                  </Link>
                </div>
              ) : (
                <form
                  onSubmit={handleIndFormSubmit}
                  noValidate
                  className="bg-white rounded-[2.25rem] border border-slate-200 p-7 sm:p-10 shadow-xl space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-slate-900">
                        Individual Member Application
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        All fields marked with <span className="text-red-500 font-bold">*</span> are mandatory.
                      </p>
                    </div>
                    <Link
                      to="/login"
                      className="text-xs font-bold text-[#0A66C2] hover:underline"
                    >
                      Already registered? Sign In →
                    </Link>
                  </div>

                  {Object.keys(indErrors).length > 0 && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-300 text-red-700 text-sm font-bold"
                    >
                      <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600" />
                      <span>{getValidationBannerText(indErrors)}</span>
                    </div>
                  )}

                  {existingEmailNotice && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm font-semibold">
                      <div className="flex items-center gap-2">
                        <AlertCircle size={18} className="shrink-0 text-amber-700" />
                        <span>{existingEmailNotice}</span>
                      </div>
                      <Link
                        to={`/login?email=${encodeURIComponent(indForm.email.trim())}`}
                        className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold shrink-0 text-center"
                      >
                        Sign In Instead
                      </Link>
                    </div>
                  )}

                  {indGeneralError && (
                    <div className="flex items-center gap-2 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-semibold">
                      <AlertCircle size={16} />
                      <span>{indGeneralError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div data-field="name">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        name="name"
                        type="text"
                        value={indForm.name}
                        onChange={(e) => updateIndField("name", e.target.value)}
                        placeholder="e.g. Priya Sharma"
                        className={`w-full px-4 py-3 text-sm rounded-xl border ${
                          indErrors.name ? "border-red-500" : "border-slate-200"
                        } bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none`}
                      />
                      {indErrors.name && (
                        <p className="mt-1 text-xs font-bold text-red-600">{indErrors.name}</p>
                      )}
                    </div>

                    <div data-field="email">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        name="email"
                        type="email"
                        value={indForm.email}
                        onChange={(e) => updateIndField("email", e.target.value)}
                        placeholder="priya.sharma@company.com"
                        className={`w-full px-4 py-3 text-sm rounded-xl border ${
                          indErrors.email ? "border-red-500" : "border-slate-200"
                        } bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none`}
                      />
                      {indErrors.email && (
                        <p className="mt-1 text-xs font-bold text-red-600">{indErrors.email}</p>
                      )}
                    </div>

                    <div data-field="dob">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Date of Birth <span className="text-red-500">*</span>
                      </label>
                      <input
                        name="dob"
                        type="date"
                        value={indForm.dob}
                        onChange={(e) => updateIndField("dob", e.target.value)}
                        className={`w-full px-4 py-3 text-sm rounded-xl border ${
                          indErrors.dob ? "border-red-500" : "border-slate-200"
                        } bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none`}
                      />
                      {indErrors.dob && (
                        <p className="mt-1 text-xs font-bold text-red-600">{indErrors.dob}</p>
                      )}
                    </div>

                    <div data-field="company">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Organisation / Company <span className="text-red-500">*</span>
                      </label>
                      <input
                        name="company"
                        type="text"
                        value={indForm.company}
                        onChange={(e) => updateIndField("company", e.target.value)}
                        placeholder="Current employer or practice"
                        className={`w-full px-4 py-3 text-sm rounded-xl border ${
                          indErrors.company ? "border-red-500" : "border-slate-200"
                        } bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none`}
                      />
                      {indErrors.company && (
                        <p className="mt-1 text-xs font-bold text-red-600">{indErrors.company}</p>
                      )}
                    </div>

                    <div data-field="position">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Position / Designation <span className="text-red-500">*</span>
                      </label>
                      <input
                        name="position"
                        type="text"
                        value={indForm.position}
                        onChange={(e) => updateIndField("position", e.target.value)}
                        placeholder="e.g. HR Business Partner"
                        className={`w-full px-4 py-3 text-sm rounded-xl border ${
                          indErrors.position ? "border-red-500" : "border-slate-200"
                        } bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none`}
                      />
                      {indErrors.position && (
                        <p className="mt-1 text-xs font-bold text-red-600">{indErrors.position}</p>
                      )}
                    </div>

                    <div data-field="city">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        City <span className="text-red-500">*</span>
                      </label>
                      <input
                        name="city"
                        type="text"
                        value={indForm.city}
                        onChange={(e) => updateIndField("city", e.target.value)}
                        placeholder="e.g. Pune"
                        className={`w-full px-4 py-3 text-sm rounded-xl border ${
                          indErrors.city ? "border-red-500" : "border-slate-200"
                        } bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none`}
                      />
                      {indErrors.city && (
                        <p className="mt-1 text-xs font-bold text-red-600">{indErrors.city}</p>
                      )}
                    </div>

                    <div data-field="pincode">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Pincode / Postal Code <span className="text-red-500">*</span>
                      </label>
                      <input
                        name="pincode"
                        type="text"
                        value={indForm.pincode}
                        onChange={(e) => updateIndField("pincode", e.target.value)}
                        placeholder="411001"
                        className={`w-full px-4 py-3 text-sm rounded-xl border ${
                          indErrors.pincode ? "border-red-500" : "border-slate-200"
                        } bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none`}
                      />
                      {indErrors.pincode && (
                        <p className="mt-1 text-xs font-bold text-red-600">{indErrors.pincode}</p>
                      )}
                    </div>

                    <div data-field="linkedin">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        LinkedIn Profile URL <span className="text-red-500">*</span>
                      </label>
                      <input
                        name="linkedin"
                        type="url"
                        value={indForm.linkedin}
                        onChange={(e) => updateIndField("linkedin", e.target.value)}
                        placeholder="https://www.linkedin.com/in/..."
                        className={`w-full px-4 py-3 text-sm rounded-xl border ${
                          indErrors.linkedin ? "border-red-500" : "border-slate-200"
                        } bg-slate-50 focus:bg-white focus:border-[#0A66C2] outline-none`}
                      />
                      {indErrors.linkedin && (
                        <p className="mt-1 text-xs font-bold text-red-600">{indErrors.linkedin}</p>
                      )}
                    </div>
                  </div>

                  <DPDPConsentBlock
                    variant="individual"
                    values={indForm}
                    onChange={updateIndField}
                    errors={indErrors}
                  />

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-slate-500">
                      Submitting sends a 6-digit OTP to verify your email address before creating your account.
                    </p>
                    <button
                      type="submit"
                      disabled={sendingIndOtp}
                      className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-[#0A66C2] hover:bg-[#084d91] text-white text-xs font-black uppercase tracking-wider disabled:opacity-60 cursor-pointer shadow-lg shadow-primary/20"
                    >
                      {sendingIndOtp ? (
                        <>
                          <Loader2 size={15} className="animate-spin" />
                          Sending Verification Code...
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={16} />
                          Verify Email &amp; Submit Application
                          <ArrowRight size={15} />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Inline Pre-OTP Verification Modal (Preserves 100% form state) */}
              {otpModalOpen && (
                <div
                  className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
                  role="dialog"
                  aria-modal="true"
                >
                  <form
                    onSubmit={handleVerifyIndOtp}
                    className="bg-white rounded-[2rem] border border-slate-200 max-w-md w-full p-6 sm:p-7 shadow-2xl space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-wider text-[#0A66C2]">
                          Email Verification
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
                        We sent a 6-digit verification code to <strong>{indForm.email}</strong>. Enter it below to complete your Individual Membership submission.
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
                        onClick={handleIndFormSubmit}
                        disabled={sendingIndOtp || verifyingOtp}
                        className="text-xs font-bold text-[#0A66C2] hover:underline cursor-pointer"
                      >
                        {sendingIndOtp ? "Resending..." : "Resend Code"}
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
            </section>

            {/* WhatsApp Community Section */}
            {whatsappCommunities.length > 0 && (
              <section id="whatsapp" className="mt-20 pt-16 border-t border-slate-200 scroll-mt-32">
                <div className="text-center mb-12">
                  <h2 className="text-3xl font-black mb-2">Join Our WhatsApp Communities</h2>
                  <p className="text-slate-500 font-medium">Connect with HR professionals in your city. Scan the QR code or click to join.</p>
                </div>

                <div className="relative w-full py-4 overflow-hidden">
                  <div className={`flex gap-8 ${whatsappCommunities.length > 1 ? "group" : "justify-center"}`}>
                    <div
                      className={`flex gap-8 ${whatsappCommunities.length > 1 ? "animate-marquee" : ""} whitespace-nowrap py-4 hover:[animation-play-state:paused]`}
                      style={{ animationDuration: '30s' }}
                    >
                      {(whatsappCommunities.length > 1
                        ? [...whatsappCommunities, ...whatsappCommunities, ...whatsappCommunities]
                        : whatsappCommunities
                      ).map((community, idx) => (
                        <div
                          key={`${community._id}-${idx}`}
                          className="snap-start min-w-[280px] sm:min-w-[320px] max-w-[320px] flex-shrink-0 bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/40 border border-slate-100 group hover:border-[#25D366]/30 transition-all flex flex-col whitespace-normal"
                        >
                          <div className="flex items-center justify-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-[#25D366]/10 rounded-xl flex items-center justify-center">
                              <MapPin size={20} className="text-[#25D366]" />
                            </div>
                            <h3 className="font-black text-xl text-slate-900">{community.city}</h3>
                          </div>

                          {community.qrImage && (
                            <div className="mb-6 flex justify-center">
                              <div className="w-48 h-48 rounded-2xl overflow-hidden border-2 border-slate-100 bg-white p-2 shadow-inner">
                                <img src={community.qrImage} alt={`QR Code for ${community.city} WhatsApp Community`} className="w-full h-full object-contain" />
                              </div>
                            </div>
                          )}

                          <a
                            href={community.whatsappLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full bg-[#25D366] text-white py-4 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#1da851] transition-all shadow-lg shadow-[#25D366]/20 group-hover:shadow-[#25D366]/30 mt-auto text-center"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" className="shrink-0"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                            <span className="leading-tight">Join {community.city} Community</span>
                            <ExternalLink size={14} className="shrink-0" />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Membership;
