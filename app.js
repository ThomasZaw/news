(function(){
'use strict';
var E=null,LIVE=null,ENSO=null,MK=null,key='all',view='home',TOPICS=[];
function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}
function mm(t,x){var n=el(t||'span','mm',x);n.lang='my';return n}
function $(i){return document.getElementById(i)}
function store(k,v){try{if(v===undefined){return JSON.parse(localStorage.getItem(k))}localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function safe(u){return /^https?:\/\//.test(u||'')?u:'#'}
function srcs(a){var p=el('div','src');p.append('Source: ');a.forEach(function(s,i){if(i)p.append(', ');var l=el('a',null,s.name);l.href=safe(s.url);l.target='_blank';l.rel='noopener';p.append(l)});return p}
function dir(v){return v>0?'up':v<0?'down':'flat'}
function pct(v){if(!v)return 'unchanged';return (v>0?'▲ +':'▼ −')+Math.abs(v).toFixed(2).replace(/0$/,'')+'%'}
function ago(iso){var m=Math.max(0,Math.round((Date.now()-new Date(iso))/6e4));return m<1?'now':m<60?m+'m':m<1440?Math.round(m/60)+'h':Math.round(m/1440)+'d'}
function clear(n){while(n.firstChild)n.removeChild(n.firstChild)}
function ygn(){var y=new Date(Date.now()+6.5*36e5);return [y.getUTCFullYear(),y.getUTCMonth()+1,y.getUTCDate()]}
function iso(d){return d[0]+'-'+String(d[1]).padStart(2,'0')+'-'+String(d[2]).padStart(2,'0')}

/* Text size */
function size(n){n=Math.max(-1,Math.min(2,n|0));document.documentElement.dataset.size=n;store('pd-size',n);return n}
var sz=size(store('pd-size')||0);
function each(q,fn){Array.prototype.forEach.call(document.querySelectorAll(q),fn)}
var T=PX.T,LITE=PX.lite(),V=document.documentElement.dataset.v||'';
function langBtns(){each('.lang',function(b){b.textContent=window.PD_LANG==='mm'?'English':'မြန်မာ';b.lang=window.PD_LANG==='mm'?'en':'my';b.setAttribute('aria-label',window.PD_LANG==='mm'?'Switch to English':'မြန်မာဘာသာသို့ ပြောင်းရန်');b.onclick=function(){window.setLang(window.PD_LANG==='mm'?'en':'mm')}})}langBtns();
each('.size-up',function(b){b.onclick=function(){sz=size(sz+1);redraw()}});each('.size-down',function(b){b.onclick=function(){sz=size(sz-1);redraw()}});

/* Burmese calendar */
var M=ceMmDateTime,TR=new ceMmTranslate();
function tr(s){return TR.T(s,1)}
function md(d){return new M(M.w2j(d[0],d[1],d[2],12,0,0,0),6.5)}
var POST=[['Garuda','ဂဠုန်'],['Tiger','ကျား'],['Lion','ခြင်္သေ့'],['Tusked elephant','ဆင်'],['Rat','ကြွက်'],['Guinea pig','ပူး'],['Naga','နဂါး']];
function wd(d){return new Date(Date.UTC(d[0],d[1]-1,d[2])).getUTCDay()}
var WDN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
function mmLine(m){return tr(m.ToMString('&M &P &ff'))}
function mmNum(n){return tr(String(n))}
var TODAY=ygn(),calView=[TODAY[0],TODAY[1]],pick=TODAY.slice(),HOL=null,EDAGE=0;
var HMM={"New Year's Day":'နိုင်ငံတကာ နှစ်ဆန်းတစ်ရက်နေ့','New Year holiday':'နှစ်သစ် ရုံးပိတ်ရက်','Independence Day':'လွတ်လပ်ရေးနေ့','Union Day':'ပြည်ထောင်စုနေ့','Union Day holiday':'ပြည်ထောင်စုနေ့ ရုံးပိတ်ရက်','Chinese New Year':'တရုတ်နှစ်သစ်ကူး',"Peasants' Day":'တောင်သူလယ်သမားနေ့',"Peasants' Day holiday":'တောင်သူလယ်သမားနေ့ ရုံးပိတ်ရက်','Armed Forces Day':'တပ်မတော်နေ့','Resistance Day':'တော်လှန်ရေးနေ့','Thingyan':'သင်္ကြန်','Thingyan and New Year':'သင်္ကြန်နှင့် နှစ်သစ်',"Myanmar New Year's Day":'မြန်မာနှစ်ဆန်းတစ်ရက်နေ့','Labour Day':'အလုပ်သမားနေ့',"Martyrs' Day":'အာဇာနည်နေ့','National Day':'အမျိုးသားနေ့','National Day holiday':'အမျိုးသားနေ့ ရုံးပိတ်ရက်','Christmas Day':'ခရစ္စမတ်နေ့','Karen New Year':'ကရင်နှစ်သစ်ကူးနေ့','Karen New Year holiday':'ကရင်နှစ်သစ် ရုံးပိတ်ရက်',"Karen New Year's Day":'ကရင်နှစ်သစ်ကူးနေ့','Full moon of Tabaung':'တပေါင်းလပြည့်နေ့','Full moon of Kason':'ကဆုန်လပြည့်နေ့','Kason holiday':'ကဆုန် ရုံးပိတ်ရက်','Full moon of Waso':'ဝါဆိုလပြည့်နေ့','Thadingyut':'သီတင်းကျွတ်','Thadingyut holiday':'သီတင်းကျွတ် ရုံးပိတ်ရက်','Full moon of Thadingyut':'သီတင်းကျွတ်လပြည့်နေ့','Full moon of Tazaungmon':'တန်ဆောင်မုန်းလပြည့်နေ့','Tazaungmon holiday':'တန်ဆောင်မုန်း ရုံးပိတ်ရက်','Public holiday':'ရုံးပိတ်ရက်','Eid':'အိဒ်နေ့','Diwali':'ဒီပါဝလီနေ့','Buddha Day':'ဗုဒ္ဓနေ့','Start of Buddhist Lent':'ဝါဆိုနေ့','End of Buddhist Lent':'ဝါကျွတ်နေ့','Tazaungdaing':'တန်ဆောင်တိုင်','Sabbath (Uposatha day)':'ဥပုသ်နေ့','Sabbath eve':'အဖိတ်နေ့','Thingyan Akyo':'သင်္ကြန်အကြို','Thingyan Akya':'သင်္ကြန်အကျ','Thingyan Akyat':'သင်္ကြန်အကြတ်','Thingyan Atat':'သင်္ကြန်အတက်'};
var FMN={Tabaung:'Tabaung pagoda festival',Kason:'Buddha Day, watering the Bodhi tree',Waso:'Start of Buddhist Lent',Thadingyut:'End of Buddhist Lent, festival of lights',Tazaungmon:'Tazaungdaing festival of lights'};
var HSKIP=/Valentine|April Fool|Halloween|Earth Day|Red Cross|United Nations|Teachers|Easter|Good Friday|^Holiday$|Christmas/;
var FMNM={'Tabaung pagoda festival':'တပေါင်းပွဲတော်','Buddha Day, watering the Bodhi tree':'ဗုဒ္ဓနေ့၊ ညောင်ရေသွန်းပွဲ','Start of Buddhist Lent':'ဝါဆိုနေ့၊ ဓမ္မစကြာနေ့','End of Buddhist Lent, festival of lights':'ဝါကျွတ်နေ့၊ မီးထွန်းပွဲ','Tazaungdaing festival of lights':'တန်ဆောင်တိုင် မီးထွန်းပွဲ'};
function hmm(n){if(HMM[n])return HMM[n];if(FMNM[n])return FMNM[n];var m=n.match(/^Full moon of (.+)$/);if(m)return tr(m[1])+'လပြည့်နေ့';m=n.match(/^(.+) full moon holiday$/);if(m)return tr(m[1])+'လပြည့် ရုံးပိတ်ရက်';var t=tr(n);return /[A-Za-z]/.test(t)?'':t}
function dayInfo(dt){var k=md(dt),off=HOL&&HOL.years[String(dt[0])],key=iso(dt),pub=[],rel=[],lib=k.holidays;
  if(off)off.days.forEach(function(x){if(x[0]===key){var fm=x[1].match(/^Full moon of (.+)$/);pub.push(fm&&k.mp!==1?fm[1]+' full moon holiday':x[1])}});
  else lib.forEach(function(n){if(!/^Thingyan A/.test(n)&&!/Buddha Day|Buddhist Lent|Tazaungdaing|Tabaung Pwe/.test(n))pub.push(n==='Holiday'?'Public holiday':n)});
  lib.forEach(function(n){if(/^Thingyan A/.test(n))rel.push(n)});
  if(k.mp===1){var mn=k.ToMString('&M').replace(/^(First|Second|Late) /,''),f='Full moon of '+mn;if(pub.indexOf(f)<0)rel.push(f);if(FMN[mn])rel.push(FMN[mn])}
  if(!off)lib.forEach(function(n){if(/Buddha Day|Buddhist Lent|Tazaungdaing|Tabaung Pwe/.test(n)&&k.mp!==1)rel.push(n)});
  k.holidays2.forEach(function(n){if(!HSKIP.test(n)&&rel.indexOf(n)<0&&pub.indexOf(n)<0)rel.push(n)});
  if(k.sabbath)rel.push(k.sabbath==='Sabbath'?'Sabbath (Uposatha day)':'Sabbath eve');
  return {k:k,pub:pub,rel:rel}}
function nextHoliday(){for(var i=1;i<400;i++){var t=Date.UTC(TODAY[0],TODAY[1]-1,TODAY[2]+i),d=new Date(t),dt=[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()],x=dayInfo(dt);if(x.pub.length)return {dt:dt,name:x.pub[0],days:i}}return null}
get('data/holidays.json').then(function(j){HOL=j;if(view==='calendar')renderDay();renderHome()}).catch(function(){});

// Today's greeting: Burmese date line, "Mingalaba, Thursday", date and town (the town button opens the town picker).
function renderDateline(){
  var w=wd(TODAY),m=md(TODAY);
  $('td-mmdate').textContent=tr(WDN[w])+'နေ့ · '+mmLine(m);
  $('hello-h').textContent=T('Mingalaba, '+WDN[w],'မင်္ဂလာပါ၊ '+tr(WDN[w])+'နေ့');
  $('td-date').textContent=T(TODAY[2]+' '+MON[TODAY[1]-1].slice(0,3)+' '+TODAY[0],nm(TODAY[2])+' '+MON_MY[TODAY[1]-1]+' '+nm(TODAY[0]));
  $('td-townname').textContent=cn(city);
}
$('td-town').onclick=function(){openTown()};
function renderDay(){
  var b=$('daybox'),m=md(TODAY),w=wd(TODAY),h=el('h2',null,'Burmese calendar');h.append(' ',mm('span','ပြက္ခဒိန်'));clear(b);
  var big=mm('div',mmLine(m));big.classList.add('big-date');
  var en=el('div','cal-en',m.ToMString('&M &P &ff')+' · '+WDN[w]+', '+TODAY[2]+' '+MON[TODAY[1]-1]);
  var f=el('dl','facts');
  function fact(a,x){var w=el('div');w.append(el('dt',null,a));var d=el('dd');d.append(x);w.append(d);f.append(w)}
  fact('Day',tr(WDN[w])+'နေ့');fact('Myanmar year',mmNum(m.my));fact('Sasana year',mmNum(m.sy));
  fact('Birthday corner',POST[w][1]+' · '+POST[w][0]);
  var marks=[];if(m.sabbath)marks.push(m.sabbath);if(m.yatyaza)marks.push(m.yatyaza);if(m.pyathada)marks.push(m.pyathada);
  if(marks.length)fact('Today is',marks.map(tr).join('၊ '));
  var nav=el('div','cal-nav'),p=el('button','btn','←'),n=el('button','btn','→'),t=el('strong');
  p.type=n.type='button';p.setAttribute('aria-label','Previous month');n.setAttribute('aria-label','Next month');
  var first=md([calView[0],calView[1],1]),dim=new Date(Date.UTC(calView[0],calView[1],0)).getUTCDate(),last=md([calView[0],calView[1],dim]);
  t.append(MON[calView[1]-1]+' '+calView[0],mm('span',first.ToMString('&M')===last.ToMString('&M')?tr(first.ToMString('&M')):tr(first.ToMString('&M'))+' – '+tr(last.ToMString('&M'))));
  p.onclick=function(){calView=calView[1]===1?[calView[0]-1,12]:[calView[0],calView[1]-1];renderDay()};
  n.onclick=function(){calView=calView[1]===12?[calView[0]+1,1]:[calView[0],calView[1]+1];renderDay()};
  nav.append(p,t,n);
  var g=el('div','cal'),notes=loadNotes();
  ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(function(x){g.append(el('span',null,x))});
  for(var i=0,lead=wd([calView[0],calView[1],1]);i<lead;i++)g.append(el('span'));
  for(var d=1;d<=dim;d++)(function(d){
    var dt=[calView[0],calView[1],d],k=md(dt),c=el('button'),s=mmNum(k.mf);
    c.type='button';c.append(el('b',null,d),el('small',null,s));
    var inf=dayInfo(dt),hol=inf.pub.length>0,fest=inf.rel.some(function(n){return !/^Sabbath/.test(n)});
    c.className=(hol?'hol ':'')+(k.mp===1?'full ':k.mp===3?'newm ':'')+(k.sabbath==='Sabbath'?'sab ':'')+(fest?'fest ':'')+(iso(dt)===iso(TODAY)?'now ':'')+(notes.some(function(x){return x.date===iso(dt)})?'note':'');
    c.setAttribute('aria-pressed',iso(dt)===iso(pick)?'true':'false');
    c.setAttribute('aria-label',d+' '+MON[calView[1]-1]+', '+k.ToMString('&M &P &ff')+(hol?', public holiday: '+inf.pub.join(', '):'')+(fest?', '+inf.rel.join(', '):''));
    c.onclick=function(){pick=dt;renderDay();var f=$('note-date');if(f)f.value=iso(dt)};
    g.append(c);
  })(d);
  var pk=md(pick),det=el('p','cal-detail'),line=pick[2]+' '+MON[pick[1]-1]+': '+pk.ToMString('&M &P &ff');
  det.append(el('strong',null,line),mm('span',mmLine(pk)));
  var pi=dayInfo(pick);pi.pub.forEach(function(n){var s=el('span','cd-pub');s.append(n+' · public holiday',mm('span',hmm(n)));det.append(s)});pi.rel.forEach(function(n){var s=el('span','cd-rel');s.append(n,mm('span',hmm(n)));det.append(s)});
  if(pk.yatyaza||pk.pyathada){var s2=el('span','cd-astro','Astrology: '+[pk.yatyaza,pk.pyathada].filter(Boolean).join(', '));det.append(s2)}
  var ml=el('div','cal-month'),mh=el('h3',null,'Holidays and religious days in '+MON[calView[1]-1]),ul2=el('ul');ml.append(mh);
  for(var dd=1;dd<=dim;dd++){var dt2=[calView[0],calView[1],dd],x=dayInfo(dt2),rr=x.rel.filter(function(n){return !/^Sabbath eve/.test(n)});if(!x.pub.length&&!rr.length)continue;var li=el('li',x.pub.length?'pub':''),dn=el('b',null,['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][wd(dt2)]+' '+dd),tx=el('div');
    x.pub.forEach(function(n){var p=el('span','cm-pub');p.append(n,mm('span',hmm(n)));tx.append(p)});rr.forEach(function(n){var p=el('span',/^Sabbath/.test(n)?'cm-sab':'cm-rel');p.append(n,mm('span',hmm(n)));tx.append(p)});li.append(dn,tx);ul2.append(li)}
  ml.append(ul2);var off=HOL&&HOL.years[String(calView[0])],src=el('p','small-note');
  if(off){src.append('Public holidays from the '+off.source+'. '+(off.pending||'')+' ');var sa=el('a',null,'Source');sa.href=off.url;sa.target='_blank';sa.rel='noopener';src.append(sa)}else src.append('Public holidays for '+calView[0]+' follow the usual rules. The government announces the official list each year, so some dates may change.');
  ml.append(src);var nh=nextHoliday();if(nh){var np=el('p','cal-next');np.append(el('b',null,'Next public holiday: '),nh.name+', '+WDN[wd(nh.dt)]+' '+nh.dt[2]+' '+MON[nh.dt[1]-1]+' (in '+nh.days+(nh.days===1?' day)':' days)'));det.prepend(np)}
  var leg=el('div','cal-leg');[['today','Today'],['full','Full moon'],['newm','New moon'],['sab','Sabbath'],['hol','Public holiday'],['fest','Religious or festival day']].forEach(function(r){var i=el('span');i.append(el('i',r[0]),r[1]);leg.append(i)});
  var lay=el('div','cal-lay'),c1=el('div','cal-main'),c2=el('div','cal-side');c1.append(nav,g,leg);c2.append(big,en,f,det);lay.append(c1,c2,ml);b.append(h,lay);
}

/* Reminders */
function loadNotes(){return store('pd-notes')||[]}
function renderNotes(){
  var b=$('notes');clear(b);
  var h=el('h2',null,'My reminders');h.append(' ',mm('span','မှတ်စု'));
  var alertBox=el('div');alertBox.id='note-alert';
  var f=el('form','note-form');f.autocomplete='off';
  f.innerHTML='<label class="w" for="note-text">What should I remind you about?<input class="field" id="note-text" required maxlength="200"></label><label for="note-date">Date<input class="field" id="note-date" type="date" required></label><label for="note-time">Time<input class="field" id="note-time" type="time"></label><button class="btn main w" type="submit">Add reminder</button>';
  var list=el('ul','nlist');
  b.append(h,alertBox,f,list,el('p','small-note',T('Reminders appear here. With phone alerts on, they also reach this device.','မှတ်စုများ ဤနေရာတွင် ပေါ်မည်။ ဖုန်းသတိပေးချက် ဖွင့်ထားလျှင် ဤစက်သို့လည်း ရောက်မည်။')));
  $('note-date').value=iso(pick);
  f.addEventListener('submit',function(e){e.preventDefault();var t=$('note-text').value.trim();if(!t)return;var n=loadNotes();var r={id:window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2),text:t,date:$('note-date').value,time:$('note-time').value};n.push(r);store('pd-notes',n);syncReminder(r);renderNotes();renderDay()});
  drawNotes();
}
function due(n){var now=ygn(),y=new Date(Date.now()+6.5*36e5),t=String(y.getUTCHours()).padStart(2,'0')+':'+String(y.getUTCMinutes()).padStart(2,'0');return n.date<iso(now)||(n.date===iso(now)&&(!n.time||n.time<=t))}
function drawNotes(){
  var list=document.querySelector('.nlist'),a=$('note-alert');if(!list)return;clear(list);clear(a);
  var n=loadNotes().sort(function(x,y){return (x.date+x.time).localeCompare(y.date+y.time)}),c=0;
  if(!n.length)list.append(el('li',null,'No reminders yet.'));
  n.forEach(function(r){var d=due(r);if(d)c++;var li=el('li',d?'due':null),w=el('div'),x=el('button','btn','Done');x.type='button';w.append(el('strong',null,r.text),el('small',null,r.date+(r.time?' at '+r.time:'')));
    x.setAttribute('aria-label','Mark done: '+r.text);x.onclick=function(){store('pd-notes',loadNotes().filter(function(q){return q.id!==r.id}));if(store('pd-push'))pushSub().then(function(s){return post('/reminder/delete',{id:String(r.id),endpoint:s.endpoint})}).catch(function(){});renderNotes();renderDay()};li.append(w,x);list.append(li)});
  if(c)a.append(el('p','note-alert',c===1?'1 reminder is due now':c+' reminders are due now'));
  renderHome();
}

/* Weather */
var CITIES=[['Yangon',16.87,96.2,'ရန်ကုန်'],['Mandalay',21.97,96.08,'မန္တလေး'],['Naypyitaw',19.75,96.12,'နေပြည်တော်'],['Hpa-An',16.89,97.63,'ဘားအံ'],['Mawlamyine',16.49,97.63,'မော်လမြိုင်'],['Pathein',16.78,94.73,'ပုသိမ်'],['Bago',17.34,96.48,'ပဲခူး'],['Taunggyi',20.79,97.04,'တောင်ကြီး'],['Sittwe',20.15,92.9,'စစ်တွေ'],['Myitkyina',25.38,97.4,'မြစ်ကြီးနား'],['Monywa',22.11,95.14,'မုံရွာ'],['Kawthaung',9.98,98.55,'ကော့သောင်း']];
(function(){var t=store('pd-town');if(t&&t[0]&&!CITIES.some(function(c){return c[0]===t[0]}))CITIES.push([t[0],t[1],t[2],''])})();
var city=store('pd-city')||'Yangon',WX=null,wxSource='',ERR={};
function code(c,day){
  if(c===0)return [day?'sun':'moon','Clear','ကြည်လင်'];
  if(c<=2)return [day?'pc-day':'pc-night','Partly cloudy','တိမ်အနည်းငယ်'];
  if(c===3)return ['cloud','Cloudy','တိမ်ထူ'];
  if(c===45||c===48)return ['fog','Fog','မြူဆိုင်း'];
  if(c>=51&&c<=57)return ['drizzle','Light rain','မိုးဖွဲ'];
  if(c===65||c===82)return ['heavy','Heavy rain','မိုးသည်းထန်'];
  if((c>=61&&c<=67)||(c>=80&&c<=82))return ['rain','Rain','မိုးရွာ'];
  if(c>=95)return ['storm','Thunderstorm','မိုးကြိုးမုန်တိုင်း'];
  return ['cloud','Unsettled','မတည်ငြိမ်'];
}
// Weather icons drawn as SVG, in place of emoji.
var WI=(function(){
  var cl='M20 46H46A9 9 0 0 0 47.5 28.1A13 13 0 0 0 23 25A10.5 10.5 0 0 0 20 46Z';
  function cloud(f,s,t){return '<g class="drift"><path d="'+cl+'" fill="'+f+'" stroke="'+s+'" stroke-width="1.5" stroke-linejoin="round"'+(t?' transform="'+t+'"':'')+'/></g>'}
  function sun(x,y,r){var o='<g class="sunray" stroke="#F2A900" stroke-width="2.6" stroke-linecap="round">';for(var k=0;k<8;k++){var an=k*Math.PI/4,c=Math.cos(an),s=Math.sin(an);o+='<line x1="'+(x+c*(r+4)).toFixed(1)+'" y1="'+(y+s*(r+4)).toFixed(1)+'" x2="'+(x+c*(r+9)).toFixed(1)+'" y2="'+(y+s*(r+9)).toFixed(1)+'"/>'}return o+'</g><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#FDB813" stroke="#F2A900" stroke-width="1.5"/>'}
  function moon(x,y,r){return '<path d="M'+(x+r*.35)+' '+(y-r)+'A'+r+' '+r+' 0 1 0 '+(x+r)+' '+(y+r*.45)+'A'+(r*.85)+' '+(r*.85)+' 0 0 1 '+(x+r*.35)+' '+(y-r)+'Z" fill="#F3DFA2" stroke="#D9BC6A" stroke-width="1.5"/>'}
  function drops(n,col){var o='<g stroke="'+(col||'#2F80C8')+'" stroke-width="3" stroke-linecap="round">',xs=n===2?[26,38]:n===3?[22,32,42]:[19,28,37,46];xs.forEach(function(x,k){var y=k%2?52:49;o+='<line class="drop" x1="'+x+'" y1="'+y+'" x2="'+(x-3)+'" y2="'+(y+7)+'"/>'});return o+'</g>'}
  var W='#FBFCFD',WS='#AEB7C1',G='#C5CDD6',GS='#8E99A5',D='#8A95A1',DS='#5F6B77',up='translate(0 -7)';
  var S={sun:sun(32,32,12),moon:moon(30,32,14),
    'pc-day':sun(24,22,9)+cloud(W,WS,'translate(2 4)'),
    'pc-night':moon(22,20,10)+cloud(W,WS,'translate(2 4)'),
    cloud:cloud(G,GS,'translate(-7 -6) scale(.9)')+cloud(W,WS,'translate(3 4)'),
    fog:cloud(G,GS,up)+'<g stroke="#9AA4AE" stroke-width="3" stroke-linecap="round"><line x1="14" y1="47" x2="44" y2="47"/><line x1="20" y1="54" x2="50" y2="54"/></g>',
    drizzle:cloud(W,WS,up)+drops(2),
    rain:cloud(G,GS,up)+drops(3),
    heavy:cloud(D,DS,up)+drops(4,'#1F6FB5'),
    storm:cloud(D,DS,up)+'<path class="bolt" d="M34 36L26 49H32L28 60L40 45H33L37 36Z" fill="#F7C20E" stroke="#D99A00" stroke-width="1.2" stroke-linejoin="round"/>'+'<g stroke="#1F6FB5" stroke-width="3" stroke-linecap="round"><line x1="20" y1="48" x2="17" y2="55"/><line x1="46" y1="48" x2="43" y2="55"/></g>'};
  return function(k,cls){var s=document.createElement('span');s.className='wi'+(cls?' '+cls:'');s.setAttribute('aria-hidden','true');s.innerHTML='<svg viewBox="0 0 64 64">'+(S[k]||S.cloud)+'</svg>';return s};
})();
function cn(n){if(window.PD_LANG==='mm'){var c=CITIES.filter(function(x){return x[0]===n})[0];if(c&&c[3])return c[3]}return n==='Naypyitaw'?'Nay Pyi Taw':n}
var FIRE=[[50,'Low','နည်း','#3FA66A','Normal care. Keep exits clear and check wiring.','ပုံမှန်ဂရုစိုက်ပါ။'],
[75,'Moderate','အသင့်အတင့်','#C79A1E','Fires can start more easily. Avoid open burning.','မီးရှို့ခြင်းကို ရှောင်ပါ။'],
[90,'High','မြင့်','#E07A1F','Fires can spread fast. Keep water and extinguishers ready.','ရေနှင့် မီးသတ်ဆေးဘူး အသင့်ထားပါ။'],
[97,'Very high','အလွန်မြင့်','#D8432B','Do not burn anything outdoors. Crews should stay ready.','အပြင်တွင် ဘာမျှ မမီးရှို့ပါနှင့်။'],
[1e9,'Extreme','အလွန်အန္တရာယ်ရှိ','#B3202A','Dangerous fire weather. Crews should be on full alert.','မီးသတ်အဖွဲ့များ အပြည့်အဝ အသင့်ရှိပါ။']];
function cbi(t,h){return Math.max(0,((110-1.373*h)-0.54*(10.2-t))*(124*Math.pow(10,-0.0142*h))/60)}
function fireLevel(H,i){var peak=0;for(var j=i;j<Math.min(i+24,H.time.length);j++)peak=Math.max(peak,cbi(H.temperature_2m[j],H.relative_humidity_2m[j]));return FIRE.findIndex(function(f){return peak<f[0]})}
function nowIdx(d){var t=d.current.time.slice(0,13);var i=d.hourly.time.findIndex(function(x){return x.slice(0,13)===t});return i<0?0:i}
function hhmm(s){return s.slice(11,16)}
function url(c){return 'https://api.open-meteo.com/v1/forecast?latitude='+c[1]+'&longitude='+c[2]+'&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,is_day&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,wind_gusts_10m_max,precipitation_sum,apparent_temperature_max,sunrise,sunset&timezone=Asia%2FYangon&forecast_days=7'}
function loadWx(){
  var c=CITIES.find(function(x){return x[0]===city})||CITIES[0];
  return fetch(url(c)).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){store('pd-wx',{city:city,at:Date.now(),d:j});WX=j;applyObs();wxSource='Live from Open-Meteo, updated '+new Date(Date.now()+6.5*36e5).toISOString().slice(11,16);renderWx()}).catch(function(){
    return get('data/weather.json').then(function(a){if(!a.cities[city])throw 0;WX=a.cities[city];applyObs();wxSource='Saved '+ago(a.updated)+' ago';renderWx()}).catch(function(){var k=store('pd-wx');if(k&&k.city===city&&Date.now()-k.at<2*864e5){WX=k.d;applyObs();wxSource='Saved on this device '+ago(new Date(k.at).toISOString())+' ago';renderWx()}else if(!WX){ERR.wx=1;renderWx();renderHome()}})});
}
function wxAlerts(){
  if(!WX)return [];var H=WX.hourly,D=WX.daily,c=WX.current,i=nowIdx(WX);
  function lvl(x,w,a){return x>=a?2:x>=w?1:0}
  var thunder=H.weather_code.slice(i,i+24).some(function(x){return x>=95});
  var cyclone=LIVE?LIVE.items.filter(function(q){return q.source==='GDACS'&&/cyclone|storm/i.test(q.title)})[0]:null;
  var ob=c._obs,gust=Math.max(c.wind_gusts_10m||0,(D.wind_gusts_10m_max||[0])[0]||0,ob&&ob.gust||0),mm0=(D.precipitation_sum||[0])[0]||0,feel=Math.max(c.apparent_temperature||0,(D.apparent_temperature_max||[0])[0]||0);
  return [
   {en:'Storm',mm:'မုန်တိုင်း',l:cyclone||(c._obs&&c._obs.ts)?2:thunder?1:0,msg:cyclone?cyclone.title:c._obs&&c._obs.ts?'Thunderstorm reported at '+c._obs.name+', '+c._obs.ago:thunder?'Thunderstorms possible in the next 24 hours':'No storm in the forecast'},
   {en:'Heavy rain',mm:'မိုးသည်းထန်',l:Math.max(lvl(mm0,50,100),ob&&ob.heavy?2:ob&&(ob.ts||ob.rain)?1:0),msg:ob&&ob.heavy?'Heavy rain reported at '+ob.name+', '+ob.mins+' min ago':ob&&ob.ts?'Storm rain reported nearby. Downpours can be heavier than the '+Math.round(mm0)+' mm forecast':ob&&ob.rain?'Rain reported at '+ob.name+', '+ob.mins+' min ago':Math.round(mm0)+' mm of rain forecast today'},
   {en:'Strong wind',mm:'လေပြင်း',l:Math.max(lvl(gust,50,75),ob&&ob.ts?1:0),msg:ob&&ob.gust?'Gusts of '+ob.gust+' km/h reported at '+ob.name:ob&&ob.ts?'Storm winds can rise suddenly, even if the forecast shows '+Math.round(gust)+' km/h':'Gusts up to '+Math.round(gust)+' km/h today'},
   {en:'Extreme heat',mm:'အပူလွန်ကဲ',l:lvl(feel,41,46),msg:'Feels like up to '+Math.round(feel)+'° today'}].concat(AQ?[{en:'Air quality',mm:'လေထုအရည်အသွေး',l:lvl(AQ.current.us_aqi,101,151),word:aqiWord(AQ.current.us_aqi),msg:'Index '+AQ.current.us_aqi+', fine dust (PM2.5) '+Math.round(AQ.current.pm2_5)+' µg/m³'}]:[]);
}
var LV=['Clear','Watch','Warning'],LVM=['ကင်းရှင်း','သတိထားရန်','သတိပေးချက်'];
function renderWx(){
  var b=$('wx');clear(b);
  var top=el('div','wx-top'),h=el('h2',null,'Weather');h.append(' ',mm('span','ရာသီဥတု'));
  var s=el('select','field');s.id='city';s.setAttribute('aria-label','Choose a city');
  CITIES.forEach(function(c){var o=el('option',null,cn(c[0])+'  '+c[3]);o.value=c[0];o.selected=c[0]===city;s.append(o)});
  s.onchange=function(){city=s.value;store('pd-city',city);loadWx();loadObs();loadAir();loadRiver()};top.append(h,s);b.append(top);
  if(!WX){renderHome();b.append(PX.skCard(),el('p','small-note','Weather is loading. If it does not appear, check your internet connection.'));return}
  var c=WX.current,k=code(c.weather_code,c.is_day),i=nowIdx(WX),H=WX.hourly,D=WX.daily;
  var now=el('div','wx-now'),main=el('div','wx-main'),cond=el('div','wx-cond'),tx=el('div');
  tx.append(el('div','wx-temp',Math.round(c.temperature_2m)+'°'));cond.append(k[1],mm('span',k[2]));tx.append(cond);main.append(WI(k[0],'wx-emoji'),tx);
  var st=el('div','stats');
  [['Feels like',Math.round(c.apparent_temperature)+'°'],['Chance of rain',(H.precipitation_probability[i]||0)+'%'],['Wind',(c._obs&&c._obs.wind!=null?c._obs.wind:Math.round(c.wind_speed_10m))+' km/h'],['Humidity',c.relative_humidity_2m+'%']].forEach(function(r){var d=el('div');d.append(el('b',null,r[0]),el('span',null,r[1]));st.append(d)});
  if(D.sunrise)[['Sunrise',D.sunrise[0].slice(11,16)],['Sunset',D.sunset[0].slice(11,16)]].forEach(function(r){var d=el('div');d.append(el('b',null,r[0]),el('span',null,r[1]));st.append(d)});
  now.append(main,st);b.append(now);
  b.append(el('p','small-note',c._obs?'Live report from '+c._obs.name+', '+c._obs.ago+(c._obs.station?'. Stations report every 3 hours.':'. Rain can differ across the city.'):'Forecast estimate. No recent airport or weather station report for this area, so local rain may be missed.'));
  var pl=el('div','places'),saved=places();saved.forEach(function(n){var q=el('button','chip',cn(n));q.type='button';if(n===city)q.setAttribute('aria-pressed','true');q.onclick=function(){city=n;store('pd-city',city);loadWx();loadObs();loadAir();loadRiver()};pl.append(q)});
  if(saved.indexOf(city)<0){var sv=el('button','chip add','Save this city');sv.type='button';sv.onclick=function(){store('pd-places',saved.concat(city));renderWx()};pl.append(sv)}b.append(pl);
  var ah=el('h3','sec',"Today's alerts");ah.append(mm('span','သတိပေးချက်'));
  var asec=el('div','week');asec.append(ah);var ag=el('div','alerts'),lv=fireLevel(H,i),F=FIRE[lv],fl=lv>=3?2:lv>=1?1:0;
  var act=dmhActive();if(DMH){var off=el('a','al l'+(act.length?2:0)),ot=el('div'),on=el('div','al-n');off.href=act.length?act[0].url:'https://www.moezala.gov.mm/en';off.target='_blank';off.rel='noopener';on.append(el('b',null,'Official warnings'),mm('span','တရားဝင်'));ot.append(on,el('p',null,act.length?act[0].kind+': '+act[0].title+', issued '+act[0].issued:'No active warning from Myanmar\'s weather department. Checked '+DMH.checked));off.append(el('i'),ot,el('em',null,act.length?'Warning':'None'));ag.append(off)}
  wxAlerts().concat([{en:'Fire danger',mm:'မီးဘေး',l:fl,word:F[1],msg:F[4]}]).forEach(function(x){var d=el('div','al l'+x.l),t=el('div'),n=el('div','al-n');n.append(el('b',null,x.en),mm('span',x.mm));t.append(n,el('p',null,x.msg));d.append(el('i'),t,el('em',null,x.word||LV[x.l]));ag.append(d)});asec.append(ag);b.append(asec);
  var hsec=el('div','week'),hh=el('h3','sec','Next 24 hours'),hs=el('div','week-scroll'),hr=el('div','hours');hsec.append(hh);
  for(var q=0;q<=24&&i+q<H.time.length;q+=3){var ck=code(H.weather_code[i+q],(function(t){var n=+t.slice(11,13);return n>=6&&n<18})(H.time[i+q])),d=el('div');d.append(el('b',null,q?hhmm(H.time[i+q]):'Now'),WI(ck[0],'wi-s'),el('span',null,Math.round(H.temperature_2m[i+q])+'°'),el('small',null,(H.precipitation_probability[i+q]||0)+'%'));hr.append(d)}
  hs.append(hr);hsec.append(hs);b.append(hsec);
  var w=el('div','week'),wr=el('div','week-scroll'),row=el('div','week-row');w.append(el('h3','sec','Next 7 days'));
  D.time.forEach(function(t,n){var p=t.split('-').map(Number),cd=code(D.weather_code[n],1),d=el('div');d.append(el('b',null,n===0?'Today':n===1?'Tomorrow':WDN[wd(p)].slice(0,3)),WI(cd[0],'wi-s'),el('span',null,Math.round(D.temperature_2m_max[n])+'° / '+Math.round(D.temperature_2m_min[n])+'°'),el('small',null,'Rain '+D.precipitation_probability_max[n]+'%'));row.append(d)});
  wr.append(row);w.append(wr);
  w.append(PX.week(D.time.map(function(t,n){return n===0?'Today':WDN[wd(t.split('-').map(Number))].slice(0,3)}),D.temperature_2m_max,D.temperature_2m_min,D.precipitation_sum||D.time.map(function(){return 0}),'Seven-day forecast for '+cn(city)+': highs '+D.temperature_2m_max.map(Math.round).join(', ')+' degrees'));b.append(w);
  var ss=el('div','week');ss.append(el('h3','sec','Weather stations across Myanmar'));var smb=el('div');ss.append(smb);
  if(STN){var fresh=STN.stations.filter(function(s){return Date.now()-new Date(s.time)<6*36e5}),wet=fresh.filter(function(s){return s.storm||/Rain|Showers|Drizzle/.test(s.cond||'')});
    ss.append(el('p','small-note',fresh.length+' of '+STN.stations.length+' stations reported in the last 6 hours'+(wet.length?', '+wet.length+' with rain or thunderstorms':'')+'. Green is dry, blue is rain and red is a thunderstorm. Zoom in to see temperatures, or tap a station for details. Stations report every 3 hours. Readings from Myanmar\'s Department of Meteorology and Hydrology.'+(GPM?' The blue and yellow layer is NASA satellite rain from '+gpmWhen()+' Myanmar time, which arrives a few hours late.':'')))}
  else ss.append(el('p','small-note','Loading weather stations.'));
  b.append(ss);setTimeout(function(){stnMap(smb)},0);
  var sd=el('details','enso-more'),sb=el('div');sd.append(el('summary',null,'Live storm map'),sb,el('p','small-note','Satellite cloud image from Himawari with rain radar where it is available. Rain radar coverage in Myanmar is limited, so bright cold clouds may be the best storm sign. The map opens on your chosen city.'));sd.addEventListener('toggle',function(){if(sd.open)stormMap(sb)});b.append(sd);
  var det=el('details','enso-more'),sm=el('summary',null,'View full details'),ch=el('div','chart');ch.id='chart';det.append(sm,ch);
  var ln=el('div','ext'),cc=CITIES.find(function(x){return x[0]===city})||CITIES[0];
  [['Live rain and storm map (Windy)','https://www.windy.com/-Weather-radar-radar?radar,'+cc[1]+','+cc[2]+',8'],['Myanmar weather department','https://www.moezala.gov.mm/en'],['Official Yangon radar image','https://www.moezala.gov.mm/index.php/en/bay-bulletin/11803'],['Global disaster alerts (GDACS)','https://www.gdacs.org/']].forEach(function(r){var a=el('a',null,r[0]+' ↗');a.href=r[1];a.target='_blank';a.rel='noopener';ln.append(a)});det.append(ln);
  det.append(el('p','small-note','Alerts are estimates from the forecast and storm feeds, not official warnings. Fire danger uses the Chandler Burning Index from temperature and humidity.'));
  det.addEventListener('toggle',function(){if(det.open)drawChart(ch,H,i)});b.append(det);
  var wn=el('div','wn');wn.id='wn';b.append(wn);renderWeatherNews();
  var shr=el('div','q-act');shr.append(pageShare('Weather in '+cn(city)+': '+Math.round(c.temperature_2m)+'°, '+k[1].toLowerCase(),'weather/'));b.append(shr);
  b.append(el('p','small-note',wxSource+' · Times are Myanmar time'));renderHome();
}
function drawChart(box,H,i){
  var w=Math.max(300,box.clientWidth||680),n=25,T=H.temperature_2m.slice(i,i+n),R=H.precipitation_probability.slice(i,i+n),TM=H.time.slice(i,i+n);
  var L=8,Rr=8,x=function(k){return L+k*(w-L-Rr)/(T.length-1)};
  var a=Math.floor(Math.min.apply(null,T))-1,z=Math.ceil(Math.max.apply(null,T))+1,h1=170,top=52,bot=h1-26,y=function(v){return bot-(v-a)*(bot-top)/(z-a)};
  var h2=74,y0=54,total=h1+h2+26,ry=function(p){return h1+y0-p*(y0-8)/100};
  var line=T.map(function(v,k){return (k?'L':'M')+x(k).toFixed(1)+' '+y(v).toFixed(1)}).join(' ');
  var hi=T.indexOf(Math.max.apply(null,T)),lo=T.indexOf(Math.min.apply(null,T)),bw=Math.max(4,(w-L-Rr)/T.length-3);
  function t(px,py,s,c,an){return '<text x="'+px.toFixed(1)+'" y="'+py+'" text-anchor="'+(an||'middle')+'"'+(c?' class="k"':'')+'>'+s+'</text>'}
  function an(k){return x(k)<30?'start':x(k)>w-30?'end':'middle'}
  var svg='<svg viewBox="0 0 '+w+' '+total+'" height="'+total+'" role="img" aria-label="Temperature and chance of rain for the next 24 hours">';
  svg+=t(L,14,'Temperature °C',0,'start')+'<path class="a" d="'+line+' L'+x(T.length-1)+' '+bot+' L'+x(0)+' '+bot+'Z"/><path class="l" d="'+line+'"/>';
  [hi,lo].forEach(function(k){svg+='<circle class="d" r="5" cx="'+x(k)+'" cy="'+y(T[k])+'"/>'+t(x(k),k===lo?Math.min(y(T[k])+20,bot+2):y(T[k])-10,Math.round(T[k])+'°',1,an(k))});
  svg+=t(L,h1+12,'Chance of rain %',0,'start')+'<line class="gl" x1="'+L+'" x2="'+(w-Rr)+'" y1="'+ry(0)+'" y2="'+ry(0)+'"/>';
  R.forEach(function(p,k){var v=p||0,hh=Math.max(v?2:0,ry(0)-ry(v));svg+='<rect class="b" x="'+(x(k)-bw/2).toFixed(1)+'" y="'+(ry(0)-hh).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+hh.toFixed(1)+'" rx="2"/>'});
  for(var k=0;k<T.length;k+=6)svg+=t(x(k),total-4,k===0?'Now':hhmm(TM[k]),0,k===0?'start':k>=24?'end':'middle');
  svg+='<line class="x" id="cx" x1="0" x2="0" y1="20" y2="'+ry(0)+'" visibility="hidden"/></svg>';
  box.innerHTML='<h3>Next 24 hours</h3><div class="readout" id="ro"></div>'+svg;
  var s=box.querySelector('svg'),ro=box.querySelector('#ro'),cx=box.querySelector('#cx');
  function show(k){cx.setAttribute('x1',x(k));cx.setAttribute('x2',x(k));cx.setAttribute('visibility','visible');ro.textContent=(k?hhmm(TM[k]):'Now')+' · '+Math.round(T[k])+'° · rain '+(R[k]||0)+'%'}
  show(0);
  s.addEventListener('pointermove',function(e){var r=s.getBoundingClientRect();show(Math.max(0,Math.min(T.length-1,Math.round(((e.clientX-r.left)-L)/((w-L-Rr)/(T.length-1))))))});
}
function renderWeatherNews(){
  var b=$('wn');if(!b||!E)return;clear(b);
  var s=E.sections.find(function(x){return x.id==='weather'}),h=el('h3',null,'Weather and fire news ');h.append(mm('span','သတင်း'));b.append(h);
  var ul=el('ul','hl');if(s)s.items.slice(0,3).forEach(function(i){ul.append(hlRow(tt(i),i.sources[0].url,i.sources[0].name))});
  if(LIVE)LIVE.items.filter(function(i){return i.topic==='weather'}).sort(function(x,y){return (y.mm?1:0)-(x.mm?1:0)}).slice(0,8).forEach(function(i){ul.append(hlRow(i.title,i.url,ago(i.published)+' ago · '+i.source))});
  b.append(ul);
}
function tt(i){return window.PD_LANG==='mm'&&i.title_mm?i.title_mm:i.title}
function hlRow(t,u,s){var li=el('li'),a=el('a',null,t),m=el('small',null,s);a.href=safe(u);a.target='_blank';a.rel='noopener';if(/DMH|USGS|GDACS|NOAA|Fire Services/.test(s))m.prepend(el('b','off','Official'),' ');li.append(a,m);return li}
var RT;addEventListener('resize',function(){clearTimeout(RT);RT=setTimeout(function(){var c=$('chart');if(c&&c.offsetWidth&&WX)drawChart(c,WX.hourly,nowIdx(WX))},200)});

/* El Nino */
function ensoColor(v){return v>=2?'#B3202A':v>=1?'#D8532B':v>=.5?'#E8A04A':v<=-1?'#2B6CB0':v<=-.5?'#6FA8DC':'#8E8A82'}
function ensoPhase(v){return v>=2?['Very strong El Niño','အလွန်ပြင်းထန်သော အယ်လ်နီညို']:v>=1.5?['Strong El Niño','ပြင်းထန်သော အယ်လ်နီညို']:v>=.5?['El Niño','အယ်လ်နီညို']:v<=-.5?['La Niña','လာနီညာ']:['Neutral','ပုံမှန်']}
function renderEnso(d){
  var b=$('enso-box');clear(b);var h=el('div','enso-head'),t=el('h2',null,'El Niño tracker');t.append(mm('span','အယ်လ်နီညို'));h.append(t);b.append(h);
  if(!d||!d.weeks||!d.weeks.length){b.append(el('p',null,'El Niño data is loading. It updates every week from NOAA.'));return}
  var L=d.weeks[d.weeks.length-1],P=ensoPhase(L.n34),s=el('div','enso-state');
  var sign=function(v){return (v>0?'+':'')+v.toFixed(1)+'°C'};
  s.append(el('div','enso-big',sign(L.n34)),el('p','enso-phase',P[0]),mm('p',P[1]));b.append(s);
  var R=[['Central Pacific',L.n4,-175,0],['Central-east Pacific',L.n34,-145,0],['Eastern Pacific',L.n3,-120,0],['Near Peru and Ecuador',L.n12,-85,-5]];
  var x=function(lon){return ((lon+360)%360-80)*6},y=function(lat){return (45-lat)*6};
  var warm=L.n34>=.5,cold=L.n34<=-.5,spot=R.slice().sort(function(p,q){return warm?q[1]-p[1]:p[1]-q[1]})[0],sx=x(spot[2]),sy=y(spot[3]),dot=Math.min(62,30+Math.abs(spot[1])*6);
  var wide=(b.clientWidth||700)>=560,fs=wide?26:44,col=warm?'#E0252B':'#2B6CB0';
  function T(px,py,s,an,sz,c){return '<text x="'+px+'" y="'+py+'" text-anchor="'+an+'" style="font-size:'+(sz||fs)+'px"'+(c?' class="'+c+'"':'')+'>'+s+'</text>'}
  var svg='<svg class="map" viewBox="0 0 1260 480" role="img" aria-label="Satellite map of Asia and the Pacific Ocean'+((warm||cold)?', with a dot near '+spot[0]+', where the sea is '+sign(spot[1])+' compared with normal':'')+'"><image href="lib/pacific.jpg" width="1260" height="480"/>';
  if(wide)svg+=T(x(-160),y(22),'PACIFIC OCEAN','middle',24,'soft')+T(x(134),y(-24),'Australia','middle',24,'soft')+T(x(-100),y(41),'North America','middle',24,'soft');
  if(warm||cold)svg+='<circle class="ring" cx="'+sx+'" cy="'+sy+'" r="'+dot+'" fill="'+col+'"/><circle cx="'+sx+'" cy="'+sy+'" r="'+dot+'" fill="'+col+'" stroke="#fff" stroke-width="4"/>'+T(sx-dot-14,sy-6,'El Niño','end',0,'strong')+T(sx-dot-14,sy+fs+2,(warm?'Warmest ':'Coldest ')+sign(spot[1]),'end',0,'strong');
  svg+='<circle cx="'+x(96)+'" cy="'+y(21)+'" r="10" fill="#FFD24A" stroke="#fff" stroke-width="3"/>'+T(x(96)+18,y(21)+10,'Myanmar','start',0,'strong')+'</svg>';
  var w=el('div');w.innerHTML=svg;b.append(w);
  var ef=el('p','enso-note',(warm?'The warmest water is '+spot[0].replace('Near','near').replace('Eastern','in the eastern').replace('Central','in the central')+'. ':'')+'Myanmar reports warn that El Niño can bring more heat, drought and fire risk here.');ef.append(srcs([{name:'Global New Light of Myanmar',url:'https://www.gnlm.com.mm/super-el-nino-in-late-2026-why-myanmar-must-prepare-now/'}]));b.append(ef);
  var tr3=el('div','trend'),W=Math.max(320,b.clientWidth||680),H=170,V=d.weeks.map(function(q){return q.n34}),lo=Math.floor(Math.min.apply(null,V.concat(-.5))),hi=Math.ceil(Math.max.apply(null,V.concat(.5))),X2=function(i){return 8+i*(W-52)/(V.length-1)},Y2=function(v){return 12+(hi-v)*(H-40)/(hi-lo)};
  var path=V.map(function(v,i){return (i?'L':'M')+X2(i).toFixed(1)+' '+Y2(v).toFixed(1)}).join(' '),e=V.length-1;
  var g='<svg viewBox="0 0 '+W+' '+H+'" height="'+H+'" role="img" aria-label="Niño 3.4 temperature difference over the last six months"><line class="gl" x1="8" x2="'+(W-44)+'" y1="'+Y2(0)+'" y2="'+Y2(0)+'"/><line class="th" x1="8" x2="'+(W-44)+'" y1="'+Y2(.5)+'" y2="'+Y2(.5)+'"/><text x="10" y="'+(Y2(.5)-5)+'">El Niño line +0.5°</text><path class="l" d="'+path+'"/><circle class="d" r="5" cx="'+X2(e)+'" cy="'+Y2(V[e])+'"/><text class="k" x="'+(X2(e)+9)+'" y="'+(Y2(V[e])+5)+'">'+V[e].toFixed(1)+'°</text><text x="8" y="'+(H-4)+'">'+d.weeks[0].week+'</text><text x="'+(W-44)+'" y="'+(H-4)+'" text-anchor="end">'+L.week+'</text></svg>';
  tr3.innerHTML=g;
  var det=el('details','enso-more'),sm=el('summary',null,'More detail'),tb=el('dl','facts');det.append(sm);
  R.forEach(function(r){var q=el('div');q.append(el('dt',null,r[0]));q.append(el('dd',null,sign(r[1])));tb.append(q)});
  det.append(tr3,tb);if(d.status)det.append(el('p',null,'NOAA status: '+d.status+'. '+(d.synopsis||'')));
  det.append(el('p','small-note','Sea temperature compared with normal, week of '+L.week+'.'+(d.issued?' NOAA outlook issued '+d.issued+'.':'')+' Sea readings update weekly. This is NOAA\'s standard weekly index, and its reports may also show a lower relative index.'));
  det.addEventListener('toggle',function(){if(det.open&&!det.dataset.d){det.dataset.d=1}});
  b.append(det);
  var n=el('div');n.id='enso-news';b.append(n);renderEnsoNews();
  b.append(el('p','small-note','Data from NOAA Climate Prediction Center.'));
}
function renderEnsoNews(){var n=$('enso-news');if(!n||!LIVE)return;clear(n);var r=LIVE.items.filter(function(i){return i.topic==='enso'}).slice(0,5);if(r.length){var h=el('h3',null,'El Niño news');h.style.margin='0 0 4px';n.append(h,feedList(r))}}
function renderBreaking(){$('breaking').hidden=true;return;
  var b=$('breaking'),seen=store('pd-seen')||[],a=(LIVE&&LIVE.alerts||[]).filter(function(x){return seen.indexOf(x.title)<0})[0];clear(b);b.hidden=!a;if(!a)return;
  var row=el('div','breaking-row'),t=el('div'),l=el('a',null,a.title),c=el('button',null,'Dismiss');c.type='button';l.href=safe(a.url);l.target='_blank';l.rel='noopener';
  t.append(el('b',null,'Breaking'),l,el('small',null,a.source+' · '+ago(a.published)+' ago'));c.onclick=function(){seen.push(a.title);store('pd-seen',seen.slice(-40));renderBreaking()};row.append(t,c);b.append(row);
}

/* Earthquakes */
var QK=[],QK_T=0,QK_SRC='',GEO=store('pd-geo'),USGS='https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/';
function km(a,b,c,d){var r=Math.PI/180,x=Math.sin((c-a)*r/2),y=Math.sin((d-b)*r/2),h=x*x+Math.cos(a*r)*Math.cos(c*r)*y*y;return Math.round(12742*Math.asin(Math.sqrt(h)))}
function place(){if(GEO)return {name:'your location',lat:GEO.lat,lon:GEO.lon};var c=CITIES.find(function(x){return x[0]===city})||CITIES[0];return {name:cn(c[0]),lat:c[1],lon:c[2]}}
function qRow(f){var c=f.geometry.coordinates,p=f.properties,o=place();var lat=c[1],lon=c[0],nr=window.mmNear?mmNear(lat,lon):null,inm=inMM(lat,lon)||(nr&&nr.km<=60);return {mm:inm,near:nr,id:f.id,src:p.src||'USGS',srcs:p.srcs||[p.src||'USGS'],mag:p.mag,src0:p.place||'Unknown place',where:inm&&nr?nr.label:(p.place||'Unknown place')+(nr&&nr.km<=250?' · '+nr.km+' km '+nr.dir+' of '+nr.town+', Myanmar':''),time:p.time,url:p.url,lon:c[0],lat:c[1],depth:c[2],dist:km(o.lat,o.lon,c[1],c[0])}}
var QK_DAYS=store('pd-qdays')||7,FAULT=[[14.8,96.3],[16.2,96.55],[17.3,96.55],[18.9,96.45],[19.75,96.2],[20.6,96.1],[21.4,96],[21.9,96.02],[22.6,95.98],[23.5,96],[24.3,96.1],[25.1,96.4],[25.8,97]];
function qShown(){var c=Date.now()-QK_DAYS*864e5;return QK.filter(function(q){return q.time>=c})}
function qWord(m){return m<4?'Minor':m<5?'Light':m<6?'Moderate':m<7?'Strong':'Major'}
function qCol(t){var h=(Date.now()-t)/36e5;return h<24?'#E0252B':h<168?'#F08A24':'#F2C14E'}
function mmTime(t){var d=new Date(t+234e5);return d.getUTCDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]+', '+String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')}
function inMM(lat,lon){if(!window.MM_GEO)return false;var hit=false;MM_GEO.coordinates.forEach(function(poly){var ring=poly[0],ins=false;for(var i=0,j=ring.length-1;i<ring.length;j=i++){var a=ring[i],b=ring[j];if((a[1]>lat)!==(b[1]>lat)&&lon<(b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0])ins=!ins}if(ins)hit=true});return hit}
var QK_AREA=store('pd-qarea')||'mm';
function inRegion(q){return q.lat>=9&&q.lat<=29&&q.lon>=91&&q.lon<=102}
function qAgo(t){var m=Math.max(0,Math.round((Date.now()-t)/6e4));return m<60?m+' min ago':m<1440?plural(Math.round(m/60),'hour'):plural(Math.round(m/1440),'day')}
function plural(n,w){return n+' '+w+(n===1?'':'s')+' ago'}
function qSet(feats,src,fresh){var seen={};QK.forEach(function(q){if(!fresh||Date.now()-q.time>3*864e5)seen[q.id]=q});feats.forEach(function(f){if(f.properties&&f.properties.mag!=null){var q=qRow(f);seen[q.id]=q}});
  var cut=Date.now()-30*864e5;QK=Object.keys(seen).map(function(k){return seen[k]}).filter(function(q){return q.time>=cut&&q.lat>=4&&q.lat<=32&&q.lon>=86&&q.lon<=108}).sort(function(a,b){return b.time-a.time});QK_T=Date.now();QK_SRC=src;
  QK.forEach(function(q){var o=place();q.dist=km(o.lat,o.lon,q.lat,q.lon)});qAlert();renderQuakes();renderHome()}
function pullQuakes(first){
  var u=(location.hostname==='parabaikdaily.com'?'':PUSH_API)+'/quakes?days='+(first||!QK.length?30:3);
  return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){if(!j.features.length&&!j.sources.some(function(s){return s[1]}))throw 0;var ok=j.sources.filter(function(s){return s[1]}).map(function(s){return s[0]});qSet(j.features,'Live from '+ok.join(', '),true)}).catch(function(){return pullUsgs(first)});
}
function pullUsgs(first){
  return fetch(USGS+'2.5_day.geojson').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){qSet(j.features,'Live from USGS');if(first)return fetch(USGS+'2.5_week.geojson').then(function(r){return r.json()}).then(function(k){qSet(k.features,'Live from USGS');return fetch(USGS+'4.5_month.geojson')}).then(function(r){return r.json()}).then(function(k){qSet(k.features,'Live from USGS')})})
  .catch(function(){return get('data/quakes.json').then(function(j){qSet(j.features,'Saved copy, may be up to 15 minutes old')}).catch(function(){ERR.qk=1;renderQuakes();renderHome()})});
}
function qAlert(){
  var seen=store('pd-qseen')||[],lim=Date.now()-6*36e5,o=place();
  var q=QK.filter(function(x){return x.time>=lim&&seen.indexOf(x.id)<0&&((x.dist<=300&&x.mag>=4)||(x.mm&&x.mag>=4))})[0];
  var b=$('qalert');clear(b);b.hidden=!q;if(!q)return;
  var row=el('div','breaking-row'),t=el('div'),l=el('a',null,'Magnitude '+q.mag.toFixed(1)+': '+q.where),c=el('button',null,'Dismiss');c.type='button';l.href='#quakes';
  t.append(el('b',null,'Earthquake reported'),l,el('small',null,q.dist+' km from '+o.name+' · '+qAgo(q.time)));
  c.onclick=function(){seen.push(q.id);store('pd-qseen',seen.slice(-60));qAlert()};row.append(t,c);b.append(row);
  if(window.__qLast!==q.id){window.__qLast=q.id;beep();try{if('Notification' in window&&Notification.permission==='granted')new Notification('Earthquake: magnitude '+q.mag.toFixed(1),{body:q.where+', '+q.dist+' km from '+o.name})}catch(e){}}
}
function beep(){if(!store('pd-qsound'))return;try{var A=window.AudioContext||window.webkitAudioContext,c=new A();[0,.35,.7].forEach(function(s){var n=c.createOscillator(),g=c.createGain();n.frequency.value=880;g.gain.value=.15;n.connect(g);g.connect(c.destination);n.start(c.currentTime+s);n.stop(c.currentTime+s+.22)})}catch(e){}}
var PUSH_API=location.hostname==='parabaikdaily.com'?'':'https://parabaik-alerts.thomaszaw2019.workers.dev',PUSH_KEY='BOUkTsuubE4ts37xqV5YzU9XZGjZHLdD13Lo9PotcyyD1jAWWbjAZvzhJmwOhESHkiYQTVAGeCwdsHqu84C1xXU';
function pushSub(){var raw=atob(PUSH_KEY.replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)u[i]=raw.charCodeAt(i);
  return navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready}).then(function(r){return r.pushManager.getSubscription().then(function(s){return s||r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u})})})}
