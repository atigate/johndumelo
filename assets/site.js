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

// Election results: slide in once, then count up again every 4 seconds while on screen
const ta=$("#tally");
if(ta&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
  const EVERY=4000,COUNT=1700,GAP=90;let seen=false,start=0,over=false,raf=0;
  const items=[$(".fig",ta),...$$(".bar i",ta)].map((box,i)=>{
    const text=box.textContent.trim(),say=document.createElement("b"),show=document.createElement("span");
    say.textContent=text;show.textContent=text;show.setAttribute("aria-hidden","true");box.classList.add("num");box.replaceChildren(say,show);
    return{show,box,to:+text.replace(/\D/g,""),width:i?parseFloat(box.style.width):0,late:i*GAP}});
  $$(".stack>*",ta).forEach((e,i)=>{e.classList.add("rise");e.style.setProperty("--n",i)});
  $$(".two>:last-child>*",ta).forEach((e,i)=>{e.classList.add("from");e.style.setProperty("--n",i+1)});
  ta.classList.add("wait");
  const paint=t=>items.forEach(o=>{const p=Math.max(0,Math.min(1,(t-o.late)/COUNT)),e=1-(1-p)**4;o.show.textContent=Math.round(o.to*e).toLocaleString("en-GB");if(o.width)o.box.style.width=o.width*e+"%"});
  const end=COUNT+GAP*items.length;
  const tick=now=>{raf=0;if(!seen)return;let t=now-start;if(t>=EVERY&&!over){start=now;t=0}paint(Math.max(0,Math.min(t,end)));raf=requestAnimationFrame(tick)};
  paint(0);
  new IntersectionObserver(l=>{seen=l.at(-1).isIntersecting;if(seen){ta.classList.remove("wait");if(!raf){start=performance.now();raf=requestAnimationFrame(tick)}}else{cancelAnimationFrame(raf);raf=0;if(!ta.classList.contains("wait"))paint(end)}},{threshold:.3}).observe(ta);
  ta.addEventListener("pointerenter",e=>{over=e.pointerType==="mouse"});ta.addEventListener("pointerleave",()=>{over=false});
}

// Story heading: class, set, farm, Parliament, each lighting up its part of the sentence
const path=$("#path");
if(path&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
  const roll=$(".roll",path),goal=$(".goal",path),marks=$$("mark",path),words=["class","set","farm"],HOLD=[1900,1900,1900,4600];let k=-1,timer=0,shown=false,over=false;
  const swap=w=>{if(roll.textContent===w)return;const o={duration:260,easing:"cubic-bezier(.4,0,.2,1)",fill:"forwards"};
    roll.animate([{transform:"none",opacity:1},{transform:"translateY(-.35em)",opacity:0}],o).finished.then(()=>{roll.textContent=w;roll.animate([{transform:"translateY(.4em)",opacity:0},{transform:"none",opacity:1}],{...o,duration:420,easing:"cubic-bezier(.16,1,.3,1)"})}).catch(()=>{})};
  const step=()=>{if(over){timer=setTimeout(step,400);return}k=(k+1)%4;marks.forEach((m,i)=>m.classList.toggle("on",i===k));goal.classList.toggle("on",k===3);swap(words[k]||"set");timer=setTimeout(step,HOLD[k])};
  new IntersectionObserver(l=>{const now=l.at(-1).isIntersecting;if(now===shown)return;shown=now;clearTimeout(timer);if(shown){k=-1;timer=setTimeout(step,700)}},{threshold:.4}).observe(path);
  path.addEventListener("pointerenter",e=>{over=e.pointerType==="mouse"});path.addEventListener("pointerleave",()=>{over=false});
}

// Gallery: open photos in a full-screen viewer. Without it, the links simply open the large image
const vw=$("#view");
if(vw){
  let set=[],at=0,x0=null,from=null;const im=$("img",vw);
  const put=i=>{at=(i+set.length)%set.length;const a=set[at],d=a.dataset;im.src=a.href;im.width=d.w;im.height=d.h;im.alt=$("img",a).alt;$("h3",vw).textContent=d.title;$("p",vw).textContent=d.where;const c=$(".cap a",vw);c.href=d.src;c.textContent="Photo from "+d.by;
    new Image().src=set[(at+1)%set.length].href};
  $$(".mosaic a,.shots a").forEach(a=>a.addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();set=$$("li:not([hidden]) a",a.closest("ul"));put(set.indexOf(a));vw.showModal();$(".next",vw).focus()}));
  $(".prev",vw).addEventListener("click",()=>put(at-1));$(".next",vw).addEventListener("click",()=>put(at+1));$(".shut",vw).addEventListener("click",()=>vw.close());
  vw.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")put(at-1);if(e.key==="ArrowRight")put(at+1)});
  vw.addEventListener("close",()=>{from?from.focus({preventScroll:true}):set[at]?.focus();from=null});
  const pile=$(".pile");pile?.addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;const a=$$(".shots a").find(a=>a.getAttribute("href")===pile.getAttribute("href"));if(!a)return;e.preventDefault();if(a.closest("li").hidden)$('[data-kind=""]').click();a.click();from=pile});
  im.addEventListener("pointerdown",e=>{x0=e.clientX});im.addEventListener("pointerup",e=>{const d=e.clientX-x0;if(x0!==null&&Math.abs(d)>50)put(at+(d<0?1:-1));x0=null});im.draggable=false;im.style.touchAction="pan-y";
}

