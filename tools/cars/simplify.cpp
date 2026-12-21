// Спрощення сітки машини (quadric error, half-edge collapse) для tools/cars/gltf2game.py.
// Збірка: g++ -O2 -std=c++17 -o tools/cars/simplify tools/cars/simplify.cpp
// Вхід (stdin, little-endian): int nv, int nt, int target, int keepUV, float P[nv*3], int T[nt*3], float CUV[nt*6]
// Вихід (stdout): int nv, int nt, float P[nv*3], int T[nt*3], float CUV[nt*6]
// Вершини, що мають різні uv у сусідніх трикутниках (шов текстури, коли keepUV=1), і неманіфолдні не видаляються;
// вершина на відкритому краї зсувається тільки вздовж краю (площини-обмеження тримають контур).
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <queue>
#include <algorithm>
#include <map>
using namespace std;
struct Q { double a[10]; Q(){for(double&x:a)x=0;}
  void addPlane(double nx,double ny,double nz,double d,double w){double p[4]={nx,ny,nz,d};int k=0;for(int i=0;i<4;i++)for(int j=i;j<4;j++)a[k++]+=w*p[i]*p[j];}
  void add(const Q&o){for(int i=0;i<10;i++)a[i]+=o.a[i];}
  double ev(const double*v)const{double x=v[0],y=v[1],z=v[2];
    return a[0]*x*x+2*a[1]*x*y+2*a[2]*x*z+2*a[3]*x+a[4]*y*y+2*a[5]*y*z+2*a[6]*y+a[7]*z*z+2*a[8]*z+a[9];}};
static int nv,nt;static vector<double>P;static vector<int>T;static vector<float>UV;static vector<char>dead,locked,bnd;
static vector<vector<int>>vt;static vector<int>ver;static vector<Q>q;
static void norm(int t,const double*sub,int sv,double*n){const double*p[3];for(int k=0;k<3;k++){int v=T[t*3+k];p[k]=(v==sv&&sub)?sub:&P[v*3];}
  double e1[3],e2[3];for(int i=0;i<3;i++){e1[i]=p[1][i]-p[0][i];e2[i]=p[2][i]-p[0][i];}
  n[0]=e1[1]*e2[2]-e1[2]*e2[1];n[1]=e1[2]*e2[0]-e1[0]*e2[2];n[2]=e1[0]*e2[1]-e1[1]*e2[0];}
static bool hasV(int t,int v){return T[t*3]==v||T[t*3+1]==v||T[t*3+2]==v;}
static map<pair<int,int>,int> edgeCount(){map<pair<int,int>,int>E;for(int t=0;t<nt;t++){if(dead[nv+t])continue;for(int k=0;k<3;k++){int a=T[t*3+k],b=T[t*3+(k+1)%3];if(a>b)swap(a,b);E[{a,b}]++;}}return E;}
struct C{double c;int s,d,vs,vd;bool operator<(const C&o)const{return c>o.c;}};
static vector<char>tdead;
static bool isBndEdge(int a,int b){int n=0;for(int t:vt[a])if(!tdead[t]&&hasV(t,b))n++;return n==1;}
static bool valid(int s,int d){
  if(dead[s]||dead[d]||locked[s])return false;
  if(bnd[s]&&!(bnd[d]&&isBndEdge(s,d)))return false;
  // спільні сусіди s і d мають бути рівно вершинами трикутників на ребрі (умова лінку)
  vector<int>ns,nd;for(int t:vt[s])if(!tdead[t])for(int k=0;k<3;k++)ns.push_back(T[t*3+k]);
  for(int t:vt[d])if(!tdead[t])for(int k=0;k<3;k++)nd.push_back(T[t*3+k]);
  sort(ns.begin(),ns.end());ns.erase(unique(ns.begin(),ns.end()),ns.end());sort(nd.begin(),nd.end());nd.erase(unique(nd.begin(),nd.end()),nd.end());
  int common=0;for(int x:ns)if(x!=s&&x!=d&&binary_search(nd.begin(),nd.end(),x))common++;
  int shared=0;for(int t:vt[s])if(!tdead[t]&&hasV(t,d))shared++;
  if(shared==0||common!=shared)return false;
  const double*pd=&P[d*3];
  for(int t:vt[s]){if(tdead[t]||hasV(t,d))continue;double n0[3],n1[3];norm(t,nullptr,-1,n0);norm(t,pd,s,n1);
    double l0=sqrt(n0[0]*n0[0]+n0[1]*n0[1]+n0[2]*n0[2]),l1=sqrt(n1[0]*n1[0]+n1[1]*n1[1]+n1[2]*n1[2]);
    if(l1<1e-12)return false;if(l0<1e-12)continue;if((n0[0]*n1[0]+n0[1]*n1[1]+n0[2]*n1[2])/(l0*l1)<0.35)return false;}
  return true;}
