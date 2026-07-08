# Reno Notice Board

A full CRUD Notice Board built with **Next.js (Pages Router)**, **Prisma**, and a hosted **MySQL** database, deployed on **Vercel**.

- **Live app:** _add your Vercel URL here_
- **Repository:** _add your GitHub URL here_

## Features

- Responsive card list of all notices (phone and desktop).
- Create / edit through a single shared form (`components/NoticeForm.js`) that pre-fills when editing.
- Delete with a confirmation dialog (`components/ConfirmDialog.js`).
- Category (`Exam` / `Event` / `General`) and priority (`Normal` / `Urgent`) fields, plus an optional image.
- **Urgent notices always sort above Normal ones**, done in the database via Prisma's `orderBy` (see "How ordering works" below) — not by sorting in the browser.
- All writes go through API routes under `pages/api/notices/`, with **server-side validation** independent of the client form.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js, Pages Router |
| ORM | Prisma |
| Database | MySQL-compatible, hosted free tier (TiDB Cloud recommended) |
| Hosting | Vercel (Hobby/free tier) |
| Styling | Tailwind CSS |

## Project structure

```
pages/
  index.js                 # Notice list (GET, renders cards)
  notices/new.js            # Create form
  notices/[id]/edit.js      # Edit form (SSR-loads existing notice)
  api/notices/index.js      # GET (list), POST (create)
  api/notices/[id].js       # GET (one), PUT/PATCH (update), DELETE
components/
  Layout.js, NoticeCard.js, NoticeForm.js, ConfirmDialog.js
lib/
  prisma.js                 # Prisma client singleton
  validateNotice.js         # Shared server-side validation
prisma/
  schema.prisma
  seed.js                   # Optional demo data
```

## How ordering works

The list query is:

```js
prisma.notice.findMany({
  orderBy: [{ priority: "desc" }, { publishDate: "desc" }],
});
```

`priority` is stored as the string `"Normal"` or `"Urgent"`. Alphabetically `"Urgent" > "Normal"`, so ordering `desc` reliably places every Urgent notice above every Normal notice, entirely inside the database query. Within each priority group, notices are ordered by most recent `publishDate`.

## Validation

`lib/validateNotice.js` is called from **inside** both API routes (`POST` and `PUT`), so a request sent directly to the API (bypassing the browser form) is still rejected if invalid:

- `title` and `body` must be non-empty strings.
- `category` must be one of `Exam`, `Event`, `General`.
- `priority` must be one of `Normal`, `Urgent`.
- `publishDate` must parse to a valid date.
- `image`, if present, must be a `data:image/...` URL under ~3MB.

Invalid requests get `400` with a `fields` object describing each error. The form also validates client-side for instant feedback, but that is a UX convenience only — it is not relied on for correctness.

## Image handling

Images are uploaded as base64 **data URLs** and stored directly in a `LONGTEXT` column, instead of being written to the server's filesystem. This was a deliberate choice: Vercel's filesystem is read-only/ephemeral at runtime, so saving uploaded files to disk would not persist between requests or deployments. Storing the (size-limited) image inline in the DB keeps everything working correctly on the free tier without needing a separate object-storage service.

## Running locally

1. **Clone and install**
   ```bash
   git clone <your-repo-url>
   cd notice-board
   npm install
   ```

2. **Create a free hosted MySQL database** — [TiDB Cloud](https://tidbcloud.com) Serverless tier is recommended (no credit card required). Neon or Supabase (Postgres) also work if you switch the Prisma `provider` accordingly.

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # then edit .env and set DATABASE_URL to your connection string
   ```

4. **Push the schema to your database**
   ```bash
   npx prisma db push
   ```

5. **(Optional) Seed some demo notices**
   ```bash
   npm run seed
   ```

6. **Run the dev server**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000.

## Deploying

1. Push this repository to a **public** GitHub repo.
2. Import it into [Vercel](https://vercel.com) (free/Hobby tier).
3. Add the `DATABASE_URL` environment variable in the Vercel project settings (same value as your local `.env`).
4. Deploy. Vercel runs `prisma generate` automatically via the `postinstall` script, and `next build` runs `prisma generate` again as a safety net.
5. Make sure the deployment is set to **public** (no Vercel login/SSO required to view it).

## What I'd improve with more time

- Move image storage to a dedicated object store (e.g. Vercel Blob or Cloudinary's free tier) instead of base64-in-DB, and add server-side image resizing — the current approach is simple and reliable but not ideal for many/large images.
- Add pagination or infinite scroll once the notice count grows large, plus search/filter by category.
- Add optimistic UI updates on delete/create instead of refetching, and toast-style success/error feedback.
- Add automated tests for the API routes (validation edge cases, ordering) using something like Vitest + a test database.
- Soft-delete (with an `archivedAt` field) instead of hard delete, so notices can be recovered.

## Where and how AI was used

AI (Claude) was used to scaffold the project: generating the Prisma schema, the API route handlers, the shared validation module, the React form/list components, and this README, based on the assignment's exact requirements (Pages Router, Prisma + hosted MySQL, server-side validation, DB-level Urgent-first ordering, confirm-before-delete, responsive cards). All AI-generated code was reviewed, adjusted, and is understood in full — nothing was used as an unreviewed black box. No AI-generated notice *content* is shown to end users other than the optional seed/demo data in `prisma/seed.js`, which is clearly placeholder text for testing.
