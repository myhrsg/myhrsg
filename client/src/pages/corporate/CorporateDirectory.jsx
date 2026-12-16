import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  FolderKanban,
  Handshake,
  Loader2,
  Search,
  Send,
  Tag,
  X,
} from "lucide-react";
import { api } from "../../services/api.js";
import {
  CONNECTION_STATUS_META,
  CORPORATE_DIRECTORY_CATEGORIES,
} from "../../config/corporateMembershipConfig.js";

export default function CorporateDirectory() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [items, setItems] = useState([]);
  const [connections, setConnections] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [detailItem, setDetailItem] = useState(null);
  const [requestTarget, setRequestTarget] = useState(null);
  const [purposeMessage, setPurposeMessage] = useState("");
  const [submittingConn, setSubmittingConn] = useState(false);
  const [connFeedback, setConnFeedback] = useState(null);

  const loadDirectory = async () => {
    try {
      setLoading(true);
      setError("");
      const [dirData, connData] = await Promise.all([
        api.getCorporateDirectory(),
        api.getMyCorporateConnections().catch(() => ({ connections: [] })),
      ]);
      setItems(dirData.items || []);
      setConnections(connData.connections || []);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          "Unable to load Corporate Directory right now."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDirectory();
  }, []);

  const connectionByTarget = useMemo(() => {
    const map = new Map();
    for (const c of connections) {
      if (c.targetType === "directory_partner" && !map.has(c.targetId)) {
        map.set(c.targetId, c);
      }
    }
    return map;
  }, [connections]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const seen = new Set();
    return items.filter((item) => {
      if (seen.has(item.id)) return false;
      const cats = Array.isArray(item.categories) ? item.categories : [];
      if (selectedCategory !== "All" && !cats.includes(selectedCategory)) {
        return false;
      }
      if (q) {
        const match = [
          item.name,
          item.relationshipType,
          item.description,
          ...cats,
          ...(item.subcategories || []),
        ]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(q));
        if (!match) return false;
      }
      seen.add(item.id);
      return true;
    });
  }, [items, selectedCategory, searchQuery]);

  const handleOpenRequestModal = (item, e) => {
    if (e) e.stopPropagation();
    setConnFeedback(null);
    setPurposeMessage("");
    setRequestTarget(item);
  };

  const handleSubmitConnection = async (e) => {
    e.preventDefault();
    if (!requestTarget || submittingConn) return;
    if (purposeMessage.trim().length < 10) {
      setConnFeedback({
        type: "error",
        text: "Please provide a brief purpose message (at least 10 characters) so the myHRSG team can facilitate your introduction.",
      });
      return;
    }

    try {
      setSubmittingConn(true);
      setConnFeedback(null);
      const res = await api.createCorporateConnectionRequest({
        targetType: "directory_partner",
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
          `Connection request sent to myHRSG Admin for ${requestTarget.name}.`,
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
          "Unable to submit connection request right now.",
      });
    } finally {
      setSubmittingConn(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-1">
          Partner Ecosystem
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          Corporate Directory
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Explore published myHRSG MoU institutions, partners, and sponsors across 13 HR &amp; corporate categories. Introductions are facilitated securely by myHRSG Admin.
        </p>
      </div>

      {/* Keyword Search + Labelled 13-Category Dropdown */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-6">
          <label
            htmlFor="corp-dir-search"
            className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Search Partners
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="corp-dir-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search partner, MoU college, tag, or description..."
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A66C2]"
            />
          </div>
        </div>

        <div className="md:col-span-6">
          <label
            htmlFor="corp-dir-category"
            className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Category Filter
          </label>
          <select
            id="corp-dir-category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white text-slate-800 font-medium focus:outline-none focus:border-[#0A66C2]"
          >
            <option value="All">All Categories</option>
            {CORPORATE_DIRECTORY_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-12 text-center">
          <Loader2 size={28} className="animate-spin text-primary mx-auto" />
          <p className="text-xs text-slate-500 mt-3 font-medium">
            Loading Corporate Directory...
          </p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-sm text-rose-700 flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-slate-200 p-12 text-center shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <FolderKanban size={22} />
          </div>
          <h2 className="font-serif text-lg font-bold text-slate-900 mt-4">
            No partners found
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {items.length === 0
              ? "Published MoU colleges, sponsors, and ecosystem partners will appear here."
              : "Try selecting All Categories or clearing your search query."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const existingConn = connectionByTarget.get(item.id);
            const connMeta = existingConn
              ? CONNECTION_STATUS_META[existingConn.status] ||
                CONNECTION_STATUS_META.New
              : null;

            return (
              <div
                key={item.id}
                onClick={() => setDetailItem(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setDetailItem(item);
                  }
                }}
                className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4 hover:border-primary/40 hover:shadow-md transition-all cursor-pointer text-left"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-20 h-16 rounded-2xl bg-slate-50 border border-slate-100 p-2 flex items-center justify-center overflow-hidden shrink-0">
                      {item.logo ? (
                        <img
                          src={item.logo}
                          alt={item.name}
                          className="max-w-full max-h-full object-contain"
                        />
                      ) : (
                        <Building2 size={24} className="text-slate-300" />
                      )}
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                      {item.relationshipType || "Partner"}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-serif text-lg font-bold text-slate-900">
                      {item.name}
                    </h2>
                    {item.description && (
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-3">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {item.categories?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.categories.slice(0, 2).map((cat) => (
                        <span
                          key={cat}
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#0A66C2] border border-blue-100"
                        >
                          {cat}
                        </span>
                      ))}
                      {item.categories.length > 2 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                          +{item.categories.length - 2}
                        </span>
                      )}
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
                      onClick={(e) => handleOpenRequestModal(item, e)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A66C2] hover:bg-[#084d91] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Handshake size={14} />
                      Request Connection
                    </button>
                  )}

                  <span className="text-[11px] font-bold text-[#0A66C2]">
                    View Details →
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Partner Detail Modal (Zero external website links) */}
      {detailItem && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 p-2 flex items-center justify-center overflow-hidden shrink-0">
                  {detailItem.logo ? (
                    <img
                      src={detailItem.logo}
                      alt={detailItem.name}
                      className="max-w-full max-h-full object-contain"
                    />
                  ) : (
                    <Building2 size={24} className="text-slate-400" />
                  )}
                </div>
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                    {detailItem.relationshipType || "Partner"}
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                    {detailItem.name}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Close partner details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5 overflow-y-auto flex-1">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1.5">
                  Overview &amp; Capabilities
                </p>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {detailItem.description || "Partner description not provided yet."}
                </p>
              </div>

              {detailItem.categories?.length > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                    Assigned Categories
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {detailItem.categories.map((cat) => (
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

              {detailItem.subcategories?.length > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                    Subcategories &amp; Focus Areas
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {detailItem.subcategories.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                      >
                        <Tag size={11} />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                <strong>Admin-Facilitated Introductions:</strong> To protect partner and member privacy, direct contact links are omitted. Click{" "}
                <em>Request Connection</em> below and the myHRSG coordination team will introduce your organisation.
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Close
              </button>

              {(() => {
                const existingConn = connectionByTarget.get(detailItem.id);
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
                      const target = detailItem;
                      setDetailItem(null);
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
                  Admin-Routed Introduction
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
                htmlFor="dir-conn-purpose"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Purpose of Connection Request <span className="text-red-500">*</span>
              </label>
              <textarea
                id="dir-conn-purpose"
                rows={4}
                required
                value={purposeMessage}
                onChange={(e) => setPurposeMessage(e.target.value)}
                placeholder="Share what you'd like to collaborate on or explore with this partner so our admin team can introduce the right stakeholders..."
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
