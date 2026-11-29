import { z } from "zod"

const link = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^\/(?!\/)/.test(v) || /^https:\/\/\S+$/i.test(v))

export const bannerFormSchema = z.object({
  imageUrl: z.string().trim().url().max(2000),
  title: z.string().trim().max(80),
  link,
  isActive: z.boolean(),
})