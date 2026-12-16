import jwt from "jsonwebtoken";
import { TrainerProfile } from "../models/TrainerProfile.js";
import { TrainerEventApplication } from "../models/TrainerEventApplication.js";
import { TrainingRequirement } from "../models/TrainingRequirement.js";
import { TrainerAssignmentApplication } from "../models/TrainerAssignmentApplication.js";
import { OrganisationMember } from "../models/OrganisationMember.js";
import { User } from "../models/User.js";
import { transporter, EMAIL_FROM } from "../config/email.js";
import { recordConsentBundle } from "./consentController.js";

const generateTrainerOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

const LINKEDIN_REGEX =
  /^https?:\/\/(www\.)?linkedin\.com\/(in|company)\/[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PINCODE_REGEX = /^[1-9][0-9]{5}$|^[A-Za-z0-9\s-]{4,10}$/;
const IMAGE_URL_REGEX = /^https?:\/\/.+/i;

const VALID_DELIVERY_MODES = ["Online", "Offline", "Hybrid"];
const VALID_SPEAKING_EVENT_TYPES = [
  "Webinar",
  "Masterclass",
  "Panel Discussion",
  "HR Conclave Speaker",
];

const normalizeStringArray = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.map((v) => String(v).trim()).filter(Boolean);
  }
  return String(val)
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
};

const normalizePortfolioModules = (val) => {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => ({
      title: String(item?.title || "").trim(),
      targetAudience: String(item?.targetAudience || "").trim(),
      duration: String(item?.duration || "").trim(),
      methodology: String(item?.methodology || "").trim(),
      keyOutcomes: String(item?.keyOutcomes || "").trim(),
    }))
    .filter((item) => Boolean(item.title));
};

// Strictly strips commercialsNote, email, pincode, and adminReviewNotes on public directory endpoints
const serializePublicTrainer = (trainer) => ({
  id: trainer._id.toString(),
  name: trainer.name,
  headline: trainer.headline || "",
  city: trainer.city,
  linkedinUrl: trainer.linkedinUrl,
  profilePicture: trainer.profilePicture,
  designation: trainer.designation,
  organizationOrIndependent:
    trainer.organizationOrIndependent || "Independent Trainer",
  totalExperienceYears: trainer.totalExperienceYears ?? 0,
  trainingExperienceYears: trainer.trainingExperienceYears ?? 0,
  specializations: trainer.specializations || [],
  speakingTopics: trainer.speakingTopics || [],
  portfolioModules: (trainer.portfolioModules || []).map((m) => ({
    id: m._id?.toString() || undefined,
    title: m.title,
    targetAudience: m.targetAudience || "",
    duration: m.duration || "",
    methodology: m.methodology || "",
    keyOutcomes: m.keyOutcomes || "",
  })),
  industryExperience: trainer.industryExperience || [],
  geographicalCoverage: trainer.geographicalCoverage || "",
  deliveryModes: trainer.deliveryModes || [],
  languages: trainer.languages || [],
  corporateClientsServed: trainer.corporateClientsServed || [],
  certifications: trainer.certifications || [],
  bio: trainer.bio || "",
  portfolioUrl: trainer.portfolioUrl || "",
  recognitionBadges: trainer.recognitionBadges || [],
  isFeaturedOfMonth: Boolean(trainer.isFeaturedOfMonth),
  approvalStatus: trainer.approvalStatus,
});

const serializeOwnTrainerProfile = (trainer) =>
  trainer
    ? {
        id: trainer._id.toString(),
        userId: trainer.userId?.toString() || null,
        name: trainer.name,
        email: trainer.email,
        linkedinUrl: trainer.linkedinUrl,
        city: trainer.city,
        pincode: trainer.pincode,
        profilePicture: trainer.profilePicture,
        headline: trainer.headline || "",
        designation: trainer.designation,
        organizationOrIndependent:
          trainer.organizationOrIndependent || "Independent Trainer",
        totalExperienceYears: trainer.totalExperienceYears ?? 0,
        trainingExperienceYears: trainer.trainingExperienceYears ?? 0,
        specializations: trainer.specializations || [],
        speakingTopics: trainer.speakingTopics || [],
        portfolioModules: (trainer.portfolioModules || []).map((m) => ({
          id: m._id?.toString() || undefined,
          title: m.title,
          targetAudience: m.targetAudience || "",
          duration: m.duration || "",
          methodology: m.methodology || "",
          keyOutcomes: m.keyOutcomes || "",
        })),
        industryExperience: trainer.industryExperience || [],
        geographicalCoverage: trainer.geographicalCoverage || "",
        deliveryModes: trainer.deliveryModes || [],
        languages: trainer.languages || [],
        corporateClientsServed: trainer.corporateClientsServed || [],
        certifications: trainer.certifications || [],
        bio: trainer.bio || "",
        portfolioUrl: trainer.portfolioUrl || "",
        commercialsNote: trainer.commercialsNote || "",
        approvalStatus: trainer.approvalStatus,
        applicationReference: trainer.applicationReference || "",
        isProfilePublished: trainer.isProfilePublished !== false,
        adminReviewNotes: trainer.adminReviewNotes || "",
        recognitionBadges: trainer.recognitionBadges || [],
        isFeaturedOfMonth: Boolean(trainer.isFeaturedOfMonth),
        membershipStatus: trainer.membershipStatus || "active",
        privacyNoticeAccepted: Boolean(trainer.privacyNoticeAccepted),
        publicProfileConsent: Boolean(trainer.publicProfileConsent),
        marketingConsent: Boolean(trainer.marketingConsent),
        consentUpdatedAt: trainer.consentUpdatedAt || null,
        createdAt: trainer.createdAt,
        updatedAt: trainer.updatedAt,
      }
    : null;

