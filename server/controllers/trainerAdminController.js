import { TrainerProfile } from "../models/TrainerProfile.js";
import { TrainerEventApplication } from "../models/TrainerEventApplication.js";
import { TrainingRequirement } from "../models/TrainingRequirement.js";
import { TrainerAssignmentApplication } from "../models/TrainerAssignmentApplication.js";
import { transporter, EMAIL_FROM } from "../config/email.js";

const VALID_APPROVAL_STATUSES = ["pending", "approved", "rejected"];
const VALID_MEMBERSHIP_STATUSES = ["active", "inactive"];
const VALID_BADGES = ["verified", "featured", "guest_speaker", "excellence"];
const VALID_REQUIREMENT_STATUSES = [
  "submitted",
  "vetting",
  "open_for_trainers",
  "shortlisting",
  "assigned",
  "completed",
  "closed",
];
const VALID_ASSIGNMENT_APP_STATUSES = [
  "submitted",
  "shortlisted",
  "selected",
  "not_selected",
];
const VALID_SPEAKING_STATUSES = [
  "submitted",
  "under_review",
  "confirmed",
  "completed",
  "not_selected",
];

const sendTrainerVerificationEmail = ({
  toEmail,
  trainerName,
  approvalStatus,
  adminReviewNotes,
}) => {
  if (!toEmail) return;
  const dashboardUrl = `${
    process.env.CLIENT_URL || "https://myhrsg.org"
  }/trainer/dashboard`;
  const subject =
    approvalStatus === "approved"
      ? "Congratulations! Your myHRSG Corporate Trainer Profile is Approved"
      : "Update on Your myHRSG Corporate Trainer Application";

  const bodyLines =
    approvalStatus === "approved"
      ? [
          `Hi ${trainerName || "Trainer"},`,
          ``,
          `Your application to join the myHRSG Corporate Trainers Network has been approved!`,
          `Your profile is now live in the public Explore Trainers directory with the Verified Trainer badge.`,
          adminReviewNotes ? `Review Notes: ${adminReviewNotes}` : null,
          ``,
          `Access your Trainer Dashboard: ${dashboardUrl}`,
          ``,
          `– Team myHRSG`,
        ]
      : [
          `Hi ${trainerName || "Trainer"},`,
          ``,
          `Your myHRSG Corporate Trainer application status has been updated to: ${approvalStatus.toUpperCase()}.`,
          adminReviewNotes ? `Feedback Notes: ${adminReviewNotes}` : null,
          ``,
          `Review and update your profile here: ${dashboardUrl}`,
          ``,
          `– Team myHRSG`,
        ];

  return transporter
    .sendMail({
      from: EMAIL_FROM,
      to: toEmail,
      subject,
      text: bodyLines.filter((l) => l !== null).join("\n"),
    })
    .catch((err) => console.error("Trainer verification email error:", err));
};

const notifyMatchingApprovedTrainers = async (requirement) => {
  try {
    const matching = await TrainerProfile.find({
      approvalStatus: "approved",
      membershipStatus: "active",
      specializations: requirement.specialization,
    })
      .select("name email")
      .limit(50);

    if (matching.length === 0) return;

    const oppsUrl = `${
      process.env.CLIENT_URL || "https://myhrsg.org"
    }/trainer/opportunities`;

    await Promise.allSettled(
      matching.map((t) =>
        transporter.sendMail({
          from: EMAIL_FROM,
          to: t.email,
          subject: `New Corporate Training Opportunity: ${requirement.title}`,
          text: [
            `Hi ${t.name || "Trainer"},`,
            ``,
            `A new vetted corporate training requirement matching your specialization (${requirement.specialization}) is now open on myHRSG:`,
            `Title: ${requirement.title}`,
            `City / Mode: ${requirement.city || "Flexible"} / ${requirement.deliveryMode}`,
            `Target Audience: ${requirement.targetAudience || "Corporate Teams"}`,
            ``,
            `Review details and express interest in your Trainer Dashboard:`,
            `${oppsUrl}`,
            ``,
            `– Team myHRSG`,
          ].join("\n"),
        })
      )
    );
  } catch (err) {
    console.error("notifyMatchingApprovedTrainers error:", err);
  }
};

