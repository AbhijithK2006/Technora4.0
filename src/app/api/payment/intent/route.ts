import { EVENT_PRICING, eventTotal } from "@/lib/eventPricing";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const slug = query.get("event") || "";
  const people = Number(query.get("people"));
  const rule = EVENT_PRICING[slug];
  const upi = process.env.REGISTRATION_UPI_ID;
  if (!rule || !upi || !Number.isInteger(people) || people < 1 || rule.kind === "unpriced" || rule.kind === "free") {
    return Response.json({ error: "unavailable" }, { status: 400 });
  }
  if (people < rule.min || people > rule.max) return Response.json({ error: "invalid_size" }, { status: 400 });
  const amount = eventTotal(slug, people);
  const params = new URLSearchParams({ pa: upi, pn: "SAFI INSTITUTE OF ADVANCED STUDY", am: amount.toFixed(2), cu: "INR", tn: `TECHNORA 4.0 ${slug}` });
  return Response.json({ amount, uri: `upi://pay?${params.toString()}` }, { headers: { "Cache-Control": "private, no-store" } });
}
