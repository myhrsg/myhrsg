import { Router } from "express";
import {
  submitCorporateInquiry,
  getCorporateMe,
  getCorporateDashboard,
  updateCorporateOrganisation,
  getCorporateRepresentatives,
  inviteCorporateRepresentative,
  updateCorporateRepresentative,
  getCorporateOpportunities,
  getCorporateActivity,
  createCorporateRequest,
  updateCorporateRequest,
  getCorporateApprovedTrainers,
  submitCorporateHireTrainerRequest,
  getCorporateDirectory,
  getCorporateNetworking,
  getMyCorporateConnections,
  createCorporateConnectionRequest,
} from "../controllers/corporateController.js";
import {
  isAuth,
  isAdmin,
  isCorporateMember,
  isCorpAdmin,
} from "../middleware/authMiddleware.js";
import {
  getAdminInquiries,
  updateAdminInquiryStatus,
  onboardFromInquiry,
  createOrganisationDirect,
  getAdminOrganisations,
  updateAdminOrganisation,
  getAdminRequests,
  updateAdminRequest,
  getAdminOpportunities,
  createAdminOpportunity,
  updateAdminOpportunity,
  getAdminConnectionRequests,
  updateAdminConnectionRequest,
} from "../controllers/corporateAdminController.js";

const router = Router();

// Public corporate membership inquiry submission
router.post("/inquiries", submitCorporateInquiry);

// Authenticated corporate member profile & dashboard
router.get("/me", isAuth, isCorporateMember, getCorporateMe);
router.get("/dashboard", isAuth, isCorporateMember, getCorporateDashboard);

// Corporate opportunities, benefits activity & requests (corp_admin & corp_rep)
router.get(
  "/opportunities",
  isAuth,
  isCorporateMember,
  getCorporateOpportunities
);
router.get("/activity", isAuth, isCorporateMember, getCorporateActivity);
router.post("/requests", isAuth, isCorporateMember, createCorporateRequest);
router.patch(
  "/requests/:requestId",
  isAuth,
  isCorporateMember,
  updateCorporateRequest
);

// Corporate Dashboard Approved Trainers Directory & Hire Request
router.get(
  "/trainers",
  isAuth,
  isCorporateMember,
  getCorporateApprovedTrainers
);
router.post(
  "/trainers/hire-request",
  isAuth,
  isCorporateMember,
  submitCorporateHireTrainerRequest
);

// Corporate Partner Directory & Peer Organisation Networking
router.get(
  "/directory",
  isAuth,
  isCorporateMember,
  getCorporateDirectory
);
router.get(
  "/networking",
  isAuth,
  isCorporateMember,
  getCorporateNetworking
);
router.get(
  "/connections",
  isAuth,
  isCorporateMember,
  getMyCorporateConnections
);
router.post(
  "/connections",
  isAuth,
  isCorporateMember,
  createCorporateConnectionRequest
);

// Organisation profile & representative management (Corporate Account Admin only)
router.put(
  "/organisation",
  isAuth,
  isCorporateMember,
  isCorpAdmin,
  updateCorporateOrganisation
);
router.get(
  "/representatives",
  isAuth,
  isCorporateMember,
  isCorpAdmin,
  getCorporateRepresentatives
);
router.post(
  "/representatives",
  isAuth,
  isCorporateMember,
  isCorpAdmin,
  inviteCorporateRepresentative
);
router.patch(
  "/representatives/:memberId",
  isAuth,
  isCorporateMember,
  isCorpAdmin,
  updateCorporateRepresentative
);

// Super-Admin Corporate Management Endpoints (/api/corporate/admin/*)
router.get("/admin/inquiries", isAuth, isAdmin, getAdminInquiries);
router.patch("/admin/inquiries/:inquiryId", isAuth, isAdmin, updateAdminInquiryStatus);
router.post("/admin/inquiries/:inquiryId/onboard", isAuth, isAdmin, onboardFromInquiry);
router.post("/admin/organisations", isAuth, isAdmin, createOrganisationDirect);

router.get("/admin/organisations", isAuth, isAdmin, getAdminOrganisations);
router.patch("/admin/organisations/:orgId", isAuth, isAdmin, updateAdminOrganisation);

router.get("/admin/requests", isAuth, isAdmin, getAdminRequests);
router.patch("/admin/requests/:requestId", isAuth, isAdmin, updateAdminRequest);

router.get("/admin/opportunities", isAuth, isAdmin, getAdminOpportunities);
router.post("/admin/opportunities", isAuth, isAdmin, createAdminOpportunity);
router.patch("/admin/opportunities/:oppId", isAuth, isAdmin, updateAdminOpportunity);

router.get("/admin/connections", isAuth, isAdmin, getAdminConnectionRequests);
router.patch("/admin/connections/:connId", isAuth, isAdmin, updateAdminConnectionRequest);

export default router;
