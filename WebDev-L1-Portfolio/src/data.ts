// All content comes from Dhruv's resume and public GitHub repos. Nothing here is invented.

export const me = {
  name: 'Dhruv Tripathi',
  first: 'DHRUV',
  email: 'tripathidhruv2704@gmail.com',
  github: 'https://github.com/tripathidhruv',
  linkedin: 'https://www.linkedin.com/in/dhruv-tripathi-91a07a36a/',
  resume: '/Dhruv-Tripathi-Resume.pdf',
  location: 'Nashik, India',
  hero: 'Software developer building web, mobile & AI applications, end to end: design, code, deploy.',
  about:
    'Software intern at Fivetrees Technologies and B.Tech IT student at K K Wagh Institute, Nashik. I build with React, Next.js, Flutter and Firebase, and have shipped 10+ projects from design to deployment.',
  contact: "Got a project, an internship or a hackathon team in mind? Let's build it.",
}

export type Shot = { src: string; w: number; h: number; name: string; kind: string; href?: string }

const shot = (file: string, name: string, kind: string, href?: string, h = 900): Shot => ({
  src: `/img/${file}.webp`, w: 1440, h, name, kind, href,
})

const live = {
  agentmart: 'https://agent-mart-five.vercel.app',
  vigil: 'https://vigil-three-kohl.vercel.app',
  anveshak: 'https://anveshak-five.vercel.app',
  tether: 'https://tether-henna.vercel.app',
  ayur: 'https://ayur-livid.vercel.app',
  kaizen: 'https://kaizensih.abrdns.com/',
}

export const marquee: [Shot[], Shot[]] = [
  [
    shot('agentmart-1', 'AgentMart', 'AI agent marketplace', live.agentmart),
    shot('anveshak-1', 'Anveshak', 'Crypto fraud trace console', live.anveshak),
    shot('tether-1', 'Tether', 'AI agent security', live.tether),
    shot('mindsense-1', 'MindSense AI', 'Mental wellness platform', 'https://github.com/tripathidhruv/mindsenseh', 736),
    shot('vigil-1', 'Vigil', 'Hotel crisis command', live.vigil),
    shot('ayur-1', 'AyurSetu', 'Clinical trials dashboard', live.ayur),
  ],
  [
    shot('mafia-1', 'Mafia.GG', 'Multiplayer social deduction', undefined, 1152),
    shot('anveshak-2', 'Anveshak', 'Command center', live.anveshak),
    shot('invenpro-1', 'InVenPro', 'Inventory management', 'https://github.com/tripathidhruv/InVenPro', 653),
    shot('tether-2', 'Tether', 'Agent chains', live.tether),
    shot('kaizen-1', 'Kaizen', 'Cyber cell console', live.kaizen),
    shot('agentmart-2', 'AgentMart', 'Marketplace', live.agentmart),
  ],
]

export const skills = [
  { title: 'Web Development', text: 'React, Next.js, TypeScript, GSAP, Three.js', img: '/img/t-web.webp' },
  { title: 'Mobile Apps', text: 'Flutter, Dart, Kotlin, Java, Android Studio', img: '/img/t-mobile.webp' },
  { title: 'AI Applications', text: 'Groq LLM, OpenCV, FastAPI, Python', img: '/img/t-ai.webp' },
  { title: 'Backend & Data', text: 'Firebase, REST APIs, MySQL, MongoDB, Power BI', img: '/img/t-data.webp' },
  { title: 'UI Design', text: 'Figma, Framer, Canva', img: '/img/t-design.webp' },
]

export const tech = ['React', 'Next.js', 'TypeScript', 'Flutter', 'Firebase', 'FastAPI', 'Three.js', 'GSAP', 'Python', 'Figma']

export type Tile = { img: string; pos?: string; fit?: 'contain' } | { big: string; small: string }

export type Project = {
  title: string
  tag: string
  stack: string[]
  link?: { label: string; href: string }
  note?: string
  tiles: [Tile, Tile, Tile]
}

