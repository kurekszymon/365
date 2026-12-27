// State and rules. No DOM in this file, so it can be tested on its own.
let S;
const isSmall=w=>S.cfg.small.types.includes(w.type);
const terms=w=>w.contract?{sched:w.contract.sched,cancel:w.contract.cancel}:isSmall(w)?S.cfg.small:S.cfg;
const copy=o=>JSON.parse(JSON.stringify(o));
const add=(d,n)=>{const [y,m,k]=d.split('-').map(Number);return new Date(Date.UTC(y,m-1,k+n)).toISOString().slice(0,10)};
const diff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const pl=d=>d?d.split('-').reverse().join('.'):'-';
const NF=[0,2].map(n=>new Intl.NumberFormat('pl-PL',{minimumFractionDigits:n,maximumFractionDigits:n,useGrouping:'always'}));
const zl=g=>NF[g%100?1:0].format(g/100)+' zł';
const grosze=v=>{const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return String(v).trim()!==''&&Number.isFinite(n)?Math.round(n*100):null};
const find=id=>S.weds.find(w=>w.id===id);
const cat=w=>w.contract?w.contract.cat:S.cat;
const by=(a,id)=>a.find(x=>x.id===id);
const total=o=>Object.values(o).reduce((a,b)=>a+b,0);
const say=(w,t,priv)=>w.log.unshift({d:S.today,t,priv:!!priv});
const mail=(w,subject,body)=>S.mail.unshift({d:S.today,to:w.email||'(brak adresu)',subject,body});
const blank=()=>({id:'draft',type:'Wesele',from:'16:00',to:'04:00',names:'',email:'',phone:'',msg:'',src:'Strona sali',date:'',hall:'',guests:{adult:100,'child-3-5':0,'child-0-2':0,service:0},diets:{},pkg:'',dishes:{},ex:{},rooms:{},adj:[],hold:'',status:'s1',cv:0,contract:null,signed:'',sg:null,changes:[],pays:[],frozen:{},tables:[],final:'',cancelled:'',asks:[],log:[]});

function setFact(w,f){const s=S.cfg.statuses.find(x=>x.fact===f);if(s)w.status=s.id}
const occupies=w=>!w.date||w.cancelled||!(w.hold||w.signed)?[]:w.ex.nextday?[w.date,add(w.date,1)]:[w.date];
// Hours of an event, counted from midnight of its day. 16:00-04:00 is [16, 28].
const clock=t=>{const [h,m]=String(t).split(':').map(Number);return h+(m||0)/60};
const hhmm=n=>`${String(Math.floor(n)%24).padStart(2,'0')}:${String(Math.round(n%1*60)).padStart(2,'0')}`;
const span=w=>{const a=clock(w.from),b=clock(w.to);return[a,b>a?b:b+24]};
const WEDDING=[16,28],NEXTDAY=[12,20],ALLDAY=[0,30];
const spanOn=(w,d)=>d===w.date?span(w):NEXTDAY;
const blockOn=(date,hall)=>S.blocks.find(b=>(!b.hall||b.hall===hall)&&date>=b.date&&date<=b.end);
const eventsOn=(date,hall,except)=>S.weds.filter(w=>w.id!==except&&w.hall===hall&&occupies(w).includes(date)).sort((a,b)=>spanOn(a,date)[0]-spanOn(b,date)[0]);
// What stops an event with these hours. A hall that takes one event a day is taken by any event.
function takenBy(date,hall,except,hours=WEDDING){const b=blockOn(date,hall);if(b)return b;const L=eventsOn(date,hall,except),h=by(S.cat.halls,hall);if(!L.length)return;if(!(h?.max>1)||L.length>=h.max)return L[0];
 return L.find(w=>{const [a,z]=spanOn(w,date);return hours[0]<z+h.gap&&a<hours[1]+h.gap})}
// Hours still open earlier that day, when the hall takes another event.
function openBefore(date,hall){const h=by(S.cat.halls,hall),L=eventsOn(date,hall);if(!(h?.max>1)||!L.length||L.length>=h.max||blockOn(date,hall))return null;const end=Math.min(...L.map(w=>spanOn(w,date)[0]))-h.gap;return end>=11?[10,end]:null}
const clash=w=>w.date&&w.hall&&(takenBy(w.date,w.hall,w.id,span(w))||(w.ex.nextday&&takenBy(add(w.date,1),w.hall,w.id,NEXTDAY)));

