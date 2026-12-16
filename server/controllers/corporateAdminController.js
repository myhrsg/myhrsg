import { CorporateInquiry } from "../models/CorporateInquiry.js";
import { Organisation } from "../models/Organisation.js";
import { OrganisationMember } from "../models/OrganisationMember.js";
import { CorporateOpportunity } from "../models/CorporateOpportunity.js";
import { CorporateRequest } from "../models/CorporateRequest.js";
import { ConnectionRequest, CONNECTION_STATUSES } from "../models/ConnectionRequest.js";
import { User } from "../models/User.js";
import { transporter, EMAIL_FROM } from "../config/email.js";
import { recordConsentBundle } from "./consentController.js";
import {
  ensureStarterOpportunities,
  logCorporateActivity,
  serializeOrganisation,
  serializeRepresentative,
} from "./corporateController.js";

const VALID_TIERS = ["associate", "plus", "premier"];
const VALID_MEMBERSHIP_STATUSES = ["active", "pending", "expired"];
const VALID_PROFILE_STATUSES = ["draft", "pending_review", "published"];
const VALID_REQUEST_STATUSES = [
  "available",
  "registration_open",
  "submitted",
  "under_review",
  "confirmed",
  "upcoming",
  "completed",
  "action_required",
  "not_currently_available",
];
const VALID_OPPORTUNITY_STATUSES = [
  "available",
  "registration_open",
  "upcoming",
  "not_currently_available",
];
const VALID_PILLARS = [
  "knowledge",
  "networking",
  "visibility",
  "talent",
  "business-opportunities",
];
const VALID_ACTION_TYPES = ["register", "nominate", "request_info", "view_only"];

const TIER_LABELS = {
  associate: "Corporate Associate",
  plus: "Corporate Plus",
  premier: "Corporate Premier",
};

const REQUEST_STATUS_LABELS = {
  available: "Available",
  registration_open: "Registration open",
  submitted: "Submitted",
  under_review: "Under review",
  confirmed: "Confirmed",
  upcoming: "Upcoming",
  completed: "Completed",
  action_required: "Action required",
  not_currently_available: "Not currently available",
};

const parseNullableDate = (val) => {
  if (val === undefined) return { provided: false, value: undefined };
  if (val === null || val === "") return { provided: true, value: null };
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) {
    return { provided: true, error: "Invalid date format." };
  }
  return { provided: true, value: d };
};

const parseNullableMaxReps = (val) => {
  if (val === undefined) return { provided: false, value: undefined };
  if (val === null || val === "") return { provided: true, value: null };
  const n = Number(val);
  if (!Number.isInteger(n) || n < 1) {
    return {
      provided: true,
      error: "Representative limit must be a positive whole number or blank.",
    };
  }
  return { provided: true, value: n };
};

const sendOnboardingWelcomeEmail = ({
  toEmail,
  contactName,
  companyName,
  tier,
  validUntil,
}) => {
  const loginUrl = `${process.env.CLIENT_URL || "https://myhrsg.org"}/login`;
  const tierLabel = TIER_LABELS[tier] || tier;
  const validityText = validUntil
    ? `Valid until: ${new Date(validUntil).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })}`
    : "Validity: Confirmed per onboarding schedule";

  return transporter
    .sendMail({
      from: EMAIL_FROM,
      to: toEmail,
      subject: `Welcome to myHRSG Corporate Membership — ${companyName}`,
      text: [
        `Hi ${contactName || "there"},`,
        ``,
        `Your organisation, ${companyName}, has been onboarded to myHRSG Corporate Membership (${tierLabel}).`,
        validityText,
        ``,
        `You have been assigned as the Corporate Account Admin. Sign in using your email (${toEmail}) to complete your company profile, invite nominated representatives, and explore member opportunities:`,
        `${loginUrl}`,
        ``,
        `– Team myHRSG`,
        `https://myhrsg.org`,
      ].join("\n"),
    })
    .catch((err) => console.error("Corporate onboarding email error:", err));
};

