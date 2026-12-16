import React, { useEffect, useMemo, useState } from "react";
import {
  Award,
  Briefcase,
  Building2,
  Globe,
  Languages,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { api } from "../../services/api.js";
import {
  getBadgeMeta,
  getTrainerExperienceSummary,
  TRAINER_SPECIALIZATIONS,
} from "../../config/trainerNetworkConfig.js";

export default function TrainerNetwork() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [peers, setPeers] = useState([]);
  const [cities, setCities] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [specFilter, setSpecFilter] = useState("all");
  const [cityFilter, setCityFilter] = useState("all");
  const [selectedPeer, setSelectedPeer] = useState(null);

  useEffect(() => {
    const loadNetwork = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await api.getTrainerNetwork();
        setPeers(data.peers || []);
        setCities(data.cities || []);
      } catch (err) {
        setError(
          err?.response?.data?.error ||
            "Unable to load peer corporate trainers right now."
        );
      } finally {
        setLoading(false);
      }
    };
    loadNetwork();
  }, []);

  const filteredPeers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return peers.filter((peer) => {
      if (
        specFilter !== "all" &&
        !(peer.specializations || []).includes(specFilter)
      ) {
        return false;
      }
      if (
        cityFilter !== "all" &&
        (peer.city || "").toLowerCase() !== cityFilter.toLowerCase()
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          peer.name,
          peer.headline,
          peer.designation,
          peer.organizationOrIndependent,
          peer.city,
          ...(peer.specializations || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [peers, searchQuery, specFilter, cityFilter]);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-1">
          Peer Collaboration
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          My Network — Verified Peer Trainers
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Explore fellow approved myHRSG Corporate Trainers and click any profile to view their authorised facilitator portfolio.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search peer trainer, headline, or specialization..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A66C2]"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={specFilter}
            onChange={(e) => setSpecFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
          >
            <option value="all">All Specializations</option>
            {TRAINER_SPECIALIZATIONS.map((s) => (
              <option key={s.id} value={s.title}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
          >
            <option value="all">All Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-10 text-center">
          <Loader2 size={28} className="animate-spin text-primary mx-auto" />
          <p className="text-xs text-slate-500 mt-3">Loading peer network...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-sm text-rose-700">
          {error}
        </div>
      ) : filteredPeers.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-10 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Users size={22} />
          </div>
          <h2 className="font-serif text-lg font-bold text-slate-900 mt-4">
            {peers.length === 0
              ? "Peer Trainers Joining Soon"
              : "No peer trainers match your filters"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {peers.length === 0
              ? "Approved corporate trainers will appear here as verified members join the network."
              : "Try clearing or broadening your specialization or city filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPeers.map((peer) => {
            const expSummary = getTrainerExperienceSummary(peer);
            return (
              <div
                key={peer.id}
                onClick={() => setSelectedPeer(peer)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedPeer(peer);
                  }
                }}
                className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4 hover:border-primary/40 hover:shadow-md transition-all cursor-pointer text-left"
              >
                <div>
                  <div className="flex items-start gap-3.5 mb-3">
                    <img
                      src={peer.profilePicture}
                      alt={peer.name}
                      className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                    />
                    <div className="min-w-0">
                      <h2 className="font-serif text-lg font-bold text-slate-900 truncate">
                        {peer.name}
                      </h2>
                      <p className="text-xs font-semibold text-slate-600 truncate">
                        {peer.headline || peer.designation}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                        <MapPin size={11} className="text-[#0A66C2]" />
                        {peer.city}
                      </p>
                    </div>
                  </div>

                  {expSummary && (
                    <p className="text-[11px] font-semibold text-slate-600 mb-2.5 flex items-center gap-1.5">
                      <Briefcase size={12} className="text-[#0A66C2]" />
                      {expSummary}
                    </p>
                  )}

                  {peer.recognitionBadges?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {peer.recognitionBadges.map((bId) => {
                        const meta = getBadgeMeta(bId);
                        return (
                          <span
                            key={bId}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.className}`}
                          >
                            <ShieldCheck size={10} />
                            {meta.label}
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {(peer.specializations || []).slice(0, 3).map((spec) => (
                      <span
                        key={spec}
                        className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-[#0A66C2]">
                  <span>{(peer.deliveryModes || []).join(" · ") || "Facilitator"}</span>
                  <span>View Portfolio →</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Structured Authorised Peer Trainer Modal (No private fields, no Connect/Hire buttons) */}
      {selectedPeer && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={selectedPeer.profilePicture}
                  alt={selectedPeer.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                />
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
                    {selectedPeer.name}
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold text-[#0A66C2]">
                    {selectedPeer.designation}
                    {selectedPeer.organizationOrIndependent
                      ? ` · ${selectedPeer.organizationOrIndependent}`
                      : ""}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} className="text-[#0A66C2]" />
                      {selectedPeer.city}
                    </span>
                    {getTrainerExperienceSummary(selectedPeer) && (
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <Briefcase size={12} className="text-[#0A66C2]" />
                        {getTrainerExperienceSummary(selectedPeer)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPeer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Close trainer profile"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              {selectedPeer.headline && (
                <p className="text-sm font-semibold text-slate-800 italic bg-slate-50 px-4 py-3 rounded-xl border border-slate-100">
                  &ldquo;{selectedPeer.headline}&rdquo;
                </p>
              )}

              {selectedPeer.recognitionBadges?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selectedPeer.recognitionBadges.map((bId) => {
                    const meta = getBadgeMeta(bId);
                    return (
                      <span
                        key={bId}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${meta.className}`}
                      >
                        <Award size={12} />
                        {meta.label}
                      </span>
                    );
                  })}
                </div>
              )}

              {selectedPeer.bio && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                    Facilitator Biography
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {selectedPeer.bio}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <p className="font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Globe size={12} /> Delivery &amp; Coverage
                  </p>
                  <p className="text-slate-700 font-semibold">
                    {(selectedPeer.deliveryModes || []).join(", ") || "Not specified"}
                  </p>
                  {selectedPeer.geographicalCoverage && (
                    <p className="text-slate-500">{selectedPeer.geographicalCoverage}</p>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <p className="font-black uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Languages size={12} /> Languages
                  </p>
                  <p className="text-slate-700 font-semibold">
                    {(selectedPeer.languages || []).join(", ") || "Not specified"}
                  </p>
                </div>
              </div>

              {selectedPeer.specializations?.length > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                    Specializations
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPeer.specializations.map((s) => (
                      <span
                        key={s}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 text-[#0A66C2] text-xs font-bold border border-blue-100"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedPeer.speakingTopics?.length > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                    Speaking Topics
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedPeer.speakingTopics.map((topic) => (
                      <span
                        key={topic}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedPeer.portfolioModules?.length > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                    Training Modules
                  </p>
                  <div className="space-y-2.5">
                    {selectedPeer.portfolioModules.map((mod, idx) => (
                      <div
                        key={mod.id || idx}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1 text-xs"
                      >
                        <p className="font-bold text-slate-900">{mod.title}</p>
                        {(mod.targetAudience || mod.duration) && (
                          <p className="text-slate-500">
                            {[mod.targetAudience, mod.duration].filter(Boolean).join(" · ")}
                          </p>
                        )}
                        {mod.keyOutcomes && (
                          <p className="text-slate-600">{mod.keyOutcomes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedPeer.certifications?.length > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                    Certifications
                  </p>
                  <p className="text-xs text-slate-700">
                    {selectedPeer.certifications.join(", ")}
                  </p>
                </div>
              )}

              {selectedPeer.corporateClientsServed?.length > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                    <Building2 size={11} /> Notable Client Experience
                  </p>
                  <p className="text-xs text-slate-700">
                    {selectedPeer.corporateClientsServed.join(", ")}
                  </p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedPeer(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
