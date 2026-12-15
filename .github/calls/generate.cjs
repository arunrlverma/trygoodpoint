const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const ads=require('./scenarios.cjs'),paths=require('./paths.cjs')
// Run node .github/calls/generate.cjs at the repository root. SITE can point to an alternate output folder.
const site=path.resolve(process.env.SITE||path.join(__dirname,'../..')),base='https://trygoodpoint.com',store='https://good-point-accounts-production.up.railway.app'
process.chdir(__dirname)
const r=f=>fs.readFileSync(f,'utf8'),pic=f=>'data:image/'+(f.endsWith('.svg')?'svg+xml':'webp')+';base64,'+fs.readFileSync(f).toString('base64')
function out(file,html){fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html)}
const mark=pic('../../mark.svg'),css=r('page.css')+r('../choice.css');
const style=['#ffebcf #ffc1b4 #833020','#d7f1ff #bdbaff #263e99','#ebe3ff #ffc9ec #743675','#e1fbe9 #9ddedc #046257','#ffd8e3 #f6bc96 #8e2658']
const tone=i=>{const [l,w,b]=style[i%5].split(' ');return '--light:'+l+';--wash:'+w+';--brand:'+b}
const clean=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const logo='<a class="logo" href="/" aria-label="Good Point home"><img width="38" height="31" src="'+mark+'" alt="">Good Point</a>'
const checks='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10" cy="10" r="8.4"/><path d="m6.2 10 2.5 2.5 5-5.3"/></svg>'
const file='<svg aria-hidden="true" viewBox="0 0 20 22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 1h9l5 5v15H3zM12 1v6h5M6 11h8M6 15h7"/></svg>'
const og=route=>{const a=ads.find(ad=>ad.route===route)||ads[0];return '/try/calls/p'+camera(a)+'.jpg'}
const head=(title,description,route)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin"><title>'+clean(title)+' | Good Point</title><meta name="description" content="'+clean(description)+'"><link rel="canonical" href="'+base+route+'"><link rel="icon" href="'+mark+'"><meta property="og:type" content="website"><meta property="og:url" content="'+base+route+'"><meta property="og:title" content="'+clean(title)+' | Good Point"><meta property="og:description" content="'+clean(description)+'"><meta property="og:image" content="'+base+og(route)+'">'+(route==='/try/'?'':r('../status.html'))+'<style>'+css+'</style></head>';
const footer='<footer><span>Good Point by Nextbase LLC</span><a href="/#data">Privacy and data</a><a href="/tour.html">App tour</a><a href="'+store+'/account">Sign in</a></footer>';
// Adapt the same consent text, cookie policy, event IDs and checkout POST as the deployed homepage.
let measurement=r('../../site.js').split('function offerMeasurement(accounts, availability) {')[1]
assert(measurement&&measurement.includes('const [no,yes]')&&measurement.includes('consent:"allow-v2"'))
measurement='function offerMeasurement(accounts, availability) {'+measurement
measurement=measurement.replace('const params=new URLSearchParams(location.search);','const params=new URLSearchParams(safeParams); if(/^[A-Za-z0-9_-]{12,512}$/.test(original.get("fbclid")||""))params.set("fbclid",original.get("fbclid"));')
.replace(/    \/\/ Don't insert a late prompt[\s\S]+?    anchor.after\(prompt\);/,'    $("consent").append(prompt);')
.replace('const sent=new Set(),seen=new Set();','const sent=new Set();')
.replace(/      if\(button\?\.hasAttribute\("data-demo"\)[\s\S]+?(?=      const link=e.target.closest)/,
'      if(button?.id==="hint"||button?.hasAttribute("data-answer"))once("DemoStarted");\n      if(button?.hasAttribute("data-answer")&&!result.hidden)once("DemoCompleted");\n')
.replace('    document.querySelector("footer").after(stop);', '    $("consent").append(stop);')
assert(!measurement.includes('demo.open')&&!measurement.includes('introEnd')&&measurement.includes('once("DemoCompleted")'))
const map=Object.fromEntries(ads.map(a=>[a.code,a.slug]))
const js=r('interaction.js').replace('// BUILD_MEASUREMENT',measurement).replace('  const original=', '  const CAMPAIGN='+JSON.stringify(map)+';\n  const original=')
new Function(js)
const simTips=[
'Use Check Claim to compare what you hear with a proposal in a folder you connect. Confirm the wording in the original before signing.',
'Suggest Reply uses the recent conversation to help you ask a better follow-up. Connect your discovery notes to give the app more context.',
'Run a mock interview with a friend. Connect your own notes, practice aloud, then review the transcript for places to be more specific. Use your actual experience.',
'Connect a text-based PDF of your deck and ask a question during a practice pitch. Open the referenced excerpt to check the figures yourself.',
'Use the transcript to follow up on a project the candidate described. Keep questions job-related. Good Point doesn’t score candidates.',
'Ask a question about an approved project folder during your call. Open the source excerpt to check your answer before sharing it.',
'Connect the signed scope. Check a request against the document and ask for a reply you can adapt before committing to extra work.',
'Pick an earlier quote in Moments and check what changed. Before you finish, ask for a summary to review owners and dates.',
'Read the live transcript, then ask for a shorter way to phrase your point in English. Practice the version that sounds natural to you.',
'Ask about the details in your listing documents during a client call. Verify each figure with the original document before relying on it.'
]
assert.equal(new Set(ads.map(a=>a.code)).size,30)

const takeaway=[
'Good Point can check what you hear against the terms in your proposal.',
'Good Point can pull a follow-up question from your sales notes while you talk.',
'Connect your own notes to practice specific answers before the interview.',
'Bring your pitch deck to a practice call and check numbers as questions come up.',
'Use the live transcript to ask about a specific decision the candidate made.',
'Get answers from your project files while your client is still on the call.',
'Check requests against your signed scope while you and the client are talking.',
'Pull up earlier remarks and confirm the details before the meeting ends.',
'Ask Good Point for a clearer way to say it during your next call.',
'Use your listing documents to answer client questions on the spot.'
]
const moments=require('./moments.cjs')
const camera=a=>String(a.actor)+((a.i+a.actor+a.j)%4)
const name=a=>['Dan','Maya','Kim'][a.actor]
const tiny=a=>pic('mini/p'+camera(a)+'.webp')
const arrow='<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const gridIcon='<svg class="gridicon" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM12 12h6v6h-6z"/></svg>'
const swoop='<svg aria-hidden="true" class="swoop" viewBox="0 0 300 20" preserveAspectRatio="none"><defs><linearGradient id="ink"><stop stop-color="#ff9347"/><stop offset=".5" stop-color="#fa5d89"/><stop offset="1" stop-color="#b04ad6"/></linearGradient></defs><path d="M1 16Q113 -9 292 10Q307 15 293 16Q132 1 5 20Z" fill="url(#ink)"/></svg>'
const rays='<svg viewBox="0 0 90 90" class="rays" aria-hidden="true"><path d="M30 11Q28 17 42 39M5 43Q24 46 33 54M14 76Q28 70 35 70"/></svg>'
const headline=h=>{const [plain,em]=h.split('|');return clean(plain)+'<em>'+clean(em)+swoop+'</em>'}
const title=a=>moments[a.code][0].replace('|','')
const wave='<span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>'
const art=a=>'/try/calls/call-'+camera(a)+'.mp4'
const play='<path d="M9 5l11 7-11 7z"/>'
for(const a of ads){
 const {i,j,code,slug,hook,pitch,quote,note,role,label,source,reply,outcome}=a
 const [h,stakes,cta,highlight,afterA,afterB,afterGP]=moments[code]
 const [first,res1,second,res2]=paths[code],next=ads[i*3+(j+1)%3]
 assert(note.includes(highlight))
 const option=(id,l,ans,response,end)=>`<button type="button" class="choice" id="${id}" data-end="${clean(end)}" data-answer="${clean(response)}"><span>${l}</span><strong>${clean(ans)}</strong>${arrow}</button>`
 const strip=ads.filter(x=>x.i===i).map(x=>x.j===j?'<span aria-current="step">'+(x.j+1)+'</span>':'<a aria-label="'+clean(title(x))+'" href="'+x.route+'">'+(x.j+1)+'</a>').join('')
 const prefix=note.indexOf(highlight)
 const excerpt=clean(note.slice(0,prefix))+'<mark>'+clean(highlight)+'</mark>'+clean(note.slice(prefix+highlight.length))
 fs.mkdirSync(site+'/try/calls',{recursive:true})
 for(const item of [art(a),og(a.route)]){
   const asset=path.join(__dirname,'../..',item)
   assert(fs.statSync(asset).size>0)
   if(path.resolve(site+item)!==asset)fs.copyFileSync(asset,site+item)
 }
 out(site+a.route,head(title(a)+' · '+label,pitch+' Try a scripted call with Good Point.',a.route)+`
<body style="${tone(i)}"><div class="shell">
<header>${logo}<nav><a href="/try/">${gridIcon}All demos</a><a class="pill" href="#pricing">Get Good Point · $9.99</a></nav></header>
<div id="gp-ad-choice"></div>
<main data-route="${a.route}" data-code="${code}">
<section class="stage" id="scene" aria-label="Interactive call">
<div class="intro"><div class="tag"><span class="led"></span>${label}<span class="slash">/</span>Demo ${j+1} of 3</div>
<h1>${headline(h)}</h1></div>
<div class="visual" id="visual">${rays}<div class="screen" id="screen">
<img class="still" src="${pic('still/p'+camera(a)+'.webp')}" alt="" width="720" height="600" fetchpriority="high">
<video muted playsinline preload="none" src="${art(a)}" id="actor" disablepictureinpicture aria-hidden="true"></video>
<div class="callbar"><span class="speaker">${wave}${name(a)}<span>· ${role}</span></span>
<button id="play" data-state="play" type="button" aria-label="Play silent clip" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><g class="restart"><path d="M5 6.5A9 9 0 1 1 3 13M5 1v6h6"/></g><g class="resume">${play}</g><g class="pause"><path d="M8 5v14M16 5v14"/></g></svg></button></div>
<blockquote aria-live="polite">“<span id="response">${clean(quote)}</span>”</blockquote></div>
<div class="caption"><span>Scripted call</span> · No mic or sign-up needed</div></div>
<div class="actions" id="actions">
<div id="picks" tabindex="-1">
<div id="start"><p class="stakes">${clean(stakes)}</p>
<button class="main" id="hint" type="button"><img src="${mark}" alt="Good Point">${clean(cta)}${arrow}</button>
<div class="split">Or answer on your own</div>
${option('first','A',first,res1,afterA)}
${option('second','B',second,res2,afterB)}</div>
<div id="assist" tabindex="-1" hidden>
<div class="file"><b>${file}${clean(source)}</b><p>${excerpt}</p></div>
<div class="advice"><div class="who"><img src="${mark}" alt="">Good Point suggests</div>
<p>“${clean(reply)}”</p></div>
<button class="main" id="third" data-line="${clean(reply)}" data-answer="${clean(outcome)}" data-end="${clean(afterGP)}" hidden>Say this to ${name(a)} ${arrow}</button>
<button id="back" class="again">← Choose my own reply</button></div>
</div>
<div id="result" aria-live="polite" tabindex="-1" hidden>
<div class="recap"><div class="who">You said</div><p>“<span id="myline"></span>”</p></div>
<h2 id="end"></h2><p id="why">${clean(takeaway[i])}</p>
<button class="main" id="compare" hidden><img src="${mark}" alt="">See Good Point’s reply ${arrow}</button>
<a class="main" id="get" href="#pricing"><img src="${mark}" alt="">Get Good Point · $9.99 ${arrow}</a>
<button id="again" class="again">↶ Try a different reply</button></div>
<noscript><p>Enable JavaScript to choose a reply. Good Point suggests “${clean(reply)}”</p></noscript></div></section>
<div class="linkbar"><a class="next" href="${next.route}"><img src="${tiny(next)}" alt=""><span><small>Next in ${label.toLowerCase()}</small>${clean(title(next))}</span>${arrow}</a>
<div class="steps">${strip}</div></div>
<div id="consent"></div>
<section class="how" id="pricing"><div class="tag">Good Point for desktop</div>
<h2>Bring it to your next call.</h2><p class="feature">${simTips[i]}</p>
<p class="small">These are scripted examples of one desktop app. Live AI replies vary and cost extra. Get everyone’s permission before using Good Point on a call.</p>
<div class="copy"><button id="copy">Copy this demo for your computer</button><span id="copied" role="status"></span><input id="plain" aria-label="Demo link" readonly hidden></div></section>
<section class="pricing" aria-label="Pricing"><p id="availability" role="status"></p><div class="plans">
<div class="plan"><h3>Lifetime desktop license</h3><strong>$9.99 <small>USD once</small></strong>
<p>Desktop app and source code. Local transcription and facial cues use no credits. For AI answers, use your own API key and pay your provider separately.</p>
<a class="pill" data-sale="desktop" href="${store}/buy/desktop">Buy once · $9.99</a></div>
<div class="plan" id="hosted"><h3>Hosted AI</h3><strong>$5 <small>USD for 500 credits</small></strong><p>Use Good Point with prepaid AI credits. No API key needed. Top up when you choose.</p>
<a class="pill" data-sale="credits" href="${store}/buy/credits">Get 500 credits · $5</a></div></div>
<p class="small">Apple silicon Mac. On-device transcription on Mac requires macOS 26. The Windows 11 x64 preview is unsigned and may be blocked. The phone demo does not install a mobile app.</p>
</section>
</main>
<aside id="gp-site-notice" aria-label="Website analytics" hidden><details>
<summary>Website analytics</summary><p>Good Point counts page views, referral categories, demos, pricing views and buy clicks. We keep daily totals for up to 90 days without analytics cookies or visitor IDs. Sharing with Meta is optional.</p>
<button id="gp-stats-choice" hidden>Turn off site counts</button></details></aside>
${footer}</div><script>${js}</script><script>${r('../../counts.js')}</script></body></html>`)

}
const groups=ads.filter(a=>a.j===0)
const cards=groups.map(a=>`<section class="tile" style="${tone(a.i)}"><h2>${a.label}</h2>${ads.filter(x=>x.slug===a.slug).map(x=>`<a href="${x.route}">${!x.j?'<div class="thumb"><img width="420" height="350" src="'+tiny(x)+'" alt=""><span>'+wave+name(a)+' · '+a.role+'</span></div>':''}<span class="n">0${x.j+1}</span>${clean(title(x))}${arrow}</a>`).join('')}</section>`).join('')
out(site+'/try/index.html',head('What would you say?', 'Try 30 interactive calls with Good Point. Take a turn or get a suggested reply.', '/try/')+`<body class="shelf" style="${tone(0)}"><div class="shell"><header>${logo}<nav><a href="/tour.html">App tour</a><a class="pill" href="/#pricing">Get Good Point ${arrow}</a></nav></header>
<main><div class="opening"><h1>${headline('What would |you say?')}</h1><p>Pick a call. Choose a reply or ask Good Point for help. <br>See how the conversation changes.</p>
<a class="main" href="${ads[0].route}">Try the hidden fee demo ${arrow}</a>
<div class="caption">30 scripted calls · No mic or sign-up needed</div></div>
<div class="grid">${cards}</div></main>${footer}</div></body></html>`)

