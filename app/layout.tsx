import { Fredoka, Outfit } from "next/font/google"
import type { Metadata, Viewport } from "next"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
})

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
})

export const metadata: Metadata = {

  title: "Will You... | Interactive Date & Valentine Proposal",
  description: "Create custom interactive date proposals with 3D floating hearts, evasive No button, date planner, and downloadable keepsake PDF date pass!",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(fredoka.variable, outfit.variable)}
    >
      <body className={cn("antialiased font-body")}>
        <ThemeProvider forcedTheme="dark" defaultTheme="dark">
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
