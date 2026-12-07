import type { Design } from "./experience";
import type { PlanId } from "./plans";
import { imagePath } from "./themes";

export const sections = {
  envelope: "Opening envelope",
  countdown: "Countdown",
  couple: "Couple profiles",
  family: "Families",
  story: "Love story",
  gallery: "Photo gallery",
  film: "Pre-wedding film",
  engagement: "Engagement",
  events: "Wedding events",
  travel: "Travel and stays",
  rsvp: "RSVP",
  guestbook: "Guestbook",
  guestPhotos: "Guest photo uploads",
  contact: "Contact and sharing",
  thanks: "Thank-you",
};
export type Section = keyof typeof sections;
export type WeddingEvent = {
  id: string;
  name: string;
  date: string;
  time: string;
  venue: string;
  dress: string;
  detail: string;
};
export type Story = { id: string; date: string; title: string; text: string };
export type Media = {
  id: string;
  name: string;
  type: "image" | "video";
  src: string;
};
export type Person = { name: string; bio: string; family: string };
export type Wedding = {
  theme: string;
  bride: Person;
  groom: Person;
  date: string;
  city: string;
  message: string;
  events: WeddingEvent[];
  story: Story[];
  media: Media[];
  accent: string;
  font: "theme" | "serif" | "modern" | "classic";
  music: "none" | "nocturne";
  visible: Record<Section, boolean>;
  plan: PlanId;
  contact: string;
  travel: string;
  stay: string;
  hashtag: string;
  design?: Design;
};
export type Guest = {
  id: string;
  name: string;
  email: string;
  status: "Confirmed" | "Declined" | "Awaiting";
  party: number;
  invited?: number;
  events: string[];
  note?: string;
  group?: string;
  side?: "Bride" | "Groom" | "Both";
  access?: string[];
  token?: string;
  greeting?: string;
  meal?: string;
  accommodation?: string;
  travel?: string;
  opens?: number;
};
export type Wish = { id: string; name: string; message: string };
export type GuestPhoto = {
  id: string;
  name: string;
  src: string;
  category?: string;
  event?: string;
  approval?: "pending" | "approved" | "hidden";
  size?: number;
};
export type Publication = {
  slug: string;
  date: string;
  wedding: Wedding;
  extras: string[];
  total: number;
  order: string;
};
export const draftKey = "wedora:draft";
export const publicationKey = "wedora:publication";
export const builderSteps = [
  "Theme",
  "The couple",
  "Date & family",
  "Ceremonies",
  "Your story",
  "Media",
  "Customise",
  "Package",
  "Preview",
  "Publish",
];

const sampleEvents: WeddingEvent[] = [
  {
    id: "haldi",
    name: "Haldi",
    date: "2027-02-13",
    time: "10:30",
    venue: "The Lawn, Jagmandir Island Palace, Udaipur",
    dress: "Marigold & sunshine",
    detail: "A morning of laughter, turmeric and blessings by the water.",
  },
  {
    id: "mehendi",
    name: "Mehendi",
    date: "2027-02-13",
    time: "15:00",
    venue: "Garden Courtyard, Jagmandir Island Palace, Udaipur",
    dress: "Garden festive",
    detail: "Henna, chai and an afternoon under the marigolds.",
  },
  {
    id: "sangeet",
    name: "Sangeet",
    date: "2027-02-13",
    time: "19:30",
    venue: "The Terrace, Jagmandir Island Palace, Udaipur",
    dress: "Cocktail sparkle",
    detail: "Prepare your best moves for a night of music and dancing.",
  },
  {
    id: "wedding",
    name: "Wedding",
    date: "2027-02-14",
    time: "17:00",
    venue: "Jagmandir Island Palace, Udaipur",
    dress: "Traditional Indian",
    detail: "Join us as we take our vows at golden hour.",
  },
  {
    id: "reception",
    name: "Reception",
    date: "2027-02-14",
    time: "20:00",
    venue: "Zenana Mahal, City Palace, Udaipur",
    dress: "Black tie or festive formal",
    detail: "Dinner, toasts and one last dance under the stars.",
  },
];
const visibility = Object.fromEntries(
  Object.keys(sections).map((key) => [key, true]),
) as Record<Section, boolean>;

