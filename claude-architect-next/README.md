# CCAF Practice — Next.js

Next.js 16 + Tailwind v4 + shadcn/ui + better-auth + Drizzle/Postgres.

## What's inside

- **Auth**: [better-auth](https://www.better-auth.com) (email + password) with the **admin plugin** for roles and user management.
- **Database**: Postgres via Drizzle ORM + `postgres-js`. Works with Supabase, Neon, or any standard Postgres URL.
- **Theme**: shadcn/ui with the [tweakcn Claude theme](https://tweakcn.com/themes/cmdght103000n04lh3e2ae93r). Light + dark via `next-themes`.
- **Multi-attempt**: every run is a row in the `attempt` table. Unlimited attempts per user, per set.
- **Question shuffling**: each attempt seeds a deterministic shuffle from its row id, so reload returns the same order.
- **Admin console**: org overview, member list, attempt history, per-user drill-down.

## Setup

### 1. Install

```bash
pnpm install
```

### 2. Provision a Postgres database

Pick one:

- **Supabase** — create a project at <https://supabase.com>, then go to *Project Settings → Database → Connection string* and copy the **Transaction pooler** URL (port 6543).
- **Neon** — create a database at <https://neon.tech> and copy the pooled connection string.
- **Local** — `docker run --name ccaf-pg -p 5432:5432 -e POSTGRES_PASSWORD=postgres -d postgres:16`, URL = `postgresql://postgres:postgres@localhost:5432/postgres`.

### 3. Environment

```bash
cp .env.example .env.local
# Then edit .env.local:
#   DATABASE_URL=...
#   BETTER_AUTH_SECRET=$(openssl rand -base64 32)
#   BETTER_AUTH_URL=http://localhost:3000
#   NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
```

### 4. Run migrations

```bash
pnpm db:migrate
# or, for prototyping (no migration history): pnpm db:push
```

### 5. Boot

```bash
pnpm dev
```

Open <http://localhost:3000>, click **Create account**, and you'll land on the dashboard.

### 6. Make yourself an admin

There's no UI for the very first admin — bootstrap one from the CLI:

```bash
pnpm promote-admin you@example.com
```

After this, the **Admin** chip appears in the header and `/admin` becomes accessible.

## Routes

| Route                              | Access     | Purpose                                              |
| ---------------------------------- | ---------- | ---------------------------------------------------- |
| `/`                                | public     | Landing — redirects to `/dashboard` if logged in     |
| `/login`, `/signup`                | public     | Auth                                                 |
| `/dashboard`                       | user       | Your sets, stats, attempt history                    |
| `/exam/:setId`                     | user       | Starts a **new** attempt and redirects               |
| `/exam/:setId/:attemptId`          | user       | The exam runner                                      |
| `/results/:attemptId`              | user/admin | View completed attempt                               |
| `/admin`                           | admin      | Org overview + recent activity                       |
| `/admin/users`                     | admin      | All members + best/avg score                         |
| `/admin/users/:userId`             | admin      | One member's full attempt history                    |
| `/admin/attempts`                  | admin      | All attempts across all members                      |

## Architecture notes

- **Auth tables** (`user`, `session`, `account`, `verification`) and the admin plugin extensions live in `src/db/schema.ts`. The Drizzle adapter is wired through them in `src/lib/auth.ts`.
- **`attempt` table** stores `questionOrder` (shuffled), `answers`, `flagged`, plus computed `scaledScore` / `correctCount` / `passed` after submission.
- **Server actions** live in `src/server/attempts.ts` (start / save / submit) and `src/server/admin.ts` (admin queries).
- **Route protection** is two-layered: a thin cookie check in `src/proxy.ts` (no DB hit) plus full session+role validation in `requireUser` / `requireAdmin` from `src/lib/auth-server.ts`.

## Question shuffling

Every attempt receives a **different** question order, but the same attempt
always reproduces the same order on reload. Mechanism:

1. `startAttempt(setId)` inserts a new row into `attempt`. Postgres assigns
   it a UUID (`attempt.id`).
2. We pass that UUID into `shuffleSeeded(questions, attemptId)` from
   `src/lib/shuffle.ts` — a deterministic xmur3 + mulberry32 RNG.
3. The shuffled array of question IDs is persisted in `attempt.questionOrder`
   (jsonb). The runner reads only this column to render the question list.

So:

- **First attempt** → order A (seeded by uuid-1)
- **Second attempt** → order B (seeded by uuid-2)
- **Reload mid-attempt** → still order A — no re-shuffle, the seed is fixed.

This keeps the experience repeatable inside one attempt while preventing
users from gaming a fixed sequence across attempts.

> **Option (A/B/C/D) order is not shuffled.** Doing that correctly requires
> remapping the `correct` letter on every render and recovering it on submit.
> If you want it, add an `optionOrder: jsonb` column to `attempt` and seed
> the same way.

## Adding a new exam set

1. Drop a new `EXAM_SET` data file into `src/data/exam-set-N.ts`.
2. Import it from `src/data/sets.ts` and push it into `ALL_SETS`.

The dashboard, exam runner, and admin all key off `setId` so the new set is automatically wired in.

## Changing the database schema

The single source of truth is **`src/db/schema.ts`**. Drizzle inspects that
file and generates SQL migrations from it — you never write raw SQL by hand.

### The everyday flow

1. **Edit `src/db/schema.ts`** — add a column, a new table, an index, a default,
   etc. Use the helpers from `drizzle-orm/pg-core` (`pgTable`, `text`,
   `timestamp`, `jsonb`, `index`, …).

   Example: adding an `organisationId` column to the `attempt` table.
   ```ts
   export const attempt = pgTable("attempt", {
     // …existing columns
     organisationId: text("organisationId"),
   }, /* indexes */);
   ```

2. **Generate a migration** — Drizzle compares schema to the previous snapshot
   and writes a new SQL file under `drizzle/`:
   ```bash
   pnpm db:generate --name add_organisation_id
   ```
   That creates `drizzle/0001_add_organisation_id.sql` plus an updated snapshot
   in `drizzle/meta/`.

3. **Inspect the SQL** — open the file, sanity-check what it's going to do.
   Drizzle handles renames, drops, and type changes conservatively, so for
   destructive changes you may want to edit the SQL before running it.

4. **Apply the migration**:
   ```bash
   pnpm db:migrate
   ```
   This runs every pending migration in `drizzle/` against the database in
   `DATABASE_URL` and records them in the `__drizzle_migrations` table so they
   only run once.

5. **Commit both `schema.ts` and the new files under `drizzle/`** — the
   migration history is part of the repo.

### `db:push` vs `db:migrate`

- **`pnpm db:migrate`** — production-grade. Uses the SQL files under
  `drizzle/`. Reproducible. Use this on Supabase, staging, prod, and CI.
- **`pnpm db:push`** — diff schema → DB and apply directly, no migration
  files. Fine for local prototyping when you're iterating on shape, but
  **never use it on a shared database** — it skips history and can lose
  changes other branches added.

### Inspecting the database

```bash
pnpm db:studio
```

Drizzle Studio opens a local web UI against your Supabase DB — query rows,
edit data, watch the schema. Closes the gap when you don't want to crack open
the Supabase dashboard.

### Migration troubleshooting

- **"relation already exists"** — usually means an earlier `db:push` mutated
  the DB but left no migration record. Either drop the conflicting table
  manually in Supabase SQL editor, or wipe the DB and re-run `db:migrate`.
- **Connection hangs** — check the `DATABASE_URL` is the **transaction pooler**
  URL (port 6543), not the direct connection (5432). The pooler is
  serverless-friendly; the direct port limits concurrent connections and
  hangs the migrator.
- **`InvalidCatalogName: postgres"`** — there's a stray quote at the end of
  `DATABASE_URL`. Don't wrap the value in quotes inside `.env`.

## Creating an admin

Better-auth doesn't ship a self-serve "make me admin" UI (and rightly so).
The first admin is bootstrapped from the CLI; subsequent admins can be
created through the admin client API in code.

### Bootstrap the first admin

1. Sign up normally at `/signup` with the email you want to be the admin.
2. From the project root:
   ```bash
   pnpm promote-admin you@example.com
   ```
3. Sign out and back in (or refresh) — the **Admin** chip appears in the
   header and `/admin` becomes accessible.

The `promote-admin` script lives at `scripts/promote-admin.ts` and just runs:
```ts
db.update(user).set({ role: "admin" }).where(eq(user.email, email))
```

### Promoting / demoting from inside the app

Once you have one admin, you can promote others without leaving the browser
via the better-auth admin plugin (already wired up in `src/lib/auth-client.ts`):

```ts
import { authClient } from "@/lib/auth-client";

await authClient.admin.setRole({
  userId: "user_id_to_promote",
  role: "admin", // or "user" to demote
});
```

There's also `authClient.admin.banUser`, `unbanUser`, `removeUser`,
`createUser`, `listUsers`, and impersonation. See the
[admin plugin docs](https://www.better-auth.com/docs/plugins/admin) for the
full surface.

### Common gotchas

- **Promoting the same user twice** is a no-op — `role` is just a column on
  `user`. The script will still print success.
- **Creating an admin before any signup exists** will fail (no row to update).
  Sign up first, then promote.
- **Role lookup is cached for 5 minutes** by the better-auth session cookie
  cache (see `cookieCache` in `src/lib/auth.ts`). After promotion, the user
  may need to sign out / sign in to pick up the new role immediately. To
  shorten this, lower `cookieCache.maxAge` in `src/lib/auth.ts`.

## Scripts

| Script                | Purpose                                                                |
| --------------------- | ---------------------------------------------------------------------- |
| `pnpm dev`            | Dev server (Turbopack, capped at 2GB heap, kills strays first)         |
| `pnpm dev:webpack`    | Same but Webpack — uses less RAM than Turbopack on cold start          |
| `pnpm dev:lean`       | Webpack + 1.5GB heap cap — for very low-memory machines                |
| `pnpm kill`           | Kill any stray `next dev` / `next-server` processes                    |
| `pnpm clean`          | Wipe `.next/` build cache                                              |
| `pnpm build`          | Production build                                                       |
| `pnpm db:generate`    | Generate Drizzle migration from schema                                 |
| `pnpm db:migrate`     | Apply pending migrations                                               |
| `pnpm db:push`        | Push schema directly (no migration files)                              |
| `pnpm db:studio`      | Open Drizzle Studio                                                    |
| `pnpm promote-admin`  | Promote a user (by email) to admin role                                |

## Memory & dev-server hygiene

Next.js 16 ships with **Turbopack** as the default dev compiler. It's fast but
hungry — a single instance can hold **2–4 GB of RAM** while watching, and that
balloons quickly if more than one is running.

If your machine ever locks up:

1. `pnpm kill` — terminates any orphaned `next dev` / `next-server` processes.
2. `pnpm clean` — clears the `.next/` cache (it grows fast).
3. Switch to `pnpm dev:webpack` if Turbopack still feels heavy.

The `dev` script already:

- runs a `predev` hook that kills strays before starting,
- caps the Node heap at **2 GB** (`NODE_OPTIONS=--max-old-space-size=2048`),
- forces `MallocNanoZone=1` on macOS, which pins Node to the fast allocator.
  (If your shell exports `MallocNanoZone=0`, Node will use the slower legacy
  allocator and consume noticeably more memory.)

Rule of thumb: **never start a second `pnpm dev`** while another is running.
The port-conflict warning Next prints is misleading — it spawns a second
process that competes for memory rather than reusing the first.