const count=(w,k)=>{const g={...(w.sg||w.guests)};for(const c of w.changes)if(k==='expected'||c.billed)g[c.cat]=(g[c.cat]||0)+c.delta;return g};
const people=g=>PEOPLE.reduce((a,c)=>a+(g[c]||0),0);
const ON_DAY=['w niedzielę','w poniedziałek','we wtorek','w środę','w czwartek','w piątek','w sobotę'];
const dayPrice=(w,p)=>Math.round(p*(100+(w.date&&cat(w).dayPct[wday(w.date)]||0))/100);
const missing=w=>[[w.date,'termin'],[w.hall,'sala'],[w.pkg,'pakiet menu'],[people(w.guests)>0,'liczba gości']].filter(x=>!x[0]).map(x=>x[1]);
const unpriced=w=>cat(w).extras.filter(e=>e.rule==='quote'&&w.ex[e.id]&&w.ex[e.id].p==null);

function extraPrice(e,w,n){const x=w.ex[e.id];
 if(e.rule==='pp')return n*e.price;if(e.rule==='fixed')return e.price;if(e.rule==='unit')return x.q*e.price;
 if(e.rule==='one')return e.options[x.o][1];if(e.rule==='quote')return x.p||0;
 const steps=e.steps[w.hall];return steps?steps.find(s=>n<=s[0])[1]:0}
function calc(w){const C=cat(w),g=count(w,'billed'),n=people(g),L=[],pk=by(C.packages,w.pkg);
 if(pk)for(const c of C.cats)if(g[c.id]&&c.pct)L.push({t:`${pk.name}, ${c.name.toLowerCase()}`,q:`${g[c.id]} × ${zl(pk.price*c.pct/100)}`,a:Math.round(g[c.id]*pk.price*c.pct/100)});
 const dp=pk&&w.date?C.dayPct[wday(w.date)]||0:0;if(dp)L.push({t:`Menu ${ON_DAY[wday(w.date)]}`,q:`${dp>0?'+':''}${dp}%`,a:Math.round(L.reduce((a,l)=>a+l.a,0)*dp/100)});
 for(const e of C.extras)if(w.ex[e.id])L.push({t:e.name+(e.rule==='one'?' '+e.options[w.ex[e.id].o][0]:''),q:e.rule==='pp'?`${n} × ${zl(e.price)}`:e.rule==='unit'?`${w.ex[e.id].q} × ${zl(e.price)}`:e.rule==='quote'&&w.ex[e.id].p==null?'do wyceny':'',a:extraPrice(e,w,n)});
 for(const r of C.rooms)if(w.rooms[r.id])L.push({t:r.name,q:`${w.rooms[r.id]} × ${zl(r.price)}`,a:w.rooms[r.id]*r.price});
 const base=L.reduce((a,l)=>a+l.a,0);
 for(const a of w.adj)if(!a.pending)L.push({t:a.t,q:a.pct?`${a.pct}%`:'',a:a.pct?Math.round(base*a.pct/100):a.a,adj:1});
 return{lines:L,base,total:L.reduce((a,l)=>a+l.a,0)}}

function schedule(w){const sc=terms(w).sched,sign=w.signed||S.today,T=calc(w).total;
 const rows=sc.map((r,i)=>{let due=r.ref==='sign'?add(sign,r.days):w.date?add(w.date,r.ref==='before'?-r.days:r.days):'';if(due&&due<sign)due=add(sign,7);
  return{...r,i,due,a:r.type==='fixed'?r.val:r.type==='pct'?(w.frozen[i]??Math.round(T*r.val/100)):0,forecast:r.type==='rest'?S.today<w.date:r.type==='pct'&&w.frozen[i]==null}});
 const rest=rows.find(r=>r.type==='rest');if(rest)rest.a=Math.max(0,T-rows.reduce((a,r)=>a+r.a,0));
 let pool=paid(w);for(const r of [...rows].sort((a,b)=>a.due<b.due?-1:1)){r.got=Math.min(pool,r.a);pool-=r.got;r.late=!!w.signed&&r.got<r.a&&r.due<S.today}
 return rows}
