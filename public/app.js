
const WA = "919014646548";

// =====================================
// NAVIGATION
// =====================================

const menu = document.getElementById("menu");
const nav = document.getElementById("nav");

if (menu && nav) {
    menu.addEventListener("click", () => {
        nav.classList.toggle("open");
    });

    nav.querySelectorAll("a").forEach(a => {
        a.addEventListener("click", () => {
            nav.classList.remove("open");
        });
    });
}

const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


// =====================================
// BN_FOOTPRINTS HERO SLIDESHOW
// 8 IMAGES - 6 SECONDS EACH
// =====================================

const heroSlides = [
    {
        name: "MANALI",
        tagline: "Make Memories in the Snow.",
        description: "Enjoy snow adventures with your friends.",
        image: "https://media1.thrillophilia.com/filestore/239sinfvw9k9xxx49w2jymoornnw_Winter%20group%20party.jpg"
    },
    {
        name: "KEDARNATH",
        tagline: "A Journey of Faith.",
        description: "Experience the divine Kedarnath Temple in the Himalayas.",
        image: "https://commons.wikimedia.org/wiki/Special:FilePath/Kedarnath_Temple_and_himalayas.jpg"
    },
    {
        name: "KERALA",
        tagline: "Cruise Through Paradise.",
        description: "Enjoy beautiful Alleppey backwaters and houseboat stays.",
        image: "https://images.unsplash.com/photo-1593693411515-c20261bcad6e?auto=format&fit=crop&fm=jpg&q=85&w=2400"
    },
    {
        name: "VARANASI",
        tagline: "Feel the Spirit of Kashi.",
        description: "Explore the sacred Ganga Ghats and divine Ganga Aarti.",
        image: "https://commons.wikimedia.org/wiki/Special:FilePath/Varanasi_ganga.jpg"
    },
    {
        name: "RISHIKESH",
        tagline: "Find Your Adventure.",
        description: "Experience the Ganga, river rafting and Himalayan beauty.",
        image: "https://images.trvl-media.com/place/6139814/b7a52763-3a56-4acd-ab4f-03f6a0901345.jpg"
    },
    {
        name: "DANDELI",
        tagline: "Into the Wild.",
        description: "Experience river adventures and beautiful forest landscapes.",
        image: "https://d26dp53kz39178.cloudfront.net/media/uploads/products/1_xLlLsMq-1774026263276.webp"
    },
    {
        name: "KEDARKANTHA",
        tagline: "Adventure Above the Clouds.",
        description: "Explore snowy Himalayan trekking trails.",
        image: "https://commons.wikimedia.org/wiki/Special:FilePath/Kedarnath_01.jpg"
    },
    {
        name: "KULLU RIVER RAFTING",
        tagline: "Feel the Adventure.",
        description: "Enjoy exciting white-water rafting in the Beas River.",
        image: "https://d26dp53kz39178.cloudfront.net/media/uploads/products/1_xLlLsMq-1774026263276.webp"
    }
];


// =====================================
// HERO SLIDESHOW INITIALIZATION
// =====================================

function initHeroSlideshow() {
    const slideshow = document.querySelector(".hero-slideshow");

    if (!slideshow || !heroSlides.length) {
        console.warn("Hero slideshow element or images not found.");
        return;
    }

    let currentIndex = 0;
    let isLoading = false;

    slideshow.style.backgroundSize = "cover";
    slideshow.style.backgroundPosition = "center center";
    slideshow.style.backgroundRepeat = "no-repeat";
    slideshow.style.transition = "opacity 0.7s ease-in-out";
    slideshow.style.opacity = "1";

    // Preload all hero images
    heroSlides.forEach(slide => {
        const img = new Image();
        img.src = slide.image;

        img.onerror = () => {
            console.warn("Hero image could not load:", slide.name);
        };
    });

    // Display a slide
    function showHeroSlide(index, attempts = 0) {
        if (attempts >= heroSlides.length || isLoading) {
            return;
        }

        const slide = heroSlides[index];

        if (!slide || !slide.image) {
            moveToNextSlide();
            return;
        }

        isLoading = true;

        const imageLoader = new Image();

        imageLoader.onload = () => {
            slideshow.style.opacity = "0";

            setTimeout(() => {
                slideshow.style.backgroundImage =
                    `url("${slide.image}")`;

                slideshow.style.opacity = "1";
                isLoading = false;

                console.log("Now showing:", slide.name);
            }, 400);
        };

        imageLoader.onerror = () => {
            console.warn("Skipping unavailable image:", slide.name);

            isLoading = false;
            moveToNextSlide(attempts + 1);
        };

        imageLoader.src = slide.image;
    }

    // Move to the next slide
    function moveToNextSlide(attempts = 0) {
        currentIndex = (currentIndex + 1) % heroSlides.length;
        showHeroSlide(currentIndex, attempts);
    }

    // Show first image
    showHeroSlide(currentIndex);

    // Change image every 6 seconds
    setInterval(() => {
        if (!isLoading) {
            moveToNextSlide();
        }
    }, 6000);
}


