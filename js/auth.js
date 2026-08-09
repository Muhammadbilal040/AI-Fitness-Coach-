/* auth.js — Firebase Email/Password registration and login */

function afcSwitchTab(which) {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const tabLogin = document.getElementById("tabLoginBtn");
  const tabRegister = document.getElementById("tabRegisterBtn");

  if (which === "login") {
    loginForm.style.display = "block";
    registerForm.style.display = "none";
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
  } else {
    loginForm.style.display = "none";
    registerForm.style.display = "block";
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
  }
}

function afcAuthErrorMessage(error) {
  const code = error && error.code ? error.code : "";
  const messages = {
    "auth/email-already-in-use": "An account with this email already exists. Please login.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/user-not-found": "No account found with this email. Please register first.",
    "auth/wrong-password": "Invalid email or password.",
    "auth/invalid-credential": "Invalid email or password.",
    "auth/too-many-requests": "Too many attempts. Please try again later."
  };
  return messages[code] || "Something went wrong. Please try again.";
}

document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("registerForm");
  const loginForm = document.getElementById("loginForm");
  const registerError = document.getElementById("registerError");
  const loginError = document.getElementById("loginError");

  // Firebase restores the signed-in session automatically.
  firebase.auth().onAuthStateChanged(async (firebaseUser) => {
    if (firebaseUser) {
      const user = await AFC.syncFirebaseUser(firebaseUser);
      if (user && window.location.pathname.split("/").pop() === "index.html") {
        window.location.href = "dashboard.html";
      }
    }
  });

  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const password = document.getElementById("regPassword").value;

    if (registerError) registerError.style.display = "none";

    try {
      const credential = await firebase.auth().createUserWithEmailAndPassword(email, password);
      await credential.user.updateProfile({ displayName: name });
      await AFC.syncFirebaseUser(credential.user);
      window.location.href = "dashboard.html";
    } catch (error) {
      if (registerError) {
        registerError.textContent = afcAuthErrorMessage(error);
        registerError.style.display = "block";
      }
    }
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    if (loginError) loginError.style.display = "none";

    try {
      const credential = await firebase.auth().signInWithEmailAndPassword(email, password);
      await AFC.syncFirebaseUser(credential.user);
      window.location.href = "dashboard.html";
    } catch (error) {
      if (loginError) {
        loginError.textContent = afcAuthErrorMessage(error);
        loginError.style.display = "block";
      }
    }
  });
});
