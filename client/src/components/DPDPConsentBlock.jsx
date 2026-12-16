import React, { useState } from "react";
import { AlertCircle, ExternalLink, Eye, ShieldCheck, X } from "lucide-react";
import { getLegalDoc } from "../config/dpdpLegalContent.js";

/**
 * Reusable DPDP Act consent block with required & optional checkboxes,
 * inline Quick View modal (preserves form state), and new-tab links.
 * Opening a doc or link NEVER auto-checks any consent checkbox.
 */
export default function DPDPConsentBlock({
  variant = "trainer", // "trainer" | "corporate" | "individual"
  values,
  onChange,
  errors = {},
}) {
  const [modalSlug, setModalSlug] = useState(null);

  const isIndividual = variant === "individual";

  const items =
    variant === "corporate"
      ? [
          {
            field: "privacyNoticeAccepted",
            slug: "corporate-privacy-notice",
            required: true,
            type: "checkbox",
            labelPrefix: "I have read and agree to the",
            linkText: "Corporate Membership Privacy Notice",
            labelSuffix: "on behalf of my organisation.",
          },
          {
            field: "publicProfileConsent",
            slug: "corporate-public-profile",
            required: true,
            type: "checkbox",
            labelPrefix: "I authorise display of our",
            linkText: "Public Corporate Profile",
            labelSuffix: "upon admin approval.",
          },
          {
            field: "marketingConsent",
            slug: "corporate-marketing-consent",
            required: false,
            type: "checkbox",
            labelPrefix: "We opt in to receive",
            linkText: "Marketing Communications",
            labelSuffix: "from myHRSG (optional).",
          },
        ]
      : isIndividual
      ? [
          {
            field: "privacyNoticeAccepted",
            slug: "individual-privacy-notice",
            required: true,
            type: "checkbox",
            labelPrefix: "I have read and agree to the",
            linkText: "Individual Membership Privacy Notice",
            labelSuffix: ".",
          },
          {
            field: "publicProfileConsent",
            slug: "individual-public-profile",
            required: true,
            type: "radio_yes_no",
            labelPrefix: "Permission for",
            linkText: "Public Member Profile",
            labelSuffix:
              "display in the myHRSG directory upon approval (separate choice):",
          },
          {
            field: "marketingConsent",
            slug: "individual-marketing-consent",
            required: false,
            type: "checkbox",
            labelPrefix: "I agree to receive",
            linkText: "Marketing & Promotional Updates",
            labelSuffix: "from myHRSG (optional).",
          },
        ]
      : [
          {
            field: "privacyNoticeAccepted",
            slug: "trainer-privacy-notice",
            required: true,
            type: "checkbox",
            labelPrefix: "I have read and agree to the",
            linkText: "Trainer Membership Privacy Notice",
            labelSuffix: ".",
          },
          {
            field: "publicProfileConsent",
            slug: "trainer-public-profile",
            required: true,
            type: "checkbox",
            labelPrefix: "I grant",
            linkText: "Permission to Publish My Trainer Profile",
            labelSuffix:
              "in the restricted myHRSG directory (can be withdrawn anytime in Account & Privacy Settings).",
          },
          {
            field: "marketingConsent",
            slug: "trainer-marketing-consent",
            required: false,
            type: "checkbox",
            labelPrefix: "I agree to receive",
            linkText: "Marketing and Promotional Communications",
            labelSuffix: "from myHRSG (optional).",
          },
        ];

  const activeDoc = modalSlug ? getLegalDoc(modalSlug) : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-700">
          <ShieldCheck size={16} className="text-[#0A66C2]" />
          <span>Privacy &amp; DPDP Consent</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {items.map((item) => {
            const doc = getLegalDoc(item.slug);
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => setModalSlug(item.slug)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-[#0A66C2] hover:border-[#0A66C2] transition-colors cursor-pointer"
              >
                <Eye size={11} />
                {doc?.shortLabel || item.linkText}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item) => {
          const checked = Boolean(values[item.field]);
          const errMsg = errors[item.field];
          const doc = getLegalDoc(item.slug);

          return (
            <div
              key={item.field}
              data-field={item.field}
              className={`rounded-xl p-3 border transition-colors ${
                errMsg
                  ? "bg-rose-50/70 border-red-500"
                  : "bg-white border-slate-200"
              }`}
            >
              {item.type === "radio_yes_no" ? (
                <div className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <div>
                    {item.required && (
                      <span className="text-red-500 font-black mr-1">*</span>
                    )}
                    {item.labelPrefix}{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setModalSlug(item.slug);
                      }}
                      className="font-bold text-[#0A66C2] underline underline-offset-2 hover:text-[#084d91] cursor-pointer"
                    >
                      {item.linkText}
                    </button>{" "}
                    <a
                      href={doc?.path || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open in new tab"
                      className="inline-flex items-center text-slate-400 hover:text-[#0A66C2] align-middle ml-0.5"
                    >
                      <ExternalLink size={12} />
                    </a>{" "}
                    {item.labelSuffix}
                  </div>
                  <div className="flex flex-wrap items-center gap-4 pt-0.5">
                    <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
                      <input
                        type="radio"
                        name={item.field}
                        checked={values[item.field] === true}
                        onChange={() => onChange(item.field, true)}
                        className="w-4 h-4 text-[#0A66C2] border-slate-300 focus:ring-[#0A66C2]"
                      />
                      <span>Yes — Allow Public Profile</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
                      <input
                        type="radio"
                        name={item.field}
                        checked={values[item.field] === false}
                        onChange={() => onChange(item.field, false)}
                        className="w-4 h-4 text-[#0A66C2] border-slate-300 focus:ring-[#0A66C2]"
                      />
                      <span>No — Keep Private</span>
                    </label>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor={item.field}
                  className="flex items-start gap-3 cursor-pointer text-xs sm:text-sm text-slate-700 leading-relaxed"
                >
                  <input
                    id={item.field}
                    name={item.field}
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChange(item.field, e.target.checked)}
                    className="mt-1 w-4 h-4 rounded border-slate-300 text-[#0A66C2] focus:ring-[#0A66C2] shrink-0"
                  />
                  <span>
                    {item.required && (
                      <span className="text-red-500 font-black mr-1">*</span>
                    )}
                    {item.labelPrefix}{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setModalSlug(item.slug);
                      }}
                      className="font-bold text-[#0A66C2] underline underline-offset-2 hover:text-[#084d91] cursor-pointer"
                    >
                      {item.linkText}
                    </button>{" "}
                    <a
                      href={doc?.path || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open in new tab"
                      className="inline-flex items-center text-slate-400 hover:text-[#0A66C2] align-middle ml-0.5"
                    >
                      <ExternalLink size={12} />
                    </a>{" "}
                    {item.labelSuffix}
                  </span>
                </label>
              )}

              {errMsg && (
                <p className="mt-1.5 ml-7 text-xs font-bold text-red-600 flex items-center gap-1">
                  <AlertCircle size={12} />
                  {errMsg}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Inline Quick View Modal (never loses user's entered form data) */}
      {activeDoc && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-[2rem] border border-slate-200 max-w-xl w-full p-6 sm:p-7 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-[#0A66C2]">
                  {activeDoc.category}
                </p>
                <h3 className="font-serif text-xl font-bold text-slate-900 mt-0.5">
                  {activeDoc.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalSlug(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                aria-label="Close legal notice"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {activeDoc.intro}
            </p>

            <div className="space-y-3">
              {activeDoc.sections.map((sec) => (
                <div key={sec.heading}>
                  <h4 className="font-bold text-xs sm:text-sm text-slate-900">
                    {sec.heading}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed mt-0.5">
                    {sec.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <a
                href={activeDoc.path}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0A66C2] hover:underline"
              >
                Open Full Page
                <ExternalLink size={12} />
              </a>

              <button
                type="button"
                onClick={() => setModalSlug(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
