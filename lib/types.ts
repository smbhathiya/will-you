import type { InferSelectModel } from "drizzle-orm"
import type { invites } from "@/db/schema"

export type Invite = InferSelectModel<typeof invites>

export type ResponseData = {
  date: string
  time: string
  foodChoice: string
}
