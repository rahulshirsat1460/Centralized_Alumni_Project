import fs from "fs";
import path from "path";
import cors from "cors";
import express from "express";
import { TaskRepository } from "./repositories/taskRepository";
import { createAuthRouter } from "./routes/authRoutes";
import { createTaskRouter } from "./routes/taskRoutes";
import { AuthService } from "./services/authService";

export const createApp = (repository: TaskRepository, authService: AuthService) => {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_request, response) => {
    response.json({
      ok: true,
      service: "blockchain-task-monitoring-system",
      monitoredTasks: repository.list().length
    });
  });

  app.get("/api/overview", (_request, response) => {
    response.json(repository.getOverview());
  });

  app.use("/api/auth", createAuthRouter(authService));
  app.use("/api/tasks", createTaskRouter(repository, authService));

  const clientDistPath = path.resolve(process.cwd(), "client-dist");

  if (fs.existsSync(clientDistPath)) {
    app.use(express.static(clientDistPath));

    app.get("*", (request, response, next) => {
      if (request.path.startsWith("/api/")) {
        next();
        return;
      }

      response.sendFile(path.join(clientDistPath, "index.html"));
    });
  }

  return app;
};
