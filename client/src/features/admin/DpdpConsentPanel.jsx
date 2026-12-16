import React, { useCallback, useEffect, useState } from "react";
import {
  Download,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { api } from "../../services/api.js";

const ACCOUNT_TYPE_LABELS = {
  individual: "Individual Member",
  trainer: "Corporate Trainer",
  corporate_org: "Corporate Organisation",
  corporate_rep: "Corporate Rep Inquiry",
};

const PURPOSE_LABELS = {
  privacy_notice: "Privacy Notice",
  profile_publication: "Public Profile Permission",
  marketing_communications: "Marketing Communications",
};

const STATUS_BADGES = {
  acknowledged: "bg-blue-50 text-[#0A66C2] border-blue-200",
  granted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  declined: "bg-slate-100 text-slate-700 border-slate-200",
  withdrawn: "bg-rose-50 text-rose-700 border-rose-200",
  not_recorded: "bg-amber-50 text-amber-800 border-amber-200",
};

const STATUS_DISPLAY = {
  acknowledged: "Acknowledged",
  granted: "Granted / Opted In",
  declined: "Declined",
  withdrawn: "Withdrawn",
  not_recorded: "Not Recorded",
};

export default function DpdpConsentPanel({ addToast }) {
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [records, setRecords] = useState([]);
  const [counts, setCounts] = useState({
    acknowledged: 0,
    granted: 0,
    declined: 0,
    withdrawn: 0,
    not_recorded: 0,
  });
  const [auditInfo, setAuditInfo] = useState(null);

  const [accountType, setAccountType] = useState("all");
  const [purpose, setPurpose] = useState("all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  const loadLedger = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.getAdminDpdpConsents({
        accountType,
        purpose,
        status,
        search,
      });
      setRecords(res.records || []);
      setCounts(
        res.counts || {
          acknowledged: 0,
          granted: 0,
          declined: 0,
          withdrawn: 0,
          not_recorded: 0,
        }
      );
      setAuditInfo(res.audit || null);
    } catch (err) {
      addToast?.(
        err?.response?.data?.error || "Failed to load DPDP consent ledger.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [accountType, purpose, status, search, addToast]);

  useEffect(() => {
    loadLedger();
  }, [loadLedger]);

  const handleExportMarketing = async () => {
    if (exporting) return;
    try {
      setExporting(true);
      const res = await api.exportAdminDpdpMarketing();
      const contacts = res.contacts || [];
      const headers = [
        "Account Type",
        "Name",
        "Email",
        "Policy Version",
        "Consented At",
      ];
      const rows = contacts.map((c) => [
        ACCOUNT_TYPE_LABELS[c.accountType] || c.accountType,
        `"${String(c.name || "").replace(/"/g, '""')}"`,
        `"${String(c.email || "").replace(/"/g, '""')}"`,
        c.policyVersion || "",
        c.consentedAt ? new Date(c.consentedAt).toISOString() : "",
      ]);

      const csvContent = [
        headers.join(","),
        ...rows.map((r) => r.join(",")),
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `myHRSG_OptedIn_Marketing_${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      addToast?.(
        `Exported ${contacts.length} explicitly opted-in contact(s). Declined & withdrawn records suppressed.`,
        "success"
      );
    } catch (err) {
      addToast?.(
        err?.response?.data?.error || "Failed to export marketing opt-ins.",
        "error"
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] flex items-center gap-1.5">
            <ShieldCheck size={14} />
            DPDP Act 2023 Compliance Ledger
          </span>
          <h2 className="font-serif text-2xl font-bold text-slate-900 mt-1">
            Consent &amp; Preferences Governance
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Auditable record across Individual Members, Corporate Trainers, and Corporate Organisations. Unticked or withdrawn marketing preferences are strictly suppressed from campaign exports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={loadLedger}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleExportMarketing}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0A66C2] hover:bg-[#084d91] text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
          >
            {exporting ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Download size={14} />
            )}
            Export Opted-In Marketing CSV
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { key: "acknowledged", label: "Acknowledged", tone: "text-[#0A66C2]" },
          { key: "granted", label: "Granted", tone: "text-emerald-700" },
          { key: "declined", label: "Declined", tone: "text-slate-700" },
          { key: "withdrawn", label: "Withdrawn", tone: "text-rose-700" },
          { key: "not_recorded", label: "Not Recorded", tone: "text-amber-800" },
        ].map((item) => (
          <div
            key={item.key}
            className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm"
          >
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              {item.label}
            </p>
            <p className={`text-2xl font-black mt-1 ${item.tone}`}>
              {counts[item.key] ?? 0}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-200 rounded-xl outline-none focus:border-[#0A66C2]"
          />
        </div>

        <select
          value={accountType}
          onChange={(e) => setAccountType(e.target.value)}
          className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white"
        >
          <option value="all">All Account Types</option>
          <option value="individual">Individual Members</option>
          <option value="trainer">Corporate Trainers</option>
          <option value="corporate_org">Corporate Organisations</option>
          <option value="corporate_rep">Corporate Inquiries</option>
        </select>

        <select
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white"
        >
          <option value="all">All Consent Purposes</option>
          <option value="privacy_notice">Privacy Notice</option>
          <option value="profile_publication">Public Profile Permission</option>
          <option value="marketing_communications">Marketing Communications</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 text-xs font-medium border border-slate-200 rounded-xl bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="acknowledged">Acknowledged</option>
          <option value="granted">Granted / Opted In</option>
          <option value="declined">Declined</option>
          <option value="withdrawn">Withdrawn</option>
          <option value="not_recorded">Not Recorded</option>
        </select>
      </div>

      {auditInfo && (
        <div className="text-[11px] font-medium text-slate-500 px-2">
          Audit logged: Viewed by <strong>{auditInfo.viewedBy || "Admin"}</strong> at{" "}
          {new Date(auditInfo.viewedAt).toLocaleString("en-IN")}
        </div>
      )}

      {/* Ledger Table */}
      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs font-bold text-slate-400">
            Loading DPDP consent records...
          </div>
        ) : records.length === 0 ? (
          <div className="p-10 text-center text-xs font-bold text-slate-400">
            No DPDP consent records match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto max-h-[65vh] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-slate-50 z-10 border-b border-slate-100 text-[10px] font-black uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-5">Data Principal / Account</th>
                  <th className="py-3.5 px-4">Account Type</th>
                  <th className="py-3.5 px-4">Consent Purpose</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Source / Version</th>
                  <th className="py-3.5 px-5">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {records.map((rec) => {
                  const badge =
                    STATUS_BADGES[rec.status] || STATUS_BADGES.not_recorded;
                  const statusLabel =
                    STATUS_DISPLAY[rec.status] || rec.status;
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-5">
                        <p className="font-bold text-slate-900">
                          {rec.name || "Not provided"}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {rec.email || "No email on record"}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700">
                        {ACCOUNT_TYPE_LABELS[rec.accountType] || rec.accountType}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {PURPOSE_LABELS[rec.purpose] || rec.purpose}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black border ${badge}`}
                        >
                          {statusLabel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500">
                        <p className="font-mono text-[11px]">
                          {rec.policyVersion || "—"}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {rec.captureSource || "—"}
                        </p>
                      </td>
                      <td className="py-3.5 px-5 text-slate-500">
                        {rec.updatedAt
                          ? new Date(rec.updatedAt).toLocaleString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
