import type { Media, Section, Wedding, WeddingEvent } from "./wedding";
import { getTheme } from "./themes";

export const languages = {
  en: {
    name: "English",
    intro: "Together with our families",
    welcome: "Come celebrate with us",
    events: "Ceremonies",
    story: "Our story",
    rsvp: "RSVP",
    note: "We invite you to celebrate our wedding with us.",
  },
  hi: {
    name: "हिन्दी",
    intro: "सपरिवार सादर आमंत्रण",
    welcome: "हमारे विवाह में आपका स्वागत है",
    events: "विवाह समारोह",
    story: "हमारी कहानी",
    rsvp: "उपस्थिति",
    note: "हम आपको अपने विवाह समारोह में सादर आमंत्रित करते हैं।",
  },
  mr: {
    name: "मराठी",
    intro: "सस्नेह निमंत्रण",
    welcome: "आमच्या विवाह सोहळ्यात आपले स्वागत आहे",
    events: "विवाह सोहळा",
    story: "आमची गोष्ट",
    rsvp: "उपस्थिती",
    note: "आमच्या विवाह सोहळ्यास आपण सपरिवार उपस्थित राहावे, ही नम्र विनंती.",
  },
  gu: {
    name: "ગુજરાતી",
    intro: "સહર્ષ આમંત્રણ",
    welcome: "અમારા લગ્ન સમારોહમાં આપનું સ્વાગત છે",
    events: "લગ્ન સમારોહ",
    story: "અમારી વાત",
    rsvp: "હાજરી",
    note: "અમારા લગ્ન સમારોહમાં આપને સહર્ષ આમંત્રણ છે.",
  },
  pa: {
    name: "ਪੰਜਾਬੀ",
    intro: "ਵਿਆਹ ਦਾ ਸੱਦਾ",
    welcome: "ਸਾਡੇ ਵਿਆਹ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ",
    events: "ਵਿਆਹ ਦੇ ਸਮਾਗਮ",
    story: "ਸਾਡੀ ਕਹਾਣੀ",
    rsvp: "ਹਾਜ਼ਰੀ",
    note: "ਅਸੀਂ ਤੁਹਾਨੂੰ ਆਪਣੇ ਵਿਆਹ ਵਿੱਚ ਸੱਦਾ ਦਿੰਦੇ ਹਾਂ।",
  },
  ta: {
    name: "தமிழ்",
    intro: "திருமண அழைப்பிதழ்",
    welcome: "எங்கள் திருமணத்திற்கு உங்களை வரவேற்கிறோம்",
    events: "திருமண நிகழ்ச்சிகள்",
    story: "எங்கள் கதை",
    rsvp: "வருகை",
    note: "எங்கள் திருமண விழாவில் கலந்துகொள்ள உங்களை அன்புடன் அழைக்கிறோம்.",
  },
  te: {
    name: "తెలుగు",
    intro: "వివాహ ఆహ్వానం",
    welcome: "మా వివాహానికి స్వాగతం",
    events: "వివాహ కార్యక్రమాలు",
    story: "మా కథ",
    rsvp: "హాజరు",
    note: "మా వివాహ వేడుకకు మిమ్మల్ని సాదరంగా ఆహ్వానిస్తున్నాము.",
  },
  bn: {
    name: "বাংলা",
    intro: "বিবাহের আমন্ত্রণ",
    welcome: "আমাদের বিবাহে আপনাকে স্বাগত",
    events: "বিবাহ অনুষ্ঠান",
    story: "আমাদের গল্প",
    rsvp: "উপস্থিতি",
    note: "আমাদের বিবাহ অনুষ্ঠানে আপনাকে সাদর আমন্ত্রণ জানাই।",
  },
} as const;
export type Language = keyof typeof languages;
export const languageKeys = Object.keys(languages) as Language[];

