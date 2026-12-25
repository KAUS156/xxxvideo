const admin = require("firebase-admin");
const path = require("path");

// Load service account (only needed for Auth)
const serviceAccountPath = path.join(__dirname, "../serviceAccountKey.json");

let serviceAccount;
try {
  serviceAccount = require(serviceAccountPath);
} catch (err) {
  console.error("❌ serviceAccountKey.json not found!");
  console.error("Download it from Firebase Console → Project Settings → Service Accounts → Generate new private key");
  process.exit(1);
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const auth = admin.auth();

module.exports = { admin, auth };
