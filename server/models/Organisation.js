import mongoose from "mongoose";

const organisationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    website: { type: String, default: "", trim: true },
    logoUrl: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    hrInitiatives: { type: String, default: "", trim: true },
    achievements: { type: String, default: "", trim: true },
    categories: [{ type: String, trim: true }],
    profileStatus: {
      type: String,
      enum: ["draft", "pending_review", "published"],
      default: "draft",
    },
    profileReviewNotes: { type: String, default: "", trim: true },
    tier: {
      type: String,
      enum: ["associate", "plus", "premier"],
      default: "associate",
    },
    membershipStatus: {
      type: String,
      enum: ["active", "pending", "expired"],
      default: "pending",
    },
    validFrom: { type: Date, default: null },
    validUntil: { type: Date, default: null },
    // Nullable/configurable until final seat policy is set upon onboarding
    maxRepresentatives: { type: Number, default: null },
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

export const Organisation =
  mongoose.models.Organisation ||
  mongoose.model("Organisation", organisationSchema);
