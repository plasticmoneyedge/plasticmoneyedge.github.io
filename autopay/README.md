# Turn on sign-in and autopay

You need three free accounts. **Google Cloud** lets people sign in with their email. **Cloudflare** runs `worker.js`. **Razorpay** takes the money, and charges a fee on each payment (check its current rates for Subscriptions).

Use a computer if you can. Menu names may change a little.

## 1. Google sign-in
1. Open console.cloud.google.com and create a project named `Plastic Money Edge`.
2. APIs & Services → OAuth consent screen. Choose **External**, add the app name, your support email and the website, then **Publish**.
3. Credentials → Create credentials → OAuth client ID → **Web application**.
4. Under **Authorised JavaScript origins**, add `https://plasticmoneyedge.github.io`.
5. Copy the **Client ID** (ends in `.apps.googleusercontent.com`). You don't need the client secret.

## 2. Razorpay
1. Fill in `owner` in `pro.js` first. Razorpay checks the website's contact, terms, refund and privacy pages.
2. Sign up at razorpay.com, finish KYC, and ask for **Subscriptions** to be switched on.
3. Switch to **Test mode**.
4. Subscriptions → Plans → create three plans in INR: ₹100 every 1 month, ₹400 every 6 months, ₹666 every 1 year. Copy each plan's ID (`plan_…`).
5. Account & Settings → API keys → generate a key. Copy the Key ID and the Key Secret.

## 3. Cloudflare
1. Sign up at cloudflare.com. Workers → Create Worker → name it `pme-autopay` → Deploy.
2. Edit code, replace everything with `worker.js`, Deploy.
3. Storage → KV → create a namespace named `pme-users`. In the worker's Settings → Bindings, add it as a **KV namespace** with the variable name `DB`.
4. In Settings → Variables and Secrets, add these as **Secret**:

| Name | Value |
| --- | --- |
| `GOOGLE_ID` | the Client ID from step 1 |
| `RZP_ID`, `RZP_SECRET` | the Razorpay key |
| `PRO_SECRET` | the owner's private key file |
| `PLAN_1`, `PLAN_6`, `PLAN_12` | the three plan IDs |

5. Copy the worker's address (`https://pme-autopay.….workers.dev`).

## 4. The website
1. In `pro.js`, set `auto` to the worker's address and `google` to the Client ID.
2. In `app.html`, find `connect-src 'self'` near the top and add the worker's address after it, with a space before it. Without this, the browser blocks sign-in. `node test.js` checks it.
3. In Test mode, on your own phone: sign in, start autopay, cancel it, then sign in on a second phone. Check that each step shows in the Razorpay dashboard.
4. Make the plans and API key again in Razorpay's **Live** mode and change them in Cloudflare.
5. Make one real payment, cancel it and refund it.

If you change a price, make a new Razorpay plan too. `pro.js` is only what people see. The Razorpay plan is what they pay.

Never put `RZP_SECRET` or `PRO_SECRET` in this repository or in a chat.
