# Google Ads and GA4 conversion tracking: set-up guide

Container: **GTM-NR4KJX53** · Site: mobiletyrerunner.com · About 30–40 minutes.

The website already sends these events to the dataLayer (in `script.js`). Nothing else needs to change on the site.

| Event | When it fires | Data sent with it |
|---|---|---|
| `phone_click` | Someone taps any `tel:` link (the call buttons and phone numbers) | `click_location`, `contact_method`, `page_path` |
| `whatsapp_click` | Someone taps any WhatsApp link (buttons, floating button, footer) | `click_location`, `contact_method`, `page_path` |
| `callback_request` | Someone submits the quote form (WhatsApp then opens with their details) | `click_location` (= `form`), `contact_method`, `form_page`, `form_service`, `user_data` |

`click_location` is one of: `header`, `hero`, `sticky_callbar`, `floating_whatsapp`, `cta`, `form`, `footer` or `content`.
`user_data` holds the customer's phone (E.164), first and last name, and postcode, for enhanced conversions. The event also sends `tyre_size_given` (`yes`/`no`).
Every tag still follows the visitor's cookie choice (Consent Mode v2 is already on the site).

---

## Step 1: Create the conversion actions in Google Ads

Go to **Google Ads → Goals → Conversions → Summary → + New conversion action → Website**. Enter `mobiletyrerunner.com`, then choose **Add a conversion action manually**.
Create these three:

| Name | Goal category | Value | Count |
|---|---|---|---|
| Calls from website | Phone call lead | Don't use a value (or a fixed lead value) | One |
| WhatsApp lead | Contact | Same as above | One |
| Callback form | Submit lead form | Same as above | One |

For each one, open **Tag setup → Use Google Tag Manager** and copy the **Conversion ID** (the same for all three) and the **Conversion label** (different for each one).

## Step 2: Import the ready-made tags into GTM

1. **GTM → Admin → Import Container**, then choose `docs/gtm/mobile-tyre-runner-gtm-import.json`.
2. Workspace: **Existing (Default Workspace)**. Option: **Merge → Rename conflicting tags, triggers and variables**.
3. Confirm. The import adds:
   - **3 triggers:** `CE - phone_click`, `CE - whatsapp_click`, `CE - callback_request`
   - **3 Google Ads conversion tags**, one per trigger. The callback form tag has **enhanced conversions** turned on, using the `User-Provided Data - callback form` variable, which reads `user_data`.
   - **3 GA4 event tags**, sending `click_location` and the other parameters
   - A **Google tag** for GA4, a **Google tag** for Google Ads, and the **Conversion Linker**
   - **Variables:** the dataLayer values plus 5 constants
4. Open **Variables** and fill in the constants:
   - `Const - GA4 Measurement ID`: `G-…` (GA4 → Admin → Data streams → Web)
   - `Const - Google Ads Conversion ID`: the numbers only, without `AW-`
   - `Const - Ads Label - Calls from website`, `… WhatsApp lead`, `… Callback form`: the three labels from Step 1
5. **Avoid duplicates.** If the container already had a GA4 Google tag or a Conversion Linker, keep one of each and delete the other.

> If the import is rejected, build the same items by hand. Triggers: **Trigger → Custom Event**, with the event name exactly `phone_click`, `whatsapp_click` or `callback_request`. Tags: **Google Ads Conversion Tracking** with the ID and label, and **GA4 Event** with the event name and parameters from the table above. Enhanced conversions: in the callback tag, tick **Include user-provided data from your website**, then add a new **User-Provided Data** variable with type **Code** and data source `{{DLV - user_data}}`.

## Step 3: Turn on enhanced conversions in Google Ads

**Goals → Settings → Enhanced conversions for web**: turn it on, choose **Google Tag Manager**, accept the customer data terms, and save.

## Step 4: GA4 reporting

1. **GA4 → Admin → Custom definitions → Create custom dimension** (scope: Event) for each of: `click_location`, `contact_method`, `form_service`.
2. **GA4 → Admin → Events**: once the events have arrived (allow up to 24 hours), mark `phone_click`, `whatsapp_click` and `callback_request` as **key events**.
3. Optional: link GA4 to Google Ads (**Admin → Product links → Google Ads**) so the audiences carry across.

## Step 5: Test before publishing

1. **GTM → Preview**, then open `https://mobiletyrerunner.com`.
2. Accept the cookie banner. Tags are blocked until you do, by design.
3. Tap a call button, a WhatsApp button and the floating WhatsApp button, then submit the form with test details.
4. In Tag Assistant, check that each event fired the right **Google Ads** tag and **GA4** tag. On `callback_request`, the Ads tag should show **user-provided data**.
5. In **GA4 → Admin → DebugView**, check the events and the `click_location` value.
6. If everything fires, go to **GTM → Submit → Publish** with the version name "Conversion tracking: calls, WhatsApp, form".
7. After 24–48 hours, check that each action shows **Recording conversions** under **Google Ads → Goals → Conversions**.

## Step 6: Call assets and "Calls from ads"

1. **Google Ads → Ads & assets → Assets → + → Call**: number `07923 141938`, country United Kingdom, schedule all day, every day.
2. Under **Conversion action**, create a new one: **Calls from ads**, with the minimum call length set to **30 seconds**. Count: One.
3. Add the call asset at account level, so every campaign shows it.
4. Optional: **Goals → Conversions → + New → Phone calls → Calls to a phone number on your website**. This needs Google forwarding numbers, so only do it if the owner is happy for the number on the site to change for ad visitors. The `Calls from website` tap tracking above works without it.

## Checklist

- [ ] 3 conversion actions created in Google Ads, and their ID and labels copied
- [ ] Container imported, constants filled in, duplicates removed
- [ ] Enhanced conversions turned on in Google Ads (GTM method)
- [ ] GA4 custom dimensions and key events set up
- [ ] Tested in Preview and Tag Assistant, then published
- [ ] Call asset with "Calls from ads" (30 s) live
