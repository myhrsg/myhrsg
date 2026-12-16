import { CorporateInquiry } from "../models/CorporateInquiry.js";
import { Organisation } from "../models/Organisation.js";
import { OrganisationMember } from "../models/OrganisationMember.js";
import { CorporateActivity } from "../models/CorporateActivity.js";
import { CorporateOpportunity } from "../models/CorporateOpportunity.js";
import { CorporateRequest } from "../models/CorporateRequest.js";
import { TrainerProfile } from "../models/TrainerProfile.js";
import { TrainingRequirement } from "../models/TrainingRequirement.js";
import { DisplaySponsor } from "../models/DisplaySponsor.js";
import { ConnectionRequest, CONNECTION_STATUSES } from "../models/ConnectionRequest.js";
import { User } from "../models/User.js";
import { transporter, EMAIL_FROM } from "../config/email.js";
import { recordConsentBundle } from "./consentController.js";

const STARTER_OPPORTUNITIES = [
  {
    slug: "hr-knowledge-updates-briefings",
    title: "HR Knowledge Updates & Curated Briefings",
    pillarId: "knowledge",
    category: "Knowledge Briefing",
    summary:
      "Ongoing included benefit providing HR knowledge updates, curated newsletters, and policy briefings for your team.",
    description:
      "Subscribe nominated representatives or request curated HR knowledge briefings and regulatory updates tailored to your industry.",
    eligibleTiers: ["associate", "plus", "premier"],
    status: "available",
    eventDate: null,
    locationOrFormat: "Digital / Newsletter",
    actionType: "request_info",
    isActive: true,
  },
  {
    slug: "monthly-hr-leadership-webinar",
    title: "Monthly HR Leadership Webinar Series",
    pillarId: "knowledge",
    category: "Webinar",
    summary:
      "Interactive live webinar exploring evolving HR operating models, AI readiness, and people analytics.",
    description:
      "Open for corporate representative registrations. Submit participant details for your organisation to receive joining credentials once confirmed.",
    eligibleTiers: ["associate", "plus", "premier"],
    status: "registration_open",
    eventDate: new Date("2027-01-22T11:00:00.000Z"),
    locationOrFormat: "Virtual Live Session",
    actionType: "register",
    isActive: true,
  },
  {
    slug: "regional-hr-peer-roundtable",
    title: "Regional HR Peer Roundtable",
    pillarId: "networking",
    category: "Roundtable",
    summary:
      "Curated roundtable bringing together HR Heads and People Partners for focused peer dialogue.",
    description:
      "Priority roundtable participation included for Corporate Plus and Corporate Premier organisations.",
    eligibleTiers: ["plus", "premier"],
    status: "registration_open",
    eventDate: new Date("2027-02-06T05:30:00.000Z"),
    locationOrFormat: "Pune & Hybrid",
    actionType: "register",
    isActive: true,
  },
  {
    slug: "talentx-trainer-network-connect",
    title: "myHRSG TalentX Trainer & Facilitator Connect",
    pillarId: "talent",
    category: "TalentX Trainer Connect",
    summary:
      "Ongoing benefit connecting your L&D team with vetted facilitators, executive coaches, and capability trainers.",
    description:
      "Share your organisation's capability-building focus areas (leadership, DEI, compliance, digital HR) and our TalentX team will follow up with relevant profiles.",
    eligibleTiers: ["plus", "premier"],
    status: "available",
    eventDate: null,
    locationOrFormat: "Pan-India / Virtual",
    actionType: "request_info",
    isActive: true,
  },
  {
    slug: "leadership-speaker-podcast-nomination",
    title: "Leadership Speaker & Podcast Nomination",
    pillarId: "visibility",
    category: "Speaker Nomination",
    summary:
      "Nominate senior HR or business leaders from your organisation for upcoming panels, webinars, and podcast episodes.",
    description:
      "Submit your leader's profile, proposed topic, and availability for editorial review by the myHRSG programme team.",
    eligibleTiers: ["plus", "premier"],
    status: "registration_open",
    eventDate: null,
    locationOrFormat: "Podcast / Stage / Virtual",
    actionType: "nominate",
    isActive: true,
  },
  {
    slug: "corporate-brand-listing-spotlight",
    title: "Corporate Website Listing & Brand Spotlight",
    pillarId: "visibility",
    category: "Corporate Showcase",
    summary:
      "Ongoing visibility benefit featuring your organisation profile and HR people stories across myHRSG.",
    description:
      "Request an editorial feature or update coordination for your company's people initiatives and employer brand milestones.",
    eligibleTiers: ["associate", "plus", "premier"],
    status: "available",
    eventDate: null,
    locationOrFormat: "myHRSG Website & Channels",
    actionType: "request_info",
    isActive: true,
  },
  {
    slug: "strategic-event-cohosting-partnership",
    title: "Strategic Partnership & Flagship Co-Hosting",
    pillarId: "business-opportunities",
    category: "Partnership",
    summary:
      "Explore co-hosted corporate networking sessions, custom roundtables, and strategic ecosystem collaborations.",
    description:
      "Designed for Corporate Premier partners looking to co-create high-impact community initiatives and leadership forums.",
    eligibleTiers: ["premier"],
    status: "registration_open",
    eventDate: null,
    locationOrFormat: "Pan-India",
    actionType: "request_info",
    isActive: true,
  },
  {
    slug: "hr-benchmarking-annual-forum",
    title: "HR Benchmarking & Flagship Summit",
    pillarId: "business-opportunities",
    category: "Flagship Initiative",
    summary:
      "Upcoming annual multi-industry HR benchmarking summit and corporate recognition showcase.",
    description:
      "Scheduled for upcoming rollout. Registration details and tier-aligned participation guidelines will be announced soon.",
    eligibleTiers: ["associate", "plus", "premier"],
    status: "upcoming",
    eventDate: new Date("2027-03-18T04:30:00.000Z"),
    locationOrFormat: "Mumbai / Flagship",
    actionType: "view_only",
    isActive: true,
  },
  {
    slug: "chro-closed-door-advisory-retreat",
    title: "Closed-Door CHRO Advisory Retreat",
    pillarId: "networking",
    category: "Roundtable",
    summary:
      "Invite-only leadership retreat currently between cohorts.",
    description:
      "This initiative is not currently open for new submissions. Keep an eye on upcoming announcements.",
    eligibleTiers: ["premier"],
    status: "not_currently_available",
    eventDate: null,
    locationOrFormat: "In-Person",
    actionType: "view_only",
    isActive: true,
  },
];

export const ensureStarterOpportunities = async () => {
  try {
    const count = await CorporateOpportunity.countDocuments();
    if (count === 0) {
      await CorporateOpportunity.insertMany(STARTER_OPPORTUNITIES, {
        ordered: false,
      });
    }
  } catch (err) {
    // Ignore duplicate key errors on concurrent first-run requests
    if (err.code !== 11000) {
      console.error("ensureStarterOpportunities error:", err.message);
    }
  }
};

