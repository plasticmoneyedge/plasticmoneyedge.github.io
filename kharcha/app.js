{
const $=i=>document.getElementById(i), $$=q=>document.querySelectorAll(q), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const LAB={'Eating out':'Food','Travel & petrol':'Travel','Bills & recharge':'Recharge & bills'}, lab=c=>LAB[c]||c;
const W='fill="#fff"', LOGO={
Rent:['#7a45d8',`<circle class="a-smoke fx" cx="34.5" cy="11" r="2.5" fill="#fff"/><path fill="#ffd34d" d="M32 12h5v9h-5z"/><path ${W} d="M13 23h22v14H13z"/><path class="a-lift" fill="#ff6b57" d="M24 9 8 23.5l2.5 2.5L24 14l13.5 12 2.5-2.5z"/><path fill="#7a45d8" d="M21 28h6v9h-6z"/>`],
'Eating out':['#f26a1b',`<path fill="#5ec04c" d="M9 23h30v3l-4 3-4-3-4 3-4-3-4 3-4-3-3 2-3-2z"/><path fill="#7a3418" d="M10 29h28v4H10z"/><path fill="#ffd38a" d="M10 34h28c0 4-2 5-5 5H15c-3 0-5-1-5-5z"/><g class="a-lift"><path fill="#ffd38a" d="M10 22c0-15 28-15 28 0z"/><path ${W} d="M18 14h2v2h-2zM24 12h2v2h-2zM29 15h2v2h-2z"/></g>`],
SIP:['#0f9d6c',`<path class="a-bar" ${W} d="M9 31h6v8H9z"/><path class="a-bar" ${W} d="M18 26h6v13h-6z"/><path class="a-bar" ${W} d="M27 21h6v18h-6z"/><path fill="none" stroke="#ffd34d" stroke-width="3" d="m9 24 9-7 5 3 7-8"/><g class="a-flip"><circle cx="35" cy="13" r="7" fill="#ffd34d"/><path fill="none" stroke="#8a5a00" stroke-width="1.6" d="M32 10h6M32 12.5h6M33 10c5 0 5 5 0 5l3.5 3"/></g>`],
'Travel & petrol':['#1689e8',`<g class="a-drive"><path ${W} d="M8 25l5-1 4-8c.5-1 1-1 2-1h10c1 0 2 0 2.5 1l4 7 3 1c1 .5 1.5 1 1.5 2v6H8z"/><path fill="#1c4f8f" d="m17 23 3-5h4v5zM26 18h3.5l3 5H26z"/><circle cx="16" cy="32" r="4.5" fill="#1d2440"/><circle cx="32" cy="32" r="4.5" fill="#1d2440"/><circle cx="16" cy="32" r="1.8" ${W}/><circle cx="32" cy="32" r="1.8" ${W}/><path fill="#ffd34d" d="M37 25h3v3h-3z"/></g>`],
'Bills & recharge':['#f5a300',`<g class="a-buzz"><rect x="14" y="7" width="20" height="34" rx="4" fill="#1d2440"/><rect x="16" y="11" width="16" height="25" rx="1" ${W}/><path fill="#f26a1b" d="m26 13-8 12h5l-2 9 9-13h-5z"/><circle cx="24" cy="38.5" r="1.2" ${W}/></g>`],
Friends:['#5457e6',`<g class="a-bob"><circle cx="17" cy="22" r="11" fill="#ffd34d"/><path fill="none" stroke="#7a4a00" stroke-width="2" stroke-linecap="round" d="M13 19v1M20 19v1M12 25c2 4 7 4 9 0"/></g><g class="a-lift"><circle cx="32" cy="29" r="11" fill="#fff" stroke="#5457e6" stroke-width="2"/><path fill="none" stroke="#5457e6" stroke-width="2" stroke-linecap="round" d="M28 26v1M35 26v1M27 32c2 4 7 4 9 0"/></g>`],
Groceries:['#3aa443',`<circle class="a-bob" cx="18" cy="17" r="6" fill="#ff5a4d"/><g class="a-lift"><path fill="#ffb03b" d="m26 21 6-12 4 3-4 10z"/><path fill="#bdf08c" d="m32 10 2-5 1 4 4-1-3 4z"/></g><path ${W} d="M8 21h32l-4 18H12z"/><path fill="#3aa443" d="M16 25h3v10h-3zM22.5 25h3v10h-3zM29 25h3v10h-3z"/>`],
Shopping:['#e5398a',`<g class="a-swing"><path fill="none" stroke="#ffd34d" stroke-width="3" d="M17 20v-4c0-9 14-9 14 0v4"/><path ${W} d="M11 17h26l2 22H9z"/><path fill="none" stroke="#e5398a" stroke-width="2.5" stroke-linecap="round" d="M18 26c2 6 10 6 12 0"/></g>`],
Health:['#e23b3b',`<g class="a-beat"><path ${W} d="M24 40C4 27 9 11 18 11c3 0 5 2 6 4 1-2 3-4 6-4 9 0 14 16-6 29z"/><path fill="#e23b3b" d="M21.5 17h5v5h5v5h-5v5h-5v-5h-5v-5h5z"/></g>`],
Education:['#0b8fa3',`<path fill="#ffd34d" d="M14 24h20v9c-5 5-15 5-20 0z"/><path ${W} d="m24 11 19 9-19 9-19-9z"/><g class="a-swing"><path fill="none" stroke="#ffd34d" stroke-width="2.5" d="M39 22v10"/><circle cx="39" cy="34" r="2.5" fill="#ffd34d"/></g>`],
Family:['#f0567a',`<circle class="a-bob" cx="17" cy="16" r="6" fill="#ffd9b8"/><circle class="a-bob" style="animation-name:lift" cx="32" cy="18" r="5" fill="#ffd9b8"/><path ${W} d="M7 39c0-19 20-19 20 0z"/><path fill="#ffd34d" d="M25 39c-1-17 16-17 16 0z"/>`],
'EMI & loans':['#33457f',`<path class="a-bob" fill="#ffd34d" d="M24 8 7 18v3h34v-3z"/><path ${W} d="M11 23h5v11h-5zM21.5 23h5v11h-5zM32 23h5v11h-5z"/><path fill="#ffd34d" d="M8 36h32v4H8z"/>`],
Other:['#69738f',`<path class="a-bob" fill="#ffd34d" d="M13 12h20v8H13z"/><path ${W} d="M8 16h32v23H8z"/><path fill="#69738f" d="M29 24h11v7H29z"/><circle cx="33" cy="27.5" r="1.8" fill="#ffd34d"/>`]};
const TINT=['#7a45d8','#0b8fa3','#e5398a','#c65a11','#1f7a4d','#33457f'];

const tint=c=>Object.hasOwn(LOGO,c)?LOGO[c][0]:TINT[[...String(c)].reduce((t,x)=>t+x.codePointAt(0),0)%6];
const pic=c=>Object.hasOwn(LOGO,c)?LOGO[c][1]:`<text class="a-beat" x="24" y="33" text-anchor="middle" font-size="25" font-weight="700" fill="#fff">${esc([...String(c)][0]?.toUpperCase())}</text>`;
const icon=c=>`<svg class="px" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${tint(c)}"/>${pic(c)}</svg>`;
const art=c=>`<svg class="art" viewBox="4 4 40 40" aria-hidden="true"><ellipse cx="24" cy="42" rx="15" ry="1.8" fill="#0002"/>${pic(c)}</svg>`;
// Black or white text, whichever reads better on the card
const dark=h=>{const l=[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*l[0]+.7152*l[1]+.0722*l[2]>.22};
const paint=c=>`background:${tint(c)};color:${dark(tint(c))?'#14181b':'#fff'}`;
const BASE=['Rent','Eating out','SIP','Travel & petrol','Bills & recharge','Friends','Groceries','Shopping','Health','Education','Family','EMI & loans','Other'], PAY=['UPI','Cash','Credit card','Debit card'], WHEN=['Today','Yesterday','Other date'], QUICK=[50,100,200,500];
const ymd=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const back=n=>{const d=new Date();d.setDate(d.getDate()-n);return ymd(d)};
const local=s=>{const[a,b,c=1]=s.split('-').map(Number);return new Date(a,b-1,c)};
const rs=n=>(n<0?'−':'')+'₹'+Math.abs(n).toLocaleString('en-IN',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const sum=l=>l.reduce((t,e)=>t+Math.round(e.a*100),0)/100;
const read=v=>{const s=v.replace(/[₹,\s]/g,'');return /^\d*\.?\d{0,2}$/.test(s)&&/\d/.test(s)?+s:NaN};

const r2=n=>Math.round(n*100)/100, short=n=>n>=1e7?r2(n/1e7).toFixed(1).replace('.0','')+'Cr':n>=1e5?(n/1e5).toFixed(1).replace('.0','')+'L':n>=1e3?(n/1e3).toFixed(1).replace('.0','')+'k':String(Math.round(n));
const plus=(d,n)=>{const x=local(d);x.setDate(x.getDate()+n);return ymd(x)}, monday=d=>plus(d,-((local(d).getDay()+6)%7)), nice=(d,o)=>local(d).toLocaleDateString('en-IN',o);
let pay='UPI';try{pay=localStorage.getItem('kharcha.pay')??pay}catch{}
const VIEWS=['home','dues','recap','shelf','budget','badges','new'];
let st={v:'home',from:'home',m:null,day:null,per:'Month',shelf:'Rent',cat:'',pay,when:'Today',edit:null,amount:'',what:'',card:'',friend:'',owe:'My treat',owed:'',date:'',q:''};
let paying='';
let docs={}, col=null, live=false, dl=null, undoFn=null, tt, catKey='', shown=0, dayKey='';
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const CH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';

const INV='SIP', PAL='Friends', isInv=e=>e.c===INV; // money invested is kept out of every kharcha total
const same=(a,b)=>a.toLowerCase()===b.toLowerCase();
const entries=m=>Object.entries(docs['m-'+m]?.e||{}).filter(([,e])=>e&&typeof e.a==='number'&&/^\d{4}-\d\d-\d\d$/.test(e.d)).map(([id,e])=>{const full=e.a,o=e.c===PAL?Math.min(full,Math.max(0,+e.o||0)):0;return{...e,id,full,o,r:Math.min(o,Math.max(0,+e.r||0)),a:r2(full-o)}}).sort((x,y)=>y.d.localeCompare(x.d)||(y.t||0)-(x.t||0));
const recent=k=>{const out=[];for(const m of Object.keys(docs).filter(x=>x.startsWith('m-')).sort().reverse())for(const e of entries(m.slice(2))){const v=String(e[k]||'');if(v&&!out.some(x=>same(x,v)))out.push(v)}return out};
const due=e=>r2(e.o-e.r), months=()=>Object.keys(docs).filter(x=>x.startsWith('m-')).map(x=>x.slice(2)).sort();
const lent=()=>months().flatMap(m=>entries(m)).filter(e=>e.o>0).sort((x,y)=>x.d.localeCompare(y.d)||(x.t||0)-(y.t||0));
const add2=(l,f)=>l.reduce((t,e)=>t+Math.round(f(e)*100),0)/100;
const extra=()=>Array.isArray(docs.settings?.cats)?docs.settings.cats.map(String).filter(c=>!BASE.includes(c)):[];
const cats=()=>[...BASE,...extra()], budgets=()=>docs.settings?.budgets||{};
const month=()=>st.m||ymd().slice(0,7);
const theDay=()=>{const m=month(),now=ymd();if(st.day?.startsWith(m))return st.day;return m===now.slice(0,7)?now:entries(m)[0]?.d||m+'-01'};
const limits=()=>Object.entries(budgets()).reduce((t,[c,v])=>t+(c!==INV&&cats().includes(c)?+v||0:0),0);
const usedOf=l=>sum(l.filter(e=>!isInv(e)&&cats().includes(e.c)&&+budgets()[e.c]>0));

// Light or dark: this person's choice wins over the app's theme
const root=document.documentElement,mq=matchMedia('(prefers-color-scheme:dark)');
const isDark=()=>(root.dataset.look||root.dataset.theme||(mq.matches?'dark':'light'))==='dark';
function drawLook(){const d=isDark(),l=d?'Switch to light mode':'Switch to dark mode';$('look').setAttribute('aria-label',l);$('look').title=l;
  $('look').querySelector('path').setAttribute('d',d?'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5':'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z')}
try{const l=localStorage.getItem('kharcha.look');if(l==='dark'||l==='light')root.dataset.look=l}catch{}
$('look').onclick=()=>{root.dataset.look=isDark()?'light':'dark';try{localStorage.setItem('kharcha.look',root.dataset.look)}catch{}drawLook()};
const SKINS=[['lilac','Lilac','#b9a0ff'],['mint','Mint','#7be0b4'],['sky','Sky','#8ecbff'],['pink','Pink','#ff9ec4'],['teal','Teal','#00707f'],['blue','Blue','#2743d2'],['khata','Khata red','#a3161a'],['yellow','Yellow','#ffd84a']];
let skin='lilac';try{const k=localStorage.getItem('kharcha.colour');if(SKINS.some(x=>x[0]===k))skin=k}catch{}
function drawSkin(){root.dataset.skin=skin;$('skins').innerHTML=SKINS.map(([k,n,c])=>`<button role="menuitemradio" data-k="${k}" aria-checked="${k===skin}"><i style="background:${c}"></i>${n}</button>`).join('')}
const menu=on=>{$('skins').hidden=!on;$('skin').setAttribute('aria-expanded',on)};
$('skin').onclick=()=>{menu($('skins').hidden);if(!$('skins').hidden)$('skins').querySelector('[aria-checked=true]').focus()};
$('skins').onclick=e=>{const b=e.target.closest('button');if(!b)return;skin=b.dataset.k;try{localStorage.setItem('kharcha.colour',skin)}catch{}drawSkin();menu(false);$('skin').focus()};
$('skins').onkeydown=e=>{const n=e.key==='ArrowDown'?'nextElementSibling':e.key==='ArrowUp'?'previousElementSibling':'';if(n){e.preventDefault();document.activeElement[n]?.focus()}};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#skins,#skin'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('skins').hidden){menu(false);$('skin').focus()}});
drawSkin();
mq.addEventListener('change',drawLook);const lookMo=new MutationObserver(drawLook);lookMo.observe(root,{attributes:true,attributeFilter:['data-theme']});drawLook();

// One write at a time for each document
const queue={};
function write(id,patch){
  const job=async()=>{
    const ref=col.doc(id);
    try{await ref.update(patch)}
    catch(e){
      if(e.code==='unavailable'){await new Promise(r=>setTimeout(r,600+Math.random()*600));return ref.update(patch)}
      if(e.code!=='invalid_argument')throw e;
      if((await ref.get()).exists)throw e;
      await ref.set(patch);
    }};
  return queue[id]=(queue[id]||Promise.resolve()).catch(()=>{}).then(job);
}
const put=(id,e)=>write('m-'+e.d.slice(0,7),{e:{[id]:e}});
const drop=(id,m)=>write('m-'+m,{e:{[id]:null}});
function toast(msg,undo){$('toast').firstChild.textContent=msg;undoFn=undo||null;$('undo').hidden=!undo;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,6000)}
const failed=e=>toast(e?.code==='quota_exceeded'?'Not saved: storage is full.':'Not saved. Check your connection and try again.');


// Only touch the page when something changed, so animations and focus are left alone
const kept=new Map(), html=(id,h)=>{if(kept.get(id)===h)return false;kept.set(id,h);$(id).innerHTML=h;return true};
const seg=(id,list,on)=>{html(id,list.map(x=>`<button type="button" data-x="${esc(x)}">${id==='cats'?icon(x):''}${esc(id==='cats'?lab(x):x)}</button>`).join(''));for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset.x===on)};
const item=e=>`<button class="item" data-id="${esc(e.id)}" data-m="${esc(e.d.slice(0,7))}" aria-label="Edit ${esc(e.w||lab(e.c))}, ${rs(e.full)}">${icon(e.c)}<span>${esc(e.w||lab(e.c))}<small>${esc([e.w?lab(e.c):'',e.f,e.k||e.p].filter(Boolean).join(' · '))}</small>${e.o?`<small class="iv">${due(e)?rs(due(e))+' to get back':'Paid back'}</small>`:''}</span><b>${rs(e.full)}</b>${CH}</button>`;
const dayName=d=>d===ymd()?'Today':d===plus(ymd(),-1)?'Yesterday':nice(d,{weekday:'short',day:'numeric',month:'short'});
const dayHead=(name,l)=>{const i=sum(l.filter(isInv)),k=l.filter(e=>!isInv(e)),o=add2(l,e=>e.o);return `<div class="day"><span>${esc(name)}</span><span>${[k.length||!i?rs(sum(k)):'',i?`<span class="iv">Invested ${rs(i)}</span>`:'',o?`<span class="iv">Lent ${rs(o)}</span>`:''].filter(Boolean).join(' · ')}</span></div>`};

// The total counts up to its new value
let raf;function count(to){const el=$('total'),from=shown;shown=to;el.style.setProperty('--n',rs(to).length);cancelAnimationFrame(raf);
  if(from===to||calm()||document.hidden){el.textContent=rs(to);return}
  const t0=performance.now(),go=t=>{const k=Math.min(1,(t-t0)/600),v=from+(to-from)*(1-(1-k)**3);el.textContent=k<1?rs(Math.round(v)):rs(to);if(k<1)raf=requestAnimationFrame(go)};raf=requestAnimationFrame(go)}

function period(){const now=ymd();
  if(st.per==='Week'){const a=monday(theDay()),ds=[...Array(7)].map((_,i)=>plus(a,i)),ms=[...new Set(ds.map(d=>d.slice(0,7)))];
    return{list:ms.flatMap(entries).filter(e=>ds.includes(e.d)).sort((x,y)=>y.d.localeCompare(x.d)),cols:ds.map(d=>({n:nice(d,{weekday:'short'}),on:e=>e.d===d,now:d===now})),name:nice(a,{day:'numeric',month:'short'})+' – '+nice(ds[6],{day:'numeric',month:'short'}),end:ds[6]>=now}}
  const m=month(),d=local(m),len=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),cols=[];
  for(let a=1;a<=len;a+=7){const b=Math.min(a+6,len);cols.push({n:a===b?String(a):a+'–'+b,on:e=>{const x=+e.d.slice(8);return x>=a&&x<=b},now:m===now.slice(0,7)&&+now.slice(8)>=a&&+now.slice(8)<=b})}
  return{list:entries(m),cols,name:nice(m,{month:'long',year:'numeric'}),end:m>=now.slice(0,7)}}

