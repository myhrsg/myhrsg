import mongoose from "mongoose";

const displaySponsorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  logo: { type: String, required: true }, // ImageKit URL
  websiteUrl: { type: String },
  category: {
    type: String,
    enum: [
      "Partner",
      "Academia",
      "Gifting Companies",
      "Insurance Companies",
      "Background Verification Companies",
      "MICE (Resorts)",
      "Corporate Banks",
    ],
    default: "Partner",
  },
  description: { type: String, default: "", trim: true },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export const DisplaySponsor = mongoose.model("DisplaySponsor", displaySponsorSchema);
