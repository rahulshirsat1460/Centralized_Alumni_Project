import { Router } from "express";
import {
  applyForJob,
  createJob,
  getJobApplications,
  getJobs,
  updateApplicationStatus
} from "../controllers/jobController";
import { requireAuth } from "../middleware/authMiddleware";
import { requireRole } from "../middleware/roleMiddleware";
import { resumeUpload } from "../middleware/uploadMiddleware";

const router = Router();

router.get("/", requireAuth, getJobs);
router.post("/", requireAuth, requireRole("alumni"), createJob);
router.get("/:id/applications", requireAuth, requireRole("alumni"), getJobApplications);
router.post("/:id/apply", requireAuth, requireRole("student"), resumeUpload.single("resume"), applyForJob);
router.patch(
  "/applications/:applicationId",
  requireAuth,
  requireRole("alumni"),
  updateApplicationStatus
);

export default router;
