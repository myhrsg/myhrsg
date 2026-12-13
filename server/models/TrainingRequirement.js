import mongoose from "mongoose";

const trainingRequirementSchema = new mongoose.Schema(
  {
    organizationName: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    contactEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    contactPhone: { type: String, default: "", trim: true },
    organisationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      default: null,
    },

    title: { type: String, required: true, trim: true },
    specialization: { type: String, required: true, trim: true },
    participantCount: { type: Number, default: null, min: 1 },
    targetAudience: { type: String, default: "", trim: true },
    city: { type: String, default: "", trim: true },
    deliveryMode: {
      type: String,
      enum: ["Online", "Offline", "Hybrid"],
      default: "Online",
    },
    preferredDates: { type: String, default: "", trim: true },
    // Strictly private to admin — stripped on trainer opportunity endpoints
    budgetRange: { type: String, default: "", trim: true },
    description: { type: String, required: true, trim: true },

    status: {
      type: String,
      enum: [
        "submitted",
        "vetting",
        "open_for_trainers",
        "shortlisting",
        "assigned",
        "completed",
        "closed",
      ],
      default: "submitted",
      index: true,
    },
    adminNotes: { type: String, default: "", trim: true },
    assignedTrainerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TrainerProfile",
      default: null,
    },
    corporateFeedback: { type: String, default: "", trim: true },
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

export const TrainingRequirement =
  mongoose.models.TrainingRequirement ||
  mongoose.model("TrainingRequirement", trainingRequirementSchema);
