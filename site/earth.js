{
/* ===== Þór: Jörðin – tunglið, flóðatafla, jarðhræringar og norðurljós =====
   Tungl og sjávarföll eru reiknuð hér í síðunni. Jarðskjálftar og norðurljósavirkni koma úr data/jord.json (collect.py). */
const {$,esc,cap,one,DAYS,DAYS_S,MON,kmD,ISL,icon,wDesc,tStr,makeMap,setMapMode,mapMode,attachSearch,nameFor,DEF_HOME,st}=window.Thor;
const S=window.Sun,RAD=Math.PI/180;
const sin=d=>Math.sin(d*RAD),cos=d=>Math.cos(d*RAD),mod=(a,n=360)=>((a%n)+n)%n;
const nr=(x,d=1)=>(x<0?'−':'')+Math.abs(x).toFixed(d).replace('.',',');
const HOUR=3600e3,DAY=864e5;
const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const day0=(t=Date.now(),n=0)=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n).getTime()};
const dayDiff=t=>Math.round((day0(t)-day0())/DAY);
const dm=t=>{const d=new Date(t);return d.getDate()+'. '+MON[d.getMonth()]};
const dayWord=t=>{const n=dayDiff(t);return n===0?'í dag':n===1?'á morgun':n===-1?'í gær':DAYS[new Date(t).getDay()]+' '+dm(t)};
const DAYA=['sunnudaginn','mánudaginn','þriðjudaginn','miðvikudaginn','fimmtudaginn','föstudaginn','laugardaginn'];
const dayAcc=t=>Math.abs(dayDiff(t))<2?dayWord(t):DAYA[new Date(t).getDay()]+' '+dm(t);
const dayShort=t=>{const d=new Date(t);return Math.abs(dayDiff(t))<2?dayWord(t):DAYS_S[d.getDay()]+' '+d.getDate()+'. '+['jan.','feb.','mars','apríl','maí','júní','júlí','ágúst','sept.','okt.','nóv.','des.'][d.getMonth()]};
const inDays=n=>n===0?'í dag':n===1?'á morgun':'eftir '+n+' '+(one(n)?'dag':'daga');
const inTime=ms=>{const m=Math.max(0,Math.round(ms/6e4)),h=Math.floor(m/60);return 'eftir '+(h?h+' klst.'+(m%60?' og '+(m%60)+' mín.':''):m+' mín.')};

/* ---------- sól og tungl (Meeus, Astronomical Algorithms) ---------- */
const cent=t=>(t/DAY+2440587.5+70/86400-2451545)/36525;
function sunPos(t){const T=cent(t),M=357.52911+35999.05029*T,L=280.46646+36000.76983*T;
 return {lon:mod(L+(1.914602-.004817*T)*sin(M)+.019993*sin(2*M)+.000289*sin(3*M)-.00569),lat:0,R:149598000*(1.000140-.016708*cos(M))}}
const ML=[[0,0,1,0,6288774,-20905355],[2,0,-1,0,1274027,-3699111],[2,0,0,0,658314,-2955968],[0,0,2,0,213618,-569925],[0,1,0,0,-185116,48888],[0,0,0,2,-114332,-3149],[2,0,-2,0,58793,246158],[2,-1,-1,0,57066,-152138],[2,0,1,0,53322,-170733],[2,-1,0,0,45758,-204586],[0,1,-1,0,-40923,-129620],[1,0,0,0,-34720,108743],[0,1,1,0,-30383,104755],[2,0,0,-2,15327,10321],[0,0,1,2,-12528,0],[0,0,1,-2,10980,79661],[4,0,-1,0,10675,-34782],[0,0,3,0,10034,-23210],[4,0,-2,0,8548,-21636],[2,1,-1,0,-7888,24208],[2,1,0,0,-6766,30824],[1,0,-1,0,-5163,-8379],[1,1,0,0,4987,-16675],[2,-1,1,0,4036,-12831]];
const MB=[[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200]];
function moonPos(t){const T=cent(t),L=218.3164477+481267.88123421*T,Dm=297.8501921+445267.1114034*T,M=357.5291092+35999.0502909*T,Mm=134.9633964+477198.8675055*T,F=93.272095+483202.0175233*T,E=1-.002516*T;
 let l=0,r=0,b=0;for(const [d,m,n,f,a,c] of ML){const x=d*Dm+m*M+n*Mm+f*F,e=m?E:1;l+=a*e*sin(x);r+=c*e*cos(x)}
 for(const [d,m,n,f,a] of MB)b+=a*(m?E:1)*sin(d*Dm+m*M+n*Mm+f*F);
 return {lon:mod(L+l/1e6),lat:b/1e6,dist:385000.56+r/1000}}
/* hæð yfir sjóndeildarhring (gráður); fyrir tunglið er jarðmiðjuhæð leiðrétt fyrir hliðrun */
function altOf(p,t,lat,lon,par=0){const T=cent(t),e=23.4393-.013*T,l=p.lon,b=p.lat;
 const ra=Math.atan2(sin(l)*cos(e)-Math.tan(b*RAD)*sin(e),cos(l))/RAD,dec=Math.asin(sin(b)*cos(e)+cos(b)*sin(e)*sin(l))/RAD;
 const g=mod(280.46061837+360.98564736629*(t/DAY+2440587.5-2451545)),h=Math.asin(sin(lat)*sin(dec)+cos(lat)*cos(dec)*cos(g+lon-ra))/RAD;return h-par*cos(h)}
const sunAlt=(t,lat,lon)=>altOf(sunPos(t),t,lat,lon);
const moonAlt=(t,lat,lon)=>{const p=moonPos(t);return altOf(p,t,lat,lon,Math.asin(6378.14/p.dist)/RAD)};
const elong=t=>mod(moonPos(t).lon-sunPos(t).lon);
function lit(t){const m=moonPos(t),s=sunPos(t),psi=Math.acos(cos(m.lat)*cos(m.lon-s.lon)),i=Math.atan2(s.R*Math.sin(psi),m.dist-s.R*Math.cos(psi));return (1+Math.cos(i))/2}
/* næsti fasi: 0 nýtt, 90 hálft vaxandi, 180 fullt, 270 hálft minnkandi */
function nextPhase(ang,t){let x=t+mod(ang-elong(t))/360*29.530588*DAY;for(let i=0;i<8;i++){let d=mod(ang-elong(x)+180)-180;x+=d/360*29.530588*DAY}return x<t-6e4?nextPhase(ang,t+2*DAY):x}
function riseSet(t0,lat,lon){const r={up:null,down:null};let a=moonAlt(t0,lat,lon)+.83,max=a;
 for(let i=1;i<=144;i++){const t=t0+i*6e5,b=moonAlt(t,lat,lon)+.83;max=Math.max(max,b);if(a<0!==b<0){const x=t-6e5*(b/(b-a));if(b>0)r.up??=x;else r.down??=x}a=b}
 r.always=!r.up&&!r.down&&max>0;r.never=!r.up&&!r.down&&max<=0;return r}
