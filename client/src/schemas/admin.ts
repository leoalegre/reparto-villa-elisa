import { z } from "zod";
export const name = z.string().trim().min(1, "Ingresá un nombre").max(100);
export const password = z
  .string()
  .min(8)
  .regex(/[a-zA-Z]/)
  .regex(/[0-9]/);
