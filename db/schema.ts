import { pgTable, uuid, varchar, text, timestamp, date, time, pgEnum } from "drizzle-orm/pg-core"

export const inviteStatus = pgEnum("invite_status", ["pending", "answered"])

export const invites = pgTable("invites", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  recipientName: varchar("recipient_name", { length: 100 }),
  question: text("question").notNull().default("Will you go on a date with me?"),
  theme: varchar("theme", { length: 32 }).default("velvet-rose"),
  status: inviteStatus("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
})

export const responses = pgTable("responses", {
  id: uuid("id").defaultRandom().primaryKey(),
  inviteId: uuid("invite_id")
    .notNull()
    .references(() => invites.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  time: time("time").notNull(),
  foodChoice: varchar("food_choice", { length: 50 }).notNull(),
  dodgeCount: varchar("dodge_count", { length: 10 }),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
})