function drawHome(){
  const m=month(),now=ymd(),cur=now.slice(0,7),list=entries(m),spend=list.filter(e=>!isInv(e)),tot=sum(spend),d=local(m),len=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),lim=limits(),used=usedOf(list);
  for(const e of $$('.mname'))e.textContent=nice(m,{month:'short',year:'numeric'});
  $$('.mn [data-s="1"]')[0].disabled=m>=cur;
  count(tot);$('inv').textContent=rs(sum(list.filter(isInv)));
  const L=lent(),D=add2(L,due);$('hdue').hidden=!L.length;$('hdue').lastChild.textContent=rs(D);drawDues(L,D);
  html('facts',[m===cur?['Today',rs(sum(spend.filter(e=>e.d===now)))]:null,['Per day',rs(Math.round(tot/(m===cur?+now.slice(8):len)))]].filter(Boolean).map(([a,b])=>`<span>${a} <b>${b}</b></span>`).join(''));
  if(!kept.has('goal'+!!lim)){kept.delete('goal'+!lim);kept.set('goal'+!!lim,1);$('goal').innerHTML=lim?'<div class="r sb"><span></span><span></span></div><div class="bar"><i></i></div>':'<button class="set" data-go="budget">Set a monthly budget</button>'}
  if(lim){const s=$$('#goal span');s[0].textContent=used>lim?rs(r2(used-lim))+' over budget':rs(r2(lim-used))+' budget left';s[1].textContent=Math.round(used/lim*100)+'% of '+rs(lim);$('goal').querySelector('i').style.width=Math.min(100,used/lim*100)+'%'}
  // days of the month
  const per={};for(const e of spend)per[e.d]=(per[e.d]||0)+e.a;const top=Math.max(1,...Object.values(per)),day=theDay();
  html('days',[...Array(len)].map((_,i)=>{const k=m+'-'+String(i+1).padStart(2,'0'),p=per[k]?Math.max(6,per[k]/top*100):0;return `<button data-d="${k}" ${k>now?'disabled':''} aria-pressed="${k===day}" aria-label="${nice(k,{weekday:'long',day:'numeric',month:'long'})}, ${rs(r2(per[k]||0))}">${nice(k,{weekday:'short'})}<span><svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="19" stroke="var(--line)"/>${p?`<circle cx="21" cy="21" r="19" stroke="var(--ring)" pathLength="100" stroke-dasharray="${p} 100"/>`:''}</svg><em>${i+1}</em></span></button>`}).join(''));
  const box=$('days'),sel=box.querySelector('[aria-pressed=true]');if(sel&&box.clientWidth&&dayKey!==day){box.scrollTo({left:sel.offsetLeft-box.offsetLeft-box.clientWidth/2+24,behavior:dayKey.startsWith(m)&&!calm()?'smooth':'auto'});dayKey=day}
  const td=list.filter(e=>e.d===day);
  html('today',!live?'':dayHead(dayName(day),td)+(td.map(item).join('')||`<p class="empty">Nothing added ${day===now?'today yet. Tap + to add your first kharcha.':'on this day.'}</p>`));
  // badges
  const B=[['Bills & recharge','Add kharcha on 7 days',new Set(list.map(e=>e.d)).size,7],['Shopping','Add 20 entries',list.length,20],[INV,'Invest in SIP',list.some(isInv)?1:0,1],['Other','Stay inside your budget',lim&&list.length&&used<=lim?1:0,1]],ok=B.filter(b=>b[2]>=b[3]).length;
  html('bpill',`<svg viewBox="0 0 24 24" style="width:17px;height:17px;stroke-width:3"><path d="m5 12 5 5 9-11"/></svg>${ok}/4 badges`);
  $('bn').textContent=ok+' / 4';
  html('blist',B.map(([c,t,n,k])=>`<div class="bdg">${icon(c)}<span>${t}<small>${n>=k?(c==='Other'?'On track so far':'Done'):c==='Other'?(lim?used>lim?'Over budget this month':'Add an entry to start':'Set a budget first'):k>1?`${n} of ${k}`:'Not yet this month'}</small></span><i class="${n>=k?'on':''}"><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-11"/></svg></i></div>`).join(''));
}
function drawRecap(){
  const P=period(),spend=P.list.filter(e=>!isInv(e)),tot=sum(spend),inv=sum(P.list.filter(isInv)),lim=limits();
  $('rt').textContent=st.per==='Week'?'Weekly recap':'Monthly recap';seg('per',['Week','Month'],st.per);
  $('range').textContent=P.name;$$('[data-p="1"]')[0].disabled=P.end;$('rtot').textContent=rs(tot);
  $('rsub').textContent=[spend.length+(spend.length===1?' entry':' entries'),st.per==='Month'&&lim?Math.round(usedOf(P.list)/lim*100)+'% of budget':'',inv?'SIP '+rs(inv)+' separate':''].filter(Boolean).join(' · ');
  const by={};for(const e of spend)(by[e.c]??=[]).push(e);const order=Object.keys(by).map(c=>[c,sum(by[c]),by[c].length]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
  const sums=P.cols.map(c=>sum(spend.filter(c.on))),top=Math.max(...sums);
  html('cols',P.cols.map((c,i)=>{const l=spend.filter(c.on),H=top?sums[i]/top*132:0;return `<div class="col ${c.now?'now':''}"><small>${sums[i]?short(sums[i]):''}</small><div class="stk" style="--i:${i}">${order.map(([k])=>{const v=sum(l.filter(e=>e.c===k));return v?`<i style="height:${v/sums[i]*H}px;background:${tint(k)}"></i>`:''}).join('')}${top&&sums[i]===top&&sums.indexOf(top)===i&&order.length?'<svg viewBox="0 0 24 18" style="color:#fff;filter:drop-shadow(0 0 1px #0008)"><path d="M7 4v3M17 4v3M6 11c2 4 10 4 12 0"/></svg>':''}</div><b>${c.n}</b></div>`}).join(''));
  html('bycat',order.map(([c,v,n])=>`<button class="item" data-c="${esc(c)}" aria-label="Open ${esc(lab(c))}, ${rs(v)}">${icon(c)}<span>${esc(lab(c))}<small>${n} ${n>1?'entries':'entry'}</small><div class="bar" style="--c:${tint(c)}"><i style="width:${v/tot*100}%"></i></div></span><b>${rs(v)}</b>${CH}</button>`).join('')||'<p class="empty">No kharcha in this period.</p>');
  const paid={};for(const e of spend)(paid[e.p||'Not noted']??=[]).push(e);
  html('modes',Object.entries(paid).map(([p,l])=>[p,sum(l),l]).sort((a,b)=>b[1]-a[1]).map(([p,v,l])=>{const k={};if(p==='Credit card')for(const e of l)(k[e.k||'Card not named']??=[]).push(e);
    return `<div class="mode"><span>${esc(p)}</span><b>${rs(v)}</b><div class="bar"><i style="width:${tot?v/tot*100:0}%"></i></div>${more(l)}</div>`+Object.entries(k).map(([n,x])=>`<div class="mode sub2"><span>${esc(n)}</span><b>${rs(sum(x))}</b>${more(x)}</div>`).join('')}).join('')||'<p class="empty">Totals for UPI, cash and each card show here.</p>');
  const fr=friends(spend);$('fsum').hidden=!fr;html('flist',fr);
  const q=st.q.trim().toLowerCase(),hit=q?P.list.filter(e=>[e.w,e.c,lab(e.c),e.p,e.k,e.f,e.a,e.full].join(' ').toLowerCase().includes(q)):P.list,dd={};for(const e of hit)(dd[e.d]??=[]).push(e);
  html('log',!live?'':Object.keys(dd).map(k=>dayHead(dayName(k),dd[k])+dd[k].map(item).join('')).join('')||`<p class="empty">${q?'No match in this period.':'No entries in this period.'}</p>`);
  $('csv').hidden=!dl||!P.list.length;
}
const more=l=>{const o=add2(l,e=>e.o);return o?`<small class="iv">+ ${rs(o)} lent to friends</small>`:''};
function friends(l){const g={},fl=l.filter(e=>e.c===PAL&&e.a>0),ft=sum(fl);for(const e of fl)(g[String(e.f||'').toLowerCase()]??=[]).push(e);
  return Object.values(g).map(x=>[x[0].f||'Name not added',sum(x),x.length]).sort((a,b)=>b[1]-a[1]).map(([n,v,k])=>`<div class="mode"><span>${esc(n)} <small>${k} ${k>1?'times':'time'}</small></span><b>${rs(v)}</b><div class="bar" style="--c:${tint(PAL)}"><i style="width:${v/ft*100}%"></i></div></div>`).join('')+(Object.keys(g).length>1?`<div class="mode"><b>All friends</b><b>${rs(ft)}</b></div>`:'')}

// Money friends will return, across every month until it is paid back
function drawDues(L,D){
  const g={};for(const e of L)if(due(e))(g[String(e.f||'').toLowerCase()]??=[]).push(e);
  $('dtot').textContent=rs(D);$('dsub').textContent=Object.keys(g).length?Object.keys(g).length+(Object.keys(g).length>1?' friends owe you':' friend owes you'):'All clear';
  if(!(document.activeElement?.id==='back'&&paying&&g[paying]))html('dlist',!live?'':Object.entries(g).map(([k,l])=>[k,l,add2(l,due)]).sort((a,b)=>b[2]-a[2]).map(([k,l,v])=>`<div class="ow"><div class="r"><i class="av" style="background:${TINT[[...k].reduce((t,x)=>t+x.codePointAt(0),0)%6]}">${esc([...(l[0].f||'?')][0].toUpperCase())}</i><h3 style="flex:1;overflow-wrap:anywhere">${esc(l[0].f||'Name not added')}</h3><b class="big">${rs(v)}</b></div>
    ${l.map(e=>`<button class="lnd" data-id="${esc(e.id)}" data-m="${esc(e.d.slice(0,7))}"><span>${esc(e.w||'Friends')} · ${esc(dayName(e.d))}</span><b>${rs(due(e))}</b></button>`).join('')}
    ${paying===k?`<form class="r" data-k="${esc(k)}"><input class="f" id="back" inputmode="decimal" value="${v}" aria-label="Amount paid back"><button class="go" style="width:auto;padding:0 20px;flex:none">Got it</button></form>`:`<button class="go" data-pay="${esc(k)}">Paid back</button>`}</div>`).join('')||'<p class="empty">Nobody owes you right now. When you pay for a friend, choose Friends, then “To get back”.</p>');
  const S=L.filter(e=>!due(e)).reverse().slice(0,10);$('dset').hidden=!S.length;html('dold',S.map(e=>item(e).replace('<small>',`<small>${esc(dayName(e.d))} · `)).join(''));
}
async function settle(k,raw){
  const l=lent().filter(e=>due(e)&&String(e.f||'').toLowerCase()===k),v=add2(l,due),a=read(raw),name=l[0]?.f||'your friend';
  if(!l.length)return;if(!(a>0)){toast('Type the amount you got back.');return}if(a>v){toast(`${name} owes you ${rs(v)}.`);return}
  let left=a;const now={},was={};for(const e of l){if(left<=0)break;const p=Math.min(left,due(e)),m='m-'+e.d.slice(0,7);left=r2(left-p);(now[m]??={})[e.id]={r:r2(e.r+p)};(was[m]??={})[e.id]={r:e.r}}
  const save=x=>Promise.all(Object.entries(x).map(([m,e])=>write(m,{e})));
  paying='';document.activeElement?.blur?.();kept.delete('dlist');render();
  try{await save(now);cheer(PAL);toast(a<v?`${rs(a)} back from ${name}, ${rs(r2(v-a))} left`:`${name} paid back ${rs(a)}`,()=>save(was))}catch(x){failed(x)}}

// Ticket cards
const all=()=>[...new Set([...cats(),...entries(month()).map(e=>String(e.c))])];
const box3=$('cards3');
function tilt(){const w=264,x=box3.scrollLeft,i=Math.max(0,Math.min(box3.children.length-1,Math.round(x/w)));
  [...box3.children].forEach((t,k)=>{const o=Math.max(-2,Math.min(2,k-x/w));t.firstChild.style.transform=calm()?'':`translateY(${Math.abs(o)*10}px) rotate(${o*4.5}deg)`;t.classList.toggle('on',k===i)});return i}
function toCard(c,smooth){const i=all().indexOf(c);if(i<0)return;st.shelf=c;box3.scrollTo({left:i*264,behavior:smooth&&!calm()?'smooth':'auto'});tilt()}
function drawShelf(){const list=entries(month()),A=all();if(!A.includes(st.shelf))st.shelf=A[0];const c=st.shelf,mine=list.filter(e=>e.c===c);
  if(html('cards3',A.map(k=>{const l=list.filter(e=>e.c===k);return `<div class="tk"><div class="${dark(tint(k))?'dk':''}" style="${paint(k)}"><h2>${esc(lab(k))}</h2>${art(k)}<div class="ft"><span>${l.length} ${l.length===1?'entry':'entries'}</span><i class="bc"></i><span>${rs(sum(l))}</span></div></div></div>`}).join(''))&&box3.clientWidth)toCard(c);
  html('dots',A.map(k=>`<i class="${k===c?'on':''}"></i>`).join(''));$('sprev').disabled=A[0]===c;$('snext').disabled=A.at(-1)===c;
  $('sadd').textContent='+ Add to '+lab(c);$('sadd').disabled=!live;
  html('slist',!live?'':(c===PAL?`<button class="mode due" data-go="dues" style="width:100%;text-align:start"><b class="iv">To get back from friends</b><b class="iv">${rs(add2(lent(),due))}</b></button>`+friends(mine):'')+(mine.map(e=>item(e).replace('<small>',`<small>${esc(dayName(e.d))} · `)).join('')||`<p class="empty">Nothing in ${esc(lab(c))} this month.</p>`))}
box3.addEventListener('scroll',()=>{if(!box3.clientWidth)return;const k=all()[tilt()];if(k&&k!==st.shelf){st.shelf=k;drawShelf()}},{passive:true});
const hop=n=>{const A=all(),k=A[A.indexOf(st.shelf)+n];if(k){toCard(k,true);drawShelf()}};
$('sprev').onclick=()=>hop(-1);$('snext').onclick=()=>hop(1);box3.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();hop(e.key==='ArrowRight'?1:-1)}};