const sendRequestStatusUpdateEmail = ({
  toEmail,
  memberName,
  orgName,
  requestTitle,
  status,
  adminNotes,
  scheduledDate,
}) => {
  if (!toEmail) return;
  const activityUrl = `${
    process.env.CLIENT_URL || "https://myhrsg.org"
  }/corporate/activity`;
  const statusLabel = REQUEST_STATUS_LABELS[status] || status;

  return transporter
    .sendMail({
      from: EMAIL_FROM,
      to: toEmail,
      subject: `myHRSG Corporate Request Update: ${requestTitle} (${statusLabel})`,
      text: [
        `Hi ${memberName || "there"},`,
        ``,
        `There is an update on "${requestTitle}" for ${orgName}.`,
        `Current Status: ${statusLabel}`,
        scheduledDate
          ? `Scheduled Date: ${new Date(scheduledDate).toLocaleDateString(
              "en-IN",
              { day: "numeric", month: "short", year: "numeric" }
            )}`
          : null,
        adminNotes ? `Team Notes: ${adminNotes}` : null,
        ``,
        `View full details in your Corporate Dashboard:`,
        `${activityUrl}`,
        ``,
        `– Team myHRSG`,
      ]
        .filter((line) => line !== null)
        .join("\n"),
    })
    .catch((err) => console.error("Corporate request status email error:", err));
};

const provisionCorpAdminAndOrganisation = async ({
  companyName,
  website = "",
  contactName,
  workEmail,
  designation = "",
  tier = "associate",
  membershipStatus = "active",
  validFrom = null,
  validUntil = null,
  maxRepresentatives = null,
  privacyNoticeAccepted = false,
  publicProfileConsent = false,
  marketingConsent = false,
  consentUpdatedAt = null,
  actorUser,
}) => {
  const normalizedTier = VALID_TIERS.includes(tier) ? tier : "associate";
  const normalizedMembershipStatus = VALID_MEMBERSHIP_STATUSES.includes(
    membershipStatus
  )
    ? membershipStatus
    : "active";
  const normalizedEmail = String(workEmail).trim().toLowerCase();
  const trimmedCompany = String(companyName).trim();
  const trimmedContact = String(contactName).trim();
  const trimmedDesignation = String(designation || "").trim();

  const organisation = await Organisation.create({
    name: trimmedCompany,
    website: String(website || "").trim(),
    tier: normalizedTier,
    membershipStatus: normalizedMembershipStatus,
    profileStatus: "draft",
    validFrom,
    validUntil,
    maxRepresentatives,
    privacyNoticeAccepted: Boolean(privacyNoticeAccepted),
    publicProfileConsent: Boolean(publicProfileConsent),
    marketingConsent: Boolean(marketingConsent),
    consentUpdatedAt: consentUpdatedAt || new Date(),
  });

  // Safely locate or provision User without modifying existing individual user role/status
  let targetUser = await User.findOne({ email: normalizedEmail });
  if (!targetUser) {
    targetUser = await User.create({
      name: trimmedContact,
      email: normalizedEmail,
      company: trimmedCompany,
      position: trimmedDesignation,
      role: "member",
      status: "pending",
      profileComplete: false,
    });
  }

  const corpAdminMember = await OrganisationMember.create({
    organisationId: organisation._id,
    userId: targetUser._id,
    role: "corp_admin",
    designation: trimmedDesignation,
    status: "active",
    invitedBy: actorUser?._id || null,
    activatedAt: new Date(),
  });

  await corpAdminMember.populate("userId", "name email position profileImage");

  await recordConsentBundle({
    accountId: organisation._id,
    accountType: "corporate_org",
    actorUserId: actorUser?._id || corpAdminMember.userId?._id,
    email: normalizedEmail,
    name: trimmedCompany,
    captureSource: "corporate_onboarding",
    privacyNoticeAccepted: Boolean(privacyNoticeAccepted),
    publicProfileConsent: Boolean(publicProfileConsent),
    marketingConsent: Boolean(marketingConsent),
  });

  await logCorporateActivity({
    organisationId: organisation._id,
    actorUserId: actorUser?._id || null,
    actorName: actorUser?.name || "myHRSG Admin",
    type: "organisation_onboarded",
    title: `Organisation onboarded (${TIER_LABELS[normalizedTier]})`,
    description: `Primary admin: ${targetUser.name} (${normalizedEmail})`,
    pillar: "networking",
    status: "approved",
  });

  sendOnboardingWelcomeEmail({
    toEmail: normalizedEmail,
    contactName: targetUser.name || trimmedContact,
    companyName: trimmedCompany,
    tier: normalizedTier,
    validUntil,
  });

  return { organisation, corpAdminMember };
};

// =========================================================================
// 1. CORPORATE INQUIRIES & ONBOARDING
// =========================================================================

