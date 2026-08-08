# ProfitRX conversion tracking setup

The website now emits two confirmed conversion events:

| Conversion | Data layer event | Deduplication variable |
| --- | --- | --- |
| Calendly meeting booked | `calendly_booking_completed` | `calendly_booking_id` |
| Growth audit form delivered | `profitrx_lead_submitted` | `lead_submission_id` |

Do not use button clicks, form-submit attempts, Calendly page views, or Calendly date selections as Google Ads conversions.

## 1. Connect the email form with Google Apps Script

1. Go to [script.google.com](https://script.google.com/) and create a new project named `ProfitRX Lead Email`.
2. Replace the default script with the complete contents of `google-apps-script/Code.gs`.
3. Open **Project Settings → Script properties** and add:
   - Property: `NOTIFICATION_EMAIL`
   - Value: the email address that should receive new enquiries.
4. In the function selector, choose `testEmailConfiguration`, click **Run**, and approve the Mail permission. Confirm the test email arrives.
5. Select **Deploy → New deployment → Web app**.
6. Set **Execute as** to **Me** and **Who has access** to **Anyone**. Deploy and copy the production URL ending in `/exec`.
7. In this website project, create `.env.local` and add:

   ```env
   VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
   ```

8. Rebuild and deploy the site. If you later change `Code.gs`, use **Deploy → Manage deployments → Edit → New version** so the production `/exec` URL receives the change.

The browser sends only the visible lead fields, a form identifier, a random submission ID, and a hidden spam-trap field. No Google click ID, UTM values, or Calendly payload is included in the email request.

## 2. Create two Google Ads conversion actions

In Google Ads, open **Goals → Conversions → Summary → + Create conversion action → Conversions on a website**. Select the website and choose manual setup.

### A. Booked Calendly Meeting

- Goal/category: **Book appointment**
- Name: `ProfitRX - Calendly booking`
- Value: use the same fixed lead value for every booking, or no value until a real value is agreed
- Count: **One**
- Action optimisation: **Primary**
- Attribution: use the account's data-driven setting when available

Choose **Use Google Tag Manager** and copy the Conversion ID and Conversion Label.

### B. Growth Audit Form Lead

- Goal/category: **Submit lead form**
- Name: `ProfitRX - Growth audit form`
- Value: use a fixed lead value or no value initially
- Count: **One**
- Action optimisation: start as **Secondary** if Calendly bookings are the main bidding goal; make it Primary only if form leads are an equally valuable independent lead path

Choose **Use Google Tag Manager** and copy its Conversion ID and Conversion Label.

## 3. Configure Google Tag Manager

### Base Google tag

Create a **Google tag** using the Google Ads tag ID (`AW-XXXXXXXXXX`) and trigger it on **All Pages**. If a Google tag already fires on every page, do not add a duplicate. Google states that a separate Conversion Linker is not required when a Google tag is already loaded on every page. If you are not using an all-pages Google tag, add a **Conversion Linker** tag on **All Pages**.

### Data Layer Variables

Create these User-Defined Variables using type **Data Layer Variable**, Version 2:

1. `DLV - calendly_booking_id` → Data Layer Variable Name: `calendly_booking_id`
2. `DLV - lead_submission_id` → Data Layer Variable Name: `lead_submission_id`

### Custom Event Triggers

Create these triggers using type **Custom Event** and exact matching:

1. `CE - Calendly booking completed` → Event name: `calendly_booking_completed`
2. `CE - ProfitRX lead submitted` → Event name: `profitrx_lead_submitted`

### Google Ads conversion tags

Create a **Google Ads Conversion Tracking** tag for each conversion action.

Calendly tag:

- Conversion ID: the Calendly action's ID
- Conversion Label: the Calendly action's label
- Transaction ID: `{{DLV - calendly_booking_id}}`
- Trigger: `CE - Calendly booking completed`

Form tag:

- Conversion ID: the form action's ID
- Conversion Label: the form action's label
- Transaction ID: `{{DLV - lead_submission_id}}`
- Trigger: `CE - ProfitRX lead submitted`

Do not add name, email, phone, business name, Calendly invitee data, or other personal information to GTM or Google Ads variables.

## 4. Test before publishing GTM

1. Open **Preview** in GTM and connect Tag Assistant to the live landing-page URL.
2. Submit the website form with test information.
3. Confirm the email arrives, the browser reaches `/thank-you-growth-audit-7k3m92/`, and `profitrx_lead_submitted` appears once in Tag Assistant.
4. Refresh the thank-you page and confirm the conversion does not fire again.
5. Open the Calendly embed and complete a real test booking.
6. Confirm `calendly_booking_completed` appears only after Calendly shows the confirmed booking, and that its Google Ads conversion tag fires once.
7. Cancel the test booking in Calendly.
8. In GTM, submit and publish the tested container version.
9. Check Google Ads conversion diagnostics. Status updates can take up to 48 hours.

## 5. Consent requirement

For UK/EEA traffic, connect an appropriate consent banner or Consent Management Platform to Google Consent Mode v2. Configure `ad_storage`, `analytics_storage`, `ad_user_data`, and `ad_personalization` based on the visitor's choice before relying on advertising measurement. This implementation does not invent consent on the visitor's behalf.
