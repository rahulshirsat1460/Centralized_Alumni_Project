import { Request, Response } from "express";
import { User } from "../models/User";
import { asyncHandler } from "../utils/asyncHandler";

export const getPendingRegistrations = asyncHandler(
  async (_req: Request, res: Response) => {
    const pendingUsers = await User.find({
      role: "alumni",
      reviewStatus: "pending"
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.json({ pendingUsers });
  }
);

export const updateApprovalStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { userId } = req.params;
    const { action } = req.body;

    if (!["approve", "reject"].includes(action)) {
      res.status(400).json({ message: "Invalid action." });
      return;
    }

    const user = await User.findById(userId);

    if (!user) {
      res.status(404).json({ message: "User not found." });
      return;
    }

    user.isApproved = action === "approve";
    user.reviewStatus = action === "approve" ? "approved" : "rejected";
    await user.save();

    res.json({
      message: `Registration ${action}d successfully.`,
      user
    });
  }
);