export const getAdminInquiries = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== "all") {
      filter.status = status;
    }

    let inquiries = await CorporateInquiry.find(filter)
      .populate("onboardedOrganisationId", "name tier membershipStatus")
      .sort({ createdAt: -1 });

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      inquiries = inquiries.filter((inq) =>
        [inq.companyName, inq.contactName, inq.workEmail, inq.designation]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(q))
      );
    }

    res.json({
      inquiries: inquiries.map((inq) => ({
        id: inq._id.toString(),
        companyName: inq.companyName,
        contactName: inq.contactName,
        workEmail: inq.workEmail,
        phone: inq.phone,
        designation: inq.designation || "",
        preferredTier: inq.preferredTier,
        teamSize: inq.teamSize || "",
        message: inq.message || "",
        status: inq.status || "new",
        adminNotes: inq.adminNotes || "",
        privacyNoticeAccepted: Boolean(inq.privacyNoticeAccepted),
        publicProfileConsent: Boolean(inq.publicProfileConsent),
        marketingConsent: Boolean(inq.marketingConsent),
        consentUpdatedAt: inq.consentUpdatedAt || null,
        onboardedOrganisation: inq.onboardedOrganisationId
          ? {
              id: inq.onboardedOrganisationId._id.toString(),
              name: inq.onboardedOrganisationId.name,
              tier: inq.onboardedOrganisationId.tier,
              membershipStatus: inq.onboardedOrganisationId.membershipStatus,
            }
          : null,
        createdAt: inq.createdAt,
      })),
    });
  } catch (error) {
    console.error("getAdminInquiries error:", error);
    res.status(500).json({ error: "Failed to load corporate inquiries." });
  }
};

export const updateAdminInquiryStatus = async (req, res) => {
  try {
    const { inquiryId } = req.params;
    const { status, adminNotes } = req.body;

    const allowed = [
      "new",
      "contacted",
      "approved",
      "rejected",
      "onboarded",
      "archived",
    ];
    if (status !== undefined && !allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid inquiry status." });
    }

    const inquiry = await CorporateInquiry.findById(inquiryId);
    if (!inquiry) {
      return res.status(404).json({ error: "Corporate inquiry not found." });
    }

    if (status !== undefined) inquiry.status = status;
    if (adminNotes !== undefined) inquiry.adminNotes = String(adminNotes).trim();
    await inquiry.save();

    res.json({
      message: "Inquiry updated.",
      inquiry: {
        id: inquiry._id.toString(),
        status: inquiry.status,
        adminNotes: inquiry.adminNotes,
      },
    });
  } catch (error) {
    console.error("updateAdminInquiryStatus error:", error);
    res.status(500).json({ error: "Failed to update corporate inquiry." });
  }
};

export const onboardFromInquiry = async (req, res) => {
  try {
    const { inquiryId } = req.params;
    const inquiry = await CorporateInquiry.findById(inquiryId);
    if (!inquiry) {
      return res.status(404).json({ error: "Corporate inquiry not found." });
    }

    if (inquiry.onboardedOrganisationId) {
      return res.status(409).json({
        error: "An organisation has already been created from this inquiry.",
      });
    }

    const {
      companyName,
      website,
      contactName,
      workEmail,
      designation,
      tier,
      membershipStatus,
      validFrom,
      validUntil,
      maxRepresentatives,
      adminNotes,
    } = req.body;

    const parsedFrom = parseNullableDate(validFrom);
    const parsedUntil = parseNullableDate(validUntil);
    const parsedMaxReps = parseNullableMaxReps(maxRepresentatives);

    if (parsedFrom.error || parsedUntil.error || parsedMaxReps.error) {
      return res.status(400).json({
        error: parsedFrom.error || parsedUntil.error || parsedMaxReps.error,
      });
    }

    const { organisation, corpAdminMember } =
      await provisionCorpAdminAndOrganisation({
        companyName: companyName || inquiry.companyName,
        website: website || "",
        contactName: contactName || inquiry.contactName,
        workEmail: workEmail || inquiry.workEmail,
        designation:
          designation !== undefined ? designation : inquiry.designation,
        tier: tier || inquiry.preferredTier || "associate",
        membershipStatus: membershipStatus || "active",
        validFrom: parsedFrom.provided ? parsedFrom.value : new Date(),
        validUntil: parsedUntil.provided ? parsedUntil.value : null,
        maxRepresentatives: parsedMaxReps.provided
          ? parsedMaxReps.value
          : null,
        privacyNoticeAccepted: Boolean(inquiry.privacyNoticeAccepted),
        publicProfileConsent: Boolean(inquiry.publicProfileConsent),
        marketingConsent: Boolean(inquiry.marketingConsent),
        consentUpdatedAt: inquiry.consentUpdatedAt || new Date(),
        actorUser: req.user,
      });

    inquiry.status = "approved";
    inquiry.onboardedOrganisationId = organisation._id;
    if (adminNotes !== undefined) {
      inquiry.adminNotes = String(adminNotes).trim();
    }
    await inquiry.save();

    res.status(201).json({
      message: `${organisation.name} onboarded successfully.`,
      organisation: serializeOrganisation(organisation),
      corpAdmin: serializeRepresentative(corpAdminMember),
    });
  } catch (error) {
    console.error("onboardFromInquiry error:", error);
    res.status(500).json({ error: "Failed to onboard corporate inquiry." });
  }
};

