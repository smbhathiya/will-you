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
  const invite = await db.query.invites.findFirst({
    where: (invites, { eq }) => eq(invites.slug, slug),
  })
  if (!invite) return null

  let existingResponse = null
  if (invite.status === "answered") {
    const res = await db.query.responses.findFirst({
      where: (responses, { eq }) => eq(responses.inviteId, invite.id),
      orderBy: (responses, { desc }) => [desc(responses.submittedAt)],
    })
    if (res) {
      existingResponse = {
        date: res.date,
        time: res.time,
        foodChoice: res.foodChoice,
      }
    }
  }

  return { invite, existingResponse }
}

