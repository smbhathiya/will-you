export type ProposalKind =
  "date" | "valentine" | "prom" | "be-mine" | "anniversary"

export interface ProposalTemplate {
  id: ProposalKind
  name: string
  icon: string
  badge: string
  defaultTitle: string
  subtitle: string
  celebrationTitle: string
  celebrateSubtitle: string
  stages: Array<{ title: string; subtitle: string }>
}

export type ThemeStyle = "midnight" | "sunset" | "lavender" | "rose" | "neon"

export interface ThemeConfig {
  id: ThemeStyle
  name: string
  description: string
  primaryColor: string
  accentColor: string
  bgDeep: string
  bgMid: string
  bgMid2: string
  pink: string
  pinkSoft: string
  gold: string
  lilac: string
  cream: string
  mutedText: string
}

export const THEME_STYLES: Record<ThemeStyle, ThemeConfig> = {
  midnight: {
    id: "midnight",
    name: "Midnight Amethyst",
    description: "Deep violet amethyst with rose gold and starry skies",
    primaryColor: "#ff4d8d",
    accentColor: "#ffcba4",
    bgDeep: "#14081a",
    bgMid: "#2a1031",
    bgMid2: "#3f1646",
    pink: "#ff4d8d",
    pinkSoft: "#ff9ec7",
    gold: "#ffcba4",
    lilac: "#c49bff",
    cream: "#fff5f9",
    mutedText: "#ecc9dc",
  },
  sunset: {
    id: "sunset",
    name: "Sunset Velvet",
    description: "Warm coral, peach amber and golden twilight glow",
    primaryColor: "#ff5e62",
    accentColor: "#ffd166",
    bgDeep: "#1a0b0e",
    bgMid: "#331219",
    bgMid2: "#4a1b24",
    pink: "#ff5e62",
    pinkSoft: "#ff9966",
    gold: "#ffd166",
    lilac: "#f4a261",
    cream: "#fff8f0",
    mutedText: "#ffd0bc",
  },
  lavender: {
    id: "lavender",
    name: "Lavender Dream",
    description: "Ethereal lilac, celestial violet and cyan sparkles",
    primaryColor: "#b388ff",
    accentColor: "#80d8ff",
    bgDeep: "#0e0d22",
    bgMid: "#1b193d",
    bgMid2: "#2d2a5e",
    pink: "#b388ff",
    pinkSoft: "#d1b3ff",
    gold: "#80d8ff",
    lilac: "#a78bfa",
    cream: "#f5f3ff",
    mutedText: "#c4b5fd",
  },
  rose: {
    id: "rose",
    name: "Royal Rose",
    description: "Classic rich ruby crimson, velvet blush and champagne",
    primaryColor: "#e63946",
    accentColor: "#f4e8c1",
    bgDeep: "#19050d",
    bgMid: "#330b1b",
    bgMid2: "#4d1029",
    pink: "#e63946",
    pinkSoft: "#ff758f",
    gold: "#f4e8c1",
    lilac: "#d94e6b",
    cream: "#fff0f3",
    mutedText: "#fbc3bc",
  },
  neon: {
    id: "neon",
    name: "Neon Cyber Love",
    description: "Electric cyberpunk pink, vivid cyan and luminous violet",
    primaryColor: "#ff007f",
    accentColor: "#00f0ff",
    bgDeep: "#090915",
    bgMid: "#171530",
    bgMid2: "#271e4d",
    pink: "#ff007f",
    pinkSoft: "#ff54b0",
    gold: "#00f0ff",
    lilac: "#b026ff",
    cream: "#f8f9fa",
    mutedText: "#d8b4fe",
  },
}

