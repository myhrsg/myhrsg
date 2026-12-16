import { Router } from "express";
import {
  getAdminDpdpConsents,
  exportAdminDpdpMarketing,
} from "../controllers/consentController.js";
import { isAuth, isAdmin } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/admin/consents", isAuth, isAdmin, getAdminDpdpConsents);
router.get("/admin/export", isAuth, isAdmin, exportAdminDpdpMarketing);

export default router;
