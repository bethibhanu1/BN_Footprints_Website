# BN_Footprints full-stack booking website

This project includes:
- Responsive adventure travel website
- Package selection and customer booking form
- WhatsApp enquiry flow
- Razorpay Standard Checkout integration starter
- Server-side order creation with server-calculated prices
- Server-side HMAC signature verification and captured-payment check

## Important current behaviour
Online checkout is enabled in the server catalogue only for:
- Manali Escape: ₹7,500 per person
- Kuari Pass Trek: ₹7,500 per person

Other package prices are unknown/not confirmed in the provided details, so those trips use WhatsApp enquiry only. Update `PACKAGES` in `server.js` after confirming their real current prices.

The payment integration currently charges the full listed package amount for the selected number of travellers. Before enabling live mode, decide whether customers should pay the full package amount or a booking advance, and publish clear cancellation/refund terms. Do not enable live payments until that is confirmed.

## Run locally (Windows)
1. Install Node.js 20 or newer: https://nodejs.org/
2. Extract this ZIP folder.
3. Open the `bn_footprints_fullstack` folder.
4. In the folder address bar type `cmd` and press Enter.
5. Run:
   ```bash
   npm install
   ```
6. Copy `.env.example` to a new file named `.env`.
7. Put your Razorpay TEST Key ID and TEST Key Secret into `.env`.
8. Run:
   ```bash
   npm start
   ```
9. Open http://localhost:3000

Without Razorpay keys, the website still works for WhatsApp enquiries; online checkout remains disabled.

## Razorpay setup
1. Create/sign in to your Razorpay merchant account: https://dashboard.razorpay.com/
2. Complete the business verification/onboarding requested by Razorpay.
3. In Test Mode, open Account & Settings -> API Keys -> Generate Test Key.
4. Copy Key ID and Key Secret into `.env`.
5. Restart the server and test checkout using Razorpay's current test instructions.
6. Test success, failure, close/abandon, wrong package, multiple travellers and mobile checkout.
7. Enable auto-capture in Razorpay settings or implement a reviewed server-side capture workflow. This app only displays "paid" when the payment status is `captured`.
8. Before going live, obtain Live API keys only after merchant activation, set them as deployment environment variables, and test a small real transaction/refund as appropriate.

Never send API Key Secret, OTP, dashboard password or bank credentials in ChatGPT, WhatsApp, email, GitHub or frontend code. Do not commit `.env` to GitHub. The secret is used only by `server.js` on the backend.

## Deploying publicly
This is a Node/Express application, so a static-only drag-and-drop host is not enough for live Razorpay order creation. Deploy the full project to a Node hosting provider such as Render:
1. Create a private GitHub repository and upload the project files (not `.env` or `node_modules`).
2. Create a Web Service at https://render.com/ and connect the repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables in the hosting dashboard: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `BUSINESS_NAME`.
6. Deploy and test the public HTTPS URL.
7. Add the production URL to the Razorpay account settings if requested.

Hosting free tiers and sleep/availability limits can change. A business accepting payments should use a reliable paid hosting plan and persistent database/storage for booking records.

## Production work still required before public commercial launch
- Add persistent database storage for bookings, payment IDs, order status, refunds and seat inventory.
- Add webhook endpoint with raw-body signature verification and idempotent event processing.
- Add admin dashboard/authentication for package prices, batches, seats and bookings.
- Add privacy policy, terms, cancellation/refund policy, company contact/address and applicable business/tax details.
- Configure live Razorpay account, auto-capture and webhook events.
- Confirm package pricing, advance/full-payment policy and seat allocation process.
- Replace stock photos with licensed BN_Footprints-owned trip photos.

This code is a functional integration starter, not a fully audited booking-management system. Do not treat a browser success screen alone as proof of payment; reconcile payment status on the server.
