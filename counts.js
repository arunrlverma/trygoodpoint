(function collectGP(config) {
  "use strict";
  if(location.origin!==config.site || navigator.webdriver) return;
  const main=document.querySelector("main[data-code]");
  const scene=main?.dataset.code;
  const call=!!scene&&main.dataset.route===location.pathname&&/^([a-z_]{2,30})$/.test(scene)&&
    location.pathname==="/try/"+scene.slice(0,scene.lastIndexOf("_")).replaceAll("_","-")+"/"+scene.split("_").pop()+".html";
  // The v1 store groups landing pages under "home". v2 separates practice calls.
  const page=call?"home":{"/":"home","/index.html":"home","/tour.html":"tour"}[location.pathname];
  if(!page)return;
  // Reuse the storefront's readiness check on the home page. On the tour,
  // check the same first-party status without credentials or page parameters.
  let byScene=false;
  const ready = typeof gpStatus!=="undefined" ? gpStatus.then(x=>{
    byScene=x?.callCounts===true;
    return x?.ok===true && x.siteCounts===true;
  }) : typeof gpCountsReady !== "undefined" ? gpCountsReady :
    fetch(config.store+"/healthz", {credentials:"omit",referrerPolicy:"no-referrer",
      cache:"no-store",redirect:"error",signal:AbortSignal.timeout(9000)})
      .then(r=>r.ok ? r.json() : null).then(x=>x?.ok===true&&x.siteCounts===true)
      .catch(()=>false);
  ready.then(enabled=>{
    const notice=document.getElementById("gp-site-notice");
    if (notice && enabled===true) notice.hidden=false;
  });
  const optKey="gp.noSiteCounts";
  const control=document.getElementById("gp-stats-choice");
  function blocked(){
    if(navigator.globalPrivacyControl===true || navigator.doNotTrack==="1" || window.doNotTrack==="1")return true;
    try{return localStorage.getItem(optKey)==="1";}catch{return true;}
  }
  if(control) {
    control.hidden=false;
    const sync=()=>{
      control.textContent=blocked()?"Site counts off":"Turn off site counts";
      control.disabled=blocked();
    };
    control.onclick=()=>{
      try{localStorage.setItem(optKey,"1");}catch{}
      stopped=true; control.disabled=true; control.textContent="Site counts off";
    };
    sync();
  }
  let stopped=blocked();
  if(stopped)return;
  const params=new URLSearchParams(location.search);
  let source="direct",ad="-";
  const key=params.get("utm_content");
  if(key==="gp_test"||params.get("gp_preview")==="1")return;
  const paidCall=call && params.get("utm_source")==="meta" && params.get("utm_medium")==="paid_social" &&
    params.get("utm_campaign")==="gp_use_cases_01" && key===scene && params.get("utm_term")===location.pathname.split("/")[2];
  if(!call&&params.get("utm_source")==="meta"&&params.get("utm_medium")==="paid_social"&&
      params.get("utm_campaign")==="gp_calls_01"&&Object.hasOwn(config.ads,key)){
    source="meta"; ad=key;
  }else if(paidCall){
    // Never credit a new campaign to an unrelated legacy creative.
    source="other";
  }else if(document.referrer){
    source="other";
    try{
      const h=new URL(document.referrer).hostname.toLowerCase().replace(/\.$/,"");
      const byDomain={"trygoodpoint.com":"internal","facebook.com":"facebook","fb.com":"facebook","instagram.com":"instagram",
        "google.com":"google","google.ca":"google","bing.com":"bing","youtube.com":"youtube","youtu.be":"youtube",
        "linkedin.com":"linkedin","t.co":"x","x.com":"x","twitter.com":"x","reddit.com":"reddit",
        "chatgpt.com":"chatgpt","duckduckgo.com":"duckduckgo","tiktok.com":"tiktok","checkout.stripe.com":"stripe"};
      for(const domain of Object.keys(byDomain)){
        if(h===domain||h.endsWith("."+domain)){source=byDomain[domain];break;}
      }
    }catch{}
  }
  const seen=new Set();
  function once(kind){
    if(stopped||blocked()||seen.has(kind)||!seen.has("view")&&kind!=="view") return;
    seen.add(kind);
    ready.then(enabled=>{
      if(enabled!==true||stopped||blocked())return;
      const fields=call&&byScene
        ? {page:"calls",source:paidCall?"meta":source,ad:paidCall?scene:"-",kind}
        : {page,source,ad,kind};
      return fetch(config.store+"/site-count",{
        method:"POST",credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",
        keepalive:true,redirect:"error",body:new URLSearchParams(fields)
      });
    }).catch(()=>{});
  }
  const demo=document.getElementById("demo");
  function show(){
    if(document.visibilityState!=="visible"||document.prerendering)return;
    once("view");
    if(page==="home"&&demo?.open)once("demo");
    if(page==="tour")chapter();
  }
  const viewer=document.querySelector(".viewer");
  function chapter(){
    const id=viewer?.dataset.screen;
    if(page==="tour"&&config.tour.includes(id))once("tour_"+id);
  }
  if(page==="tour"&&viewer&&typeof MutationObserver==="function"){
    new MutationObserver(chapter).observe(viewer,{attributes:true,attributeFilter:["data-screen"]});
  }
  document.addEventListener("visibilitychange",show);
  document.addEventListener("prerenderingchange",show);
  show();
  const pricing=document.getElementById("pricing");
  if(pricing&&typeof IntersectionObserver==="function"){
    new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>=0.15)&&document.visibilityState==="visible")once("pricing");
    },{threshold:0.15}).observe(pricing);
  }
  // Capture the original "Next" step before the demo changes its label and data-step.
  document.addEventListener("click",e=>{
    if(!e.isTrusted||stopped||page!=="home")return;
    const b=e.target.closest("button"), link=e.target.closest("a[data-sale]");
    if(link&&Object.hasOwn(config.plans,link.dataset.sale)&&link.href===config.store+"/buy/"+link.dataset.sale){
      once("buy_"+link.dataset.sale);
    }
    if(!b)return;
    if(call){
      if(b.id==="hint"||b.id==="compare"||b.hasAttribute("data-answer"))once("demo");
      if(b.id==="hint"||b.id==="compare")once("claim");
      if(b.id==="third")once("reply");
      if(b.hasAttribute("data-answer"))once("complete");
      return;
    }
    const step=b.dataset.step,start=b.hasAttribute("data-demo");
    if(!start&&!Object.hasOwn(config.steps,step))return;
    setTimeout(()=>{
      if(!demo?.open)return;
      once("demo");
      if(!start){
        once(config.steps[step]);
        if(seen.has("claim")&&seen.has("reply"))once("complete");
      }
    },0);
  },true);
})({"site":"https://trygoodpoint.com","store":"https://good-point-accounts-production.up.railway.app","ads":{"ask_dan":"Ask Dan","on_mute":"On Mute","ship_friday":"Ship Friday","slide_86":"Slide 86","no_setup_fee":"No Setup Fee","never_said_friday":"I Never Said Friday","last_slide":"The Last Slide"},"channels":{"direct":"Direct or unavailable","internal":"Good Point","meta":"Meta ads","facebook":"Facebook","instagram":"Instagram","google":"Google","youtube":"YouTube","bing":"Bing","linkedin":"LinkedIn","x":"X","reddit":"Reddit","chatgpt":"ChatGPT","duckduckgo":"DuckDuckGo","tiktok":"TikTok","stripe":"Stripe return","other":"Other referrals"},"plans":{"desktop":"Lifetime license","credits2000":"2,000 credits","credits":"500 credits"},"steps":{"face":"cue","files":"claim","reply":"reply"},"tour":["start","transcript","moments","cues","files","reply","compact","summary"]});
