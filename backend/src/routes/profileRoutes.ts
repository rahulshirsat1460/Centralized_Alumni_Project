import { Router } from "express";
import {
  changePassword,
  getProfile,
  updateProfile,
  uploadProfileImage
} from "../controllers/profileController";
import { requireAuth } from "../middleware/authMiddleware";
import { profileUpload } from "../middleware/uploadMiddleware";

const router = Router();

router.get("/", requireAuth, getProfile);
router.put("/", requireAuth, updateProfile);
router.put("/password", requireAuth, changePassword);
router.post("/image", requireAuth, profileUpload.single("image"), uploadProfileImage);

export default router;
