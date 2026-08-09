/* auth-session.js — bridges Firebase's real auth state into the
   existing localStorage-based AFC session model, so common.js
   (AFC.currentUser / AFC.requireAuth / AFC.scopedKey) keeps working
   completely unchanged. */

import { auth } from "./firebase-init.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

const AFC_USER_KEY = "afc_user";

/**
 * Resolves Firebase's current session (this fires almost immediately
 * on repeat visits thanks to Firebase's local persistence) and mirrors
 * it into localStorage under the same "afc_user" key the app already
 * uses. Returns the Firebase user object (or null).
 */
export function syncSession() {
  return new Promise((resolve) => {
    onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const cached = {
          id: fbUser.uid,
          name: fbUser.displayName || (fbUser.email || "").split("@")[0],
          email: fbUser.email
        };
        localStorage.setItem(AFC_USER_KEY, JSON.stringify(cached));
      } else {
        localStorage.removeItem(AFC_USER_KEY);
      }
      resolve(fbUser);
    });
  });
}

/** Human-readable messages for common Firebase Auth error codes,
 *  kept in the same Roman-Urdu/English tone as the rest of the UI. */
export function afcFirebaseErrorMessage(code) {
  switch (code) {
    case "auth/email-already-in-use":
      return "Is email se pehle hi account bana hua hai. Login karein.";
    case "auth/invalid-email":
      return "Email format sahi nahi hai.";
    case "auth/weak-password":
      return "Password kam az kam 6 characters ka hona chahiye.";
    case "auth/missing-password":
      return "Password likhna zaroori hai.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email ya password ghalat hai.";
    case "auth/too-many-requests":
      return "Bohat zyada koshishein ho gayi hain. Thori dair baad try karein.";
    case "auth/network-request-failed":
      return "Internet connection check karein aur dobara koshish karein.";
    default:
      return "Kuch ghalat ho gaya, dobara koshish karein.";
  }
}
