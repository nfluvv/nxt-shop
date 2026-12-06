import "server-only"

import { getCurrentUser } from "./queries"

export async function requireAdmin() {
  const user = await getCurrentUser()
  return user?.role === "ADMIN" ? user : null
}
