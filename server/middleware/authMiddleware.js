import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { OrganisationMember } from "../models/OrganisationMember.js";
import { TrainerProfile } from "../models/TrainerProfile.js";
import "../models/Organisation.js";

export const isAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Access denied. No token provided." });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.id);
    if (
      !user ||
      (decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0) ||
      user.role !== "admin" ||
      user.status !== "accepted"
    ) {
      return res.status(403).json({ error: "Access denied. Approved Admin privileges required." });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token." });
  }
};

export const isMainAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Access denied. No token provided." });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.id);
    if (
      !user ||
      (decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0) ||
      user.role !== "admin" ||
      !user.isMainAdmin
    ) {
      return res.status(403).json({ error: "Access denied. Main Admin privileges required." });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token." });
  }
};

export const isAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Access denied. No token provided." });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const user = await User.findById(decoded.id);
    if (!user || (decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
      return res.status(401).json({ error: "Session expired or account removed." });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token." });
  }
};

export const isCorporateMember = async (req, res, next) => {
  try {
    let user = req.user;
    if (!user) {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Access denied. No token provided." });
      }

      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      user = await User.findById(decoded.id);
      if (!user || (decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
        return res.status(401).json({ error: "Session expired or account removed." });
      }
    }

    const memberships = await OrganisationMember.find({
      userId: user._id,
      status: "active",
    }).populate("organisationId");

    const activeMemberships = memberships.filter((m) => !!m.organisationId);
    if (activeMemberships.length === 0) {
      return res.status(403).json({
        error: "Access denied. Active corporate membership required.",
      });
    }

    req.user = user;
    req.corporateMemberships = activeMemberships;
    req.activeMembership = activeMemberships[0];
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token." });
  }
};

export const isCorpAdmin = (req, res, next) => {
  if (!req.activeMembership || req.activeMembership.role !== "corp_admin") {
    return res.status(403).json({
      error: "Access denied. Corporate Account Admin privileges required.",
    });
  }
  next();
};

export const isTrainer = async (req, res, next) => {
  try {
    let user = req.user;
    if (!user) {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Access denied. No token provided." });
      }
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      user = await User.findById(decoded.id);
      if (!user || (decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
        return res.status(401).json({ error: "Session expired or account removed." });
      }
    }

    const trainerProfile = await TrainerProfile.findOne({ userId: user._id });
    if (!trainerProfile) {
      return res.status(403).json({
        error: "Access denied. Corporate Trainer onboarding required.",
      });
    }

    req.user = user;
    req.trainerProfile = trainerProfile;
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token." });
  }
};

// Allows authenticated Admins, Corporate Members, or Corporate Trainers to browse full Explore Trainers directory
export const isTrainerDirectoryViewer = async (req, res, next) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ error: "Authentication required." });
    }

    if (user.role === "admin" && (user.status === "accepted" || user.isMainAdmin)) {
      return next();
    }

    const [corpMember, trainerProfile] = await Promise.all([
      OrganisationMember.findOne({ userId: user._id, status: "active" }).select("_id"),
      TrainerProfile.findOne({ userId: user._id }).select("_id"),
    ]);

    if (corpMember || trainerProfile) {
      return next();
    }

    return res.status(403).json({
      error:
        "Explore Trainers is restricted to logged-in Admins, Corporate Members, and Corporate Trainers.",
    });
  } catch (error) {
    res.status(500).json({ error: "Authorization check failed." });
  }
};
