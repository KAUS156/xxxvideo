const express = require("express");
const router = express.Router();
const db = require("../db");
const { verifyToken } = require("../middleware/auth");

// GET all published videos
router.get("/", async (req, res) => {
  try {
    const videos = db.getPublishedVideos().slice(0, 50);
    res.json(videos);
  } catch (error) {
    console.error("Error fetching videos:", error);
    res.status(500).json({ error: error.message });
  }
});

// GET single video + increment views
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const video = db.incrementViews(req.params.id);

    if (!video) {
      return res.status(404).json({ error: "Video not found" });
    }

    res.json(video);
  } catch (error) {
    console.error("Error fetching video:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