const TIER_LABELS = {
  associate: "Corporate Associate",
  plus: "Corporate Plus",
  premier: "Corporate Premier",
};

export const serializeOrganisation = (org) =>
  org
    ? {
        id: org._id.toString(),
        name: org.name,
        website: org.website || "",
        logoUrl: org.logoUrl || "",
        description: org.description || "",
        hrInitiatives: org.hrInitiatives || "",
        achievements: org.achievements || "",
        categories: Array.isArray(org.categories) ? org.categories : [],
        profileStatus: org.profileStatus || "draft",
        profileReviewNotes: org.profileReviewNotes || "",
        tier: org.tier || "associate",
        membershipStatus: org.membershipStatus || "pending",
        validFrom: org.validFrom || null,
        validUntil: org.validUntil || null,
        maxRepresentatives:
          typeof org.maxRepresentatives === "number"
            ? org.maxRepresentatives
            : null,
        privacyNoticeAccepted: Boolean(org.privacyNoticeAccepted),
        publicProfileConsent: Boolean(org.publicProfileConsent),
        marketingConsent: Boolean(org.marketingConsent),
        consentUpdatedAt: org.consentUpdatedAt || null,
        createdAt: org.createdAt || null,
        updatedAt: org.updatedAt || null,
      }
    : null;

export const serializeRepresentative = (member) => ({
  id: member._id.toString(),
  userId: member.userId?._id?.toString() || member.userId?.toString() || null,
  name: member.userId?.name || "Invited Representative",
  email: member.userId?.email || "",
  designation: member.designation || member.userId?.position || "",
  profileImage: member.userId?.profileImage || "",
  role: member.role,
  status: member.status,
  activatedAt: member.activatedAt || null,
  createdAt: member.createdAt,
});

export const logCorporateActivity = async ({
  organisationId,
  actorUserId,
  actorName,
  type,
  title,
  description = "",
  pillar = "",
  status = "info",
}) => {
  try {
    await CorporateActivity.create({
      organisationId,
      actorUserId,
      actorName,
      type,
      title,
      description,
      pillar,
      status,
    });
  } catch (err) {
    console.error("CorporateActivity log error:", err.message);
  }
};

const sendRepresentativeInviteEmail = ({
  toEmail,
  repName,
  orgName,
  inviterName,
}) => {
  const loginUrl = `${process.env.CLIENT_URL || "https://myhrsg.org"}/login`;
  return transporter
    .sendMail({
      from: EMAIL_FROM,
      to: toEmail,
      subject: `You have been nominated as a Corporate Representative for ${orgName} on myHRSG`,
      text: [
        `Hi ${repName || "there"},`,
        ``,
        `${inviterName || "Your Corporate Admin"} has nominated you as a Corporate Representative for ${orgName} on myHRSG.`,
        ``,
        `To access the ${orgName} Corporate Dashboard, sign in using your email (${toEmail}) at:`,
        `${loginUrl}`,
        ``,
        `– Team myHRSG`,
        `https://myhrsg.org`,
      ].join("\n"),
    })
    .catch((err) => console.error("Representative invite email error:", err));
};

const INQUIRY_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INQUIRY_PHONE_REGEX = /^[+\d][\d\s().-]{6,19}$/;

export const submitCorporateInquiry = async (req, res) => {
  try {
    const {
      companyName,
      contactName,
      workEmail,
      phone,
      designation,
      preferredTier,
      teamSize,
      message,
      privacyNoticeAccepted,
      publicProfileConsent,
      marketingConsent,
    } = req.body;

    const errors = {};
    if (!String(companyName || "").trim()) {
      errors.companyName = "Company / Organisation Name is required.";
    }
    if (!String(contactName || "").trim()) {
      errors.contactName = "Contact Person Name is required.";
    }
    if (!String(designation || "").trim()) {
      errors.designation = "Designation is required.";
    }
    const cleanEmail = String(workEmail || "").trim().toLowerCase();
    if (!cleanEmail || !INQUIRY_EMAIL_REGEX.test(cleanEmail)) {
      errors.workEmail = "A valid Official Email address is required.";
    }
    const cleanPhone = String(phone || "").trim();
    if (!cleanPhone || !INQUIRY_PHONE_REGEX.test(cleanPhone)) {
      errors.phone = "A valid Phone / WhatsApp number is required.";
    }
    if (!["associate", "plus", "premier"].includes(preferredTier)) {
      errors.preferredTier = "Please select a Preferred Tier.";
    }
    if (privacyNoticeAccepted !== true) {
      errors.privacyNoticeAccepted =
        "Please accept the Corporate Membership Privacy Notice to proceed.";
    }
    if (publicProfileConsent !== true) {
      errors.publicProfileConsent =
        "Please authorise Public Corporate Profile display upon admin approval.";
    }

    const firstError = Object.values(errors)[0];
    if (firstError) {
      return res.status(400).json({ error: firstError, errors });
    }

    const normalizedTier = preferredTier;

    const inquiry = await CorporateInquiry.create({
      companyName: String(companyName).trim(),
      contactName: String(contactName).trim(),
      workEmail: cleanEmail,
      phone: cleanPhone,
      designation: String(designation).trim(),
      preferredTier: normalizedTier,
      teamSize: String(teamSize || "").trim(),
      message: String(message || "").trim(),
      privacyNoticeAccepted: true,
      publicProfileConsent: true,
      marketingConsent: Boolean(marketingConsent),
      consentUpdatedAt: new Date(),
    });

    await recordConsentBundle({
      accountId: inquiry._id,
      accountType: "corporate_rep",
      email: inquiry.workEmail,
      name: inquiry.contactName,
      captureSource: "corporate_inquiry_form",
      privacyNoticeAccepted: true,
      publicProfileConsent: true,
      marketingConsent: Boolean(marketingConsent),
      metadata: {
        companyName: inquiry.companyName,
        preferredTier: normalizedTier,
      },
    });

    const tierLabel = TIER_LABELS[normalizedTier] || normalizedTier;
    transporter
      .sendMail({
        from: EMAIL_FROM,
        to: "myhrsg0@gmail.com, hello@myhrsg.org",
        replyTo: inquiry.workEmail,
        subject: `New Corporate Membership Inquiry: ${inquiry.companyName} (${tierLabel})`,
        text: [
          `New Corporate Membership Request`,
          `--------------------------------`,
          `Company Name: ${inquiry.companyName}`,
          `Contact Person: ${inquiry.contactName}`,
          `Designation: ${inquiry.designation || "Not specified"}`,
          `Work Email: ${inquiry.workEmail}`,
          `Phone: ${inquiry.phone}`,
          `Preferred Tier: ${tierLabel}`,
          `Team Size: ${inquiry.teamSize || "Not specified"}`,
          `Message: ${inquiry.message || "None"}`,
        ].join("\n"),
      })
      .catch((err) =>
        console.error("Corporate inquiry notification email error:", err)
      );

    res.status(201).json({
      message:
        "Thank you! Your Corporate Membership request has been received. Our onboarding team will connect with you shortly.",
      inquiryId: inquiry._id,
    });
  } catch (error) {
    console.error("Corporate inquiry error:", error);
    res.status(500).json({
      error: "Failed to submit corporate membership request. Please try again.",
    });
  }
};