const validateMandatoryTrainerFields = (body, { requireConsent = false } = {}) => {
  const errors = {};
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const linkedinUrl = String(body.linkedinUrl || "").trim();
  const city = String(body.city || "").trim();
  const pincode = String(body.pincode || "").trim();
  const profilePicture = String(body.profilePicture || "").trim();
  const designation = String(body.designation || "").trim();

  if (!name) errors.name = "Full Name is required.";
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = "A valid Email ID is required.";
  }
  if (!linkedinUrl || !LINKEDIN_REGEX.test(linkedinUrl)) {
    errors.linkedinUrl =
      "A valid LinkedIn Profile URL is required (e.g. https://www.linkedin.com/in/username).";
  }
  if (!city) errors.city = "City is required.";
  if (!pincode || !PINCODE_REGEX.test(pincode)) {
    errors.pincode = "A valid 6-digit Indian pincode or postal code is required.";
  }
  if (!profilePicture || !IMAGE_URL_REGEX.test(profilePicture)) {
    errors.profilePicture = "A valid Profile Picture upload or URL is required.";
  }
  if (!designation) {
    errors.designation = "Current Designation / Trainer Title is required.";
  }

  const specializations = normalizeStringArray(body.specializations);
  if (specializations.length === 0) {
    errors.specializations = "Please select at least one Trainer Specialization.";
  }

  const rawTotalExp = body.totalExperienceYears;
  const rawTrainingExp = body.trainingExperienceYears;
  const totalExp = Number(rawTotalExp);
  const trainingExp = Number(rawTrainingExp);
  if (
    rawTotalExp === "" ||
    rawTotalExp === null ||
    rawTotalExp === undefined ||
    Number.isNaN(totalExp) ||
    totalExp < 0
  ) {
    errors.totalExperienceYears = "Total experience years must be a non-negative number.";
  }
  if (
    rawTrainingExp === "" ||
    rawTrainingExp === null ||
    rawTrainingExp === undefined ||
    Number.isNaN(trainingExp) ||
    trainingExp < 0
  ) {
    errors.trainingExperienceYears =
      "Training experience years must be a non-negative number.";
  }

  const deliveryModes = normalizeStringArray(body.deliveryModes).filter((m) =>
    VALID_DELIVERY_MODES.includes(m)
  );
  if (deliveryModes.length === 0) {
    errors.deliveryModes = "Please select at least one delivery mode (Online, Offline, or Hybrid).";
  }

  if (requireConsent) {
    if (body.privacyNoticeAccepted !== true) {
      errors.privacyNoticeAccepted =
        "Please accept the Trainer Membership Privacy Notice to proceed.";
    }
    if (body.publicProfileConsent !== true) {
      errors.publicProfileConsent =
        "Please grant permission to publish your Trainer Profile in the directory.";
    }
  }

  const firstError = Object.values(errors)[0];
  if (firstError) {
    return { error: firstError, errors };
  }

  return {
    data: {
      name,
      email,
      linkedinUrl,
      city,
      pincode,
      profilePicture,
      headline: String(body.headline || "").trim(),
      designation,
      organizationOrIndependent:
        String(body.organizationOrIndependent || "Independent Trainer").trim() ||
        "Independent Trainer",
      totalExperienceYears: totalExp,
      trainingExperienceYears: trainingExp,
      specializations,
      speakingTopics: normalizeStringArray(body.speakingTopics),
      portfolioModules: normalizePortfolioModules(body.portfolioModules),
      industryExperience: normalizeStringArray(body.industryExperience),
      geographicalCoverage: String(body.geographicalCoverage || "").trim(),
      deliveryModes,
      languages: normalizeStringArray(body.languages),
      corporateClientsServed: normalizeStringArray(body.corporateClientsServed),
      certifications: normalizeStringArray(body.certifications),
      bio: String(body.bio || "").trim(),
      portfolioUrl: String(body.portfolioUrl || "").trim(),
      commercialsNote: String(body.commercialsNote || "").trim(),
    },
  };
};

// GET /api/trainers/public
export const getPublicTrainers = async (req, res) => {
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

    let trainers = await TrainerProfile.find(filter).sort({
      isFeaturedOfMonth: -1,
      createdAt: -1,
    });

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      trainers = trainers.filter((t) =>
        [
          t.name,
          t.designation,
          t.city,
          t.bio,
          t.organizationOrIndependent,
          ...(t.specializations || []),
          ...(t.industryExperience || []),
          ...(t.languages || []),
        ]
          .filter(Boolean)
          .some((val) => val.toLowerCase().includes(q))
      );
    }

    // Collect distinct cities from approved active trainers for filter dropdown
    const allApprovedCities = await TrainerProfile.distinct("city", {
      approvalStatus: "approved",
      membershipStatus: "active",
      isProfilePublished: { $ne: false },
      publicProfileConsent: { $ne: false },
    });

    res.json({
      trainers: trainers.map(serializePublicTrainer),
      cities: allApprovedCities.filter(Boolean).sort(),
    });
  } catch (error) {
    console.error("getPublicTrainers error:", error);
    res.status(500).json({ error: "Failed to load trainers directory." });
  }
};

// GET /api/trainers/public/:id
export const getPublicTrainerById = async (req, res) => {
  try {
    const trainer = await TrainerProfile.findOne({
      _id: req.params.id,
      approvalStatus: "approved",
      membershipStatus: "active",
      isProfilePublished: { $ne: false },
      publicProfileConsent: { $ne: false },
    });

    if (!trainer) {
      return res.status(404).json({ error: "Approved trainer profile not found." });
    }

    res.json({ trainer: serializePublicTrainer(trainer) });
  } catch (error) {
    console.error("getPublicTrainerById error:", error);
    res.status(500).json({ error: "Failed to load trainer profile." });
  }
};

