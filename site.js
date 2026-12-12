const $ = selector => document.querySelector(selector);
const demo = $("#demo");
const film = $("#film");
const movie = $("#movie");
const player = $("#player");
const video = $("#walkthrough");
const toggle = $("#toggle");
const volume = $("#volume");
const enlarge = $("#enlarge");
const seek = $("#seek");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const phone = matchMedia("(max-width: 620px)");
let paused = reduceMotion.matches || !!navigator.connection?.saveData;
let onScreen = false;
let requested = 0;
function icon(button, label, name) {
  button.setAttribute("aria-label", label);
  button.title = label;
  button.querySelector("use").setAttribute("href", "#" + name);
}
function reflectPlayback() {
  const stopped = video.paused || video.ended;
  icon(toggle, video.ended ? "Replay video" : stopped ? "Play video" : "Pause video", stopped ? "play" : "pause");
  icon(volume, video.muted ? "Replay with sound" : "Mute video", video.muted ? "silent" : "sound");
  volume.querySelector("span").textContent = video.muted ? "Sound on" : "Mute";
}
function animate() {
  const sequence = ++requested;
  if (paused || !onScreen || document.hidden || demo.open || film.open) video.pause();
  else video.play().catch(() => {
    if (sequence === requested) { paused = true; reflectPlayback(); }
  });
}
function togglePlayback() {
  paused = !video.paused && !video.ended;
  if (video.ended) video.currentTime = 0;
  animate();
}
function updateTime() {
  const t = Math.min(video.currentTime, 18);
  seek.value = String(t);
  seek.style.setProperty("--progress", (100 * t / 18) + "%");
  seek.setAttribute("aria-valuetext", Math.round(t) + " of 18 seconds");
  $("#elapsed").textContent = "0:" + String(Math.floor(t)).padStart(2, "0");
}
seek.oninput = () => {
  const target = Number(seek.value);
  if (!video.readyState) video.preload = "auto";
  video.currentTime = target;
  updateTime();
};
volume.onclick = () => {
  video.muted = !video.muted;
  video.loop = video.muted;
  if (!video.muted) {
    video.currentTime = 0;
    paused = false;
    animate();
  }
  reflectPlayback();
};
toggle.onclick = video.onclick = togglePlayback;
video.onplay = video.onpause = video.onvolumechange = reflectPlayback;
video.onended = () => { paused = true; reflectPlayback(); };
video.ontimeupdate = updateTime;
function reflectSize() {
  const full = document.fullscreenElement === player || player.classList.contains("expanded");
  icon(enlarge, full ? "Exit full screen" : "Full screen", full ? "shrink" : "expand");
}
function expandInPage(full) {
  player.classList.toggle("expanded", full);
  for (const part of document.querySelectorAll("header, .copy, figcaption, main > section, footer")) part.inert = full;
  reflectSize();
  enlarge.focus({preventScroll: true});
}
enlarge.onclick = async () => {
  if (player.classList.contains("expanded")) return expandInPage(false);
  if (document.fullscreenElement === player) return document.exitFullscreen().catch(() => {});
  try {
    if (document.fullscreenEnabled) await player.requestFullscreen();
    else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    else expandInPage(true);
  } catch { expandInPage(true); }
};
document.addEventListener("fullscreenchange", reflectSize);
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && player.classList.contains("expanded")) expandInPage(false);
});
function poster() {
  video.poster = phone.matches ? "good-point-zoom-mobile.jpg" : "good-point-zoom.jpg";
}
phone.addEventListener("change", () => {
  const at = video.currentTime;
  poster();
  video.load();
  if (at) video.currentTime = at;
  animate();
});
reduceMotion.addEventListener("change", () => { paused = reduceMotion.matches; animate(); });
document.addEventListener("visibilitychange", animate);
poster();
video.controls = false;
$(".controls").hidden = false;
reflectPlayback();
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    animate();
  }).observe(player);
} else {
  onScreen = true;
  animate();
}

const flow = { call: ["files","Check claim"], files: ["reply","Suggest reply"], reply: ["call","Start over"] };
function select(step) {
  for (const el of demo.querySelectorAll("[data-panel]")) el.hidden = el.dataset.panel !== step;
  for (const btn of demo.querySelectorAll(".choices button")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.step === step));
  }
  const [next,label] = flow[step];
  $("#next").dataset.step = next;
  $("#next").textContent = label;
}
for (const dialog of [demo,film]) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.addEventListener("click", e => {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog === film) movie.pause();
    animate();
  });
}
document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.hasAttribute("data-demo")) {
    if (film.open) film.close();
    select(button.dataset.demo || "call");
    demo.showModal();
    animate();
  } else if (button.hasAttribute("data-watch")) {
    film.showModal();
    animate();
    movie.currentTime = 0;
    movie.play().catch(() => {});
  } else if (button.dataset.step) {
    select(button.dataset.step);
    if (button.closest("[hidden]")) $(".choices [aria-pressed=true]").focus();
  }
});
$(".privacy-link").onclick = () => { $("#data").open = true; };
if (location.hash === "#data") $("#data").open = true;
