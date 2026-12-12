import mongoose from "mongoose";

const organisationMemberSchema = new mongoose.Schema(
  {
    organisationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organisation",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ["corp_admin", "corp_rep"],
      required: true,
      default: "corp_rep",
    },
    designation: {
      type: String,
      default: "",
      trim: true,
    },
    status: {
      type: String,
      enum: ["invited", "active", "deactivated"],
      required: true,
      default: "active",
    },
    invitedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    activatedAt: {
      type: Date,
      default: null,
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

organisationMemberSchema.index(
  { organisationId: 1, userId: 1 },
  { unique: true }
);

export const OrganisationMember =
  mongoose.models.OrganisationMember ||
  mongoose.model("OrganisationMember", organisationMemberSchema);
