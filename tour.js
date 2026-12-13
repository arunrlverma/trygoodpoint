(() => {
  const find = s => document.querySelector(s);
  const steps = Array.from(document.querySelectorAll(".outline li"), li => {
    const id = li.id;
    const shot = li.querySelector(".still");
    const name = li.querySelector(".chapter-name").textContent;
    const link = li.querySelector("h2 a");
    // In the unenhanced document each anchor scrolls to a complete, illustrated section.
    li.removeAttribute("id");
    find("#choose").add(new Option(link.textContent.slice(0,2) + "   " + name,id));
    return {id,name,li,link,shot};
  });
  const guide = find(".guide");
  const viewer = find(".viewer");
  const screen = find(".screen");
  const next = find(".next");
  const previous = find(".prev");
  const select = find("#choose");
  const modal = find("#tour-zoom");
  const canZoom = typeof modal.showModal === "function";
  let current = -1;

  function show(id) {
    const index = Math.max(0,steps.findIndex(s => s.id === id));
    if (index === current) return;
    current = index;
    const step = steps[index];
    const after = steps[index+1];
    for (const s of steps) {
      const active = s === step;
      s.li.classList.toggle("chosen",active);
      s.li.querySelector("p").hidden = !active;
      if (active) s.link.setAttribute("aria-current","step");
      else s.link.removeAttribute("aria-current");
      if (!active && s.shot.parentNode === s.li) s.shot.remove();
    }
    const img = step.shot.querySelector("img");
    img.loading = "eager";
    screen.replaceChildren(step.shot);
    viewer.dataset.screen = step.id;
    select.value = step.id;
    find(".progress").textContent = String(index+1).padStart(2,"0")+" / "+String(steps.length).padStart(2,"0");
    find("#status").textContent = step.name + ". " + step.li.querySelector("p").textContent;
    previous.disabled = index === 0;
    previous.setAttribute("aria-label",index ? "Previous: "+steps[index-1].name : "Previous section");
    next.href = after ? "#"+after.id : "./#pricing";
    next.querySelector("span").textContent = after ? "Next" : "See pricing";
    next.setAttribute("aria-label",after ? "Next: "+after.name : "See pricing");
    if (after) after.shot.querySelector("img").loading = "eager";
  }
  function go(id) {
    if (steps[current].id === id) return;
    history.pushState(null,"","#"+id);
    show(id);
    if (guide.getBoundingClientRect().top < -30) guide.scrollIntoView({block:"start",behavior:"instant"});
  }
  function zoom() {
    const step = steps[current];
    const src = step.shot.querySelector("img");
    const image = modal.querySelector("img");
    image.src = src.src;
    image.alt = src.alt;
    find("#zoom-title").textContent = step.name;
    modal.showModal();
  }
  const regularClick = e => !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button===0;
  for (const [i,step] of steps.entries()) {
    step.link.addEventListener("click",e=>{
      if (!regularClick(e)) return;
      e.preventDefault();
      go(step.id);
    });
    step.link.addEventListener("keydown",e=>{
      const dest = {ArrowUp:i-1,ArrowDown:i+1,Home:0,End:steps.length-1}[e.key];
      if (!steps[dest]) return;
      e.preventDefault();
      go(steps[dest].id);
      steps[dest].link.focus({preventScroll:true});
    });
    if (canZoom) {
      step.shot.setAttribute("aria-haspopup","dialog");
      step.shot.addEventListener("click",e=>{
        if (!regularClick(e)) return;
        e.preventDefault();
        zoom();
      });
    }
  }
  find(".enlarge").hidden = !canZoom;
  find(".enlarge").onclick = zoom;
  modal.querySelector(".close").onclick = () => modal.close();
  modal.onclick = e => { if(e.target===modal) modal.close(); };
  select.onchange = () => go(select.value);
  previous.onclick = () => { if(current>0) go(steps[current-1].id); };
  next.onclick = e => {
    if(!regularClick(e) || !steps[current+1]) return;
    e.preventDefault();
    go(steps[current+1].id);
  };
  const sync = () => show(location.hash.slice(1));
  window.addEventListener("hashchange",sync);
  window.addEventListener("pageshow",sync);
  guide.classList.add("ready");
  find(".jump").hidden = false;
  viewer.hidden = false;
  sync();
})();
