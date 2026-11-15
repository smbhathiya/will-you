import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  date,
  time,
} from "drizzle-orm/pg-core"

export const responses = pgTable("responses", {
  id: uuid("id").defaultRandom().primaryKey(),
  date: date("date").notNull(),
  time: time("time").notNull(),
  foodChoice: varchar("food_choice", { length: 50 }).notNull(),
  dodgeCount: varchar("dodge_count", { length: 10 }),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
})
