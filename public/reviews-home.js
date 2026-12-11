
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
let mobileSlideIndex = 0;
let autoSlideTimer = null;

function isMobile() {
  return window.matchMedia("(max-width: 600px)").matches;
}

function getVisibleCount() {
  return isMobile() ? 1 : 2;
}

// Update average rating and total reviews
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

// Desktop previous/next navigation
function moveReviews(direction) {
  if (!reviews.length) return;

  const step = getVisibleCount();

  currentIndex =
    (currentIndex + direction * step + reviews.length) %
    reviews.length;

  renderReview();
}

// Mobile navigation
function scrollMobileReview(direction) {
  if (!reviews.length) return;

  const grid = reviewsBox.querySelector(".home-reviews-grid");
  const card = grid?.querySelector(".home-review-card");

  if (!grid || !card) return;

  mobileSlideIndex =
    (mobileSlideIndex + direction + reviews.length) %
    reviews.length;

  const gap = parseFloat(
    getComputedStyle(grid).columnGap
  ) || 0;

  grid.scrollTo({
    left: mobileSlideIndex * (card.offsetWidth + gap),
    behavior: "smooth"
  });
}

// Create review cards
function renderReview() {
  if (!reviewsBox) return;

  if (!reviews.length) {
    reviewsBox.textContent =
      "Be the first to share your travel experience!";
    return;
  }

  const mobile = isMobile();

  const visibleCount = mobile
    ? reviews.length
    : Math.min(2, reviews.length);

  currentIndex = currentIndex % reviews.length;

  const grid = document.createElement("div");
  grid.className = "home-reviews-grid";

  for (let i = 0; i < visibleCount; i++) {
    const index = mobile
      ? i
      : (currentIndex + i) % reviews.length;

    const review = reviews[index];

    const rating = Math.max(
      0,
      Math.min(5, Number(review.rating) || 0)
    );

    const card = document.createElement("article");
    card.className = "home-review-card";

    const top = document.createElement("div");
    top.className = "home-review-top";

    const avatar = document.createElement("div");
    avatar.className = "home-review-avatar";
    avatar.textContent =
      (review.name || "T").trim()[0].toUpperCase();

    const details = document.createElement("div");
    details.className = "home-review-details";

    const name = document.createElement("h3");
    name.className = "home-review-name";
    name.textContent = review.name || "Traveller";

    const trip = document.createElement("span");
    trip.className = "home-review-trip";
    trip.textContent =
      review.tripName || "BN_Footprints Trip";

    details.append(name, trip);

    const stars = document.createElement("div");
    stars.className = "home-review-stars";
    stars.textContent =
      "★".repeat(rating) + "☆".repeat(5 - rating);

    top.append(avatar, details, stars);

    const quote = document.createElement("div");
    quote.className = "home-review-quote";
    quote.textContent = "“";

    const message = document.createElement("p");
    message.className = "home-review-message";

    message.textContent =
      review.review ||
      review.message ||
      review.comment ||
      "Review text not available";

    const bottom = document.createElement("div");
    bottom.className = "home-review-bottom";

    const verified = document.createElement("span");
    verified.className = "home-review-verified";
    verified.textContent = "✦ BN_FOOTPRINTS Traveller";

    const count = document.createElement("span");
    count.className = "home-review-count";
    count.textContent =
      `${index + 1} / ${reviews.length}`;

    bottom.append(verified, count);

    card.append(top, quote, message, bottom);
    grid.append(card);
  }

  // Previous and next buttons
  const controls = document.createElement("div");
  controls.className = "home-review-controls";

  const arrows = document.createElement("div");
  arrows.className = "home-review-arrows";

  const previous = document.createElement("button");
  previous.type = "button";
  previous.textContent = "‹";
  previous.setAttribute("aria-label", "Previous review");

  previous.addEventListener("click", () => {
    if (isMobile()) {
      scrollMobileReview(-1);
    } else {
      moveReviews(-1);
    }
  });

  const next = document.createElement("button");
  next.type = "button";
  next.textContent = "›";
  next.setAttribute("aria-label", "Next review");

  next.addEventListener("click", () => {
    if (isMobile()) {
      scrollMobileReview(1);
    } else {
      moveReviews(1);
    }
  });

  arrows.append(previous, next);
  controls.append(arrows);

  reviewsBox.replaceChildren(grid, controls);

  // Start mobile carousel from first review
  if (mobile) {
    mobileSlideIndex = 0;
    grid.scrollLeft = 0;
  }
}

// Load only approved reviews
const reviewsQuery = query(
  collection(db, "reviews"),
  where("status", "==", "approved")
);

onSnapshot(
  reviewsQuery,
  (snapshot) => {
    reviews = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    currentIndex = 0;
    mobileSlideIndex = 0;

    updateStatistics();
    renderReview();

    console.log("Approved reviews loaded:", reviews.length);
  },
  (error) => {
    console.error("Error loading reviews:", error);
  }
);

// Re-render when switching between mobile and desktop
const mobileQuery = window.matchMedia("(max-width: 600px)");

mobileQuery.addEventListener("change", () => {
  currentIndex = 0;
  mobileSlideIndex = 0;
  renderReview();
});

// Automatic slide on mobile and desktop
if (autoSlideTimer) {
  clearInterval(autoSlideTimer);
}

autoSlideTimer = setInterval(() => {
  if (!reviews.length) return;

  if (isMobile()) {
    if (reviews.length > 1) {
      scrollMobileReview(1);
    }
  } else {
    if (reviews.length > 2) {
      moveReviews(1);
    }
  }
}, 3500);
