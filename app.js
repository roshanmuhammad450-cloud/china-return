import{initializeApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getAuth,signInWithEmailAndPassword,onAuthStateChanged,signOut}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import{initializeFirestore,persistentLocalCache,collection,doc,setDoc,updateDoc,deleteDoc,onSnapshot,getDoc,getDocs}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const C=window.CONFIG,$=s=>document.querySelector(s),A=$('#app');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>new Date().toISOString().slice(0,10),fd=d=>d?d.split('-').reverse().join('-'):'',uid=()=>crypto.randomUUID();
const FN={dubai:'Dubai',india:'India'};
let db,auth,started=0,me=localStorage.cn||'',S={sups:[],ents:[]},FC={};
const toast=m=>{const d=document.createElement('div');d.className='toast';d.textContent=m;document.body.append(d);setTimeout(()=>d.remove(),2500)};
const share=async(text,files)=>{try{if(files&&navigator.canShare?.({files})){await navigator.share({files,text});return}if(navigator.share){await navigator.share({text});return}}catch(e){if(e.name=='AbortError')return}open('https://wa.me/?text='+encodeURIComponent(text))};
const ptext=ss=>{let o='';for(const k of['dubai','india']){const r=ss.filter(s=>s.folder==k).map(s=>{const es=S.ents.filter(e=>e.sid==s.id&&pend(e));if(!es.length)return'';return s.name+' ('+fd(s.date)+')\n'+es.map(e=>e.kind=='list'?e.items.filter(i=>!i.done).map(i=>'• '+i.t).join('\n'):(e.kind=='photo'?'📷 Photo ':'📄 '+e.fileName+' ')+fd(e.date)).join('\n')}).filter(Boolean).join('\n\n');if(r)o+=(o?'\n\n':'')+FN[k].toUpperCase()+'\n'+r}return o?'China Return - Pending\n\n'+o:''};
const stext=s=>{const es=S.ents.filter(e=>e.sid==s.id).sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at);return FN[s.folder]+' - '+s.name+' ('+fd(s.date)+')\n\n'+es.map(e=>e.kind=='list'?e.items.map(i=>(i.done?'✔ ':'• ')+i.t).join('\n'):(e.done?'✔ ':'• ')+(e.kind=='photo'?'Photo ':e.fileName+' ')+fd(e.date)).join('\n\n')};
const pend=e=>e.kind=='list'?(e.items||[]).filter(i=>!i.done).length:(e.done?0:1);
const top=(t,b)=>`<header>${b?`<a href="${b}">‹</a>`:'<img src="icon-192.png">'}<b>${t}</b></header>`;
if(!C||C.firebase.apiKey.startsWith('PASTE'))A.innerHTML='<div class=box><h2>Setup pending</h2><p>Paste the Firebase keys in config.js.</p></div>';else init();
function init(){const app=initializeApp(C.firebase);auth=getAuth(app);db=initializeFirestore(app,{localCache:persistentLocalCache()});
onAuthStateChanged(auth,u=>{if(u&&me)start();else login()})}
function login(){A.innerHTML=`<div class=box><img src="icon-192.png" width=96 style="border-radius:22px"><h1>China Return</h1><input id=nm placeholder="Your name" value="${esc(me)}"><input id=pw type=password placeholder="Team password"><button class=pri id=go>Login</button><p id=er class=er></p></div>`;
$('#go').onclick=async()=>{const n=$('#nm').value.trim(),p=$('#pw').value;if(!n||!p)return;me=n;localStorage.cn=n;
try{await signInWithEmailAndPassword(auth,C.teamEmail,p);start()}catch(e){$('#er').textContent='Wrong password'}}}
function start(){if(started)return;started=1;
onSnapshot(collection(db,'suppliers'),s=>{S.sups=s.docs.map(d=>({id:d.id,...d.data()}));render()});
onSnapshot(collection(db,'entries'),s=>{S.ents=s.docs.map(d=>({id:d.id,...d.data()}));render()});
addEventListener('hashchange',()=>{render(1);scrollTo(0,0)});render(1)}
function render(f){if(!f&&/INPUT|TEXTAREA/.test(document.activeElement?.tagName))return;
const[,p,id]=location.hash.split('/');A.innerHTML=({f:()=>folder(id),s:()=>sup(id),pending,backup}[p]||home)();
document.querySelectorAll('img[data-img]').forEach(async i=>{i.src=await getFile(i.dataset.img)})}
async function getFile(id){return FC[id]||(FC[id]=(await getDoc(doc(db,'files',id))).data()?.d)}
function home(){const c=f=>{const n=S.sups.filter(s=>s.folder==f).length,p=S.ents.filter(e=>e.folder==f).reduce((a,e)=>a+pend(e),0);
return`<a class=card href="#/f/${f}"><h2>📁 ${FN[f]}</h2><small>${n} suppliers</small>${p?`<span class=b>${p} pending</span>`:''}</a>`};
return top('China Return')+`<main>${c('dubai')}${c('india')}<a class=card href="#/pending"><h2>⏳ Pending Returns</h2></a><a class=card href="#/backup"><h2>💾 Backup</h2></a><p class=ft>Hi ${esc(me)} · <u data-a=out>Logout</u></p></main>`}
function folder(f){const ss=S.sups.filter(s=>s.folder==f).sort((a,b)=>b.date.localeCompare(a.date));
return top(FN[f],'#/')+`<main>${ss.map(s=>{const p=S.ents.filter(e=>e.sid==s.id).reduce((a,e)=>a+pend(e),0);
return`<a class=card href="#/s/${s.id}"><h3>${esc(s.name)}</h3><small>${fd(s.date)} · ${esc(s.by)}</small>${p?`<span class=b>${p}</span>`:''}</a>`}).join('')||'<p class=ft>No suppliers yet. Add one below.</p>'}
<div class=card><h3>+ New supplier</h3><input id=sn placeholder="Supplier name"><input id=sd type=date value="${today()}"><button class=pri data-a=addsup data-f=${f}>Add supplier</button></div></main>`}
const ent=e=>{let b;
if(e.kind=='list')b=e.items.map((i,n)=>`<label class="it ${i.done?'ok':''}"><input type=checkbox ${i.done?'checked':''} data-a=tick data-e=${e.id} data-n=${n}> ${esc(i.t)}</label>`).join('');
else b=`<div class=fl data-a=open data-e=${e.id}>${e.kind=='photo'?`<img data-img=${e.fileId} class=th>`:'📄 '+esc(e.fileName)+' (tap to open)'}</div><label class="it ${e.done?'ok':''}"><input type=checkbox ${e.done?'checked':''} data-a=tickf data-e=${e.id}> Received back</label>`;
return`<div class="card ${pend(e)?'':'done'}"><small>${fd(e.date)} · ${esc(e.by)} ${e.kind=='list'?'':`<u data-a=shf data-e=${e.id}>📤</u> `}<u data-a=dele data-e=${e.id}>🗑</u></small>${b}</div>`};
function sup(id){const s=S.sups.find(x=>x.id==id);if(!s)return top('...','#/')+'<main></main>';
const es=S.ents.filter(e=>e.sid==id).sort((a,b)=>b.date.localeCompare(a.date)||b.at-a.at);
return top(esc(s.name),'#/f/'+s.folder)+`<main><small>${FN[s.folder]} · ${fd(s.date)} · ${esc(s.by)}</small><div style="height:8px"></div>${es.map(ent).join('')}
<div class=card><h3>+ Add</h3><input id=ed type=date value="${today()}"><textarea id=et rows=4 placeholder="Type (one item per line)"></textarea><button class=pri data-a=addlist data-s=${id}>✍️ Add list</button>
<label class=btn>📷 Photo<input type=file accept="image/*" hidden data-a=file data-k=photo data-s=${id}></label><label class=btn>📄 PDF<input type=file accept="application/pdf" hidden data-a=file data-k=pdf data-s=${id}></label></div>
<button class=pri data-a=shs data-s=${id}>📤 Share list</button>
<button class=del data-a=delsup data-s=${id}>Delete this supplier</button></main>`}
function pending(){const h=['dubai','india'].map(k=>{const r=S.sups.filter(s=>s.folder==k).map(s=>{const es=S.ents.filter(e=>e.sid==s.id&&pend(e));if(!es.length)return'';
return`<a class=card href="#/s/${s.id}"><h3>${esc(s.name)} <span class=b>${es.reduce((a,e)=>a+pend(e),0)}</span></h3>${es.map(e=>e.kind=='list'?e.items.filter(i=>!i.done).map(i=>`<div class=it>• ${esc(i.t)}</div>`).join(''):`<div class=it>${e.kind=='photo'?'📷':'📄'} ${fd(e.date)}</div>`).join('')}</a>`}).join('');
return r?`<h2 class=sec>📁 ${FN[k]}</h2>${r}`:''}).join('');
return top('Pending Returns','#/')+`<main>${h?'<button class=pri data-a=shp>📤 Share pending list</button>':''}${h||'<p class=ft>Nothing pending 🎉</p>'}</main>`}
function backup(){return top('Backup','#/')+`<main><div class=card><h3>💾 Take backup</h3><small>Last backup: ${localStorage.lb||'None'}</small><button class=pri data-a=bk>Download backup</button></div>
<div class=card><h3>♻️ Restore</h3><label class=btn>Choose backup file<input type=file accept=".json" hidden data-a=rs></label></div></main>`}
const comp=f=>new Promise(r=>{const i=new Image();i.onload=()=>{const k=Math.min(1,1280/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',.7))};i.src=URL.createObjectURL(f)});
const rd=f=>new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(f)});
const dl=(blob,n)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=n;a.click()};
document.addEventListener('click',async ev=>{const t=ev.target.closest('[data-a]');if(!t)return;const a=t.dataset.a,D=t.dataset;
if(a=='out'){await signOut(auth);location.reload()}
else if(a=='addsup'){const n=$('#sn').value.trim();if(!n)return;setDoc(doc(db,'suppliers',uid()),{folder:D.f,name:n,date:$('#sd').value||today(),by:me,at:Date.now()});$('#sn').value=''}
else if(a=='addlist'){const items=$('#et').value.split('\n').map(x=>x.trim()).filter(Boolean).map(t=>({t,done:false}));if(!items.length)return;
const s=S.sups.find(x=>x.id==D.s);setDoc(doc(db,'entries',uid()),{sid:s.id,folder:s.folder,kind:'list',date:$('#ed').value||today(),items,by:me,at:Date.now()});$('#et').value=''}
else if(a=='delsup'){if(!confirm('Delete this supplier and all its entries?'))return;const s=S.sups.find(x=>x.id==D.s);
S.ents.filter(e=>e.sid==D.s).forEach(e=>{deleteDoc(doc(db,'entries',e.id));e.fileId&&deleteDoc(doc(db,'files',e.fileId))});deleteDoc(doc(db,'suppliers',D.s));location.hash='#/f/'+s.folder}
else if(a=='dele'){if(!confirm('Delete?'))return;const e=S.ents.find(x=>x.id==D.e);deleteDoc(doc(db,'entries',e.id));e.fileId&&deleteDoc(doc(db,'files',e.fileId))}
else if(a=='open'){const e=S.ents.find(x=>x.id==D.e),d=await getFile(e.fileId);if(!d)return toast('File not found');
if(e.kind=='photo'){const o=document.createElement('div');o.className='ov';o.innerHTML=`<img src="${d}">`;o.onclick=()=>o.remove();document.body.append(o)}
else window.open(URL.createObjectURL(await(await fetch(d)).blob()))}
else if(a=='shs'){const s=S.sups.find(x=>x.id==D.s);if(s)share(stext(s))}
else if(a=='shp'){share(ptext(S.sups))}
else if(a=='shf'){const e=S.ents.find(x=>x.id==D.e),d=await getFile(e.fileId);if(!d)return toast('File not found');const b=await(await fetch(d)).blob(),sp=S.sups.find(x=>x.id==e.sid);
share((sp?FN[sp.folder]+' - '+sp.name+' ':'')+fd(e.date),[new File([b],e.kind=='photo'?'photo.jpg':e.fileName,{type:b.type})])}
else if(a=='bk'){toast('Preparing backup...');const files={};(await getDocs(collection(db,'files'))).forEach(d=>files[d.id]=d.data().d);
dl(new Blob([JSON.stringify({v:1,sups:S.sups,ents:S.ents,files})],{type:'application/json'}),`china-return-backup-${today()}.json`);localStorage.lb=fd(today());render(1)}});
document.addEventListener('change',async ev=>{const t=ev.target.closest('[data-a]');if(!t)return;const a=t.dataset.a,D=t.dataset;
if(a=='tick'){const e=S.ents.find(x=>x.id==D.e),items=e.items.map(i=>({...i}));items[D.n].done=t.checked;updateDoc(doc(db,'entries',e.id),{items})}
else if(a=='tickf')updateDoc(doc(db,'entries',D.e),{done:t.checked});
else if(a=='file'){const f=t.files[0];if(!f)return;toast('Saving...');const d=D.k=='photo'?await comp(f):await rd(f);
if(d.length>950000){t.value='';return alert('File is too big (PDF up to about 650KB). Use a smaller PDF or a photo.')}
const s=S.sups.find(x=>x.id==D.s),fid=uid();setDoc(doc(db,'files',fid),{d});
setDoc(doc(db,'entries',uid()),{sid:s.id,folder:s.folder,kind:D.k,date:$('#ed')?.value||today(),fileId:fid,fileName:f.name,done:false,by:me,at:Date.now()});toast('Saved ✔')}
else if(a=='rs'){const f=t.files[0];if(!f)return;let j;try{j=JSON.parse(await f.text())}catch(e){return alert('Invalid file')}
if(!confirm('Restore will add the data from the backup. Continue?'))return;toast('Restoring...');
for(const s of j.sups||[]){const{id,...r}=s;await setDoc(doc(db,'suppliers',id),r)}
for(const e of j.ents||[]){const{id,...r}=e;await setDoc(doc(db,'entries',id),r)}
for(const[id,d]of Object.entries(j.files||{}))await setDoc(doc(db,'files',id),{d});toast('Restore done ✔')}});
navigator.serviceWorker?.register('sw.js');
