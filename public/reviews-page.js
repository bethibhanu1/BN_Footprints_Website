
import { db } from "./firebase.js";

import {
  collection,
  getDocs,
  query,
  where
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const reviewsGrid = document.getElementById("reviewsGrid");
const loadMoreButton = document.getElementById("loadMore");
const averageRating = document.getElementById("averageRating");
const totalReviews = document.getElementById("totalReviews");

const REVIEWS_PER_PAGE = 6;

let allReviews = [];
let visibleCount = 0;

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function renderReviews() {
  const nextReviews = allReviews.slice(
    visibleCount,
    visibleCount + REVIEWS_PER_PAGE
  );

  nextReviews.forEach(review => {
    const card = document.createElement("article");
    card.className = "review-card";
    
    const photoURL = escapeHTML(review.photoURL || "");
    const name = escapeHTML(review.name || "Traveller");
    const trip = escapeHTML(review.tripName || "BN_Footprints Trip");
    const message = escapeHTML(
  review.review || review.message || review.comment || review.description || ""
);
    const rating = Math.max(1, Math.min(5, Number(review.rating) || 0));

const avatarHTML = photoURL
  ? `<img class="review-avatar" src="${photoURL}" alt="${name}" referrerpolicy="no-referrer">`
  : `<div class="review-avatar review-avatar-fallback">
       ${name.charAt(0).toUpperCase()}
     </div>`;

   card.innerHTML = `
  <div class="review-top">
    <div class="review-user">
      ${avatarHTML}
      <div>
        <h3>${name}</h3>
        <div class="review-trip">${trip}</div>
      </div>
    </div>
    <div class="quote-mark">“</div>
  </div>

  <div class="review-stars">
    ${"★".repeat(rating)}${"☆".repeat(5 - rating)}
  </div>

  <p class="review-message">${message}</p>
`;

    reviewsGrid.appendChild(card);
  });

  visibleCount += nextReviews.length;

  loadMoreButton.hidden = visibleCount >= allReviews.length;
}

async function loadReviews() {
  try {
    const reviewsQuery = query(
      collection(db, "reviews"),
      where("status", "==", "approved")
    );

    const snapshot = await getDocs(reviewsQuery);

    allReviews = snapshot.docs.map(doc => doc.data());

    totalReviews.textContent = allReviews.length;

    if (allReviews.length === 0) {
      averageRating.textContent = "--";
      reviewsGrid.innerHTML = `
        <div class="reviews-status">
          No approved reviews yet. Be the first to share your experience!
        </div>
      `;
      loadMoreButton.hidden = true;
      return;
    }

    const ratingTotal = allReviews.reduce(
      (sum, review) => sum + Number(review.rating || 0),
      0
    );

    averageRating.textContent =
      (ratingTotal / allReviews.length).toFixed(1);

    reviewsGrid.innerHTML = "";
    visibleCount = 0;

    renderReviews();

  } catch (error) {
    console.error("Error loading reviews:", error);

    reviewsGrid.innerHTML = `
      <div class="reviews-status">
        Unable to load reviews. Please try again later.
      </div>
    `;
  }
}

loadMoreButton.addEventListener("click", renderReviews);

loadReviews();
