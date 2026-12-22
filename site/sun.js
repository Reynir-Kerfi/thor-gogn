{
const D=Math.PI/180,$=id=>document.getElementById(id);
const fmt=(x,d=1)=>x.toLocaleString('is-IS',{minimumFractionDigits:d,maximumFractionDigits:d});
const MON=['janúar','febrúar','mars','apríl','maí','júní','júlí','ágúst','september','október','nóvember','desember'];
const MS=['jan.','feb.','mar.','apr.','maí','jún.','júl.','ágú.','sep.','okt.','nóv.','des.'];
let regionName=c=>c;try{const dn=new Intl.DisplayNames(['is'],{type:'region'});regionName=c=>{try{return dn.of(c)||c}catch(e){return c}}}catch(e){}

/* ---------- sun math (NOAA) ---------- */
function sun(jd){
 const T=(jd-2451545)/36525;
 const L0=((280.46646+T*(36000.76983+T*0.0003032))%360+360)%360;
 const M=357.52911+T*(35999.05029-0.0001537*T);
 const e=0.016708634-T*(0.000042037+0.0000001267*T);
 const C=Math.sin(M*D)*(1.914602-T*(0.004817+0.000014*T))+Math.sin(2*M*D)*(0.019993-0.000101*T)+Math.sin(3*M*D)*0.000289;
 const om=125.04-1934.136*T;
 const lam=L0+C-0.00569-0.00478*Math.sin(om*D);
 const eps0=23+(26+(21.448-T*(46.815+T*(0.00059-T*0.001813)))/60)/60;
 const eps=eps0+0.00256*Math.cos(om*D);
 const decl=Math.asin(Math.sin(eps*D)*Math.sin(lam*D))/D;
 const y=Math.tan(eps*D/2)**2;
 const eot=4*(y*Math.sin(2*L0*D)-2*e*Math.sin(M*D)+4*e*y*Math.sin(M*D)*Math.cos(2*L0*D)-0.5*y*y*Math.sin(4*L0*D)-1.25*e*e*Math.sin(2*M*D))/D;
 return {decl,eot};
}
const jdOf=(t,min)=>t/864e5+2440587.5+min/1440; // t = Date.UTC midnight
const refr=h=>h<-1.5?0:1.02/Math.tan((h+10.3/(h+5.11))*D)/60;
function noon(lat,lon,t){
 let m=720-4*lon,s=sun(jdOf(t,m));m=720-4*lon-s.eot;s=sun(jdOf(t,m));
 const g=90-Math.abs(lat-s.decl);
 return {alt:g+refr(g),decl:s.decl};
}
function dayLen(lat,decl){
 const c=(Math.sin(-0.833*D)-Math.sin(lat*D)*Math.sin(decl*D))/(Math.cos(lat*D)*Math.cos(decl*D));
 return c<=-1?24:c>=1?0:2*Math.acos(c)/D/15;
}
function altAz(lat,decl,H){
 const sa=Math.sin(lat*D)*Math.sin(decl*D)+Math.cos(lat*D)*Math.cos(decl*D)*Math.cos(H*D);
 const alt=Math.asin(Math.max(-1,Math.min(1,sa)))/D;
 const az=Math.atan2(Math.sin(H*D),Math.cos(H*D)*Math.sin(lat*D)-Math.tan(decl*D)*Math.cos(lat*D))/D+180;
 return [alt,az];
}

/* ---------- formatting ---------- */
const parseD=s=>{const [y,m,d]=s.split('-').map(Number);return {y,m,d,t:Date.UTC(y,m-1,d)}};
const isoOf=t=>{const x=new Date(t);return x.getUTCFullYear()+'-'+String(x.getUTCMonth()+1).padStart(2,'0')+'-'+String(x.getUTCDate()).padStart(2,'0')};
const localToday=()=>{const n=new Date();return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')};
const dayName=t=>{const x=new Date(t);return x.getUTCDate()+'. '+MON[x.getUTCMonth()]};
const one=n=>n%10===1&&n%100!==11;
function rel(n){if(n===0)return 'í dag';if(n===1)return 'á morgun';if(n===-1)return 'í gær';
 return n>0?'eftir '+n+' '+(one(n)?'dag':'daga'):'fyrir '+(-n)+' '+(one(-n)?'degi':'dögum')}
const deg=a=>(a<0?'−':'')+fmt(Math.abs(a))+'°';
function coordStr(lat,lon){return fmt(Math.abs(lat),2)+'° '+(lat>=0?'N':'S')+', '+fmt(Math.abs(lon),2)+'° '+(lon>=0?'A':'V')}
function hm(h){const m=Math.round(h*60);return Math.floor(m/60)+' klst. '+(m%60)+' mín.'}
function dHm(h){const s=Math.round(h*3600),a=Math.abs(s),sg=s>0?'+':s<0?'−':'±';
 if(a<60)return sg+a+' sek.';const mm=Math.floor(a/60),ss=a%60;return sg+mm+' mín.'+(ss?' '+ss+' sek.':'')}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- places ---------- */
const norm=s=>s.toLowerCase().replace(/ð/g,'d').replace(/þ/g,'th').replace(/æ/g,'ae').replace(/[øœ]/g,'o').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 \-]/g,' ').replace(/\s+/g,' ').trim();
const IS_LOCAL=`Reykjavík 64.1466 -21.9426;Akureyri 65.6835 -18.0878;Egilsstaðir 65.2653 -14.3948;Ísafjörður 66.0750 -23.1350;Bíldudalur 65.6858 -23.6006;Patreksfjörður 65.5960 -23.9930;Tálknafjörður 65.6280 -23.8200;Þingeyri 65.8760 -23.4870;Flateyri 66.0510 -23.5130;Suðureyri 66.1300 -23.5300;Bolungarvík 66.1550 -23.2560;Súðavík 66.0350 -22.9900;Hólmavík 65.7060 -21.6780;Drangsnes 65.6880 -21.4470;Reykhólar 65.4460 -22.2050;Búðardalur 65.1070 -21.7660;Stykkishólmur 65.0750 -22.7270;Grundarfjörður 64.9240 -23.2580;Ólafsvík 64.8940 -23.7110;Hellissandur 64.9150 -23.8820;Arnarstapi 64.7670 -23.6230;Borgarnes 64.5380 -21.9200;Bifröst 64.7660 -21.5560;Reykholt 64.6650 -21.2920;Hvanneyri 64.5640 -21.7660;Akranes 64.3220 -22.0750;Hvammstangi 65.3960 -20.9450;Blönduós 65.6600 -20.2800;Skagaströnd 65.8260 -20.3210;Sauðárkrókur 65.7460 -19.6390;Varmahlíð 65.5530 -19.4500;Hofsós 65.8990 -19.4120;Siglufjörður 66.1520 -18.9080;Ólafsfjörður 66.0730 -18.6500;Dalvík 65.9700 -18.5290;Hrísey 65.9800 -18.3800;Grímsey 66.5440 -18.0000;Grenivík 65.9480 -18.1810;Húsavík 66.0450 -17.3380;Laugar 65.7180 -17.3650;Reykjahlíð 65.6450 -16.9150;Ásbyrgi 66.0080 -16.5080;Kópasker 66.3000 -16.4500;Raufarhöfn 66.4540 -15.9480;Þórshöfn 66.2010 -15.3340;Bakkafjörður 66.0390 -14.8010;Vopnafjörður 65.7560 -14.8300;Borgarfjörður eystri 65.5310 -13.8110;Fellabær 65.2790 -14.4100;Hallormsstaður 65.0960 -14.7460;Seyðisfjörður 65.2600 -14.0100;Neskaupstaður 65.1480 -13.6850;Eskifjörður 65.0730 -14.0160;Reyðarfjörður 65.0320 -14.2190;Fáskrúðsfjörður 64.9310 -14.0130;Stöðvarfjörður 64.8330 -13.8730;Breiðdalsvík 64.7920 -14.0050;Djúpivogur 64.6560 -14.2850;Höfn 64.2530 -15.2120;Kirkjubæjarklaustur 63.7900 -18.0530;Vík 63.4190 -19.0060;Hvolsvöllur 63.7530 -20.2240;Hella 63.8350 -20.3980;Landmannalaugar 63.9910 -19.0600;Selfoss 63.9330 -20.9970;Hveragerði 64.0000 -21.1860;Þorlákshöfn 63.8550 -21.3840;Eyrarbakki 63.8640 -21.1500;Stokkseyri 63.8370 -21.0620;Flúðir 64.1340 -20.3110;Laugarvatn 64.2160 -20.7330;Geysir 64.3104 -20.3024;Þingvellir 64.2559 -21.1299;Vestmannaeyjar 63.4420 -20.2730;Grindavík 63.8420 -22.4340;Reykjanesbær 63.9990 -22.5580;Keflavík 64.0040 -22.5620;Sandgerði 64.0380 -22.7070;Garður 64.0680 -22.6460;Vogar 63.9800 -22.3800;Hafnarfjörður 64.0670 -21.9500;Garðabær 64.0890 -21.9230;Kópavogur 64.1120 -21.9070;Mosfellsbær 64.1660 -21.7000;Seltjarnarnes 64.1530 -22.0000;Álftanes 64.1030 -22.0000`;
const ALIAS={'Kaupmannahöfn':['Copenhagen','DK'],'Ósló':['Oslo','NO'],'Lundúnir':['London','GB'],'London':['London','GB'],'París':['Paris','FR'],'Róm':['Rome','IT'],'Stokkhólmur':['Stockholm','SE'],'Berlín':['Berlin','DE'],'Madríd':['Madrid','ES'],'Vín':['Vienna','AT'],'Aþena':['Athens','GR'],'Moskva':['Moscow','RU'],'Tókýó':['Tokyo','JP'],'Peking':['Beijing','CN'],'Kaíró':['Cairo','EG'],'Höfðaborg':['Cape Town','ZA'],'Björgvin':['Bergen','NO'],'Þrándheimur':['Trondheim','NO'],'Gautaborg':['Gothenburg','SE'],'Árósar':['Aarhus','DK'],'Óðinsvé':['Odense','DK'],'Hamborg':['Hamburg','DE'],'Edinborg':['Edinburgh','GB'],'Dyflinni':['Dublin','IE'],'Mílanó':['Milan','IT'],'Feneyjar':['Venice','IT'],'Napólí':['Naples','IT'],'Barselóna':['Barcelona','ES'],'Lissabon':['Lisbon','PT'],'Brussel':['Brussels','BE'],'Varsjá':['Warsaw','PL'],'Prag':['Prague','CZ'],'Þórshöfn í Færeyjum':['Tórshavn','FO'],'Nýja-Jórvík':['New York City','US'],'New York':['New York City','US'],'Kanaríeyjar':['Las Palmas de Gran Canaria','ES'],'Tenerife':['Santa Cruz de Tenerife','ES'],'Alicante':['Alicante','ES']};
let places=[],ready=false;
function addLocal(){
 places=IS_LOCAL.split(';').map(s=>{const p=s.trim().split(' ');const lon=+p.pop(),lat=+p.pop(),n=p.join(' ');return {n,k:norm(n),c:'IS',a:'',lat,lon,p:30000}});
}
addLocal();
function loadCities(txt){
 const seen=new Set(places.map(p=>p.k+'|IS'));
 const add=[];
 for(const line of txt.split('\n')){const f=line.split('|');if(f.length<6)continue;const k=norm(f[0]);
  if(seen.has(k+'|'+f[1]))continue;seen.add(k+'|'+f[1]);
  add.push({n:f[0],k,c:f[1],a:f[2],lat:+f[3],lon:+f[4],p:+f[5]+(f[1]==='IS'?20000:0)})}
 places=places.concat(add);
 for(const [is,[en,cc]] of Object.entries(ALIAS)){const t=places.find(p=>p.n===en&&p.c===cc);if(t)places.push({...t,n:is,k:norm(is),alias:en,p:t.p+1})}
 ready=true;
}
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;const v=Array(b.length+1).fill(0).map((_,i)=>i);
 for(let i=1;i<=a.length;i++){let prev=v[0];v[0]=i;for(let j=1;j<=b.length;j++){const tmp=v[j];v[j]=Math.min(v[j]+1,v[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=tmp}}return v[b.length]}
function search(q){
 const raw=q.trim();
 const cm=raw.match(/^(-?\d+(?:[.,]\d+)?)\s*[;,\s]\s*(-?\d+(?:[.,]\d+)?)$/);
 if(cm){const lat=+cm[1].replace(',','.'),lon=+cm[2].replace(',','.');if(Math.abs(lat)<=90&&Math.abs(lon)<=180)return [{n:coordStr(lat,lon),c:'',a:'',lat,lon,coord:true}]}
 const k=norm(raw);if(!k)return [];
 const out=new Map(),put=(p,s)=>{const id=p.n+'|'+p.c+'|'+p.lat;const o=out.get(id);if(!o||o.s<s)out.set(id,{p,s})};
 for(const p of places){
  if(p.k===k)put(p,3e9+p.p);else if(p.k.startsWith(k))put(p,2e9+p.p);else if(k.length>2&&p.k.includes(' '+k))put(p,1e9+p.p);
 }
 if(out.size<4&&k.length>=4){const tol=k.length>7?2:1;
  for(const p of places){if(Math.abs(p.k.length-k.length)<=2&&lev(p.k,k)<=tol)put(p,5e8+p.p);
   else if(k.length>=5&&p.k.length>k.length&&lev(p.k.slice(0,k.length),k)<=1)put(p,2e8+p.p)}}
 return [...out.values()].sort((a,b)=>b.s-a.s).slice(0,7).map(o=>o.p);
}
const subOf=p=>p.coord?'Hnit':(p.alias?p.alias+', ':'')+(p.a?p.a+', ':'')+regionName(p.c);
function nearest(lat,lon){let best=null,bd=1e9;for(const p of places){if(p.alias)continue;const d=d3.geoDistance([lon,lat],[p.lon,p.lat])*6371;if(d<bd){bd=d;best=p}}return best?{p:best,d:bd}:null}

/* ---------- state ---------- */
let state={place:{name:'Bíldudalur',sub:'Ísland',lat:65.6858,lon:-23.6006},date:localToday()};
function setPlace(pl,fly=true){state.place=pl;render();if(fly)flyTo(pl.lon,pl.lat);window.App?.onPlace?.(pl)}

/* ---------- year data ---------- */
let yr=null;
function computeYear(){
 const {lat,lon}=state.place,d=parseD(state.date),y=d.y;
 const t0=Date.UTC(y,0,1),n=(Date.UTC(y+1,0,1)-t0)/864e5,alts=[],decls=[];
 for(let i=0;i<n;i++){const r=noon(lat,lon,t0+i*864e5);alts.push(r.alt);decls.push(r.decl)}
 const mx=Math.max(...alts),mn=Math.min(...alts);
 const pick=(arr,best,cmp)=>{const res=[];arr.forEach((v,i)=>{const pv=arr[i-1]??-cmp*1e9,nv=arr[i+1]??-cmp*1e9;if(cmp*(v-pv)>=0&&cmp*(v-nv)>=0&&Math.abs(v-best)<0.25&&!res.some(j=>Math.abs(j-i)<20))res.push(i)});return res.length?res:[arr.indexOf(best)]};
 const his=pick(alts,mx,1),los=pick(alts,mn,-1);
 const jun=decls.indexOf(Math.max(...decls)),dec=decls.indexOf(Math.min(...decls));
 yr={y,t0,n,alts,decls,mx,mn,his,los,jun,dec,top:Math.min(90,Math.max(30,mx+12))};
}

/* ---------- render ---------- */
const SKY=[[-12,'#050a1c','#151f45'],[-4,'#0d1a44','#5a3f74'],[0,'#16357a','#d9846f'],[8,'#1a4596','#f2a27c'],[20,'#1c5bbd','#9fcdf4'],[40,'#1665d2','#b8e0ff'],[90,'#1260cc','#c5e7ff']];
function skyFor(a){a=Math.max(-12,Math.min(90,a));let i=0;while(i<SKY.length-2&&a>SKY[i+1][0])i++;const[A,c1,c2]=SKY[i],[B,d1,d2]=SKY[i+1],f=(a-A)/(B-A);return [d3.interpolateRgb(c1,d1)(f),d3.interpolateRgb(c2,d2)(f)]}

function render(){
 const {place:pl,date}=state,d=parseD(date);
 computeYear();
 const today=noon(pl.lat,pl.lon,d.t),yest=noon(pl.lat,pl.lon,d.t-864e5);
 const diff=today.alt-yest.alt,L=dayLen(pl.lat,today.decl),Ly=dayLen(pl.lat,yest.decl);
 const isToday=date===localToday();
 $('pname').textContent=pl.name;
 $('pcoord').textContent=(pl.sub?pl.sub+' · ':'')+coordStr(pl.lat,pl.lon);
 $('alt').textContent=deg(today.alt);
 $('altlab').textContent=today.alt<0?'Sólin nær ekki upp fyrir sjóndeildarhring '+(isToday?'í dag':'þennan dag')+'. Hæsta staða hennar er undir honum.':'Hæsta staða sólar á lofti '+(isToday?'í dag':dayName(d.t))+', á sönnu hádegi';
 const a=Math.abs(diff),dd=a<0.01?3:2;
 $('chip').className='chip'+(diff<0?' down':'');
 $('chipi').textContent=diff>=0?'↑':'↓';
 $('chipt').textContent=a<0.0005?'Nánast sama hæð og daginn áður':(diff>0?'Hækkar':'Lækkar')+' um '+fmt(a,dd)+'° frá deginum áður';
 $('dl').textContent=L>=24?'Miðnætursól: sólin sest ekki':L<=0?'Skammdegi: sólin kemur ekki upp':'Dagslengd '+hm(L)+' ('+dHm(L-Ly)+' frá deginum áður)';
 $('dt').value=date;
 const [s1,s2]=skyFor(today.alt);const h=$('hero');h.style.setProperty('--sky1',s1);h.style.setProperty('--sky2',s2);
 // year cards
 const idx=Math.round((d.t-yr.t0)/864e5);
 const dates=arr=>arr.map(i=>dayName(yr.t0+i*864e5)).join(' og ');
 const rels=arr=>arr.map(i=>rel(i-idx)).join(' / ');
 $('hiday').textContent=dates(yr.his);$('hideg').textContent=deg(yr.mx);$('hirel').textContent=rels(yr.his).replace(/^./,c=>c.toUpperCase());
 $('loday').textContent=dates(yr.los);$('lodeg').textContent=deg(yr.mn);$('lorel').textContent=rels(yr.los).replace(/^./,c=>c.toUpperCase());
 $('ysub').textContent=pl.name+', árið '+yr.y+'. Munur á hæstu og lægstu stöðu: '+fmt(yr.mx-yr.mn)+'°.';
 // finding: next turning point
 let k=0,dir=Math.sign(diff)||1,prev=today.alt;
 for(k=1;k<400;k++){const v=noon(pl.lat,pl.lon,d.t+k*864e5).alt;if(Math.sign(v-prev)!==dir&&Math.abs(v-prev)>1e-6)break;prev=v}
 const nk=k-1;
 $('find').textContent=nk===0?(dir>0?'Sólin er í hæstu stöðu sinni núna':'Sólin er í lægstu stöðu sinni núna'):(dir>0?'Sólin hækkar á lofti og verður hæst ':'Sólin lækkar á lofti og verður lægst ')+rel(nk);
 drawScene(today.decl,today.alt);drawChart(idx);drawGlobe();
}

/* ---------- sky scene ---------- */
const SVGNS='http://www.w3.org/2000/svg';
function drawScene(decl,alt){
 const sc=$('scene'),w=sc.clientWidth,h=sc.clientHeight;if(!w||!yr)return;
 const lat=state.place.lat,G=64,y0=h-G,top=34,A=yr.top;
 const Y=a=>y0-a*(y0-top)/A;
 const c=lat>=decl?180:0;
 const X=az=>{const d=((az-c)%360+540)%360-180;return w/2+d*w/360};
 const pathFor=dc=>{let s='',px=null;for(let H=-180;H<=180;H+=1.5){const [a,az]=altAz(lat,dc,H);const x=X(az),y=Y(a+refr(a));s+=(px===null||Math.abs(x-px)>w/2?'M':'L')+x.toFixed(1)+' '+y.toFixed(1);px=x}return s};
 const peak=dc=>{const g=90-Math.abs(lat-dc);return {x:X(lat>=dc?180:0),y:Y(g+refr(g)),a:g+refr(g)}};
 let o=`<defs><radialGradient id="sg"><stop offset="0" stop-color="#fffbe8"/><stop offset=".35" stop-color="#ffe9a6"/><stop offset=".6" stop-color="#ffd27a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient><clipPath id="skyc"><rect x="0" y="0" width="${w}" height="${y0}"/></clipPath></defs>`;
 if(alt<2){let st='';for(let i=0;i<70;i++){const x=(i*137.5%1)*0+((i*7919)%997)/997*w,y=((i*104729)%991)/991*(y0-20);st+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(i%3?0.8:1.3)}" fill="#fff" opacity="${(alt<-4?.8:.35)*(0.4+(i%5)/8)}"/>`}o+=st}
 // altitude guide lines
 const step=A>60?30:10;
 for(let g=step;g<A;g+=step)o+=`<line x1="0" x2="${w}" y1="${Y(g)}" y2="${Y(g)}" stroke="#fff" stroke-opacity=".14" stroke-dasharray="2 6"/><text x="6" y="${Y(g)-6}" fill="#fff" fill-opacity=".6" font-size="13">${g}°</text>`;
 o+='<g clip-path="url(#skyc)">';
 const sol=[[yr.decls[yr.jun],yr.jun],[yr.decls[yr.dec],yr.dec]];
 for(const [dc] of sol)o+=`<path d="${pathFor(dc)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.6" stroke-dasharray="5 6"/>`;
 o+=`<path d="${pathFor(decl)}" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>`;
 o+='</g>';
 // labels for solstice arcs
 const pk=peak(decl);
 for(const [dc,i] of sol){const p=peak(dc);if(Math.abs(p.y-pk.y)<26||p.y>y0-8)continue;
  const lab=(dc>0?'':'')+dayName(yr.t0+i*864e5)+' · '+fmt(p.a)+'°';
  o+=`<text x="${p.x}" y="${p.y-10}" text-anchor="middle" fill="#fff" fill-opacity=".85" font-size="13">${esc(lab)}</text>`}
 // mountains
 let m=`M0 ${y0}`;for(let x=0;x<=w+6;x+=6){const r=Math.abs(x-w/2)/(w/2);const ef=Math.max(0,(r-.42)/.58)**1.3;const hh=ef*(22+12*Math.sin(x*.021)+8*Math.sin(x*.053+1)+5*Math.sin(x*.13+2));m+=`L${x} ${(y0-Math.max(0,hh)).toFixed(1)}`}
 m+=`L${w+6} ${y0}Z`;
 o+=`<path d="${m}" fill="#2a323d"/><path d="${m}" fill="#fff" fill-opacity=".06"/>`;
 o+=`<rect x="0" y="${y0}" width="${w}" height="${G}" fill="#1b2129"/><line x1="0" x2="${w}" y1="${y0}" y2="${y0}" stroke="#fff" stroke-opacity=".55"/>`;
 // compass
 for(const [az,l] of [[0,'N'],[90,'A'],[180,'S'],[270,'V']]){const x=X(az);if(x<10||x>w-10)continue;o+=`<line x1="${x}" x2="${x}" y1="${y0}" y2="${y0+8}" stroke="#fff" stroke-opacity=".7"/><text x="${x}" y="${y0+28}" text-anchor="middle" fill="#fff" font-size="14" font-weight="600">${l}</text>`}
 for(const az of [45,135,225,315]){const x=X(az);o+=`<line x1="${x}" x2="${x}" y1="${y0}" y2="${y0+5}" stroke="#fff" stroke-opacity=".4"/>`}
 // sun
 if(alt>-1.2){
  const sx=pk.x,sy=Math.min(pk.y,y0+4);
  o+=`<line x1="${sx}" x2="${sx}" y1="${y0}" y2="${sy}" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 4"/>`;
  o+=`<circle cx="${sx}" cy="${sy}" r="46" fill="url(#sg)"/><circle cx="${sx}" cy="${sy}" r="12" fill="#fff6d6"/>`;
  const right=sx<w-120;
  o+=`<text x="${sx+(right?22:-22)}" y="${Math.max(top+4,sy-14)}" text-anchor="${right?'start':'end'}" fill="#fff" font-size="20" font-weight="800" font-family="Manrope,sans-serif">${esc(deg(alt))}</text>`;
  o+=`<text x="${sx+(right?22:-22)}" y="${Math.max(top+4,sy-14)+18}" text-anchor="${right?'start':'end'}" fill="#fff" fill-opacity=".85" font-size="13">hádegi</text>`;
 } else {
  o+=`<text x="${w/2}" y="${y0-18}" text-anchor="middle" fill="#fff" fill-opacity=".9" font-size="15">Sólin er undir sjóndeildarhring allan daginn</text>`;
 }
 sc.innerHTML=o;
}

/* ---------- year chart ---------- */
function drawChart(idx){
 const svg=$('chart'),w=svg.clientWidth,h=svg.clientHeight;if(!w||!yr)return;
 const pl=36,pr=14,pt=30,pb=30,{alts,n}=yr;
 const lo=Math.min(0,Math.floor(yr.mn/10)*10),hi=Math.max(10,Math.ceil(yr.mx/10)*10);
 const X=i=>pl+i*(w-pl-pr)/(n-1),Y=v=>pt+(hi-v)*(h-pt-pb)/(hi-lo);
 let o=`<defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffc93c" stop-opacity=".55"/><stop offset="1" stop-color="#ffc93c" stop-opacity=".05"/></linearGradient></defs>`;
 const step=hi-lo>60?20:10;
 for(let g=lo;g<=hi;g+=step)o+=`<line x1="${pl}" x2="${w-pr}" y1="${Y(g)}" y2="${Y(g)}" stroke="currentColor" stroke-opacity="${g===0?.55:.12}"/><text x="${pl-6}" y="${Y(g)+4}" text-anchor="end" font-size="13" fill="currentColor" fill-opacity=".65">${g}°</text>`;
 const t0=new Date(yr.t0);
 for(let mth=0;mth<12;mth++){const i=(Date.UTC(yr.y,mth,1)-yr.t0)/864e5,x=X(i),xm=X(i+15);o+=`<line x1="${x}" x2="${x}" y1="${pt}" y2="${h-pb}" stroke="currentColor" stroke-opacity=".07"/>`;if(w>520||mth%2===0)o+=`<text x="${xm}" y="${h-8}" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".65">${MS[mth]}</text>`}
 const line=alts.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('');
 o+=`<path d="${line}L${X(n-1)} ${Y(Math.max(lo,0))}L${X(0)} ${Y(Math.max(lo,0))}Z" fill="url(#cg)"/>`;
 o+=`<path d="${line}" fill="none" stroke="var(--blue)" stroke-width="2.5"/>`;
 if(lo<0)o+=`<text x="${w-pr}" y="${Y(0)-6}" text-anchor="end" font-size="13" fill="currentColor" fill-opacity=".7">sjóndeildarhringur</text>`;
 const dot=(i,col,lab,above)=>{const x=X(i),y=Y(alts[i]);const anc=x<pl+60?'start':x>w-pr-60?'end':'middle';return `<circle cx="${x}" cy="${y}" r="6" fill="${col}" stroke="var(--bg)" stroke-width="2"/><text x="${x}" y="${above?y-12:y+22}" text-anchor="${anc}" font-size="13" font-weight="600" fill="currentColor">${esc(lab)}</text>`};
 for(const i of yr.his)o+=dot(i,'#e0a800','Hæst '+deg(alts[i]),false);
 for(const i of yr.los)o+=dot(i,'#25306f','Lægst '+deg(alts[i]),true);
 if(idx>=0&&idx<n&&!yr.his.concat(yr.los).some(j=>Math.abs(j-idx)<12))o+=`<line x1="${X(idx)}" x2="${X(idx)}" y1="${pt}" y2="${h-pb}" stroke="var(--acc)" stroke-dasharray="3 4"/>`+dot(idx,'var(--acc)',(state.date===localToday()?'Í dag ':'Valinn dagur ')+deg(alts[idx]),alts[idx]<(yr.mx+yr.mn)/2);
 else if(idx>=0&&idx<n)o+=`<circle cx="${X(idx)}" cy="${Y(alts[idx])}" r="9" fill="none" stroke="var(--acc)" stroke-width="3"/>`;
 svg.innerHTML=o;svg.style.color='var(--ink)';
 $('ctitle').textContent='Hádegishæð sólar allt árið '+yr.y;
}

/* ---------- globe ---------- */
const cv=$('globe'),ctx=cv.getContext('2d');
let land=null,rot=[-state.place.lon,-state.place.lat],zoom=3,R=150,anim=null;
const proj=d3.geoOrthographic().clipAngle(90).precision(0.4),gpath=d3.geoPath(proj,ctx),grat=d3.geoGraticule10();
function sizeGlobe(){const b=$('gbox').getBoundingClientRect();if(b.width<20||b.height<20)return;const dpr=Math.min(2,devicePixelRatio||1);cv.width=b.width*dpr;cv.height=b.height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);R=Math.min(b.width,b.height)/2-10;drawGlobe()}
function drawGlobe(){
 const w=cv.width/(Math.min(2,devicePixelRatio||1)),h=cv.height/(Math.min(2,devicePixelRatio||1));if(!w)return;
 proj.scale(R*zoom).translate([w/2,h/2]).rotate(rot);
 ctx.clearRect(0,0,w,h);
 const g=ctx.createRadialGradient(w/2-R*zoom*.3,h/2-R*zoom*.35,R*zoom*.1,w/2,h/2,R*zoom);g.addColorStop(0,'#3d8be6');g.addColorStop(1,'#0f3f8f');
 ctx.beginPath();gpath({type:'Sphere'});ctx.fillStyle=g;ctx.fill();
 ctx.beginPath();gpath(grat);ctx.strokeStyle='rgba(255,255,255,.13)';ctx.lineWidth=1;ctx.stroke();
 if(land){ctx.beginPath();gpath(land);ctx.fillStyle='#f1e8d4';ctx.fill();ctx.strokeStyle='rgba(15,40,80,.35)';ctx.lineWidth=.6;ctx.stroke()}
 // night side for chosen date (now if today, else 12:00 UTC)
 const d=parseD(state.date),isT=state.date===localToday(),now=new Date();
 const t=isT?Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()):d.t,min=isT?now.getUTCHours()*60+now.getUTCMinutes():720;
 const s=sun(jdOf(t,min)),sl=-(min+s.eot-720)/4;
 ctx.beginPath();gpath(d3.geoCircle().center([sl+180,-s.decl]).radius(90)());ctx.fillStyle='rgba(4,10,35,.42)';ctx.fill();
 ctx.beginPath();gpath({type:'Sphere'});ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=1.5;ctx.stroke();
 const p=state.place;
 if(d3.geoDistance([p.lon,p.lat],[-rot[0],-rot[1]])<Math.PI/2){const [x,y]=proj([p.lon,p.lat]);
  ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.fillStyle='rgba(255,90,54,.25)';ctx.fill();
  ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fillStyle='#ff5a36';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#fff';ctx.stroke()}
}
function flyTo(lon,lat){
 if(anim)cancelAnimationFrame(anim);
 const from=[...rot],to=[-lon,-lat];to[0]=from[0]+(((to[0]-from[0])%360+540)%360-180);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){rot=to;drawGlobe();return}
 const ip=d3.interpolate(from,to),t0=performance.now();
 const step=n=>{const k=Math.min(1,(n-t0)/900);rot=ip(d3.easeCubicInOut(k));drawGlobe();if(k<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step);
}
function pickAt(x,y){
 const ll=proj.invert([x,y]);if(!ll||d3.geoDistance(ll,[-rot[0],-rot[1]])>Math.PI/2-0.001)return;
 const [lon,lat]=ll,nr=nearest(lat,lon);
 const sub=nr&&nr.d<40?'Næst: '+nr.p.n+' ('+Math.round(nr.d)+' km)':'Valinn punktur';
 setPlace({name:nr&&nr.d<3?nr.p.n:coordStr(lat,lon),sub,lat,lon},false);
}
const ptrs=new Map();let st0=null,rot0=null,moved=false,pinch=null;
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.offsetX,e.offsetY]);if(anim)cancelAnimationFrame(anim);
 if(ptrs.size===1){st0=[e.offsetX,e.offsetY];rot0=[...rot];moved=false}
 else if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:zoom};moved=true}});
cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,[e.offsetX,e.offsetY]);
 if(ptrs.size===2&&pinch){const [a,b]=[...ptrs.values()];zoom=Math.max(.9,Math.min(40,pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d));drawGlobe();return}
 const dx=e.offsetX-st0[0],dy=e.offsetY-st0[1];if(Math.hypot(dx,dy)>5){moved=true;cv.classList.add('drag')}
 if(moved){const k=57.3/(R*zoom);rot=[rot0[0]+dx*k,Math.max(-90,Math.min(90,rot0[1]-dy*k))];drawGlobe()}});
const up=e=>{if(!ptrs.has(e.pointerId))return;const single=ptrs.size===1;ptrs.delete(e.pointerId);cv.classList.remove('drag');
 if(single&&!moved&&e.type==='pointerup')pickAt(e.offsetX,e.offsetY);if(ptrs.size<2)pinch=null;
 if(ptrs.size===1){const [v]=[...ptrs.values()];st0=v;rot0=[...rot]}};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.9,Math.min(40,zoom*Math.exp(-e.deltaY*.0015)));drawGlobe()},{passive:false});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:[5,0],ArrowRight:[-5,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];if(k){e.preventDefault();rot=[rot[0]+k[0]/zoom*2,Math.max(-90,Math.min(90,rot[1]+k[1]/zoom*2))];drawGlobe()}
 else if(e.key==='Enter'){pickAt(proj.translate()[0],proj.translate()[1])}});
