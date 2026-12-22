# Owner's guide

Everything here works from a phone browser. This page is public, so never write passwords or secrets in it.

## Every month: check the card rates
This matters most. People pay for correct answers, and banks change their cards often.

1. Open the bank's page for the card. The link is in the app: Wallet → tap the card → **Bank's page**.
2. If a rate changed, follow **Change a file** below to edit `rates.js`.
3. Update the date near the top: `const CHECKED = '22 Dec 2026';`

Start with the cards marked `seen: 'search'`. We couldn't open those banks' pages ourselves.

## Change a file
1. Open https://github.com/plasticmoneyedge/plasticmoneyedge.github.io, signed in as `plasticmoneyedge`.
2. Tap the file, then the pencil (**Edit**).
3. Change only the number you need. Keep every comma, quote and bracket.
4. Tap **Commit changes**.
5. Wait 2 minutes, open the website and check a payment on that card.

**Made a mistake?** Open the file, tap **History**, open the version before your change, copy it all, and paste it back over the file.

## Change a card's rate
In `rates.js`, search for the card's name. A cashback rule looks like this:

```
{ places: ['swiggy'], pct: 10, cap: 1500 }
```

| Part | Meaning |
| --- | --- |
| `pct: 10` | gives 10% back |
| `cap: 1500` | at most ₹1,500 a month |
| `min: 249` | only on payments of ₹249 or more |
| `pts: 4, per: 100` | 4 points on every ₹100 |
| `pv: 0.25` | one point is worth ₹0.25 |
| `fee: 500` | yearly fee, before GST |
| `waive: 200000` | fee is waived at ₹2,00,000 a year |

The top of `rates.js` explains every part.

## Change a price
1. In Razorpay, create a **new plan** with the new price. Old buyers stay on their old price.
2. In Cloudflare, change `PLAN_1`, `PLAN_6` or `PLAN_12` to the new plan's ID.
3. In `pro.js`, change `price` in the `PLANS` line.

Do all three on the same day. The app shows the price in `pro.js`, but Razorpay takes the price in its plan. They must match.

## Refund a buyer
1. In Razorpay, open **Payments** and find the payment by email or reference.
2. Tap **Refund**.
3. Open **Subscriptions**, find theirs, and **Cancel** it so it doesn't charge again.
4. To end Pro too, open the worker in Cloudflare → Settings → Variables, and add their email to `BLOCKED`. Separate emails with commas. The app follows the next day it is opened.

Remove their email from `BLOCKED` if they buy again.

## Someone says Pro isn't working
1. Ask which email they signed in with. A different email is the usual reason.
2. Look for that email in Razorpay → Subscriptions. It should be **Active** or **Authenticated**.
3. If it is, ask them to sign out and sign in again.
4. If sign-in doesn't open, they may be inside Instagram. Ask them to open the website in Chrome.

## Someone says "this phone has already used its free trial"
Each phone gets one free trial. If it is an honest mistake, such as a shared family phone, make them a free key as below. Anyone with a plan can sign in on any phone.

## Give someone Pro for free
1. On a computer, open your file `plastic-money-edge-key-maker.html` in Chrome and paste your private key. The file isn't on the website, so keep a copy with your private key.
2. Choose the plan and start date. Type `gift` and their name as the reference.
3. Send them the message it makes.

To switch a key off, add its 5-letter ID to `blocked` in `pro.js`, for example `blocked: ['K3X9Q']`.

## Your details on the policy pages
In `pro.js`, fill in `owner: { name: '', email: '', phone: '', address: '' }`. Everyone can see these.

## After the trial: lock the app or keep a free plan
In `pro.js`:
- `lock: true`: without a plan, the app shows only the plans screen. The website's demo and calculators stay free.
- `lock: false`: the app keeps working, but compares only 3 cards.

## Switch plans off
In `pro.js`, set `auto: ''` (and `upi: ''` if you use it). Plans disappear and every feature becomes free. **Autopays that are already running keep charging**, so first cancel them in Razorpay and refund the unused days.

## Keep safe
- Turn on two-step sign-in for GitHub, Google, Cloudflare and Razorpay. Keep the recovery codes on paper.
- Keep two copies of the private key file. Anyone who has it can make free Pro keys.
- If it leaks or gets lost, all keys must be replaced. Ask a developer to make a new pair.
- Razorpay, Google and your bank will never ask for your password or OTP by phone.

## Money and tax
Download the payments report from Razorpay every month and keep it. Ask a CA when you need GST registration and how to show this income.
