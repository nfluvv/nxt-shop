"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/shared/server/db/prisma"
import { getCurrentUser } from "@/entities/user/server"
import { CartActionResult } from "../model/types"
import { updateSchema } from "../model/schema"
  
export async function updateCartQuantity(
  input: unknown
): Promise<CartActionResult> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: "unauthorized" }

  const { cartItemId, quantity } = updateSchema.parse(input)

  const item = await prisma.cartItem.findFirst({
    where: { id: cartItemId, userId: user.id },
    select: { quantity: true, variant: { select: { stock: true } } },
  })
  if (!item) return { ok: false, error: "not_found" }

  const next =
    quantity > item.quantity ? Math.min(quantity, item.variant.stock) : quantity

  if (next !== item.quantity && next >= 1) {
    await prisma.cartItem.update({
      where: { id: cartItemId },
      data: { quantity: next },
    })
  }

  revalidatePath("/cart")
  return { ok: true }
}