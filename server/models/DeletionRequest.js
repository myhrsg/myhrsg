import mongoose from "mongoose";

const deletionRequestSchema = new mongoose.Schema(
  {
    requesterId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    email: { type: String, default: "", trim: true, lowercase: true },
    accountType: {
      type: String,
      enum: ["individual", "corporate_rep", "trainer", "multi_role"],
      default: "individual",
    },
    organisationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      default: null,
    },
    timestamp: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["completed", "retained_restricted"],
      default: "completed",
    },
    retentionBasis: {
      type: String,
      default:
        "Personal profile permanently erased; statutory audit metadata retained in restricted form under DPDP Act 2023.",
      trim: true,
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

export const DeletionRequest =
  mongoose.models.DeletionRequest ||
  mongoose.model("DeletionRequest", deletionRequestSchema);
