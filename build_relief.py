import sys, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
T='/tmp/terr/'
X0,X1,Y0,Y1,Z=220,237,127,139,9
W,H=(X1-X0+1)*256,(Y1-Y0+1)*256
el=np.zeros((H,W),np.float32)
for x in range(X0,X1+1):
    for y in range(Y0,Y1+1):
        a=np.asarray(Image.open(f'{T}tiles/{x}_{y}.png').convert('RGB')).astype(np.float32)
        el[(y-Y0)*256:(y-Y0+1)*256,(x-X0)*256:(x-X0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
n=2**Z
def px(lon,lat):
    return ((lon+180)/360*n-X0)*256, ((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n-Y0)*256
def ll(x,y):
    lon=(x/256+X0)/n*360-180; lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*(y/256+Y0)/n)))); return lon,lat
# crop to Iceland bbox
cx0,cy0=px(-24.75,66.62); cx1,cy1=px(-13.3,63.22)
cx0,cy0,cx1,cy1=int(cx0),int(cy0),int(cx1),int(cy1)
el=el[cy0:cy1,cx0:cx1]; h,w=el.shape
print('size',w,h,file=sys.stderr)
land=el>0.5
# hillshade
lat_c=65.0; mpp=40075016*math.cos(math.radians(lat_c))/(256*n)
gy,gx=np.gradient(el,mpp)
az,alt=math.radians(315),math.radians(40)
slope=np.arctan(np.hypot(gx,gy)*1.6); aspect=np.arctan2(-gx,gy)
hs=np.sin(alt)*np.cos(slope)+np.cos(alt)*np.sin(slope)*np.cos(az-aspect)
hs=np.clip(hs,0,1)
# hypsometric colours
stops=[(0,(196,222,170)),(150,(214,228,178)),(400,(232,226,186)),(700,(222,204,165)),(1000,(200,185,160)),(1400,(190,184,178)),(2100,(240,240,240))]
e=np.clip(el,0,2100); rgb=np.zeros((h,w,3),np.float32)
for i in range(len(stops)-1):
    a,ca=stops[i];b,cb=stops[i+1]
    m=(e>=a)&(e<=b); f=((e-a)/(b-a))[m][:,None]
    rgb[m]=np.array(ca)*(1-f)+np.array(cb)*f
# glaciers and lakes from Natural Earth
mask=Image.new('L',(w,h),0);lk=Image.new('L',(w,h),0)
def draw(path,img,bbox):
    d=ImageDraw.Draw(img);g=json.load(open(path))
    for f in g['features']:
        geom=f['geometry'];polys=geom['coordinates'] if geom['type']=='MultiPolygon' else [geom['coordinates']]
        for poly in polys:
            ring=poly[0]
            if not any(-25<p[0]<-13 and 63<p[1]<67 for p in ring[::max(1,len(ring)//50)]): continue
            pts=[(px(*p)[0]-cx0,px(*p)[1]-cy0) for p in ring]
            d.polygon(pts,fill=255)
            for hole in poly[1:]: d.polygon([(px(*p)[0]-cx0,px(*p)[1]-cy0) for p in hole],fill=0)
draw(T+'glac.json',mask,None);draw(T+'lakes.json',lk,None)
gm=np.asarray(mask.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)[...,None]/255
rgb=rgb*(1-gm)+np.array([246,249,252])*gm
shade=(0.55+0.6*hs)[...,None]
rgb=rgb*np.clip(shade,0,1.12)
# sea with subtle depth
sea=np.array([170,205,232],np.float32); deep=np.array([150,190,224],np.float32)
d=np.zeros_like(el)[...,None]
searg=sea*(1-d)+deep*d
lm=np.asarray(lk).astype(np.float32)[...,None]/255
lakec=np.array([160,200,232],np.float32)
landf=land[...,None].astype(np.float32)
# soften coastline
landf=np.asarray(Image.fromarray((landf[...,0]*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))).astype(np.float32)[...,None]/255
out=rgb*landf+searg*(1-landf)
out=out*(1-lm)+lakec*lm
img=Image.fromarray(np.clip(out,0,255).astype(np.uint8))
img.save(sys.argv[1],'WEBP',quality=78,method=6)
lon0,lat0=ll(cx0,cy0);lon1,lat1=ll(cx1,cy1)
json.dump({'w':w,'h':h,'west':lon0,'north':lat0,'east':lon1,'south':lat1},open(sys.argv[2],'w'))
print(lon0,lat0,lon1,lat1,file=sys.stderr)
