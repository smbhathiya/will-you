import { InviteFlow } from "@/components/invite/InviteFlow"
import { getInviteBySlug } from "@/app/invite/[slug]/actions"

// TEMPORARY dev-only preview — replaced by app/invite/[slug]/page.tsx in Phase 7.
export default async function Page() {
  const invite = await getInviteBySlug("my-first-invite")
  if (!invite) return <div className="p-6 text-foreground">Seed the DB first.</div>
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <InviteFlow invite={invite} />
    </div>
  )
}
