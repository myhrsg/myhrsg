import mongoose from "mongoose";

const trainerAssignmentApplicationSchema = new mongoose.Schema(
  {
    requirementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TrainingRequirement",
      required: true,
      index: true,
    },
    trainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TrainerProfile",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    proposedApproach: { type: String, required: true, trim: true },
    availability: { type: String, required: true, trim: true },
    // Strictly private between trainer, admins, and requesting organisation
    proposedCommercials: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["submitted", "shortlisted", "selected", "not_selected"],
      default: "submitted",
      index: true,
    },
    adminNotes: { type: String, default: "", trim: true },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    reviewedByName: { type: String, default: "", trim: true },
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

trainerAssignmentApplicationSchema.index(
  { requirementId: 1, trainerId: 1 },
  { unique: true }
);

export const TrainerAssignmentApplication =
  mongoose.models.TrainerAssignmentApplication ||
  mongoose.model(
    "TrainerAssignmentApplication",
    trainerAssignmentApplicationSchema
  );
