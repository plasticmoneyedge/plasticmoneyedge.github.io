# Turn on autopay

You need two free accounts: Razorpay (takes the money) and Cloudflare (runs `worker.js`). Razorpay charges a fee on each payment. Check its current rates for Subscriptions.

## 1. Razorpay
1. Sign up at razorpay.com, finish KYC, and ask for **Subscriptions** to be switched on. Razorpay checks that the website has terms, refund, privacy and contact pages.
2. Start in **Test mode**.
3. Subscriptions → Plans → create three plans in INR:
   - ₹100, every 1 month
   - ₹400, every 6 months
   - ₹666, every 1 year
4. Copy each plan's ID (`plan_…`).
5. Account & Settings → API keys → generate a key. Copy the Key ID and the Key Secret.

## 2. Cloudflare
1. Sign up at cloudflare.com. Workers → Create Worker → name it `pme-autopay` → Deploy.
2. Edit code, replace everything with `worker.js`, Deploy.
3. Settings → Variables and Secrets. Add these, all as **Secret**:
   `RZP_ID`, `RZP_SECRET`, `PRO_SECRET` (the owner's private key file), `PLAN_1`, `PLAN_6`, `PLAN_12`
4. Copy the worker's address (`https://pme-autopay.….workers.dev`).

## 3. The website
In `pro.js`, set `auto` to that address. Pay in Test mode on your own phone: approve, see Pro turn on, then cancel. Check that each step also shows in the Razorpay dashboard. Then make the plans and API key again in Live mode and change the settings in Cloudflare.

If you change a price, make a new Razorpay plan too. The price in `pro.js` is only what people see. The Razorpay plan is what they pay.

Never put `RZP_SECRET` or `PRO_SECRET` in this repository or in a chat.