// GET /api/trainers/me
export const getMyTrainerProfile = async (req, res) => {
  try {
    const trainer = await TrainerProfile.findOne({ userId: req.user._id });
    res.json({
      trainerProfile: serializeOwnTrainerProfile(trainer),
    });
  } catch (error) {
    console.error("getMyTrainerProfile error:", error);
    res.status(500).json({ error: "Failed to load your trainer profile." });
  }
};

// POST /api/trainers/onboarding
export const submitTrainerOnboarding = async (req, res) => {
  try {
    const validation = validateMandatoryTrainerFields(req.body, {
      requireConsent: true,
    });
    if (validation.error) {
      return res.status(400).json({
        error: validation.error,
        errors: validation.errors || {},
      });
    }

    const consentPayload = {
      privacyNoticeAccepted: true,
      publicProfileConsent: true,
      marketingConsent: Boolean(req.body.marketingConsent),
      consentUpdatedAt: new Date(),
    };

    const existing = await TrainerProfile.findOne({ userId: req.user._id });
    let trainer;

    if (existing) {
      Object.assign(existing, validation.data, consentPayload);
      // Never auto-approve via user submission; resubmit sets pending if not already approved
      if (existing.approvalStatus !== "approved") {
        existing.approvalStatus = "pending";
      }
      if (!existing.applicationReference) {
        existing.applicationReference = `HRSG-TRN-${Date.now().toString(36).toUpperCase()}`;
      }
      trainer = await existing.save();
    } else {
      trainer = await TrainerProfile.create({
        userId: req.user._id,
        ...validation.data,
        ...consentPayload,
        applicationReference: `HRSG-TRN-${Date.now().toString(36).toUpperCase()}`,
        approvalStatus: "pending",
        membershipStatus: "active",
      });
    }

    await recordConsentBundle({
      accountId: trainer._id,
      accountType: "trainer",
      actorUserId: req.user._id,
      email: trainer.email,
      name: trainer.name,
      captureSource: "trainer_onboarding_form",
      privacyNoticeAccepted: true,
      publicProfileConsent: true,
      marketingConsent: consentPayload.marketingConsent,
      metadata: { applicationReference: trainer.applicationReference || "" },
    });

    // Non-blocking admin alert email
    transporter
      .sendMail({
        from: EMAIL_FROM,
        to: "myhrsg0@gmail.com, hello@myhrsg.org",
        replyTo: trainer.email,
        subject: `New Corporate Trainer Application: ${trainer.name} (${trainer.city})`,
        text: [
          `New Corporate Trainer Onboarding Submission`,
          ``,
          `Name: ${trainer.name}`,
          `Email: ${trainer.email}`,
          `Designation: ${trainer.designation}`,
          `City / Pincode: ${trainer.city} - ${trainer.pincode}`,
          `LinkedIn: ${trainer.linkedinUrl}`,
          `Specializations: ${trainer.specializations.join(", ")}`,
          `Total Experience: ${trainer.totalExperienceYears} yrs (Training: ${trainer.trainingExperienceYears} yrs)`,
          `Delivery Modes: ${trainer.deliveryModes.join(", ")}`,
          ``,
          `Status: Pending Admin Approval`,
        ].join("\n"),
      })
      .catch((err) => console.error("Trainer onboarding admin alert error:", err));

    res.status(existing ? 200 : 201).json({
      message:
        trainer.approvalStatus === "approved"
          ? "Your verified trainer profile has been updated."
          : "Your Corporate Trainer application has been submitted for verification.",
      trainerProfile: serializeOwnTrainerProfile(trainer),
    });
  } catch (error) {
    console.error("submitTrainerOnboarding error:", error);
    res.status(500).json({ error: "Failed to submit trainer onboarding." });
  }
};

// PUT /api/trainers/profile (Protected: isAuth + isTrainer)
export const updateMyTrainerProfile = async (req, res) => {
  try {
    const validation = validateMandatoryTrainerFields(req.body, {
      requireConsent: false,
    });
    if (validation.error) {
      return res.status(400).json({
        error: validation.error,
        errors: validation.errors || {},
      });
    }

    const trainer = req.trainerProfile;

    // Permanent LinkedIn Lock: linkedinUrl cannot be overwritten once set on registration
    if (
      trainer.linkedinUrl &&
      validation.data.linkedinUrl &&
      validation.data.linkedinUrl.trim().toLowerCase() !==
        trainer.linkedinUrl.trim().toLowerCase()
    ) {
      return res.status(400).json({
        error:
          "LinkedIn URL cannot be edited after registration. Contact hello@myhrsg.org for admin review.",
        errors: {
          linkedinUrl:
            "LinkedIn URL cannot be edited after registration. Contact hello@myhrsg.org for admin review.",
        },
      });
    }

    const preservedLinkedinUrl = trainer.linkedinUrl || validation.data.linkedinUrl;
    Object.assign(trainer, validation.data, {
      linkedinUrl: preservedLinkedinUrl,
    });
    if (typeof req.body.marketingConsent === "boolean") {
      trainer.marketingConsent = req.body.marketingConsent;
      trainer.consentUpdatedAt = new Date();
    }
    if (typeof req.body.publicProfileConsent === "boolean") {
      trainer.publicProfileConsent = req.body.publicProfileConsent;
      trainer.isProfilePublished = req.body.publicProfileConsent;
      trainer.consentUpdatedAt = new Date();
    }
    // Governance: preserve approvalStatus, recognitionBadges, isFeaturedOfMonth, membershipStatus
    await trainer.save();

    if (
      typeof req.body.marketingConsent === "boolean" ||
      typeof req.body.publicProfileConsent === "boolean"
    ) {
      await recordConsentBundle({
        accountId: trainer._id,
        accountType: "trainer",
        actorUserId: req.user._id,
        email: trainer.email,
        name: trainer.name,
        captureSource: "trainer_profile_editor",
        privacyNoticeAccepted: trainer.privacyNoticeAccepted !== false,
        publicProfileConsent: trainer.publicProfileConsent !== false,
        marketingConsent: Boolean(trainer.marketingConsent),
      });
    }

    res.json({
      message: "Trainer profile updated successfully.",
      trainerProfile: serializeOwnTrainerProfile(trainer),
    });
  } catch (error) {
    console.error("updateMyTrainerProfile error:", error);
    res.status(500).json({ error: "Failed to update trainer profile." });
  }
};

