import json,sys,math,collections
g=json.load(open(sys.argv[1])); fa=json.load(open(sys.argv[2]))
fs=g['features']
seen={};
for f in fs:
    c=f['geometry']['coordinates']; key=(round(c[0][0],5),round(c[0][1],5),round(c[-1][0],5),round(c[-1][1],5),len(c))
    seen.setdefault(key,f)
print('unique',len(seen),file=sys.stderr)
def dp(pts,tol):
    if len(pts)<3: return pts
    a,b=pts[0],pts[-1]; kx=math.cos(math.radians(a[1]))
    def d(p):
        ax,ay=(b[0]-a[0])*kx,b[1]-a[1]; px,py=(p[0]-a[0])*kx,p[1]-a[1]
        L=ax*ax+ay*ay
        if L==0: return math.hypot(px,py)
        t=max(0,min(1,(px*ax+py*ay)/L)); return math.hypot(px-t*ax,py-t*ay)
    i,m=max(((i,d(p)) for i,p in enumerate(pts[1:-1],1)),key=lambda x:x[1])
    if m>tol: return dp(pts[:i+1],tol)[:-1]+dp(pts[i:],tol)
    return [a,b]
sys.setrecursionlimit(10000)
bmeta={int(x['IdButur']):x for x in fa}
butur=[];bidx={}
lines=[]
for f in seen.values():
    p=f['properties']; b=int(p['IDBUTUR'])
    if b not in bidx:
        bidx[b]=len(butur); m=bmeta.get(b)
        butur.append([b,p['VEGNR'],(m['FulltNafnButs'] if m else p['STADARLYSING']) or '',(m['StuttNafnButs'] if m else p['STUTTNAFNLEIDAR']) or ''])
    pts=[(x[0],x[1]) for x in f['geometry']['coordinates']]
    s=dp(pts,0.0004)
    lines.append([bidx[b],[[round(x,5),round(y,5)] for x,y in s]])
print('lines',len(lines),'pts',sum(len(l[1]) for l in lines),'butur',len(butur),'matched',sum(1 for b in butur if b[0] in bmeta),file=sys.stderr)
def dist(a,b):
    kx=math.cos(math.radians(a[1]))*111320; return math.hypot((a[0]-b[0])*kx,(a[1]-b[1])*111320)

# insert projections of endpoints onto nearby segments of other lines
sgrid=collections.defaultdict(list)
for li,(b,c) in enumerate(lines):
    for si in range(len(c)-1):
        x0,y0=c[si];x1,y1=c[si+1]
        for gx in range(int(min(x0,x1)*100)-1,int(max(x0,x1)*100)+2):
            for gy in range(int(min(y0,y1)*200)-1,int(max(y0,y1)*200)+2):
                sgrid[(gx,gy)].append((li,si))
adds=collections.defaultdict(list)
for li,(b,c) in enumerate(lines):
    for vi in (0,len(c)-1):
        p=c[vi];kx=math.cos(math.radians(p[1]))
        best={}
        for (lj,si) in set(sgrid[(int(p[0]*100),int(p[1]*200))]):
            if lj==li: continue
            a=lines[lj][1][si];bb=lines[lj][1][si+1]
            ax,ay=(bb[0]-a[0])*kx,bb[1]-a[1];px,py=(p[0]-a[0])*kx,p[1]-a[1];L=ax*ax+ay*ay
            t=0 if L==0 else max(0,min(1,(px*ax+py*ay)/L))
            q=[a[0]+t*(bb[0]-a[0]),a[1]+t*(bb[1]-a[1])]
            dd=dist(p,q)
            if dd<150 and (lj not in best or dd<best[lj][0]): best[lj]=(dd,si,t,q)
        for lj,(dd,si,t,q) in sorted(best.items(),key=lambda x:x[1][0])[:3]:
            if 0<t<1: adds[lj].append((si,t,[round(q[0],5),round(q[1],5)]))
for lj,lst in adds.items():
    c=lines[lj][1];new=[]
    lst.sort()
    k=0
    for si in range(len(c)):
        new.append(c[si])
        while k<len(lst) and lst[k][0]==si: new.append(lst[k][2]);k+=1
    lines[lj][1]=new
print('inserted',sum(len(v) for v in adds.values()),file=sys.stderr)

# junction links
grid=collections.defaultdict(list)
for li,(b,c) in enumerate(lines):
    for vi,(x,y) in enumerate(c): grid[(int(x*100),int(y*200))].append((li,vi))
def dist(a,b):
    kx=math.cos(math.radians(a[1]))*111320; return math.hypot((a[0]-b[0])*kx,(a[1]-b[1])*111320)
links=[]
for li,(b,c) in enumerate(lines):
    for vi in (0,len(c)-1):
        p=c[vi]; gx,gy=int(p[0]*100),int(p[1]*200); best={}
        for dx in (-1,0,1):
            for dy in (-1,0,1):
                for lj,vj in grid[(gx+dx,gy+dy)]:
                    if lj==li: continue
                    d=dist(p,lines[lj][1][vj])
                    if d<160 and (lj not in best or d<best[lj][0]): best[lj]=(d,vj)
        for lj,(d,vj) in sorted(best.items(),key=lambda x:x[1][0])[:3]: links.append([li,vi,lj,vj])
print('links',len(links),file=sys.stderr)
json.dump({'b':butur,'l':lines,'k':links},open(sys.argv[3],'w'),ensure_ascii=False,separators=(',',':'))
# compact encoding
out=[]
for b,c in lines:
    flat=[];px=py=0
    for x,y in c:
        X,Y=round(x*1e5),round(y*1e5); flat+= [X-px,Y-py]; px,py=X,Y
    out.append([b,flat])
json.dump({"b":butur,"l":out},open(sys.argv[3],'w'),ensure_ascii=False,separators=(',',':'))