export const createOrganisationDirect = async (req, res) => {
  try {
    const {
      companyName,
      website,
      contactName,
      workEmail,
      designation,
      tier,
      membershipStatus,
      validFrom,
      validUntil,
      maxRepresentatives,
      categories,
    } = req.body;

    if (
      !companyName ||
      !String(companyName).trim() ||
      !contactName ||
      !String(contactName).trim() ||
      !workEmail ||
      !String(workEmail).trim()
    ) {
      return res.status(400).json({
        error:
          "Company Name, Primary Contact Name, and Contact Email are required.",
      });
    }

    const parsedFrom = parseNullableDate(validFrom);
    const parsedUntil = parseNullableDate(validUntil);
    const parsedMaxReps = parseNullableMaxReps(maxRepresentatives);

    if (parsedFrom.error || parsedUntil.error || parsedMaxReps.error) {
      return res.status(400).json({
        error: parsedFrom.error || parsedUntil.error || parsedMaxReps.error,
      });
    }

    const { organisation, corpAdminMember } =
      await provisionCorpAdminAndOrganisation({
        companyName,
        website,
        contactName,
        workEmail,
        designation,
        tier,
        membershipStatus: membershipStatus || "active",
        validFrom: parsedFrom.provided ? parsedFrom.value : new Date(),
        validUntil: parsedUntil.provided ? parsedUntil.value : null,
        maxRepresentatives: parsedMaxReps.provided
          ? parsedMaxReps.value
          : null,
        privacyNoticeAccepted: Boolean(inquiry.privacyNoticeAccepted),
        publicProfileConsent: Boolean(inquiry.publicProfileConsent),
        marketingConsent: Boolean(inquiry.marketingConsent),
        consentUpdatedAt: inquiry.consentUpdatedAt || new Date(),
        actorUser: req.user,
      });

    res.status(201).json({
      message: `${organisation.name} created successfully.`,
      organisation: serializeOrganisation(organisation),
      corpAdmin: serializeRepresentative(corpAdminMember),
    });
  } catch (error) {
    console.error("createOrganisationDirect error:", error);
    res.status(500).json({ error: "Failed to create corporate organisation." });
  }
};

// =========================================================================
// 2. ORGANISATIONS & PROFILE MODERATION
// =========================================================================

export const getAdminOrganisations = async (req, res) => {
  try {
    const { profileStatus, membershipStatus, tier, search } = req.query;
    const filter = {};
    if (profileStatus && profileStatus !== "all") {
      filter.profileStatus = profileStatus;
    }
    if (membershipStatus && membershipStatus !== "all") {
      filter.membershipStatus = membershipStatus;
    }
    if (tier && tier !== "all") {
      filter.tier = tier;
    }

    let orgs = await Organisation.find(filter).sort({ createdAt: -1 });
    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      orgs = orgs.filter((o) =>
        [o.name, o.website, o.description]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q))
      );
    }

    const orgIds = orgs.map((o) => o._id);
    const allMembers = await OrganisationMember.find({
      organisationId: { $in: orgIds },
    }).populate("userId", "name email position profileImage");

    const membersByOrg = new Map();
    for (const m of allMembers) {
      const key = m.organisationId.toString();
      if (!membersByOrg.has(key)) membersByOrg.set(key, []);
      membersByOrg.get(key).push(serializeRepresentative(m));
    }

    const pendingReviewCount = await Organisation.countDocuments({
      profileStatus: "pending_review",
    });

    res.json({
      pendingReviewCount,
      organisations: orgs.map((org) => {
        const reps = membersByOrg.get(org._id.toString()) || [];
        const activeCount = reps.filter((r) => r.status === "active").length;
        const invitedCount = reps.filter((r) => r.status === "invited").length;
        return {
          ...serializeOrganisation(org),
          representativeCounts: {
            active: activeCount,
            invited: invitedCount,
            total: reps.length,
          },
          representatives: reps,
        };
      }),
    });
  } catch (error) {
    console.error("getAdminOrganisations error:", error);
    res.status(500).json({ error: "Failed to load corporate organisations." });
  }
};

