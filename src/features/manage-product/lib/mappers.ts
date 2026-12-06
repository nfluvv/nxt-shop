import { nullable } from "@/shared/server/lib/nullable";
import { inputToMinor } from "../../../shared/client/lib/money";
import type { ProductFormValues } from "../model/schema";

export const productData = (v: ProductFormValues) => ({
  title: v.title,
  description: nullable(v.description),
  categoryId: v.categoryId,
  price: inputToMinor(v.price),
  oldPrice: v.oldPrice ? inputToMinor(v.oldPrice) : null,
  isActive: v.isActive,
});

export const variantData = (x: ProductFormValues["variants"][number]) => ({
  size: nullable(x.size),
  color: nullable(x.color),
  colorHex: nullable(x.colorHex),
  priceDelta: inputToMinor(x.priceDelta),
  stock: Number(x.stock),
  isActive: x.isActive,
});
