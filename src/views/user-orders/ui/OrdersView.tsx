import { getTranslations } from "next-intl/server"
import { ClipboardList } from "lucide-react"

import { Link } from "@/shared/i18n/navigation"
import { Button, Container } from "@/shared/client/ui"
import { AuthGate } from "@/features/telegram-auth"
import { OrderCard } from "@/entities/order"
import { getCurrentUser } from "@/entities/user/server"
import { getUserOrders } from "@/entities/order/server"

export async function OrdersView() {
  const t = await getTranslations("orders")

  const user = await getCurrentUser()
  if (!user) return <AuthGate />

  const orders = await getUserOrders(user.id)

  return (
    <main className="py-2">
      <Container className="flex flex-col gap-4">
        <h1 className="text-3xl font-black">{t("title")}</h1>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <ClipboardList className="h-12 w-12 text-muted-foreground/40" />
            <div>
              <h2 className="text-xl font-bold">{t("emptyTitle")}</h2>
              <p className="text-sm text-muted-foreground">{t("emptyText")}</p>
            </div>
            <Button asChild className="h-11 rounded-xl px-6">
              <Link href="/catalog">{t("toCatalog")}</Link>
            </Button>
          </div>
        ) : (
          <ul className="flex flex-col gap-2">
            {orders.map((order) => (
              <OrderCard key={order.number} order={order} />
            ))}
          </ul>
        )}
      </Container>
    </main>
  )
}
