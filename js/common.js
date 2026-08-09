/* =========================================================
   common.js — shared helpers for AI Fitness Coach
   User data is isolated per account in browser localStorage.
   ========================================================= */

const AFC_KEYS = {
  USER: "afc_user",              // current logged-in user/session
  USERS: "afc_users",            // registered accounts
  GOAL: "afc_goal",
  BMI: "afc_bmi",
  CALORIES: "afc_calories",
  WORKOUT: "afc_workout",
  DIET: "afc_diet",
  TRACKER: "afc_tracker",
  STREAK: "afc_streak",
  CHAT: "afc_chat"
};

const AFC = {
  // Keys that belong to an individual account.
  isUserDataKey(key) {
    return ![AFC_KEYS.USER, AFC_KEYS.USERS].includes(key);
  },

  currentUser() {
    try {
      const raw = localStorage.getItem(AFC_KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  },

  userId() {
    const user = this.currentUser();
    return user && user.id ? user.id : null;
  },

  async syncFirebaseUser(firebaseUser) {
    if (!firebaseUser) return null;

    const user = {
      id: firebaseUser.uid,
      name: firebaseUser.displayName || firebaseUser.email.split("@")[0],
      email: (firebaseUser.email || "").toLowerCase()
    };

    // Preserve existing localStorage data while switching its namespace
    // from the old local account id to Firebase's stable UID.
    this.migrateDataToFirebaseUser(firebaseUser);

    localStorage.setItem(AFC_KEYS.USER, JSON.stringify(user));
    return user;
  },

  migrateDataToFirebaseUser(firebaseUser) {
    const uid = firebaseUser.uid;
    const destinationPrefix = `afc_${uid}_`;

    // If this Firebase UID already has data, never overwrite it.
    const hasDestinationData = [AFC_KEYS.GOAL, AFC_KEYS.BMI, AFC_KEYS.CALORIES, AFC_KEYS.WORKOUT, AFC_KEYS.DIET, AFC_KEYS.TRACKER, AFC_KEYS.STREAK, AFC_KEYS.CHAT]
      .some(key => localStorage.getItem(`${destinationPrefix}${key.replace(/^afc_/, "")}`) !== null);
    if (hasDestinationData) return;

    const cachedUsers = this.getUsers();
    const oldUser = cachedUsers.find(u => (u.email || "").toLowerCase() === (firebaseUser.email || "").toLowerCase());

    const sourceIds = [];
    if (oldUser && oldUser.id) sourceIds.push(oldUser.id);
    const current = this.currentUser();
    if (current && current.id && !sourceIds.includes(current.id)) sourceIds.push(current.id);

    // First try the legacy global keys, then the old per-user namespace.
    const keys = [AFC_KEYS.GOAL, AFC_KEYS.BMI, AFC_KEYS.CALORIES, AFC_KEYS.WORKOUT, AFC_KEYS.DIET, AFC_KEYS.TRACKER, AFC_KEYS.STREAK, AFC_KEYS.CHAT];
    keys.forEach(key => {
      const short = key.replace(/^afc_/, "");
      const destination = `${destinationPrefix}${short}`;
      if (localStorage.getItem(destination) !== null) return;

      let raw = localStorage.getItem(key);
      if (raw === null) {
        for (const sourceId of sourceIds) {
          raw = localStorage.getItem(`afc_${sourceId}_${short}`);
          if (raw !== null) break;
        }
      }
      if (raw !== null) localStorage.setItem(destination, raw);
    });
  },

  scopedKey(key) {
    const id = this.userId();
    return id && this.isUserDataKey(key) ? `afc_${id}_${key.replace(/^afc_/, "")}` : key;
  },

  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(this.scopedKey(key));
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  },

  set(key, value) {
    localStorage.setItem(this.scopedKey(key), JSON.stringify(value));
  },

  remove(key) {
    localStorage.removeItem(this.scopedKey(key));
  },

  today() {
    return new Date().toISOString().slice(0, 10);
  },

  requireAuth() {
    const user = this.currentUser();
    if (!user || !user.id) {
      window.location.href = "index.html";
      return null;
    }
    return user;
  },

  getUsers() {
    try {
      const raw = localStorage.getItem(AFC_KEYS.USERS);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  },

  setUsers(users) {
    localStorage.setItem(AFC_KEYS.USERS, JSON.stringify(users));
  },

  createId() {
    return "u_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  },

  // Keeps old localStorage data intact. Firebase accounts are now the
  // authentication source; migration is performed on successful Firebase login.
  migrateLegacyAccount() {
    return true;
  }
};


function afcToggleSidebar() {
  const sidebar = document.getElementById("afcSidebar");
  const overlay = document.getElementById("afcSidebarOverlay");
  if (!sidebar) return;
  sidebar.classList.toggle("open");
  if (overlay) overlay.classList.toggle("show", sidebar.classList.contains("open"));
}

function afcCloseSidebar() {
  const sidebar = document.getElementById("afcSidebar");
  const overlay = document.getElementById("afcSidebarOverlay");
  if (sidebar) sidebar.classList.remove("open");
  if (overlay) overlay.classList.remove("show");
}

function afcHighlightNav() {
  const path = window.location.pathname.split("/").pop() || "dashboard.html";
  document.querySelectorAll(".afc-sidebar a, .afc-bottomnav a").forEach(a => {
    if (a.getAttribute("href") === path) a.classList.add("active");
    else a.classList.remove("active");
  });
}

function afcShowUserName() {
  const user = AFC.currentUser();
  const el = document.getElementById("afcUserName");
  if (!el || !user) return;

  const initials = (user.name || "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join("");

  el.innerHTML = `<span class="afc-avatar">${initials}</span><span>Hi, ${user.name}</span>`;
}

async function afcLogout() {
  localStorage.removeItem(AFC_KEYS.USER);
  try {
    await firebase.auth().signOut();
  } catch (e) {
    // Redirect even if Firebase sign-out fails locally.
  }
  window.location.href = "index.html";
}

function afcBmiCategory(bmi) {
  if (bmi < 18.5) return { label: "Underweight", color: "#3B82F6", tip: "Zyada calories aur protein le kar healthy weight barhayein." };
  if (bmi < 25) return { label: "Normal", color: "#10B981", tip: "Bohat achi range! Yehi routine maintain karein." };
  if (bmi < 30) return { label: "Overweight", color: "#F97316", tip: "Halki calorie kami aur regular workout se fayda hoga." };
  return { label: "Obese", color: "#EF4444", tip: "Doctor aur trainer se guidance lena behtar rahega." };
}

function afcEmptyDay() {
  return { water: 0, meals: [false, false, false], workout: false };
}

function afcIsDayComplete(day) {
  return !!day && day.water >= 8 && day.meals.every(m => m) && day.workout === true;
}

function afcComputeStreak() {
  const tracker = AFC.get(AFC_KEYS.TRACKER, {});
  let streak = 0;
  const d = new Date();
  const todayKey = AFC.today();
  if (!afcIsDayComplete(tracker[todayKey])) d.setDate(d.getDate() - 1);

  while (true) {
    const key = d.toISOString().slice(0, 10);
    if (afcIsDayComplete(tracker[key])) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else break;
  }
  return streak;
}

document.addEventListener("DOMContentLoaded", () => {
  AFC.migrateLegacyAccount();
  afcHighlightNav();
  afcShowUserName();
});
