import { Router } from "express";
import { z } from "zod";
import { AuthService } from "../services/authService";

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

export const createAuthRouter = (authService: AuthService): Router => {
  const router = Router();

  router.post("/login", (request, response) => {
    const result = loginSchema.safeParse(request.body);

    if (!result.success) {
      response.status(400).json({ message: "Username and password are required" });
      return;
    }

    const token = authService.login(result.data.username, result.data.password);

    if (!token) {
      response.status(401).json({ message: "Invalid admin password" });
      return;
    }

    response.json({
      token,
      role: "admin"
    });
  });

  router.get("/session", (request, response) => {
    const authorization = request.headers.authorization;
    const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";

    response.json({
      authenticated: Boolean(token) && authService.verify(token)
    });
  });

  return router;
};
