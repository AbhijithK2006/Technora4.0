# Technora registration preview

The independent demo at https://technora-checkout-lab-01.vercel.app runs the festival SQL in an in-memory browser database. No funds move. Use fictional data. Switch between staff and student in one tab. Reload discards the session. Never use this demo for real registrations.

## Separate PostgreSQL staging setup

1. Use a separate registration database with the Control tables, member authentication and event scopes. Never point registration at the game database. Back up before migration.
2. Create the restricted technora_web login. Apply the Control migration 202701010001_web_registration.sql once, then db/002_checkout.sql once. The website uses only festival.catalog, festival.book and festival.checkout. The staff app uses website_control with authenticated staff access.
3. Configure the exact REGISTRATION_ORIGIN, REGISTRATION_DATABASE_URL and a stable high-entropy REGISTRATION_SECRET. Keep registration disabled until ready. Use the matching WebsiteDesk in Control with VITE_WEB_REGISTRATION=true. Never deploy the local test admin or bootstrap scripts.
4. Map all event slugs. Set Control fees in paise per team or per person as listed in src/lib/eventPricing.ts. Confirm deadlines, quotas, participant limits and event details. Unknown fees stay closed. Opening a paid event as free will not enable a free booking.
5. Use only an institution-approved non-phone UPI identifier. A payment link or QR necessarily shares its recipient with the payer. Verify the beneficiary, account, QR and app handoff with finance before enabling payments. A missing UPI address leaves manual bank transfer available. The local demo uses a test QR and hides banking instructions.
6. Paid orders hold seats for 20 minutes before submission. Submitted payments stay pending until reviewed. Finance must independently match the SBI credit to the amount and reference. Approvals create one receipt and individual passes atomically. Rejection releases seats. Have a staff process for disputed payments, expired holds and lost browser access. Students must return to the same browser to retrieve passes. Establish proof retention and deletion procedures before collecting real evidence.
7. Test staff permissions, repeat scans, simultaneous approvals, receipts, denied camera access and a real phone before release. No production migration is part of this preview.