// Work heading: a block lands for each project while its status counts up, then every project is named in turn
const tk=$("#tracker");
if(tk&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
  const bl=$$(".blocks i",tk),now=$(".now",tk),[sp,a,sm]=now.children,cols=$$(".tri>div",tk).map(d=>({d,s:$("dt",d).textContent,f:$("dd",d)})),GAP=95,ease="cubic-bezier(.16,1,.3,1)";
  let k=-1,timer=0,seen=false,over=false,ready=false;
  const rise=(e,delay)=>e.animate([{opacity:0,transform:"translateY(40px)"},{opacity:1,transform:"none"}],{duration:750,delay,easing:ease,fill:"backwards"});
  rise($("h1",tk),0);rise($(".lead",tk),120);rise($(".tri",tk),220);
  cols.forEach(c=>{c.f.setAttribute("aria-label",c.f.textContent);c.f.textContent="0"});now.style.opacity=0;
  bl.forEach((b,i)=>{b.animate([{opacity:0,transform:"translateY(-90px)"},{opacity:1,transform:"none"}],{duration:620,delay:400+i*GAP,easing:"cubic-bezier(.3,1.35,.5,1)",fill:"backwards"});
    setTimeout(()=>{const c=cols.find(c=>c.s===b.dataset.s);c.f.textContent=+c.f.textContent+1},620+i*GAP)});
  const show=()=>{const d=bl[k].dataset;bl.forEach((b,i)=>b.classList.toggle("on",i===k));cols.forEach(c=>c.d.classList.toggle("on",c.s===d.s));sp.textContent=d.s;a.textContent=d.t;a.href=d.u;sm.textContent=d.p;now.style.opacity="";
    now.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],{duration:420,easing:ease})};
  const step=()=>{if(over||now.contains(document.activeElement)){timer=setTimeout(step,400);return}k=(k+1)%bl.length;show();timer=setTimeout(step,2600)};
  const wake=()=>{clearTimeout(timer);if(ready&&seen)timer=setTimeout(step,k<0?0:1200)};
  setTimeout(()=>{ready=true;tk.classList.add("live");wake()},1100+bl.length*GAP);
  new IntersectionObserver(l=>{const s=l.at(-1).isIntersecting;if(s!==seen){seen=s;wake()}},{threshold:.25}).observe(tk);
  tk.addEventListener("pointerenter",e=>{over=e.pointerType==="mouse"});tk.addEventListener("pointerleave",()=>{over=false});
}

// Gallery heading: prints are dealt onto a pile, then the top one slides to the back every few seconds
const pr=$("#prints");
if(pr&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
  const pile=$(".pile",pr),im=$$(".deck img",pr),cap=$("b",pile),sub=$("small",pile),ease="cubic-bezier(.16,1,.3,1)",N=im.length;let top=0,timer=0,seen=false,over=false,ready=false;
  const up=(e,delay=0,duration=750)=>e.animate([{opacity:0,transform:"translateY(34px)"},{opacity:1,transform:"none"}],{duration,delay,easing:ease,fill:"backwards"});
  up($("h1",pr));up($(".lead",pr),120);
  im.forEach((m,i)=>m.animate([{opacity:0,transform:`translate(${i%2?-60:90}%,-70%) rotate(${i%2?-24:22}deg)`},{opacity:1,offset:.4},{}],{duration:800,delay:200+(N-1-i)*150,easing:"cubic-bezier(.2,.9,.25,1)",fill:"backwards"}));
  [cap,sub].forEach(e=>up(e,300+N*150));setTimeout(()=>{ready=true;wake()},1000+N*150);
  const step=()=>{if(over||pile.matches(":focus-visible")||$("#view")?.open){timer=setTimeout(step,400);return}
    const m=im[top],was=getComputedStyle(m).transform;top=(top+1)%N;im.forEach((x,i)=>x.style.setProperty("--k",(i-top+N)%N));
    m.style.zIndex=20;m.animate([{transform:was},{transform:"translate(78%,-8%) rotate(13deg)",offset:.48},{}],{duration:900,easing:"ease-in-out"});setTimeout(()=>{m.style.zIndex=""},430);
    const d=im[top].dataset;pile.setAttribute("href",d.u);cap.textContent=d.t;sub.textContent=d.p;up(cap,0,450);up(sub,60,450);timer=setTimeout(step,3600)};
  const wake=()=>{clearTimeout(timer);if(ready&&seen)timer=setTimeout(step,2200)};
  new IntersectionObserver(l=>{const s=l.at(-1).isIntersecting;if(s!==seen){seen=s;wake()}},{threshold:.25}).observe(pr);
  pile.addEventListener("pointerenter",e=>{over=e.pointerType==="mouse"});pile.addEventListener("pointerleave",()=>{over=false});
}