function post(path,sub){return fetch(PUSH_API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(sub)}).then(function(r){if(!r.ok)throw new Error('Try again later')})}
function enablePush(){
  if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return Promise.reject(new Error(/iPad|iPhone|Macintosh/.test(navigator.userAgent)&&!navigator.standalone?'Add to Home Screen first':'Not supported here'));
  return Notification.requestPermission().then(function(p){if(p!=='granted')throw new Error('Notifications blocked');return pushSub()}).then(function(s){return post('/subscribe',s)}).then(function(){store('pd-push',1)})}
function syncReminder(r){if(!store('pd-push'))return;var at=Date.parse(r.date+'T'+(r.time||'08:00')+':00+06:30');if(!(at>Date.now()))return;pushSub().then(function(s){return post('/reminder',{sub:s,id:r.id,at:at,text:r.text})}).catch(function(){})}
function testPush(){return pushSub().then(function(s){return post('/test',s)})}
var QM=null,QL=null,EOX='s2cloudless-2024_3857';
function wxPane(m){if(!m.getPane('wx')){var p=m.createPane('wx');p.style.zIndex=450;p.classList.add('wx-pane');p.style.pointerEvents='none'}return 'wx'}
function baseMap(m,fitMM){m.options.zoomSnap=.25;m.options.zoomDelta=.5;if(fitMM){var done=false;function fit(){var s=m.getSize();if(done||s.x<50||s.y<50)return;done=true;m.fitBounds([[9.6,92.2],[28.6,101.2]],{padding:[8,8]})}m.on('resize',fit);[60,300,1000].forEach(function(t){setTimeout(function(){m.invalidateSize();fit()},t)})}
  var G='https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/';L.imageOverlay('lib/myanmar.jpg',[[4,86],[32,108]]).addTo(m);L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/'+EOX+'/default/g/{z}/{y}/{x}.jpg',{maxNativeZoom:14,maxZoom:15,attribution:'Sentinel-2 cloudless by EOX · NASA'}).addTo(m);L.tileLayer(G+'Reference_Labels_15m/default//GoogleMapsCompatible_Level13/{z}/{y}/{x}.png',{maxNativeZoom:13,maxZoom:15,opacity:.9}).addTo(m);L.geoJSON({type:'Feature',geometry:MM_GEO},{style:{color:'#FFD24A',weight:1.6,fill:false},interactive:false}).addTo(m)}
function qMap(box,top){
  if(!mapGate(QM?null:box))return;
  if(!QM){var e=el('div','qmap');e.id='qmap';box.append(e);
    QM=L.map(e,{attributionControl:true,minZoom:4,maxZoom:15,worldCopyJump:false,scrollWheelZoom:false}).setView([20,96.5],5);
    baseMap(QM,true);
    QL=L.layerGroup().addTo(QM);
  }else box.append(QM.getContainer());
  setTimeout(function(){QM.invalidateSize()},0);
  QL.clearLayers();L.polyline(FAULT,{color:'#FF7A59',weight:2,dashArray:'6 6',opacity:.9,interactive:false}).addTo(QL);
  qShown().filter(function(q){return QK_AREA==='mm'?q.mm:!q.mm}).reverse().forEach(function(q){var r=Math.max(6,(q.mag-3)*7),last=q===top;var c=L.circleMarker([q.lat,q.lon],{radius:r,color:'#fff',weight:last?2.5:1.5,fillColor:qCol(q.time),fillOpacity:last?.95:.75}).addTo(QL);c.bindPopup('<b>M '+q.mag.toFixed(1)+' · '+qWord(q.mag)+'</b><br>'+q.where.replace(/</g,'&lt;')+'<br>'+mmTime(q.time)+' Myanmar time ('+qAgo(q.time)+')<br>Depth '+Math.round(q.depth)+' km · '+q.dist+' km from '+place().name+'<br>Reported by '+q.srcs.join(', '))});
  if(GEO&&GEO.lat>=4&&GEO.lat<=32&&GEO.lon>=86&&GEO.lon<=108)L.circleMarker([GEO.lat,GEO.lon],{radius:7,color:'#fff',weight:2,fillColor:'#FFD24A',fillOpacity:1}).addTo(QL).bindPopup('Your location');
}
function renderQuakes(){
  var b=$('quake-box');if(!b||view!=='quakes')return;clear(b);
  var h=el('h2',null,'Earthquakes ');h.className='q-title';h.append(mm('span','ငလျင်'));b.append(h);
  var all=qShown(),shown=all.filter(function(q){return QK_AREA==='mm'?q.mm:!q.mm}),reg=shown,top=reg[0],o=place(),s=el('div','enso-state');
  var at=el('div','places q-area');[['mm','Myanmar','မြန်မာ'],['near','Nearby countries','အိမ်နီးချင်း']].forEach(function(x){var t=el('button','chip',x[1]+' ');t.type='button';t.append(mm('span',x[2]));t.setAttribute('aria-pressed',String(QK_AREA===x[0]));t.onclick=function(){QK_AREA=x[0];store('pd-qarea',x[0]);renderQuakes()};at.append(t)});b.append(at);
  if(top){s.append(el('div','enso-big','M '+top.mag.toFixed(1)),el('p','enso-phase',qWord(top.mag)+' · '+top.where),el('p',null,qAgo(top.time)+' · '+mmTime(top.time)+' Myanmar time · '+top.dist+' km from '+o.name))}
  else s.append(el('p','enso-phase',QK_T?(QK_AREA==='mm'?'No earthquakes reported in Myanmar':'No earthquakes reported in nearby countries')+' in the last '+QK_DAYS+' days':'Checking for earthquakes'));b.append(s);
  var tg=el('div','places q-tog');[7,30].forEach(function(d){var x=el('button','chip',d+' days');x.type='button';if(d===QK_DAYS)x.setAttribute('aria-pressed','true');x.onclick=function(){QK_DAYS=d;store('pd-qdays',d);renderQuakes()};tg.append(x)});
  var big=reg.slice().sort(function(x,y){return y.mag-x.mag})[0];tg.append(el('span','q-sum',reg.length?reg.length+(QK_AREA==='mm'?' in Myanmar':' in nearby countries')+' · strongest M '+big.mag.toFixed(1):''));b.append(tg);
  var pair=el('div','q-pair'),m=el('div');
  var side=el('div','q-side'),ul=el('ul','hl q-list');side.append(el('h3',null,(QK_AREA==='mm'?'Myanmar':'Nearby countries')+', last '+QK_DAYS+' days'));
  if(!shown.length)ul.append(el('li',null,'No earthquakes on the list right now.'));
  shown.slice(0,80).forEach(function(q){var li=el('li','q-row'),g=el('b',q.mag>=5?'q-mag hi':'q-mag',q.mag.toFixed(1)),c=el('div'),a=el('a',null,q.where);a.href=safe(q.url);a.target='_blank';a.rel='noopener';c.append(a,el('small',null,qWord(q.mag)+' · '+qAgo(q.time)+' · '+mmTime(q.time)),el('small',null,'Depth '+Math.round(q.depth)+' km · '+q.dist+' km away · '+q.srcs.join(', ')));li.append(g,c);ul.append(li)});
  side.append(ul);pair.append(m,side);b.append(pair);qMap(m,top);requestAnimationFrame(function(){var two=getComputedStyle(pair).gridTemplateColumns.split(' ').length>1;side.style.height=two?m.offsetHeight+'px':''})
  var lg=el('div','q-legend');[['#E0252B','Last 24 hours'],['#F08A24','Last 7 days'],['#F2C14E','Older']].forEach(function(x){var i=el('span');var d=el('i');d.style.background=x[0];i.append(d,x[1]);lg.append(i)});var fl=el('span'),fd=el('i','fault');fl.append(fd,'Sagaing Fault, approximate');lg.append(fl,el('span',null,'Bigger circle, stronger quake'));b.append(lg);
  if(QK_T){var wk=el('div','week'),wkh=el('h3','sec','Earthquakes in Myanmar by week');wkh.append(mm('span','အပတ်စဉ်'));wk.append(wkh,PX.bars(quakeWeeks(),'Earthquakes in Myanmar by week'),el('p','small-note','Counts earthquakes of magnitude 2 and stronger inside Myanmar. A red bar means the week had one of magnitude 5 or more.'));b.append(wk)}
  var act=el('div','q-act'),g1=el('button','btn',GEO?'Location saved':'Use my location'),g2=el('button','btn',store('pd-push')?'Notifications on':'Turn on notifications'),g3=el('button','btn',store('pd-qsound')?'Sound on':'Turn on sound');[g1,g2,g3].forEach(function(x){x.type='button'});
  g1.onclick=function(){if(!navigator.geolocation){g1.textContent='Location not available';return}navigator.geolocation.getCurrentPosition(function(p){GEO={lat:+p.coords.latitude.toFixed(2),lon:+p.coords.longitude.toFixed(2)};store('pd-geo',GEO);qSet([],QK_SRC)},function(){g1.textContent='Location was blocked'})};
  g2.textContent=pushState()==='on'?'Alert settings':'Turn on phone alerts';g2.onclick=function(){location.hash='#reminders';setTimeout(function(){var x=$('alert-prefs');if(x)x.scrollIntoView({behavior:'smooth'})},120)};
  var g4=el('button','btn','Send a test');g4.type='button';g4.hidden=true;g4.onclick=function(){g4.textContent='Sending…';testPush().then(function(){g4.textContent='Test sent'}).catch(function(){g4.textContent='Test failed'})};
  g3.onclick=function(){var v=!store('pd-qsound');store('pd-qsound',v);if(v)beep();g3.textContent=v?'Sound on':'Turn on sound'};
  act.append(g1,g2,g3,g4,pageShare(top?'Earthquake M '+top.mag.toFixed(1)+', '+top.where+', '+qAgo(top.time):'Myanmar earthquakes, live map','earthquakes/'));b.append(act);
  b.append(el('p','small-note','Data from USGS, EMSC, GEOFON and China\'s CENC, checked every minute, plus India\'s NCS and Myanmar\'s Department of Meteorology and Hydrology (DMH), checked every 15 minutes. Most quakes near Myanmar appear within 5 to 15 minutes, and the first magnitude can change. Alerts show for magnitude 4.0+ in or near Myanmar. This reports earthquakes after they happen. It cannot warn before shaking starts. In an earthquake: drop, cover and hold on.'));
  if(QK_SRC)b.append(el('p','small-note',QK_SRC+' · The page checks every minute while open.'));
}

/* Live airport reports */
var OBS=[],OMAP={Yangon:['VYYY','Yangon Airport'],Bago:['VYYY','Yangon Airport'],Pathein:['VYPT','Pathein Airport'],Mandalay:['VYMD','Mandalay Airport'],Naypyitaw:['VYNT','Naypyitaw Airport'],Taunggyi:['VYHH','Heho Airport'],Sittwe:['VYSW','Sittwe Airport'],Myitkyina:['VYMK','Myitkyina Airport'],Kawthaung:['VYKT','Kawthaung Airport'],Monywa:['VYMY','Monywa Airport'],Mawlamyine:['VYMM','Mawlamyine Airport'],'Hpa-An':['VYMM','Mawlamyine Airport']};
var STN=null,GPM=null;
function agoMin(m){return m<90?m+' min ago':Math.round(m/60)+' h ago'}
function airObs(){var s=OMAP[city];if(!s)return null;var r=OBS.filter(function(o){return o.icaoId===s[0]}).sort(function(a,b){return (b.obsTime||0)-(a.obsTime||0)})[0];if(!r||!r.obsTime)return null;var mins=Math.round((Date.now()-r.obsTime*1000)/6e4);if(mins>120)return null;var x=r.wxString||'';return {name:s[1],mins:mins,ago:agoMin(mins),wx:x,temp:r.temp,wind:typeof r.wspd==='number'?Math.round(r.wspd*1.852):null,gust:typeof r.wgst==='number'?Math.round(r.wgst*1.852):null,ts:/TS/.test(x),rain:/RA|SH|DZ/.test(x),heavy:/\+RA|\+TS/.test(x)}}
function stnNear(lat,lon,maxKm){if(!STN)return null;var best=null,bd=1e9;STN.stations.forEach(function(s){var d=km(lat,lon,s.lat,s.lon);if(d<bd){bd=d;best=s}});return best&&bd<=maxKm?{s:best,km:Math.round(bd)}:null}
function stnObs(){var c=CITIES.find(function(x){return x[0]===city});if(!c)return null;var n=stnNear(c[1],c[2],50);if(!n)return null;var s=n.s,mins=Math.round((Date.now()-new Date(s.time))/6e4);if(mins>270)return null;
  var w=s.ww;return {name:s.name+' weather station',mins:mins,ago:agoMin(mins),wx:s.cond||'',temp:s.temp,rh:s.rh,wind:s.wind!=null?s.wind:null,gust:null,ts:!!s.storm,rain:/Rain|Showers|Drizzle|Thunderstorm/.test(s.cond||''),heavy:(w===63||w===65||w===82||(w>=95&&w<=99))||(s.rain!=null&&s.rain_h<=6&&s.rain>=20),station:true}}
function curObs(){return airObs()||stnObs()}
function obsCode(o){return !o?null:o.ts?95:o.heavy?65:o.rain?63:null}
function applyObs(){if(!WX)return;var o=curObs(),c=obsCode(o);if(WX.current._model==null){WX.current._model=WX.current.weather_code;WX.current._mt=WX.current.temperature_2m}WX.current.weather_code=c==null?WX.current._model:c;WX.current.temperature_2m=o&&o.temp!=null?o.temp:WX.current._mt;if(WX.current._mh==null)WX.current._mh=WX.current.relative_humidity_2m;WX.current.relative_humidity_2m=o&&o.rh!=null?o.rh:WX.current._mh;WX.current._obs=o;demoWx()}
function loadStations(){return Promise.all([get('data/stations.json').then(function(j){STN=j}).catch(function(){}),get('data/gpm.json').then(function(j){GPM=j}).catch(function(){})]).then(function(){applyObs();if(view==='weather')renderWx();renderHome()})}
function loadObs(){var u=location.hostname==='parabaikdaily.com'?'/obs':PUSH_API+'/obs';return fetch(u+'?t='+Math.floor(Date.now()/12e4)).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){OBS=Array.isArray(j)?j:[];applyObs();if(view==='weather')renderWx();renderHome()}).catch(function(){})}

