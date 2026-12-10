# Meridian Motors

A premium vehicle dealership website and inventory administration dashboard for Meridian Motors in Dar es Salaam, Tanzania.

## Features

- Public home, inventory, vehicle detail, about, services, contact, privacy, and terms pages.
- Responsive inventory search, filters, sorting, vehicle galleries, WhatsApp links, and enquiry forms.
- Protected dealer dashboard for inventory, sales reports, enquiries, image uploads, and showroom settings.
- Sales ledger with revenue, collections, outstanding balances, payment mix, six-month trend, and CSV export.
- Supabase PostgreSQL, Auth, and Storage integration with row-level security.
- Local JSON demo repository when Supabase environment variables are not configured.
- Hosted admin sandbox that saves edits in the visitor's browser only.
- Seed inventory and optimized local vehicle photography.

## Local demo

Requirements: Node.js 20.9+ and npm.

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). With Supabase variables blank, the app uses the local JSON database at `data/demo-db.json` and stores uploads under `data/uploads/`.

Demo dealer account:

- Email: `admin@meridianmotors.co.tz`
- Password: `Meridian2026!`

You can change these values in `.env.local` with `DEMO_ADMIN_EMAIL` and `DEMO_ADMIN_PASSWORD`. The first run creates the demo database; later runs preserve changes made in the admin dashboard. To reset it, stop the server and remove `data/demo-db.json` manually.

To run an editable demo locally while keeping Supabase configured in `.env.local`, stop any running Next.js dev server and use `npm run dev:demo`. It binds only to `127.0.0.1`; vehicle, sale, enquiry, settings, and upload changes are stored in this computer's local demo files and never sync to Supabase or the hosted site. Use this mode to demonstrate admin editing safely.

The local JSON repository is intended for evaluation and development, not as the backing store for a serverless or multi-instance production deployment.

## Hosted admin sandbox

When Supabase is configured, `/admin` does not read or write Supabase. Instead it opens a device-local sandbox so visitors can explore the full dashboard safely:

- Sign in at `/admin/login` with the demo credentials shown on the page, or press **Fill demo credentials**. The hosted preview uses the same public demo account as the local demo; it is not real authentication and grants no Supabase access.
- The sandbox starts from the bundled seed catalog and is stored in the visitor's browser (IndexedDB, with a localStorage fallback). Vehicles, sales, enquiries, settings, and uploads can all be edited; uploaded photographs are downscaled and kept as inline data URLs, never sent to the server.
- The **Reports** page summarises revenue, cash collected, outstanding balances, payment methods, top marques, and a six-month trend. Recording a sale marks the vehicle as sold and updates the ledger; the ledger can be exported as CSV.
- The banner inside the dashboard explains that changes are local, and **Reset demo data** restores the bundled seed at any time.
- Password changes are disabled in the sandbox. Because everything stays in the browser, the public website, Supabase records, storage, and other visitors are never affected.

Clearing site data for the deployment removes the sandbox and its uploads from that browser.

## Supabase setup

The application selects Supabase whenever both `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set. It uses only the public anon key and the signed-in user's request cookies; **never add a service-role key to this application**.

1. Create a Supabase project.
2. In the Supabase SQL Editor, run the migrations in order: `0001_initial_schema.sql`, `0002_off_road_feature_category.sql`, then `0003_read_only_admin_demo.sql`.
3. Optionally run `supabase/seed.sql` to add the demonstration settings, vehicles, features, images, and enquiries. Seeded vehicle photography is served from the app's `public/vehicles/` assets.
4. No Supabase admin account is needed for the public demo. If you want a private, read-only dashboard account, create a user in Supabase Authentication and confirm its email. The database trigger creates the corresponding `public.profiles` row with the `staff` role.
5. To give that account read-only dashboard access, promote it in the SQL Editor:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'your-admin@example.com';
   ```

6. Copy `.env.example` to `.env.local` and set:

   ```dotenv
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   SUPABASE_STORAGE_BUCKET=vehicle-images
   ```

7. Restart the development server. With Supabase configured, `/admin/login` unlocks the browser-only sandbox described above instead of a shared server account; the demo credentials are displayed on the page. A private Supabase Auth account can still sign in and inspect the read-only hosted dashboard.

The migrations create the public `vehicle-images` bucket, limit uploads to 8 MB and approved image MIME types, and apply RLS policies. Public visitors can read published listings and submit new enquiries. In hosted demo mode, admins may inspect data but cannot change shared inventory, settings, enquiries, media, or account passwords through the app. Public storage reads remain enabled; storage writes are disabled.

For editable admin testing on your own computer, use `npm run dev:demo` (JSON repository) or the hosted browser sandbox. Neither can change the shared Supabase site. Do not create a shared Supabase admin account for a public demo unless you intend to maintain shared content.

For production, set the same Supabase variables and the canonical `NEXT_PUBLIC_SITE_URL` in the hosting provider. Configure Supabase Auth's allowed redirect URLs for the deployed domain. The in-memory rate limiter is useful for a single-instance demo; use a distributed limiter (for example, Redis/Upstash or a database-backed counter) for multi-instance production traffic.

## Data and generated seed

`scripts/generate-supabase-seed.mjs` regenerates `supabase/seed.sql` from `data/demo-db.json`:

```bash
node scripts/generate-supabase-seed.mjs
```

Do this after intentionally changing the demo catalog/settings and before committing an updated seed. The JSON database, its lock/temp files, and local uploads are ignored by Git.

## Validation

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Supabase runtime flows require a configured project and cannot be tested with only the local demo environment.
