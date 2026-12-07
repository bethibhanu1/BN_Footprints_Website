
import { db } from "./firebase.js";

import {
  collection,
  onSnapshot,
  query,
  where
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const reviewsBox = document.getElementById("reviewsList");
const averageElement = document.getElementById("averageRating");
const totalElement = document.getElementById("totalReviews");

let reviews = [];
let currentIndex = 0;
let autoSlideTimer = null;

function updateStatistics() {
  const totalRating = reviews.reduce(
    (sum, review) => sum + Number(review.rating), 0
  );

  const average = reviews.length
    ? (totalRating / reviews.length).toFixed(1)
    : "--";

  if (averageElement) {
    averageElement.textContent =
      average === "--" ? "--" : `${average} ⭐`;
  }

  if (totalElement) {
    totalElement.textContent = reviews.length;
  }
}

function renderReview() {
  if (!reviewsBox) return;

  if (!reviews.length) {
    reviewsBox.textContent =
      "Be the first to share your travel experience!";
    return;
  }

  currentIndex = currentIndex % reviews.length;

  const review = reviews[currentIndex];
  const rating = Number(review.rating);

  const card = document.createElement("article");
  card.className = "home-review-card";

  const top = document.createElement("div");
  top.className = "home-review-top";

  const avatar = document.createElement("div");
  avatar.className = "home-review-avatar";
  avatar.textContent = review.name.trim()[0].toUpperCase();

  const details = document.createElement("div");
  details.className = "home-review-details";

  const name = document.createElement("h3");
  name.className = "home-review-name";
  name.textContent = review.name;

  const trip = document.createElement("span");
  trip.className = "home-review-trip";
  trip.textContent = review.tripName;

  details.append(name, trip);

  const stars = document.createElement("div");
  stars.className = "home-review-stars";
  stars.textContent = "★".repeat(rating) + "☆".repeat(5 - rating);

  top.append(avatar, details, stars);

  const quote = document.createElement("div");
  quote.className = "home-review-quote";
  quote.textContent = "“";

  const message = document.createElement("p");
  message.className = "home-review-message";
  message.textContent = review.review;

  const bottom = document.createElement("div");
  bottom.className = "home-review-bottom";

  const verified = document.createElement("span");
  verified.className = "home-review-verified";
  verified.textContent = "✦ BN_FOOTPRINTS Traveller";

  const count = document.createElement("span");
  count.className = "home-review-count";
  count.textContent = `${currentIndex + 1} / ${reviews.length}`;

  bottom.append(verified, count);
  card.append(top, quote, message, bottom);

  const controls = document.createElement("div");
  controls.className = "home-review-controls";

  const dots = document.createElement("div");
  dots.className = "home-review-dots";

  reviews.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";

    dot.className = index === currentIndex
      ? "home-review-dot active"
      : "home-review-dot";

    dot.setAttribute("aria-label", `Show review ${index + 1}`);

    dot.addEventListener("click", () => {
      currentIndex = index;
      renderReview();
    });

    dots.append(dot);
  });

  const arrows = document.createElement("div");
  arrows.className = "home-review-arrows";

  const previous = document.createElement("button");
  previous.type = "button";
  previous.textContent = "‹";
  previous.setAttribute("aria-label", "Previous review");

  previous.addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + reviews.length) % reviews.length;
    renderReview();
  });

  const next = document.createElement("button");
  next.type = "button";
  next.textContent = "›";
  next.setAttribute("aria-label", "Next review");

  next.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % reviews.length;
    renderReview();
  });

  arrows.append(previous, next);
  controls.append(dots, arrows);

  reviewsBox.replaceChildren(card, controls);
}

// FIRESTORE REAL-TIME LISTENER
const reviewsRef = collection(db, "reviews");


// FIRESTORE REAL-TIME LISTENER

const reviewsRef = query(
  collection(db, "reviews"),
  where("status", "==", "approved")
);

onSnapshot(reviewsRef, (snapshot) => {

  reviews = snapshot.docs.map(doc => doc.data());

  const total = reviews.length;

  const ratingTotal = reviews.reduce(
    (sum, review) => sum + Number(review.rating || 0),
    0
  );

  const average = total
    ? (ratingTotal / total).toFixed(1)
    : "--";

  if (averageElement) {
    averageElement.textContent =
      average === "--" ? "--" : `${average} ⭐`;
  }

  if (totalElement) {
    totalElement.textContent = total;
  }

  currentIndex = 0;
  renderReview();

  if (!autoSlideTimer) {
    autoSlideTimer = setInterval(() => {
      if (reviews.length > 1) {
        currentIndex = (currentIndex + 1) % reviews.length;
        renderReview();
      }
    }, 6000);
  }

}, (error) => {
  console.error("Homepage reviews error:", error);

  if (reviewsBox) {
    reviewsBox.textContent = "Unable to load reviews.";
  }
});