/* Weather station map with NASA GPM satellite rain */
var STM=null;
function gpmWhen(){var d=new Date(new Date(GPM.time).getTime()+234e5);return d.getUTCDate()+' '+MON[d.getUTCMonth()].slice(0,3)+', '+String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')}
function gpmLayer(m){return L.tileLayer.wms('https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi',{layers:'IMERG_Precipitation_Rate_30min',format:'image/png',transparent:true,version:'1.3.0',opacity:.85,time:GPM.time,pane:wxPane(m),attribution:'Rain: NASA GPM IMERG'})}
function stnMap(box){if(!STN)return;if(!mapGate(box))return;
  if(STM){STM.remove();STM=null}var e=el('div','qmap');box.append(e);STM=L.map(e,{minZoom:4,maxZoom:10,scrollWheelZoom:false}).setView([20,96.5],5);baseMap(STM,true);
  var over={};if(GPM){var gl=gpmLayer(STM).addTo(STM);over['NASA satellite rain ('+gpmWhen()+')']=gl}
  STN.stations.forEach(function(s){var mins=Math.round((Date.now()-new Date(s.time))/6e4),old=mins>360,cls=s.storm?'storm':/Rain|Showers|Drizzle/.test(s.cond||'')?'wet':'dry';
    var ic=L.divIcon({className:'',html:'<span class="stn-pin '+cls+(old?' old':'')+'">'+(s.temp!=null?Math.round(s.temp)+'°':'–')+'</span>',iconSize:null});
    var rows=['<b>'+s.name+'</b>','<span class="pp-t">'+mmTime(new Date(s.time).getTime())+' Myanmar time ('+agoMin(mins)+')</span>'];
    if(s.cond)rows.push(s.cond);if(s.temp!=null)rows.push('Temperature '+s.temp+'°'+(s.rh!=null?', humidity '+s.rh+'%':''));if(s.wind!=null)rows.push('Wind '+s.wind+' km/h');
    if(s.rain!=null)rows.push('Rain '+s.rain+' mm in the last '+s.rain_h+' h');if(s.rain24!=null)rows.push('Rain '+s.rain24+' mm in 24 h');
    L.marker([s.lat,s.lon],{icon:ic,title:s.name}).bindPopup(rows.join('<br>')).addTo(STM)});
  if(GPM)L.control.layers(null,over,{collapsed:false,position:'bottomleft'}).addTo(STM);
  function zc(){STM.getContainer().classList.toggle('stn-small',STM.getZoom()<6.5)}STM.on('zoomend',zc);setTimeout(zc,100);
  setTimeout(function(){STM.invalidateSize()},0)}

/* Official warnings and storm map */
var DMH=null,SM=null;
// Storms (IMD) and tsunami checks (INCOIS) from outside Myanmar, made by the feed script every 15 minutes.
var OUT=null;function loadOutlook(){return get('data/outlook.json').then(function(j){OUT=demoOut(j);renderHome()}).catch(function(){})}
function loadDmh(){return get('data/dmh.json').then(function(j){DMH=demoDmh(j);if(view==='weather')renderWx();renderHome()}).catch(function(){})}
function dmhActive(){return DMH?DMH.items.filter(function(x){return x.active}):[]}
function stormMap(box){
  if(!mapGate(SM?null:box))return;
  if(!SM){var e=el('div','qmap');box.append(e);var cc=curCity();SM=L.map(e,{minZoom:4,maxZoom:8,scrollWheelZoom:false}).setView([cc[1],cc[2]],6);baseMap(SM);
    L.tileLayer.wms('https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi',{layers:'Himawari_AHI_Band13_Clean_Infrared',format:'image/png',transparent:true,version:'1.3.0',opacity:.55,pane:wxPane(SM),attribution:'Himawari satellite via NASA'}).addTo(SM);
    if(GPM)L.control.layers(null,{'NASA satellite rain':gpmLayer(SM)},{collapsed:false,position:'bottomleft'}).addTo(SM);
    fetch('https://api.rainviewer.com/public/weather-maps.json').then(function(r){return r.json()}).then(function(j){var p=j.radar.past[j.radar.past.length-1];L.tileLayer(j.host+p.path+'/256/{z}/{x}/{y}/2/1_1.png',{maxNativeZoom:7,maxZoom:8,opacity:.75,pane:wxPane(SM),attribution:'Radar by RainViewer'}).addTo(SM)}).catch(function(){})
  }else box.append(SM.getContainer());
  setTimeout(function(){SM.invalidateSize()},0);
}

/* Safety */
var AQ=null,RV=null,HM=null,HS=null;
function places(){var s=store('pd-places')||[],d=['Yangon','Naypyitaw','Mandalay'];return d.concat(s.filter(function(n){return d.indexOf(n)<0&&n!=='Hpa-An'&&n!=='Kawthaung'}))}
function aqiWord(v){return v<=50?'Good':v<=100?'Moderate':v<=150?'Unhealthy for some':v<=200?'Unhealthy':'Very unhealthy'}
function curCity(){return CITIES.find(function(x){return x[0]===city})||CITIES[0]}
function loadAir(){var c=curCity();AQ=null;return fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+c[1]+'&longitude='+c[2]+'&current=us_aqi,pm2_5&timezone=Asia%2FYangon').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){AQ=j&&j.current&&j.current.us_aqi!=null?j:null;if(view==='weather')renderWx();if(view==='safety')renderSafety();renderHome()}).catch(function(){})}
function loadRiver(){var c=curCity();return fetch('https://flood-api.open-meteo.com/v1/flood?latitude='+c[1]+'&longitude='+c[2]+'&daily=river_discharge&past_days=7&forecast_days=7').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){RV=j;if(view==='safety')renderSafety()}).catch(function(){})}
var RISK=null,RM=null,RL=null;
function loadRisk(){ERR.risk=0;return get('data/risk.json').then(function(j){RISK=demoRisk(j);renderHome();if(view==='safety')renderSafety()}).catch(function(){ERR.risk=1;renderHome()})}
function riskMap(box){if(!window.MM_REG)return;if(!mapGate(RM?null:box))return;
  if(!RM){var e=el('div','qmap risk-map');box.append(e);RM=L.map(e,{minZoom:4,maxZoom:9,scrollWheelZoom:false}).setView([20,96.5],5);baseMap(RM,true)}else box.append(RM.getContainer());
  setTimeout(function(){RM.invalidateSize()},0);if(RL)RL.remove();
  var col=['#2E8B57','#E0A800','#C0392B'];
  RL=L.geoJSON(MM_REG,{style:function(f){var r=RISK&&RISK.regions[f.properties.name],l=r?r.level:0;return {color:'#fff',weight:1.2,fillColor:col[l],fillOpacity:RISK?.55:.15}},
    onEachFeature:function(f,ly){var r=RISK&&RISK.regions[f.properties.name],l=r?r.level:0,w=r&&r.why.length?'<ul>'+r.why.map(function(x){return '<li>'+x.replace(/</g,'&lt;')+'</li>'}).join('')+'</ul>':'<p>No warnings right now.</p>';ly.bindPopup('<b>'+f.properties.label+'</b><br><span style="color:'+col[l]+';font-weight:600">'+['Safe','Be aware','Danger'][l]+'</span>'+w)}}).addTo(RM)}
function renderSafety(){
  var b=$('safety-box');if(!b)return;var keep=HM?HM.getContainer():null;clear(b);
  var h=el('h2',null,T('Danger map, fire hotspots, air and river','အန္တရာယ်မြေပုံ၊ မီးပွင့်ရာနေရာ၊ လေထုနှင့် မြစ်ရေ'));b.append(h);
  var s2=el('div','week'),ag=el('div','alerts');s2.append(el('h3','sec',T('Conditions in '+cn(city),cn(city)+' အခြေအနေ')));
  function row(n,sub,word,l){var d=el('div','al l'+l),t=el('div');t.append(el('div','al-n',n));t.firstChild.textContent=n;t.append(el('p',null,sub));d.append(el('i'),t,el('em',null,word));ag.append(d)}
  if(AQ){var v=AQ.current.us_aqi;row('Air quality','Index '+v+', fine dust (PM2.5) '+Math.round(AQ.current.pm2_5)+' µg/m³',aqiWord(v),v>150?2:v>100?1:0)}else row('Air quality','Loading','Checking',0);
  if(RV&&RV.daily&&RV.daily.river_discharge){var d=RV.daily.river_discharge,n=d.length,i=7,now=d[i],pk=Math.max.apply(null,d.slice(i)),tr2=pk>now*1.15?'Rising':d[Math.min(n-1,i+3)]<now*.85?'Falling':'Steady';row('River level','Flood model estimate near '+city+': '+Math.round(now)+' m³/s now, peak '+Math.round(pk)+' m³/s this week',tr2,tr2==='Rising'?1:0)}else row('River level','No river data for this place','Unknown',0);
  s2.append(ag);b.append(s2);
  var s0=el('div','week');s0.append(el('h3','sec','Danger map'));var rm=el('div');s0.append(rm);
  var lg=el('div','risk-leg');[['#C0392B','Danger','အန္တရာယ်'],['#E0A800','Be aware','သတိထား'],['#2E8B57','Safe','ဘေးကင်း']].forEach(function(x){var s=el('span'),i=el('i');i.style.background=x[0];s.append(i,x[1]+' ',mm('span',x[2]));lg.append(s)});s0.append(lg);
  var rl=el('ul','risk-list');if(RISK){var lst=Object.keys(RISK.regions).map(function(n){return [n,RISK.regions[n]]}).filter(function(x){return x[1].level}).sort(function(a,b){return b[1].level-a[1].level});
    if(!lst.length)rl.append(el('li',null,'No state or region has a warning right now.'));lst.forEach(function(x){var li=el('li','rl'+x[1].level),f=(window.MM_REG?MM_REG.features.find(function(z){return z.properties.name===x[0]}):null),t=el('div');t.append(el('b',null,f?f.properties.label:x[0]));if(f)t.append(mm('span',f.properties.mm));var w=el('ul');x[1].why.forEach(function(y){y=whyT(y);w.append(el('li',null,y))});t.append(w);li.append(el('em',null,x[1].level>1?'Danger':'Be aware'),t);rl.append(li)})}
  else rl.append(el('li',null,'Loading danger levels.'));s0.append(rl,el('p','small-note',T('Levels come from the weather forecast for each state and region, earthquakes in the last day, official warnings, fire hotspots and flood or storm reports in the news. News reports can lag or miss places, so always follow Myanmar\'s weather department and local authorities.','အဆင့်များကို ပြည်နယ်/တိုင်းအလိုက် မိုးလေဝသခန့်မှန်းချက်၊ နောက်ဆုံးတစ်ရက် ငလျင်များ၊ တရားဝင်သတိပေးချက်များ၊ မီးပွင့်ရာနေရာများနှင့် သတင်းများမှ တွက်ချက်ထားသည်။ မိုးလေဝသဌာနနှင့် ဒေသအာဏာပိုင်များ၏ ညွှန်ကြားချက်ကို အမြဲလိုက်နာပါ။')+(RISK?T(' Updated '+ago(RISK.updated)+' ago.',' '+since(RISK.updated)+' အသစ်တင်ထားသည်။'):'')));b.append(s0);riskMap(rm);
  var s3=el('div','week'),m=el('div');m.id='hot-holder';s3.append(el('h3','sec','Fire hotspots'),m,el('p','hot-sum',HS?(HS.points.filter(function(p){return p[2]}).length+(HS.detail?' heat detections':' heat areas')+' in Myanmar, '+HS.points.length+' including nearby countries. Latest data date: '+HS.date+' (UTC)'):'Loading the latest NASA heat detections'),el('p','small-note',T('Tap a dot for details. Some are farm burning or factories, and cloud can hide fires, so no dot does not prove there is no fire.','အစက်ကိုနှိပ်၍ အသေးစိတ်ကြည့်ပါ။ အချို့မှာ လယ်ယာမီးရှို့ခြင်း သို့မဟုတ် စက်ရုံများ ဖြစ်နိုင်ပြီး တိမ်က မီးကို ဖုံးကွယ်နိုင်သဖြင့် အစက်မရှိခြင်းက မီးမရှိဟု မဆိုလိုပါ။')));b.append(s3);
  var fb=el('div','places');[['all','All'],['mm','Myanmar only']].concat(HS&&HS.detail?[['high','High confidence']]:[]).forEach(function(r){var c=el('button','chip',r[1]);c.type='button';if(r[0]===HF)c.setAttribute('aria-pressed','true');c.onclick=function(){HF=r[0];HM._f=null;renderSafety()};fb.append(c)});m.parentNode.insertBefore(fb,m);
  if(window.L){if(!HM){var e=el('div','qmap');m.append(e);HM=L.map(e,{minZoom:4,maxZoom:15,scrollWheelZoom:false}).setView([20,96.5],5);baseMap(HM,true);HM._g=L.layerGroup().addTo(HM)}else{m.append(keep)}
   if(HS&&HM._f!==HF){HM._f=HF;HM._g.clearLayers();hotRows().forEach(function(p){var inM=p[2],hi=p[3]==='h'||p[3]==='high',col=!HS.detail?(inM?'#FF5A1F':'#FFB347'):hi?'#E0252B':p[3]==='l'||p[3]==='low'?'#FFD24A':'#FF8A1F';var c=L.circleMarker([p[0],p[1]],{radius:inM?5:3.5,color:'#fff',weight:inM?1:.5,fillColor:col,fillOpacity:.95}).addTo(HM._g);c.bindPopup(function(){return hotPopup(p)})})}
   setTimeout(function(){HM.invalidateSize()},0)}else mapGate(m);
}
var HF='all';
function hotRows(){return (HS?HS.points:[]).filter(function(p){return HF==='mm'?p[2]:HF==='high'?(p[3]==='h'||p[3]==='high'):true})}
function hotPopup(p){var n=CITIES.map(function(c){return [km(p[0],p[1],c[1],c[2]),c[0]]}).sort(function(a,b){return a[0]-b[0]})[0],s='<b>'+(p[2]?'Heat detection in Myanmar':'Heat detection nearby')+'</b><br>About '+n[0]+' km from '+n[1];
  if(p.length>3){var t=new Date(Date.parse(p[5]+'T'+p[6].slice(0,2)+':'+p[6].slice(2)+':00Z')+6.5*36e5).toISOString(),cf={h:'High',n:'Nominal',l:'Low',high:'High',nominal:'Nominal',low:'Low'}[p[3]]||p[3];s+='<br>'+t.slice(0,10)+' at '+t.slice(11,16)+' Myanmar time<br>Confidence: '+cf+'<br>Fire power: '+Math.round(p[4])+' MW<br>'+(p[8]==='D'?'Daytime':'Nighttime')+' pass, satellite '+p[7]}else s+='<br>Date: '+HS.date+' (UTC)';
  return s+'<br><a target="_blank" rel="noopener" href="https://firms.modaps.eosdis.nasa.gov/map/#d:24hrs;@'+p[1]+','+p[0]+',11z">Open in NASA FIRMS</a>'}
