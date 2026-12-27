/* Redigerbar startplan. Alla datum är lokala kalenderdatum (ingen UTC-konvertering). */
const TYPES = {
 interval:{label:'Intervaller',short:'Intervall',color:'#ff8b89',xp:15},
 threshold:{label:'Tröskelpass',short:'Tröskel',color:'#ffc36c',xp:15},
 easy:{label:'Lugn distans',short:'Distans',color:'#82bfff',xp:10},
 long:{label:'Långpass',short:'Långpass',color:'#8ce3a8',xp:15},
 trail:{label:'Terrängpass',short:'Trail',color:'#6bd9d0',xp:15},
 race:{label:'Tävling',short:'Lopp',color:'#c7acff',xp:30}
};
const isoDate = d => [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const fromISO = s => new Date(s+'T12:00:00');
const addDays = (s,n) => {const d=fromISO(s);d.setDate(d.getDate()+n);return isoDate(d);};
const LONG_NOTE='Lugnt prattempo, ungefär 3–4/10. Nike Vomero Plus, eller Hoka Challenger 8 på blandat underlag. Spring långsammare om det behövs.';
const EASY_NOTE='Lugnt prattempo, ungefär 3–4/10. Nike Vomero Plus. Låt återhämtningen styra farten.';
const intervalNote=(work,rest,extra='')=>'15 min lugn uppvärmning. '+work+'. '+rest+' lugn joggvila mellan intervallerna. 10 min nedjogg. Ingen maxlöpning; håll jämn fart och sänk tempot om det behövs. Adidas Evo SL. '+extra;
const THRESHOLD_NOTE='Kontrollerat ansträngande, cirka 6–7/10; inte tävlingsfart. 15 min uppvärmning, 2 min lugn joggvila mellan delarna, 10 min nedjogg. Sänk tempot om ansträngningen blir för hög.';
const TRAIL_NOTE='Hoka Challenger 8. Spring efter ansträngning, inte efter klockan. Korta steg på rötter och stenar. Gå i branta eller hala partier om det behövs.';
const buildPlan=()=>{
 let a=[];
 const add=(date,type,title,pace,notes,optional=false)=>a.push({id:'p-'+date+'-'+type,date,type,title,pace,notes,optional,done:false,result:'',completedAt:null});
 const race=(date,title,pace,notes)=>add(date,'race',title,pace,notes);
 const easy=(date,dist,optional=false,notes=EASY_NOTE)=>add(date,'easy',dist+' lugnt','5:30–6:00/km eller prattempo',notes,optional);
 const long=(date,dist,optional=false,notes=LONG_NOTE)=>add(date,'long',dist+' långpass','5:30–6:00/km eller prattempo',notes,optional);
 const quality=(date,work,pace,rest='2 min',type='interval',extra='')=>add(date,type,work,pace,type==='threshold'?THRESHOLD_NOTE:intervalNote(work,rest,extra));
 const trail=(date,title,notes,optional=false)=>add(date,'trail',title,'Lugnt • efter terrängen',TRAIL_NOTE+' '+notes,optional);
 // Veckor 1–17. Januari: lördagens kvalitet, torsdagens lugna pass och frivillig tisdag.
 const spring=[
 ['4 × 3 min','4:25–4:35/km','7 km','10–12 km'],
 ['4 × 3 min','4:25–4:35/km','7 km','10–12 km'],
 ['5 × 3 min','4:25–4:35/km','7 km','12 km'],
 ['4 × 2 min','4:25–4:35/km','6 km','10 km'],
 ['5 × 3 min','4:20–4:35/km','7–8 km','12 km'],
 ['3 × 8 min tröskel','4:45–4:55/km','7–8 km','12–14 km'],
 ['4 × 1 000 m','4:25–4:35/km','7–8 km','12–14 km'],
 ['4 × 3 min','4:25–4:35/km','6 km','10 km'],
 ['6 × 400 m','4:05–4:20/km','7–8 km','12–14 km'],
 ['3 × 10 min tröskel','4:45–4:55/km','7–8 km','12–14 km'],
 ['5 × 1 000 m','4:20–4:35/km','7–8 km','12–14 km'],
 ['4 × 3 min','4:25–4:35/km','6 km','10 km'],
 ['5 × 1 000 m','4:20–4:30/km','7–8 km','12–14 km'],
 ['8 × 400 m','4:05–4:20/km','7–8 km','12 km'],
 ['3 × 1 600 m','4:25–4:35/km','7–8 km','12 km'],
 ['4 × 3 min','4:25–4:35/km','6 km','10 km'],
 ['4 × 1 000 m','4:20–4:30/km','6–7 km','10 km'],
 ['5 × 3 min','4:25–4:35/km','7 km','10 km'],
 ['3 × 1 000 m','4:24–4:35/km','6 km','8 km']
 ];
 spring.forEach((v,w)=>{
 const mon=addDays('2027-01-04',7*w), jan=w<4;
 quality(addDays(mon,jan?5:1),v[0],v[1],v[0].includes('400 m')?'90 sek':v[0].includes('1 600')?'3 min':'2 min',v[0].includes('tröskel')?'threshold':'interval',w>=12?'Prova Metaspeed Sky på ren, halkfri asfalt om du är van vid skorna.':'');
 easy(addDays(mon,3),v[2]);
 long(addDays(mon,jan?1:6),v[3],jan,jan?LONG_NOTE+' Frivilligt i januari; korta gärna ned eller hoppa över efter en tuff arbetsdag.':LONG_NOTE);
 });
 // Lopp 1, onsdag 19 maj. Sista veckan är lätt.
 easy('2027-05-17','4–5 km',false,'Mycket lugnt. Eventuellt några korta, avspända fartökningar om benen känns bra.');
 race('2027-05-19','Västerviksfemman','5 km · mål under 22:00','PB: 22:40 (4:32/km). Måltempo ca 4:24/km. Metaspeed Sky Tokyo om de känns bra. Värm upp lugnt.');
 easy('2027-05-23','5–7 km',true,'Återhämtning efter loppet. Vila om du fortfarande är trött eller öm.');
 // Veckor inför 6,2 km i juli.
 const summer1=[
 ['4 × 3 min','4:25–4:35/km','7 km','10–12 km'],
 ['3 × 8 min tröskel','4:45–4:55/km','7 km','12 km'],
 ['5 × 1 000 m','4:25–4:35/km','7–8 km','12–14 km'],
 ['4 × 2 min','4:25–4:35/km','6 km','10 km'],
 ['3 × 10 min tröskel','4:40–4:55/km','7–8 km','12–14 km'],
 ['4 × 1 200 m','4:30–4:40/km','7 km','11–12 km']
 ];
 summer1.forEach((v,w)=>{const mon=addDays('2027-05-24',w*7);quality(addDays(mon,1),v[0],v[1],'2 min',v[0].includes('tröskel')?'threshold':'interval');easy(addDays(mon,3),v[2]);long(addDays(mon,6),v[3]);});
 quality('2027-07-06','4 × 400 m','4:15–4:30/km','90 sek');
 easy('2027-07-08','5–6 km');
 easy('2027-07-10','3–4 km',true,'Mycket lugnt; hoppa över om du vill vila inför loppet.');
 race('2027-07-12','Västervik City Run','6,2 km · mål under 28:00','PB: 28:57. Måltempo ca 4:31/km. Spring kontrollerat första delen.');
 easy('2027-07-15','5–7 km',true,'Lugn återhämtning efter loppet. Vila vid ömhet.');
 long('2027-07-18','8–10 km',true);
 // Milloppet: två uppbyggnadsveckor och taper.
 quality('2027-07-20','3 × 8 min tröskel','4:40–4:55/km','2 min','threshold');easy('2027-07-22','7 km');long('2027-07-25','12 km');
 quality('2027-07-27','4 × 1 200 m','4:30–4:40/km','2 min');easy('2027-07-29','7 km');long('2027-08-01','10 km');
 quality('2027-08-03','4 × 400 m','4:20–4:35/km','90 sek');easy('2027-08-05','4–5 km');
 race('2027-08-07','TyngreSnabbare','10 km · mål under 46:00','PB på 10 km: 47:40. Måltempo ca 4:36/km. Viktklass-/startregler är inte verifierade; kontrollera arrangörens aktuella information.');
 easy('2027-08-10','5–6 km',true,'Återhämtning efter loppet. Vila om benen inte känns bra.');easy('2027-08-12','6–7 km',true);long('2027-08-15','9–10 km');
 quality('2027-08-17','4 × 3 min','4:25–4:35/km');easy('2027-08-19','7 km');long('2027-08-22','12 km');
 quality('2027-08-24','3 × 8 min tröskel','4:45–4:55/km','2 min','threshold');easy('2027-08-26','7 km');long('2027-08-29','12 km');
 // Höst: byt ut ett kvalitetspass eller långpass mot terräng, inte extra mängd.
 const autumn=[
 ['6–7 km lätt trail','Välj stigar med några rötter och stenar. Håll låg intensitet.','7 km','12 km',false],
 ['6–8 km trail + 4 korta backar','Värm upp lugnt. 4 × 30 sek kontrollerat uppför; gå/jogga ned.','7 km','12 km',true],
 ['7–8 km teknisk trail','Öva fotisättning och säkra nedförspassager i lugn fart.','7 km','12–13 km',false],
 ['5–6 km lätt trail','Lätt återhämtningsvecka. Ingen fartjakt.','6 km','10 km',false],
 ['7–8 km trail + 5 korta backar','5 × 30–45 sek i en lagom backe. Gå/jogga ned; ingen sprint.','7 km','12–13 km',true],
 ['7–8 km teknisk trail','Variation i underlag och korta backar. Öva på att läsa stigen.','7 km','13–14 km',true],
 ['8 km trail med backar','Korta, kontrollerade steg nedför. Gå där det är brant eller halt.','7 km','12–14 km',true],
 ['6 km lätt trail','Återhämtningsvecka. Lugnt och lätt.','6 km','10 km',false],
 ['7–8 km lätt trail','Bana som liknar Gränsö om möjligt, utan att pressa.','6–7 km','11–12 km',true],
 ['6 km trail','Korta, lättare stigar. Prioritera pigga ben inför loppet.','6 km','8–9 km',false]
 ];
 autumn.forEach((v,w)=>{const mon=addDays('2027-08-30',w*7);trail(addDays(mon,1),v[0],v[1]);easy(addDays(mon,3),v[2]);if(v[4])trail(addDays(mon,6),v[3]+' trail-långpass','Lugnt, gärna blandat underlag. Korta ned om du blir trött av terrängen.');else long(addDays(mon,6),v[3]);});
 trail('2027-11-09','4–5 km lätt trail','Bara en lugn runda. Inga hårda backar.');
 easy('2027-11-11','3–4 km',true,'Mycket lugnt, eller vila.');
 race('2027-11-13','Gränsö Trailrun','15 km · mål: slå 1:24:35','PB: 1:24:35. Anpassa farten efter rötter, stenar och branta partier. Hoka Challenger 8.');
 // Återhämtning och underhåll resten av året.
 easy('2027-11-18','4–6 km',true,'Återhämtning. Vänta tills kroppen känns återställd.');easy('2027-11-21','6–8 km',true);
 for(let w=0;w<6;w++){const mon=addDays('2027-11-22',w*7);easy(addDays(mon,1),'6–7 km');if(w%2===0)trail(addDays(mon,3),'6–7 km lätt trail','Underhåll terrängvanan.',true);else easy(addDays(mon,3),'6–7 km',true);const sun=addDays(mon,6);if(sun<'2028-01-01')long(sun,w===5?'10 km':'10–12 km',w===4);}
 return a.sort((x,y)=>x.date.localeCompare(y.date));
};
