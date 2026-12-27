import { z } from "zod";

export const Dish = z.object({
    name: z.string().trim().min(1, "The name is missing").max(60),
    price: z.int().positive("The price must be greater than 0"),
    tags: z.array(z.string()).max(5).default([])
});