function drawForm(){
  const a=read(st.amount),c=st.cat||'Other',now=ymd();
  html('pv',`<div class="fit"><h2>${st.cat?esc(lab(c)):'Pick a category'}</h2><b class="big" style="--n:${rs(a>0?a:0).length}">${rs(a>0?a:0)}</b><span class="pill">${st.when==='Other date'?st.date?esc(dayName(st.date)):'Pick a date':st.when}</span></div>${art(c)}`);$('pv').style.cssText=paint(c);
  html('pre',QUICK.map(n=>`<button type="button" data-q="${n}">₹${n}</button>`).join(''));for(const b of $('pre').children)b.setAttribute('aria-pressed',+b.dataset.q===a);
  seg('cats',st.cat&&!cats().includes(st.cat)?[...cats(),st.cat]:cats(),st.cat);seg('pays',PAY,st.pay);seg('whens',WHEN,st.when);
  $('kbox').hidden=st.pay!=='Credit card';seg('cards',recent('k').slice(0,8),st.card);$('fbox').hidden=st.cat!==PAL;seg('pals',recent('f').slice(0,12),st.friend);seg('owe',['My treat','To get back'],st.owe);$('obox').hidden=st.owe!=='To get back';
  const ow=st.owed.trim()?read(st.owed):a;$('owed').placeholder=a>0?String(a):'Full amount';$('osub').textContent=a>0&&ow>0&&ow<=a?`${rs(r2(a-ow))} counts in your kharcha.${st.edit?.r?` ${rs(st.edit.r)} already paid back.`:''}`:'';
  $('dbox').hidden=st.when!=='Other date';$('date').max=now;
  $('ftitle').textContent=st.edit?'Edit expense':'New expense';$('save').textContent=st.edit?'Save changes':st.cat===INV?'Add investment':'Add expense';$('del').hidden=!st.edit;$('save').disabled=!live;
}
function drawBudget(){const list=entries(month()),tot=sum(list.filter(e=>!isInv(e)));
  // rows are kept, so a field being typed in is never rebuilt
  const A=all().filter(c=>c!==INV).concat(INV);
  if(catKey!==A.join('|')){catKey=A.join('|');const rows=A.map((c,i)=>`<div class="cat">${icon(c)}<span>${esc(lab(c))}<small></small></span>${cats().includes(c)?`<input class="f" id="b${i}" data-c="${esc(c)}" inputmode="decimal" placeholder="${c===INV?'No target':'No limit'}" aria-label="Monthly ${c===INV?'target':'limit'} for ${esc(lab(c))}">`:'<i></i>'}<div class="bar" style="--c:${tint(c)}"><i></i></div>${extra().includes(c)?`<button class="txt" data-rm="${esc(c)}">Remove category</button>`:''}</div>`);$('invs').innerHTML=rows.pop();$('buds').innerHTML=rows.join('')}
  A.forEach((c,i)=>{const iv=c===INV,r=iv?$('invs').firstChild:$('buds').children[i],s=sum(list.filter(e=>e.c===c)),b=cats().includes(c)?+budgets()[c]||0:0,f=r.querySelector('input'),t=r.querySelector('small');
    t.textContent=iv?rs(s)+' invested'+(b?s>=b?', target reached':`, ${rs(r2(b-s))} to go`:''):rs(s)+' spent'+(b?s>b?`, ${rs(r2(s-b))} over`:`, ${rs(r2(b-s))} left`:'');t.className=!iv&&b&&s>b?'over':'';
    r.querySelector('.bar i').style.width=Math.min(100,b?s/b*100:iv?(s?100:0):tot?s/tot*100:0)+'%';
    if(f&&f!==document.activeElement)f.value=b?b.toLocaleString('en-IN'):''})}