const paid=w=>w.pays.reduce((a,p)=>a+p.a,0);
const lock=(w,part)=>{if(w.id==='draft')return'';if(w.cancelled)return'Ta rezerwacja została odwołana.';if(w.contract&&!w.signed)return'Umowa jest już wysłana. Żeby coś zmienić, sala musi ją wycofać i wysłać nową wersję.';
 if(w.signed){if(['date','pkg','guests'].includes(part))return part==='guests'?'Liczbę gości zmienia się po podpisaniu w zakładce Goście, razem z notatką.':'Tego nie zmienia się po podpisaniu umowy.';
  if(w.final)return'Para zatwierdziła ostateczne ustalenia.';if(diff(S.today,w.date)<terms(w).cancel)return`Termin zmian minął ${pl(add(w.date,-terms(w).cancel))}.`}return''};

function hold(w){if(!w.date||!w.hall)return'Najpierw wybierz termin i salę.';if(w.date<S.today)return'Ten termin już minął.';if(clash(w))return'Ta sala jest już zajęta w tym terminie.';w.hold=add(S.today,S.cfg.hold);setFact(w,'held');say(w,`Termin zarezerwowany do ${pl(w.hold)}`);return''}
function send(w){const m=missing(w);if(m.length)return'Brakuje: '+m.join(', ')+'.';if(unpriced(w).length)return'Najpierw wyceń: '+unpriced(w).map(e=>e.name).join(', ')+'.';
 const e=hold(w);if(e)return e;if(people(w.guests)>by(S.cat.halls,w.hall).cap)return'Gości jest więcej niż miejsc w tej sali.';
 w.cv++;w.contract={v:w.cv,sent:S.today,ok:'',by:'',cat:copy(S.cat),sched:copy(terms(w).sched),cancel:terms(w).cancel,total:0,hash:''};w.contract.total=calc(w).total;w.contract.lines=calc(w).lines;w.contract.guests=copy(w.guests);
 setFact(w,'sent');say(w,`Umowa wysłana, wersja ${w.cv}`);mail(w,`Umowa, termin ${pl(w.date)}`,'Umowa czeka na Waszą akceptację. W załączniku plik PDF.');return''}
function withdraw(w){say(w,`Umowa w wersji ${w.contract.v} wycofana`);w.contract=null;setFact(w,'held')}
function accept(w,who){w.contract.ok=S.today;w.contract.by=who;setFact(w,'accepted');say(w,`${who} akceptuje umowę w wersji ${w.contract.v}`)}
function sign(w,mode){if(!w.contract||w.signed)return;w.signed=S.today;w.mode=mode;w.sg=copy(w.guests);w.hold='';setFact(w,'signed');say(w,mode==='paper'?'Sala potwierdziła umowę podpisaną na papierze':'Sala potwierdziła umowę zaakceptowaną online');mail(w,'Umowa podpisana','Potwierdzamy zawarcie umowy. W załączniku umowa i harmonogram płatności.');tick()}
function pay(w,a,note){w.pays.push({d:S.today,a,note});say(w,`${a<0?'Zwrot':'Wpłata'} ${zl(Math.abs(a))}`);tick()}
function change(w,c,delta,note,bill,who){const exp=count(w,'expected');if(!delta||(exp[c]||0)+delta<0)return'Tylu gości nie ma na liście.';
 const early=diff(S.today,w.date)>=w.contract.cancel,billed=bill==='auto'?delta>0||early:bill==='yes';
 w.changes.push({d:S.today,cat:c,delta,note,billed,who:who||'sala'});say(w,`${by(cat(w).cats,c).name}: ${delta>0?'+':''}${delta}${note?', '+note:''}${billed?'':' (zostaje na rachunku)'}`);return''}
function adjust(w,o){const up=(o.pct||o.a)>0;const x={...o,d:S.today,pending:!!w.signed&&up};w.adj.push(x);say(w,`${x.t}: ${o.pct?o.pct+'%':zl(o.a)}${x.pending?', czeka na zgodę pary':''}`);if(x.pending)mail(w,'Prośba o zgodę na dopłatę',`${x.t}: ${zl(x.a||0)}`)}

