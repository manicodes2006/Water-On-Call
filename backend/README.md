# Water On Call — Backend API

Node.js / Express / MongoDB backend implementing the core modules from the project documentation:
Customer, Vendor, Delivery Partner, and Admin.

## Tech Stack
Node.js, Express.js, MongoDB (Mongoose), JWT auth, bcrypt, Razorpay-ready, Cloudinary-ready.

## Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and fill in at minimum:
- `MONGO_URI` — a MongoDB Atlas connection string (Atlas free tier works fine)
- `JWT_SECRET` — any long random string

```bash
npm run seed   # creates one admin login: admin@wateroncall.com / Admin@123
npm run dev    # starts on http://localhost:5000
```

Health check: `GET /api/health` — confirms the server is up and DB is connected.

## Deployment (Render / Railway) — avoiding the crash you hit before

The #1 cause of crashes on these platforms is a **missing `MONGO_URI`** in the platform's
environment variable dashboard (not just your local `.env`, which never gets uploaded).
This backend now fails with a clear message instead of crashing silently — check your
deploy logs for `FATAL: MONGO_URI is not set` if it won't start.

Steps:
1. Push this backend to its own GitHub repo (or a `backend/` subfolder).
2. On Render/Railway: **Settings → Environment → Add Variable** for every key in `.env.example`.
3. Set the build command to `npm install` and start command to `npm start`.
4. Redeploy after adding env vars — they don't apply retroactively to a running instance.

## API Structure

| Module | Base path | Auth role |
|---|---|---|
| Auth | `/api/auth/*` | public (register/login), then per-role |
| Customer | `/api/customer/*` | `customer` |
| Vendor | `/api/vendor/*` | `vendor` |
| Delivery | `/api/delivery/*` | `delivery` |
| Admin | `/api/admin/*` | `admin` |

All protected routes require `Authorization: Bearer <token>` from the corresponding login endpoint.

### Key flows implemented
- **Customer**: register/login, manage addresses, browse vendors by pincode, compare product prices across vendors, place instant/scheduled/subscription orders, track orders, cancel, wallet top-up, coupon redemption, post-delivery reviews.
- **Vendor**: register (pending admin approval), manage products/stock, view & update order status (placed → confirmed → preparing → out_for_delivery), assign delivery partner, view earnings (commission auto-deducted), request withdrawal, analytics (orders, revenue, top products).
- **Delivery Partner**: register (pending approval), toggle availability, view/accept unassigned orders, update live location, mark out_for_delivery/delivered with proof of delivery, earnings, attendance.
- **Admin**: dashboard KPIs, approve/reject/suspend vendors and delivery partners, manage customers, view all orders, create/toggle coupons, revenue & top-vendor reports.

## What's intentionally NOT in this MVP
Per the full documentation, these are business/ops items or later-roadmap features, not day-1 code:
GST/KYC document verification workflows (fields exist in the schema, verification UI is a v2 item),
drone delivery, IoT dispensers, WhatsApp/voice ordering, franchise/white-label platform, government
partnerships. Payment gateway (Razorpay) and file upload (Cloudinary) are wired for env vars but use
simplified logic (COD/wallet by default) — swap in real Razorpay order verification before going live.

## Next steps
1. Test all endpoints against a real MongoDB Atlas cluster (Postman collection recommended).
2. Build the Next.js frontend consuming this API (in progress — next deliverable).
3. Add the demand-forecasting ML feature once core CRUD is verified working end-to-end.
