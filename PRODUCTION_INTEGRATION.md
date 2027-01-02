# Technora 0.1 production handoff

The `integration-0.1` branch contains the public registration route, free/team booking form, individual QR passes, stable event keys and the original game integration. The game continues to use `DATABASE_URL` through `src/lib/neon.ts`. Registration uses `REGISTRATION_DATABASE_URL` and cannot read the game database.

## Ready now

- Free registrations with team-size, deadline, quota and duplicate checks
- Idempotent retries, hashed pass tokens and one-time check-in support
- Website event details can be updated by the Control app after its migration is applied
- Paid events display a closed status until a gateway is configured
- Event pricing is calculated from the approved event list; the UPI intent endpoint keeps the UPI address server-side and shows only the approved account details
- The existing game, leaderboard and Neon queries are unchanged

## Production setup

1. Create a staging Supabase/PostgreSQL project and take a backup before applying the additive `festival` schema migration from the local Control handoff at `../control/supabase/migrations/202701010001_web_registration.sql`.
2. Create a restricted database role for the website. Give it access only to the `festival` schema and its two functions, `festival.catalog()` and `festival.book(jsonb,text)`.
3. Configure the server environment from `.env.example`. Keep `REGISTRATION_ENABLED=false` until the staging tests pass. Use the exact canonical origin with no trailing slash.
4. Apply the Control app migration and configure `VITE_WEB_REGISTRATION=true` in the Control preview. Confirm the staff roster and event scopes.
5. Map each public listing to its approved Control event. Confirm fee, team size, deadline, venue, capacity and whether the listing is free, paid, closed or pass-only.
6. Run the local test suite and then repeat the same cases in staging. Test duplicate submissions, concurrent last seats, stale settings, invalid passes and repeat scans.
7. Configure `REGISTRATION_UPI_ID` with the official UPI address from the supplied SBI QR. Do not put it in a `NEXT_PUBLIC_*` variable. Keep finance approval/manual audit in place: a UPI launch is not proof of payment, and passes must not be issued until the reference and amount are verified.

## Release boundary

This branch has not been deployed and `main` has not been changed. No registration database migration has been applied to a live project. Do not enable registration until the staging migration, permissions and approved event catalogue are reviewed.
