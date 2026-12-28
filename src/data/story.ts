// ---------------------------------------------------------------------------
// THE SCROLL STORY — https://melo.thereflectivefootball.com
// One screen per beat. Text in [square brackets] is a placeholder that Melo
// still has to give us. Media under MAP is borrowed from Map of Melo for the
// mock-up; copy the files into /public before launch.
// ---------------------------------------------------------------------------

export const MAP = "https://map.thereflectivefootball.com";

export const chapters = [
  { id: "open", label: "Melo" },
  { id: "fan", label: "The fan" },
  { id: "writer", label: "The writer" },
  { id: "filmmaker", label: "The filmmaker" },
  { id: "builder", label: "The builder" },
  { id: "how", label: "How I work" },
  { id: "next", label: "Now and next" },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];

export type BuiltApp = {
  id: string;
  when: string;
  name: string;
  what: string;
  line: string;
  /** Trailer in Map of Melo's v/ folder, or a still in its img/ folder. */
  video?: string;
  still?: string;
  href?: string;
  note?: string;
  glow: string;
  accent: string;
};

// In the order they went online (Vercel project dates).
export const builtApps: BuiltApp[] = [
  {
    id: "library",
    when: "March 2026",
    name: "Library of OZ",
    what: "Books, films, paintings",
    line: "500 picks, with where to stream each one in the UAE.",
    video: "library",
    href: "https://culture.thereflectivefootball.com",
    glow: "#5a3820",
    accent: "#E2AE66",
  },
  {
    id: "trf",
    when: "July 2026",
    name: "The Reflective Football",
    what: "The fan-first network",
    line: "Films, quizzes, The Reflectives awards and the Guesser, in one home.",
    still: "t-hero.jpg",
    href: "https://thereflectivefootball.com",
    glow: "#1f3157",
    accent: "#FF7A7F",
  },
  {
    id: "unclemelo",
    when: "November 2026",
    name: "UncleMelo",
    what: "Offline music player",
    line: "Take your songs anywhere.",
    video: "unclemelo",
    href: "https://music.thereflectivefootball.com",
    glow: "#5c3218",
    accent: "#EE9358",
  },
  {
    id: "tapitap",
    when: "November 2026",
    name: "TapiTap",
    what: "Free quick games",
    line: "Made in Dubai. Tap play: no download, no sign-in.",
    video: "tapitap",
    href: "https://tapitap.app",
    glow: "#1d5640",
    accent: "#F0C25E",
  },
  {
    id: "slippedin",
    when: "December 2026",
    name: "SlippedIn",
    what: "Networking for professionals",
    line: "Meet someone in your field.",
    video: "slippedin",
    href: "https://slip.thereflectivefootball.com",
    glow: "#5a4474",
    accent: "#F2A0BC",
  },
  {
    id: "research",
    when: "December 2026",
    name: "TRF Research",
    what: "Football, properly measured",
    line: "Published fan studies, with the data behind them.",
    video: "research",
    href: "https://research.thereflectivefootball.com",
    glow: "#15366F",
    accent: "#87D8F7",
  },
  {
    id: "pulse",
    when: "December 2026",
    name: "TRF Pulse",
    what: "Football fan intelligence",
    line: "What fans are saying, league by league, every six hours.",
    video: "pulse",
    note: "Private app. Ask me for a look.",
    glow: "#1c3868",
    accent: "#FF7A7F",
  },
  {
    id: "map",
    when: "December 2026",
    name: "Map of Melo",
    what: "Everything I build, one swipe at a time",
    line: "An app store of my own, with trailers.",
    video: "street",
    href: "https://map.thereflectivefootball.com",
    glow: "#26365c",
    accent: "#FFC684",
  },
  {
    id: "reporters",
    when: "December 2026",
    name: "TRF Reporters",
    what: "The fans' own newspaper",
    line: "Start with the people who love it.",
    video: "reporters",
    href: "https://reporters.thereflectivefootball.com",
    glow: "#5a2a20",
    accent: "#FF7A7F",
  },
];

export const alsoBuilt = [
  "All In, the card game",
  "Maestro",
  "TPD Studio",
  "Questions for a Winner",
  "ScreenBuddy",
  "Call Sheet",
  "the thinker apps",
];

export const filmStills = [
  { src: "/films/arsenal.jpg", alt: "Arsenal fans watching a match in Dubai" },
  { src: "/films/manutd.jpg", alt: "Manchester United fans watching a match in Dubai" },
  { src: "/films/chelsea.jpg", alt: "Chelsea fans watching a match in Dubai" },
  { src: "/films/westham.jpg", alt: "West Ham fans watching a match in Dubai" },
  { src: "/films/spain.jpg", alt: "Spain fans watching a match in Dubai" },
  { src: "/films/villa-moment.jpg", alt: "Aston Villa fans celebrating in Dubai" },
];

export const posters = [
  ["his-wonderful-life", "His Wonderful Life", "Paradise bored him."],
  ["knowing-you", "Knowing You", "They watch themselves meet."],
  ["tiramisu", "Don't Touch My Tiramisu", "Whose dessert is it?"],
  ["on-balconies", "On Balconies", "Four stories. One weekend."],
  ["imam", "The Imam Who Knew Too Little", "He preached to a sleeping mosque."],
  ["piece-of-mind", "Piece of Mind", "Three dates. One tower. One night."],
] as const;

export const howIWork = [
  ["Films", "I direct, shoot and cut. Reels for reach, YouTube for depth."],
  ["Words", "Twenty years of football writing, now scripts and treatments."],
  ["Data", "Fan studies and daily fan-pulse reports, checked line by line."],
  ["AI", "I build with Claude and local models, and ship it myself."],
] as const;

export const nextUp = [
  ["You were there.", "An app for the moments that made us."],
  ["Your name has a root.", "The history of your name, Arabic names first."],
  ["The first film deserves a screen.", "A home for student films."],
] as const;

// ---------------------------------------------------------------------------
// THE SOUNDTRACK — plays through the whole scroll, one track after another.
// Order from Melo's Drive folder "instrumental", starting on On the Nature of
// Daylight. These are commercial recordings: no audio file is committed here
// (this repository is public). Set NEXT_PUBLIC_MUSIC_BASE to a private or
// licensed source to switch sound on; `file` is the name under that base.
// ---------------------------------------------------------------------------

export const MUSIC_BASE = process.env.NEXT_PUBLIC_MUSIC_BASE ?? "";

export const soundtrack = [
  // waiting for the file (over the Drive connector's size limit):
  // { title: "On the Nature of Daylight", by: "Max Richter", file: "on-the-nature-of-daylight.mp3" },
  { title: "The Departure", by: "Max Richter", file: "the-departure.mp3" },
  { title: "Comptine d'un autre été", by: "Yann Tiersen", file: "comptine-d-un-autre-ete.mp3" },
  // waiting for the file (over the Drive connector's size limit):
  // { title: "Experience", by: "Ludovico Einaudi", file: "experience.mp3" },
  { title: "Ala", by: "Joep Beving", file: "ala.mp3" },
  { title: "Cornfield Chase", by: "Hans Zimmer", file: "cornfield-chase.mp3" },
  { title: "Departure (Home)", by: "Max Richter", file: "departure-home.mp3" },
  { title: "Nocturne in E flat, Op. 9 No. 2", by: "Chopin", file: "nocturne-in-e-flat.mp3" },
  { title: "Evenstar", by: "Howard Shore", file: "evenstar.mp3" },
  { title: "Pavane", by: "Fauré, Lang Lang", file: "pavane.mp3" },
];