// Runs on every change of the demo date.
function tick(){for(const w of S.weds){if(w.cancelled)continue;
 if(w.hold&&w.hold<S.today&&!w.contract?.ok&&!w.signed){w.hold='';if(w.contract)w.contract=null;setFact(w,'request');say(w,'Rezerwacja terminu wygasła, sala znów jest wolna');mail(w,'Rezerwacja terminu wygasła','Termin jest znów wolny. Jeśli dalej Wam na nim zależy, odezwijcie się.')}
 if(!w.signed)continue;
 for(const r of schedule(w))if(r.type==='pct'&&w.frozen[r.i]==null&&add(r.due,-14)<=S.today){w.frozen[r.i]=r.a;say(w,`Kwota raty ustalona: ${zl(r.a)}, termin ${pl(r.due)}`);mail(w,'Zbliża się termin płatności',`${r.kind} ${zl(r.a)}, termin ${pl(r.due)}.`)}
 const rows=schedule(w),st=by(S.cfg.statuses,w.status);
 if(rows[0].got>=rows[0].a&&st?.fact==='signed')setFact(w,'deposit');
 if(S.today>w.date&&paid(w)>=calc(w).total&&st?.fact!=='settled'){setFact(w,'settled');say(w,'Impreza rozliczona')}}}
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
const payload=w=>({offerVersion:S.cat.season,type:w.type,hours:[w.from,w.to],source:w.src,dates:[w.date].filter(Boolean),hall:w.hall||null,guests:Object.entries(w.guests).filter(x=>x[1]).map(([category,count])=>({category,count})),diets:w.diets,menu:{package:w.pkg||null,dishes:Object.values(w.dishes).flat()},extras:Object.entries(w.ex).filter(([id])=>by(S.cat.extras,id)).map(([id,x])=>({id,...(x.q>1?{quantity:x.q}:{}),...(by(S.cat.extras,id).rule==='one'?{option:by(S.cat.extras,id).options[x.o][0]}:{})})),rooms:Object.entries(w.rooms).filter(x=>x[1]).map(([type,quantity])=>({type,quantity,nights:1})),contact:{name:w.names,email:w.email,phone:w.phone},message:w.msg});
function suggest(w,all){const p=by(cat(w).packages,w.pkg);if(p)for(const [pool,,n] of p.courses)if(all||!(w.dishes[pool]||[]).length)w.dishes[pool]=Object.keys(cat(w).dishes).filter(k=>cat(w).dishes[k].pool===pool).slice(0,n)}
const chosen=w=>{const p=by(cat(w).packages,w.pkg);return p?p.courses.map(([k,name,n])=>({k,name,n,got:(w.dishes[k]||[]).length})):[]};

