import { NextResponse } from "next/server"
import { requireAdmin } from "@/entities/user/server"
import { getUploadAuth } from "@/shared/server/imagekit/upload-auth"

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 })
  }

  return NextResponse.json(getUploadAuth(), {
    headers: { "Cache-Control": "no-store" },
  })
}
