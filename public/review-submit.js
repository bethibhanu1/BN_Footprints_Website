
import { db, auth, googleProvider } from "./firebase.js";

import {
  signInWithPopup,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const form = document.getElementById("reviewForm");
const status = document.getElementById("reviewStatus");
const loginButton = document.getElementById("googleLoginBtn");
const loginStatus = document.getElementById("loginStatus");
const nameInput = document.getElementById("reviewName");

let currentUser = null;

// Google Login
if (loginButton) {
  loginButton.addEventListener("click", async () => {
    try {
      loginStatus.textContent = "Connecting to Google...";

      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Google login error:", error);
      loginStatus.textContent = "Google login failed. Please try again.";
    }
  });
}

// Check login status
onAuthStateChanged(auth, (user) => {
  currentUser = user;

  if (user) {
    nameInput.value = user.displayName || "";
    nameInput.readOnly = true;

    loginButton.textContent = "✓ Logged in with Google";
    loginStatus.textContent = `Welcome, ${user.displayName || "Traveller"}!`;
  } else {
    nameInput.value = "";
    nameInput.readOnly = true;

    loginButton.textContent = "Continue with Google";
    loginStatus.textContent = "Login with Google to submit your review.";
  }
});

// Submit review
if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentUser) {
      status.textContent = "Please login with Google first.";
      return;
    }

    const name = currentUser.displayName || "Traveller";
    const tripName = document.getElementById("reviewTrip").value.trim();
    const rating = Number(document.getElementById("reviewRating").value);
    const review = document.getElementById("reviewMessage").value.trim();

    try {
      status.textContent = "Submitting your review...";

      await addDoc(collection(db, "reviews"), {
        userId: currentUser.uid,
        name,
        email: currentUser.email || "",
        photoURL: currentUser.photoURL || "",
        tripName,
        rating,
        review,
        status: "approved",
        createdAt: serverTimestamp()
      });

      status.textContent =
        "Thank you! Your review has been submitted for approval.";

      form.reset();
      nameInput.value = currentUser.displayName || "";

    } catch (error) {
      console.error("Review submission error:", error);
      status.textContent = "Review submission failed. Please try again.";
    }
  });
}
