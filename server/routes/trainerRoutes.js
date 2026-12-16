import { Router } from "express";
import {
  getPublicTrainers,
  getPublicTrainerById,
  getMyTrainerProfile,
  submitTrainerOnboarding,
  updateMyTrainerProfile,
  getTrainerNetwork,
  getTrainerSpeakingApplications,
  createTrainerSpeakingApplication,
  submitTrainingRequirement,
  getOpenTrainerOpportunities,
  getMyAssignmentApplications,
  applyToTrainerOpportunity,
  submitTrainerDashboardHireRequest,
  updateTrainerPrivacySettings,
  withdrawTrainerApplication,
  deleteTrainerAccount,
  sendTrainerPreOtp,
  registerTrainerWithOtp,
} from "../controllers/trainerController.js";
import {
  getAdminTrainerProfiles,
  updateAdminTrainerProfile,
  getAdminTrainingRequirements,
  updateAdminTrainingRequirement,
  updateAdminAssignmentApplication,
  getAdminSpeakingApplications,
  updateAdminSpeakingApplication,
} from "../controllers/trainerAdminController.js";
import {
  isAdmin,
  isAuth,
  isTrainer,
  isTrainerDirectoryViewer,
} from "../middleware/authMiddleware.js";

const router = Router();

// Public Showcase (City-wise trainers section on /about)
router.get("/public", getPublicTrainers);
router.get("/public/:id", getPublicTrainerById);

// Public Form-First Trainer Registration with OTP Verification
router.post("/pre-otp", sendTrainerPreOtp);
router.post("/register-with-otp", registerTrainerWithOtp);

// Protected Full Directory (Admins, Corporate Members & Trainers only)
router.get("/directory", isAuth, isTrainerDirectoryViewer, getPublicTrainers);

// Authenticated Requirement Submission (Hire a Trainer)
router.post("/requirements", isAuth, submitTrainingRequirement);

// Authenticated Trainer Endpoints
router.get("/me", isAuth, getMyTrainerProfile);
router.post("/onboarding", isAuth, submitTrainerOnboarding);
router.put("/profile", isAuth, isTrainer, updateMyTrainerProfile);
router.get("/network", isAuth, isTrainer, getTrainerNetwork);
router.get(
  "/speaking-applications",
  isAuth,
  isTrainer,
  getTrainerSpeakingApplications
);
router.post(
  "/speaking-applications",
  isAuth,
  isTrainer,
  createTrainerSpeakingApplication
);
router.get("/opportunities", isAuth, isTrainer, getOpenTrainerOpportunities);
router.get("/my-applications", isAuth, isTrainer, getMyAssignmentApplications);
router.post(
  "/opportunities/:requirementId/apply",
  isAuth,
  isTrainer,
  applyToTrainerOpportunity
);
router.post(
  "/hire-request",
  isAuth,
  isTrainer,
  submitTrainerDashboardHireRequest
);
router.patch("/privacy", isAuth, isTrainer, updateTrainerPrivacySettings);
router.post("/withdraw", isAuth, isTrainer, withdrawTrainerApplication);
router.delete("/account", isAuth, deleteTrainerAccount);

// Admin & Committee Admin Trainers Network Management (Protected: isAuth + isAdmin)
router.get("/admin/profiles", isAuth, isAdmin, getAdminTrainerProfiles);
router.patch(
  "/admin/profiles/:trainerId",
  isAuth,
  isAdmin,
  updateAdminTrainerProfile
);
router.get("/admin/requirements", isAuth, isAdmin, getAdminTrainingRequirements);
router.patch(
  "/admin/requirements/:reqId",
  isAuth,
  isAdmin,
  updateAdminTrainingRequirement
);
router.patch(
  "/admin/applications/:appId",
  isAuth,
  isAdmin,
  updateAdminAssignmentApplication
);
router.get(
  "/admin/speaking-applications",
  isAuth,
  isAdmin,
  getAdminSpeakingApplications
);
router.patch(
  "/admin/speaking-applications/:appId",
  isAuth,
  isAdmin,
  updateAdminSpeakingApplication
);

export default router;
