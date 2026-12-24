// checks a simplified mesh against the original: every sample point of an original face must have, within tau, a point of the new mesh with
// the same colour, facing and picture place (and the other way round). in: groups; out: one byte per original face, one per new face (1 = no match)
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
#include <float.h>
#include <pthread.h>
#define ST 14 /* xyz nxyz rgb uv, three more (lamp light on the ground, …) */
typedef struct{float mn[3];uint32_t l;float mx[3];uint32_t n;}Node;
typedef struct{uint32_t no,ns;float tau,ct,nt,ut;float*o,*s;uint8_t*ro,*rs;}Grp;
typedef struct{Node*B;uint32_t nb;uint32_t*ID;float*T;}Bvh;
static void bb(const float*t,float*mn,float*mx){for(int j=0;j<3;j++)for(int k=0;k<3;k++){float v=t[j*ST+k];if(v<mn[k])mn[k]=v;if(v>mx[k])mx[k]=v;}}
static void build(Bvh*b,uint32_t ni,uint32_t a,uint32_t n){Node*q=b->B+ni;float cn[3]={FLT_MAX,FLT_MAX,FLT_MAX},cx[3]={-FLT_MAX,-FLT_MAX,-FLT_MAX};for(int k=0;k<3;k++){q->mn[k]=FLT_MAX;q->mx[k]=-FLT_MAX;}for(uint32_t i=a;i<a+n;i++){const float*t=b->T+3*ST*(size_t)b->ID[i];bb(t,q->mn,q->mx);for(int k=0;k<3;k++){float c=(t[k]+t[ST+k]+t[2*ST+k])/3;if(c<cn[k])cn[k]=c;if(c>cx[k])cx[k]=c;}}
 if(n<=4){q->l=a;q->n=n;return;}int ax=0;for(int k=1;k<3;k++)if(cx[k]-cn[k]>cx[ax]-cn[ax])ax=k;float m=(cn[ax]+cx[ax])*.5f;uint32_t i=a,j=a+n;while(i<j){const float*t=b->T+3*ST*(size_t)b->ID[i];float c=(t[ax]+t[ST+ax]+t[2*ST+ax])/3;if(c<m)i++;else{j--;uint32_t x=b->ID[i];b->ID[i]=b->ID[j];b->ID[j]=x;}}if(i==a||i==a+n)i=a+n/2;uint32_t c=b->nb;b->nb+=2;q->l=c;q->n=0;build(b,c,a,i-a);build(b,c+1,i,a+n-i);}
static float closest(const float*t,const float*p,float*u,float*v){const float*a=t,*b=t+ST,*c=t+2*ST;float ab[3],ac[3],ap[3],bp[3],cp[3];for(int k=0;k<3;k++){ab[k]=b[k]-a[k];ac[k]=c[k]-a[k];ap[k]=p[k]-a[k];bp[k]=p[k]-b[k];cp[k]=p[k]-c[k];}
#define D(x,y) (x[0]*y[0]+x[1]*y[1]+x[2]*y[2])
 float d1=D(ab,ap),d2=D(ac,ap),d3=D(ab,bp),d4=D(ac,bp),d5=D(ab,cp),d6=D(ac,cp);float U,V;if(d1<=0&&d2<=0){U=V=0;}else if(d3>=0&&d4<=d3){U=1;V=0;}else{float vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){U=d1/(d1-d3);V=0;}else if(d6>=0&&d5<=d6){U=0;V=1;}else{float vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){U=0;V=d2/(d2-d6);}else{float va=d3*d6-d5*d4;if(va<=0&&(d4-d3)>=0&&(d5-d6)>=0){V=(d4-d3)/((d4-d3)+(d5-d6));U=1-V;}else{float dn=1/(va+vb+vc);U=vb*dn;V=vc*dn;}}}}
 *u=U;*v=V;float s=0;for(int k=0;k<3;k++){float e=a[k]+ab[k]*U+ac[k]*V-p[k];s+=e*e;}return s;}
static int match(const Bvh*b,const float*p,const Grp*g){uint32_t st[96];int sp=0;st[sp++]=0;float t2=g->tau*g->tau;while(sp){const Node*q=b->B+st[--sp];float d=0;for(int k=0;k<3;k++){float e=p[k]<q->mn[k]?q->mn[k]-p[k]:p[k]>q->mx[k]?p[k]-q->mx[k]:0;d+=e*e;}if(d>t2)continue;if(!q->n){st[sp++]=q->l;st[sp++]=q->l+1;continue;}
  for(uint32_t i=q->l;i<q->l+q->n;i++){const float*t=b->T+3*ST*(size_t)b->ID[i];float u,v;if(closest(t,p,&u,&v)>t2)continue;float w=1-u-v,at[11];for(int k=0;k<11;k++)at[k]=t[3+k]*w+t[ST+3+k]*u+t[2*ST+3+k]*v;float l=sqrtf(at[0]*at[0]+at[1]*at[1]+at[2]*at[2])+1e-9f;if((at[0]*p[3]+at[1]*p[4]+at[2]*p[5])/l<g->nt)continue;int ok=1;for(int k=3;k<6;k++)if(fabsf(at[k]-p[3+k])>g->ct)ok=0;for(int k=6;k<8;k++)if(fabsf(at[k]-p[3+k])>g->ut)ok=0;for(int k=8;k<11;k++)if(fabsf(at[k]-p[3+k])>.06f)ok=0;if(ok)return 1;}}return 0;}