export const projects: Project[] = [
  {
    title: 'AgentMart',
    tag: 'AI Agent Marketplace · PCU iDeathon 3.0',
    stack: ['Next.js', 'TypeScript', 'GSAP', 'Three.js'],
    link: { label: 'See Live', href: live.agentmart },
    tiles: [{ img: '/img/agentmart-1.webp' }, { img: '/img/agentmart-2.webp', pos: 'top' }, { img: '/img/agentmart-3.webp', pos: 'left top' }],
  },
  {
    title: 'Vigil',
    tag: 'Hotel Crisis Command · Google Solution Challenge 2026',
    stack: ['Flutter', 'Firebase', 'Gemini AI'],
    link: { label: 'See Live', href: live.vigil },
    tiles: [{ img: '/img/vigil-1.webp' }, { img: '/img/vigil-2.webp' }, { big: '50+', small: 'Guest alert languages' }],
  },
  {
    title: 'Anveshak',
    tag: 'Crypto Fraud Trace Console · Smart India Hackathon 2026',
    stack: ['React', 'FastAPI', 'Tailwind', 'Motion'],
    link: { label: 'See Live', href: live.anveshak },
    tiles: [{ img: '/img/anveshak-1.webp', pos: 'left top' }, { img: '/img/anveshak-2.webp', pos: 'right top' }, { big: '3', small: 'Chains traced: TRON, Ethereum, Bitcoin' }],
  },
  {
    title: 'MindSense AI',
    tag: 'AI Mental Wellness Platform',
    stack: ['React', 'FastAPI', 'Groq LLM', 'OpenCV'],
    link: { label: 'See Code', href: 'https://github.com/tripathidhruv/mindsenseh' },
    tiles: [{ img: '/img/mindsense-1.webp', pos: '18% center' }, { big: 'Voice', small: 'Speech in, speech out chat' }, { big: 'Face', small: 'Real-time emotion detection' }],
  },
  {
    title: 'GoCampus',
    tag: 'Real-Time College Bus Tracking · Diploma Final-Year Project',
    stack: ['Flutter', 'Firebase', 'Google Maps'],
    note: 'Diploma Project',
    tiles: [{ img: '/img/gocampus-1.webp', fit: 'contain' }, { big: 'Live', small: 'Bus locations on the map' }, { big: '3', small: 'Dashboards: student, driver, admin' }],
  },
  {
    title: 'Mafia.GG',
    tag: 'Multiplayer Social Deduction Game',
    stack: ['React', 'Firebase', 'Zustand'],
    note: 'Multiplayer Game',
    tiles: [{ img: '/img/mafia-1.webp', pos: 'center 30%' }, { big: 'Sync', small: 'Voting synced across all players' }, { big: 'Rooms', small: 'Room state synced for every player' }],
  },
]

export const stats = [
  { to: 10, suffix: '+', label: 'Projects shipped end to end' },
  { to: 3, suffix: '+', label: 'Top 5 hackathon finishes' },
  { to: 4.8, suffix: '/5', decimals: 1, label: 'Freelance client rating' },
]

export const journey = [
  { when: 'May 2026 · Now', role: 'Software Intern', org: 'Fivetrees Technologies', text: '' },
  { when: '2025 · 2026', role: 'Hackathon & Ideathon Finalist', org: 'Inter-college events', text: 'Top 5 finalist in 3+ hackathons and ideathons, including PCU iDeathon 3.0.' },
  { when: '2024', role: 'Freelance Project Developer', org: 'Self-employed, remote', text: 'Delivered 10+ academic projects, Android apps and websites: design, code, docs and support.' },
  { when: '2025 · Now', role: 'B.Tech, Information Technology', org: 'K K Wagh Institute, Nashik', text: '' },
  { when: '2022 · 2025', role: 'Diploma, Computer Engineering', org: 'Loknete Gopalraoji Gulve Polytechnic, Nashik', text: '' },
]