// The sample weddings go through the same functions a user would trigger.
function seed(){S={v:6,sk:'big',edit:false,blocks:[],week:false,past:false,imp:null,today:'2026-02-14',cat:copy(CATALOG),cfg:copy(CONFIG),weds:[],mail:[],side:'venue',view:'today',wid:'',step:'date',meet:false,as:'new',ctab:'pick',month:'2027-08',year:2027,hallF:'',filter:'',q:'',list:'list',draft:blank(),sent:'',dr:null,dlg:null};
 const mk=(id,names,email,date,hall,g,pkg,ex,rooms,src)=>{const w={...blank(),id,names,email,phone:'555 010 0'+id.slice(1)+'0',src:src||'Wizyta w sali',date,hall,guests:{adult:0,'child-3-5':0,'child-0-2':0,service:0,...g},pkg,rooms:rooms||{}};for(const e of ex||[])w.ex[e]={q:1,o:0,p:null};S.weds.push(w);say(w,'Wpis utworzony: '+w.src);return w};
 const full=(w,who)=>{suggest(w);send(w);accept(w,who);sign(w,'online')};
 const m=mk('w5','Magda i Piotr','magda@example.com','2027-03-06','biala',{adult:120,service:4},'menu-1',['corkage','bartender'],{double:12});full(m,'Magda');pay(m,300000,'zadatek');
 BOOKED.forEach(([names,date,hall,adult,kids,pkg,double],i)=>{go(add('2026-02-16',i*9));const w=mk('b'+(i+1),names,'para'+(i+1)+'@example.com',date,hall,{adult,'child-3-5':kids,service:4},pkg,i%2?['corkage','bartender']:['corkage','rustic'],{double});w.phone='555 010 '+(200+i);w.diets={vegetarian:3+i%5,...(i%3?{}:{'gluten-free':2})};full(w,names.split(' ')[0])});
 go('2026-09-09');pay(m,schedule(m)[1].a,'zaliczka');go('2027-01-07');pay(m,schedule(m)[2].a,'zaliczka');
 go('2027-01-12');const k=mk('w4','Kasia i Tomek','kasia@example.com','2027-08-14','belkowa',{adult:100,'child-3-5':6,'child-0-2':4,service:5},'menu-2',['corkage','rustic','bartender'],{double:20});k.diets={vegetarian:8,'gluten-free':2};full(k,'Kasia');go('2027-01-14');pay(k,300000,'zadatek');
 go('2027-01-28');change(m,'adult',-5,'para odwołała 5 gości','auto');
 go('2027-03-05');change(m,'adult',-8,'odwołani w przeddzień','auto');
 go('2027-03-07');const n=mk('w3','Natalia i Kamil','natalia@example.com','2027-10-02','biala',{adult:140,'child-3-5':8,service:6},'menu-3',['corkage','lemonade'],{double:30,quad:4});suggest(n);send(n);
 const o=mk('w2','Ola i Bartek','ola@example.com','2028-06-10','belkowa',{adult:90},'menu-2',['corkage'],{});hold(o);say(o,'Pytali o rabat, jeśli zdecydują się w tym tygodniu',true);
 go('2027-03-09');accept(n,'Kamil');
 go('2027-03-10');mk('w1','Julia i Mateusz','julia@example.com','2027-10-09','belkowa',{adult:75,'child-3-5':4,service:3},'menu-1',['corkage','live'],{double:10},'easywed');find('w1').diets={vegan:3};find('w1').msg='Czy da się zrobić ślub plenerowy w ogrodzie?';
 // Everyone else has paid on time.
 for(const w of S.weds)if(w.id[0]==='b'){for(const x of schedule(w))if(x.due<=S.today&&x.got<x.a){w.pays.push({d:x.due,a:x.a-x.got,note:x.kind.toLowerCase()});w.log.unshift({d:x.due,t:`Wpłata ${zl(x.a-x.got)}`})}w.log.sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0)}
 const c=mk('c1','Rodzina Lis','lis@example.com','2027-05-22','biala',{adult:38,'child-3-5':4},'small-1',[],{});Object.assign(c,{type:'Chrzciny',from:'11:00',to:'14:00',phone:'555 010 240'});full(c,'Marta Lis');pay(c,100000,'zadatek');
 const a=find('b1');delete a.dishes.main;delete a.dishes.supper;ask(find('b3'),'Chcemy dołożyć wiejski stół i dwa pokoje dwuosobowe.');
 block('Wielkanoc, nieczynne','2027-03-27','2027-03-28','');
 tick();S.mail=S.mail.slice(0,12)}
const BOOKED=[['Alicja i Marcin','2027-04-10','belkowa',70,3,'menu-1',6],['Zuzanna i Filip','2027-04-16','biala',130,6,'menu-2',14],['Karolina i Adam','2027-05-22','biala',150,9,'menu-2',22],['Weronika i Jakub','2027-06-05','belkowa',95,4,'menu-2',10],['Marta i Paweł','2027-06-05','biala',160,8,'menu-3',15],['Hania i Oskar','2027-06-13','biala',138,5,'menu-1',18],['Emilia i Wojtek','2027-06-18','belkowa',60,2,'menu-1',5],['Agata i Michał','2027-06-26','biala',140,7,'menu-3',20],['Dominika i Igor','2027-07-02','belkowa',88,6,'menu-2',9],['Paulina i Krzysztof','2027-07-17','biala',125,4,'menu-2',16],['Sylwia i Rafał','2027-07-30','belkowa',102,5,'menu-1',12],['Joanna i Maciej','2027-08-07','biala',155,10,'menu-3',24],['Monika i Dawid','2027-08-14','biala',165,6,'menu-2',14],['Ania i Łukasz','2027-08-26','belkowa',110,8,'menu-2',17],['Klaudia i Hubert','2027-09-04','biala',135,3,'menu-1',19],['Patrycja i Damian','2027-09-12','belkowa',84,4,'menu-3',8],['Gosia i Norbert','2027-09-17','biala',148,9,'menu-2',21],['Ewelina i Artur','2027-09-25','belkowa',99,5,'menu-1',11],['Nina i Borys','2027-06-27','belkowa',64,3,'menu-1',6],['Lena i Cezary','2027-08-15','belkowa',72,2,'menu-2',8],['Iza i Radek','2027-05-28','biala',90,4,'menu-2',10],['Kinga i Konrad','2027-07-16','belkowa',80,6,'menu-1',9]];