// GET /api/trainers/network (Protected: isAuth + isTrainer)
// Strictly strips commercialsNote, email, and pincode of peer trainers
export const getTrainerNetwork = async (req, res) => {
  try {
    const { specialization, city, search } = req.query;
    const myTrainerId = req.trainerProfile._id;

    const filter = {
      approvalStatus: "approved",
      membershipStatus: "active",
      isProfilePublished: { $ne: false },
      publicProfileConsent: { $ne: false },
      _id: { $ne: myTrainerId },
    };

    if (specialization && specialization !== "all") {
      filter.specializations = specialization;
    }
    if (city && city !== "all") {
      filter.city = new RegExp(`^${String(city).trim()}$`, "i");
    }

    let peers = await TrainerProfile.find(filter)
      .select(
        "name headline designation organizationOrIndependent city bio specializations speakingTopics portfolioModules deliveryModes languages industryExperience geographicalCoverage corporateClientsServed certifications totalExperienceYears trainingExperienceYears recognitionBadges isFeaturedOfMonth profilePicture"
      )
      .sort({ isFeaturedOfMonth: -1, createdAt: -1 });

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      peers = peers.filter((t) =>
        [
          t.name,
          t.headline,
          t.designation,
          t.organizationOrIndependent,
          t.city,
          ...(t.specializations || []),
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
      _id: { $ne: myTrainerId },
    });

    res.json({
      peers: peers.map((t) => ({
        id: t._id.toString(),
        name: t.name,
        headline: t.headline || "",
        designation: t.designation,
        organizationOrIndependent:
          t.organizationOrIndependent || "Independent Trainer",
        city: t.city,
        specializations: t.specializations || [],
        deliveryModes: t.deliveryModes || [],
        recognitionBadges: t.recognitionBadges || [],
        isFeaturedOfMonth: Boolean(t.isFeaturedOfMonth),
        linkedinUrl: t.linkedinUrl,
        profilePicture: t.profilePicture,
      })),
      cities: cities.filter(Boolean).sort(),
    });
  } catch (error) {
    console.error("getTrainerNetwork error:", error);
    res.status(500).json({ error: "Failed to load peer trainer network." });
  }
};

// GET /api/trainers/speaking-applications (Protected: isAuth + isTrainer)
export const getTrainerSpeakingApplications = async (req, res) => {
  try {
    const applications = await TrainerEventApplication.find({
      trainerId: req.trainerProfile._id,
    }).sort({ createdAt: -1 });

    res.json({
      applications: applications.map((a) => ({
        id: a._id.toString(),
        opportunityTitle: a.opportunityTitle,
        eventType: a.eventType,
        proposedTopic: a.proposedTopic,
        abstract: a.abstract || "",
        status: a.status,
        adminNotes: a.adminNotes || "",
        createdAt: a.createdAt,
        updatedAt: a.updatedAt,
      })),
    });
  } catch (error) {
    console.error("getTrainerSpeakingApplications error:", error);
    res.status(500).json({ error: "Failed to load speaking applications." });
  }
};

// POST /api/trainers/speaking-applications (Protected: isAuth + isTrainer)
export const createTrainerSpeakingApplication = async (req, res) => {
  try {
    const { opportunityTitle, eventType, proposedTopic, abstract } = req.body;

    if (!VALID_SPEAKING_EVENT_TYPES.includes(eventType)) {
      return res.status(400).json({ error: "Valid event type is required." });
    }
    if (!proposedTopic || !String(proposedTopic).trim()) {
      return res.status(400).json({ error: "Proposed topic is required." });
    }

    const created = await TrainerEventApplication.create({
      trainerId: req.trainerProfile._id,
      userId: req.user._id,
      opportunityTitle:
        String(opportunityTitle || "").trim() || `${eventType} Proposal`,
      eventType,
      proposedTopic: String(proposedTopic).trim(),
      abstract: String(abstract || "").trim(),
      status: "submitted",
    });

    transporter
      .sendMail({
        from: EMAIL_FROM,
        to: "myhrsg0@gmail.com, hello@myhrsg.org",
        replyTo: req.trainerProfile.email,
        subject: `[Trainer Speaking Proposal] ${req.trainerProfile.name}: ${created.eventType}`,
        text: [
          `New Corporate Trainer Speaking Proposal`,
          `Trainer: ${req.trainerProfile.name} (${req.trainerProfile.email})`,
          `Track: ${created.opportunityTitle}`,
          `Format: ${created.eventType}`,
          `Topic: ${created.proposedTopic}`,
          `Abstract: ${created.abstract || "None"}`,
        ].join("\n"),
      })
      .catch((err) =>
        console.error("Trainer speaking notification email error:", err)
      );

    res.status(201).json({
      message: "Speaking proposal submitted for myHRSG review.",
      application: {
        id: created._id.toString(),
        opportunityTitle: created.opportunityTitle,
        eventType: created.eventType,
        proposedTopic: created.proposedTopic,
        abstract: created.abstract,
        status: created.status,
        adminNotes: created.adminNotes,
        createdAt: created.createdAt,
      },
    });
  } catch (error) {
    console.error("createTrainerSpeakingApplication error:", error);
    res.status(500).json({ error: "Failed to submit speaking proposal." });
  }
};

