import { createHash, createHmac } from "node:crypto";
import { Pool } from "pg";
import { z } from "zod";
import QRCode from "qrcode";
import { EVENT_PRICING } from "@/lib/eventPricing";

let pool: Pool | undefined;
function database() {
  const connectionString = process.env.REGISTRATION_DATABASE_URL;
  if (!connectionString || process.env.REGISTRATION_ENABLED !== "true") return;
  const url = new URL(connectionString);
  const local =
    url.searchParams.get("host")?.startsWith("/tmp/tech-reg.") &&
    !process.env.VERCEL;
  if (!local && (url.search || url.protocol !== "postgresql:")) return;
  pool ??= new Pool({
    connectionString,
    max: 3,
    connectionTimeoutMillis: 4000,
    query_timeout: 7000,
    ssl: local ? false : { rejectUnauthorized: true },
  });
  return pool;
}
const reply = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const unavailable = () => reply({ error: "unavailable" }, 503);

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("event");
  if (slug !== null && !/^[a-z0-9-]{1,50}$/.test(slug))
    return reply({ error: "invalid" }, 400);
  try {
    const db = database();
    if (
      !db ||
      !process.env.REGISTRATION_SECRET ||
      process.env.REGISTRATION_SECRET.length < 32
    )
      return reply(null);
    if (slug === null) {
      const { rows } = await db.query("select festival.catalog() as catalog");
      return reply(rows[0].catalog);
    }
    const { rows } = await db.query(
      "select festival.catalog() -> $1::text as listing",
      [slug],
    );
    const listing = rows[0].listing;
    return reply(
      listing
        ? {
            ...listing,
            pricing: EVENT_PRICING[slug] ?? {
              kind: "unpriced",
              label: "Fee to be announced",
            },
          }
        : listing,
    );
  } catch {
    return unavailable();
  }
}

const claimSchema = z.strictObject({
  action: z.literal("status"),
  id: z.uuidv4(),
  requestId: z.uuidv4(),
});
const proofSchema = claimSchema.extend({
  action: z.literal("submit"),
  reference: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{8,35}$/),
  amount: z.number().int().positive().max(10000000),
  paidAt: z.iso.datetime().refine((v) => Date.parse(v) <= Date.now() + 60000),
  proof: z
    .string()
    .max(1400000)
    .regex(/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+=*$/)
    .optional(),
});
function destination() {
  const id = process.env.REGISTRATION_UPI_ID?.trim() || "";
  return /^[a-z][a-z0-9._-]{1,80}@[a-z]{2,30}$/i.test(id) &&
    !/\d{10}/.test(id.replace(/\D/g, ""))
    ? id
    : "";
}
const label = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[^=+@\-\p{Cc}][^\p{Cc}]*$/u);
const application = z
  .strictObject({
    slug: z.string().regex(/^[a-z0-9-]{1,50}$/),
    version: z.uuid(),
    requestId: z.uuidv4(),
    phone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/),
    college: label,
    department: label,
    year: label,
    team: z.union([z.literal(""), label]),
    consent: z.literal(true),
    people: z
      .array(
        z.strictObject({
          name: label,
          email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
        }),
      )
      .min(1)
      .max(12),
  })
  .refine(
    (v) =>
      new Set(v.people.map((p) => p.email)).size === v.people.length &&
      (v.people.length === 1 || v.team.length > 0),
  );

