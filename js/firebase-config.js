/* =========================================================
   Firebase configuration
   Replace ONLY the values below with your Firebase Web App
   configuration from Firebase Console.
   ========================================================= */

   const firebaseConfig = {
    apiKey: "AIzaSyCz9MzG2xE3KiNe9KDZT9h96Vdolg7KzYM",
    authDomain: "ai-fitness-coach-project-2eca6.firebaseapp.com",
    projectId: "ai-fitness-coach-project-2eca6",
    storageBucket: "ai-fitness-coach-project-2eca6.firebasestorage.app",
    messagingSenderId: "829842099877",
    appId: "1:829842099877:web:c158975fe958e8dcf7074c"
  };

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

window.afcFirebase = firebase;
window.afcFirebaseReady = true;
