# 💖 Will You... | Interactive Romantic Proposal Web App

**Will You...** is an interactive, playful, and ultra-romantic web application designed for unforgettable date proposals, prom invites, Valentine requests, and relationship milestones. It features an evasive "No" button powered by GSAP spring physics, real-time 3D floating hearts with React Three Fiber, custom date & time slot scheduling, 5 gorgeous visual themes, 5 proposal templates, and a downloadable high-resolution keepsake date ticket pass!

---

## ✨ Features

- 🏃 **Playful Evasive "No" Button**: The "No" button dodges mouse hover and touch gestures using GSAP spring physics while the "Yes" button grows bigger and more enticing with each dodge attempt.
- 🎨 **5 Beautiful Theme Styles**:
  - **Midnight Amethyst**: Deep violet amethyst with rose gold and starry skies.
  - **Sunset Velvet**: Warm coral, peach amber and golden twilight glow.
  - **Lavender Dream**: Ethereal lilac, celestial violet and cyan sparkles.
  - **Royal Rose**: Classic rich ruby crimson, velvet blush and champagne gold.
  - **Neon Cyber Love**: Electric cyberpunk pink, vivid cyan and luminous violet.
- 💌 **5 Proposal Templates**:
  - **Romantic Date Night**: Classic charming date invitation.
  - **Valentine's Special**: Cupid-inspired sweet Valentine proposal.
  - **Prom Proposal**: High-school or college prom invitation with style.
  - **Be Mine**: Heartfelt proposal to make it official.
  - **Anniversary Special**: Commemorate milestones and anniversaries together.
- 🎛️ **Live Template & Style Switcher**: Floating unobtrusive pill to switch theme styles and proposal kinds in real time.
- 💎 **Interactive 3D Graphics & Particles**: Background 3D extruded hearts built with Three.js / React Three Fiber (`@react-three/fiber`, `@react-three/drei`) with floating heart particle animations and drifting celestial orbs.
- 📅 **Custom Romantic Date & Time Selector**:
  - **Date Picker**: Custom calendar grid with month navigation, past-date protection, and quick date presets (Tomorrow, This Friday, This Saturday).
  - **Time Slot Selector**: Dropdown selection with 30-minute intervals from 08:00 AM to 11:30 PM.
  - **Experience & Cuisine Grid**: Candlelight Dinner, Cozy Cafe & Bakery, Pizza & Movie Night, Rooftop Stargazing, Sweet Treat & Gelato, or Surprise Adventure.
- 🎟️ **Keepsake Date Pass**: High-resolution Instagram-portrait keepsake pass rendered via HTML5 Canvas matching the active theme's colors, with quote, calendar tear-stub, and countdown.
- 📆 **Add to Calendar**: Instant `.ics` calendar event generation with reminders.
- 💾 **Resilient Responses**: Server action inserts responses to PostgreSQL via Drizzle ORM, with offline/local fallback so user proposals are never blocked.
- 📱 **Fully Responsive & Accessible**: Supports touch gestures, mobile screens, `prefers-reduced-motion` fallbacks, and vector icons from `lucide-react`.

---

## 🛠️ Technology Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router & Turbopack)
- **Language**: TypeScript (`tsc --noEmit`)
- **Styling**: Tailwind CSS v4, Glassmorphism, CSS Theme Variables
- **Animations**: [GSAP](https://gsap.com/), [Three.js](https://threejs.org/), [React Three Fiber](https://r3f.docs.pmnd.rs/)
- **Database & ORM**: PostgreSQL with [Drizzle ORM](https://orm.drizzle.team/)
- **Keepsake Pass**: HTML5 High-Resolution Canvas Renderer (`lib/keepsake.ts`)
- **Icons**: [Lucide React](https://lucide.dev/)

---

## 🚀 Getting Started & Local Setup

### 1. Prerequisites

Make sure you have Node.js (v18.17+ or v20+) and `pnpm` (or `npm`) installed on your system.

### 2. Installation

```bash
git clone https://github.com/your-username/will-you.git
cd will-you
pnpm install
```

### 3. Environment Variables Setup (Optional)

Create a `.env` file in the root directory for PostgreSQL connection:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/will_you_db
```
*(If omitted, the app will run gracefully in local session mode without blocking users).*

### 4. Running the Development Server

Start the local development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the app!

---

## 📜 Available Scripts

| Script | Command | Description |
| :--- | :--- | :--- |
| `pnpm dev` | `next dev` | Starts dev server with Turbopack |
| `pnpm build` | `next build` | Builds production bundle |
| `pnpm start` | `next start` | Runs production server |
| `pnpm lint` | `eslint` | Runs ESLint code quality checks |
| `pnpm typecheck` | `tsc --noEmit` | Runs TypeScript type checking |
| `pnpm db:push` | `drizzle-kit push` | Syncs Drizzle schema with PostgreSQL |

---

## 📁 Directory Structure

```text
will-you/
├── app/
│   ├── actions.ts              # Resilient server actions for proposal submission
│   ├── globals.css             # Theme tokens, 5 visual style presets & glass utilities
│   ├── icon.svg                # Custom SVG app icon / favicon
│   ├── layout.tsx              # Root layout & Metadata configuration
│   └── page.tsx                # Invitation page entry
├── components/
│   ├── invite/
│   │   ├── AskScreen.tsx       # Evasive "No" button & proposal stage
│   │   ├── CelebrateScreen.tsx # Celebration VIP pass screen
│   │   ├── CelebrationScene.tsx# R3F 3D floating hearts
│   │   ├── DetailsScreen.tsx   # Date, time, and dining selector form
│   │   ├── FindMeScreen.tsx    # Interactive soul-merging intro canvas
│   │   ├── HeartConfetti.tsx   # Romantic particle confetti
│   │   ├── InviteFlow.tsx      # Main multi-step proposal state controller
│   │   ├── RomanticDatePicker.tsx # Custom calendar grid picker with presets
│   │   ├── TemplateSelector.tsx# Floating theme & proposal template switcher
│   │   └── TimeSelectDropdown.tsx # 30-minute interval time slot selector
│   ├── ui/                     # Reusable Base UI / Radix primitives
│   └── RomanticBackground.tsx  # Dynamic starfield, glowing orbs & rising hearts
├── db/
│   ├── index.ts                # Database connection setup
│   └── schema.ts               # Drizzle schema (responses)
├── lib/
│   ├── calendar.ts             # ICS calendar file generator
│   ├── download.ts             # Client-side blob downloader
│   ├── food-options.ts         # Dining/experience options & icons
│   ├── format.ts               # Date & time formatting utilities
│   ├── invite-config.ts        # Recipient name configuration
│   ├── keepsake.ts             # HTML5 canvas keepsake generator
│   ├── templates.ts            # 5 Proposal templates & 5 Theme style definitions
│   ├── types.ts                # TypeScript types & interfaces
│   └── utils.ts                # Helper utilities (cn, clsx, readCssRGB)
└── public/
    └── icon.svg                # Public fallback SVG favicon
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

Made with 💖 for unforgettable proposals.
