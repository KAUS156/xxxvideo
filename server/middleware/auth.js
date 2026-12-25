const { auth } = require("../firebase");

const ADMIN_EMAIL = "kaushal@gmail.com";

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split("Bearer ")[1];

  try {
    const decoded = await auth.verifyIdToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    console.error("Token verification failed:", error.message);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

const isAdmin = async (req, res, next) => {
  try {
    // Fixed admin email check
    if (req.user.email && req.user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      return next();
    }

    // Also allow custom claims
    const user = await auth.getUser(req.user.uid);
    if (user.customClaims && user.customClaims.admin === true) {
      return next();
    }

    return res.status(403).json({ error: "Admin access required" });
  } catch (error) {
    console.error("Admin check failed:", error.message);
    return res.status(403).json({ error: "Admin check failed" });
  }
};

module.exports = { verifyToken, isAdmin };
