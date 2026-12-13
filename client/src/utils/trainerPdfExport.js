import {
  getBadgeMeta,
  TRAINER_POSITIONING,
} from "../config/trainerNetworkConfig.js";

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * Generates a branded A4 myHRSG Corporate Trainers Network PDF dossier
 * via browser Print-to-PDF. Strictly omits private fields (commercialsNote,
 * email, pincode) so trainers can share directly with corporate clients.
 */
export function downloadTrainerPortfolioPdf(trainer) {
  if (!trainer || typeof window === "undefined") return false;

  const badges = (trainer.recognitionBadges || []).map((id) =>
    getBadgeMeta(id)
  );
  const modules = trainer.portfolioModules || [];
  const specs = trainer.specializations || [];
  const speakingTopics = trainer.speakingTopics || [];
  const clients = trainer.corporateClientsServed || [];
  const certifications = trainer.certifications || [];
  const languages = trainer.languages || [];
  const deliveryModes = trainer.deliveryModes || [];

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(trainer.name)} — myHRSG Trainer Portfolio</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, Arial, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 0;
      line-height: 1.5;
      background: #ffffff;
    }
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 14px;
      border-bottom: 2px solid #0A66C2;
      margin-bottom: 20px;
    }
    .brand {
      font-size: 18px;
      font-weight: 800;
      letter-spacing: -0.5px;
      color: #0f172a;
    }
    .brand span { color: #0A66C2; }
    .brand-sub {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.4px;
      color: #64748b;
    }
    .hero {
      display: flex;
      gap: 18px;
      align-items: center;
      margin-bottom: 18px;
    }
    .avatar {
      width: 88px;
      height: 88px;
      border-radius: 16px;
      object-fit: cover;
      border: 1px solid #cbd5e1;
      flex-shrink: 0;
    }
    h1 {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 24px;
      margin: 0 0 4px;
      color: #0f172a;
    }
    .headline {
      font-size: 13px;
      font-weight: 700;
      color: #0A66C2;
      margin: 0 0 4px;
    }
    .meta-line {
      font-size: 12px;
      color: #475569;
      margin: 0;
    }
    .badges {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 10px;
      font-weight: 700;
      background: #eff6ff;
      color: #0A66C2;
      border: 1px solid #bfdbfe;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 12px;
      margin-bottom: 18px;
      font-size: 11px;
    }
    .stat-label {
      color: #64748b;
      text-transform: uppercase;
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.6px;
      display: block;
    }
    .stat-val {
      font-weight: 700;
      color: #0f172a;
      font-size: 12px;
    }
    h2 {
      font-family: Georgia, "Times New Roman", serif;
      font-size: 15px;
      color: #0f172a;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 4px;
      margin: 16px 0 8px;
    }
    p { font-size: 12px; color: #334155; margin: 0 0 8px; }
    .pill-wrap {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 8px;
    }
    .pill {
      padding: 4px 10px;
      border-radius: 8px;
      background: #f1f5f9;
      color: #1e293b;
      font-size: 11px;
      font-weight: 600;
    }
    .module-card {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 10px 12px;
      margin-bottom: 10px;
      page-break-inside: avoid;
    }
    .module-title {
      font-weight: 700;
      font-size: 13px;
      color: #0f172a;
      margin-bottom: 4px;
    }
    .module-meta {
      font-size: 11px;
      color: #0A66C2;
      font-weight: 600;
      margin-bottom: 4px;
    }
    .two-col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }
    .footer {
      margin-top: 20px;
      padding-top: 10px;
      border-top: 1px solid #e2e8f0;
      font-size: 10px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }
  </style>
</head>
<body>
  <div class="header-bar">
    <div>
      <div class="brand">my<span>HRSG</span> Corporate Trainers Network</div>
      <div class="brand-sub">${escapeHtml(TRAINER_POSITIONING.tagline)}</div>
    </div>
    <div style="text-align:right; font-size:11px; color:#475569;">
      <div><strong>Verified Trainer Portfolio</strong></div>
      <div>www.myhrsg.org/trainers</div>
    </div>
  </div>

  <div class="hero">
    ${
      trainer.profilePicture
        ? `<img class="avatar" src="${escapeHtml(trainer.profilePicture)}" alt="${escapeHtml(trainer.name)}" />`
        : ""
    }
    <div>
      <h1>${escapeHtml(trainer.name)}</h1>
      ${trainer.headline ? `<p class="headline">${escapeHtml(trainer.headline)}</p>` : ""}
      <p class="meta-line">
        <strong>${escapeHtml(trainer.designation)}</strong> &bull; ${escapeHtml(
    trainer.organizationOrIndependent || "Independent Trainer"
  )} &bull; ${escapeHtml(trainer.city)}
      </p>
      ${
        trainer.linkedinUrl
          ? `<p class="meta-line" style="margin-top:2px;">LinkedIn: ${escapeHtml(trainer.linkedinUrl)}</p>`
          : ""
      }
      ${
        badges.length > 0
          ? `<div class="badges">${badges
              .map((b) => `<span class="badge">${escapeHtml(b.label)}</span>`)
              .join("")}</div>`
          : ""
      }
    </div>
  </div>

  <div class="stats-grid">
    <div>
      <span class="stat-label">Total Experience</span>
      <span class="stat-val">${escapeHtml(trainer.totalExperienceYears ?? 0)} Years</span>
    </div>
    <div>
      <span class="stat-label">Training Experience</span>
      <span class="stat-val">${escapeHtml(trainer.trainingExperienceYears ?? 0)} Years</span>
    </div>
    <div>
      <span class="stat-label">Delivery Modes</span>
      <span class="stat-val">${escapeHtml(deliveryModes.join(", ") || "Online")}</span>
    </div>
    <div>
      <span class="stat-label">Languages</span>
      <span class="stat-val">${escapeHtml(languages.join(", ") || "English")}</span>
    </div>
  </div>

  ${
    trainer.bio
      ? `<h2>Facilitator Overview</h2><p>${escapeHtml(trainer.bio).replace(/\n/g, "<br/>")}</p>`
      : ""
  }

  ${
    specs.length > 0
      ? `<h2>Core Training Specializations</h2><div class="pill-wrap">${specs
          .map((s) => `<span class="pill">${escapeHtml(s)}</span>`)
          .join("")}</div>`
      : ""
  }

  ${
    modules.length > 0
      ? `<h2>Structured Training Portfolio &amp; Modules</h2>${modules
          .map(
            (m) => `<div class="module-card">
              <div class="module-title">${escapeHtml(m.title)}</div>
              <div class="module-meta">
                ${m.targetAudience ? `Audience: ${escapeHtml(m.targetAudience)}` : ""}
                ${m.targetAudience && m.duration ? " &bull; " : ""}
                ${m.duration ? `Duration: ${escapeHtml(m.duration)}` : ""}
              </div>
              ${m.methodology ? `<p><strong>Methodology:</strong> ${escapeHtml(m.methodology)}</p>` : ""}
              ${m.keyOutcomes ? `<p><strong>Key Outcomes:</strong> ${escapeHtml(m.keyOutcomes)}</p>` : ""}
            </div>`
          )
          .join("")}`
      : ""
  }

  <div class="two-col">
    <div>
      ${
        certifications.length > 0
          ? `<h2>Certifications &amp; Credentials</h2><p>${escapeHtml(
              certifications.join(", ")
            )}</p>`
          : ""
      }
      ${
        clients.length > 0
          ? `<h2>Corporate Clients Served</h2><p>${escapeHtml(
              clients.join(", ")
            )}</p>`
          : ""
      }
    </div>
    <div>
      ${
        speakingTopics.length > 0
          ? `<h2>Speaking &amp; Keynote Topics</h2><div class="pill-wrap">${speakingTopics
              .map((t) => `<span class="pill">${escapeHtml(t)}</span>`)
              .join("")}</div>`
          : ""
      }
      ${
        trainer.geographicalCoverage
          ? `<h2>Geographical Coverage</h2><p>${escapeHtml(
              trainer.geographicalCoverage
            )}</p>`
          : ""
      }
    </div>
  </div>

  <div class="footer">
    <span>${escapeHtml(TRAINER_POSITIONING.accreditationDisclaimer)}</span>
    <span style="white-space:nowrap;">Generated from myHRSG</span>
  </div>
</body>
</html>`;

  const printWin = window.open("", "_blank", "width=920,height=720");
  if (!printWin) {
    // Fallback download if popup blocked
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(trainer.name || "trainer").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-myhrsg-portfolio.html`;
    a.click();
    URL.revokeObjectURL(url);
    return true;
  }

  printWin.document.open();
  printWin.document.write(html);
  printWin.document.close();

  const triggerPrint = () => {
    try {
      printWin.focus();
      printWin.print();
    } catch {
      // ignore print dialog errors
    }
  };

  if (printWin.document.readyState === "complete") {
    setTimeout(triggerPrint, 350);
  } else {
    printWin.onload = () => setTimeout(triggerPrint, 350);
  }
  return true;
}
