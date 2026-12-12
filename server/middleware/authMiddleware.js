import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { OrganisationMember } from "../models/OrganisationMember.js";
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
    if (!user || user.role !== "admin" || user.status !== "accepted") {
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
    if (!user || user.role !== "admin" || !user.isMainAdmin) {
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
    if (!user) {
      return res.status(404).json({ error: "User not found." });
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
      if (!user) {
        return res.status(404).json({ error: "User not found." });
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
