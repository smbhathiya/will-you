"use server"

import { z } from "zod"
import { db } from "@/db"
import { invites } from "@/db/schema"

const CreateInviteSchema = z.object({
  recipientName: z.string().max(100).optional(),
  question: z.string().min(3).max(200).default("Will you go on a date with me?"),
})

export async function createInviteAction(input: z.infer<typeof CreateInviteSchema>) {
  const data = CreateInviteSchema.parse(input)
  
  // Generate random readable slug
  const randomStr = Math.random().toString(36).substring(2, 8)
  const nameClean = (data.recipientName || "valentine")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-")
    .substring(0, 20)
  const slug = `${nameClean}-${randomStr}`

  const [newInvite] = await db
    .insert(invites)
    .values({
      slug,
      recipientName: data.recipientName || null,
      question: data.question,
    })
    .returning()

  return { success: true, slug: newInvite.slug }
}