export const PROPOSAL_TEMPLATES: Record<ProposalKind, ProposalTemplate> = {
  date: {
    id: "date",
    name: "Romantic Date Night",
    icon: "Heart",
    badge: "A little question",
    defaultTitle: "Will you go on a date with me?",
    subtitle: "No pressure. Okay, maybe a little pressure.",
    celebrationTitle: "It's a date!",
    celebrateSubtitle: "I'll be there on time. Can't wait!",
    stages: [
      {
        title: "Will you go on a date with me?",
        subtitle: "No pressure. Okay, maybe a little pressure.",
      },
      {
        title: "Wait, let me ask again.",
        subtitle: "Are you sure about that?",
      },
      {
        title: "Let's try that one more time.",
        subtitle: "I promise it'll be worth it.",
      },
      {
        title: "Okay, but for real this time.",
        subtitle: 'The "no" button is getting shy.',
      },
      {
        title: "C'mon, one more chance?",
        subtitle: "It's dodging because it's nervous, not because I am.",
      },
      {
        title: "This is getting embarrassing for that button.",
        subtitle: "It's sweating.",
      },
      {
        title: 'The "yes" button is huge now.',
        subtitle: "Can you even miss it?",
      },
      {
        title: "Okay, last one. Just say yes already!",
        subtitle: 'The "no" button has officially given up.',
      },
    ],
  },
  valentine: {
    id: "valentine",
    name: "Valentine's Special",
    icon: "Gift",
    badge: "Valentine's Special",
    defaultTitle: "Will you be my Valentine?",
    subtitle: "Every heartbeat feels a little sweeter with you.",
    celebrationTitle: "You're my Valentine!",
    celebrateSubtitle: "Forever and always my favorite person.",
    stages: [
      {
        title: "Will you be my Valentine?",
        subtitle:
          "Roses are red, violets are blue, this button won't let you say no!",
      },
      {
        title: "Think about the chocolate!",
        subtitle: "You can't resist sweet treats and good times.",
      },
      {
        title: "Cupid definitely aimed at you.",
        subtitle: "Even Cupid thinks you should press yes.",
      },
      {
        title: "Are you really saying no to Cupid?",
        subtitle: "That's bad romantic karma!",
      },
      {
        title: "The button is running out of stamina.",
        subtitle: "Look how big the yes button is getting!",
      },
      {
        title: "Best Valentine ever guaranteed.",
        subtitle: "Promise to make it truly unforgettable.",
      },
      {
        title: "Almost there...",
        subtitle: "Surrender to the Valentine magic!",
      },
      {
        title: "Say yes to being my Valentine!",
        subtitle: "The stars have aligned for us.",
      },
    ],
  },
  prom: {
    id: "prom",
    name: "Prom Proposal",
    icon: "Sparkles",
    badge: "Prom Invite",
    defaultTitle: "Will you go to Prom with me?",
    subtitle: "Let's make memories that last a lifetime.",
    celebrationTitle: "We're going to Prom!",
    celebrateSubtitle: "Get ready to dance the night away in style.",
    stages: [
      {
        title: "Will you go to Prom with me?",
        subtitle: "The dance floor is waiting for us.",
      },
      {
        title: "I'll get the corsage ready!",
        subtitle: "And coordinate outfits perfectly.",
      },
      {
        title: "We'll take the best photos.",
        subtitle: "Our camera roll is going to be iconic.",
      },
      {
        title: "Don't leave me hanging at Prom!",
        subtitle: "Even the no button wants you to go.",
      },
      {
        title: "Slow dance guaranteed.",
        subtitle: "No awkward dancing, only fun vibes.",
      },
      {
        title: "The Prom royalty awaits!",
        subtitle: "Say yes before the DJ starts playing.",
      },
      {
        title: "Look at the giant Yes button!",
        subtitle: "It's destiny.",
      },
      {
        title: "Prom night together! Just click yes!",
        subtitle: "It's going to be legendary.",
      },
    ],
  },
  "be-mine": {
    id: "be-mine",
    name: "Be Mine Proposal",
    icon: "HeartHandshake",
    badge: "A Heartfelt Question",
    defaultTitle: "Will you be mine?",
    subtitle: "Life is simply brighter and happier with you.",
    celebrationTitle: "Official & Forever!",
    celebrateSubtitle: "The sweetest chapter starts right now.",
    stages: [
      {
        title: "Will you be mine?",
        subtitle: "You make every normal day feel extraordinary.",
      },
      {
        title: "Are you really hesitating?",
        subtitle: "I promise unlimited smiles and warm hugs.",
      },
      {
        title: "I've been wanting to ask for a while.",
        subtitle: "My heart is beating like crazy right now.",
      },
      {
        title: "Look how happy we are together.",
        subtitle: "You know we're a great team.",
      },
      {
        title: "Even this button agrees with us.",
        subtitle: "It's dodging so you make the right choice!",
      },
      {
        title: "Please don't tease me anymore!",
        subtitle: "Just make it official.",
      },
      {
        title: "The universe says YES.",
        subtitle: "Click the giant button right now!",
      },
      {
        title: "Be mine, officially and completely!",
        subtitle: "Best decision ever.",
      },
    ],
  },
  anniversary: {
    id: "anniversary",
    name: "Anniversary Special",
    icon: "CalendarHeart",
    badge: "Anniversary Edition",
    defaultTitle: "Will you celebrate our anniversary with me?",
    subtitle: "Another year of laughter, growth, and love.",
    celebrationTitle: "Happy Anniversary!",
    celebrateSubtitle: "Celebrating our story and every chapter ahead.",
    stages: [
      {
        title: "Will you celebrate our anniversary with me?",
        subtitle: "Another beautiful year with you.",
      },
      {
        title: "Remember our very first date?",
        subtitle: "I fell for you then and every day since.",
      },
      {
        title: "I have something wonderful planned.",
        subtitle: "A night dedicated purely to us.",
      },
      {
        title: "You can't skip our special night!",
        subtitle: "We deserve to celebrate our journey.",
      },
      {
        title: "Cheers to all the memories we've made.",
        subtitle: "And all the ones yet to come.",
      },
      {
        title: "Still falling for you every single day.",
        subtitle: "Look at that glowing Yes button.",
      },
      {
        title: "One more unforgettable celebration.",
        subtitle: "Just click Yes already, love!",
      },
      {
        title: "Here's to us, forever and always!",
        subtitle: "Let's lock in our anniversary evening.",
      },
    ],
  },
}
