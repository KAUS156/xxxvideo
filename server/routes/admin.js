const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const { auth } = require("../firebase");
const db = require("../db");
const { verifyToken, isAdmin } = require("../middleware/auth");

// Local uploads folder (FREE)
const UPLOADS_DIR = path.join(__dirname, "../../public/uploads");
const VIDEOS_DIR = path.join(UPLOADS_DIR, "videos");
const THUMBS_DIR = path.join(UPLOADS_DIR, "thumbnails");

[UPLOADS_DIR, VIDEOS_DIR, THUMBS_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "video") {
      cb(null, VIDEOS_DIR);
    } else {
      cb(null, THUMBS_DIR);
    }
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || (file.fieldname === "video" ? ".mp4" : ".jpg");
    const id = req._uploadId || uuidv4();
    req._uploadId = id;
    cb(null, `${id}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }
});

// Upload video (admin only)
router.post(
  "/upload",
  verifyToken,
  isAdmin,
  upload.fields([
    { name: "video", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const { title, description, duration } = req.body;

      if (!title || !req.files?.video?.[0] || !req.files?.thumbnail?.[0]) {
        return res.status(400).json({ error: "Title, video and thumbnail are required" });
      }

      const videoFile = req.files.video[0];
      const thumbFile = req.files.thumbnail[0];
      const videoId = path.parse(videoFile.filename).name;

      const videoUrl = `/uploads/videos/${videoFile.filename}`;
      const thumbnail = `/uploads/thumbnails/${thumbFile.filename}`;

      const video = {
        id: videoId,
        title: title.trim(),
        description: (description || "").trim(),
        videoUrl,
        thumbnail,
        duration: parseInt(duration) || 0,
        views: 0,
        isPublished: true,
        createdAt: new Date().toISOString(),
        uploadedBy: req.user.uid
      };

      db.addVideo(video);

      res.json({
        success: true,
        id: videoId,
        videoUrl,
        thumbnail
      });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

// Make admin (optional helper)
router.post("/make-admin", verifyToken, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: "Email required" });

    const user = await auth.getUserByEmail(email);
    await auth.setCustomUserClaims(user.uid, { admin: true });

    res.json({ success: true, message: `${email} is now admin` });
  } catch (error) {
    console.error("Make admin error:", error);
    res.status(500).json({ error: error.message });
  }
});

// List all videos (admin)
router.get("/videos", verifyToken, isAdmin, async (req, res) => {
  try {
    const videos = db.getAllVideos();
    res.json(videos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete video
router.delete("/videos/:id", verifyToken, isAdmin, async (req, res) => {
  try {
    const video = db.getVideoById(req.params.id);

    if (!video) {
      return res.status(404).json({ error: "Video not found" });
    }

    // Delete local files
    try {
      if (video.videoUrl && video.videoUrl.startsWith("/uploads/")) {
        const videoPath = path.join(__dirname, "../../public", video.videoUrl);
        if (fs.existsSync(videoPath)) fs.unlinkSync(videoPath);
      }
      if (video.thumbnail && video.thumbnail.startsWith("/uploads/")) {
        const thumbPath = path.join(__dirname, "../../public", video.thumbnail);
        if (fs.existsSync(thumbPath)) fs.unlinkSync(thumbPath);
      }
    } catch (fileErr) {
      console.warn("File delete warning:", fileErr.message);
    }

    db.deleteVideo(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
