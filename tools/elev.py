import rasterio,numpy as np,math
srcs=[rasterio.open('/home/claude/dem/cop_N50_00_E036_00.tif'),rasterio.open('/home/claude/dem/cop_N49_00_E036_00.tif')]
arrs=[s.read(1) for s in srcs]
def elev(lat,lon):
  for s,a in zip(srcs,arrs):
    b=s.bounds
    if b.bottom<=lat<b.top:
      col,row=(~s.transform)*(lon,lat);col-=.5;row-=.5
      c0=min(max(int(math.floor(col)),0),a.shape[1]-2);r0=min(max(int(math.floor(row)),0),a.shape[0]-2)
      fc=min(max(col-c0,0),1);fr=min(max(row-r0,0),1)
      return float(a[r0,c0]*(1-fc)*(1-fr)+a[r0,c0+1]*fc*(1-fr)+a[r0+1,c0]*(1-fc)*fr+a[r0+1,c0+1]*fc*fr)
