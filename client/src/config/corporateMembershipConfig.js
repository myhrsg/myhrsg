/**
 * Single Source of Truth for myHRSG Corporate Membership tiers,
 * ecosystem pillars, benefit categories, and differentiating initiatives.
 * No unapproved commercial prices, fixed seat quotas, event credits,
 * or guaranteed speaking slots are hard-coded here.
 */

export const CORPORATE_DISCLAIMER =
  "Proposed membership structure; exact inclusions, representative seat limits, and commercial terms are confirmed upon onboarding.";

export const ECOSYSTEM_PILLARS = [
  {
    id: "knowledge",
    title: "Knowledge",
    subtitle: "Research, Benchmarks & Playbooks",
    description:
      "Access curated HR playbooks, industry benchmarks, policy insights, and peer-led roundtables to keep your people strategy ahead.",
  },
  {
    id: "networking",
    title: "Networking",
    subtitle: "HR Leaders & Peer Circles",
    description:
      "Build trusted peer connections with CHROs, HR leaders, and ecosystem decision-makers across India's major corporate hubs.",
  },
  {
    id: "visibility",
    title: "Visibility",
    subtitle: "Employer Brand & Spotlights",
    description:
      "Strengthen your employer brand through website listings, spotlight stories, leadership panels, and community showcases.",
  },
  {
    id: "talent",
    title: "Talent",
    subtitle: "TalentX & Capability Building",
    description:
      "Connect with the myHRSG TalentX trainer network and wider HR ecosystem to elevate capability building and talent engagement.",
  },
  {
    id: "business-opportunities",
    title: "Business Opportunities",
    subtitle: "Partnerships & Co-Creation",
    description:
      "Unlock strategic collaborations, B2B ecosystem partnerships, and co-hosted initiatives with forward-thinking organizations.",
  },
];

export const CORPORATE_BENEFIT_CATEGORIES = [
  {
    number: "01",
    pillarId: "networking",
    title: "Exclusive Networking & Community Access",
    summary:
      "Connect with senior HR practitioners, chapter leads, and decision-makers in curated peer forums and community meetups.",
  },
  {
    number: "02",
    pillarId: "knowledge",
    title: "Learning & Knowledge Sharing",
    summary:
      "Receive HR knowledge updates, curated newsletters, webinars, and practical frameworks shaping modern workplaces.",
  },
  {
    number: "03",
    pillarId: "talent",
    title: "Training & Development Connect (myHRSG TalentX)",
    summary:
      "Tap into the myHRSG TalentX network of vetted L&D facilitators, coaches, and capability-building specialists.",
  },
  {
    number: "04",
    pillarId: "visibility",
    title: "Corporate Branding & Visibility",
    summary:
      "Showcase your organization's culture, HR milestones, and brand presence across myHRSG digital touchpoints and events.",
  },
  {
    number: "05",
    pillarId: "visibility",
    title: "Leadership & Speaker Opportunities",
    summary:
      "Nominate your HR and business leaders for speaking slots, panel discussions, webinars, and podcast features.",
  },
  {
    number: "06",
    pillarId: "business-opportunities",
    title: "Business & Partnership Opportunities",
    summary:
      "Explore co-branded initiatives, strategic event sponsorships, and cross-organization collaboration programs.",
  },
  {
    number: "07",
    pillarId: "talent",
    title: "Talent & HR Ecosystem",
    summary:
      "Engage with an active pan-India HR talent and practitioner network driving best practices and community referrals.",
  },
  {
    number: "08",
    pillarId: "visibility",
    title: "Recognition & Corporate Engagement",
    summary:
      "Gain visibility for people-first initiatives, social impact contributions, and featured corporate success stories.",
  },
];