// =========================================================================
// 1. TRAINER APPLICATIONS & RECOGNITION BADGES
// =========================================================================

// GET /api/trainers/admin/profiles
export const getAdminTrainerProfiles = async (req, res) => {
  try {
    const { approvalStatus, search } = req.query;
    const filter = {};
    if (approvalStatus && approvalStatus !== "all") {
      filter.approvalStatus = approvalStatus;
    }

    let profiles = await TrainerProfile.find(filter).sort({ createdAt: -1 });

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      profiles = profiles.filter((t) =>
        [
          t.name,
          t.email,
          t.city,
          t.designation,
          ...(t.specializations || []),
        ]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q))
      );
    }

    const allCounts = await TrainerProfile.aggregate([
      { $group: { _id: "$approvalStatus", count: { $sum: 1 } } },
    ]);
    const counts = { pending: 0, approved: 0, rejected: 0 };
    for (const c of allCounts) {
      if (c._id in counts) counts[c._id] = c.count;
    }

    res.json({
      counts,
      trainers: profiles.map((t) => ({
        id: t._id.toString(),
        userId: t.userId?.toString() || null,
        name: t.name,
        email: t.email,
        linkedinUrl: t.linkedinUrl,
        city: t.city,
        pincode: t.pincode,
        profilePicture: t.profilePicture,
        headline: t.headline || "",
        designation: t.designation,
        organizationOrIndependent: t.organizationOrIndependent || "",
        totalExperienceYears: t.totalExperienceYears ?? 0,
        trainingExperienceYears: t.trainingExperienceYears ?? 0,
        specializations: t.specializations || [],
        speakingTopics: t.speakingTopics || [],
        industryExperience: t.industryExperience || [],
        geographicalCoverage: t.geographicalCoverage || "",
        deliveryModes: t.deliveryModes || [],
        languages: t.languages || [],
        corporateClientsServed: t.corporateClientsServed || [],
        certifications: t.certifications || [],
        bio: t.bio || "",
        portfolioUrl: t.portfolioUrl || "",
        portfolioModules: t.portfolioModules || [],
        commercialsNote: t.commercialsNote || "",
        approvalStatus: t.approvalStatus,
        isProfilePublished: t.isProfilePublished !== false,
        applicationReference: t.applicationReference || "",
        privacyNoticeAccepted: Boolean(t.privacyNoticeAccepted),
        publicProfileConsent: Boolean(t.publicProfileConsent),
        marketingConsent: Boolean(t.marketingConsent),
        consentUpdatedAt: t.consentUpdatedAt || null,
        adminReviewNotes: t.adminReviewNotes || "",
        reviewedByName: t.reviewedByName || "",
        reviewedAt: t.reviewedAt || null,
        recognitionBadges: t.recognitionBadges || [],
        isFeaturedOfMonth: Boolean(t.isFeaturedOfMonth),
        membershipStatus: t.membershipStatus || "active",
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
      })),
    });
  } catch (error) {
    console.error("getAdminTrainerProfiles error:", error);
    res.status(500).json({ error: "Failed to load trainer applications." });
  }
};

