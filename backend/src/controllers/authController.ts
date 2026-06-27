import bcrypt from "bcryptjs";
import { Request, Response } from "express";
import { User } from "../models/User";
import { asyncHandler } from "../utils/asyncHandler";
import { generateToken } from "../utils/generateToken";

const gmailPattern = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

export const registerUser = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, graduationYear, password, role } = req.body;

  if (!name || !email || !password || !role) {
    res.status(400).json({ message: "Name, email, password, and role are required." });
    return;
  }

  if (!["student", "alumni"].includes(role)) {
    res.status(400).json({ message: "You can only register as a student or alumni." });
    return;
  }

  if (role === "alumni" && !req.file) {
    res.status(400).json({ message: "Please upload your certificate for alumni verification." });
    return;
  }

  if (!gmailPattern.test(email)) {
    res.status(400).json({ message: "Please use a valid Gmail address." });
    return;
  }

  const normalizedEmail = email.toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    res.status(409).json({ message: "An account with this email already exists." });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const documentPath = req.file ? `/uploads/documents/${req.file.filename}` : "";

  const user = await User.create({
    name,
    email: normalizedEmail,
    graduationYear: graduationYear ? Number(graduationYear) : undefined,
    password: passwordHash,
    role,
    documents: documentPath ? [documentPath] : [],
    isApproved: role === "student",
    reviewStatus: role === "student" ? "approved" : "pending"
  });

  res.status(201).json({
    message:
      role === "alumni"
        ? "Alumni registration submitted successfully. Please wait for admin approval."
        : "Student registration completed successfully.",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isApproved: user.isApproved,
      reviewStatus: user.reviewStatus
    }
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    res.status(400).json({ message: "Email, password, and role are required." });
    return;
  }

  if (role !== "admin" && !gmailPattern.test(email)) {
    res.status(400).json({ message: "Please use a valid Gmail address." });
    return;
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    res.status(401).json({ message: "Invalid credentials." });
    return;
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches || user.role !== role) {
    res.status(401).json({ message: "Invalid credentials." });
    return;
  }

  if (user.role === "alumni" && !user.isApproved) {
    const message =
      user.reviewStatus === "rejected"
        ? "Your alumni registration was rejected by admin."
        : "Your alumni account is pending admin approval.";
    res.status(403).json({ message });
    return;
  }

  const token = generateToken({ userId: user.id, role: user.role });

  res.json({
    message: "Login successful.",
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      graduationYear: user.graduationYear,
      company: user.company,
      currentRole: user.currentRole,
      experience: user.experience,
      skills: user.skills,
      location: user.location,
      documents: user.documents,
      profileImage: user.profileImage,
      bio: user.bio,
      education: user.education,
      isApproved: user.isApproved,
      reviewStatus: user.reviewStatus
    }
  });
});

export const getSession = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user?.userId).select("-password");

  if (!user) {
    res.status(404).json({ message: "User not found." });
    return;
  }

  res.json({ user });
});