export const CORPORATE_TIERS = [
  {
    id: "associate",
    name: "Corporate Associate",
    tagline: "Entry connection to the myHRSG ecosystem",
    badge: "Foundation",
    highlighted: false,
    seatPolicyNote: "Representative seats & terms confirmed upon onboarding",
    features: [
      "Corporate listing on the myHRSG website",
      "Access to selected community events & webinars",
      "HR knowledge updates & curated newsletters",
      "Ecosystem networking opportunities",
    ],
    pillarEntitlements: {
      knowledge: [
        "HR knowledge updates & curated newsletters",
        "Access to selected community webinars & learning briefings",
      ],
      networking: [
        "Ecosystem networking opportunities across community forums",
        "Access to selected community events",
      ],
      visibility: [
        "Corporate listing on the myHRSG website directory",
      ],
      talent: [
        "Connection to the wider myHRSG HR practitioner ecosystem",
      ],
      "business-opportunities": [
        "Open invitation to explore community collaborations",
      ],
    },
  },
  {
    id: "plus",
    name: "Corporate Plus",
    tagline: "Expanded visibility, TalentX access & thought leadership",
    badge: "Most Popular",
    highlighted: true,
    seatPolicyNote: "Representative seats & terms confirmed upon onboarding",
    features: [
      "All Corporate Associate benefits included",
      "Preferential event participation across chapters",
      "Access to the myHRSG TalentX trainer network",
      "Corporate branding & thought leadership opportunities",
      "Speaker & podcast nominations for leaders",
      "Priority access to selected HR roundtables",
    ],
    pillarEntitlements: {
      knowledge: [
        "All Corporate Associate knowledge updates & webinars",
        "Priority access to selected HR roundtables & learning sessions",
      ],
      networking: [
        "Preferential event participation across myHRSG chapters",
        "Priority access to selected HR roundtables",
      ],
      visibility: [
        "Corporate listing, branding & thought leadership opportunities",
        "Speaker & podcast nominations for your HR leaders",
      ],
      talent: [
        "Access to the myHRSG TalentX trainer & facilitator network",
        "Wider HR talent & practitioner ecosystem engagement",
      ],
      "business-opportunities": [
        "Co-branded thought leadership & ecosystem engagement opportunities",
      ],
    },
  },
  {
    id: "premier",
    name: "Corporate Premier",
    tagline: "Flagship leadership, hosting & strategic partnership",
    badge: "Flagship",
    highlighted: false,
    seatPolicyNote: "Representative seats & terms confirmed upon onboarding",
    features: [
      "All Corporate Plus benefits included",
      "Priority speaking & event hosting opportunities",
      "Dedicated corporate networking sessions",
      "Featured corporate success stories & spotlights",
      "Strategic partnership & collaboration opportunities",
      "Priority access to selected flagship events",
    ],
    pillarEntitlements: {
      knowledge: [
        "All Corporate Plus knowledge & roundtable privileges",
        "Priority participation in flagship thought-leadership forums",
      ],
      networking: [
        "Dedicated corporate networking sessions",
        "Priority access to selected flagship events & leadership circles",
      ],
      visibility: [
        "Priority speaking & event hosting opportunities",
        "Featured corporate success stories & brand spotlights",
      ],
      talent: [
        "Full TalentX trainer network connect & custom L&D exploration",
        "Leadership showcase across the pan-India HR ecosystem",
      ],
      "business-opportunities": [
        "Strategic partnership & bespoke collaboration opportunities",
        "Co-hosting opportunities for flagship community initiatives",
      ],
    },
  },
];

/**
 * launchStatus: "planned" | "upcoming" | "available"
 */