// Backup: one file with every entry, limit and category
const LOCAL=document.documentElement.hasAttribute('data-local');
let backed=0;try{backed=+localStorage.getItem('kharcha.backed')||0}catch{}
const count2=()=>months().reduce((t,m)=>t+entries(m).length,0);
function drawBackup(){$('bsave').hidden=!dl||!live;$('bload').disabled=!live;$('nudge').hidden=!LOCAL||count2()<15||Date.now()-backed<30*864e5}
$('bsave').onclick=async()=>{const data=JSON.stringify({app:'daily-kharcha',v:1,docs});
  try{await dl.save({filename:`kharcha-backup-${ymd()}.json`,data});backed=Date.now();try{localStorage.setItem('kharcha.backed',backed)}catch{}drawBackup();toast('Backup saved')}catch{toast('The backup was not saved.')}};
$('bload').onclick=()=>$('bfile').click();
const text=(v,n)=>String(v??'').slice(0,n), cash=v=>{const x=r2(+v);return x>0&&x<1e12?x:0};
$('bfile').onchange=async()=>{const file=$('bfile').files[0];$('bfile').value='';if(!file||!live)return;
  let b;try{b=JSON.parse(await file.text())}catch{}
  if(b?.app!=='daily-kharcha'||!b.docs||typeof b.docs!=='object'){toast('That is not a Daily kharcha backup file.');return}
  let n=0;try{
    for(const[key,doc]of Object.entries(b.docs)){if(!/^m-\d{4}-\d\d$/.test(key)||!doc?.e)continue;const e={};
      for(const[id,x]of Object.entries(doc.e)){if(!/^[a-z0-9]{4,40}$/i.test(id)||docs[key]?.e?.[id]||!x||!cash(x.a)||!/^\d{4}-\d\d-\d\d$/.test(x.d)||x.d.slice(0,7)!==key.slice(2)||!x.c)continue;
        e[id]={d:x.d,a:cash(x.a),c:text(x.c,24),w:text(x.w,80),p:text(x.p,30),k:text(x.k,30),f:text(x.f,30),o:cash(x.o),r:cash(x.r),t:+x.t||0}}
      const k=Object.keys(e).length;if(k){await write(key,{e});n+=k}}
    const S=b.docs.settings||{},budgets2={};for(const[c,v]of Object.entries(S.budgets||{}))if(cash(v)&&!budgets()[c]&&c!=='__proto__')budgets2[text(c,24)]=cash(v);
    const more2=(Array.isArray(S.cats)?S.cats:[]).map(c=>text(c,24)).filter(c=>c&&!cats().some(x=>same(x,c)));
    if(Object.keys(budgets2).length||more2.length)await write('settings',{budgets:budgets2,cats:[...extra(),...new Set(more2)]});
    toast(n?`${n} ${n>1?'entries':'entry'} restored`:'Nothing new in that backup.')
  }catch(x){failed(x)}};
