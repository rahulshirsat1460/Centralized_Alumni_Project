import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { AuthPayload } from "../types/auth";

export function generateToken(payload: AuthPayload) {
  return jwt.sign(payload, env.jwtSecret, { expiresIn: "7d" });
}