const ask=(w,t)=>{w.asks.push({d:S.today,t});say(w,`Para prosi: ${t}`)};
const pln=(n,one,few,many)=>`${n} ${n===1?one:n%10>1&&n%10<5&&(n%100<12||n%100>14)?few:many}`;
const days=n=>pln(n,'dzień','dni','dni');
const when=d=>{const n=diff(S.today,d);return n<0?`${days(-n)} po terminie`:n===0?'dziś':n===1?'jutro':`za ${days(n)}`};
// What the manager has to do, most urgent first. n = days left, negative when late.
function tasks(){const T=[],put=(w,d,t,why,act,label,data)=>T.push({w,n:diff(S.today,d),when:when(d),t,why,act,label,data:data||{}});
 for(const w of S.weds){if(w.cancelled)continue;const g=people(count(w,'expected')),hall=by(cat(w).halls,w.hall)?.name;
  for(const [i,a] of w.asks.entries())if(!a.done)put(w,S.today,'proszą o zmianę',a.t,'open','Otwórz',{i});
  if(w.contract&&!w.signed){if(w.contract.ok)put(w,S.today,'czekają na potwierdzenie umowy',`Umowa zaakceptowana ${pl(w.contract.ok)}, ${zl(w.contract.total)}`,'sign','Potwierdź umowę',{m:'online'});else if(w.hold&&diff(S.today,w.hold)<=5)put(w,w.hold,'nie odpowiadają na umowę','Potem termin sam się zwolni','extend','Przedłuż termin');continue}
  if(!w.contract){if(w.date&&w.date<S.today)continue;
   if(w.hold){if(diff(S.today,w.hold)<=5)put(w,w.hold,'tracą wkrótce rezerwację terminu',missing(w).length?'Do umowy brakuje: '+missing(w).join(', '):'Do umowy niczego nie brakuje',missing(w).length||unpriced(w).length?'extend':'send',missing(w).length||unpriced(w).length?'Przedłuż termin':'Wyślij umowę')}
   else{const c=clash(w);put(w,S.today,'pytają o termin',[pl(w.date),hall,g+' os.',c?'sala zajęta':'sala wolna'].filter(Boolean).join(', '),c||!w.date||!w.hall?'open':'hold',c||!w.date||!w.hall?'Otwórz':`Zarezerwuj na ${days(S.cfg.hold)}`)}continue}
  const sc=schedule(w),late=sc.find(r=>r.late),T0=calc(w).total,left=T0-paid(w);
  if(late)put(w,late.due,'mają zaległą ratę',`Brakuje ${zl(late.a-late.got)}, termin był ${pl(late.due)}`,'dr','Zapisz wpłatę',{k:'pay'});
  else if(S.today>w.date&&left>0)put(w,sc.at(-1).due,'są do rozliczenia po imprezie',`Zostało ${zl(left)}`,'dr','Zapisz wpłatę',{k:'pay'});
  if(left<0)put(w,S.today,'mają nadpłatę',`Do zwrotu ${zl(-left)}`,'dr','Zapisz zwrot',{k:'pay'});
  const lim=add(w.date,-w.contract.cancel),miss=chosen(w).filter(c=>c.got<c.n);
  if(S.today<=w.date&&miss.length&&diff(S.today,lim)<=14)put(w,diff(S.today,lim)<0?w.date:lim,'nie mają całego menu','Brakuje: '+miss.map(c=>`${c.name.toLowerCase()} (${c.n-c.got})`).join(', '),'dr','Uzupełnij menu',{k:'menu'})}
 return T.sort((a,b)=>a.n-b.n)}