function renderPrivacy(){var b=$('privacy-box');if(!b||b.firstChild)return;var h=el('h2',null,'Privacy');b.append(h);[
 ['Your location','It stays on your device and is only used to measure earthquake distance.'],
 ['Reminders','They are saved on your device. If notifications are on, the reminder text and your notification address are also stored on Cloudflare until the reminder is sent or removed.'],
 ['Notifications','Cloudflare stores your device notification address and the alert types and cities you chose, so alerts can reach you. Turn notifications off in your device settings to stop them.'],
 ['Settings on your device','Your city, language, text size, light or dark mode, alert choices and reminders are saved in your browser on this device.'],
 ['Read aloud','Listen uses your device\'s own voice. The text is not sent to us.'],
 ['Visitor counts','We may count visits with Cloudflare Web Analytics, which uses no cookies and does not identify you.'],
 ['News photos','Story photos are fetched through wsrv.nl, a free image service that makes them smaller. If that fails, the photo loads from the news outlet\'s own site. Either service can see your connection.'],
 ['Saved stories and your town','Stories you save, your town and low-data mode are kept in your browser on this device only.'],
 ['Services used','GitHub, Cloudflare, Open-Meteo, USGS, EMSC, GEOFON, CENC (through Wolfx), India\'s NCS, NASA, NOAA, Ogimet, the Central Bank of Myanmar, Yahoo Finance, RainViewer and EOX (map layers), India\'s IMD and INCOIS (storm and tsunami bulletins) and news publishers. Fonts are served from this site. Each service may see basic connection details.'],
 ['Share today\'s brief','The picture is made on your phone. Nothing is sent to us; you choose where to share it.'],
 ['Donation note','If you use "I\'ve sent a donation", the name, amount and message you type (all optional) are sent to the owner as a phone alert and an email, and the last 200 notes are kept on Cloudflare.'],
 ['Deleting your data','Alerts → Turn off removes your notification address and alert choices from Cloudflare. Everything else is on your device: clearing this site\'s data in your browser deletes it.'],
 ['No accounts','There is no login, and we do not sell personal data.']].forEach(function(r){var d=el('div');d.append(el('h3','sec',r[0]),el('p',null,r[1]));b.append(d)})}

/* Daily edition */
function feedList(rows){var ul=el('ul','feed');rows.forEach(function(i){var li=el('li',(Date.now()-new Date(i.published)<36e5?'fresh ':'')+'pic'),t=el('time',null,ago(i.published)),c=el('div'),a=el('a',null,i.title);t.dateTime=i.published;a.href=safe(i.url);a.target='_blank';a.rel='noopener';c.append(a,el('span',null,i.source+(i.n>1?' · reported by '+i.n+' outlets':'')));li.append(t,c);var f=el('div','thumb');if(i.img)f.append(newsImg(i.img,i,200));else f.append(phTile(i));li.append(f,PX.moreBtn(i,'row'));ul.append(li)});return ul}
/* Rotating photo slides: one large story beside two smaller ones */
var HERO_T=null,MSUB='all',SUBN=[['all','All','အားလုံး'],['burmese','In Burmese','မြန်မာဘာသာ'],['politics','Politics','နိုင်ငံရေး'],['business','Business','စီးပွားရေး'],['weather','Weather and disasters','ရာသီဥတုနှင့် ဘေးအန္တရာယ်'],['sports','Sports','အားကစား'],['general','Other','အခြား']];
// No photo: the news fallback art, never letter tiles.
function phTile(){var im=el('img','ph-fb');im.alt='';im.src=fallbackSrc();im.dataset.fb='1';im.width=200;im.height=150;return im}
function newsImg(src,it,w){var im=el('img'),tried=0;im.alt='';im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';
  im.onerror=function(){if(!tried&&im.src!==src){tried=1;im.src=src;return}var p=im.parentNode;im.remove();if(p){p.classList.add('noimg');p.append(phTile(it||{source:''}))}};
  im.src=PX.img(src,w||480);return im}
function topicName(i){if(i.topic==='myanmar'&&i.sub&&i.sub!=='general'){var s=SUBN.find(function(x){return x[0]===i.sub});return 'Myanmar · '+s[1]}var t=TOPICS.find(function(x){return x.id===i.topic});return t?t.en:i.topic==='weather'?'Weather':''}
function storyCard(i,big){var a=el('a','st'+(big?' big':''));a.href=safe(i.url);a.target='_blank';a.rel='noopener';var f=el('div','st-img');f.append(newsImg(i.img,i,big?1100:560));var t=el('div','st-tx'),k=topicName(i);if(k)t.append(el('span','st-k',k));t.append(el(big?'h2':'h3',null,i.title),el('small',null,i.source+' · '+ago(i.published)+(ago(i.published)==='now'?'':' ago')+(i.n>1?' · '+i.n+' outlets':'')));a.append(f,t);var w=el('div','st-w'+(big?' big':''));w.append(a,PX.moreBtn(i));return w}
function heroPick(rows,order){var pics=rows.filter(function(i){return i.img}).sort(function(x,y){var nx=Math.min(x.n||1,4),ny=Math.min(y.n||1,4);return ny-nx||(y.published>x.published?1:-1)}),out=[],used={};if(order){var by={};pics.forEach(function(i){(by[i.topic]=by[i.topic]||[]).push(i)});for(var r=0;out.length<9&&r<9;r++)order.forEach(function(t){var x=(by[t]||[])[r];if(x&&out.length<9)out.push(x)})}else out=pics.slice(0,9);return out}
function carousel(rows){
  if(HERO_T){clearInterval(HERO_T);HERO_T=null}
  var n=Math.floor(rows.length/3);if(!n)return null;
  var wrap=el('section','hero'),vp=el('div','hero-vp'),track=el('div','hero-track'),bar=el('div','hero-bar'),dots=el('div','hero-dots'),cur=0,ds=[];
  wrap.setAttribute('aria-roledescription','carousel');wrap.setAttribute('aria-label','Top stories with photos');
  for(var k=0;k<n;k++){var sl=el('div','hero-slide'),side=el('div','hero-side');sl.setAttribute('aria-label','Slide '+(k+1)+' of '+n);side.append(storyCard(rows[k*3+1]),storyCard(rows[k*3+2]));sl.append(storyCard(rows[k*3],true),side);track.append(sl);
    (function(k){var d=el('button');d.type='button';d.setAttribute('aria-label','Show slide '+(k+1));d.onclick=function(){go(k);stop()};ds.push(d);dots.append(d)})(k)}
  function go(x){cur=(x+n)%n;Array.prototype.forEach.call(track.children,function(sl,j){sl.classList.toggle('on',j===cur)});ds.forEach(function(d,j){d.setAttribute('aria-current',String(j===cur))});Array.prototype.forEach.call(track.children,function(s,j){s.inert=j!==cur})}
  function stop(){if(HERO_T){clearInterval(HERO_T);HERO_T=null}}
  function start(){stop();if(n>1&&!matchMedia('(prefers-reduced-motion: reduce)').matches)HERO_T=setInterval(function(){if(!document.hidden)go(cur+1)},7000)}
  var pv=el('button','hero-arr','‹'),nx=el('button','hero-arr','›');pv.type=nx.type='button';pv.setAttribute('aria-label','Previous stories');nx.setAttribute('aria-label','Next stories');pv.onclick=function(){go(cur-1);start()};nx.onclick=function(){go(cur+1);start()};
  if(n>1)bar.append(pv,dots,nx);vp.append(track);wrap.append(vp,bar);
  wrap.addEventListener('mouseenter',stop);wrap.addEventListener('mouseleave',start);wrap.addEventListener('focusin',stop);
  var sx=null;vp.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;stop()},{passive:true});vp.addEventListener('touchend',function(e){if(sx==null)return;var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)go(cur+(dx<0?1:-1));sx=null;start()});
  go(0);start();return wrap}
function mmRows(){if(!LIVE)return [];if(MSUB==='burmese')return LIVE.items.filter(function(i){return i.topic==='burmese'});return LIVE.items.filter(function(i){return i.topic==='myanmar'||(i.topic==='weather'&&i.mm)}).filter(function(i){return MSUB==='all'||i.sub===MSUB})}

var N=$('news'),liveBox=el('section','live');liveBox.id='live';
function renderEdition(){
  var y=ygn(),p=E.date.split('-').map(Number),age=Math.floor((Date.UTC(y[0],y[1]-1,y[2])-Date.UTC(p[0],p[1]-1,p[2]))/864e5);
  EDAGE=age;renderDateline();
  TOPICS=E.sections.filter(function(s){return s.id!=='weather'&&s.id!=='burmese'});
  var R=$('rail');clear(R);
  function head(en,m){var h=el('h2',null,en);h.append(' ',mm('span',m));return h}
  var wb=el('section');wb.append(head('Three words','စကားလုံး'));
  E.words.forEach(function(v){var n=el('div','word'),t=el('div');t.append(el('span','term',v.term),el('span','pos',v.pos));n.append(t,mm('span',v.mm),el('p',null,v.meaning),el('p','ex',v.example));wb.append(n)});
  var qb=el('section');qb.append(head('Quote','အဆိုအမိန့်'));var q=el('blockquote','quote');q.append(el('p',null,E.quote.text),el('footer',null,E.quote.source));qb.append(q);
  var side=el('div','learn-side');side.append(qb);R.append(wb,side);
  if(E.history){var hb=el('section');hb.append(head('History','သမိုင်း'));var c=el('div','hist');c.append(el('span','src',E.history.label),el('h3',null,E.history.title),el('p',null,E.history.body),srcs([E.history.source]));hb.append(c);side.append(hb)}
  side.append(ageTool());
  $('foot').textContent=T('Always follow official warnings from Myanmar\'s weather department and the Fire Services Department. Sources and update times: About & sources.','မိုးလေဝသဌာနနှင့် မီးသတ်ဦးစီးဌာန၏ တရားဝင်သတိပေးချက်များကို အမြဲလိုက်နာပါ။');
}
function ageTool(){
  var b=el('section','span'),h=el('h2',null,'Burmese birthday ');h.append(mm('span','မွေးနေ့'));
  var l=el('label',null,'Your date of birth'),i=el('input','field'),o=el('div','age-out');i.type='date';i.id='birth';i.max=iso(TODAY);l.htmlFor='birth';l.append(i);
  function run(){clear(o);if(!i.value)return;store('pd-birth',i.value);var d=i.value.split('-').map(Number),m=md(d),w=wd(d),age=TODAY[0]-d[0]-((TODAY[1]<d[1]||(TODAY[1]===d[1]&&TODAY[2]<d[2]))?1:0);
    o.append(el('strong',null,'Age '+age),mm('span','မွေးနေ့ '+tr(WDN[w])+'နေ့၊ '+POST[w][1]+'ဒေါင့်'),el('span',null,'Born on '+WDN[w]+', '+POST[w][0]+' corner'),mm('span',mmNum(m.my)+' ခုနှစ်၊ '+mmLine(m)),el('span',null,'Myanmar Era '+m.ToMString('&yyyy &M &P &ff')))}
  i.onchange=run;i.value=store('pd-birth')||'';run();b.append(h,l,o);return b;
}
function mergeMarkets(){var m=(MK&&MK.items)||{};return E.markets.map(function(r){var x=m[r.name];return x?{name:r.name,value:x.value,change:x.change,when:x.when}:r})}
function topicRows(id){if(!LIVE)return [];return id==='myanmar'?mmRows():LIVE.items.filter(function(i){return i.topic===id})}
function secHead(en,m,href){var h=el('div','sec-head'),t=el('h2');if(href){var l=el('a',null,en);l.href=href;t.append(l)}else t.append(en);h.append(t,mm('span',m));if(href){var mo=el('a','more','More');mo.href=href;h.append(mo)}return h}
// News tab. Each story's section comes from the feed script (i.sec: mm rg wd bz sp tc); older feeds are mapped from the topic.
function secOf(i){if(i.sec)return i.sec;var t=i.topic;return t==='myanmar'||t==='burmese'?'mm':t==='weather'?(i.mm?'mm':'rg'):t==='world'||t==='politics'?'wd':t==='business'||t==='stocks'?'bz':t==='sports'?'sp':t==='tech'?'tc':''}
var CHIPS=[['all','All','အားလုံး'],['mm','Myanmar','မြန်မာ'],['rg','Region','ဒေသ'],['wd','World','ကမ္ဘာ'],['bz','Business','စီးပွားရေး'],['sp','Sports','အားကစား'],['tc','Tech','နည်းပညာ'],['saved','Saved','သိမ်းထား']];
function chipRows(k){if(k==='saved')return PX.savedList();if(!LIVE)return [];
  return LIVE.items.filter(function(i){var s=secOf(i);if(!s)return false;if(k==='all')return true;if(k==='bz')return s==='bz'||(s==='mm'&&i.sub==='business');if(k==='sp')return s==='sp'||(s==='mm'&&i.sub==='sports');return s===k})}
function drawChips(){var c=$('chips');if(!c.firstChild)CHIPS.forEach(function(x){var b=el('button',null,T(x[1],x[2]));b.type='button';b.dataset.k=x[0];b.onclick=function(){NCHIP=x[0];drawChips();renderNews();var u=location.hash.slice(1);if(u==='saved'&&x[0]!=='saved'||u==='myanmar'&&x[0]!=='mm')history.replaceState(null,'','#news')};c.append(b)});
  each('#chips button',function(b){b.setAttribute('aria-pressed',String(b.dataset.k===NCHIP))})}
function saveBtn(i){var b=el('button','p-save');b.type='button';function lab(){var on=PX.isSaved(i.url);b.textContent=on?T('Saved','သိမ်းပြီး'):T('Save','သိမ်းရန်');b.setAttribute('aria-pressed',String(on))}
  b.onclick=function(e){e.preventDefault();PX.toggleSave(i);lab()};lab();return b}
function storyRow(i){var w=el('article','p-story'),a=el('a','p-sl'),tg=tagOf(i);a.href=safe(i.url);a.target='_blank';a.rel='noopener';
  if(tg)a.append(el('p','p-tag',tg));var t=el('p','p-t',i.title);if(/[က-႟]/.test(i.title))t.lang='my';a.append(t);
  var m=metaLine(i,true);m.append(saveBtn(i));w.append(a,m);return w}
function renderNews(){
  drawChips();clear(N);
  if(!LIVE&&NCHIP!=='saved'&&ERR.live){N.append(errBox("News couldn't load. Tap to try again.",'သတင်း ဖွင့်မရပါ။ ထပ်စမ်းပါ။',function(){ERR.live=0;renderNews();pullLive()}));return}
  if(LIVE&&NCHIP!=='saved'&&Date.now()-Date.parse(LIVE.updated)>2*36e5)N.append(staleLine(Date.parse(LIVE.updated),function(){pullLive()}));
  if(!LIVE&&NCHIP!=='saved'){N.append(el('div','sk p-skimg'));for(var k=0;k<4;k++)N.append(el('span','sk t3'),el('span','sk t2'));return}
  var rows=chipRows(NCHIP);
  if(NCHIP==='mm'||NCHIP==='all')rows=rows.slice().sort(function(a,b){var x=secOf(a)==='mm'?1:0,y=secOf(b)==='mm'?1:0;return NCHIP==='all'&&y-x||(b.published>a.published?1:-1)});
  if(!rows.length){N.append(el('p','p-empty',NCHIP==='saved'?T('No saved stories yet. Tap Save under any story to keep it here, on this phone only.','သိမ်းထားသော သတင်း မရှိသေးပါ။ သတင်းအောက်ရှိ "သိမ်းရန်" ကို နှိပ်ပါ။'):T('No stories in this section from the last two days.','ဤကဏ္ဍတွင် နောက်ဆုံး နှစ်ရက်အတွင်း သတင်း မရှိပါ။')));return}
  if(NCHIP!=='saved'){var top=rows.filter(function(i){return i.img})[0]||rows[0];var tw=el('article','p-story p-first');var ts=topStory(top);tw.append(ts);ts.querySelector('.p-meta').remove();var m=metaLine(top,true);m.append(saveBtn(top));tw.append(m);N.append(tw);rows=rows.filter(function(i){return i!==top})}
  rows.slice(0,40).forEach(function(i){N.append(storyRow(i))});
}
function renderLive(){
  clear(liveBox);var h=el('div','live-head'),a0=LIVE?ago(LIVE.updated):'';
  h.append(el('i','dot'),el('h2',null,'Live feed'),mm('span','တိုက်ရိုက်'),el('span','live-state',!LIVE?'Loading':a0==='now'?'Updated just now':'Updated '+a0+' ago'));liveBox.append(h);
  if(!LIVE){liveBox.append(el('p','empty','Live headlines appear here once the feed loads.'));return}
  var rows=LIVE.items.filter(function(i){return i.topic!=='weather'&&i.topic!=='enso'&&(key==='all'||i.topic===key)}).slice(0,key==='all'?6:20);
  if(!rows.length){liveBox.append(el('p','empty','No headlines from the last two days in this topic.'));return}
  liveBox.append(feedList(rows));
}
var GROUPS=[['today','Today','ယနေ့',[['today','Today','ယနေ့'],['weather','Weather','ရာသီဥတု']]],
 ['news','News','သတင်း',[['news','News','သတင်း'],['saved','Saved stories','သိမ်းထားသောသတင်း']]],
 ['safe','Safety','ဘေးကင်းရေး',[['safety','Safety and danger map','ဘေးကင်းရေးနှင့် အန္တရာယ်မြေပုံ'],['quakes','Earthquakes','ငလျင်'],['enso','El Niño','အယ်လ်နီညို']]],
 ['life','Daily life','နေ့စဉ်ဘဝ',[['life','Daily life','နေ့စဉ်ဘဝ'],['calendar','Calendar','ပြက္ခဒိန်'],['prices','Prices','ဈေးနှုန်း'],['learn','Learn','လေ့လာရန်']]],
 ['alerts','Alerts','သတိပေး',[['alerts','Phone alerts','ဖုန်းသတိပေးချက်']]]];
