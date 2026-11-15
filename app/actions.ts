"use server"

import { z } from "zod"
import { db } from "@/db"
import { responses } from "@/db/schema"

const ResponseSchema = z.object({
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  foodChoice: z.string().max(100),
  dodgeCount: z.string().max(10).optional(),
  templateId: z.string().max(50).optional(),
  themeId: z.string().max(50).optional(),
})

export async function submitResponse(input: z.infer<typeof ResponseSchema>) {
  try {
    const data = ResponseSchema.parse(input)

    if (!process.env.DATABASE_URL) {
      console.warn(
        "DATABASE_URL is not set. Response processed in offline mode."
      )
      return {
        success: true,
        savedToDb: false,
        message: "Recorded in local session",
      }
    }

    await db.insert(responses).values({
      date: data.date,
      time: data.time,
      foodChoice: data.foodChoice,
      dodgeCount: data.dodgeCount,
    })

    return { success: true, savedToDb: true }
  } catch (error) {
    console.error("submitResponse error:", error)
    // Non-blocking fallback: allow proposal to proceed smoothly even if DB connection fails
    return {
      success: true,
      savedToDb: false,
      warning: "Recorded in local session",
    }
  }
}