// POST /api/trainers/requirements (Public or logged-in Corporate Member)
export const submitTrainingRequirement = async (req, res) => {
  try {
    const {
      organizationName,
      contactName,
      contactEmail,
      contactPhone,
      title,
      specialization,
      participantCount,
      targetAudience,
      city,
      deliveryMode,
      preferredDates,
      budgetRange,
      description,
    } = req.body;

    if (
      !organizationName ||
      !String(organizationName).trim() ||
      !contactName ||
      !String(contactName).trim() ||
      !contactEmail ||
      !EMAIL_REGEX.test(String(contactEmail).trim()) ||
      !title ||
      !String(title).trim() ||
      !specialization ||
      !String(specialization).trim() ||
      !description ||
      !String(description).trim()
    ) {
      return res.status(400).json({
        error:
          "Company Name, Contact Name, valid Work Email, Training Title, Specialization, and Requirement Details are required.",
      });
    }

    let organisationId = null;
    try {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const corpMember = await OrganisationMember.findOne({
          userId: decoded.id,
          status: "active",
        });
        if (corpMember?.organisationId) {
          organisationId = corpMember.organisationId;
        }
      }
    } catch {
      // Public fallback: never block a valid submission if token is missing/expired
    }

    const parsedCount =
      participantCount !== undefined &&
      participantCount !== null &&
      participantCount !== ""
        ? Number(participantCount)
        : null;
    if (parsedCount !== null && (Number.isNaN(parsedCount) || parsedCount < 1)) {
      return res
        .status(400)
        .json({ error: "Participant count must be a positive number." });
    }

    const mode = VALID_DELIVERY_MODES.includes(deliveryMode)
      ? deliveryMode
      : "Online";

    const requirement = await TrainingRequirement.create({
      organizationName: String(organizationName).trim(),
      contactName: String(contactName).trim(),
      contactEmail: String(contactEmail).trim().toLowerCase(),
      contactPhone: String(contactPhone || "").trim(),
      organisationId,
      title: String(title).trim(),
      specialization: String(specialization).trim(),
      participantCount: parsedCount,
      targetAudience: String(targetAudience || "").trim(),
      city: String(city || "").trim(),
      deliveryMode: mode,
      preferredDates: String(preferredDates || "").trim(),
      budgetRange: String(budgetRange || "").trim(),
      description: String(description).trim(),
      status: "submitted",
    });

    transporter
      .sendMail({
        from: EMAIL_FROM,
        to: "myhrsg0@gmail.com, hello@myhrsg.org",
        replyTo: requirement.contactEmail,
        subject: `[Hire a Trainer] ${requirement.organizationName}: ${requirement.title}`,
        text: [
          `New Corporate Training Requirement Submitted`,
          `Organization: ${requirement.organizationName}`,
          `Contact: ${requirement.contactName} (${requirement.contactEmail}${
            requirement.contactPhone ? ` • ${requirement.contactPhone}` : ""
          })`,
          `Title: ${requirement.title}`,
          `Specialization: ${requirement.specialization}`,
          `City / Mode: ${requirement.city || "Flexible"} / ${requirement.deliveryMode}`,
          `Participants: ${requirement.participantCount || "Not specified"}`,
          `Preferred Dates: ${requirement.preferredDates || "Flexible"}`,
          `Details: ${requirement.description}`,
        ].join("\n"),
      })
      .catch((err) =>
        console.error("Training requirement admin email error:", err)
      );

    res.status(201).json({
      message:
        "Thank you! Your training requirement has been submitted to the myHRSG curation team.",
      requirement: {
        id: requirement._id.toString(),
        title: requirement.title,
        status: requirement.status,
      },
    });
  } catch (error) {
    console.error("submitTrainingRequirement error:", error);
    res
      .status(500)
      .json({ error: "Failed to submit corporate training requirement." });
  }
};

// GET /api/trainers/opportunities (Protected: isAuth + isTrainer)
// Strips private budgetRange and direct corporate contact details
export const getOpenTrainerOpportunities = async (req, res) => {
  try {
    const { specialization, deliveryMode, search } = req.query;
    const filter = { status: "open_for_trainers" };

    if (specialization && specialization !== "all") {
      filter.specialization = specialization;
    }
    if (deliveryMode && deliveryMode !== "all") {
      filter.deliveryMode = deliveryMode;
    }

    let requirements = await TrainingRequirement.find(filter).sort({
      createdAt: -1,
    });

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      requirements = requirements.filter((r) =>
        [
          r.title,
          r.specialization,
          r.city,
          r.targetAudience,
          r.description,
          r.organizationName,
        ]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q))
      );
    }

    const myApps = await TrainerAssignmentApplication.find({
      trainerId: req.trainerProfile._id,
    }).select("requirementId status");

    const appByReqId = new Map();
    for (const app of myApps) {
      appByReqId.set(app.requirementId.toString(), app.status);
    }

    res.json({
      approvalStatus: req.trainerProfile.approvalStatus,
      opportunities: requirements.map((r) => {
        const appStatus = appByReqId.get(r._id.toString()) || null;
        return {
          id: r._id.toString(),
          title: r.title,
          organizationName: r.organizationName,
          specialization: r.specialization,
          participantCount: r.participantCount,
          targetAudience: r.targetAudience || "",
          city: r.city || "Pan-India / Flexible",
          deliveryMode: r.deliveryMode,
          preferredDates: r.preferredDates || "Flexible",
          description: r.description,
          status: r.status,
          hasApplied: Boolean(appStatus),
          applicationStatus: appStatus,
          createdAt: r.createdAt,
        };
      }),
    });
  } catch (error) {
    console.error("getOpenTrainerOpportunities error:", error);
    res.status(500).json({ error: "Failed to load open training opportunities." });
  }
};

