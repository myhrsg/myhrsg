import { DisplaySponsor } from "../models/DisplaySponsor.js";
import ImageKit from "imagekit";
import dotenv from "dotenv";

dotenv.config();

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});

const parseArrayField = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
  try {
    const parsed = JSON.parse(val);
    if (Array.isArray(parsed)) return parsed.map((v) => String(v).trim()).filter(Boolean);
  } catch {
    // Fallback comma-separated
  }
  return String(val)
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
};

export const getDisplaySponsors = async (req, res) => {
  try {
    const { includeDrafts } = req.query;
    const filter =
      includeDrafts === "true"
        ? {}
        : { publicationStatus: { $ne: "Draft" } };
    const sponsors = await DisplaySponsor.find(filter).sort({ order: 1, createdAt: -1 });
    res.json(sponsors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const createDisplaySponsor = async (req, res) => {
  try {
    const {
      name,
      websiteUrl,
      order,
      category,
      categories,
      subcategories,
      relationshipType,
      publicationStatus,
      description,
      adminNotes,
    } = req.body;
    let logoUrl = "";

    if (req.file) {
      const result = await imagekit.upload({
        file: req.file.buffer,
        fileName: `${Date.now()}-${req.file.originalname}`,
        folder: "/sponsors",
      });
      logoUrl = result.url;
    } else if (req.body.logo) {
      logoUrl = req.body.logo;
    }

    if (!name || !logoUrl) {
      return res.status(400).json({ error: "Name and logo are required." });
    }

    const parsedCategories = parseArrayField(categories);
    const primaryCat = parsedCategories[0] || category || "Academia & Education";

    const sponsor = new DisplaySponsor({
      name: String(name).trim(),
      logo: logoUrl,
      websiteUrl: String(websiteUrl || "").trim(),
      category: primaryCat,
      categories: parsedCategories.length > 0 ? parsedCategories : [primaryCat],
      subcategories: parseArrayField(subcategories),
      relationshipType: ["MoU Institution", "Partner", "Sponsor"].includes(relationshipType)
        ? relationshipType
        : "Partner",
      publicationStatus: ["Draft", "Published"].includes(publicationStatus)
        ? publicationStatus
        : "Published",
      description: String(description || "").trim(),
      adminNotes: String(adminNotes || "").trim(),
      order: parseInt(order, 10) || 0,
    });

    await sponsor.save();
    res.status(201).json(sponsor);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const updateDisplaySponsor = async (req, res) => {
  try {
    const {
      name,
      websiteUrl,
      order,
      category,
      categories,
      subcategories,
      relationshipType,
      publicationStatus,
      description,
      adminNotes,
    } = req.body;
    const sponsor = await DisplaySponsor.findById(req.params.id);
    if (!sponsor) return res.status(404).json({ error: "Sponsor not found" });

    if (req.file) {
      const result = await imagekit.upload({
        file: req.file.buffer,
        fileName: `${Date.now()}-${req.file.originalname}`,
        folder: "/sponsors",
      });
      sponsor.logo = result.url;
    }

    sponsor.name = name ? String(name).trim() : sponsor.name;
    sponsor.websiteUrl = websiteUrl !== undefined ? String(websiteUrl || "").trim() : sponsor.websiteUrl;
    if (categories !== undefined) {
      const parsed = parseArrayField(categories);
      sponsor.categories = parsed;
      sponsor.category = parsed[0] || category || sponsor.category;
    } else if (category !== undefined) {
      sponsor.category = category || "Partner";
      if (!sponsor.categories || sponsor.categories.length === 0) {
        sponsor.categories = [sponsor.category];
      }
    }
    if (subcategories !== undefined) {
      sponsor.subcategories = parseArrayField(subcategories);
    }
    if (relationshipType !== undefined && ["MoU Institution", "Partner", "Sponsor"].includes(relationshipType)) {
      sponsor.relationshipType = relationshipType;
    }
    if (publicationStatus !== undefined && ["Draft", "Published"].includes(publicationStatus)) {
      sponsor.publicationStatus = publicationStatus;
    }
    if (description !== undefined) sponsor.description = String(description || "").trim();
    if (adminNotes !== undefined) sponsor.adminNotes = String(adminNotes || "").trim();
    sponsor.order = order !== undefined ? parseInt(order, 10) : sponsor.order;

    await sponsor.save();
    res.json(sponsor);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteDisplaySponsor = async (req, res) => {
  try {
    const sponsor = await DisplaySponsor.findByIdAndDelete(req.params.id);
    if (!sponsor) return res.status(404).json({ error: "Sponsor not found" });
    res.json({ message: "Sponsor deleted successfully" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};