static int own(const float*t,const float*p,const Grp*g){Node q;uint32_t id=0;Bvh b;b.B=&q;b.ID=&id;b.T=(float*)t;for(int k=0;k<3;k++){q.mn[k]=-FLT_MAX;q.mx[k]=FLT_MAX;}q.l=0;q.n=1;return match(&b,p,g);}
static void side(const Grp*g,const float*A,uint32_t na,const float*Bt,uint32_t nbt,uint8_t*r){if(!nbt){memset(r,1,na);return;}Bvh b;b.T=(float*)Bt;b.B=malloc(sizeof(Node)*(2*(size_t)nbt+4));b.ID=malloc(4*(size_t)nbt);for(uint32_t i=0;i<nbt;i++)b.ID[i]=i;b.nb=1;build(&b,0,0,nbt);
 for(uint32_t i=0;i<na;i++){const float*t=A+3*ST*(size_t)i;float mx=0;for(int e=0;e<3;e++){float s=0;for(int k=0;k<3;k++){float x=t[((e+1)%3)*ST+k]-t[e*ST+k];s+=x*x;}if(s>mx)mx=s;}mx=sqrtf(mx);float ab[3],ac[3],cr[3];for(int k=0;k<3;k++){ab[k]=t[ST+k]-t[k];ac[k]=t[2*ST+k]-t[k];}cr[0]=ab[1]*ac[2]-ab[2]*ac[1];cr[1]=ab[2]*ac[0]-ab[0]*ac[2];cr[2]=ab[0]*ac[1]-ab[1]*ac[0];float ar=sqrtf(D(cr,cr))*.5f;r[i]=0;if(ar<1e-7f||2*ar/mx<.0015f)continue;
  int n=7+(int)(mx/.12f)*3;if(n>90)n=90;static const float K[7][2]={{.333f,.333f},{.94f,.03f},{.03f,.94f},{.03f,.03f},{.485f,.485f},{.485f,.03f},{.03f,.485f}};for(int s=0;s<n;s++){float u,v;if(s<7){u=K[s][0];v=K[s][1];}else{u=fmodf(.5f+s*.7548777f,1);v=fmodf(.5f+s*.5698403f,1);if(u+v>1){u=1-u;v=1-v;}}float w=1-u-v,p[ST];for(int k=0;k<ST;k++)p[k]=t[k]*w+t[ST+k]*u+t[2*ST+k]*v;float l=sqrtf(p[3]*p[3]+p[4]*p[4]+p[5]*p[5])+1e-9f;p[3]/=l;p[4]/=l;p[5]/=l;if(!match(&b,p,g)&&own(t,p,g)){r[i]=1;break;}}}
 free(b.B);free(b.ID);}
static Grp*G;static uint32_t ng,nx;
static void*wk(void*u){(void)u;for(;;){uint32_t i=__sync_fetch_and_add(&nx,1);if(i>=ng)break;Grp*g=G+i;side(g,g->o,g->no,g->s,g->ns,g->ro);side(g,g->s,g->ns,g->o,g->no,g->rs);}return 0;}
int main(int c,char**v){(void)c;FILE*f=fopen(v[1],"rb");fread(&ng,4,1,f);G=calloc(ng,sizeof(Grp));for(uint32_t i=0;i<ng;i++){Grp*g=G+i;fread(&g->no,4,1,f);fread(&g->ns,4,1,f);fread(&g->tau,4,4,f);g->o=malloc(12*ST*(size_t)g->no+4);g->s=malloc(12*ST*(size_t)g->ns+4);g->ro=malloc(g->no+1);g->rs=malloc(g->ns+1);fread(g->o,12*ST,g->no,f);fread(g->s,12*ST,g->ns,f);}fclose(f);
 pthread_t t[2];for(int i=0;i<2;i++)pthread_create(t+i,0,wk,0);for(int i=0;i<2;i++)pthread_join(t[i],0);f=fopen(v[2],"wb");size_t a=0,b=0,A=0,B=0;for(uint32_t i=0;i<ng;i++){Grp*g=G+i;fwrite(g->ro,1,g->no,f);fwrite(g->rs,1,g->ns,f);A+=g->no;B+=g->ns;for(uint32_t k=0;k<g->no;k++)a+=g->ro[k];for(uint32_t k=0;k<g->ns;k++)b+=g->rs[k];}fclose(f);printf("original faces %zu unmatched %zu; new faces %zu unmatched %zu\n",A,a,B,b);return 0;}
