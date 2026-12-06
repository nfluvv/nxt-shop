const SHOP_TZ = process.env.NEXT_PUBLIC_SHOP_TZ ?? "Europe/Moscow"

export const formatDateTime = (date: Date) =>
  new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: SHOP_TZ,
  }).format(date)
