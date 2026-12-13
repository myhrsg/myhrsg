import React, { useEffect, useMemo, useState } from "react";
import {
  Linkedin,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { api } from "../../services/api.js";
import {
  getBadgeMeta,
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
          Connect with fellow approved myHRSG Corporate Trainers for co-facilitation, multi-city rollouts, and specialist collaborations.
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
          {filteredPeers.map((peer) => (
            <div
              key={peer.id}
              className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4"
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

              <div className="pt-3 border-t border-slate-100">
                <a
                  href={peer.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] transition-colors"
                >
                  <Linkedin size={14} />
                  Connect on LinkedIn
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
