import { NextFunction, Request, Response } from "express";
import { UserRole } from "../types/auth";

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ message: "You do not have access to this resource." });
      return;
    }

    next();
  };
}
