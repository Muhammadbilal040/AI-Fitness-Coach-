/* firebase-init.js — Firebase project connection
   ------------------------------------------------------------------
   1) Replace the CDN base URL below with your own CDN if needed
      (must keep serving the same file names/paths from the Firebase
      JS SDK — e.g. firebase-app.js, firebase-auth.js).
   2) Replace `firebaseConfig` with YOUR project's config from:
      Firebase Console → Project Settings → General → Your apps
   ------------------------------------------------------------------ */

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "REPLACE_WITH_YOUR_API_KEY",
  authDomain: "REPLACE_WITH_YOUR_PROJECT.firebaseapp.com",
  projectId: "REPLACE_WITH_YOUR_PROJECT_ID",
  storageBucket: "REPLACE_WITH_YOUR_PROJECT.appspot.com",
  messagingSenderId: "REPLACE_WITH_YOUR_SENDER_ID",
  appId: "REPLACE_WITH_YOUR_APP_ID"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