export const updateAdminOrganisation = async (req, res) => {
  try {
    const { orgId } = req.params;
    const {
      name,
      website,
      tier,
      membershipStatus,
      profileStatus,
      profileReviewNotes,
      validFrom,
      validUntil,
      maxRepresentatives,
      categories,
    } = req.body;

    const org = await Organisation.findById(orgId);
    if (!org) {
      return res.status(404).json({ error: "Organisation not found." });
    }

    if (tier !== undefined && !VALID_TIERS.includes(tier)) {
      return res.status(400).json({ error: "Invalid corporate tier." });
    }
    if (
      membershipStatus !== undefined &&
      !VALID_MEMBERSHIP_STATUSES.includes(membershipStatus)
    ) {
      return res.status(400).json({ error: "Invalid membership status." });
    }
    if (
      profileStatus !== undefined &&
      !VALID_PROFILE_STATUSES.includes(profileStatus)
    ) {
      return res.status(400).json({ error: "Invalid profile status." });
    }

    const parsedFrom = parseNullableDate(validFrom);
    const parsedUntil = parseNullableDate(validUntil);
    const parsedMaxReps = parseNullableMaxReps(maxRepresentatives);

    if (parsedFrom.error || parsedUntil.error || parsedMaxReps.error) {
      return res.status(400).json({
        error: parsedFrom.error || parsedUntil.error || parsedMaxReps.error,
      });
    }

    const prevProfileStatus = org.profileStatus;
    const prevTier = org.tier;
    const prevMembershipStatus = org.membershipStatus;

    if (name !== undefined && String(name).trim()) org.name = String(name).trim();
    if (website !== undefined) org.website = String(website).trim();
    if (tier !== undefined) org.tier = tier;
    if (membershipStatus !== undefined) org.membershipStatus = membershipStatus;
    if (profileStatus !== undefined) org.profileStatus = profileStatus;
    if (profileReviewNotes !== undefined) {
      org.profileReviewNotes = String(profileReviewNotes).trim();
    }
    if (parsedFrom.provided) org.validFrom = parsedFrom.value;
    if (parsedUntil.provided) org.validUntil = parsedUntil.value;
    if (parsedMaxReps.provided) org.maxRepresentatives = parsedMaxReps.value;
    if (Array.isArray(categories)) {
      org.categories = Array.from(
        new Set(categories.map((c) => String(c || "").trim()).filter(Boolean))
      );
    }

    await org.save();

    if (profileStatus !== undefined && profileStatus !== prevProfileStatus) {
      const published = profileStatus === "published";
      await logCorporateActivity({
        organisationId: org._id,
        actorUserId: req.user._id,
        actorName: req.user.name,
        type: published ? "profile_published" : "profile_returned_to_draft",
        title: published
          ? "Company profile approved and published"
          : "Company profile returned to draft for updates",
        description: org.profileReviewNotes || `Moderated by ${req.user.name}`,
        pillar: "visibility",
        status: published ? "approved" : "pending",
      });
    } else if (
      tier !== prevTier ||
      membershipStatus !== prevMembershipStatus ||
      parsedMaxReps.provided ||
      parsedUntil.provided
    ) {
      await logCorporateActivity({
        organisationId: org._id,
        actorUserId: req.user._id,
        actorName: req.user.name,
        type: "membership_terms_updated",
        title: `Corporate membership terms updated (${TIER_LABELS[org.tier]})`,
        description: `Status: ${org.membershipStatus}${
          typeof org.maxRepresentatives === "number"
            ? ` • Rep Limit: ${org.maxRepresentatives}`
            : ""
        }`,
        pillar: "networking",
        status: "info",
      });
    }

    res.json({
      message: "Organisation updated successfully.",
      organisation: serializeOrganisation(org),
    });
  } catch (error) {
    console.error("updateAdminOrganisation error:", error);
    res.status(500).json({ error: "Failed to update organisation." });
  }
};

// =========================================================================
// 3. CORPORATE MEMBER REQUESTS REVIEW
// =========================================================================

