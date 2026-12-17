"""Looping flame field, glowing wood and embers. Requires OpenCV with H.264."""
import cv2 as cv
import numpy as np
rng=np.random.default_rng(73)
W,H=800,450
out=cv.VideoWriter('tv/hearth.mp4',cv.VideoWriter_fourcc(*'avc1'),24,(W,H))
assert out.isOpened()
y,x=np.mgrid[:H,:W].astype('float32')
def noise(w,h):
    return cv.resize(rng.normal(size=(h,w)).astype('float32'),(W,H),interpolation=cv.INTER_CUBIC)
layers=[noise(12,8),noise(28,14),noise(55,26),noise(120,72)]
wood=np.zeros_like(y)
for cx,cy,angle,length,r in [(520,325,.25,186,27),(657,301,-.39,168,23),(528,375,-.22,178,25),(636,357,.19,151,25)]:
    a=x-cx;b=y-cy-angle*a
    mask=(np.abs(a)<length)&(np.abs(b)<r+noise(100,6)*2)
    grain=noise(34,182)*.11+noise(15,60)*.14+noise(96,128)*.06
    wood[mask]=np.maximum(.06,.24-b/r*.13+grain)[mask]
sparks=rng.random((48,4))
base=(.68+.1*np.cos(x*.061)+.15*np.cos(x*.034))*np.exp(-((x-585)/175)**4)
for i in range(144):
    t=i/144
    n=sum(cv.remap(f,x,y+H*((t*speed)%1),cv.INTER_LINEAR,borderMode=cv.BORDER_WRAP)*weight for f,speed,weight in zip(layers,[1,2,2,3],[.55,.32,.16,.075]))
    h=np.clip((340-y)/270,0,1.5)
    fuel=cv.remap(base,x+n*45*h,y,cv.INTER_LINEAR)
    heat=np.clip(fuel*1.7-h*1.6+n*(.25+.32*h),0,1.3)*np.exp(-np.maximum(y-340,0)/35)*np.clip(1.5-np.abs(x-580)/175,0,1)
    heat=np.where(wood>0,wood*(1+.18*n),heat)
    for seed,offset,drift,speed in sparks:
        age=(offset+t*(1+int(speed*3)))%1
        cv.circle(heat,(int(435+seed*290+drift*40*np.sin(age*7)),int(348-age*310)),1,float(1-age),-1)
    glow=cv.resize(cv.GaussianBlur(cv.resize(heat,(100,56)),(15,15),4),(W,H))
    v=np.maximum(heat+.39*glow,0)
    rgb=np.stack([np.minimum(v*2.6,1),np.clip((v-.28)*1.12,0,1),np.clip((v-.76)*1.12,0,1)],2)
    out.write(np.ascontiguousarray((rgb[:,:,::-1]*245+6).astype('uint8')))
out.release()
