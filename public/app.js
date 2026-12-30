import { scene, authMotion } from "./art.js";
const $ = (s) => document.querySelector(s),
  main = $("main"),
  nav = $("nav"),
  modal = $("dialog"),
  editor = $("#editor");
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const strokes = {
  arrow: "M20 12H4m7 7-7-7 7-7",
  back: "M4 12h16m-7-7 7 7-7 7",
  play: "M9.5 7.5v9L17 12Z M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0Z",
  camera:
    "M3 8a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z M16 10l6-4v12l-6-4",
  mic: "M9 5a3 3 0 1 1 6 0v7a3 3 0 0 1-6 0Z M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6",
  shield:
    "M12 2 3.5 5.5v6C4 17 8 20.5 12 22q8-3.5 8.5-10.5v-6Z M8.5 11.8l2.3 2.5 4.9-5",
  check: "M5 12l4 4L19 6",
  user: "M4 21v-2c0-6 16-6 16 0v2M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  logout: "M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5m-1-9h12m-5-5 5 5-5 5",
  clip: "M3 10h18v9q0 2-2 2H5q-2 0-2-2ZM3 10 2 5l18-3 1 5-18 3Zm4-6 3 5m3-6 3 5m-6 5v5l5-2.5Z",
  nib: "m3 3 15 4 3 9-5 5-9-3ZM3 3l7 7m4 2a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm1 8 5-5",
  code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  ad: "M3 10q0-2 2-2h5l9-5v16l-9-5H5q-2 0-2-2Zm3 4 2 7h4l-2-7V8m12 2v3",
  write: "m4 16 12-12q2-2 4 0t0 4L8 20l-6 2Zm10-10 4 4M4 16l4 4m6 1h8",
  wave: "M2 10v4m4-8v12m4-16v20m4-15v10m4-13v16m4-11v6",
  photo:
    "M2 9q0-3 3-3h2l2-3h6l2 3h2q3 0 3 3v9q0 3-3 3H5q-3 0-3-3Zm14 4a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
  cube: "M12 2 3 7v10l9 5 9-5V7Zm0 10L3 7m9 5 9-5m-9 5v10M7.5 4.5l9 5",
  folder: "M2 7q0-3 3-3h4l3 3h7q3 0 3 3v7q0 3-3 3H5q-3 0-3-3ZM2 10h20",
  phone: "M2 15c-1-9 21-9 20 0l-1 3-5-2v-3q-4-2-8 0v3l-5 2Z",
  sound: "M3 9h4l5-5v16l-5-5H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14",
  close: "M6 6l12 12M6 18 18 6",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6",
  download: "M4 16v3q0 2 2 2h12q2 0 2-2v-3M12 3v13M7 11l5 5 5-5",
  edit: "M4 6h6M4 12h11M4 18h4M14 6h6m-1 6h1m-8 6h8M14 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm5 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm-7 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z",
};
function icon(name) {
  return `<svg class="ico" width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]}"/></svg>`;
}
const btn = (a, t, c = "") =>
  `<button type="button" class="${c}" data-action="${a}">${t}</button>`;
const input = (k, t, type = "text", v = "", extra = "required") =>
  `<label>${t}<input name="${k}" type="${type}" value="${esc(v)}" ${extra}></label>`;
const area = (k, t, v = "", extra = 'required maxlength="1500"') =>
  `<label>${t}<textarea name="${k}" ${extra}>${esc(v)}</textarea></label>`;
const submit = (t) => `<button class="primary" type="submit">${t}</button>`;
let gJoin=false;let entry = "welcome",
  fieldChoice = 0;
const art = "<div data-scene></div>";
const roleText = (me) => (me.role === "worker" ? "فريلانسر" : "زبون");
const partner = (me) => (me.role === "worker" ? "زبون" : "فريلانسر");
const onCamera = "تشغيل الكاميرا",
  onMic = "تشغيل الميكرو";
let s = {},
  page = "",
  looking = false,
  job = "",
  seq = 0,
  pc,
  local,
  remote,
  timer,
  delivery,
  after = 0,
  version,
  activeRoom = "";
const status = {
  active: "قيد الإنجاز",
  review: "في انتظار المراجعة",
  revision: "تعديل مطلوب",
  done: "مكتمل",
};
function note(t) {
  let el = $("output");
  (modal.open ? modal : document.body).append(el);
  el.textContent = t;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (el.hidden = true), 4500);
}
async function api(action, data = {}, file) {
  let res = await fetch(
    file ? "/upload?" + new URLSearchParams(data) : "/api",
    {
      method: "POST",
      signal: AbortSignal.timeout?.(
        file || action === "download" ? 120000 : 15000,
      ),
      headers: {
        "Content-Type": file ? "application/octet-stream" : "application/json",
      },
      body: file || JSON.stringify({ action, ...data }),
    },
  );
  if (res.ok && action === "download") return res.blob();
  let out;
  try { out = await res.json(); }
  catch { throw Object.assign(Error("ما وصلش ردّ من خادم لقاء. تأكّد من رابط النشر."), { status: res.status }); }
  if (!res.ok) throw Object.assign(Error(out.error), { status: res.status });
  return out;
}
function profile(p = {}) {
  return (
    `<div class="pair">${input("name", "الاسم الظاهر", "text", p.name, 'required autocomplete="nickname" minlength="2" maxlength="50" placeholder="اسمك"')}
  <label>التخصص<select name="field">${s.fields.map((f) => `<option ${f === p.field ? "selected" : ""}>${esc(f)}</option>`).join("")}</select></label></div>` +
    area(
      "bio",
      "نبذة قصيرة (اختياري)",
      p.bio,
      'maxlength="300" rows="2" placeholder="واش تقدّم أو واش تحتاج؟"',
    )
  );
}
function ad(slot){
 const c=s.promos?.[slot];if(!c)return slot==="partner"?"":`<aside class="reserve"><i aria-hidden="true">＋</i><span>${slot==="sponsor"?"مساحة محجوزة للرعاية":"مساحة إعلانية محجوزة"}</span><small>غير مفعّلة</small></aside>`;
 const sponsor=["sponsor","partner"].includes(slot);
 return `<aside class="promo" data-slot="${slot}"><small>${sponsor?"برعاية":"إعلان"}</small><a href="${esc(c.url)}" target="_blank" rel="sponsored noopener noreferrer">${c.image?'<img src="/sponsor.jpg" alt="">':''}${esc(c.label)} ↗</a></aside>`;
}
function spotlightCard(person,perk){
 const on=perk?.until>Date.now() && s.promos?.spotlight;
 return `<div class="spot ${perk?.tone||"jade"} ${on?"lit":""}"><strong>${esc(person.name)}</strong> · ${esc(person.field)} ${on?"<small>مميّز</small>":""}<p>${esc(person.bio||"")}</p></div>`;
}
const trialNames={boost:"إبراز بطاقة الدليل 48 ساعة",samples:"توسيع المعرض من 8 إلى 12 نموذجًا",replies:"رفع الردود الجاهزة من 10 إلى 20",link:"رابط أعمال إضافي",feature:"عرض أحدث نموذج على بطاقة الدليل",cover:"غلاف هندسي للبطاقة"};
let directoryOffset=0;
function navPages(){
 return '<nav class="navPages"><a href="/orbit-social">مساحة العمل</a><a href="/community">مجتمع لقاء</a><a href="/messages">الرسائل</a><a href="/professional">بطاقة أعمالي</a><a href="/account">حسابي</a></nav>'
}
function directoryShell(me){
 directoryOffset=0;
 return `<div class="communityPage">${navPages()}<div class="between"><h1>مجتمع لقاء</h1><a href="/professional">تعديل بطاقتي</a></div><p>دليل بطاقات الأعضاء · ${s.listed?"بطاقتك ظاهرة للأعضاء":"بطاقتك خاصة. يمكنك إظهارها من المحرّر."}</p>
 <form id="directoryForm" class="dirFilters">${pick("field","التخصص",{"":"كل التخصصات",...Object.fromEntries(s.fields.map(f=>[f,f]))},me.field)}${pick("role","الدور",{"":"الجميع",worker:"فريلانسر",client:"صاحب مشروع"},"")}${opt("text","الاسم أو المهارة")}${submit("عرض النتائج")}</form>
 <div id="catalogue"></div></div>`
}
function miniCard(x,preview){
 return `<article class="personCard ${x.cover?"pattern":""} ${x.lit?"high":""}"><div class="row"><div class="initial" data-person="${x.id}">${esc([...x.name][0])}</div><div><bdi>${esc(x.name)}</bdi> ${x.lit?"· مميّز":""}<small>${roleText(x)} · ${esc(x.field)}</small></div></div><p>${esc(x.info.skills||x.bio?.slice(0,120))}</p>
 ${preview?"":cardLine(x.card)+(x.featured?"<p>من أعمالي · "+esc(x.featured.title)+"</p>":"")}${x.rating.n?"<small>★ "+x.rating.avg+" / 5</small>":""}
 <div class="row">${socialBtn("card-"+x.id,"عرض البطاقة")}${x.role!==s.me.role?'<a class="dmLink" href="/messages?peer='+x.id+'">مراسلة</a>':""}</div></article>`
}
async function directoryPaint(preview=false){
 const sel=preview?"#recentPost":"#catalogue";
 const query=preview?{field:s.me.field}:Object.fromEntries(new FormData($("#directoryForm")));
 const {items,total}=await api("directory",{preview,query,offset:preview?0:directoryOffset});
 const content=items.length?'<div class="cardsGrid">'+items.map(x=>miniCard(x,preview)).join("")+'</div>':'<p>لا توجد بطاقات مطابقة حاليًا. جرّب كل التخصصات.</p>';
 setHTML(sel,content+(preview?"":'<div class="row">'+(directoryOffset?btn("dirPrev","السابق"):"")+(directoryOffset+items.length<total?btn("dirNext","التالي"):"")+'<small>'+total+' بطاقة</small></div>'));
 for(const x of items){const el=$('[data-person="'+x.id+'"]');if(x.card.picture&&el&&!el.firstElementChild)portrait(el,x.card.picture)}
}
function accountPanel(me){
 return `<div class="communityPage">${navPages()}<h1>الحساب والخصوصية</h1><section class="kit"><h2>${esc(me.name)}</h2>${identity(me)}<p><a href="/professional">تعديل البطاقة والصورة والظهور في الدليل</a></p>
 <div class="row">${btn("privacy",s.hide?"إظهار النبذة":"إخفاء النبذة")}${btn("callPrivacy",s.calls?"إيقاف المكالمات المباشرة":"السماح بالمكالمات المباشرة")}${btn("notifyLocal","إشعارات المكالمات على هذا الجهاز")}</div><p id="noticeLocal" role="status">تصل التنبيهات مع فتح التطبيق وفي المتصفحات الداعمة فقط.</p></section>
 <section class="kit"><h2>الأمان وبياناتي</h2><div class="row">${btn("personal","تنزيل بياناتي")}${btn("revokeOthers","خروج الجلسات الأخرى")}</div><h3>المحظورون</h3>${s.blocked.map(x=>btn("restore-"+x.id,"رفع الحظر عن "+esc(x.name))).join("")||"القائمة فارغة"}</section>
 <section class="kit"><h2>تجربة المزايا الاختيارية</h2><p>لا شبكة إعلانية ولا مشاهدة مطلوبة. تفعيل محلي تجريبي لمدة 48 ساعة. ${s.trial?"":"يتيح المالك وضع التجربة من لوحة الإدارة."}</p>
 ${Object.entries(trialNames).map(([k,v])=>'<p>'+esc(v)+' '+(s.grants[k]?"حتى "+when(s.grants[k]):s.trial&&(k!=="boost"||s.promos.spotlight)?btn("try-"+k,"تجربة محلية"):"غير متاحة")+'</p>').join("")}</section></div>`
}
const ringBox=document.createElement("section");ringBox.id="ringBox";ringBox.hidden=true;ringBox.setAttribute("role","alert");document.body.append(ringBox);
let lastRing="",alertNote;
async function toggleNotify(){
 const msg=$("#noticeLocal"),k="ringNotify"+s.me.id;
 try{
  if(!("Notification" in window))throw Error();
  if(localStorage[k]==="yes"){localStorage.removeItem(k);msg.textContent="أوقفت الإشعارات هنا.";return}
  if(await Notification.requestPermission()!=="granted")throw Error();
  localStorage[k]="yes";msg.textContent="الإشعارات مفعّلة ما دام التطبيق مفتوحًا."
 }catch{msg.textContent="لم يسمح المتصفح بالإشعارات. سيبقى تنبيه التطبيق متاحًا."}
}
function ringUI(){
 const r=s.ring;
 if(!r){ringBox.hidden=true;alertNote?.close();alertNote=null;lastRing="";return}
 if(lastRing===r.id)return;
 lastRing=r.id;
 ringBox.hidden=false;
 ringBox.innerHTML=`<strong>${r.inbound?"مكالمة واردة من":"جارٍ الاتصال بـ"} ${esc(r.name)}</strong><div class="row">${r.inbound?btn("callAccept","قبول المكالمة","primary")+btn("callReject","رفض"):btn("callCancel","إلغاء الاتصال")}</div><small>الكاميرا والميكروفون مغلقان حتى تختار تشغيلهما.</small>`;
 if(r.inbound){
  if(modal.open)modal.close();
  try{
   if(localStorage["ringNotify"+s.me.id]==="yes"&&Notification.permission==="granted"){
    alertNote=new Notification("لقاء DZ",{body:"مكالمة واردة. افتح التطبيق للرد.",tag:r.id});alertNote.onclick=()=>window.focus()
   }
  }catch{}
 }
}
function callButtons(t){
 const names={accepted:"اتصال مقبول",missed:"دون رد",declined:"مرفوضة",cancelled:"ملغاة",ring:"جارٍ الرنين"};
 return `<p class="peerInfo">${esc(t.bio||"لا توجد نبذة مشتركة")}</p>
 ${t.canCall?t.online?btn("callStart","اتصال مباشر","primary"):"غير متصل حاليًا":"الاتصال يتطلب حوارًا مقبولًا والسماح بالمكالمات"}
 ${t.records.length?'<details><summary>سجل المكالمات</summary>'+t.records.map(x=>'<p>'+(x.caller===s.me.id?"صادرة":"واردة")+' · '+names[x.status]+' · '+when(x.created)+'</p>').join("")+'</details>':""}`
}
function drawRoomLines(r){
 const log=$("#liveText"),near=log.scrollHeight-log.scrollTop-log.clientHeight<52;
 setHTML("#liveText",(r.lines||[]).map(m=>'<p dir="auto"><bdi>'+esc(m.uid===s.me.id?"أنت":r.peer.name)+'</bdi> · '+esc(m.msg)+'</p>').join(""));
 if(near)log.scrollTop=log.scrollHeight
}

