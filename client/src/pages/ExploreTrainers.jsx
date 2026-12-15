import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe,
  GraduationCap,
  Linkedin,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import SEOHead from "../components/SEOHead.jsx";
import { api } from "../services/api.js";
import {
  hasCorporateMembership,
  hasTrainerProfile,
} from "../utils/authRedirect.js";
import {
  DELIVERY_MODES,
  getBadgeMeta,
  getTrainerExperienceSummary,
  TRAINER_POSITIONING,
  TRAINER_SPECIALIZATIONS,
} from "../config/trainerNetworkConfig.js";

export default function ExploreTrainers() {
  const navigate = useNavigate();
  const [authChecking, setAuthChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [trainers, setTrainers] = useState([]);
  const [cities, setCities] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [specializationFilter, setSpecializationFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [deliveryModeFilter, setDeliveryModeFilter] = useState("all");

  const [selectedTrainer, setSelectedTrainer] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const loadTrainers = async () => {
      try {
        setAuthChecking(true);
        setLoading(true);
        setError("");

        const meRes = await api.getMe();
        const meUser = meRes?.user;
        if (meUser) {
          localStorage.setItem("user", JSON.stringify(meUser));
        }

        const isAllowed =
          meUser?.role?.toLowerCase() === "admin" ||
          hasCorporateMembership(meUser) ||
          hasTrainerProfile(meUser);

        if (!isAllowed) {
          setAuthorized(false);
          setAuthChecking(false);
          setLoading(false);
          return;
        }

        setAuthorized(true);
        setAuthChecking(false);

        const data = await api.getDirectoryTrainers();
        setTrainers(data.trainers || []);
        setCities(data.cities || []);
      } catch (err) {
        if (err?.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
          return;
        }
        if (err?.response?.status === 403) {
          setAuthorized(false);
          setAuthChecking(false);
          return;
        }
        setAuthorized(true);
        setAuthChecking(false);
        setError(
          err?.response?.data?.error ||
            "Unable to load the approved trainers directory right now."
        );
      } finally {
        setLoading(false);
      }
    };
    loadTrainers();
  }, [navigate]);

  const filteredTrainers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trainers.filter((t) => {
      if (
        specializationFilter !== "all" &&
        !(t.specializations || []).includes(specializationFilter)
      ) {
        return false;
      }
      if (
        cityFilter !== "all" &&
        (t.city || "").toLowerCase() !== cityFilter.toLowerCase()
      ) {
        return false;
      }
      if (
        deliveryModeFilter !== "all" &&
        !(t.deliveryModes || []).includes(deliveryModeFilter)
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          t.name,
          t.designation,
          t.city,
          t.organizationOrIndependent,
          t.bio,
          ...(t.specializations || []),
          ...(t.industryExperience || []),
          ...(t.languages || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    trainers,
    searchQuery,
    specializationFilter,
    cityFilter,
    deliveryModeFilter,
  ]);

  const resetFilters = () => {
    setSearchQuery("");
    setSpecializationFilter("all");
    setCityFilter("all");
    setDeliveryModeFilter("all");
  };

  if (authChecking) {
    return (
      <div className="bg-[#F8FAFC] min-h-screen pt-32 pb-20 px-4 flex flex-col items-center justify-center">
        <SEOHead
          title="Explore Corporate Trainers – Approved Facilitators Directory"
          description="Discover approved corporate trainers, facilitators, and executive coaches across India in the myHRSG Corporate Trainers Network."
          path="/trainers"
          noindex
        />
        <div className="w-8 h-8 border-2 border-[#0A66C2] border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-3">
          Verifying Access...
        </p>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="bg-[#F8FAFC] min-h-screen pt-32 pb-20 px-4 flex items-center justify-center">
        <SEOHead
          title="Login Required – Explore Corporate Trainers | myHRSG"
          description="Sign in with an Admin, Corporate Member, or Trainer account to explore the myHRSG Corporate Trainers directory."
          path="/trainers"
          noindex
        />
        <div className="max-w-md w-full bg-white rounded-[2.5rem] border border-slate-200 p-8 text-center shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#0A66C2] flex items-center justify-center mx-auto">
            <Lock size={24} />
          </div>
          <h1 className="font-serif text-2xl font-bold text-slate-900">
            Authorized Member Access Only
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            The full Explore Trainers directory is accessible only after logging in as an <strong>Admin</strong>, <strong>Corporate Member</strong>, or <strong>Corporate Trainer</strong>.
          </p>
          <div className="flex flex-col gap-2.5 pt-2">
            <Link
              to="/login?role=trainer"
              className="w-full py-3 rounded-xl bg-[#0A66C2] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#08529b]"
            >
              Sign In as Trainer / Apply
            </Link>
            <Link
              to="/corporate-membership"
              className="w-full py-3 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider hover:bg-slate-50"
            >
              Explore Corporate Membership
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen pt-32 pb-20 px-4 sm:px-6 lg:px-8 text-slate-900">
      <SEOHead
        title="Explore Corporate Trainers – Approved Facilitators Directory"
        description="Discover approved corporate trainers, facilitators, and executive coaches across India in the myHRSG Corporate Trainers Network."
        path="/trainers"
        noindex
      />

      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] mb-2">
              <Compass size={13} />
              Approved Directory
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif font-bold text-slate-900 tracking-tight">
              Explore Corporate Trainers
            </h1>
            <p className="text-sm sm:text-base text-slate-600 font-medium mt-2 max-w-2xl">
              Browse verified corporate trainers, L&amp;D facilitators, and coaches across specializations and delivery formats.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/login?role=trainer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0A66C2] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#08529b] transition-colors"
            >
              Join as Trainer
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/hire-a-trainer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold uppercase tracking-wider hover:bg-slate-50 transition-colors"
            >
              Hire a Trainer
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, skill, topic, or industry..."
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A66C2]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={specializationFilter}
              onChange={(e) => setSpecializationFilter(e.target.value)}
              aria-label="Filter by specialization"
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
            >
              <option value="all">All Specializations</option>
              {TRAINER_SPECIALIZATIONS.map((s) => (
                <option key={s.id} value={s.title}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              aria-label="Filter by city"
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
            >
              <option value="all">All Cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={deliveryModeFilter}
              onChange={(e) => setDeliveryModeFilter(e.target.value)}
              aria-label="Filter by delivery mode"
              className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
            >
              <option value="all">All Modes</option>
              {DELIVERY_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-end">
            {(searchQuery ||
              specializationFilter !== "all" ||
              cityFilter !== "all" ||
              deliveryModeFilter !== "all") && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-bold text-[#0A66C2] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Directory Content */}
        {loading ? (
          <div className="bg-white rounded-[2rem] border border-slate-200 p-12 text-center">
            <div className="w-8 h-8 border-2 border-[#0A66C2] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm text-slate-500 mt-3 font-medium">
              Loading approved trainers...
            </p>
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-sm text-rose-700">
            {error}
          </div>
        ) : filteredTrainers.length === 0 ? (
          <div className="bg-white rounded-[2rem] border border-slate-200 p-12 text-center shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#0A66C2] flex items-center justify-center mx-auto">
              <GraduationCap size={26} />
            </div>
            <h2 className="font-serif text-xl font-bold text-slate-900 mt-4">
              {trainers.length === 0
                ? "Verified Trainers Directory Launching Soon"
                : "No trainers match your selected filters"}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto mt-2">
              {trainers.length === 0
                ? "Approved trainer profiles will appear here once reviewed and verified by the myHRSG team. Apply now to be featured among the founding cohort."
                : "Try clearing or widening your specialization, city, or delivery mode filters."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {trainers.length > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Clear Filters
                </button>
              )}
              <Link
                to="/login?role=trainer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A66C2] text-white text-sm font-bold hover:bg-[#08529b]"
              >
                Apply as a Trainer
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrainers.map((trainer) => (
              <div
                key={trainer.id}
                className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between hover:border-primary/40 transition-all"
              >
                <div>
                  <div className="flex items-start gap-4 mb-4">
                    <img
                      src={trainer.profilePicture}
                      alt={trainer.name}
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                    />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-serif text-lg font-bold text-slate-900 truncate">
                        {trainer.name}
                      </h2>
                      <p className="text-xs font-semibold text-slate-600 truncate">
                        {trainer.designation}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                        <MapPin size={12} className="text-[#0A66C2] shrink-0" />
                        <span>{trainer.city}</span>
                      </p>
                    </div>
                  </div>

                  {/* Badges */}
                  {(trainer.recognitionBadges?.length > 0 || trainer.isFeaturedOfMonth) && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {(trainer.recognitionBadges || []).map((badgeId) => {
                        const meta = getBadgeMeta(badgeId);
                        return (
                          <span
                            key={badgeId}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.className}`}
                          >
                            <ShieldCheck size={11} />
                            {meta.label}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Specializations */}
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {(trainer.specializations || []).slice(0, 3).map((spec) => (
                      <span
                        key={spec}
                        className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium"
                      >
                        {spec}
                      </span>
                    ))}
                    {(trainer.specializations || []).length > 3 && (
                      <span className="px-2 py-0.5 rounded-lg bg-slate-50 text-slate-500 text-[11px] font-medium">
                        +{trainer.specializations.length - 3} more
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                    {trainer.bio ||
                      `${getTrainerExperienceSummary(trainer).displayLabel} across ${(trainer.specializations || []).slice(0, 2).join(" & ")}.`}
                  </p>
                </div>

                <div className="pt-4 mt-5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-500 font-medium">
                    {(trainer.deliveryModes || []).join(" / ")}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTrainer(trainer)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-[#0A66C2] transition-colors"
                  >
                    View Profile
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Public Profile Detail Modal (Never exposes commercialsNote / private email / pincode) */}
      {selectedTrainer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-2xl w-full p-6 sm:p-8 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={selectedTrainer.profilePicture}
                  alt={selectedTrainer.name}
                  className="w-20 h-20 rounded-2xl object-cover border border-slate-200 bg-slate-100 shrink-0"
                />
                <div>
                  <h2 className="font-serif text-2xl font-bold text-slate-900">
                    {selectedTrainer.name}
                  </h2>
                  <p className="text-sm font-semibold text-slate-600">
                    {selectedTrainer.designation}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Building2 size={13} />
                      {selectedTrainer.organizationOrIndependent}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={13} />
                      {selectedTrainer.city}
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTrainer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                aria-label="Close trainer profile"
              >
                <X size={20} />
              </button>
            </div>

            {selectedTrainer.recognitionBadges?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedTrainer.recognitionBadges.map((badgeId) => {
                  const meta = getBadgeMeta(badgeId);
                  return (
                    <span
                      key={badgeId}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${meta.className}`}
                    >
                      <ShieldCheck size={13} />
                      {meta.label}
                    </span>
                  );
                })}
              </div>
            )}

            {(() => {
              const exp = getTrainerExperienceSummary(selectedTrainer);
              return (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 rounded-2xl p-4 text-xs">
                  <div>
                    <span className="text-slate-400 block">Training Experience</span>
                    <span className="font-bold text-slate-900">
                      {exp.trainingYears} Years
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Total Experience</span>
                    <span className="font-bold text-slate-900">
                      {exp.totalYears} Years
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Delivery Modes</span>
                    <span className="font-bold text-slate-900">
                      {(selectedTrainer.deliveryModes || []).join(", ")}
                    </span>
                  </div>
                  {selectedTrainer.geographicalCoverage && (
                    <div className="col-span-2 sm:col-span-3">
                      <span className="text-slate-400 block">Geographical Coverage</span>
                      <span className="font-bold text-slate-900">
                        {selectedTrainer.geographicalCoverage}
                      </span>
                    </div>
                  )}
                </div>
              );
            })()}

            {selectedTrainer.bio && (
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-1.5">
                  Facilitator Profile
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {selectedTrainer.bio}
                </p>
              </div>
            )}

            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                Specializations
              </h3>
              <div className="flex flex-wrap gap-2">
                {(selectedTrainer.specializations || []).map((spec) => (
                  <span
                    key={spec}
                    className="px-3 py-1 rounded-xl bg-blue-50 text-[#0A66C2] text-xs font-semibold"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>

            {(selectedTrainer.industryExperience?.length > 0 ||
              selectedTrainer.languages?.length > 0 ||
              selectedTrainer.certifications?.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
                {selectedTrainer.industryExperience?.length > 0 && (
                  <div>
                    <h4 className="font-black uppercase tracking-wider text-slate-500 mb-1">
                      Industry Experience
                    </h4>
                    <p className="text-slate-700 font-medium">
                      {selectedTrainer.industryExperience.join(", ")}
                    </p>
                  </div>
                )}
                {selectedTrainer.languages?.length > 0 && (
                  <div>
                    <h4 className="font-black uppercase tracking-wider text-slate-500 mb-1">
                      Languages
                    </h4>
                    <p className="text-slate-700 font-medium">
                      {selectedTrainer.languages.join(", ")}
                    </p>
                  </div>
                )}
                {selectedTrainer.certifications?.length > 0 && (
                  <div className="sm:col-span-2">
                    <h4 className="font-black uppercase tracking-wider text-slate-500 mb-1">
                      Certifications &amp; Credentials
                    </h4>
                    <p className="text-slate-700 font-medium">
                      {selectedTrainer.certifications.join(", ")}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
              <div className="flex flex-wrap gap-3">
                {selectedTrainer.linkedinUrl && (
                  <a
                    href={selectedTrainer.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b]"
                  >
                    <Linkedin size={14} />
                    LinkedIn Profile
                  </a>
                )}
                {selectedTrainer.portfolioUrl && (
                  <a
                    href={selectedTrainer.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
                  >
                    <ExternalLink size={14} />
                    Portfolio
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedTrainer(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
              >
                Close
              </button>
            </div>

            <p className="text-[11px] text-slate-400">
              {TRAINER_POSITIONING.accreditationDisclaimer}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
