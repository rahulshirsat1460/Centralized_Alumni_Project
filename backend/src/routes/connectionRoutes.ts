import { Router } from "express";
import {
  getConnections,
  sendConnectionRequest,
  updateConnectionStatus
} from "../controllers/connectionController";
import { requireAuth } from "../middleware/authMiddleware";

const router = Router();

router.get("/", requireAuth, getConnections);
router.post("/", requireAuth, sendConnectionRequest);
router.patch("/:id", requireAuth, updateConnectionStatus);

export default router;