async function readApplication(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return;
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 1450000) {
      await reader.cancel();
      return;
    }
    chunks.push(value);
  }
  return z
    .union([application, claimSchema, proofSchema])
    .safeParse(JSON.parse(Buffer.concat(chunks).toString("utf8")));
}
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (
    !origin ||
    origin !== process.env.REGISTRATION_ORIGIN ||
    request.headers.get("content-type")?.split(";")[0] !== "application/json"
  )
    return reply({ error: "forbidden" }, 403);
  const input = await readApplication(request).catch(() => undefined);
  if (!input?.success) return reply({ error: "invalid" }, 400);
  try {
    const key = process.env.REGISTRATION_SECRET;
    const db = database();
    if (!db || !key || key.length < 32) return unavailable();
    const sign = (value: string) =>
      createHmac("sha256", key).update(value).digest("hex");
    const data = input.data;
    const source = process.env.VERCEL
      ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]
      : "local";
    const demo =
      !process.env.VERCEL &&
      process.env.REGISTRATION_DEMO === "true" &&
      process.env.REGISTRATION_DATABASE_URL?.includes("host=/tmp/tech-reg.");
    const rule = "slug" in data ? EVENT_PRICING[data.slug] : undefined;
    const token = (id: string, i: number) =>
      sign("paid/" + id + "/" + data.requestId + "/" + i).slice(0, 32);
    if (!("slug" in data) || rule?.kind !== "free") {
      const id =
        "id" in data
          ? data.id
          : sign("booking/" + data.requestId)
              .slice(0, 32)
              .replace(/^(.{8})(.{4}).(.{3}).(.{3})(.*)$/, "$1-$2-4$3-a$4-$5");
      const claim = sign("claim/" + id + "/" + data.requestId);
      let payload;
      if ("slug" in data) {
        if (
          !rule ||
          rule.kind === "free" ||
          rule.kind === "unpriced" ||
          data.people.length < rule.min ||
          data.people.length > rule.max
        )
          return reply({ error: "closed" }, 409);
        const { requestId: unused, ...booking } = data;
        void unused;
        payload = {
          ...booking,
          action: "reserve",
          id,
          claim,
          basis: rule.kind,
          unit: rule.amount * 100,
          people: data.people.map((v, i) => ({
            ...v,
            hash: createHash("sha256").update(token(id, i)).digest("hex"),
          })),
        };
      } else {
        const { requestId: unused, ...action } = data;
        void unused;
        payload = { ...action, claim };
      }
      const result = (
        await db.query("select festival.checkout($1::jsonb,$2) as result", [
          JSON.stringify(payload),
          sign("limit/" + source),
        ])
      ).rows[0].result;
      if (result.error) return reply(result, 409);
      if (result.state === "approved")
        return reply({
          id,
          passes: result.names.map((name: string, i: number) => ({
            name,
            token: token(id, i),
          })),
        });
      if (result.state === "awaiting") {
        const pa = destination();
        const params = new URLSearchParams({
          pa,
          pn: "SAFI INSTITUTE OF ADVANCED STUDY",
          am: (result.amount / 100).toFixed(2),
          cu: "INR",
          tr: id.replaceAll("-", ""),
          tn: "Technora " + result.slug,
        });
        if (!demo && pa)
          result.uri = "upi://pay?" + params.toString().replaceAll("+", "%20");
        if (demo || result.uri)
          result.qr = await QRCode.toDataURL(
            demo
              ? "DEMO ONLY | " + id + " | INR " + result.amount / 100
              : result.uri,
            { width: 300 },
          );
      }
      return reply({ ...result, demo: !!demo });
    }
    // Retries with the same request and contents reproduce the original pass.
    const people = data.people.map((person, i) => ({
      ...person,
      token: sign("entry/" + i + "/" + JSON.stringify(data)).slice(0, 32),
    }));

    const { rows } = await db.query(
      "select festival.book($1::jsonb,$2::text) as booking",
      [
        JSON.stringify({ ...data, people }),
        sign("limit/" + (source || "unknown")),
      ],
    );
    const result = rows[0].booking;
    if (result.error)
      return reply(result, result.error === "limit" ? 429 : 409);
    if (!result.id) return unavailable();
    return reply(
      {
        id: result.id,
        passes: people.map(({ name, token }) => ({ name, token })),
      },
      201,
    );
  } catch {
    return unavailable();
  }
}
