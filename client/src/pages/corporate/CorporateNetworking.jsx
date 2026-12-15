import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Award,
  Building2,
  ExternalLink,
  Loader2,
  Search,
  Users,
} from "lucide-react";
import { api } from "../../services/api.js";
import { getTierConfig } from "../../config/corporateMembershipConfig.js";

export default function CorporateNetworking() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [peers, setPeers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState("all");

  useEffect(() => {
    const loadPeers = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await api.getCorporateNetworking();
        setPeers(data.peers || []);
      } catch (err) {
        setError(
          err?.response?.data?.error ||
            "Unable to load Corporate Member network right now."
        );
      } finally {
        setLoading(false);
      }
    };
    loadPeers();
  }, []);

  const filteredPeers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return peers.filter((org) => {
      if (tierFilter !== "all" && org.tier !== tierFilter) return false;
      if (q) {
        const match = [org.name, org.description, org.hrInitiatives, org.achievements]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [peers, searchQuery, tierFilter]);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-1">
          Peer Organisations
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          Networking — Corporate Member Organisations
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Discover published myHRSG Corporate Member companies, their key HR initiatives, and peer milestones.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company, HR initiative, or achievement..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A66C2]"
          />
        </div>

        <select
          value={tierFilter}
          onChange={(e) => setTierFilter(e.target.value)}
          aria-label="Filter by corporate tier"
          className="w-full sm:w-56 px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
        >
          <option value="all">All Corporate Tiers</option>
          <option value="associate">Corporate Associate</option>
          <option value="plus">Corporate Plus</option>
          <option value="premier">Corporate Premier</option>
        </select>
      </div>

      {loading ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-12 text-center">
          <Loader2 size={28} className="animate-spin text-primary mx-auto" />
          <p className="text-xs text-slate-500 mt-3 font-medium">
            Loading published corporate organisations...
          </p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-sm text-rose-700 flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      ) : filteredPeers.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-12 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Users size={22} />
          </div>
          <h2 className="font-serif text-lg font-bold text-slate-900 mt-4">
            {peers.length === 0
              ? "Published Peer Organisations Joining Soon"
              : "No organisations match your filter"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {peers.length === 0
              ? "Fellow Corporate Member organisations with published, admin-approved profiles will appear here."
              : "Try clearing your search or tier filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredPeers.map((org) => {
            const tierMeta = getTierConfig(org.tier);
            return (
              <div
                key={org.id}
                className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4 hover:border-primary/40 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-14 h-14 rounded-2xl border border-slate-200 bg-slate-50 p-1.5 flex items-center justify-center overflow-hidden shrink-0">
                        {org.logoUrl ? (
                          <img
                            src={org.logoUrl}
                            alt={org.name}
                            className="max-w-full max-h-full object-contain"
                          />
                        ) : (
                          <Building2 size={22} className="text-slate-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-serif text-lg font-bold text-slate-900 truncate">
                          {org.name}
                        </h2>
                        <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-[#0A66C2] border border-blue-100">
                          <Award size={10} />
                          {tierMeta.name}
                        </span>
                      </div>
                    </div>
                  </div>

                  {org.description && (
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {org.description}
                    </p>
                  )}

                  {org.hrInitiatives && (
                    <div className="bg-slate-50 rounded-2xl p-3.5 text-xs">
                      <span className="font-black uppercase tracking-wider text-slate-500 block mb-1">
                        HR Initiatives
                      </span>
                      <p className="text-slate-700 leading-relaxed">
                        {org.hrInitiatives}
                      </p>
                    </div>
                  )}
                </div>

                {org.website && (
                  <div className="pt-3 border-t border-slate-100">
                    <a
                      href={
                        org.website.startsWith("http")
                          ? org.website
                          : `https://${org.website}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A66C2] hover:underline"
                    >
                      Visit Company Website
                      <ExternalLink size={13} />
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
