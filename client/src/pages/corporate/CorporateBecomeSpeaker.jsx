import React, { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  Mic,
  Plus,
  Send,
  X,
} from "lucide-react";
import { api } from "../../services/api.js";
import { CORPORATE_STATUS_META } from "../../config/corporateMembershipConfig.js";

function formatEventDate(val) {
  if (!val) return "Date TBA";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "Date TBA";
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function CorporateBecomeSpeaker() {
  const { user, organisation, refreshDashboard } = useOutletContext();
  const isCorpActive = organisation?.membershipStatus === "active";

  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [nominations, setNominations] = useState([]);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);

  const [modalEvent, setModalEvent] = useState(null); // null | { title, ... }
  const [form, setForm] = useState({
    nomineeName: user?.name || "",
    nomineeDesignation: "",
    topic: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [eventsRes, activityRes] = await Promise.all([
        api.getEvents(),
        api.getCorporateActivity(),
      ]);

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const allEvents = Array.isArray(eventsRes) ? eventsRes : [];
      const upcoming = allEvents.filter((ev) => {
        if (ev.type === "upcoming") return true;
        if (!ev.date) return false;
        const d = new Date(ev.date);
        return !Number.isNaN(d.getTime()) && d >= today;
      });
      setEvents(upcoming);

      const reqs = activityRes?.requests || [];
      setNominations(reqs.filter((r) => r.requestType === "nomination"));
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          "Unable to load upcoming events and speaker nominations."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openModal = (ev = null) => {
    setFeedback(null);
    setForm({
      nomineeName: user?.name || "",
      nomineeDesignation: "",
      topic: ev ? `Speaker Nomination: ${ev.title}` : "",
      notes: "",
    });
    setModalEvent(ev || { title: "General HR Summit / Webinar Nomination", _id: null });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!modalEvent || submitting) return;

    if (!form.nomineeName.trim() || !form.topic.trim()) {
      setFeedback({
        type: "error",
        text: "Nominee Name and Proposed Speaking Topic are required.",
      });
      return;
    }

    try {
      setSubmitting(true);
      setFeedback(null);
      const composedNotes = [
        modalEvent._id ? `Target Event: ${modalEvent.title}` : "General Speaking Interest",
        `Nominee: ${form.nomineeName.trim()}`,
        form.nomineeDesignation.trim()
          ? `Designation: ${form.nomineeDesignation.trim()}`
          : null,
        `Proposed Topic: ${form.topic.trim()}`,
        form.notes.trim() ? `Overview / Bio: ${form.notes.trim()}` : null,
      ]
        .filter(Boolean)
        .join("\n");

      const res = await api.createCorporateRequest({
        title: modalEvent._id
          ? `Speaker Nomination — ${modalEvent.title}`
          : `Speaker Nomination — ${form.topic.trim()}`,
        pillarId: "visibility",
        requestType: "nomination",
        notes: composedNotes,
      });

      setModalEvent(null);
      await loadData();
      if (refreshDashboard) refreshDashboard();
      setFeedback({
        type: "success",
        text:
          res?.message ||
          "Speaker nomination submitted with status Submitted. Our editorial team will review your request.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.error ||
          "Failed to submit speaker nomination. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#0A66C2] block mb-1">
            Leadership &amp; Thought Leadership
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            Become a Speaker
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Nominate your organisation&apos;s CHROs and HR leaders as speakers or panelists for upcoming myHRSG events and webinars.
          </p>
        </div>

        <button
          type="button"
          disabled={!isCorpActive}
          onClick={() => openModal(null)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-50 disabled:cursor-not-allowed shrink-0 cursor-pointer"
        >
          <Plus size={15} />
          Submit Speaker Nomination
        </button>
      </div>

      {!isCorpActive && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs sm:text-sm text-amber-900">
          <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <span>
            Speaker nominations become active once your organisation&apos;s corporate membership status is Active.
          </span>
        </div>
      )}

      {feedback && !modalEvent && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold ${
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

      {/* Upcoming HR Events */}
      <section className="space-y-4">
        <h2 className="font-serif text-xl font-bold text-slate-900">
          Upcoming myHRSG Events &amp; Webinars
        </h2>

        {loading ? (
          <div className="bg-white rounded-[2rem] border border-slate-200 p-10 text-center">
            <Loader2 size={24} className="animate-spin text-primary mx-auto" />
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-sm text-rose-700">
            {error}
          </div>
        ) : events.length === 0 ? (
          <div className="bg-white rounded-[2rem] border border-slate-200 p-8 text-center">
            <Mic size={28} className="mx-auto text-slate-300 mb-3" />
            <p className="text-sm font-bold text-slate-800">
              No upcoming events currently listed
            </p>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              You can still submit a proactive speaker nomination for future HR roundtables and webinars.
            </p>
            <button
              type="button"
              disabled={!isCorpActive}
              onClick={() => openModal(null)}
              className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-[#0A66C2] disabled:opacity-50 cursor-pointer"
            >
              Submit General Nomination
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {events.map((ev) => (
              <div
                key={ev._id || ev.id}
                className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 text-[#0A66C2] border border-blue-100">
                    <Calendar size={11} />
                    {formatEventDate(ev.date)}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-slate-900">
                    {ev.title}
                  </h3>
                  {ev.location && (
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPin size={12} className="text-[#0A66C2]" />
                      {ev.location}
                    </p>
                  )}
                  {ev.mentorName && (
                    <p className="text-xs text-slate-600">
                      Featured Host / Mentor: <strong>{ev.mentorName}</strong>
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={!isCorpActive}
                    onClick={() => openModal(ev)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Mic size={14} />
                    Nominate Speaker for This Event
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Submitted Nominations History */}
      <section className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-slate-900">
            Submitted Speaker Nominations
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            {nominations.length} total
          </span>
        </div>

        {nominations.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No speaker nominations submitted by your organisation yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {nominations.map((req) => {
              const meta = CORPORATE_STATUS_META[req.status] || {
                label: req.status || "Submitted",
                className: "bg-slate-100 text-slate-700 border-slate-200",
              };
              return (
                <div
                  key={req.id}
                  className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{req.title}</p>
                    <p className="text-xs text-slate-600 whitespace-pre-line mt-1">
                      {req.notes}
                    </p>
                    {req.adminNotes && (
                      <p className="text-xs text-[#0A66C2] font-semibold mt-1.5">
                        Admin Note: {req.adminNotes}
                      </p>
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap self-start ${meta.className}`}
                  >
                    {meta.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Nomination Modal */}
      {modalEvent && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-[2rem] border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#0A66C2]">
                  Speaker Nomination
                </span>
                <h3 className="font-serif text-xl font-bold text-slate-900 mt-0.5">
                  {modalEvent.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalEvent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {feedback && feedback.type === "error" && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {feedback.text}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nominee Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.nomineeName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, nomineeName: e.target.value }))
                }
                placeholder="Speaker Name"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nominee Designation &amp; Department
              </label>
              <input
                type="text"
                value={form.nomineeDesignation}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    nomineeDesignation: e.target.value,
                  }))
                }
                placeholder="VP Human Resources / Head of Talent"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Proposed Speaking Topic <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.topic}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, topic: e.target.value }))
                }
                placeholder="e.g. Scaling Hybrid Leadership & Retention Culture"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Session Synopsis &amp; Speaker Bio
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, notes: e.target.value }))
                }
                placeholder="Key takeaways and brief speaker credentials..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalEvent(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Send size={14} />
                )}
                {submitting ? "Submitting..." : "Submit Nomination"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
