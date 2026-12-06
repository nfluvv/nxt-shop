import type { ProductFormValues } from "./schema"

export const EMPTY_VARIANT: ProductFormValues["variants"][number] = {
  size: "",
  color: "",
  colorHex: "",
  priceDelta: "0",
  stock: "0",
  isActive: true,
}

export const EMPTY_PRODUCT_FORM: ProductFormValues = {
  title: "",
  description: "",
  categoryId: "",
  price: "",
  oldPrice: "",
  isActive: true,
  images: [],
  variants: [EMPTY_VARIANT],
}
