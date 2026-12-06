import { notFound } from "next/navigation"
import { requireAdmin } from "@/entities/user/server"
import { getAdminBanners } from "@/entities/banner/server"
import { AdminBanners } from "@/widgets/admin-banners"
import { Container } from "@/shared/client/ui"

export async function AdminBannersView() {
  if (!(await requireAdmin())) notFound()

  return (
    <main className="py-3">
      <Container>
        <AdminBanners banners={await getAdminBanners()} />
      </Container>
    </main>
  )
}
