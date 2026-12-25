// 滑石題目：6x6，金色小船（A，橫的兩格，第三排）要從右邊出去。隨機擺，廣度優先算最少幾步。
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
typedef struct{int n,len[14],hor[14],fix[14];}Lv; static uint64_t rs=88172645463325252ULL; static uint32_t rnd(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs>>16;}
#define HS (1<<21)
static uint64_t H[HS],Q[1200000]; static int D[1200000]; static uint32_t used[HS]; static uint32_t ep=0;
static int add(uint64_t k){uint32_t h=(k*11400714819323198485ULL)>>43; while(used[h]==ep){if(H[h]==k)return 0;h=(h+1)&(HS-1);}used[h]=ep;H[h]=k;return 1;}
static int solve(Lv*L,int*p0,int lim){ep++;int qh=0,qt=0;uint64_t k=0;for(int i=0;i<L->n;i++)k|=(uint64_t)p0[i]<<(3*i);add(k);Q[qt]=k;D[qt++]=0;while(qh<qt){k=Q[qh];int d=D[qh++];if(d>lim)return -1;int p[14];char g[36];memset(g,0,36);for(int i=0;i<L->n;i++){p[i]=(k>>(3*i))&7;for(int j=0;j<L->len[i];j++)g[L->hor[i]?L->fix[i]*6+p[i]+j:(p[i]+j)*6+L->fix[i]]=1;}
 {int c=p[0]+2,ok=1;for(;c<6;c++)if(g[2*6+c])ok=0;if(ok)return d+1;}
 for(int i=0;i<L->n;i++){for(int s=-1;s<=1;s+=2){int q=p[i];for(;;){int nx=q+s,c=s>0?q+L->len[i]:q-1;if(c<0||c>5)break;int ce=L->hor[i]?L->fix[i]*6+c:c*6+L->fix[i];if(g[ce])break;q=nx;uint64_t m=(k&~(7ULL<<(3*i)))|((uint64_t)q<<(3*i));if(add(m)){if(qt>=1190000)return -2;Q[qt]=m;D[qt++]=d+1;}}}}}
 return -1;}
int main(int c,char**v){rs^=atoi(v[1])*7919ULL;int lo=atoi(v[2]),hi=atoi(v[3]),want=atoi(v[4]),mp=atoi(v[5]);int got=0;for(long t=0;got<want&&t<60000000;t++){Lv L;int p[14];char g[37];memset(g,'.',36);g[36]=0;L.n=1;L.len[0]=2;L.hor[0]=1;L.fix[0]=2;p[0]=rnd()%2;g[12+p[0]]=g[13+p[0]]='A';int T=5+rnd()%(mp-5);for(int tr=0;tr<60&&L.n<=T;tr++){int len=rnd()%3?2:3,h=rnd()%2,f=rnd()%6,q=rnd()%(7-len);if(h&&f==2)continue;int ok=1;for(int j=0;j<len;j++)if(g[h?f*6+q+j:(q+j)*6+f]!='.')ok=0;if(!ok)continue;for(int j=0;j<len;j++)g[h?f*6+q+j:(q+j)*6+f]='A'+L.n;L.len[L.n]=len;L.hor[L.n]=h;L.fix[L.n]=f;p[L.n]=q;L.n++;}
 int r=solve(&L,p,hi+1);if(r>=lo&&r<=hi){printf("%d %s\n",r,g);fflush(stdout);got++;}}}
