import { Router } from "express";
import { getMessagesWithUser, sendMessage } from "../controllers/messageController";
import { requireAuth } from "../middleware/authMiddleware";

const router = Router();

router.get("/:userId", requireAuth, getMessagesWithUser);
router.post("/:userId", requireAuth, sendMessage);

export default router;
