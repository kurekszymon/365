// Sample venue, offer and settings. Prices are integers in grosze.
const POOL={
 starter:['Carpaccio z buraka','Tatar z łososia','Pasztet z żurawiną','Krewetki w maśle'],
 soup:['Rosół z makaronem','Krem z pieczonej papryki','Krem ze szparagów (V-VI)','Żurek na zakwasie','Krem z dyni (IX-X)'],
 main:['Kotlet de volaille','Kaczka z jabłkami','Polędwiczki w sosie kurkowym','Rolada wołowa','Łosoś na szpinaku','Zrazy z dzika','Pierogi z soczewicą','Schab ze śliwką','Gołąbki z kaszą i grzybami'],
 side:['Ziemniaki z koperkiem','Kluski śląskie','Kasza pęczak','Modra kapusta','Surówka z marchewki','Mizeria','Buraczki na ciepło','Fasolka szparagowa'],
 dessert:['Sernik z malinami','Beza z owocami','Fondant czekoladowy','Szarlotka na ciepło'],
 cold:['Deska wędlin','Deska serów','Śledź w oleju','Sałatka jarzynowa','Galaretka drobiowa','Roladki z cukinii','Tymbaliki z łososia','Sałatka z kozim serem','Jajka faszerowane','Schab w galarecie','Hummus z warzywami','Bruschetta z pomidorami'],
 supper:['Barszcz z pasztecikiem','Strogonow','Bogracz','Udka pieczone','Leczo z ciecierzycą','Szaszłyki']
};
// Wikimedia Commons, cropped: dish, title, author, licence, page, licence page.
const PHOTOS=[["soup0", "Broth", "Mariuszjbie", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Broth.jpg", "https://creativecommons.org/licenses/by-sa/3.0"],
 ["soup4", "Flickr - cyclonebill - Græskarsuppe med chili", "cyclonebill", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:Flickr_-_cyclonebill_-_Gr%C3%A6skarsuppe_med_chili.jpg", "https://creativecommons.org/licenses/by-sa/2.0"],
 ["main0", "Chicken kiev", "Jon Sullivan", "Public domain", "https://commons.wikimedia.org/wiki/File:Chicken_kiev.jpg", ""],
 ["main1", "Duck-roasted", "Phr~commonswiki", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Duck-roasted.jpg", "http://creativecommons.org/licenses/by-sa/3.0/"],
 ["main3", "0076 Speckmantel mit ..., 2013", "Silar", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:0076_Speckmantel_mit_...,_2013.JPG", "https://creativecommons.org/licenses/by-sa/3.0"],
 ["main4", "Baked salmon", "BrokenSphere", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Baked_salmon.JPG", "https://creativecommons.org/licenses/by-sa/3.0"],
 ["main6", "02024 0417 Pierogi (Dumplings)", "Silar", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:02024_0417_Pierogi_(Dumplings).jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
 ["side1", "Kluski śląskie 01", "Ewkaa", "CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Kluski_%C5%9Bl%C4%85skie_01.jpg", "https://creativecommons.org/licenses/by-sa/4.0"],
 ["cold0", "Camporosso Trattoria Al Montone 04", "Joadl", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Camporosso_Trattoria_Al_Montone_04.JPG", "https://creativecommons.org/licenses/by-sa/3.0"],
 ["cold8", "Oeufsmayo", "Eyone", "Public domain", "https://commons.wikimedia.org/wiki/File:Oeufsmayo.JPG", ""],
 ["cold10", "Beanshoots humus", "autor niepodany", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Beanshoots_humus.jpg", "http://creativecommons.org/licenses/by-sa/3.0/"],
 ["dessert0", "A cheesecake in Kardamena, Kos, Greece (5654103901)", "Michal Osmenda from Brussels, Belgium", "CC BY-SA 2.0", "https://commons.wikimedia.org/wiki/File:A_cheesecake_in_Kardamena,_Kos,_Greece_(5654103901).jpg", "https://creativecommons.org/licenses/by-sa/2.0"],
 ["supper1", "Beef Stroganoff on Pasta", "jgodsey", "CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Beef_Stroganoff_on_Pasta.jpg", "https://creativecommons.org/licenses/by/2.0"],
 ["supper3", "Polo asado con mazás", "Norrin strange", "CC BY-SA 3.0", "https://commons.wikimedia.org/wiki/File:Polo_asado_con_maz%C3%A1s.JPG", "https://creativecommons.org/licenses/by-sa/3.0"]];
const DISHES=Object.fromEntries(Object.entries(POOL).flatMap(([k,a])=>a.map((name,i)=>[k+i,{name,pool:k,...(PHOTOS.some(p=>p[0]===k+i)?{img:`img/${k+i}.jpg`}:{})}])));
const CATALOG={
 season:'2027',
 // Percent added to the menu price on a weekday, 0 = Sunday. Saturday is the baseline.
 dayPct:{0:0,1:0,2:0,3:0,4:-10,5:0,6:0},
 types:['Wesele','Chrzciny','Komunia','Jubileusz','Impreza firmowa','Inna impreza'],
 cats:[{id:'adult',name:'Dorośli',pct:100},{id:'child-3-5',name:'Dzieci 3-5 lat',pct:50},{id:'child-0-2',name:'Dzieci do 3 lat',pct:0},{id:'service',name:'Usługodawcy (zespół, fotograf)',pct:75}],
 diets:[{id:'vegetarian',name:'wegetariańska'},{id:'vegan',name:'wegańska'},{id:'gluten-free',name:'bez glutenu'},{id:'lactose-free',name:'bez laktozy'},{id:'nut-allergy',name:'alergia na orzechy'}],
 halls:[{id:'belkowa',name:'Sala Belkowa',cap:130,note:'Drewniany strop, wyjście do ogrodu',seats:9,max:1,gap:2},{id:'biala',name:'Sala Biała',cap:200,note:'Duży parkiet, osobne wejście dla obsługi',seats:14,max:2,gap:2}],
 packages:[
  {id:'menu-1',name:'Menu I',price:40500,note:'Klasyczne przyjęcie z bufetem zimnym',courses:[['soup','Zupa',1],['main','Dania główne',5],['side','Dodatki',6],['cold','Bufet zimny',7],['supper','Kolacja',3]]},
  {id:'menu-2',name:'Menu II',price:43500,note:'Więcej dań głównych i deser do wyboru',courses:[['soup','Zupa',1],['main','Dania główne',6],['side','Dodatki',6],['dessert','Deser',1],['cold','Bufet zimny',8],['supper','Kolacja',3]]},
  {id:'menu-3',name:'Menu III',price:48500,note:'Z przystawką i największym bufetem',courses:[['starter','Przystawka',1],['soup','Zupa',1],['main','Dania główne',6],['side','Dodatki',6],['dessert','Deser',1],['cold','Bufet zimny',10],['supper','Kolacja',3]]},
  {id:'small-1',small:true,name:'Obiad rodzinny',price:16500,note:'Dwudaniowy obiad z deserem, do 4 godzin',courses:[['soup','Zupa',1],['main','Dania główne',2],['side','Dodatki',3],['dessert','Deser',1]]},
  {id:'small-2',small:true,name:'Przyjęcie popołudniowe',price:22500,note:'Obiad i bufet zimny, do 6 godzin',courses:[['soup','Zupa',1],['main','Dania główne',3],['side','Dodatki',3],['dessert','Deser',1],['cold','Bufet zimny',4]]}],
 dishes:DISHES,
 extras:[ // big: only for weddings and other large events
  {id:'corkage',name:'Korkowe',rule:'pp',price:1500,note:'własny alkohol'},
  {id:'rustic',name:'Wiejski stół',rule:'pp',price:3000,note:'wędliny, smalec, ogórki'},
  {id:'lemonade',name:'Stół z lemoniadami',rule:'pp',price:2500,note:''},
  {id:'bartender',big:true,name:'Zewnętrzny barman',rule:'step',steps:{belkowa:[[9999,50000]],biala:[[120,60000],[9999,70000]]},note:'cena zależy od sali i liczby osób'},
  {id:'table',big:true,name:'Drewniany stół pary młodej',rule:'fixed',price:50000,note:''},
  {id:'tatar',name:'Tatar przygotowany przy gościach',rule:'unit',price:2800,unit:'porcja',note:''},
  {id:'sign',big:true,name:'Świecący napis',rule:'one',options:[['LOVE',30000],['MIŁOŚĆ',40000],['MISIAKI',50000]],note:''},
  {id:'live',name:'Gotowanie na żywo',rule:'quote',hint:'40-45 zł za osobę',note:'cenę podaje sala'},
  {id:'nextday',big:true,name:'Poprawiny (do 6 godzin)',rule:'pp',price:14000,note:'zajmują salę także następnego dnia'}],
 rooms:[{id:'single',name:'Pokój jednoosobowy',price:28000,count:8},{id:'double',name:'Pokój dwuosobowy',price:32000,count:38},{id:'quad',name:'Pokój czteroosobowy',price:62000,count:9},{id:'bed',name:'Dostawka',price:15000,count:20}]
};
const PEOPLE=['adult','child-3-5','child-0-2'];
const HOME=()=>({top:['season'],a:['tasks','finance'],b:['next','due'],off:['asks','mail']});
const CONFIG={
 hold:7,cancel:30,prices:true,
 // Smaller events have their own packages, instalments and deadline.
 small:{types:['Chrzciny','Komunia','Jubileusz'],cancel:7,from:'12:00',to:'16:00',sched:[{kind:'Zadatek',type:'fixed',val:100000,ref:'sign',days:0},{kind:'Dopłata końcowa',type:'rest',val:0,ref:'after',days:3}]},
 // The desktop: which widget sits in which column, in order.
 home:HOME(),
 days:[4,5,6,0], // days shown in the calendar, 0 = Sunday
 sync:{names:true,google:false,outlook:false},
 steps:[{id:'date',name:'Termin i sala',on:true},{id:'menu',name:'Menu',on:true},{id:'guests',name:'Goście',on:true},{id:'extras',name:'Dodatki',on:true},{id:'rooms',name:'Pokoje',on:true},{id:'sum',name:'Podsumowanie',on:true}],
 statuses:[
  {id:'s1',name:'Nowe zapytanie',color:'#3a7fb5',fact:'request'},{id:'s2',name:'Termin zarezerwowany',color:'#eda35c',fact:'held'},{id:'s3',name:'Umowa wysłana',color:'#f0a6b1',fact:'sent'},{id:'s4',name:'Czeka na potwierdzenie sali',color:'#c9596b',fact:'accepted'},{id:'s5',name:'Podpisana',color:'#0b6b4b',fact:'signed'},{id:'s6',name:'Zadatek wpłacony',color:'#5aa588',fact:'deposit'},{id:'s7',name:'Rozliczone',color:'#a5c9b9',fact:'settled'},{id:'s8',name:'Rezygnacja',color:'#b9c1bb',fact:'cancelled'}],
 sched:[{kind:'Zadatek',type:'fixed',val:300000,ref:'sign',days:0},{kind:'Zaliczka',type:'pct',val:25,ref:'before',days:180},{kind:'Zaliczka',type:'pct',val:25,ref:'before',days:60},{kind:'Dopłata końcowa',type:'rest',val:0,ref:'after',days:7}]
};
const FACTS={'':'bez powiązania',request:'przyszło zapytanie',held:'termin zarezerwowany',sent:'umowa wysłana',accepted:'para zaakceptowała',signed:'sala potwierdziła umowę',deposit:'pierwsza rata opłacona',settled:'wszystko opłacone po imprezie',cancelled:'rezygnacja'};
