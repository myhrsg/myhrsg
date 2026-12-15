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
import {
  SPEAKING_STATUS_META,
  SPEAKING_TRACKS,
} from "../../config/trainerNetworkConfig.js";

function formatDate(val) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TrainerSpeaking() {
  const { setSpeakingCount } = useOutletContext();

  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    opportunityTitle: SPEAKING_TRACKS[0].title,
    eventType: SPEAKING_TRACKS[0].eventType,
    proposedTopic: "",
    abstract: "",
  });

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [data, eventsRes] = await Promise.all([
        api.getTrainerSpeakingApplications(),
        api.getEvents().catch(() => []),
      ]);
      const list = data.applications || [];
      setApplications(list);
      if (setSpeakingCount) setSpeakingCount(list.length);

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const allEvents = Array.isArray(eventsRes) ? eventsRes : [];
      setUpcomingEvents(
        allEvents.filter((ev) => {
          if (ev.type === "upcoming") return true;
          if (!ev.date) return false;
          const d = new Date(ev.date);
          return !Number.isNaN(d.getTime()) && d >= today;
        })
      );
    } catch (err) {
      setError(
        err?.response?.data?.error || "Failed to load speaking proposals."
      );
    } finally {
      setLoading(false);
    }
  }, [setSpeakingCount]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const openModalForTrack = (track) => {
    setForm({
      opportunityTitle: track.title,
      eventType: track.eventType,
      proposedTopic: "",
      abstract: "",
    });
    setFeedback(null);
    setModalOpen(true);
  };

  const openModalForEvent = (ev) => {
    setForm({
      opportunityTitle: ev.title,
      eventType: "HR Conclave Speaker",
      proposedTopic: "",
      abstract: "",
    });
    setFeedback(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setFeedback(null);
      const res = await api.createTrainerSpeakingApplication(form);
      setModalOpen(false);
      await loadApplications();
      setFeedback({
        type: "success",
        text:
          res.message || "Speaking proposal submitted with status Submitted.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err?.response?.data?.error ||
          "Could not submit speaking proposal. Please try again.",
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
            Thought Leadership
          </span>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            Events &amp; Speaking
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Propose webinars, masterclasses, and HR Conclave sessions to share your expertise with the myHRSG community.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModalForTrack(SPEAKING_TRACKS[1])}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] shrink-0 cursor-pointer"
        >
          <Plus size={15} />
          Submit Speaker / Webinar Proposal
        </button>
      </div>

      {feedback && !modalOpen && (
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

      {/* Live Upcoming HR Events */}
      <section className="space-y-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900">
            Upcoming HR Events &amp; Webinars
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Apply directly as a Speaker or Panelist for upcoming scheduled myHRSG community events.
          </p>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="bg-white rounded-[2rem] border border-slate-200 p-7 text-center text-xs sm:text-sm text-slate-500">
            No upcoming HR events scheduled yet. Select a curated speaking track below to submit a proactive session proposal.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcomingEvents.map((ev) => (
              <div
                key={ev._id || ev.id}
                className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <Calendar size={11} />
                    {formatDate(ev.date)}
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
                      Host / Keynote: <strong>{ev.mentorName}</strong>
                    </p>
                  )}
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => openModalForEvent(ev)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] transition-colors cursor-pointer"
                  >
                    <Mic size={13} />
                    Apply as Speaker / Panelist
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Curated Speaking Tracks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SPEAKING_TRACKS.map((track) => (
          <div
            key={track.id}
            className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#0A66C2] border border-blue-100 mb-3">
                <Mic size={11} />
                {track.format}
              </span>
              <h2 className="font-serif text-lg font-bold text-slate-900">
                {track.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                {track.description}
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => openModalForTrack(track)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#0A66C2] text-[#0A66C2] text-xs font-bold hover:bg-blue-50 transition-colors cursor-pointer"
              >
                Submit Proposal for This Track
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Proposals Tracker Table */}
      <section className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-slate-900">
            My Speaking Proposals
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            {applications.length} total
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center">
            <Loader2 size={24} className="animate-spin text-primary mx-auto" />
          </div>
        ) : error ? (
          <div className="p-6 text-sm text-rose-700">{error}</div>
        ) : applications.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            You haven&apos;t submitted any speaker or webinar proposals yet. Select a track above to propose a session.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-black uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Proposed Topic &amp; Track</th>
                  <th className="py-3.5 px-4">Format</th>
                  <th className="py-3.5 px-4">Submitted</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6">Review Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {applications.map((app) => {
                  const statusMeta = SPEAKING_STATUS_META[app.status] || {
                    label: app.status,
                    className: "bg-slate-100 text-slate-700 border-slate-200",
                  };
                  return (
                    <tr key={app.id} className="hover:bg-slate-50/60">
                      <td className="py-4 px-6">
                        <p className="font-bold text-slate-900">
                          {app.proposedTopic}
                        </p>
                        <p className="text-xs text-slate-500">
                          {app.opportunityTitle}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-600">
                        {app.eventType}
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-500 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={12} />
                          {formatDate(app.createdAt)}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-600">
                        {app.adminNotes || "Awaiting editorial review"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Proposal Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-[2rem] border border-slate-200 max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-slate-900">
                  Submit Speaker / Webinar Proposal
                </h3>
                {form.opportunityTitle && (
                  <p className="text-xs font-semibold text-[#0A66C2] mt-0.5">
                    For: {form.opportunityTitle}
                  </p>
                )}
                <p className="text-xs text-slate-500 mt-0.5">
                  Proposals are saved with status Submitted for editorial review.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {feedback?.type === "error" && (
              <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {feedback.text}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Event Format *
              </label>
              <select
                value={form.eventType}
                onChange={(e) =>
                  setForm({ ...form, eventType: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white"
              >
                <option value="Webinar">Webinar</option>
                <option value="Masterclass">Masterclass</option>
                <option value="Panel Discussion">Panel Discussion</option>
                <option value="HR Conclave Speaker">HR Conclave Speaker</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Proposed Session Topic *
              </label>
              <input
                type="text"
                required
                value={form.proposedTopic}
                onChange={(e) =>
                  setForm({ ...form, proposedTopic: e.target.value })
                }
                placeholder="e.g., Practical AI Fluency Playbook for Mid-Level HRBPs"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Session Abstract &amp; Takeaways
              </label>
              <textarea
                rows={4}
                value={form.abstract}
                onChange={(e) =>
                  setForm({ ...form, abstract: e.target.value })
                }
                placeholder="Describe target audience, key learning takeaways, and interactive format..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0A66C2] text-white text-xs font-bold hover:bg-[#08529b] disabled:opacity-60"
              >
                <Send size={14} />
                {submitting ? "Submitting..." : "Submit Proposal"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