function render(){if(!VIEWS.includes(st.v))st.v='home';document.body.dataset.v=st.v;for(const b of $('tabs').children)b.setAttribute('aria-current',b.dataset.t===st.v);
  drawHome();drawRecap();drawShelf();drawForm();drawBudget();drawBackup()}
function go(v){if(v!=='new')st.from=v;st.v=v;dayKey='';render();if(v==='shelf'||v==='home')toCard(st.shelf);scrollTo(0,0)}

function fields(){for(const k of['amount','what','card','friend','owed','date'])$(k).value=st[k];$('search').value=st.q}
function clear(){Object.assign(st,{edit:null,amount:'',what:'',card:'',friend:'',owe:'My treat',owed:'',cat:'',when:'Today',date:'',pay});$('err').textContent='';fields()}
const setWhen=d=>{st.when=d===ymd()?'Today':d===plus(ymd(),-1)?'Yesterday':'Other date';st.date=$('date').value=d};
function add(c){if(st.edit)clear();if(c)st.cat=c;if(st.v==='home'&&!st.amount)setWhen(theDay());go('new')}
function startEdit(id,m){const e=entries(m).find(x=>x.id===id);if(!e)return;
  const raw=docs['m-'+m].e[id];Object.assign(st,{edit:{...raw,id},amount:String(e.full),owe:e.o?'To get back':'My treat',owed:e.o&&e.o<e.full?String(e.o):'',what:e.w||'',cat:e.c,pay:e.p||'',card:e.k||'',friend:e.f||''});$('err').textContent='';fields();setWhen(e.d);go('new')}
