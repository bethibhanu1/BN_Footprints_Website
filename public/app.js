const WA = "919014646548";
const menu = document.getElementById("menu");
const nav = document.getElementById("nav");
menu.addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
document.getElementById("year").textContent = new Date().getFullYear();

let config = { paymentEnabled: false, packages: [] };
fetch("/api/config").then(r => r.json()).then(data => {
  config = data;
  updateTotal();
}).catch(() => setStatus("Could not load booking configuration. Please refresh or contact us."));

const packageSelect = document.getElementById("package");
const qtySelect = document.getElementById("qty");
function selectedPackage() { return config.packages.find(p => p.id === packageSelect.value); }
function updateTotal() {
  const p = selectedPackage();
  const total = document.getElementById("total");
  if (!p) { total.textContent = "Select a package to see payment amount."; return; }
  if (!p.price) { total.textContent = "Price confirmation required — please enquire on WhatsApp."; return; }
  total.textContent = `Package total: ₹${(p.price * Number(qtySelect.value)).toLocaleString("en-IN")} (${qtySelect.value} traveller${Number(qtySelect.value)>1?"s":""})`;
}
packageSelect.addEventListener("change", updateTotal);
qtySelect.addEventListener("change", updateTotal);

function setStatus(message) { document.getElementById("status").textContent = message; }
function validCustomer() {
  const form = document.getElementById("bookingForm");
  if (!form.reportValidity()) return false;
  return true;
}
function enquiryText() {
  const p = selectedPackage();
  return [
    "Hi BN_Footprints, I want to enquire/book a trip.",
    `Name: ${document.getElementById("name").value}`,
    `Phone: ${document.getElementById("phone").value}`,
    `Email: ${document.getElementById("email").value || "Not provided"}`,
    `Package: ${p ? p.name : packageSelect.value}`,
    `Travellers: ${qtySelect.value}`,
    `Preferred date: ${document.getElementById("date").value || "Flexible"}`
  ].join("\n");
}
document.getElementById("whatsapp").addEventListener("click", () => {
  if (!validCustomer()) return;
  window.open(`https://wa.me/${WA}?text=${encodeURIComponent(enquiryText())}`, "_blank", "noopener");
});

document.querySelectorAll(".choose").forEach(btn => btn.addEventListener("click", () => {
  packageSelect.value = btn.dataset.package;
  updateTotal();
  document.getElementById("booking").scrollIntoView({behavior:"smooth"});
}));

document.getElementById("bookingForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validCustomer()) return;
  const p = selectedPackage();
  if (!p) return setStatus("Please select a package.");
  if (!p.price) {
    setStatus("This package needs a confirmed price. Please use WhatsApp enquiry.");
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(enquiryText())}`, "_blank", "noopener");
    return;
  }
  if (!config.paymentEnabled) {
    setStatus("Online checkout is not configured yet. Please use WhatsApp enquiry while the payment gateway is being connected.");
    return;
  }

  const submit = event.submitter;
  if (submit) { submit.disabled = true; submit.textContent = "Preparing secure checkout…"; }
  try {
    const response = await fetch("/api/create-order", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({
        packageId: p.id,
        quantity: Number(qtySelect.value),
        customerName: document.getElementById("name").value.trim(),
        customerPhone: document.getElementById("phone").value.trim(),
        customerEmail: document.getElementById("email").value.trim()
      })
    });
    const order = await response.json();
    if (!response.ok) throw new Error(order.error || "Could not create payment order.");

    const checkout = new Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: "BN_Footprints",
      description: `${order.packageName} · ${order.quantity} traveller(s)`,
      order_id: order.orderId,
      prefill: {name: order.customerName, contact: order.customerPhone, email: order.customerEmail},
      theme: {color: "#12372d"},
      modal: { ondismiss: () => setStatus("Checkout closed. No payment confirmation received. You can retry or contact us.") },
      handler: async (result) => {
        setStatus("Payment received by checkout. Verifying securely…");
        try {
          const verifyRes = await fetch("/api/verify-payment", {
            method: "POST",
            headers: {"Content-Type":"application/json"},
            body: JSON.stringify(result)
          });
          const verified = await verifyRes.json();
          if (verified.paid) {
            setStatus(`Payment verified successfully. Payment reference: ${verified.paymentId}. Please WhatsApp us to confirm your batch and seat allocation.`);
          } else {
            setStatus(verified.message || verified.error || "Payment status is not confirmed yet. Please contact BN_Footprints before trying again.");
          }
        } catch {
          setStatus("We could not confirm the payment status. Please do not pay again yet. Contact BN_Footprints with your Razorpay payment reference.");
        }
      }
    });
    checkout.on("payment.failed", response => {
      setStatus(`Payment failed or was not completed. ${response.error?.description || "Please try again later."}`);
    });
    checkout.open();
  } catch (error) {
    setStatus(error.message || "Payment could not be started.");
  } finally {
    if (submit) { submit.disabled = false; submit.textContent = "Continue to secure payment ↗"; }
  }
});
// Kerala Gallery Lightbox with Keyboard Navigation
document.addEventListener("DOMContentLoaded", () => {
    const gallery = document.querySelector(
        ".enchanting-kerala-page .kerala-photo-gallery"
    );

    if (!gallery) return;

    const images = Array.from(gallery.querySelectorAll("img"));
    if (!images.length) return;

    let currentIndex = 0;

    const lightbox = document.createElement("div");
    lightbox.id = "kerala-lightbox";
    lightbox.innerHTML = `
        <button class="lightbox-close" aria-label="Close">&times;</button>
        <button class="lightbox-prev" aria-label="Previous image">&#10094;</button>
        <img class="lightbox-image" src="" alt="Kerala memory">
        <button class="lightbox-next" aria-label="Next image">&#10095;</button>
        <div class="lightbox-count"></div>
    `;

    document.body.appendChild(lightbox);

    const preview = lightbox.querySelector(".lightbox-image");
    const count = lightbox.querySelector(".lightbox-count");

    function showImage(index) {
        currentIndex = (index + images.length) % images.length;
        preview.src = images[currentIndex].src;
        preview.alt = images[currentIndex].alt;
        count.textContent = `${currentIndex + 1} / ${images.length}`;
    }

    function openLightbox(index) {
        showImage(index);
        lightbox.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
        lightbox.classList.remove("active");
        document.body.style.overflow = "";
    }

    images.forEach((img, index) => {
        img.addEventListener("click", () => openLightbox(index));
    });

    lightbox.querySelector(".lightbox-prev").addEventListener("click", () => {
        showImage(currentIndex - 1);
    });

    lightbox.querySelector(".lightbox-next").addEventListener("click", () => {
        showImage(currentIndex + 1);
    });

    lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (event) => {
        if (!lightbox.classList.contains("active")) return;

        if (event.key === "ArrowRight") showImage(currentIndex + 1);
        if (event.key === "ArrowLeft") showImage(currentIndex - 1);
        if (event.key === "Escape") closeLightbox();
    });
});