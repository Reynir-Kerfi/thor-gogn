/* Road network router: builds a graph from Vegagerðin segment lines and finds the best route. */
(function(root){
function decode(f){const c=[];let x=0,y=0;for(let i=0;i<f.length;i+=2){x+=f[i];y+=f[i+1];c.push([x/1e5,y/1e5])}return c}
function km(a,b){const kx=Math.cos(a[1]*Math.PI/180)*111.32;return Math.hypot((a[0]-b[0])*kx,(a[1]-b[1])*111.32)}
const key=p=>Math.round(p[0]/0.0003)+','+Math.round(p[1]/0.00015);
function build(data){
 const lines=data.l.map(([b,f])=>({b,c:decode(f)}));
 const id=new Map(),pos=[],adj=[];
 const node=p=>{const k=key(p);let n=id.get(k);if(n===undefined){n=pos.length;id.set(k,n);pos.push(p);adj.push([])}return n};
 const vn=lines.map(L=>L.c.map(node));
 const edge=(u,v,len,li)=>{if(u===v)return;adj[u].push([v,len,li]);adj[v].push([u,len,li])};
 lines.forEach((L,li)=>{for(let i=0;i<L.c.length-1;i++)edge(vn[li][i],vn[li][i+1],km(L.c[i],L.c[i+1]),li)});
 if(data.k)for(const [a,ai,b,bi] of data.k)edge(vn[a][ai],vn[b][bi],km(lines[a].c[ai],lines[b].c[bi])+0.01,-1);
 // spatial grid of nodes (~550 m cells)
 const cell=p=>Math.floor(p[0]*100)+':'+Math.floor(p[1]*200),grid=new Map();
 pos.forEach((p,i)=>{const k=cell(p);let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(i)});
 const around=(p,f)=>{const gx=Math.floor(p[0]*100),gy=Math.floor(p[1]*200);for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const a=grid.get((gx+dx)+':'+(gy+dy));if(a)for(const i of a)f(i)}};
 // join line ends to every node within 80 m (lines are drawn in pieces that do not always share a vertex)
 lines.forEach((L,li)=>{for(const vi of [0,L.c.length-1]){const u=vn[li][vi],p=pos[u];around(p,i=>{if(i!==u){const d=km(p,pos[i]);if(d<0.08)edge(u,i,d+0.005,-1)}})}});
 // components
 const comp=new Int32Array(pos.length).fill(-1),size=[];
 for(let s=0;s<pos.length;s++){if(comp[s]>=0)continue;const c=size.length;let n=0;const st=[s];comp[s]=c;while(st.length){const u=st.pop();n++;for(const [v] of adj[u])if(comp[v]<0){comp[v]=c;st.push(v)}}size.push(n)}
 let main=size.indexOf(Math.max(...size));
 // bridge leftover pieces to the main network when they come within 300 m of it
 const near=new Map();
 for(let i=0;i<pos.length;i++){if(comp[i]===main)continue;around(pos[i],j=>{if(comp[j]!==main)return;const d=km(pos[i],pos[j]);const b=near.get(comp[i]);if(d<0.3&&(!b||d<b[0]))near.set(comp[i],[d,i,j])})}
 for(const [c,[d,i,j]] of near)edge(i,j,d+0.005,-1);
 if(near.size){comp.fill(-1);size.length=0;for(let s=0;s<pos.length;s++){if(comp[s]>=0)continue;const c=size.length;let n=0;const st=[s];comp[s]=c;while(st.length){const u=st.pop();n++;for(const [v] of adj[u])if(comp[v]<0){comp[v]=c;st.push(v)}}size.push(n)}main=size.indexOf(Math.max(...size))}
 return {lines,pos,adj,comp,main,butur:data.b};
}
function nearest(G,p){let best=-1,bd=1e9;for(let i=0;i<G.pos.length;i++){if(G.comp[i]!==G.main)continue;const d=km(G.pos[i],p);if(d<bd){bd=d;best=i}}return {n:best,d:bd}}
/* factor(buturIndex) gives a cost multiplier per segment (road class, winter service, closures) */
function route(G,A,B,factor){
 const s=nearest(G,A).n,t=nearest(G,B).n,N=G.pos.length;
 const dist=new Float64Array(N).fill(Infinity),prev=new Int32Array(N).fill(-1),pl=new Int32Array(N).fill(-1);
 const fc=G.butur.map((_,i)=>factor?factor(i):1);
 // binary heap
 const h=[];const push=(d,n)=>{h.push([d,n]);let i=h.length-1;while(i>0){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}};
 const pop=()=>{const top=h[0],last=h.pop();if(h.length){h[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<h.length&&h[l][0]<h[m][0])m=l;if(r<h.length&&h[r][0]<h[m][0])m=r;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return top};
 dist[s]=0;push(0,s);
 while(h.length){const [d,u]=pop();if(u===t)break;if(d>dist[u])continue;
  for(const [v,len,li] of G.adj[u]){const w=len*(li>=0?fc[G.lines[li].b]:1),nd=d+w;if(nd<dist[v]){dist[v]=nd;prev[v]=u;pl[v]=li;push(nd,v)}}}
 if(!isFinite(dist[t]))return null;
 const pts=[],segs=[],parts=[];let u=t,len=0; // parts: línubútar leiðarinnar eftir vegkafla, til að lita þá
 while(u!==s){const p=prev[u],li=pl[u];const l=km(G.pos[u],G.pos[p]);len+=l;pts.push(G.pos[u]);
  {const b=li>=0?G.lines[li].b:-1,q=parts[parts.length-1];if(q&&(q.b===b||b<0))q.pts.push(G.pos[p]);else parts.push({b,pts:[G.pos[u],G.pos[p]]})}
  if(li>=0){const b=G.lines[li].b;const last=segs[segs.length-1];if(last&&last.b===b)last.km+=l;else segs.push({b,km:l})}else if(segs.length)segs[segs.length-1].km+=l;
  u=p}
 pts.push(G.pos[s]);pts.reverse();segs.reverse();
 return {pts,segs,parts,km:len};
}
root.Router={build,route,nearest,km};
})(typeof window!=='undefined'?window:globalThis);