export const getAdminRequests = async (req, res) => {
  try {
    const { status, pillarId, organisationId, search } = req.query;
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (pillarId && pillarId !== "all") filter.pillarId = pillarId;
    if (organisationId && organisationId !== "all") {
      filter.organisationId = organisationId;
    }

    let requests = await CorporateRequest.find(filter)
      .populate("organisationId", "name tier membershipStatus")
      .populate("submittedBy", "name email")
      .populate("opportunityId", "category locationOrFormat")
      .sort({ createdAt: -1 });

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      requests = requests.filter((r) =>
        [
          r.title,
          r.notes,
          r.adminNotes,
          r.organisationId?.name,
          r.submittedBy?.name,
          r.submittedBy?.email,
        ]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q))
      );
    }

    const allCounts = await CorporateRequest.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const countMap = {};
    for (const row of allCounts) countMap[row._id] = row.count;

    res.json({
      counts: {
        submitted: countMap.submitted || 0,
        underReview: countMap.under_review || 0,
        confirmed: countMap.confirmed || 0,
        actionRequired: countMap.action_required || 0,
        completed: countMap.completed || 0,
      },
      requests: requests.map((r) => ({
        id: r._id.toString(),
        title: r.title,
        pillarId: r.pillarId,
        requestType: r.requestType,
        status: r.status,
        notes: r.notes || "",
        adminNotes: r.adminNotes || "",
        scheduledDate: r.scheduledDate || null,
        organisation: r.organisationId
          ? {
              id: r.organisationId._id.toString(),
              name: r.organisationId.name,
              tier: r.organisationId.tier,
              membershipStatus: r.organisationId.membershipStatus,
            }
          : null,
        submittedBy: r.submittedBy
          ? {
              id: r.submittedBy._id.toString(),
              name: r.submittedBy.name,
              email: r.submittedBy.email,
            }
          : null,
        category: r.opportunityId?.category || "",
        locationOrFormat: r.opportunityId?.locationOrFormat || "",
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
    });
  } catch (error) {
    console.error("getAdminRequests error:", error);
    res.status(500).json({ error: "Failed to load corporate requests." });
  }
};

export const updateAdminRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { status, scheduledDate, adminNotes } = req.body;

    if (status !== undefined && !VALID_REQUEST_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid request status value." });
    }

    const parsedDate = parseNullableDate(scheduledDate);
    if (parsedDate.error) {
      return res.status(400).json({ error: parsedDate.error });
    }

    const requestDoc = await CorporateRequest.findById(requestId)
      .populate("organisationId", "name tier")
      .populate("submittedBy", "name email");

    if (!requestDoc) {
      return res.status(404).json({ error: "Corporate request not found." });
    }

    if (status !== undefined) requestDoc.status = status;
    if (adminNotes !== undefined) {
      requestDoc.adminNotes = String(adminNotes).trim();
    }
    if (parsedDate.provided) {
      requestDoc.scheduledDate = parsedDate.value;
    }

    await requestDoc.save();

    const statusLabel = REQUEST_STATUS_LABELS[requestDoc.status] || requestDoc.status;
    await logCorporateActivity({
      organisationId: requestDoc.organisationId?._id || requestDoc.organisationId,
      actorUserId: req.user._id,
      actorName: req.user.name,
      type: "request_status_updated",
      title: `Request "${requestDoc.title}" updated to ${statusLabel}`,
      description: requestDoc.adminNotes || `Updated by ${req.user.name}`,
      pillar: requestDoc.pillarId,
      status:
        requestDoc.status === "confirmed" || requestDoc.status === "completed"
          ? "approved"
          : "pending",
    });

    sendRequestStatusUpdateEmail({
      toEmail: requestDoc.submittedBy?.email,
      memberName: requestDoc.submittedBy?.name,
      orgName: requestDoc.organisationId?.name || "your organisation",
      requestTitle: requestDoc.title,
      status: requestDoc.status,
      adminNotes: requestDoc.adminNotes,
      scheduledDate: requestDoc.scheduledDate,
    });

    res.json({
      message: "Corporate request updated.",
      request: {
        id: requestDoc._id.toString(),
        status: requestDoc.status,
        adminNotes: requestDoc.adminNotes,
        scheduledDate: requestDoc.scheduledDate,
        updatedAt: requestDoc.updatedAt,
      },
    });
  } catch (error) {
    console.error("updateAdminRequest error:", error);
    res.status(500).json({ error: "Failed to update corporate request." });
  }
};

// =========================================================================
// 4. OPPORTUNITIES CATALOGUE MANAGEMENT
// =========================================================================

export const getAdminOpportunities = async (req, res) => {
  try {
    await ensureStarterOpportunities();
    const opportunities = await CorporateOpportunity.find().sort({
      createdAt: -1,
    });
    res.json({
      opportunities: opportunities.map((o) => ({
        id: o._id.toString(),
        slug: o.slug || "",
        title: o.title,
        pillarId: o.pillarId,
        category: o.category,
        summary: o.summary || "",
        description: o.description || "",
        eligibleTiers: o.eligibleTiers || ["associate", "plus", "premier"],
        status: o.status,
        eventDate: o.eventDate || null,
        locationOrFormat: o.locationOrFormat || "Virtual",
        actionType: o.actionType,
        isActive: o.isActive !== false,
        createdAt: o.createdAt,
      })),
    });
  } catch (error) {
    console.error("getAdminOpportunities error:", error);
    res.status(500).json({ error: "Failed to load corporate opportunities." });
  }
};

