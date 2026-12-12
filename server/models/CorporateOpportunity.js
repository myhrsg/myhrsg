import mongoose from "mongoose";

const corporateOpportunitySchema = new mongoose.Schema(
  {
    slug: { type: String, unique: true, sparse: true, trim: true },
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
    category: { type: String, required: true, trim: true },
    summary: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    eligibleTiers: [
      {
        type: String,
        enum: ["associate", "plus", "premier"],
      },
    ],
    status: {
      type: String,
      enum: [
        "available",
        "registration_open",
        "upcoming",
        "not_currently_available",
      ],
      required: true,
      default: "available",
    },
    eventDate: { type: Date, default: null },
    locationOrFormat: { type: String, default: "Virtual", trim: true },
    actionType: {
      type: String,
      enum: ["register", "nominate", "request_info", "view_only"],
      required: true,
      default: "request_info",
    },
    isActive: { type: Boolean, default: true },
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

export const CorporateOpportunity =
  mongoose.models.CorporateOpportunity ||
  mongoose.model("CorporateOpportunity", corporateOpportunitySchema);
