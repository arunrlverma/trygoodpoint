const $ = selector => document.querySelector(selector);
const demo = $("#demo");
const preview = $("#preview");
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
const playCover = $("#play-cover");
const tapToPlay = () => phone.matches || reduceMotion.matches || !!navigator.connection?.saveData;
let paused = tapToPlay();
let onScreen = false;
let requested = 0;
function icon(button, label, name) {
  button.setAttribute("aria-label", label);
  button.title = label;
  button.querySelector("use").setAttribute("href", "#" + name);
}
function reflectPlayback() {
  const stopped = video.paused || video.ended;
  playCover.hidden = !stopped || video.currentTime > 0;
  icon(toggle, video.ended ? "Replay video" : stopped ? "Play video" : "Pause video", stopped ? "play" : "pause");
  icon(volume, video.muted ? "Replay with sound" : "Mute video", video.muted ? "silent" : "sound");
  volume.querySelector("span").textContent = video.muted ? "Sound on" : "Mute";
}
function animate() {
  const sequence = ++requested;
  if (paused || !onScreen || document.hidden || demo.open || film.open || preview?.open) video.pause();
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
  const t = Math.min(video.currentTime, Number(seek.max));
  seek.value = String(t);
  seek.style.setProperty("--progress", (100 * t / Number(seek.max)) + "%");
  seek.setAttribute("aria-valuetext", Math.round(t) + " of " + seek.max + " seconds");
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
toggle.onclick = video.onclick = playCover.onclick = togglePlayback;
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
  video.poster = phone.matches ? "good-point-zoom-mobile.jpg?v=room5" : "good-point-zoom.jpg?v=room5";
}
phone.addEventListener("change", () => {
  const at = video.currentTime;
  if (!at && tapToPlay()) paused = true;
  poster();
  video.load();
  if (at) video.currentTime = at;
  animate();
});
reduceMotion.addEventListener("change", () => { paused = tapToPlay(); animate(); });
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

const flow = { call: ["face","See face cues"], face: ["files","Check claim"], files: ["reply","Suggest reply"], reply: ["compact","Try compact mode"] };
function fold(on) {
  demo.classList.toggle("compact",on);
  $(".meeting").hidden = !on;
  $(".demo-inner").hidden = on;
  $(".dialog-top").hidden = on;
  demo.setAttribute("aria-label",on ? "Budget review in compact mode" : "Budget review");
  if (on) demo.removeAttribute("aria-labelledby");
  else demo.setAttribute("aria-labelledby","demo-title");
  demo.scrollTop = 0;
  if (demo.open) $(on ? "#unfold" : "#fold").focus();
}
$("#fold").onclick = () => fold(true);
$("#unfold").onclick = () => fold(false);
$("#end-demo").onclick = () => demo.close();
function select(step) {
  if (step === "compact") return fold(true);
  if (demo.classList.contains("compact")) fold(false);
  for (const el of demo.querySelectorAll("[data-panel]")) el.hidden = el.dataset.panel !== step;
  for (const btn of demo.querySelectorAll(".choices button")) {
    btn.setAttribute("aria-pressed", String(btn.dataset.step === step));
  }
  const [next,label] = flow[step];
  $("#next").dataset.step = next;
  $("#next").textContent = label;
}
if (preview && typeof preview.showModal === "function") {
  for (const link of document.querySelectorAll(".shot")) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      const image = link.querySelector("img");
      const enlarged = preview.querySelector("img");
      $("#preview-title").textContent = link.closest("li").querySelector("h3").textContent;
      enlarged.src = image.src;
      enlarged.alt = image.alt;
      preview.showModal();
      animate();
    });
  }
}
for (const dialog of [demo,film,preview].filter(Boolean)) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog === film) movie.pause();
    animate();
  });
}
function openDemo(step = "call") {
  if (film.open) film.close();
  select(step);
  demo.showModal();
  animate();
}
document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.hasAttribute("data-demo")) {
    openDemo(button.dataset.demo || "call");
  } else if (button.hasAttribute("data-watch")) {
    film.showModal();
    animate();
    movie.currentTime = 0;
    movie.play().catch(() => {});
  } else if (button.dataset.step) {
    select(button.dataset.step);
    if (!demo.classList.contains("compact") && button.closest("[hidden]")) $(".choices [aria-pressed=true]").focus();
  }
});
$(".privacy-link").onclick = () => { $("#data").open = true; };
if (location.hash === "#data") $("#data").open = true;
if (location.hash === "#try-demo") {
  openDemo();
  history.replaceState(null,"",location.pathname+location.search);
}

