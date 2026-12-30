let available=[];
const sourceFor=x=>x==="welcome"?available[0]||available[1]:["login","register","googleJoin"].includes(x)?available[2]:["matched","room"].includes(x)?available[1]:available[3];
fetch("/media-list").then(r=>r.json()).then(x=>{available=x;update()}).catch(()=>{});
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let paused = false, timer, host, current;
try { paused = localStorage.cinemaPause === "1"; } catch {}
const films = {
  welcome:[7,"هنا يبدأ اللقاء"], register:[8,"افتح حسابك"], login:[2,"مرحبا بعودتك"],
  home:[0,"مساحتك"], empty:[2,"مساحتك"], search:[3,"جارٍ البحث"],
  matched:[4,"تمّت المطابقة"], room:[5,"غرفة اللقاء"], projects:[6,"مساحة المشروع"]
};
const connection = navigator.connection;
let lite=false;
try{lite=localStorage.liqaLite==="1"}catch{}
const toggle=document.createElement("button");
toggle.type="button";toggle.className="lite";
function describe(){
 toggle.textContent=lite?"توفير البيانات مفعّل":"توفير البيانات";
 toggle.setAttribute("aria-pressed",String(lite));
}
describe();
document.body.append(toggle);
toggle.onclick=()=>{
 lite=!lite;override=false;
 try{localStorage.liqaLite=lite?"1":"0"}catch{}
 describe();
 if(lite)document.querySelectorAll("[data-scene] video,.review video").forEach(v=>{v.pause();v.removeAttribute("src");v.load()});
 update();
};
const saving = () => lite || connection?.saveData || /^(slow-)?2g$/.test(connection?.effectiveType);
let observer, visible=false, override=false;
function review(){
  const film=document.querySelector('.review video');
  if(!film) return;
  if(!visible || paused || reduced.matches || document.hidden || (saving() && !override)){
    film.pause();
    film.hidden=true;
    film.previousElementSibling.hidden=false;
    return;
  }
  film.onplaying=()=>{film.hidden=false;film.previousElementSibling.hidden=true};
  if(!available[1])return;if(!film.src)film.src=available[1];
  film.play().catch(()=>{film.hidden=true;film.previousElementSibling.hidden=false});
}
let lastReel,held=false,delay;
function finishHold(jump=true){
  const story=lastReel?.closest(".story");
  if(jump&&story?.classList.contains("holding")){
   story.classList.add("jump");
   requestAnimationFrame(()=>requestAnimationFrame(()=>story.classList.remove("jump")));
  }
  clearTimeout(delay);
  lastReel?.closest(".story")?.classList.remove("holding");
}
document.addEventListener("skip-film",()=>{held=true;finishHold()});
document.addEventListener("focusin",e=>{if(e.target.closest(".chapters,.extras,footer")){held=true;finishHold()}});
window.addEventListener("keydown",e=>{if(["Tab","PageDown","End"," "].includes(e.key)){held=true;finishHold()}});
function expand(){
  requestDepth();
  const reel=document.querySelector('.reel');
  if(!reel){
    document.body.style.removeProperty('--sky');
    document.querySelector('meta[name="theme-color"]').content='#faf9f5';
    return;
  }
  const still=reduced.matches || paused || (saving()&&!override);
  document.body.classList.toggle("still",!!still);
  const fields=document.querySelector("#fields");
  if(reel!==lastReel){finishHold();lastReel=reel;held=false}
  const story=reel.closest(".story");
  const progress=still?0:Math.min(1,Math.max(0,scrollY/(innerHeight*.54)));
  const top=fields.getBoundingClientRect().top-(story.classList.contains('holding')?1.1*innerHeight:0);
  if(progress<.55){held=false;finishHold()}
  if(still||top<innerHeight*.28){finishHold();held=true}
  if(progress===1&&!held){
    held=true;story.classList.add('holding');
    delay=setTimeout(()=>{finishHold(false);expand()},2000);
  }
  const rise=story.classList.contains('holding')?0:Math.min(1,Math.max(0,(innerHeight-top)/(.86*innerHeight)));
  const cover=still?(top<innerHeight*.45&&scrollY>0?1:0):Math.min(1,rise*1.45);
  story.style.setProperty('--shutter', (100-100*cover)+'%');
  story.classList.toggle('inNight',cover===1);
  document.body.style.setProperty('--sky',cover===1?'#080909':'#f8f6f0');
  document.querySelector('meta[name="theme-color"]').content=cover===1?'#080909':'#f8f6f0';
  const lead=reel.querySelector('.lead');
  lead.inert=progress>.68;
  lead.style.opacity=String(Math.max(0,1-progress*1.6));
  
  fields.style.setProperty("--rise",rise);

  reel.style.setProperty('--open',progress*progress*(3-2*progress));
}
window.addEventListener('scroll',expand,{passive:true});
window.addEventListener('resize',expand);
connection?.addEventListener('change',update);
function update(){
  syncTiles();
  document.body.classList.toggle("still",!!(paused||reduced.matches||(saving()&&!override)));
  expand();
  review();
  if (!host?.isConnected) return;
  const video=host.querySelector("video"), button=host.querySelector("button"), image=host.querySelector("img");
  button.hidden=reduced.matches||lite;
  delete button.dataset.retry;


  button.textContent=paused?"تشغيل الحركة":"إيقاف الحركة";
  if(saving() && !override) button.textContent="تشغيل الحركة";
  if (paused || reduced.matches || document.hidden || (saving() && !override)) {
    video.pause();
    video.hidden=true;
    image.hidden=false;
  } else {
    const src=sourceFor(current);
    if(!src){button.hidden=true;video.hidden=true;image.hidden=false;return}
    if(!video.src)video.src=src;
    if(current==="welcome"&&available[0]&&available[1]){
      video.loop=false;video.onended=()=>{if(!video.isConnected||saving()||paused||reduced.matches)return;const call=video.getAttribute("src")===available[0];video.src=available[call?1:0];host.classList.toggle("excerpt",call);video.play().catch(()=>{video.hidden=true;image.hidden=false})}
    }
    video.play().catch(()=>{
      if (video.isConnected && !paused && !document.hidden && !reduced.matches) {
        video.hidden=true;
        image.hidden=false;
        button.textContent="إعادة تشغيل الحركة";
        button.dataset.retry="1";
      }
    });
  }
}
document.addEventListener("visibilitychange",update);
reduced.addEventListener("change",update);
export function scene(state){
  const root=document.querySelector("[data-scene]");
  if (!root || (host===root && state===current)) return;
  host?.querySelector("video")?.pause();
  clearTimeout(timer);
  observer?.disconnect();
  visible=false;
  const second=document.querySelector('.review');
  if(second){
    observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible) second.parentElement.classList.add('in-view');review()});
    observer.observe(second);
  }
  watchTiles();host=root;
  current=state;
  const [id,title]=films[state] || films.home;
  root.dataset.state=state;
  if (!root.firstChild) {
    root.innerHTML='<img alt=""><video muted playsinline loop hidden aria-hidden="true"></video><strong role="status"></strong><button type="button"></button>';
    root.querySelector("button").onclick=(e)=>{
      paused=!(paused || (saving()&&!override) || e.currentTarget.dataset.retry==="1");
      override=true;
      try {localStorage.cinemaPause=paused?"1":"0";} catch {}
      update();
    };
  }
  const video=root.querySelector("video");
  video.pause();video.removeAttribute("src");video.onended=null;video.loop=true;video.hidden=true;
  const image=root.querySelector("img");
  image.src="/film/stills/"+id+".jpg";
  image.hidden=false;
  root.querySelector("strong").textContent=title;
  video.onplaying=()=>{video.hidden=paused||reduced.matches||document.hidden;image.hidden=!video.hidden};
  video.onerror=()=>{video.hidden=true;image.hidden=false};
  video.preload="none";
  
  update();
  if (state==="matched") timer=setTimeout(()=>{
    if(root.isConnected) scene("room");
  },3200);
}

