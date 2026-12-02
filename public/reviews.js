
import { db } from "./firebase.js";

import {
  collection,
  onSnapshot,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const reviewsRef = collection(db, "reviews");

// Automatic real-time statistics
export function loadReviewStats() {
  return onSnapshot(reviewsRef, (snapshot) => {
    let totalRating = 0;
    let totalReviews = 0;

    snapshot.forEach((doc) => {
      const review = doc.data();

      if (
        Number.isInteger(review.rating) &&
        review.rating >= 1 &&
        review.rating <= 5
      ) {
        totalRating += review.rating;
        totalReviews++;
      }
    });

    const average = totalReviews
      ? (totalRating / totalReviews).toFixed(1)
      : "0.0";

    const avgElement = document.getElementById("averageRating");
    const countElement = document.getElementById("totalReviews");

    if (avgElement) avgElement.textContent = `${average} ⭐`;
    if (countElement) countElement.textContent = totalReviews;
  }, (error) => {
    console.error("Review statistics error:", error);
  });
}

// Submit review
export async function submitReview(name, rating, message) {
  if (!name.trim() || !message.trim() ||
      !Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new Error("Please enter valid review details.");
  }

  await addDoc(reviewsRef, {
    name: name.trim(),
    rating,
    message: message.trim(),
    createdAt: serverTimestamp()
  });
}
