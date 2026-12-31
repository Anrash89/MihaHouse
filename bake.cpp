#include<bits/stdc++.h>
using namespace std;
struct Vec{float a[3];float& operator[](int i){return a[i];}};
struct Box{Vec l,h;};
Box obj[5000],tree[20000];int ids[5000],id[20000];
void build(int t,int a,int b){
 Box q=obj[ids[a]];
 for(int i=a;i<b;i++)for(int j=0;j<3;j++){q.l[j]=min(q.l[j],obj[ids[i]].l[j]);q.h[j]=max(q.h[j],obj[ids[i]].h[j]);}
 tree[t]=q;id[t]=-1;
 if(a+1==b){id[t]=ids[a];return;}
 int k=0;for(int j=1;j<3;j++)if(q.h[j]-q.l[j]>q.h[k]-q.l[k])k=j;
 int m=(a+b)/2;nth_element(ids+a,ids+m,ids+b,[k](int i,int j){return obj[i].l[k]+obj[i].h[k]<obj[j].l[k]+obj[j].h[k];});
 build(t*2,a,m);build(t*2+1,m,b);
}
inline float hit(int t,Vec &p,Vec &dir,float limit){
 Box &q=tree[t];float near=0,far=limit;
 for(int k=0;k<3;k++){
 float u=(q.l[k]-p[k])*dir[k],v=(q.h[k]-p[k])*dir[k];
 near=max(near,min(u,v));far=min(far,max(u,v));}
 if(near>=far)return limit;
 if(id[t]>=0)return near;
 float d=hit(t*2,p,dir,limit);return d<=.001?d:hit(t*2+1,p,dir,d);
}
struct Face{int n,k,s,w,h,x,y;};vector<Face> faces;
const int W=2048;unsigned char img[W][W];
int main(int argc,char**argv){
 int n=0;Vec p,d;
 while(cin>>p[0]>>p[1]>>p[2]>>d[0]>>d[1]>>d[2]){
 ids[n]=n;
 for(int k=0;k<3;k++){obj[n].l[k]=p[k]-d[k]*.5;obj[n].h[k]=p[k]+d[k]*.5;
 auto res=[](float f){return min(193,2+int(f*15));};
 for(int s:{-1,1})faces.push_back({n,k,s,res(d[(k+1)%3]),res(d[(k+2)%3])});}
 n++;}
 build(1,0,n);sort(faces.begin(),faces.end(),[](auto a,auto b){return a.h>b.h;});int x=0,y=0,H=0;ofstream out("uv.js");out<<"export const lm=[";
 for(auto &f:faces){if(x+f.w+2>=W){x=0;y+=H;H=0;}f.x=x+1;f.y=y+1;H=max(H,f.h+2);x+=f.w+2;}
 sort(faces.begin(),faces.end(),[](auto a,auto b){return tie(a.n,a.k,a.s)<tie(b.n,b.k,b.s);});for(auto f:faces) out<<f.x<<","<<f.y<<","<<f.w<<","<<f.h<<","; out<<"]";cerr<<y+H<<endl;if(y+H>W)return 1;
 int samples=atoi(argv[1]);
 #pragma omp parallel for schedule(dynamic)
 for(size_t i=0;i<faces.size();i++){
 auto f=faces[i];Box b=obj[f.n];int k=f.k,u=(k+1)%3,v=(k+2)%3;
 for(int j=0;j<f.h;j++)for(int a=0;a<f.w;a++){
 Vec p;p[k]=(f.s>0?b.h[k]:b.l[k])+f.s*.003;
 p[u]=b.l[u]+(b.h[u]-b.l[u])*(a+.19)/(f.w-.62);
 p[v]=b.l[v]+(b.h[v]-b.l[v])*(j+.19)/(f.h-.62);
 float light=0,sun=0;
 for(int r=0;r<samples;r++){
 float t=(r+.5f)/samples,ph=r*2.399963f;Vec q;
 q[k]=f.s/sqrtf(t);q[u]=1/(cosf(ph)*sqrtf(1-t)+.00001f);q[v]=1/(sinf(ph)*sqrtf(1-t)+.00001f);
 float h=hit(1,p,q,18);
 light+=.075+.27*(1-expf(-h*4))+.16*(1-expf(-h*.42))+(h>17.9?.79f:0);
 if(r%4==0){Vec sd={-.42f+.044f*sinf(ph),.68f,.78f+.044f*cosf(ph)};float n=sd[k]*f.s;if(n>0){for(int w=0;w<3;w++)sd[w]=1/sd[w];if(hit(1,p,sd,20)>19.9)sun+=n*4;}}
 }
 float A=light/samples,B=sun/samples;
 float l=.82*A*A+.21*A+1.12*B;
 img[f.y+j][f.x+a]=min(255.f,156*sqrtf(l));
 }
 for(int j=-1;j<=f.h;j++)for(int a=-1;a<=f.w;a++)img[f.y+j][f.x+a]=img[f.y+clamp(j,0,f.h-1)][f.x+clamp(a,0,f.w-1)];
 }
 cout.write((char*)img,sizeof img);
}
