document.addEventListener("DOMContentLoaded", async () => {
  const user = await requireAuth();

  // Check admin (email or claim)
  const idTokenResult = await user.getIdTokenResult();
  if (!isAdminUser(user, idTokenResult)) {
    alert("You are not an admin. Access denied.");
    window.location.href = "/";
    return;
  }

  loadAdminVideos();
  setupUploadForm();
});

function setupUploadForm() {
  const form = document.getElementById("upload-form");
  const btn = document.getElementById("upload-btn");
  const progress = document.getElementById("upload-progress");
  const progressBar = document.getElementById("progress-bar");
  const progressText = document.getElementById("progress-text");
  const message = document.getElementById("message");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    btn.disabled = true;
    progress.classList.remove("hidden");
    progressBar.style.width = "30%";
    progressText.textContent = "Uploading video & thumbnail...";
    message.classList.add("hidden");

    try {
      const token = await getToken();
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      progressBar.style.width = "90%";

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Upload failed");

      progressBar.style.width = "100%";
      progressText.textContent = "Upload complete!";

      message.className = "mt-6 p-4 rounded-xl bg-green-900/50 border border-green-700 text-green-300";
      message.textContent = `✅ Video uploaded successfully! ID: ${data.id}`;
      message.classList.remove("hidden");

      form.reset();
      loadAdminVideos();
    } catch (err) {
      console.error(err);
      message.className = "mt-6 p-4 rounded-xl bg-red-900/50 border border-red-700 text-red-300";
      message.textContent = `❌ ${err.message}`;
      message.classList.remove("hidden");
    } finally {
      btn.disabled = false;
      setTimeout(() => {
        progress.classList.add("hidden");
        progressBar.style.width = "0%";
      }, 1500);
    }
  });
}

async function loadAdminVideos() {
  const container = document.getElementById("admin-videos");
  try {
    const token = await getToken();
    const res = await fetch("/api/admin/videos", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const videos = await res.json();

    if (!videos.length) {
      container.innerHTML = `<p class="text-zinc-500">No videos uploaded yet.</p>`;
      return;
    }

    container.innerHTML = videos.map((v) => `
      <div class="flex items-center gap-4 bg-zinc-900 border border-zinc-800 rounded-xl p-4">
        <img src="${v.thumbnail}" class="w-24 h-14 object-cover rounded-lg" alt="" />
        <div class="flex-1 min-w-0">
          <h3 class="font-medium truncate">${escapeHtml(v.title)}</h3>
          <p class="text-sm text-zinc-500">${formatViews(v.views)} views</p>
        </div>
        <button onclick="deleteVideo('${v.id}')" class="text-sm px-3 py-1.5 bg-red-900/50 hover:bg-red-800 text-red-300 rounded-lg transition">
          Delete
        </button>
      </div>
    `).join("");
  } catch (err) {
    container.innerHTML = `<p class="text-red-400">Failed to load videos</p>`;
  }
}

async function deleteVideo(id) {
  if (!confirm("Delete this video?")) return;
  try {
    const token = await getToken();
    const res = await fetch(`/api/admin/videos/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      loadAdminVideos();
    } else {
      alert("Delete failed");
    }
  } catch (err) {
    alert("Error: " + err.message);
  }
}

function formatViews(n) {
  if (!n) return "0";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return n.toString();
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text || "";
  return div.innerHTML;
}