const PH=[[0,'Nýtt tungl'],[90,'Hálft tungl'],[180,'Fullt tungl'],[270,'Hálft tungl']];
/* fasi á almanaksdegi: aðalfasi ef hann fellur á daginn, annars stækkandi eða minnkandi */
function phaseOn(t0){for(const [a,n] of PH){const x=nextPhase(a,t0);if(x<day0(t0,1))return {name:n,ang:a,at:x}}
 const e=elong(t0+DAY/2);return {name:e<180?'Stækkandi tungl':'Minnkandi tungl',ang:e}}
let uid=0;
function moonSVG(e,size,full){const id='mn'+(++uid),R=100,wax=e<180,c=cos(e),rx=Math.abs(c)*R;
 const litP=`M0 ${-R}A${R} ${R} 0 0 1 0 ${R}A${rx.toFixed(2)} ${R} 0 0 ${c>0?0:1} 0 ${-R}Z`;
 const maria=[[-38,-38,30,24],[-12,-52,20,14],[22,-34,20,17],[42,-14,19,22],[66,-22,10,13],[52,16,14,18],[-58,2,22,36],[-34,40,17,14],[-8,34,22,13],[30,-2,14,10]];
 const cr=[[-14,72,7],[-40,-2,5],[-62,-18,3.5],[18,58,4],[40,52,5],[-26,58,4],[10,14,3],[60,48,4]];
 return `<svg class="moon" width="${size}" height="${size}" viewBox="-108 -108 216 216" aria-hidden="true"><defs><radialGradient id="${id}g" cx="-.1" cy="-.1" r="1.15" fx="-.2" fy="-.25" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#fffdf3"/><stop offset=".75" stop-color="#ece4cf"/><stop offset="1" stop-color="#cfc5ab"/></radialGradient>
 <mask id="${id}m"><g ${full?`filter="url(#${id}b)"`:''}><path d="${litP}" fill="#fff" ${wax?'':'transform="scale(-1,1)"'}/></g></mask><clipPath id="${id}c"><circle r="${R}"/></clipPath><filter id="${id}b" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter><filter id="${id}s" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter></defs>
 <circle r="${R}" fill="#2a3558"/>${full?`<circle r="${R}" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.5"/>`:''}
 <g mask="url(#${id}m)" ${full?'':''}><g clip-path="url(#${id}c)"><circle r="${R}" fill="url(#${id}g)"/>
 <g fill="#8f8a80" fill-opacity=".55" ${full?`filter="url(#${id}s)"`:''}>${maria.map(m=>`<ellipse cx="${m[0]}" cy="${m[1]}" rx="${m[2]}" ry="${m[3]}"/>`).join('')}</g>
 ${full?cr.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="#fffdf5" fill-opacity=".75"/><circle cx="${q[0]+.8}" cy="${q[1]+.8}" r="${q[2]*.6}" fill="#b9b09a" fill-opacity=".6"/>`).join(''):''}</g></g></svg>`}

/* ---------- sjávarföll ----------
   Sveiflustuðlar aðalhafnanna eru felldir að töflum Landhelgisgæslunnar 2026 og 2027 og notaðir þegar töflurnar þrýtur.
   Aukahafnir: tímamunur (mín.) og hæðarmunur (m) úr Sjávarfallatöflum 2026, töflu II. */
const TC=[[2,-2,2,0,0,0,1],[2,0,0,0,0,0,0],[2,-3,2,1,0,0,1],[2,0,2,0,0,0,2],[2,-3,4,-1,0,0,1],[2,-4,4,0,0,0,1],[2,-4,2,2,0,0,1],[2,-1,2,-1,0,180,1],[2,0,-1,0,1,0,0],[2,-1,0,1,0,180,1],[1,0,1,0,0,90,3],[1,-2,1,0,0,-90,4],[1,0,-1,0,0,-90,0],[1,-3,1,1,0,-90,4],[0,0,1,0,0,0,0],[0,0,2,0,0,0,0],[4,-4,4,0,0,0,5],[4,-2,2,0,0,0,1],[4,-5,4,1,0,0,5],[6,-4,4,0,0,0,5]];
const MAIN={
 rvk:[2.17,[1.3131,183.2,0.5148,217.5,0.2524,159.5,0.138,216.9,0.0483,171.1,0.0436,119.7,0.0303,142.3,0.0422,192.3,0.0282,215.2,0.0131,189.6,0.1089,116.8,0.0644,62.7,0.0347,114.3,0.0128,4.2,0.0791,230.1,0.0143,189.7,0.0095,213.8,0.0135,241.1,0.0023,240.5,0.0149,23.7]],
 isaf:[1.17,[0.7015,242.8,0.2734,275.4,0.1479,222.7,0.0716,276.7,0.0348,224.6,0.02,182.7,0.018,179.8,0.0238,203.9,0.0122,276.8,0.003,205.5,0.0995,149.2,0.0472,75.2,0.0297,145.7,0.0122,13.6,0.1065,161.0,0.0563,225.0,0.018,353.6,0.0136,37.9,0.0073,344.6,0.0035,175.9]],
 sigl:[0.74,[0.4264,310.0,0.1499,348.3,0.0849,285.4,0.0431,346.0,0.0155,286.9,0.0109,251.3,0.0108,242.5,0.0072,286.5,0.007,306.3,0.0078,318.4,0.0502,142.6,0.0535,67.0,0.0177,132.6,0.0141,3.9,0.0726,163.4,0.0217,329.1,0.0102,38.8,0.0086,113.9,0.004,15.9,0.0088,63.4]],
 djup:[1.2,[0.6532,98.1,0.2564,139.0,0.126,73.0,0.069,141.2,0.0244,74.3,0.019,47.4,0.0153,52.7,0.0185,83.8,0.0116,131.3,0.0049,125.9,0.0629,80.4,0.0872,59.9,0.0267,92.1,0.024,6.8,0.1149,128.1,0.0469,100.9,0.0077,31.0,0.0023,151.9,0.003,354.2,0.004,124.7]],
 thor:[1.48,[1.0263,167.5,0.4205,204.9,0.1911,145.6,0.1152,205.7,0.0031,341.1,0.0256,116.0,0.0184,122.4,0.0275,146.5,0.0228,198.5,0.0153,181.6,0.0875,124.8,0.0602,67.0,0.0271,122.8,0.0094,19.5,0.0956,159.7,0.0127,117.1,0.0072,329.3,0.0066,17.9,0.0037,314.1,0.0133,343.0]]
};
/* meðalhæðir aðalhafna: stórstraumsflóð, smástraumsflóð, smástraumsfjara, stórstraumsfjara */
const MEAN={rvk:[4,3,1.3,.2],isaf:[2.2,1.6,.7,.1],sigl:[1.3,1,.4,.1],djup:[2.2,1.6,.8,.3]};
const PORTS=`Reykjavík|rvk|0|0|0|0|0|64.150|-21.940;Hafnarfjörður|rvk|-2|0|0|0|0|64.067|-21.960;Keflavík|rvk|-2|-.1|-.1|0|0|64.004|-22.555;Sandgerði|rvk|-8|-.3|-.2|-.1|0|64.038|-22.715;Grindavík|rvk|-28|-.7|-.5|-.3|0|63.837|-22.430;Vestmannaeyjar|rvk|-43|-1.3|-1|-.4|0|63.444|-20.270;Þorlákshöfn|thor|0|0|0|0|0|63.855|-21.365;Grundartangi|rvk|4|.1|.1|.1|.1|64.357|-21.780;Akranes|rvk|1|0|0|0|0|64.318|-22.085;Borgarnes|rvk|29|0|-.1|-.1|0|64.536|-21.925;Rif|rvk|29|-.1|0|0|0|64.921|-23.823;Ólafsvík|rvk|28|-.1|-.1|0|0|64.895|-23.708;Grundarfjörður|rvk|29|.1|.1|0|0|64.926|-23.252;Stykkishólmur|rvk|30|.4|.3|.2|.1|65.078|-22.725;Reykhólar|rvk|47|.4|.3|-.1|.1|65.446|-22.215;Flatey|rvk|42|.2|.1|0|-.1|65.372|-22.918;Brjánslækur|rvk|43|.5|.4|.1|.2|65.528|-23.193;Patreksfjörður|isaf|-36|1|.7|.3|.1|65.596|-23.993;Tálknafjörður|isaf|-36|1|.7|.3|.1|65.628|-23.830;Bíldudalur|isaf|-23|.8|.6|.2|0|65.686|-23.598;Þingeyri|isaf|-19|.7|.5|.2|0|65.878|-23.487;Flateyri|isaf|-8|.2|.2|.1|0|66.050|-23.510;Suðureyri|isaf|-8|.2|.1|.1|0|66.130|-23.527;Bolungarvík|isaf|-5|0|0|0|0|66.158|-23.245;Ísafjörður|isaf|0|0|0|0|0|66.072|-23.118;Súðavík|isaf|-9|0|0|0|0|66.031|-22.988;Hólmavík|sigl|-42|.2|.1|.1|0|65.706|-21.672;Hvammstangi|sigl|-37|.2|.1|0|0|65.396|-20.948;Skagaströnd|sigl|-35|.2|.1|0|0|65.823|-20.310;Sauðárkrókur|sigl|-9|0|0|0|0|65.750|-19.640;Siglufjörður|sigl|0|0|0|0|0|66.150|-18.905;Ólafsfjörður|sigl|4|0|0|0|0|66.073|-18.645;Akureyri|sigl|11|.1|0|.1|0|65.685|-18.080;Grímsey|sigl|25|0|0|0|0|66.538|-18.020;Húsavík|sigl|50|0|0|0|0|66.046|-17.345;Kópasker|sigl|55|-.1|0|0|0|66.302|-16.450;Raufarhöfn|sigl|61|.1|0|0|0|66.455|-15.940;Þórshöfn|sigl|66|.1|.2|.1|0|66.199|-15.330;Vopnafjörður|djup|-192|-.7|-.5|-.3|-.1|65.753|-14.825;Borgarfjörður eystri|djup|-180|-.6|-.3|-.2|0|65.528|-13.805;Seyðisfjörður|djup|-136|-.5|-.4|-.2|0|65.262|-13.998;Neskaupstaður|djup|-131|-.7|-.5|-.4|-.2|65.148|-13.690;Eskifjörður|djup|-63|-.3|-.2|-.1|0|65.072|-14.010;Fáskrúðsfjörður|djup|-50|-.4|-.3|-.2|-.1|64.930|-14.008;Stöðvarfjörður|djup|-32|-.4|-.6|-.6|-.5|64.832|-13.868;Djúpivogur|djup|0|0|0|0|0|64.660|-14.280;Höfn|djup|170|-1|-.7|-.4|-.1|64.250|-15.205`.split(';').map(s=>{const p=s.split('|');return {n:p[0],m:p[1],dt:+p[2],dh:p.slice(3,7).map(Number),lat:+p[7],lon:+p[8]}});
function tideRaw(m,t){const T=cent(t),ut=mod(t/HOUR,24)*15,s=218.3164477+481267.88123421*T,h=280.46646+36000.76983*T,p=83.3532465+4069.0137287*T,N=125.04452-1934.136261*T,p1=282.93735+1.71946*T,cN=cos(N),sN=sin(N);
 const f2=1-.037*cN,u2=-2.1*sN,nod=[[1,0],[f2,u2],[1.024+.286*cN,-17.7*sN],[1.006+.115*cN,-8.9*sN],[1.009+.187*cN,10.8*sN],[f2*f2,2*u2]];
 const [z,c]=MAIN[m];let y=z;TC.forEach(([a,b,e,f,g,k,n],i)=>{y+=c[2*i]*nod[n][0]*cos(a*ut+b*s+e*h+f*p+g*p1+k+nod[n][1]-c[2*i+1])});return y}
/* flóð og fjara í aðalhöfn: opinberar töflur Landhelgisgæslunnar (data/flod.json) þar sem þær ná, annars reiknað */
let FL=null,FLdone=false;const TAB={};
function loadTab(){for(const [m,v] of Object.entries(FL.p)){let t=v.t;TAB[m]=v.h.map((h,i)=>{if(i)t+=v.d[i-1];return {t:t*6e4,h:h/10,hi:i?h>v.h[i-1]:h>v.h[1]}})}}
function mainExt(m,t0,t1){const T=TAB[m];if(T&&t0>=T[0].t&&t1<=T[T.length-1].t)return T.filter(e=>e.t>=t0&&e.t<t1);
 const o=[],step=9e5;let a=tideRaw(m,t0-step),b=tideRaw(m,t0);
 for(let t=t0;t<=t1;t+=step){const c=tideRaw(m,t+step);if((b>=a&&b>c)||(b<=a&&b<c)){const x=t+(a-c)/(2*(a-2*b+c))*step;if(x>=t0&&x<t1)o.push({t:x,h:tideRaw(m,x),hi:b>=a})}a=b;b=c}
 return o}
/* flóð og fjara í höfn á tímabili: [{t,h,hi}] */
function extremes(port,t0,t1){const dt=port.dt*6e4,M=MEAN[port.m];
 return mainExt(port.m,t0-dt,t1-dt).map(({t,h,hi})=>{
   if(M){const [i,j]=hi?[0,1]:[3,2],f=Math.max(-.5,Math.min(1.5,(h-M[j])/(M[i]-M[j])));h+=port.dh[j]+f*(port.dh[i]-port.dh[j])}
   return {t:t+dt,h,hi}})}
/* sjávarhæð á milli flóðs og fjöru (kósínuferill milli útgilda) */
function levelAt(ex,t){for(let i=1;i<ex.length;i++)if(t<=ex[i].t&&t>=ex[i-1].t){const a=ex[i-1],b=ex[i];return a.h+(b.h-a.h)*(1-Math.cos(Math.PI*(t-a.t)/(b.t-a.t)))/2}return null}
const portNear=(lat,lon)=>PORTS.map(p=>({p,d:kmD([lon,lat],[p.lon,p.lat])})).sort((a,b)=>a.d-b.d)[0];
/* næsti stórstraumur / smástraumur: dagur með mestan / minnstan mun flóðs og fjöru */
function springs(port){const t0=day0(Date.now(),-2),ex=extremes(port,t0,t0+20*DAY),v=[];for(let i=0;i<19;i++){const a=t0+i*DAY,q=ex.filter(e=>e.t>=a-6*HOUR&&e.t<a+30*HOUR),hi=q.filter(e=>e.hi),lo=q.filter(e=>!e.hi),m=x=>x.reduce((s,e)=>s+e.h,0)/x.length;v.push(m(hi)-m(lo))}
 let sp=null,np=null;for(let i=2;i<18;i++){if(sp==null&&v[i]>=v[i-1]&&v[i]>v[i+1])sp=i;if(np==null&&v[i]<=v[i-1]&&v[i]<v[i+1])np=i}return {sp:sp==null?null:t0+sp*DAY+DAY/2,np:np==null?null:t0+np*DAY+DAY/2}}
/* línurit yfir sjávarhæð; t0..t1, stórir tímar við hvert flóð og fjöru */
function tideChart(svg,port,t0,t1,now,small){const w=svg.clientWidth,h=svg.clientHeight;if(!w)return;const ex=extremes(port,t0-14*HOUR,t1+14*HOUR),id='tg'+(++uid);
 const hs=ex.map(e=>e.h),lo=Math.min(0,...hs)-.15,hi=Math.max(...hs)+.1,top=small?30:54,bot=h-(small?26:58);const X=t=>(t-t0)/(t1-t0)*w,Y=v=>top+(hi-v)/(hi-lo)*(bot-top);
 let d='';for(let x=0;x<=w;x+=3){const v=levelAt(ex,t0+x/w*(t1-t0));d+=(d?'L':'M')+x+' '+Y(v).toFixed(1)}
 const last=levelAt(ex,t1);d+='L'+w+' '+Y(last).toFixed(1);
 let o=`<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2f80ed" stop-opacity=".75"/><stop offset="1" stop-color="#0f3f8f" stop-opacity=".85"/></linearGradient></defs><path d="${d}L${w} ${h}L0 ${h}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="var(--blue)" stroke-width="3"/>`;
 if(!small)for(let q=0;q<=24;q+=3){const t=t0+q*HOUR;if(t>t1)break;const x=X(t);o+=`<text x="${Math.max(4,Math.min(w-4,x))}" y="${h-10}" text-anchor="${q===0?'start':q===24?'end':'middle'}" font-size="14" fill="#fff" fill-opacity=".85">${w<480&&q%6?'':String(q).padStart(2,'0')}</text>`}
 for(const e of ex){if(e.t<t0||e.t>t1)continue;const x=X(e.t),y=Y(e.h),an=x<48?'start':x>w-48?'end':'middle',tx=an==='middle'?x:an==='start'?4:w-4;
  if(small){o+=`<circle cx="${x}" cy="${y}" r="4.5" fill="#fff" stroke="var(--blue)" stroke-width="2.5"/>`;if(e.hi)o+=`<text x="${tx}" y="${y-11}" text-anchor="${an}" font-size="14" font-weight="700" fill="currentColor">${hm(e.t)}</text>`;else o+=`<text x="${tx}" y="${Math.min(h-6,y+22)}" text-anchor="${an}" font-size="14" font-weight="700" fill="#fff">${hm(e.t)}</text>`}
  else o+=`<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="var(--blue)" stroke-width="3"/>`+(e.hi?`<text x="${tx}" y="${y-32}" text-anchor="${an}" font-size="18" font-weight="800" fill="currentColor">${hm(e.t)}</text><text x="${tx}" y="${y-14}" text-anchor="${an}" font-size="14" fill="currentColor">Flóð ${nr(e.h)} m</text>`:`<text x="${tx}" y="${y+26}" text-anchor="${an}" font-size="18" font-weight="800" fill="#fff" paint-order="stroke" stroke="#17427f" stroke-width="3">${hm(e.t)}</text><text x="${tx}" y="${y+43}" text-anchor="${an}" font-size="14" fill="#fff" paint-order="stroke" stroke="#17427f" stroke-width="3">Fjara ${nr(e.h)} m</text>`)}
 if(now>=t0&&now<=t1){const x=X(now),y=Y(levelAt(ex,now));o+=`<line x1="${x}" x2="${x}" y1="${small?14:18}" y2="${h}" stroke="var(--acc)" stroke-width="2" stroke-dasharray="3 4"/><circle cx="${x}" cy="${y}" r="${small?7:9}" fill="var(--acc)" stroke="#fff" stroke-width="3"/>`;if(!small||1)o+=`<text x="${Math.max(18,Math.min(w-18,x))}" y="${small?11:14}" text-anchor="middle" font-size="14" font-weight="800" fill="var(--acc)">Núna</text>`}
 svg.innerHTML=o}
function tideNow(port){const n=Date.now(),ex=extremes(port,n-14*HOUR,n+30*HOUR),nx=ex.filter(e=>e.t>n);return {h:levelAt(ex,n),up:nx[0].hi,next:nx[0],hi:nx.find(e=>e.hi),lo:nx.find(e=>!e.hi)}}

/* ---------- gögn: jarðskjálftar og norðurljósavirkni ---------- */
let J=null,Jbad=false;
/* q: [tími (s), stærð, dýpi, breidd, lengd, svæði, tegund (e skjálfti, x sprenging), óyfirfarinn] · kp: [tími (klst.), gildi] */
function fromApi(g){return g.features.filter(f=>f.properties&&f.geometry&&f.properties.magnitude!=null&&/^(earthquake|explosion)$/.test(f.properties.type||'earthquake')).map(f=>{const p=f.properties,c=f.geometry.coordinates;return [Math.round(Date.parse(/Z|[+-]\d\d:?\d\d$/.test(p.time)?p.time:p.time+'Z')/1000),p.magnitude,p.depth,c[1],c[0],p.region||'',p.type==='explosion'?'x':'e',p.evaluation_mode==='automatic'?1:0]})}
async function loadJ(){try{const r=await fetch('data/flod.json');if(r.ok){FL=await r.json();loadTab()}}catch(e){}FLdone=true;redraw();
 try{const r=await fetch('data/jord.json?t='+Math.floor(Date.now()/600e3));if(!r.ok)throw new Error(r.status);J=await r.json()}catch(e){Jbad=true}
 if(!J||!J.q||!J.kp)Jbad=true;
 redraw();
 // nýjustu skjálftar beint frá Veðurstofunni þegar vafrinn nær sambandi, annars gilda gögnin frá síðustu uppfærslu
 try{const r=await fetch('https://api.vedur.is/quakes/events');if(r.ok){const q=fromApi(await r.json());if(q.length){J=J||{};J.q=q;redraw()}}}catch(e){}
 try{const r=await fetch('https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json');if(r.ok){const k=(await r.json()).map(x=>[Date.parse(x.time_tag+'Z')/HOUR,+x.kp]);if(k.length&&k.every(x=>isFinite(x[0])&&isFinite(x[1]))){J=J||{};J.kp=k;redraw()}}}catch(e){}}
const quakes=()=>[...J.q].sort((a,b)=>b[0]-a[0]);
const REGION={'Iceland Region':'Á hafi við Ísland'};
const qReg=q=>REGION[q[5]]||q[5]||'Ísland';
const HOF=['norður','norðaustur','austur','suðaustur','suður','suðvestur','vestur','norðvestur'];
function qNear(q){const n=S.nearest(q[3],q[4]);if(!n||n.p.c!=='IS'||n.d>250)return '';if(n.d<2)return 'Við '+n.p.n;const b=mod(Math.atan2((q[4]-n.p.lon)*cos(q[3]),q[3]-n.p.lat)/RAD);return Math.round(n.d)+' km í '+HOF[Math.round(b/45)%8]+' frá: '+n.p.n}
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<60?'fyrir '+m+' mín.':m<24*60?'fyrir '+Math.round(m/60)+' klst.':dayWord(t)};
const qCol=t=>{const h=(Date.now()-t)/HOUR;return h<=4?'#c81e1e':h<=24?'#f07c1b':h<=48?'#e6b400':'#2f6fd6'};
const magWord=m=>m<2?'Finnst yfirleitt ekki':m<3?'Finnst stundum nálægt upptökum':m<4?'Finnst vel nálægt upptökum':m<5?'Finnst víða':'Öflugur, finnst mjög víða';

