import { useState, useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { motion } from "motion/react";
import { ShieldCheck, ArrowRight, RefreshCcw, Building2, User, GraduationCap } from "lucide-react";
import { API_URL } from "../config.js";
import SEOHead from "../components/SEOHead.jsx";
import {
  hasCorporateMembership,
  hasIndividualAccess,
  hasTrainerProfile,
  getTrainerDestination,
  getIndividualDestination,
} from "../utils/authRedirect.js";

export const VerifyOTP = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [verifiedUser, setVerifiedUser] = useState(null);
  const token = searchParams.get("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
    }
  }, [token, navigate]);

  const handleChange = (element, index) => {
    if (isNaN(element.value)) return false;
    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    // Focus next input
    if (element.nextSibling) {
      element.nextSibling.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const res = await fetch(`${API_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp: otp.join(""), token }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user)); // includes profileImage, role, corporateMemberships & trainerProfile

        if (data.loginIntent === "trainer") {
          navigate(getTrainerDestination(data.user));
          return;
        }

        const hasCorp = hasCorporateMembership(data.user);
        const hasInd = hasIndividualAccess(data.user);

        if (data.loginIntent === "corporate") {
          if (hasCorp) {
            navigate("/corporate/dashboard");
          } else {
            navigate("/corporate-membership");
          }
          return;
        }

        if (hasCorp && !hasInd) {
          navigate("/corporate/dashboard");
        } else if (hasCorp && hasInd) {
          setVerifiedUser(data.user);
          setStatus("switcher");
        } else {
          // Exact existing individual / admin flow
          if (!data.user.isProfileComplete) {
            navigate("/complete-profile");
          } else if (data.user.status === "pending") {
            navigate("/waitlist");
          } else {
            navigate(data.user.role === "admin" ? "/admin" : "/profile");
          }
        }
      } else {
        setError(data.error);
        setStatus("error");
      }
    } catch (err) {
      console.error(err);
      setError(`Verification failed: ${err.message}`);
      setStatus("error");
    }
  };

  const resendOtp = async () => {
    try {
      const res = await fetch(`${API_URL}/auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (res.ok) {
        alert("A new code has been sent to your email.");
      }
    } catch (err) {
      alert("Failed to resend code.");
    }
  };

  if (status === "switcher" && verifiedUser) {
    const corpOrgName =
      verifiedUser.corporateMemberships?.[0]?.organisation?.name ||
      "Corporate Organisation";
    return (
      <div className="pt-32 pb-20 min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <SEOHead
          title="Choose Your Workspace – myHRSG Account Switcher"
          description="Select whether to enter your myHRSG Individual View or Corporate Dashboard."
          path="/verify-otp"
          noindex
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-lg w-full bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-2xl border border-slate-100"
        >
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ShieldCheck size={28} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
              Choose Workspace
            </h1>
            <p className="text-sm text-slate-500 font-medium">
              Your account has access to both an Individual membership and{" "}
              <span className="font-bold text-slate-800">{corpOrgName}</span>.
            </p>
          </div>

          <div className="space-y-4">
            <button
              type="button"
              onClick={() => navigate("/corporate/dashboard")}
              className="w-full p-5 rounded-2xl border-2 border-primary/20 bg-primary/5 hover:bg-primary/10 transition-all text-left flex items-center justify-between gap-4 group cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
                  <Building2 size={20} />
                </div>
                <div>
                  <p className="font-black text-slate-900 text-sm">
                    Corporate Dashboard
                  </p>
                  <p className="text-xs text-slate-500 font-medium">
                    Manage {corpOrgName}
                  </p>
                </div>
              </div>
              <ArrowRight
                size={18}
                className="text-primary group-hover:translate-x-1 transition-transform"
              />
            </button>

            <button
              type="button"
              onClick={() => navigate(getIndividualDestination(verifiedUser))}
              className="w-full p-5 rounded-2xl border-2 border-slate-100 bg-white hover:border-slate-300 transition-all text-left flex items-center justify-between gap-4 group cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <User size={20} />
                </div>
                <div>
                  <p className="font-black text-slate-900 text-sm">
                    Individual View
                  </p>
                  <p className="text-xs text-slate-500 font-medium">
                    Continue to your personal member portal
                  </p>
                </div>
              </div>
              <ArrowRight
                size={18}
                className="text-slate-600 group-hover:translate-x-1 transition-transform"
              />
            </button>

            {hasTrainerProfile(verifiedUser) && (
              <button
                type="button"
                onClick={() => navigate("/trainer/dashboard")}
                className="w-full p-5 rounded-2xl border-2 border-slate-100 bg-white hover:border-primary/30 transition-all text-left flex items-center justify-between gap-4 group cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <GraduationCap size={20} />
                  </div>
                  <div>
                    <p className="font-black text-slate-900 text-sm">
                      Trainer Dashboard
                    </p>
                    <p className="text-xs text-slate-500 font-medium">
                      Manage your Corporate Trainer profile &amp; verification
                    </p>
                  </div>
                </div>
                <ArrowRight
                  size={18}
                  className="text-slate-600 group-hover:translate-x-1 transition-transform"
                />
              </button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  if (status === "waitlist") {
    return (
      <div className="pt-32 pb-20 min-h-screen flex items-center justify-center bg-white">
        <SEOHead
          title="Email Verified – Membership Under Review"
          description="Your email has been verified for myHRSG membership."
          path="/verify-otp"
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
          <h1 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">
            Verified!
          </h1>
          <p className="text-lg text-slate-500 font-medium leading-relaxed mb-10">
            Your email is verified. Your membership application is now on the
            **Waitlist** for review. We'll notify you soon!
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
        title="Verify Your Email – OTP Confirmation"
        description="Verify your one-time password to sign in to myHRSG."
        path="/verify-otp"
        noindex
      />
      <div className="max-w-md w-full px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-5 sm:p-10 rounded-[2.5rem] sm:rounded-[3rem] shadow-2xl border border-slate-100"
        >
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-primary/5 text-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <ShieldCheck size={32} />
            </div>
            <h1 className="text-2xl font-black text-slate-900 mb-2 tracking-tight">
              Verify it's you
            </h1>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">
              Enter the 6-digit code sent to your email
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8 sm:space-y-10">
            <div className="flex gap-1 sm:gap-2 justify-center sm:justify-between">
              {otp.map((data, index) => (
                <input
                  key={index}
                  type="text"
                  maxLength="1"
                  className="flex-1 min-w-0 max-w-[3rem] aspect-[4/5] sm:aspect-square bg-slate-50 border border-slate-100 rounded-xl text-center text-lg sm:text-xl font-black text-slate-900 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  value={data}
                  onChange={(e) => handleChange(e.target, index)}
                  onFocus={(e) => e.target.select()}
                />
              ))}
            </div>

            <div className="space-y-4">
              <button
                disabled={status === "loading" || otp.join("").length < 6}
                type="submit"
                className="w-full bg-primary text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-primary-dark transition-all flex items-center justify-center group disabled:opacity-50"
              >
                {status === "loading" ? "Verifying..." : "Verify & Continue"}
                <ArrowRight
                  className="ml-2 group-hover:translate-x-1 transition-transform"
                  size={16}
                />
              </button>

              <button
                type="button"
                onClick={resendOtp}
                className="w-full flex items-center justify-center gap-2 text-slate-400 font-bold text-xs hover:text-primary transition-colors"
              >
                <RefreshCcw size={14} />
                Resend Code
              </button>
            </div>

            {error && (
              <p className="text-red-500 text-center text-sm font-bold bg-red-50 py-3 rounded-xl">
                {error}
              </p>
            )}
          </form>
        </motion.div>
      </div>
    </div>
  );
};
