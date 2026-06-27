import { Router } from "express";
import {
  getPendingRegistrations,
  updateApprovalStatus
} from "../controllers/adminController";
import { requireAuth } from "../middleware/authMiddleware";
import { requireRole } from "../middleware/roleMiddleware";

const router = Router();

router.get("/pending-registrations", requireAuth, requireRole("admin"), getPendingRegistrations);
router.patch("/registrations/:userId", requireAuth, requireRole("admin"), updateApprovalStatus);

export default router;
