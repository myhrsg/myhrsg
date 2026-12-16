import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Mail, ShieldAlert, Trash2, X } from "lucide-react";
import { api } from "../services/api.js";

/**
 * Unified Account Deletion ("Delete My myHRSG Account") Danger Zone & OTP Modal.
 * Replaces any separate trainer-only deletion or profile-hiding buttons.
 * Corporate representative deletion removes only the representative's account and
 * keeps the parent Organisation and fellow representatives intact.
 */
export default function DeleteAccountSection({
  accountLabel = "myHRSG Account",
  isCorporateRep = false,
  organisationName = "",
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [step, setStep] = useState("confirm"); // "confirm" | "otp"
  const [confirmWord, setConfirmWord] = useState("");
  const [otp, setOtp] = useState("");
  const [deletionToken, setDeletionToken] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const resetModal = () => {
    setModalOpen(false);
    setStep("confirm");
    setConfirmWord("");
    setOtp("");
    setDeletionToken("");
    setError("");
    setStatusMessage("");
  };

  const handleRequestOtp = async (e) => {
    if (e) e.preventDefault();
    if (confirmWord.trim().toUpperCase() !== "DELETE") {
      setError('Please type "DELETE" in uppercase to continue.');
      return;
    }
    if (sendingOtp) return;
    setSendingOtp(true);
    setError("");
    try {
      const res = await api.requestAccountDeletionOtp();
      setDeletionToken(res.deletionToken || "");
      setStatusMessage(res.message || "A 6-digit verification code has been sent to your registered email.");
      setStep("otp");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to send verification code.");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleConfirmDelete = async (e) => {
    e.preventDefault();
    if (confirmWord.trim().toUpperCase() !== "DELETE") {
      setError('Confirmation word "DELETE" is required.');
      return;
    }
    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Please enter the 6-digit verification code sent to your email.");
      return;
    }
    if (deleting) return;
    setDeleting(true);
    setError("");
    try {
      await api.deleteMyAccount({
        confirmWord: confirmWord.trim().toUpperCase(),
        otp: otp.trim(),
        deletionToken,
      });
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("activeWorkspace");
      window.location.href = "/";
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete account.");
      setDeleting(false);
    }
  };

  return (
    <div className="bg-rose-50/60 border border-rose-200 rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-black uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
            <ShieldAlert size={14} />
            Danger Zone — Account Erasure
          </p>
          <h3 className="font-serif text-lg font-bold text-slate-900 mt-1">
            Delete My myHRSG Account
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1 max-w-2xl">
            Permanently remove your {accountLabel}, sign-in credentials, active sessions, and associated personal records from myHRSG.
            {isCorporateRep && organisationName
              ? ` Your personal login and access for "${organisationName}" will be permanently removed, while the parent Organisation and other nominated representatives remain completely intact.`
              : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition-colors cursor-pointer shrink-0 shadow-sm"
        >
          <Trash2 size={14} />
          Delete My myHRSG Account
        </button>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-rose-100 bg-rose-50/70 flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-700">
                <ShieldAlert size={18} />
                <h4 className="font-serif text-lg font-bold text-slate-900">
                  Confirm Account Deletion
                </h4>
              </div>
              <button
                type="button"
                onClick={resetModal}
                disabled={sendingOtp || deleting}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-white cursor-pointer"
                aria-label="Close deletion modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5 leading-relaxed">
                <p className="font-bold">What happens when you delete your account:</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Your login access, active JWT sessions, and personal profile records are permanently invalidated/removed.</li>
                  {isCorporateRep && organisationName ? (
                    <li>
                      <strong>Organisation Protection:</strong> Deleting your representative account removes only your user access — <strong>{organisationName}</strong> and other representatives stay active.
                    </li>
                  ) : (
                    <li>All personal applications, speaking submissions, and directory listings tied to your user account will be removed.</li>
                  )}
                  <li>A minimal auditable deletion log is retained without keeping personal profile details.</li>
                </ul>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {statusMessage && step === "otp" && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-[#0A66C2] text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 size={15} className="shrink-0" />
                  <span>{statusMessage}</span>
                </div>
              )}

              {step === "confirm" ? (
                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Type <span className="text-rose-600 font-black">DELETE</span> to proceed with OTP verification
                    </label>
                    <input
                      type="text"
                      value={confirmWord}
                      onChange={(e) => setConfirmWord(e.target.value)}
                      placeholder="Type DELETE"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={resetModal}
                      disabled={sendingOtp}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={sendingOtp || confirmWord.trim().toUpperCase() !== "DELETE"}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                    >
                      {sendingOtp ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />}
                      {sendingOtp ? "Sending Verification Code..." : "Send Verification OTP"}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleConfirmDelete} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Enter 6-Digit Email Verification Code
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="6-digit OTP"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-center text-lg font-black tracking-[0.35em] focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => handleRequestOtp()}
                      disabled={sendingOtp || deleting}
                      className="text-xs font-bold text-[#0A66C2] hover:underline cursor-pointer text-left"
                    >
                      {sendingOtp ? "Resending..." : "Resend OTP"}
                    </button>

                    <div className="flex items-center gap-2 justify-end">
                      <button
                        type="button"
                        onClick={resetModal}
                        disabled={deleting}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={deleting || otp.length !== 6}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                      >
                        {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                        {deleting ? "Deleting Account..." : "Permanently Delete Account"}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
