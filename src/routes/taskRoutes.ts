import { Router } from "express";
import { z } from "zod";
import { requireAdmin } from "../middleware/requireAdmin";
import { TaskRepository } from "../repositories/taskRepository";
import { AuthService } from "../services/authService";

const createTaskSchema = z.object({
  name: z.string().min(3),
  chainId: z.number().int().positive(),
  contractAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  expectedEvent: z.string().min(2),
  eventSignature: z.string().min(3).optional(),
  checkWindowBlocks: z.number().int().positive()
});

export const createTaskRouter = (repository: TaskRepository, authService: AuthService): Router => {
  const router = Router();

  router.get("/", (_request, response) => {
    const tasks = repository.list();

    response.json({
      items: tasks,
      total: tasks.length
    });
  });

  router.get("/:id", (request, response) => {
    const task = repository.getById(request.params.id);

    if (!task) {
      response.status(404).json({ message: "Task not found" });
      return;
    }

    response.json(task);
  });

  router.post("/", requireAdmin(authService), (request, response) => {
    const result = createTaskSchema.safeParse(request.body);

    if (!result.success) {
      response.status(400).json({
        message: "Invalid task payload",
        errors: result.error.flatten()
      });
      return;
    }

    const task = repository.create(result.data);
    response.status(201).json(task);
  });

  return router;
};