export const getCorporateMe = async (req, res) => {
  try {
    const memberships = (req.corporateMemberships || []).map((m) => ({
      id: m._id.toString(),
      role: m.role,
      designation: m.designation || req.user.position || "",
      status: m.status,
      activatedAt: m.activatedAt,
      organisation: serializeOrganisation(m.organisationId),
    }));

    res.json({
      user: {
        id: req.user._id.toString(),
        name: req.user.name,
        email: req.user.email,
        profileImage: req.user.profileImage,
      },
      activeMembership: memberships[0] || null,
      memberships,
    });
  } catch (error) {
    console.error("getCorporateMe error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const getCorporateDashboard = async (req, res) => {
  try {
    const activeMember = req.activeMembership;
    const org = activeMember.organisationId;

    const [allMembers, recentActivities, recentRequests] = await Promise.all([
      OrganisationMember.find({ organisationId: org._id }).select("role status"),
      CorporateActivity.find({ organisationId: org._id })
        .sort({ createdAt: -1 })
        .limit(10),
      CorporateRequest.find({ organisationId: org._id })
        .populate("submittedBy", "name email")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const activeRepsCount = allMembers.filter(
      (m) => m.status === "active"
    ).length;
    const invitedRepsCount = allMembers.filter(
      (m) => m.status === "invited"
    ).length;
    const deactivatedRepsCount = allMembers.filter(
      (m) => m.status === "deactivated"
    ).length;

    const memberships = (req.corporateMemberships || []).map((m) => ({
      id: m._id.toString(),
      role: m.role,
      designation: m.designation || req.user.position || "",
      status: m.status,
      activatedAt: m.activatedAt,
      organisation: serializeOrganisation(m.organisationId),
    }));

    res.json({
      user: {
        id: req.user._id.toString(),
        name: req.user.name,
        email: req.user.email,
        profileImage: req.user.profileImage,
      },
      activeMembership: memberships[0] || null,
      memberships,
      organisation: serializeOrganisation(org),
      representativeCounts: {
        active: activeRepsCount,
        invited: invitedRepsCount,
        deactivated: deactivatedRepsCount,
        occupiedSeats: activeRepsCount + invitedRepsCount,
        maxRepresentatives:
          typeof org.maxRepresentatives === "number"
            ? org.maxRepresentatives
            : null,
      },
      recentActivities: recentActivities.map((act) => ({
        id: act._id.toString(),
        type: act.type,
        title: act.title,
        description: act.description,
        pillar: act.pillar,
        status: act.status,
        actorName: act.actorName,
        createdAt: act.createdAt,
      })),
      recentRequests: recentRequests.map((reqDoc) => ({
        id: reqDoc._id.toString(),
        title: reqDoc.title,
        pillarId: reqDoc.pillarId,
        requestType: reqDoc.requestType,
        status: reqDoc.status,
        submittedByName: reqDoc.submittedBy?.name || "",
        scheduledDate: reqDoc.scheduledDate || null,
        createdAt: reqDoc.createdAt,
      })),
    });
  } catch (error) {
    console.error("getCorporateDashboard error:", error);
    res.status(500).json({ error: "Failed to load corporate dashboard." });
  }
};

export const updateCorporateOrganisation = async (req, res) => {
  try {
    const org = req.activeMembership.organisationId;
    const {
      name,
      website,
      logoUrl,
      description,
      hrInitiatives,
      achievements,
      categories,
      publicProfileConsent,
      marketingConsent,
      action,
    } = req.body;

    if (name !== undefined && !String(name).trim()) {
      return res.status(400).json({ error: "Organisation name is required." });
    }

    const updatedFields = {};
    if (name !== undefined) updatedFields.name = String(name).trim();
    if (website !== undefined) updatedFields.website = String(website).trim();
    if (logoUrl !== undefined) updatedFields.logoUrl = String(logoUrl).trim();
    if (description !== undefined)
      updatedFields.description = String(description).trim();
    if (hrInitiatives !== undefined)
      updatedFields.hrInitiatives = String(hrInitiatives).trim();
    if (achievements !== undefined)
      updatedFields.achievements = String(achievements).trim();
    if (Array.isArray(categories)) {
      updatedFields.categories = Array.from(
        new Set(categories.map((c) => String(c || "").trim()).filter(Boolean))
      );
    }
    if (typeof publicProfileConsent === "boolean") {
      updatedFields.publicProfileConsent = publicProfileConsent;
      updatedFields.consentUpdatedAt = new Date();
    }
    if (typeof marketingConsent === "boolean") {
      updatedFields.marketingConsent = marketingConsent;
      updatedFields.consentUpdatedAt = new Date();
    }

    // Enforce admin-moderated publishing: edits save only as "draft" or "pending_review"
    const nextStatus =
      action === "submit_review" ? "pending_review" : "draft";
    updatedFields.profileStatus = nextStatus;

    const updatedOrg = await Organisation.findByIdAndUpdate(
      org._id,
      { $set: updatedFields },
      { new: true, runValidators: true }
    );

    if (
      typeof publicProfileConsent === "boolean" ||
      typeof marketingConsent === "boolean"
    ) {
      await recordConsentBundle({
        accountId: org._id,
        accountType: "corporate_org",
        actorUserId: req.user._id,
        email: req.user.email,
        name: updatedOrg.name,
        captureSource: "corporate_organisation_settings",
        privacyNoticeAccepted: updatedOrg.privacyNoticeAccepted !== false,
        publicProfileConsent:
          typeof publicProfileConsent === "boolean"
            ? publicProfileConsent
            : updatedOrg.publicProfileConsent,
        marketingConsent:
          typeof marketingConsent === "boolean"
            ? marketingConsent
            : updatedOrg.marketingConsent,
      });
    }

    await logCorporateActivity({
      organisationId: org._id,
      actorUserId: req.user._id,
      actorName: req.user.name,
      type:
        nextStatus === "pending_review"
          ? "profile_submitted"
          : "profile_updated",
      title:
        nextStatus === "pending_review"
          ? "Organisation profile submitted for review"
          : "Organisation profile saved as draft",
      description: `Updated by ${req.user.name}`,
      pillar: "visibility",
      status: nextStatus === "pending_review" ? "pending" : "info",
    });

    res.json({
      message:
        nextStatus === "pending_review"
          ? "Organisation profile submitted for myHRSG admin review."
          : "Organisation profile saved as draft.",
      organisation: serializeOrganisation(updatedOrg),
    });
  } catch (error) {
    console.error("updateCorporateOrganisation error:", error);
    res.status(500).json({ error: "Failed to update organisation profile." });
  }
};

export const getCorporateRepresentatives = async (req, res) => {
  try {
    const org = req.activeMembership.organisationId;
    const members = await OrganisationMember.find({ organisationId: org._id })
      .populate("userId", "name email position profileImage")
      .sort({ createdAt: 1 });

    const serialized = members.map(serializeRepresentative);
    const activeCount = serialized.filter((m) => m.status === "active").length;
    const invitedCount = serialized.filter(
      (m) => m.status === "invited"
    ).length;

    res.json({
      representatives: serialized,
      counts: {
        active: activeCount,
        invited: invitedCount,
        occupiedSeats: activeCount + invitedCount,
        maxRepresentatives:
          typeof org.maxRepresentatives === "number"
            ? org.maxRepresentatives
            : null,
      },
    });
  } catch (error) {
    console.error("getCorporateRepresentatives error:", error);
    res.status(500).json({ error: "Failed to load representatives." });
  }
};

export const inviteCorporateRepresentative = async (req, res) => {
  try {
    const org = req.activeMembership.organisationId;
    const { email, name, designation } = req.body;

    if (!email || !String(email).trim() || !name || !String(name).trim()) {
      return res
        .status(400)
        .json({ error: "Representative name and email are required." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const trimmedName = String(name).trim();
    const trimmedDesignation = String(designation || "").trim();

    // Enforce seat quota ONLY when maxRepresentatives is explicitly configured
    const occupiedSeats = await OrganisationMember.countDocuments({
      organisationId: org._id,
      status: { $in: ["active", "invited"] },
    });

    if (
      typeof org.maxRepresentatives === "number" &&
      occupiedSeats >= org.maxRepresentatives
    ) {
      return res.status(400).json({
        error: `Representative seat limit (${org.maxRepresentatives}) reached for your organisation.`,
      });
    }

    // Safely locate or provision User without modifying existing individual user role/status
    let targetUser = await User.findOne({ email: normalizedEmail });
    if (!targetUser) {
      targetUser = await User.create({
        name: trimmedName,
        email: normalizedEmail,
        company: org.name,
        position: trimmedDesignation,
        role: "member",
        status: "pending",
        profileComplete: false,
      });
    }

    const existingMember = await OrganisationMember.findOne({
      organisationId: org._id,
      userId: targetUser._id,
    });

    if (
      existingMember &&
      (existingMember.status === "active" ||
        existingMember.status === "invited")
    ) {
      return res.status(409).json({
        error:
          "This email is already an active or invited representative for your organisation.",
      });
    }

    let memberRecord;
    if (existingMember && existingMember.status === "deactivated") {
      existingMember.status = "invited";
      existingMember.role = "corp_rep";
      existingMember.designation = trimmedDesignation;
      existingMember.invitedBy = req.user._id;
      existingMember.activatedAt = null;
      await existingMember.save();
      memberRecord = existingMember;
    } else {
      memberRecord = await OrganisationMember.create({
        organisationId: org._id,
        userId: targetUser._id,
        role: "corp_rep",
        designation: trimmedDesignation,
        status: "invited",
        invitedBy: req.user._id,
      });
    }

    await memberRecord.populate("userId", "name email position profileImage");

    sendRepresentativeInviteEmail({
      toEmail: normalizedEmail,
      repName: targetUser.name || trimmedName,
      orgName: org.name,
      inviterName: req.user.name,
    });

    await logCorporateActivity({
      organisationId: org._id,
      actorUserId: req.user._id,
      actorName: req.user.name,
      type: "rep_invited",
      title: `Representative invited: ${targetUser.name || trimmedName}`,
      description: `${normalizedEmail}${trimmedDesignation ? ` • ${trimmedDesignation}` : ""}`,
      pillar: "networking",
      status: "pending",
    });

    res.status(201).json({
      message: `Invitation sent to ${normalizedEmail}.`,
      policyLimitPending: typeof org.maxRepresentatives !== "number",
      representative: serializeRepresentative(memberRecord),
    });
  } catch (error) {
    console.error("inviteCorporateRepresentative error:", error);
    res.status(500).json({ error: "Failed to invite representative." });
  }
};

export const updateCorporateRepresentative = async (req, res) => {
  try {
    const org = req.activeMembership.organisationId;
    const { memberId } = req.params;
    const { designation, status, action } = req.body;

    const memberRecord = await OrganisationMember.findOne({
      _id: memberId,
      organisationId: org._id,
    }).populate("userId", "name email position profileImage");

    if (!memberRecord) {
      return res.status(404).json({ error: "Representative record not found." });
    }

    if (action === "resend_invite") {
      if (memberRecord.status !== "invited") {
        return res.status(400).json({
          error: "Invitations can only be resent to representatives with status 'invited'.",
        });
      }
      sendRepresentativeInviteEmail({
        toEmail: memberRecord.userId?.email,
        repName: memberRecord.userId?.name,
        orgName: org.name,
        inviterName: req.user.name,
      });
      return res.json({
        message: `Invitation resent to ${memberRecord.userId?.email}.`,
        representative: serializeRepresentative(memberRecord),
      });
    }

    if (designation !== undefined) {
      memberRecord.designation = String(designation).trim();
    }

    if (status !== undefined) {
      if (!["active", "deactivated", "invited"].includes(status)) {
        return res.status(400).json({ error: "Invalid representative status." });
      }

      if (status === "deactivated" && memberRecord.role === "corp_admin") {
        const activeAdmins = await OrganisationMember.countDocuments({
          organisationId: org._id,
          role: "corp_admin",
          status: "active",
        });
        if (activeAdmins <= 1 && memberRecord.status === "active") {
          return res.status(400).json({
            error:
              "Cannot deactivate the sole remaining Corporate Account Admin.",
          });
        }
      }

      if (status === "active" && !memberRecord.activatedAt) {
        memberRecord.activatedAt = new Date();
      }
      memberRecord.status = status;

      if (status === "deactivated") {
        await logCorporateActivity({
          organisationId: org._id,
          actorUserId: req.user._id,
          actorName: req.user.name,
          type: "rep_deactivated",
          title: `Representative deactivated: ${memberRecord.userId?.name || memberRecord.userId?.email}`,
          description: "Organisation membership and data remain intact.",
          status: "info",
        });
      }
    }

    await memberRecord.save();

    res.json({
      message: "Representative updated successfully.",
      representative: serializeRepresentative(memberRecord),
    });
  } catch (error) {
    console.error("updateCorporateRepresentative error:", error);
    res.status(500).json({ error: "Failed to update representative." });
  }
};

export const getCorporateOpportunities = async (req, res) => {
  try {
    await ensureStarterOpportunities();

    const org = req.activeMembership.organisationId;
    const { pillar, eligibility, status, search } = req.query;

    const filter = { isActive: true };
    if (pillar && pillar !== "all") {
      filter.pillarId = pillar;
    }
    if (status && status !== "all") {
      filter.status = status;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim(), "i");
      filter.$or = [
        { title: regex },
        { summary: regex },
        { description: regex },
        { category: regex },
      ];
    }

    const [opportunities, orgRequests] = await Promise.all([
      CorporateOpportunity.find(filter).sort({ createdAt: 1 }),
      CorporateRequest.find({
        organisationId: org._id,
        opportunityId: { $ne: null },
      })
        .select("opportunityId status")
        .sort({ createdAt: -1 }),
    ]);

    const requestByOppId = new Map();
    for (const r of orgRequests) {
      const key = r.opportunityId.toString();
      if (!requestByOppId.has(key)) {
        requestByOppId.set(key, {
          requestId: r._id.toString(),
          status: r.status,
        });
      }
    }

    let items = opportunities.map((opp) => {
      const isEligible =
        Array.isArray(opp.eligibleTiers) &&
        opp.eligibleTiers.includes(org.tier);
      const existing = requestByOppId.get(opp._id.toString()) || null;
      return {
        id: opp._id.toString(),
        slug: opp.slug || null,
        title: opp.title,
        pillarId: opp.pillarId,
        category: opp.category,
        summary: opp.summary,
        description: opp.description,
        eligibleTiers: opp.eligibleTiers || [],
        status: opp.status,
        eventDate: opp.eventDate || null,
        locationOrFormat: opp.locationOrFormat || "",
        actionType: opp.actionType,
        isEligible,
        existingRequestStatus: existing?.status || null,
        existingRequestId: existing?.requestId || null,
      };
    });

    if (eligibility === "eligible") {
      items = items.filter((item) => item.isEligible);
    } else if (eligibility === "upgrade") {
      items = items.filter((item) => !item.isEligible);
    }

    res.json({
      opportunities: items,
      organisationTier: org.tier,
      membershipStatus: org.membershipStatus,
    });
  } catch (error) {
    console.error("getCorporateOpportunities error:", error);
    res.status(500).json({ error: "Failed to load corporate opportunities." });
  }
};

export const getCorporateActivity = async (req, res) => {
  try {
    const org = req.activeMembership.organisationId;
    const { pillarId, status, search } = req.query;

    const allOrgRequests = await CorporateRequest.find({
      organisationId: org._id,
    })
      .populate("submittedBy", "name email")
      .populate("opportunityId", "category locationOrFormat eventDate")
      .sort({ createdAt: -1 });

    const counts = {
      total: allOrgRequests.length,
      submittedOrUnderReview: allOrgRequests.filter((r) =>
        ["submitted", "under_review"].includes(r.status)
      ).length,
      confirmedOrUpcoming: allOrgRequests.filter((r) =>
        ["confirmed", "upcoming"].includes(r.status)
      ).length,
      completed: allOrgRequests.filter((r) => r.status === "completed").length,
      actionRequired: allOrgRequests.filter(
        (r) => r.status === "action_required"
      ).length,
    };

    let filteredRequests = allOrgRequests;
    if (pillarId && pillarId !== "all") {
      filteredRequests = filteredRequests.filter(
        (r) => r.pillarId === pillarId
      );
    }
    if (status && status !== "all") {
      filteredRequests = filteredRequests.filter((r) => r.status === status);
    }
    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      filteredRequests = filteredRequests.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          (r.notes || "").toLowerCase().includes(q) ||
          (r.submittedBy?.name || "").toLowerCase().includes(q)
      );
    }

    const auditLogs = await CorporateActivity.find({
      organisationId: org._id,
    })
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({
      counts,
      requests: filteredRequests.map((r) => ({
        id: r._id.toString(),
        opportunityId: r.opportunityId?._id?.toString() || null,
        category: r.opportunityId?.category || null,
        locationOrFormat: r.opportunityId?.locationOrFormat || null,
        title: r.title,
        pillarId: r.pillarId,
        requestType: r.requestType,
        status: r.status,
        notes: r.notes || "",
        adminNotes: r.adminNotes || "",
        scheduledDate: r.scheduledDate || r.opportunityId?.eventDate || null,
        submittedBy: {
          id: r.submittedBy?._id?.toString() || null,
          name: r.submittedBy?.name || "Member",
          email: r.submittedBy?.email || "",
        },
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
      activities: auditLogs.map((a) => ({
        id: a._id.toString(),
        type: a.type,
        title: a.title,
        description: a.description,
        pillar: a.pillar,
        status: a.status,
        actorName: a.actorName,
        createdAt: a.createdAt,
      })),
    });
  } catch (error) {
    console.error("getCorporateActivity error:", error);
    res.status(500).json({ error: "Failed to load corporate activity." });
  }
};

const ACTION_TO_REQUEST_TYPE = {
  register: "registration",
  nominate: "nomination",
  request_info: "benefit_request",
};

export const createCorporateRequest = async (req, res) => {
  try {
    const org = req.activeMembership.organisationId;

    if (org.membershipStatus !== "active") {
      return res.status(403).json({
        error:
          "Your organisation's corporate membership must be active before submitting requests.",
      });
    }

    const { opportunityId, title, pillarId, requestType, notes } = req.body;

    let opp = null;
    if (opportunityId) {
      opp = await CorporateOpportunity.findById(opportunityId);
      if (!opp || !opp.isActive) {
        return res.status(404).json({ error: "Opportunity not found." });
      }
      if (!opp.eligibleTiers.includes(org.tier)) {
        return res.status(403).json({
          error:
            "This opportunity requires a higher corporate membership tier.",
        });
      }
      if (
        opp.status === "not_currently_available" ||
        opp.actionType === "view_only"
      ) {
        return res.status(400).json({
          error:
            "This item is not currently open for registration or requests.",
        });
      }

      const duplicate = await CorporateRequest.findOne({
        organisationId: org._id,
        opportunityId: opp._id,
        status: {
          $in: [
            "submitted",
            "under_review",
            "confirmed",
            "upcoming",
            "action_required",
          ],
        },
      });
      if (duplicate) {
        return res.status(409).json({
          error:
            "Your organisation has already submitted an active request for this opportunity.",
        });
      }
    }

    const finalTitle = opp ? opp.title : String(title || "").trim();
    const finalPillar = opp ? opp.pillarId : pillarId;
    const validPillars = [
      "knowledge",
      "networking",
      "visibility",
      "talent",
      "business-opportunities",
    ];
    if (!finalTitle || !validPillars.includes(finalPillar)) {
      return res.status(400).json({
        error: "Valid title and ecosystem pillar are required.",
      });
    }

    const resolvedRequestType =
      requestType ||
      (opp?.category?.toLowerCase().includes("talentx")
        ? "trainer_request"
        : opp?.category?.toLowerCase().includes("showcase")
        ? "showcase"
        : ACTION_TO_REQUEST_TYPE[opp?.actionType] || "benefit_request");

    // Always create with status: "submitted" — never auto-confirmed
    const created = await CorporateRequest.create({
      organisationId: org._id,
      submittedBy: req.user._id,
      opportunityId: opp ? opp._id : null,
      title: finalTitle,
      pillarId: finalPillar,
      requestType: resolvedRequestType,
      status: "submitted",
      notes: String(notes || "").trim(),
      scheduledDate: opp?.eventDate || null,
    });

    await logCorporateActivity({
      organisationId: org._id,
      actorUserId: req.user._id,
      actorName: req.user.name,
      type: resolvedRequestType,
      title: `Request submitted: ${finalTitle}`,
      description: `Submitted by ${req.user.name} (${req.user.email})`,
      pillar: finalPillar,
      status: "pending",
    });

    transporter
      .sendMail({
        from: EMAIL_FROM,
        to: "myhrsg0@gmail.com, hello@myhrsg.org",
        replyTo: req.user.email,
        subject: `[Corporate Request] ${org.name}: ${finalTitle}`,
        text: [
          `New Corporate Member Request`,
          `Organisation: ${org.name} (${TIER_LABELS[org.tier] || org.tier})`,
          `Submitted By: ${req.user.name} (${req.user.email})`,
          `Title: ${finalTitle}`,
          `Pillar: ${finalPillar}`,
          `Type: ${resolvedRequestType}`,
          `Status: Submitted`,
          `Notes: ${created.notes || "None"}`,
        ].join("\n"),
      })
      .catch((err) =>
        console.error("Corporate request notification email error:", err)
      );

    res.status(201).json({
      message:
        "Your request has been submitted and is awaiting myHRSG review.",
      request: {
        id: created._id.toString(),
        opportunityId: created.opportunityId?.toString() || null,
        title: created.title,
        pillarId: created.pillarId,
        requestType: created.requestType,
        status: created.status,
        notes: created.notes,
        scheduledDate: created.scheduledDate,
        createdAt: created.createdAt,
      },
    });
  } catch (error) {
    console.error("createCorporateRequest error:", error);
    res.status(500).json({ error: "Failed to submit corporate request." });
  }
};

export const updateCorporateRequest = async (req, res) => {
  try {
    const org = req.activeMembership.organisationId;
    const { requestId } = req.params;
    const { action, notes } = req.body;

    const reqDoc = await CorporateRequest.findOne({
      _id: requestId,
      organisationId: org._id,
    });

    if (!reqDoc) {
      return res.status(404).json({ error: "Corporate request not found." });
    }

    if (action === "withdraw") {
      if (reqDoc.status !== "submitted") {
        return res.status(400).json({
          error: "Only requests with status 'Submitted' can be withdrawn.",
        });
      }
      const deletedTitle = reqDoc.title;
      const deletedPillar = reqDoc.pillarId;
      await CorporateRequest.deleteOne({ _id: reqDoc._id });

      await logCorporateActivity({
        organisationId: org._id,
        actorUserId: req.user._id,
        actorName: req.user.name,
        type: "request_withdrawn",
        title: `Request withdrawn: ${deletedTitle}`,
        description: `Withdrawn by ${req.user.name}`,
        pillar: deletedPillar,
        status: "info",
      });

      return res.json({
        message: "Request withdrawn successfully.",
        withdrawnId: requestId,
      });
    }

    if (reqDoc.status !== "action_required") {
      return res.status(400).json({
        error:
          "Additional details can only be submitted when status is 'Action required'.",
      });
    }

    if (!notes || !String(notes).trim()) {
      return res
        .status(400)
        .json({ error: "Please provide the requested details or notes." });
    }

    const appendedNote = String(notes).trim();
    reqDoc.notes = reqDoc.notes
      ? `${reqDoc.notes}\n\n[Follow-up from ${req.user.name}]: ${appendedNote}`
      : appendedNote;
    reqDoc.status = "under_review";
    await reqDoc.save();

    await logCorporateActivity({
      organisationId: org._id,
      actorUserId: req.user._id,
      actorName: req.user.name,
      type: "request_updated",
      title: `Action completed for: ${reqDoc.title}`,
      description: `Follow-up submitted by ${req.user.name}`,
      pillar: reqDoc.pillarId,
      status: "pending",
    });

    res.json({
      message: "Details submitted. Your request is now under review.",
      request: {
        id: reqDoc._id.toString(),
        status: reqDoc.status,
        notes: reqDoc.notes,
        updatedAt: reqDoc.updatedAt,
      },
    });
  } catch (error) {
    console.error("updateCorporateRequest error:", error);
    res.status(500).json({ error: "Failed to update corporate request." });
  }
};

// GET /api/corporate/trainers (Protected: isAuth + isCorporateMember)
// Strictly strips private commercialsNote, email, pincode, and adminReviewNotes
export const getCorporateApprovedTrainers = async (req, res) => {
  try {
    const { specialization, city, deliveryMode, search } = req.query;

    const filter = {
      approvalStatus: "approved",
      membershipStatus: "active",
      isProfilePublished: { $ne: false },
      publicProfileConsent: { $ne: false },
    };

    if (specialization && specialization !== "all") {
      filter.specializations = specialization;
    }
    if (deliveryMode && deliveryMode !== "all") {
      filter.deliveryModes = deliveryMode;
    }
    if (city && city !== "all") {
      filter.city = new RegExp(`^${String(city).trim()}$`, "i");
    }

    let trainers = await TrainerProfile.find(filter)
      .select("-commercialsNote -email -pincode -adminReviewNotes")
      .sort({ isFeaturedOfMonth: -1, createdAt: -1 });

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      trainers = trainers.filter((t) =>
        [
          t.name,
          t.headline,
          t.designation,
          t.city,
          t.organizationOrIndependent,
          t.bio,
          ...(t.specializations || []),
          ...(t.industryExperience || []),
          ...(t.languages || []),
          ...(t.portfolioModules || []).map((m) => m.title),
        ]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(q))
      );
    }

    const cities = await TrainerProfile.distinct("city", {
      approvalStatus: "approved",
      membershipStatus: "active",
      isProfilePublished: { $ne: false },
      publicProfileConsent: { $ne: false },
    });

    res.json({
      trainers: trainers.map((t) => ({
        id: t._id.toString(),
        _id: t._id.toString(),
        name: t.name,
        headline: t.headline || "",
        designation: t.designation,
        organizationOrIndependent:
          t.organizationOrIndependent || "Independent Trainer",
        totalExperienceYears: t.totalExperienceYears ?? 0,
        trainingExperienceYears: t.trainingExperienceYears ?? 0,
        specializations: t.specializations || [],
        industryExperience: t.industryExperience || [],
        geographicalCoverage: t.geographicalCoverage || "",
        deliveryModes: t.deliveryModes || [],
        languages: t.languages || [],
        corporateClientsServed: t.corporateClientsServed || [],
        certifications: t.certifications || [],
        bio: t.bio || "",
        portfolioModules: (t.portfolioModules || []).map((m) => ({
          id: m._id?.toString() || undefined,
          title: m.title,
          targetAudience: m.targetAudience || "",
          duration: m.duration || "",
          methodology: m.methodology || "",
          keyOutcomes: m.keyOutcomes || "",
        })),
        speakingTopics: t.speakingTopics || [],
        city: t.city,
        linkedinUrl: t.linkedinUrl,
        profilePicture: t.profilePicture,
        recognitionBadges: t.recognitionBadges || [],
        isFeaturedOfMonth: Boolean(t.isFeaturedOfMonth),
      })),
      cities: cities.filter(Boolean).sort(),
    });
  } catch (error) {
    console.error("getCorporateApprovedTrainers error:", error);
    res.status(500).json({ error: "Failed to load corporate trainers directory." });
  }
};

// POST /api/corporate/trainers/hire-request (Protected: isAuth + isCorporateMember)
export const submitCorporateHireTrainerRequest = async (req, res) => {
  try {
    const org = req.activeMembership.organisationId;
    if (org.membershipStatus !== "active") {
      return res.status(403).json({
        error:
          "Your organisation's corporate membership must be active before submitting trainer requests.",
      });
    }

    const {
      trainerId,
      trainerName,
      organizationName,
      contactName,
      contactEmail,
      title,
      specialization,
      participantCount,
      targetAudience,
      city,
      deliveryMode,
      preferredDates,
      notes,
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: "Training topic / title is required." });
    }

    const resolvedOrgName = String(organizationName || org.name || "").trim();
    const resolvedContactName = String(contactName || req.user.name || "").trim();
    const resolvedContactEmail = String(contactEmail || req.user.email || "")
      .trim()
      .toLowerCase();

    let verifiedTrainer = null;
    if (trainerId) {
      verifiedTrainer = await TrainerProfile.findOne({
        _id: trainerId,
        approvalStatus: "approved",
        membershipStatus: "active",
      }).select("name city designation");
    }

    const requestTitle = verifiedTrainer
      ? `Trainer Request (${verifiedTrainer.name}): ${String(title).trim()}`
      : trainerName
      ? `Trainer Request (${String(trainerName).trim()}): ${String(title).trim()}`
      : `TalentX Trainer Requirement: ${String(title).trim()}`;

    const parsedCount =
      participantCount !== undefined &&
      participantCount !== null &&
      participantCount !== ""
        ? Number(participantCount)
        : null;

    const noteParts = [
      verifiedTrainer
        ? `Requested Trainer: ${verifiedTrainer.name} (${verifiedTrainer.city})`
        : trainerName
        ? `Requested Trainer: ${String(trainerName).trim()}`
        : "Open Custom Training Requirement",
      specialization ? `Specialization: ${specialization}` : null,
      parsedCount ? `Participants: ${parsedCount}` : null,
      deliveryMode ? `Mode: ${deliveryMode}` : null,
      city ? `City: ${city}` : null,
      preferredDates ? `Preferred Dates: ${preferredDates}` : null,
      notes ? `Details: ${String(notes).trim()}` : null,
    ].filter(Boolean);

    // 1. Save CorporateRequest with status "submitted" so it appears immediately in /corporate/activity
    const corporateReq = await CorporateRequest.create({
      organisationId: org._id,
      submittedBy: req.user._id,
      opportunityId: null,
      title: requestTitle,
      pillarId: "talent",
      requestType: "trainer_request",
      status: "submitted",
      notes: noteParts.join("\n"),
    });

    // 2. Also create a linked TrainingRequirement (status "submitted") for Admin Trainers Network queue
    const requirement = await TrainingRequirement.create({
      organizationName: resolvedOrgName || org.name,
      contactName: resolvedContactName || req.user.name,
      contactEmail: resolvedContactEmail || req.user.email,
      organisationId: org._id,
      title: String(title).trim(),
      specialization:
        String(specialization || "").trim() || "Leadership & Management",
      participantCount:
        parsedCount && !Number.isNaN(parsedCount) && parsedCount >= 1
          ? parsedCount
          : null,
      targetAudience: String(targetAudience || "").trim(),
      city: String(city || "").trim(),
      deliveryMode: ["Online", "Offline", "Hybrid"].includes(deliveryMode)
        ? deliveryMode
        : "Online",
      preferredDates: String(preferredDates || "").trim(),
      description: noteParts.join("\n"),
      status: "submitted",
      adminNotes: verifiedTrainer
        ? `Requested specific trainer ID: ${verifiedTrainer._id.toString()}`
        : "",
    });

    // 3. Log CorporateActivity
    await logCorporateActivity({
      organisationId: org._id,
      actorUserId: req.user._id,
      actorName: req.user.name,
      type: "trainer_request",
      title: `Submitted trainer inquiry: ${String(title).trim()}`,
      description: verifiedTrainer
        ? `Requested trainer: ${verifiedTrainer.name}`
        : "Custom TalentX trainer requirement submitted",
      pillar: "talent",
      status: "pending",
    });

    // 4. Non-blocking admin email notification
    transporter
      .sendMail({
        from: EMAIL_FROM,
        to: "myhrsg0@gmail.com, hello@myhrsg.org",
        replyTo: resolvedContactEmail || req.user.email,
        subject: `[Corporate Trainer Hire Request] ${resolvedOrgName}: ${String(title).trim()}`,
        text: [
          `New Corporate Dashboard Trainer Hire Request`,
          `Organisation: ${resolvedOrgName}`,
          `Submitted By: ${resolvedContactName} (${resolvedContactEmail})`,
          ...noteParts,
        ].join("\n"),
      })
      .catch((err) =>
        console.error("Corporate hire trainer email error:", err)
      );

    res.status(201).json({
      message:
        "Trainer inquiry submitted with status Submitted. Our team will coordinate next steps shortly.",
      corporateRequest: {
        id: corporateReq._id.toString(),
        title: corporateReq.title,
        status: corporateReq.status,
      },
      requirement: {
        id: requirement._id.toString(),
        status: requirement.status,
      },
    });
  } catch (error) {
    console.error("submitCorporateHireTrainerRequest error:", error);
    res.status(500).json({ error: "Failed to submit trainer hire request." });
  }
};

// GET /api/corporate/directory (Protected: isAuth + isCorporateMember)
// Returns Published MoU colleges, partners & sponsors with 13-category multi-assignment filtering (no external website links)
export const getCorporateDirectory = async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {
      publicationStatus: { $ne: "Draft" },
    };

    if (category && category !== "All" && category !== "all") {
      filter.$or = [{ categories: category }, { category }];
    }

    let entries = await DisplaySponsor.find(filter)
      .sort({ order: 1, createdAt: -1 })
      .lean();

    // Deduplicate by record ID when matched across multi-category criteria
    const seen = new Set();
    entries = entries.filter((item) => {
      const id = item._id.toString();
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      entries = entries.filter((item) =>
        [
          item.name,
          item.category,
          item.relationshipType,
          item.description,
          ...(item.categories || []),
          ...(item.subcategories || []),
        ]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(q))
      );
    }

    res.json({
      items: entries.map((item) => {
        const categories =
          Array.isArray(item.categories) && item.categories.length > 0
            ? item.categories
            : item.category
            ? [item.category]
            : [];
        return {
          id: item._id.toString(),
          name: item.name,
          logo: item.logo,
          categories,
          subcategories: Array.isArray(item.subcategories) ? item.subcategories : [],
          relationshipType: item.relationshipType || "Partner",
          description: item.description || "",
        };
      }),
    });
  } catch (error) {
    console.error("getCorporateDirectory error:", error);
    res.status(500).json({ error: "Failed to load corporate directory." });
  }
};

// GET /api/corporate/networking (Protected: isAuth + isCorporateMember)
// Returns published peer Corporate Member organisation profiles (no external website links)
export const getCorporateNetworking = async (req, res) => {
  try {
    const myOrgId = req.activeMembership.organisationId._id;
    const { search, tier, category } = req.query;

    const filter = {
      profileStatus: "published",
      publicProfileConsent: { $ne: false },
      membershipStatus: "active",
      _id: { $ne: myOrgId },
    };

    if (tier && tier !== "all") {
      filter.tier = tier;
    }
    if (category && category !== "All" && category !== "all") {
      filter.categories = category;
    }

    let orgs = await Organisation.find(filter)
      .select("name logoUrl description hrInitiatives achievements categories tier")
      .sort({ name: 1 })
      .lean();

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      orgs = orgs.filter((org) =>
        [
          org.name,
          org.description,
          org.hrInitiatives,
          org.achievements,
          ...(org.categories || []),
        ]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(q))
      );
    }

    res.json({
      peers: orgs.map((org) => ({
        id: org._id.toString(),
        name: org.name,
        logoUrl: org.logoUrl || "",
        description: org.description || "",
        hrInitiatives: org.hrInitiatives || "",
        achievements: org.achievements || "",
        categories: Array.isArray(org.categories) ? org.categories : [],
        tier: org.tier || "associate",
      })),
    });
  } catch (error) {
    console.error("getCorporateNetworking error:", error);
    res.status(500).json({ error: "Failed to load corporate peer network." });
  }
};

