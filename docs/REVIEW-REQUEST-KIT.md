# Review request kit: Mobile Tyre Runner

Roadmap Day 8, item 1. Set up 25 Dec 2026. The aim is a steady flow of genuine Google reviews by asking every customer once, straight after the job, with a link that opens the review box directly.

## 1. The review link

**https://mobiletyrerunner.com/review**

- It opens Google's "write a review" box for the business profile (it forwards to `https://g.page/r/CYRQVM-MCtgoEBM/review`).
- `/reviews` works too, in case someone types it that way.
- It is a temporary (302) redirect, so the destination can be changed later in one place without reprinting anything. It is set in `vercel.json`, `src/worker.js` and `server.js`.
- **It works once this change is deployed.** Until then, use the Google link above directly.

## 2. QR code

- `docs/review-qr.png` (for phones, WhatsApp, print) and `docs/review-qr.svg` (for a printer or sign maker; scales to any size).
- It points to `https://mobiletyrerunner.com/review`, so it keeps working even if the Google link changes.
- Ideas: a sticker inside the van's rear door, on the card reader, on a receipt or business card. Print it at least 2.5 cm wide, with the words "Happy with the job? Scan to leave a review".
- Test it with a phone camera after the deploy.

## 3. When and how to ask

- **Ask in person at the end of the job**, while the customer is still there and happy: "If you've got a minute later, a Google review really helps a small business like ours. I'll send you the link."
- **Send the link within an hour**, on the same channel the customer used (WhatsApp if they messaged, SMS if they called).
- **Send one reminder at most**, 2–3 days later, only if they said yes and haven't reviewed. Never more than that.
- Keep a simple note (phone or paper) of who was asked, so nobody gets asked twice.

## 4. Message templates

Replace `[Name]` with the customer's first name. Keep messages short; long messages get ignored.

**WhatsApp (after the job)**
> Hi [Name], thanks for choosing Mobile Tyre Runner today. If you have a minute, we'd really appreciate a quick Google review. It helps other drivers find us: https://mobiletyrerunner.com/review
> Thanks again, and drive safe!

**SMS (after the job)**
> Hi [Name], thanks for using Mobile Tyre Runner today. A quick Google review would really help us: https://mobiletyrerunner.com/review

**Roadside or emergency job** (the customer may be stressed; send it later the same day)
> Hi [Name], hope you got home OK after today. Thanks for calling Mobile Tyre Runner. If you have a moment, a Google review would mean a lot to us: https://mobiletyrerunner.com/review

**Reminder (once only, 2–3 days later)**
> Hi [Name], just a gentle reminder in case you missed it. Here's the review link if you have a minute: https://mobiletyrerunner.com/review. No worries if not, and thanks again!

**Tip:** save the WhatsApp message as a Quick Reply in WhatsApp Business (Settings → Business tools → Quick replies, shortcut `/review`), so it can be sent in two taps.

## 5. Replying to reviews

Reply to **every** review on Google within a few days. Google shows replies to everyone, and new customers read them.

**Positive review**
> Thanks [Name]! Glad we could get you back on the road so quickly. Hope we don't see you again too soon, but we're here 24/7 if you need us.

Mention the job or town naturally where it fits (for example "Glad the puncture repair in Beeston went smoothly"). Write each reply in your own words, not the same text every time.

**Negative or mixed review**
> Hi [Name], thanks for the feedback, and sorry to hear [issue]. That's not the standard we aim for. Please give us a call on 07923 141938 so we can put it right.

Stay calm and polite, never argue in public, and don't share the customer's personal details. Take the conversation to a phone call.

## 6. The rules (important)

These come from Google's review policies and, in the UK, the Digital Markets, Competition and Consumers Act 2024 (fake and hidden-incentive reviews are banned).

- ✅ Ask **every** customer, happy or not.
- ❌ Don't offer discounts, gifts or anything else in return for a review.
- ❌ Don't ask only the happy customers, and don't send unhappy ones somewhere else ("review gating").
- ❌ Don't write reviews yourself, or ask family, friends or staff to.
- ❌ Don't buy reviews or use review-swap groups.
- ❌ Don't review from the business's own phone or Wi-Fi with a customer's account.

Breaking these can get reviews removed or the profile suspended.

## 7. Keeping the website in step

The website shows the Google rating, the review count and a few real reviews. Every month or so:

1. Check the rating and count on the Google profile.
2. Update `REVIEWS.rating`, `REVIEWS.count` and, if wanted, add new reviews word for word to `REVIEWS.items` in `_build/generate.js`.
3. Run `node _build/generate.js`, then commit and deploy.

The site deliberately has no star-rating (`aggregateRating`) markup for the business's own reviews, because Google doesn't show stars for that on local business pages.
