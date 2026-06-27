import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import fs from "fs";
import path from "path";
import { env } from "./config/env";
import authRoutes from "./routes/authRoutes";
import alumniRoutes from "./routes/alumniRoutes";
import jobRoutes from "./routes/jobRoutes";
import connectionRoutes from "./routes/connectionRoutes";
import messageRoutes from "./routes/messageRoutes";
import profileRoutes from "./routes/profileRoutes";
import adminRoutes from "./routes/adminRoutes";

export const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true
  })
);
app.use(express.json());
app.use("/uploads", express.static(path.resolve(process.cwd(), "backend", "uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ message: "Alumni Networking Portal API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/alumni", alumniRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);

const frontendDistPath = path.resolve(process.cwd(), "frontend-dist");

if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.use((req, res, next) => {
    if (req.path.startsWith("/api") || req.path.startsWith("/uploads")) {
      next();
      return;
    }

    res.sendFile(path.join(frontendDistPath, "index.html"));
  });
}

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  res.status(500).json({
    message: err.message || "Something went wrong."
  });
});