// The logo flies into the money pot
function fly(c){if(calm())return;const f=$('fly'),g=$('gul').getBoundingClientRect();if(!g.width)return;f.innerHTML=icon(c);f.hidden=false;const x=innerWidth/2-32,y=innerHeight-150,X=g.left+g.width/2-32,Y=g.top+10;
  f.animate([{transform:`translate(${x}px,${y}px) scale(.6)`},{transform:`translate(${(x+X)/2-50}px,${Math.min(y,Y)+40}px) scale(1.25) rotate(-14deg)`,offset:.55},{transform:`translate(${X}px,${Y}px) scale(.25) rotate(20deg)`}],{duration:850,easing:'cubic-bezier(.4,0,.3,1)'}).onfinish=()=>f.hidden=true}
let ct;function cheer(c){fly(c);$('gul').classList.add('rain');clearTimeout(ct);ct=setTimeout(()=>$('gul').classList.remove('rain'),2600)}

$('form').onsubmit=async ev=>{ev.preventDefault();if(!live)return;
  const a=read(st.amount),d=st.when==='Today'?ymd():st.when==='Yesterday'?plus(ymd(),-1):$('date').value;
  const back=st.cat===PAL&&st.owe==='To get back',o=!back?0:st.owed.trim()?read(st.owed):a;
  const bad=!(a>0)?['Type an amount, such as 250.','amount']:!st.cat?['Tap a category.']:!/^\d{4}-\d\d-\d\d$/.test(d)?['Pick a date.','date']:d>ymd()?['That date is in the future.','date']:back&&!st.friend.trim()?['Type your friend’s name.','friend']:back&&!(o>0&&o<=a)?['The amount to get back can’t be more than you paid.','owed']:null;
  $('err').textContent=bad?bad[0]:'';if(bad){if(bad[1])$(bad[1]).focus();else $('cats').scrollIntoView({block:'center'});return}
  const old=st.edit,keep={...st},id=old?.id||Date.now().toString(36)+Math.random().toString(36).slice(2,7);
  const typed=$('friend').value.trim(),pal=recent('f').find(x=>same(x,typed))||typed;
  const e={d,a,c:st.cat,w:$('what').value.trim(),p:st.pay,k:st.pay==='Credit card'?$('card').value.trim():'',f:st.cat===PAL?pal:'',o,r:Math.min(o,+old?.r||0),t:old?.t||Date.now()};
  if(!old){pay=st.pay;try{localStorage.setItem('kharcha.pay',pay)}catch{}}
  clear();st.m=d.slice(0,7)===ymd().slice(0,7)?null:d.slice(0,7);st.day=d;document.activeElement?.blur?.();
  go(old?st.from:'home');
  try{await put(id,e);if(old&&old.d.slice(0,7)!==d.slice(0,7))await drop(id,old.d.slice(0,7));if(!old)cheer(e.c);toast(old?'Changes saved':`${rs(a)} ${o?`paid, ${rs(o)} to get back from ${e.f}`:e.f?`spent on ${e.f}`:`added to ${lab(e.c)}`}`,old?null:()=>drop(id,d.slice(0,7)))}
  catch(x){failed(x);if(!st.amount&&!st.edit){st={...keep,m:st.m,day:st.day};fields();go('new')}}};