$('zin').onclick=()=>{zoom=Math.min(40,zoom*1.5);drawGlobe()};
$('zout').onclick=()=>{zoom=Math.max(.9,zoom/1.5);drawGlobe()};

/* ---------- search UI ---------- */
const q=$('q'),res=$('res');let items=[],sel=-1,tmr;
function showRes(){
 const v=q.value.trim();if(!v){res.hidden=true;$('sbox').setAttribute('aria-expanded','false');return}
 items=search(v);sel=items.length?0:-1;
 res.innerHTML=items.length?items.map((p,i)=>`<li role="option" id="r${i}" aria-selected="${i===sel}" data-i="${i}"><b>${esc(p.n)}</b><small>${esc(subOf(p))}</small></li>`).join(''):`<li class="msg">${ready?'Fann engan stað sem heitir „'+esc(v)+'“. Prófaðu aðra stafsetningu eða smelltu á hnöttinn.':'Hleð staðalista…'}</li>`;
 res.hidden=false;$('sbox').setAttribute('aria-expanded','true');
}
function choose(i){const p=items[i];if(!p)return;q.value=p.n;res.hidden=true;$('sbox').setAttribute('aria-expanded','false');q.blur();
 if(zoom<3)zoom=3;setPlace({name:p.n,sub:subOf(p),lat:p.lat,lon:p.lon})}
