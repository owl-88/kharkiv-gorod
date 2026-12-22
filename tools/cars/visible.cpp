// Які трикутники видно ззовні: z-буфер з ndir напрямків (ортографічно), скло вважається непрозорим (у грі воно непрозоре).
// Вхід (stdin, little-endian): int nv, int nt, int res, int ndir, float P[nv*3], int T[nt*3]
// Вихід (stdout): nt байтів, 1 — трикутник хоч раз видно, 0 — ні.
// Зібрати: g++ -O2 -std=c++17 -o tools/cars/visible tools/cars/visible.cpp
#include <cstdio>
#include <cmath>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
  int nv, nt, res, nd;
  if (fread(&nv, 4, 1, stdin) != 1) return 1;
  if (fread(&nt, 4, 1, stdin) != 1 || fread(&res, 4, 1, stdin) != 1 || fread(&nd, 4, 1, stdin) != 1) return 1;
  vector<float> P(nv * 3); vector<int> T(nt * 3);
  if (fread(P.data(), 4, nv * 3, stdin) != (size_t)nv * 3 || fread(T.data(), 4, nt * 3, stdin) != (size_t)nt * 3) return 1;
  vector<unsigned char> vis(nt, 0);
  vector<float> zb(res * res); vector<int> id(res * res);
  vector<float> X(nv), Y(nv), Z(nv);
  for (int k = 0; k < nd; k++) {
    // напрямки по спіралі, висота від -35° до 90° (знизу машину майже не видно)
    double t = (k + .5) / nd, el = -35 + t * 125, az = k * 2.399963;
    double ce = cos(el * M_PI / 180), d[3] = {ce * cos(az), sin(el * M_PI / 180), ce * sin(az)};
    double up[3] = {0, 1, 0}; if (fabs(d[1]) > .95) { up[0] = 1; up[1] = 0; }
    double u[3] = {up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]};
    double ul = sqrt(u[0] * u[0] + u[1] * u[1] + u[2] * u[2]); for (double &a : u) a /= ul;
    double v[3] = {d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]};
    float mnx = 1e30, mny = 1e30, mxx = -1e30, mxy = -1e30;
    for (int i = 0; i < nv; i++) {
      const float *p = &P[i * 3];
      X[i] = p[0] * u[0] + p[1] * u[1] + p[2] * u[2]; Y[i] = p[0] * v[0] + p[1] * v[1] + p[2] * v[2]; Z[i] = p[0] * d[0] + p[1] * d[1] + p[2] * d[2];
      mnx = min(mnx, X[i]); mxx = max(mxx, X[i]); mny = min(mny, Y[i]); mxy = max(mxy, Y[i]);
    }
    float sc = (res - 2) / max(mxx - mnx, mxy - mny);
    for (int i = 0; i < nv; i++) { X[i] = (X[i] - mnx) * sc + 1; Y[i] = (Y[i] - mny) * sc + 1; }
    fill(zb.begin(), zb.end(), -1e30f); fill(id.begin(), id.end(), -1);
    for (int t2 = 0; t2 < nt; t2++) {
      int a = T[t2 * 3], b = T[t2 * 3 + 1], c = T[t2 * 3 + 2];
      float x0 = X[a], y0 = Y[a], x1 = X[b], y1 = Y[b], x2 = X[c], y2 = Y[c];
      float ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      int bx0 = max(0, (int)floor(min({x0, x1, x2}))), bx1 = min(res - 1, (int)ceil(max({x0, x1, x2})));
      int by0 = max(0, (int)floor(min({y0, y1, y2}))), by1 = min(res - 1, (int)ceil(max({y0, y1, y2})));
      if (fabs(ar) < 1e-12f) continue;
      for (int y = by0; y <= by1; y++) for (int x = bx0; x <= bx1; x++) {
        float px = x + .5f, py = y + .5f;
        float w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) / ar, w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) / ar, w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        float z = w0 * Z[a] + w1 * Z[b] + w2 * Z[c]; int o = y * res + x;
        if (z > zb[o]) { zb[o] = z; id[o] = t2; }
      }
    }
    for (int o = 0; o < res * res; o++) if (id[o] >= 0) vis[id[o]] = 1;
  }
  fwrite(vis.data(), 1, nt, stdout);
  return 0;
}
