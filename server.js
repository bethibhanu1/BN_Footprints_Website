require("dotenv").config();
const express = require("express");
const path = require("path");
const crypto = require("crypto");
const Razorpay = require("razorpay");

const app = express();
const PORT = process.env.PORT || 3000;
const KEY_ID = process.env.RAZORPAY_KEY_ID;
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
const BUSINESS_NAME = process.env.BUSINESS_NAME || "BN_Footprints";

const PACKAGES = {
  manali: { name: "Manali Escape", price: 7500 },
  kuari: { name: "Kuari Pass Trek", price: 7500 },
  kedarnath: { name: "Kedarnath & Badrinath Yatra", price: null },
  kerala: { name: "Kerala Trails", price: null },
  varanasi: { name: "Kashi – Prayagraj – Ayodhya", price: null },
  gokarna: { name: "Gokarna – Dandeli – Murudeshwar", price: null }
};

const razorpay = KEY_ID && KEY_SECRET
  ? new Razorpay({ key_id: KEY_ID, key_secret: KEY_SECRET })
  : null;

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json({ limit: "20kb" }));

app.get("/api/config", (_req, res) => {
  res.json({
    businessName: BUSINESS_NAME,
    paymentEnabled: Boolean(razorpay),
    packages: Object.entries(PACKAGES).map(([id, p]) => ({
      id, name: p.name, price: p.price
    }))
  });
});

app.post("/api/create-order", async (req, res) => {
  try {
    if (!razorpay) {
      return res.status(503).json({ error: "Online payments are not configured yet. Please use WhatsApp enquiry." });
    }

    const { packageId, quantity, customerName, customerPhone, customerEmail } = req.body || {};
    const selected = PACKAGES[packageId];
    const qty = Number(quantity);

    if (!selected) return res.status(400).json({ error: "Please select a valid package." });
    if (!selected.price) return res.status(400).json({ error: "Online payment is not enabled for this package yet. Please enquire on WhatsApp." });
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) return res.status(400).json({ error: "Traveller count must be between 1 and 10." });
    if (typeof customerName !== "string" || customerName.trim().length < 2 || customerName.length > 80) return res.status(400).json({ error: "Enter a valid customer name." });
    if (typeof customerPhone !== "string" || !/^[0-9+ ()-]{10,18}$/.test(customerPhone)) return res.status(400).json({ error: "Enter a valid phone number." });
    if (customerEmail && (typeof customerEmail !== "string" || customerEmail.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail))) return res.status(400).json({ error: "Enter a valid email address." });

    // Amount is calculated only from this server-side package catalogue.
    // Never accept a payment amount supplied by the browser.
    const amount = selected.price * qty * 100; // INR paise
    const receipt = `bnf_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt,
      notes: {
        business: BUSINESS_NAME,
        package_id: packageId,
        package_name: selected.name,
        traveller_count: String(qty),
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_email: customerEmail || ""
      }
    });

    res.json({
      keyId: KEY_ID,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      packageName: selected.name,
      quantity: qty,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail || ""
    });
  } catch (error) {
    console.error("Create order failed:", error);
    res.status(500).json({ error: "Could not start payment. Please try again or contact us on WhatsApp." });
  }
});

app.post("/api/verify-payment", async (req, res) => {
  try {
    if (!razorpay) return res.status(503).json({ error: "Payment gateway is not configured." });

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    if (![razorpay_order_id, razorpay_payment_id, razorpay_signature].every(v => typeof v === "string" && v.length > 5)) {
      return res.status(400).json({ error: "Payment verification details are incomplete." });
    }

    const expected = crypto
      .createHmac("sha256", KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const a = Buffer.from(expected);
    const b = Buffer.from(razorpay_signature);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(400).json({ verified: false, error: "Payment signature could not be verified." });
    }

    const payment = await razorpay.payments.fetch(razorpay_payment_id);
    if (payment.order_id !== razorpay_order_id) {
      return res.status(400).json({ verified: false, error: "Payment does not match this order." });
    }

    // Treat only captured payments as paid. Enable auto-capture in the Razorpay
    // Dashboard or add a controlled server-side capture workflow before launch.
    if (payment.status !== "captured") {
      return res.status(202).json({
        verified: true,
        paid: false,
        status: payment.status,
        message: "Payment is authorised but not yet captured. Please contact BN_Footprints before retrying."
      });
    }

    res.json({
      verified: true,
      paid: true,
      paymentId: payment.id,
      orderId: payment.order_id,
      amount: payment.amount,
      currency: payment.currency,
      message: "Payment verified successfully."
    });
  } catch (error) {
    console.error("Payment verification failed:", error);
    res.status(500).json({ error: "We could not verify the payment right now. Please contact BN_Footprints with your payment reference." });
  }
});
app.get("/reviews", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "reviews.html"));
});

app.get("/reviews.html", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "reviews.html"));
});
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => {
  console.log(`${BUSINESS_NAME} website running on port ${PORT}`);
  if (!razorpay) console.log("Razorpay keys are missing. Online checkout is disabled.");
});
