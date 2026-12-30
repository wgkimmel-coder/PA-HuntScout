"""Convert aligned PA BIGMAP biomass rasters to sparse PNG viewport tiles."""
from pathlib import Path
import json,math,sys
import numpy as np
from osgeo import gdal
from PIL import Image
gdal.UseExceptions()
scratch=Path(sys.argv[1])
root=Path(sys.argv[2])
origin=20037508.342789244
target_step=origin*2/(256*2048)
palette=[0,0,0, 255,227,154, 255,181,75, 244,119,53, 208,63,56, 142,32,71]
key=sys.argv[3]
codes=list(map(int,sys.argv[4:]))
if not codes:
 raise ValueError('Supply at least one BIGMAP species code')
files=[gdal.Open(str(scratch/f'{code}-pa.tif')) for code in codes]
gt=files[0].GetGeoTransform()
assert all(x.GetGeoTransform()==gt and x.RasterXSize==files[0].RasterXSize and x.RasterYSize==files[0].RasterYSize for x in files)
resolution_ratio=round(target_step/gt[1])
assert resolution_ratio in (1,2) and math.isclose(gt[1]*resolution_ratio,target_step,rel_tol=1e-10)
west=round((gt[0]+origin)/gt[1])
north=round((origin-gt[3])/gt[1])
width=files[0].RasterXSize
height=files[0].RasterYSize
stats=np.zeros(6,dtype='int64')
classes=np.zeros((height,width),dtype='uint8')
for start in range(0,height,128):
 rows=min(128,height-start)
 total=np.zeros((rows,width),dtype='float64')
 valid=np.zeros((rows,width),dtype='bool')
 for f in files:
  values=f.ReadAsArray(0,start,width,rows)
  good=np.isfinite(values)&(values>=0)&(values!=f.GetRasterBand(1).GetNoDataValue())
  total+=np.where(good,values,0)
  valid|=good
 classes[start:start+rows]=np.where(valid&(total>0),np.digitize(total,[1,5,15,30])+1,0)
out=root/key
out.mkdir(parents=True,exist_ok=True)
checks=[]
for z in range(8,11):
 scale=2**(10-z)*resolution_ratio
 span=512*scale
 for x in range(west//span, math.ceil((west+width)/span)):
  ox=x*span+scale//2
  a=max(0,math.ceil((west-ox)/scale))
  b=min(512,math.ceil((west+width-ox)/scale))
  if a>=b:continue
  xs=ox+np.arange(a,b)*scale-west
  for y in range(north//span,math.ceil((north+height)/span)):
   oy=y*span+scale//2
   c=max(0,math.ceil((north-oy)/scale))
   d=min(512,math.ceil((north+height-oy)/scale))
   if c>=d:continue
   ys=oy+np.arange(c,d)*scale-north
   labels=classes[np.ix_(ys,xs)]
   if z==10:stats+=np.bincount(labels.ravel(),minlength=6)
   # Every tile in the represented coverage is valid, even if all cells are clear.
   img=np.zeros((512,512),dtype='uint8');img[c:d,a:b]=labels
   p=out/str(z)/str(x)/(str(y)+'.png');p.parent.mkdir(parents=True,exist_ok=True)
   tile=Image.fromarray(img,mode='P')
   tile.putpalette(palette)
   tile.save(p,transparency=0,bits=4,compress_level=6)
stats=[int(x) for x in stats]
(out/'coverage.json').write_text(json.dumps({'codes':codes,'counts':stats})+'\n')
print(key,codes,stats,flush=True)
