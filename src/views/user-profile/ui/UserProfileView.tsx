import Link from "next/link"
import { getTranslations } from "next-intl/server"
import {
  ChevronRight,
  ClipboardList,
  GalleryHorizontal,
  Heart,
  LayoutGrid,
  Package,
  Truck,
  User,
} from "lucide-react"

import { Container, SettingsGroup, SettingsRow } from "@/shared/client/ui"
import { formatPrice } from "@/shared/client/lib/format-price"
import { AuthGate } from "@/features/telegram-auth"
import { UserProfile } from "@/widgets/user-profile-card"
import { OrderStatusBadge } from "@/entities/order"
import { getCurrentUser } from "@/entities/user/server"
import { getActiveOrdersSummary } from "@/entities/order/server"
import { countSavedProducts } from "@/entities/product/server"

import { MessageCircle } from "lucide-react"
import { ContactSupport } from "@/features/contact-support"

export async function UserProfileView() {
  const user = await getCurrentUser()
  const t = await getTranslations("profile")

  if (!user) return <AuthGate />

  const [orders, savedCount] = await Promise.all([
    getActiveOrdersSummary(user.id),
    countSavedProducts(user.id),
  ])

  return (
    <main>
      <Container>
        <UserProfile profile={user} />

        <div className="mt-8 flex flex-col gap-8">
          {orders.latest && (
            <Link
              href={`/orders/${orders.latest.number}`}
              className="flex items-center gap-3 rounded-2xl border border-border/50 p-3.5 active:bg-muted/50"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">
                  {t("activeOrder")}
                </p>
                <p className="mt-0.5 font-semibold">
                  #{orders.latest.number} ·{" "}
                  {formatPrice(orders.latest.total, orders.latest.currency)}
                </p>
              </div>
              <OrderStatusBadge status={orders.latest.status} />
              <ChevronRight className="size-4 text-muted-foreground" />
            </Link>
          )}

          <SettingsGroup title={t("shopping")}>
            <SettingsRow
              icon={<ClipboardList className="size-5" />}
              label={t("myOrders")}
              value={orders.count > 0 ? orders.count : undefined}
              href="/orders"
            />
            <SettingsRow
              icon={<Heart className="size-5" />}
              label={t("saved")}
              value={savedCount > 0 ? savedCount : undefined}
              href="/saved"
            />

            <ContactSupport
              variant="row"
              label={t("support")}
              icon={<MessageCircle className="size-5" />}
            />
          </SettingsGroup>

          {user.role === "ADMIN" && (
            <SettingsGroup title={t("admin")}>
              <SettingsRow
                icon={<User className="size-5" />}
                label={t("adminSub")}
                href="/admin"
              />

              <SettingsRow
                icon={<Truck className="size-5" />}
                label={t("delivery")}
                href="/admin/delivery"
              />

              <SettingsRow
                icon={<Package className="size-5" />}
                label={t("product")}
                href="/admin/products"
              />

              <SettingsRow
                icon={<ClipboardList className="size-5" />}
                label={t("order")}
                href="/admin/orders"
              />

              <SettingsRow
                icon={<GalleryHorizontal className="size-5" />}
                label={t("banners")}
                href="/admin/baners"
              />

              <SettingsRow
                icon={<LayoutGrid className="size-5" />}
                label={t("categories")}
                href="/admin/categories"
              />
            </SettingsGroup>
          )}
        </div>
      </Container>
    </main>
  )
}
