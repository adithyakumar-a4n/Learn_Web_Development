import { Router } from "express";
import { z } from "zod";
import { check } from "../check.js";
import { HttpError } from "../errors.js";

const Text = z.string().trim().min(1, "Please write a text").max(200);
const Id = z.object({ id: z.coerce.number().int().positive() });
const NewTask = z.object({ text: Text });

const Changes = z.object({ text: Text.optional(), done: z.boolean().optional() })
    .refine((changes) => Object.keys(changes).length > 0, "Send at least one field: text or done.");

const Query = z.object({
    done: z.enum(["true", "false"]).transform((value) => value === "true").optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    page: z.coerce.number().int().min(1).default(1)
});

export function createTaskRoutes(tasks) {
    const router = Router();

    const mustExist = (task) => {
        if (!task) throw new HttpError(404, "This task does not exist.");
        return task;
    };

    router.get("/", (request, response) => {
        const query = check(Query, request.query);
        const { data, total } = tasks.list(request.user.id, query);
        response.json({ data, page: query.page, pages: Math.ceil(total / query.limit), total });
    });

    router.post("/", (request, response) => {
        const task = tasks.create(request.user.id, check(NewTask, request.body));
        response.status(201).location(`/tasks/${task.id}`).json(task);
    });

    router.get("/:id", (request, response) => {
        const { id } = check(Id, request.params);
        response.json(mustExist(tasks.find(request.user.id, id)));
    });

    router.patch("/:id", (request, response) => {
        const { id } = check(Id, request.params);
        const changes = check(Changes, request.body);
        response.json(mustExist(tasks.update(request.user.id, id, changes)));
    });

    router.delete("/:id", (request, response) => {
        const { id } = check(Id, request.params);
        mustExist(tasks.remove(request.user.id, id));
        response.status(204).end();
    });

    return router;
}