export const demoWedding: Wedding = {
  theme: "royal-indian",
  bride: {
    name: "Ananya Mehta",
    bio: "An architect, an avid reader and the unofficial planner of every family holiday. Ananya never says no to a long walk or a second cup of chai.",
    family: "Daughter of Kavita and Rakesh Mehta",
  },
  groom: {
    name: "Aarav Kapoor",
    bio: "A photographer with a soft spot for old Hindi records, Sunday breakfasts and getting pleasantly lost in new cities.",
    family: "Son of Nandini and Vikram Kapoor",
  },
  date: "2027-02-14",
  city: "Udaipur, Rajasthan",
  message:
    "It began with one cup of chai and a conversation neither of us wanted to end. Now, with the blessings of our families, we would love for you to join us as we begin our next chapter together.",
  events: sampleEvents,
  story: [
    {
      id: "first",
      date: "Nov 2019",
      title: "The first cup of chai",
      text: "We met in a tiny Mumbai café during the last burst of monsoon rain. One cup became two, and we talked until the lights went out.",
    },
    {
      id: "road",
      date: "Jan 2022",
      title: "The road to Udaipur",
      text: "Our first road trip together ended on the banks of Lake Pichola. We promised ourselves we would find a reason to come back.",
    },
    {
      id: "yes",
      date: "Dec 2025",
      title: "The easiest yes",
      text: "On a quiet morning by the lake, with both our families waiting just around the corner, Aarav asked. Ananya said yes before he finished the question.",
    },
  ],
  media: [
    ...[
      "celebration",
      "minimal",
      "engagement",
      "details",
      "venue",
      "traditional",
    ].map((key) => ({
      id: key,
      name: {
        celebration: "Celebrating together",
        minimal: "A quiet moment outdoors",
        engagement: "An evening portrait",
        details: "Wedding stationery and table details",
        venue: "Sunset at Lake Pichola",
        traditional: "A traditional wedding portrait",
      }[key]!,
      type: "image" as const,
      src: imagePath(key),
    })),
    {
      id: "demo-film",
      name: "A short pre-wedding photo film",
      type: "video",
      src: "/assets/pre-wedding.mp4",
    },
  ],
  accent: "",
  font: "theme",
  music: "nocturne",
  visible: visibility,
  plan: "signature",
  contact: "aarav.ananya@example.com",
  travel:
    "Fly into Maharana Pratap Airport (UDR). Allow about 45 minutes to reach the City Palace jetty. A boat shuttle departs from the jetty before the events.",
  stay: "Look for accommodation near Lal Ghat or the City Palace for the easiest access to the boat shuttle. We recommend arriving on 12 February.",
  hashtag: "#AaravAndAnanya",
};

export function newWedding(theme = "royal-indian"): Wedding {
  return {
    ...demoWedding,
    theme,
    bride: { name: "", bio: "", family: "" },
    groom: { name: "", bio: "", family: "" },
    date: "",
    city: "",
    message: "",
    events: [],
    story: [],
    media: [],
    contact: "",
    travel: "",
    stay: "",
    hashtag: "",
    music: "none",
    visible: { ...visibility, guestPhotos: false },
  };
}

export const mockGuests: Guest[] = [
  {
    id: "g1",
    name: "Mira Shah",
    email: "mira@example.com",
    status: "Confirmed",
    party: 2,
    events: ["haldi", "wedding", "reception"],
  },
  {
    id: "g2",
    name: "Rohan Kapoor",
    email: "rohan@example.com",
    status: "Confirmed",
    party: 3,
    events: ["haldi", "mehendi", "sangeet", "wedding", "reception"],
  },
  {
    id: "g3",
    name: "Leena Desai",
    email: "leena@example.com",
    status: "Awaiting",
    party: 2,
    events: [],
  },
  {
    id: "g4",
    name: "Dev Malhotra",
    email: "dev@example.com",
    status: "Declined",
    party: 1,
    events: [],
  },
  {
    id: "g5",
    name: "Priya Iyer",
    email: "priya@example.com",
    status: "Confirmed",
    party: 2,
    events: ["sangeet", "wedding"],
  },
  {
    id: "g6",
    name: "Kabir Sethi",
    email: "kabir@example.com",
    status: "Awaiting",
    party: 1,
    events: [],
  },
  {
    id: "g7",
    name: "Ishita Rao",
    email: "ishita@example.com",
    status: "Confirmed",
    party: 1,
    events: ["mehendi", "sangeet", "wedding", "reception"],
  },
  {
    id: "g8",
    name: "Neel Bhatia",
    email: "neel@example.com",
    status: "Awaiting",
    party: 2,
    events: [],
  },
];
export const mockWishes: Wish[] = [
  {
    id: "w1",
    name: "Mira & Nikhil",
    message:
      "Here’s to slow Sundays, good chai and a lifetime of taking the scenic route together.",
  },
  {
    id: "w2",
    name: "Rohan",
    message:
      "From school uniforms to sherwanis. So happy to be there for this chapter, bhai.",
  },
];
export const firstName = (name: string, fallback: string) =>
  name.trim().split(/\s+/)[0] || fallback;
export const coupleNames = (w: Wedding) =>
  firstName(w.groom.name, "Aarav") + " & " + firstName(w.bride.name, "Ananya");
export const dateLabel = (date: string, long = true) =>
  date
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: long ? "long" : "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(date + "T00:00:00Z"))
    : "Choose your wedding date";
export const timeLabel = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return time
    ? (hours % 12 || 12) +
        ":" +
        String(minutes).padStart(2, "0") +
        (hours < 12 ? " AM" : " PM")
    : "";
};
export const slugFor = (w: Wedding) => {
  const name = (
    firstName(w.groom.name, "wedding") +
    "-and-" +
    firstName(w.bride.name, "guest")
  )
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return name && name !== "and" ? name : "our-wedding";
};
export const guestStoreKey = (slug: string) => "wedora:guests:" + slug;
export const wishStoreKey = (slug: string) => "wedora:wishes:" + slug;
export const photoStoreKey = (slug: string) => "wedora:photos:" + slug;
export const id = () =>
  globalThis.crypto.randomUUID?.() ??
  Date.now().toString(36) + Math.random().toString(36).slice(2);
export const emptyGuests: Guest[] = [];
export const emptyWishes: Wish[] = [];
export const emptyPhotos: GuestPhoto[] = [];
