import mongoose from "mongoose";

export const CONNECTION_STATUSES = [
  "New",
  "Under Review",
  "More Information Required",
  "Introduction in Progress",
  "Completed",
  "Declined",
  "Cancelled",
];

const connectionRequestSchema = new mongoose.Schema(
  {
    requesterUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    requesterOrganisationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: ["directory_partner", "corporate_member"],
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    targetName: { type: String, required: true, trim: true },
    purposeMessage: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: CONNECTION_STATUSES,
      default: "New",
      index: true,
    },
    adminInternalNotes: { type: String, default: "", trim: true },
    memberStatusNote: { type: String, default: "", trim: true },
    auditLog: [
      {
        action: { type: String, required: true, trim: true },
        status: { type: String, required: true, trim: true },
        actorUserId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null,
        },
        actorName: { type: String, default: "", trim: true },
        note: { type: String, default: "", trim: true },
        timestamp: { type: Date, default: Date.now },
      },
    ],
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

connectionRequestSchema.index({
  requesterOrganisationId: 1,
  targetType: 1,
  targetId: 1,
});

export const ConnectionRequest =
  mongoose.models.ConnectionRequest ||
  mongoose.model("ConnectionRequest", connectionRequestSchema);
