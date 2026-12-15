const {test}=require("node:test");
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const ads=require("./scenarios.cjs");
const file=(f)=>fs.readFileSync(path.resolve(__dirname,"../..",f),"utf8");
const consent=file("site.js").slice(file("site.js").indexOf("function offerMeasurement("));
const home=file("site.js").split("const $ = selector")[0];
test("all seven legacy ad links lead to published practice calls",()=>{
  for(const key of ["ask_dan","slide_86","on_mute","ship_friday","no_setup_fee","last_slide","never_said_friday","__proto__"]){
    const link={firstChild:{}},top={replaceWith(){}};
    const document={createElement:()=>({}),querySelector:(s)=>s==="#practice"?link:top};
    vm.runInNewContext(home,{document,URLSearchParams,location:{search:"?utm_source=meta&utm_medium=paid_social&utm_campaign=gp_calls_01&utm_content="+key}});
    if(key==="__proto__"){assert.equal(link.href,undefined);continue}
    assert(ads.some(x=>x.route===link.href));assert(file("."+link.href).includes('id="hint"'));
    assert(link.firstChild.nodeValue.length>5)
  }
});
test("every paid scene uses the same origin, anonymous count and opt-in logic",()=>{
  for(const ad of ads){
    const html=file("."+ad.route);
    assert(html.includes('data-code="'+ad.code+'"'));
    assert(html.includes(file("counts.js").trim()));
    assert(html.includes(file(".github/status.html").trim()));
    assert(html.includes('id="gp-ad-choice"'));
    assert(html.includes("function browserIds()"));
    assert(!html.includes("demo.open"));
  }
});
test("allow followed by decline before the store responds sends no events",async()=>{
  const no={},yes={},calls=[];
  const prompt={setAttribute(){},classList:{add(){}},querySelectorAll:()=>[no,yes],remove(){}};
  const document={createElement:()=>prompt,getElementById:()=>({append(){}})};
  let done;
  const status=new Promise(r=>done=r);
  vm.runInNewContext(consent+';offerMeasurement("https://store.example",status)',{URLSearchParams,status,navigator:{},window:{},document,location:new URL("https://trygoodpoint.com/"),fetch:u=>calls.push(u)});
  const attempt=yes.onclick(); no.onclick(); done({ok:true,sales:"all",measurement:true});await attempt;
  assert.deepEqual(calls,[]);
});