$('cancel').onclick=()=>{clear();go(st.from)};
$('del').onclick=async()=>{const{id,...e}=st.edit;clear();go(st.from);try{await drop(id,e.d.slice(0,7));toast(`${rs(e.a)} deleted`,()=>put(id,e))}catch(x){failed(x)}};
$('undo').onclick=async()=>{const f=undoFn;$('toast').hidden=true;try{await f?.()}catch(x){failed(x)}};
const pick=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){f(b.dataset,b);}};
pick('cats',d=>{st.cat=d.x;$('err').textContent='';render();if(d.x===PAL)$('fbox').scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'})});
pick('pays',d=>{st.pay=st.pay===d.x?'':d.x;render()});pick('whens',d=>{st.when=d.x;render()});
pick('cards',d=>{st.card=$('card').value=d.x;render()});pick('pals',d=>{st.friend=$('friend').value=d.x;render()});
pick('owe',d=>{st.owe=d.x;render()});for(const b of $$('.hf'))b.onclick=()=>{const a=read(st.amount);st.owed=$('owed').value=b.dataset.h==='1'||!(a>0)?'':String(r2(a/2));render()};
pick('dold',d=>startEdit(d.id,d.m));
$('dback').onclick=()=>{paying='';kept.delete('dlist');go('home')};
$('dlist').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.pay!=null){paying=b.dataset.pay;kept.delete('dlist');render();$('back').focus();$('back').select()}else if(b.dataset.id)startEdit(b.dataset.id,b.dataset.m)};
$('dlist').onsubmit=e=>{e.preventDefault();settle(e.target.dataset.k,$('back').value)};
pick('pre',d=>{st.amount=$('amount').value=d.q;render()});
for(const b of $$('.step button'))b.onclick=()=>{const v=Math.max(0,r2((read(st.amount)||0)+ +b.dataset.n));st.amount=$('amount').value=v?String(v):'';render()};
for(const k of['amount','what','card','friend','owed','date'])$(k).oninput=()=>{st[k]=$(k).value;drawForm()};
$('search').oninput=()=>{st.q=$('search').value;drawRecap()};
pick('tabs',d=>d.t==='new'?add():go(d.t));pick('days',d=>{st.day=d.d;render()});$('bpill').onclick=()=>go('badges');
pick('per',d=>{st.per=d.x;render()});pick('bycat',d=>{st.shelf=d.c;if(st.per==='Week'){const m=theDay().slice(0,7);st.m=m===ymd().slice(0,7)?null:m}go('shelf')});
$('sadd').onclick=()=>add(st.shelf);
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){const v=b.dataset.go;if(v==='all'){go('recap');$('all').scrollIntoView()}else go(v)}});
for(const i of['today','log','slist'])pick(i,d=>startEdit(d.id,d.m));
const shift=n=>{const d=local(month());d.setMonth(d.getMonth()+n);const m=ymd(d).slice(0,7);if(m>ymd().slice(0,7))return;st.m=m===ymd().slice(0,7)?null:m;st.day=null;render()};
for(const b of $$('.mn button'))b.onclick=()=>shift(+b.dataset.s);
for(const b of $$('[data-p]'))b.onclick=()=>{const n=+b.dataset.p;if(st.per==='Month')return shift(n);let d=plus(monday(theDay()),7*n+(n<0?6:0));if(d>ymd())d=ymd();st.day=d;const m=d.slice(0,7);st.m=m===ymd().slice(0,7)?null:m;render()};
for(const box of[$('buds'),$('invs')]){box.addEventListener('change',async e=>{const c=e.target.dataset.c;if(!c||!live)return;const raw=e.target.value.trim(),v=raw?read(raw):0;
  if(Number.isNaN(v)){toast('Type the limit as a number, such as 5000.');render();return}
  if(v===(+budgets()[c]||0))return;
  try{await write('settings',{budgets:{[c]:v||null}})}catch(x){failed(x)}});
box.addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
box.addEventListener('focusout',()=>setTimeout(render))}
$('buds').onclick=async e=>{const c=e.target.dataset.rm;if(!c||!live)return;const old=extra();try{await write('settings',{cats:old.filter(x=>x!==c)});toast(`${c} removed`,()=>write('settings',{cats:[...extra(),c]}))}catch(x){failed(x)}};
$('cform').onsubmit=async e=>{e.preventDefault();const c=$('cname').value.trim();if(!c||!live)return;if(cats().some(x=>same(x,c)||same(lab(x),c))){toast('You already have that category.');return}
  $('cname').value='';try{await write('settings',{cats:[...extra(),c]})}catch(x){$('cname').value=c;failed(x)}};
$('csv').onclick=async()=>{const q=s=>{s=String(s??'');if(/^[=+\-@]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'},P=period();
  const data='\ufeffDate,Type,Amount,Category,What for,Paid by,Card,Friend,To get back,Paid back\r\n'+[...P.list].reverse().map(e=>[e.d,isInv(e)?'Investment':'Kharcha',e.full,q(lab(e.c)),q(e.w),q(e.p),q(e.k),q(e.f),e.o,e.r].join()).join('\r\n');
  try{await dl.save({filename:`kharcha-${st.per==='Week'?'week-'+monday(theDay()):month()}.csv`,data})}catch{toast('The file was not saved.')}};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){left=Date.now();if(getPin())document.body.classList.add('away');return}
  if(getPin()&&$('lock').hidden&&left&&Date.now()-left>=AWAY)askPin();
  document.body.classList.remove('away');render()});
addEventListener('resize',()=>{if(box3.clientWidth)toCard(st.shelf)});

const say=t=>{$('note').textContent=t;$('note').hidden=!t};
// The free version keeps everything in this browser, on this device
function onDevice(){const KEY='kharcha.v1';let tell;
  const load=()=>{const x=localStorage.getItem(KEY);return x?JSON.parse(x):{}};
  const merge=(a,b)=>{for(const k of Object.keys(b))if(a[k]&&b[k]&&typeof a[k]==='object'&&typeof b[k]==='object'&&!Array.isArray(b[k]))merge(a[k],b[k]);else a[k]=b[k]};
  const send=()=>{const d=load();tell({docs:Object.keys(d).map(id=>({id,data:()=>d[id]})),metadata:{fromCache:false}})};
  const save=d=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{throw{code:'quota_exceeded'}}send();navigator.storage?.persist?.().catch(()=>{})};
  addEventListener('storage',e=>{if(e.key===KEY)send()});
  dl={save:async({filename,data})=>{const type=filename.endsWith('.csv')?'text/csv':'application/json',f=new File([data],filename,{type});
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}
    const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}};
  return{doc:id=>({get:async()=>({exists:id in load()}),set:async x=>{const d=load();d[id]=x;save(d)},update:async x=>{const d=load();if(!d[id])throw{code:'invalid_argument'};merge(d[id],x);save(d)}}),onSnapshot:f=>{tell=f;send()}}}
