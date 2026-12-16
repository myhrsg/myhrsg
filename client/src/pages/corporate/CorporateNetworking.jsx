import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Award,
  Building2,
  CheckCircle2,
  Handshake,
  Loader2,
  Search,
  Send,
  Users,
  X,
} from "lucide-react";
import { api } from "../../services/api.js";
import {
  CONNECTION_STATUS_META,
  CORPORATE_DIRECTORY_CATEGORIES,
  getTierConfig,
} from "../../config/corporateMembershipConfig.js";

export default function CorporateNetworking() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [peers, setPeers] = useState([]);
  const [connections, setConnections] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [detailPeer, setDetailPeer] = useState(null);
  const [requestTarget, setRequestTarget] = useState(null);
  const [purposeMessage, setPurposeMessage] = useState("");
  const [submittingConn, setSubmittingConn] = useState(false);
  const [connFeedback, setConnFeedback] = useState(null);

  useEffect(() => {
    const loadPeers = async () => {
      try {
        setLoading(true);
        setError("");
        const [peerData, connData] = await Promise.all([
          api.getCorporateNetworking(),
          api.getMyCorporateConnections().catch(() => ({ connections: [] })),
        ]);
        setPeers(peerData.peers || []);
        setConnections(connData.connections || []);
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

  const connectionByTarget = useMemo(() => {
    const map = new Map();
    for (const c of connections) {
      if (c.targetType === "corporate_member" && !map.has(c.targetId)) {
        map.set(c.targetId, c);
      }
    }
    return map;
  }, [connections]);

  const filteredPeers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return peers.filter((org) => {
      if (tierFilter !== "all" && org.tier !== tierFilter) return false;
      const cats = Array.isArray(org.categories) ? org.categories : [];
      if (categoryFilter !== "All" && !cats.includes(categoryFilter)) {
        return false;
      }
      if (q) {
        const match = [
          org.name,
          org.description,
          org.hrInitiatives,
          org.achievements,
          ...cats,
        ]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [peers, searchQuery, tierFilter, categoryFilter]);

  const handleOpenRequestModal = (org, e) => {
    if (e) e.stopPropagation();
    setConnFeedback(null);
    setPurposeMessage("");
    setRequestTarget(org);
  };

  const handleSubmitConnection = async (e) => {
    e.preventDefault();
    if (!requestTarget || submittingConn) return;
    if (purposeMessage.trim().length < 10) {
      setConnFeedback({
        type: "error",
        text: "Please describe the purpose of your peer connection request (minimum 10 characters).",
      });
      return;
    }

    try {
      setSubmittingConn(true);
      setConnFeedback(null);
      const res = await api.createCorporateConnectionRequest({
        targetType: "corporate_member",
        targetId: requestTarget.id,
        purposeMessage: purposeMessage.trim(),
      });
      if (res?.connection) {
        setConnections((prev) => [res.connection, ...prev]);
      }
      setConnFeedback({
        type: "success",
        text:
          res?.message ||
          `Introduction request for ${requestTarget.name} submitted to myHRSG Admin.`,
      });
      setTimeout(() => {
        setRequestTarget(null);
        setConnFeedback(null);
        setPurposeMessage("");
      }, 1200);
    } catch (err) {
      setConnFeedback({
        type: "error",
        text:
          err?.response?.data?.error ||
          "Unable to submit peer connection request right now.",
      });
    } finally {
      setSubmittingConn(false);
    }
  };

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
          Discover approved peer Corporate Member companies, their HR initiatives, and achievements. Request an introduction routed through myHRSG Admin.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-5">
          <label
            htmlFor="peer-search"
            className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Search Peer Organisations
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="peer-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search company, HR initiative, or achievement..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A66C2]"
            />
          </div>
        </div>

        <div className="md:col-span-4">
          <label
            htmlFor="peer-category"
            className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Category
          </label>
          <select
            id="peer-category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
          >
            <option value="All">All Categories</option>
            {CORPORATE_DIRECTORY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="peer-tier"
            className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Corporate Tier
          </label>
          <select
            id="peer-tier"
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white text-slate-700"
          >
            <option value="all">All Corporate Tiers</option>
            <option value="associate">Corporate Associate</option>
            <option value="plus">Corporate Plus</option>
            <option value="premier">Corporate Premier</option>
          </select>
        </div>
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
              : "Try clearing your search or category filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredPeers.map((org) => {
            const tierMeta = getTierConfig(org.tier);
            const existingConn = connectionByTarget.get(org.id);
            const connMeta = existingConn
              ? CONNECTION_STATUS_META[existingConn.status] ||
                CONNECTION_STATUS_META.New
              : null;

            return (
              <div
                key={org.id}
                onClick={() => setDetailPeer(org)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setDetailPeer(org);
                  }
                }}
                className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4 hover:border-primary/40 hover:shadow-md transition-all cursor-pointer text-left"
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

                  {org.categories?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {org.categories.slice(0, 3).map((cat) => (
                        <span
                          key={cat}
                          className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  )}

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
                      <p className="text-slate-700 leading-relaxed line-clamp-2">
                        {org.hrInitiatives}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  {connMeta ? (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${connMeta.className}`}
                    >
                      Connection: {connMeta.label}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => handleOpenRequestModal(org, e)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A66C2] hover:bg-[#084d91] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Handshake size={14} />
                      Request Connection
                    </button>
                  )}

                  <span className="text-[11px] font-bold text-[#0A66C2]">
                    View Full Profile →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Peer Corporate Member Modal (Zero external website links) */}
      {detailPeer && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center overflow-hidden shrink-0">
                  {detailPeer.logoUrl ? (
                    <img
                      src={detailPeer.logoUrl}
                      alt={detailPeer.name}
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <Building2 size={24} className="text-slate-400" />
                  )}
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-[#0A66C2] border border-blue-100">
                    <Award size={10} />
                    {getTierConfig(detailPeer.tier).name}
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                    {detailPeer.name}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailPeer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              {detailPeer.categories?.length > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                    Organisational Categories
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {detailPeer.categories.map((cat) => (
                      <span
                        key={cat}
                        className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#0A66C2] border border-blue-100"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                  About Organisation
                </p>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {detailPeer.description || "Company introduction not yet added."}
                </p>
              </div>

              {detailPeer.hrInitiatives && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Key HR Initiatives
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {detailPeer.hrInitiatives}
                  </p>
                </div>
              )}

              {detailPeer.achievements && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                    Achievements &amp; Recognitions
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {detailPeer.achievements}
                  </p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setDetailPeer(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>

              {(() => {
                const existingConn = connectionByTarget.get(detailPeer.id);
                if (existingConn) {
                  const meta =
                    CONNECTION_STATUS_META[existingConn.status] ||
                    CONNECTION_STATUS_META.New;
                  return (
                    <span
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border ${meta.className}`}
                    >
                      Connection Status: {meta.label}
                    </span>
                  );
                }
                return (
                  <button
                    type="button"
                    onClick={() => {
                      const target = detailPeer;
                      setDetailPeer(null);
                      handleOpenRequestModal(target);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A66C2] hover:bg-[#084d91] text-white text-xs font-bold cursor-pointer"
                  >
                    <Handshake size={15} />
                    Request Connection via myHRSG
                  </button>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Request Connection Modal */}
      {requestTarget && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmitConnection}
            className="bg-white rounded-[2rem] border border-slate-200 max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-[#0A66C2]">
                  Admin-Routed Peer Introduction
                </p>
                <h3 className="font-serif text-xl font-bold text-slate-900 mt-0.5">
                  Connect with {requestTarget.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                disabled={submittingConn}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {connFeedback && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
                  connFeedback.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border-rose-200 text-rose-700"
                }`}
              >
                {connFeedback.type === "success" ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <AlertCircle size={15} />
                )}
                <span>{connFeedback.text}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="peer-conn-purpose"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Purpose of Peer Connection <span className="text-red-500">*</span>
              </label>
              <textarea
                id="peer-conn-purpose"
                rows={4}
                required
                value={purposeMessage}
                onChange={(e) => setPurposeMessage(e.target.value)}
                placeholder="Share your benchmarking or collaboration topic so the myHRSG team can coordinate a warm introduction..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A66C2] resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRequestTarget(null)}
                disabled={submittingConn}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingConn}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A66C2] hover:bg-[#084d91] text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
              >
                {submittingConn ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Send size={14} />
                )}
                {submittingConn ? "Submitting..." : "Submit Connection Request"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
