# Sheeba Dastar Khwan

Next.js catering and event-management website with a Supabase-powered menu, enquiry flow, and administrator workspace.

The public homepage keeps the existing Sheeba Dastar Khwan sections, typography, layout, and animations, with an emerald, ivory, and gold palette. Its menu and footer contact details are loaded from Supabase. Administrator access uses Supabase Auth sessions in secure cookies; public signup is not provided.

## Requirements

- Node.js 20 or newer
- npm
- A Supabase project
- A Vercel project for deployment

## Local setup

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the values:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

   Use the Supabase project URL and publishable key from the project API settings. The legacy anon key is also accepted as `NEXT_PUBLIC_SUPABASE_ANON_KEY`. **Do not add a service-role key to this application.** `.env.local` is git-ignored; never commit credentials.

3. Configure Supabase and apply the database migration as described below.
4. Start the development server:

   ```powershell
   npm run dev
   ```

## Supabase database setup

The migration is [supabase/migrations/20261202120000_business_management.sql](./supabase/migrations/20261202120000_business_management.sql). The simplest setup is to open the Supabase Dashboard SQL Editor, paste the complete file, review it, and run it once against the intended project. If using the Supabase CLI, first initialise/link a Supabase project and use the standard migration workflow. Do not apply this migration repeatedly as a fresh script.

It creates:

- `admin_profiles`, linked to manually provisioned Supabase Auth users.
- `menu_categories` and `menu_items`, including decimal prices, quantity/unit columns, ordering, publish/availability flags, and soft deletion.
- `customers`, with normalized phone/email uniqueness for active records.
- `enquiries`, with customer details, event requirements, status, and soft deletion.
- `bookings` and `booking_items`, with transactional booking creation, manually entered totals, advance/remaining balance, and item snapshots.
- `site_settings` and `activity_logs`.
- A private enquiry rate-limit table, row-level security, indexes, triggers, narrowly scoped RPC functions, and Storage policies.

The migration seeds the six existing homepage menu entries and the contact details already displayed in the project source. It does not add new prices, addresses, testimonials, or business claims.

### Event planner and tasks migration

After applying the business-management migration above, apply [supabase/migrations/20261202210000_event_planner.sql](./supabase/migrations/20261202210000_event_planner.sql) once to the same Supabase project. This is an additive migration; it preserves existing customer, booking, menu, and enquiry records. It changes legacy `tentative` booking statuses to `pending`, adds program scheduling and payment metadata, stores preparation notes with booking-item snapshots, adds the private/shared `tasks` table with admin-only row policies, and creates the transactional `save_booking_menu` function for event-specific menu updates.

The migration also seeds three additional master-menu categories if they do not already exist. Review and apply the file in the Supabase SQL Editor only after the base migration has completed successfully. Do not mark the planner or task features as deployed until this migration has been applied to the production project.

Event menu editor, print, and PDF views show dish names and preparation details without item prices, quantities, or units. The event total is entered separately in the booking form and is not calculated from menu items.

To create a booking together with its menu and advance payment in one database transaction, also apply [supabase/migrations/20261202232000_booking_creation_flow.sql](./supabase/migrations/20261202232000_booking_creation_flow.sql) after the event-planner migration. Then apply [supabase/migrations/20261203001500_manual_booking_totals.sql](./supabase/migrations/20261203001500_manual_booking_totals.sql). Booking forms accept dish names and a manually entered total; advance and remaining due are validated and stored independently of menu-item prices. New menu item records use internal default price/unit values for database compatibility; these fields are not collected in the menu form.

### Authentication and admin account

1. In Supabase Auth settings, disable public signups / “Allow new users to sign up”.
2. Create the first administrator manually in Supabase Auth (for example, invite the intended administrator by email or create a user in the dashboard).
3. Add a corresponding profile using that Auth user UUID:

   ```sql
   insert into public.admin_profiles (user_id, full_name, role, is_active)
   select id, 'Administrator name', 'admin', true
   from auth.users
   where lower(email) = lower('admin@example.com');
   ```

   Replace the example name and email with the actual administrator details. Confirm exactly one row was inserted. Add additional admins only by creating Auth users and corresponding profiles manually.
