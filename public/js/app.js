document.addEventListener("DOMContentLoaded", async () => {
  await requireAuth();
  loadVideos();
});

async function loadVideos() {
  const loading = document.getElementById("loading");
  const grid = document.getElementById("video-grid");
  const empty = document.getElementById("empty-state");
  const countEl = document.getElementById("video-count");

  try {
    const res = await fetch("/api/videos");
    const videos = await res.json();

    loading.classList.add("hidden");

    if (!videos || videos.length === 0) {
      empty.classList.remove("hidden");
      return;
    }

    countEl.textContent = `${videos.length} videos`;
    grid.classList.remove("hidden");
    grid.innerHTML = "";

    videos.forEach((video) => {
      const duration = formatDuration(video.duration);
      const card = document.createElement("a");
      card.href = `/video.html?id=${video.id}`;
      card.className = "video-card group block";
      card.innerHTML = `
        <div class="relative aspect-video rounded-xl overflow-hidden bg-zinc-800">
          <img src="${video.thumbnail}" alt="${escapeHtml(video.title)}"
            class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            loading="lazy" />
          <div class="absolute bottom-2 right-2 bg-black/80 text-xs px-2 py-1 rounded font-medium">
            ${duration}
          </div>
        </div>
        <h3 class="mt-3 font-medium line-clamp-2 group-hover:text-brand-500 transition">
          ${escapeHtml(video.title)}
        </h3>
        <p class="text-sm text-zinc-500 mt-1">${formatViews(video.views)} views</p>
      `;
      grid.appendChild(card);
    });
  } catch (err) {
    console.error(err);
    loading.classList.add("hidden");
    empty.classList.remove("hidden");
    empty.innerHTML = `<p class="text-lg text-red-400">Failed to load videos</p>`;
  }
}

function formatDuration(seconds) {
  if (!seconds) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function formatViews(n) {
  if (!n) return "0";
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return n.toString();
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text || "";
  return div.innerHTML;
}