async function connect(){
  if(LOCAL){$('bsub').textContent='Your entries are kept only on this device. Save a backup now and then, and restore it here or on another phone. Restoring only adds what is missing.';
    try{col=onDevice();col.onSnapshot(s=>{docs=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));live=true;say('');render()})}
    catch{live=false;say('This browser is not letting the app save. Turn off private browsing, or try another browser.');render()}
    return}
  if(!window.claude?.use){say('Open this page in Claude to save your kharcha.');return}
  let timer=setTimeout(()=>say('Still trying to reach your saved kharcha. Check your connection.'),10000);
  claude.use('downloads').then(x=>{dl=x;render()}).catch(()=>{});
  const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]), id=await user?.id();
  if(!db||!id){clearTimeout(timer);say('Sign in to Claude to save your kharcha here.');return}
  col=db.collection('data/users/'+id);
  col.onSnapshot(s=>{docs=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));
    if(!s.metadata.fromCache){clearTimeout(timer);live=true;say('')}
    render()},()=>{clearTimeout(timer);live=false;say('Your kharcha can’t be reached now. Close this page and open it again.');render()});
}
// PIN lock: keeps people who pick up this phone out of the app. Entries themselves are not encrypted
const AWAY=6e4, PKEY='kharcha.pin', TKEY='kharcha.tries';
let left=0, typed='', busy=false, pinStep=null, waitT, opened=false;
const stored=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const getPin=()=>{const p=LOCAL&&stored(PKEY);return p?.h&&p.s?p:null};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const unhex=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16));
async function hashPin(pin,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(salt),iterations:200000},k,256))}
function pinDots(){$('pdots').querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i<typed.length));$('pdots').setAttribute('aria-label',typed.length+' of 4 digits')}
function padOn(){const n=Math.ceil(((stored(TKEY)?.until||0)-Date.now())/1000),stop=pinStep?.check&&n>0;
  clearTimeout(waitT);for(const b of $$('#pad [data-n]'))b.disabled=!!stop;
  if(stop){$('lmsg').textContent=`Too many wrong tries. Wait ${n>90?Math.ceil(n/60)+' minutes':n+' seconds'}.`;waitT=setTimeout(padOn,1000)}
  else if(/^Too many/.test($('lmsg').textContent))$('lmsg').textContent='';
  return!stop}
// One screen for every PIN step. check: compare with the saved PIN. alt: label of the corner button
function pinScreen(step){pinStep=step;typed='';$('ltitle').textContent=step.title;$('lmsg').textContent=step.msg||'';$('lalt').textContent=step.alt;
  $('pad').hidden=$('pdots').hidden=false;$('lreset').hidden=true;$('toast').hidden=true;$('lock').hidden=false;
  for(const e of document.body.children)if(e.id!=='lock'&&e.tagName!=='SCRIPT')e.inert=true;
  document.documentElement.style.overflow='hidden';pinDots();padOn();$('ltitle').focus()}
function closePin(){clearTimeout(waitT);pinStep=null;typed='';$('lock').hidden=true;for(const e of document.body.children)e.inert=false;document.documentElement.style.overflow=''}
function askPin(){pinScreen({title:'Enter your PIN',alt:'Forgot?',check:true,ok:()=>{closePin();open2()}})}
function open2(){if(opened)return;opened=true;connect().catch(()=>say('Your kharcha can’t be reached now. Close this page and open it again.'))}
function gate(){drawPin();if(getPin())askPin();else open2()}
async function digit(n){
  if(!pinStep||busy||$('pad').hidden||typed.length>3||!padOn())return;
  typed+=n;pinDots();if(typed.length<4){if($('lmsg').dataset.err){$('lmsg').textContent='';delete $('lmsg').dataset.err}return}
  const pin=typed,step=pinStep;busy=true;
  try{
    await new Promise(r=>setTimeout(r,120));
    if(step.check){const p=getPin();
      if(p&&await hashPin(pin,p.s)!==p.h){const t=(stored(TKEY)?.n||0)+1;
        localStorage.setItem(TKEY,JSON.stringify({n:t,until:t>=5?Date.now()+Math.min(30*2**(t-5),900)*1000:0}));
        typed='';pinDots();$('lmsg').textContent='Wrong PIN. Try again.';$('lmsg').dataset.err=1;padOn();return}
      localStorage.removeItem(TKEY)}
    await step.ok(pin)
  }catch{typed='';pinDots();$('lmsg').textContent='That did not work. Try again.'}
  finally{busy=false}}
function newPin(){pinScreen({title:'Choose a 4-digit PIN',alt:'Cancel',ok:a=>pinScreen({title:'Type it again',alt:'Cancel',ok:async b=>{
  if(a!==b){newPin();$('lmsg').textContent='Those did not match. Choose again.';return}
  const s=hex(crypto.getRandomValues(new Uint8Array(16))),h=await hashPin(a,s);localStorage.setItem(PKEY,JSON.stringify({s,h}));
  closePin();drawPin();toast('PIN lock is on. Save a backup too, in case you forget it.')}})})}
function drawPin(){if(!LOCAL||!globalThis.crypto?.subtle)return;const on=!!getPin();$('pinsec').hidden=false;$('pinoff').hidden=!on;$('pinon').textContent=on?'Change PIN':'Set a PIN';
  $('pinsub').textContent=on?'PIN lock is on. The app asks for it when you open it, or come back after a minute away.':'Ask for a 4-digit PIN when the app opens. If you forget it, you will need a backup to get your entries back.'}
$('pinon').onclick=()=>getPin()?pinScreen({title:'Enter your current PIN',alt:'Cancel',check:true,ok:newPin}):newPin();
$('pinoff').onclick=()=>pinScreen({title:'Enter your PIN to turn it off',alt:'Cancel',check:true,ok:()=>{localStorage.removeItem(PKEY);closePin();drawPin();toast('PIN lock is off')}});
$('pad').onclick=e=>{const b=e.target.closest('[data-n]');if(b)digit(b.dataset.n)};
$('lback').onclick=()=>{if(!busy){typed=typed.slice(0,-1);pinDots()}};
$('lalt').onclick=()=>{if(busy)return;if(pinStep.alt==='Cancel'){closePin();return}
  $('pad').hidden=$('pdots').hidden=true;$('ltitle').textContent='Forgot your PIN?';$('lmsg').textContent='';$('lwarn').textContent='The PIN can’t be recovered. You can erase everything in this app on this device, then restore your backup file from Budget. Without a backup, your entries are gone for good.';$('lerase').textContent='Erase and start again';delete $('lerase').dataset.sure;$('lreset').hidden=false;$('ltitle').focus()};
$('lkeep').onclick=askPin;
$('lerase').onclick=()=>{const b=$('lerase');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Yes, erase all my entries';return}
  for(const k of['kharcha.v1',PKEY,TKEY,'kharcha.backed'])localStorage.removeItem(k);location.reload()};
addEventListener('keydown',e=>{if(!pinStep||e.ctrlKey||e.metaKey||e.altKey)return;if(/^\d$/.test(e.key)){e.preventDefault();digit(e.key)}else if(e.key==='Backspace')$('lback').click();else if(e.key==='Escape'&&pinStep.alt==='Cancel')$('lalt').click()});
function start(d){if(d?.st)st={...st,...d.st};fields();render();toCard(st.shelf);tilt();gate()}
window.claude?.hot?.snapshot(()=>({st}));
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
}

if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
