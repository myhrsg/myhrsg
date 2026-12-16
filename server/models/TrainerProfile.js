import mongoose from "mongoose";

const trainerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    // Mandatory Identity & Location Fields (Phase 1 enforcement)
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    linkedinUrl: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    profilePicture: { type: String, required: true, trim: true },

    // Professional & Expertise Fields
    headline: { type: String, default: "", trim: true },
    designation: { type: String, required: true, trim: true },
    organizationOrIndependent: {
      type: String,
      default: "Independent Trainer",
      trim: true,
    },
    totalExperienceYears: { type: Number, default: 0, min: 0 },
    trainingExperienceYears: { type: Number, default: 0, min: 0 },
    specializations: [{ type: String, trim: true }],
    speakingTopics: [{ type: String, trim: true }],
    portfolioModules: [
      {
        title: { type: String, required: true, trim: true },
        targetAudience: { type: String, default: "", trim: true },
        duration: { type: String, default: "", trim: true },
        methodology: { type: String, default: "", trim: true },
        keyOutcomes: { type: String, default: "", trim: true },
      },
    ],
    industryExperience: [{ type: String, trim: true }],
    geographicalCoverage: { type: String, default: "", trim: true },
    deliveryModes: [
      {
        type: String,
        enum: ["Online", "Offline", "Hybrid"],
      },
    ],
    languages: [{ type: String, trim: true }],
    corporateClientsServed: [{ type: String, trim: true }],
    certifications: [{ type: String, trim: true }],
    bio: { type: String, default: "", trim: true },
    portfolioUrl: { type: String, default: "", trim: true },
    // Strictly private to admin; stripped on all public endpoints
    commercialsNote: { type: String, default: "", trim: true },

    // Governance & Recognition Fields
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected", "withdrawn"],
      default: "pending",
      index: true,
    },
    isProfilePublished: { type: Boolean, default: true },
    applicationReference: { type: String, default: "", trim: true },
    adminReviewNotes: { type: String, default: "", trim: true },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedByName: { type: String, default: "", trim: true },
    reviewedAt: { type: Date, default: null },
    recognitionBadges: [
      {
        type: String,
        enum: ["verified", "featured", "guest_speaker", "excellence"],
      },
    ],
    isFeaturedOfMonth: { type: Boolean, default: false },
    membershipStatus: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    // DPDP Act 2023 Consent Records
    privacyNoticeAccepted: { type: Boolean, default: false },
    publicProfileConsent: { type: Boolean, default: false },
    marketingConsent: { type: Boolean, default: false },
    consentUpdatedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        return ret;
      },
    },
  }
);

export const TrainerProfile =
  mongoose.models.TrainerProfile ||
  mongoose.model("TrainerProfile", trainerProfileSchema);
