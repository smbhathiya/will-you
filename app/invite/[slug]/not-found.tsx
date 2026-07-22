import { Heart } from "lucide-react"

export default function InviteNotFound() {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="relative w-full max-w-md">
        <div className="absolute -top-6 left-1/2 z-10 flex size-12 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pink)] to-[var(--pink-soft)] shadow-[0_8px_24px_-4px_var(--pink)]">
          <Heart className="size-5 fill-[var(--cream)] text-[var(--cream)]" />
        </div>
        <div className="w-full rounded-[32px] border border-card-border bg-card/70 px-6 py-10 text-center shadow-2xl shadow-black/40 backdrop-blur-sm sm:px-10">
          <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
            We couldn&apos;t find that invite.
          </h1>
          <p className="mt-3 text-muted-foreground">
            Double-check the link, or ask whoever sent it to send it again.
          </p>
        </div>
      </div>
    </div>
  )
}