// PATCH /api/trainers/admin/profiles/:trainerId
export const updateAdminTrainerProfile = async (req, res) => {
  try {
    const { trainerId } = req.params;
    const {
      approvalStatus,
      membershipStatus,
      isFeaturedOfMonth,
      recognitionBadges,
      adminReviewNotes,
    } = req.body;

    const trainer = await TrainerProfile.findById(trainerId);
    if (!trainer) {
      return res.status(404).json({ error: "Trainer profile not found." });
    }

    if (
      approvalStatus !== undefined &&
      !VALID_APPROVAL_STATUSES.includes(approvalStatus)
    ) {
      return res.status(400).json({ error: "Invalid approval status." });
    }
    if (
      membershipStatus !== undefined &&
      !VALID_MEMBERSHIP_STATUSES.includes(membershipStatus)
    ) {
      return res.status(400).json({ error: "Invalid membership status." });
    }

    const prevStatus = trainer.approvalStatus;

    if (approvalStatus !== undefined) trainer.approvalStatus = approvalStatus;
    if (membershipStatus !== undefined) {
      trainer.membershipStatus = membershipStatus;
    }
    if (adminReviewNotes !== undefined) {
      trainer.adminReviewNotes = String(adminReviewNotes).trim();
    }

    let nextBadges = Array.isArray(recognitionBadges)
      ? recognitionBadges.filter((b) => VALID_BADGES.includes(b))
      : [...(trainer.recognitionBadges || [])];

    if (isFeaturedOfMonth !== undefined) {
      trainer.isFeaturedOfMonth = Boolean(isFeaturedOfMonth);
      if (trainer.isFeaturedOfMonth && !nextBadges.includes("featured")) {
        nextBadges.push("featured");
      }
    }

    // Automatically assign Verified Trainer badge when approved
    if (
      trainer.approvalStatus === "approved" &&
      !nextBadges.includes("verified")
    ) {
      nextBadges.push("verified");
    }

    trainer.recognitionBadges = Array.from(new Set(nextBadges));
    trainer.reviewedBy = req.user._id;
    trainer.reviewedByName = req.user.name || req.user.email;
    trainer.reviewedAt = new Date();

    await trainer.save();

    if (
      approvalStatus !== undefined &&
      approvalStatus !== prevStatus
    ) {
      sendTrainerVerificationEmail({
        toEmail: trainer.email,
        trainerName: trainer.name,
        approvalStatus: trainer.approvalStatus,
        adminReviewNotes: trainer.adminReviewNotes,
      });
    }

    res.json({
      message: "Trainer profile updated.",
      trainer: {
        id: trainer._id.toString(),
        approvalStatus: trainer.approvalStatus,
        membershipStatus: trainer.membershipStatus,
        recognitionBadges: trainer.recognitionBadges,
        isFeaturedOfMonth: trainer.isFeaturedOfMonth,
        adminReviewNotes: trainer.adminReviewNotes,
        reviewedByName: trainer.reviewedByName,
      },
    });
  } catch (error) {
    console.error("updateAdminTrainerProfile error:", error);
    res.status(500).json({ error: "Failed to update trainer profile." });
  }
};

// =========================================================================
// 2. CORPORATE TRAINING REQUIREMENTS & SHORTLISTING
// =========================================================================

// GET /api/trainers/admin/requirements
export const getAdminTrainingRequirements = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== "all") {
      filter.status = status;
    }

    let requirements = await TrainingRequirement.find(filter)
      .populate("assignedTrainerId", "name city email designation")
      .sort({ createdAt: -1 });

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      requirements = requirements.filter((r) =>
        [
          r.title,
          r.organizationName,
          r.contactName,
          r.contactEmail,
          r.specialization,
          r.city,
        ]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q))
      );
    }

    const reqIds = requirements.map((r) => r._id);
    const allApps = await TrainerAssignmentApplication.find({
      requirementId: { $in: reqIds },
    })
      .populate(
        "trainerId",
        "name email city designation linkedinUrl recognitionBadges profilePicture approvalStatus"
      )
      .sort({ createdAt: -1 });

    const appsByReq = new Map();
    for (const app of allApps) {
      const key = app.requirementId.toString();
      if (!appsByReq.has(key)) appsByReq.set(key, []);
      appsByReq.get(key).push({
        id: app._id.toString(),
        requirementId: key,
        trainer: app.trainerId
          ? {
              id: app.trainerId._id.toString(),
              name: app.trainerId.name,
              email: app.trainerId.email,
              city: app.trainerId.city,
              designation: app.trainerId.designation,
              linkedinUrl: app.trainerId.linkedinUrl,
              profilePicture: app.trainerId.profilePicture,
              recognitionBadges: app.trainerId.recognitionBadges || [],
            }
          : null,
        proposedApproach: app.proposedApproach,
        availability: app.availability,
        proposedCommercials: app.proposedCommercials || "",
        status: app.status,
        adminNotes: app.adminNotes || "",
        reviewedByName: app.reviewedByName || "",
        createdAt: app.createdAt,
      });
    }

    res.json({
      requirements: requirements.map((r) => ({
        id: r._id.toString(),
        organizationName: r.organizationName,
        contactName: r.contactName,
        contactEmail: r.contactEmail,
        contactPhone: r.contactPhone || "",
        title: r.title,
        specialization: r.specialization,
        participantCount: r.participantCount,
        targetAudience: r.targetAudience || "",
        city: r.city || "",
        deliveryMode: r.deliveryMode,
        preferredDates: r.preferredDates || "",
        budgetRange: r.budgetRange || "",
        description: r.description,
        status: r.status,
        adminNotes: r.adminNotes || "",
        corporateFeedback: r.corporateFeedback || "",
        reviewedByName: r.reviewedByName || "",
        assignedTrainer: r.assignedTrainerId
          ? {
              id: r.assignedTrainerId._id.toString(),
              name: r.assignedTrainerId.name,
              city: r.assignedTrainerId.city,
              email: r.assignedTrainerId.email,
            }
          : null,
        applications: appsByReq.get(r._id.toString()) || [],
        createdAt: r.createdAt,
      })),
    });
  } catch (error) {
    console.error("getAdminTrainingRequirements error:", error);
    res.status(500).json({ error: "Failed to load training requirements." });
  }
};

