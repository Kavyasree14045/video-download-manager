const API = "/api";
const state = { token: localStorage.getItem("sv_token"), user: null, videos: [], mode: "login" };
const $ = (id) => document.getElementById(id);
const authDialog = $("authDialog");

function headers(json = true) {
  const result = {};
  if (json) result["Content-Type"] = "application/json";
  if (state.token) result.Authorization = `Bearer ${state.token}`;
  return result;
}
async function api(url, options = {}) {
  const response = await fetch(`${API}${url}`, { ...options, headers: { ...headers(), ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
function toast(message) {
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3200);
}
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}
function openAuth(mode) {
  state.mode = mode;
  $("authTitle").textContent = mode === "login" ? "Log in" : "Create your account";
  $("authEyebrow").textContent = mode === "login" ? "WELCOME BACK" : "START YOUR COLLECTION";
  $("authSubmit").textContent = mode === "login" ? "Log in" : "Create account";
  $("nameField").style.display = mode === "login" ? "none" : "grid";
  $("authSwitch").innerHTML = mode === "login" ? 'New here? <button type="button" class="text-button" id="switchAuth">Create an account</button>' : 'Already registered? <button type="button" class="text-button" id="switchAuth">Log in</button>';
  $("switchAuth").addEventListener("click", () => openAuth(mode === "login" ? "register" : "login"));
  $("authError").textContent = "";
  authDialog.showModal();
}
function renderAccount() {
  const area = $("accountArea");
  if (!state.user) {
    area.innerHTML = '<button class="btn btn-outline" id="loginOpen">Log in</button><button class="btn btn-primary" id="registerOpen">Create account</button>';
    $("loginOpen").onclick = () => openAuth("login"); $("registerOpen").onclick = () => openAuth("register");
    $("planName").textContent = "Sign in to see your plan";
    $("usageText").textContent = "Create an account to track daily downloads.";
    $("usageCount").textContent = "—"; $("usageBar").style.width = "0%";
    $("historyList").innerHTML = '<div class="empty-state">Log in to view your download history.</div>';
    return;
  }
  area.innerHTML = `<span class="muted">Hi, ${escapeHtml(state.user.name)}</span><button class="btn btn-outline" id="logoutBtn">Log out</button>`;
  $("logoutBtn").onclick = logout;
}
async function refreshUsage() {
  if (!state.user) return;
  const usage = await api("/downloads/usage");
  $("planName").textContent = usage.planLabel;
  $("usageText").textContent = `${usage.remaining} download${usage.remaining === 1 ? "" : "s"} remaining today`;
  $("usageCount").textContent = `${usage.used} / ${usage.limit}`;
  $("usageBar").style.width = `${Math.min(100, usage.used / usage.limit * 100)}%`;
  $("resetText").textContent = `Daily quota resets at 00:00 UTC · ${usage.remaining} remaining`;
}
async function loadVideos() {
  try {
    const data = await api("/videos");
    state.videos = data.videos;
    $("videoCount").textContent = `${state.videos.length} videos`;
    $("videoGrid").innerHTML = state.videos.map(video => `
      <article class="video-card">
        <div class="thumb">
  <img
    src="${escapeHtml(video.thumbnail || '')}"
    alt="${escapeHtml(video.title)}"
    loading="lazy"
    onerror="this.style.display='none'"
  >
</div>
        <div class="video-info"><div class="video-meta"><span>${escapeHtml(video.category)}</span><span>${escapeHtml(video.duration)}</span></div>
          <h3>${escapeHtml(video.title)}</h3><p>${escapeHtml(video.description)}</p>
          <button class="btn btn-primary download-btn" data-video="${video._id}" ${!state.user ? "disabled" : ""}>${state.user ? "↓  Download video" : "Log in to download"}</button>
        </div>
      </article>`).join("") || '<div class="empty-state">No videos are available yet.</div>';
    document.querySelectorAll("[data-video]").forEach(button => button.addEventListener("click", () => downloadVideo(button.dataset.video, button)));
  } catch (error) { $("videoGrid").innerHTML = `<div class="empty-state">${escapeHtml(error.message)}</div>`; }
}
async function downloadVideo(videoId, button) {
  if (!state.user) return openAuth("login");
  button.disabled = true; button.textContent = "Checking your plan…";
  try {
    const result = await api(`/downloads/${videoId}`, { method: "POST", body: "{}" });
    toast("Download approved. Starting your video…");
    await Promise.all([refreshUsage(), loadHistory()]);
    window.location.assign(result.downloadUrl);
  } catch (error) {
    toast(error.message);
    await refreshUsage().catch(() => {});
  } finally {
    button.disabled = false; button.textContent = "↓  Download video";
  }
}
async function loadHistory() {
  if (!state.user) return;
  const data = await api("/downloads/history");
  $("historyList").innerHTML = data.downloads.length ? data.downloads.map(item => {
    const date = new Date(item.downloadDate).toLocaleString();
    const video = item.video || {};
    return `<div class="history-row"><img src="${escapeHtml(video.thumbnail || "")}" alt=""><div><h3>${escapeHtml(video.title || "Video unavailable")}</h3><p>${escapeHtml(date)} · ${escapeHtml(video.category || "Video")}</p></div><span class="plan-chip">${escapeHtml(item.userPlan.replace("_", " "))}</span></div>`;
  }).join("") : '<div class="empty-state">No downloads yet. Your saved videos will appear here.</div>';
}
async function loginOrRegister(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const body = Object.fromEntries(form.entries());
  const endpoint = state.mode === "login" ? "/auth/login" : "/auth/register";
  try {
    const result = await api(endpoint, { method: "POST", body: JSON.stringify(body) });
    state.token = result.token; state.user = result.user;
    localStorage.setItem("sv_token", state.token);
    authDialog.close(); renderAccount(); await Promise.all([loadVideos(), refreshUsage(), loadHistory()]);
    toast(`Welcome, ${state.user.name}!`);
  } catch (error) { $("authError").textContent = error.message; }
}
function logout() {
  state.token = null; state.user = null; localStorage.removeItem("sv_token");
  renderAccount(); loadVideos(); toast("You have logged out.");
}
async function initialize() {
  $("loginOpen").onclick = () => openAuth("login");
  $("registerOpen").onclick = () => openAuth("register");
  $("authForm").addEventListener("submit", loginOrRegister);
  $("upgradeHint").onclick = () => toast("Demo plans: Free 1/day · Premium Basic 5/day · Premium Pro 20/day. Plan upgrades are managed by an administrator.");
  await loadVideos();
  if (state.token) {
    try {
      const result = await api("/auth/me"); state.user = result.user;
      renderAccount(); await Promise.all([loadVideos(), refreshUsage(), loadHistory()]);
    } catch { logout(); }
  } else renderAccount();
}
initialize();
