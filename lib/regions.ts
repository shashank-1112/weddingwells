import { getTheme, imagePath } from "./themes";
import { demoWedding, type Wedding } from "./wedding";
import { languages } from "./experience";

export const regionalCeremonies: Record<
  string,
  { name: string; local?: string; detail: string }[]
> = {
  Maharashtrian: [
    {
      name: "Sakharpuda",
      local: "साखरपुडा",
      detail: "The families celebrate the engagement and exchange sweets.",
    },
    {
      name: "Halad",
      local: "हळद",
      detail: "Family members apply turmeric and offer their blessings.",
    },
    {
      name: "Mangalashtak & Antarpat",
      local: "मंगलाष्टक आणि अंतरपाट",
      detail:
        "During the wedding, verses are sung and the ceremonial cloth between the couple is lowered.",
    },
  ],
  Gujarati: [
    {
      name: "Garba",
      local: "ગરબા",
      detail: "Friends and family gather for an evening of circular dance.",
    },
    {
      name: "Pithi",
      local: "પીઠી",
      detail: "Loved ones apply turmeric paste before the ceremony.",
    },
    {
      name: "Wedding Pheras",
      local: "લગ્ન ફેરા",
      detail: "The couple walks around the sacred fire.",
    },
  ],
  Punjabi: [
    {
      name: "Mehndi",
      local: "ਮਹਿੰਦੀ",
      detail: "Henna and music bring relatives and friends together.",
    },
    {
      name: "Jaggo",
      local: "ਜਾਗੋ",
      detail:
        "Family and friends gather for an evening of song and celebration.",
    },
    {
      name: "Anand Karaj",
      local: "ਅਨੰਦ ਕਾਰਜ",
      detail: "The Sikh wedding ceremony centres on four Laavan hymns.",
    },
  ],
  "South Indian": [
    {
      name: "Oonjal",
      local: "ஊஞ்சல்",
      detail:
        "In this Tamil wedding, elders bless the couple on a decorated swing.",
    },
    {
      name: "Muhurtham",
      local: "முகூர்த்தம்",
      detail:
        "The wedding rituals take place at the auspicious time chosen by the families.",
    },
    {
      name: "Wedding lunch",
      local: "திருமண விருந்து",
      detail: "Join our families for a celebratory meal after the ceremony.",
    },
  ],
  Bengali: [
    {
      name: "Gaye Holud",
      local: "গায়ে হলুদ",
      detail: "The families gather for the turmeric ceremony.",
    },
    {
      name: "Shubho Drishti",
      local: "শুভদৃষ্টি",
      detail: "The couple share their first ceremonial glance.",
    },
    {
      name: "Bou Bhaat",
      local: "বৌভাত",
      detail:
        "The celebrations continue with a reception hosted by the groom’s family.",
    },
  ],
  Rajasthani: [
    {
      name: "Mehendi",
      local: "मेहंदी",
      detail: "Henna and folk music in the courtyard.",
    },
    {
      name: "Baraat",
      local: "बारात",
      detail: "Welcome the wedding procession at the palace gate.",
    },
    {
      name: "Pheras",
      local: "फेरे",
      detail: "The couple takes their wedding rounds around the sacred fire.",
    },
  ],
  Muslim: [
    { name: "Mehndi", detail: "A family celebration with henna and music." },
    {
      name: "Nikah",
      detail:
        "The couple enters into their marriage contract in the presence of witnesses.",
    },
    {
      name: "Walima",
      detail: "The families invite guests to a celebratory reception meal.",
    },
  ],
  Christian: [
    {
      name: "Wedding service",
      detail: "Join us for readings, prayers, vows and the exchange of rings.",
    },
    {
      name: "Family photographs",
      detail: "Meet outside the chapel after the wedding service.",
    },
    {
      name: "Reception",
      detail: "Stay for dinner, toasts and the first dance.",
    },
  ],
};

export function suggestedEvents(themeId: string, date: string, venue: string) {
  const region = getTheme(themeId).region;
  const options = (region && regionalCeremonies[region]) || [];
  return options.map((event, index) => ({
    id: "ritual-" + index,
    name: event.name,
    date,
    venue,
    time: ["10:00", "13:00", "18:00"][index],
    dress: "Festive attire",
    detail: event.detail,
  }));
}

