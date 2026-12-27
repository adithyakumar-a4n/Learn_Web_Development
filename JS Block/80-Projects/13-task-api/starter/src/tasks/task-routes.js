import { Router } from "express";

// Step 4: check every input with Zod before it reaches the repository.
export function createTaskRoutes(tasks) {
    const router = Router();
    return router;
}