// Start slideshow after HTML loads
if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initHeroSlideshow,
        { once: true }
    );
} else {
    initHeroSlideshow();
}


// =====================================
// BOOKING CONFIGURATION
// =====================================

let config = {
    paymentEnabled: false,
    packages: []
};

const packageSelect = document.getElementById("package");
const qtySelect = document.getElementById("qty");

function setStatus(message) {
    const status = document.getElementById("status");

    if (status) {
        status.textContent = message;
    }
}

function selectedPackage() {
    if (!packageSelect) return undefined;

    return config.packages.find(
        p => p.id === packageSelect.value
    );
}

function updateTotal() {
    const p = selectedPackage();
    const total = document.getElementById("total");

    if (!total || !qtySelect) return;

    if (!p) {
        total.textContent =
            "Select a package to see payment amount.";
        return;
    }

    if (!p.price) {
        total.textContent =
            "Price confirmation required — please enquire on WhatsApp.";
        return;
    }

    total.textContent =
        `Package total: ₹${(
            p.price * Number(qtySelect.value)
        ).toLocaleString("en-IN")} (${qtySelect.value} traveller${Number(qtySelect.value) > 1 ? "s" : ""})`;
}


// Package and traveller selection
if (packageSelect) {
    packageSelect.addEventListener("change", updateTotal);
}

if (qtySelect) {
    qtySelect.addEventListener("change", updateTotal);
}


// Load package configuration from server
fetch("/api/config")
    .then(response => {
        if (!response.ok) {
            throw new Error("Configuration request failed");
        }

        return response.json();
    })
    .then(data => {
        config = data;
        updateTotal();
    })
    .catch(() => {
        setStatus(
            "Could not load booking configuration. Please refresh or contact us."
        );
    });


// =====================================
// CUSTOMER VALIDATION
// =====================================

function validCustomer() {
    const form = document.getElementById("bookingForm");

    if (!form) return false;

    return form.reportValidity();
}


// =====================================
// WHATSAPP ENQUIRY MESSAGE
// =====================================

function enquiryText() {
    const p = selectedPackage();

    return [
        "Hi BN_Footprints, I want to enquire/book a trip.",
        `Name: ${document.getElementById("name")?.value || ""}`,
        `Phone: ${document.getElementById("phone")?.value || ""}`,
        `Email: ${document.getElementById("email")?.value || "Not provided"}`,
        `Package: ${p ? p.name : packageSelect?.value || ""}`,
        `Travellers: ${qtySelect?.value || "1"}`,
        `Preferred date: ${document.getElementById("date")?.value || "Flexible"}`
    ].join("\n");
}


// =====================================
// WHATSAPP ENQUIRY BUTTON
// =====================================

const whatsappButton = document.getElementById("whatsapp");

if (whatsappButton) {
    whatsappButton.addEventListener("click", () => {
        if (!validCustomer()) return;

        window.open(
            `https://wa.me/${WA}?text=${encodeURIComponent(enquiryText())}`,
            "_blank",
            "noopener"
        );
    });
}


// =====================================
// CHOOSE PACKAGE BUTTONS
// =====================================

document.querySelectorAll(".choose").forEach(button => {
    button.addEventListener("click", () => {
        if (!packageSelect) return;

        packageSelect.value = button.dataset.package;

        updateTotal();

        document.getElementById("booking")?.scrollIntoView({
            behavior: "smooth"
        });
    });
});


