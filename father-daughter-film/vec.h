// Sixteen pixels at a time. Small GLSL-like layer over clang vectors.
#pragma once
#include <cmath>
#include <cstdint>
#include <cstring>
typedef float F __attribute__((ext_vector_type(16)));
typedef int32_t I __attribute__((ext_vector_type(16)));
#define IN static inline __attribute__((always_inline))
IN F fl(F x){return __builtin_elementwise_floor(x);} IN F fr(F x){return x-fl(x);} IN F ab(F x){return __builtin_elementwise_abs(x);}
IN F mn(F a,F b){return __builtin_elementwise_min(a,b);} IN F mx(F a,F b){return __builtin_elementwise_max(a,b);} IN F mn(F a,float b){return mn(a,(F)b);} IN F mx(F a,float b){return mx(a,(F)b);}
IN F sq(F x){return __builtin_elementwise_sqrt(mx(x,0.f));} IN F cl(F x,float a=0,float b=1){return mn(mx(x,a),b);} IN F mix(F a,F b,F t){return a+(b-a)*t;}
IN F ss(float a,float b,F x){F t=cl((x-a)/(b-a));return t*t*(3-2*t);} IN float ssf(float a,float b,float x){float t=fmin(1,fmax(0,(x-a)/(b-a)));return t*t*(3-2*t);}
IN I toi(F x){return __builtin_convertvector(x,I);} IN F tof(I x){return __builtin_convertvector(x,F);} IN F sel(I m,F a,F b){return m?a:b;}
IN F cosT(F t){t=ab(t-fl(t+.5f));F x=t-.25f;x*=-6.2831853f;F y=x*x;return x*(1+y*(-.16666667f+y*(.0083333f+y*(-.00019841f+y*2.6e-6f))));} // cosine of turns
IN F cs(F x){return cosT(x*.15915494f);} IN F sn(F x){return cosT(x*.15915494f-.25f);}
IN F ex2(F x){x=cl(x,-60,60);F i=fl(x),f=x-i;F p=1+f*(.6931472f+f*(.2402265f+f*(.0555041f+f*(.0096181f+f*.0013333f))));I e=(toi(i)+127)<<23;return p*(F)e;} IN F ex(F x){return ex2(x*1.442695f);}
IN F lg2(F x){I b=(I)mx(x,1e-20f);I e=(b>>23)-127;F m=(F)((b&0x7fffff)|0x3f800000);F t=(m-1.41421356f)/(m+1.41421356f),y=t*t;return tof(e)+.5f+t*(2.8853909f+y*(.9617970f+y*(.5770782f+y*.412199f)));} IN F lg(F x){return lg2(x)*.6931472f;} IN F pw(F a,F b){return ex2(lg2(a)*b);} IN F pw(F a,float b){return pw(a,(F)b);}
IN F at2(F y,F x){F ax=ab(x),ay=ab(y),a=mn(ax,ay)/(mx(ax,ay)+1e-12f),s=a*a;F r=a*(.99997726f+s*(-.33262347f+s*(.19354346f+s*(-.11643287f+s*(.05265332f-s*.01172120f)))));r=sel(ay>ax,1.5707963f-r,r);r=sel(x<0,3.14159265f-r,r);return sel(y<0,-r,r);}
struct V2{F x,y;};struct V3{F x,y,z;};
IN V2 operator+(V2 a,V2 b){return{a.x+b.x,a.y+b.y};}IN V2 operator-(V2 a,V2 b){return{a.x-b.x,a.y-b.y};}IN V2 operator*(V2 a,F s){return{a.x*s,a.y*s};}
IN V3 operator+(V3 a,V3 b){return{a.x+b.x,a.y+b.y,a.z+b.z};}IN V3 operator-(V3 a,V3 b){return{a.x-b.x,a.y-b.y,a.z-b.z};}IN V3 operator*(V3 a,F s){return{a.x*s,a.y*s,a.z*s};}IN V3 operator*(V3 a,V3 b){return{a.x*b.x,a.y*b.y,a.z*b.z};}
IN V3 v3(float a,float b,float c){return{(F)a,(F)b,(F)c};} IN F dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;} IN F dot(V2 a,V2 b){return a.x*b.x+a.y*b.y;} IN F len(V2 a){return sq(dot(a,a));} IN F len(V3 a){return sq(dot(a,a));} IN V3 nrm(V3 a){return a*(1/(len(a)+1e-9f));} IN V3 mix(V3 a,V3 b,F t){return a+(b-a)*t;} IN V3 crs(V3 a,V3 b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
IN V2 rot(V2 p,F a){F c=cs(a),s=sn(a);return{p.x*c-p.y*s,p.x*s+p.y*c};}
IN F h2(I x,I y){I h=x*374761393+y*668265263;h=(h^((h>>13)&0x7ffff))*1274126177;h^=(h>>16)&0xffff;return tof(h&0xffffff)*(1.f/16777216);}
IN F noi(V2 p){F ix=fl(p.x),iy=fl(p.y);F u=p.x-ix,v=p.y-iy;u=u*u*(3-2*u);v=v*v*(3-2*v);I x=toi(ix),y=toi(iy);return mix(mix(h2(x,y),h2(x+1,y),u),mix(h2(x,y+1),h2(x+1,y+1),u),v);}
IN F fbm(V2 p,int o){F s=0;float a=.5;for(int i=0;i<o;i++){s+=a*noi(p);p={p.x*1.62f+p.y*1.18f+7.3f,p.y*1.62f-p.x*1.18f+3.1f};a*=.5f;}return s;}
IN V3 pal(F t,const float*d,float b=.5f){return{b+b*cosT(t+d[0]),b+b*cosT(t+d[1]),b+b*cosT(t+d[2])};}
