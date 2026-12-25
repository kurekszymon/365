// Sample venue, offer and settings. Prices are integers in grosze.
const dish=(name,pic,photo)=>({name,pic});
const POOL={
 starter:[['Carpaccio z buraka','cold'],['Tatar z łososia','cold'],['Pasztet z żurawiną',''],['Krewetki w maśle','meat']],
 soup:[['Rosół z makaronem','soup1'],['Krem z pieczonej papryki','soup2'],['Krem ze szparagów (V-VI)','soup3'],['Żurek na zakwasie',''],['Krem z dyni (IX-X)','soup4']],
 main:[['Kotlet de volaille','meat'],['Kaczka z jabłkami','meat'],['Polędwiczki w sosie kurkowym','meat'],['Rolada wołowa','meat'],['Łosoś na szpinaku','fish'],['Zrazy z dzika',''],['Pierogi z soczewicą','cold'],['Schab ze śliwką','meat'],['Gołąbki z kaszą i grzybami','']],
 side:[['Ziemniaki z koperkiem','side1'],['Kluski śląskie','side2'],['Kasza pęczak',''],['Modra kapusta','side3'],['Surówka z marchewki','side4'],['Mizeria','side5'],['Buraczki na ciepło','side3'],['Fasolka szparagowa','side5']],
 dessert:[['Sernik z malinami','cake'],['Beza z owocami','cake'],['Fondant czekoladowy','cake'],['Szarlotka na ciepło','']],
 cold:[['Deska wędlin','cold'],['Deska serów','cold'],['Śledź w oleju',''],['Sałatka jarzynowa','side1'],['Galaretka drobiowa',''],['Roladki z cukinii','side5'],['Tymbaliki z łososia','fish'],['Sałatka z kozim serem','side5'],['Jajka faszerowane','side2'],['Schab w galarecie',''],['Hummus z warzywami','side4'],['Bruschetta z pomidorami','side3']],
 supper:[['Barszcz z pasztecikiem','soup2'],['Strogonow','soup4'],['Bogracz','soup2'],['Udka pieczone','meat'],['Leczo z ciecierzycą','side3'],['Szaszłyki','meat']]
};
const DISHES=Object.fromEntries(Object.entries(POOL).flatMap(([k,a])=>a.map(([name,pic],i)=>[k+i,{name,pic,pool:k}])));
const CATALOG={
 season:'2027',
 cats:[{id:'adult',name:'Dorośli',pct:100},{id:'child-3-5',name:'Dzieci 3-5 lat',pct:50},{id:'child-0-2',name:'Dzieci do 3 lat',pct:0},{id:'service',name:'Usługodawcy (zespół, fotograf)',pct:75}],
 diets:[{id:'vegetarian',name:'wegetariańska'},{id:'vegan',name:'wegańska'},{id:'gluten-free',name:'bez glutenu'},{id:'lactose-free',name:'bez laktozy'},{id:'nut-allergy',name:'alergia na orzechy'}],
 halls:[{id:'belkowa',name:'Sala Belkowa',cap:130,note:'Drewniany strop, wyjście do ogrodu',seats:9},{id:'biala',name:'Sala Biała',cap:200,note:'Duży parkiet, osobne wejście dla obsługi',seats:14}],
 packages:[
  {id:'menu-1',name:'Menu I',price:40500,note:'Klasyczne przyjęcie z bufetem zimnym',courses:[['soup','Zupa',1],['main','Dania główne',5],['side','Dodatki',6],['cold','Bufet zimny',7],['supper','Kolacja',3]]},
  {id:'menu-2',name:'Menu II',price:43500,note:'Więcej dań głównych i deser do wyboru',courses:[['soup','Zupa',1],['main','Dania główne',6],['side','Dodatki',6],['dessert','Deser',1],['cold','Bufet zimny',8],['supper','Kolacja',3]]},
  {id:'menu-3',name:'Menu III',price:48500,note:'Z przystawką i największym bufetem',courses:[['starter','Przystawka',1],['soup','Zupa',1],['main','Dania główne',6],['side','Dodatki',6],['dessert','Deser',1],['cold','Bufet zimny',10],['supper','Kolacja',3]]}],
 dishes:DISHES,
 extras:[
  {id:'corkage',name:'Korkowe',rule:'pp',price:1500,note:'własny alkohol'},
  {id:'rustic',name:'Wiejski stół',rule:'pp',price:3000,note:'wędliny, smalec, ogórki'},
  {id:'lemonade',name:'Stół z lemoniadami',rule:'pp',price:2500,note:''},
  {id:'bartender',name:'Zewnętrzny barman',rule:'step',steps:{belkowa:[[9999,50000]],biala:[[120,60000],[9999,70000]]},note:'cena zależy od sali i liczby osób'},
  {id:'table',name:'Drewniany stół pary młodej',rule:'fixed',price:50000,note:''},
  {id:'tatar',name:'Tatar przygotowany przy gościach',rule:'unit',price:2800,unit:'porcja',note:''},
  {id:'sign',name:'Świecący napis',rule:'one',options:[['LOVE',30000],['MIŁOŚĆ',40000],['MISIAKI',50000]],note:''},
  {id:'live',name:'Gotowanie na żywo',rule:'quote',hint:'40-45 zł za osobę',note:'cenę podaje sala'},
  {id:'nextday',name:'Poprawiny (do 6 godzin)',rule:'pp',price:14000,note:'zajmują salę także następnego dnia'}],
 rooms:[{id:'single',name:'Pokój jednoosobowy',price:28000,count:8},{id:'double',name:'Pokój dwuosobowy',price:32000,count:38},{id:'quad',name:'Pokój czteroosobowy',price:62000,count:9},{id:'bed',name:'Dostawka',price:15000,count:20}]
};
const PEOPLE=['adult','child-3-5','child-0-2'];
const CONFIG={
 hold:7,cancel:30,prices:true,
 steps:[{id:'date',name:'Termin i sala',on:true},{id:'guests',name:'Goście',on:true},{id:'menu',name:'Menu',on:true},{id:'extras',name:'Dodatki',on:true},{id:'rooms',name:'Pokoje',on:true},{id:'sum',name:'Podsumowanie',on:true}],
 statuses:[
  {id:'s1',name:'Nowe zapytanie',color:'#7a8f7e',fact:'request'},{id:'s2',name:'Termin zarezerwowany',color:'#5d8fa8',fact:'held'},{id:'s3',name:'Umowa wysłana',color:'#b98a2f',fact:'sent'},{id:'s4',name:'Czeka na potwierdzenie sali',color:'#a9592b',fact:'accepted'},{id:'s5',name:'Podpisana',color:'#43684b',fact:'signed'},{id:'s6',name:'Zadatek wpłacony',color:'#2f7d6b',fact:'deposit'},{id:'s7',name:'Rozliczone',color:'#6b5a8a',fact:'settled'},{id:'s8',name:'Rezygnacja',color:'#8a8a8a',fact:'cancelled'}],
 sched:[{kind:'Zadatek',type:'fixed',val:300000,ref:'sign',days:0},{kind:'Zaliczka',type:'pct',val:25,ref:'before',days:180},{kind:'Zaliczka',type:'pct',val:25,ref:'before',days:60},{kind:'Dopłata końcowa',type:'rest',val:0,ref:'after',days:7}]
};
const FACTS={'':'bez powiązania',request:'przyszło zapytanie',held:'termin zarezerwowany',sent:'umowa wysłana',accepted:'para zaakceptowała',signed:'sala potwierdziła umowę',deposit:'pierwsza rata opłacona',settled:'wszystko opłacone po weselu',cancelled:'rezygnacja'};