const stateOf=w=>w.signed?'sig':w.contract?'sent':w.hold?'hold':'ask';
const wday=d=>new Date(d).getUTCDay();
const monday=d=>add(d,-((wday(d)+6)%7));
const monthOf=d=>+d.slice(5,7);
// Everything on one day in one hall: what occupies it, and questions that do not.
const onDay=(d,hall)=>({t:takenBy(d,hall),b:blockOn(d,hall),L:eventsOn(d,hall),asks:S.weds.filter(w=>w.date===d&&w.hall===hall&&!w.cancelled&&!w.signed&&!w.hold)});
function mondays(y){const a=[];let d=monday(`${y}-01-01`);while(d<=`${y}-12-31`){a.push(d);d=add(d,7)}return a}
const block=(title,date,end,hall,src,uid)=>{const b={id:'k'+Date.now()+S.blocks.length,uid:uid||'',block:true,names:title,date,end:end||date,hall:hall||'',src:src||'panel'};S.blocks.push(b);return b};
function extend(w){if(clash(w))return'Ta sala jest już zajęta w tym terminie.';w.hold=add(S.today,S.cfg.hold);say(w,`Rezerwacja przedłużona do ${pl(w.hold)}`);return''}

// A new type can mean another offer: drop what that offer does not have.
function setType(w,t){const was=isSmall(w);w.type=t;const now=isSmall(w);if(was===now)return false;[w.from,w.to]=now?[S.cfg.small.from,S.cfg.small.to]:['16:00','04:00'];const p=by(S.cat.packages,w.pkg);if(p&&!!p.small!==now){w.pkg='';w.dishes={}}for(const e of S.cat.extras)if(now&&e.big)delete w.ex[e.id];return true}
// Puts a widget at a place in a column. The place counts positions without the widget itself.
function moveWidget(id,zone,i){const H=S.cfg.home;for(const z of Object.keys(H))H[z]=H[z].filter(x=>x!==id);H[zone].splice(Math.max(0,Math.min(i,H[zone].length)),0,id)}

/* ---------- calendars: iCalendar (.ics) out and in ---------- */
const icsText=t=>String(t).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
const fold=l=>{const out=[];let cur='',n=0;for(const ch of l){const b=new TextEncoder().encode(ch).length;if(n+b>74){out.push(cur);cur=' ';n=1}cur+=ch;n+=b}return[...out,cur].join('\r\n')};
const compact=d=>d.replace(/-/g,'');
// Bookings only. Couples' names can be left out, prices and phones never go in.
function toIcs(hall,only){const stamp=compact(S.today)+'T000000Z',L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Panel sali//PL','CALSCALE:GREGORIAN','X-WR-CALNAME:'+icsText('Rezerwacje'+(hall?', '+by(S.cat.halls,hall).name:''))];
 for(const w of S.weds.filter(w=>(!only||w===only)&&(!hall||w.hall===hall)&&occupies(w).length)){const h=by(cat(w).halls,w.hall),o=occupies(w);
  L.push('BEGIN:VEVENT',`UID:wesele-${w.id}@panel-sali`,'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+compact(o[0]),'DTEND;VALUE=DATE:'+compact(add(o.at(-1),1)),'SUMMARY:'+icsText(`${w.signed?w.type:'Rezerwacja'} ${w.from}-${w.to}${S.cfg.sync.names?': '+w.names:''} (${h.name})`),'LOCATION:'+icsText(h.name),'STATUS:'+(w.signed?'CONFIRMED':'TENTATIVE'),'END:VEVENT')}
 return[...L,'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n'}
function icsDate(v,params){const m=v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/);if(!m)return null;let d=`${m[1]}-${m[2]}-${m[3]}`,h=m[4]==null?null:+m[4]+ +m[5]/60;
 if(m[7]){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(`${d}T${m[4]}:${m[5]}:00Z`)).map(x=>[x.type,x.value]));d=`${p.year}-${p.month}-${p.day}`;h=+p.hour+ +p.minute/60}
 return Number.isNaN(Date.parse(d))||add(d,0)!==d?null:{d,h}}