4. Set the Supabase Auth site URL to your local or production site and allow the `/auth/callback` redirect used by password reset links.
5. Sign in at `/admin/login`. The old `/login` route redirects there. Use “Forgot password?” to request a reset email.

Admin pages and all business mutations verify the session and `admin_profiles` server-side. Row Level Security remains enabled even if a caller bypasses the website and uses the public Supabase key directly.

### Menu image storage

The migration creates the public `menu-images` bucket with a 5 MB limit and JPEG, PNG, and WebP MIME types. Images are public because they appear on the public menu; only active administrators may upload, update, or remove objects. The application generates random storage object names and validates type and size on the server.

If the bucket already exists, verify that its public setting, allowed MIME types, size limit, and object policies match the migration before using it.

### Data and privacy

- Anonymous visitors can read only published/available menu data and public contact settings.
- Anonymous enquiries are submitted through `submit_public_enquiry`; direct public table inserts are not granted. The database limits each normalized phone number to three submissions per database day.
- Private customer, enquiry, booking, settings, and activity data require an active administrator profile and are protected by RLS.
- Booking totals are entered manually and stored in the same database transaction as the booking menu and advance payment. Saving an event menu does not change the manually entered total.
- Program menus retain item names independently of the master menu. The planner includes cancelled events for historical visibility; dashboard upcoming-event counts exclude completed and cancelled programs.
- Private tasks are visible only to their creator; shared tasks are visible to active administrators. Administrators can create and manage tasks from `/admin/tasks` and view them alongside programs in `/admin/planner`.
- Activity logs record admin changes without copying customer PII into audit metadata.
- CSV exports are administrator-only, escape spreadsheet formula-like values, and are limited to 10,000 rows per download.

## Vercel deployment

1. Import the repository into Vercel and select the Next.js framework preset.
2. Add the same variables from `.env.local` to the Vercel **Production**, **Preview**, and **Development** environments as appropriate:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - `NEXT_PUBLIC_SITE_URL` (the site origin for the deployment)
3. Configure the production site URL and password-reset redirect URL in Supabase Auth.
4. Deploy and verify `/`, `/contact`, `/admin/login`, and a signed-in admin route.
5. Never add the Supabase service-role key to Vercel variables for this app. No service-role key is used by the source.

The public menu cache is revalidated after admin changes and has a five-minute revalidation interval as a fallback. Build checks do not require Supabase credentials; a runtime Supabase error is shown rather than silently replacing live data with demo data.

## Checks

```powershell
npx tsc --noEmit
npm run lint
npm run build
```

## Backups and restore

**Backups have not been configured or verified by this project.** Supabase backup availability, retention, and point-in-time recovery depend on the selected Supabase plan and project settings. Configure and verify a backup schedule in the Supabase Dashboard before relying on it, and keep encrypted off-site copies if required by your business.

For a manual PostgreSQL custom-format backup, use a database connection string obtained securely from Supabase. Do not put it in source control or expose it in browser variables:

```powershell
$env:DATABASE_URL = "postgresql://..."
pg_dump --format=custom --no-owner --no-acl --dbname="$env:DATABASE_URL" --file="sheeba-backup.dump"
```

Store the dump in an access-controlled encrypted location. Keep a separate copy of the SQL migrations and note the backup timestamp and source project.

Restore into a **separate, verified target project** first. A `--clean` restore can drop existing objects:

```powershell
$env:RESTORE_DATABASE_URL = "postgresql://..."
pg_restore --clean --if-exists --no-owner --no-acl --dbname="$env:RESTORE_DATABASE_URL" "sheeba-backup.dump"
```

Review restore output for errors, then verify tables, RLS policies, Auth users/admin profiles, Storage objects, and a sample booking before considering recovery successful. Database dumps do not necessarily include Supabase Auth configuration or Storage object contents; verify and back those up separately according to your Supabase plan and operational requirements.
