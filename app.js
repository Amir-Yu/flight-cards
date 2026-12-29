// fee:[y1,later] monthly; e:[reg,fx,gov] ILS value per ILS; fxf:[y1,later]
const $=i=>document.getElementById(i);
function cards(p){
 const el=p.pv/100, fly=(a,b,c)=>[a,b,c].map(x=>el/x), pct=(a,b)=>[a/100,a/100,b/100];
 const y=p.yr, sf=r=>p.sf/r;
 const am=el*50/6/60; // ILS value per ILS via El Al transfer
 return [
 {n:"FlyCard (ישראכרט)",fee:19.9,e:fly(5,5,10),fxf:2.5,cap:30000,gift:1},
 {n:"FlyCard Premium Select",fee:y==1?20.9:27.9,e:fly(4.5,4.5,9),fxf:2.2,cap:30000,gift:1,note:"בשנה הראשונה 20.90 ₪, למצטרפים עד 31.12.2026",tip:"לפני שמחליטים: ההנחה בשנה הראשונה מסתיימת ב-31.12.2026."},
 {n:"FlyCard Premium",fee:38.9,e:fly(4,3,8),fxf:1.8,cap:30000,gift:1,ok:t=>t>10000||p.reg/4+p.fx/3+p.gov/8>=2600,why:"דורש מעל 10,000 ₪ בחודש, 2,600 נקודות או מעמד יוקרה"},
 {n:"FlyCard Premium Amex",fee:40,e:fly(4,3,8),fxf:y==1?1.25:2.5,cap:30000,gift:1},
 {n:"FlyAll (כאל)",fee:y==1?0:17.9,e:y==1?pct(1,.5):pct(.75,.38),fxf:y==1?1:2.5,note:"שנה ראשונה פטור אם יש חיוב של 1 ₪ בחודש. אחר כך המקורות חלוקים: 17.90 או 19.90 ₪",tip:"לפני שמחליטים: המחיר משנה שנייה לא ודאי. המקורות חלוקים בין 17.90 ל-19.90 ₪, והמחשבון מניח 17.90."},
 {n:"FlyAll Premium (כאל)",fee:y==1?0:24.9,e:y==1?pct(1.2,.6):pct(1,.5),fxf:y==1?1:1.8,note:"שנה ראשונה פטור אם יש חיוב של 1 ₪ בחודש. אחר כך המקורות חלוקים: 24.90 או 28.90 ₪",tip:"לפני שמחליטים: המחיר משנה שנייה לא ודאי. המקורות חלוקים בין 24.90 ל-28.90 ₪, והמחשבון מניח 24.90."},
 {n:"SkyMax (מקס)",fee:y==1?0:19.9,e:[1/160,1/160,1/320],fxf:2.8,note:"12 החודשים הראשונים פטור"},
 {n:"SkyMax Premium (מקס)",fee:y==1?0:29.9,e:[1/130,1/130,1/260],fxf:1.9,ok:t=>t>=8000,why:"דורש 8,000 ₪ בחודש",note:"12 החודשים הראשונים פטור"},
 {n:"SuperFly (ישראייר)",fee:y==1?0:17.9,e:[sf(500),sf(500)*1.15,sf(500)],fxf:2.2,cap:30000,note:"שנה ראשונה פטור"},
 {n:"SuperFly Premium",fee:24.9,e:[sf(333),sf(333)*1.25,sf(333)],fxf:1.5,cap:45000,note:"משלמים מהחודש הראשון"},
 {n:"אמקס פלטינה",fee:32.9*3.29,e:[am,am,am/3],fxf:2.5,amex:1,note:"32.90$ לחודש"},
 {n:"הייטקזון קאשבק (כאל)",fee:0,e:(y==1?[1,1,.5]:[.8,.8,.4]).map(x=>x/100*p.hz),fxf:1,note:"לחברי מועדון הייטקזון בלבד. הנקודות למימוש באתר הייטקזון",tip:"לפני שמחליטים: שווי נקודה של 1 ₪ לא מובטח בתקנון. הכרטיס לחברי המועדון בלבד, והנקודות ממומשות רק באתר המועדון, עד 31 במרץ של השנה העוקבת."}
 ];
}
function calc(c,p){
 const gov=Math.min(p.gov,c.cap||Infinity);
 let earn;
 if(c.amex){ // first 240 ILS per cycle earn nothing; double on abroad/wallet up to 20,000
  const base=Math.max(0,p.reg-240), dbl=Math.min(20000,p.fx+(p.wal?base:0));
  earn=(base+p.fx+dbl)*c.e[0]+gov*c.e[2];
 } else earn=p.reg*c.e[0]+p.fx*c.e[1]+gov*c.e[2];
 earn*=12;
 const fee=c.fee*12, fxc=p.fx*12*c.fxf/100;
 let extra=0;
 if(c.amex) extra=p.cred;
 if(c.gift&&p.yr==1&&(p.reg+p.gov+p.fx)*3>=10000) extra=p.gift;
 return {...c,earn,fee,fxc,net:earn+extra-fee-fxc,pass:!c.ok||c.ok(p.reg+p.gov+p.fx)};
}
const f=v=>(v<0?"‎-":"")+Math.abs(Math.round(v)).toLocaleString("en")+" ₪";
function draw(){
 const p={};for(const k of ["reg","gov","fx","yr","pv","sf","cred","gift","hz"])p[k]=Math.max(0,+$(k).value||0);
 p.wal=$("wal").checked;
 const r=cards(p).map(c=>calc(c,p)).sort((a,b)=>b.pass-a.pass||b.net-a.net);
 const h=r.find(x=>x.n.startsWith("הייטקזון")), o=r.find(x=>x.pass&&x!==h);
 if(o&&h.net>o.net&&h.earn>0){const min=p.hz*(o.net+h.fee+h.fxc)/h.earn;if(min>0)h.tip+=` בהוצאה שלך, אם הנקודה שווה פחות מ-${min.toFixed(2)} ₪, ${o.n} עובר את הכרטיס.`}
 const [a,b]=r, max=Math.max(1,...r.map(x=>x.net));
 $("best").innerHTML=(a.net>0?`הכרטיס האטרקטיבי לך: <b>${a.n}</b>, כ-${f(a.net)} בשנה נטו.`:`בהוצאה הזו אף כרטיס לא מחזיר יותר ממה שהוא עולה. הקרוב ביותר: <b>${a.n}</b> (${f(a.net)}).`)+`<div class="mut">הבא בתור: ${b.n}, ${f(b.net)}.</div>`;
 $("rank").innerHTML=r.map(x=>`<div class="r ${x.pass?"":"no"}${x.tip?` has-tip" tabindex="0`:""}"><b>${x.n}${x.tip?" ⓘ":""}</b><span class="net" style="color:var(--${x.net<0?"bad":"good"})">${f(x.net)}</span><span style="grid-column:1/-1;font-size:13px">דמי כרטיס: <b>${x.fee?(x.fee/12).toFixed(2)+" ₪ לחודש":"0 ₪"}</b>${x.fee?` · פטור לפי סכום: אין, גם בהוצאה שלך (${f(p.reg+p.gov+p.fx)} בחודש)`:""}${x.note?" · "+x.note:""}</span><span class="mut" style="grid-column:1/-1">צבירה ${f(x.earn)} · דמי כרטיס בשנה ${f(x.fee)} · עמלת מט"ח ${f(x.fxc)}${x.pass?"":" · "+x.why}</span><div class="bar" style="width:${x.pass&&x.net>0?x.net/max*100:0}%"></div>${x.tip?`<div class="tip" role="tooltip">${x.tip}</div>`:""}</div>`).join("");
}
const ids=["reg","gov","fx","yr","pv","sf","cred","gift","hz","wal"];
try{const s=JSON.parse(localStorage.getItem("fc")||"{}");for(const k of ids)if(k in s)k=="wal"?$(k).checked=s[k]:$(k).value=s[k]}catch(e){}
document.addEventListener("input",()=>{draw();try{localStorage.setItem("fc",JSON.stringify(Object.fromEntries(ids.map(k=>[k,k=="wal"?$(k).checked:$(k).value]))))}catch(e){}});
draw();