function perks(me){
 return `<section class="extras"><h2>بطاقة أعمالي</h2>
 <p>تبقى بطاقتك في الدليل بعد انتهاء الإبراز إن اخترت نشرها. الإبراز لا يغيّر أولوية البحث.</p>
 ${spotlightCard(me,s.perk)}
 <div class="row">${btn('tone-jade','نعناعي')}${btn('tone-amber','بنفسجي')}${btn('tone-sky','سماوي')}
 ${s.promos.spotlight?(s.grants.boost?"إبراز تجريبي حتى "+when(s.grants.boost):s.claimed?"استعملت الساعة المجانية اليوم":btn("freeBoost","إبراز مجاني لساعة","primary")):""}</div>
 ${s.promos.spotlight&&s.perk.until>Date.now()?`<small>ينتهي الإبراز في ${new Date(s.perk.until).toLocaleString("ar-DZ")}</small>`:""}</section>${ad('dashboard')}`;
}
function briefView(b={}){
 return (b.goal||b.result)?`<div class="brief">${b.goal?'<p>الهدف · '+esc(b.goal)+'</p>':""}${b.result?'<p>النتيجة المطلوبة · '+esc(b.result)+'</p>':""}</div>`:"";
}
function shortcuts(me){
 const chosen=s.favorites.includes(me.field);
 return `<section id="shortcuts">
 <div class="row">${btn('brief','موجز اللقاء','plain')}${btn('devices','فحص الأجهزة','plain')}${btn('favorite',chosen?'★ إزالة من المفضلة':'☆ حفظ التخصص','plain')}</div>
 ${s.favorites.length?'<div class="row"><small>المفضلة</small>'+s.favorites.map((f,i)=>btn('fav-'+i,esc(f),me.field===f?'selected':'')).join('')+'</div>':''}
 ${briefView(s.brief)}</section>`;
}
function plan(j){
 return `<details class="plan"><summary>قائمة متابعتي الخاصة</summary>${["راجعت النطاق والسعر","جهّزت المواد اللازمة","راجعت النتيجة"].map((x,i)=>`<label><input type="checkbox" data-bit="${i}" ${j.steps&(1<<i)?"checked":""}> ${x}</label>`).join("")}<small>لا تغيّر هذه القائمة حالة الاتفاق.</small></details>${btn("summary","تنزيل ملخّص الاتفاق","plain")}`;
}
document.addEventListener("change",e=>{
 if(!e.target.matches("[data-bit]"))return;
 const mask=Array.from(document.querySelectorAll('[data-bit]:checked')).reduce((m,n)=>m|(1<<Number(n.dataset.bit)),0);
 const current=job;
 run(async()=>{try{await api("steps",{job:current,mask})}catch(err){e.target.checked=!e.target.checked;throw err}});
});
function summary(){
 const j=s.jobs.find(x=>x.id===job);if(!j)return;
 const t=j.terms,link=document.createElement('a');
 const file=new Blob(["\ufeff",["لقاء DZ",t.title,t.detail,"مع "+j.peer,"القيمة: "+t.price+" "+(t.currency||"DZD"),"التاريخ: "+t.due,"نسخة "+t.version,status[j.status]].join("\r\n")],{type:"text/plain;charset=utf-8"});
 link.href=URL.createObjectURL(file);link.download="LIQA-agreement.txt";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
let previewStream,ctx,anim,requestId=0;
function releasePreview(){
 requestId++;cancelAnimationFrame(anim);
 previewStream?.getTracks().forEach(t=>t.stop());previewStream=null;
 ctx?.close().catch(()=>{});ctx=null;
}
modal.addEventListener('close',releasePreview);
window.addEventListener("pagehide",releasePreview);
document.addEventListener("visibilitychange",()=>{if(document.hidden&&previewStream){releasePreview();if($("#selfState"))$("#selfState").textContent="توقّف الفحص. يمكنك إعادة المحاولة."}});
function devices(){
 editor.dataset.kind="info";
 editor.innerHTML=`<div class="between"><h2 id="dialogTitle">فحص الأجهزة</h2>${btn('close','إغلاق')}</div><p>معاينة محلية فقط. يغلق الفحص الكاميرا والميكروفون عند الخروج.</p><video id="self" autoplay muted playsinline></video><label>مستوى الصوت <meter id="level" min="0" max="100"></meter></label><p role="status" id="selfState"></p>${btn("tryDevices","بدء الفحص","primary")}`;
 modal.showModal();
}
async function tryDevices(){
 releasePreview();
 const attempt=requestId,el=$("#self"),msg=$("#selfState");
 msg.textContent="جارٍ طلب الإذن…";
 try{
  const stream=await navigator.mediaDevices.getUserMedia({video:true,audio:true});
  if(requestId!==attempt||!modal.open||!el.isConnected||document.hidden){stream.getTracks().forEach(t=>t.stop());return}
  previewStream=stream;el.srcObject=stream;
  ctx=new AudioContext();const analyser=ctx.createAnalyser();
  ctx.createMediaStreamSource(stream).connect(analyser);
  const values=new Uint8Array(analyser.frequencyBinCount);
  function tick(){if(requestId!==attempt)return;analyser.getByteFrequencyData(values);$("#level").value=Math.max(...values)/2.55;anim=requestAnimationFrame(tick)}
  tick();msg.textContent="تكلّم لمعاينة مستوى الصوت.";
 }catch{if(attempt===requestId){releasePreview();msg.textContent="تحقّق من توصيل الأجهزة واسمح للمتصفح باستخدامها ثم أعد الفحص."}}
}
document.addEventListener('input',e=>{
 if(e.target.id!=="findField")return;
 let count=0;
 for(const card of document.querySelectorAll('.specialties button')){
  card.hidden=!card.textContent.includes(e.target.value.trim());if(!card.hidden)count++;
 }
 $("#fieldCount").textContent=count?"":"لا يوجد مجال مطابق";
});

function welcome() {
 const clips=s.fields.map((f,i)=>({"مونتاج":6,"تصميم غرافيكي":8,"برمجة":2,"تسويق":11,"كتابة وترجمة":9,"صوتيات":1,"تصوير":5,"تصميم ثلاثي الأبعاد":10})[f]??4);
  nav.innerHTML = `<div class="links">${btn("fields", "المجالات", "plain")}${btn("about", "نبذة عنا", "plain")}${btn("help", "كيف يعمل لقاء؟", "plain")}</div>
  <div class="row">${btn("loginPanel", "تسجيل الدخول", "plain")}${btn("signup", "إنشاء حساب", "primary")}</div>`;
  main.innerHTML = `<div class="story"><section class="opening">
    <div class="reel"><div class="frame">
    <div class="lead">
    <h1>فكرتك<span>،</span><br>تلقى ناسها.</h1>
    <p>اختار مجالك وتلاقى مع مستقلّ أو صاحب مشروع في مكالمة مباشرة، بلا عمولة.</p>
    <div class="row">${btn("signup","ابدأ من هنا "+icon("arrow"),"primary")}${btn("fields","استكشف المجالات ↓","plain")}</div></div>
    ${art}
    </div></div></section>
    <div class="veil" aria-hidden="true"></div>
  <div class="chapters"><section id="fields" tabindex="-1"><div class="traces" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i class="tr${i}"></i>`).join("")}</div><div class="between"><h2>المجالات</h2><span>اختار مجالك لفتح حساب. تقدر تبدّله لاحقًا.</span></div>
  <label class="find"><input id="findField" type="search" aria-label="البحث عن مجال" placeholder="ابحث عن مجال أو خدمة"><small id="fieldCount" role="status"></small></label><div class="specialties">${s.fields.map((f, i) => btn("field-" + i, `<video data-clip="${clips[i]}" muted loop playsinline preload="none" poster="/film/${clips[i]}.jpg" aria-hidden="true"></video>${esc(f)}<small>${esc(s.details[i].example)}</small>`, "field")).join("")}</div><section id="about" tabindex="-1" class="together">
    <div>
    <div class="founder"><h2>نبذة عنا</h2></div>
    <p>لقاء DZ مشروع طُوّر في الجزائر لتسهيل اللقاءات المهنية بين المستقلّين وأصحاب المشاريع.</p>
    <p>أنشأنا لقاء ليكون مجانيًا ويجمع المستقلّين وأصحاب المشاريع في الجزائر والوطن العربي. نبحث لك عن طرف من نفس التخصّص لتتفاهموا على تفاصيل المشروع في مكالمة مباشرة. تشغيل الكاميرا اختياري.</p>
    <div class="row">${btn("signup","ابدأ لقاءك "+icon("arrow"),"primary")}${btn("help","كيف يعمل لقاء؟","plain")}</div></div>
    <div class="review"><img src="/film/stills/4.jpg" alt="" loading="lazy"><video muted loop playsinline hidden preload="none" aria-hidden="true"></video></div>
  </section>
  </section></div></div>
  ${ad("sponsor")}${ad("partner")}
  <section class="extras"><h2>مزايا إضافية</h2><p>خصّص لون بطاقة أعمالك${s.promos.spotlight?" وأبرزها لمدة ساعة مرة في اليوم":""} مجانًا من حسابك.</p>${btn("loginPanel","تسجيل الدخول","link")}</section>${ad("landing")}
  <footer class="between"><strong>لقاء DZ</strong><a href="/privacy" class="plain">الخصوصية والسلامة</a>${btn("earnings","كيف يربح التطبيق؟","plain")}</footer>`;
}
function auth() {
  const register = entry === "register";
  nav.innerHTML = btn("start", icon("back") + " الرئيسية", "plain");
  main.innerHTML = `<div class="authWrap portal entryShell">
  <form class="card" id="auth">
  <div class="entryMark"><i aria-hidden="true"></i><span>لقاء DZ</span></div>
  <h1>${register ? "افتح حسابك" : "تسجيل الدخول"}</h1>
  <p class="entryIntro">${register?"اختار كيفاش تحب تستعمل لقاء. تقدر تكمّل بطاقة أعمالك من بعد.":"ادخل لمساحة العمل وكمّل محادثاتك ومشاريعك."}</p>
  ${gJoin?'<p>اختر دور حساب Google الجديد وأكمل ملفك.</p>'+btn("cancelGoogle","إلغاء"):`<p>${register ? "عندك حساب؟" : "أول مرة في لقاء؟"} ${btn(register ? "loginPanel" : "signup", register ? "سجّل الدخول" : "أنشئ حسابًا", "link")}</p>
  <button type="button" class="google" data-action="google" ${s.google?"":"disabled"}>المتابعة باستخدام Google</button>
  ${s.google?"":'<small>يتطلب دخول Google إعداد مالك المنصة.</small>'}`}
  ${
    register
      ? `<fieldset><legend>كيفاش راح تستعمل لقاء؟</legend><div class="pair choices">
    <label><input type="radio" value="client" name="role" required>نحتاج فريلانسر</label><label><input type="radio" name="role" value="worker" required>أنا فريلانسر</label>
  </div></fieldset>` + profile({ field: s.fields[fieldChoice] }).split('name="bio"')[0].split("</select></label></div>")[0]+'</select></label></div><input type="hidden" name="bio" value="">'
      : ""
  }
  ${gJoin?"":`${input("login", "اسم الدخول", "text", "", 'required dir="ltr" minlength="3" maxlength="32" pattern="[a-zA-Z0-9_.\\-]{3,32}" autocomplete="username" autocapitalize="none" spellcheck="false" aria-describedby="loginRule"')}
  <small id="loginRule">من 3 إلى 32 رمزًا، استعمل حروفًا لاتينية أو أرقامًا أو <bdi>_ . -</bdi></small>
  ${input("password", "كلمة السر", "password", "", `required dir="ltr" minlength="12" maxlength="128" autocomplete="${register ? "new" : "current"}-password" aria-describedby="passwordRule"`)}
  <div class="entryPassword"><small id="passwordRule">12 حرفًا على الأقل</small><button id="showEntryPassword" class="plain" type="button" aria-pressed="false">إظهار كلمة السر</button></div>`}
  ${register ? "<p>أرسل طلبك مجانًا. تدخل بعد ما يوافق عليه صاحب المنصة.</p>" : ""}
  ${submit(register ? "طلب الدخول إلى لقاء" : "تسجيل الدخول")}</form>
  <aside class="portalArt">${art}<div class="ticket"><span>لقاء DZ</span><strong class="hint" aria-live="polite">${register?"تخصّصك يفتح باب اللقاء.":"كمّل من وين حبست."}</strong><small>اختار تخصّص، تلقى الشخص المناسب، واتفقوا داخل لقاء.</small></div></aside></div>`;
  $("#showEntryPassword")?.addEventListener("click",e=>{
    const field=$("#auth input[name=password]"), show=field.type==="password";
    field.type=show?"text":"password";
    e.currentTarget.textContent=show?"إخفاء كلمة السر":"إظهار كلمة السر";
    e.currentTarget.setAttribute("aria-pressed",String(show));
  });
}
function revenueInfo() {
  editor.dataset.kind="info";
  editor.innerHTML=`<div class="between"><h2 id="dialogTitle">كيف يربح التطبيق؟</h2>${btn("close","إغلاق")}</div>
  <p>البحث والمطابقة والمكالمات تبقى مجانية. نفكّر في تمويل المزايا الإضافية بإعلانات اختيارية. لا توجد شبكة إعلانية متصلة. المزايا متاحة دون مشاهدة إعلان.</p>
  <p>مثال حسابي افتراضي فقط: لو كان العائد من 2 إلى 4 دولارات لكل 1,000 ظهور إعلاني تحتسبه الشبكة، فالعائد من 2,000 ظهور يكون من 4 إلى 8 دولارات.</p>
  <p>الحساب يعتمد على مرات ظهور الإعلان المحتسبة، وليس على عدد زوّار الموقع. هذه الأرقام افتراضية ولا تمثّل سعرًا حاليًا أو عائدًا مضمونًا.</p>`;
  modal.showModal();
  editor.querySelector("button").focus();
}
function help() {
  editor.dataset.kind = "info";
  editor.innerHTML = `<div class="between"><h2 id="dialogTitle">كيف يعمل لقاء؟</h2>${btn("close", "إغلاق")}</div><ol>
  <li><strong>اختار الدور والتخصص</strong><p>سجّل كزبون أو فريلانسر. تقدر تغيّر التخصص من حسابك.</p></li>
  <li><strong>ابدأ البحث</strong><p>نبحث لمدة دقيقتين عن طرف من نفس التخصص بدور مختلف. كي نلقاوه تدخلوا الغرفة، وكل واحد يختار وقتاش يشغّل الكاميرا والميكرو.</p></li>
  <li><strong>اتفقوا على المشروع</strong><p>حدّدوا الخدمة والسعر والأجل. بعد موافقتكما يُحفظ المشروع وتُفتح الرسائل وتسليم الملفات. الدفع خارج لقاء.</p></li></ol>`;
  modal.showModal();
}
function terms(t) {
  return `<h3>${esc(t.title)}</h3><p class="details">${esc(t.detail)}</p><div class="row"><b>${t.price.toLocaleString("fr")} ${esc(t.currency||"DZD")}</b><span>آخر أجل <bdi>${esc(t.due)}</bdi></span></div>`;
}
function panel(kind, title, html, label) {
  editor.dataset.kind = kind;
  editor.innerHTML = `<div class="between"><h2 id="dialogTitle">${title}</h2>${btn("close", "إغلاق")}</div>${html}${submit(label)}`;
  modal.showModal();
}
function identity(me) {
  return `<span class="tag">${roleText(me)} <span>·</span> ${esc(me.field)}</span>`;
}
function localFile(name,data,type){
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function refine(){
 let q=$("#jobQ"),mode=$("#jobMode");
 if(q&&mode){
 let n=0;
 for(let card of document.querySelectorAll("#jobs [data-id]")){
 const x=s.jobs.find(y=>y.id===card.dataset.id);
 const ok=x&&(mode.value==="archive"?x.archive:!x.archive&&(!mode.value||mode.value===x.status))&&[x.peer,x.terms.title,x.terms.detail].join(" ").toLowerCase().includes(q.value.trim().toLowerCase());
 card.style.display=ok?"":"none";if(ok)n++;
 }
 $("#jobCount").textContent="النتائج · "+n;
 }
 const find=$("#msgQ");if(find){
 let n=0;for(const m of document.querySelectorAll("#history .message")){
 let ok=m.querySelector("div").textContent.toLowerCase().includes(find.value.trim().toLowerCase());
 m.style.display=ok?"":"none";if(ok)n++;
 }$("#msgCount").textContent="الرسائل · "+n;
 }
}
document.addEventListener("input",e=>{if(["jobQ","jobMode","msgQ"].includes(e.target.id))refine()});
let tabSocial="feed",peerSocial=0,filterSocial="",cursor=0,shown=[],flagId=0;
const socialBtn=(cmd,label,style="")=>btn("soc-"+cmd,label,style);
const when=t=>new Date(t).toLocaleString("ar-DZ",{dateStyle:"medium",timeStyle:"short"});
const kind=r=>r==="client"?"طلب مشروع":"عرض خدمة";
let query={},archiveDM=false,dmFind="",stars=false,answer=0,quickList=[];
const opt=(k,t,v="",type="text",extra="")=>input(k,t,type,v,"maxlength=100 "+extra);
const num=(k,t,v="")=>opt(k,t,v,"number","min=1 max=1000000000");
const tick=(k,t,v)=>`<label class="inline62"><input type="checkbox" name="${k}" ${v?"checked":""}>${t}</label>`;
const decision62={yes:"مقبول",no:"مرفوض",pending:"بانتظار الرد"};
function info62(title,body){
 editor.dataset.kind="info";
 editor.innerHTML=`<div class="between"><h2 id="dialogTitle">${title}</h2>${btn("close","إغلاق")}</div>${body}`;
 modal.showModal()
}
function public62(x,own=false){
 const i=x.info;
 return `<div class="info62"><div id="portraitPublic"></div>${cardLine(x.card)}<p>${esc(i.skills||"")} · ${esc(i.langs||"")}</p>
 ${i.available?"متاح ابتداءً من "+esc(i.available):""}<p>${x.rating.n?"★ "+x.rating.avg+" / 5 من "+x.rating.n+" مشاريع مكتملة":"لا توجد تقييمات بعد"}</p>
 <h3>نماذج الأعمال</h3>${x.samples.map(w=>`<article><b>${esc(w.title)}</b><p>${esc(w.story)}</p>${own?socialBtn("removeSample-"+w.id,"حذف النموذج"):""}</article>`).join("")||"لم تُضف نماذج بعد"}</div>`;
}
function inbox62(t){
 const b=t.box,active=t.incoming==="pending",rejected=[t.incoming,t.outgoing].includes("no"),waiting=t.outgoing==="pending";
 $("#directForm").hidden=active||waiting||rejected;
 quickList=t.quick;
 return `<div class="row">${active?"طلب مراسلة "+socialBtn("permit-yes","قبول")+socialBtn("permit-no","رفض"):waiting?"أرسلت طلب مراسلة":rejected?"رُفض طلب المراسلة":t.gate?"تحتاج المراسلة إلى موافقة الطرف الآخر. رسالتك الأولى طلب للتواصل.":""}
 ${t.past?socialBtn("box-arch",b.arch?"استعادة":"أرشفة")+socialBtn("box-mute",b.mute?"إلغاء الكتم":"كتم العداد")+socialBtn("box-later",b.later?"إزالة علامة المتابعة":"تذكيري بالرد")+socialBtn("findDM","بحث في المحادثة")+socialBtn("stars",stars?"كل الرسائل":"المميزة"):""}
 ${!active&&!waiting&&!rejected?socialBtn("quick","ردودي الجاهزة")+(s.me.role==="worker"?socialBtn("bid","عرض سعر"):""):""}</div>
 ${dmFind?'<p>نتائج «'+esc(dmFind)+'» '+socialBtn("clearFind","مسح البحث")+'</p>':""}`;
}
function bubble62(x){
 return `${x.quote?'<blockquote>'+esc(x.quote.slice(0,100))+'</blockquote>':""}<p dir="auto">${esc(x.body||"سُحبت الرسالة")}</p>
 ${x.amount?`<b>${x.amount} دج · ${x.days} يوم · ${decision62[x.decision]}</b>${x.sender!==s.me.id&&x.decision==="pending"?socialBtn("bidAnswer-"+x.id+"-yes","قبول مبدئي")+socialBtn("bidAnswer-"+x.id+"-no","رفض"):""}`:""}
 ${x.body?`<div class="row">${socialBtn("quote-"+x.id,"رد")}${socialBtn("star-"+x.id,x.starred?"★":"☆")}${x.sender===s.me.id&&!x.amount&&Date.now()-x.created<600000?socialBtn("retract-"+x.id,"سحب"):""}</div>`:""}`;
}
function reminders62(){
 return s.jobs.filter(j=>j.alarm&&j.status!=="done"&&Date.parse(j.terms.due+"T23:59:59+01:00")-Date.now()<=j.alarm*86400000).map(j=>`<div class="kit">موعد التسليم · ${esc(j.terms.due)} ${btn("job-"+j.id,esc(j.terms.title))}</div>`).join("")
}
async function work62(j){
 const t=await api("workView",{job:j.id}),rows=t.rows,done=j.status==="done";
 const action=(r,k,label)=>socialBtn("workSet-"+r.id+"-"+k,label);
 const expenses=rows.filter(x=>x.kind==="expense");
 const history=[...rows.filter(r=>r.kind!=="expense"),...t.history.map(e=>({...e,author:e.uid,kind:"file",body:"تسليم ملف "+e.ext}))].sort((a,b)=>b.created-a.created);
 setHTML("#work62",`<h3>تنظيم المشروع</h3><div class="row">${done?socialBtn("rate",t.score?"تقييمي "+t.score+" / 5":"تقييم الشريك"):socialBtn("task","مهمة مشتركة")+socialBtn("scope","اقتراح ملحق")+socialBtn("alarm",t.remind?"تذكير · "+t.remind+" يوم":"تذكير بالتسليم")}</div>
 ${rows.filter(r=>["scope","task"].includes(r.kind)).map(r=>`<article>${r.kind==="task"?(r.decision==="yes"?"✓ أُنجزت":"مهمة"):"ملحق · "+decision62[r.decision]}<p>${esc(r.body)}</p>${done?"":r.kind==="task"?action(r,r.decision==="yes"?"pending":"yes",r.decision==="yes"?"إعادة فتح":"إنجاز"):r.decision==="pending"&&r.author!==s.me.id?action(r,"yes","موافقة")+action(r,"no","رفض"):""}</article>`).join("")}
 <h3>مصاريفي · ${expenses.reduce((a,b)=>a+b.amount,0)} دج</h3>${socialBtn("expense","إضافة مصروف خاص")}${expenses.map(r=>`<p>${esc(r.body)} · ${r.amount} دج ${action(r,"remove","حذف")}</p>`).join("")}
 <details><summary>سجل التعاون والتسليم</summary>${history.map(r=>`<p>${when(r.created)} · ${r.author===s.me.id?"أنت":esc(j.peer)} · ${r.kind==="event"?({yes:"موافقة أو إنجاز",no:"رفض",pending:"إعادة فتح"})[r.decision]:r.kind==="task"?"مهمة":r.kind==="scope"?"ملحق":""} ${esc(r.body)}</p>`).join("")||"لا توجد أحداث بعد"}</details>`);
}
async function more62(a,form,f,cmd,key,ref,id){
 const peer=peerSocial;
 if(cmd==="pro"){
  const x=await api("myPro"),i=x.info;
  info62("ملفي المهني",'<a href="/professional">تعديل بطاقة أعمالي</a>'+socialBtn("details","المهارات والتوافر والخصوصية")+socialBtn("sample","إضافة نموذج")+public62(x,true));portrait($("#portraitPublic"),x.card.picture);return
 }
 if(cmd==="details"){
  if(!form){
   const i=(await api("myPro")).info;
   return panel(a,"إعدادات الملف",'<p>البيانات التالية اختيارية وتظهر لأعضاء المجتمع.</p>'+input("skills","المهارات","text",i.skills||"","maxlength=180")+opt("langs","لغات التعامل",i.langs||"")+opt("available","متاح من",i.available||"","date")+tick("gate","اشترط موافقتي بعد أول رسالة من شخص جديد",i.gate),"حفظ")
  }
  await api("pro",{...f,gate:!!f.gate})
 }else if(cmd==="sample"){
  if(!form)return panel(a,"نموذج عمل",input("title","اسم العمل","text","","required maxlength=70")+area("story","التحدي ودورك والنتيجة","","required maxlength=600"),"إضافة");
  await api("sample",f)
 }else if(cmd==="removeSample"){await api("sample",{id})}
 else if(cmd==="criteria"){
  if(!form)return panel(a,"اكتشاف",opt("text","في النص أو الاسم",query.text)+
  '<label>التخصص<select name="field"><option value="">كل المجالات</option>'+s.fields.map(t=>'<option '+(t===query.field?"selected":"")+'>'+esc(t)+'</option>').join("")+'</select></label>'+
  opt("skill","مهارة",query.skill)+opt("language","لغة",query.language)+num("max","أقصى سعر أو ميزانية بالدينار",query.max)+tick("free","المتاحون اليوم",query.free)+tick("open","المنشورات المفتوحة فقط",query.open),"تطبيق");
  query=f;cursor=0
 }else if(cmd==="reset"){query={};cursor=0}
 else if(cmd==="draft"){
  const d=Object.fromEntries(new FormData(editor));await api("draft",{...d,price:Number(d.price)});note("حُفظت المسودة")
 }else if(["watch","bookmark","closePost","topic"].includes(cmd)){
  await api(cmd==="topic"?"watch":cmd,{id,field:cmd==="topic"?shown.find(x=>x.id===id)?.field:undefined})
 }else if(cmd==="archiveDM"){archiveDM=!archiveDM}
 else if(cmd==="box"){await api("box",{peer,kind:key});tabSocial="inbox";archiveDM=false}
 else if(cmd==="permit"){await api("permit",{peer,decision:key})}
 else if(cmd==="findDM"){
  if(!form)return panel(a,"بحث خاص",opt("text","نص الرسالة",dmFind),"بحث");
  dmFind=f.text;cursor=0
 }else if(cmd==="clearFind"){dmFind="";cursor=0}
 else if(cmd==="stars"){stars=!stars;cursor=0}
 else if(cmd==="quote"){
  answer=id;$("#reply62").textContent=id?"رد على "+shown.find(x=>x.id===id).body.slice(0,65):"";$("#directForm textarea").focus()
 }else if(["star","retract","bidAnswer"].includes(cmd)){
  await api(cmd,{peer,id,decision:ref})
 }else if(cmd==="quick"){
  if(!form)return panel(a,"ردودي الجاهزة",quickList.map((q,i)=>socialBtn("insert-"+i,esc(q.slice(0,48)))).join("")+area("body","رد لكل سطر، حتى عشرة أو عشرين مع التجربة",quickList.join("\n"),"maxlength=1800"),"حفظ")
  await api("quick",f)
 }else if(cmd==="insert"){$("#directForm textarea").value=quickList[id];modal.close();$("#directForm textarea").focus()}
 else if(cmd==="bid"){
  if(!form)return panel(a,"عرض سعر مبدئي",'<p>لا ينشئ اتفاقًا أو دفعة.</p>'+area("body","نطاق الخدمة")+num("amount","السعر")+num("days","المدة بالأيام حتى 365"),"إرسال العرض")
  await api("sendDirect",{peer,body:f.body,amount:Number(f.amount),days:Number(f.days),offer:true});cursor=0;stars=false;dmFind=""
 }else if(["task","scope","expense"].includes(cmd)){
  if(!form)return panel(a,cmd==="task"?"مهمة للفريق":cmd==="scope"?"ملحق بموافقة الطرفين":"مصروف خاص",area("body",cmd==="scope"?"وصف الإضافة دون تغيير السعر أو الأجل الأصلي":"الوصف","","required maxlength=400")+(cmd==="expense"?num("amount","القيمة بالدينار"):""),"حفظ");
  await api("workAdd",{job,kind:cmd,body:f.body,amount:Number(f.amount)})
 }else if(cmd==="workSet"){await api("workSet",{job,id,decision:ref})}
 else if(cmd==="alarm"||cmd==="rate"){
  if(!form)return panel(a,cmd==="alarm"?"تذكير في مساحة العمل عند فتحها":"تقييم الشريك بعد التسليم",'<label>'+(cmd==="alarm"?"عدد الأيام قبل الموعد · صفر للإلغاء":"من 5")+'<select name="value">'+(cmd==="alarm"?[1,3,7,0]:[5,4,3,2,1]).map(n=>'<option>'+n+'</option>').join("")+'</select></label>',"حفظ");
  await api(cmd,{job,days:Number(f.value),score:Number(f.value)})
 }
 modal.close()
}

function hub(){
 peerSocial=Number(new URLSearchParams(location.search).get('peer'))||0;
 tabSocial=peerSocial?"thread":"inbox";cursor=answer=0;dmFind="";stars=archiveDM=false;
 return `<section id="overview" class="communityPage">${navPages()}<div class="between"><h1>الرسائل</h1><span id="unread"></span></div><div id="socialBody"></div></section>`;
}
function contact(x){
 return `<div class="row">${x.role!==s.me.role?'<a class="dmLink" href="/messages?peer='+x.id+'">مراسلة</a>':""}${socialBtn("flag-"+x.id+"-card","تبليغ عن البطاقة")}${socialBtn("block-"+x.id,"حظر")}</div>`;
}
async function socialRender(){
 if(!$("#overview"))return;
 setHTML("#unread",s.unread?String(s.unread):"");
 const root=$("#socialBody");
 try{
 if(tabSocial==="inbox"){  const list=(await api("inbox")).filter(x=>!!x.arch===archiveDM);
  setHTML("#socialBody",socialBtn("archiveDM",archiveDM?"العودة للوارد":"المؤرشفة")+(list.map(x=>`<article class="post"><div class="between"><bdi>${esc(x.name)}</bdi><small>${x.request==="pending"?"طلب مراسلة · ":""}${x.later?"للرد لاحقًا · ":""}${x.mute?"مكتومة · ":""}${when(x.created)}</small></div><p dir="auto">${esc(x.body.slice(0,100))}</p>${socialBtn("talk-"+x.id,"فتح المحادثة"+(x.unread?" · "+x.unread+" جديدة":""),"primary")}</article>`).join("")||'<p class="blank">صندوقك فارغ. ابدأ مراسلة من بطاقة مهنية في مجتمع لقاء.</p>'));
 }else{
  const t=await api("thread",{peer:peerSocial,before:cursor,text:dmFind,stars}),{name,rows}=t;
  shown=rows;
  if(root.dataset.dm!==String(peerSocial)||!$("#directLog")){
   root.innerHTML=`<div class="post"><div class="between"><bdi>${esc(name)}</bdi>${socialBtn("inbox","رجوع للصندوق")}</div><div id="tools62"></div><div id="older"></div>
   <div id="callState"></div><div role="log" tabindex="0" aria-label="الرسائل المباشرة" id="directLog"></div>
   <form id="directForm" data-kind="soc-send"><label>سياق المشروع · اختياري<input name="context" maxlength="100" placeholder="مثلاً فيديو تعريفي"></label><div id="reply62"></div>${socialBtn("quote-0","بدون اقتباس")}${area("text","رسالة خاصة","","required maxlength=1390 rows=2")}${submit("إرسال")}</form>
   <div class="row" id="safety"></div></div>`;
   root.dataset.dm=String(peerSocial);root._old=null;
  }
  setHTML("#callState",callButtons(t));setHTML("#tools62",inbox62(t));setHTML("#older",(rows.length===50?socialBtn("older","رسائل أقدم"):"")+(cursor?socialBtn("latest","أحدث الرسائل"):""));
  setHTML("#safety",(rows.length?socialBtn("flag-"+peerSocial,"تبليغ"):"")+socialBtn("block-"+peerSocial,"حظر"));
  const log=$("#directLog"),end=log.scrollHeight-log.scrollTop-log.clientHeight<60||log.dataset.jump;
  setHTML("#directLog",rows.map(x=>`<div class="bubble ${x.sender===s.me.id?"out":""}" data-mid="${x.id}">${bubble62(x)}<small>${when(x.created)} ${x.sender===s.me.id?(x.seen?"· قُرئت":"· أُرسلت"):""}</small></div>`).join("")||"اكتب أول رسالة بينكما.");
  if(end)log.scrollTop=log.scrollHeight;delete log.dataset.jump;
  if(!document.hidden&&document.hasFocus()&&!modal.open){
   const rect=log.getBoundingClientRect();
   const ids=rows.filter(x=>{if(x.sender===s.me.id||x.seen)return false;const box=log.querySelector('[data-mid="'+x.id+'"]').getBoundingClientRect();return box.bottom>Math.max(0,rect.top)&&box.top<Math.min(innerHeight,rect.bottom)}).map(x=>x.id);
   if(ids.length)await api("seen",{peer:peerSocial,ids})
  }
 }
 }catch(e){if(e.status!==403)throw e;tabSocial="inbox";cursor=0;setHTML("#socialBody","التواصل غير متاح")}
}
async function socialAct(a,form,f){
 const [,cmd,key,ref]=a.split("-"),id=Number(key);
 if(cmd==="card"){  const x=await api("card",{peer:id});editor.dataset.kind="info";
  editor.innerHTML=`<div class="between"><h2 id="dialogTitle">${esc(x.name)}</h2>${btn("close","إغلاق")}</div><p>${x.role==="worker"?"مستقل":"صاحب مشروع"} · ${esc(x.field)}</p><p dir="auto">${esc(x.bio)}</p>${public62(x)}${contact(x)}`;modal.showModal();portrait($("#portraitPublic"),x.card.picture);return
 }else if(cmd==="flag"){
  if(!form)return panel(a,"إرسال بلاغ",area("reason","السبب دون معلومات شخصية","","required minlength=3 maxlength=500"),"إرسال البلاغ");
  await api("flag",{peer:id,card:ref==="card",reason:f.reason});modal.close();note("أُرسل البلاغ للمراجعة");return
 }else if(cmd==="block"){
  if(!confirm("حظر هذا الحساب وإيقاف المراسلة والمطابقة معه؟"))return;
  await api("socialBlock",{peer:id});modal.close();page="";return
 }else if(cmd==="send"){
  await api("sendDirect",{peer:peerSocial,body:(f.context?.trim()?"["+f.context.trim()+"] ":"")+f.text,parent:answer});answer=0;$("#reply62").textContent="";dmFind="";stars=false;form.reset();cursor=0;$("#directLog").dataset.jump="1";return
 }else if(cmd==="talk"){modal.close();history.replaceState(null,"","/messages?peer="+id);answer=0;dmFind="";stars=false;peerSocial=id;tabSocial="thread";cursor=0}
 else if(cmd==="more")cursor=shown.at(-1).id;
 else if(cmd==="older")cursor=shown[0].id;
 else if(cmd==="latest")cursor=0;
 else if(!["feed","filter","inbox"].includes(cmd))return more62(a,form,f,cmd,key,ref,id);
 else{history.replaceState(null,"","/messages");archiveDM=false;cursor=0;tabSocial=cmd==="inbox"?"inbox":"feed";if(cmd==="filter")filterSocial=key}
 $("#overview")?.scrollIntoView({block:"start"});
}

let pairTarget=null,teamsOpen=false,teamCache=null;
function searchPick(me){
 const p=pairTarget||me;
 return `<div class="pairpick"><label>دوري لهذا اللقاء<select id="pickRole"><option value="worker" ${p.role==="worker"?"selected":""}>أنا فريلانسر</option><option value="client" ${p.role==="client"?"selected":""}>نحتاج فريلانسر</option></select></label>
 <label>مجال اللقاء<select id="pickArea">${s.fields.map(x=>'<option '+(x===p.field?'selected':'')+'>'+esc(x)+'</option>').join('')}</select></label></div><label class="intent"><span id="intentLabel">${p.role==="worker"?"واش تقدّم بالضبط؟":"واش تحتاج بالضبط؟"}</span><textarea name="intent" maxlength="320" rows="2" placeholder="اختياري · للطرف المطابق فقط">${esc(s.ownIntent||p.intent||"")}</textarea></label>${s.brief.goal||s.brief.result?btn("useBrief","إدراج الموجز المحفوظ"):""}`;
}
document.addEventListener("change",e=>{if(e.target.id==="pickRole")$("#intentLabel").textContent=e.target.value==="worker"?"واش تقدّم بالضبط؟":"واش تحتاج بالضبط؟"});
const teamBtn=(k,t,c="")=>btn("team-"+k,t,c);
function teamShell(){
 return `<section id="groups"><div class="between"><h2>فرق العمل</h2>${teamBtn("view","طلباتي وفرقي")}</div><div class="row">${teamBtn("found","نحب نكوّن فريق عمل")}${teamBtn("join","نحب ننضم لفريق عمل")}</div><div id="teamBody"></div></section>`
}
async function paintTeams(){
 if(!teamsOpen||!$("#teamBody"))return;
 const data=teamCache=await api("teams"),u=s.me.id;
 const item=(x,actions,label)=>`<article><small>${label}</small><h3>${esc(x.title||x.name)} ${x.title&&x.name?"· "+esc(x.name):""}</h3><p dir="auto">${esc(x.brief)}</p><small>${esc(x.fields.join(" · "))}</small><div class="row">${actions}</div></article>`;
 const link=(m,o,v,t)=>teamBtn(m+"-"+o+"-"+v,t);
 let parts="";
 for(const [k,x] of [["found",data.mine],["join",data.self]])if(x)parts+=item({...x,name:k==="join"?"بطاقتي للانضمام":""},teamBtn(k,"تعديل وإعادة نشر")+(x.active?teamBtn("pause-"+k,"إيقاف الاقتراحات"):""),x.active?"مفتوح للاقتراحات":"متوقف");
 parts+=data.links.map(x=>{
  const mine=x.owner===u,member=x.status==="member",can=!member&&(mine?x.status==="apply":x.status==="invite");
  return item(x,(can?link("accept",x.owner,x.uid,"قبول"):"")+link("withdraw",x.owner,x.uid,member?(mine?"إنهاء العضوية":"مغادرة الفريق"):can?"رفض":"سحب") +socialBtn("block-"+(mine?x.uid:x.owner),"حظر"),member?(mine?"عضو بفريقي":"عضويتي"):can?(mine?"طلب انضمام":"دعوة للانضمام"):"بانتظار الرد")
 }).join("");
 parts+='<h3>اقتراحات حسب المجالات المشتركة</h3>';
 const cards=data.options.map(x=>item(x,link("apply",x.owner,u,"طلب الانضمام")+socialBtn("block-"+x.owner,"حظر"),"فريق")).join("")+data.seekers.map(x=>item(x,link("invite",u,x.uid,"دعوة إلى فريقي")+socialBtn("block-"+x.uid,"حظر"),"باحث عن فريق")).join("");
 setHTML("#teamBody",parts+(cards||"<p>لا اقتراحات حاليًا. انشر احتياج فريقك أو بطاقة الانضمام لتظهر النتائج المتوافقة.</p>")+teamBtn("hide","طي القائمة"));
}
async function teamAct(a,form,f){
 const [,k,o,v]=a.split("-");
 if(k==="hide"){teamsOpen=false;setHTML("#teamBody","");return}
 if(k==="found"||k==="join"){
  if(!form){
   const d=await api("teams"),x=(k==="found"?d.mine:d.self)||{};
   return panel(a,k==="found"?"تكوين فريق":"البحث عن فريق",
   '<p>تظهر بطاقتك للأعضاء المتوافقين. تعديلها يلغي الدعوات والطلبات المعلّقة المرتبطة بها ويحافظ على العضويات.</p>'+
   (k==="found"?input("title","اسم الفريق","text",x.title||"","required minlength=2 maxlength=70"):"")+area("brief",k==="found"?"ما الذي تحتاجه؟":"ما الذي تقدّمه؟",x.brief||"","required minlength=3 maxlength=400")+
   '<fieldset class="areaChoices"><legend>اختر التخصصات</legend>'+teamBtn("all","تحديد الكل")+teamBtn("none","إلغاء الكل")+s.fields.map((t,i)=>'<label><input type="checkbox" name="area" value="'+i+'" '+((x.fields||[s.me.field]).includes(t)?"checked":"")+'>'+esc(t)+'</label>').join("")+'</fieldset>',"حفظ وعرض الاقتراحات");
  }
  await api("teamSave",{mode:k,active:true,title:f.title,brief:f.brief,fields:new FormData(form).getAll("area").map(i=>s.fields[+i])});modal.close()
 }else if(k==="all"||k==="none"){editor.querySelectorAll('[name=area]').forEach(x=>x.checked=k==="all");return}
 else if(k==="pause"){if(!confirm("إيقاف الاقتراحات وسحب الطلبات المعلّقة؟"))return;await api("teamSave",{mode:o,active:false})}
 else if(k!=="view"){
  if(k==="withdraw"&&!confirm("تأكيد إنهاء الطلب أو العضوية؟"))return;
  await api("teamMove",{owner:+o,uid:+v,move:k})
 }
 teamsOpen=true;await paintTeams();$("#groups").scrollIntoView({block:"start"})
}

const modeLabel={"":"غير محدد",remote:"عن بُعد",onsite:"حضوري",both:"حضوري وعن بُعد"};
const pick=(key,title,choices,current)=>`<label>${title}<select name="${key}">${Object.entries(choices).map(([v,t])=>`<option value="${esc(v)}" ${v===current?"selected":""}>${esc(t)}</option>`).join("")}</select></label>`;
function portrait(el,raw){
 if(!el||!raw)return;
 const c=document.createElement("canvas");c.width=c.height=96;c.setAttribute("aria-hidden","true");
 const g=c.getContext('2d'),im=g.createImageData(96,96),rgb=atob(raw);
 for(let i=0;i<9216;i++){
  for(let k=0;k<3;k++)im.data[4*i+k]=rgb.charCodeAt(3*i+k);
  im.data[i*4+3]=255;
 }
 g.putImageData(im,0,0);el.replaceChildren(c)
}
async function photoFile(file){
 if(file.size>4*1024*1024||!["image/jpeg","image/png"].includes(file.type))throw Error("اختر JPEG أو PNG حتى 4 ميغابايت");
 const a=new Uint8Array(await file.slice(0,8).arrayBuffer());
 if(!(a[0]===255&&a[1]===216&&a[2]===255)&&!(a[0]===137&&a[1]===80&&a[2]===78&&a[3]===71))throw Error("صيغة غير صالحة");
 const src=await createImageBitmap(file);
 try{
  if(src.width*src.height>20000000)throw Error("الصورة كبيرة جدًا");
  const c=document.createElement("canvas");c.width=c.height=96;
  const g=c.getContext("2d"),size=Math.min(src.width,src.height);
  g.fillStyle="white";g.fillRect(0,0,96,96);g.drawImage(src,(src.width-size)/2,(src.height-size)/2,size,size,0,0,96,96);
  const data=g.getImageData(0,0,96,96).data;
  let raw="";for(let i=0;i<data.length;i+=4)raw+=String.fromCharCode(data[i],data[i+1],data[i+2]);
  return btoa(raw)
 }finally{src.close()}
}
function cardLine(card={}){
 const cost=card.price?`${esc(card.price)} ${esc(card.currency)} / ${card.unit==="hour"?"ساعة":"مشروع"}`:"";
 return `${card.extra?'<a target="_blank" rel="noopener noreferrer" href="'+esc(card.extra)+'">رابط إضافي ↗</a>':""}<p>${[modeLabel[card.mode]&&card.mode?modeLabel[card.mode]:"",esc(card.region),cost].filter(Boolean).join(" · ")}</p>${card.portfolio?`<a href="${esc(card.portfolio)}" target="_blank" rel="noopener noreferrer nofollow">معرض الأعمال ↗ · ${esc(new URL(card.portfolio).hostname)}</a>`:""}`
}
async function editProfessional(me){
 const x=await api("myPro"),c=x.card,i=x.info;
 main.innerHTML=`<section class="profileEditor"><div class="between"><h1>بطاقة أعمالي</h1><a href="/orbit-social">${location.search.includes('first')?"تخطي الآن":"العودة لمساحة العمل"}</a></div>
 <p>يمكنك تعديل هذه البطاقة في أي وقت. أنت تختار ظهور البطاقة في المجتمع. تجنّب إدراج عنوان دقيق أو بيانات اتصال.</p>
 <form id="professional">
 ${tick("listed","نشر بطاقة أعمالي للأعضاء في دليل مجتمع لقاء",c.listed)}<small>غير مفعّل افتراضيًا. النشر يظهر اسم العرض والتخصص والدور والتفاصيل المهنية للأعضاء. لا يظهر اسم الدخول.</small><div class="photoEditor"><div class="initial" id="avatar">${esc([...me.name][0])}</div><div>
 <label>صورة اختيارية · PNG أو JPEG حتى 4 ميغابايت<input id="photoInput" type="file" accept="image/png,image/jpeg"></label>
 <small>تُقصّ الصورة من الوسط. عند تركها فارغة يظهر الحرف الأول من اسمك.</small>
 ${tick("shared","عرض الصورة في الملف المهني للمجتمع",c.shared)}
 ${c.picture?tick("removePhoto","حذف صورتي",false):""}</div></div>
 <p>دور الحساب · ${roleText(me)}. تقدر تغيّر دورك لكل لقاء من مساحة العمل.</p>
 ${profile(me)}
 ${input("skills","المهارات","text",i.skills||"","maxlength=180")}
 <div class="pair">${pick("mode","طبيعة العمل",modeLabel,c.mode)}${input("region","الولاية أو المدينة فقط","text",c.region||"",'maxlength=48 autocomplete=off')}</div>
 <div class="pair">${opt("langs","اللغات",i.langs)}${opt("available","متاح من",i.available||"","date")}</div>
 <div class="rates">${input("price","سعر اختياري","number",c.price??"","min=0.01 step=0.01 max=999999999")}${pick("currency","العملة",Object.fromEntries(["DZD","USD","EUR","TND","MAD","SAR","AED"].map(x=>[x,x])),c.currency)}${pick("unit","التسعير",{project:"للمشروع",hour:"للساعة"},c.unit)}</div>
 ${input("portfolio","رابط أعمال اختياري","url",c.portfolio||"",'dir="ltr" maxlength="450" placeholder="https://…"')}
 ${tick("gate","طلب موافقتي بعد أول رسالة من شخص جديد",i.gate)}
 ${s.grants.link?input("extra","رابط أعمال إضافي","url",c.extra||"","maxlength=450"):""}<small>إظهار النبذة يخضع لإعدادات الخصوصية. ${s.hide?"النبذة مخفية حاليًا.":""}</small>
 <div class="row">${submit("حفظ ومتابعة")}<a href="/orbit-social">العودة دون حفظ</a></div></form><div class="row">${socialBtn("pro","معرض أعمالي وإدارته")}</div></section>`;
 portrait($("#avatar"),c.picture);
 $("#photoInput").onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{portrait($("#avatar"),await photoFile(file));const removal=$("[name=removePhoto]");if(removal)removal.checked=false}
  catch(err){e.target.value="";note(err.message)}
 }
}
async function communityPreview(){
 setHTML("#quickSocial","الرسائل"+(s.unread?" · "+s.unread+" جديدة":""));await directoryPaint(true);
}
function dashboardMovie(){
 const el=$("#launch8"),clip=el.querySelector("video");
 const motion=e=>{
  if(!clip||document.body.classList.contains("still"))return;
  el.dataset.view=e.target.id==="pickRole"?"role":e.target.id==="pickArea"?"area":"idle";
  clip.playbackRate=el.dataset.view==="idle"?1:1.18
 };
 el.addEventListener("focusin",motion);el.addEventListener("change",motion);
 el.addEventListener("focusout",()=>{el.dataset.view="idle";clip.playbackRate=1});
 const obs=new IntersectionObserver(entries=>{if(!clip?.isConnected){obs.disconnect();return}if(!entries[0].isIntersecting)clip.pause();else if(clip.src&&!document.hidden&&!document.body.classList.contains("still"))clip.play().catch(()=>{})});
 if(clip)obs.observe(el)
}

function home(me) {
  main.innerHTML=`<div class="studio8 workspaceDesk">
    <aside class="rail" aria-label="التنقل في مساحة العمل">
      <div class="railMark"><i aria-hidden="true"></i> لقاء DZ</div>
      <div class="deskIdentity"><div class="initial">${esc([...me.name][0])}</div><div><bdi>${esc(me.name)}</bdi>${identity(me)}</div></div>
      ${btn("profile",icon("edit")+" تعديل التخصص","plain")}
      <div class="jumpers"><a href="#launch8">لقاء جديد</a><a href="/community">مجتمع لقاء</a><a href="/messages" id="quickSocial">الرسائل</a><a href="#jobs">مشاريعي</a><a href="/professional">بطاقة أعمالي</a><a href="/account">الحساب والخصوصية</a></div>
    </aside>
    <div class="workbench">
      <header class="deskTitle"><div><span>لوحة المتابعة</span><h1>مساحة العمل</h1></div><a href="/professional">إدارة بطاقة أعمالي</a></header>
      <nav class="deskFast" aria-label="اختصارات"><a href="#launch8">${icon("search")}<span><b>لقاء جديد</b><small>اختار مجال وابدأ البحث</small></span></a><a href="/messages">${icon("phone")}<span><b>الرسائل</b><small>كمّل محادثاتك</small></span></a><a href="#jobs">${icon("edit")}<span><b>مشاريعي</b><small>راجع الاتفاقات والتسليم</small></span></a></nav>
      <section id="launch8" class="desk"><div class="launchForm"><span class="deskKicker">مطابقة فورية</span><h2>مع شكون تحب تخدم؟</h2><p>تقدر تبدّل الدور والتخصص لهذا البحث بلا ما تغيّر حسابك.</p>${searchPick(me)}
        <div class="launchActions">${btn("search",icon("search")+" ابدأ البحث","primary")}<a href="/community">ولا تصفّح بطاقات العمل</a></div>
        <details class="callPrivacy"><summary>خصوصية المكالمة</summary><p>الكاميرا والميكروفون مغلقان عند الدخول. الاتصال المباشر قد يكشف عنوان شبكتك للطرف الآخر.</p></details></div>
        <div class="launchVisual">${art}</div>
      </section>
      <div id="alerts62"></div>${shortcuts(me)}
      <section class="communityGate"><div class="between"><div><span class="deskKicker">دليل حسب التخصص</span><h2>مجتمع لقاء</h2></div><a href="/community">تصفّح البطاقات</a></div><div id="recentPost"></div><a href="/messages">صندوق الرسائل</a></section>
      ${teamShell()}
      <section class="workProjects"><h2>مشاريعي</h2><div class="kit"><label>بحث في المشاريع<input id="jobQ" type="search" placeholder="العنوان أو الوصف أو الشريك"></label><label>عرض<select id="jobMode"><option value="">غير المؤرشفة</option>${Object.entries(status).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join("")}<option value="archive">الأرشيف</option></select></label><small id="jobCount"></small></div><section id="jobs"></section></section>
      <section id="folio"><div class="between"><h2>بطاقة أعمالي</h2><a href="/professional">تعديل البطاقة</a></div><div id="cardDetails"></div>${perks(me)}</section>
    </div></div>`;
}
function waitingView(me, waiting) {
  nav.innerHTML = "";
  main.innerHTML = `<section class="desk waiting"><div>${identity(me)}
  <h1>${waiting ? "نبحثولك على " + partner(me) + "…" : "ما لقيناش " + partner(me) + " متاح حاليًا"}</h1>
  <p><bdi>${esc(me.name)}</bdi>، ${waiting ? "راح تدخل للغرفة تلقائيًا كي نلقاو شخص في نفس التخصص." : "انتهى وقت البحث في تخصص " + esc(me.field) + ". تقدر تعاود البحث أو تغيّر التخصص من حسابك."}</p>
  ${waiting ? '<div class="between"><label for="count">الوقت المتبقي</label><b id="remaining" dir="ltr" role="timer"></b></div><progress id="count" max="120"></progress>' : ""}
  ${searchPick(me)}<div class="row">${waiting ? btn("search","تحديث البحث","primary")+btn("leave", icon("close") + " إلغاء البحث") : btn("search", "عاود البحث", "primary") + btn("home", "رجوع")}</div></div>${art}</section>`;
}
function screen(id, name) {
  return `<div class="screen"><b aria-hidden="true">${esc([...name][0])}</b><video autoplay playsinline ${id === "local" ? "muted" : ""} id="${id}" aria-label="${esc(name)}"></video><span>${esc(name)}</span></div>`;
}
function roomView(me, r) {
  nav.innerHTML = btn("leave", icon("phone") + " إنهاء اللقاء", "danger");
  main.innerHTML = `<div class="between"><h1 class="peer"><bdi>${esc(r.peer.name)}</bdi> <span class="tag">${esc(me.field)}</span></h1><span id="connection" role="status">جاري الربط</span></div>
  <div id="peer-card">${spotlightCard(r.peer,r.peerPerk)}</div>
  ${art}<div class="stage">${screen("remote", r.peer.name)}${screen("local", "أنت")}
  </div>
  <div class="controls between"><div class="row">${btn("mic", icon("mic") + onMic)}${btn("cam", icon("camera") + onCamera)}${btn("play", icon("sound") + " سماع الصوت")}</div>
  <div class="row">${r.direct?"":btn("skip", "التالي" + icon("arrow"), "primary")}${btn("block", "حظر", "warning")}${btn("report", "بلاغ", "warning")}</div></div>
  <div id="device" role="status"></div><section class="card roomChat"><h2>دردشة المكالمة</h2><small>خاصة بالطرفين · آخر 50 رسالة حتى نهاية المكالمة</small><div id="liveText" role="log"></div><form id="roomText">${input("line","رسالتك","text","","required maxlength=950 autocomplete=off")}${submit("إرسال")}</form></section><section class="card" id="deal"></section>`;
  for (const id of ["mic", "cam"])
    $(`[data-action=${id}]`).setAttribute("aria-pressed", "false");
  scene("matched", 0, me.role);
}
function projectView(j) {
  after = 0;
  delivery = null;
  main.innerHTML = `${btn("home", icon("back") + " مشاريعي", "plain")}<div class="project">
  <section class="card">${art}<span class="tag">${status[j.status]}</span>${terms(j.terms)}<p>مع ${esc(j.peer)} · اتفاق رقم ${j.terms.version}</p><div id="actions"></div>${plan(j)}<section id="work62"></section><div class="row">${btn("memo","ملاحظتي الخاصة")}${btn("calendar","موعد التسليم للتقويم")}</div></section>
  <section class="card conversation"><h2>محادثة المشروع</h2><small id="peerBio"></small><label>البحث في الرسائل المحمّلة<input type="search" id="msgQ"></label><small id="msgCount"></small><div id="history" role="log" tabindex="0" aria-label="رسائل المشروع"></div>
  ${j.status === "done" ? "<p>أُغلق المشروع. المحادثة للقراءة فقط.</p>" : `<form id="chat">${input("msg", "رسالتك", "text", "", 'required maxlength="1500" autocomplete="off"')}${submit("إرسال")}</form>`}</section></div>`;
}
function setHTML(sel, html) {
  const el = $(sel);
  if (el._old !== html) {
    el.innerHTML = html;
    el._old = html;
  }
}
async function render() {
  const { me, room: r, waiting, jobs } = s,
    j = jobs?.find((x) => x.id === job);
  const target = !me
    ? entry
    : r
      ? r.id
      : waiting
        ? "wait"
        : looking
          ? "empty"
          : j
            ? j.id + j.status
            : location.pathname==="/account"?"account":location.pathname==="/messages"?"messages":location.pathname==="/community"?"community":location.pathname==="/professional"?"professional":"home";
  if (page !== target) {
    const first = !page;
    page = target;
    modal.close();
    stop();
    nav.innerHTML = me
      ? btn("profile", icon("user") + esc(me.name), "profile") +
        btn("logout", icon("logout") + " خروج", "plain")
      : "";
    document.body.dataset.page = me
      ? r
        ? "room"
        : waiting
          ? "wait"
          : j
            ? "job"
            : ["messages","account","community","professional"].includes(target)?target:"home"
      : entry;
    if (!me) {
      looking = false;
      job = "";
      if (entry === "welcome") welcome();
      else auth();
    } else if (r) {
      looking = false;
      roomView(me, r);
    } else if (waiting || looking) {
      looking = true;
      waitingView(me, waiting);
    } else if (j) projectView(j);
    else if(target==="community"){directoryOffset=0;main.innerHTML=directoryShell(me)}
    else if(target==="account")main.innerHTML=accountPanel(me);
    else if(target==="messages")main.innerHTML=hub();
    else if(target==="professional"){await editProfessional(me)}
    else home(me);
    if (!r) scene(waiting ? "search" : j ? "projects" : target, s.remaining, me?.role);
    if(target==="home"){
      dashboardMovie();if(location.hash==="#folio")$("#folio").scrollIntoView();
      const x=await api("myPro");portrait($(".rail .initial"),x.card.picture);
      setHTML("#cardDetails",cardLine(x.card)+'<p>'+esc(x.info.skills)+'</p>')
    }
    if (!first || me) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
    if(target==="home"&&location.hash==="#folio")$("#folio").scrollIntoView();
    if (r) await connect(r);
  }
  if(r)drawRoomLines(r);
  if(r) setHTML("#peer-card",spotlightCard(r.peer,r.peerPerk)+briefView(r.peerBrief));
  if (waiting) {
    const sec = s.remaining;
    $("#remaining").textContent =
      String(Math.floor(sec / 60)).padStart(2, "0") +
      ":" +
      String(sec % 60).padStart(2, "0");
    $("#count").value = sec;
    scene("search", sec, me.role);
  }
  if (!me || waiting || looking) return;
  if (r) {
    setHTML(
      "#deal",
      r.locked
        ? `<h2>تم حفظ المشروع في حسابكما</h2><p>فتح المشروع ينهي المكالمة.</p>${btn("open", "فتح المشروع", "primary")}`
        : `<h2>اتفاق المشروع</h2>${r.terms ? terms(r.terms) + `<p>النسخة ${r.version} · ${r.accepted.length} من 2 وافقوا</p>` : "<p>سجّلوا الخدمة والسعر والأجل. يُحفظ المشروع بعد موافقة الطرفين.</p>"}
      <div class="row">${btn("terms", r.terms ? "تعديل الشروط" : "تمّ التفاهم", r.terms ? "" : "primary")}${r.terms && !r.accepted.includes(me.id) ? btn("agree", "نوافق على النسخة " + r.version, "primary") : ""}</div>`,
    );
    if (pc)
      for (const m of r.signals) {
        try {
          await receive(m);
        } catch {
          rtcState("failed");
        }
        seq = m.seq;
      }
    if (pc && me.role === "worker") {
      await recoverPath(pc);
      if (
        attempts >= 3 &&
        pc.connectionState !== "connected" &&
        performance.now() >= retryAt
      ) {
        rtcState("failed");
      }
    }
    return;
  }
  if(target==="community"){await directoryPaint();return}
  if(target==="messages"){await socialRender();return}
  if(target==="account")return;
  if(target==="professional")return;
  if (!j) {
    const expired=$(".extras .spot.lit") && (!s.promos.spotlight||s.perk.until<=Date.now());
    if(expired){
      const wrap=document.createElement("div");wrap.innerHTML=perks(me);
      $(".extras").replaceWith(wrap.firstElementChild);
    }
    setHTML(
      "#jobs",
      `<h2>${icon("folder")} مشاريعي (${jobs.length})</h2>` +
        (jobs.slice().sort((a,b)=>Number(b.pin)-Number(a.pin))
          .map(
            (x) =>
              `<section data-id="${x.id}" class="card between"><div><span class="tag">${status[x.status]}</span><h3>${esc(x.terms.title)}</h3>${esc(x.peer)} · ${x.terms.price} ${esc(x.terms.currency||"DZD")}</div>${btn("pin-"+x.id,x.pin?"إلغاء التثبيت":"تثبيت")}${btn("archive-"+x.id,x.archive?"استعادة":"أرشفة")}${btn("job-" + x.id, "فتح المشروع " + icon("arrow"))}</section>`,
          )
          .join("") ||
          "<p class='empty'>كي توافقوا بجوج على نفس الشروط تلقى مشروعك هنا.</p>"),
    );
    refine();setHTML("#alerts62",reminders62());await communityPreview();await paintTeams();return;
  }
  setHTML("#peerBio",esc(j.peerBio||"لا توجد نبذة مشتركة"));await work62(j);
  let events = await api("events", { job, after }),
    history = $("#history");
  const bottom =
    history.scrollHeight - history.scrollTop - history.clientHeight < 50;
  for (let e of events) {
    after = e.id;
    if (e.ext) delivery = e.id;
    history.insertAdjacentHTML(
      "beforeend",
      `<div class="message ${e.uid === me.id ? "mine" : ""}"><small>${e.uid === me.id ? "أنت" : esc(j.peer)} · <bdi>${new Date(e.created).toLocaleString("ar-DZ", { dateStyle: "short", timeStyle: "short" })}</bdi></small><div>${esc(e.msg)}</div>${e.ext ? btn("file-" + e.id, icon("download") + "تحميل " + e.ext) : ""}</div>`,
    );
  }
  refine();if (events.length && (bottom || events.at(-1).uid === me.id))
    history.scrollTop = history.scrollHeight;
  setHTML(
    "#actions",
    j.worker === me.id && ["active", "revision"].includes(j.status)
      ? '<form id="deliver"><label>ملف التسليم · حتى 10 ميغابايت<input type="file" required name="file" accept=".jpg,.jpeg,.png,.pdf,.txt,.mp4"></label><small dir="ltr">JPG · PNG · PDF · TXT · MP4</small>' +
          submit("تسليم الملف") +
          "</form>"
      : j.client === me.id &&
          j.status === "review" &&
          delivery &&
          events.length < 100
        ? btn("accept", "قبول التسليم", "primary") + btn("revise", "طلب تعديل")
        : j.status === "review" && j.worker === me.id
          ? "<p>الملف عند الزبون للمراجعة.</p>"
          : "",
  );
}
let connectionTimer,
  retryAt = 0,
  attempts = 0,
  mediaGeneration = 0;
// Some browsers restrict ICE candidates until a device permission changes.
// Only the original offerer may restart ICE. This runs inside serialized polls,
// after the last remote signal, without opening devices or creating a new room.
async function recoverPath(c) {
  if (
    c.connectionState === "connected" ||
    c.connectionState === "closed" ||
    c.signalingState !== "stable" ||
    !c.remoteDescription ||
    performance.now() < retryAt ||
    attempts >= 3
  )
    return;
  if (c.connectionState === "connecting" && c.iceConnectionState === "checking")
    return;
  attempts++;
  retryAt = performance.now() + [0, 9500, 18000, 30000][attempts];
  if (c.connectionState !== "connected")
    $("#connection").textContent = "نعيد محاولة الربط…";
  // Recreate only the transport. Chromium can keep an empty interface
  // list on the original connection even after the device grant changed.
  try {
    await setup(s.room, true);
  } catch {
    rtcState("failed");
  }
}

function stop() {
  clearTimeout(connectionTimer);
  candidates = [];
  pc?.close();
  local?.getTracks().forEach((t) => t.stop());
  pc = local = remote = null;
  activeRoom = "";
  seq = 0;
}

function rtcState(state) {
  const el = $("#connection");
  if (!el) return;
  if (["connected", "failed", "unsupported"].includes(state))
    clearTimeout(connectionTimer);
  el.dataset.state = state;
  el.textContent =
    {
      connected: "متصل",
      failed: "تعذّر الاتصال، أنهِ اللقاء وعاود البحث",
      disconnected: "انقطع الاتصال",
      unsupported: "الاتصال غير مدعوم في هذا المتصفح",
    }[state] || "جاري الربط";
}
async function connect(r) {
  activeRoom = r.id;
  try {
    await setup(r);
  } catch {
    if (pc) pc.close();
    pc = null;
    rtcState(window.RTCPeerConnection ? "failed" : "unsupported");
    for (const id of ["mic", "cam", "play"])
      $(`[data-action=${id}]`).disabled = true;
  }
}
async function setup(r, retry = false) {
  if (retry) {
    const previous = pc;
    pc = null;
    previous?.close();
    candidates = [];
    clearTimeout(connectionTimer);
  }
  let c = (pc = new RTCPeerConnection({
    iceServers: r.ice,
    iceTransportPolicy: r.ice.length ? "relay" : "all",
  }));
  if (!retry) {
    retryAt = performance.now() + 5500;
    attempts = 0;
  }
  connectionTimer = setTimeout(() => {
    if (c === pc && ["new", "connecting"].includes(c.connectionState)) {
      $("#connection").textContent =
        "الربط ما زال جاريًا. إذا طال الانتظار، تأكّد من الشبكة وعاود البحث.";
    }
  }, 15000);
  if (!retry) local = new MediaStream();
  remote = new MediaStream();
  $("#local").srcObject = local;
  $("#remote").srcObject = remote;
  c.ontrack = (e) => {
    if (c !== pc) return;
    remote.addTrack(e.track);
    if (e.track.kind === "video") {
      const video = $("#remote");
      e.track.onmute = () => video.classList.add("paused");
      e.track.onunmute = () => video.classList.remove("paused");
    }
    $("#remote")
      .play()
      .catch(() => {
        if (c === pc)
          $("#device").textContent =
            "اضغط سماع الصوت لتشغيل وسائط الطرف الآخر.";
      });
  };
  c.onconnectionstatechange = () => {
    if (c !== pc) return;
    if (c.connectionState === "connected") {
      attempts = 0;
      retryAt = Infinity;
    } else if (
      c.connectionState === "disconnected" ||
      c.connectionState === "failed"
    ) {
      retryAt = performance.now() + 5000;
    }
    rtcState(c.connectionState);
  };
  // Keep trickled candidates behind their own description even on a
  // second offer, when an older remoteDescription could still be present.
  const pending = [];
  let sent = false;
  function trickle(candidate) {
    if (pc !== c) return;
    signal("candidate", candidate).catch((e) => {
      if (c === pc && e.status !== 409) note("تعذر إرسال بيانات الاتصال");
    });
  }
  c.onicecandidate = ({ candidate }) => {
    if (candidate && c === pc) {
      if (sent) trickle(candidate);
      else pending.push(candidate);
    }
  };
  c.publish = async (description) => {
    await c.setLocalDescription(description);
    if (c !== pc) return;
    await signal(description.type, c.localDescription);
    sent = true;
    pending.splice(0).forEach(trickle);
  };
  // Only the offerer creates transceivers. The answerer binds the two
  // negotiated receivers to their corresponding senders in receive().
  if (s.me.role === "worker") {
    for (const kind of ["audio", "video"])
      c.addTransceiver(kind, { direction: "sendrecv" });
    if (retry) await restoreTracks(c);
    await c.publish(await c.createOffer());
  } else if (!retry) {
    for (const id of ["mic", "cam"]) $(`[data-action=${id}]`).disabled = true;
  }
}
async function restoreTracks(c) {
  for (const track of local.getTracks()) {
    if (c !== pc || track.readyState !== "live") continue;
    const t = c
      .getTransceivers()
      .find((t) => t.receiver.track.kind === track.kind);
    if (t) await t.sender.replaceTrack(track);
  }
}
const signal = (kind, value) =>
  api("signal", { room: activeRoom, kind, value: JSON.stringify(value) });
let candidates = [];
async function receive(m) {
  let value = JSON.parse(m.value);
  if (m.kind === "candidate") {
    if (!pc.remoteDescription) candidates.push(value);
    else await pc.addIceCandidate(value);
    return;
  }
  const answered = !!pc.localDescription;
  if (answered && m.kind === "offer") await setup(s.room, true);
  await pc.setRemoteDescription(value);
  for (let x of candidates) await pc.addIceCandidate(x);
  candidates = [];
  if (m.kind === "offer") {
    for (const t of pc.getTransceivers()) t.direction = "sendrecv";
    if (answered) await restoreTracks(pc);
    await pc.publish(await pc.createAnswer());
    if (!answered)
      for (const id of ["mic", "cam"])
        $(`[data-action=${id}]`).disabled = false;
  }
}

function mediaButton(button, on) {
  const video = button.dataset.action === "cam";
  button.setAttribute("aria-pressed", String(on));
  if (video && button.isConnected) $("#local").classList.toggle("paused", !on);
  button.innerHTML =
    icon(video ? "camera" : "mic") +
    (on
      ? video
        ? "إطفاء الكاميرا"
        : "إطفاء الميكرو"
      : video
        ? onCamera
        : onMic);
}
// A slow permission prompt must not pause polling or trap the user in a room.
async function media(button) {
  let c = pc;
  const generation = mediaGeneration,
    a = button.dataset.action,
    k = a === "cam" ? "video" : "audio";
  if (!c || button.disabled) return;
  let sender = c
    .getTransceivers()
    .find((t) => t.receiver.track.kind === k)?.sender;
  if (!sender) return;
  const device = $("#device"),
    label = a === "cam" ? "الكاميرا" : "الميكرو";
  let track = sender.track;
  button.disabled = true;
  device.textContent = "";
  try {
    if (track) {
      track.stop();
      local.removeTrack(track);
      await sender.replaceTrack(null);
      mediaButton(button, false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      device.textContent =
        "لتشغيل " +
        label +
        " افتح اللقاء على localhost أو عبر HTTPS في متصفح يدعم المكالمات.";
      return;
    }
    device.textContent = "في انتظار إذن " + label + "…";
    const stream = await navigator.mediaDevices.getUserMedia({ [k]: true });
    track = stream.getTracks()[0];
    // An ICE retry can replace the transport while the permission prompt
    // is open. A new room, however, must never inherit that permission.
    if (
      button.isConnected &&
      pc &&
      c !== pc &&
      generation === mediaGeneration
    ) {
      c = pc;
      sender = c
        .getTransceivers()
        .find((t) => t.receiver.track.kind === k)?.sender;
    }
    if (
      !sender ||
      !button.isConnected ||
      pc !== c ||
      generation !== mediaGeneration
    ) {
      track.stop();
      return;
    }
    await sender.replaceTrack(track);
    if (pc !== c || generation !== mediaGeneration) {
      track.stop();
      return;
    }
    local.addTrack(track);
    if (c.connectionState === "new" || c.connectionState === "failed") {
      retryAt = Math.min(retryAt, performance.now() + 1200);
    }
    track.onended = () => {
      const liveSender = pc?.getSenders().find((s) => s.track === track);
      if (!liveSender || !button.isConnected) return;
      local.removeTrack(track);
      liveSender.replaceTrack(null).catch(() => {});
      mediaButton(button, false);
      device.textContent = "توقّف جهاز " + label + ". تقدر تعاود تشغيله.";
    };
    mediaButton(button, true);
    device.textContent = "";
  } catch (e) {
    track?.stop();
    if (!button.isConnected || generation !== mediaGeneration) return;
    mediaButton(button, false);
    device.textContent =
      e.name === "NotAllowedError"
        ? "لم يُمنح إذن " +
          label +
          ". اسمح به من إعدادات الموقع وعاود المحاولة."
        : e.name === "NotFoundError"
          ? "ما لقيناش جهاز " + label + ". تأكّد من توصيله."
          : "تعذّر تشغيل " +
            label +
            ". تحقّق من الجهاز وأغلق التطبيقات التي تستخدمه.";
  } finally {
    button.disabled = false;
  }
}
function releaseMedia() {
  if (!local) return;
  mediaGeneration++;
  $("#device").textContent = "";
  for (const track of local.getTracks()) {
    track.stop();
    local.removeTrack(track);
    const sender = pc?.getSenders().find((s) => s.track === track);
    sender?.replaceTrack(null).catch(() => {});
    mediaButton(
      $(track.kind === "video" ? "[data-action=cam]" : "[data-action=mic]"),
      false,
    );
  }
}
async function act(a, form) {
  let r = s.room,
    body = { room: r?.id, version: r?.version, job, delivery },
    f = form ? Object.fromEntries(new FormData(form)) : {};
  if(a==="directoryForm"||a==="dirNext"||a==="dirPrev"){directoryOffset=a==="dirNext"?directoryOffset+8:a==="dirPrev"?Math.max(0,directoryOffset-8):0;return}
  if(a==="freeBoost"){await api("freeBoost");page="";return}
  if(a.startsWith("try-")){await api("trial",{mode:"demo",kind:a.slice(4)});page="";return}
  if(a==="callPrivacy"){await api(a,{enabled:!s.calls});page="";return}
  if(["callAccept","callCancel","callReject","callStart"].includes(a)){await api(a,{peer:peerSocial,id:s.ring?.id});return}
  if(a==="roomText"){await api("roomText",{room:r.id,msg:f.line});form.reset();return}
  if(a==="professional"){
   const file=$("#photoInput").files[0];
   const picture=f.removePhoto?"":file?await photoFile(file):undefined;
   await api("professional",{...f,listed:!!f.listed,gate:!!f.gate,shared:!!f.shared,picture});
   location.replace("/orbit-social#folio");return
  }
  if(a.startsWith("team-"))return teamAct(a,form,f);
  if(a==="search"){
   body.role=$("#pickRole").value;body.field=$("#pickArea").value;body.replace=!!s.waiting;
   body.intent=$("[name=intent]").value;pairTarget={role:body.role,field:body.field,intent:body.intent}
  }
  if(a==="useBrief"){$("[name=intent]").value=[s.brief.goal,s.brief.result].filter(Boolean).join(" · ");return}
  if(a==="google"){const x=await api("googleBegin");location.assign(x.go);return}
  if(a==="cancelGoogle"){await api("googleCancel");entry="login";page="";gJoin=false;return}
  if(a.startsWith("soc-"))return socialAct(a,form,f);
  if(a==="personal"){localFile("LIQA-private.json",JSON.stringify(await api(a),null,2),"application/json");return}
  if(a==="privacy"||a.startsWith("restore-")||a==="revokeOthers"){
    if(a==="revokeOthers"&&!confirm("تسجيل خروج كل الجلسات الأخرى لهذا الحساب؟"))return;
    if(a.startsWith("restore-"))await api("unblock",{target:Number(a.slice(8))});
    else await api(a,{hide:!s.hide});
    page="";note("تم حفظ التغيير");return
  }
  if(a==="calendar"||a==="memo"){
    const x=s.jobs.find(j=>j.id===job);if(!x)return;
    if(a==="calendar"){
      const day=x.terms.due.replaceAll("-","");
      const stamp=new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
      const title=x.terms.title.replace(/[\\;,\r\n]/g," ");
      localFile("deadline.ics",["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//LIQA DZ//Orbit//AR","BEGIN:VEVENT","UID:"+job+"@liqa.local","DTSTAMP:"+stamp,"DTSTART;VALUE=DATE:"+day,"SUMMARY:"+title,"END:VEVENT","END:VCALENDAR",""].join("\r\n"),"text/calendar");return
    }
    if(!form)return panel("memo","ملاحظتي الخاصة",area("value","لا تظهر للشريك",x.memo,'maxlength="900"'),"حفظ");
    await api(a,{job,value:f.value});modal.close();note("حُفظت الملاحظة");return
  }
  if(a.startsWith("pin-")||a.startsWith("archive-")){
    const [k,id]=a.split("-"),x=s.jobs.find(y=>y.id===id);
    if(x)await api(k,{job:id,value:!x[k]});return
  }
  if(a==="brief"&&!form)return panel(a,"موجز اللقاء",'<p>اختياري. يمكنك إدراجه في وصف البحث عند الحاجة. لا تضع بيانات الاتصال.</p>'+area("goal","الهدف",s.brief.goal||"",'maxlength="150"')+area("result","النتيجة",s.brief.result||"",'maxlength="120"'),"حفظ");
  if(a==="favorite"){
    await api("favorite",{field:s.me.field,keep:!s.favorites.includes(s.me.field)});page="";return;
  }
  if(a.startsWith("fav-")){pairTarget=null;
    await api("profile",{name:s.me.name,bio:s.me.bio||"",field:s.favorites[Number(a.slice(4))]});page="";return;
  }
  if(a.startsWith("tone-")){
    const active=s.perk.until>Date.now();
    await api("perk",{tone:a==="highlight"?s.perk.tone:a.slice(5),highlight:!!s.promos.spotlight&&(a==="highlight"?!active:active)});
    const next=await api("state");
    s=next;
    if($(".extras") && next.me){
      const wrap=document.createElement("div");wrap.innerHTML=perks(next.me);
      $(".extras").replaceWith(wrap.firstElementChild);
      document.querySelector('[data-action="'+a+'"]')?.focus({preventScroll:true});
    }
    return;
  }
  if (a === "block" && !form)
    return panel(
      a,
      "حظر هذا الشخص",
      "<p>ينتهي اللقاء ولن تتم مطابقتكما من جديد. تظل المشاريع السابقة محفوظة.</p>",
      "تأكيد الحظر",
    );
  if (a === "auth") a = gJoin?"googleJoin":entry === "register" ? "register" : "login";
  if (a === "logout") entry = "welcome";
  if (a === "profile" && !form) return panel(a, "تعديل التخصص والحساب", profile(s.me), "حفظ");
  if (a === "terms" && !form) {
    version = r.version;
    let t = r.terms || {};
    return panel(
      a,
      "شروط المشروع",
      input(
        "title",
        "اسم المشروع",
        "text",
        t.title,
        'required maxlength="90"',
      ) +
        area("detail", "تفاصيل الخدمة", t.detail) +
        input(
          "price",
          "السعر",
          "number",
          t.price,
          'required min="1" max="1000000000"',
        ) +
        pick("currency","العملة",Object.fromEntries(["DZD","USD","EUR","MAD","TND","AED","SAR"].map(x=>[x,x])),t.currency||"DZD")+
        input("due", "آخر أجل", "date", t.due) +
        "<p>كل تعديل يلغي الموافقات السابقة. السعر بند في الاتفاق فقط.</p>",
      "مشاركة الشروط",
    );
  }
  if (a === "report" && !form)
    return panel(
      a,
      "إبلاغ وحظر",
      area("reason", "سبب البلاغ", "", 'required maxlength="600"'),
      "إرسال البلاغ وحظر",
    );
  if (a === "revise" && !form)
    return panel(
      a,
      "طلب تعديل",
      area("msg", "التعديلات المطلوبة", "", 'required maxlength="800"'),
      "إرسال الطلب",
    );

  if (a === "terms") {
    body.version = version;
    f.price = Number(f.price);
  }
  if (a === "home") {
    job = "";
    looking = false;
    return;
  }
  if (a.startsWith("job-")) {
    job = a.slice(4);
    return;
  }
  if (a.startsWith("file-")) {
    let blob = await api("download", { job, file: Number(a.slice(5)) }),
      link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download =
      "LIQA-" +
      a.slice(5) +
      "." +
      $("[data-action=" + a + "]")
        .textContent.split(" ")
        .pop();
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    return;
  }

  if (a === "deliver") {
    if (!f.file.size || f.file.size > 10485760)
      throw Error("اختار ملفًا غير فارغ بحجم لا يتجاوز 10 ميغابايت.");
    let ext = f.file.name.split(".").pop().toLowerCase();
    await api(a, { job, ext: ext === "jpeg" ? "jpg" : ext }, f.file);
  } else {
    if (a === "open") {
      job = r.id;
      a = "leave";
    }
    if (["skip", "leave", "report", "block"].includes(a)) {
      releaseMedia();
    }
    const result=await api(a, { ...body, ...f });
    if(result.pending){
      gJoin=false;entry="login";page="";
      note("وصل طلبك. تقدر تسجّل الدخول بنفس الطريقة بعد موافقة صاحب المنصة.");
      return;
    }
    if(a==="register"||a==="googleJoin")history.replaceState(null,"","/professional?first");
    if(a==="logout")history.replaceState(null,"","/orbit-social")
  }
  if (["skip", "search", "leave", "block", "report"].includes(a))
    looking = ["skip", "search"].includes(a);

  if(a==="profile"||a.startsWith("fav-"))pairTarget=null;
  if (a === "profile"||a==="brief") page = "";
  if (form) {
    form.reset();
    if (form === editor) modal.close();
  }
  if (a === "report") note("تسجل البلاغ وتم الحظر");
}

let queue = Promise.resolve();
async function refresh() {
  const next = await api("state", { room: activeRoom, seq });
  if(next.me){gJoin=false}
  if (s.me && !next.me) entry = "welcome";
  if (s.me?.id !== next.me?.id) {
    page = "";
    job = "";pairTarget=null;teamsOpen=false;teamCache=null;
    looking = false;
    modal.close();
    window.scrollTo(0, 0);
  }
  s = next;ringUI();
  $("#network").hidden = true;
  await render();
}
function run(work) {
  queue = queue.then(async () => {
    try {
      if (work) await work();
      await refresh();
      if (work && s.me && !polling) {
        clearTimeout(pollTimer);
        pollTimer=setTimeout(poll,s.room||s.waiting?1000:10000);
      }
    } catch (e) {
      if($("#auth"))authMotion("invalid","تعذّر التحقق · راجع بياناتك");
      if ((e instanceof TypeError && !e.status) || e.name === "TimeoutError")
        $("#network").hidden = false;
      else note(e.message);
      if (e.status === 401 || e.status === 409) await refresh().catch(() => {});
    }
  });
  return queue;
}
document.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-action]");
  if (!button || button.disabled) return;
  const a = button.dataset.action;
  if(a==="notifyLocal")return toggleNotify();
  if(a==="devices")return devices();
  if(a==="tryDevices")return tryDevices();
  if(a==="summary")return summary();
  if (a === "close") return modal.close();
  if (a === "earnings") return revenueInfo();
  if (a === "help") return help();
  if (a === "about" || a === "fields") {
    document.dispatchEvent(new Event("skip-film"));
    $("#"+a).focus({preventScroll:true});
    $("#"+a).scrollIntoView({ block: "start" });
    return;
  }
  if (["signup", "loginPanel", "start"].includes(a) || a.startsWith("field-")) {
    if (s.me) return;gJoin=false;
    if (a.startsWith("field-")) fieldChoice = Number(a.slice(6));
    entry =
      a === "loginPanel" ? "login" : a === "start" ? "welcome" : "register";
    if (page === entry) main.focus();
    else render();
    return;
  }
  if (a === "mic" || a === "cam") return media(button);
  if (a === "play") {
    const msg = $("#device");
    $("#remote")
      .play()
      .then(() => (msg.textContent = ""))
      .catch(
        () =>
          (msg.textContent =
            "تعذّر تشغيل الصوت. تأكد من السماح بتشغيل الوسائط."),
      );
    return;
  }
  if (a === "leave") releaseMedia();
  const room = s.room?.id,
    v = s.room?.version;
  run(() => {
    if (
      !button.isConnected ||
      room !== s.room?.id ||
      (a === "agree" && v !== s.room?.version)
    )
      return;
    return act(a);
  });
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target,
    kind = form.dataset.kind || form.id,
    room = s.room?.id,
    button = form.querySelector("button[type=submit]");
  if (!button || button.disabled) return;
  button.disabled = true;
  run(() => {
    if (
      !form.isConnected ||
      room !== s.room?.id ||
      !button.isConnected ||
      (form === editor && !modal.open)
    )
      return;
    return act(kind, form);
  }).finally(() => (button.disabled = false));
});
window.addEventListener("pagehide", () => {
  if (activeRoom)
    navigator.sendBeacon(
      "/api",
      new Blob([JSON.stringify({ action: "leave", room: activeRoom })], {
        type: "application/json",
      }),
    );
  stop();
  page = "";
});
let pollTimer,
  polling = false;
function poll() {
  if (polling) return;
  clearTimeout(pollTimer);
  polling = true;
  run();
  queue.finally(() => {
    polling = false;
    if (!s.me) return;
    if (document.hidden && !s.room && !s.waiting) return;
    pollTimer = setTimeout(poll, s.room ? 1000 : s.waiting ? 2000 : 10000);
  });
}
async function boot(){
 const h=location.hash;
 if(h==="#google"||h==="#google-error"){
  history.replaceState(null,"",location.pathname);
  entry="login";
  try{
   if(h!=="#google")throw Error();
   const x=await api("googleContinue");
   if(x.onboard){gJoin=true;entry="register"}
  }catch(e){note(e.status===403?e.message:"لم يكتمل الدخول باستخدام Google. يمكنك المحاولة مجددًا.")}
 }
 poll()
}
boot();
function resume() {
  if (!document.hidden) poll();
}
window.addEventListener("focus", resume);
window.addEventListener("pageshow", resume);
document.addEventListener("visibilitychange", () => {
  if(document.hidden&&!s.room&&!s.waiting)clearTimeout(pollTimer);
  else resume();
});
window.addEventListener("online", resume);
