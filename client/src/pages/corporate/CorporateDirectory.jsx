import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Building2,
  ExternalLink,
  FolderKanban,
  Loader2,
  Search,
} from "lucide-react";
import { api } from "../../services/api.js";
import { CORPORATE_DIRECTORY_CATEGORIES } from "../../config/corporateMembershipConfig.js";

export default function CorporateDirectory() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [items, setItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loadDirectory = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await api.getCorporateDirectory();
        setItems(data.items || []);
      } catch (err) {
        setError(
          err?.response?.data?.error ||
            "Unable to load Corporate Directory right now."
        );
      } finally {
        setLoading(false);
      }
    };
    loadDirectory();
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (q) {
        const match = [item.name, item.category, item.description]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [items, selectedCategory, searchQuery]);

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
          Discover myHRSG MoU academic institutions, strategic partners, and corporate ecosystem sponsors across curated service categories.
        </p>
      </div>

      {/* Category Filter Pills + Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search partner, college, or sponsor..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:border-[#0A66C2]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CORPORATE_DIRECTORY_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? "bg-[#0A66C2] text-white border-[#0A66C2] shadow-sm"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:border-[#0A66C2]/40 hover:text-slate-900"
                }`}
              >
                {category}
              </button>
            );
          })}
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
            No partners found in &ldquo;{selectedCategory}&rdquo;
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
            {items.length === 0
              ? "MoU colleges, sponsors, and ecosystem partners added by myHRSG admins will appear here."
              : "Try selecting All categories or clearing your search query."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4 hover:border-primary/40 transition-colors"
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
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-[#0A66C2] border border-blue-100">
                    {item.category || "Partner"}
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
              </div>

              {item.websiteUrl && (
                <div className="pt-3 border-t border-slate-100">
                  <a
                    href={
                      item.websiteUrl.startsWith("http")
                        ? item.websiteUrl
                        : `https://${item.websiteUrl}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A66C2] hover:underline"
                  >
                    Visit Partner Website
                    <ExternalLink size={13} />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
