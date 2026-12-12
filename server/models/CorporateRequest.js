import mongoose from "mongoose";

const corporateRequestSchema = new mongoose.Schema(
  {
    organisationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      required: true,
      index: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    opportunityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CorporateOpportunity",
      default: null,
    },
    title: { type: String, required: true, trim: true },
    pillarId: {
      type: String,
      enum: [
        "knowledge",
        "networking",
        "visibility",
        "talent",
        "business-opportunities",
      ],
      required: true,
    },
    requestType: {
      type: String,
      enum: [
        "registration",
        "nomination",
        "trainer_request",
        "showcase",
        "benefit_request",
      ],
      required: true,
      default: "benefit_request",
    },
    status: {
      type: String,
      enum: [
        "available",
        "registration_open",
        "submitted",
        "under_review",
        "confirmed",
        "upcoming",
        "completed",
        "action_required",
        "not_currently_available",
      ],
      required: true,
      default: "submitted",
    },
    notes: { type: String, default: "", trim: true },
    adminNotes: { type: String, default: "", trim: true },
    scheduledDate: { type: Date, default: null },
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

export const CorporateRequest =
  mongoose.models.CorporateRequest ||
  mongoose.model("CorporateRequest", corporateRequestSchema);
