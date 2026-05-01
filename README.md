# Thelma's Data Hub 📱

A mobile-first data bundle reselling app for Ghana — built with **Next.js 14**, **Firebase**, **Paystack**, and **Tailwind CSS**.

## Features

- 🔍 **Auto-detects network** (MTN / Telecel / AT) from phone prefix
- 📦 **Bundle grid** with 6 packages per network
- 💳 **Paystack payment** — real GHS checkout
- 🔥 **Firebase Firestore** — stores every transaction with live status
- ✅ **Transaction status checker** — query by ID or Paystack reference
- 📱 **Mobile-first** — sticky bottom CTA, smooth animations

---

## Project Structure

```
thelmas-data-hub/
├── app/
│   ├── layout.tsx                   # Root layout (fonts, metadata)
│   ├── page.tsx                     # Home page (tab navigation)
│   ├── globals.css                  # Design tokens + global styles
│   └── api/
│       ├── initiate-payment/route.ts  # POST: start Paystack checkout
│       ├── verify-payment/route.ts    # GET: verify & update transaction
│       └── check-transaction/route.ts # GET: look up transaction by ID/ref
├── components/
│   ├── BuyTab.tsx         # Main purchase flow
│   ├── BundleCard.tsx     # Individual bundle card
│   ├── NetworkLogo.tsx    # Network colour pill/logo
│   ├── StatusTab.tsx      # Transaction status checker
│   └── SuccessScreen.tsx  # Post-payment success screen
├── lib/
│   ├── data.ts            # Networks, bundles, helper functions
│   ├── firebase.ts        # Client-side Firebase SDK
│   ├── firebase-admin.ts  # Server-side Firebase Admin SDK
│   └── paystack.ts        # Paystack API helpers
├── types/
│   └── index.ts           # Shared TypeScript types
└── .env.local.example     # Environment variable template
```

---

## Quick Start

### 1. Clone & install

```bash
git clone <your-repo>
cd thelmas-data-hub
npm install
```

### 2. Set up Firebase

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project (e.g. `thelmas-data-hub`)
3. Enable **Firestore Database** (start in test mode)
4. Go to **Project Settings → General** → copy your Web App config
5. Go to **Project Settings → Service Accounts → Generate new private key** — download the JSON

### 3. Set up Paystack

1. Sign up at [paystack.com](https://paystack.com)
2. Go to **Settings → API Keys & Webhooks**
3. Copy your **Test Secret Key** (starts with `sk_test_`)
4. Set your **Callback URL** to: `https://yourdomain.com/api/verify-payment`

### 4. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in `.env.local` with your Firebase config and Paystack secret key.

For `FIREBASE_SERVICE_ACCOUNT_KEY`, minify the downloaded JSON into a single line:
```bash
cat serviceAccountKey.json | tr -d '\n' | pbcopy   # macOS
```
Then paste it as the value in `.env.local`.

### 5. Run locally

```bash
npm run dev
# → http://localhost:3000
```

---

## Firestore Schema

### Collection: `transactions`

| Field         | Type     | Description                              |
|---------------|----------|------------------------------------------|
| `id`          | string   | Firestore document ID                    |
| `phone`       | string   | Recipient phone number (e.g. `0541234567`) |
| `network`     | string   | `mtn` \| `telecel` \| `at`              |
| `bundleId`    | string   | e.g. `mtn_2gb`                           |
| `bundleLabel` | string   | Human-readable, e.g. `2GB / 3 Days`     |
| `amount`      | number   | Price in GHS                             |
| `status`      | string   | `pending` \| `success` \| `failed`      |
| `paystackRef` | string   | Paystack transaction reference           |
| `createdAt`   | string   | ISO 8601 timestamp                       |
| `updatedAt`   | string   | ISO 8601 timestamp                       |

---

## Payment Flow

```
User fills phone + bundle
        │
        ▼
POST /api/initiate-payment
  → Creates pending transaction in Firestore
  → Calls Paystack initialize API
  → Returns authorizationUrl
        │
        ▼
User is redirected to Paystack checkout page
        │
        ▼ (after payment)
Paystack redirects to /api/verify-payment?ref=<reference>
  → Calls Paystack verify API
  → Updates transaction status in Firestore
  → Redirects user to /?txn=<id>&status=success
        │
        ▼
Success screen shown to user
```

---

## Deploying to Vercel

```bash
npm i -g vercel
vercel
```

Add all environment variables from `.env.local` to your Vercel project settings.

> **Important**: Change `NEXT_PUBLIC_APP_URL` to your production URL and switch `PAYSTACK_SECRET_KEY` from `sk_test_` to `sk_live_` in production.

---

## Adding Real Data Delivery

Once a payment is confirmed in `verify-payment/route.ts`, you can call your data provider's API to actually deliver the bundle. Look for this comment in the file and add your delivery logic:

```typescript
// ✅ Payment confirmed! Trigger data delivery here.
// e.g. await deliverData({ phone, network, bundleId });
```

Popular data API providers in Ghana: **VTPass**, **DataStation**, **Husmo**.

---

## License

MIT — built for Thelma's Data Hub 🇬🇭
