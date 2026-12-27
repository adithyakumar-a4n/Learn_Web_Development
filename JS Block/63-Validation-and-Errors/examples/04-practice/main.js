import { z } from "zod";

const Booking = z.object({
    name: z.string().trim().min(1),
    guests: z.int().min(1).max(12),
    date: z.iso.date(),
    note: z.string().max(200).optional()
});

const good = { name: "Adithya", guests: 4, date: "2026-12-31" };

console.log(Booking.safeParse(good).success);
console.log(Booking.safeParse({ ...good, date: "2026-02-31" }).success);
