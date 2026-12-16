import mongoose from "mongoose";

const consentRecordSchema = new mongoose.Schema(
  {
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    accountType: {
      type: String,
      enum: ["individual", "corporate_rep", "corporate_org", "trainer"],
      required: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: [
        "privacy_notice",
        "profile_publication",
        "marketing_communications",
      ],
      required: true,
      index: true,
    },
    policyVersion: {
      type: String,
      default: "2026-12-DPDP-v1",
      trim: true,
    },
    status: {
      type: String,
      enum: ["acknowledged", "granted", "declined", "withdrawn"],
      required: true,
      index: true,
    },
    captureSource: {
      type: String,
      default: "web_form",
      trim: true,
    },
    actorUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    email: { type: String, default: "", trim: true, lowercase: true },
    name: { type: String, default: "", trim: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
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

consentRecordSchema.index({ accountId: 1, accountType: 1, purpose: 1, createdAt: -1 });

export const ConsentRecord =
  mongoose.models.ConsentRecord ||
  mongoose.model("ConsentRecord", consentRecordSchema);