export const createAdminOpportunity = async (req, res) => {
  try {
    const {
      title,
      pillarId,
      category,
      summary,
      description,
      eligibleTiers,
      status,
      eventDate,
      locationOrFormat,
      actionType,
      isActive,
    } = req.body;

    if (!title || !String(title).trim() || !category || !String(category).trim()) {
      return res
        .status(400)
        .json({ error: "Opportunity title and category are required." });
    }
    if (!VALID_PILLARS.includes(pillarId)) {
      return res.status(400).json({ error: "Invalid pillar selected." });
    }

    const oppStatus = status || "available";
    if (!VALID_OPPORTUNITY_STATUSES.includes(oppStatus)) {
      return res.status(400).json({ error: "Invalid opportunity status." });
    }

    const oppAction = actionType || "register";
    if (!VALID_ACTION_TYPES.includes(oppAction)) {
      return res.status(400).json({ error: "Invalid action type." });
    }

    const parsedDate = parseNullableDate(eventDate);
    if (parsedDate.error) {
      return res.status(400).json({ error: parsedDate.error });
    }

    const tiers =
      Array.isArray(eligibleTiers) && eligibleTiers.length > 0
        ? eligibleTiers.filter((t) => VALID_TIERS.includes(t))
        : ["associate", "plus", "premier"];

    const baseSlug = String(title)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const uniqueSlug = `${baseSlug || "opportunity"}-${Date.now().toString(36)}`;

    const created = await CorporateOpportunity.create({
      slug: uniqueSlug,
      title: String(title).trim(),
      pillarId,
      category: String(category).trim(),
      summary: String(summary || "").trim(),
      description: String(description || "").trim(),
      eligibleTiers: tiers.length > 0 ? tiers : ["associate", "plus", "premier"],
      status: oppStatus,
      eventDate: parsedDate.provided ? parsedDate.value : null,
      locationOrFormat: String(locationOrFormat || "Virtual").trim(),
      actionType: oppAction,
      isActive: isActive !== false,
    });

    res.status(201).json({
      message: "Opportunity created successfully.",
      opportunity: {
        id: created._id.toString(),
        slug: created.slug,
        title: created.title,
        pillarId: created.pillarId,
        category: created.category,
        summary: created.summary,
        description: created.description,
        eligibleTiers: created.eligibleTiers,
        status: created.status,
        eventDate: created.eventDate,
        locationOrFormat: created.locationOrFormat,
        actionType: created.actionType,
        isActive: created.isActive,
      },
    });
  } catch (error) {
    console.error("createAdminOpportunity error:", error);
    res.status(500).json({ error: "Failed to create opportunity." });
  }
};

export const updateAdminOpportunity = async (req, res) => {
  try {
    const { oppId } = req.params;
    const {
      title,
      pillarId,
      category,
      summary,
      description,
      eligibleTiers,
      status,
      eventDate,
      locationOrFormat,
      actionType,
      isActive,
    } = req.body;

    const opp = await CorporateOpportunity.findById(oppId);
    if (!opp) {
      return res.status(404).json({ error: "Opportunity not found." });
    }

    if (pillarId !== undefined && !VALID_PILLARS.includes(pillarId)) {
      return res.status(400).json({ error: "Invalid pillar selected." });
    }
    if (status !== undefined && !VALID_OPPORTUNITY_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid opportunity status." });
    }
    if (actionType !== undefined && !VALID_ACTION_TYPES.includes(actionType)) {
      return res.status(400).json({ error: "Invalid action type." });
    }

    const parsedDate = parseNullableDate(eventDate);
    if (parsedDate.error) {
      return res.status(400).json({ error: parsedDate.error });
    }

    if (title !== undefined && String(title).trim()) opp.title = String(title).trim();
    if (pillarId !== undefined) opp.pillarId = pillarId;
    if (category !== undefined && String(category).trim()) {
      opp.category = String(category).trim();
    }
    if (summary !== undefined) opp.summary = String(summary).trim();
    if (description !== undefined) opp.description = String(description).trim();
    if (Array.isArray(eligibleTiers) && eligibleTiers.length > 0) {
      const valid = eligibleTiers.filter((t) => VALID_TIERS.includes(t));
      if (valid.length > 0) opp.eligibleTiers = valid;
    }
    if (status !== undefined) opp.status = status;
    if (parsedDate.provided) opp.eventDate = parsedDate.value;
    if (locationOrFormat !== undefined) {
      opp.locationOrFormat = String(locationOrFormat).trim();
    }
    if (actionType !== undefined) opp.actionType = actionType;
    if (isActive !== undefined) opp.isActive = Boolean(isActive);

    await opp.save();

    res.json({
      message: "Opportunity updated.",
      opportunity: {
        id: opp._id.toString(),
        slug: opp.slug,
        title: opp.title,
        pillarId: opp.pillarId,
        category: opp.category,
        summary: opp.summary,
        description: opp.description,
        eligibleTiers: opp.eligibleTiers,
        status: opp.status,
        eventDate: opp.eventDate,
        locationOrFormat: opp.locationOrFormat,
        actionType: opp.actionType,
        isActive: opp.isActive,
      },
    });
  } catch (error) {
    console.error("updateAdminOpportunity error:", error);
    res.status(500).json({ error: "Failed to update opportunity." });
  }
};

