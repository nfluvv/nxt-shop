import { notFound } from "next/navigation"
import { requireAdmin } from "@/entities/user/server"
import { getAdminDeliveryMethods } from "@/entities/delivery/server"
import { AdminDeliveries } from "@/widgets/admin-deliveries"
import { Container } from "@/shared/client/ui"

export async function AdminDeliveryView() {
  if (!(await requireAdmin())) notFound()

  return (
    <main className="flex flex-col gap-8 py-8">
      <Container>
        <AdminDeliveries deliveries={await getAdminDeliveryMethods()} />
      </Container>
    </main>
  )
}