// Checkout and release eligibility are enforced again on the account service.
async function loadAvailability() {
  const accounts = "https://good-point-accounts-production.up.railway.app";
  const offers = document.querySelectorAll("[data-sale]");
  const recovery = document.querySelector("[data-account]");
  const label = document.querySelector(".pricing-title span");
  if (!offers.length || !recovery || !label) return;
  try {
    const result = await fetch(accounts + "/healthz", {
      credentials: "omit", redirect: "error", cache: "no-store", referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(9000)
    });
    if (!result.ok) return;
    const {ok, sales, measurement, siteCounts} = await result.json();
    if (ok !== true || !["all", "desktop", "paused"].includes(sales)) return;
    recovery.href = accounts + "/account";
    recovery.parentElement.hidden = false;
    label.textContent = sales === "paused" ? "Sales paused" : sales === "desktop" ? "Desktop available" : "Available now";
    for (const link of offers) {
      const sku = link.dataset.sale;
      if (sku === "desktop" ? sales !== "paused" : ["credits2000","credits"].includes(sku) && sales === "all") {
        link.href = accounts + "/buy/" + sku;
        link.hidden = false;
      }
    }
    if (measurement === true && sales !== "paused") offerMeasurement(accounts);
    if (sales === "desktop") {
      const note = document.createElement("p");
      note.textContent = "Hosted credits coming soon";
      note.className = "purchase";
      document.querySelector(".credit-options").replaceChildren(note);
    }
    return siteCounts === true;
  } catch {
    // Visitors can still use the interactive demo while the store is offline.
  }
}
const gpCountsReady = loadAvailability();

// Ads use first-party, affirmative opt-in only. No third-party scripts or page scraping.
function offerMeasurement(accounts) {
  const params = new URLSearchParams(location.search);
  const click = params.get("fbclid");
  const optedOut = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === "1";
  if (location.origin !== "https://trygoodpoint.com" || params.get("utm_source") !== "meta" ||
      params.get("utm_medium") !== "paid_social" ||
      !["ask_dan","on_mute","ship_friday","slide_86","no_setup_fee","never_said_friday","last_slide"].includes(params.get("utm_content")) ||
      params.get("utm_campaign") !== "gp_calls_01" || !/^[A-Za-z0-9_-]{12,512}$/.test(click || "") || optedOut()) return;
  const endpoint = accounts + "/ad-event";
  const prompt = document.createElement("aside");
  prompt.setAttribute("aria-label","Optional ad measurement");
  prompt.className = "measurement";
  prompt.innerHTML = '<b>Allow ad measurement?</b><p>We can share this visit, demo activity, checkout and purchase amount with Meta using your ad click ID and browser type. An optional checkout cookie lasts one hour. We never send call content or files to Meta.</p><div><button class="pill small">Decline</button><button class="pill small">Allow</button></div>';
  document.body.append(prompt);
  const [no,yes] = prompt.querySelectorAll("button");
  no.onclick = () => prompt.remove();
  yes.onclick = () => {
    prompt.remove();
    let active = true;
    const sent = new Set(), seen = new Set();
    const stop = document.createElement("button");
    stop.textContent = "Stop ad measurement";
    stop.className = "stop-measurement";
    document.querySelector("footer").after(stop);
    const send = kind => fetch(endpoint,{method:"POST",body:new URLSearchParams({kind,click,consent:"allow-v1"}),
      credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",keepalive:true}).catch(()=>{});
    let chain = Promise.resolve();
    function once(kind) {
      if (!active || optedOut() || sent.has(kind)) return;
      sent.add(kind);
      chain = chain.then(()=> active && !optedOut() ? send(kind) : undefined);
    }
    stop.onclick = () => {
      active = false;
      chain.then(()=>send("withdraw"));
      stop.textContent = "Ad measurement stopped for this visit";
      stop.disabled = true;
    };
    once("ViewContent");
    document.addEventListener("click", e => {
      if (!e.isTrusted || !active || optedOut()) return;
      const button = e.target.closest("button");
      if (button?.hasAttribute("data-demo") && demo.open) once("DemoStarted");
      if (demo.open && sent.has("DemoStarted") && button?.dataset.step) {
        seen.add(button.dataset.step);
        if (button.dataset.step === "face") once("DemoCueTried");
        if (seen.has("files") && seen.has("reply")) once("DemoCompleted");
      }
      const link = e.target.closest("a[data-sale]");
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented ||
          link.href !== accounts + "/buy/" + link.dataset.sale || !["credits2000","credits","desktop"].includes(link.dataset.sale)) return;
      const form = document.createElement("form");
      form.method = "POST";
      form.action = endpoint;
      for (const [name,value] of Object.entries({kind:"handoff",click,consent:"allow-v1",sku:link.dataset.sale})) {
        const input = document.createElement("input");
        input.type = "hidden"; input.name = name; input.value = value; form.append(input);
      }
      document.body.append(form);
      form.submit();
      e.preventDefault();
    });
  };
}