q.addEventListener('input',()=>{clearTimeout(tmr);tmr=setTimeout(showRes,60)});
q.addEventListener('keydown',e=>{if(res.hidden)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;[...res.children].forEach((li,i)=>li.setAttribute('aria-selected',i===sel));q.setAttribute('aria-activedescendant','r'+sel)}
 else if(e.key==='Enter'){e.preventDefault();choose(sel)}else if(e.key==='Escape'){res.hidden=true}});
res.addEventListener('pointerdown',e=>{const li=e.target.closest('li[data-i]');if(li){e.preventDefault();choose(+li.dataset.i)}});
q.addEventListener('blur',()=>setTimeout(()=>{res.hidden=true},150));
q.addEventListener('focus',()=>{if(q.value.trim())showRes()});

/* ---------- dates ---------- */
const shift=n=>{state.date=isoOf(parseD(state.date).t+n*864e5);render()};
$('prev').onclick=()=>shift(-1);$('next').onclick=()=>shift(1);
$('today').onclick=()=>{state.date=localToday();render()};
$('dt').addEventListener('change',e=>{if(/^\d{4}-\d\d-\d\d$/.test(e.target.value)){state.date=e.target.value;render()}});

/* ---------- loading ---------- */
async function getText(url,onp){const r=await fetch(url);if(!r.ok)throw new Error(r.status);const rd=r.body.getReader(),ch=[];let n=0;
 for(;;){const {done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;onp&&onp(n)}
 return new TextDecoder().decode(await new Blob(ch).arrayBuffer())}
function start(data){
 if(data&&data.place&&isFinite(data.place.lat))state.place=data.place;
 if(data&&data.date)state.date=data.date;
 rot=[-state.place.lon,-state.place.lat];
 const ro1=new ResizeObserver(()=>{if(yr){const d=parseD(state.date);const t=noon(state.place.lat,state.place.lon,d.t);drawScene(t.decl,t.alt);drawChart(Math.round((d.t-yr.t0)/864e5))}});ro1.observe($('scene'));ro1.observe($('chart'));
 const ro2=new ResizeObserver(sizeGlobe);ro2.observe($('gbox'));
 render();
 getText('data/land.json',n=>{$('gload').textContent='Hleð korti… '+Math.round(n/1024)+' kB'}).then(t=>{const tp=JSON.parse(t);land=topojson.feature(tp,tp.objects.land);$('gload').remove();drawGlobe()}).catch(()=>{$('gload').textContent='Kortið hlóðst ekki'});
 getText('data/cities.txt').then(t=>{loadCities(t);if(!res.hidden)showRes();window.Sun.onCities?.()}).catch(()=>{ready=true});
}
window.Sun={start,setPlace,state,noon,dayLen,parseD,localToday,search,subOf,nearest,norm,esc,fmt,coordStr,render,deg,dayName,rel,hm,dHm,skyFor,isReady:()=>ready,onCities:null};
}
