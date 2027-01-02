"use client";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { EventDirectoryItem } from "../homepage/EventDirectoryCarousel";
import { eventTotal, EVENT_PRICING, type PricingRule } from "@/lib/eventPricing";
type Listing = {
  mode: "free" | "paid" | "full" | "closed" | "pass";
  version: string;
  note: string;
  deadline: string;
  date?: string;
  venue?: string;
  remaining: number;
  min: number;
  max: number;
  pricing?: PricingRule;
};
type Pass = { name: string; token: string };
const input =
  "block mt-1 w-full border border-[#7045a6] bg-[#0c0420] p-2.5 text-base text-white outline-none focus:border-[#cbf838]";
const button =
  "inline-block bg-[#cbf838] text-[#17003a] font-bold px-4 py-3 cursor-pointer disabled:opacity-60";
const messages: Record<string, string> = {
  duplicate:
    "One or more participants are already registered. Contact the event team for assistance.",
  full: "There are too few places left for this group.",
  closed: "Registration has changed. Reopen the event to check availability.",
  limit: "Please wait ten minutes before trying again.",
  invalid: "Check your details and use a different email for each person.",
  unavailable:
    "Could not confirm your registration. Please retry here with the same details.",
};
function Ticket({ pass, title }: { pass: Pass; title: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let current = true;
    void import("qrcode")
      .then(async (qr) => {
        const code = await qr.toCanvas(pass.token, { width: 384, margin: 4 });
        if (!current) return;
        const ctx = el.getContext("2d")!;
        ctx.fillStyle = "#17003a";
        ctx.fillRect(0, 0, 480, 620);
        ctx.textAlign = "center";
        ctx.fillStyle = "#cbf838";
        ctx.font = "bold 25px monospace";
        ctx.fillText("TECHNORA 4.0", 240, 46);
        ctx.fillStyle = "white";
        ctx.font = "bold 22px sans-serif";
        ctx.fillText(title, 240, 84, 445);
        ctx.drawImage(code, 48, 108);
        ctx.fillText(pass.name, 240, 540, 440);
        ctx.font = "17px monospace";
        ctx.fillText(pass.token, 240, 580);
        setReady(true);
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [pass, title]);
  return (
    <div className="text-center border border-[#7045a6] p-3 my-3">
      <canvas
        ref={canvas}
        width={480}
        height={620}
        aria-label={"Entry pass for " + pass.name}
        className={ready ? "w-full max-w-72 mx-auto mb-2" : "hidden"}
      />
      {ready ? (
        <button
          type="button"
          className={button}
          onClick={() => {
            const a = document.createElement("a");
            a.href = canvas.current!.toDataURL();
            a.download = "Technora-" + pass.token.slice(0, 8) + ".png";
            a.click();
          }}
        >
          Save pass for {pass.name}
        </button>
      ) : (
        <p>
          {pass.name} · Entry code{" "}
          <code className="break-all">{pass.token}</code>
        </p>
      )}
    </div>
  );
}
export default function Booking({
  event,
  placeholder,
}: {
  event: EventDirectoryItem;
  placeholder: ReactNode;
}) {
  const [listing, setListing] = useState<Listing | null>();
  const [size, setSize] = useState(1);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<{ id: string; passes: Pass[] }>();
  const attempt = useRef({ form: "", id: "" });
  const top = useRef<HTMLDivElement>(null);
  const submitting = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/registration?event=" + event.slug, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
        setListing(data);
        setSize(data?.min ?? 1);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(
            "Registration is temporarily unavailable. Please reopen this event later.",
          );
          setListing(null);
        }
      });
    return () => controller.abort();
  }, [event.slug]);
  useEffect(() => {
    if (receipt) top.current?.scrollIntoView({ block: "start" });
  }, [receipt]);
  if (listing === undefined) return <p role="status">Checking availability…</p>;
  if (!listing) return error ? <p role="alert">{error}</p> : placeholder;
  if (receipt)
    return (
      <div ref={top}>
        <h3 className="text-xl text-[#cbf838] font-bold">
          Registration confirmed
        </h3>
        <p className="text-sm">
          Save each pass before closing. Show your personal pass and college ID
          for entry.
        </p>
        <p className="text-xs break-all mt-2">Booking {receipt.id}</p>
        {receipt.passes.map((pass) => (
          <Ticket key={pass.token} pass={pass} title={event.title} />
        ))}
      </div>
    );
  const max = Math.min(listing.remaining, listing.max);
  const pricing = listing.pricing ?? EVENT_PRICING[event.slug];
  const amount = eventTotal(event.slug, size);
  async function openUpi() {
    const response = await fetch(`/api/payment/intent?event=${encodeURIComponent(event.slug)}&people=${size}`);
    const result = await response.json();
    if (response.ok && result.uri) window.location.href = result.uri;
    else setError("UPI payment is not configured yet. Please use the manual-audit instructions.");
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current) return;
    const f = new FormData(e.currentTarget);
    const form = JSON.stringify({
      slug: event.slug,
      version: listing!.version,
      phone: f.get("phone"),
      college: f.get("college"),
      department: f.get("department"),
      year: f.get("year"),
      team: f.get("team") || "",
      consent: f.has("consent"),
      people: Array.from({ length: size }, (_, i) => ({
        name: f.get("name" + i),
        email: f.get("email" + i),
      })),
    });
    if (attempt.current.form !== form)
      attempt.current = { form, id: crypto.randomUUID() };
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...JSON.parse(form),
          requestId: attempt.current.id,
        }),
      });
      const result = await r.json();
      if (!r.ok || !result.passes)
        setError(messages[result.error] || messages.unavailable);
      else setReceipt(result);
    } catch {
      setError(messages.unavailable);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  const field = (name: string, title: string, type = "text") => (
    <label className="block">
      {title}
      <input
        className={input}
        name={name}
        type={type}
        maxLength={type === "tel" ? 10 : type === "email" ? 254 : 100}
        required
        pattern={type === "tel" ? "[6-9][0-9]{9}" : undefined}
      />
    </label>
  );
  return (
    <div className="space-y-3 text-sm leading-relaxed">
      <div className="border border-[#7045a6] bg-[#0c0420] p-3">
        <strong className="text-[#cbf838]">
          {listing.mode === "free" && max < listing.min
            ? "Insufficient seats"
            : {
                free: "Free registration",
                paid: "Online payment is not open yet",
                pass: "Included with a festival pass",
                closed: "Registration closed",
                full: "All seats booked",
              }[listing.mode]}
        </strong>
        {listing.note && <p>{listing.note}</p>}
        <p>{[listing.date, listing.venue].filter(Boolean).join(" · ")}</p>
        {pricing && pricing.kind !== "unpriced" && (
          <div className="mt-3 border border-[#cbf838]/50 bg-[#17003a] p-3">
            <p className="font-bold text-[#cbf838]">Payment</p>
            <p>{pricing.label}</p>
            {pricing.kind !== "free" && <p className="mt-1 text-lg font-bold">Team total: ₹{amount.toLocaleString("en-IN")}</p>}
            {pricing.kind !== "free" && <button type="button" className={`${button} mt-2`} onClick={openUpi}>Pay with UPI apps</button>}
            <p className="mt-2 text-xs text-white/75">Payee: SAFI INSTITUTE OF ADVANCED STUDY. After payment, submit the transaction reference to finance for manual verification. No mobile number is displayed.</p>
            <div className="mt-2 text-xs text-white/80">Account name: SAFI INSTITUTE OF ADVANCED STUDY<br />Account number: 67005154834<br />IFSC: SBIN0070859<br />Branch: SBI Ramanattukara Town Branch</div>
          </div>
        )}
        {listing.mode === "free" && (
          <p>
            {listing.remaining} seats left · Closes{" "}
            {new Date(listing.deadline).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
              dateStyle: "medium",
              timeStyle: "short",
            })}{" "}
            IST
          </p>
        )}
      </div>
      {listing.mode === "free" && max >= listing.min && (
        <form onSubmit={submit}>
          <fieldset disabled={busy} className="space-y-3">
            {listing.max > 1 && (
              <label className="block">
                Participants including leader
                <select
                  name="size"
                  className={input}
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                >
                  {Array.from({ length: max - listing.min + 1 }, (_, i) => (
                    <option key={i}>{i + listing.min}</option>
                  ))}
                </select>
              </label>
            )}
            {size > 1 && field("team", "Team name")}
            {Array.from({ length: size }, (_, i) => (
              <div key={i} className="space-y-2">
                <strong className="text-[#cbf838]">
                  {i === 0
                    ? size > 1
                      ? "Team leader"
                      : "Participant"
                    : "Member " + (i + 1)}
                </strong>
                {field("name" + i, "Full name")}
                {field("email" + i, "Email", "email")}
              </div>
            ))}
            <strong className="block text-[#cbf838]">Primary contact</strong>
            {field("phone", "Mobile number (10 digits)", "tel")}
            {field("college", "College")}
            {field("department", "Department")}
            {field("year", "Year of study")}
            <label className="flex gap-3 items-start">
              <input className="mt-1" type="checkbox" name="consent" required />
              I have permission to submit these details for registration and
              attendance. All participants agree to the event guidelines.
            </label>
            {error && (
              <p role="alert" className="text-[#ffb7be]">
                {error}
              </p>
            )}
            <button className={button} type="submit">
              {busy ? "Confirming…" : "Confirm free registration"}
            </button>
          </fieldset>
        </form>
      )}
    </div>
  );
}
