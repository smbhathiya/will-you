"use server"

import { z } from "zod"

import { db } from "@/db"
import { responses } from "@/db/schema"

const ResponseSchema = z.object({
  date: z.string(),
  time: z.string(),
  foodChoice: z.string().max(50),
  dodgeCount: z.string().max(10).optional(),
})

export async function submitResponse(input: z.infer<typeof ResponseSchema>) {
  const data = ResponseSchema.parse(input)
  await db.insert(responses).values(data)
  return { success: true }
}
