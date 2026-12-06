import { z } from "zod"

export const idSchema = z.string().min(1)

export const deliveryFormSchema = z.object({
  name: z.string().trim().min(2).max(60),
  price: z
    .string()
    .trim()
    .regex(/^\d{1,6}([.,]\d{1,2})?$/),
  needAddress: z.boolean(),
  isActive: z.boolean(),
})

export const saveDeliverySchema = deliveryFormSchema.extend({
  id: idSchema.optional(),
})
