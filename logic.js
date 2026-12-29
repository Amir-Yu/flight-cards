// Pure CSV reading and monthly summaries: no DOM, so the tests can run it
const GOV=/רשויות|ממשל|עירי|ארנונה|ביטוח לאומי|רשות המס|מס הכנסה|תאגיד מים|מי אביבים|חברת החשמל|חח"י/;
const LOCAL=new Set(["ILS","₪","NIS",'ש"ח',"שח",""]);
const COLS={date:["date","purchase_date","תאריך","תאריך עסקה","תאריך העסקה","תאריך רכישה"],
 amount:["amount","amount_ils","סכום","סכום חיוב","סכום החיוב"],
 currency:["currency","original_currency","מטבע","מטבע עסקה","מטבע מקור"],
 category:["category","קטגוריה","ענף"],
 description:["description","בית עסק","שם בית עסק","שם בית העסק"],
 card:["card","כרטיס"],source:["source"],last4:["card_last4"],
 billing:["billing_date","תאריך חיוב","תאריך החיוב"],
 parts:["installment_total"],charged:["charged_currency","מטבע חיוב"]};

function parseCsv(text){
 text=text.replace(/^\uFEFF/,"");
 const head=text.slice(0,text.indexOf("\n")+1||text.length);
 const sep=["\t",";",","].sort((a,b)=>head.split(b).length-head.split(a).length)[0];
 const rows=[];let row=[],cell="",q=false;
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(q){if(c!='"')cell+=c;else if(text[i+1]=='"'){cell+='"';i++}else q=false}
  else if(c=='"'&&cell=="")q=true;
  else if(c==sep){row.push(cell);cell=""}
  else if(c=="\n"){row.push(cell);rows.push(row);row=[];cell=""}
  else if(c!="\r")cell+=c;
 }
 if(cell!==""||row.length){row.push(cell);rows.push(row)}
 return rows.filter(r=>r.some(v=>v.trim()));
}
function parseDate(s){
 let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/),y,mo,d;
 if(m)[,y,mo,d]=m;
 else if(m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4}|\d{2})(?!\d)/)){[,d,mo,y]=m;if(y.length==2)y="20"+y}
 else return null;
 if(+mo<1||+mo>12||+d<1||+d>31)return null;
 return `${y}-${mo.padStart(2,"0")}-${d.padStart(2,"0")}`;
}
function readRows(text){
 const [head,...body]=parseCsv(text);
 const names=(head||[]).map(h=>h.trim().toLowerCase());
 const at={};for(const k in COLS)at[k]=names.findIndex(n=>COLS[k].includes(n));
 const missing=["date","amount"].filter(k=>at[k]<0);
 if(missing.length)throw new Error("חסרה עמודה: "+missing.join(", "));
 const rows=[];let skipped=0;
 for(const cells of body){
  const get=k=>at[k]<0?"":(cells[at[k]]||"").trim();
  let date=parseDate(get("date"));
  const raw=get("amount").replace(/[₪,\s\u200e\u200f]/g,""),amount=Number(raw);
  if(!date||raw===""||!Number.isFinite(amount)||!LOCAL.has(get("charged").toUpperCase())){skipped++;continue}
  if(+get("parts")>1)date=parseDate(get("billing"))||date;
  rows.push({date,amount,currency:get("currency").toUpperCase(),category:get("category")||"ללא קטגוריה",description:get("description"),
   card:get("card")||[get("source"),get("last4")].filter(Boolean).join(" ")||"כרטיס"});
 }
 // Some issuers export charges as negative numbers: spending is whichever sign most rows have
 if(rows.filter(r=>r.amount<0).length>rows.filter(r=>r.amount>0).length)for(const r of rows)r.amount=-r.amount;
 return {rows,skipped};
}
function monthly(rows){
 const months=Object.create(null);
 for(const r of rows){
  const m=months[r.date.slice(0,7)]||=({total:0,reg:0,gov:0,fx:0,first:31,last:1,categories:Object.create(null),cards:Object.create(null)});
  const day=+r.date.slice(8,10);m.first=Math.min(m.first,day);m.last=Math.max(m.last,day);
  const kind=GOV.test(r.category+" "+r.description)?"gov":LOCAL.has(r.currency)?"reg":"fx";
  m.total+=r.amount;m[kind]+=r.amount;
  m.categories[r.category]=(m.categories[r.category]||0)+r.amount;
  m.cards[r.card]=(m.cards[r.card]||0)+r.amount;
 }
 return months;
}
function complete(months,now){
 const all=Object.keys(months).sort(),current=now.toISOString().slice(0,7);
 return all.filter((k,i)=>k<current&&!(i==0&&months[k].first>7)&&!(i==all.length-1&&months[k].last<24));
}
// fixed: months to average over, so that hiding part of the data does not move the window
function summarize(rows,now=new Date(),fixed){
 const months=monthly(rows),all=Object.keys(months).sort();
 const fullMonths=fixed||complete(months,now).slice(-12);
 const none={total:0,reg:0,gov:0,fx:0,categories:{},cards:{}};
 const sum=pick=>fullMonths.reduce((s,k)=>s+(pick(months[k]||none)||0),0);
 const avg=pick=>fullMonths.length?Math.round(sum(pick)/fullMonths.length):0;
 const avgBy=f=>[...new Set(fullMonths.flatMap(k=>Object.keys(months[k]?.[f]||{})))].map(n=>[n,avg(m=>m[f][n])]).sort((a,b)=>b[1]-a[1]);
 return {months:all.map(k=>({month:k,total:Math.round(months[k].total),full:fullMonths.includes(k)})),fullMonths,
  yearTotal:Math.round(sum(m=>m.total)),
  average:{total:avg(m=>m.total),reg:avg(m=>m.reg),gov:avg(m=>m.gov),fx:avg(m=>m.fx)},
  categories:avgBy("categories"),cards:avgBy("cards")};
}
// groups: one array of rows per person. A month counts only if every person's files cover it
function sharedMonths(groups,now=new Date()){
 const covered=groups.map(g=>complete(monthly(g),now));
 return (covered[0]||[]).filter(k=>covered.every(c=>c.includes(k))).slice(-12);
}
// rows that show up in more than one file are probably counted twice
function repeatedRows(files){
 const seen=new Set();let n=0;
 for(const rows of files){
  const keys=rows.map(r=>[r.date,r.amount,r.description,r.card].join("|"));
  n+=keys.filter(k=>seen.has(k)).length;
  for(const k of keys)seen.add(k);
 }
 return n;
}
