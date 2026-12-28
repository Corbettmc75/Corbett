# A stand-in rhythm used ONLY to look at the scenes before the real recording arrives.
import numpy as np,sys
fps=int(sys.argv[2]);n=int(float(sys.argv[3])*fps);t=np.arange(n)/fps;b=t*84/60
sm=lambda x,k:np.convolve(np.pad(x,(k,k),'edge'),np.hanning(2*k+1)/np.hanning(2*k+1).sum(),'same')[k:-k]
bass=sm(np.exp(-((b/2)%1)*3.2),3)*.8;mid=.35+.35*sm(np.exp(-((b*2)%1)*3),2);high=sm(np.exp(-((b*2+.5)%1)*5),2)*.8;v1=.5+.4*np.sin(t*.9)*np.sin(t*.37);v2=.5+.4*np.sin(t*.8+1)*np.sin(t*.29+2);q=np.zeros(n)
I=lambda x:np.cumsum(x)/fps*4
np.stack([bass,mid,high,v1,v2,high*0,q,I(bass),I(mid),I(v1),I(high),q],1).astype('f4').tofile(sys.argv[1])
