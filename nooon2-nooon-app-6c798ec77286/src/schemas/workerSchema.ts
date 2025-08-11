import { z } from "zod";

export const addWorkerSchema = z.object({
  email: z.string().email(),
});

export const deleteWorkerSchema = z.object({
  userId: z.string().min(1),
});