function parseIcs(text){if(!/BEGIN:VCALENDAR/i.test(text))return{err:'To nie jest plik kalendarza (.ics).'};
 const ev=[];let e=null,nested=0;for(const l of text.replace(/\r?\n[ \t]/g,'').split(/\r?\n/)){if(/^BEGIN:VEVENT/i.test(l)){e={};nested=0;continue}if(!e)continue;if(/^END:VEVENT/i.test(l)){ev.push(e);e=null;continue}if(/^BEGIN:/i.test(l)){nested++;continue}if(/^END:/i.test(l)){nested--;continue}if(nested)continue;
  const m=l.match(/^([A-Z-]+)((?:;[^:"]*(?:"[^"]*"[^:"]*)*)?):(.*)$/i);if(m)e[m[1].toUpperCase()]??=m[3]}
 const un=t=>(t||'').replace(/\\n/gi,' ').replace(/\\([,;\\])/g,'$1').trim(),out=[];let skipped=0;
 for(const e of ev){const a=icsDate(e.DTSTART||''),z=e.DTEND&&icsDate(e.DTEND);if(!a||/CANCELLED/i.test(e.STATUS||'')){skipped++;continue}
  // An all-day end is the day after. A party that ends in the morning belongs to the day it started.
  let end=z?z.d:a.d;if(z&&z.d>a.d&&(z.h==null||z.h<=12))end=add(z.d,-1);if(end<a.d)end=a.d;
  out.push({uid:e.UID||`${a.d}-${un(e.SUMMARY)}`,date:a.d,end,title:un(e.SUMMARY)||'Zajęte',where:un(e.LOCATION),repeats:!!e.RRULE})}
 return{events:out,skipped}}
function planImport(events){return events.filter(e=>e.end>=S.today).map(e=>{const text=(e.title+' '+e.where).toLowerCase(),hall=S.cat.halls.find(h=>text.includes(h.name.toLowerCase())||text.includes(h.name.toLowerCase().replace('sala ','')))?.id||'';return{...e,hall,...checkImport({...e,hall})}}).sort((a,b)=>a.date<b.date?-1:1)}
function checkImport(e){if(/^wesele-.*@panel-sali$/.test(e.uid))return{on:false,why:'to wpis z tego panelu',stop:true};if(S.blocks.some(b=>b.uid===e.uid))return{on:false,why:'już wczytane',stop:true};
 for(const h of S.cat.halls)if(!e.hall||e.hall===h.id)for(let d=e.date,i=0;d<=e.end&&i<370;d=add(d,1),i++){const t=takenBy(d,h.id,'',ALLDAY);if(t)return{on:false,why:`${h.name} jest już zajęta: ${t.names}`,stop:false}}
 return{on:true,why:e.repeats?'powtarza się, wczytamy tylko pierwszy termin':'',stop:false}}
function doImport(rows,src){const L=rows.filter(r=>r.on&&!r.stop);for(const r of L)block(r.title,r.date,r.end,r.hall,src,r.uid);return L.length}
const sampleIcs=k=>{const E=k==='account'?[['DTSTART;VALUE=DATE:20270422','DTEND;VALUE=DATE:20270424','Szkolenie obsługi','']]:[['DTSTART;TZID=Europe/Warsaw:20270516T120000','DTEND;TZID=Europe/Warsaw:20270516T200000','Komunia, rodzina Lis','Sala Belkowa'],['DTSTART:20270619T140000Z','DTEND:20270620T020000Z','Wesele Ada i Tymon','Sala Biała'],['DTSTART;VALUE=DATE:20270708','DTEND;VALUE=DATE:20270710','Remont kuchni',''],['DTSTART;VALUE=DATE:20270814','DTEND;VALUE=DATE:20270815','Wesele Majewscy','Sala Belkowa'],['DTSTART;VALUE=DATE:20261010','DTEND;VALUE=DATE:20261011','Wesele z zeszłego roku','Sala Biała']];
 return['BEGIN:VCALENDAR','VERSION:2.0',...E.flatMap(([a,b,t,l],i)=>['BEGIN:VEVENT',`UID:${k||'plik'}-${i}@example.com`,a,b,'SUMMARY:'+icsText(t),'LOCATION:'+l,'END:VEVENT']),'END:VCALENDAR'].join('\r\n')};
if(typeof module!=='undefined')module.exports={isSmall,terms,setType,moveWidget,seed,go,calc,schedule,count,people,send,accept,sign,pay,change,adjust,readTables,applyTables,sampleTables,find,tasks,wday,mondays,onDay,block,takenBy,eventsOn,openBefore,clash,dayPrice,parseIcs,planImport,doImport,toIcs,sampleIcs,paid,hold,lock,clash,get S(){return S}};
