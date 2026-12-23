import cv2,numpy as np,sys
for f in sys.argv[1:]:
    c=cv2.VideoCapture(f);F=[]
    while True:
        ok,x=c.read()
        if not ok:break
        F.append(cv2.cvtColor(cv2.resize(x,(108,192),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32))
    T=lambda a:np.abs(a).reshape(16,12,9,12).mean((1,3)); out=[]
    for i in range(1,len(F)-1):
        a,b,d=T(F[i]-F[i-1]),T(F[i]-F[i+1]),T(F[i+1]-F[i-1]); m=(np.minimum(a,b)>2.2*d+14)
        if m.sum()>=2: out.append((i,round(i/30,2),int(m.sum())))
    print(f.split('/')[-1],len(F),'fotogrammi, isolati:',out)
