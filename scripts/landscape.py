from PIL import Image, ImageDraw
import numpy as np,random,math
random.seed(87);r=random.random
rng=np.random.default_rng(15)
w,h=1920,1080
y,x=np.mgrid[:h,:w]
d=np.hypot(x-1350,y-365)
def rgb(v,a,b):
 return np.array(a)+(np.array(b)-np.array(a))*np.clip(v,0,1)[:,:,None]
sky=rgb(np.exp(-d/350),[12,9,16],[255,30,23])
sky+=rgb(np.exp(-((y-470)/165)**2),[0,0,0],[81,14,5])
for scale,k in [(85,10),(34,5),(18,3),(6,2)]:
 v=Image.fromarray(rng.normal(128,38,(h//scale+1,w//(scale*4)+1)).clip(0,255).astype('uint8')).resize((w,h),Image.Resampling.BICUBIC)
 sky+=(np.asarray(v,dtype=float)[:,:,None]-128)*k/32
sun=rgb((y-166)/373,[255,213,164],[255,45,14])
sky=np.where((d<200)[:,:,None],sun,sky)
im=Image.fromarray(sky.clip(0,255).astype('uint8'));p=ImageDraw.Draw(im)
for n in range(520):
 xx=random.randint(0,w-1);yy=random.randint(0,380)
 if d[yy,xx]>217:
  t=random.randint(70,218);p.point((xx,yy),(t,int(t*.8),int(t*.7)))
for i in range(8):
 xx=1050+i*22+r()*35;yy=302-i*7+r()*57;a=r()*6+3
 p.line([(xx-a,yy-3),(xx,yy),(xx+a,yy-5)],'#59131b',2)
def pine(xx,yy,size,color):
 p.line([xx,yy,xx,yy-size],color,max(1,int(size*.025)))
 for j in range(1,27):
  t=j/28;s=size*t*(.07+r()*.17);top=yy-size+size*t
  p.polygon([(xx,top-size*.18),(xx-s,top),(xx,top-s*.2),(xx+s*r(),top+size*.05)],color)
for j,(ys,col,trees) in enumerate([
 ([350,300,400,290,318,405,345,426,495,412,455,376,445],'#bc3631',0),
 ([300,290,400,350,377,446,406,471,532,496,433,481,340],'#8e2027',0),
 ([455,422,440,433,395,460,508,530,490,553,510,462,376],'#631723',12),
 ([449,401,502,486,400,334,444,510,569,591,581,519,465],'#3d111c',22),
 ([550,588,586,494,536,495,548,598,642,611,535,519,457],'#220e16',45),
 ([625,666,532,631,650,630,619,660,711,626,576,550,480],'#100b10',105)]):
 base=np.interp(np.arange(w),np.arange(13)*160,ys)
 for k in [70,29,12,5,2]:
  base+=np.interp(np.arange(w),np.arange(0,w+k,k),rng.normal(0,k**.63,len(np.arange(0,w+k,k))))
 p.polygon([(0,h)]+list(enumerate(base.tolist()))+[(w,h)],col)
 if trees:
  for xx in range(0,w,3):
   if j==5 and xx<1560:continue
   pine(xx,base[xx]+6,10+r()*trees,col)
 if j==4:
  # Fire lookout on the ridge
  a=1575;b=int(base[a])+15;ink='#180a11'
  for side in [-1,1]:p.line([a+side*25,b-106,a+side*36,b+20],ink,6)
  for k in range(3):
   top=b-104+k*37
   for sign in [-1,1]:p.line([a-sign*(25+k*3),top,a+sign*(28+k*3),top+37],ink,3)
  p.rectangle([a-48,b-114,a+48,b-105],ink)
  p.rectangle([a-33,b-149,a+33,b-113],ink)
  p.polygon([(a-43,b-146),(a-4,b-164),(a+43,b-146)],ink)
  for n in range(5):p.rectangle([a-29+n*12,b-143,a-21+n*12,b-130],['#ff9160','#f34d32','#ffac67','#a4271c','#541223'][n])
  p.line((a+21,b-155,a+21,b-200),ink,3);p.line((a+12,b-188,a+29,b-188),ink,2)
  p.line((a-49,b-126,a+49,b-126),ink,2)
  for n in [-48,-39,39,48]:p.line((a+n,b-126,a+n,b-110),ink,2)
  p.line((a-21,b-105,a-107,b-26),ink,5)
  p.line((a-32,b-114,a-116,b-36),ink,2)
arr=np.asarray(im).astype(float)
arr+=rng.normal(0,3.6,(h,w,1))
mask=np.minimum(np.clip((x-170)/900,0,1)**1.45,np.clip((796-y)/281,0,1))
mask*=np.clip(.46+y/255,0,1)
out=Image.fromarray((np.array([10,10,12])+(arr-[10,10,12])*mask[:,:,None]).clip(0,255).astype('uint8'))
out.save('tv/gece.jpg',quality=88,optimize=True)
out.save('gece.jpg',quality=88,optimize=True)
