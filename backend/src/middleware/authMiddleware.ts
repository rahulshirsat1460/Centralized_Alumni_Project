import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AuthPayload } from "../types/auth";
import { User } from "../models/User";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Authentication required." });
    return;
  }

  try {
    const token = header.replace("Bearer ", "");
    const decoded = jwt.verify(token, env.jwtSecret) as AuthPayload;
    const user = await User.findById(decoded.userId).select("email name role");

    if (!user) {
      res.status(401).json({ message: "User no longer exists." });
      return;
    }

    req.user = {
      userId: user.id,
      role: user.role,
      email: user.email,
      name: user.name
    };
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token." });
  }
}
