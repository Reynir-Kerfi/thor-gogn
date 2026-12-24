{
/* ===== Þór: forsíða, veður og færð ===== */
const $=id=>document.getElementById(id);
const S=window.Sun;
const esc=S.esc,fmt=S.fmt;
const DAYS=['sunnudagur','mánudagur','þriðjudagur','miðvikudagur','fimmtudagur','föstudagur','laugardagur'];
const DAYS_S=['sun.','mán.','þri.','mið.','fim.','fös.','lau.'];
const MON=['janúar','febrúar','mars','apríl','maí','júní','júlí','ágúst','september','október','nóvember','desember'];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const hh=d=>String(d.getHours()).padStart(2,'0')+':00';
const hOf=h=>new Date(h*3600e3);
const nowH=()=>Math.floor(Date.now()/3600e3);
const dayLabel=h=>{const d=hOf(h),t=new Date();const td=new Date(t.getFullYear(),t.getMonth(),t.getDate()),dd=new Date(d.getFullYear(),d.getMonth(),d.getDate());const n=Math.round((dd-td)/864e5);return n===0?'í dag':n===1?'á morgun':DAYS[d.getDay()]};
const kmD=(a,b)=>{const kx=Math.cos(a[1]*Math.PI/180)*111.32;return Math.hypot((a[0]-b[0])*kx,(a[1]-b[1])*111.32)};
const ISL=p=>p.lat>62.9&&p.lat<67.2&&p.lon>-25.2&&p.lon<-12.8;

/* ---------- veðurtákn og orð ---------- */
const DIRS=['Norðan','Norðaustan','Austan','Suðaustan','Sunnan','Suðvestan','Vestan','Norðvestan'];
const dirName=d=>d==null?'':DIRS[Math.round(((d%360)+360)%360/45)%8];
function wDesc(code){
 if(!code)return '';
 const night=/_night|_polartwilight/.test(code);const c=code.replace(/_(day|night|polartwilight)$/,'');
 const thunder=/thunder/.test(c);const b=c.replace('andthunder','');
 const light=/^light(?!ssleet)/.test(b)&&!/^lightssleet/.test(b),heavy=/^heavy/.test(b);
 const core=b.replace(/^(light|heavy)/,'');
 const W={clearsky:'Heiðskírt',fair:'Léttskýjað',partlycloudy:'Hálfskýjað',cloudy:'Skýjað',fog:'Þoka',rain:'Rigning',rainshowers:'Skúrir',sleet:'Slydda',sleetshowers:'Slydduél',snow:'Snjókoma',snowshowers:'Él',ssleet:'Slydda',ssleetshowers:'Slydduél'};
 let t=W[core]||W[core.replace(/^s/,'')]||'';
 if(light&&t)t='Lítils háttar '+t.toLowerCase();else if(heavy&&t)t=(core.includes('snow')&&!core.includes('showers')?'Mikil ':'Mikil ')+t.toLowerCase();
 if(thunder)t+=' og þrumuveður';
 return t;
}
function pType(code){if(!code)return '';if(/snow/.test(code))return 'snow';if(/sleet/.test(code))return 'sleet';if(/rain/.test(code))return 'rain';return ''}
function icon(code,size=64){
 code=code||'cloudy';const night=/_night/.test(code),c=code.replace(/_(day|night|polartwilight)$/,'');
 const base=/^clearsky/.test(c)?'sun':/^fair/.test(c)?'fair':/^partlycloudy/.test(c)||/showers/.test(c)?'part':/fog/.test(c)?'fog':'cloud';
 const pt=pType(c),heavy=/^heavy/.test(c),light=/^light/.test(c),thunder=/thunder/.test(c);
 let o='';
 const sunG=(x,y,r)=>night?`<path d="M${x+r*.2} ${y-r} a${r} ${r} 0 1 0 ${r*.9} ${r*1.35} a${r*.78} ${r*.78} 0 0 1 -${r*.9} -${r*1.35}z" fill="#f4e7b5"/>`:`<g stroke="#ffb703" stroke-width="3" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(a=>{const R=Math.PI*a/180;return `<line x1="${x+Math.cos(R)*(r+5)}" y1="${y+Math.sin(R)*(r+5)}" x2="${x+Math.cos(R)*(r+10)}" y2="${y+Math.sin(R)*(r+10)}"/>`}).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="#ffc93c"/>`;
 const cloud=(x,y,s,col)=>`<path d="M${x-22*s} ${y+10*s}h${44*s}a${11*s} ${11*s} 0 0 0 0-${22*s}a${15*s} ${15*s} 0 0 0-${28*s}-${6*s}a${10*s} ${10*s} 0 0 0-${16*s} ${6*s}a${11*s} ${11*s} 0 0 0 0 ${22*s}z" fill="${col}"/>`;
 if(base==='sun')o+=sunG(32,32,13);
 else if(base==='fair'){o+=sunG(26,26,12);o+=cloud(40,44,.62,'#dfe6ef')}
 else if(base==='part'){o+=sunG(22,22,10);o+=cloud(34,36,.85,'#e9eef5')}
 else if(base==='fog'){o+=cloud(32,26,.85,'#c9d2de');o+=`<g stroke="#9aa7b8" stroke-width="3.4" stroke-linecap="round"><line x1="12" y1="46" x2="52" y2="46"/><line x1="18" y1="54" x2="46" y2="54"/></g>`}
 else o+=cloud(32,30,1,pt?'#aab6c6':'#c9d2de');
 if(base!=='cloud'&&pt&&base!=='part')o+='';
 if(pt){const n=heavy?3:light?1:2,xs=n===1?[32]:n===2?[25,39]:[20,32,44];const y0=base==='part'?50:48;
  for(const x of xs){if(pt==='rain')o+=`<line x1="${x}" y1="${y0}" x2="${x-3}" y2="${y0+9}" stroke="#2f80ed" stroke-width="3.2" stroke-linecap="round"/>`;
   else if(pt==='snow')o+=`<g stroke="#5aa0e6" stroke-width="2.2" stroke-linecap="round"><line x1="${x-4}" y1="${y0+4}" x2="${x+4}" y2="${y0+4}"/><line x1="${x-2}" y1="${y0}" x2="${x+2}" y2="${y0+8}"/><line x1="${x+2}" y1="${y0}" x2="${x-2}" y2="${y0+8}"/></g>`;
   else o+=`<line x1="${x}" y1="${y0}" x2="${x-2}" y2="${y0+6}" stroke="#2f80ed" stroke-width="3" stroke-linecap="round"/><circle cx="${x+4}" cy="${y0+8}" r="2" fill="#5aa0e6"/>`}}
 if(thunder)o+=`<path d="M34 40l-7 12h6l-4 10 10-14h-6l4-8z" fill="#ffb703"/>`;
 return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${o}</svg>`;
}
/* staðarnafn á korti: dökkur texti á hvítum borða, svo það sé læsilegt á hvaða bakgrunni sem er */
const nmLabel=(n,y)=>{const w=Math.round(n.length*8.2+16);return `<g class="nml" transform="translate(0,${y})"><rect x="${-w/2}" y="-13" width="${w}" height="22" rx="11"/><text class="nm" y="3" text-anchor="middle">${esc(n)}</text></g>`};
const arrow=(d,s=22)=>d==null?'':`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${d+180}deg)"><path d="M12 3l6 16-6-4-6 4z" fill="currentColor"/></svg>`;
const tStr=v=>{if(v==null)return '–';const r=Math.round(v);return (r<0?'−':'')+Math.abs(r)+'°'};
const windWord=w=>w<4?'Hægur vindur':w<8?'Gola':w<11?'Kaldi':w<14?'Stinningskaldi':w<18?'Allhvasst':w<21?'Hvassviðri':w<25?'Stormur':'Rok';

/* ---------- gögn ---------- */
let L=null,R=null,G=null,townIdx=[];
async function getJSON(url,onp){const r=await fetch(url);if(!r.ok)throw new Error(r.status);const rd=r.body.getReader(),ch=[];let n=0;
 for(;;){const {done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;onp&&onp(n)}
 return JSON.parse(new TextDecoder().decode(await new Blob(ch).arrayBuffer()))}
/* Veður- og færðargögn eru endurnýjuð á vefnum sjálfum á klukkutíma fresti (GitHub Actions). */
const getLive=()=>getJSON('data/live.json?t='+Math.floor(Date.now()/600e3));
const val=(p,k,i)=>{const v=p[k][i];return v==null?null:k==='D'||k==='S'?v:v/10};
const sym=(p,i)=>L.sy[p.S[i]]||null;
function startIdx(){const h=nowH();let i=L.ax.findIndex(t=>t>=h);return i<0?0:i}
function townNear(lat,lon){let b=null,bd=1e9;for(const i of townIdx){const p=L.p[i];const d=kmD([lon,lat],[p.lo,p.la]);if(d<bd){bd=d;b=i}}return {i:b,d:bd}}
function pointNear(lat,lon){let b=-1,bd=1e9;L.p.forEach((p,i)=>{if(p.k!=='s')return;const d=kmD([lon,lat],[p.lo,p.la]);if(d<bd){bd=d;b=i}});return bd<3?{i:b,d:bd}:townNear(lat,lon)}
function obsLine(p){const o=L.o.find(o=>o[0]===p.n&&(o[4]!=null||o[7]!=null))||L.o.find(o=>(o[4]!=null||o[7]!=null)&&kmD([o[2],o[1]],[p.lo,p.la])<2);if(!o)return '';
 const t=(o[3]||'').split(' ')[1]?.slice(0,5)||'';return `<div class="obsl1">Mælt${t?' kl. '+esc(t):''}: <b>${o[7]==null?'':esc(tStr(o[7]))}</b> · ${o[4]==null?'–':Math.round(o[4])} m/s${o[5]!=null?', hviður '+Math.round(o[5]):''}${o[8]!=null?' · vegur '+esc(tStr(o[8])):''}</div>`}
function firstVal(p,k,i){for(let j=i;j<p[k].length;j++)if(p[k][j]!=null)return val(p,k,j);return null}

/* ---------- færð ---------- */
const LV={GREIDFAERT:0,HALKUBLETTIR:1,HALKA:2,SNJOTHEKJA:2,KRAP:2,THAEFINGUR:3,FLUGHALT:3,THUNGFAERT:3,FAERT_FJALLABILUM:3,OFAERT_VEDUR:4,OFAERT_ANNAD:4,LOKAD:4,EKKI_I_THJONUSTU:5,OTHEKKT:5};
const LCOL=['#1f9d55','#e6b400','#f07c1b','#d9480f','#c81e1e','#8a94a3'];
const LWORD=['Greiðfært','Hálkublettir','Hálka','Erfið færð','Ófært','Upplýsingar vantar'];
function seg(bi){const b=G.butur[bi],f=L.f[String(b[0])];const code=f?f[0]:'OTHEKKT';return {id:b[0],vn:b[1],full:b[2],name:b[3],code,lv:LV[code]??5,txt:f?f[1]:'Óþekkt',extra:f?f[2]:null,rule:f?f[5]:null,work:f?f[4]:null}}
function factor(bi){const s=seg(bi);let f=s.vn==='1'?1:s.vn.length<=2?1.15:1.4;if(/EKKI_MOKAD|VOR_HAUST/.test(s.rule||''))f*=4;if(s.lv===4)f*=25;else if(s.code==='EKKI_I_THJONUSTU')f*=6;return f}
/* aukaorð (t.d. snjókoma) aðeins ef ástandslýsingin segir það ekki þegar, t.d. „Hált/éljagangur“ */
const dupX=(txt,w)=>{const t=(txt||'').toLowerCase();return t.includes(w.slice(0,4))};
const withX=(txt,ex)=>ex&&EXTRA[ex]&&!dupX(txt,EXTRA[ex])?txt+', '+EXTRA[ex]:txt;
const EXTRA={ELJAGANGUR:'éljagangur',OVEDUR:'óveður',SKAFRENNINGUR:'skafrenningur',SNJOKOMA:'snjókoma',STORHRID:'stórhríð',THOKA:'þoka',SANDBYLUR:'sandbylur',STEINKAST:'steinkast',MOKSTUR:'mokstur í gangi',OSLETTUR_VEGUR:'ósléttur vegur',ALLUR_AKSTUR_BANN:'allur akstur bannaður',FAERT_FJALLABILUM:'aðeins fært fjallabílum'};


const wxLink=(p,t)=>p.loc?`<a class="wxl" href="#vedur" data-wx="${p.loc[0]},${p.loc[1]}" data-n="${esc(p.name)}" title="Sjá veðurspá fyrir ${esc(p.name)}">${t}</a>`:t;

let routeCache=null;
function computeRoute(from,to){
 if(!G||!L)return null;
 const r=Router.route(G,[from.lon,from.lat],[to.lon,to.lat],factor);if(!r)return null;
 r.segs=r.segs.map(s=>({...seg(s.b),km:s.km,bi:s.b})).filter(s=>s.km>0.15);
 // sameina samliggjandi kafla með sama nafni
 const m=[];for(const s of r.segs){const l=m[m.length-1];if(l&&l.name===s.name&&l.code===s.code)l.km+=s.km;else m.push({...s})}r.segs=m;
 // spástaðir og veðurstöðvar nálægt leiðinni
 const samp=[];let acc=0;for(let i=0;i<r.pts.length;i++){if(i===0||i===r.pts.length-1||(acc+=kmD(r.pts[i],r.pts[i-1]))>2){samp.push(r.pts[i]);acc=0}}
 const near=new Map();
 L.p.forEach((p,i)=>{let bd=1e9;for(const q of samp){const d=kmD(q,[p.lo,p.la]);if(d<bd)bd=d}if(bd<6)near.set(i,bd)});
 if(!near.size){const a=townNear(from.lat,from.lon).i,b=townNear(to.lat,to.lon).i;near.set(a,0);near.set(b,0)}
 r.fpts=[...near.keys()];
 r.obs=L.o.filter(o=>o[4]!=null||o[7]!=null).filter(o=>{for(const q of samp)if(kmD(q,[o[2],o[1]])<3)return true;return false});
 return r;
}
function routeSummary(r){
 const worst=Math.max(...r.segs.map(s=>s.lv===5?-1:s.lv),0);
 const unknown=r.segs.filter(s=>s.lv===5&&s.km>0.5);
 const bad=r.segs.filter(s=>s.lv===worst&&s.lv>0);
 const names=a=>{const u=[...new Set(a.map(s=>s.name))];return u.length<=2?u.join(' og '):u.slice(0,2).join(', ')+' og víðar'};
 let head,text;
 if(worst===0){head='Fært';text='Greiðfært alla leiðina.'}
 else if(worst===1){head='Fært';text='Hálkublettir á '+names(bad)+'.'}
 else if(worst===2){head='Fært, en hált';text=cap(bad[0].txt.toLowerCase())+' á '+names(bad)+'.'}
 else if(worst===3){head='Erfið færð';text=cap(bad[0].txt.toLowerCase())+' á '+names(bad)+'.'}
 else {head='Ófært';text=cap(bad[0].txt.toLowerCase())+': '+names(bad)+'.'}
 const said=text.toLowerCase(),ex=[...new Set(r.segs.map(s=>EXTRA[s.extra]).filter(w=>w&&!dupX(said,w)))];if(ex.length)text+=' '+cap(ex.join(', '))+'.';
 if(unknown.length&&worst<4)text+=' Engar upplýsingar um '+names(unknown)+'.';
 // 8 klst. útlit
 const i0=startIdx(),steps=[];for(let i=i0;i<L.ax.length&&L.ax[i]<=L.ax[i0]+8;i++)steps.push(i);
 let wmax=0,tmin=99,tmax=-99,pr=0,types=new Set(),whereW='';
 for(const pi of r.fpts){const p=L.p[pi];let sum=0;for(const i of steps){const w=val(p,'W',i),t=val(p,'T',i),q=val(p,'R',i),c=sym(p,i);
   if(w!=null&&w>wmax){wmax=w;whereW=p.n}if(t!=null){tmin=Math.min(tmin,t);tmax=Math.max(tmax,t)}if(q)sum+=q;const ty=pType(c);if(ty&&q>0)types.add(ty)}
  pr=Math.max(pr,sum)}
 const gust=r.obs.reduce((m,o)=>o[5]!=null&&o[5]>m[0]?[o[5],o[0]]:m,[0,'']);
 const roadT=r.obs.map(o=>o[8]).filter(v=>v!=null);
 const parts=[];
 parts.push(windWord(wmax).toLowerCase()+(wmax>=4?' (allt að '+Math.round(wmax)+' m/s)':''));
 if(tmax>-99)parts.push(tmin>=0?'hiti '+Math.round(tmin)+' til '+Math.round(tmax)+' stig':tmax<0?Math.round(-tmax)+' til '+Math.round(-tmin)+' stiga frost':'hiti í kringum frostmark');
 const ptxt=types.has('snow')?(pr>=4?'snjókoma':'él eða lítils háttar snjókoma'):types.has('sleet')?'slydda':types.has('rain')?(pr>=4?'rigning':'skúrir eða lítils háttar rigning'):'úrkomulítið';
 parts.push(ptxt);
 let out='Næstu 8 klst.: '+parts.join(', ')+'.';
 const warn=[];
 if(gust[0]>=20)warn.push('Hviður allt að '+Math.round(gust[0])+' m/s við '+gust[1]+' núna.');
 if(wmax>=18)warn.push('Hvasst getur orðið á leiðinni.');
 if(types.has('snow')&&pr>=4)warn.push('Færð gæti spillst í snjókomunni.');
 if(tmin<=1&&tmax>=-1&&(types.size||worst===0))warn.push('Hiti nálægt frostmarki, hálka getur myndast.');
 else if(roadT.length&&Math.min(...roadT)<=0&&worst===0)warn.push('Vegur er frosinn, gæti verið hált.');
 return {lv:worst,head,text,outlook:out,warn:warn.join(' '),wmax,tmin,tmax,steps};
}

/* ---------- kort af Íslandi ---------- */
let ICE=null,RELIEF=null;
const mapMode=()=>document.documentElement.dataset.map||'land';
function setMapMode(m){document.documentElement.dataset.map=m;if(m==='land')for(const im of document.querySelectorAll('image.relief'))if(!im.getAttribute('href'))im.setAttribute('href','data/relief.webp');document.querySelectorAll('.mmode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));rd.drawPins&&rd.map&&rd.drawPins()}
function makeMap(svg,{onPick,layers}){
 const W=()=>svg.clientWidth,H=()=>svg.clientHeight;
 const proj=d3.geoMercator();const path=d3.geoPath(proj);
 const root=d3.select(svg);root.selectAll('*').remove();
 const sea=root.append('rect').attr('class','sea');
 const g=root.append('g');const relief=g.append('image').attr('class','relief').attr('preserveAspectRatio','none');if(mapMode()==='land')relief.attr('href','data/relief.webp');const land=g.append('path').attr('class','land');
 const lay={};for(const n of layers)lay[n]=g.append('g').attr('class','l-'+n);
 let k=1,fw=0;const zoom=d3.zoom().scaleExtent([1,40]).on('end',e=>{if(e.sourceEvent){const t=e.transform,c=proj.invert(t.invert([W()/2,H()/2]));api.view=['zoomTo',[c[0],c[1],t.k]]}}).on('zoom',e=>{g.attr('transform',e.transform);k=e.transform.k;svg.style.setProperty('--k',k);api.onZoom?.(k)});
 root.call(zoom).on('dblclick.zoom',null);
 root.on('click',e=>{if(e.defaultPrevented)return;const t=d3.zoomTransform(svg);const [x,y]=d3.pointer(e,svg);const ll=proj.invert(t.invert([x,y]));onPick&&onPick({lon:ll[0],lat:ll[1]})});
 const api={proj,path,g,lay,svg,zoom,get k(){return k},
  fit(){if(!svg.clientWidth)return;const w=W(),h=H();fw=w+'x'+h;sea.attr('width',w).attr('height',h);if(ICE){proj.fitExtent([[10,10],[w-10,h-10]],ICE);land.attr('d',path(ICE))}if(RELIEF){const a=proj([RELIEF.west,RELIEF.north]),b=proj([RELIEF.east,RELIEF.south]);relief.attr('x',a[0]).attr('y',a[1]).attr('width',b[0]-a[0]).attr('height',b[1]-a[1])}if(api.view){const v=api.view;api.view=null;api[v[0]](...v[1],true)}api.onFit?.()},
  zoomTo(lon,lat,kk=4,now){if(!svg.clientWidth)return false;if(fw!==W()+'x'+H())api.fit();api.view=['zoomTo',[lon,lat,kk]];const w=W(),h=H();const [x,y]=proj([lon,lat]);root.transition().duration(now||matchMedia('(prefers-reduced-motion: reduce)').matches?0:700).call(zoom.transform,d3.zoomIdentity.translate(w/2,h/2).scale(kk).translate(-x,-y));return true},
  zoomBox(pts,pad=40,now){if(!svg.clientWidth)return false;if(fw!==W()+'x'+H())api.fit();api.view=['zoomBox',[pts,pad]];const w=W(),h=H();const xy=pts.map(p=>proj(p));const x0=Math.min(...xy.map(p=>p[0])),x1=Math.max(...xy.map(p=>p[0])),y0=Math.min(...xy.map(p=>p[1])),y1=Math.max(...xy.map(p=>p[1]));
   const kk=Math.max(1,Math.min(14,0.85/Math.max((x1-x0+1)/(w-pad*2),(y1-y0+1)/(h-pad*2))));root.transition().duration(now||matchMedia('(prefers-reduced-motion: reduce)').matches?0:700).call(zoom.transform,d3.zoomIdentity.translate(w/2,h/2).scale(kk).translate(-(x0+x1)/2,-(y0+y1)/2));return true},
  zin(){root.transition().call(zoom.scaleBy,1.6)},zout(){root.transition().call(zoom.scaleBy,1/1.6)}
 };
 new ResizeObserver(()=>api.fit()).observe(svg);
 return api;
}

/* ---------- ástand ---------- */
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const DEF_FROM={name:'Bíldudalur',lat:65.6858,lon:-23.6006},DEF_TO={name:'Patreksfjörður',lat:65.5960,lon:-23.9930};
const st={tab:'',wi:0,from:DEF_FROM,to:DEF_TO};
/* Forsíða og Veður hafa sinn eigin stað; staður sem valinn er á Sólarhæð gildir aðeins þar */
const DEF_HOME={name:'Bíldudalur',sub:'Ísland',lat:65.6858,lon:-23.6006};
st.home=DEF_HOME;
const place=()=>st.home;
const wplace=()=>st.wx||st.home;

/* ---------- flipar ---------- */
const TABS={'':'home',vedur:'wx',faerd:'rd',solarhaed:'sun',tunglid:'moon',flodatafla:'tide',jardhraeringar:'quake',nordurljos:'aur'};
/* undirflipar Jarðarinnar; #jordin opnar þann fyrsta */
const EARTH=['solarhaed','tunglid','flodatafla','jardhraeringar','nordurljos'];
function show(){
 const h=location.hash.replace('#','').replace(/^jordin$/,EARTH[0]);const id=TABS[h]?h:'';
 // farið af Sólarhæð: hún byrjar aftur á sjálfgefnum stað og deginum í dag næst
 if(st.tab==='solarhaed'&&id!=='solarhaed'){S.state.date=S.localToday();S.setPlace({...DEF_HOME},true)}
 if(st.tab!==id)window.Earth?.leave();
 st.tab=id;const inE=EARTH.includes(id);
 for(const [k,v] of Object.entries(TABS)){$(v).hidden=k!==id;const b=document.querySelector(`[data-tab="${k}"]`);b&&b.setAttribute('aria-current',k===id?'page':'false')}
 $('enav').hidden=!inE;document.querySelector('[data-tab="jordin"]').setAttribute('aria-current',inE?'page':'false');
 if(id==='solarhaed')S.render();
 if(id==='vedur')wx.draw();
 if(id==='faerd')rd.draw();
 if(id==='')home();
 window.Earth?.draw(id);
}
/* textareitir halda því sem skrifað var eða valið, en hreinsast þegar farið er á aðra síðu */
function clearInputs(){for(const i of document.querySelectorAll('input[type=search]'))i.value='';for(const l of document.querySelectorAll('.res,#res'))l.hidden=true;const hs=$('hSearch');if(hs)hs.hidden=true}
addEventListener('hashchange',()=>{clearInputs();show();scrollTo(0,0)});

/* ---------- leit (endurnýtanleg) ---------- */
function attachSearch(inp,list,pick,iceOnly){
 let items=[],sel=-1,tm;
 const close=()=>{list.hidden=true};
 const showR=()=>{const v=inp.value.trim();if(!v){close();return}
  items=S.search(v).filter(p=>!iceOnly||ISL(p)).slice(0,6);if(!items.length&&iceOnly)items=[];sel=items.length?0:-1;
  list.innerHTML=items.length?items.map((p,i)=>`<li role="option" aria-selected="${i===sel}" data-i="${i}"><b>${esc(p.n)}</b><small>${esc(S.subOf(p))}</small></li>`).join(''):`<li class="msg">${iceOnly?'Fann engan stað á Íslandi með þessu nafni.':'Fann engan stað með þessu nafni.'}</li>`;list.hidden=false};
 const choose=i=>{const p=items[i];if(!p)return;inp.value=p.n;close();inp.blur();pick({name:p.n,sub:S.subOf(p),lat:p.lat,lon:p.lon})};
 inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(showR,60)});
 inp.addEventListener('keydown',e=>{if(list.hidden)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;[...list.children].forEach((li,i)=>li.setAttribute('aria-selected',i===sel))}else if(e.key==='Enter'){e.preventDefault();choose(sel)}else if(e.key==='Escape')close()});
 list.addEventListener('pointerdown',e=>{const li=e.target.closest('li[data-i]');if(li){e.preventDefault();choose(+li.dataset.i)}});
 inp.addEventListener('blur',()=>setTimeout(close,150));
}
const nameFor=(lat,lon)=>{const n=S.nearest(lat,lon);return n&&n.d<4?{name:n.p.n,sub:'Ísland'}:{name:(n&&n.d<25?'Nálægt '+n.p.n:S.coordStr(lat,lon)),sub:n&&n.d<25?'Valinn punktur':'Valinn punktur'}};

/* ================= FORSÍÐA ================= */
function home(){
 const pl=place(),d=new Date();
 $('hDate').textContent=cap(DAYS[d.getDay()])+' '+d.getDate()+'. '+MON[d.getMonth()];
 $('hPlace').textContent=pl.name;
 // sól
 const t=S.parseD(S.localToday()),a=S.noon(pl.lat,pl.lon,t.t),y=S.noon(pl.lat,pl.lon,t.t-864e5),diff=a.alt-y.alt,Ld=S.dayLen(pl.lat,a.decl);
 $('hSunDeg').textContent=S.deg(a.alt);
 $('hSunChg').innerHTML=`<i class="${diff>=0?'up':'dn'}">${diff>=0?'↑':'↓'}</i>${Math.abs(diff)<0.0005?'Sama hæð og í gær':(diff>0?'Hækkar':'Lækkar')+' um '+esc(fmt(Math.abs(diff),2))+'° frá í gær'}`;
 $('hSunLen').textContent=Ld>=24?'Sólin sest ekki í dag':Ld<=0?'Sólin kemur ekki upp í dag':'Dagslengd '+S.hm(Ld);
 const [s1,s2]=S.skyFor(a.alt);$('home').style.setProperty('--sky1',s1);$('home').style.setProperty('--sky2',s2);
 // veður
 if(!L){$('hWx').innerHTML='<p class="wait">Sæki veðurspá…</p>';}
 else if(!ISL(pl)){$('hWx').innerHTML='<p class="wait">Veðurspáin nær aðeins yfir Ísland. Veldu stað á Íslandi til að sjá veðrið.</p>'}
 else{const {i}=townNear(pl.lat,pl.lon),p=L.p[i],i0=startIdx();
  const T=firstVal(p,'T',i0),Wv=firstVal(p,'W',i0),Dv=p.D[i0]??p.D[i0+1],c=sym(p,i0)||sym(p,i0+1);
  const next=[3,6,9,12].map(k=>i0+k).filter(i=>i<L.ax.length);
  $('hWx').innerHTML=`<div class="now"><div class="ic">${icon(c,96)}</div><div><div class="temp num">${tStr(T)}</div><div class="desc">${esc(wDesc(c))}</div></div></div>
   <p class="wind">${arrow(Dv)} ${esc(dirName(Dv))} ${Wv==null?'':Math.round(Wv)+' m/s'}</p>
   <p class="src">Spá fyrir ${esc(p.n)}</p>
   <div class="nexts">${next.map(i=>`<div><span>kl. ${hh(hOf(L.ax[i]))}</span>${icon(sym(p,i),40)}<b>${tStr(val(p,'T',i))}</b><small>${val(p,'W',i)==null?'':Math.round(val(p,'W',i))+' m/s'}</small></div>`).join('')}</div>`}
 // færð
 $('hRdName').textContent=st.from.name+' → '+st.to.name;
 if(!L||!G){$('hRd').innerHTML='<p class="wait">Sæki færð…</p>';return}
 const r=routeCache&&routeCache.key===rkey()?routeCache.r:(routeCache={key:rkey(),r:computeRoute(st.from,st.to)}).r;
 if(!r){$('hRd').innerHTML='<p class="wait">Fann ekki leið milli staðanna.</p>';return}
 const sm=routeSummary(r);
 $('hRd').innerHTML=`<div class="verdict" style="--c:${LCOL[sm.lv]}"><span class="dot"></span>${esc(sm.head)}</div><p class="vt">${esc(sm.text)}</p><p class="vt">${esc(sm.outlook)}</p>${sm.warn?`<p class="vw">${esc(sm.warn)}</p>`:''}`;
}
const rkey=()=>[st.from.lat,st.from.lon,st.to.lat,st.to.lon].join();
$('hChange').addEventListener('click',()=>{$('hSearch').hidden=false;$('hq').focus()});
attachSearch($('hq'),$('hres'),pl=>{$('hSearch').hidden=true;st.home={name:pl.name,sub:pl.sub||'',lat:pl.lat,lon:pl.lon};st.wx=null;home();window.Earth?.draw('')},false);

/* ================= VEÐUR ================= */
const wx={map:null,
 init(){
  this.map=makeMap($('wmap'),{layers:['pts'],onPick:ll=>{if(!ISL(ll))return;const n=nameFor(ll.lat,ll.lon);showWx({...n,lat:ll.lat,lon:ll.lon},false)}});
  this.map.lay.pts.on('click',ev=>{const g=ev.target.closest('[data-pi]');if(!g)return;ev.stopPropagation();const p=L.p[+g.dataset.pi];st.wx={name:p.n,lat:p.la,lon:p.lo};this.draw()});
  this.map.onZoom=()=>this.drawPts();this.map.onFit=()=>{this.drawPts();const pl=wplace();if(!this.zoomed&&ISL(pl))this.zoomed=this.map.zoomTo(pl.lon,pl.lat,2.2)};
  $('wzin').onclick=()=>this.map.zin();$('wzout').onclick=()=>this.map.zout();
  const sl=$('wslide');sl.addEventListener('input',()=>{const v=+sl.value;let j=0;while(j<this.n-1&&this.off[j+1]<=v)j++;st.wi=j;this.drawTime(true)});
  $('wplay').addEventListener('click',()=>this.play());
  $('wprev').onclick=()=>{st.wi=Math.max(0,st.wi-1);this.drawTime()};$('wnext').onclick=()=>{st.wi=Math.min(this.n-1,st.wi+1);this.drawTime()};
  new ResizeObserver(()=>this.drawChart()).observe($('wchart'));
  $('wchart').addEventListener('click',e=>{const r=$('wchart').getBoundingClientRect();const f=(e.clientX-r.left-this.cx0)/(r.width-this.cx0-12),v=f*this.off[this.n-1];let b=0;this.off.forEach((o,j)=>{if(Math.abs(o-v)<Math.abs(this.off[b]-v))b=j});st.wi=b;this.drawTime()});
 },
 n:0,i0:0,cx0:36,timer:null,off:[0],
 play(){const b=$('wplay');if(this.timer){clearInterval(this.timer);this.timer=null;b.textContent='▶ Spila';return}
  b.textContent='❚❚ Stöðva';if(st.wi>=this.n-1)st.wi=0;this.timer=setInterval(()=>{if(st.wi>=this.n-1){this.play();return}st.wi++;this.drawTime()},matchMedia('(prefers-reduced-motion: reduce)').matches?900:450)},
 draw(){
  if(!this.map)this.init();
  const pl=wplace();$('wname').textContent=pl.name;
  if(!L){$('wbody').classList.add('loading');return}$('wbody').classList.remove('loading');
  this.i0=startIdx();this.n=Math.min(L.ax.length,L.p[this.cur().i].T.length)-this.i0;this.off=L.ax.slice(this.i0).map(t=>t-L.ax[this.i0]);const sl=$('wslide');sl.max=this.off[this.n-1];if(st.wi>this.n-1)st.wi=0;const T=this.off[this.n-1];
  // dagamerki undir sleðanum
  let tk='',lastP=-99;for(let j=0;j<this.n;j++){const h=L.ax[this.i0+j],d=hOf(h);if(j>0&&this.off[j]/T*100-lastP<9)continue;if(j===0||d.getHours()===0||(d.getHours()<3&&hOf(L.ax[this.i0+j-1]).getHours()>d.getHours())){lastP=this.off[j]/T*100;tk+=`<span style="left:${(this.off[j]/T*100).toFixed(2)}%">${esc(j===0?'Núna':cap(DAYS_S[d.getDay()]))}</span>`}}
  $('wticks').innerHTML=tk;
  const out=!ISL(pl);$('wout').hidden=!out;
  if(!this.zoomed&&!out)this.zoomed=this.map.zoomTo(pl.lon,pl.lat,2.2);
  this.drawTime();
 },
 cur(){const pl=wplace();return pointNear(pl.lat,pl.lon)},
 drawTime(fromSlider){
  if(!L)return;const i=this.i0+st.wi,h=L.ax[i],d=hOf(h);if(!fromSlider)$('wslide').value=this.off[st.wi];
  $('wwhen').textContent=cap(dayLabel(h))+' kl. '+hh(d);
  {const f=this.off[st.wi]/Math.max(1,this.off[this.n-1]),sl=$('wslide'),w=sl.clientWidth,bw=$('wwhen').offsetWidth;const tx=18+f*(w-36),x=Math.max(bw/2,Math.min(w-bw/2,tx));$('wwhen').style.left=x+'px';$('wwhen').style.setProperty('--t',(tx-x+bw/2)+'px')}
  const {i:pi}=this.cur(),p=L.p[pi];
  const T=val(p,'T',i)??firstVal(p,'T',i),Wv=val(p,'W',i),Dv=p.D[i],c=sym(p,i),R=val(p,'R',i);
  const step=(L.ax[i+1]||h+1)-h;
  $('wnow').innerHTML=`<div class="ic">${icon(c,120)}</div><div class="vals"><div class="temp num">${tStr(T)}</div><div class="desc">${esc(wDesc(c))}</div>
   <div class="row"><span>${arrow(Dv,26)} ${esc(dirName(Dv)||'Logn')} <b>${Wv==null?'–':Math.round(Wv)} m/s</b></span><span>Úrkoma <b>${R==null?'–':fmt(R,1)} mm</b>${step>1?' / '+step+' klst.':''}</span></div>
   <div class="src">Spá fyrir ${esc(p.n)}</div>${obsLine(p)}</div>`;
  this.drawPts();this.drawChart();
 },
 drawPts(){
  if(!L||!this.map)return;const m=this.map,i=this.i0+st.wi,k=m.k,{i:sel}=this.cur(),wp=wplace();
  const placed=[];let o='';
  let cand=L.p.map((p,pi)=>pi).filter(pi=>L.p[pi].k==='t'||k>=2.2);
  cand.sort((a,b)=>kmD([wp.lon,wp.lat],[L.p[a].lo,L.p[a].la])-kmD([wp.lon,wp.lat],[L.p[b].lo,L.p[b].la]));
  const order=[sel,...cand.filter(x=>x!==sel)];
  for(const pi of order){const p=L.p[pi];const T=val(p,'T',i);if(T==null&&pi!==sel)continue;
   const [x,y]=m.proj([p.lo,p.la]);const sx=x*k,sy=y*k;const named=pi===sel||k>=4;const hw=pi===sel?180:named?Math.max(58,p.n.length*7.6):58,hh2=pi===sel?120:named?54:32;
   if(pi!==sel&&placed.some(q=>Math.abs(q[0]-sx)<(q[2]+hw)/2&&Math.abs(q[1]+q[3]/2-16-(sy+hh2/2-16))<(q[3]+hh2)/2))continue;placed.push([sx,sy,hw,hh2]);
   const c=sym(p,i);
   if(pi===sel){const Wv=val(p,'W',i),Dv=p.D[i],R=val(p,'R',i),stp=(L.ax[i+1]||L.ax[i]+1)-L.ax[i];
    o+=`<g transform="translate(${x},${y}) scale(${1/k})" class="pt sel big${p.k==='s'?' stn':''}" data-pi="${pi}"><rect x="-88" y="-44" width="176" height="88" rx="16"/>
     <g transform="translate(-86,-46) scale(.62)">${icon(c,64).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g><text class="bt" x="18" y="-12" text-anchor="start">${esc(tStr(T))}</text>
     <g transform="translate(-70,14)"><g transform="rotate(${(Dv??0)+180})"><path d="M0 -8l6 15-6-3.5-6 3.5z" fill="#fff"/></g></g><text class="bs" x="-58" y="19">${Wv==null?'–':Math.round(Wv)} m/s</text>
     <text class="bs" x="80" y="19" text-anchor="end">${R==null?'–':esc(fmt(R,1))} mm</text>
     <text class="bd" x="0" y="36" text-anchor="middle">${esc(dirName(Dv)||'Logn')}${stp>1?' · úrk. á '+stp+' klst.':''}</text>
     ${nmLabel(p.n,64)}</g>`;continue}
   o+=`<g transform="translate(${x},${y}) scale(${1/k})" class="pt${pi===sel?' sel':''}${p.k==='s'?' stn':''}" data-pi="${pi}"><rect x="-27" y="-15" width="54" height="30" rx="15"/><g transform="translate(-27,-14) scale(.44)">${icon(c,64).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g><text x="12" y="6" text-anchor="middle">${esc(tStr(T))}</text>${named?nmLabel(p.n,32):''}</g>`}
  m.lay.pts.html(o.replace(/(<g [^>]*class="pt sel big[\s\S]*?<\/text><\/g><\/g>)([\s\S]*)/,'$2$1'));
 },
 drawChart(){
  const svg=$('wchart'),w=svg.clientWidth,h=svg.clientHeight;if(!w||!L||!this.n)return;
  const {i:pi}=this.cur(),p=L.p[pi],n=this.n,i0=this.i0;const x0=36,x1=w-12,top=28,bot=h-52;
  const off=this.off,X=j=>x0+off[j]*(x1-x0)/off[n-1];
  const T=[...Array(n)].map((_,j)=>val(p,'T',i0+j)),Rr=[...Array(n)].map((_,j)=>val(p,'R',i0+j)||0),Wd=[...Array(n)].map((_,j)=>val(p,'W',i0+j));
  const tv=T.filter(v=>v!=null);let lo=Math.floor(Math.min(...tv)-2),hi=Math.ceil(Math.max(...tv)+2);if(hi-lo<8){const m=(hi+lo)/2;lo=Math.floor(m-4);hi=Math.ceil(m+4)}
  const Y=v=>top+(hi-v)*(bot-top)/(hi-lo);const rmax=Math.max(4,...Rr);
  let o='';this._lx=-99;const stp=hi-lo>16?5:2;
  for(let g=Math.ceil(lo/stp)*stp;g<=hi;g+=stp)o+=`<line x1="${x0}" x2="${x1}" y1="${Y(g)}" y2="${Y(g)}" stroke="currentColor" stroke-opacity="${g===0?.45:.1}"/><text x="${x0-6}" y="${Y(g)+4}" text-anchor="end" font-size="13" fill="currentColor" fill-opacity=".65">${g}°</text>`;
  for(let j=0;j<n;j++){const d=hOf(L.ax[i0+j]);if(d.getHours()===0||(j>0&&d.getHours()<hOf(L.ax[i0+j-1]).getHours())){o+=`<line x1="${X(j)}" x2="${X(j)}" y1="${top-16}" y2="${bot+44}" stroke="currentColor" stroke-opacity=".18"/>`;if(X(j)<x1-40&&X(j)-(this._lx??-99)>62){this._lx=X(j);o+=`<text x="${X(j)+5}" y="${top-6}" font-size="13" fill="currentColor" fill-opacity=".75">${esc(cap(DAYS_S[d.getDay()]))} ${d.getDate()}.</text>`}}}
  const pxh=(x1-x0)/off[n-1];
  Rr.forEach((r,j)=>{const span=j<n-1?off[j+1]-off[j]:1,ph=span>1?r/6:r;if(r>0){const hgt=Math.max(2,Math.min(1,ph/2)*(bot-top)*.45);o+=`<rect x="${X(j)+.5}" y="${bot-hgt}" width="${Math.max(1.5,span*pxh-1)}" height="${hgt}" fill="#2f80ed" fill-opacity=".5"/>`}});
  const line=T.map((v,j)=>v==null?'':(j&&T[j-1]!=null?'L':'M')+X(j).toFixed(1)+' '+Y(v).toFixed(1)).join('');
  o+=`<path d="${line}" fill="none" stroke="var(--acc)" stroke-width="2.6" stroke-linejoin="round"/>`;
  // vindur
  let lastX=-99;
  for(let j=0;j<n;j++){const v=Wd[j],dd=p.D[i0+j];if(v==null||X(j)-lastX<30)continue;lastX=X(j);o+=`<g transform="translate(${X(j)},${bot+20})"><g transform="rotate(${(dd??0)+180})"><path d="M0 -8l5 13-5-3-5 3z" fill="currentColor" fill-opacity=".8"/></g></g><text x="${X(j)}" y="${bot+42}" text-anchor="middle" font-size="12" fill="currentColor" fill-opacity=".75">${Math.round(v)}</text>`}
  o+=`<text x="${x0-6}" y="${bot+42}" text-anchor="end" font-size="12" fill="currentColor" fill-opacity=".6">m/s</text>`;
  const sx=X(st.wi);o+=`<line x1="${sx}" x2="${sx}" y1="${top-14}" y2="${bot+28}" stroke="var(--acc)" stroke-width="2"/>`;if(T[st.wi]!=null)o+=`<circle cx="${sx}" cy="${Y(T[st.wi])}" r="6" fill="var(--acc)" stroke="var(--card)" stroke-width="2"/>`;
  this.cx0=x0;svg.innerHTML=o;
 }
};

/* ================= FÆRÐ ================= */
const rd={map:null,pickWhich:'to',
 init(){
  this.map=makeMap($('rmap'),{layers:['roads','route','pins'],onPick:ll=>{if(!ISL(ll))return;const n=nameFor(ll.lat,ll.lon);this.set(this.pickWhich,{name:n.name,lat:ll.lat,lon:ll.lon});this.pickWhich=this.pickWhich==='from'?'to':'from';this.hint()}});
  this.map.onFit=()=>this.drawRoads();this.map.onZoom=()=>this.drawPins();
  $('rzin').onclick=()=>this.map.zin();$('rzout').onclick=()=>this.map.zout();
  attachSearch($('rfq'),$('rfres'),p=>this.set('from',p),true);attachSearch($('rtq'),$('rtres'),p=>this.set('to',p),true);
  $('rswap').onclick=()=>{[st.from,st.to]=[st.to,st.from];{const f=$('rfq'),t=$('rtq');[f.value,t.value]=[t.value,f.value]}this.save();this.draw(true)};
  $('rfq').addEventListener('focus',()=>{this.pickWhich='from';this.hint()});$('rtq').addEventListener('focus',()=>{this.pickWhich='to';this.hint()});
 },
 hint(){$('rhint').textContent='Smelltu á kortið til að velja '+(this.pickWhich==='from'?'upphafsstað':'áfangastað')+', eða skrifaðu nafn.'},
 set(w,p){st[w]={name:p.name,lat:p.lat,lon:p.lon};$(w==='from'?'rfq':'rtq').value=p.name;this.save();this.draw(true)},
 save(){routeCache=null},
 roadsDrawn:false,
 drawRoads(){
  if(!G||!L||!this.map)return;const m=this.map,by=[[],[],[],[],[],[]];
  for(const Ln of G.lines){const s=seg(Ln.b);by[s.lv].push(m.path({type:'LineString',coordinates:Ln.c}))}
  m.lay.roads.html(by.map((a,i)=>`<path d="${a.join('')}" stroke="${LCOL[i]}" class="rd"/>`).join(''));
  this.roadsDrawn=true;this.drawRoute();
 },
 drawRoute(){
  const r=this.r,m=this.map;if(!m)return;
  if(!r){m.lay.route.html('');this.drawPins();return}
  m.lay.route.html(`<path class="rt-o" d="${m.path({type:'LineString',coordinates:r.pts})}"/><path class="rt" d="${m.path({type:'LineString',coordinates:r.pts})}"/>`);
  this.drawPins();
 },
 drawPins(){
  const m=this.map;if(!m)return;const k=m.k;let o='';
  for(const [w,p,c] of [['from',st.from,'A'],['to',st.to,'B']]){const [x,y]=m.proj([p.lon,p.lat]);o+=`<g transform="translate(${x},${y}) scale(${1/k})" class="pin ${w}"><path d="M0 0c-4-10-14-14-14-24a14 14 0 0 1 28 0c0 10-10 14-14 24z"/><text y="-19" text-anchor="middle">${c}</text></g>`}
  if(mapMode()==='land'&&L){const placed=[];for(const pi of townIdx){const p=L.p[pi];const [x,y]=m.proj([p.lo,p.la]);const sx=x*k,sy=y*k,wd=p.n.length*7.5+12;if(placed.some(q=>Math.abs(q[0]-sx)<(q[2]+wd)/2&&Math.abs(q[1]-sy)<20))continue;placed.push([sx,sy,wd]);o+=`<g transform="translate(${x},${y}) scale(${1/k})" class="town"><circle r="3.5"/><text x="7" y="4">${esc(p.n)}</text></g>`}}
  if(this.r)for(const o2 of this.r.obs){const [x,y]=m.proj([o2[2],o2[1]]);o+=`<g transform="translate(${x},${y}) scale(${1/k})" class="obs"><circle r="5"/></g>`}
  m.lay.pins.html(o);
 },
 r:null,
 draw(fly){
  if(!this.map)this.init();
  $('rfrom').textContent=st.from.name;$('rto').textContent=st.to.name;
  if(!L||!G){$('rverdict').innerHTML='<p class="wait">Sæki færð og vegakort…</p>';return}
  if(!this.roadsDrawn)this.drawRoads();
  const r=routeCache&&routeCache.key===rkey()?routeCache.r:(routeCache={key:rkey(),r:computeRoute(st.from,st.to)}).r;this.r=r;
  this.drawRoute();
  if(!r){$('rverdict').innerHTML='<p class="wait">Fann ekki akstursleið milli þessara staða.</p>';$('rsegs').innerHTML='';$('robs').innerHTML='';return}
  if(fly||!this.flown)this.flown=this.map.zoomBox(r.pts);
  const sm=routeSummary(r);
  const mins=Math.round(r.km/70*60);
  $('rverdict').innerHTML=`<div class="verdict big" style="--c:${LCOL[sm.lv]}"><span class="dot"></span>${esc(sm.head)}</div>
   <p class="vt">${esc(sm.text)}</p><p class="vt">${esc(sm.outlook)}</p>${sm.warn?`<p class="vw">${esc(sm.warn)}</p>`:''}
   <p class="meta">${Math.round(r.km)} km · um ${mins>=60?Math.floor(mins/60)+' klst. '+(mins%60)+' mín.':mins+' mín.'} akstur við góðar aðstæður</p>`;
  const tot=r.segs.reduce((a,s)=>a+s.km,0);
  $('rbar').innerHTML=r.segs.map(s=>`<span style="flex:${s.km.toFixed(2)};background:${LCOL[s.lv]}" title="${esc(s.name)}: ${esc(s.txt)}"></span>`).join('');
  $('rsegs').innerHTML=r.segs.filter(s=>s.km>=0.4||s.lv>0).map(s=>`<li><span class="dot" style="--c:${LCOL[s.lv]}"></span><div><b>${esc(s.name)}</b><small>Vegur ${esc(s.vn)} · ${fmt(s.km,s.km<10?1:0)} km</small></div><span class="st">${esc(withX(s.txt,s.extra))}</span></li>`).join('');
  $('robs').innerHTML=r.obs.length?r.obs.map(o=>`<li><b>${wxLink({loc:[o[1],o[2]],name:o[0]},esc(o[0]))}</b><span>${o[7]==null?'–':tStr(o[7])}</span><span>${arrow(o[6],18)} ${o[4]==null?'–':Math.round(o[4])} m/s${o[5]!=null?` <small>hviður ${Math.round(o[5])}</small>`:''}</span><span>${o[8]==null?'':'Vegur '+tStr(o[8])}</span></li>`).join(''):'<li class="msg">Engar veðurstöðvar Vegagerðarinnar eru á þessari leið.</li>';
  // spá eftir leiðinni næstu 8 klst.
  const i0=startIdx(),idx=[0,2,4,6,8].map(k=>i0+k).filter(i=>i<L.ax.length);
  const fp=[...r.fpts].sort((a,b)=>{const pa=L.p[a],pb=L.p[b];return kmD([st.from.lon,st.from.lat],[pa.lo,pa.la])-kmD([st.from.lon,st.from.lat],[pb.lo,pb.la])}).slice(0,6);
  $('rfc').innerHTML=`<thead><tr><th>Staður</th>${idx.map(i=>`<th>kl. ${hh(hOf(L.ax[i]))}</th>`).join('')}</tr></thead><tbody>${fp.map(pi=>{const p=L.p[pi];return `<tr><td>${esc(p.n)}</td>${idx.map(i=>`<td>${icon(sym(p,i),34)}<b>${tStr(val(p,'T',i))}</b><small>${val(p,'W',i)==null?'':Math.round(val(p,'W',i))+' m/s'}</small></td>`).join('')}</tr>`}).join('')}</tbody>`;
 }
};

/* það sem earth.js (Jörðin) notar héðan */
window.Thor={$,esc,cap,one:n=>n%10===1&&n%100!==11,DAYS,DAYS_S,MON,kmD,ISL,icon,wDesc,tStr,makeMap,setMapMode,mapMode,attachSearch,nameFor,nmLabel,DEF_HOME,st,get L(){return L}};

/* ---------- ræsing ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('.mmode button');if(b)setMapMode(b.dataset.m)});
document.documentElement.dataset.map='land';
/* stækka / minnka kort */
function bigToggle(box,on){const b=box.querySelector('.mbig');on=on??!box.classList.contains('mapfull');box.classList.toggle('mapfull',on);document.body.classList.toggle('mapbig',on);b.textContent=on?'Minnka kort':'Stækka kort';b.setAttribute('aria-pressed',on);if(on)b.focus()}
document.addEventListener('click',e=>{const b=e.target.closest('.mbig');if(b)bigToggle(b.closest('.mapbox,#gbox'))});
addEventListener('keydown',e=>{if(e.key==='Escape'){const o=document.querySelector('.mapfull');if(o)bigToggle(o,false)}});
addEventListener('hashchange',()=>{const o=document.querySelector('.mapfull');if(o)bigToggle(o,false)});
window.App={onPlace(){}};
function showWx(pl,go,k){st.wx={name:pl.name,sub:pl.sub||'',lat:pl.lat,lon:pl.lon};st.wi=0;if(go&&location.hash!=='#vedur'){wx.zoomed=true;location.hash='vedur'}else wx.draw();
 setTimeout(()=>{if(wx.map&&ISL(pl))wx.map.zoomTo(pl.lon,pl.lat,k||Math.max(3,wx.map.k))},80)}
/* Takki til baka: þegar smellt er á stað á leið eða forsíðu og farið á Veður */
const back={hash:null,y:0};
function backLabel(h){if(h==='#faerd')return st.from&&st.to?'Til baka í leiðina '+st.from.name+' – '+st.to.name:'Til baka í Færð';if(h==='#solarhaed')return 'Til baka í Sólarhæð';return 'Til baka á forsíðu'}
addEventListener('hashchange',()=>{if(location.hash!=='#vedur')$('wback').hidden=true});
$('wback').addEventListener('click',()=>{const h=back.hash,y=back.y;$('wback').hidden=true;location.hash=h==='#'?'':h.slice(1);
 setTimeout(()=>{if(h==='#faerd'&&st.from&&st.to){$('rfq').value=st.from.name;$('rtq').value=st.to.name}scrollTo(0,y)},150)});
document.addEventListener('click',e=>{const a=e.target.closest('[data-wx]');if(!a)return;e.preventDefault();
 if(location.hash!=='#vedur'){back.hash=location.hash||'#';back.y=scrollY;const b=$('wback');b.querySelector('span').textContent=backLabel(back.hash);b.hidden=false}const [la,lo]=a.dataset.wx.split(',').map(Number);showWx({name:a.dataset.n,lat:la,lon:lo},true,6)});
attachSearch($('wq'),$('wres'),pl=>showWx(pl,false),false);
function upd(){if(!L)return;const u=new Date(L.u);$('upd').textContent='Gögn uppfærð '+dayLabel(Math.floor(u/3600e3))+' kl. '+String(u.getHours()).padStart(2,'0')+':'+String(u.getMinutes()).padStart(2,'0')}
function boot(data){
 // ný heimsókn byrjar alltaf á forsíðu með upphafsstillingum; aðeins endurhleðsla vegna nýrra gagna heldur stöðunni
 const fresh=!data||!data.tab&&data.tab!==''; if(fresh&&location.hash)history.replaceState(null,'',location.pathname+location.search);
 if(data&&data.map)document.documentElement.dataset.map=data.map;
 if(data&&data.wx)st.wx=data.wx;if(data&&data.home)st.home=data.home;
 if(data&&data.from)st.from=data.from;if(data&&data.to)st.to=data.to;if(data&&data.wi)st.wi=data.wi;
 S.start(data||{});
 show();
 Promise.all([getJSON('data/iceland.json'),getLive(),getJSON('data/relief.json')]).then(([ice,live,rel])=>{ICE=ice;RELIEF=rel;setMapMode(mapMode());L=live;townIdx=L.p.map((p,i)=>p.k==='t'?i:-1).filter(i=>i>=0);upd();
  wx.map?.fit();rd.map?.fit();window.Earth?.fit();show();
  return getJSON('data/roads.json',n=>{const e=$('rload');if(e)e.textContent='Hleð vegakorti… '+Math.round(n/1024)+' kB'})}).then(roads=>{G=Router.build(roads);const e=$('rload');if(e)e.remove();show()})
 .catch(e=>{console.log('gagnavilla',e);$('upd').textContent='Ekki tókst að sækja veður- og færðargögn.'});
}
window.claude?.hot?.snapshot?.(()=>({home:st.home,place:S.state.place,date:S.state.date,from:st.from,to:st.to,wi:st.wi,wx:st.wx,map:mapMode(),tab:st.tab}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
}
