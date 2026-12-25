// State and rules. No DOM in this file, so it can be tested on its own.
let S;
const copy=o=>JSON.parse(JSON.stringify(o));
const add=(d,n)=>{const [y,m,k]=d.split('-').map(Number);return new Date(Date.UTC(y,m-1,k+n)).toISOString().slice(0,10)};
const diff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const pl=d=>d?d.split('-').reverse().join('.'):'-';
const zl=g=>(g/100).toLocaleString('pl-PL',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'})+' zł';
const grosze=v=>{const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return String(v).trim()!==''&&Number.isFinite(n)?Math.round(n*100):null};
const find=id=>S.weds.find(w=>w.id===id);
const cat=w=>w.contract?w.contract.cat:S.cat;
const by=(a,id)=>a.find(x=>x.id===id);
const total=o=>Object.values(o).reduce((a,b)=>a+b,0);
const say=(w,t,priv)=>w.log.unshift({d:S.today,t,priv:!!priv});
const mail=(w,subject,body)=>S.mail.unshift({d:S.today,to:w.email||'(brak adresu)',subject,body});
const blank=()=>({id:'draft',names:'',email:'',phone:'',msg:'',src:'Strona sali',date:'',hall:'',guests:{adult:100,'child-3-5':0,'child-0-2':0,service:0},diets:{},pkg:'',dishes:{},ex:{},rooms:{},adj:[],hold:'',status:'s1',cv:0,contract:null,signed:'',sg:null,changes:[],pays:[],frozen:{},tables:[],final:'',cancelled:'',log:[]});

function setFact(w,f){const s=S.cfg.statuses.find(x=>x.fact===f);if(s)w.status=s.id}
const occupies=w=>!w.date||w.cancelled||!(w.hold||w.signed)?[]:w.ex.nextday?[w.date,add(w.date,1)]:[w.date];
const takenBy=(date,hall,except)=>S.weds.find(w=>w.id!==except&&w.hall===hall&&occupies(w).includes(date));
const clash=w=>w.date&&w.hall&&(takenBy(w.date,w.hall,w.id)||(w.ex.nextday&&takenBy(add(w.date,1),w.hall,w.id)));

const count=(w,k)=>{const g={...(w.sg||w.guests)};for(const c of w.changes)if(k==='expected'||c.billed)g[c.cat]=(g[c.cat]||0)+c.delta;return g};
const people=g=>PEOPLE.reduce((a,c)=>a+(g[c]||0),0);
const missing=w=>[[w.date,'termin'],[w.hall,'sala'],[w.pkg,'pakiet menu'],[people(w.guests)>0,'liczba gości']].filter(x=>!x[0]).map(x=>x[1]);
const unpriced=w=>cat(w).extras.filter(e=>e.rule==='quote'&&w.ex[e.id]&&w.ex[e.id].p==null);

function extraPrice(e,w,n){const x=w.ex[e.id];
 if(e.rule==='pp')return n*e.price;if(e.rule==='fixed')return e.price;if(e.rule==='unit')return x.q*e.price;
 if(e.rule==='one')return e.options[x.o][1];if(e.rule==='quote')return x.p||0;
 const steps=e.steps[w.hall];return steps?steps.find(s=>n<=s[0])[1]:0}
function calc(w){const C=cat(w),g=count(w,'billed'),n=people(g),L=[],pk=by(C.packages,w.pkg);
 if(pk)for(const c of C.cats)if(g[c.id]&&c.pct)L.push({t:`${pk.name}, ${c.name.toLowerCase()}`,q:`${g[c.id]} × ${zl(pk.price*c.pct/100)}`,a:Math.round(g[c.id]*pk.price*c.pct/100)});
 for(const e of C.extras)if(w.ex[e.id])L.push({t:e.name+(e.rule==='one'?' '+e.options[w.ex[e.id].o][0]:''),q:e.rule==='pp'?`${n} × ${zl(e.price)}`:e.rule==='unit'?`${w.ex[e.id].q} × ${zl(e.price)}`:e.rule==='quote'&&w.ex[e.id].p==null?'do wyceny':'',a:extraPrice(e,w,n)});
 for(const r of C.rooms)if(w.rooms[r.id])L.push({t:r.name,q:`${w.rooms[r.id]} × ${zl(r.price)}`,a:w.rooms[r.id]*r.price});
 const base=L.reduce((a,l)=>a+l.a,0);
 for(const a of w.adj)if(!a.pending)L.push({t:a.t,q:a.pct?`${a.pct}%`:'',a:a.pct?Math.round(base*a.pct/100):a.a,adj:1});
 return{lines:L,base,total:L.reduce((a,l)=>a+l.a,0)}}

function schedule(w){const sc=w.contract?w.contract.sched:S.cfg.sched,sign=w.signed||S.today,T=calc(w).total;
 const rows=sc.map((r,i)=>{let due=r.ref==='sign'?add(sign,r.days):w.date?add(w.date,r.ref==='before'?-r.days:r.days):'';if(due&&due<sign)due=add(sign,7);
  return{...r,i,due,a:r.type==='fixed'?r.val:r.type==='pct'?(w.frozen[i]??Math.round(T*r.val/100)):0,forecast:r.type==='rest'?S.today<w.date:r.type==='pct'&&w.frozen[i]==null}});
 const rest=rows.find(r=>r.type==='rest');if(rest)rest.a=Math.max(0,T-rows.reduce((a,r)=>a+r.a,0));
 let pool=paid(w);for(const r of [...rows].sort((a,b)=>a.due<b.due?-1:1)){r.got=Math.min(pool,r.a);pool-=r.got;r.late=!!w.signed&&r.got<r.a&&r.due<S.today}
 return rows}
const paid=w=>w.pays.reduce((a,p)=>a+p.a,0);
const lock=(w,part)=>{if(w.id==='draft')return'';if(w.cancelled)return'To wesele zostało odwołane.';if(w.contract&&!w.signed)return'Umowa jest już wysłana. Żeby coś zmienić, sala musi ją wycofać i wysłać nową wersję.';
 if(w.signed){if(['date','pkg','guests'].includes(part))return part==='guests'?'Liczbę gości zmienia się po podpisaniu w zakładce Goście, razem z notatką.':'Tego nie zmienia się po podpisaniu umowy.';
  if(w.final)return'Para zatwierdziła ostateczne ustalenia.';if(diff(S.today,w.date)<S.cfg.cancel)return`Termin zmian minął ${pl(add(w.date,-S.cfg.cancel))}.`}return''};

function hold(w){if(!w.date||!w.hall)return'Najpierw wybierz termin i salę.';if(w.date<S.today)return'Ten termin już minął.';if(clash(w))return'Ta sala jest już zajęta w tym terminie.';w.hold=add(S.today,S.cfg.hold);setFact(w,'held');say(w,`Termin zarezerwowany do ${pl(w.hold)}`);return''}
function send(w){const m=missing(w);if(m.length)return'Brakuje: '+m.join(', ')+'.';if(unpriced(w).length)return'Najpierw wyceń: '+unpriced(w).map(e=>e.name).join(', ')+'.';
 const e=hold(w);if(e)return e;if(people(w.guests)>by(S.cat.halls,w.hall).cap)return'Gości jest więcej niż miejsc w tej sali.';
 w.cv++;w.contract={v:w.cv,sent:S.today,ok:'',by:'',cat:copy(S.cat),sched:copy(S.cfg.sched),cancel:S.cfg.cancel,total:0,hash:''};w.contract.total=calc(w).total;w.contract.lines=calc(w).lines;w.contract.guests=copy(w.guests);
 setFact(w,'sent');say(w,`Umowa wysłana, wersja ${w.cv}`);mail(w,`Umowa na wesele ${pl(w.date)}`,'Umowa czeka na Waszą akceptację. W załączniku plik PDF.');return''}
function withdraw(w){say(w,`Umowa w wersji ${w.contract.v} wycofana`);w.contract=null;setFact(w,'held')}
function accept(w,who){w.contract.ok=S.today;w.contract.by=who;setFact(w,'accepted');say(w,`${who} akceptuje umowę w wersji ${w.contract.v}`)}
function sign(w,mode){if(!w.contract||w.signed)return;w.signed=S.today;w.mode=mode;w.sg=copy(w.guests);w.hold='';setFact(w,'signed');say(w,mode==='paper'?'Sala potwierdziła umowę podpisaną na papierze':'Sala potwierdziła umowę zaakceptowaną online');mail(w,'Umowa podpisana','Potwierdzamy zawarcie umowy. W załączniku umowa i harmonogram płatności.');tick()}
function pay(w,a,note){w.pays.push({d:S.today,a,note});say(w,`${a<0?'Zwrot':'Wpłata'} ${zl(Math.abs(a))}`);tick()}
function change(w,c,delta,note,bill,who){const exp=count(w,'expected');if(!delta||(exp[c]||0)+delta<0)return'Tylu gości nie ma na liście.';
 const early=diff(S.today,w.date)>=w.contract.cancel,billed=bill==='auto'?delta>0||early:bill==='yes';
 w.changes.push({d:S.today,cat:c,delta,note,billed,who:who||'sala'});say(w,`${by(cat(w).cats,c).name}: ${delta>0?'+':''}${delta}${note?', '+note:''}${billed?'':' (rachunek bez zmian)'}`);return''}
function adjust(w,o){const up=(o.pct||o.a)>0;const x={...o,d:S.today,pending:!!w.signed&&up};w.adj.push(x);say(w,`${x.t}: ${o.pct?o.pct+'%':zl(o.a)}${x.pending?', czeka na zgodę pary':''}`);if(x.pending)mail(w,'Prośba o zgodę na dopłatę',`${x.t}: ${zl(x.a||0)}`)}

// Runs on every change of the demo date.
function tick(){for(const w of S.weds){if(w.cancelled)continue;
 if(w.hold&&w.hold<S.today&&!w.contract?.ok&&!w.signed){w.hold='';if(w.contract)w.contract=null;setFact(w,'request');say(w,'Rezerwacja terminu wygasła, sala znów jest wolna');mail(w,'Rezerwacja terminu wygasła','Termin jest znów wolny. Jeśli dalej Wam na nim zależy, odezwijcie się.')}
 if(!w.signed)continue;
 for(const r of schedule(w))if(r.type==='pct'&&w.frozen[r.i]==null&&add(r.due,-14)<=S.today){w.frozen[r.i]=r.a;say(w,`Kwota raty ustalona: ${zl(r.a)}, termin ${pl(r.due)}`);mail(w,'Zbliża się termin płatności',`${r.kind} ${zl(r.a)}, termin ${pl(r.due)}.`)}
 const rows=schedule(w),st=by(S.cfg.statuses,w.status);
 if(rows[0].got>=rows[0].a&&st?.fact==='signed')setFact(w,'deposit');
 if(S.today>w.date&&paid(w)>=calc(w).total&&st?.fact!=='settled'){setFact(w,'settled');say(w,'Wesele rozliczone')}}}
function go(date){while(S.today<date){S.today=add(S.today,1);tick()}}

// Guest numbers arriving from easywed or another tool: groups only, unknown fields refused.
function readTables(w,text){let p;try{p=JSON.parse(text)}catch{return{err:'To nie jest poprawny JSON.'}}
 const extra=(o,ok,where)=>{if(!o||typeof o!=='object'||Array.isArray(o))return`Niepoprawny wpis: ${where}.`;const k=Object.keys(o).find(k=>!ok.includes(k));return k?`Odrzucone: nieznane pole „${k}” (${where}).`:''};
 let err=extra(p,['tables','unseated'],'początek pliku');if(err)return{err};if(!Array.isArray(p.tables)||(p.unseated&&!Array.isArray(p.unseated)))return{err:'Brakuje listy stołów.'};
 const sum={},diets={},group=(g,where)=>{const e=extra(g,['category','diets','dish','count','seats'],where);if(e)return e;if(!PEOPLE.includes(g.category))return`Nieznana grupa wiekowa: ${where}.`;if(!Number.isInteger(g.count)||g.count<1)return`Zła liczba osób: ${where}.`;if(!Array.isArray(g.diets))return`Brakuje listy diet: ${where}.`;
  for(const d of g.diets){if(!by(cat(w).diets,d))return`Dieta „${d}” nie jest na liście sali (${where}).`;diets[d]=(diets[d]||0)+g.count}sum[g.category]=(sum[g.category]||0)+g.count;return''};
 for(const t of p.tables){err=extra(t,['name','guests'],'stół');if(err)return{err};if(!Array.isArray(t.guests)||!/^[\w -]{1,12}$/.test(String(t.name)))return{err:'Stół potrzebuje krótkiego numeru i listy grup.'};for(const g of t.guests){err=group(g,'stół '+t.name);if(err)return{err}}}
 for(const g of p.unseated||[]){err=group(g,'bez stołu');if(err)return{err}}
 return{p,sum,diets}}
function applyTables(w,r){const e=count(w,'expected');for(const c of PEOPLE){const d=(r.sum[c]||0)-(e[c]||0);if(d)change(w,c,d,'rozkład stołów od pary','auto','para')}w.tables=r.p.tables;w.unseated=r.p.unseated||[];w.diets=r.diets;say(w,`Para przesłała rozkład: ${r.p.tables.length} stołów`)}
function sampleTables(w){const e=count(w,'expected'),pool=[];for(const c of PEOPLE)for(let i=0;i<Math.max(0,(e[c]||0)-(c==='adult'?3:0));i++)pool.push(c);
 const kids=pool.filter(c=>c!=='adult'),ad=pool.filter(c=>c==='adult'),all=[];while(ad.length||kids.length){if(ad.length)all.push(...ad.splice(0,8));if(kids.length)all.push(...kids.splice(0,2))}
 const tables=[];for(let i=0;i<all.length;i+=10){const t=all.slice(i,i+10),n=i/10,m={};t.forEach((c,s)=>{const d=c==='adult'&&s===2&&n%2===0?['vegetarian']:c==='adult'&&s===5&&n%4===1?['vegan']:c==='adult'&&s===0&&n%5===3?['gluten-free']:[];const k=c+d;(m[k]??={category:c,diets:d,count:0,seats:[]}).count++;m[k].seats.push(s+1)});tables.push({name:String(n+1),guests:Object.values(m).map(g=>{if(!g.diets.length&&g.category==='adult')delete g.seats;return g})})}
 return{tables,unseated:[]}}
const payload=w=>({offerVersion:S.cat.season,source:w.src,dates:[w.date].filter(Boolean),hall:w.hall||null,guests:Object.entries(w.guests).filter(x=>x[1]).map(([category,count])=>({category,count})),diets:w.diets,menu:{package:w.pkg||null,dishes:Object.values(w.dishes).flat()},extras:Object.entries(w.ex).map(([id,x])=>({id,...(x.q>1?{quantity:x.q}:{}),...(by(S.cat.extras,id).rule==='one'?{option:by(S.cat.extras,id).options[x.o][0]}:{})})),rooms:Object.entries(w.rooms).filter(x=>x[1]).map(([type,quantity])=>({type,quantity,nights:1})),contact:{name:w.names,email:w.email,phone:w.phone},message:w.msg});
function suggest(w,all){const p=by(cat(w).packages,w.pkg);if(p)for(const [pool,,n] of p.courses)if(all||!(w.dishes[pool]||[]).length)w.dishes[pool]=Object.keys(cat(w).dishes).filter(k=>cat(w).dishes[k].pool===pool).slice(0,n)}
const chosen=w=>{const p=by(cat(w).packages,w.pkg);return p?p.courses.map(([k,name,n])=>({k,name,n,got:(w.dishes[k]||[]).length})):[]};

// The sample weddings go through the same functions a user would trigger.
function seed(){S={today:'2026-02-14',cat:copy(CATALOG),cfg:copy(CONFIG),weds:[],mail:[],side:'venue',view:'board',wid:'',tab:'over',step:'date',meet:false,as:'w4',ctab:'pick',month:'2027-08',calHall:'belkowa',draft:blank(),sent:'',dlg:null};
 const mk=(id,names,email,date,hall,g,pkg,ex,rooms,src)=>{const w={...blank(),id,names,email,phone:'555 010 0'+id.slice(1)+'0',src:src||'Wizyta w sali',date,hall,guests:{adult:0,'child-3-5':0,'child-0-2':0,service:0,...g},pkg,rooms:rooms||{}};for(const e of ex||[])w.ex[e]={q:1,o:0,p:null};S.weds.push(w);say(w,'Wpis utworzony: '+w.src);return w};
 const full=(w,who)=>{suggest(w);send(w);accept(w,who);sign(w,'online')};
 const m=mk('w5','Magda i Piotr','magda@example.com','2027-03-06','biala',{adult:120,service:4},'menu-1',['corkage','bartender'],{double:12});full(m,'Magda');pay(m,300000,'zadatek');
 go('2026-09-09');pay(m,schedule(m)[1].a,'zaliczka');go('2027-01-07');pay(m,schedule(m)[2].a,'zaliczka');
 go('2027-01-12');const k=mk('w4','Kasia i Tomek','kasia@example.com','2027-08-14','belkowa',{adult:100,'child-3-5':6,'child-0-2':4,service:5},'menu-2',['corkage','rustic','bartender'],{double:20});k.diets={vegetarian:8,'gluten-free':2};full(k,'Kasia');go('2027-01-14');pay(k,300000,'zadatek');
 go('2027-01-28');change(m,'adult',-5,'para odwołała 5 gości','auto');
 go('2027-03-05');change(m,'adult',-8,'odwołani w przeddzień wesela','auto');
 go('2027-03-07');const n=mk('w3','Natalia i Kamil','natalia@example.com','2027-10-02','biala',{adult:140,'child-3-5':8,service:6},'menu-3',['corkage','lemonade'],{double:30,quad:4});suggest(n);send(n);
 const o=mk('w2','Ola i Bartek','ola@example.com','2028-06-10','belkowa',{adult:90},'menu-2',['corkage'],{});hold(o);say(o,'Pytali o rabat, jeśli zdecydują się w tym tygodniu',true);
 go('2027-03-09');accept(n,'Kamil');
 go('2027-03-10');mk('w1','Julia i Mateusz','julia@example.com','2027-10-09','belkowa',{adult:75,'child-3-5':4,service:3},'menu-1',['corkage','live'],{double:10},'easywed');find('w1').diets={vegan:3};find('w1').msg='Czy da się zrobić ślub plenerowy w ogrodzie?';
 S.mail=S.mail.slice(0,8)}
if(typeof module!=='undefined')module.exports={seed,go,calc,schedule,count,people,send,accept,sign,pay,change,adjust,readTables,applyTables,sampleTables,find,paid,hold,lock,clash,get S(){return S}};
