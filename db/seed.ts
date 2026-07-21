import { db } from "./index"
import { invites } from "./schema"

async function main() {
  await db.insert(invites).values({
    slug: "my-first-invite",
    recipientName: "Someone Special",
  })
  console.log("Seeded invite: my-first-invite")
}

main()
