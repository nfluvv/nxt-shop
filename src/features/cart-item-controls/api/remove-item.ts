"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/shared/server/db/prisma"
import { getCurrentUser } from "@/entities/user/server"
import { removeSchema } from "../model/schema"
import { CartActionResult } from "../model/types"

export async function removeFromCart(
  input: unknown
): Promise<CartActionResult> {
  const user = await getCurrentUser()
  if (!user) return { ok: false, error: "unauthorized" }

  const { cartItemId } = removeSchema.parse(input)

  await prisma.cartItem.deleteMany({
    where: { id: cartItemId, userId: user.id },
  })

  revalidatePath("/cart")
  return { ok: true }
}