/* ---------- norðurljós ---------- */
const CH=[['Engar líkur','#8a94a3'],['Litlar líkur','#8a94a3'],['Nokkrar líkur','#e6b400'],['Góðar líkur','#1f9d55']];
const kpAt=h=>{if(!J||!J.kp)return null;let v=null;for(const [t,k] of J.kp)if(t<=h&&h<t+3)v=k;return v};
const kpWord=k=>k==null?'óþekkt':k<1.5?'lítil':k<3?'nokkur':k<5?'mikil':'mjög mikil';
function skyF(c){if(!c)return .1;c=c.replace(/_(day|night|polartwilight)$/,'');return c==='clearsky'?1:c==='fair'?.85:c==='partlycloudy'?.5:/showers/.test(c)?.3:c==='cloudy'?.1:.03}
function skyWord(c){const f=skyF(c);return f>=.85?'Heiðskírt að mestu':f>=.5?'Skýjað að hluta':f>=.3?'Skýjað með köflum og él eða skúrir':'Skýjað'}
/* líkur á klukkustund: myrkur × virkni × skýjafar (0–1) */
function chance(pt,i){const L=Thor.L,h=L.ax[i],a=sunAlt(h*HOUR,pt.la,pt.lo),dark=a<-9?1:a<-6?.5:0,k=kpAt(h);if(k==null||!dark)return {s:0,dark,k};
 const act=k<1?.25:k<2?.45:k<3?.65:k<4?.85:1;return {s:dark*act*skyF(L.sy[pt.S[i]]),dark,k}}