int main(){
  int target,keepUV;if(fread(&nv,4,1,stdin)!=1)return 1;fread(&nt,4,1,stdin);fread(&target,4,1,stdin);fread(&keepUV,4,1,stdin);
  vector<float>Pf(nv*3);fread(Pf.data(),4,nv*3,stdin);P.assign(Pf.begin(),Pf.end());T.resize(nt*3);fread(T.data(),4,nt*3,stdin);UV.resize(nt*6);fread(UV.data(),4,nt*6,stdin);
  dead.assign(nv+nt,0);tdead.assign(nt,0);locked.assign(nv,0);bnd.assign(nv,0);vt.assign(nv,{});ver.assign(nv,0);q.assign(nv,Q());
  for(int t=0;t<nt;t++){int a=T[t*3],b=T[t*3+1],c=T[t*3+2];if(a==b||b==c||a==c){tdead[t]=1;continue;}for(int k=0;k<3;k++)vt[T[t*3+k]].push_back(t);}
  // шви uv
  if(keepUV){vector<float>fu(nv*2,NAN);for(int t=0;t<nt;t++){if(tdead[t])continue;for(int k=0;k<3;k++){int v=T[t*3+k];float u=UV[t*6+k*2],w=UV[t*6+k*2+1];
    if(std::isnan(fu[v*2])){fu[v*2]=u;fu[v*2+1]=w;}else if(fabs(fu[v*2]-u)>1e-5f||fabs(fu[v*2+1]-w)>1e-5f)locked[v]=1;}}}
  // квадрики граней
  for(int t=0;t<nt;t++){if(tdead[t])continue;double n[3];norm(t,nullptr,-1,n);double l=sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);if(l<1e-15)continue;
    double area=l*.5;for(int i=0;i<3;i++)n[i]/=l;double d=-(n[0]*P[T[t*3]*3]+n[1]*P[T[t*3]*3+1]+n[2]*P[T[t*3]*3+2]);for(int k=0;k<3;k++)q[T[t*3+k]].addPlane(n[0],n[1],n[2],d,area);}
  // краї
  {map<pair<int,int>,vector<int>>E;for(int t=0;t<nt;t++){if(tdead[t])continue;for(int k=0;k<3;k++){int a=T[t*3+k],b=T[t*3+(k+1)%3];if(a>b)swap(a,b);E[{a,b}].push_back(t);}}
   for(auto&e:E){int a=e.first.first,b=e.first.second;if(e.second.size()>2){locked[a]=locked[b]=1;continue;}if(e.second.size()!=1)continue;bnd[a]=bnd[b]=1;
     int t=e.second[0];double fn[3];norm(t,nullptr,-1,fn);double ed[3];for(int i=0;i<3;i++)ed[i]=P[b*3+i]-P[a*3+i];
     double n[3]={ed[1]*fn[2]-ed[2]*fn[1],ed[2]*fn[0]-ed[0]*fn[2],ed[0]*fn[1]-ed[1]*fn[0]};double l=sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);if(l<1e-15)continue;
     for(int i=0;i<3;i++)n[i]/=l;double d=-(n[0]*P[a*3]+n[1]*P[a*3+1]+n[2]*P[a*3+2]);double el2=ed[0]*ed[0]+ed[1]*ed[1]+ed[2]*ed[2];
     q[a].addPlane(n[0],n[1],n[2],d,el2*20);q[b].addPlane(n[0],n[1],n[2],d,el2*20);}}
  priority_queue<C>H;auto push=[&](int s,int d){if(locked[s])return;Q qq=q[s];qq.add(q[d]);H.push({qq.ev(&P[d*3]),s,d,ver[s],ver[d]});};
  for(int t=0;t<nt;t++){if(tdead[t])continue;for(int k=0;k<3;k++){int a=T[t*3+k],b=T[t*3+(k+1)%3];push(a,b);push(b,a);}}
  int alive=0;for(int t=0;t<nt;t++)if(!tdead[t])alive++;
  while(alive>target&&!H.empty()){C c=H.top();H.pop();if(c.vs!=ver[c.s]||c.vd!=ver[c.d])continue;if(!valid(c.s,c.d))continue;
    int s=c.s,d=c.d;float du=0,dv=0;bool got=false;
    for(int t:vt[s]){if(tdead[t]||!hasV(t,d))continue;for(int k=0;k<3;k++)if(T[t*3+k]==d&&!got){du=UV[t*6+k*2];dv=UV[t*6+k*2+1];got=true;}tdead[t]=1;alive--;}
    for(int t:vt[s]){if(tdead[t])continue;for(int k=0;k<3;k++)if(T[t*3+k]==s){T[t*3+k]=d;if(keepUV&&got){UV[t*6+k*2]=du;UV[t*6+k*2+1]=dv;}}vt[d].push_back(t);}
    dead[s]=1;q[d].add(q[s]);ver[d]++;
    vector<int>&L=vt[d];L.erase(remove_if(L.begin(),L.end(),[&](int t){return tdead[t];}),L.end());
    vector<int>nb;for(int t:L)for(int k=0;k<3;k++){int v=T[t*3+k];if(v!=d)nb.push_back(v);}sort(nb.begin(),nb.end());nb.erase(unique(nb.begin(),nb.end()),nb.end());
    for(int v:nb){ver[v]++;}
    for(int v:nb){push(v,d);push(d,v);
      // ребра навколо сусіда теж змінились (версія сусіда зросла)
      for(int t:vt[v]){if(tdead[t])continue;for(int k=0;k<3;k++){int w=T[t*3+k];if(w!=v){push(v,w);push(w,v);}}}}
  }
  vector<int>map_(nv,-1);int onv=0;for(int t=0;t<nt;t++){if(tdead[t])continue;for(int k=0;k<3;k++){int v=T[t*3+k];if(map_[v]<0)map_[v]=onv++;}}
  vector<float>OP(onv*3);for(int v=0;v<nv;v++)if(map_[v]>=0)for(int i=0;i<3;i++)OP[map_[v]*3+i]=(float)P[v*3+i];
  vector<int>OT;vector<float>OU;for(int t=0;t<nt;t++){if(tdead[t])continue;for(int k=0;k<3;k++)OT.push_back(map_[T[t*3+k]]);for(int k=0;k<6;k++)OU.push_back(UV[t*6+k]);}
  int ont=OT.size()/3;fwrite(&onv,4,1,stdout);fwrite(&ont,4,1,stdout);fwrite(OP.data(),4,OP.size(),stdout);fwrite(OT.data(),4,OT.size(),stdout);fwrite(OU.data(),4,OU.size(),stdout);
  return 0;}
