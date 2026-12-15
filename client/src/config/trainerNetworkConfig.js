/**
 * Single Source of Truth for the myHRSG Corporate Trainers Network (Phase 1).
 * No unapproved commercial fees or guaranteed assignment quotas are hard-coded.
 */

export const TRAINER_POSITIONING = {
  tagline: "Connecting Expertise. Creating Opportunities. Enabling Growth.",
  heroHeadline: "Empowering Trainers. Enabling Organizations. Connecting Talent.",
  heroSubheadline:
    "Join a curated network of corporate trainers, facilitators, and executive coaches trusted by India's growing HR & leadership ecosystem.",
  pricingPhaseNote:
    "Complimentary Trainer Membership in Phase 1 — subject to application review and profile verification. No guaranteed training assignments or fixed commercial fee commitments apply.",
  accreditationDisclaimer:
    '"Certified myHRSG Network Trainer" / recognition badges signify verified membership standing within the myHRSG ecosystem and are not an academic degree or government accreditation.',
};

export const TRAINER_SPECIALIZATIONS = [
  {
    id: "leadership-management",
    title: "Leadership & Management",
    description:
      "Leadership development, team management, strategic thinking, and managerial effectiveness.",
  },
  {
    id: "behavioural-soft-skills",
    title: "Behavioural & Soft Skills",
    description:
      "Communication, emotional intelligence, interpersonal impact, and conflict management.",
  },
  {
    id: "hr-od",
    title: "HR & Organizational Development",
    description:
      "HRBP capability, performance management, employee engagement, culture, and OD interventions.",
  },
  {
    id: "ai-digital-transformation",
    title: "AI & Digital Transformation",
    description:
      "Generative AI, AI in HR, digital workplace skills, and enterprise technology adoption.",
  },
  {
    id: "sales-business-excellence",
    title: "Sales & Business Excellence",
    description:
      "Consultative sales effectiveness, negotiation, key account growth, and customer experience.",
  },
  {
    id: "compliance-workplace",
    title: "Compliance & Workplace",
    description:
      "POSH awareness, workplace ethics, psychological & physical safety, and code of conduct.",
  },
  {
    id: "technical-functional",
    title: "Technical & Functional Skills",
    description:
      "IT, data analytics, finance, operations, and specialized domain expertise.",
  },
  {
    id: "executive-coaching-mentoring",
    title: "Executive Coaching & Mentoring",
    description:
      "CXO & senior leadership coaching, career transition coaching, and structured mentoring.",
  },
];

export const TRAINER_BENEFIT_PILLARS = [
  {
    id: "visibility-branding",
    title: "Visibility & Personal Branding",
    description:
      "Showcase your verified facilitator profile, core topics, and credentials inside the myHRSG public Trainer Directory.",
  },
  {
    id: "corporate-opportunities",
    title: "Corporate Training Opportunities",
    description:
      "Gain discovery access with HR leaders, L&D heads, and Corporate Member organisations looking for vetted facilitators.",
  },
  {
    id: "networking-collaboration",
    title: "Networking & Collaboration",
    description:
      "Connect with CHROs, TalentX peers, and co-facilitators across regional chapters and curated leadership roundtables.",
  },
  {
    id: "speaking-knowledge",
    title: "Speaking & Knowledge Sharing",
    description:
      "Contribute articles, webinar sessions, and expert panel perspectives to build thought leadership across the HR fraternity.",
  },
  {
    id: "learning-development",
    title: "Learning & Professional Development",
    description:
      "Stay ahead of enterprise L&D trends, AI-enabled facilitation, and evolving workplace expectations.",
  },
  {
    id: "recognition-rewards",
    title: "Recognition & Rewards",
    description:
      "Earn verified ecosystem badges and qualify for Featured Trainer & Excellence spotlights upon admin verification.",
  },
];

