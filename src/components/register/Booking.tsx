"use client";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import type { EventDirectoryItem } from "../homepage/EventDirectoryCarousel";
import {
  eventTotal,
  EVENT_PRICING,
  type PricingRule,
} from "@/lib/eventPricing";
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
  fee?: number;
  pricing?: PricingRule;
};
type Pass = { name: string; token: string };
const input =
  "block mt-1 w-full border border-[#7045a6] bg-[#0c0420] p-2.5 text-base text-white outline-none focus:border-[#cbf838]";
const button =
  "inline-block bg-[#cbf838] text-[#17003a] font-bold px-4 py-3 cursor-pointer disabled:opacity-60";
const messages: Record<string, string> = {
  used: "That bank reference has already been submitted. Do not pay twice. Contact finance.",
  amount: "The paid amount must match the booking total.",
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
  const [order, setOrder] = useState<{
    id: string;
    state: string;
    amount: number;
    expires: string;
    demo: boolean;
    uri?: string;
    qr?: string;
    reason?: string;
  }>();
  const storageKey = "technora-order-" + event.slug;
  async function refreshOrder(
    payload: Record<string, unknown> = { action: "status" },
  ) {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (!saved) return;
      const response = await fetch("/api/registration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...saved, ...payload }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (result.error === "invalid") localStorage.removeItem(storageKey);
        setError(messages[result.error] || messages.unavailable);
      } else if (result.passes) setReceipt(result);
      else setOrder(result);
    } catch {
      setError(messages.unavailable);
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  }
  const attempt = useRef({ form: "", id: "" });
  const top = useRef<HTMLDivElement>(null);
  const submitting = useRef(false);
  useEffect(() => {
    if (localStorage.getItem(storageKey)) void refreshOrder();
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
    if (receipt || order) top.current?.scrollIntoView({ block: "start" });
  }, [receipt, order]);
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
  const paid =
    listing.mode === "paid" &&
    pricing &&
    (pricing.kind === "team" || pricing.kind === "head") &&
    listing.fee === pricing.amount * 100 &&
    listing.min >= pricing.min &&
    listing.max <= pricing.max;
  const free = listing.mode === "free" && pricing?.kind === "free";
  if (order)
    return (
      <div ref={top} className="space-y-3 text-sm break-words">
        {order.demo && (
          <p className="border border-amber-400 text-amber-200 p-3">
            Demo only · No money will be transferred. Use fictional data.
          </p>
        )}
        <p className="text-xl font-bold text-[#cbf838]">
          Total payable ₹{(order.amount / 100).toLocaleString("en-IN")}
        </p>
        <p>Booking {order.id}</p>
        {order.state === "awaiting" ? (
          <>
            <p>
              Seats held until{" "}
              {new Date(order.expires).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
              })}{" "}
              IST
            </p>
            <p>SAFI INSTITUTE OF ADVANCED STUDY</p>
            {order.demo ? (
              <button
                className={button}
                onClick={() =>
                  setError("Simulation only. Use a fictional reference below.")
                }
              >
                Pay with UPI apps · Demo
              </button>
            ) : order.uri ? (
              <a className={button} href={order.uri}>
                Pay with UPI apps
              </a>
            ) : (
              <p>UPI unavailable · Use bank transfer</p>
            )}
            {order.qr && (
              <details>
                <summary className="cursor-pointer">
                  Scan QR instead {order.demo ? "· Test QR only" : ""}
                </summary>
                <img width={240} height={240} alt="Payment QR" src={order.qr} />
              </details>
            )}
            {!order.demo && (
              <details>
                <summary>Bank transfer</summary>Account 67005154834
                <br />
                IFSC SBIN0070859
                <br />
                SBI Ramanattukara Town Branch
              </details>
            )}
            <form
              className="space-y-3"
              onSubmit={async (e) => {
                e.preventDefault();
                const fields = new FormData(e.currentTarget);
                const file = fields.get("proof") as File;
                if (file.size > 1048576) {
                  setError("Choose an image under 1 MB.");
                  return;
                }
                try {
                  const proof = file.size
                    ? await new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(String(reader.result));
                        reader.onerror = reject;
                        reader.readAsDataURL(file);
                      })
                    : undefined;
                  await refreshOrder({
                    action: "submit",
                    amount: Math.round(Number(fields.get("amount")) * 100),
                    reference: fields.get("reference"),
                    paidAt: new Date(
                      String(fields.get("paidAt")),
                    ).toISOString(),
                    proof,
                  });
                } catch {
                  setError("Check the payment time and screenshot.");
                }
              }}
            >
              <label className="block">
                Bank reference / UTR
                <input
                  name="reference"
                  className={input}
                  pattern="[A-Za-z0-9]{8,35}"
                  required
                />
              </label>
              <label className="block">
                Amount paid (₹)
                <input
                  className={input}
                  type="number"
                  name="amount"
                  min="1"
                  defaultValue={order.amount / 100}
                  required
                />
              </label>
              <label className="block">
                Payment time (local)
                <input
                  className={input}
                  type="datetime-local"
                  name="paidAt"
                  required
                />
              </label>
              <label className="block">
                Optional screenshot · PNG or JPEG up to 1 MB
                <input
                  className={input}
                  type="file"
                  name="proof"
                  accept="image/png,image/jpeg"
                />
              </label>
              <button className={button} disabled={busy}>
                Submit for verification
              </button>
            </form>
          </>
        ) : order.state === "pending" ? (
          <p>
            Payment pending finance review. Return to this event on this browser
            for your passes. Do not pay again.
          </p>
        ) : (
          <>
            <p>
              Booking {order.state}. {order.reason} If money was debited contact
              finance before retrying.
            </p>
            <button
              className={button}
              onClick={() => {
                localStorage.removeItem(storageKey);
                setOrder(undefined);
                attempt.current = { form: "", id: "" };
              }}
            >
              Start over
            </button>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <button
          className="underline"
          disabled={busy}
          onClick={() => void refreshOrder()}
        >
          Check status
        </button>
      </div>
    );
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
      if (r.ok && result.state) {
        setOrder(result);
        localStorage.setItem(
          storageKey,
          JSON.stringify({ id: result.id, requestId: attempt.current.id }),
        );
      } else if (!r.ok || !result.passes)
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
                free: free ? "Free registration" : "Registration paused",
                paid: paid ? "Register & pay" : "Payment paused",
                pass: "Included with a festival pass",
                closed: "Registration closed",
                full: "All seats booked",
              }[listing.mode]}
        </strong>
        {listing.note && <p>{listing.note}</p>}
        <p>{[listing.date, listing.venue].filter(Boolean).join(" · ")}</p>
        {paid && <p>{pricing.label}</p>}
        {(free || paid) && (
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
      {(free || paid) && max >= listing.min && (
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
            {paid && (
              <p className="text-xl font-bold text-[#cbf838]">
                Total payable ₹{amount.toLocaleString("en-IN")}
              </p>
            )}
            <button className={button} type="submit">
              {busy
                ? "Confirming…"
                : paid
                  ? "Continue to payment"
                  : "Confirm free registration"}
            </button>
          </fieldset>
        </form>
      )}
    </div>
  );
}
