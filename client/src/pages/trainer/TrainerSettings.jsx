import React, { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { api } from "../../services/api.js";

export default function TrainerSettings() {
  const navigate = useNavigate();
  const { trainer, setTrainer, refreshTrainerWorkspace } = useOutletContext();

  const [savingPref, setSavingPref] = useState("");
  const [feedback, setFeedback] = useState(null);

  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  const isPublished = trainer?.isProfilePublished !== false;
  const isApproved = trainer?.approvalStatus === "approved";
  const canWithdraw =
    trainer?.approvalStatus === "pending" ||
    trainer?.approvalStatus === "rejected";

  const handleToggleVisibility = async () => {
    if (savingPref) return;
    try {
      setSavingPref("visibility");
      setFeedback(null);
      const nextVal = !isPublished;
      const res = await api.updateTrainerPrivacySettings({
        isProfilePublished: nextVal,
      });
      if (res?.trainerProfile) {
        setTrainer(res.trainerProfile);
      }
      if (refreshTrainerWorkspace) refreshTrainerWorkspace();
      setFeedback({
        type: "success",
        text: nextVal
          ? "Your directory visibility preference is now ON."
          : "Your trainer profile has been unpublished from the directory immediately.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.error ||
          "Failed to update profile visibility setting.",
      });
    } finally {
      setSavingPref("");
    }
  };

  const handleToggleMarketing = async () => {
    if (savingPref) return;
    try {
      setSavingPref("marketing");
      setFeedback(null);
      const nextVal = !Boolean(trainer?.marketingConsent);
      const res = await api.updateTrainerPrivacySettings({
        marketingConsent: nextVal,
      });
      if (res?.trainerProfile) {
        setTrainer(res.trainerProfile);
      }
      setFeedback({
        type: "success",
        text: nextVal
          ? "You have opted in to myHRSG marketing communications."
          : "You have withdrawn consent for promotional marketing communications.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.error ||
          "Failed to update marketing preference.",
      });
    } finally {
      setSavingPref("");
    }
  };

  const handleWithdraw = async () => {
    if (withdrawing) return;
    try {
      setWithdrawing(true);
      setFeedback(null);
      const res = await api.withdrawTrainerApplication();
      if (res?.trainerProfile) {
        setTrainer(res.trainerProfile);
      }
      if (refreshTrainerWorkspace) refreshTrainerWorkspace();
      setShowWithdrawModal(false);
      setFeedback({
        type: "success",
        text:
          res?.message ||
          "Application withdrawn. Your myHRSG user account remains intact.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.error ||
          "Failed to withdraw trainer application.",
      });
    } finally {
      setWithdrawing(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (deletingAccount || deleteConfirmText.trim().toUpperCase() !== "DELETE") {
      return;
    }
    try {
      setDeletingAccount(true);
      await api.deleteTrainerAccount();
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/", { replace: true });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.error ||
          "Unable to delete your account right now. Please contact hello@myhrsg.org.",
      });
      setShowDeleteModal(false);
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-1">
          DPDP Act 2023 Controls
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          Account &amp; Privacy Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Control your directory visibility, marketing consent preferences, application status, and permanent account deletion.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 size={16} />
          ) : (
            <AlertCircle size={16} />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* 1. Profile Visibility Toggle */}
      <section className="bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {isPublished ? (
                <Eye size={18} className="text-[#0A66C2]" />
              ) : (
                <EyeOff size={18} className="text-slate-400" />
              )}
              <h2 className="font-serif text-lg font-bold text-slate-900">
                Directory Profile Visibility
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
              {isApproved
                ? "Control whether your verified Corporate Trainer profile is published in the restricted myHRSG Trainer Directory."
                : "Your profile will only appear in the directory once approved by admins, and only while this permission toggle is active."}
            </p>
          </div>

          <button
            type="button"
            disabled={savingPref === "visibility"}
            onClick={handleToggleVisibility}
            role="switch"
            aria-checked={isPublished}
            className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-xs font-bold border transition-all shrink-0 cursor-pointer ${
              isPublished
                ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
            }`}
          >
            {savingPref === "visibility" ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isPublished ? "bg-emerald-600" : "bg-slate-400"
                }`}
              />
            )}
            {isPublished ? "Published in Directory" : "Unpublished (Paused)"}
          </button>
        </div>
      </section>

      {/* 2. Marketing Communications Toggle */}
      <section className="bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Mail size={18} className="text-[#0A66C2]" />
              <h2 className="font-serif text-lg font-bold text-slate-900">
                Marketing &amp; Promotional Communications
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
              Opt in or withdraw consent anytime for myHRSG event spotlights, partner announcements, and promotional updates. Essential account and approval notifications remain unaffected.
            </p>
          </div>

          <button
            type="button"
            disabled={savingPref === "marketing"}
            onClick={handleToggleMarketing}
            role="switch"
            aria-checked={Boolean(trainer?.marketingConsent)}
            className={`inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-xs font-bold border transition-all shrink-0 cursor-pointer ${
              trainer?.marketingConsent
                ? "bg-blue-50 text-[#0A66C2] border-blue-200 hover:bg-blue-100"
                : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
            }`}
          >
            {savingPref === "marketing" ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  trainer?.marketingConsent ? "bg-[#0A66C2]" : "bg-slate-400"
                }`}
              />
            )}
            {trainer?.marketingConsent ? "Subscribed" : "Opted Out"}
          </button>
        </div>
      </section>

      {/* 3. Pending Application Withdrawal */}
      {canWithdraw && (
        <section className="bg-white rounded-[2rem] border border-amber-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-amber-600" />
                <h2 className="font-serif text-lg font-bold text-slate-900">
                  Withdraw Pending Trainer Application
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
                You may withdraw your pending Corporate Trainer application from the admin review queue while keeping your myHRSG account active.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowWithdrawModal(true)}
              className="px-5 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 text-xs font-bold shrink-0 cursor-pointer"
            >
              Withdraw Application
            </button>
          </div>
        </section>
      )}

      {/* 4. Danger Zone — ONLY "Delete My myHRSG Account" */}
      <section className="bg-rose-50/40 rounded-[2rem] border border-rose-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-rose-700">
              <AlertTriangle size={18} />
              <h2 className="font-serif text-lg font-bold">Danger Zone</h2>
            </div>
            <p className="text-xs sm:text-sm text-rose-900/80 max-w-xl leading-relaxed">
              Permanently erase your myHRSG account along with your Corporate Trainer profile and speaking or assignment applications. This action cannot be undone.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setDeleteConfirmText("");
              setShowDeleteModal(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase tracking-wider shrink-0 cursor-pointer shadow-sm"
          >
            <Trash2 size={14} />
            Delete My myHRSG Account
          </button>
        </div>
      </section>

      {/* Withdraw Confirmation Modal */}
      {showWithdrawModal && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-serif text-xl font-bold text-slate-900">
                Withdraw Trainer Application?
              </h3>
              <button
                type="button"
                onClick={() => setShowWithdrawModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Your trainer application will be marked as withdrawn and removed from the review queue. Your myHRSG user account will remain active.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowWithdrawModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={withdrawing}
                onClick={handleWithdraw}
                className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
              >
                {withdrawing ? "Withdrawing..." : "Confirm Withdrawal"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete My myHRSG Account Modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleDeleteAccount}
            className="bg-white rounded-[2rem] border border-rose-200 max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-rose-700">
                <AlertTriangle size={20} />
                <h3 className="font-serif text-xl font-bold text-slate-900">
                  Delete My myHRSG Account
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              This will permanently delete your myHRSG account, Corporate Trainer profile, speaking proposals, and training assignment applications.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Type <span className="font-black text-rose-700">DELETE</span> to confirm
              </label>
              <input
                type="text"
                required
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:border-rose-500 outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  deletingAccount ||
                  deleteConfirmText.trim().toUpperCase() !== "DELETE"
                }
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                {deletingAccount ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
                {deletingAccount ? "Deleting..." : "Permanently Delete Account"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
