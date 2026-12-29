{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");

// Finder: the index is only downloaded the first time it is opened
const dlg=$("#finder"),q=$("#q"),hits=$("#hits");
const draw=()=>{
  const words=norm(q.value).split(/\s+/).filter(Boolean),all=window.INDEX||[];
  const list=(words.length?all.filter(e=>words.every(w=>norm(e.join(" ")).includes(w))):all.slice(0,7)).slice(0,24);
  hits.replaceChildren(...list.map(([t,d,u])=>{const a=document.createElement("a"),b=document.createElement("b"),s=document.createElement("span");a.href=u;b.textContent=t;s.textContent=d;a.append(b,s);return a}));
  if(!list.length){const p=document.createElement("p");p.textContent=window.INDEX?"Nothing matches that. Try a place, a project or a film.":"Loading…";hits.append(p)}
};
const open=()=>{if(dlg.open)return;dlg.showModal();q.select();draw();
  if(!window.INDEX&&!$("#ix")){const s=document.createElement("script");s.id="ix";s.src="assets/search.js";s.onload=draw;document.head.append(s)}};
$$("[data-find]").forEach(b=>b.addEventListener("click",open));
q.addEventListener("input",draw);
$("#finder form").addEventListener("submit",e=>{if(e.submitter?.value==="close")return;e.preventDefault();$("a",hits)?.click()});
dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest("a"))dlg.close()});
dlg.addEventListener("keydown",e=>{if(e.key!=="ArrowDown"&&e.key!=="ArrowUp")return;const l=[q,...$$("a",hits)],i=l.indexOf(document.activeElement);e.preventDefault();l[Math.max(0,Math.min(l.length-1,i+(e.key==="ArrowDown"?1:-1)))]?.focus()});
addEventListener("keydown",e=>{const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);if((e.key==="/"&&!typing)||(e.key.toLowerCase()==="k"&&(e.ctrlKey||e.metaKey))){e.preventDefault();open()}});

// Homepage photos: one position (pos) drives every slide, so arrows, dots, swipes and autoplay share one motion
const hero=$(".hero");
if(hero){
  const S=$$(".slide",hero),D=$$(".dots button:not(.hold)",hero),reel=$(".reel",hero),hold=$(".hold",hero),N=S.length,STAY=6000;
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches,mod=i=>((i%N)+N)%N,ease=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
  const parts=S.map(s=>[$(".say",s),$(".cut",s),$(".shards",s)]);
  let pos=0,goal=0,on=!calm,over=false,seen=true,t0=0,left=STAY,last=0,from=0,moving=false,drag=null;
  const fetchPics=()=>$$("img[data-src]",hero).forEach(m=>{m.src=m.dataset.src;m.removeAttribute("data-src")});
  if(document.readyState==="complete")fetchPics();else addEventListener("load",fetchPics);
  const put=()=>S.forEach((s,i)=>{let d=mod(i-pos);if(d>N/2)d-=N;const v=Math.abs(d)<1;s.style.visibility=v?"visible":"hidden";if(!v)return;
    s.style.transform=`translate3d(${d*100}%,0,0)`;
    const [a,b,c]=parts[i];a.style.transform=`translate3d(${d*28}%,0,0)`;b.style.transform=`translate3d(${d*-34}%,0,0) scale(${1-Math.abs(d)*.06})`;c.style.transform=`translate3d(${d*-7}%,0,0)`});
  const mark=()=>{const k=mod(goal);S.forEach((s,i)=>s.inert=i!==k);D.forEach((d,i)=>{if(i===k)d.setAttribute("aria-current","true");else d.removeAttribute("aria-current");d.style.removeProperty("--p")})};
  const go=k=>{fetchPics();goal=k;from=pos;t0=performance.now();left=STAY;moving=true;mark();if(calm){pos=goal;moving=false;put()}wake()};
  const to=i=>{let d=mod(i-mod(goal));if(d>N/2)d-=N;go(goal+d)};
  const idle=()=>!on||over||!seen||document.hidden||drag;
  let raf=0;const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  const tick=now=>{raf=0;const dt=Math.min(now-last,60);last=now;
    if(moving&&!drag){const t=Math.min(1,Math.max(0,now-t0)/1000);pos=from+(goal-from)*ease(t);if(t===1){moving=false;pos=goal=mod(goal)}put()}
    else if(!idle()){left-=dt;D[mod(goal)].style.setProperty("--p",Math.max(0,1-left/STAY));if(left<=0){go(goal+1);return}}
    if(moving||!idle())wake()};
  const label=()=>{hold.setAttribute("aria-label",on?"Pause slides":"Play slides");$("path",hold).setAttribute("d",on?"M8 6v12M16 6v12":"M8 5v14l11-7z")};
  $(".next",hero).addEventListener("click",()=>go(goal+1));$(".prev",hero).addEventListener("click",()=>go(goal-1));
  D.forEach((d,i)=>d.addEventListener("click",()=>to(i)));
  hold.addEventListener("click",()=>{on=!on;label();wake()});
  hero.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")over=true});hero.addEventListener("pointerleave",()=>{over=false;wake()});
  hero.addEventListener("focusin",e=>{if(e.target.matches(":focus-visible"))over=true});hero.addEventListener("focusout",()=>{over=false;wake()});
  hero.addEventListener("keydown",e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();go(goal+k)}});
  document.addEventListener("visibilitychange",wake);
  const eye=new IntersectionObserver(([e])=>{seen=e.isIntersecting;wake()});eye.observe(hero);
  reel.addEventListener("pointerdown",e=>{if(e.button||!e.isPrimary)return;drag={x:e.clientX,p:pos,go:false,id:e.pointerId}});
  addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x;if(!drag.go&&Math.abs(dx)<8)return;if(!drag.go){drag.go=true;fetchPics();reel.setPointerCapture(drag.id)}pos=drag.p-dx/reel.clientWidth;put()});
  const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(d.go){const m=pos-d.p;go(Math.round(d.p)+(Math.abs(m)>.12?Math.sign(m):0));reel.addEventListener("click",stop,{capture:true,once:true});setTimeout(()=>reel.removeEventListener("click",stop,{capture:true}),50)}else wake()};
  const stop=e=>{e.preventDefault();e.stopPropagation()};
  addEventListener("pointerup",drop);addEventListener("pointercancel",drop);
  if(calm)label();put();wake();
}