// PATCH /api/trainers/admin/requirements/:reqId
export const updateAdminTrainingRequirement = async (req, res) => {
  try {
    const { reqId } = req.params;
    const { status, adminNotes, corporateFeedback, assignedTrainerId } =
      req.body;

    const requirement = await TrainingRequirement.findById(reqId);
    if (!requirement) {
      return res.status(404).json({ error: "Training requirement not found." });
    }

    if (status !== undefined && !VALID_REQUIREMENT_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid requirement status." });
    }

    const prevStatus = requirement.status;

    if (status !== undefined) requirement.status = status;
    if (adminNotes !== undefined) {
      requirement.adminNotes = String(adminNotes).trim();
    }
    if (corporateFeedback !== undefined) {
      requirement.corporateFeedback = String(corporateFeedback).trim();
    }
    if (assignedTrainerId !== undefined) {
      requirement.assignedTrainerId = assignedTrainerId || null;
    }

    requirement.reviewedBy = req.user._id;
    requirement.reviewedByName = req.user.name || req.user.email;

    await requirement.save();

    if (
      status === "open_for_trainers" &&
      prevStatus !== "open_for_trainers"
    ) {
      notifyMatchingApprovedTrainers(requirement);
    }

    res.json({
      message: "Training requirement updated.",
      requirement: {
        id: requirement._id.toString(),
        status: requirement.status,
        adminNotes: requirement.adminNotes,
        reviewedByName: requirement.reviewedByName,
      },
    });
  } catch (error) {
    console.error("updateAdminTrainingRequirement error:", error);
    res.status(500).json({ error: "Failed to update training requirement." });
  }
};