// =====================================
// BOOKING FORM AND RAZORPAY PAYMENT
// =====================================

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
    bookingForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!validCustomer()) return;

        const p = selectedPackage();

        if (!p) {
            setStatus("Please select a package.");
            return;
        }

        if (!p.price) {
            setStatus(
                "This package needs a confirmed price. Please use WhatsApp enquiry."
            );

            window.open(
                `https://wa.me/${WA}?text=${encodeURIComponent(enquiryText())}`,
                "_blank",
                "noopener"
            );

            return;
        }

        if (!config.paymentEnabled) {
            setStatus(
                "Online checkout is not configured yet. Please use WhatsApp enquiry while the payment gateway is being connected."
            );

            return;
        }

        const submit = event.submitter;

        if (submit) {
            submit.disabled = true;
            submit.textContent = "Preparing secure checkout…";
        }

        try {
            const response = await fetch("/api/create-order", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    packageId: p.id,
                    quantity: Number(qtySelect.value),
                    customerName: document.getElementById("name").value.trim(),
                    customerPhone: document.getElementById("phone").value.trim(),
                    customerEmail: document.getElementById("email").value.trim()
                })
            });

            const order = await response.json();

            if (!response.ok) {
                throw new Error(
                    order.error || "Could not create payment order."
                );
            }

            const checkout = new Razorpay({
                key: order.keyId,
                amount: order.amount,
                currency: order.currency,
                name: "BN_Footprints",
                description: `${order.packageName} · ${order.quantity} traveller(s)`,
                order_id: order.orderId,

                prefill: {
                    name: order.customerName,
                    contact: order.customerPhone,
                    email: order.customerEmail
                },

                theme: {
                    color: "#12372d"
                },

                modal: {
                    ondismiss: () => {
                        setStatus(
                            "Checkout closed. No payment confirmation received. You can retry or contact us."
                        );
                    }
                },

                handler: async (result) => {
                    setStatus(
                        "Payment received by checkout. Verifying securely…"
                    );

                    try {
                        const verifyRes = await fetch(
                            "/api/verify-payment",
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type": "application/json"
                                },

                                body: JSON.stringify(result)
                            }
                        );

                        const verified = await verifyRes.json();

                        if (verified.paid) {
                            setStatus(
                                `Payment verified successfully. Payment reference: ${verified.paymentId}. Please WhatsApp us to confirm your batch and seat allocation.`
                            );
                        } else {
                            setStatus(
                                verified.message ||
                                verified.error ||
                                "Payment status is not confirmed yet. Please contact BN_Footprints before trying again."
                            );
                        }

                    } catch {
                        setStatus(
                            "We could not confirm the payment status. Please do not pay again yet. Contact BN_Footprints with your Razorpay payment reference."
                        );
                    }
                }
            });

            checkout.on("payment.failed", response => {
                setStatus(
                    `Payment failed or was not completed. ${response.error?.description || "Please try again later."}`
                );
            });

            checkout.open();

        } catch (error) {
            setStatus(
                error.message || "Payment could not be started."
            );

        } finally {
            if (submit) {
                submit.disabled = false;
                submit.textContent =
                    "Continue to secure payment ↗";
            }
        }
    });
}


// =====================================
// KERALA GALLERY LIGHTBOX
// =====================================

document.addEventListener("DOMContentLoaded", () => {

    const gallery = document.querySelector(
        ".enchanting-kerala-page .kerala-photo-gallery"
    );

    if (!gallery) return;

    const images = Array.from(
        gallery.querySelectorAll("img")
    );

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
        currentIndex =
            (index + images.length) % images.length;

        preview.src = images[currentIndex].src;
        preview.alt = images[currentIndex].alt;

        count.textContent =
            `${currentIndex + 1} / ${images.length}`;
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


    // Open clicked image
    images.forEach((img, index) => {
        img.addEventListener("click", () => {
            openLightbox(index);
        });
    });


    // Previous image
    lightbox.querySelector(".lightbox-prev")
        .addEventListener("click", () => {
            showImage(currentIndex - 1);
        });


    // Next image
    lightbox.querySelector(".lightbox-next")
        .addEventListener("click", () => {
            showImage(currentIndex + 1);
        });


    // Close button
    lightbox.querySelector(".lightbox-close")
        .addEventListener("click", closeLightbox);


    // Close when clicking outside image
    lightbox.addEventListener("click", event => {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });


    // Keyboard controls
    document.addEventListener("keydown", event => {
        if (!lightbox.classList.contains("active")) return;

        if (event.key === "ArrowRight") {
            showImage(currentIndex + 1);
        }

        if (event.key === "ArrowLeft") {
            showImage(currentIndex - 1);
        }

        if (event.key === "Escape") {
            closeLightbox();
        }
    });

});
// =====================================
// BN_FOOTPRINTS DESTINATION CAROUSEL
// =====================================

function initDestinationCarousel() {
    const track = document.getElementById("destinationTrack");
    const next = document.getElementById("destinationNext");
    const prev = document.getElementById("destinationPrev");

    if (!track || !next || !prev) {
        console.warn("Destination carousel elements not found");
        return;
    }

    next.addEventListener("click", () => {
        track.scrollBy({
            left: 280,
            behavior: "smooth"
        });
    });

    prev.addEventListener("click", () => {
        track.scrollBy({
            left: -280,
            behavior: "smooth"
        });
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDestinationCarousel);
} else {
    initDestinationCarousel();
}