// ---- CSV input and spending view ----
const esc=v=>String(v).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const table=(title,pairs)=>`<div class="box scroll"><table style="min-width:0"><tr><th>${title}</th><th>ממוצע בחודש</th></tr>${pairs.map(([n,v])=>`<tr><td>${esc(n)}</td><td>${f(v)}</td></tr>`).join("")}</table></div>`;
const files=[];          // {id,name,owner,text,rows,skipped}
const off=new Set();     // legend items that are unchecked
let dim=null, nextId=1;  // dim: what gets a colour; chosen for the user until they pick
// returns false when a file is unusable, and adds nothing
function load(texts,names=[]){
 let parsed;
 try{parsed=texts.map(readRows)}
 catch(e){$("csvMsg").textContent=e.message+". הפרטים בלשונית 'איזה קובץ צריך'.";return false}
 texts.forEach((text,i)=>{ // the same file twice would double the spending
  if(!files.some(x=>x.text===text))files.push({id:nextId++,text,owner:"",name:(names[i]||"נתונים שנטענו").replace(/\.(csv|tsv|txt)$/i,""),...parsed[i]});
 });
 renderFiles();render();return true;
}
function renderFiles(){
 const range=rows=>{const d=rows.map(r=>r.date.slice(0,7)).sort();return d.length?`${d[0]} עד ${d.at(-1)}`:""};
 $("files").innerHTML=files.map(x=>`<div class="file"><input data-id="${x.id}" data-field="name" value="${esc(x.name)}" aria-label="שם הקובץ"><input data-id="${x.id}" data-field="owner" value="${esc(x.owner)}" placeholder="של מי" aria-label="של מי"><span class="mut">${x.rows.length} עסקאות · ${range(x.rows)}</span><button type="button" data-remove="${x.id}">הסרה</button></div>`).join("");
}
const VIEWS=["months","categories","bycard"], EMPTY=$("months").innerHTML;
let tab="files";
function show(name){
 tab=name;
 for(const b of document.querySelectorAll("[data-tab]")){b.setAttribute("aria-selected",b.dataset.tab==name);$("tab-"+b.dataset.tab).hidden=b.dataset.tab!=name}
 $("filters").hidden=!files.length||![...VIEWS,"rank"].includes(name);
}
function render(){
 if(!files.length){$("csvMsg").textContent="";$("filters").innerHTML="";for(const k of VIEWS)$(k).innerHTML=EMPTY;show(tab);return}
 const by=dim||(files.length>1?"file":"card");
 const person=x=>x.owner.trim()||"לא משויך";
 const owned=(x,text)=>x.owner.trim()?text+" · "+x.owner.trim():text; // the same card name can belong to two people
 const all=files.flatMap(x=>x.rows.map(r=>({...r,key:by=="file"?"f"+x.id:by=="person"?person(x):owned(x,r.card),label:by=="file"?owned(x,x.name):by=="person"?person(x):owned(x,r.card),person:person(x)})));
 // colours follow the item, so unchecking one never repaints the others; past 8 they share "other"
 const items=new Map();
 for(const r of all){
  if(!items.has(r.key)){const i=items.size;items.set(r.key,i<8?{key:r.key,label:r.label,i}:{key:"other",label:"אחר",i:8})}
  r.key=items.get(r.key).key;
 }
 const legend=[...new Map([...items.values()].map(x=>[x.key,x])).values()];
 const months=sharedMonths(Object.values(Object.groupBy(all,r=>r.person))),n=months.length;
 const shown=all.filter(r=>!off.has(r.key)),s=summarize(shown,new Date(),months);
 const skipped=files.reduce((t,x)=>t+x.skipped,0),repeated=repeatedRows(files.map(x=>x.rows));
 $("csvMsg").textContent=`נקראו ${all.length} עסקאות.`+(skipped?` ${skipped} שורות דולגו (בלי תאריך או סכום תקין, או שלא חויבו בשקלים).`:"")+(repeated?` שימו לב: ${repeated} עסקאות זהות מופיעות ביותר מקובץ אחד, וייתכן שהן נספרות פעמיים.`:"");
 if(!n){$("filters").innerHTML="";for(const k of VIEWS)$(k).innerHTML='<div class="box">אין חודש שלם שמכוסה אצל כולם, ולכן אין ממוצע.</div>';show(tab);return}
 const share=x=>summarize(all.filter(r=>r.key==x.key),new Date(),months).average.total;
 const bars=[...new Set(all.map(r=>r.date.slice(0,7)))].sort().map(m=>{
  const parts=legend.filter(x=>!off.has(x.key)).map(x=>({...x,v:shown.reduce((t,r)=>t+(r.key==x.key&&r.date.startsWith(m)?r.amount:0),0)}));
  return {month:m,full:months.includes(m),parts,total:parts.reduce((t,x)=>t+x.v,0)};
 });
 const max=Math.max(1,...bars.map(b=>b.parts.reduce((t,x)=>t+Math.max(0,x.v),0)));
 $("filters").innerHTML=`<div class="box">
<div style="font-size:28px;font-weight:700">${f(s.average.total)} בחודש</div>
<div style="font-size:18px">${f(s.yearTotal)} ב-${n} חודשים</div>
<div class="mut">מתוכם בחודש: מט"ח ${f(s.average.fx)}, מסים ורשויות ${f(s.average.gov)}.</div>
<div style="margin-top:12px"><label for="dim" style="display:inline">צביעה לפי </label><select id="dim">${[["file","קובץ"],["card","כרטיס"],["person","אדם"]].map(([v,t])=>`<option value="${v}"${v==by?" selected":""}>${t}</option>`).join("")}</select></div>
<div class="legend">${legend.map(x=>`<label><input type="checkbox" data-key="${esc(x.key)}"${off.has(x.key)?"":" checked"}><span class="dot" style="background:var(--s${x.i})"></span>${esc(x.label)} · ${f(share(x))}</label>`).join("")}</div>
<div class="mut">ביטול סימון מוציא את הפריט מהממוצע ומהדירוג, כדי לראות את ההשפעה שלו.</div>
${n<12?'<div class="box" style="background:var(--warn)">פחות משנה של חודשים מלאים, והממוצע עלול להטעות.</div>':""}</div>`;
 $("months").innerHTML=`<div class="box">
${bars.map(b=>`<div class="bars" style="opacity:${b.full?1:.4}"><span class="mut">${b.month}</span><div class="stack">${b.parts.filter(x=>x.v>0).map(x=>`<i style="width:${x.v/max*100}%;background:var(--s${x.i})" title="${esc(x.label)}: ${f(x.v)}"></i>`).join("")}</div><span>${f(b.total)}</span></div>`).join("")}
<div class="mut">חודשים דהויים לא נכנסים לממוצע. כשיש כמה אנשים, נספרים רק חודשים שמכוסים אצל כולם.</div></div>`;
 $("categories").innerHTML=table("קטגוריה",s.categories);
 $("bycard").innerHTML=table("כרטיס",s.cards);
 show(tab);
 for(const k of ["reg","gov","fx"])$(k).value=Math.max(0,s.average[k]);
 draw();
}
// Excel in Hebrew often saves CSV as windows-1255
async function decode(file){
 const b=await file.arrayBuffer();
 try{return new TextDecoder("utf-8",{fatal:true}).decode(b)}catch{return new TextDecoder("windows-1255").decode(b)}
}
$("csv").addEventListener("change",async e=>{
 const picked=[...e.target.files];
 if(picked.length)load(await Promise.all(picked.map(decode)),picked.map(x=>x.name));
 e.target.value="";
});
document.addEventListener("change",e=>{
 const t=e.target;
 if(t.dataset.field){files.find(x=>x.id==t.dataset.id)[t.dataset.field]=t.value;off.clear();render()}
 else if(t.id=="dim"){dim=t.value;off.clear();render()}
 else if(t.dataset.key!=null){t.checked?off.delete(t.dataset.key):off.add(t.dataset.key);render()}
});
document.addEventListener("click",e=>{
 const id=e.target.dataset.remove;
 if(id){files.splice(files.findIndex(x=>x.id==id),1);off.clear();renderFiles();render()}
});
for(const b of document.querySelectorAll("[data-tab]"))b.addEventListener("click",()=>show(b.dataset.tab));
// data built into the page (dashboard.sh) opens on the spending view
addEventListener("DOMContentLoaded",()=>{if(files.length)show("months")});
$("copyPrompt").addEventListener("click",async e=>{
 const text=$("prompt").textContent;
 let ok=true;
 try{await navigator.clipboard.writeText(text)}
 catch{const r=document.createRange();r.selectNodeContents($("prompt"));getSelection().removeAllRanges();getSelection().addRange(r);ok=document.execCommand("copy")}
 e.target.textContent=ok?"הועתק ✓":"סמנו והעתיקו ידנית";
 setTimeout(()=>e.target.textContent="העתקה",2000);
});
$("sampleLink").href="data:text/csv;charset=utf-8,"+encodeURIComponent("\uFEFF"+$("sample").textContent);
