import { Request, Response } from "express";
import { User } from "../models/User";
import { asyncHandler } from "../utils/asyncHandler";

export const getAlumni = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 6);
  const search = String(req.query.search ?? "").trim();
  const batch = String(req.query.batch ?? "").trim();
  const company = String(req.query.company ?? "").trim();
  const location = String(req.query.location ?? "").trim();
  const skills = String(req.query.skills ?? "").trim();

  const query: Record<string, unknown> = {
    role: "alumni",
    isApproved: true
  };

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { company: { $regex: search, $options: "i" } },
      { currentRole: { $regex: search, $options: "i" } }
    ];
  }

  if (batch) {
    query.graduationYear = Number(batch);
  }

  if (company) {
    query.company = { $regex: company, $options: "i" };
  }

  if (location) {
    query.location = { $regex: location, $options: "i" };
  }

  if (skills) {
    query.skills = { $elemMatch: { $regex: skills, $options: "i" } };
  }

  const [alumni, total] = await Promise.all([
    User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(query)
  ]);

  res.json({
    alumni,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});
