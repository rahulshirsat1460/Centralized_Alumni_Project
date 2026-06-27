import { Router } from "express";
import { getSession, login, registerUser } from "../controllers/authController";
import { requireAuth } from "../middleware/authMiddleware";
import { documentUpload } from "../middleware/uploadMiddleware";

const router = Router();

router.post("/register", documentUpload.single("document"), registerUser);
router.post("/login", login);
router.get("/me", requireAuth, getSession);

export default router;
