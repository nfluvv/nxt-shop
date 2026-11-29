import { getCurrentUser } from "@/entities/user/server"
import { UserProfile } from "@/widgets/user-profile-card"
import { AuthGate } from "@/features/telegram-auth"
import { getTranslations } from "next-intl/server"
import { Container, SettingsGroup, SettingsRow } from "@/shared/client/ui"
import {
  User,
  Package,
  ClipboardList,
  GalleryHorizontal,
  LayoutGrid,
} from "lucide-react"

export async function UserProfileView() {
  const user = await getCurrentUser()
  const t = await getTranslations("profile")

  if (!user) return <AuthGate />

  return (
    <main>
      <Container>
        <UserProfile profile={user} />

        <div className="mt-8 flex flex-col gap-8">
          {user.role === "ADMIN" && (
            <SettingsGroup title={t("admin")}>
              <SettingsRow
                icon={<User className="size-5" />}
                label={t("adminSub")}
                href="/admin"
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
