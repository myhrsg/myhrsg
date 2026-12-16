import mongoose from "mongoose";

const displaySponsorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  logo: { type: String, required: true }, // ImageKit URL
  websiteUrl: { type: String, default: "", trim: true },
  category: {
    type: String,
    default: "Academia & Education",
    trim: true,
  },
  categories: [{ type: String, trim: true }],
  subcategories: [{ type: String, trim: true }],
  relationshipType: {
    type: String,
    enum: ["MoU Institution", "Partner", "Sponsor"],
    default: "Partner",
  },
  publicationStatus: {
    type: String,
    enum: ["Draft", "Published"],
    default: "Published",
    index: true,
  },
  description: { type: String, default: "", trim: true },
  adminNotes: { type: String, default: "", trim: true },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export const DisplaySponsor = mongoose.model("DisplaySponsor", displaySponsorSchema);
