document.addEventListener("DOMContentLoaded", async () => {
  await requireAuth();
  loadVideo();
});

async function loadVideo() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  const loading = document.getElementById("loading");
  const content = document.getElementById("video-content");
  const errorState = document.getElementById("error-state");

  if (!id) {
    loading.classList.add("hidden");
    errorState.classList.remove("hidden");
    return;
  }

  try {
    const token = await getToken();
    const res = await fetch(`/api/videos/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (!res.ok) throw new Error("Not found");

    const video = await res.json();

    // Update page title for SEO
    document.title = `${video.title} | Adult Videos`;

    // Set meta description dynamically
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = video.description || video.title;

    // Player
    const player = document.getElementById("player");
    player.src = video.videoUrl;
    player.poster = video.thumbnail;

    document.getElementById("video-title").textContent = video.title;
    document.getElementById("video-views").textContent = `${formatViews(video.views)} views`;
    document.getElementById("video-date").textContent = formatDate(video.createdAt);
    document.getElementById("video-description").textContent = video.description || "No description.";

    loading.classList.add("hidden");
    content.classList.remove("hidden");
  } catch (err) {
    console.error(err);
    loading.classList.add("hidden");
    errorState.classList.remove("hidden");
  }
}

function formatViews(n) {
  if (!n) return "0";
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return n.toString();
}

function formatDate(date) {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
}
