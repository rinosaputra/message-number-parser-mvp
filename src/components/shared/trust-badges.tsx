import { BadgeGroup, type BadgeGroupItem } from "@/components/shared/badge-group";

const ITEMS: BadgeGroupItem[] = [
  { label: "Runs locally" },
  { label: "No server required" },
  { label: "No auth token stored", variant: "outline" },
  { label: "Firestore history (opt-in)", variant: "outline" },
];

export function TrustBadges() {
  return <BadgeGroup items={ITEMS} />;
}
