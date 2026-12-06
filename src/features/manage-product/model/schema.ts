import { z } from "zod"
import { inputToMinor } from "@/shared/client/lib/money"

const money = z
  .string()
  .trim()
  .regex(/^\d{1,7}([.,]\d{1,2})?$/)
const signedMoney = z
  .string()
  .trim()
  .regex(/^-?\d{1,7}([.,]\d{1,2})?$/)

export const variantSchema = z.object({
  variantId: z.string().optional(),
  size: z.string().trim().max(20),
  color: z.string().trim().max(30),
  colorHex: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .or(z.literal("")),
  priceDelta: signedMoney,
  stock: z
    .string()
    .trim()
    .regex(/^\d{1,6}$/),
  isActive: z.boolean(),
})

export const productFormSchema = z
  .object({
    title: z.string().trim().min(2).max(150),
    description: z.string().trim().max(5000),
    categoryId: z.string().min(1),
    price: money.refine((v) => inputToMinor(v) > 0),
    oldPrice: money.or(z.literal("")),
    isActive: z.boolean(),
    images: z
      .array(z.object({ url: z.string().trim().url().max(2000) }))
      .min(1)
      .max(10),
    variants: z.array(variantSchema).min(1).max(100),
  })
  .superRefine((v, ctx) => {
    const seen = new Set<string>()
    v.variants.forEach((x, i) => {
      const key = `${x.size.toLowerCase()}|${x.color.toLowerCase()}`
      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["variants", i, "color"],
          message: "duplicate",
        })
      }
      seen.add(key)
    })
  })

export type ProductFormValues = z.infer<typeof productFormSchema>
