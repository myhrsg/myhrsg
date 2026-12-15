import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "motion/react";
import { UserCircle, ArrowRight, ShieldCheck, Loader2, AlertCircle } from "lucide-react";
import { API_URL } from "../config.js";
import SEOHead from "../components/SEOHead.jsx";
import {
  validateCompleteProfile,
  getValidationBannerText,
  scrollToFirstInvalidField,
} from "../utils/formValidation.js";

export const CompleteProfile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    city: "",
    pincode: "",
    company: "",
    linkedin: "",
    position: "",
    dob: ""
  });

  const [status, setStatus] = useState("idle"); // idle, loading, success, waitlist
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (!storedUser || !storedToken) {
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setToken(storedToken);

      // Pre-fill name and linkedin if available (from linkedin auth)
      setFormData(prev => ({
        ...prev,
        name: parsedUser.name || "",
        linkedin: parsedUser.linkedin || "",
        dob: parsedUser.dob ? new Date(parsedUser.dob).toISOString().split('T')[0] : "",
        position: parsedUser.position || "",
        company: parsedUser.company || "",
        city: parsedUser.city || "",
        pincode: parsedUser.pincode || "",
      }));
    } catch (e) {
      navigate("/login");
    }
  }, [navigate]);

  if (!user) return null;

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "loading") return;
    setError("");

    const isMemberRole = user?.role?.toLowerCase() === "member";
    const requireName = !(user.isLinkedIn && user?.role?.toLowerCase() === "admin");
    const errors = validateCompleteProfile(formData, {
      isMemberRole,
      requireName,
    });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      scrollToFirstInvalidField(errors, [
        "name",
        "dob",
        "company",
        "position",
        "city",
        "pincode",
        "linkedin",
      ]);
      return;
    }

    setFieldErrors({});
    setStatus("loading");

    try {
      const res = await fetch(`${API_URL}/auth/complete-profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to update profile");

      // Update local storage
      const updatedUser = { ...user, ...data.user };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);

      if (updatedUser.status === "pending") {
        navigate("/waitlist");
      } else {
        navigate(updatedUser?.role?.toLowerCase() === "admin" ? "/admin" : "/profile");
      }
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  };

  if (status === "waitlist") {
    return (
      <div className="pt-32 pb-20 min-h-screen flex items-center justify-center bg-white">
        <SEOHead
          title="Profile Completed – Membership Under Review"
          description="Your myHRSG profile has been completed and submitted for membership review."
          path="/complete-profile"
          noindex
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full text-center px-4"
        >
          <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-8">
            <ShieldCheck size={40} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Profile Completed!</h1>
          <p className="text-lg text-slate-500 font-medium leading-relaxed mb-10">
            Thank you for providing your details. Your application is now on the **Waitlist** for review. We'll notify you soon!
          </p>
          <Link
            to="/"
            className="block text-center w-full bg-slate-900 text-white py-4 rounded-xl font-black uppercase tracking-widest text-xs hover:bg-black transition-all shadow-xl"
          >
            Back to Home
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 min-h-screen flex items-center justify-center bg-slate-50">
      <SEOHead
        title="Complete Your Profile – Member Onboarding"
        description="Complete your myHRSG member profile to finalize your HR community registration."
        path="/complete-profile"
        noindex
      />
      <div className="max-w-md w-full px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 sm:p-10 rounded-[3rem] shadow-2xl border border-slate-100"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-[#0A66C2]/10 text-[#0A66C2] rounded-2xl flex items-center justify-center mx-auto mb-6">
              <UserCircle size={32} />
            </div>
            <h1 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">Almost There</h1>
            <p className="text-sm text-slate-500 font-medium px-4">
              Please complete your {user.role} profile to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5 text-left">
            {Object.keys(fieldErrors).length > 0 && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-300 text-red-700 text-xs font-bold"
              >
                <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
                <span>{getValidationBannerText(fieldErrors)}</span>
              </div>
            )}

            {/* Show Name only if NOT (LinkedIn + Admin) */}
            {!(user.isLinkedIn && user?.role?.toLowerCase() === "admin") && (
              <div data-field="name">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  required
                  value={formData.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="John Doe"
                  className={`w-full mt-1.5 px-4 py-3.5 bg-slate-50 border ${
                    fieldErrors.name
                      ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                      : "border-slate-200 focus:border-primary focus:ring-primary/20"
                  } rounded-xl text-sm focus:ring-2 outline-none transition-all placeholder:text-slate-400 font-medium`}
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-[11px] font-semibold text-red-600 pl-1">
                    {fieldErrors.name}
                  </p>
                )}
              </div>
            )}

            <div data-field="dob">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">
                Date of Birth <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="dob"
                autoComplete="bday"
                required
                value={formData.dob}
                onChange={(e) => updateField("dob", e.target.value)}
                className={`w-full mt-1.5 px-4 py-3.5 bg-slate-50 border ${
                  fieldErrors.dob
                    ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                    : "border-slate-200 focus:border-primary focus:ring-primary/20"
                } rounded-xl text-sm focus:ring-2 outline-none transition-all placeholder:text-slate-400 font-medium text-slate-700`}
              />
              {fieldErrors.dob && (
                <p className="mt-1 text-[11px] font-semibold text-red-600 pl-1">
                  {fieldErrors.dob}
                </p>
              )}
            </div>

            <div data-field="company">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">
                Company Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="company"
                autoComplete="organization"
                required
                value={formData.company}
                onChange={(e) => updateField("company", e.target.value)}
                placeholder="Acme Corp"
                className={`w-full mt-1.5 px-4 py-3.5 bg-slate-50 border ${
                  fieldErrors.company
                    ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                    : "border-slate-200 focus:border-primary focus:ring-primary/20"
                } rounded-xl text-sm focus:ring-2 outline-none transition-all placeholder:text-slate-400 font-medium`}
              />
              {fieldErrors.company && (
                <p className="mt-1 text-[11px] font-semibold text-red-600 pl-1">
                  {fieldErrors.company}
                </p>
              )}
            </div>

            <div data-field="position">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">
                Position / Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="position"
                autoComplete="organization-title"
                required
                value={formData.position}
                onChange={(e) => updateField("position", e.target.value)}
                placeholder="HR Manager"
                className={`w-full mt-1.5 px-4 py-3.5 bg-slate-50 border ${
                  fieldErrors.position
                    ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                    : "border-slate-200 focus:border-primary focus:ring-primary/20"
                } rounded-xl text-sm focus:ring-2 outline-none transition-all placeholder:text-slate-400 font-medium`}
              />
              {fieldErrors.position && (
                <p className="mt-1 text-[11px] font-semibold text-red-600 pl-1">
                  {fieldErrors.position}
                </p>
              )}
            </div>

            {user?.role?.toLowerCase() === "member" && (
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-4">
                <div className="flex-1" data-field="city">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">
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
                    className={`w-full mt-1.5 px-4 py-3.5 bg-slate-50 border ${
                      fieldErrors.city
                        ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200 focus:border-primary focus:ring-primary/20"
                    } rounded-xl text-sm focus:ring-2 outline-none transition-all placeholder:text-slate-400 font-medium`}
                  />
                  {fieldErrors.city && (
                    <p className="mt-1 text-[11px] font-semibold text-red-600 pl-1">
                      {fieldErrors.city}
                    </p>
                  )}
                </div>
                <div className="w-full sm:w-1/3" data-field="pincode">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">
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
                    className={`w-full mt-1.5 px-4 py-3.5 bg-slate-50 border ${
                      fieldErrors.pincode
                        ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                        : "border-slate-200 focus:border-primary focus:ring-primary/20"
                    } rounded-xl text-sm focus:ring-2 outline-none transition-all placeholder:text-slate-400 font-medium`}
                  />
                  {fieldErrors.pincode && (
                    <p className="mt-1 text-[11px] font-semibold text-red-600 pl-1">
                      {fieldErrors.pincode}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* LinkedIn URL - Mandatory for all paths to ensure visibility in Dashboard */}
            <div data-field="linkedin">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">
                LinkedIn URL <span className="text-red-500">*</span>
              </label>
              <input
                type="url"
                name="linkedin"
                autoComplete="url"
                required
                value={formData.linkedin}
                onChange={(e) => updateField("linkedin", e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className={`w-full mt-1.5 px-4 py-3.5 bg-slate-50 border ${
                  fieldErrors.linkedin
                    ? "border-red-500 focus:border-red-500 focus:ring-red-100"
                    : "border-slate-200 focus:border-primary focus:ring-primary/20"
                } rounded-xl text-sm focus:ring-2 outline-none transition-all placeholder:text-slate-400 font-medium`}
              />
              {fieldErrors.linkedin && (
                <p className="mt-1.5 text-[11px] font-bold text-red-600 pl-1">
                  {fieldErrors.linkedin}
                </p>
              )}
            </div>


            {error && (
              <div className="text-red-500 text-center text-sm font-bold bg-red-50 py-3 rounded-xl border border-red-100">
                {error}
              </div>
            )}

            <div className="pt-4">
              <button
                disabled={status === "loading"}
                type="submit"
                className="w-full bg-primary text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-primary-dark transition-all flex items-center justify-center group shadow-lg shadow-primary/25 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {status === "loading" ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <>
                    Complete Profile
                    <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" size={16} />
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default CompleteProfile;