export const TRAINER_RECOGNITION_BADGES = [
  {
    id: "verified",
    label: "Verified Trainer",
    description:
      "Identity, LinkedIn profile, and facilitation background verified by the myHRSG review team.",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    id: "featured",
    label: "Featured Trainer",
    description:
      "Highlighted practitioner spotlighted in the directory and corporate member recommendations.",
    className: "bg-blue-50 text-[#0A66C2] border-blue-200",
  },
  {
    id: "guest_speaker",
    label: "Guest Speaker",
    description:
      "Recognized contributor at myHRSG webinars, HR conclaves, or leadership roundtables.",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    id: "excellence",
    label: "Trainer Excellence",
    description:
      "Recognized for sustained contribution and impactful facilitation within the myHRSG network.",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
];

export const TRAINER_COMPARISON_ROWS = [
  {
    feature: "Primary Focus",
    regularMember: "HR community networking, events & peer learning",
    corporateTrainer:
      "Corporate training discovery, personal branding & L&D ecosystem connect",
  },
  {
    feature: "Public Directory Listing",
    regularMember: "Private member directory only",
    corporateTrainer:
      "Approved public listing in Explore Trainers (after verification)",
  },
  {
    feature: "Specialization & Delivery Profile",
    regularMember: "Designation & company details",
    corporateTrainer:
      "Up to 8 specializations, delivery modes, languages & certifications",
  },
  {
    feature: "Recognition Badges",
    regularMember: "Member status badge",
    corporateTrainer:
      "Verified Trainer, Featured Trainer, Guest Speaker & Excellence badges",
  },
  {
    feature: "Corporate L&D Visibility",
    regularMember: "Peer event attendance",
    corporateTrainer:
      "Discoverable by organisations seeking external corporate trainers",
  },
  {
    feature: "Phase 1 Membership Fee",
    regularMember: "Complimentary (subject to approval)",
    corporateTrainer: "Complimentary in Phase 1 (subject to verification)",
  },
];

export const TRAINER_VERIFICATION_STAGES = [
  {
    step: "01",
    title: "Select Trainer on Login",
    description:
      "Choose 'Trainer' on the login screen via Google, LinkedIn, or Email OTP verification.",
  },
  {
    step: "02",
    title: "Complete Mandatory Onboarding",
    description:
      "Provide your full name, email, valid LinkedIn URL, city, 6-digit pincode, and profile photo along with training expertise.",
  },
  {
    step: "03",
    title: "Pending Admin Review",
    description:
      "Your application enters the review queue; unverified profiles remain hidden from the public directory.",
  },
  {
    step: "04",
    title: "Verification & Due Diligence",
    description:
      "The myHRSG review team validates your identity, LinkedIn background, and domain experience.",
  },
  {
    step: "05",
    title: "Approval & Badge Assignment",
    description:
      "Once approved, your profile goes live in Explore Trainers with your Verified Trainer standing.",
  },
  {
    step: "06",
    title: "Corporate Discovery & Spotlights",
    description:
      "Organisations browse your expertise, while you keep your bio, topics, and portfolio updated from your Trainer Dashboard.",
  },
];

export const DELIVERY_MODES = ["Online", "Offline", "Hybrid"];

export const getBadgeMeta = (badgeId) =>
  TRAINER_RECOGNITION_BADGES.find((b) => b.id === badgeId) || {
    id: badgeId,
    label: badgeId,
    className: "bg-slate-100 text-slate-700 border-slate-200",
  };

export const SPEAKING_TRACKS = [
  {
    id: "hr-conclave",
    title: "HR Conclave Speaker",
    eventType: "HR Conclave Speaker",
    format: "Keynote / Breakout Session",
    description:
      "Lead a practical practitioner keynote or leadership case-study session at flagship myHRSG conclaves.",
  },
  {
    id: "webinar-masterclass",
    title: "Conduct a Webinar / Masterclass",
    eventType: "Webinar",
    format: "60–90 Min Live Virtual",
    description:
      "Host an interactive topic deep-dive or hands-on capability masterclass for HR & L&D professionals.",
  },
  {
    id: "panel-moderator",
    title: "Panelist / Session Moderator",
    eventType: "Panel Discussion",
    format: "Virtual or In-Person Panel",
    description:
      "Bring balanced facilitation and cross-industry perspective to curated CHRO & L&D panel dialogues.",
  },
  {
    id: "knowledge-session",
    title: "Knowledge Session Contributor",
    eventType: "Masterclass",
    format: "Focused Peer Clinic",
    description:
      "Share frameworks, toolkits, or live diagnostics with corporate teams and fellow trainers.",
  },
];

export const SPEAKING_STATUS_META = {
  submitted: {
    label: "Submitted",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  under_review: {
    label: "Under Review",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  completed: {
    label: "Completed",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
  not_selected: {
    label: "Not Selected",
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

/**
 * Single shared helper for consistent Trainer experience display across
 * directory cards and detailed profile modals (never mismatched).
 */
export function getTrainerExperienceSummary(trainer) {
  const trainingYears = Math.max(
    0,
    Number(trainer?.trainingExperienceYears ?? 0) || 0
  );
  const totalYears = Math.max(
    0,
    Number(trainer?.totalExperienceYears ?? 0) || 0
  );
  const displayYears = trainingYears > 0 ? trainingYears : totalYears;
  const displayLabel =
    trainingYears > 0
      ? `${trainingYears} yrs training exp`
      : `${totalYears} yrs total exp`;
  return {
    trainingYears,
    totalYears,
    displayYears,
    displayLabel,
  };
}

export const KNOWLEDGE_HUB_RESOURCES = [
  {
    id: "kh-experiential-design",
    category: "Training Methodologies",
    format: "Playbook",
    duration: "15 min read",
    title: "Experiential & Action-Learning Blueprint for Adult Cohorts",
    summary:
      "Practical 70-20-10 facilitation structures, debrief prompts, and workplace transfer checklists for manager development.",
    actionLabel: "Apply Framework",
  },
  {
    id: "kh-ai-prompts",
    category: "AI Tools for Trainers",
    format: "Toolkit",
    duration: "Prompt Pack",
    title: "Using Generative AI for Needs Analysis & Role-Play Scenarios",
    summary:
      "Structured prompts to synthesize pre-workshop diagnostics, build domain-accurate case studies, and design post-session nudges.",
    actionLabel: "View Toolkit",
  },
  {
    id: "kh-session-canvas",
    category: "Session Design Templates",
    format: "Template",
    duration: "Workshop Canvas",
    title: "90-Minute & Full-Day Corporate Workshop Run-of-Show Canvas",
    summary:
      "Time-boxed facilitation template covering learning outcomes, engagement hooks, breakout instructions, and reflection closes.",
    actionLabel: "Use Structure",
  },
  {
    id: "kh-measurement-roi",
    category: "Training Methodologies",
    format: "Guide",
    duration: "12 min read",
    title: "Connecting Workshop Outcomes to L&D Impact Metrics",
    summary:
      "How to partner with HRBPs and L&D heads on pre/post capability baselines and 30-day manager follow-through.",
    actionLabel: "Read Guide",
  },
  {
    id: "kh-monthly-calendar",
    category: "Monthly Trainer Development Calendar",
    format: "Monthly Cadence",
    duration: "Upcoming Sessions",
    title: "Monthly Trainer Peer Clinic & Co-Design Circle",
    summary:
      "Monthly peer exchange for approved corporate trainers on facilitation craft, corporate buyer expectations, and AI fluency.",
    actionLabel: "Propose Topic",
    linkTo: "/trainer/speaking",
  },
  {
    id: "kh-proposal-checklist",
    category: "Session Design Templates",
    format: "Checklist",
    duration: "Quick Reference",
    title: "Enterprise Workshop Proposal & Outline Standards",
    summary:
      "Key sections corporate L&D teams expect in trainer profiles: audience tier, module durations, methodology, and measurable takeaways.",
    actionLabel: "Update Portfolio",
    linkTo: "/trainer/profile",
  },
];

export const calculateTrainerCompleteness = (trainer) => {
  if (!trainer) return { percent: 0, missing: [] };
  const checks = [
    { key: "profilePicture", label: "Profile Photo", ok: Boolean(trainer.profilePicture) },
    { key: "headline", label: "Professional Headline", ok: Boolean(trainer.headline) },
    { key: "designation", label: "Designation", ok: Boolean(trainer.designation) },
    { key: "bio", label: "Facilitator Bio", ok: Boolean(trainer.bio) },
    {
      key: "specializations",
      label: "Specializations",
      ok: (trainer.specializations || []).length > 0,
    },
    {
      key: "portfolioModules",
      label: "Training Portfolio Modules",
      ok: (trainer.portfolioModules || []).length > 0,
    },
    {
      key: "speakingTopics",
      label: "Speaking Topics",
      ok: (trainer.speakingTopics || []).length > 0,
    },
    {
      key: "certifications",
      label: "Certifications",
      ok: (trainer.certifications || []).length > 0,
    },
  ];
  const passed = checks.filter((c) => c.ok).length;
  return {
    percent: Math.round((passed / checks.length) * 100),
    missing: checks.filter((c) => !c.ok).map((c) => c.label),
  };
};

export const REQUIREMENT_STATUS_META = {
  submitted: {
    label: "Submitted",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  vetting: {
    label: "Vetting",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  open_for_trainers: {
    label: "Open for Trainers",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  shortlisting: {
    label: "Shortlisting",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  assigned: {
    label: "Assigned",
    className: "bg-blue-50 text-[#0A66C2] border-blue-200",
  },
  completed: {
    label: "Completed",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
  closed: {
    label: "Closed",
    className: "bg-slate-100 text-slate-500 border-slate-200",
  },
};

export const ASSIGNMENT_APPLICATION_STATUS_META = {
  submitted: {
    label: "Submitted",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  shortlisted: {
    label: "Shortlisted",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  selected: {
    label: "Selected",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  not_selected: {
    label: "Not Selected",
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

/**
 * Single shared helper for consistent Trainer experience display across
 * directory cards and detailed profile modals (never mismatched).
 */
export function getTrainerExperienceSummary(trainer) {
  const trainingYears = Math.max(
    0,
    Number(trainer?.trainingExperienceYears ?? 0) || 0
  );
  const totalYears = Math.max(
    0,
    Number(trainer?.totalExperienceYears ?? 0) || 0
  );
  const displayYears = trainingYears > 0 ? trainingYears : totalYears;
  const displayLabel =
    trainingYears > 0
      ? `${trainingYears} yrs training exp`
      : `${totalYears} yrs total exp`;
  return {
    trainingYears,
    totalYears,
    displayYears,
    displayLabel,
  };
}
