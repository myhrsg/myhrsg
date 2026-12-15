import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import SEOHead from "../../components/SEOHead.jsx";
import { getLegalDoc } from "../../config/dpdpLegalContent.js";

export default function DPDPLegalPage({ slug }) {
  const doc = getLegalDoc(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!doc) {
    return (
      <div className="min-h-screen bg-slate-50 pt-32 pb-20 px-4 flex items-center justify-center">
        <SEOHead
          title="Legal Document Not Found – myHRSG"
          description="Legal notice page."
          path={`/legal/${slug || ""}`}
          noindex
        />
        <div className="bg-white rounded-2xl border border-slate-200 p-8 max-w-md text-center">
          <h1 className="font-serif text-2xl font-bold text-slate-900 mb-3">
            Notice Not Found
          </h1>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0A66C2] hover:underline"
          >
            <ArrowLeft size={15} />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pt-32 pb-16 px-4 sm:px-6 lg:px-8">
      <SEOHead
        title={`${doc.title} – myHRSG`}
        description={doc.intro}
        path={doc.path}
        noindex
      />

      <main className="max-w-4xl mx-auto bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-slate-200">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <Link
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A66C2] hover:text-[#084d91] transition-colors"
            to="/privacy-policy"
          >
            <ArrowLeft size={15} />
            All Privacy Policies
          </Link>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-[#0A66C2] border border-blue-100">
            <ShieldCheck size={13} />
            DPDP Act 2023 Notice
          </span>
        </div>

        <header className="border-b border-slate-200 pb-6 mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0A66C2] mb-2">
            {doc.category}
          </p>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight">
            {doc.title}
          </h1>
          <p className="mt-2 text-sm text-slate-500 font-medium">
            Last updated: <time>{doc.updatedAt}</time>
          </p>
        </header>

        <article className="space-y-6 text-slate-600 leading-relaxed">
          <p className="text-base sm:text-lg text-slate-700">{doc.intro}</p>

          {doc.sections.map((sec) => (
            <section key={sec.heading}>
              <h2 className="text-xl font-serif font-bold text-slate-900 mt-6 mb-2">
                {sec.heading}
              </h2>
              <p className="text-sm sm:text-base">{sec.body}</p>
            </section>
          ))}

          <div className="mt-10 p-6 bg-slate-50 border border-slate-200 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Data Protection Queries &amp; Withdrawal Requests
              </p>
              <p className="text-sm text-slate-600">
                Contact: hello@myhrsg.org
              </p>
            </div>
            <Link
              to="/contact"
              className="px-5 py-2.5 bg-[#0A66C2] hover:bg-[#084d91] text-white text-sm font-semibold rounded-xl transition-all"
            >
              Contact myHRSG
            </Link>
          </div>
        </article>
      </main>
    </div>
  );
}
