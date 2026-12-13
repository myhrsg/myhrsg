import mongoose from "mongoose";

const trainerEventApplicationSchema = new mongoose.Schema(
  {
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
    opportunityTitle: { type: String, required: true, trim: true },
    eventType: {
      type: String,
      enum: [
        "Webinar",
        "Masterclass",
        "Panel Discussion",
        "HR Conclave Speaker",
      ],
      required: true,
    },
    proposedTopic: { type: String, required: true, trim: true },
    abstract: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: [
        "submitted",
        "under_review",
        "confirmed",
        "completed",
        "not_selected",
      ],
      default: "submitted",
      index: true,
    },
    adminNotes: { type: String, default: "", trim: true },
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

export const TrainerEventApplication =
  mongoose.models.TrainerEventApplication ||
  mongoose.model("TrainerEventApplication", trainerEventApplicationSchema);