// GET /api/trainers/my-applications (Protected: isAuth + isTrainer)
export const getMyAssignmentApplications = async (req, res) => {
  try {
    const apps = await TrainerAssignmentApplication.find({
      trainerId: req.trainerProfile._id,
    })
      .populate(
        "requirementId",
        "title specialization city deliveryMode organizationName preferredDates status"
      )
      .sort({ createdAt: -1 });

    res.json({
      applications: apps.map((a) => ({
        id: a._id.toString(),
        requirementId: a.requirementId?._id?.toString() || null,
        requirementTitle:
          a.requirementId?.title || "Corporate Training Requirement",
        organizationName: a.requirementId?.organizationName || "",
        specialization: a.requirementId?.specialization || "",
        city: a.requirementId?.city || "",
        deliveryMode: a.requirementId?.deliveryMode || "",
        preferredDates: a.requirementId?.preferredDates || "",
        requirementStatus: a.requirementId?.status || "",
        proposedApproach: a.proposedApproach,
        availability: a.availability,
        proposedCommercials: a.proposedCommercials || "",
        status: a.status,
        adminNotes: a.adminNotes || "",
        createdAt: a.createdAt,
        updatedAt: a.updatedAt,
      })),
    });
  } catch (error) {
    console.error("getMyAssignmentApplications error:", error);
    res.status(500).json({ error: "Failed to load your assignment applications." });
  }
};

// POST /api/trainers/opportunities/:requirementId/apply (Protected: isAuth + isTrainer)
export const applyToTrainerOpportunity = async (req, res) => {
  try {
    const trainer = req.trainerProfile;
    if (trainer.approvalStatus !== "approved") {
      return res.status(403).json({
        error:
          "Only approved Verified Trainers can apply to corporate training requirements.",
      });
    }

    const { requirementId } = req.params;
    const { proposedApproach, availability, proposedCommercials } = req.body;

    if (
      !proposedApproach ||
      !String(proposedApproach).trim() ||
      !availability ||
      !String(availability).trim()
    ) {
      return res.status(400).json({
        error: "Proposed Approach and Availability are required.",
      });
    }

    const requirement = await TrainingRequirement.findById(requirementId);
    if (!requirement) {
      return res.status(404).json({ error: "Training requirement not found." });
    }
    if (requirement.status !== "open_for_trainers") {
      return res.status(400).json({
        error: "This training requirement is not currently accepting trainer applications.",
      });
    }

    const existing = await TrainerAssignmentApplication.findOne({
      requirementId: requirement._id,
      trainerId: trainer._id,
    });
    if (existing) {
      return res.status(409).json({
        error: "You have already submitted an application for this requirement.",
      });
    }

    const created = await TrainerAssignmentApplication.create({
      requirementId: requirement._id,
      trainerId: trainer._id,
      userId: req.user._id,
      proposedApproach: String(proposedApproach).trim(),
      availability: String(availability).trim(),
      proposedCommercials: String(proposedCommercials || "").trim(),
      status: "submitted",
    });

    transporter
      .sendMail({
        from: EMAIL_FROM,
        to: "myhrsg0@gmail.com, hello@myhrsg.org",
        replyTo: trainer.email,
        subject: `[Trainer Application] ${trainer.name} -> ${requirement.title}`,
        text: [
          `New Corporate Trainer Application`,
          `Requirement: ${requirement.title} (${requirement.organizationName})`,
          `Trainer: ${trainer.name} (${trainer.email}, ${trainer.city})`,
          `Availability: ${created.availability}`,
          `Approach: ${created.proposedApproach}`,
        ].join("\n"),
      })
      .catch((err) =>
        console.error("Trainer assignment application email error:", err)
      );

    res.status(201).json({
      message:
        "Application submitted! The myHRSG review team will shortlist matching trainers for the client.",
      application: {
        id: created._id.toString(),
        requirementId: requirement._id.toString(),
        status: created.status,
        createdAt: created.createdAt,
      },
    });
  } catch (error) {
    console.error("applyToTrainerOpportunity error:", error);
    res.status(500).json({ error: "Failed to submit application." });
  }
};

// POST /api/trainers/hire-request (Protected: isAuth + isTrainer)
export const submitTrainerDashboardHireRequest = async (req, res) => {
  try {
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
      return res
        .status(400)
        .json({ error: "Training topic / title is required." });
    }

    const resolvedOrgName =
      String(organizationName || "").trim() ||
      req.trainerProfile.organizationOrIndependent ||
      req.trainerProfile.name;
    const resolvedContactName =
      String(contactName || "").trim() || req.trainerProfile.name;
    const resolvedContactEmail = (
      String(contactEmail || "").trim() || req.trainerProfile.email
    ).toLowerCase();

    let verifiedTrainer = null;
    if (trainerId) {
      verifiedTrainer = await TrainerProfile.findOne({
        _id: trainerId,
        approvalStatus: "approved",
        membershipStatus: "active",
      }).select("name city designation");
    }

    const parsedCount =
      participantCount !== undefined &&
      participantCount !== null &&
      participantCount !== ""
        ? Number(participantCount)
        : null;

    const noteParts = [
      verifiedTrainer
        ? `Requested Trainer / Co-Facilitator: ${verifiedTrainer.name} (${verifiedTrainer.city})`
        : trainerName
        ? `Requested Trainer: ${String(trainerName).trim()}`
        : "Custom Training / Co-Facilitation Requirement",
      specialization ? `Specialization: ${specialization}` : null,
      parsedCount ? `Participants: ${parsedCount}` : null,
      deliveryMode ? `Mode: ${deliveryMode}` : null,
      city ? `City: ${city}` : null,
      preferredDates ? `Preferred Dates: ${preferredDates}` : null,
      notes ? `Details: ${String(notes).trim()}` : null,
    ].filter(Boolean);

    const requirement = await TrainingRequirement.create({
      organizationName: resolvedOrgName,
      contactName: resolvedContactName,
      contactEmail: resolvedContactEmail,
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
        ? `Submitted via Trainer Dashboard; requested trainer ID: ${verifiedTrainer._id.toString()}`
        : "Submitted via Trainer Dashboard",
    });

    transporter
      .sendMail({
        from: EMAIL_FROM,
        to: "myhrsg0@gmail.com, hello@myhrsg.org",
        replyTo: resolvedContactEmail,
        subject: `[Trainer Dashboard Hire Request] ${resolvedOrgName}: ${String(title).trim()}`,
        text: [
          `New Trainer Dashboard Hire / Co-Facilitation Request`,
          `Submitted By Trainer: ${req.trainerProfile.name} (${req.trainerProfile.email})`,
          `Organization: ${resolvedOrgName}`,
          `Contact: ${resolvedContactName} (${resolvedContactEmail})`,
          ...noteParts,
        ].join("\n"),
      })
      .catch((err) =>
        console.error("Trainer dashboard hire request email error:", err)
      );

    res.status(201).json({
      message:
        "Trainer request submitted with status Submitted. The myHRSG team will coordinate next steps.",
      requirement: {
        id: requirement._id.toString(),
        title: requirement.title,
        status: requirement.status,
      },
    });
  } catch (error) {
    console.error("submitTrainerDashboardHireRequest error:", error);
    res
      .status(500)
      .json({ error: "Failed to submit trainer hire request." });
  }
};

