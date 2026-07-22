# 💖 Will You... | Interactive Date & Valentine Proposal Web App (v1.0.0)

**Will You...** is an interactive, playful, and ultra-romantic web application designed for unforgettable date proposals, prom invites, and Valentine requests. It features an evasive "No" button powered by GSAP spring physics, real-time 3D floating hearts with React Three Fiber, a custom date & time slot planner, 4 instant theme color palettes, and a downloadable keepsake PDF date ticket pass!

---

## ✨ Features

- 🏃 **Playful Evasive "No" Button**: The "No" button dodges mouse hover and touch gestures using GSAP spring physics while the "Yes" button grows bigger and more enticing with each dodge attempt.
- 🎨 **Multi-Theme Design System**: Switch instantly between 4 curated romantic themes with live `localStorage` persistence:
  - 🌹 **Velvet Rose** (Deep Crimson & Champagne Gold)
  - 🌸 **Sweet Blush** (Soft Rose Pink & Warm Yellow)
  - 🔮 **Midnight Romance** (Deep Purple & Neon Gold)
  - 🥂 **Champagne Glow** (Rich Amber & Warm Cream)
- 💎 **Interactive 3D Graphics & Petals**: Background 3D extruded hearts built with Three.js / React Three Fiber (`@react-three/fiber`, `@react-three/drei`) with pointer parallax movement and floating heart particle animations (`FloatingPetals`).
- 📅 **Custom Romantic Date & Time Selector**:
  - **Date Picker**: Custom calendar grid with month navigation and past-date protection.
  - **Time Slot Selector**: Dropdown selection with 30-minute intervals from 08:00 AM to 11:30 PM (no manual typing required).
  - **Food & Cuisine Grid**: Choice of Burger, Pizza, Sushi, Pasta, Ice Cream, or Surprise Me.
- 🎟️ **Keepsake PDF Date Ticket**: Generates a printable A6 VIP Date Reservation Pass using `@react-pdf/renderer` for saving as a memory.
- 💾 **Persistent Response Memory**: Visiting an already-submitted invitation link (`/invite/[slug]`) automatically retrieves response details from PostgreSQL via Drizzle ORM (with `localStorage` fallback) and displays the celebration pass directly.
- 📱 **Fully Responsive & Accessible**: Supports touch gestures, `prefers-reduced-motion` fallbacks, and vector icons from `lucide-react`.

---

## 🛠️ Technology Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router & Turbopack)
- **Language**: TypeScript (`tsc --noEmit`)
- **Styling**: Tailwind CSS v4, Glassmorphism, CSS Theme Variables
- **Animations**: [GSAP](https://gsap.com/), [Three.js](https://threejs.org/), [React Three Fiber](https://r3f.docs.pmnd.rs/)
- **Database & ORM**: PostgreSQL with [Drizzle ORM](https://orm.drizzle.team/)
- **PDF Generation**: [`@react-pdf/renderer`](https://react-pdf.org/)
- **Icons**: [Lucide React](https://lucide.dev/)

---

## 🚀 Getting Started & Local Setup

### 1. Prerequisites

Make sure you have Node.js (v18.17+ or v20+) and `pnpm` (or `npm`) installed on your system.

### 2. Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/your-username/will-you.git
cd will-you
pnpm install
```

### 3. Environment Variables Setup

Create a `.env` file in the root directory:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/will_you_db
```

### 4. Database Setup (Drizzle ORM)

Push the database schema to your PostgreSQL database:

```bash
pnpm db:push
# or: npx drizzle-kit push
```

### 5. Running the Development Server

Start the local development server:

```bash
pnpm dev
# or: npm run dev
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
│   ├── actions.ts              # Server action for generating invite links
│   ├── globals.css             # Multi-theme design tokens & custom keyframes
│   ├── icon.svg                # Custom SVG app icon / favicon
│   ├── layout.tsx              # Root layout & Metadata configuration
│   ├── page.tsx                # Landing page & proposal generator builder
│   └── invite/[slug]/
│       ├── actions.ts          # Response submission server actions
│       └── page.tsx            # Recipient invitation view page
├── components/
│   ├── 3d/
│   │   ├── Background3DCanvas.tsx
│   │   └── Romantic3DScene.tsx # R3F extruded 3D floating hearts
│   ├── animations/
│   │   └── FloatingPetals.tsx  # Floating heart particle animation
│   ├── invite/
│   │   ├── AskScreen.tsx       # Evasive "No" button & proposal stage
│   │   ├── CelebrateScreen.tsx # Celebration VIP pass screen
│   │   ├── DatePDF.tsx         # Printable PDF Date Pass document
│   │   ├── DetailsScreen.tsx   # Date, time, and food selector form
│   │   ├── InviteFlow.tsx      # Main multi-step proposal state controller
│   │   ├── RomanticDatePicker.tsx # Custom calendar grid picker
│   │   └── TimeSelectDropdown.tsx # 30-minute interval time slot selector
│   └── ThemeSelector.tsx       # Instant theme selector widget
├── db/
│   ├── index.ts                # Database connection setup
│   └── schema.ts               # Drizzle schema (invites, responses)
├── lib/
│   ├── food-options.ts         # Cuisine options & Lucide icon mappings
│   ├── types.ts                # TypeScript types & interfaces
│   └── utils.ts                # Helper utilities (cn, clsx)
└── public/
    └── icon.svg                # Public fallback SVG favicon
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

Made with 💖 for unforgettable date proposals.
