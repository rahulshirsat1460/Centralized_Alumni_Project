import bcrypt from "bcryptjs";
import { Request, Response } from "express";
import { User } from "../models/User";
import { asyncHandler } from "../utils/asyncHandler";

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user?.userId).select("-password");

  if (!user) {
    res.status(404).json({ message: "Profile not found." });
    return;
  }

  res.json({ user });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const updates = {
    name: req.body.name,
    graduationYear: req.body.graduationYear
      ? Number(req.body.graduationYear)
      : undefined,
    company: req.body.company,
    currentRole: req.body.currentRole,
    experience: req.body.experience,
    location: req.body.location,
    education: req.body.education,
    bio: req.body.bio,
    skills:
      typeof req.body.skills === "string"
        ? req.body.skills
            .split(",")
            .map((skill: string) => skill.trim())
            .filter(Boolean)
        : undefined
  };

  const user = await User.findByIdAndUpdate(req.user?.userId, updates, {
    new: true
  }).select("-password");

  res.json({
    message: "Profile updated successfully.",
    user
  });
});

export const uploadProfileImage = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    res.status(400).json({ message: "Please select an image to upload." });
    return;
  }

  const profileImage = `/uploads/profiles/${req.file.filename}`;

  const user = await User.findByIdAndUpdate(
    req.user?.userId,
    { profileImage },
    { new: true }
  ).select("-password");

  res.json({
    message: "Profile image uploaded successfully.",
    user
  });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    res.status(400).json({ message: "Old password and new password are required." });
    return;
  }

  if (String(newPassword).length < 6) {
    res.status(400).json({ message: "New password must be at least 6 characters long." });
    return;
  }

  const user = await User.findById(req.user?.userId);
  if (!user) {
    res.status(404).json({ message: "User not found." });
    return;
  }

  const matches = await bcrypt.compare(String(oldPassword), user.password);
  if (!matches) {
    res.status(400).json({ message: "Old password is incorrect." });
    return;
  }

  user.password = await bcrypt.hash(String(newPassword), 10);
  await user.save();

  res.json({ message: "Password changed successfully." });
});
