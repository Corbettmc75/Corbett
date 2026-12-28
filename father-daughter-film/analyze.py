"""analyze.py <recording> <fps> <features.bin> <storyboard.txt> [flower_s=126] [portal_s=auto] [harmony_s=auto]
Listens to the recording (never changes it) and writes what the picture follows, one row per frame.
The two voices are ESTIMATED from pitch (lower / higher singer) because the recording is a single mix."""
import sys,subprocess,numpy as np
from scipy.signal import stft
from scipy.ndimage import median_filter,gaussian_filter1d as G
src,fps,out,sb=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4];opt=dict(a.split('=') for a in sys.argv[5:])
sr=22050;x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-map','0:a:0','-ac','1','-ar',str(sr),'-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout,'f4')
dur=len(x)/sr;n=int(np.ceil(dur*fps));hop=sr/fps
f,t,Z=stft(x,sr,nperseg=4096,noverlap=4096-512,nfft=4096);M=np.abs(Z)
H=median_filter(M,(1,17));P=np.maximum(M-H,0) # sustained tones / plucks
band=lambda A,a,b:np.sqrt((A[(f>=a)&(f<b)]**2).sum(0));T=np.arange(n)/fps
def env(e,up,dn):
    e=np.log1p(e/(np.percentile(e,60)+1e-9)*1.5);lo,hi=np.percentile(e,8),np.percentile(e,97);e=np.clip((e-lo)/(hi-lo+1e-9),0,1.15);e=np.interp(T,t,e);y=np.zeros(n);v=0
    for i,q in enumerate(e):v+=(q-v)*(1-np.exp(-1/(fps*(up if q>v else dn))));y[i]=v
    return y
bass=env(band(M,40,170),.03,.28);mid=env(band(P,170,2500),.02,.22);high=env(band(P,3500,10000),.015,.16)
def sing(lo,hi): # strength of a pitch and its overtones, the way a voice (not one string) stacks them
    c=np.geomspace(lo,hi,40);S=[]
    for p in c:S.append(sum(H[int(round(p*k/f[1]))]*w for k,w in((1,.7),(2,1),(3,1),(4,.8),(5,.6),(6,.4))))
    return np.max(S,0)
v1=env(sing(98,225)*(band(H,500,3000)/(band(H,60,3000)+1e-9)),.08,.4);v2=env(sing(235,560)*(band(H,800,4000)/(band(H,60,4000)+1e-9)),.08,.4)
rms=np.interp(T,t,G(np.sqrt((M**2).sum(0)),3));ref=np.percentile(rms,60);quiet=G(np.clip(1-rms/(ref*.16),0,1),fps*.12);hit=np.clip(mid-G(mid,fps*.3),0,1)
I=lambda e:np.cumsum(e)/fps*4
np.stack([bass,mid,high,v1,v2,hit,quiet,I(bass),I(mid),I((v1+v2)/2),I(high),quiet],1).astype('f4').tofile(out)
fl=float(opt.get('flower_s',126))
g=np.where((T>fl+25)&(T<dur-45),G(rms,fps*.8),9e9);po=float(opt.get('portal_s',T[np.argmin(g)])) # the quietest breath after the flower: where the songs meet
both=G(np.minimum(v1,v2),fps*3);w=(T>fl+22)&(T<po-15);ha=float(opt.get('harmony_s',max(fl+22,T[w][np.argmax(both[w])]-8) if w.any() else fl+22))
end=dur-min(32,dur*.1);L=end-po
cues=[(0,'starry',4),(fl*.34,'garden',7),(fl*.68,'eye',6),(fl-1.2,'bloom',5),(ha,'rivers',6),(po-3,'portal',7),(po+.16*L,'chambers',7),(po+.58*L,'torus',7),(end,'home',8)]
open(sb,'w').write(''.join(f'{a:.2f} {b} {c}\n' for a,b,c in cues));print(f'length {dur:.2f}s, songs meet at {po:.1f}s, harmony at {ha:.1f}s');print(open(sb).read())