// Work tracker filters, kept in the address so a view can be shared
const wf=$("#wf");
if(wf){
  const cards=$$(".job"),f=wf.elements,out=$("#count");
  const p=new URLSearchParams(location.search);for(const k of ["q","topic","status"])if(p.has(k))f[k].value=p.get(k);
  for(const k of ["topic","status"])if(f[k].selectedIndex<0)f[k].value="";
  const run=()=>{let n=0;const w=norm(f.q.value.trim());
    for(const c of cards){const ok=(!w||norm(c.textContent).includes(w))&&(!f.topic.value||c.dataset.topic===f.topic.value)&&(!f.status.value||c.dataset.status===f.status.value);c.hidden=!ok;n+=ok}
    out.textContent=n?`Showing ${n} of ${cards.length}`:"Nothing matches those filters. Clear one to see more.";
    const s=new URLSearchParams();for(const k of ["q","topic","status"])if(f[k].value.trim())s.set(k,f[k].value.trim());
    try{history.replaceState(null,"",(String(s)?"?"+s:location.pathname)+location.hash)}catch{}};
  wf.addEventListener("input",run);wf.addEventListener("submit",e=>e.preventDefault());run();
}

// Story chapters
const chips=$$("[data-kind]");
chips.forEach(c=>c.addEventListener("click",()=>{chips.forEach(x=>x.setAttribute("aria-pressed",x===c));$$(".line li").forEach(l=>l.hidden=c.dataset.kind&&!l.classList.contains(c.dataset.kind))}));

// Letter composer: builds an email in the visitor's own mail app, nothing is sent or stored here
const wr=$("#write");
if(wr){
  const f=wr.elements,say=$("#said");
  const letter=()=>({s:`${f.topic.value}: ${f.place.value||"Ayawaso West Wuogon"}`,b:`Dear Hon. Dumelo,\n\n${f.msg.value.trim()}\n\n${f.who.value.trim()}${f.place.value?`\n${f.place.value}`:""}`});
  wr.addEventListener("submit",e=>{e.preventDefault();const l=letter();location.href=`mailto:${wr.dataset.to}?subject=${encodeURIComponent(l.s)}&body=${encodeURIComponent(l.b)}`;say.textContent="Your email app should now be open with the letter ready to send. If it isn't, copy the letter instead."});
  $("#copy").addEventListener("click",async()=>{if(!wr.reportValidity())return;const l=letter();try{await navigator.clipboard.writeText(`To: ${wr.dataset.to}\nSubject: ${l.s}\n\n${l.b}`);say.textContent="Letter copied. Paste it into any email or message."}catch{say.textContent="Copying was blocked by the browser. Select your message and copy it by hand."}});
}
}
