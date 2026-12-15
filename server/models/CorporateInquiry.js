import mongoose from "mongoose";

const corporateInquirySchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    workEmail: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    designation: { type: String, default: "", trim: true },
    preferredTier: {
      type: String,
      enum: ["associate", "plus", "premier"],
      default: "associate",
    },
    teamSize: { type: String, default: "", trim: true },
    message: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["new", "contacted", "approved", "rejected", "onboarded", "archived"],
      default: "new",
    },
    adminNotes: { type: String, default: "", trim: true },
    onboardedOrganisationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      default: null,
    },
    // DPDP Act 2023 Consent Records
    privacyNoticeAccepted: { type: Boolean, default: false },
    publicProfileConsent: { type: Boolean, default: false },
    marketingConsent: { type: Boolean, default: false },
    consentUpdatedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const CorporateInquiry =
  mongoose.models.CorporateInquiry ||
  mongoose.model("CorporateInquiry", corporateInquirySchema);
