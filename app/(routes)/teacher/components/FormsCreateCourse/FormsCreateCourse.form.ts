import * as z from "zod";

export const formSchema = z.object({
  courseName: z
    .string()
    .min(5, "El título debe tener al menos 5 caracteres.")
    .max(200, "El título debe tener máximo 200 caracteres."),
  slug: z
    .string()
    .min(5)
    .max(200),
});