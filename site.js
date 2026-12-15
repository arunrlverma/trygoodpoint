// Keep the live ads on this page, with one clear next step into the related call.
function matchAd() {
  const params=new URLSearchParams(location.search);
  if(params.get("utm_source")!=="meta"||params.get("utm_medium")!=="paid_social"||params.get("utm_campaign")!=="gp_calls_01")return;
  const campaign={
    ask_dan:["consulting/invoice","Explain the June invoice","Use your expense report to answer a client’s question on the call."],
    on_mute:["sales/cheaper","Try a sales call","Get a suggested reply when a prospect asks for a lower price."],
    ship_friday:["english/pushback","Try the Friday deadline","The team wants everything by Friday. Find a way to push back."],
    slide_86:["executive/approved","Practice a check-in","Notice a reaction? Ask a follow-up before assuming everyone agrees."],
    no_setup_fee:["negotiation/setup","Find the $2,500 fee","The vendor says setup is free. Check page two before you sign."],
    never_said_friday:["agency/friday","Check what was promised","Was Friday the deadline for a draft or the finished work? Check the transcript."],
    last_slide:["founders/margin","Try a pitch deck question","Find the number in your slides while the investor is still on the call."]
  };
  const key=params.get("utm_content");
  if(!Object.hasOwn(campaign,key))return;
  const [scene,action,copy]=campaign[key];
  const link=document.querySelector("#practice");
  link.href="/try/"+scene+".html";
  link.firstChild.nodeValue=action+" ";
  document.querySelector(".hero .copy p").textContent=copy;
  const top=document.querySelector("header [data-demo]");
  const all=document.createElement("a");
  all.className=top.className; all.href="/try/"; all.textContent="All 30 demos";
  top.replaceWith(all);
}
matchAd();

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
  // A browser may block a cross-site availability request yet allow navigation.
  // The store checks the release and sale state again before creating a session.
  function offerStoreCheck() {
    const license = document.querySelector('[data-sale="desktop"]');
    if (!license) return;
    label.textContent = "Check availability";
    license.href = accounts + "/buy/desktop";
    license.textContent = "Check license availability";
    license.hidden = false;
  }
  let result;
  try {
    result = typeof gpStatus!=="undefined" ? {ok:true,json:()=>gpStatus} : await fetch(accounts + "/healthz", {
      credentials: "omit", redirect: "error", cache: "no-store", referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(9000)
    });
  } catch {
    return offerStoreCheck();
  }
  if (!result.ok) return;
  try {
    const status=await result.json();
    if(!status)return offerStoreCheck();
    const {ok, sales, measurement, siteCounts} = status;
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
    if (measurement === true && sales !== "paused" && !earlyChoice) offerMeasurement(accounts);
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
const earlyChoice = typeof gpStatus!=="undefined" && paidArrival() && location.hash!=="#pricing";
if(earlyChoice) offerMeasurement("https://good-point-accounts-production.up.railway.app",gpStatus);
const gpCountsReady = loadAvailability();

function paidArrival(){
  const p=new URLSearchParams(location.search);
  return (p.get("utm_source")==="meta" && p.get("utm_medium")==="paid_social")||/^[A-Za-z0-9_-]{12,512}$/.test(p.get("fbclid")||"");
}

// Measurement is independent of checkout. An unavailable tracker must never block a sale.
function offerMeasurement(accounts, availability) {
  const params=new URLSearchParams(location.search);
  const optedOut=()=>navigator.globalPrivacyControl===true || navigator.doNotTrack==="1" || window.doNotTrack==="1";
  if(location.origin!=="https://trygoodpoint.com" || optedOut())return;
  const endpoint=accounts+"/ad-event";
  const prompt=document.createElement("aside");
  prompt.setAttribute("aria-label","Optional ad measurement");
  prompt.className="measurement";
  const info="With your permission, Good Point and Meta measure visits, demos, checkout and purchases. The Meta Pixel may set cookies. Data includes browser and click IDs, campaign tags, purchase amount and a hashed checkout email for matching. The checkout cookie lasts an hour. You can decline and still buy.";
  if(availability){
    prompt.classList.add("arrival");
    prompt.innerHTML='<details><summary>Let Meta measure visits and purchases? <span>Details</span></summary><p>'+info+'</p></details><div><button type="button" class="pill small">Decline</button><button type="button" class="pill small">Allow</button></div>';
    document.getElementById("gp-ad-choice").append(prompt);
  }else{
    prompt.innerHTML='<b>Allow ad measurement?</b><p>'+info+'</p><div><button type="button" class="pill small">Decline</button><button type="button" class="pill small">Allow</button></div>';
    // Don't insert a late prompt above a visitor who already jumped to pricing.
    const introEnd=document.querySelector(".hero .compat");
    const pastIntro=location.hash==="#pricing" || introEnd.getBoundingClientRect().bottom<0;
    const anchor=pastIntro?document.querySelector("#pricing .pricing-help"):introEnd;
    anchor.after(prompt);
  }
  const [no,yes]=prompt.querySelectorAll("button");
  let closed=false;
  no.onclick=()=>{closed=true;prompt.remove()};
  if(availability)availability.then(status=>{
    if(!status?.ok || !status.measurement || !["all","desktop"].includes(status.sales))prompt.remove();
  });
  yes.onclick=async ()=>{
    if(closed||yes.disabled)return;
    if(availability){
      yes.disabled=true;
      const status=await availability;
      if(closed||!status?.ok||status.measurement!==true||!["all","desktop"].includes(status.sales))return;
    }
    closed=true;
    prompt.remove();
    if(optedOut())return;
    let active=true;
    function cookie(name){
      try{return document.cookie.split(/;\s*/).find(v=>v.startsWith(name+"="))?.slice(name.length+1)||"";}catch{return "";}
    }
    const old=cookie("_fbc").match(/^fb\.\d\.\d{13}\.([A-Za-z0-9_-]{12,512})$/);
    const raw=params.get("fbclid");
    const click=/^[A-Za-z0-9_-]{12,512}$/.test(raw||"")?raw:old?.[1]||"";
    const fbc=click && old?.[1]===click?old[0]:click?"fb.1."+Date.now()+"."+click:"";
    const prior=cookie("_fbp");
    const fbp=/^fb\.1\.\d{13}\.\d{1,20}$/.test(prior)?prior:"fb.1."+Date.now()+"."+crypto.getRandomValues(new Uint32Array(1))[0];
    const fields={click,fbc,fbp,consent:"allow-v2"};
    for(const k of ["utm_source","utm_medium","utm_campaign","utm_content","utm_id","utm_term"])
      if(/^[a-zA-Z0-9_. +~-]{1,128}$/.test(params.get(k)||""))fields[k]=params.get(k);
    if(fields.utm_content==="gp_test")fields.test_code=new URLSearchParams(location.hash.slice(1)).get("test_event_code")||"";
    const stop=document.createElement("button");
    stop.textContent="Stop ad measurement";
    stop.className="stop-measurement";
    document.querySelector("footer").after(stop);
    const send=kind=>fetch(endpoint,{method:"POST",body:new URLSearchParams({...fields,kind}),credentials:"omit",
      redirect:"error",referrerPolicy:"no-referrer",keepalive:true}).catch(()=>null);
    const sent=new Set(),seen=new Set();
    function once(kind){
      if(!active || optedOut() || sent.has(kind))return;
      sent.add(kind);
      chain=chain.then(()=>active && !optedOut()?send(kind):null);
    }
    const q=window.fbq=function(){q.callMethod?q.callMethod.apply(q,arguments):q.queue.push(arguments);};
    q.queue=[];q.push=q;q.version="2.0";q.loaded=true;
    const sdk=document.createElement("script");
    sdk.src="https://connect.facebook.net/en_US/fbevents.js";sdk.async=true;
    // Set only after opt-in. Keep the browser and server identifiers aligned.
    try{
      document.cookie="_fbp="+fbp+"; Max-Age=3600; Path=/; Secure; SameSite=Lax";
      if(fbc)document.cookie="_fbc="+fbc+"; Max-Age=3600; Path=/; Secure; SameSite=Lax";
    }catch{}
    q("set","autoConfig",false,"1680027827192456");
    q("init","1680027827192456");
    document.head.append(sdk);
    // Match the server's deduplication keys. No storefront round trip on the
    // browser Pixel's critical path. Older webviews use the returned IDs.
    const landing=send("PageView").then(r=>r?.ok?r.json():null).catch(()=>null);
    let chain=landing;
    async function browserIds(){
      try{
        if(!crypto.subtle || typeof TextEncoder==="undefined")return landing;
        const sha=async text=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text))),
          b=>b.toString(16).padStart(2,"0")).join("");
        const dataset="1680027827192456";
        const visit=await sha(dataset+"|v2|"+(click||fbp));
        const id=name=>sha([dataset,visit,name,""].join("|"));
        return {PageView:await id("PageView"),ViewContent:await id("ViewContent")};
      }catch{return landing;}
    }
    browserIds().then(ids=>{
      if(active && !optedOut())for(const name of ["PageView","ViewContent"])
        if(/^[a-f0-9]{64}$/.test(ids?.[name]))q("track",name,{},{eventID:ids[name]});
    }).catch(()=>{});
    stop.onclick=()=>{
      active=false;
      q("consent","revoke");
      for(const key of ["_fbc","_fbp"])for(const domain of ["","; Domain=trygoodpoint.com"])
        try{document.cookie=key+"=; Max-Age=0; Path=/; Secure"+domain;}catch{}
      void send("withdraw");
      stop.textContent="Ad measurement stopped for this visit";stop.disabled=true;
    };
    document.addEventListener("click",e=>{
      if(!e.isTrusted || !active || optedOut())return;
      const button=e.target.closest("button");
      if(button?.hasAttribute("data-demo") && demo.open)once("DemoStarted");
      if(demo.open && sent.has("DemoStarted") && button?.dataset.step){
        seen.add(button.dataset.step);
        if(button.dataset.step==="face")once("DemoCueTried");
        if(seen.has("files") && seen.has("reply"))once("DemoCompleted");
      }
      const link=e.target.closest("a");
      if(!link || e.defaultPrevented || e.altKey)return;
      const sku=link.href===accounts+"/account"?"account":link.dataset.sale;
      if(sku!=="account" && (!["credits2000","credits","desktop"].includes(sku) || link.href!==accounts+"/buy/"+sku))return;
      const form=document.createElement("form");
      form.method="POST";form.action=endpoint;
      if(e.metaKey||e.ctrlKey||e.shiftKey||link.target==="_blank"){form.target="_blank";form.rel="noopener";}
      for(const [name,value] of Object.entries({...fields,kind:"handoff",sku})){
        const input=document.createElement("input");input.type="hidden";input.name=name;input.value=value;form.append(input);
      }
      document.body.append(form);form.submit();e.preventDefault();
    });
  };
}
