export type PricingRule =
  | { kind: "team"; amount: number; min: number; max: number; label: string }
  | { kind: "head"; amount: number; min: number; max: number; label: string }
  | { kind: "free"; min: number; max: number; label: string }
  | { kind: "unpriced"; label: string };

// Source: TECHNORA_4_Event_List_Updated.xlsx. Keep this separate from the
// game database and use it only as the public registration pricing source.
export const EVENT_PRICING: Record<string, PricingRule> = {
  hackathon: {
    kind: "team",
    amount: 1500,
    min: 2,
    max: 4,
    label: "₹1,500 per team (2–4 members)",
  },
  "paper-presentation": {
    kind: "head",
    amount: 100,
    min: 1,
    max: 2,
    label: "₹100 per participant",
  },
  "prompt-challenge": {
    kind: "head",
    amount: 50,
    min: 1,
    max: 1,
    label: "₹50 per participant",
  },
  quiz: {
    kind: "team",
    amount: 100,
    min: 1,
    max: 2,
    label: "₹100 per team (1–2 members)",
  },
  "escape-room": {
    kind: "team",
    amount: 500,
    min: 3,
    max: 4,
    label: "₹500 per team",
  },
  "treasure-hunt": {
    kind: "team",
    amount: 1000,
    min: 4,
    max: 4,
    label: "₹1,000 per team (4 members)",
  },
  efootball: {
    kind: "head",
    amount: 50,
    min: 1,
    max: 1,
    label: "₹50 per participant",
  },
  pubg: {
    kind: "head",
    amount: 50,
    min: 1,
    max: 4,
    label: "₹50 per participant",
  },
  "mini-militia": {
    kind: "team",
    amount: 150,
    min: 3,
    max: 3,
    label: "₹150 per team (3 members)",
  },
  "spot-video": {
    kind: "head",
    amount: 100,
    min: 1,
    max: 2,
    label: "₹100 per participant",
  },
  "quantum-computing": { kind: "head", amount: 50, min: 1, max: 1, label: "₹50 per participant" },
  "ai-marketing": { kind: "head", amount: 50, min: 1, max: 1, label: "₹50 per participant" },
  "stock-trading": { kind: "head", amount: 50, min: 1, max: 1, label: "₹50 per participant" },
  expo: { kind: "team", amount: 5000, min: 1, max: 1, label: "₹5,000 per stall" },
  "game-center": { kind: "unpriced", label: "Festival pass" },
  closing: { kind: "free", min: 1, max: 1, label: "Free" },
};

export function eventTotal(slug: string, people: number) {
  const rule = EVENT_PRICING[slug];
  if (!rule || rule.kind === "unpriced" || rule.kind === "free") return 0;
  return rule.kind === "team" ? rule.amount : rule.amount * people;
}