// PATCH /api/trainers/privacy (Protected: isAuth + isTrainer)
export const updateTrainerPrivacySettings = async (req, res) => {
  try {
    const trainer = req.trainerProfile;
    const { isProfilePublished, marketingConsent } = req.body;

    if (typeof isProfilePublished === "boolean") {
      trainer.isProfilePublished = isProfilePublished;
      trainer.publicProfileConsent = isProfilePublished;
      trainer.consentUpdatedAt = new Date();
    }
    if (typeof marketingConsent === "boolean") {
      trainer.marketingConsent = marketingConsent;
      trainer.consentUpdatedAt = new Date();
    }

    await trainer.save();

    if (
      typeof isProfilePublished === "boolean" ||
      typeof marketingConsent === "boolean"
    ) {
      await recordConsentBundle({
        accountId: trainer._id,
        accountType: "trainer",
        actorUserId: req.user._id,
        email: trainer.email,
        name: trainer.name,
        captureSource: "trainer_privacy_settings",
        privacyNoticeAccepted: trainer.privacyNoticeAccepted !== false,
        publicProfileConsent: trainer.publicProfileConsent !== false,
        marketingConsent: Boolean(trainer.marketingConsent),
      });
    }

    res.json({
      message: "Privacy & visibility preferences updated.",
      trainerProfile: serializeOwnTrainerProfile(trainer),
    });
  } catch (error) {
    console.error("updateTrainerPrivacySettings error:", error);
    res.status(500).json({ error: "Failed to update privacy settings." });
  }
};

// POST /api/trainers/withdraw (Protected: isAuth + isTrainer)
export const withdrawTrainerApplication = async (req, res) => {
  try {
    const trainer = req.trainerProfile;
    if (trainer.approvalStatus === "approved") {
      return res.status(400).json({
        error:
          "Approved profiles cannot be withdrawn as pending applications. Use the Profile Visibility toggle to unpublish your directory listing.",
      });
    }

    trainer.approvalStatus = "withdrawn";
    trainer.isProfilePublished = false;
    await trainer.save();

    res.json({
      message:
        "Your trainer application has been withdrawn. Your myHRSG account remains active.",
      trainerProfile: serializeOwnTrainerProfile(trainer),
    });
  } catch (error) {
    console.error("withdrawTrainerApplication error:", error);
    res.status(500).json({ error: "Failed to withdraw trainer application." });
  }
};

// DELETE /api/trainers/account (Protected: isAuth)
// Permanently deletes TrainerProfile, TrainerEventApplication, TrainerAssignmentApplication, OrganisationMember links, and User account
export const deleteTrainerAccount = async (req, res) => {
  try {
    const userId = req.user._id;
    const trainer = await TrainerProfile.findOne({ userId });

    if (trainer) {
      await Promise.all([
        TrainerEventApplication.deleteMany({
          $or: [{ trainerId: trainer._id }, { userId }],
        }),
        TrainerAssignmentApplication.deleteMany({
          $or: [{ trainerId: trainer._id }, { userId }],
        }),
        TrainerProfile.deleteOne({ _id: trainer._id }),
      ]);
    } else {
      await Promise.all([
        TrainerEventApplication.deleteMany({ userId }),
        TrainerAssignmentApplication.deleteMany({ userId }),
      ]);
    }

    await Promise.all([
      OrganisationMember.deleteMany({ userId }),
      User.deleteOne({ _id: userId }),
    ]);

    res.json({
      message:
        "Your myHRSG account and all associated trainer records have been permanently deleted.",
    });
  } catch (error) {
    console.error("deleteTrainerAccount error:", error);
    res.status(500).json({ error: "Failed to delete myHRSG account." });
  }
};