const lev=s=>s>=.55?3:s>=.25?2:1;
/* nótt n: frá hádegi dags til hádegis þess næsta (0 = kvöldið í kvöld, eða nóttin sem er að líða) */
function night(pt,n){const L=Thor.L,now=Date.now(),base=day0(now,new Date(now).getHours()<8?n-1:n)+12*HOUR,ix=[];L.ax.forEach((h,i)=>{const t=h*HOUR;if(t>=base&&t<base+DAY&&t>now-HOUR&&i<pt.S.length&&sunAlt(t,pt.la,pt.lo)<-6)ix.push(i)});
 let best=null;const v=ix.map(i=>{const c={i,...chance(pt,i)};if(c.k!=null&&(!best||c.s>best.s))best=c;return c});return {ix,v,best,base,lv:!ix.length?0:best?lev(best.s):null}}
const nightName=n=>{const early=new Date().getHours()<8;return n===0?(early?'Í nótt':'Í kvöld'):n===1&&!early?'Annað kvöld':cap(DAYS_S[new Date(day0(Date.now(),early?n-1:n)).getDay()])+' kvöld'};
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const auroraArt=`<svg class="aart" viewBox="0 86 600 214" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="au1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7b5cff" stop-opacity="0"/><stop offset=".45" stop-color="#4ff0b0" stop-opacity=".5"/><stop offset="1" stop-color="#5bffa8" stop-opacity="0"/></linearGradient><filter id="au2" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="11"/></filter></defs>${[...Array(46)].map((_,i)=>`<circle cx="${Math.round(rnd(i)*600)}" cy="${86+Math.round(rnd(i+99)*140)}" r="${i%4?1:1.7}" fill="#fff" fill-opacity="${.3+(i%5)/9}"/>`).join('')}<g filter="url(#au2)" fill="url(#au1)"><path d="M-20 60C90 -10 150 120 270 60S470 -20 620 50V190C500 120 420 240 290 190S90 150 -20 220Z"/><path d="M-20 150C120 90 200 210 330 130S520 60 620 130V230C500 200 430 250 330 215S120 260 -20 235Z" opacity=".8"/></g><path d="M0 300V262L60 240 110 256 170 222 230 252 300 236 350 254 420 214 480 250 540 232 600 256V300Z" fill="#060c1c"/></svg>`;

