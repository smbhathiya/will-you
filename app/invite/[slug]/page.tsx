import { notFound } from "next/navigation"

import { InviteFlow } from "@/components/invite/InviteFlow"
import { getInviteBySlug } from "./actions"

export default async function InvitePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const data = await getInviteBySlug(slug)

  if (!data) notFound()

  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <InviteFlow invite={data.invite} initialResponse={data.existingResponse} />
    </div>
  )
}