// GET /api/corporate/admin/connections
export const getAdminConnectionRequests = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== "all") {
      filter.status = status;
    }

    let requests = await ConnectionRequest.find(filter)
      .sort({ createdAt: -1 })
      .populate("requesterOrganisationId", "name tier")
      .populate("requesterUserId", "name email")
      .lean();

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      requests = requests.filter((r) =>
        [
          r.targetName,
          r.requesterOrganisationId?.name,
          r.requesterUserId?.name,
          r.requesterUserId?.email,
          r.purposeMessage,
        ]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(q))
      );
    }

    res.json({
      connections: requests.map((r) => ({
        id: r._id.toString(),
        requesterOrganisation: r.requesterOrganisationId
          ? {
              id: r.requesterOrganisationId._id.toString(),
              name: r.requesterOrganisationId.name,
              tier: r.requesterOrganisationId.tier,
            }
          : null,
        requesterUser: r.requesterUserId
          ? {
              id: r.requesterUserId._id.toString(),
              name: r.requesterUserId.name,
              email: r.requesterUserId.email,
            }
          : null,
        targetType: r.targetType,
        targetId: r.targetId.toString(),
        targetName: r.targetName,
        purposeMessage: r.purposeMessage,
        status: r.status,
        adminInternalNotes: r.adminInternalNotes || "",
        memberStatusNote: r.memberStatusNote || "",
        auditLog: r.auditLog || [],
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
    });
  } catch (error) {
    console.error("getAdminConnectionRequests error:", error);
    res.status(500).json({ error: "Failed to load connection requests." });
  }
};

// PATCH /api/corporate/admin/connections/:connId
export const updateAdminConnectionRequest = async (req, res) => {
  try {
    const { connId } = req.params;
    const { status, adminInternalNotes, memberStatusNote } = req.body || {};

    const conn = await ConnectionRequest.findById(connId)
      .populate("requesterOrganisationId", "name")
      .populate("requesterUserId", "name email");
    if (!conn) {
      return res.status(404).json({ error: "Connection request not found." });
    }

    if (status !== undefined) {
      if (!CONNECTION_STATUSES.includes(status)) {
        return res.status(400).json({ error: "Invalid connection request status." });
      }
      conn.status = status;
    }
    if (adminInternalNotes !== undefined) {
      conn.adminInternalNotes = String(adminInternalNotes).trim();
    }
    if (memberStatusNote !== undefined) {
      conn.memberStatusNote = String(memberStatusNote).trim();
    }

    conn.auditLog.push({
      action: "status_updated",
      status: conn.status,
      actorUserId: req.user._id,
      actorName: req.user.name,
      note:
        String(memberStatusNote || "").trim() ||
        String(adminInternalNotes || "").trim() ||
        `Status set to ${conn.status}`,
      timestamp: new Date(),
    });

    await conn.save();

    if (conn.requesterOrganisationId?._id) {
      await logCorporateActivity({
        organisationId: conn.requesterOrganisationId._id,
        actorUserId: req.user._id,
        actorName: req.user.name,
        type: "connection_updated",
        title: `Connection request (${conn.targetName}): ${conn.status}`,
        description: conn.memberStatusNote || `Updated by ${req.user.name}`,
        pillar: "networking",
        status: conn.status === "Declined" ? "rejected" : "info",
      });
    }

    res.json({
      message: "Connection request updated.",
      connection: {
        id: conn._id.toString(),
        status: conn.status,
        adminInternalNotes: conn.adminInternalNotes,
        memberStatusNote: conn.memberStatusNote,
        auditLog: conn.auditLog,
      },
    });
  } catch (error) {
    console.error("updateAdminConnectionRequest error:", error);
    res.status(500).json({ error: "Failed to update connection request." });
  }
};