/* ================= SÍÐUR ================= */
const pl=()=>st.earth||st.home,home0=()=>ISL(pl())?pl():DEF_HOME;
const tn=()=>{const p=home0();let b=null,d=1e9;for(const q of Thor.L.p){if(q.k!=='t')continue;const x=kmD([p.lon,p.lat],[q.lo,q.la]);if(x<d){d=x;b=q}}return b};
const setPl=p=>{st.earth={name:p.name,lat:p.lat,lon:p.lon};redraw()};
const search=(id,ice)=>attachSearch($(id+'q'),$(id+'res'),setPl,ice);
const row=(a,b)=>`<div><dt>${a}</dt><dd>${b}</dd></div>`;

/* ---- Tunglið ---- */
function moonFacts(p){const n=Date.now(),t0=day0(),ph=phaseOn(t0),e=elong(n),full=nextPhase(180,n),nw=nextPhase(0,n);return {n,ph,e,full,nw,wax:e<180,lit:lit(n),fd:dayDiff(full),nd:dayDiff(nw),rs:riseSet(t0,p.lat,p.lon),dist:moonPos(n).dist}}
const chip=f=>`<span class="echip"><i class="${f.wax?'':'dn'}">${f.wax?'↑':'↓'}</i>${f.wax?'Stækkandi':'Minnkandi'}</span>`;
const rsText=r=>r.always?'Á lofti allan sólarhringinn':r.never?'Kemur ekki upp í dag':null;
const pMoon={init(){search('mo',false)},draw(){const p=pl(),f=moonFacts(p);$('moName').textContent=p.name;
 const r=rsText(f.rs);
 $('moNow').innerHTML=`<div class="mopic">${moonSVG(f.e,210,true)}</div><div><div class="mohead">${f.ph.name}</div>${chip(f)}<p>${nr(f.lit*100,0)}% af tunglinu er upplýst.${f.ph.at?' '+f.ph.name+(f.ph.at<f.n?' var':' verður')+' í dag kl. '+hm(f.ph.at)+'.':''}</p></div>`;
 $('moNext').innerHTML=`<h2>Næsta fulla tungl</h2><div class="enum num">${f.fd===0?'Í dag':f.fd===1?'Á morgun':f.fd+' '+(one(f.fd)?'dagur':'dagar')}</div><p class="vt">${cap(DAYS[new Date(f.full).getDay()])} ${dm(f.full)} kl. ${hm(f.full)}</p>
  <dl class="edl">${row('Næsta nýja tungl',dm(f.nw)+' <small>'+inDays(f.nd)+'</small>')}${r?row('Í dag',r):row('Tunglið kemur upp',f.rs.up?'kl. '+hm(f.rs.up):'ekki í dag')+row('Tunglið sest',f.rs.down?'kl. '+hm(f.rs.down):'ekki í dag')}${row('Fjarlægð frá jörðu',Math.round(f.dist/1000).toString()+'.000 km')}</dl>`;
 let o='';const t0=day0();for(let i=0;i<28;i++){const t=day0(t0,i),h=phaseOn(t),d=new Date(t);o+=`<li class="${h.at?'key':''}${i===0?' tod':''}"><span>${i===0?'Í dag':cap(DAYS_S[d.getDay()])+' '+d.getDate()+'.'}</span>${moonSVG(h.at?h.ang===180?179.9:h.ang||.1:elong(t+DAY/2),54)}<b>${h.at?h.name:''}</b></li>`}$('moCal').innerHTML=o}};