// Old news topic addresses press the matching chip in the News tab.
var NEWS={news:'all',all:'all',myanmar:'mm',burmese:'mm',world:'wd',politics:'wd',business:'bz',stocks:'bz',sports:'sp',tech:'tc',saved:'saved'},NCHIP='all';
var TABOF={today:'today',home:'today',news:'news',safety:'safety',weather:'safety',quakes:'safety',enso:'safety',life:'life',calendar:'life',prices:'life',learn:'life',admin:'life',alerts:'alerts',reminders:'alerts',about:'',privacy:''};
var MAPV=['weather','quakes','safety'],MAPL=0,MAPOK=!LITE;
function needMap(){if(window.L||MAPL)return;MAPL=1;var c=el('link');c.rel='stylesheet';c.href='lib/leaflet.css?v='+V;document.head.append(c);var j=el('script');j.src='lib/leaflet.js?v='+V;j.onload=function(){redraw()};j.onerror=function(){MAPL=0};document.head.append(j)}
// Returns true when the map code is ready. Otherwise it leaves a placeholder, or in low-data mode a button to load the map.
function mapGate(box){
  // Maps (Leaflet, 144 KB) only load when a screen with a map is open, never for the Today screen.
  if(!window.L&&MAPV.indexOf(view)<0)return false;
  if(window.L){if(box)each('.map-wait',function(n){if(box.contains(n))n.remove()});return true}if(!box)return false;
  if(!MAPOK){var w=el('div','map-ask map-wait'),b=el('button','btn','Show the map');b.type='button';b.onclick=function(){MAPOK=true;needMap();redraw()};w.append(el('p','small-note','Low-data mode is on, so maps wait until you ask for them.'),b);box.append(w);return false}
  needMap();var sk=PX.sk('box');sk.classList.add('map-wait');box.append(sk);return false;
}
function show(jump){
  var k=location.hash.slice(1).toLowerCase();
  if(k in NEWS){NCHIP=NEWS[k];key=k;k='news'}
  if(k==='home'||!(k in TABOF))k='today';if(k==='reminders')k='alerts';
  var tab=TABOF[k];view=k;
  each('.p-view',function(s){s.hidden=s.id!=='v-'+k});
  each('#tabbar a',function(a){if(a.dataset.tab===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  document.body.dataset.tab=tab||'none';
  if(MAPV.indexOf(k)>=0&&MAPOK)needMap();
  refreshView();
  if(jump===true)scrollTo(0,0);
}
// Instant language switch: everything drawn by app.js is drawn again in the new language.
document.addEventListener('pd-lang',function(){langBtns();clear($('chips'));clear($('sf-guides'));if(E)renderEdition();renderDateline();refreshView();redraw();if(view==='calendar')renderDay();if(view==='prices'&&typeof renderPrices==='function')renderPrices();if(view==='about')renderAbout()});
function refreshView(){var v=view;drawStatus();
  if(v==='today')drawToday();if(v==='news')renderNews();if(v==='safety')drawSafety();if(v==='life')drawLife();if(v==='alerts')drawAlerts();
  if(v==='privacy')renderPrivacy();if(v==='about')renderAbout();if(v==='prices')renderPrices();if(v==='admin')renderAdmin();if(v==='calendar')renderDay();
  redraw()}
function route(jump){show(jump)}
function redraw(){if(view==='quakes')renderQuakes();if(view==='safety')renderSafety();if(view==='weather'&&WX)renderWx();if(view==='enso')renderEnso(ENSO)}
// Many loaders call renderHome() when new data arrives: it now refreshes the status strip and whichever tab is open.
var HOME_T=0;function renderHome(){clearTimeout(HOME_T);HOME_T=setTimeout(function(){drawStatus();if(view==='today')drawToday();if(view==='safety')drawSafety();if(view==='life')drawLife();if(view==='alerts')drawAlerts()},120)}
// One plain sentence about today, built from the forecast, the alerts and the danger map.
function todayLine(){
  if(!WX||!WX.daily)return '';
  var D=WX.daily,hi=Math.round(D.temperature_2m_max[0]),pr=D.precipitation_probability_max[0]||0,mmr=(D.precipitation_sum||[0])[0]||0,c=curCity();
  var heat=hi>=38?['Very hot','အလွန်ပူ']:hi>=34?['Hot','ပူ']:hi>=29?['Warm','နွေး']:hi>=23?['Mild','အေးမြ']:['Cool','အေး'];
  var wet=pr>=70||mmr>=10?['with rain likely','မိုးရွာနိုင်ခြေများပါသည်']:pr>=40?['with a chance of rain','မိုးအနည်းငယ် ရွာနိုင်ပါသည်']:['and dry','မိုးကင်းပါမည်'];
  var al=wxAlerts().filter(function(x){return x.l>0}).sort(function(x,y){return y.l-x.l})[0];
  var rk=RISK?Object.keys(RISK.regions).filter(function(n){return RISK.regions[n].level>0}).map(function(n){var f=window.MM_REG?MM_REG.features.find(function(z){return z.properties.name===n}):null;return f?[f.properties.label.replace(/ (State|Region)$/,''),f.properties.mm.split(' ')[0]]:[n,n]}):[];
  function list(a){return a.length>1?a.slice(0,-1).join(', ')+' and '+a[a.length-1]:a[0]}
  if(window.PD_LANG==='mm')return (c[3]||cn(city))+'တွင် ယနေ့ '+heat[1]+'ပြီး '+wet[1]+'။ အမြင့်ဆုံး '+mmNum(hi)+'°။'+(al?' '+al.mm+' '+LVM[al.l]+'။':'')+(rk.length?' သတိထားရန် ဒေသများ: '+rk.slice(0,4).map(function(x){return x[1]}).join('၊ ')+'။':'');
  return heat[0]+' '+wet[0]+' in '+cn(city)+' today, up to '+hi+'°.'+(al?' '+al.en+' '+(al.l>1?'warning':'watch')+': '+al.msg.charAt(0).toLowerCase()+al.msg.slice(1)+'.':'')+(rk.length?' Take care in '+list(rk.slice(0,4).map(function(x){return x[0]}))+(rk.length>4?' and other areas':'')+'.':RISK?' No state or region has a danger warning.':'');
}
/* ===== Redesign screens ===== */
var MYD='၀၁၂၃၄၅၆၇၈၉';
function isMM(){return window.PD_LANG==='mm'}
// Numbers in Burmese digits in Burmese mode (dates, times, counts).
function nm(x){x=String(x);return isMM()?x.replace(/\d/g,function(d){return MYD[d]}):x}
// "2h ago" / "၂ နာရီက", from a time in ms or an ISO string.
function since(t){var m=Math.max(0,Math.round((Date.now()-(typeof t==='number'?t:Date.parse(t)))/6e4));
  if(m<1)return T('just now','ယခုလေးတင်');if(m<60)return T(m+' min ago',nm(m)+' မိနစ်က');if(m<1440){var h=Math.round(m/60);return T(h+'h ago',nm(h)+' နာရီက')}var d=Math.round(m/1440);return T(d+(d===1?' day ago':' days ago'),nm(d)+' ရက်က')}
function img(src,w,h,cls){var i=el('img',cls||'ic');if(cls!=='p-art')i.loading='lazy';i.src=src;i.alt='';i.width=w;i.height=h||w;i.decoding='async';return i}
function isDark(){return document.documentElement.dataset.theme==='dark'}
// A story photo. With no photo, or when it fails to load, the parabaik news art is shown: never letter tiles.
function fallbackSrc(){return isDark()?'img/news-fallback-dark.webp':'img/news-fallback-light.webp'}
function newsPic(i,w,cls){var im=el('img',cls||'p-img');im.alt='';im.width=398;im.height=150;im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';
  if(!i||!i.img){im.src=fallbackSrc();im.dataset.fb='1';return im}
  var tried=0;im.onerror=function(){if(!tried&&im.src!==i.img){tried=1;im.src=i.img;return}im.onerror=null;im.src=fallbackSrc();im.dataset.fb='1'};im.src=PX.img(i.img,w||800);return im}
document.addEventListener('pd-theme',function(){each('img[data-fb]',function(im){im.src=fallbackSrc()})});
function row(href,icon,title,sub,red){var a=el('a','p-li');a.href=href;var t=el('span'),b=el('strong',red?'red':null,title);t.append(b,el('small',null,sub));a.append(img(icon,36,36,red?'':'ic'),t,el('b','p-chev','›'));a.lastChild.setAttribute('aria-hidden','true');return a}
function regName(n){var f=window.MM_REG?MM_REG.features.find(function(z){return z.properties.name===n}):null;return isMM()&&f?f.properties.mm.split(' ')[0]:n}
function regions(){if(!RISK)return null;return Object.keys(RISK.regions).map(function(n){return {n:n,l:RISK.regions[n].level,why:RISK.regions[n].why||[]}}).filter(function(x){return x.l>0}).sort(function(a,b){return b.l-a.l})}
// Latest notable earthquake in Myanmar: the last 3 days.
function lastQuake(){return QK.filter(function(q){return q.mm&&Date.now()-q.time<3*864e5})[0]||null}
function srcName(q){return (q.srcs&&q.srcs.length>1)?q.srcs.length+' '+T('sources','ရင်းမြစ်'):(q.src||'USGS')}

// Bay of Bengal storms (IMD) and tsunami (INCOIS) rows for Safety; Today only shows them when there is something to know.
function extRow(href,icon,title,sub,red){var a=row(href,icon,title,sub,red);a.target='_blank';a.rel='noopener';return a}
function stormRow(always){var c=OUT&&OUT.cyclone;if(!c)return null;var x=cyNear(),ch=cyChance(),src=' · IMD · '+since(c.issued||c.ok),u='https://rsmcnewdelhi.imd.gov.in/';
  if(x)return extRow(u,'img/r-cyclone.webp',cyName(x)+T(' · '+x.km+' km away',' · ကီလိုမီတာ '+nm(x.km)),T(x.cat+' near '+x.near,cn(x.near)+' အနီး '+catT(x.cat))+src);
  if(ch&&ch[0]>=1&&(always||ch[0]>=2&&ch[1]<3))return extRow(u,'img/s-cyclone.webp',T('Bay of Bengal · '+CHANCE_EN[ch[0]].toLowerCase()+' storm chance','ဘင်္ဂလားပင်လယ်အော် · မုန်တိုင်းဖြစ်နိုင်ခြေ '+CHANCE_MY[ch[0]]),T('A storm may form ','မုန်တိုင်း ဖြစ်ပေါ်နိုင်သည် · ')+dayWord(ch[1])+src);
  if(!always)return null;var far=cyFresh()&&cyFresh().system;
  return extRow(u,'img/s-cyclone.webp',T('No storm near Myanmar','မြန်မာအနီး မုန်တိုင်း မရှိပါ'),(far?T((far.name?far.name+', ':'')+far.cat.toLowerCase()+', is '+far.km+' km away',catT(far.cat)+' '+(far.name||'')+' သည် ကီလိုမီတာ '+nm(far.km)+' အကွာတွင်'):ch?T('None expected in the Bay of Bengal for 7 days','ဘင်္ဂလားပင်လယ်အော်တွင် ၇ ရက်အတွင်း မမျှော်လင့်ပါ'):T('Bay of Bengal','ဘင်္ဂလားပင်လယ်အော်'))+src)}
function tsRow(always){var t=OUT&&OUT.tsunami;if(!t)return null;var m=tsMM(),u='https://tsunami.incois.gov.in/TEWS/NTWCStatusSummary.jsp';
  if(m)return extRow(u,'img/r-flood.webp',T('Tsunami threat · ','ဆူနာမီ အန္တရာယ် · ')+tsLevel(m.status),T('Move away from the coast. DMH via INCOIS · ','ကမ်းခြေမှ ဝေးရာသို့ ရွှေ့ပါ။ မိုးလေဝသ · ')+since(m.time),true);
  var e=(t.events||[]).filter(function(x){return Date.now()-Date.parse(x.time)<864e5})[0];
  if(e)return extRow(u,'img/s-flood.webp',T('Tsunami check · M ','ဆူနာမီ စစ်ဆေးမှု · ')+nm(e.mag.toFixed(1))+' '+e.place,T('No tsunami warning for Myanmar · INCOIS · ','မြန်မာအတွက် ဆူနာမီ သတိပေးချက် မရှိ · INCOIS · ')+since(e.time));
  return always?extRow(u,'img/s-flood.webp',T('No tsunami threat','ဆူနာမီ အန္တရာယ် မရှိပါ'),T('Indian Ocean, last 24 hours · INCOIS · ','အိန္ဒိယသမုဒ္ဒရာ၊ နောက်ဆုံး ၂၄ နာရီ · INCOIS · ')+since(t.ok||OUT.checked)):null}
function drawAcross(){
  var b=$('td-across');clear(b);var q=lastQuake(),R=regions(),dg=R?R.filter(function(x){return x.l>1}):[];
  if(dg.length)b.append(row('#safety','img/r-flood.webp',T('Warning · ','သတိပေးချက် · ')+dg.map(function(x){return regName(x.n)}).join(isMM()?'၊ ':', '),whyT(dg[0].why[0]||'').replace(/^Reported: |^သတင်း - /,''),true));
  [tsRow(false),stormRow(false)].forEach(function(r){if(r)b.append(r)});
  if(q)b.append(row('#quakes','img/s-quake.webp',T('Earthquake · M ','ငလျင် · ')+nm(q.mag.toFixed(1)),q.where+' · '+since(q.time)+' · '+srcName(q)));
  else if(QK_T)b.append(row('#quakes','img/s-quake.webp',T('No strong earthquakes','ပြင်းထန်သော ငလျင် မရှိပါ'),T('Last 3 days, Myanmar and nearby · USGS, EMSC','နောက်ဆုံး ၃ ရက်၊ မြန်မာနှင့် အနီးတဝိုက်')));
  else b.append(ERR.qk?row('#quakes','img/s-quake.webp',T('Earthquakes','ငလျင်'),T("Couldn't load. Tap to open the earthquake page.",'ဖွင့်မရပါ။ ငလျင်စာမျက်နှာ ဖွင့်ရန် နှိပ်ပါ။')):skRow());
  if(R){var aw=R.filter(function(x){return x.l===1});
    if(aw.length)b.append(row('#safety','img/s-map.webp',T('Be aware · '+aw.length+(aw.length===1?' region':' regions'),'သတိထားရန် · ဒေသ '+nm(aw.length)+' ခု'),aw.map(function(x){return regName(x.n)}).join(isMM()?'၊ ':', ')+' · '+since(RISK.updated)));
    else if(!dg.length)b.append(row('#safety','img/s-map.webp',T('No region on alert','သတိပေးထားသော ဒေသ မရှိပါ'),T('All 14 states and regions · ','ပြည်နယ်နှင့် တိုင်း ၁၄ ခုလုံး · ')+since(RISK.updated)))}
  else b.append(ERR.risk?errBox("Danger levels couldn't load.",'အန္တရာယ်အဆင့် ဖွင့်မရပါ။',function(){loadRisk()}):skRow());
}
// States (UIUX §10): error with retry, stale source line, Myanmar clock time.
function errBox(en,my,retry){var d=el('div','p-err'),t=el('p',null,T(en,my));d.setAttribute('role','status');d.append(img('img/r-bell.webp',32,32,'ic'),t);
  if(retry){var b=el('button','p-sec',T('Try again','ထပ်စမ်းရန်'));b.type='button';b.onclick=function(){b.disabled=true;b.textContent=T('Loading','ဖွင့်နေသည်');retry()};d.append(b)}return d}
function mmClock(t){var d=new Date(t+6.5*36e5),h=d.getUTCHours(),m=String(d.getUTCMinutes()).padStart(2,'0');return T((h%12||12)+':'+m+(h<12?' am':' pm'),(h<12?'နံနက် ':h<17?'နေ့လယ် ':'ညနေ ')+nm((h%12||12)+':'+m))}
function staleLine(t,retry){var p=el('p','p-src p-stale');p.append(T('Last updated '+mmClock(t),mmClock(t)+' က နောက်ဆုံး အသစ်တင်')+' · ');var a=el('button','p-link',T('Refresh','ပြန်ဖွင့်ရန်'));a.type='button';a.onclick=retry;p.append(a);return p}
function wxAt(){var w=WX&&WX.current;if(!w)return 0;if(w._obs)return Date.now()-w._obs.mins*6e4;var k=store('pd-wx');return k&&k.city===city?k.at:(w.time?Date.parse(w.time+':00+06:30'):0)}
function skRow(){var d=el('div','p-li p-skrow');d.setAttribute('aria-hidden','true');d.append(el('span','sk p-skic'),el('span','sk t2'));return d}
function ksN(n){return n==null?'—':nm(Math.round(n).toLocaleString('en-US'))+T(' Ks',' ကျပ်')}
function tile(icon,label,val,src,stale){var d=el('div','p-tile');d.append(img(icon,32,32),el('p','p-k',label),el('p','p-v',val),el('p','p-s',src));if(stale)d.classList.add('stale');return d}
// Prices shown on Today and in Life: [label, value, source line].
function priceRows(){var P=PRICES||{},L0=LOCALP||{},wk=7*864e5,out=[];
  function cb(c){return (P.cbm||[]).filter(function(x){return x[0]===c})[0]}
  var u=cb('USD'),cbmWhen=P.cbm_date?T('Central Bank · '+P.cbm_date,'ဗဟိုဘဏ် · '+mmDate(P.cbm_date)):T('Central Bank','ဗဟိုဘဏ်');
  out.push({k:'usd',icon:'img/l-dollar.webp',label:T('US dollar, official','အမေရိကန်ဒေါ်လာ (တရားဝင်)'),v:u?ksN(u[1]):'—',src:u?cbmWhen:T('Not updated this week','ဤအပတ် မပြင်ရသေးပါ')});
  var gOk=L0.gold_ygea!=null&&Date.now()-Date.parse(L0.gold_at||0)<wk;
  out.push({k:'gold',icon:'img/l-gold.webp',label:T('Gold, 1 kyattha','ရွှေ ၁ ကျပ်သား'),v:gOk?ksN(L0.gold_ygea):'—',src:gOk?T('Yangon market · ','ရန်ကုန်ဈေး · ')+since(L0.gold_at):T('Not updated this week','ဤအပတ် မပြင်ရသေးပါ')});
  if(!gOk&&P.gold_kyattha)out[1]={k:'gold',icon:'img/l-gold.webp',label:T('Gold, world price, 1 kyattha','ရွှေ ကမ္ဘာ့ဈေး ၁ ကျပ်သား'),v:ksN(P.gold_kyattha),src:T('Converted at the official rate · ','တရားဝင်နှုန်းဖြင့် တွက်ချက် · ')+(mmDate(P.gold_when)||since(P.updated))};
  var fOk=Date.now()-Date.parse(L0.fuel_at||0)<wk;
  [['octane92',T('Octane 92, 1 litre','အောက်တိန်း ၉၂၊ ၁ လီတာ')],['diesel',T('Diesel, 1 litre','ဒီဇယ်၊ ၁ လီတာ')]].forEach(function(x){var ok=fOk&&L0[x[0]]!=null;out.push({k:x[0],icon:'img/l-fuel.webp',label:x[1],v:ok?ksN(L0[x[0]]):'—',src:ok?T('Yangon, this week · ','ရန်ကုန်၊ ဤအပတ် · ')+since(L0.fuel_at):T('Not updated this week','ဤအပတ် မပြင်ရသေးပါ')})});
  return out}
function drawBoard(){
  var b=$('td-board');clear(b);var m=md(TODAY),nh=nextHoliday(),tdi=dayInfo(TODAY);
  var c=el('a','p-tile wide');c.href='#life';var tx=el('div');
  tx.append(el('p','p-big mm',mmLine(m)),el('p','p-sub',T('Myanmar Era '+m.my,'မြန်မာသက္ကရာဇ် '+mmNum(m.my))+' · '+(tdi.pub.length?T('Today: ','ယနေ့ - ')+(isMM()?hmm(tdi.pub[0]):tdi.pub[0]):nh?T('Next holiday: '+nh.name+', '+nh.dt[2]+' '+MON[nh.dt[1]-1].slice(0,3),'နောက်ရုံးပိတ်ရက် - '+hmm(nh.name)+'၊ '+MON_MY[nh.dt[1]-1]+' '+nm(nh.dt[2])):'')));
  tx.firstChild.lang='my';c.append(img('img/l-calendar.webp',44,44),tx);b.append(c);
  var pr=priceRows();b.append(tile(pr[0].icon,pr[0].label,pr[0].v,pr[0].src),tile(pr[1].icon,pr[1].label,pr[1].v,pr[1].src));
  var mo=el('a','p-more',T('All prices, fuel too ›','ဈေးနှုန်းအားလုံး ›'));mo.href='#life';b.append(mo);
}
// Dates written in English by the feed script ("10 Dec 2026", "Dec 9"), shown in Burmese in Burmese mode.
function mmDate(x){if(!x||!isMM())return x;return nm(String(x).replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?/g,function(m,a){return MON_MY['JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(a)/3]}))}
var MON_MY=['ဇန်နဝါရီ','ဖေဖော်ဝါရီ','မတ်','ဧပြီ','မေ','ဇွန်','ဇူလိုင်','ဩဂုတ်','စက်တင်ဘာ','အောက်တိုဘာ','နိုဝင်ဘာ','ဒီဇင်ဘာ'];
var SUBL={politics:['Politics','နိုင်ငံရေး'],business:['Business','စီးပွားရေး'],weather:['Weather','ရာသီဥတု'],sports:['Sports','အားကစား'],general:['',''],environment:['Environment','ပတ်ဝန်းကျင်']};
var SECL={mm:['Myanmar','မြန်မာ'],rg:['Region','ဒေသတွင်း'],wd:['World','ကမ္ဘာ'],bz:['Business','စီးပွားရေး'],sp:['Sports','အားကစား'],tc:['Tech','နည်းပညာ']};
function tagOf(i){var s=secOf(i),L=SECL[s];if(!L)return '';var t=T(L[0],L[1]);var sub=i.sub&&SUBL[i.sub]&&SUBL[i.sub][0]?T(SUBL[i.sub][0],SUBL[i.sub][1]):'';if(s==='rg'&&i.topic==='weather')sub=T('Weather','ရာသီဥတု');return sub&&s!=='bz'&&s!=='sp'?t+' · '+sub:t}
function outlets(n){return n>1?T('reported by '+n+' outlets','သတင်းဌာန '+nm(n)+' ခု ဖော်ပြ'):''}
function metaLine(i,withN){var p=el('p','p-meta');p.append(el('span',null,i.source),el('span',null,since(i.published)));if(withN&&i.n>1)p.append(el('span',null,outlets(i.n)));return p}
// Myanmar stories for Today, best first: more outlets, then newer. Burmese mode prefers Burmese-language sources.
function topMM(){if(!LIVE)return [];var rows=LIVE.items.filter(function(i){return secOf(i)==='mm'&&Date.now()-Date.parse(i.published)<36*36e5});
  return rows.sort(function(x,y){var bx=isMM()&&x.topic==='burmese'?1:0,by=isMM()&&y.topic==='burmese'?1:0;return (by-bx)||((Math.min(y.n||1,5)+(y.img?1:0))-(Math.min(x.n||1,5)+(x.img?1:0)))||(y.published>x.published?1:-1)})}
function topStory(i){var a=el('a','p-top-story');a.href=safe(i.url);a.target='_blank';a.rel='noopener';var tg=tagOf(i);a.append(newsPic(i,800));if(tg)a.append(el('p','p-tag',tg));a.append(el('p','p-hl',i.title),metaLine(i,true));if(/[က-႟]/.test(i.title))a.querySelector('.p-hl').lang='my';return a}
function drawTodayNews(){var b=$('td-news');clear(b);if(!LIVE&&ERR.live){b.append(errBox("News couldn't load. Tap to try again.",'သတင်း ဖွင့်မရပါ။ ထပ်စမ်းပါ။',function(){ERR.live=0;drawTodayNews();pullLive()}));return}if(!LIVE){b.append(el('div','sk p-skimg'),el('span','sk t2'),el('span','sk t3'));return}
  var r=topMM();if(!r.length){b.append(el('p','p-empty',T('No Myanmar stories yet this morning.','ယနေ့မနက် မြန်မာသတင်း မရှိသေးပါ')));return}
  if(Date.now()-Date.parse(LIVE.updated)>2*36e5)b.append(staleLine(Date.parse(LIVE.updated),function(){pullLive()}));
  b.append(topStory(r[0]));if(r[1]){var a=el('a','p-nl');a.href=safe(r[1].url);a.target='_blank';a.rel='noopener';var s=el('strong',null,r[1].title);if(/[က-႟]/.test(r[1].title))s.lang='my';a.append(s,metaLine(r[1]));b.append(a)}}
function drawToday(){renderDateline();drawWx();drawAcross();drawBoard();drawTodayNews()}
// Weather art follows the time of day in Myanmar.
function wxArt(){var h=new Date(Date.now()+6.5*36e5).getUTCHours();return h>=5&&h<11?'img/bg-morning.webp':h>=11&&h<17?'img/weather-bg-afternoon.webp':'img/weather-bg-night.webp'}
var WXIMG={sun:'w-clear-day',moon:'w-clear-night','pc-day':'w-partly','pc-night':'w-partly',cloud:'w-cloudy',fog:'w-haze',drizzle:'w-light-rain',rain:'w-light-rain',heavy:'w-rain',storm:'w-storm'};
// Official warnings from Myanmar's weather department (DMH) issued in the last 24 hours.
function dmhAge(x){return Date.now()-Date.parse(x.issued.replace(' ','T')+':00+06:30')}
function official(){var o=dmhActive().filter(function(x){var a=dmhAge(x);return a>=-36e5&&a<864e5}),m=tsMM();if(m&&!o.some(function(x){return x.kind==='Tsunami'}))o.unshift(tsItem(m));return o}
// A tsunami threat that Myanmar's DMH declared for Myanmar's coast (via INCOIS): counted as an official warning.
function tsMM(){var m=OUT&&OUT.tsunami&&OUT.tsunami.myanmar;return m&&m.threat&&Date.now()-Date.parse(m.time)<12*36e5?m:null}
function tsLevel(s){return T(s,s.replace(/Threat Level (\d)/i,function(a,n){return 'အန္တရာယ်အဆင့် '+nm(n)}))}
function tsItem(m){var d=new Date(Date.parse(m.time)+6.5*36e5).toISOString();return {kind:'Tsunami',inc:1,title:T('Tsunami threat · ','ဆူနာမီ အန္တရာယ် · ')+tsLevel(m.status),body:T(m.comment||'Tsunami threat for Myanmar\'s coast.','မြန်မာကမ်းရိုးတန်းအတွက် ဆူနာမီ အန္တရာယ် ရှိသည်။ ကမ်းခြေမှ ဝေးရာသို့ ရွှေ့ပါ။'),issued:d.slice(0,10)+' '+d.slice(11,16),url:'https://tsunami.incois.gov.in/TEWS/NTWCStatusSummary.jsp'}}
// A storm IMD tracks in the Bay of Bengal or Andaman Sea, or within 1,000 km of the coast, from an outlook under 30 hours old.
function cyFresh(){var c=OUT&&OUT.cyclone;return c&&c.issued&&Date.now()-Date.parse(c.issued)<30*36e5?c:null}
function cyNear(){var c=cyFresh(),x=c&&c.system;return x&&(x.bob||x.km<=1000)?x:null}
// Highest chance IMD gives of a storm forming in the Bay of Bengal: [word index 0-3, first day it applies].
function cyChance(){var c=cyFresh(),b=c&&c.bob;if(!b)return null;var top=0,day=-1;b.forEach(function(w,i){var k=CHANCE.indexOf(w);if(k>top){top=k;day=i}});return [top,day]}
var CHANCE=['NIL','LOW','MODERATE','HIGH'],CHANCE_EN=['No','Low','Moderate','High'],CHANCE_MY=['မရှိ','နည်း','အလယ်အလတ်','များ'];
var CAT_MY={'Depression':'ဒီပရက်ရှင်း','Deep Depression':'ပြင်းထန်သော ဒီပရက်ရှင်း','Cyclonic Storm':'ဆိုင်ကလုန်းမုန်တိုင်း','Severe Cyclonic Storm':'ပြင်းထန်သော ဆိုင်ကလုန်းမုန်တိုင်း','Very Severe Cyclonic Storm':'အလွန်ပြင်းထန်သော ဆိုင်ကလုန်းမုန်တိုင်း','Extremely Severe Cyclonic Storm':'အလွန်အမင်း ပြင်းထန်သော ဆိုင်ကလုန်းမုန်တိုင်း','Super Cyclonic Storm':'စူပါ ဆိုင်ကလုန်းမုန်တိုင်း'};
function catT(c){return T(c,CAT_MY[c]||c)}
function cyName(x){return x.name?T('Cyclone '+x.name,'ဆိုင်ကလုန်း '+x.name):catT(x.cat)}
function dayWord(i){return T(i<1?'in the next 24 hours':'in '+i+'–'+(i+1)+' days','ရက် '+nm(i<1?1:(i+1))+' အတွင်း')}
function lower1(s){return s.charAt(0).toLowerCase()+s.slice(1)}
// One status for the town: ok (all clear), aw (be aware) or bad (warnings). Green only for all clear, red only for danger.
function status(){
  var town=cn(city),off=official(),al=WX?wxAlerts():[],fi=WX?fireLevel(WX.hourly,nowIdx(WX)):0,warn=[],watch=[];
  off.forEach(function(x){warn.push(x.body||x.title)});
  var tm=function(x){return isMM()&&window.PD_TR?nm(PD_TR(x)):x};al.forEach(function(x){if(x.l>1)warn.push(tm(x.msg));else if(x.l===1)watch.push(isMM()?x.mm+' - '+tm(x.msg):x.en+': '+lower1(x.msg))});
  var cy=cyNear(),ch=cyChance();if(cy)watch.push(T(cyName(cy)+' is '+cy.km+' km from '+cy.near+' (IMD). Follow DMH warnings',cyName(cy)+' သည် '+cn(cy.near)+' မှ ကီလိုမီတာ '+nm(cy.km)+' အကွာတွင် ရှိသည်။ မိုးလေဝသ သတိပေးချက်များကို လိုက်နာပါ'));
  else if(ch&&ch[0]>=2&&ch[1]<3)watch.push(T(CHANCE_EN[ch[0]]+' chance of a storm forming in the Bay of Bengal '+dayWord(ch[1])+' (IMD)','ဘင်္ဂလားပင်လယ်အော်တွင် '+dayWord(ch[1])+' မုန်တိုင်းဖြစ်နိုင်ခြေ '+CHANCE_MY[ch[0]]+' (IMD)'));
  if(fi>=4)warn.push(T('Extreme fire danger. Do not burn anything outdoors.','မီးဘေးအန္တရာယ် အလွန်မြင့်'));else if(fi>=3)watch.push(T('Very high fire danger. Avoid open burning.','မီးဘေးအန္တရာယ် မြင့်'));
  var air=AQ?T('Air: '+aqiWord(AQ.current.us_aqi)+'.','လေထု - '+({Good:'ကောင်း',Moderate:'အသင့်အတင့်'}[aqiWord(AQ.current.us_aqi)]||aqiWord(AQ.current.us_aqi))+'။'):'';
  if(warn.length)return {k:'bad',n:warn.length,off:off,title:T(warn.length+(warn.length===1?' warning for ':' warnings for ')+town,cn(city)+'အတွက် သတိပေးချက် '+nm(warn.length)+' ခု'),text:warn.slice(0,2).map(function(x){return /[.။]$/.test(x)?x:x+'.'}).join(' ')};
  if(watch.length)return {k:'aw',n:0,off:off,title:T('Be aware in '+town,cn(city)+'တွင် သတိထားရန်'),text:watch.slice(0,2).map(function(x){return x.replace(/[.။]\s*$/,'')}).join(isMM()?'။ ':'. ')+(isMM()?'။':'.')};
  return {k:'ok',n:0,off:off,title:T('All clear in '+town,cn(city)+'တွင် သတိပေးချက် မရှိပါ'),text:T('No storm, flood, fire or heat warning.','မုန်တိုင်း၊ ရေကြီး၊ မီး၊ အပူလွန် သတိပေးချက် မရှိပါ။')+(air?' '+air:'')};
}
var CHECK='<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.8"/>';
function statusBox(st,cls){var d=el('div',cls+' '+st.k),t=el('div');
  if(st.k==='ok'){var sv=PX.svg(CHECK);sv.setAttribute('width','22');sv.setAttribute('height','22');sv.setAttribute('fill','none');sv.setAttribute('stroke','currentColor');sv.setAttribute('stroke-width','2.4');sv.setAttribute('stroke-linecap','round');sv.style.color='var(--jade)';d.append(sv)}
  else if(st.k==='bad'&&cls==='p-sum')d.append(img('img/r-cyclone.webp',40,40,''));
  t.append(el('strong',null,st.title),el('span',null,st.text));d.append(t);return d}
function wxSrcLine(){var w=WX.current,o=w._obs;
  if(o)return T(o.name+' · updated '+o.ago,cn(city)+' အနီး မိုးလေဝသစခန်း · '+nm(o.mins)+' မိနစ်က');
  var ws=wxSource.replace(/^Live from Open-Meteo, /,'');if(isMM())ws=ws.replace(/^(?:Saved(?: on this device)?|updated) (?:(\d+)(m|h|d) ago|(\d\d:\d\d))$/i,function(m,n,u,t){return t?nm(t)+' တွင် အသစ်တင်':nm(n)+({m:' မိနစ်က',h:' နာရီက',d:' ရက်က'})[u]+' သိမ်းထား'});return T('Open-Meteo forecast','Open-Meteo ခန့်မှန်းချက်')+(ws?' · '+(isMM()?ws:lower1(ws)):'')}
function drawWx(){
  var b=$('td-wx');
  if(!WX&&ERR.wx){clear(b);b.className='p-wx';b.append(errBox("Weather couldn't load. Tap to try again.",'ရာသီဥတု ဖွင့်မရပါ။ ထပ်စမ်းပါ။',function(){ERR.wx=0;drawWx();loadWx()}));return}
  if(!WX){if(!b.querySelector('.sk')){var o0=b.querySelector('img.p-art');clear(b);b.append(o0||img(wxArt(),420,300,'p-art'),el('div','p-scrim'));var sk=el('div','p-in');sk.append(el('span','sk t3'),el('span','sk p-sktemp'),el('span','sk t2'),el('span','sk t1'));b.append(sk)}return}
  var old=b.querySelector('img.p-art');clear(b);var w=WX.current,k=code(w.weather_code,w.is_day),i=nowIdx(WX),D=WX.daily,st=status();
  b.className='p-wx'+(st.k==='bad'?' bad':'');
  // Keep the art element that is already on screen, so the picture is not painted twice.
  var art=old&&old.getAttribute('src')===wxArt()?old:img(wxArt(),420,300,'p-art');art.fetchPriority='high';b.append(art,el('div','p-scrim'));
  var inn=el('div','p-in'),tl=el('div','p-tline'),tv=el('span','serif p-temp',nm(Math.round(w.temperature_2m))+'°');
  tl.append(tv,img('img/'+(WXIMG[k[0]]||'w-cloudy')+'.webp',46,46));
  var rain=(WX.hourly.precipitation_probability[i]||0),feels=Math.round(w.apparent_temperature),hi=Math.round(D.temperature_2m_max[0]),wind=w._obs&&w._obs.wind!=null?w._obs.wind:Math.round(w.wind_speed_10m);
  var fl=st.k==='bad'?T('Feels '+feels+'° · Rain '+rain+'% · Wind '+wind+' km/h','ခံစားရ '+nm(feels)+'° · မိုး '+nm(rain)+'% · လေ '+nm(wind)+' ကီလိုမီတာ/နာရီ'):T('Feels '+feels+'° · High '+hi+'° · Rain '+rain+'%','ခံစားရ '+nm(feels)+'° · အမြင့်ဆုံး '+nm(hi)+'° · မိုး '+nm(rain)+'%');
  inn.append(el('p','p-lab',T('Weather · ','ရာသီဥတု · ')+cn(city)),tl,el('p','p-cond',T(k[1],k[2])),el('p','p-feels',fl));
  b.append(inn,statusBox(st,'p-status'));
  var ac=el('div','p-acts');
  if(st.k==='bad'){var a1=el('a','p-pri red',T('What to do now','ယခု ဘာလုပ်ရမလဲ'));a1.href='#safety';var a2=el('a','p-sec red',T('Fire 191','မီးသတ် ၁၉၁'));a2.href='tel:191';ac.append(a1,a2)}
  else{var f=el('a','p-pri',T('7-day forecast','၇ ရက် မိုးလေဝသ'));f.href='#weather';ac.append(f);
    if(window.speechSynthesis){var lb=el('button','p-sec'),ls=el('span',null,T('Listen','နားထောင်ရန်'));lb.type='button';lb.append(img('img/u-listen.webp',20,20),ls);lb.onclick=function(){readAloud(ls)};ac.append(lb)}}
  b.append(ac);
  var stale=Date.now()-((store('pd-wx')||{}).at||Date.now())>2*36e5&&!w._obs;
  var at=wxAt();if(at&&Date.now()-at>2*36e5)b.append(staleLine(at,function(){loadWx()}));else b.append(el('p','p-src',wxSrcLine()));
}
// Warning strip under the header and the count on the Safety tab. Only official Myanmar warnings make the strip.
var DMHIMG={Cyclone:'r-cyclone','Strong wind':'r-cyclone','Heavy rainfall':'r-flood','Untimely rainfall':'r-flood',Tsunami:'r-flood'};
function drawStatus(){if(typeof netState==='function')netState();
  var st=status(),s=$('warnstrip'),off=st.off,bd=$('sf-badge');clear(s);s.hidden=!off.length;
  if(off.length){var x=off[0],t=el('span');t.append(el('strong',null,x.title+(off.length>1?T(' (+'+(off.length-1)+' more)',' (+'+nm(off.length-1)+')'):'')),el('small',null,T('DMH official warning · ','မိုးလေဝသ တရားဝင်သတိပေးချက် · ')+since(dmhAge(x)>0?Date.now()-dmhAge(x):Date.now())));
    s.append(img('img/'+(DMHIMG[x.kind]||'r-bell')+'.webp',34,34,''),t,el('b',null,T('Details','အသေးစိတ်')))}
  bd.hidden=!st.n;bd.textContent=nm(st.n);bd.setAttribute('aria-label',T(st.n+' warnings',nm(st.n)+' သတိပေးချက်'));
}
/* Dev only: ?demo=warning fakes one official warning so the warning-day screens can be checked. Nothing is stored. */
var DEMO=/[?&]demo=warning\b/.test(location.search);
function demoDmh(j){if(!DEMO)return j;var t=new Date(Date.now()+6.5*36e5-40*6e4).toISOString().slice(0,16).replace('T',' ');
  j=j||{items:[]};j.items=[{kind:'Cyclone',title:'Cyclone watch · Bay of Bengal',body:'Heavy rain from Thursday night, strong wind on the coast',issued:t,active:true,url:'https://www.moezala.gov.mm/en/cyclone-warning'}].concat(j.items.filter(function(x){return x.kind!=='Cyclone'}));return j}
function demoRisk(j){if(!DEMO||!j)return j;j.regions.Yangon={level:2,why:['Official cyclone warning','Heavy rain forecast, 60 mm in a day']};j.regions.Ayeyarwady={level:2,why:['Flood risk in low-lying towns, from Friday']};j.regions.Bago={level:1,why:['Heavy rain forecast']};j.regions.Mon={level:1,why:['Strong wind on the coast']};['Kachin','Shan'].forEach(function(n){j.regions[n]={level:0,why:[]}});return j}
function demoOut(j){if(!DEMO)return j;j=j||{};j.cyclone={src:'IMD',kind:'advisory',issued:new Date(Date.now()-2*36e5).toISOString(),ok:new Date().toISOString(),system:{title:'Cyclonic Storm Mocha over Southeast Bay of Bengal',cat:'Cyclonic Storm',name:'Mocha',lat:15.2,lon:91.8,km:420,near:'Pathein',bob:true}};return j}
function demoWx(){if(!DEMO||!WX)return;var c=WX.current;c.weather_code=65;c.temperature_2m=26;c.apparent_temperature=28;c.wind_speed_10m=45;c.wind_gusts_10m=80;c._obs=null;WX.hourly.precipitation_probability=WX.hourly.precipitation_probability.map(function(){return 90});WX.daily.precipitation_sum[0]=60}
/* Share today's brief: one 1080×1350 picture (always the dark theme) for Viber and Telegram family groups. */
var BC={bg:'#140D09',card:'#21170F',card2:'#2B1F15',ink:'#F3E9D6',soft:'#C2B293',gold:'#DDB35A',hi:'#F6DE9A',line:'#3A2C1E',jade:'#5CC4AA',red:'#FF9C84',okbg:'#16251F',badbg:'#3A1A14',awbg:'#2E2312'};
var SITE_URL='https://parabaikdaily.com/';
function loadImg(src){return new Promise(function(ok){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=src})}
// Break text into lines that fit. Burmese often has few spaces, so long runs are split by grapheme.
function wrapLines(c,txt,w,max){var parts=[],seg=window.Intl&&Intl.Segmenter?new Intl.Segmenter('my',{granularity:'word'}):null;
  if(seg)Array.from(seg.segment(txt)).forEach(function(x){parts.push(x.segment)});else parts=txt.split(/(\s+)/);
  var lines=[],cur='';parts.forEach(function(p){var t=cur+p;if(c.measureText(t.trim()).width<=w||!cur.trim()){cur=t}else{lines.push(cur.trim());cur=p.trimStart()}});if(cur.trim())lines.push(cur.trim());
  if(lines.length>max){lines=lines.slice(0,max);var l=lines[max-1];while(l&&c.measureText(l+'…').width>w)l=l.slice(0,-1);lines[max-1]=l+'…'}return lines}
function briefData(){var w=WX&&WX.current,k=w?code(w.weather_code,w.is_day):null,st=status(),m=md(TODAY);
  var heads=topMM().slice(0,3);if(heads.length<3&&LIVE)heads=heads.concat(LIVE.items.filter(function(i){return heads.indexOf(i)<0&&secOf(i)}).slice(0,3-heads.length));
  return {date:T(TODAY[2]+' '+MON[TODAY[1]-1].slice(0,3)+' '+TODAY[0],nm(TODAY[2])+' '+MON_MY[TODAY[1]-1]+' '+nm(TODAY[0])),mmdate:mmLine(m),town:cn(city),
    temp:w?nm(Math.round(w.temperature_2m))+'°':'—',cond:k?T(k[1],k[2]):'',hi:WX?T('High '+Math.round(WX.daily.temperature_2m_max[0])+'°','အမြင့်ဆုံး '+nm(Math.round(WX.daily.temperature_2m_max[0]))+'°'):'',
    icon:k?'img/'+(WXIMG[k[0]]||'w-cloudy')+'.webp':null,st:st,heads:heads.map(function(i){return [i.title,i.source]})}}
function drawBrief(){var cv=document.createElement('canvas');cv.width=1080;cv.height=1350;var c=cv.getContext('2d'),d=briefData(),mmode=isMM();
  var body=(mmode?'"Noto Sans Myanmar",':'')+'"Hanken Grotesk","Noto Sans Myanmar",sans-serif',disp='"Cormorant Garamond","Noto Sans Myanmar",serif';
  var fonts=['600 80px "Cormorant Garamond"','700 200px "Cormorant Garamond"','400 40px "Hanken Grotesk"','600 40px "Hanken Grotesk"','400 40px "Noto Sans Myanmar"','600 40px "Noto Sans Myanmar"','700 40px "Noto Sans Myanmar"'];
  return Promise.all(fonts.map(function(f){return document.fonts?document.fonts.load(f,'Aa မြန်မာ').catch(function(){}):0}).concat([loadImg('img/divider-dark.webp'),d.icon?loadImg(d.icon):null])).then(function(r){var div=r[fonts.length],ic=r[fonts.length+1];
    c.fillStyle=BC.bg;c.fillRect(0,0,1080,1350);
    function rr(x,y,w,h,rad,fill,stroke){c.beginPath();c.moveTo(x+rad,y);c.arcTo(x+w,y,x+w,y+h,rad);c.arcTo(x+w,y+h,x,y+h,rad);c.arcTo(x,y+h,x,y,rad);c.arcTo(x,y,x+w,y,rad);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=3;c.stroke()}}
    rr(48,48,984,1254,48,BC.card,BC.line);
    c.textBaseline='alphabetic';c.fillStyle=BC.hi;c.font='600 84px '+disp;c.fillText('Parabaik Daily',100,170);
    c.font='400 36px '+body;c.fillStyle=BC.soft;c.fillText(d.date+' · '+d.town,100,235);
    c.font='400 32px "Noto Sans Myanmar",sans-serif';c.fillStyle=BC.gold;c.fillText(d.mmdate,100,292);
    c.fillStyle=BC.hi;c.font=mmode?'700 128px "Noto Sans Myanmar",sans-serif':'700 180px '+disp;var tb=mmode?470:480;c.fillText(d.temp,96,tb);var tw=c.measureText(d.temp).width;
    if(ic)c.drawImage(ic,120+tw,tb-130,110,110);
    var cx=Math.max(120+tw+140,520);c.fillStyle=BC.ink;c.font='600 48px '+body;var cl=wrapLines(c,d.cond,980-cx,2),clh=mmode?72:60;cl.forEach(function(l,i){c.fillText(l,cx,tb-90+i*clh)});
    c.fillStyle=BC.soft;c.font='400 38px '+body;c.fillText(d.hi,cx,tb-90+cl.length*clh+8);
    var sk=d.st.k,sb=sk==='ok'?BC.okbg:sk==='bad'?BC.badbg:BC.awbg,sc=sk==='ok'?BC.jade:sk==='bad'?BC.red:BC.hi,top=tb+(mmode?80:44);
    c.font='600 44px '+body;var slh=mmode?70:58,sl=wrapLines(c,d.st.title,824,2),sh=sl.length*slh+44;rr(100,top,880,sh,28,sb);c.fillStyle=sc;sl.forEach(function(l,i){c.fillText(l,140,top+slh-4+i*slh)});
    var y=top+sh+64;c.font='600 30px '+body;c.fillStyle=BC.gold;c.fillText(T('TOP NEWS','ထိပ်တန်း သတင်း'),100,y);y+=58;
    d.heads.forEach(function(h,n){var my=/[က-႟]/.test(h[0]),lh=my?60:48;c.font='600 '+(my?36:38)+'px '+(my?'"Noto Sans Myanmar",':'')+'"Hanken Grotesk","Noto Sans Myanmar",sans-serif';
      var room=Math.floor((1160-y-40)/lh)+1;if(room<1||y>1110)return;var ls=wrapLines(c,h[0],810,Math.min(2,room));
      c.fillStyle=BC.hi;c.fillText(nm(n+1)+'.',100,y);c.fillStyle=BC.ink;ls.forEach(function(l,i){c.fillText(l,170,y+i*lh)});y+=(ls.length-1)*lh+(my?60:42);
      c.font='400 28px '+body;c.fillStyle=BC.soft;c.fillText(h[1],170,y);y+=62});
    if(div)c.drawImage(div,100,1180,360,Math.round(360*div.height/div.width));
    c.font='600 36px "Hanken Grotesk",sans-serif';c.fillStyle=BC.gold;c.textAlign='right';c.fillText('parabaikdaily.com',980,1225);c.textAlign='left';
    return cv})}
function openShare(btn){var cvP=drawBrief();
  PX.sheet("Today's brief",'ယနေ့ အကျဉ်းချုပ်',function(b,close){
    var pv=el('img','p-brief');pv.alt=T('Preview of the picture that will be shared','မျှဝေမည့်ပုံ နမူနာ');pv.width=1080;pv.height=1350;b.append(pv);
    var acts=el('div','p-shacts'),msg=el('p','p-src');msg.setAttribute('role','status');
    var name='parabaik-brief-'+iso(TODAY)+'.png',blobP=cvP.then(function(cv){pv.src=cv.toDataURL('image/png');return new Promise(function(ok){cv.toBlob(ok,'image/png')})});
    function save(){blobP.then(function(bl){var a=el('a');a.href=URL.createObjectURL(bl);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},4000);msg.textContent=T('Picture saved. Open Viber or Telegram and send it from your photos.','ပုံ သိမ်းပြီး။ Viber သို့မဟုတ် Telegram ကိုဖွင့်ပြီး ဓာတ်ပုံများထဲမှ ပို့ပါ။')})}
    var sh=el('button','p-pri p-viber',T('Share to Viber or Telegram','Viber / Telegram သို့ ပို့ရန်'));sh.type='button';
    sh.onclick=function(){blobP.then(function(bl){var f=window.File?new File([bl],name,{type:'image/png'}):null,data={files:f?[f]:[],title:T("Today's brief · Parabaik Daily",'ယနေ့ အကျဉ်းချုပ် · Parabaik Daily'),text:SITE_URL};
      if(f&&navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share(data).then(function(){msg.textContent=T('Shared.','ပို့ပြီး။')}).catch(function(e){if(e&&e.name!=='AbortError')save()});save()})};
    var sv=el('button','p-sec',T('Save picture','ပုံ သိမ်းရန်'));sv.type='button';sv.onclick=save;
    var cp=el('button','p-sec',T('Copy link','လင့်ခ် ကူးရန်'));cp.type='button';cp.onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(SITE_URL):Promise.reject()).then(function(){msg.textContent=T('Link copied.','လင့်ခ် ကူးပြီး။')},function(){msg.textContent=SITE_URL})};
    acts.append(sh,sv,cp);b.append(acts,msg);setTimeout(function(){sh.focus()},0);
  },'p-sheet');
}
$('share-open').onclick=function(){openShare(this)};
window.PD_BRIEF=drawBrief;
// Safety tab: summary, regions, live hazards, emergency numbers (static in index.html) and what-to-do guides.
// The old safety view (danger map, fire hotspot map, air and river) stays below as #sf-map.
function ensoLine(){if(!ENSO||!ENSO.weeks||!ENSO.weeks.length)return null;var v=ENSO.weeks[ENSO.weeks.length-1].n34,a=Math.abs(v),
  st=a>=2?T('Very strong','အလွန်ပြင်း'):a>=1.5?T('Strong','ပြင်း'):a>=1?T('Moderate','အသင့်အတင့်'):a>=.5?T('Weak','အားနည်း'):'';
  if(v>=.5)return [T('El Niño · ','အယ်လ်နီညို · ')+(v>0?'+':'')+nm(v.toFixed(1))+'°C',st+T(' · hotter, drier months ahead',' · ပိုပူပြီး ပိုခြောက်သွေ့မည့် လများ')];
  if(v<=-.5)return [T('La Niña · ','လာနီညာ · ')+nm(v.toFixed(1))+'°C',st+T(' · wetter months ahead',' · မိုးပိုများမည့် လများ')];
  return [T('El Niño · neutral','အယ်လ်နီညို · ပုံမှန်'),T('No strong push either way','သိသာသော သက်ရောက်မှု မရှိ')]}
// Danger-level reasons come from scripts/fetch_feeds.py risk() as short English templates; in Burmese mode they are translated.
// "Reported: <headline>" keeps the headline as published.
var WHY=[[/^Very heavy rain forecast, (\d+) mm in a day$/,'တစ်ရက်အတွင်း မိုး $1 မီလီမီတာ အလွန်သည်းထန်နိုင်'],[/^Heavy rain forecast, (\d+) mm in a day$/,'တစ်ရက်အတွင်း မိုး $1 မီလီမီတာ သည်းထန်နိုင်'],
 [/^Damaging wind gusts forecast, (\d+) km\/h$/,'အန္တရာယ်ရှိ လေပြင်း တစ်နာရီ $1 ကီလိုမီတာ ခန့်မှန်း'],[/^Strong wind gusts forecast, (\d+) km\/h$/,'လေပြင်း တစ်နာရီ $1 ကီလိုမီတာ ခန့်မှန်း'],
 [/^Dangerous heat, feels like (\d+)°$/,'အန္တရာယ်ရှိ အပူ၊ ခံစားရ $1°'],[/^High heat, feels like (\d+)°$/,'အပူမြင့်၊ ခံစားရ $1°'],
 [/^Magnitude ([\d.]+) earthquake in the last day$/,'နောက်ဆုံးတစ်ရက်အတွင်း ပြင်းအား $1 ငလျင်'],[/^Reported: /,'သတင်း - '],
 [/^Official (.+) warning$/,function(m,k){return 'တရားဝင် '+({cyclone:'မုန်တိုင်း','strong wind':'လေပြင်း','heavy rainfall':'မိုးသည်း','untimely rainfall':'အချိန်မဲ့မိုး',tsunami:'ဆူနာမီ'}[k]||k)+' သတိပေးချက်'}],
 [/^([\d.]+) mm of rain measured at (.+) in 24 hours$/,'၂၄ နာရီအတွင်း $2 တွင် မိုး $1 မီလီမီတာ တိုင်းတာ'],[/^Thunderstorm reported at (.+) weather station$/,'$1 မိုးလေဝသစခန်းတွင် မိုးကြိုးမုန်တိုင်း'],
 [/^(\d+) fire hotspots seen by satellite$/,'ဂြိုဟ်တုမှ မီးပွင့်ရာ $1 နေရာ တွေ့'],[/^Official cyclone warning$/,'တရားဝင် မုန်တိုင်း သတိပေးချက်'],[/^Flood risk in low-lying towns, from Friday$/,'သောကြာနေ့မှစ၍ နိမ့်ဝှမ်းမြို့များ ရေကြီးနိုင်'],[/^Strong wind on the coast$/,'ကမ်းရိုးတန်းတွင် လေပြင်း'],[/^Heavy rain forecast$/,'မိုးသည်းနိုင်'],[/^Heavy rain forecast, (\d+) mm in a day$/,'တစ်ရက်အတွင်း မိုး $1 မီလီမီတာ သည်းထန်နိုင်']];
function whyT(y){if(!isMM())return y;for(var i=0;i<WHY.length;i++)if(WHY[i][0].test(y)){var r=y.replace(WHY[i][0],WHY[i][1]);return /^သတင်း - /.test(r)?r:nm(r)}return y}
var GUIDE=[[0,'r-quake'],[1,'r-flood'],[3,'r-fire'],[2,'r-cyclone']];
function drawSafety(){
  var st=status(),R=regions(),town=cn(city),sm=$('sf-sum');clear(sm);
  var aw=R?R.filter(function(x){return x.l===1}).length:0,chk=RISK?T(' Checked '+since(RISK.updated)+'.',' '+since(RISK.updated)+' စစ်ဆေးထား။'):'';
  if(st.k==='ok'||st.k==='aw'&&!st.n){var s2={k:st.k==='ok'?'ok':'aw',title:st.k==='ok'?T('No danger warnings for '+town,town+'အတွက် အန္တရာယ် သတိပေးချက် မရှိပါ'):st.title,
    text:(st.k==='aw'?st.text+' ':'')+(aw?T(aw+(aw===1?' region is':' regions are')+' on "be aware".','ဒေသ '+nm(aw)+' ခု သတိထားရန်။'):T('No region is on alert.','သတိပေးထားသော ဒေသ မရှိပါ။'))+chk};sm.append(statusBox(s2,'p-sum'))}
  else sm.append(statusBox(st,'p-sum'));
  var rg=$('sf-reg');clear(rg);rg.className='p-reg';
  if(!R&&ERR.risk)rg.append(errBox("Danger levels couldn't load.",'အန္တရာယ်အဆင့် ဖွင့်မရပါ။',function(){loadRisk()}));
  else if(!R){for(var k=0;k<4;k++)rg.append(el('span','sk t2'))}
  else if(!R.length)rg.append(el('p','p-empty',T('No state or region has a warning right now.','သတိပေးထားသော ပြည်နယ်/တိုင်း မရှိပါ။')));
  else R.forEach(function(x){var d=el('details',x.l>1?'dg':'aw'),su=el('summary',null,regName(x.n)+' · '+(x.l>1?T('Warning','သတိပေးချက်'):T('Be aware','သတိထားရန်')));var ul=el('ul');x.why.forEach(function(y){ul.append(el('li',null,whyT(y)))});if(!x.why.length)ul.append(el('li',null,T('See the danger map below.','အောက်ရှိ မြေပုံကို ကြည့်ပါ။')));d.append(su,ul);rg.append(d)});
  $('sf-mapbtn').onclick=function(){$('sf-map').scrollIntoView({block:'start'})};
  var hz=$('sf-haz');clear(hz);
  st.off.forEach(function(x){if(x.inc)return;hz.append(row('#safety','img/'+(DMHIMG[x.kind]||'r-bell')+'.webp',x.title,T('DMH official warning · ','မိုးလေဝသ တရားဝင် · ')+since(Date.now()-dmhAge(x)),true))});
  var q=lastQuake();
  if(q)hz.append(row('#quakes','img/s-quake.webp',T('Earthquake · M ','ငလျင် · ')+nm(q.mag.toFixed(1)),q.where+' · '+since(q.time)+' · '+srcName(q)));
  else hz.append(ERR.qk&&!QK_T?row('#quakes','img/s-quake.webp',T('Earthquakes','ငလျင်'),T("Couldn't load. Tap to open the earthquake page.",'ဖွင့်မရပါ။ ငလျင်စာမျက်နှာ ဖွင့်ရန် နှိပ်ပါ။')):QK_T?row('#quakes','img/s-quake.webp',T('Earthquakes','ငလျင်'),T('No strong earthquakes in the last 3 days · USGS, EMSC','နောက်ဆုံး ၃ ရက် ပြင်းထန်သော ငလျင် မရှိ')):skRow());
  [tsRow(true),stormRow(true)].forEach(function(r){if(r)hz.append(r)});
  hz.append(!WX&&ERR.wx?errBox("Weather couldn't load.",'ရာသီဥတု ဖွင့်မရပါ။',function(){ERR.wx=0;loadWx()}):WX?row('#weather','img/s-cyclone.webp',T('Weather · 7 days','ရာသီဥတု · ၇ ရက်'),town+' · '+wxSrcLine()):skRow());
  var hot=HS?HS.points.filter(function(p){return p[2]}).length:null,hr=row('#safety','img/s-fire.webp',T('Fire hotspots','မီးပွင့်ရာနေရာများ'),HS?T(hot+' heat detections in Myanmar · NASA FIRMS · '+HS.date,'မြန်မာတွင် '+nm(hot)+' နေရာ · NASA FIRMS · '+nm(HS.date)):T('Satellite map · NASA FIRMS','ဂြိုဟ်တုမြေပုံ · NASA FIRMS'));
  hr.onclick=function(e){e.preventDefault();var h=$('hot-holder')||$('sf-map');h.scrollIntoView({block:'start'})};hz.append(hr);
  if(AQ){var v=AQ.current.us_aqi,ar=row('#safety','img/s-air.webp',T('Air · ','လေထု · ')+aqiWord(v),T('Index '+v+' in '+town+' · Open-Meteo','ညွှန်းကိန်း '+nm(v)+' · Open-Meteo'),v>150);ar.onclick=function(e){e.preventDefault();$('sf-map').scrollIntoView({block:'start'})};hz.append(ar)}
  var en=ensoLine();if(en)hz.append(row('#enso','img/s-elnino.webp',en[0],en[1]+' · NOAA'));
  var g=$('sf-guides');if(!g.firstChild||g.dataset.l!==String(window.PD_LANG)){clear(g);g.dataset.l=String(window.PD_LANG);
    GUIDE.forEach(function(z){var x=DO[z[0]],d=el('details'),su=el('summary'),ol=el('ol');su.append(img('img/'+z[1]+'.webp',32,32,'ic'),el('span',null,isMM()?x[1]:(x[0]==='Storm or cyclone'?'Cyclone':x[0])));x[2].forEach(function(r){var li=el('li',null,isMM()?r[1]:r[0]);if(isMM())li.lang='my';ol.append(li)});d.append(su,ol);g.append(d)})}
  renderSafety();
}
// Life tab: calendar card with the next 3 public holidays, prices table, Learn cards from edition.json.
function nextHolidays(n){var out=[],last='';for(var i=1;i<400&&out.length<n;i++){var d=new Date(Date.UTC(TODAY[0],TODAY[1]-1,TODAY[2]+i)),dt=[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()],x=dayInfo(dt);
  if(x.pub.length&&x.pub[0]!==last){out.push({dt:dt,name:x.pub[0]});last=x.pub[0]}else if(!x.pub.length)last=''}return out}
function shortDate(dt){return T(dt[2]+' '+MON[dt[1]-1].slice(0,3),MON_MY[dt[1]-1]+' '+nm(dt[2]))}
function drawLife(){
  var c=$('lf-cal');clear(c);var m=md(TODAY),w=wd(TODAY),tdi=dayInfo(TODAY),a=el('a','p-calin');a.href='#calendar';
  var tx=el('div'),big=el('p','big',mmLine(m));big.lang='my';
  var extra=tdi.pub.length?(isMM()?hmm(tdi.pub[0]):tdi.pub[0]):tdi.rel.length?(isMM()?hmm(tdi.rel[0]):tdi.rel[0]):'';
  tx.append(big,el('p','p-sub',T(WDN[w],tr(WDN[w])+'နေ့')+' · '+T('Myanmar Era '+m.my,'မြန်မာသက္ကရာဇ် '+mmNum(m.my))+(extra?' · '+extra:'')));
  a.append(img('img/l-calendar.webp',44,44,'ic'),tx);c.append(a);
  var ul=el('ul','p-hol');if(!HOL)ul.setAttribute('aria-busy','true');
  nextHolidays(3).forEach(function(h){var li=el('li');li.append(el('span',null,isMM()?hmm(h.name):h.name),el('b',null,shortDate(h.dt)));ul.append(li)});
  c.append(ul,el('p','p-src',T('Public holidays: ','ရုံးပိတ်ရက်များ - ')+(HOL?T('official list','တရားဝင်စာရင်း'):T('calculated','တွက်ချက်ထား'))));
  var pb=$('lf-prices');clear(pb);var t=el('table','p-ptab'),tb=el('tbody');t.append(tb);
  priceRows().forEach(function(r){var tr2=el('tr'),td=el('td',null,r.label);td.append(el('small',null,r.src));var v=el('td',null,r.v);if(r.v==='—')v.setAttribute('aria-label',T('No price','ဈေးနှုန်း မရှိ'));tr2.append(td,v);tb.append(tr2)});
  if(!PRICES&&!LOCALP)pb.append(el('p','p-src',T('Loading prices','ဈေးနှုန်းများ ဖွင့်နေသည်')));pb.append(t);
  var lb=$('lf-learn');clear(lb);
  if(E&&E.words&&E.words.length){var v=E.words[0],wc=el('a','p-card');wc.href='#learn';var lab=el('p','p-lab');lab.append(img('img/l-word.webp',24,24,'ic'),el('span',null,T('Word of the day','ယနေ့ စကားလုံး')));
    var hw=el('p','p-word');hw.append(el('strong',null,v.term),' ',el('span','mm',v.mm));hw.lastChild.lang='my';wc.append(lab,hw,el('p','p-mean',v.meaning));lb.append(wc)}
  if(E&&E.history){var hc=el('a','p-card');hc.href='#learn';var hl=el('p','p-lab');hl.append(img('img/l-history.webp',24,24,'ic'),el('span',null,T(E.history.label,E.history.label==='On this day'?'ဒီနေ့ သမိုင်းတွင်':'ဤလ သမိုင်းတွင်')));hc.append(hl,el('p','p-mean',E.history.title+'. '+E.history.body),el('p','p-src',T('Source: ','ရင်းမြစ် - ')+E.history.source.name));lb.append(hc)}
  if(!E)lb.append(ERR.ed?errBox("Today's learning cards couldn't load.",'ယနေ့ လေ့လာစရာ ဖွင့်မရပါ။',function(){location.reload()}):el('span','sk t3'),ERR.ed?'':el('span','sk t2'));
  lb.append(row('#learn','img/l-birthday.webp',T('Your Burmese birthday','သင့် မြန်မာ မွေးနေ့'),T('Find your birth weekday and planet','မွေးနေ့ နံနှင့် ဂြိုဟ် ရှာရန်')));
}
// Alerts tab: three steps on top of the existing push code (pushSub, enablePush, disablePush, savePrefs, testPush).
// Same localStorage keys (pd-push, pd-prefs) and the same Worker endpoints as before.
var ALT_OTHER=false;
function drawAlerts(){
  var b=$('al-box');clear(b);var p=getPrefs(),st=pushState(),cities=p.cities||[],one=cities.length===1?cities[0]:null;
  var msg=el('p','p-src');msg.setAttribute('role','status');
  function save(np){if(pushState()!=='on'){store('pd-prefs',np);msg.textContent=T('Saved on this phone. Turn on alerts to start getting them.','ဤဖုန်းတွင် သိမ်းပြီး။ သတိပေးချက် ဖွင့်ပါ။');return}
    msg.textContent=T('Saving','သိမ်းနေသည်');savePrefs(np).then(function(){msg.textContent=T('Saved.','သိမ်းပြီး။')}).catch(function(e){msg.textContent=e.message})}
  if(st==='on'){var on=el('div','p-sum ok'),t=el('div');t.append(el('strong',null,T('Alerts are on for this phone','ဤဖုန်းတွင် သတိပေးချက် ဖွင့်ထားသည်')),el('span',null,T('Changes below save straight away.','ပြောင်းလဲမှုများ ချက်ချင်း သိမ်းသည်။')));on.append(t);b.append(on)}
  var steps=el('div','p-steps');
  // 1 · town
  var s1=el('section','p-step'),tw=el('div','p-towns');s1.append(el('h3',null,T('Your town','သင့်မြို့')));
  var main=['Yangon','Mandalay','Naypyitaw','Mawlamyine'],picked=one||(cities.length?'__many':'');
  function tbtn(v,lab){var x=el('button',null,lab);x.type='button';x.setAttribute('aria-pressed',String(v===picked||(v===''&&!cities.length)));x.onclick=function(){var np=getPrefs();np.cities=v?[v]:[];ALT_OTHER=false;save(np);drawAlerts()};return x}
  main.forEach(function(c){tw.append(tbtn(c,cn(c)))});tw.append(tbtn('',T('All of Myanmar','မြန်မာတစ်နိုင်ငံလုံး')));
  var oth=el('button',null,one&&main.indexOf(one)<0?cn(one)+' ▾':T('Other town…','အခြားမြို့…'));oth.type='button';oth.setAttribute('aria-pressed',String(!!one&&main.indexOf(one)<0));oth.setAttribute('aria-expanded',String(ALT_OTHER));oth.onclick=function(){ALT_OTHER=!ALT_OTHER;drawAlerts()};tw.append(oth);s1.append(tw);
  if(ALT_OTHER){var lb=el('label','p-sel'),sel=el('select');lb.append(el('span',null,T('Choose a town','မြို့ ရွေးပါ')),sel);sel.append(el('option',null,'—'));prefCities().forEach(function(c){var o=el('option',null,cn(c));o.value=c;if(c===one)o.selected=true;sel.append(o)});sel.onchange=function(){if(!sel.value||sel.value==='—')return;var np=getPrefs();np.cities=[sel.value];ALT_OTHER=false;save(np);drawAlerts()};s1.append(lb)}
  s1.append(el('p','p-src',T('Weather alerts are for this town. Earthquakes and official warnings cover all of Myanmar.','ရာသီဥတု သတိပေးချက်များမှာ ဤမြို့အတွက်သာ။ ငလျင်နှင့် တရားဝင် သတိပေးချက်များမှာ တစ်နိုင်ငံလုံး။')));steps.append(s1);
  // 2 · what
  var s2=el('section','p-step');s2.append(el('h3',null,T('What to alert you about','ဘာအကြောင်း သတိပေးမလဲ')));
  function sw(name,title,sub,checked,fn){var l=el('label','p-tg'),c=el('input'),tx=el('span');c.type='checkbox';c.name=name;c.checked=checked;tx.append(title,el('small',null,sub));l.append(tx,c,el('span','p-sw'));c.onchange=function(){var np=getPrefs();fn(np,c.checked);save(np)};return l}
  s2.append(sw('quakes',T('Earthquakes','ငလျင်'),T('In or near Myanmar, magnitude 4 and above','မြန်မာနှင့် အနီး၊ ပြင်းအား ၄ နှင့်အထက်'),p.quakes!==false,function(np,v){np.quakes=v}),
    sw('minMag',T('Strong earthquakes only','ပြင်းထန်သော ငလျင်သာ'),T('Magnitude 5 and above','ပြင်းအား ၅ နှင့်အထက်'),p.minMag===5,function(np,v){np.minMag=v?5:4}),
    sw('official',T('Storms and floods','မုန်တိုင်းနှင့် ရေကြီး'),T('Official warnings from Myanmar\'s weather department','မိုးလေဝသဌာန၏ တရားဝင် သတိပေးချက်'),p.official!==false,function(np,v){np.official=v}),
    sw('weather',T('Weather in your town','သင့်မြို့ ရာသီဥတု'),T('Heavy rain, strong wind and extreme heat','မိုးသည်း၊ လေပြင်း၊ အပူလွန်'),p.weather!==false,function(np,v){np.weather=v}),
    sw('news',T('Breaking news','သတင်းထူး'),T('Major stories only, at most a few a day','အရေးကြီးသတင်းသာ၊ တစ်နေ့ အနည်းငယ်'),p.news!==false,function(np,v){np.news=v}));
  steps.append(s2);
  // 3 · quiet
  var s3=el('section','p-step');s3.append(el('h3',null,T('Quiet at night','ညဘက် တိတ်ဆိတ်')),sw('quiet',T('10 pm to 6 am','ည ၁၀ နာရီ မှ မနက် ၆ နာရီ'),T('Official warnings and earthquakes of 5 and above still come through','တရားဝင် သတိပေးချက်နှင့် ပြင်းအား ၅ အထက် ငလျင်များ ဆက်ရောက်မည်'),!!p.quiet,function(np,v){np.quiet=v}));steps.append(s3);
  b.append(steps);
  var act=el('div','p-alact');
  if(st==='off'){var en=el('button','p-pri',T('Turn on alerts','သတိပေးချက် ဖွင့်ရန်'));en.type='button';en.onclick=function(){en.disabled=true;msg.textContent=T('Asking your browser','ဘရောက်ဇာကို မေးနေသည်');enablePush().then(function(){return savePrefs(getPrefs())}).then(function(){drawAlerts();PX.toast(T('Alerts are on.','သတိပေးချက် ဖွင့်ပြီး'))}).catch(function(e){msg.textContent=e.message;en.disabled=false})};act.append(en)}
  else if(st==='on'){var te=el('button','p-sec',T('Send a test alert','စမ်းသပ် သတိပေးချက် ပို့ရန်')),of=el('button','p-sec',T('Turn off','ပိတ်ရန်'));te.type=of.type='button';
    te.onclick=function(){te.disabled=true;msg.textContent=T('Sending','ပို့နေသည်');testPush().then(function(){msg.textContent=T('Sent. It should arrive in a few seconds.','ပို့ပြီး။ စက္ကန့်အနည်းငယ်အတွင်း ရောက်မည်။')}).catch(function(e){msg.textContent=e.message}).then(function(){te.disabled=false})};
    of.onclick=function(){of.disabled=true;disablePush().then(function(){drawAlerts();PX.toast(T('Alerts are off.','သတိပေးချက် ပိတ်ပြီး'))}).catch(function(){msg.textContent=T('Could not turn off. Try again.','ပိတ်၍ မရပါ။ ထပ်စမ်းပါ။');of.disabled=false})};act.append(te,of)}
  else{var nt=el('div','p-sum aw'),tt=el('div');tt.append(el('strong',null,{blocked:T('Alerts are blocked','သတိပေးချက် ပိတ်ဆို့ထားသည်'),install:T('Add to Home Screen first','ပင်မစာမျက်နှာသို့ အရင်ထည့်ပါ'),unsupported:T('This browser cannot get alerts','ဤဘရောက်ဇာ မရနိုင်ပါ')}[st]),
      el('span',null,{blocked:T('Allow notifications for this site in your browser or phone settings, then come back.','ဆက်တင်တွင် ဤဆိုက်အတွက် အသိပေးချက် ခွင့်ပြုပါ။'),install:T('On iPhone and iPad: tap Share, then "Add to Home Screen", and open Parabaik from there.','iPhone/iPad တွင် Share ကိုနှိပ်ပြီး "Add to Home Screen" ကို ရွေးပါ။'),unsupported:T('Try Chrome, Edge, Firefox or Safari on a recent phone.','Chrome, Edge, Firefox သို့မဟုတ် Safari ကို သုံးပါ။')}[st]));nt.append(tt);act.append(nt)}
  act.append(msg);b.append(act);
  if(st!=='install')b.append(el('p','p-ios',T('On iPhone: tap Share, then "Add to Home Screen" first. Alerts work from the home-screen icon.','iPhone တွင် Share ကိုနှိပ်ပြီး "Add to Home Screen" ကို အရင်ရွေးပါ။ ပင်မမျက်နှာပြင် အိုင်ကွန်မှ သတိပေးချက် ရနိုင်သည်။')));
}
function checkVersion(){get('data/version.json').then(function(j){var cur=document.documentElement.dataset.v;if(j.v&&cur!=='__V__'&&j.v!==cur&&store('pd-tried')!==j.v){store('pd-tried',j.v);location.reload()}}).catch(function(){})}
function pullMarkets(){return get('data/markets.json').then(function(j){MK=j;if(view==='news'&&key==='stocks')renderNews()}).catch(function(){})}
function get(p){return fetch(p+'?t='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function pullLive(){return get('data/live.json').then(function(j){LIVE=j;ERR.live=0;renderHome();if(view==='news'&&E)renderNews();else renderLive();renderWeatherNews();renderEnsoNews();renderBreaking()}).catch(function(){if(!LIVE){ERR.live=1;renderHome();if(view==='news')renderNews();clear(liveBox);liveBox.append(el('p','empty','The live feed could not load. It will try again in a few minutes.'))}})}

/* ---------- Town, search, settings, saved stories, about ---------- */
var ZG=false;
function setTown(t){
  if(!CITIES.some(function(c){return c[0]===t[0]})){CITIES.push([t[0],t[1],t[2],'']);store('pd-town',[t[0],t[1],t[2]])}
  city=t[0];store('pd-city',city);WX=null;loadWx();loadObs();loadAir();loadRiver();renderDateline();renderHome();
  PX.toast(T('Your town is now '+cn(city)+'.','သင့်မြို့ကို '+cn(city)+' အဖြစ် သတ်မှတ်ပြီး'));
}
function allTowns(){var seen={},out=[],first=['Yangon','Naypyitaw','Mandalay'];CITIES.slice().sort(function(x,y){return (first.indexOf(x[0])<0?9:first.indexOf(x[0]))-(first.indexOf(y[0])<0?9:first.indexOf(y[0]))}).forEach(function(c){seen[c[0]]=1;out.push([c[0],c[1],c[2],c[3]||''])});(window.MM_TOWNS||[]).forEach(function(t){if(!seen[t[0]]){seen[t[0]]=1;out.push([t[0],t[1],t[2],t[3]||''])}});return out}
function openTown(){
  PX.sheet('Your town','သင့်မြို့',function(b,close){
    var inp=el('input','field');inp.type='search';inp.placeholder=T('Type a town name','မြို့အမည် ရိုက်ပါ');inp.setAttribute('aria-label',T('Find your town','မြို့ရှာရန်'));inp.autocomplete='off';
    var near=el('button','btn','Use my location');near.type='button';var ul=el('ul','pick-l'),all=allTowns();
    function draw(){clear(ul);var q=inp.value.trim().toLowerCase(),rows=all.filter(function(t){return !q||t[0].toLowerCase().indexOf(q)>=0||(t[3]||'').indexOf(inp.value.trim())>=0}).slice(0,q?40:14);
      rows.forEach(function(t){var li=el('li'),x=el('button');x.type='button';x.append(el('b',null,cn(t[0])));if(t[3])x.append(el('small',/[က-႟]/.test(t[3])?'mm':null,t[3]));if(t[0]===city)x.setAttribute('aria-current','true');x.onclick=function(){setTown(t);close()};li.append(x);ul.append(li)});
      if(!rows.length)ul.append(el('li','small-note',T('No town with that name. Try the nearest larger town.','ထိုအမည်ဖြင့် မြို့မတွေ့ပါ။')))}
    near.onclick=function(){if(!navigator.geolocation){near.textContent='Location is not available';return}near.textContent='Finding you';navigator.geolocation.getCurrentPosition(function(p){var best=null,bd=1e9;all.forEach(function(t){var d=km(p.coords.latitude,p.coords.longitude,t[1],t[2]);if(d<bd){bd=d;best=t}});if(best&&bd<150){setTown(best);close()}else near.textContent='No Myanmar town is near you'},function(){near.textContent='Location was blocked'},{timeout:10000})};
    b.append(el('p','sheet-sub',T('Weather, warnings and the daily summary will follow this town.','ရာသီဥတုနှင့် သတိပေးချက်များကို ဤမြို့အတွက် ပြပါမည်။')),inp,near,ul);inp.oninput=draw;draw();
  },'narrow');
}
function openSearch(q0){
  PX.sheet('Search','ရှာဖွေရန်',function(b,close){
    var inp=el('input','field search-in'),out=el('div','search-out');inp.type='search';inp.placeholder=T('News, a town, an earthquake, a holiday','သတင်း၊ မြို့၊ ငလျင်၊ ရုံးပိတ်ရက်');inp.setAttribute('aria-label',T('Search','ရှာဖွေရန်'));inp.autocomplete='off';inp.value=q0||'';out.setAttribute('aria-live','polite');b.append(inp,out);
    function row(main,sub,href,fn,ext){var li=el('li'),a=el('a');a.href=href||'#';if(ext){a.target='_blank';a.rel='noopener'}a.append(el('b',null,main));if(sub)a.append(el('small',null,sub));a.onclick=function(e){if(fn){e.preventDefault();fn()}close()};li.append(a);return li}
    function run(){
      var raw=inp.value.trim(),q=raw.toLowerCase(),n=0;clear(out);
      if(q.length<2){out.append(el('p','small-note',T('Type two or more letters. Try a town like Lashio, a topic like fuel, or a holiday like Thingyan.','စာလုံးနှစ်လုံးနှင့်အထက် ရိုက်ပါ။')));return}
      function has(t){return (t||'').toLowerCase().indexOf(q)>=0}
      function group(title,my,rows){if(!rows.length)return;n+=rows.length;var h=el('h3','sec',title);h.append(mm('span',my));var ul=el('ul','search-l');rows.forEach(function(r){ul.append(r)});out.append(h,ul)}
      var pages=[];GROUPS.forEach(function(g){g[3].forEach(function(x){if(has(x[1])||x[2].indexOf(raw)>=0)pages.push(row(x[1],g[1],'#'+x[0]))})});
      [['reminders','Phone alerts and reminders','alert notification reminder'],['saved','Saved stories','saved bookmark'],['about','About and sources','about source contact'],['privacy','Privacy','privacy data']].forEach(function(x){if(has(x[1])||has(x[2]))pages.push(row(x[1],'Page','#'+x[0]))});
      group('Pages','စာမျက်နှာ',pages);
      group('Towns','မြို့များ',allTowns().filter(function(t){return has(t[0])||(t[3]||'').indexOf(raw)>=0}).slice(0,6).map(function(t){return row('Weather in '+cn(t[0]),t[3]&&!/[က-႟]/.test(t[3])?t[3]:'Set as your town','#weather',function(){setTown(t);location.hash='#weather'})}));
      group('News','သတင်း',(LIVE?LIVE.items:[]).filter(function(i){return has(i.title)||has(i.source)}).slice(0,8).map(function(i){return row(i.title,i.source+' · '+ago(i.published)+(ago(i.published)==='now'?'':' ago'),safe(i.url),null,true)}));
      group('Earthquakes','ငလျင်',QK.filter(function(k){return has(k.where)}).slice(0,5).map(function(k){return row('M '+k.mag.toFixed(1)+' · '+k.where,qAgo(k.time),'#quakes')}));
      var hol=[];if(HOL)Object.keys(HOL.years).forEach(function(y){HOL.years[y].days.forEach(function(x){if(has(x[1])&&x[0]>=iso(TODAY))hol.push(x)})});
      group('Holidays','ရုံးပိတ်ရက်',hol.slice(0,6).map(function(x){var dt=x[0].split('-').map(Number);return row(x[1],dt[2]+' '+MON[dt[1]-1]+' '+dt[0],'#calendar',function(){pick=dt;calView=[dt[0],dt[1]];renderDay();location.hash='#calendar'})}));
      if(!n)out.append(PX.empty('search','Nothing found. Try a town name or a shorter word.','ရှာမတွေ့ပါ။ မြို့အမည် သို့မဟုတ် စကားလုံးတိုတို ရိုက်ကြည့်ပါ။'));
    }
    inp.oninput=run;run();setTimeout(function(){inp.focus()},60);
  },'search');
}
function openSettings(help){
  PX.sheet('Settings','ဆက်တင်',function(b,close){
    function row(en,my,ctl,sub){var r=el('div','set-row'),t=el('div','set-t');t.append(el('b',null,T(en,my)));if(sub)t.append(el('small',null,sub));r.append(t,ctl);b.append(r);return r}
    function btn(label,fn){var x=el('button','btn',label);x.type='button';x.onclick=fn;return x}
    row('Your town','သင့်မြို့',btn(cn(city),function(){close();openTown()}),T('Used for weather, warnings and the daily summary','ရာသီဥတုနှင့် သတိပေးချက်များအတွက်'));
    row('Language','ဘာသာစကား',btn(window.PD_LANG==='mm'?'English':'မြန်မာ',function(){window.setLang(window.PD_LANG==='mm'?'en':'mm')}));
    var sz2=el('div','set-ctl');sz2.append(btn('A−',function(){sz=size(sz-1);redraw()}),btn('A+',function(){sz=size(sz+1);redraw()}));row('Text size','စာလုံးအရွယ်',sz2);
    var th=btn('',function(){window.PD_THEME(th);lab()});function lab(){th.textContent=document.documentElement.dataset.theme==='dark'?T('Switch to light','အလင်းသို့ပြောင်း'):T('Switch to dark','အမှောင်သို့ပြောင်း')}lab();row('Light or dark','အလင်း သို့မဟုတ် အမှောင်',th);
    var lw=el('label','switch'),lc=el('input');lc.type='checkbox';lc.checked=PX.lite();lc.setAttribute('aria-label',T('Low-data mode','ဒေတာချွေတာမုဒ်'));lw.append(lc,el('i'));
    lc.onchange=function(){LITE=PX.lite(lc.checked);MAPOK=!LITE||!!window.L;PX.toast(LITE?T('Low-data mode is on. Photos are smaller and maps wait until you ask.','ဒေတာချွေတာမုဒ် ဖွင့်ထားသည်'):T('Low-data mode is off.','ဒေတာချွေတာမုဒ် ပိတ်ထားသည်'));show()};
    row('Low-data mode','ဒေတာချွေတာမုဒ်',lw,T('Smaller photos, and maps load only when you tap. Good for slow or costly mobile data.','ဓာတ်ပုံအသေးနှင့် မြေပုံကို နှိပ်မှသာ ဖွင့်မည်'));
    var links=el('div','set-links');[['#saved','Saved stories','သိမ်းထားသောသတင်း'],['#reminders','Phone alerts','ဖုန်းသတိပေးချက်'],['#about','About and sources','အကြောင်းနှင့် သတင်းရင်းမြစ်'],['#privacy','Privacy','ကိုယ်ရေးအချက်အလက်']].forEach(function(x){var a=el('a','btn',T(x[1],x[2]));a.href=x[0];a.onclick=close;links.append(a)});b.append(links);
    var zd=el('details','enso-more');zd.open=!!help;zd.append(el('summary',null,T('Burmese text looks broken?','မြန်မာစာ မမှန်မကန် ပေါ်နေပါသလား')),el('p',null,'This site writes Burmese in Unicode, the standard used by Myanmar government sites and most phones made after 2019. Some older phones still use the Zawgyi font, which shows Unicode text with letters out of order.'),el('p',null,'To fix it, open your phone settings, look for Font or Display, and choose a Unicode font such as Pyidaungsu, Noto Sans Myanmar or Myanmar3. On Samsung phones this is under Settings, Display, Font size and style. Then reload this page.'),mm('p','ဤဝဘ်ဆိုက်သည် ယူနီကုဒ်ဖြင့် ရေးထားပါသည်။ ဇော်ဂျီဖောင့်သုံးထားသော ဖုန်းဟောင်းများတွင် စာလုံးများ မမှန်မကန် ပေါ်နိုင်ပါသည်။ ဖုန်း ဆက်တင်တွင် ပြည်ထောင်စု (Pyidaungsu) ကဲ့သို့သော ယူနီကုဒ်ဖောင့်ကို ရွေးပြီး ဤစာမျက်နှာကို ပြန်ဖွင့်ပါ။'));b.append(zd);
    var gv=el('div','set-give');gv.append(el('b',null,T('Support Parabaik Daily','ပုရပိုက်ကို ပံ့ပိုးရန်')),el('span',null,'KBZPay (KPay) 09944939666'),btn(T('Copy number','နံပါတ်ကူး'),function(){PX.copy('09944939666',T('KPay number copied','နံပါတ်ကူးပြီး'))}),btn(T("I've sent a donation",'လှူဒါန်းပြီးပါပြီ'),function(){close();PX.donated()}));b.append(gv);
  });
}
each('.search-open',function(b){b.onclick=function(){openSearch()}});each('.set-open',function(b){b.onclick=function(){openSettings()}});
document.addEventListener('keydown',function(e){if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||'')&&!document.querySelector('dialog[open]')){e.preventDefault();openSearch()}});
function pageShare(title,slug){return PX.shareBtn({title:title,url:'https://parabaikdaily.com/'+slug})}
function renderSaved(){
  var b=$('saved-box');if(!b)return;clear(b);var h=el('h2','q-title','Saved stories');h.append(mm('span','သိမ်းထားသောသတင်း'));b.append(h);
  var l=PX.savedList();if(!l.length){b.append(PX.empty('saved','Nothing saved yet. Tap the three dots on any story, then Save for later.','သိမ်းထားသော သတင်းမရှိသေးပါ။ သတင်းပေါ်ရှိ အစက်သုံးစက်ကို နှိပ်ပြီး သိမ်းနိုင်ပါသည်။'));return}
  b.append(el('p','small-note',T('Saved on this device only. The link opens the story on the outlet\'s own site.','ဤစက်ပေါ်တွင်သာ သိမ်းထားပါသည်။')),feedList(l));
}
document.addEventListener('pd-saved',function(){if(view==='news'&&NCHIP==='saved')renderNews()});
var SOURCES=[['Weather','ရာသီဥတု','Open-Meteo forecast for every town. Live readings from 57 Myanmar weather stations (Department of Meteorology and Hydrology, through Ogimet) and from airports. Official warnings from the Department of Meteorology and Hydrology. Satellite rain from NASA GPM. Storm alerts from GDACS.'],
 ['Earthquakes','ငလျင်','USGS, EMSC, GEOFON and the China Earthquake Networks Center (CENC, through Wolfx), checked every minute. India\'s National Center for Seismology and Myanmar\'s Department of Meteorology and Hydrology, checked every 15 minutes. All are merged, so one earthquake is shown once with every source that reported it.'],
 ['News','သတင်း','BBC, BBC News မြန်မာ, Reuters and AP through Google News, The Irrawaddy and ဧရာဝတီ, Myanmar Now, DVB, Frontier Myanmar and Eleven Media through Google News, BNI, Shan News, Global New Light of Myanmar, Al Jazeera, The Guardian, NPR, DW, France 24, CNA, The Diplomat, CNBC, MarketWatch, Investing.com, Politico, The Hill, TechCrunch, The Verge, Wired, Ars Technica, Engadget, MIT Technology Review, BBC Sport, Sky Sports and CBS Sports.'],
 ['Storms and tsunami','မုန်တိုင်းနှင့် ဆူနာမီ','Bay of Bengal storm outlooks and cyclone advisories from India\'s cyclone centre (IMD RSMC New Delhi, the official centre for the region). Tsunami checks from India\'s tsunami centre (INCOIS, the Indian Ocean provider for Myanmar), including the threat level Myanmar\'s Department of Meteorology and Hydrology declares for its coast. Checked every 15 minutes.'],
 ['Prices','ဈေးနှုန်း','Central Bank of Myanmar reference rates, world gold and Brent oil prices, and Yangon market and fuel prices entered by hand each week.'],
 ['Fire and danger map','မီးနှင့် အန္တရာယ်မြေပုံ','NASA FIRMS heat detections. The danger map combines the forecast, earthquakes, official warnings, fire hotspots and disaster reports in the news.'],
 ['El Niño','အယ်လ်နီညို','NOAA weekly sea temperature readings.'],
 ['Calendar','ပြက္ခဒိန်','Burmese calendar calculations by Yan Naing Aye (MIT licence), with public holidays added by hand.']];
function renderAbout(){
  var b=$('about-box');if(!b||b.firstChild)return;var h=el('h2','q-title','About and sources');h.append(mm('span','အကြောင်းနှင့် သတင်းရင်းမြစ်'));b.append(h);
  [['What this is','Parabaik Daily puts Myanmar news, weather, earthquakes, warnings, prices and the Burmese calendar on one page, in English and Burmese. It is free, has no adverts and needs no account.'],
   ['How it stays current','News, weather stations, prices and the danger map are checked about every 15 minutes. Earthquakes are checked every minute. The page tells you when each part was last updated, and says so plainly when it is showing a saved copy.'],
   ['How news is chosen','Headlines come from the outlets listed below. When several outlets report the same story it is shown once, the count of outlets is shown, and the most trusted source is linked. Every headline opens on the outlet\'s own site. Parabaik Daily does not write or change the stories.'],
   ['Limits you should know','Alerts here are estimates from public data, not official warnings. Earthquake reports arrive minutes after the shaking, and cannot warn in advance. In an emergency follow the Department of Meteorology and Hydrology, the Fire Services Department and local authorities.']].forEach(function(r){var d=el('div','about-p');d.append(el('h3','sec',r[0]),el('p',null,r[1]));b.append(d)});
  var sh=el('h3','sec','Sources');b.append(sh);var dl=el('div','src-grid');SOURCES.forEach(function(x){var c=el('div','card'),t=el('div','card-t',x[0]);t.append(mm('span',x[1]));c.append(t,el('p',null,x[2]));dl.append(c)});b.append(dl);
  var mk=el('div','about-p');mk.append(el('h3','sec','Who makes it'),el('p',null,'Parabaik Daily is made in Yangon and crafted by ZeonaX. To support the running costs, use the Donate button. Map images are from NASA and EOX Sentinel-2 cloudless. Fonts are Hanken Grotesk, Cormorant Garamond and Noto Sans Myanmar, used under the SIL Open Font License.'));b.append(mk);
}
/* What to do in an emergency. Kept inside the page so it works with no signal. */
var DO=[['Earthquake','ငလျင်လှုပ်လျှင်',[['Drop, take cover under a strong table and hold on.','ဝပ်ပါ၊ ခိုင်ခံ့သော စားပွဲအောက်တွင် ခိုပါ၊ မြဲမြဲကိုင်ထားပါ။'],['Stay away from windows, shelves and anything that can fall.','ပြတင်းပေါက်နှင့် ပြုတ်ကျနိုင်သော ပစ္စည်းများမှ ဝေးဝေးနေပါ။'],['Do not use lifts. Go outside only after the shaking stops.','ဓာတ်လှေကား မသုံးပါနှင့်။ တုန်ခါမှုရပ်မှ အပြင်ထွက်ပါ။'],['Outside, move to open ground away from buildings and power lines.','အပြင်တွင် အဆောက်အအုံနှင့် ဓာတ်ကြိုးများမှ ဝေးသော ကွင်းပြင်သို့ သွားပါ။'],['Expect aftershocks.','နောက်ဆက်တွဲငလျင်များ လှုပ်နိုင်သည်ကို သတိပြုပါ။']]],
 ['Flood','ရေကြီးလျှင်',[['Move to higher ground early. Do not wait for the water to rise.','မြင့်ရာအရပ်သို့ စောစောရွှေ့ပါ။ ရေတက်လာသည်အထိ မစောင့်ပါနှင့်။'],['Do not walk or drive through moving water.','စီးနေသောရေထဲ လမ်းမလျှောက်ပါနှင့်၊ ကားမမောင်းပါနှင့်။'],['Switch off the main power if water is coming into the house.','အိမ်ထဲရေဝင်လျှင် မီးမိန်းခလုတ်ကို ပိတ်ပါ။'],['Keep drinking water, medicine, a torch and a charged phone ready.','သောက်ရေ၊ ဆေးဝါး၊ ဓာတ်မီးနှင့် အားသွင်းထားသောဖုန်း အသင့်ထားပါ။']]],
 ['Storm or cyclone','မုန်တိုင်းကျလျှင်',[['Stay indoors and away from windows.','အိမ်တွင်းနေပါ၊ ပြတင်းပေါက်များမှ ဝေးဝေးနေပါ။'],['In a thunderstorm, stay off open ground and away from tall trees.','မိုးကြိုးပစ်ချိန်တွင် ကွင်းပြင်နှင့် သစ်ပင်မြင့်များအောက် မနေပါနှင့်။'],['On the coast, follow evacuation orders early.','ကမ်းရိုးတန်းတွင် ရွှေ့ပြောင်းရန် ညွှန်ကြားချက်ကို စောစောလိုက်နာပါ။'],['Tie down loose things or bring them inside.','လွင့်နိုင်သောပစ္စည်းများကို ချည်ထားပါ သို့မဟုတ် အိမ်ထဲသွင်းပါ။']]],
 ['Fire','မီးလောင်လျှင်',[['Get out first, then call 191.','အရင်ထွက်ပါ၊ ပြီးမှ ၁၉၁ ကို ခေါ်ပါ။'],['Stay low under the smoke.','မီးခိုးအောက်တွင် ကိုယ်ကိုနှိမ့်၍ သွားပါ။'],['Do not go back inside for belongings.','ပစ္စည်းယူရန် ပြန်မဝင်ပါနှင့်။'],['If your clothes catch fire: stop, drop and roll.','အဝတ်မီးစွဲလျှင် ရပ်ပါ၊ လှဲပါ၊ လှိမ့်ပါ။']]]];
function emergencySteps(){var w=el('div','do-grid');DO.forEach(function(x,n){var d=el('details','do-card'),sm=el('summary');sm.append(el('b',null,x[0]),mm('span',x[1]));var ol=el('ol');x[2].forEach(function(r){var li=el('li');if(window.PD_LANG==='mm')li.append(el('span','mm-only',r[1]));else li.append(el('span',null,r[0]),mm('span',r[1]));ol.append(li)});d.append(sm,ol);d.open=n===0;w.append(d)});return w}
// Earthquakes in Myanmar counted by week, so it is easy to see whether activity is rising.
function quakeWeeks(){var rows=[],now=Date.now(),lab=['This week','1 week ago','2 weeks ago','3 weeks ago'];for(var i=3;i>=0;i--){var a=now-(i+1)*6048e5,z=now-i*6048e5,l=QK.filter(function(q){return q.mm&&q.time>a&&q.time<=z});rows.push([lab[i],l.length,l.some(function(q){return q.mag>=5})?'hot':''])}return rows}


pullQuakes(true);setInterval(pullQuakes,6e4);get('data/hotspots.json').then(function(j){HS=j;if(view==='safety')renderSafety()}).catch(function(){});loadAir();loadRiver();loadDmh();loadOutlook();setInterval(loadOutlook,9e5);loadRisk();loadStations();setInterval(loadStations,9e5);setInterval(loadRisk,9e5);setInterval(loadAir,18e5);setInterval(loadDmh,6e5);
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(function(){});
function netState(){var o=$('offline');o.hidden=navigator.onLine;if(!navigator.onLine)o.textContent=LIVE?T("You're offline. Showing news from "+mmClock(Date.parse(LIVE.updated))+'.','အင်တာနက် မရှိပါ။ '+mmClock(Date.parse(LIVE.updated))+' က သတင်းများကို ပြထားသည်။'):T("You're offline. Showing what was saved on this phone.",'အင်တာနက် မရှိပါ။ ဤဖုန်းတွင် သိမ်းထားသည်ကို ပြထားသည်။')}addEventListener('online',netState);addEventListener('offline',netState);netState();
get('data/enso.json').then(function(d){ENSO=d;renderHome();if(view==='enso')renderEnso(d)}).catch(function(){});
renderDateline();renderDay();renderNotes();route();loadWx();
setInterval(loadWx,3e5);loadObs();setInterval(loadObs,3e5);setInterval(drawNotes,3e4);
get('data/edition.json').then(function(j){E=j;renderEdition();route();pullLive();pullMarkets();checkVersion();addEventListener('hashchange',function(){route(true)});setInterval(pullLive,3e5);setInterval(pullMarkets,3e5);setInterval(checkVersion,3e5);document.addEventListener('visibilitychange',function(){if(!document.hidden){loadObs();loadDmh();loadOutlook();checkVersion();pullMarkets();pullLive();loadWx()}})}).catch(function(){ERR.ed=1;route();pullLive();addEventListener('hashchange',function(){route(true)});setInterval(pullLive,3e5);renderHome()});
addEventListener('load',function(){scrollTo(0,0);setTimeout(function(){ZG=PX.zawgyiCheck();if(ZG&&view==='home')renderHome()},2500)});
PX.intro();(function(){var q=new URLSearchParams(location.search).get('q');if(q)setTimeout(function(){openSearch(q.slice(0,60))},400)})();
/* Phone alert settings: choose which alerts and which cities */
function prefCities(){return ['Yangon','Naypyitaw','Mandalay','Bago','Mawlamyine','Hpa-An','Pathein','Taunggyi','Sittwe','Myitkyina','Monywa','Magway','Dawei','Myeik','Kawthaung','Loikaw','Hakha','Lashio']}
var PREF_CITIES_OLD=['Yangon','Naypyitaw','Mandalay','Bago','Mawlamyine','Hpa-An','Pathein','Taunggyi','Sittwe','Myitkyina','Monywa','Magway','Dawei','Myeik','Kawthaung','Loikaw','Hakha','Lashio'];
function getPrefs(){return store('pd-prefs')||{quakes:true,weather:true,official:true,news:true,cities:[]}}
function loadPricesSafe(){if(typeof loadPrices==='function')loadPrices()}
function savePrefs(p,admin){store('pd-prefs',p);return pushSub().then(function(s){return fetch(PUSH_API+'/prefs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:s,prefs:p,admin:admin})})}).then(function(r){if(!r.ok)throw new Error('Could not save. Try again later.');return r.json()})}
function pushState(){if(!('Notification' in window)||!('PushManager' in window))return /iPad|iPhone|Macintosh/.test(navigator.userAgent)&&!navigator.standalone?'install':'unsupported';if(Notification.permission==='denied')return 'blocked';return store('pd-push')&&Notification.permission==='granted'?'on':'off'}
function disablePush(){return navigator.serviceWorker.ready.then(function(r){return r.pushManager.getSubscription()}).then(function(s){if(!s)return;return fetch(PUSH_API+'/unsubscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:s.endpoint})}).then(function(){return s.unsubscribe()})}).then(function(){store('pd-push',0)})}
function renderAlertPrefs(){var box=$('alert-prefs');if(!box)return;clear(box);var p=getPrefs(),st=pushState();
  var hd=el('div','ap-head'),h=el('h2',null,'Phone alerts');h.append(mm('span','သတိပေးချက်'));hd.append(h);
  var badge=el('span','ap-state '+st,{on:'On for this device',off:'Off',blocked:'Blocked',install:'Needs Home Screen',unsupported:'Not supported'}[st]);hd.append(badge);box.append(hd);
  var help={on:'Choose what reaches this device. Changes save when you press Save.',off:'Turn on alerts to get earthquakes, storm warnings and breaking news on this device, even when the site is closed.',blocked:'This browser has blocked alerts for the site. Allow notifications for parabaikdaily.com in your browser or phone settings, then come back.',install:'On iPhone and iPad, tap Share, then Add to Home Screen, and open Parabaik Daily from there to turn on alerts.',unsupported:'This browser cannot receive alerts. Try Chrome, Edge, Firefox or Safari on a recent device.'}[st];
  box.append(el('p','ap-help',help));
  var act=el('div','prefs-row'),msg=el('span','small-note');msg.setAttribute('role','status');
  if(st==='off'){var en=el('button','btn btn-gold','Turn on alerts');en.type='button';en.onclick=function(){en.disabled=true;msg.textContent='Asking your browser';enablePush().then(function(){return savePrefs(getPrefs())}).then(function(){renderAlertPrefs()}).catch(function(e){msg.textContent=e.message;en.disabled=false})};act.append(en)}
  if(st==='on'){var te=el('button','btn','Send a test alert'),off=el('button','btn','Turn off on this device');te.type=off.type='button';te.onclick=function(){te.disabled=true;msg.textContent='Sending';testPush().then(function(){msg.textContent='Sent. It should arrive in a few seconds.'}).catch(function(e){msg.textContent=e.message}).then(function(){te.disabled=false})};off.onclick=function(){off.disabled=true;disablePush().then(function(){renderAlertPrefs()}).catch(function(){msg.textContent='Could not turn off. Try again.';off.disabled=false})};act.append(te,off)}
  act.append(msg);if(act.children.length>1)box.append(act);else{box.append(msg)}
  var f=el('form','prefs');if(st!=='on'&&st!=='off')f.classList.add('dim');
  var g1=el('fieldset','ap-group');g1.append(el('legend',null,'What to send'));
  [['quakes','Earthquakes','In or near Myanmar','ငလျင်'],['weather','Weather and storms','Thunderstorms, heavy rain, strong wind and extreme heat','ရာသီဥတု'],['official','Official warnings','From Myanmar\'s weather department','တရားဝင်သတိပေးချက်'],['news','Breaking news','Major stories only, at most a few a day','သတင်းထူး']].forEach(function(x){var l=el('label','pref'),c=el('input'),t=el('span','pref-tx');c.type='checkbox';c.name=x[0];c.checked=p[x[0]]!==false;t.append(el('b',null,x[1]),el('small',null,x[2]));l.append(c,t,mm('span',x[3]));g1.append(l)});
  var mg=el('label','pref pref-sel'),ms=el('select'),mt=el('span','pref-tx');ms.name='minMag';[[4,'Magnitude 4.0 and stronger'],[5,'Magnitude 5.0 and stronger only']].forEach(function(o){var op=el('option',null,o[1]);op.value=o[0];if((p.minMag||4)===o[0])op.selected=true;ms.append(op)});mt.append(el('b',null,'Earthquake strength'),el('small',null,'Smaller quakes are rarely felt'));mg.append(mt,ms);g1.append(mg);f.append(g1);
  var g2=el('fieldset','ap-group');g2.append(el('legend',null,'When'));var ql=el('label','pref'),qc=el('input'),qt=el('span','pref-tx');qc.type='checkbox';qc.name='quiet';qc.checked=!!p.quiet;qt.append(el('b',null,'Quiet at night'),el('small',null,'10 PM to 6 AM Myanmar time. Official warnings and earthquakes of 5.0 or stronger still come through.'));ql.append(qc,qt,mm('span','ညအချိန်'));g2.append(ql);f.append(g2);
  var ct=el('fieldset','ap-group pref-cities'),cw=el('div','places');ct.append(el('legend',null,'Weather alerts for these cities'),el('p','small-note','Leave all unticked to get weather alerts for every city.'));
  prefCities().forEach(function(n){var l=el('label','chip pc'),c=el('input');c.type='checkbox';c.value=n;c.checked=(p.cities||[]).indexOf(n)>=0;l.append(c,cn(n));cw.append(l)});ct.append(cw);f.append(ct);
  var row=el('div','prefs-row'),sv=el('button','btn btn-gold','Save alert settings'),sm=el('span','small-note');sm.setAttribute('role','status');sv.type='submit';row.append(sv,sm);f.append(row);
  f.onsubmit=function(e){e.preventDefault();var np={cities:[],minMag:+f.elements.minMag.value,quiet:f.elements.quiet.checked};['quakes','weather','official','news'].forEach(function(k){np[k]=f.elements[k].checked});Array.prototype.forEach.call(cw.querySelectorAll('input:checked'),function(c){np.cities.push(c.value)});
    if(pushState()!=='on'){store('pd-prefs',np);sm.textContent='Saved on this device. Turn on alerts to start receiving them.';PX.toast(T('Saved on this device.','ဤစက်တွင် သိမ်းပြီး'));return}
    sv.disabled=true;sm.textContent='Saving';savePrefs(np).then(function(){sm.textContent='Saved.';PX.toast(T('Alert settings saved.','သတိပေးချက်ဆက်တင် သိမ်းပြီး'))}).catch(function(x){sm.textContent=x.message}).then(function(){sv.disabled=false})};
  box.append(f)}

/* Read aloud: weather and top headlines */
function speakText(){var w=WX&&WX.current,parts=[];if(w){var k=code(w.weather_code,w.is_day);parts.push('Weather in '+cn(city)+'. '+Math.round(w.temperature_2m)+' degrees, '+k[1].toLowerCase()+'.');wxAlerts().filter(function(x){return x.l>0}).forEach(function(x){parts.push(x.en+': '+x.word+'.')})}
  var rows=LIVE?LIVE.items.filter(function(i){return i.topic!=='weather'&&i.topic!=='enso'}):[];var top=heroPick(rows,(window.PD_LANG==='mm'?['burmese','myanmar','world','business','politics','sports','tech','stocks']:['myanmar','world','business','politics','sports','tech','stocks'])).slice(0,5);if(top.length){parts.push('Top news.');top.forEach(function(i){parts.push(i.title+'.')})}
  return parts.join(' ')}
function readAloud(btn){var S=window.speechSynthesis;if(!S){btn.textContent='Not supported here';return}if(S.speaking){S.cancel();btn.textContent='Listen';return}
  var u=new SpeechSynthesisUtterance(speakText()),vs=S.getVoices(),mmv=vs.find(function(v){return /^my/i.test(v.lang)});if(window.PD_LANG==='mm'&&mmv)u.voice=mmv;else{var en=vs.find(function(v){return /^en(-|_)(GB|AU|US)/i.test(v.lang)});if(en)u.voice=en}u.rate=.92;u.onend=u.onerror=function(){btn.textContent='Listen'};btn.textContent='Stop';S.speak(u)}

/* Prices: gold, dollar and fuel */
var PRICES=null,LOCALP=null;
function loadPrices(){return Promise.all([get('data/prices.json').then(function(j){PRICES=j}).catch(function(){}),fetch((location.hostname==='parabaikdaily.com'?'':PUSH_API)+'/prices').then(function(r){return r.ok?r.json():null}).then(function(j){LOCALP=null;if(j&&j.updated){var ga=j.gold_at||j.updated,fa=j.fuel_at||j.updated,o={note:j.note,updated:j.updated,gold_at:ga,fuel_at:fa};if(Date.now()-new Date(ga)<4*864e5)['gold_ygea','gold_15','usd_market'].forEach(function(k){if(j[k]!=null)o[k]=j[k]});if(Date.now()-new Date(fa)<10*864e5)['octane92','octane95','octane97','diesel','premium_diesel'].forEach(function(k){if(j[k]!=null)o[k]=j[k]});LOCALP=o}}).catch(function(){})]).then(function(){if(view==='prices')renderPrices();renderHome()})}
function ks(n){return n==null?'–':Math.round(n).toLocaleString('en-US')+' Ks'}
function priceRow(label,val,sub){var r=el('div','pr-row');r.append(el('b',null,label),el('strong',null,val));if(sub)r.append(el('small',null,sub));return r}
function renderPrices(){var b=$('prices-box');if(!b)return;clear(b);var h=el('h2','q-title','Prices');h.append(mm('span','ဈေးနှုန်း'));b.append(h);
  b.append(el('p','small-note','Market prices in Myanmar change during the day and differ between shops and towns. Official and world prices are shown for comparison.'));
  var g=el('div','pr-grid'),P=PRICES||{},L0=LOCALP||{};
  function card(t,m,rows,note){var c=el('section','pr-card'),hd=el('h3','sec',t);hd.append(mm('span',m));c.append(hd);rows.forEach(function(r){if(r)c.append(r)});if(note)c.append(el('p','small-note',note));return c}
  function agoT(t){var x=ago(t);return x==='now'?'just now':x+' ago'}var when=LOCALP?'Market price entered '+agoT(LOCALP.gold_at):null,fwhen=LOCALP?'Yangon, this week · entered '+agoT(LOCALP.fuel_at):null;
  g.append(card('Gold','ရွှေ',[L0.gold_ygea!=null?priceRow('Yangon market, 1 kyattha',ks(L0.gold_ygea),when):null,L0.gold_15!=null?priceRow('15-pe gold, 1 kyattha',ks(L0.gold_15),when):null,P.gold_kyattha?priceRow('World gold price, 1 kyattha',ks(P.gold_kyattha),'Pure gold at $'+P.gold_usd_oz.toLocaleString('en-US')+' an ounce, converted at the official rate'):null,P.gold_usd_oz?priceRow('World gold, 1 ounce','$'+P.gold_usd_oz.toLocaleString('en-US'),P.gold_when||''):null],LOCALP?null:'The Yangon shop price is usually much higher than the world price converted at the official rate.'));
  g.append(card('Dollar','ငွေလဲနှုန်း',[L0.usd_market!=null?priceRow('US dollar, market rate',ks(L0.usd_market),when):null].concat((P.cbm||[]).map(function(x){return priceRow(x[0]+', official rate',ks(x[1]),'Central Bank of Myanmar'+(P.cbm_date?', '+P.cbm_date:''))})),'The official rate is set by the Central Bank. The market rate people actually pay is often higher.'));
  g.append(card('Fuel for cars','ကားဆီဈေး',[L0.octane92!=null?priceRow('Octane 92, 1 litre',ks(L0.octane92),fwhen):null,L0.octane95!=null?priceRow('Octane 95, 1 litre',ks(L0.octane95),fwhen):null,L0.octane97!=null?priceRow('Octane 97, 1 litre',ks(L0.octane97),fwhen):null,L0.diesel!=null?priceRow('Diesel, 1 litre',ks(L0.diesel),fwhen):null,L0.premium_diesel!=null?priceRow('Premium diesel, 1 litre',ks(L0.premium_diesel),fwhen):null,P.brent?priceRow('Brent crude oil, 1 barrel','$'+P.brent,P.brent_when||''):null],LOCALP?'Yangon pump prices per litre, updated weekly. Other towns are usually higher.':'Pump prices for Octane 92, 95, 97 and diesel appear here once they are entered. World oil prices drive local fuel prices.'));
  b.append(g);if(LOCALP&&LOCALP.note)b.append(el('p','small-note',LOCALP.note));
  var news=(LIVE?LIVE.items:[]).filter(function(i){return /gold|ရွှေ|kyat|dollar|ဒေါ်လာ|fuel|petrol|diesel|octane|ဆီဈေး|ငွေလဲ|exchange rate|price/i.test(i.title)&&(i.topic==='myanmar'||i.topic==='burmese'||/myanmar|burma|yangon|kyat|[က-႟]/i.test(i.title))}).slice(0,10);
  var ns=el('section','topic');ns.append(secHead('Price news','ဈေးနှုန်းသတင်း'));ns.append(news.length?feedList(news):el('p','empty','No price stories in the last few days.'));b.append(ns);
  if(P.cbm_date)b.append(el('p','small-note','Official rates from the Central Bank of Myanmar. World gold and oil prices from Yahoo Finance.'))}

/* Owner page: enter market prices and receive system alerts */
// Read fuel prices out of a pasted post, in Burmese or English digits.
function parseFuel(txt){var t=String(txt||'').replace(/[၀-၉]/g,function(d){return String(d.charCodeAt(0)-0x1040)}).replace(/(\d),(\d{3})/g,'$1$2'),out={};
  t.split(/\n|။|;|\|/).forEach(function(line){var l=line.toLowerCase(),key=null,rest=l;
    if(/premium\s*diesel|ပရီမီယံ|ပရီမီယမ်/.test(l))key='premium_diesel';else if(/diesel|ဒီဇယ်/.test(l))key='diesel';
    else{var m=l.match(/(?:octane|ron|အော်က[တိ]?န်း|ဓာတ်ဆီ|petrol|gasoline)?\s*[-:(]?\s*\b(92|95|97)\b/);if(m){key='octane'+m[1];rest=l.slice(m.index+m[0].length)}}
    if(!key||out[key])return;var nums=(rest.match(/\d{3,5}(?:\.\d+)?/g)||[]).map(Number).filter(function(x){return x>=500&&x<=50000&&x!==92&&x!==95&&x!==97});if(nums.length)out[key]=Math.round(nums[0])});
  return out}
function renderAdmin(){var b=$('admin-box');if(!b)return;clear(b);var h=el('h2','q-title','Owner tools');b.append(h);
  var f=el('form','prices-form');f.innerHTML='<label>Owner key<input name="key" type="password" autocomplete="current-password" required></label><fieldset><legend>Today\'s market prices in Kyat</legend><label>Gold, Yangon market, 1 kyattha<input name="gold_ygea" inputmode="numeric"></label><label>15-pe gold, 1 kyattha<input name="gold_15" inputmode="numeric"></label><label>US dollar, market rate<input name="usd_market" inputmode="numeric"></label><label>Octane 92, 1 litre<input name="octane92" inputmode="numeric"></label><label>Octane 95, 1 litre<input name="octane95" inputmode="numeric"></label><label>Octane 97, 1 litre<input name="octane97" inputmode="numeric"></label><label>Diesel, 1 litre<input name="diesel" inputmode="numeric"></label><label>Premium diesel, 1 litre<input name="premium_diesel" inputmode="numeric"></label><label>Note, such as the source<input name="note" maxlength="200"></label></fieldset>';
  setTimeout(function(){var ds=el('section','pr-card'),dh=el('h3','sec','Donation notes'),dl=el('div'),dt=el('button','btn','Show notes'),de=el('button','btn','Send a test email'),dm=el('p','small-note','Uses the owner key above.');
    function load(test){dm.textContent='Loading';fetch(PUSH_API+'/donations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:f.elements.key.value,testEmail:!!test})}).then(function(r){if(r.status===403)throw new Error('Wrong owner key');if(!r.ok)throw new Error('Try again later');return r.json()}).then(function(j){
      dm.textContent=test?(j.mail==='sent'?'Test email sent. Check your inbox and spam folder.':j.mail==='not set up'?'Email is not set up yet in Cloudflare.':'Email failed: '+j.mail):j.list.length+' notes';clear(dl);
      j.list.slice(0,30).forEach(function(x){var r=el('div','row');r.append(el('span',null,new Date(x.at).toLocaleString('en-GB',{timeZone:'Asia/Yangon',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' · '+x.name+(x.msg?' · '+x.msg:'')),el('b',null,x.amount||'–'));dl.append(r)})}).catch(function(e){dm.textContent=e.message})}
    dt.type=de.type='button';dt.onclick=function(){load(false)};de.onclick=function(){load(true)};var ac=el('div','q-act');ac.append(dt,de);ds.append(dh,ac,dm,dl);b.append(ds)},0);
  if(LOCALP)['gold_ygea','gold_15','usd_market','octane92','octane95','octane97','diesel','premium_diesel','note'].forEach(function(k){if(LOCALP[k]!=null)f.elements[k].value=LOCALP[k]});
  var pb=el('fieldset'),pl=el('legend',null,'Paste a fuel price post'),pt=el('textarea'),pg=el('button','btn','Fill in fuel prices'),pm=el('span','small-note');pt.rows=5;pt.placeholder='Copy the weekly Yangon fuel price post from Facebook and paste it here';pg.type='button';
  pg.onclick=function(){var r=parseFuel(pt.value),n=0;Object.keys(r).forEach(function(k){f.elements[k].value=r[k];n++});pm.textContent=n?'Filled '+n+' price'+(n>1?'s':'')+'. Check them, then press Save prices.':'No fuel prices found. Type them below.'};
  var pr=el('div','prefs-row');pr.append(pg,pm);pb.append(pl,pt,pr);f.insertBefore(pb,f.querySelector('fieldset'));
  var row=el('div','prefs-row'),sv=el('button','btn','Save prices'),own=el('button','btn','Send system alerts to this device'),msg=el('span','small-note');sv.type='submit';own.type='button';row.append(sv,own,msg);f.append(row);
  f.onsubmit=function(e){e.preventDefault();var p={};['gold_ygea','gold_15','usd_market','octane92','octane95','octane97','diesel','premium_diesel','note'].forEach(function(k){var v=f.elements[k].value.replace(/,/g,'').trim(),old=LOCALP&&LOCALP[k]!=null?String(LOCALP[k]):'';if(v!==old)p[k]=v});if(!Object.keys(p).length){msg.textContent='Nothing changed.';return}msg.textContent='Saving';
    fetch(PUSH_API+'/prices',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:f.elements.key.value,prices:p})}).then(function(r){msg.textContent=r.ok?'Saved. The Prices page now shows them.':r.status===403?'Wrong owner key.':'Could not save.';if(r.ok)loadPrices()}).catch(function(){msg.textContent='Could not save.'})};
  own.onclick=function(){msg.textContent='Saving';(store('pd-push')?Promise.resolve():enablePush()).then(function(){return savePrefs(getPrefs(),f.elements.key.value)}).then(function(j){msg.textContent=j.owner?'This device will get system alerts.':'Wrong owner key.'}).catch(function(x){msg.textContent=x.message})};
  b.append(f,el('p','small-note','This page is not linked from the menu. The owner key is set in Cloudflare as ADMIN_KEY.'))}
loadPrices();setInterval(loadPrices,9e5);

})();

(function(){var P=document.getElementById('give-pop');if(!P)return;
  function close(){P.hidden=true}
  Array.prototype.forEach.call(document.querySelectorAll('.give-btn'),function(g){g.onclick=function(e){e.stopPropagation();if(!P.hidden){close();return}P.hidden=false;var r=g.getBoundingClientRect(),w=P.offsetWidth,h=P.offsetHeight,x=Math.min(Math.max(8,r.right-w),innerWidth-w-8),y=r.bottom+8+h>innerHeight?r.top-h-8:r.bottom+8;P.style.left=x+'px';P.style.top=Math.max(8,y)+'px'}});
  document.getElementById('give-x').onclick=close;document.addEventListener('click',function(e){if(!P.hidden&&!P.contains(e.target))close()});document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});addEventListener('resize',close);
})();
Array.prototype.forEach.call(document.querySelectorAll('.don-open'),function(b){b.onclick=function(){var P=document.getElementById('give-pop');if(P)P.hidden=true;PX.donated()}});
(function(){var b=document.getElementById('kpay-copy');if(!b)return;b.onclick=function(){var n='09944939666';(navigator.clipboard?navigator.clipboard.writeText(n):Promise.reject()).then(function(){b.textContent='Copied'},function(){b.textContent='Number: '+n});setTimeout(function(){b.textContent='Copy'},2500)}})();

(function(){function dark(){var t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches}
  document.addEventListener('pd-lang',function(){sync()});
  function sync(){var d=dark();Array.prototype.forEach.call(document.querySelectorAll('.theme-btn'),function(b){var l=b.querySelector('.theme-lab'),tx=d?(window.PD_LANG==='mm'?'အလင်း အရောင်':'Light theme'):(window.PD_LANG==='mm'?'အမှောင် အရောင်':'Dark theme');if(l)l.textContent=tx;else b.setAttribute('aria-label',tx)});document.dispatchEvent(new Event('pd-theme'));var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=d?'#140D09':'#F1E4C8'}
  window.PD_THEME=function(b){var t=dark()?'light':'dark';PX.themeFlip(b,function(){document.documentElement.dataset.theme=t;try{localStorage.setItem('pd-theme',JSON.stringify(t))}catch(e){}sync()})};
  Array.prototype.forEach.call(document.querySelectorAll('.theme-btn'),function(b){b.onclick=function(){window.PD_THEME(b)}});sync()})();
