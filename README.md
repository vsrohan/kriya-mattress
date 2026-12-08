# Kriya Mattress (கிரியா மேட்ரஸ்)

**Sleep Better, Wake Better.**

This project is a mattress catalogue and enquiry website. Customers can browse published mattresses, review their listed prices and sizes, and send a product enquiry for the business team to follow up. It does not provide customer accounts, a cart, checkout, order tracking, admin dashboard or online payments.

## Brand

- Website: <https://kriyamattress.in>
- Logo: `frontend/public/brand/kriya-logo.jpg`
- Colours: forest green `#145C38`, olive `#668B45`, champagne gold `#C6A45C`, warm ivory `#FAF8F0`, white `#FFFFFF`, charcoal `#242820`

## Published catalogue

The public catalogue is limited to products and variants present in the supplied price list. The prices below are in INR; the source price list states that prices may change without prior notice.

| Mattress | Size | 6 inches | 8 inches |
| --- | --- | ---: | ---: |
| Ortho Latex | King, 78" × 72" | ₹28,000 | ₹31,000 |
| Ortho Latex | Queen, 78" × 60" | ₹23,000 | ₹25,000 |
| Ortho Latex | Double, 78" × 48" | ₹18,000 | ₹22,000 |
| Ortho Latex | Single, 78" × 36" | ₹14,000 | ₹15,500 |
| Fully Latex | King, 78" × 72" | ₹42,000 | ₹50,000 |
| Fully Latex | Queen, 78" × 60" | ₹38,000 | ₹44,000 |
| Fully Latex | Double, 78" × 48" | ₹32,000 | ₹38,000 |
| Fully Latex | Single, 78" × 36" | ₹21,000 | ₹25,000 |

The product price-list graphic is currently used in place of product photography because no verified product photos were found. Add genuine product image URLs through the database when available.

## Technology

- `frontend/`: Next.js App Router, React, Tailwind CSS
- `backend/`: Express API, TypeScript, Prisma, PostgreSQL
- Enquiries are stored in the database before the backend requests a transactional email from Resend.
- Legacy account, cart, order and payment tables remain in the database to protect existing records, but their APIs and website routes are removed.
- The legacy Expo project in `mobile/` is not included in this website's build or deployment and has not been refactored to this enquiry-only scope.

## Local development

1. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL` to your PostgreSQL connection string. Keep real credentials out of version control. Add Resend variables only if you have a current, rotated API key.
2. From `backend/`:

   ```text
   npm ci
   npm run build
   npm run prisma:push
   npm run prisma:seed
   npm run dev
   ```

Changing the Prisma provider does not copy data out of existing SQLite database files. Those files are left untouched; back up and explicitly migrate any existing product or enquiry records to PostgreSQL before switching the application over.
Run the catalogue seed only for a new/empty database; it upserts the supplied products and should not be run against imported catalogue data unless those updates are intended.

3. Copy `frontend/.env.example` to `frontend/.env.local` and set `NEXT_PUBLIC_API_URL=http://localhost:5001/api`.
4. From `frontend/`:

   ```text
   npm ci
   npm run dev
   ```

- Website: <http://localhost:3000>
- API health: <http://localhost:5001/api/health>

The backend API requires a database. Without working Resend credentials, it stores the enquiry and reports that email notification failed; it never reports an email as sent unless Resend confirms acceptance.

See [DEPLOYMENT.md](./DEPLOYMENT.md) for hosting, environment variables, migration precautions and production readiness.
