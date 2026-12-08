# Kriya Mattress deployment guide

## Application scope and architecture

This is a product catalogue and enquiry website. It has no customer registration, login, cart, checkout, order tracking, admin dashboard or online payment integration.

- Deploy `frontend/` as a Next.js project on Vercel.
- Deploy `backend/` as a separate, long-running Node.js service. The Express API is not deployed as Vercel serverless functions.
- The backend uses Prisma with PostgreSQL. Supply the connection string through `DATABASE_URL`; never commit database credentials.
- Changing the Prisma provider does not copy data from the existing SQLite database files in `backend/prisma/`. Those files are left untouched. Back up and explicitly migrate any product or enquiry data that must be retained before switching the application to PostgreSQL.
- Legacy account, cart, order and payment tables remain in the Prisma schema/database to avoid destructive data loss. Their APIs and website routes are removed; the enquiry website does not create or expose those records.

No hosting account, production database or Vercel project has been configured from this workspace. Do not deploy until the required credentials and external service setup are ready.

## Environment variables

`backend/.env.example` and `frontend/.env.example` contain blank variable assignments only. Use local untracked environment files for development and host secret settings in production.

### Backend service

| Variable | Required | Configuration |
| --- | --- | --- |
| `NODE_ENV` | Yes | `production` on the API host. |
| `PORT` | Host-specific | Use the port injected by the host. |
| `DATABASE_URL` | Yes | PostgreSQL connection string supplied by the database host. |
| `CORS_ORIGIN` | Yes in production | Exact website origin, e.g. `https://kriyamattress.in`. Add `https://www.kriyamattress.in` only if that origin is used. |
| `RESEND_API_KEY` | For email | Private Resend key. Keep it only in backend secrets; never add a `NEXT_PUBLIC_` prefix. |
| `RESEND_FROM_EMAIL` | For email | `orders@kriyamattress.in`, after confirming the sender remains verified in Resend. |
| `OWNER_EMAIL` | For email | `kriyamattress@gmail.com`. |

### Vercel frontend

| Variable | Required | Configuration |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | HTTPS API base URL ending in `/api`, e.g. `https://<api-host>/api`. This is a public URL, not a secret. |

The Resend key shown in the previously supplied screenshot must be revoked and replaced before live email testing or production use.

## Local development

1. Copy `backend/.env.example` to `backend/.env`. Set `DATABASE_URL` to a PostgreSQL connection string from your database provider. Add the Resend variables only if a current key is configured.
2. From `backend/`, run:

   ```text
   npm ci
   npm run build
   npm run prisma:push
   npm run prisma:seed
   npm run dev
   ```

3. Copy `frontend/.env.example` to `frontend/.env.local` and set `NEXT_PUBLIC_API_URL=http://localhost:5001/api`.
4. From `frontend/`, run:

   ```text
   npm ci
   npm run dev
   ```

The site runs at `http://localhost:3000`; the API health check is `http://localhost:5001/api/health`.

The checked-in migrations are incremental and do not include an initial schema migration. For a new PostgreSQL database, use `npm run prisma:push` to create the current schema; do not use `prisma migrate deploy` on an empty database. The build generates Prisma Client from the current schema. Run the catalogue seed only when appropriate: it publishes the two products and variants in the supplied price list, while other product rows are retained but hidden.

Existing SQLite data is not transferred by changing `DATABASE_URL` or running `prisma db push`. Keep the SQLite files and backups intact, and complete a separately planned export/import to PostgreSQL before cutover if existing records need to be retained.

## Vercel frontend setup

1. Push the project to a private GitHub repository after checking that `.env` files and secrets are excluded.
2. In Vercel, import the repository and set **Root Directory** to `frontend`.
3. Select the Next.js framework preset, Node.js 22.x, and build command `npm run build`.
4. Add `NEXT_PUBLIC_API_URL` in the Vercel project's environment settings. Use the HTTPS URL of the separately deployed API followed by `/api`.
5. Add `kriyamattress.in` in **Project Settings → Domains**. Follow the DNS records Vercel displays at the domain provider; do not change DNS based on guesses. Add and redirect `www.kriyamattress.in` only if desired.
6. Configure the API's `CORS_ORIGIN` with the exact production website origin.
7. Redeploy after setting environment variables or updating domains.
8. Verify the home page, catalogue, product pages, enquiry form, `robots.txt`, and `sitemap.xml` after HTTPS is active.

The frontend depends on the deployed API for catalogue pages and the sitemap. A missing or unreachable API is an error condition; the website does not substitute fake product or enquiry responses.

## Backend and database hosting

1. Create a separate Node.js 22 web service on a host that supports a continuously running Express process.
2. Configure its root directory as `backend/`.
3. Build with:

   ```text
   npm ci
   npm run build
   ```

4. Start with `npm start`.
5. Set the backend environment variables above, including the PostgreSQL `DATABASE_URL`.
6. For a new empty database, apply the current Prisma schema once with `npm run prisma:push`, then run `npm run prisma:seed` if the catalogue data has not already been imported. Do not run schema pushes on every service startup.
7. Test `https://<api-host>/api/health`, `GET /api/products`, and `GET /api/products/kriya-ortho-latex-mattress`.

The in-memory enquiry rate limiter is suitable only for a single API instance. If the service is scaled horizontally, move rate-limit state to a shared store before increasing instance count.

## Enquiry email behavior

- The API validates the customer name, Indian mobile number, email, published product, selected variant, quantity and message.
- It stores the enquiry before calling Resend and records whether Resend confirmed an email ID.
- A failed or unconfirmed notification is reported as an error to the customer; the API does not claim delivery. The saved enquiry remains available in the database for recovery.
- Resend credentials belong only on the backend host. The email `Reply-To` is the customer's submitted address.
- Provider acceptance confirms that Resend accepted the request; it does not guarantee inbox delivery.

Before a live test, revoke the screenshot-exposed key and create a replacement in Resend. Then configure the key on the backend only and submit one clearly identified test enquiry.

## Deployment readiness

- Frontend build, backend build, live API access, database connectivity, Resend delivery and production-domain behavior must be verified against the actual deployment environment.
- The project has not been deployed and no production environment variables or credentials have been provisioned.
- The available artwork includes the official price-list image but no verified individual product photographs; the catalogue currently uses that price-list image.
- There is no automated shared rate-limit store or PostgreSQL migration in the current codebase.
- Next.js 16 currently builds with the project's React 18 dependencies but prints a deprecation warning; plan a tested React 19 upgrade before moving to Next.js 17.
