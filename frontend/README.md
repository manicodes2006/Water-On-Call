# Water On Call — Frontend

Next.js (App Router) + TypeScript + Tailwind CSS frontend, consuming the backend API you already have running.

## Stack
Next.js 16 (App Router), TypeScript, Tailwind CSS, Axios, React Context (auth + cart state), react-hot-toast, lucide-react icons.

## What's included
Four separate apps, each with its own login (and register where applicable), routed by role:

| App | Routes | Key features |
|---|---|---|
| **Customer** | `/customer/*` | Register/login, browse vendors by pincode, view products, cart (single-vendor), checkout with address + coupon + COD/wallet payment, live order tracking (polls every 10s), order history, wallet top-up & transaction history, post-delivery reviews |
| **Vendor** | `/vendor/*` | Register (pending approval) / login, dashboard analytics (orders, revenue, top products), product CRUD, order pipeline (placed to confirmed to preparing to out_for_delivery), earnings + withdrawal requests |
| **Delivery Partner** | `/delivery/*` | Register/login, online/offline toggle, accept unassigned orders, update delivery status, earnings, daily attendance |
| **Admin** | `/admin/*` | Login (seeded account), platform KPI dashboard, vendor approval/suspension, delivery partner approval, full order oversight table, coupon creation/toggle, customer account management |

## Setup

```bash
cd frontend
npm install
```

Confirm `.env.local` matches your backend URL:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Open http://localhost:3000 — you'll land on the role-selection home page.

## Important: run the backend first

This frontend does nothing on its own. Start the backend first:
```bash
cd ../backend
npm run dev
```
Then start the frontend in a separate terminal.

## Trying each role (in order)

1. Customer: Register at /customer/register. You won't see vendors until one is approved (step 3).
2. Vendor: Register at /vendor/register - you'll see "pending admin approval", which is correct.
3. Admin: Login at /admin/login with admin@wateroncall.com / Admin@123 (from backend seed) -> Vendors tab -> Approve the pending vendor.
4. Log back in as that vendor -> Products tab -> add a product (e.g. "Bisleri 20L Jar", price 60, stock 50).
5. Log in as the customer -> browse vendors (search without a pincode filter first) -> add to cart -> checkout.
6. Delivery Partner: Register at /delivery/login (inline registration) -> get approved by admin -> once an order reaches "preparing" status, it shows up under Available Orders.

## Known simplifications for this MVP
- Cart is single-vendor at a time (adding from a different vendor clears the cart).
- Order tracking polls every 10 seconds rather than using WebSockets.
- Payment is COD/wallet only in the UI - Razorpay env vars exist on the backend but aren't wired into checkout yet.
- No Google Maps integration yet - addresses are entered as text.

## Next steps (priority order)
1. Test the full flow end-to-end locally (steps above).
2. Add Razorpay checkout once COD flow is verified working.
3. Google Maps for address picking + live delivery partner location.
4. Demand-forecasting ML feature, once core CRUD is proven solid.
