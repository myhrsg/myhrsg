import mongoose from "mongoose";

const corporateActivitySchema = new mongoose.Schema(
  {
    organisationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      required: true,
      index: true,
    },
    actorUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    actorName: { type: String, default: "", trim: true },
    type: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    pillar: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["info", "pending", "approved", "completed"],
      default: "info",
    },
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

export const CorporateActivity =
  mongoose.models.CorporateActivity ||
  mongoose.model("CorporateActivity", corporateActivitySchema);
