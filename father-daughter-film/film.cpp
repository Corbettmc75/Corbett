// film <features.bin> <storyboard.txt> <w> <h> <fps> <first> <last> > rgb24        still mode: first==last writes one settled frame
#include "scenes.h"
#include <cstdio>
#include <cstdlib>
#include <vector>
#include <thread>
#include <atomic>
#include <functional>
#include <string>
using namespace std;typedef V3(*Scene)(V2,const Au&);
template<V3(*S)(V2,const Au&)>__attribute__((noinline))static V3 W(V2 p,const Au&a){return S(p,a);}
static Scene SC[]={W<starry>,W<garden>,W<eye>,W<bloom>,W<rivers>,W<portal>,W<chambers>,W<torus>,W<home>};static const char*NM[]={"starry","garden","eye","bloom","rivers","portal","chambers","torus","home"};
struct Cue{float t0;int s;float x;};struct Ft{float v[12];};
static void par(int n,const function<void(int)>&f){atomic<int>k{0};vector<thread>T;for(int i=0;i<4;i++)T.emplace_back([&]{int j;while((j=k++)<n)f(j);});for(auto&t:T)t.join();}
int main(int c,char**v){FILE*f=fopen(v[1],"rb");vector<Ft>A;Ft x;while(fread(&x,sizeof x,1,f)==1)A.push_back(x);fclose(f);vector<Cue>Q;f=fopen(v[2],"r");char nm[64];float t0,xf;while(fscanf(f,"%f %63s %f",&t0,nm,&xf)==3)for(int i=0;i<9;i++)if(!strcmp(nm,NM[i]))Q.push_back({t0,i,xf});fclose(f);
  int w=atoi(v[3]),h=atoi(v[4]),fps=atoi(v[5]),a0=atoi(v[6]),a1=atoi(v[7]);bool still=a0==a1;float D=A.size()/(float)fps;srand(5);for(auto&q:NT)q=rand()/(float)RAND_MAX;
  size_t N=(size_t)w*h;vector<float>cur(N*3+64),prev(N*3+64),bl;vector<uint8_t>out(N*3);int bw=w/4,bh=h/4;vector<float>B1(bw*bh*3),B2(bw*bh*3),B3(bw*bh*3);int warm=still?10:a0>0?24:0;
  for(int n=max(0,a0-warm);n<=(still?a0:a1-1);n++){if(n>=(int)A.size())break;const float*m=A[n].v;float t=n/(float)fps;int k=0;while(k+1<(int)Q.size()&&t>=Q[k+1].t0)k++;auto au=[&](int i){float s=Q[i].t0-(i?Q[i].x*.5f:0),e=i+1<(int)Q.size()?Q[i+1].t0+Q[i+1].x*.5f:D;return Au{t,m[0],m[1],m[2],m[3],m[4],m[5],m[6],m[7],m[8],m[9],m[10],min(1.f,max(0.f,(t-s)/(e-s))),e-s};};
    int o=-1;float mixv=0;if(k+1<(int)Q.size()&&t>Q[k+1].t0-Q[k+1].x*.5f){o=k+1;mixv=(t-(Q[o].t0-Q[o].x*.5f))/Q[o].x;}else if(k>0&&t<Q[k].t0+Q[k].x*.5f){o=k;k=k-1;mixv=(t-(Q[o].t0-Q[o].x*.5f))/Q[o].x;}
    Au a=au(k),b=o>=0?au(o):a;float quiet=1-.35f*a.quiet;bool viaPortal=o>=0&&(Q[o].s==5||Q[k].s==5||Q[k].s==2||Q[o].s==3);float fb=.52f;
    par(h/4,[&](int r4){for(int y=r4*4;y<r4*4+4;y++)for(int X=0;X<w;X+=16){F px;for(int i=0;i<16;i++)px[i]=X+i;V2 p={(px+.5f-w*.5f)/(h*.5f),(F)(-(y+.5f-h*.5f)/(h*.5f))};
        // silence draws everything gently inward
        p=p*(F)(1+.10f*a.quiet);V3 col;if(o<0)col=SC[Q[k].s](p,a);else{F r=len(p),n1=fbm({p.x*2.3f+k*5,p.y*2.3f-t*.13f},4);float e=mixv*mixv*(3-2*mixv);F q=viaPortal?r*.62f+.42f*n1:.55f*n1*1.6f+.12f*r;F m=ss(-.16f,.16f,(F)(e*1.75f-.3f)-q);V2 bend={(noi({p.x*3,p.y*3+t*.2f})-.5f)*(.35f*mixv),(noi({p.x*3+9,p.y*3})-.5f)*(.35f*mixv)};I any=m<.999f;I any2=m>.001f;V3 C1=v3(0,0,0),C2=C1;if(__builtin_reduce_or(any))C1=SC[Q[k].s]((p+bend)*(F)(1-.25f*mixv),a);if(__builtin_reduce_or(any2))C2=SC[Q[o].s](p*(F)(1.25f-.25f*mixv),b);F edge=4*m*(1-m);col=mix(C1,C2,m)+mix(v3(1.f,.55f,.2f),v3(.55f,.4f,1.f),n1)*(edge*.38f);}
        col.x=mn(mx(col.x,0.f),6.f);col.y=mn(mx(col.y,0.f),6.f);col.z=mn(mx(col.z,0.f),6.f);
        // sparks that answer the high strings, at three depths
        {F s=0;for(int j=0;j<3;j++){float sc=9+7*j;V2 q={p.x*sc+a.phH*.10f*(j+1)*.4f+3*j,p.y*sc-a.t*.18f*(j+1)};F ix=fl(q.x),iy=fl(q.y),hh=h2(toi(ix)+j*37,toi(iy)+11);V2 d={fr(q.x)-.25f-.5f*fr(hh*13),fr(q.y)-.25f-.5f*fr(hh*29)};F d2=dot(d,d);s+=ss(.80f,1,hh)*(.0012f/(d2+.0016f))*pw(.5f+.5f*cosT(hh*7+a.t*.23f+a.phH*.12f),4.f)*ss(.22f,.05f,d2);}col=col+v3(1.f,.88f,.68f)*(s*(.10f+1.1f*a.high));}
        // memory: the last frame, carried outward along the bass, so light leaves trails like wet paint
        {float z=1-.0035f-.010f*a.bass;F sx=(p.x/(1+.10f*a.quiet)),sy=(p.y/(1+.10f*a.quiet));F wx=(noi({sx*2.6f,sy*2.6f+t*.1f})-.5f)*.006f,wy=(noi({sx*2.6f+31,sy*2.6f})-.5f)*.006f;F u=cl((sx*z+wx)*(h*.5f)+w*.5f-.5f,0,w-1.01f),vv=cl(-(sy*z+wy)*(h*.5f)+h*.5f-.5f,0,h-1.01f);F fu=u-fl(u),fv=vv-fl(vv);I I0=toi(fl(vv))*w+toi(fl(u));F c3[3];for(int q=0;q<3;q++){F s00,s10,s01,s11;const float*P=prev.data()+q*N;for(int i=0;i<16;i++){int z0=I0[i];s00[i]=P[z0];s10[i]=P[z0+1];s01[i]=P[z0+w];s11[i]=P[z0+w+1];}c3[q]=mix(mix(s00,s10,fu),mix(s01,s11,fu),fv);}float K=(n==max(0,a0-warm))?0:fb;F lo=(F)K;col={mix(col.x,c3[0],lo),mix(col.y,c3[1],lo),mix(col.z,c3[2],lo)};}
        int cnt=min(16,w-X);for(int i=0;i<cnt;i++){size_t z=(size_t)y*w+X+i;cur[z]=col.x[i];cur[N+z]=col.y[i];cur[2*N+z]=col.z[i];}}});
    if(n>=a0){ // glow, prism, tone
      par(bh,[&](int y){for(int X=0;X<bw;X++)for(int q=0;q<3;q++){float s=0;for(int j=0;j<4;j++)for(int i=0;i<4;i++)s+=cur[q*N+(y*4+j)*(size_t)w+X*4+i];s/=16;B1[(y*bw+X)*3+q]=max(0.f,s-.55f);}});
      auto blur=[&](vector<float>&S,vector<float>&T,int R){vector<float>K(R*2+1);float z=0;for(int i=-R;i<=R;i++)z+=K[i+R]=exp(-3.5f*i*i/(R*R));for(auto&q:K)q/=z;par(bh,[&](int y){for(int X=0;X<bw;X++)for(int q=0;q<3;q++){float s=0;for(int i=-R;i<=R;i++)s+=K[i+R]*S[(y*bw+min(bw-1,max(0,X+i)))*3+q];B3[(y*bw+X)*3+q]=s;}});par(bh,[&](int y){float*o_=&T[y*bw*3];fill(o_,o_+bw*3,0.f);for(int i=-R;i<=R;i++){const float*s=&B3[min(bh-1,max(0,y+i))*bw*3];float g=K[i+R];for(int X=0;X<bw*3;X++)o_[X]+=g*s[X];}});};
      blur(B1,B2,bh/42);vector<float>&G1=B2;static vector<float>G2;G2.resize(B2.size());blur(B2,G2,bh/9);
      par(h,[&](int y){for(int X=0;X<w;X++){size_t z=(size_t)y*w+X;float dx=(X-w*.5f)/(h*.5f),dy=(y-h*.5f)/(h*.5f),r2=dx*dx+dy*dy;int s=(int)(dx*r2*(1.1f+1.6f*a.high)*h/1080.f);int xr=min(w-1,max(0,X+s)),xb=min(w-1,max(0,X-s));float C[3]={cur[(size_t)y*w+xr],cur[N+z],cur[2*N+(size_t)y*w+xb]};float gx=min(bw-1.01f,max(0.f,(X+.5f)/4-.5f)),gy=min(bh-1.01f,max(0.f,(y+.5f)/4-.5f));int ix=gx,iy=gy;float fx=gx-ix,fy=gy-iy;float vg=1-.13f*r2;uint32_t hs=(uint32_t)(z*2654435761u)^(uint32_t)(n*40503u);hs^=hs>>15;hs*=2246822519u;hs^=hs>>13;float gr=((hs&1023)/1023.f-.5f)*.012f;float o3[3];for(int q=0;q<3;q++){auto sm=[&](vector<float>&S){int z0=(iy*bw+ix)*3+q;return (S[z0]*(1-fx)+S[z0+3]*fx)*(1-fy)+(S[z0+bw*3]*(1-fx)+S[z0+bw*3+3]*fx)*fy;};float e=(C[q]+.42f*sm(G1)+.55f*sm(G2))*vg*quiet*.72f;/* filmic curve */o3[q]=min(1.f,max(0.f,e*(2.51f*e+.03f)/(e*(2.43f*e+.59f)+.14f)));}
        float lum=.3f*o3[0]+.59f*o3[1]+.11f*o3[2];for(int q=0;q<3;q++){float e=min(1.f,max(0.f,lum+(o3[q]-lum)*1.22f));e=powf(e,1/1.75f);out[z*3+q]=(uint8_t)min(255.f,max(0.f,(e+gr)*255+.5f));}}});
      fwrite(out.data(),1,out.size(),stdout);fflush(stdout);}
    swap(cur,prev);if(!still&&n%240==0)fprintf(stderr,"frame %d\n",n);}
}