export const modes = {
  engagement: {
    name: "Engagement",
    heading: "We’re engaged",
    note: "Our proposal and the date to save",
    sections: ["engagement", "story", "gallery", "couple", "contact"],
  },
  invitation: {
    name: "Invitation",
    heading: "Come celebrate with us",
    note: "The invitation, ceremonies and RSVPs",
    sections: [],
  },
  wedding: {
    name: "Wedding Day",
    heading: "The wedding day",
    note: "What’s happening and where to go",
    sections: ["events", "travel", "guestPhotos", "guestbook", "contact"],
  },
  memory: {
    name: "Memory",
    heading: "The moments we’ll keep",
    note: "The album, film and family blessings",
    sections: [
      "gallery",
      "film",
      "family",
      "guestbook",
      "thanks",
      "guestPhotos",
    ],
  },
  anniversary: {
    name: "Anniversary",
    heading: "Another year together",
    note: "New memories and the next anniversary",
    sections: ["story", "gallery", "engagement", "family", "thanks"],
  },
} satisfies Record<
  string,
  { name: string; heading: string; note: string; sections: Section[] }
>;
export type Mode = keyof typeof modes;
export const modeKeys = Object.keys(modes) as Mode[];
export const layoutSections: Section[] = [
  "couple",
  "family",
  "story",
  "gallery",
  "film",
  "engagement",
  "events",
  "travel",
  "rsvp",
  "guestbook",
  "guestPhotos",
  "contact",
  "thanks",
];
export const optionalBlocks = {
  note: "Personal note",
  quote: "A favourite quote",
  credit: "Credits",
} as const;
export type CustomBlock = {
  id: string;
  kind: keyof typeof optionalBlocks;
  title: string;
  text: string;
};
export type Design = {
  order?: string[];
  removed?: string[];
  blocks?: CustomBlock[];
  background?: string;
  palette?: string[];
  layout?: "theme" | "grid" | "mosaic" | "polaroid" | "strip";
  motion?: "theme" | "rise" | "slide" | "zoom" | "turn" | "none";
  cover?: string;
  monochrome?: boolean;
  captions?: Record<string, string>;
  languages?: Language[];
  primary?: Language;
  translations?: Partial<
    Record<Language, { message?: string; events?: Record<string, string> }>
  >;
};

export const designOrder = (wedding: Wedding) =>
  Array.from(
    new Set([
      ...(wedding.design?.order ?? []),
      ...(getTheme(wedding.theme).order ?? []),
      ...layoutSections,
      ...(wedding.design?.blocks ?? []).map((block) => block.id),
    ]),
  ).filter((key) => !wedding.design?.removed?.includes(key));
export const lifecycleKey = (slug: string) => "wedora:lifecycle:" + slug;
export type Journey = {
  mode: Mode;
  announcement: string;
  proposal: string;
  update: string;
  stream: string;
  anniversary: string;
  anniversaryMilestone?: string;
  anniversaryMedia?: Media[];
};
export const startJourney: Journey = {
  mode: "invitation",
  announcement: "",
  proposal: "",
  update: "",
  stream: "",
  anniversary: "",
};

export function nextAnniversary(date: string, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return "";
  const year = Math.max(now.getFullYear(), Number(date.slice(0, 4)) + 1);
  const candidate = year + date.slice(4);
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  return candidate >= today ? candidate : year + 1 + date.slice(4);
}
export const privacyKey = (slug: string) => "wedora:privacy:" + slug;
export type Privacy = {
  album: "public" | "private";
  downloads: boolean;
  uploads: boolean;
  simplified: boolean;
  largeText: boolean;
};
export const privacyDefault: Privacy = {
  album: "public",
  downloads: true,
  uploads: true,
  simplified: false,
  largeText: false,
};

export function upcomingEvents(
  events: WeddingEvent[],
  date: string,
  now = new Date(),
) {
  const india = new Date(now.valueOf() + 330 * 60000)
    .toISOString()
    .slice(0, 16);
  const sorted = [...events].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );
  const day = sorted.filter((event) => event.date === india.slice(0, 10));
  const current = day
    .filter((event) => event.date + "T" + event.time <= india)
    .at(-1);
  const next = sorted.find((event) => event.date + "T" + event.time > india);
  return {
    day: day.length ? day : sorted.filter((event) => event.date === date),
    current,
    next,
  };
}
