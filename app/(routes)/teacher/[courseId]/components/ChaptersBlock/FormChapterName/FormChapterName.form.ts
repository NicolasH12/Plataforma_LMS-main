import * as z from 'zod';

export const formSchema = z.object({
  title: z.string().min(5).max(200),
});
