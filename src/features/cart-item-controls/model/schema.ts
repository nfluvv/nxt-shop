import { z } from "zod"

export const removeSchema = z.object({
  cartItemId: z.string().min(1),
})

export const updateSchema = z.object({
  cartItemId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
})
