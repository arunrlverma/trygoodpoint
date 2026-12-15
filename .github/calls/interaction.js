(()=>{
  'use strict';
  const $=id=>document.getElementById(id), store='https://good-point-accounts-production.up.railway.app';
  const picks=$('picks'),result=$('result'), hint=$('hint'), third=$('third');
  const path='https://trygoodpoint.com'+document.querySelector('main').dataset.route;
  const scene=$('scene'),screen=$('screen'),movie=$('actor'),play=$('play'), assist=$('assist'),start=$('start');
  const quote=$('response').textContent;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let manual=false;
  function state(status){
    play.dataset.state=status;
    screen.classList.toggle('playing',status==='pause');
    play.setAttribute('aria-label',({play:'Play silent clip',pause:'Pause clip',restart:'Replay clip'})[status]);
  }
  function run(rewind,requested){
    if(!movie.play)return;
    if(rewind){movie.pause();movie.currentTime=0;}
    if(!requested&&(manual||reduced?.matches||navigator.connection?.saveData))return;
    movie.muted=true;
    movie.play()?.catch(()=>{if(movie.paused)state('play')});
  }
  if(typeof movie.play==='function'){
    play.hidden=false;
    movie.onplaying=()=>{movie.classList.add('ready');state('pause')};
    movie.onpause=()=>state(movie.ended?'restart':'play');
    movie.onended=()=>state('restart');
    movie.onerror=()=>{movie.classList.remove('ready');play.hidden=true;state('play')};
    play.onclick=()=>{
      if(!movie.paused){manual=true;movie.pause();return}
      manual=false;run(movie.ended,true);
    };
    reduced?.addEventListener?.('change',e=>{if(e.matches)movie.pause()});
    run(false,false);
  }
  function focus(el){
    el.focus({preventScroll:true});
    if(window.matchMedia?.('(max-width: 820px)').matches){
      if($('visual').getBoundingClientRect().top<0||el.getBoundingClientRect().bottom>window.innerHeight-8)
        $('visual').scrollIntoView({block:'start'});
    }else if(el.getBoundingClientRect().bottom>window.innerHeight-10||$('visual').getBoundingClientRect().top<0)scene.scrollIntoView({block:'start'});
  }
  function help(on){
    hint.hidden=start.hidden=on;
    third.hidden=assist.hidden=!on;
  }
  hint.onclick=()=>{help(true);focus(assist)};
  $('back').onclick=()=>{help(false);focus(hint)};
  function say(text){
    $('response').textContent=text;
    screen.classList.toggle('long',text.length>41);
    run(true,false);
  }
  for(const b of document.querySelectorAll('[data-answer]'))b.onclick=()=>{
    if(picks.hidden||b.hidden||b.closest('[hidden]'))return;
    $('myline').textContent=b.dataset.line||b.querySelector('strong').textContent;
    $('end').textContent=b.dataset.end;
    $('compare').hidden=b===third;
    $('get').hidden=$('why').hidden=b!==third;
    picks.hidden=true;result.hidden=false;say(b.dataset.answer);focus(result);
  };
  $('compare').onclick=()=>{
    result.hidden=true;picks.hidden=false;help(true);say(quote);focus(assist);
  };
  $('again').onclick=()=>{
    result.hidden=true;picks.hidden=false;help(false);say(quote);focus(picks);
  };
  $('copy').onclick=async()=>{
    const input=$('plain');
    try{
      await navigator.clipboard.writeText(path);
      $('copied').textContent='Link copied. Open it on your computer.';
    }catch{
      input.hidden=false;input.value=path;input.select();
      $('copied').textContent='Copy the selected link.';
    }
  };
  const offers=document.querySelectorAll('a[data-sale]');
  if(location.origin!=='https://trygoodpoint.com')return;
  const original=new URLSearchParams(location.search);
  // Only allow the campaign tags belonging to this specific scene into the checkout POST.
  // Shared links and external store URLs never include a query string.
  const valid=original.get('utm_campaign')==='gp_use_cases_01'&&original.get('utm_medium')==='paid_social'&&original.get('utm_source')==='meta'&&
    Object.hasOwn(CAMPAIGN,original.get('utm_content'))&&CAMPAIGN[original.get('utm_content')]===original.get('utm_term')&&original.get('utm_content')===document.querySelector('main').dataset.code;
  const safeParams=new URLSearchParams();
  if(valid)for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id']){
    if(/^[a-zA-Z0-9_-]{1,100}$/.test(original.get(k)||''))safeParams.set(k,original.get(k));
  }
  if(original.get('utm_content')==='gp_test')safeParams.set('utm_content','gp_test');
  const optedOut=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';
  async function verify(){
    try{
      const res=await fetch(store+'/healthz',{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(7500)});
      if(!res.ok)return;
      const status=await res.json();
      if(status.ok!==true||!['all','desktop','paused'].includes(status.sales))return;
      if(status.sales==='paused'){
        $('availability').textContent='Sales are paused. You can still try the demo.';
        for(const a of offers)a.hidden=true;
        return;
      }
      if(status.sales==='desktop')$('hosted').hidden=true;
      if(status.measurement===true&&!optedOut())offerMeasurement(store);
    }catch{}
  }
  verify();
  // BUILD_MEASUREMENT
})();
