const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "../data/videos.json");

// Ensure data folder + file exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify([], null, 2));
}

function readVideos() {
  try {
    const raw = fs.readFileSync(DB_PATH, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("DB read error:", err.message);
    return [];
  }
}

function writeVideos(videos) {
  fs.writeFileSync(DB_PATH, JSON.stringify(videos, null, 2));
}

function getAllVideos() {
  return readVideos().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function getPublishedVideos() {
  return getAllVideos().filter((v) => v.isPublished !== false);
}

function getVideoById(id) {
  return readVideos().find((v) => v.id === id) || null;
}

function addVideo(video) {
  const videos = readVideos();
  videos.push(video);
  writeVideos(videos);
  return video;
}

function updateVideo(id, updates) {
  const videos = readVideos();
  const idx = videos.findIndex((v) => v.id === id);
  if (idx === -1) return null;
  videos[idx] = { ...videos[idx], ...updates };
  writeVideos(videos);
  return videos[idx];
}

function deleteVideo(id) {
  const videos = readVideos();
  const filtered = videos.filter((v) => v.id !== id);
  if (filtered.length === videos.length) return false;
  writeVideos(filtered);
  return true;
}

function incrementViews(id) {
  const videos = readVideos();
  const idx = videos.findIndex((v) => v.id === id);
  if (idx === -1) return null;
  videos[idx].views = (videos[idx].views || 0) + 1;
  writeVideos(videos);
  return videos[idx];
}

module.exports = {
  getAllVideos,
  getPublishedVideos,
  getVideoById,
  addVideo,
  updateVideo,
  deleteVideo,
  incrementViews
};
