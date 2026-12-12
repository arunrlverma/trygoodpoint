const $ = selector => document.querySelector(selector);
const demo = $("#demo");
const film = $("#film");
const movie = $("#movie");
const portraits = $("#portraits");
const motion = $(".motion");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let paused = reduceMotion.matches;
function animate() {
  if (paused || document.hidden || demo.open || film.open) portraits.pause();
  else portraits.play().catch(() => { paused = true; reflectPlayback(); });
}
function reflectPlayback() {
  const label = portraits.paused ? "Play" : "Pause";
  motion.setAttribute("aria-label", label + " animation");
  motion.querySelector("use").setAttribute("href", "#" + label.toLowerCase());
}
motion.onclick = () => { paused = !portraits.paused; animate(); };
portraits.onplay = portraits.onpause = reflectPlayback;
reduceMotion.addEventListener("change", () => { paused = reduceMotion.matches; animate(); });
document.addEventListener("visibilitychange", animate);
animate();

const flow = { call: ["files","Check files"], files: ["reply","Suggest reply"], reply: ["call","Start over"] };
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
