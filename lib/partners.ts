import type { Wedding } from "./wedding";
import { commissionRate, getPlan } from "./plans";

export type ClientState =
  | "Draft"
  | "Awaiting approval"
  | "Revisions requested"
  | "Approved"
  | "Published";
export type PartnerClient = {
  id: string;
  slug: string;
  name: string;
  email: string;
  created: string;
  wedding: Wedding;
  state: ClientState;
  notes: string;
  referredBy: string;
  published?: Wedding;
  order?: string;
  price?: number;
};
export type PartnerProfile = {
  studio: string;
  category: string;
  email: string;
  phone: string;
  logo: string;
  whiteLabel: boolean;
};
export const partnerClientKey = "wedora:partner-clients";
export const partnerProfileKey = "wedora:partner-profile";
export const partnerDefaults: PartnerProfile = {
  studio: "Northlight Weddings",
  category: "Photographer",
  email: "studio@example.com",
  phone: "",
  logo: "",
  whiteLabel: false,
};
export const noClients: PartnerClient[] = [];
export const partnerCommission = (client: PartnerClient) =>
  Math.round(
    (client.price ?? getPlan(client.wedding.plan).price) * commissionRate,
  );
export const partnerPreview = (client: PartnerClient) =>
  "/partners/review/" + client.id;

export const partnerCategories = [
  "Photographer",
  "Cinematographer",
  "Wedding planner",
  "Wedding card shop",
  "Event management company",
];
