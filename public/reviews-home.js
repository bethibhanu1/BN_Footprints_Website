
import { db } from "./firebase.js";

import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const reviewsBox = document.getElementById("reviewsList");

async function loadHomeReviews() {
  if (!reviewsBox) return;

  try {
    const snapshot = await getDocs(collection(db, "reviews"));

    const reviews = snapshot.docs
      .map(doc => doc.data())
      .filter(review =>
        review.name &&
        review.review &&
        review.tripName
      );

    if (reviews.length === 0) {
      reviewsBox.textContent = "Be the first to share your travel experience!";
      return;
    }

    // Shuffle reviews randomly
    for (let i = reviews.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [reviews[i], reviews[j]] = [reviews[j], reviews[i]];
    }

    let currentIndex = 0;

    function showReview() {
      const review = reviews[currentIndex];

      const rating = Math.max(1, Math.min(5, Number(review.rating) || 5));

      const card = document.createElement("div");
      card.className = "home-review-card";

      const stars = document.createElement("div");
      stars.className = "home-review-stars";
      stars.textContent = "★".repeat(rating) + "☆".repeat(5 - rating);

      const message = document.createElement("p");
      message.className = "home-review-message";
      message.textContent = `"${review.review}"`;

      const name = document.createElement("h3");
      name.className = "home-review-name";
      name.textContent = review.name || "Traveller";

      const trip = document.createElement("span");
      trip.className = "home-review-trip";
      trip.textContent = review.tripName || "BN_Footprints Trip";

      card.append(stars, message, name, trip);

      reviewsBox.replaceChildren(card);

      currentIndex = (currentIndex + 1) % reviews.length;
    }

    showReview();

    if (reviews.length > 1) {
      setInterval(showReview, 4500);
    }

  } catch (error) {
    console.error("Homepage reviews error:", error);
    reviewsBox.textContent = "Unable to load reviews.";
  }
}

loadHomeReviews();