// POST /api/trainers/pre-otp (Public Form-First Trainer Registration — Step 1)
export const sendTrainerPreOtp = async (req, res) => {
  try {
    const validation = validateMandatoryTrainerFields(req.body || {}, {
      requireConsent: true,
    });
    if (validation.error) {
      return res.status(400).json({
        error: validation.error,
        errors: validation.errors || {},
      });
    }

    const { email, name } = validation.data;
    const [existingUser, existingTrainer] = await Promise.all([
      User.findOne({ email }).select("_id").lean(),
      TrainerProfile.findOne({ email }).select("_id").lean(),
    ]);

    if (existingUser || existingTrainer) {
      return res.status(409).json({
        exists: true,
        error:
          "An account with this email already exists — please sign in to continue.",
      });
    }

    const otp = generateTrainerOtp();
    const preOtpToken = jwt.sign(
      { type: "pre_trainer_otp", email, otp },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    await transporter
      .sendMail({
        from: EMAIL_FROM,
        to: email,
        subject: `${otp} is your myHRSG Trainer verification code`,
        text: `Hi ${name},\n\nYour email verification code to submit your myHRSG Corporate Trainers Network application is: ${otp}\n\nThis code expires in 15 minutes.\n\n– Team myHRSG`,
      })
      .catch((err) => console.error("Trainer pre-OTP email error:", err));

    res.json({
      message: `A 6-digit verification code has been sent to ${email}.`,
      preOtpToken,
    });
  } catch (error) {
    console.error("sendTrainerPreOtp error:", error);
    res.status(500).json({ error: "Failed to send verification code." });
  }
};

// POST /api/trainers/register-with-otp (Public Form-First Trainer Registration — Step 2)
export const registerTrainerWithOtp = async (req, res) => {
  try {
    const { preOtpToken, otp } = req.body || {};
    if (!preOtpToken || !otp) {
      return res
        .status(400)
        .json({ error: "Verification token and 6-digit OTP are required." });
    }

    let decoded;
    try {
      decoded = jwt.verify(preOtpToken, process.env.JWT_SECRET);
    } catch {
      return res
        .status(400)
        .json({ error: "Verification code expired. Please request a new code." });
    }

    const validation = validateMandatoryTrainerFields(req.body || {}, {
      requireConsent: true,
    });
    if (validation.error) {
      return res.status(400).json({
        error: validation.error,
        errors: validation.errors || {},
      });
    }

    const { data } = validation;
    if (
      decoded.type !== "pre_trainer_otp" ||
      decoded.email !== data.email ||
      String(decoded.otp) !== String(otp).trim()
    ) {
      return res.status(400).json({ error: "Invalid verification code." });
    }

    const [existingUser, existingTrainer] = await Promise.all([
      User.findOne({ email: data.email }).select("_id").lean(),
      TrainerProfile.findOne({ email: data.email }).select("_id").lean(),
    ]);

    if (existingUser || existingTrainer) {
      return res.status(409).json({
        exists: true,
        error:
          "An account with this email already exists — please sign in to continue.",
      });
    }

    const applicationReference = `HRSG-TRN-${Date.now().toString(36).toUpperCase()}`;

    const user = await User.create({
      name: data.name,
      email: data.email,
      city: data.city,
      pincode: data.pincode,
      linkedin: data.linkedinUrl,
      company: data.organizationOrIndependent,
      position: data.designation,
      profileImage: data.profilePicture,
      role: "member",
      status: "pending",
      profileComplete: false,
      isEmailVerified: true,
      applicationReference,
      privacyNoticeAccepted: true,
      publicProfileConsent: true,
      marketingConsent: Boolean(req.body.marketingConsent),
      consentUpdatedAt: new Date(),
    });

    const trainer = await TrainerProfile.create({
      userId: user._id,
      ...data,
      applicationReference,
      privacyNoticeAccepted: true,
      publicProfileConsent: true,
      marketingConsent: Boolean(req.body.marketingConsent),
      consentUpdatedAt: new Date(),
      approvalStatus: "pending",
      membershipStatus: "active",
    });

    await recordConsentBundle({
      accountId: trainer._id,
      accountType: "trainer",
      actorUserId: user._id,
      email: trainer.email,
      name: trainer.name,
      captureSource: "trainer_form_first_registration",
      privacyNoticeAccepted: true,
      publicProfileConsent: true,
      marketingConsent: Boolean(req.body.marketingConsent),
      metadata: { applicationReference },
    });

    transporter
      .sendMail({
        from: EMAIL_FROM,
        to: "myhrsg0@gmail.com, hello@myhrsg.org",
        replyTo: trainer.email,
        subject: `New Corporate Trainer Application: ${trainer.name} (${applicationReference})`,
        text: [
          `New Form-First Corporate Trainer Application`,
          `Reference: ${applicationReference}`,
          `Name: ${trainer.name}`,
          `Email: ${trainer.email}`,
          `Designation: ${trainer.designation}`,
          `City / Pincode: ${trainer.city} - ${trainer.pincode}`,
          `LinkedIn: ${trainer.linkedinUrl}`,
          `Specializations: ${trainer.specializations.join(", ")}`,
          `Marketing Opt-In: ${req.body.marketingConsent ? "Granted" : "Declined"}`,
        ].join("\n"),
      })
      .catch((err) => console.error("Trainer pre-OTP admin alert error:", err));

    const finalToken = jwt.sign(
      {
        id: user._id,
        role: user.role,
        isMainAdmin: false,
        tokenVersion: user.tokenVersion || 0,
      },
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );

    res.status(201).json({
      message:
        "Your Corporate Trainer application has been submitted for verification.",
      applicationReference,
      token: finalToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        isProfileComplete: false,
        applicationReference,
        trainerProfile: {
          id: trainer._id.toString(),
          name: trainer.name,
          city: trainer.city,
          approvalStatus: trainer.approvalStatus,
          recognitionBadges: trainer.recognitionBadges || [],
          isFeaturedOfMonth: Boolean(trainer.isFeaturedOfMonth),
          membershipStatus: trainer.membershipStatus || "active",
        },
      },
      trainerProfile: serializeOwnTrainerProfile(trainer),
    });
  } catch (error) {
    console.error("registerTrainerWithOtp error:", error);
    res.status(500).json({ error: "Failed to complete trainer registration." });
  }
};
