# חפירולוג

Fullstack MVP for paid Hebrew group-chat roast reports.

## What exists

- Next.js app router frontend, RTL Hebrew UI.
- Product landing page with generated placeholder branding/logo.
- Upload flow for WhatsApp `.txt` and `.zip` exports.
- Analyzer backend that parses WhatsApp exports, detects/accepts chat type, builds evidence packs, applies the `boys-group-chat-roast-analyzer` strategy, computes stats/topics/quotes/timeline/member profiles/awards, and writes JSON reports.
- Payment flow:
  - Real Stripe Checkout when `STRIPE_SECRET_KEY` is configured.
  - Stripe webhook endpoint at `/api/stripe/webhook` to mark reports as paid.
  - Dev/mock checkout when Stripe is not configured.
- Paid report route at `/reports/[id]` with per-report visual themes.
- Motion layer adapted from `nexu-io/motion-anything` ideas: count-up, decrypted text, click-spark, restrained reveal animation, reduced-motion support.
- Reusable analyzer skill included at `analyzer-skills/boys-group-chat-roast-analyzer/SKILL.md` and also installed locally as a Hermes skill.

## Run

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Stripe env

```bash
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
PRICE_ANALYSIS_ILS=2900
```

For local webhook testing:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

## Notes

This is a production-shaped MVP, not the final hosted product. For a real launch, add persistent DB/storage, background jobs for huge chats, auth/admin tools, privacy retention controls, and an LLM writing pass over the evidence packs.
