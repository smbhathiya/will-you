"use server"

import { eq } from "drizzle-orm"
import { z } from "zod"

import { db } from "@/db"
import { invites, responses } from "@/db/schema"

const ResponseSchema = z.object({
  inviteId: z.string().uuid(),
  date: z.string(),
  time: z.string(),
  foodChoice: z.string(),
  dodgeCount: z.string().optional(),
})

export async function submitResponse(input: z.infer<typeof ResponseSchema>) {
  const data = ResponseSchema.parse(input)
  await db.insert(responses).values(data)
  await db.update(invites).set({ status: "answered" }).where(eq(invites.id, data.inviteId))
  return { success: true }
}

export async function getInviteBySlug(slug: string) {
  return db.query.invites.findFirst({ where: (invites, { eq }) => eq(invites.slug, slug) })
}
