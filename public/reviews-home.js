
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
  const validRatings = reviews
    .map(review => Number(review.rating))
    .filter(rating =>
      Number.isFinite(rating) &&
      rating >= 1 &&
      rating <= 5
    );

  const average = validRatings.length
    ? (
        validRatings.reduce((sum, rating) => sum + rating, 0) /
        validRatings.length
      ).toFixed(1)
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

  // Mobile: 2 reviews | Desktop: 3 reviews
 const isMobile = window.matchMedia("(max-width: 600px)").matches;
const visibleCount = isMobile ? 1 : 4;

  currentIndex = currentIndex % reviews.length;

  const grid = document.createElement("div");
  grid.className = "home-reviews-grid";

  for (let i = 0; i < Math.min(visibleCount, reviews.length); i++) {
    const index = (currentIndex + i) % reviews.length;
    const review = reviews[index];
    const rating = Math.max(0, Math.min(5, Number(review.rating) || 0));

    const card = document.createElement("article");
    card.className = "home-review-card";

    const top = document.createElement("div");
    top.className = "home-review-top";

    const avatar = document.createElement("div");
    avatar.className = "home-review-avatar";
    avatar.textContent = (review.name || "T").trim()[0].toUpperCase();

    const details = document.createElement("div");
    details.className = "home-review-details";

    const name = document.createElement("h3");
    name.className = "home-review-name";
    name.textContent = review.name || "Traveller";

    const trip = document.createElement("span");
    trip.className = "home-review-trip";
    trip.textContent = review.tripName || "BN_Footprints Trip";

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
    message.textContent = review.review || "";

    const bottom = document.createElement("div");
    bottom.className = "home-review-bottom";

    const verified = document.createElement("span");
    verified.className = "home-review-verified";
    verified.textContent = "✦ BN_FOOTPRINTS Traveller";

    const count = document.createElement("span");
    count.className = "home-review-count";
    count.textContent = `${index + 1} / ${reviews.length}`;

    bottom.append(verified, count);
    card.append(top, quote, message, bottom);

    grid.append(card);
  }

  const controls = document.createElement("div");
  controls.className = "home-review-controls";

  const arrows = document.createElement("div");
  arrows.className = "home-review-arrows";

  const previous = document.createElement("button");
  previous.type = "button";
  previous.textContent = "‹";
  previous.setAttribute("aria-label", "Previous reviews");

  previous.addEventListener("click", () => {
    currentIndex = (currentIndex - 1 + reviews.length) % reviews.length;
    renderReview();
  });

  const next = document.createElement("button");
  next.type = "button";
  next.textContent = "›";
  next.setAttribute("aria-label", "Next reviews");

  next.addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % reviews.length;
    renderReview();
  });

  arrows.append(previous, next);
  controls.append(arrows);

console.log("Reviews loaded:", reviews.length);
console.log("Cards created:", grid.children.length);
console.log("Grid columns:", getComputedStyle(grid).gridTemplateColumns);
  reviewsBox.replaceChildren(grid, controls);
}
const reviewsQuery = query(
  collection(db, "reviews"),
  where("status", "==", "approved")
);

onSnapshot(
  reviewsQuery,
  (snapshot) => {
    reviews = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    }));

    updateStatistics();
    renderReview();

    console.log("Approved reviews loaded:", reviews.length);
  },
  (error) => {
    console.error("Error loading reviews:", error);
  }
);

/* DESKTOP: AUTO SLIDE 3 REVIEWS AT A TIME */
if (window.reviewAutoSlider) {
  clearInterval(window.reviewAutoSlider);
}

window.reviewAutoSlider = setInterval(() => {
  if (window.innerWidth < 769) return;

  const list = document.querySelector("#reviewsList");
  if (!list) return;

  const cards = list.querySelectorAll(".home-review-card");
  if (cards.length <= 3) return;

  const next = list.scrollLeft + list.clientWidth;

  if (next >= list.scrollWidth - 5) {
    list.scrollTo({ left: 0, behavior: "smooth" });
  } else {
    list.scrollTo({ left: next, behavior: "smooth" });
  }
}, 3500);