let tiles,raf=0,px=0,py=0;
const sky=document.createElement("canvas");
sky.className="depthBg";sky.setAttribute("aria-hidden","true");document.body.prepend(sky);
function depthDraw(){
 raf=0;
 const on=document.body.dataset.page==="welcome"&&!reduced.matches&&!paused&&!saving()&&!document.hidden;
 sky.hidden=!on;if(!on)return;
 const w=innerWidth,h=innerHeight,scale=Math.min(1,1100/w);
 sky.width=w*scale;sky.height=h*scale;
 const ctx=sky.getContext("2d");if(!ctx)return;
 ctx.scale(scale,scale);
 const phase=scrollY/h;
 if(phase>2.3)return;
 ctx.lineWidth=1.05;
 for(let j=0;j<22;j++){
  ctx.beginPath();
  for(let i=-38;i<=38;i++){
   const a=i/16,b=j/21-0.5,yaw=.42+phase*.85+px*.14;
   const x=a*Math.cos(yaw)-b*Math.sin(yaw),z=a*Math.sin(yaw)+b*Math.cos(yaw);
   const y=.22*Math.cos(a*2.3+phase*2.9)+.12*b+.22*Math.sin(b*3.1+a+py*.35);
   const f=1/(2.6+z*.6);
   const u=w*(.55+x*f*.94),v=h*(.84-phase*.22+y*f*1.12+py*.019);
   ctx.lineTo(u,v)
  }
  ctx.strokeStyle="rgba(31,31,31,"+(.026+j*.0027)+")";ctx.stroke()
 }
}
function requestDepth(){if(!raf)raf=requestAnimationFrame(depthDraw)}
window.addEventListener("pointermove",e=>{
 if(reduced.matches||saving()||paused||document.body.dataset.page!=="welcome")return;
 px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5;requestDepth()
},{passive:true});
function syncTiles(){
 requestDepth();
 const list=[...document.querySelectorAll(".field video")];
 for(const v of list){
  if(!visibleTiles.has(v)||saving()||paused||reduced.matches||document.hidden){
   v.pause();if(saving()||reduced.matches){v.removeAttribute("src");v.load()}continue
  }
  if(!v.src)v.src="/film/t"+v.dataset.clip+".webm";
  v.play().catch(()=>{})
 }
}
const visibleTiles=new Set();
function watchTiles(){
 tiles?.disconnect();visibleTiles.clear();
 tiles=new IntersectionObserver(entries=>{
  for(const item of entries)if(item.target.isConnected){
   if(item.isIntersecting)visibleTiles.add(item.target);else visibleTiles.delete(item.target)
  }
  syncTiles()
 },{threshold:0.18});
 for(const v of document.querySelectorAll(".field video")){
  tiles.observe(v);v.closest("button").addEventListener("focus",()=>{visibleTiles.add(v);syncTiles()})
 }
 syncTiles()
}
function authMotion(mode,message){
 const portal=document.querySelector(".portal");
 if(!portal)return;
 portal.dataset.phase=mode;
 portal.querySelector(".hint").textContent=message;
 const v=portal.querySelector("video");
 if(v&&!saving()&&!paused&&!reduced.matches){
  v.playbackRate=mode==="checking"?1.2:mode==="invalid"?.76:1
 }
}
document.addEventListener("focusin",e=>{
 if(!e.target.matches("#auth input,#auth select,#auth textarea"))return;
 const m=e.target.name;
 authMotion(m==="role"?"role":m==="password"?"key":"details",({role:"اختار دورك الأول",name:"اسم يظهر في لقاء",field:"مجالك يقرّبك للشخص المناسب",bio:"قدّم نفسك باختصار",login:"اسم الدخول خاص بيك",password:"كلمة السر تبقى خاصة"})[m]||"كمّل بياناتك")
});
document.addEventListener("invalid",e=>{if(e.target.closest("#auth"))authMotion("invalid","راجع الحقل المحدد")},true);
document.addEventListener("submit",e=>{if(e.target.id==="auth")authMotion("checking","جارٍ التحقق…")},true);
export {authMotion};