export const CORPORATE_INITIATIVES = [
  {
    id: "hr-leaders-circle",
    pillarId: "networking",
    title: "HR Leaders Circle",
    launchStatus: "upcoming",
    description:
      "Closed-door peer roundtables bringing CHROs and senior HR heads together for candid dialogue on talent and culture.",
  },
  {
    id: "corporate-hr-showcase",
    pillarId: "visibility",
    title: "Corporate HR Showcase",
    launchStatus: "upcoming",
    description:
      "Dedicated spotlight sessions where member organizations share impactful people initiatives, case studies, and transformations.",
  },
  {
    id: "hr-benchmarking-forum",
    pillarId: "knowledge",
    title: "HR Benchmarking Forum",
    launchStatus: "planned",
    description:
      "Collaborative benchmarking exchanges covering compensation trends, hybrid policies, retention, and L&D metrics.",
  },
  {
    id: "ask-the-experts",
    pillarId: "talent",
    relatedPillars: ["knowledge", "talent"],
    title: "Ask the Experts",
    launchStatus: "upcoming",
    description:
      "Interactive advisory clinics with seasoned HR veterans, labor-law specialists, and TalentX domain mentors.",
  },
  {
    id: "corporate-connect-day",
    pillarId: "business-opportunities",
    relatedPillars: ["networking", "business-opportunities"],
    title: "Corporate Connect Day",
    launchStatus: "planned",
    description:
      "Curated multi-company networking days designed to foster partnerships, knowledge exchange, and regional collaboration.",
  },
  {
    id: "knowledge-vault",
    pillarId: "knowledge",
    title: "myHRSG Knowledge Vault",
    launchStatus: "planned",
    description:
      "A centralized digital library of HR playbooks, templates, webinar recordings, and research insights for corporate teams.",
  },
];

export const LAUNCH_STATUS_META = {
  available: {
    label: "Available",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  upcoming: {
    label: "Upcoming",
    className: "bg-blue-50 text-[#0A66C2] border-blue-200",
  },
  planned: {
    label: "Planned",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

export const CORPORATE_STATUS_META = {
  available: {
    label: "Available",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  registration_open: {
    label: "Registration open",
    className: "bg-blue-50 text-[#0A66C2] border-blue-200",
  },
  submitted: {
    label: "Submitted",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  under_review: {
    label: "Under review",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  confirmed: {
    label: "Confirmed",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  upcoming: {
    label: "Upcoming",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  completed: {
    label: "Completed",
    className: "bg-slate-100 text-slate-700 border-slate-200",
  },
  action_required: {
    label: "Action required",
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
  not_currently_available: {
    label: "Not currently available",
    className: "bg-slate-100 text-slate-500 border-slate-200",
  },
};

export const CORPORATE_REQUEST_TYPE_LABELS = {
  registration: "Registration",
  nomination: "Nomination",
  trainer_request: "TalentX Connect",
  showcase: "Corporate Showcase",
  benefit_request: "Benefit Inquiry",
};

export const getTierConfig = (tierId) =>
  CORPORATE_TIERS.find((t) => t.id === tierId) || CORPORATE_TIERS[0];

export const getPillarConfig = (pillarSlug) =>
  ECOSYSTEM_PILLARS.find((p) => p.id === pillarSlug) || null;

export const CORPORATE_DIRECTORY_CATEGORIES = [
  "Academia & Education",
  "HR Technology & Digital Solutions",
  "Recruitment, Staffing & Talent Solutions",
  "Background Verification & Assessments",
  "Learning, Training & Development",
  "Payroll, Compliance & HR Outsourcing",
  "Insurance, Benefits & Employee Wellness",
  "Corporate Gifting, Rewards & Merchandise",
  "MICE, Hospitality & Event Venues",
  "Corporate Banking & Financial Services",
  "HR Consulting, Legal & Compliance Advisory",
  "HR Media, Publications & Knowledge Partners",
  "CSR, NGOs & Social Impact Partners",
];

export const RELATIONSHIP_TYPES = [
  "MoU Institution",
  "Partner",
  "Sponsor",
];

export const CONNECTION_STATUS_META = {
  New: {
    label: "New",
    className: "bg-sky-50 text-sky-700 border-sky-200",
  },
  "Under Review": {
    label: "Under Review",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  "More Information Required": {
    label: "More Information Required",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  "Introduction in Progress": {
    label: "Introduction in Progress",
    className: "bg-blue-50 text-[#0A66C2] border-blue-200",
  },
  Completed: {
    label: "Completed",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  Declined: {
    label: "Declined",
    className: "bg-rose-50 text-rose-700 border-rose-200",
  },
  Cancelled: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-600 border-slate-200",
  },
};
