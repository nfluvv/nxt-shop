import { ActionResult } from "@/shared/server/lib/action-result";

export type BannerActionError = "forbidden" | "validation" | "not_found";
export type BannerActionResult = ActionResult<BannerActionError>;
