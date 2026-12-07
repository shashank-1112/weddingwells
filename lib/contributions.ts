export const familyGroups = [
  "Bride’s family",
  "Groom’s family",
  "Siblings",
  "Close friends",
] as const;
export type Contribution = {
  id: string;
  name: string;
  group: (typeof familyGroups)[number];
  intro: string;
  blessing: string;
  story: string;
  message: string;
  photo?: string;
  audio?: string;
  status: "pending" | "approved" | "hidden";
};
export const familyKey = (slug: string) => "wedora:family:" + slug;
export const emptyFamily: Contribution[] = [];
export const familyExamples: Contribution[] = [
  {
    id: "mehta-blessing",
    name: "Kavita Mehta",
    group: "Bride’s family",
    intro: "Ananya’s mother and the keeper of our oldest family photographs.",
    blessing:
      "May your home always have room for a long conversation and one more guest.",
    message: "We will be the ones waving from the front row.",
    story:
      "As a child, Ananya marked every wedding on a paper calendar. This one finally has her name on it.",
    status: "approved",
  },
  {
    id: "friend-pending",
    name: "Rohan Kapoor",
    group: "Close friends",
    intro: "A friend from school.",
    blessing: "To a lifetime of good company.",
    message: "",
    story:
      "Aarav called after the proposal and forgot to say hello before telling me the news.",
    status: "pending",
  },
];