// GET /api/corporate/connections (Protected: isAuth + isCorporateMember)
export const getMyCorporateConnections = async (req, res) => {
  try {
    const orgId = req.activeMembership.organisationId._id;
    const requests = await ConnectionRequest.find({
      requesterOrganisationId: orgId,
    })
      .sort({ createdAt: -1 })
      .populate("requesterUserId", "name email")
      .lean();

    res.json({
      connections: requests.map((r) => ({
        id: r._id.toString(),
        targetType: r.targetType,
        targetId: r.targetId.toString(),
        targetName: r.targetName,
        purposeMessage: r.purposeMessage,
        status: r.status,
        memberStatusNote: r.memberStatusNote || "",
        requestedByName: r.requesterUserId?.name || "Representative",
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })),
    });
  } catch (error) {
    console.error("getMyCorporateConnections error:", error);
    res.status(500).json({ error: "Failed to load connection requests." });
  }
};

// POST /api/corporate/connections (Protected: isAuth + isCorporateMember)
export const createCorporateConnectionRequest = async (req, res) => {
  try {
    const org = req.activeMembership.organisationId;
    const { targetType, targetId, purposeMessage } = req.body || {};

    if (!["directory_partner", "corporate_member"].includes(targetType)) {
      return res.status(400).json({ error: "Invalid connection target type." });
    }
    if (!targetId) {
      return res.status(400).json({ error: "Target organisation is required." });
    }
    const cleanMessage = String(purposeMessage || "").trim();
    if (cleanMessage.length < 10) {
      return res.status(400).json({
        error: "Please share a brief purpose message (at least 10 characters) for the myHRSG team.",
        errors: {
          purposeMessage: "Please describe the purpose of your introduction request (minimum 10 characters).",
        },
      });
    }

    let resolvedTargetName = "";
    if (targetType === "directory_partner") {
      const partner = await DisplaySponsor.findOne({
        _id: targetId,
        publicationStatus: { $ne: "Draft" },
      }).lean();
      if (!partner) {
        return res.status(404).json({ error: "Published partner record not found." });
      }
      resolvedTargetName = partner.name;
    } else {
      if (String(targetId) === org._id.toString()) {
        return res.status(400).json({ error: "Cannot request a connection to your own organisation." });
      }
      const peer = await Organisation.findOne({
        _id: targetId,
        profileStatus: "published",
        membershipStatus: "active",
        publicProfileConsent: { $ne: false },
      }).lean();
      if (!peer) {
        return res.status(404).json({ error: "Published corporate peer not found." });
      }
      resolvedTargetName = peer.name;
    }

    // Prevent duplicate active request for the same requester org and target
    const existingActive = await ConnectionRequest.findOne({
      requesterOrganisationId: org._id,
      targetType,
      targetId,
      status: { $nin: ["Completed", "Declined", "Cancelled"] },
    });

    if (existingActive) {
      return res.status(409).json({
        error: `You already have an active connection request (${existingActive.status}) for ${resolvedTargetName}.`,
      });
    }

    const conn = await ConnectionRequest.create({
      requesterUserId: req.user._id,
      requesterOrganisationId: org._id,
      targetType,
      targetId,
      targetName: resolvedTargetName,
      purposeMessage: cleanMessage,
      status: "New",
      auditLog: [
        {
          action: "created",
          status: "New",
          actorUserId: req.user._id,
          actorName: req.user.name,
          note: "Submitted by corporate representative via portal.",
          timestamp: new Date(),
        },
      ],
    });

    await logCorporateActivity({
      organisationId: org._id,
      actorUserId: req.user._id,
      actorName: req.user.name,
      type: "connection_requested",
      title: `Connection request submitted: ${resolvedTargetName}`,
      description: cleanMessage,
      pillar: "networking",
      status: "pending",
    });

    transporter
      .sendMail({
        from: EMAIL_FROM,
        to: "myhrsg0@gmail.com, hello@myhrsg.org",
        replyTo: req.user.email,
        subject: `[Connection Request] ${org.name} -> ${resolvedTargetName}`,
        text: [
          `New Admin-Facilitated Connection Request`,
          `Requester Organisation: ${org.name}`,
          `Requester User: ${req.user.name} (${req.user.email})`,
          `Target Type: ${targetType === "directory_partner" ? "Corporate Directory Partner" : "Corporate Member Peer"}`,
          `Target Name: ${resolvedTargetName}`,
          `Purpose: ${cleanMessage}`,
          `Status: New (Routed for Admin Introduction)`,
        ].join("\n"),
      })
      .catch((err) => console.error("Connection request notification error:", err));

    res.status(201).json({
      message: `Connection request for ${resolvedTargetName} submitted to the myHRSG team.`,
      connection: {
        id: conn._id.toString(),
        targetType: conn.targetType,
        targetId: conn.targetId.toString(),
        targetName: conn.targetName,
        purposeMessage: conn.purposeMessage,
        status: conn.status,
        memberStatusNote: conn.memberStatusNote || "",
        createdAt: conn.createdAt,
      },
    });
  } catch (error) {
    console.error("createCorporateConnectionRequest error:", error);
    res.status(500).json({ error: "Failed to submit connection request." });
  }
};
