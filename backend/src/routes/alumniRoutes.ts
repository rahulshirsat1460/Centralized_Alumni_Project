import { Router } from "express";
import { getAlumni } from "../controllers/alumniController";
import { requireAuth } from "../middleware/authMiddleware";

const router = Router();

router.get("/", requireAuth, getAlumni);

export default router;