export function experienceDemo(themeId: string): Wedding {
  const theme = getTheme(themeId);
  const language = theme.language ?? "en";
  const featured =
    themeId === "wedding-editorial" ||
    themeId === "cinematic-luxury" ||
    themeId === "maharashtrian-traditional";
  const isEditorial = themeId === "wedding-editorial";
  const isMarathi = themeId === "maharashtrian-traditional";
  const date = isEditorial
    ? "2027-03-21"
    : isMarathi
      ? "2027-02-20"
      : demoWedding.date;
  const city = isMarathi
    ? "Pune, Maharashtra"
    : isEditorial
      ? "Mumbai, Maharashtra"
      : demoWedding.city;
  const events = theme.region
    ? suggestedEvents(themeId, date, city)
    : demoWedding.events;
  const photos = isEditorial
    ? ["minimal", "details", "engagement", "bride", "groom", "petals"]
    : isMarathi
      ? ["marathi", "details", "petals", "traditional"]
      : themeId === "cinematic-luxury"
        ? ["cinematic", "engagement", "venue", "hero"]
        : theme.region
          ? [theme.image, "details", "petals"]
          : null;
  const media = photos
    ? [
        ...photos.map((photo, index) => ({
          id: photo,
          type: "image" as const,
          src: imagePath(photo),
          name: [
            "The promise",
            "The details we chose",
            "An afternoon together",
            "The people who came",
            "A moment to remember",
            "After the ceremony",
          ][index],
        })),
        ...demoWedding.media.filter((item) => item.type === "video"),
      ]
    : demoWedding.media;
  const translated = theme.region
    ? Object.fromEntries(
        regionalCeremonies[theme.region]
          .filter((event) => event.local)
          .map((event) => [
            "ritual-" + regionalCeremonies[theme.region!].indexOf(event),
            event.local!,
          ]),
      )
    : {};
  return {
    ...demoWedding,
    theme: themeId,
    media,
    events,
    date,
    city,
    bride: {
      ...demoWedding.bride,
      name: isMarathi
        ? "Mrunal Deshmukh"
        : isEditorial
          ? "Ira Shah"
          : demoWedding.bride.name,
      family: isMarathi
        ? "Daughter of Meenal and Shrikant Deshmukh"
        : isEditorial
          ? "Daughter of Anjali and Harish Shah"
          : demoWedding.bride.family,
    },
    groom: {
      ...demoWedding.groom,
      name: isMarathi
        ? "Aditya Kulkarni"
        : isEditorial
          ? "Kabir Rao"
          : demoWedding.groom.name,
      family: isMarathi
        ? "Son of Shobha and Anil Kulkarni"
        : isEditorial
          ? "Son of Leela and Prakash Rao"
          : demoWedding.groom.family,
    },
    message: isMarathi
      ? "Some of our favourite days began around a family table. On this one, we’d love for you to be at ours."
      : isEditorial
        ? "We kept a record of our first year together in train tickets, café receipts and unfinished letters. This is the next edition."
        : demoWedding.message,
    story: isEditorial
      ? [
          {
            id: "interview",
            date: "The interview",
            title: "What do you remember about the first day?",
            text: "Ira: He had circled three bookshops on a paper map. Kabir: She suggested a fourth and it was already her favourite.",
          },
          {
            id: "essay",
            date: "The essay",
            title: "A city, seen twice",
            text: "Our Mumbai became a collection of second visits. The same bookshop, the same ferry and a different conversation every time.",
          },
          {
            id: "promise",
            date: "The portrait",
            title: "The photograph we kept",
            text: "There is one frame from our engagement that we keep returning to. Both of us are laughing, looking slightly away from the camera.",
          },
        ]
      : demoWedding.story,
    visible: { ...demoWedding.visible, envelope: !(featured && !isMarathi) },
    design: {
      cover: photos?.[0],
      languages:
        themeId === "south-indian-traditional"
          ? ["en", "ta", "te"]
          : featured || theme.region
            ? ["en", ...(language === "en" ? [] : [language])]
            : ["en"],
      translations: {
        [language]: { events: translated },
        ...(themeId === "south-indian-traditional"
          ? { te: { message: languages.te.note } }
          : {}),
      },
    },
  };
}
