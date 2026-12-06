"use server"

import { prisma } from "@/shared/server/db/prisma"
import { Prisma } from "@prisma/client"
import { z } from "zod"
import { fail, ok } from "@/shared/server/lib/action-result"
import { idSchema } from "../model/schema"
import { requireAdmin } from "@/entities/user/api/require-admin"
import { CategoryActionResult } from "../model/types"

export async function deleteCategory(
  input: unknown
): Promise<CategoryActionResult> {
  if (!(await requireAdmin())) return fail("forbidden")

  const { id } = z.object({ id: idSchema }).parse(input)

  const category = await prisma.category.findUnique({
    where: { id },
    select: { _count: { select: { products: true, children: true } } },
  })
  if (!category) return fail("not_found")
  if (category._count.children > 0) return fail("has_children")
  if (category._count.products > 0) return fail("has_products")

  try {
    await prisma.category.delete({ where: { id } })
  } catch (e) {
    if (
      e instanceof Prisma.PrismaClientKnownRequestError &&
      e.code === "P2003"
    ) {
      return fail("has_products")
    }
    throw e
  }
  return ok
}
