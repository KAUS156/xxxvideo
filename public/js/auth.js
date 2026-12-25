const auth = firebase.auth();

// ========== Admin Email (fixed) ==========
const ADMIN_EMAIL = "kaushal@gmail.com";

// ========== Age Gate ==========
function checkAge() {
  const verified = localStorage.getItem("age_verified");
  const ageGate = document.getElementById("age-gate");
  if (ageGate && !verified) {
    ageGate.classList.remove("hidden");
  }
}

function confirmAge() {
  localStorage.setItem("age_verified", "true");
  const ageGate = document.getElementById("age-gate");
  if (ageGate) ageGate.classList.add("hidden");
}

function exitSite() {
  window.location.href = "https://www.google.com";
}

// ========== Google Login ==========
async function loginWithGoogle() {
  const provider = new firebase.auth.GoogleAuthProvider();
  try {
    const result = await auth.signInWithPopup(provider);
    const token = await result.user.getIdToken();
    localStorage.setItem("idToken", token);
    window.location.href = "/";
  } catch (error) {
    console.error("Login error:", error);
    alert("Login failed: " + error.message);
  }
}

// ========== Email + Password Login ==========
async function loginWithEmail(email, password) {
  try {
    const result = await auth.signInWithEmailAndPassword(email, password);
    const token = await result.user.getIdToken();
    localStorage.setItem("idToken", token);
    window.location.href = "/";
  } catch (error) {
    console.error("Email login error:", error);
    let msg = error.message;
    if (error.code === "auth/user-not-found") {
      msg = "User not found. Pehle Firebase me user create karo.";
    } else if (error.code === "auth/wrong-password") {
      msg = "Wrong password";
    } else if (error.code === "auth/invalid-email") {
      msg = "Invalid email";
    } else if (error.code === "auth/invalid-credential") {
      msg = "Invalid email or password";
    }
    alert("Login failed: " + msg);
  }
}

function logout() {
  auth.signOut().then(() => {
    localStorage.removeItem("idToken");
    window.location.href = "/login.html";
  });
}

// ========== Check if current user is admin ==========
function isAdminUser(user, idTokenResult) {
  if (!user) return false;
  // Fixed admin email
  if (user.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  // Or custom claim
  if (idTokenResult && idTokenResult.claims && idTokenResult.claims.admin === true) {
    return true;
  }
  return false;
}

// ========== Auth State Guard ==========
function requireAuth() {
  return new Promise((resolve) => {
    auth.onAuthStateChanged(async (user) => {
      if (!user) {
        window.location.href = "/login.html";
        return;
      }
      // Refresh token
      const token = await user.getIdToken(true);
      localStorage.setItem("idToken", token);

      // Show user name if element exists
      const nameEl = document.getElementById("user-name");
      if (nameEl) {
        nameEl.textContent = user.displayName || user.email;
      }

      // Check admin
      const idTokenResult = await user.getIdTokenResult();
      const adminLink = document.getElementById("admin-link");
      if (adminLink && isAdminUser(user, idTokenResult)) {
        adminLink.classList.remove("hidden");
      }

      resolve(user);
    });
  });
}

// Helper to get current token
async function getToken() {
  const user = auth.currentUser;
  if (!user) return null;
  return await user.getIdToken();
}

// Run age check on pages that have the gate
document.addEventListener("DOMContentLoaded", () => {
  checkAge();
});