// News heading: the page spins in like an old newsreel, then turns to the next headline
const ps=$("#press");
if(ps&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
  const sh=$$(".sheet",ps),tick=$$(".ticks i",ps),ease="cubic-bezier(.16,1,.3,1)";let k=0,timer=0,seen=false,over=false,ready=false;
  sh.forEach(s=>{const b=$("b",s),t=b.textContent;b.setAttribute("aria-label",t);b.setAttribute("role","text");b.replaceChildren(...t.split(" ").flatMap((w,i)=>{const e=document.createElement("span");e.textContent=w;return i?[" ",e]:[e]}))});
  const up=(e,delay)=>e.animate([{opacity:0,transform:"translateY(34px)"},{opacity:1,transform:"none"}],{duration:750,delay,easing:ease,fill:"backwards"});
  const words=(s,delay)=>$$("b span",s).forEach((w,i)=>w.animate([{opacity:0,transform:"translateY(.5em)"},{opacity:1,transform:"none"}],{duration:420,delay:delay+i*55,easing:ease,fill:"backwards"}));
  up($("h1",ps),0);up($(".lead",ps),120);
  $(".paper",ps).animate([{opacity:0,transform:"rotate(-400deg) scale(.08)"},{opacity:1,offset:.3},{transform:"none"}],{duration:1150,delay:150,easing:"cubic-bezier(.2,.75,.25,1)",fill:"backwards"});words(sh[0],1000);
  setTimeout(()=>{ready=true;wake()},1900);
  const step=()=>{if(over||$(".paper",ps).contains(document.activeElement)){timer=setTimeout(step,400);return}
    const a=sh[k];k=(k+1)%sh.length;const b=sh[k];a.classList.remove("on");a.classList.add("out");b.classList.add("on");tick.forEach((t,i)=>t.classList.toggle("on",i===k));words(b,330);
    a.animate([{transform:"none",filter:"brightness(1)"},{transform:"rotateY(-92deg)",filter:"brightness(.72)"}],{duration:720,easing:"cubic-bezier(.5,0,.6,1)"}).finished.finally(()=>a.classList.remove("out"));timer=setTimeout(step,4600)};
  const wake=()=>{clearTimeout(timer);if(ready&&seen)timer=setTimeout(step,2800)};
  new IntersectionObserver(l=>{const s=l.at(-1).isIntersecting;if(s!==seen){seen=s;wake()}},{threshold:.25}).observe(ps);
  ps.addEventListener("pointerenter",e=>{over=e.pointerType==="mouse"});ps.addEventListener("pointerleave",()=>{over=false});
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
chips.forEach(c=>c.addEventListener("click",()=>{chips.forEach(x=>x.setAttribute("aria-pressed",x===c));$$(".line li,.shots li").forEach(l=>l.hidden=c.dataset.kind&&!l.classList.contains(c.dataset.kind))}));

// Letter composer: builds an email in the visitor's own mail app, nothing is sent or stored here
const wr=$("#write");
if(wr){
  const f=wr.elements,say=$("#said");
  const letter=()=>({s:`${f.topic.value}: ${f.place.value||"Ayawaso West Wuogon"}`,b:`Dear Hon. Dumelo,\n\n${f.msg.value.trim()}\n\n${f.who.value.trim()}${f.place.value?`\n${f.place.value}`:""}`});
  wr.addEventListener("submit",e=>{e.preventDefault();const l=letter();location.href=`mailto:${wr.dataset.to}?subject=${encodeURIComponent(l.s)}&body=${encodeURIComponent(l.b)}`;say.textContent="Your email app should now be open with the letter ready to send. If it isn't, copy the letter instead."});
  $("#copy").addEventListener("click",async()=>{if(!wr.reportValidity())return;const l=letter();try{await navigator.clipboard.writeText(`To: ${wr.dataset.to}\nSubject: ${l.s}\n\n${l.b}`);say.textContent="Letter copied. Paste it into any email or message."}catch{say.textContent="Copying was blocked by the browser. Select your message and copy it by hand."}});
}
}
