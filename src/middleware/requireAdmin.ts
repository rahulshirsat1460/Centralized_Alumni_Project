import { NextFunction, Request, Response } from "express";
import { AuthService } from "../services/authService";

export const requireAdmin =
  (authService: AuthService) => (request: Request, response: Response, next: NextFunction) => {
    const authorization = request.headers.authorization;
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";

    if (!token || !authService.verify(token)) {
      response.status(401).json({ message: "Admin authentication required" });
      return;
    }

    next();
  };
