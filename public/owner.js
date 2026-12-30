const $=q=>document.querySelector(q),notice=$('#notice'),board=$('#board'),gate=$('#gate');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
let session='',data;
const slots={sponsor:'الرعاية الرئيسية',partner:'رعاية ثانية · مثال داخلي محتمل: جيزي',landing:'إعلان أسفل الرئيسية',dashboard:'إعلان في مساحة الحساب'};
function reset(){
 session='';data=null;gate.hidden=false;board.hidden=true;board.replaceChildren();$('#exit').hidden=true;
}
async function api(action,body={}){
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,session,...body})});
 const out=await r.json();
 if(!r.ok){if(r.status===403)reset();throw Error(out.error)}
 return out;
}
function safe(fn){return async e=>{e.preventDefault();notice.textContent='';try{await fn(e)}catch(err){notice.textContent=err.message;notice.scrollIntoView({block:'center'})}}}
function joinRow(r,pending){
 return `<article><b>${esc(r.name)}</b><p>${r.login?'<bdi>'+esc(r.login)+'</bdi>':'Google'} · ${esc(r.field)} · ${r.role==="worker"?"فريلانسر":"باحث عن فريلانسر"}</p>
 <button class="primary" data-approve="${r.id}">${pending?"قبول":"التراجع وقبول"}</button>
 ${pending?'<button data-reject="'+r.id+'">رفض</button>':""}</article>`;
}
function render(){
 const y=b=>b?'checked':'';
 const stats=['الحسابات','المطابقات منذ التحديث','المشاريع','البلاغات','في البحث الآن'];
 gate.hidden=true;board.hidden=false;$('#exit').hidden=false;
 board.innerHTML=`<div class="between"><h1>نظرة عامة</h1><button id="refresh">تحديث</button></div>
 <p>نجح الاتصال وقراءة البيانات · <bdi>${new Date().toLocaleTimeString('ar-DZ')}</bdi></p>
 <div class="meters">${stats.map((t,i)=>`<div><strong>${data.stats[i]}</strong><small>${t}</small></div>`).join('')}</div>
 <section class="card" id="joinRequests"><h2>طلبات الدخول</h2>
 <p>اقبل أو ارفض الطلب. القبول يسمح لصاحب الحساب بتسجيل الدخول بالطريقة التي سجّل بها.</p>
 ${data.join.length?data.join.map(r=>joinRow(r,true)).join(""):"<p>لا توجد طلبات معلّقة.</p>"}
 ${data.refused.length?'<details><summary>الطلبات المرفوضة</summary>'+data.refused.map(r=>joinRow(r,false)).join("")+'</details>':""}
 </section>
 <section class="card"><h2>المجالات</h2><p>اسم المجال معرّف ثابت. اختر مجالًا لتعديل وصفه أو أضف اسمًا جديدًا.</p>
 <form id="category"><label>المجال<select id="pick"><option value="">إضافة مجال</option>${data.list.map((c,i)=>`<option value="${i}">${esc(c.name)}${c.active?'':' · متوقف'}</option>`).join('')}</select></label>
 <label>الاسم<input id="name" required maxlength="60"></label><label>الوصف<input id="example" required maxlength="100"></label>
 <label><input type="checkbox" id="active" checked> متاح للتسجيل</label><button class="primary">حفظ المجال</button></form></section>
 <section class="card"><h2>تجربة محلية للمزايا · بلا إعلانات</h2><label><input id="trial" type="checkbox" ${y(data.trial)}> إتاحة 6 مزايا تجريبية للأعضاء لمدة 48 ساعة</label><button id="trialSave">حفظ وضع التجربة</button></section><section class="card"><h2>مزايا الحساب</h2><label><input id="feature" type="checkbox" ${y(data.spotlight)}> إتاحة إبراز بطاقة التعريف لمدة ساعة يوميًا</label>
 <p>اختيار اللون متاح دائمًا. الإبراز لا يغيّر ترتيب المطابقة.</p><button id="saveFeature">حفظ المزايا</button></section>
 <section class="card"><h2>الحملات</h2><p>مواضع محلية فقط. لا تحميل من شبكات الإعلان أو تتبع للنقرات. فعّل الحملة بعد موافقة الجهة المعنية.</p>
 ${Object.entries(slots).map(([k,t])=>{
 const c=data.campaigns[k]||{};
 return `<details id="${k}"><summary>${t} · ${c.active?'نشط':c.label?'مسودة':'فارغ'}</summary>
 <form data-slot="${k}"><label>النص الظاهر<input name="caption" required maxlength="75" value="${esc(c.label)}"></label>
 <label>رابط HTTPS<input name="link" type="url" required maxlength="500" dir="ltr" value="${esc(c.url)}"></label>
 ${k==='sponsor'?`<label>صورة اختيارية من جهازك<input name="picture" type="file" accept="image/jpeg,image/png"></label>${c.image?'<label><input type="checkbox" name="clear"> إزالة الصورة الحالية</label>':''}`:''}
 <label><input type="checkbox" name="on" ${y(c.active)}> تفعيل العرض</label>
 <div class="preview"><small>معاينة محلية</small><strong>${esc(c.label||'—')}</strong><bdi>${esc(c.url)}</bdi></div>
 <button class="primary">حفظ الحملة</button></form></details>`}).join('')}</section>`;
 board.insertAdjacentHTML('beforeend','<section class="card"><h2>بلاغات قيد المراجعة</h2>'+data.reviews.map(r=>`<article><small>حساب رقم ${r.b} · ${esc(r.room.startsWith('post:')?'منشور':r.room==='direct'?'رسائل':r.room==='card'?'بطاقة':'لقاء')}</small><p>${esc(r.reason)}</p>${r.body?'<blockquote>'+esc(r.body)+'</blockquote><button data-remove="'+r.id+'">حذف المنشور وإغلاق البلاغ</button>':''}<button data-done="${r.id}">تمت المراجعة</button><button data-suspend="${r.b}">تعليق الحساب</button></article>`).join('')+(data.reviews.length?'':'لا توجد بلاغات معلّقة')+'</section>');
 board.querySelectorAll('[data-done],[data-remove]').forEach(el=>el.onclick=safe(()=>{if(el.dataset.remove&&!confirm('حذف المنشور؟'))return;return save('ownerReview',{id:Number(el.dataset.remove||el.dataset.done),remove:!!el.dataset.remove})}));
 board.insertAdjacentHTML('beforeend','<section class="card"><h2>الحسابات المعلّقة</h2>'+data.suspended.map(r=>`<p>${esc(r.name)} <button data-resume="${r.id}">رفع التعليق</button></p>`).join('')+(data.suspended.length?'':'لا توجد حسابات معلّقة')+'</section>');
 board.querySelectorAll('[data-suspend],[data-resume]').forEach(el=>el.onclick=safe(()=>{
  const disabled=!!el.dataset.suspend;
  if(!confirm(disabled?'تعليق الحساب وإنهاء جلساته؟':'إعادة إتاحة تسجيل الدخول لهذا الحساب؟'))return;
  return save('ownerSuspend',{id:Number(el.dataset.suspend||el.dataset.resume),disabled})
 }));
 board.querySelectorAll('[data-approve],[data-reject]').forEach(el=>el.onclick=safe(()=>{
  const yes=!!el.dataset.approve;
  if(!yes&&!confirm('رفض الطلب؟ يمكن قبوله لاحقًا من قائمة المرفوضين.'))return;
  return save('ownerDecision',{id:Number(el.dataset.approve||el.dataset.reject),decision:yes?'approve':'reject'})
 }));
 $('#refresh').onclick=safe(async()=>{data=await api('ownerStats');render()});
 $('#pick').onchange=e=>{
  const c=data.list[e.target.value];
  $('#name').readOnly=!!c;$('#name').value=c?.name||'';$('#example').value=c?.example||'';$('#active').checked=c?.active??true;
 };
 $('#category').onsubmit=safe(()=>save('ownerCategory',{name:$('#name').value,example:$('#example').value,active:$('#active').checked}));
 $('#trialSave').onclick=safe(()=>save('ownerTrial',{enabled:$('#trial').checked}));
 $('#saveFeature').onclick=safe(()=>save('ownerSettings',{enabled:$('#feature').checked}));
 for(const f of board.querySelectorAll('[data-slot]')){
  const a=f.elements;
  f.oninput=()=>{f.querySelector('strong').textContent=a.caption.value;f.querySelector('bdi').textContent=a.link.value};
  let image;
  if(a.picture)a.picture.onchange=safe(async()=>{
    image=undefined;
    const file=a.picture.files[0];if(!file)return;
    if(file.size>4000000||!['image/png','image/jpeg'].includes(file.type))throw Error('اختر صورة JPG أو PNG أقل من 4 ميغابايت');
    const bmp=await createImageBitmap(file),canvas=document.createElement('canvas');
    const factor=Math.min(1,360/bmp.width,180/bmp.height);
    canvas.width=Math.max(1,bmp.width*factor);canvas.height=Math.max(1,bmp.height*factor);
    canvas.getContext('2d').drawImage(bmp,0,0,canvas.width,canvas.height);bmp.close();
    image=canvas.toDataURL('image/jpeg',.75).split(',')[1];
    f.querySelector('canvas')?.remove();f.querySelector('.preview').append(canvas);
  });
  f.onsubmit=safe(()=>save('ownerCampaign',{slot:f.dataset.slot,label:a.caption.value,url:a.link.value,active:a.on.checked,image:a.clear?.checked?'':image}));
 }
}
async function save(action,body){
 data=await api(action,body);render();notice.textContent='تم الحفظ. حدّث الصفحة المعنية لرؤية التغيير.';notice.scrollIntoView({block:'center'});
}
gate.onsubmit=safe(async()=>{
 const key=$('#key').value.trim();gate.reset();
 session=(await api('ownerLogin',{key})).session;data=await api('ownerStats');render();
});
$('#exit').onclick=safe(async()=>{try{await api('ownerLogout')}finally{reset()}});
window.addEventListener('pagehide',reset);