/* ---- Flóðatafla ---- */
let tMap=null,tDay=0;
const pTide={init(){search('ti',true);tMap=makeMap($('tiMap'),{layers:['pts'],onPick:ll=>{if(ISL(ll)){const q=portNear(ll.lat,ll.lon).p;setPl({name:q.n,lat:q.lat,lon:q.lon})}}});
  tMap.lay.pts.on('click',ev=>{const g=ev.target.closest('[data-i]');if(!g)return;ev.stopPropagation();const q=PORTS[+g.dataset.i];setPl({name:q.n,lat:q.lat,lon:q.lon})});
  tMap.onZoom=()=>this.pts();tMap.onFit=()=>this.pts();$('tizin').onclick=()=>tMap.zin();$('tizout').onclick=()=>tMap.zout();
  $('tiPrev').onclick=()=>{tDay=Math.max(-1,tDay-1);this.day()};$('tiNext').onclick=()=>{tDay=Math.min(30,tDay+1);this.day()};$('tiToday').onclick=()=>{tDay=0;this.day()};
  new ResizeObserver(()=>this.day()).observe($('tiChart'))},
 port:PORTS[0],
 draw(){if(!FLdone)return;const p=home0(),q=portNear(p.lat,p.lon);this.port=q.p;$('tiName').textContent=q.p.n;$('tiWhy').textContent=q.p.n!==p.name?'Næsta höfn við '+p.name:'';
  const f=tideNow(q.p),n=Date.now(),s=springs(q.p);
  const two=[f.hi,f.lo].sort((a,b)=>a.t-b.t);
  $('tiNow').innerHTML=`<h2>Sjávarstaða núna</h2><div class="tinow"><div class="enum num">${nr(f.h)} m</div><span class="echip"><i class="${f.up?'':'dn'}">${f.up?'↑':'↓'}</i>${f.up?'Það flæðir að':'Það fellur út'}</span></div>
   <div class="titwo">${two.map(e=>`<div class="${e.hi?'hi':'lo'}"><span>${e.hi?'Næsta flóð':'Næsta fjara'}</span><b class="num">${hm(e.t)}</b><small>${dayDiff(e.t)===1?'á morgun, ':''}${inTime(e.t-n)}</small><small>${nr(e.h)} metrar</small></div>`).join('')}</div>
   <p class="vt">${s.sp?'Stórstreymt '+dayAcc(s.sp)+': þá er munur flóðs og fjöru mestur.':''}${s.np?' Smástreymt '+dayAcc(s.np)+'.':''}</p>`;
  let o='';for(let i=0;i<7;i++){const a=day0(n,i),ex=extremes(q.p,a,day0(n,i+1)),c=h=>ex.filter(e=>e.hi===h).map(e=>`<span><b>${hm(e.t)}</b> <small>${nr(e.h)} m</small></span>`).join('');o+=`<tr><td>${i===0?'Í dag':i===1?'Á morgun':cap(DAYS[new Date(a).getDay()])}<small>${dm(a)}</small></td><td>${c(true)}</td><td>${c(false)}</td></tr>`}
  $('tiTab').innerHTML='<thead><tr><th>Dagur</th><th>Flóð</th><th>Fjara</th></tr></thead><tbody>'+o+'</tbody>';
  this.day();if(!tMap.view||tMap.last!==q.p.n){tMap.last=q.p.n;tMap.zoomTo(q.p.lon,q.p.lat,2.4)}this.pts()},
 day(){if(!FLdone)return;const a=day0(Date.now(),tDay);$('tiDay').textContent=(tDay===0?'Í dag, ':tDay===1?'Á morgun, ':tDay===-1?'Í gær, ':cap(DAYS[new Date(a).getDay()])+' ')+dm(a);$('tiToday').hidden=tDay===0;tideChart($('tiChart'),this.port,a,day0(Date.now(),tDay+1),Date.now())},
 pts(){const m=tMap,k=m.k,pl0=[];let o='';const ord=[this.port,...PORTS.filter(q=>q!==this.port)];for(const q of ord){const [x,y]=m.proj([q.lon,q.lat]),sel=q===this.port,sx=x*k,sy=y*k,w=q.n.length*8.2+26;const hit=pl0.some(r=>Math.abs(r[0]-sx)<(r[2]+w)/2&&Math.abs(r[1]-sy)<30);if(!hit)pl0.push([sx,sy,w]);
   o=`<g transform="translate(${x},${y}) scale(${1/k})" class="hbr${sel?' sel':''}" data-i="${PORTS.indexOf(q)}"><circle r="22" fill="transparent"/><circle class="d" r="${sel?10:7}"/>${hit?'':Thor.nmLabel(q.n,sel?27:23)}</g>`+o}m.lay.pts.html(o)}};

