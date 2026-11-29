import { z } from "zod"

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2).max(60),
  parentId: z.string().min(1).nullable(),
  imageUrl: z.string().trim().url().max(2000).nullable(),
})