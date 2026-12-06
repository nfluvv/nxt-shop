import { NextResponse } from "next/server"
import { z } from "zod"
import { requireAdmin } from "@/entities/user/server"
import { getAdminProducts } from "@/entities/product/server"

const querySchema = z.object({
  q: z.string().max(100).catch(""),
  status: z.enum(["active", "archived"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
})

export async function GET(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 })
  }

  const sp = new URL(req.url).searchParams
  const params = querySchema.parse({
    q: sp.get("q") ?? "",
    status: sp.get("status") ?? undefined,
    page: sp.get("page") ?? undefined,
  })

  return NextResponse.json(await getAdminProducts(params))
}