// PATCH /api/trainers/admin/applications/:appId
export const updateAdminAssignmentApplication = async (req, res) => {
  try {
    const { appId } = req.params;
    const { status, adminNotes } = req.body;

    if (
      status !== undefined &&
      !VALID_ASSIGNMENT_APP_STATUSES.includes(status)
    ) {
      return res.status(400).json({ error: "Invalid application status." });
    }

    const app = await TrainerAssignmentApplication.findById(appId)
      .populate("trainerId", "name email")
      .populate("requirementId", "title organizationName status");

    if (!app) {
      return res
        .status(404)
        .json({ error: "Trainer assignment application not found." });
    }

    if (status !== undefined) app.status = status;
    if (adminNotes !== undefined) app.adminNotes = String(adminNotes).trim();
    app.reviewedBy = req.user._id;
    app.reviewedByName = req.user.name || req.user.email;

    await app.save();

    // When a trainer is selected, link assignedTrainerId on the requirement and mark assigned
    if (app.status === "selected" && app.requirementId?._id) {
      await TrainingRequirement.findByIdAndUpdate(app.requirementId._id, {
        $set: {
          assignedTrainerId: app.trainerId?._id || app.trainerId,
          status:
            app.requirementId.status === "completed" ||
            app.requirementId.status === "closed"
              ? app.requirementId.status
              : "assigned",
          reviewedBy: req.user._id,
          reviewedByName: req.user.name || req.user.email,
        },
      });
    }

    if (status && ["shortlisted", "selected"].includes(status) && app.trainerId?.email) {
      transporter
        .sendMail({
          from: EMAIL_FROM,
          to: app.trainerId.email,
          subject: `Update on Corporate Requirement: ${
            app.requirementId?.title || "Training Assignment"
          } (${status.toUpperCase()})`,
          text: [
            `Hi ${app.trainerId.name || "Trainer"},`,
            ``,
            `Your application for "${app.requirementId?.title}" has been marked as ${status.toUpperCase()}.`,
            app.adminNotes ? `Review Notes: ${app.adminNotes}` : null,
            ``,
            `View details in your Trainer Dashboard: ${
              process.env.CLIENT_URL || "https://myhrsg.org"
            }/trainer/opportunities`,
            ``,
            `– Team myHRSG`,
          ]
            .filter((l) => l !== null)
            .join("\n"),
        })
        .catch((err) =>
          console.error("Trainer selection notification email error:", err)
        );
    }

    res.json({
      message: "Trainer application updated.",
      application: {
        id: app._id.toString(),
        status: app.status,
        adminNotes: app.adminNotes,
        reviewedByName: app.reviewedByName,
      },
    });
  } catch (error) {
    console.error("updateAdminAssignmentApplication error:", error);
    res.status(500).json({ error: "Failed to update trainer application." });
  }
};

// =========================================================================
// 3. TRAINER SPEAKING & WEBINAR PROPOSALS
// =========================================================================

// GET /api/trainers/admin/speaking-applications
export const getAdminSpeakingApplications = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && status !== "all") filter.status = status;

    const applications = await TrainerEventApplication.find(filter)
      .populate("trainerId", "name email city designation")
      .sort({ createdAt: -1 });

    res.json({
      applications: applications.map((a) => ({
        id: a._id.toString(),
        trainer: a.trainerId
          ? {
              id: a.trainerId._id.toString(),
              name: a.trainerId.name,
              email: a.trainerId.email,
              city: a.trainerId.city,
              designation: a.trainerId.designation,
            }
          : null,
        opportunityTitle: a.opportunityTitle,
        eventType: a.eventType,
        proposedTopic: a.proposedTopic,
        abstract: a.abstract || "",
        status: a.status,
        adminNotes: a.adminNotes || "",
        createdAt: a.createdAt,
      })),
    });
  } catch (error) {
    console.error("getAdminSpeakingApplications error:", error);
    res
      .status(500)
      .json({ error: "Failed to load trainer speaking proposals." });
  }
};

// PATCH /api/trainers/admin/speaking-applications/:appId
export const updateAdminSpeakingApplication = async (req, res) => {
  try {
    const { appId } = req.params;
    const { status, adminNotes } = req.body;

    if (status !== undefined && !VALID_SPEAKING_STATUSES.includes(status)) {
      return res.status(400).json({ error: "Invalid speaking status." });
    }

    const app = await TrainerEventApplication.findById(appId);
    if (!app) {
      return res
        .status(404)
        .json({ error: "Trainer speaking proposal not found." });
    }

    if (status !== undefined) app.status = status;
    if (adminNotes !== undefined) app.adminNotes = String(adminNotes).trim();
    await app.save();

    res.json({
      message: "Speaking proposal updated.",
      application: {
        id: app._id.toString(),
        status: app.status,
        adminNotes: app.adminNotes,
      },
    });
  } catch (error) {
    console.error("updateAdminSpeakingApplication error:", error);
    res
      .status(500)
      .json({ error: "Failed to update speaking proposal." });
  }
};