/* ---- Jarðhræringar ---- */
let qMap=null,qH=48,qM=-9,qN=12;
const pQuake={init(){qMap=makeMap($('quMap'),{layers:['pts'],onPick(){}});qMap.onZoom=()=>this.pts();qMap.onFit=()=>this.pts();$('quzin').onclick=()=>qMap.zin();$('quzout').onclick=()=>qMap.zout();
  qMap.lay.pts.on('click',ev=>{const g=ev.target.closest('[data-q]');if(!g)return;ev.stopPropagation();this.sel=+g.dataset.q;this.pts();this.info()});
  for(const [id,set] of [['quT',v=>qH=v],['quS',v=>qM=v]])$(id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;set(+b.dataset.v);for(const c of $(id).children)c.setAttribute('aria-pressed',c===b);qN=12;this.sel=null;this.draw()});
  $('quList').addEventListener('click',e=>{const l=e.target.closest('[data-q]');if(!l)return;this.sel=+l.dataset.q;const q=this.byT(this.sel);qMap.zoomTo(q[4],q[3],5);this.pts();this.info();$('quMap').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'})});
  $('quMore').onclick=()=>{qN+=20;this.list()}},
 sel:null,f:[],byT(t){return this.f.find(q=>q[0]===t)},
 draw(){if(!J||!J.q){$('quHead').innerHTML=`<p class="wait">${Jbad?'Ekki tókst að sækja jarðskjálfta.':'Sæki jarðskjálfta…'}</p>`;return}
  const n=Date.now(),all=quakes().filter(q=>q[6]==='e');const d1=all.filter(q=>n-q[0]*1000<DAY),mx=a=>a.reduce((m,q)=>!m||q[1]>m[1]?q:m,null),b1=mx(d1),b7=mx(all);
  $('quHead').innerHTML=`<h2>Síðasti sólarhringur</h2><div class="enum num">${d1.length} ${one(d1.length)?'skjálfti':'skjálftar'}</div>${b1?this.bigQ('Stærsti síðasta sólarhring',b1):''}${b7&&b7!==b1?this.bigQ('Stærsti síðustu 7 daga',b7):''}`;
  this.f=quakes().filter(q=>n-q[0]*1000<qH*HOUR&&q[1]>=qM);this.list();this.pts();this.info()},
 bigQ:(t,q)=>`<div class="qbig"><span class="qm" style="--c:${qCol(q[0]*1000)}">${nr(q[1])}</span><div><small>${t}</small><b>${esc(qReg(q))}</b><small>${cap(dayWord(q[0]*1000))} kl. ${hm(q[0]*1000)} · ${magWord(q[1])}</small></div></div>`,
 list(){const a=this.f;$('quCount').textContent=a.length+' '+(one(a.length)?'skjálfti':'skjálftar')+' á listanum, nýjasti efst';$('quList').innerHTML=a.slice(0,qN).map(q=>{const t=q[0]*1000,near=qNear(q);return `<li data-q="${q[0]}" role="button" tabindex="0"><span class="qm" style="--c:${qCol(t)}">${nr(q[1])}</span><div><b>${esc(qReg(q))}${q[6]==='x'?' (sprenging)':''}</b><small>${near?esc(near)+' · ':''}${nr(q[2]||0,0)} km dýpi${q[7]?' · óyfirfarið':''}</small></div><span class="st">${cap(dayShort(t))}<small>kl. ${hm(t)}</small></span></li>`}).join('')||'<li class="msg">Enginn skjálfti fannst með þessu vali.</li>';$('quMore').hidden=a.length<=qN},
 pts(){if(!qMap)return;const k=qMap.k;qMap.lay.pts.html([...this.f].reverse().sort((a,b)=>(a[0]===this.sel)-(b[0]===this.sel)).map(q=>{const [x,y]=qMap.proj([q[4],q[3]]),r=Math.max(5,4+Math.max(0,q[1])**1.45*2.3),s=q[0]===this.sel;return `<g transform="translate(${x},${y}) scale(${1/k})" class="qk" data-q="${q[0]}"><circle r="${Math.max(16,r)}" fill="transparent"/><circle r="${r}" fill="${qCol(q[0]*1000)}" fill-opacity=".72" stroke="${s?'#0f1722':'#fff'}" stroke-width="${s?4:1.6}"/>${q[1]>=3?`<text y="5" text-anchor="middle" class="qt">${nr(q[1])}</text>`:''}</g>`}).join(''))},
 info(){const q=this.sel&&this.byT(this.sel);$('quInfo').innerHTML=q?`<b>${nr(q[1])} · ${esc(qReg(q))}</b> ${cap(dayWord(q[0]*1000))} kl. ${hm(q[0]*1000)}`:'Smelltu á hring til að sjá skjálftann. Stærri hringur er stærri skjálfti.'}};

/* ---- Norðurljós ---- */
let aMap=null,aN=0;
const pAur={init(){search('au',true);aMap=makeMap($('auMap'),{layers:['pts'],onPick:ll=>{if(ISL(ll)){const n=nameFor(ll.lat,ll.lon);setPl({name:n.name,lat:ll.lat,lon:ll.lon})}}});aMap.onZoom=()=>this.pts();aMap.onFit=()=>this.pts();$('auzin').onclick=()=>aMap.zin();$('auzout').onclick=()=>aMap.zout();
  aMap.lay.pts.on('click',ev=>{const g=ev.target.closest('[data-t]');if(!g)return;ev.stopPropagation();const q=Thor.L.p[+g.dataset.t];setPl({name:q.n,lat:q.la,lon:q.lo})});
  $('auArt').innerHTML=auroraArt;$('auNights').addEventListener('click',e=>{const b=e.target.closest('button');if(b){aN=+b.dataset.v;this.draw()}})},
 draw(){if(!Thor.L){$('auNow').innerHTML='<p>Sæki spá…</p>';return}
  const p=tn(),v=night(p,aN);$('auName').textContent=home0().name;
  $('auNights').innerHTML=[0,1,2].map(n=>`<button data-v="${n}" aria-pressed="${n===aN}">${nightName(n)}</button>`).join('');
  $('auNow').innerHTML=auText(p,v,aN,true);
  const step=Math.max(1,Math.ceil(v.v.length/6)),sh=v.v.filter((_,i)=>i%step===0).slice(0,7);
  $('auHours').innerHTML=sh.length?sh.map(c=>{const l=c.k==null?null:lev(c.s);return `<li><span>kl. ${hm(Thor.L.ax[c.i]*HOUR)}</span>${icon(Thor.L.sy[p.S[c.i]],46)}<b style="--c:${l==null?'#8a94a3':CH[l][1]}">${l==null?'Vantar':CH[l][0].replace(' líkur','')}</b><small>Virkni ${c.k==null?'–':nr(c.k,0)}</small></li>`}).join(''):'<li class="msg">Of bjart er fyrir norðurljós þessa nótt.</li>';
  this.pts()},
 pts(){if(!aMap||!Thor.L)return;const m=aMap,k=m.k,L=Thor.L,pl0=[],me=tn();let o='';const tw=L.p.map((q,i)=>[q,i]).filter(([q])=>q.k==='t'),big=['Reykjavík','Akureyri','Ísafjörður','Egilsstaðir','Höfn','Vík','Húsavík','Blönduós','Stykkishólmur','Kirkjubæjarklaustur'];tw.sort((a,b)=>(b[0]===me)-(a[0]===me)||(big.includes(b[0].n))-(big.includes(a[0].n)));
  for(const [q,i] of tw){const [x,y]=m.proj([q.lo,q.la]),sx=x*k,sy=y*k,sel=q===me,w=q.n.length*8.2+22;if(pl0.some(r=>Math.abs(r[0]-sx)<(r[2]+w)/2&&Math.abs(r[1]-sy)<48))continue;pl0.push([sx,sy,w]);const l=night(q,aN).lv;o=`<g transform="translate(${x},${y}) scale(${1/k})" class="aup" data-t="${i}"><circle r="${sel?15:11}" fill="${l==null?'#8a94a3':CH[l][1]}" stroke="${sel?'#ff5a36':'#fff'}" stroke-width="${sel?4:2.5}"/>${Thor.nmLabel(q.n,sel?31:26)}</g>`+o}m.lay.pts.html(o)}};
function auText(p,v,n,long){const c=v.best;if(v.lv===0)return `<div class="verdict"><span class="dot" style="--c:#8a94a3"></span>Of bjart</div><p class="vt">Næturnar eru of bjartar fyrir norðurljós. Þau sjást aftur þegar dimmir seint í ágúst.</p>`;
 if(v.lv==null)return `<div class="verdict">Spá vantar</div><p class="vt">Spá um virkni norðurljósa er ekki tiltæk fyrir þessa nótt.</p>`;
 const L=Thor.L,sy=L.sy[p.S[c.i]],t=L.ax[c.i]*HOUR,w=CH[v.lv];
 const why=v.lv===1?(skyF(sy)<=.3?'Of skýjað er til að norðurljós sjáist vel.':'Lítil virkni er í norðurljósunum.'):'Best er að líta til himins um kl. '+hm(t)+'.';
 return `<div class="verdict" style="--c:${long?'#fff':v.lv===1?'var(--mut)':w[1]}"><span class="dot" style="--c:${w[1]}"></span>${w[0]}</div><p class="vt">${why}</p>`+(long?`<dl class="edl">${row('Virkni',cap(kpWord(c.k))+' <small>Kp '+nr(c.k,0)+' af 9</small>')}${row('Skýjafar',skyWord(sy))}${row('Tunglsljós',(m=>m>.8?'Bjart tungl, dauf ljós sjást verr':m>.3?'Nokkurt':'Lítið')(moonAlt(t,p.la,p.lo)>0?lit(t):0))}</dl>`:`<p class="vt">Virkni: ${kpWord(c.k)}. Skýjafar: ${skyWord(sy).toLowerCase()}.</p>`)}

/* ================= FORSÍÐA ================= */
function home(){const p=st.home;
 const f=moonFacts(p),r=rsText(f.rs);
 $('hMoon').innerHTML=`<div class="ehome"><div class="mobg">${moonSVG(f.e,104,true)}</div><div><div class="ehead">${f.ph.name}</div>${chip(f)}</div></div><p class="vt">${f.fd===0?'Tunglið verður fullt í dag kl. '+hm(f.full)+'.':'Næst verður fullt tungl '+inDays(f.fd)+', '+dm(f.full)+'.'}</p><p class="vt">${r?'Tunglið '+(f.rs.always?'er á lofti allan sólarhringinn':'kemur ekki upp í dag')+'.':(f.rs.up?'Kemur upp kl. '+hm(f.rs.up)+'. ':'')+(f.rs.down?'Sest kl. '+hm(f.rs.down)+'.':'')}</p>`;
 const ip=ISL(p)?p:DEF_HOME,q=portNear(ip.lat,ip.lon).p;if(FLdone){const t=tideNow(q),two=[t.hi,t.lo].sort((a,b)=>a.t-b.t);
 $('hTidePort').textContent=q.n;$('hTide').innerHTML=`<div class="htide">${two.map(e=>`<div><span>${e.hi?'Næsta flóð':'Næsta fjara'}</span><b class="num">${hm(e.t)}</b></div>`).join('')}</div><span class="echip"><i class="${t.up?'':'dn'}">${t.up?'↑':'↓'}</i>${t.up?'Það flæðir að':'Það fellur út'}</span><svg id="hTideSvg" role="img" aria-label="Sjávarhæð í dag"></svg>`;
 tideChart($('hTideSvg'),q,day0(),day0(Date.now(),1),Date.now(),true)}
 if(!J||!J.q)$('hQuake').innerHTML=`<p class="wait">${Jbad?'Ekki tókst að sækja jarðskjálfta.':'Sæki jarðskjálfta…'}</p>`;
 else{const n=Date.now(),all=quakes().filter(x=>x[6]==='e'),d=all.filter(x=>n-x[0]*1000<DAY),mx=a=>a.reduce((m,x)=>!m||x[1]>m[1]?x:m,null),b1=mx(d),b7=mx(all);$('hQuake').innerHTML=`<div class="ehead">${d.length} ${one(d.length)?'skjálfti':'skjálftar'}</div><p class="src">Síðasta sólarhring</p>${b1?pQuake.bigQ('Stærsti síðasta sólarhring',b1):''}${b7&&b7!==b1?pQuake.bigQ('Stærsti síðustu 7 daga',b7):''}`}
 if(!Thor.L)$('hAur').innerHTML='<p class="wait">Sæki spá…</p>';
 else if(!J||!J.kp)$('hAur').innerHTML=`<p class="wait">${Jbad?'Ekki tókst að sækja norðurljósaspá.':'Sæki spá…'}</p>`;
 else{const s=st.earth;st.earth=null;const pt=tn();st.earth=s;$('hAurN').textContent=nightName(0)+', '+ip.name;$('hAur').innerHTML=auText(pt,night(pt,0),0,false)}
}
const PAGES={tunglid:pMoon,flodatafla:pTide,jardhraeringar:pQuake,nordurljos:pAur},inited={};
function draw(tab){if(tab==='')home();const p=PAGES[tab];if(!p)return;if(!inited[tab]){inited[tab]=true;p.init()}p.draw()}
function redraw(){draw(st.tab)}
/* farið af síðu: hver undirsíða byrjar aftur á stað forsíðunnar og deginum í dag */
function leave(){st.earth=null;tDay=0;aN=0;for(const m of [tMap,aMap])if(m)m.view=null;if(qMap)pQuake.sel=null}
new ResizeObserver(()=>{if(st.tab==='')home()}).observe(document.querySelector('.hgrid'));
$('quList').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.q)e.target.click()});
setInterval(redraw,60e3);
window.Earth={draw,leave,fit(){for(const m of [tMap,qMap,aMap])m?.fit()},test:{elong,nextPhase,moonPos,riseSet,lit,extremes,PORTS,tideRaw,sunAlt,moonAlt,night,chance}};
redraw();loadJ();
}
