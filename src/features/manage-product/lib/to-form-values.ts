import type { ProductFormValues } from "../model/schema"
import { minorToInput } from "../../../shared/client/lib/money"

interface ProductForEdit {
  title: string
  description: string | null
  categoryId: string
  price: number
  oldPrice: number | null
  isActive: boolean
  images: { url: string }[]
  variants: {
    id: string
    size: string | null
    color: string | null
    colorHex: string | null
    priceDelta: number
    stock: number
    isActive: boolean
  }[]
}

export const toFormValues = (p: ProductForEdit): ProductFormValues => ({
  title: p.title,
  description: p.description ?? "",
  categoryId: p.categoryId,
  price: minorToInput(p.price),
  oldPrice: p.oldPrice ? minorToInput(p.oldPrice) : "",
  isActive: p.isActive,
  images: p.images.map((i) => ({ url: i.url })),
  variants: p.variants.map((v) => ({
    variantId: v.id,
    size: v.size ?? "",
    color: v.color ?? "",
    colorHex: v.colorHex ?? "",
    priceDelta: minorToInput(v.priceDelta),
    stock: String(v.stock),
    isActive: v.isActive,
  })),
})