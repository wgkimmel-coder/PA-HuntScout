"""Classify 2020 GAMI v2.1 ensemble-median ages and clip to Pennsylvania."""
import argparse
from pathlib import Path
import subprocess
import warnings
import numpy as np
from osgeo import gdal, ogr, osr

ROOT = Path(__file__).resolve().parents[1]
# GAMI v2.1 uses WGS84, 1125 pixels per degree, and a top-left origin.
X0, X1, Y0, Y1 = 111250, 118530, 53400, 56590
COLORS = [(255,220,67),(255,150,57),(238,100,163),(69,159,255),(133,96,223)]
gdal.UseExceptions()

def grid(driver, target, bands, kind):
    dataset = gdal.GetDriverByName(driver).Create(target, X1-X0, Y1-Y0, bands, kind)
    dataset.SetGeoTransform((-180+X0/1125,1/1125,0,90-Y0/1125,0,-1/1125))
    crs = osr.SpatialReference()
    crs.ImportFromEPSG(4326)
    dataset.SetProjection(crs.ExportToWkt())
    return dataset

def render(work, read_rows):
    source = ogr.Open(str(ROOT/'remoteness-pa-boundary.json'))
    bounds = grid('MEM','',1,gdal.GDT_Byte)
    gdal.RasterizeLayer(bounds,[1],source.GetLayer(),burn_values=[1])
    ref=work/'median-class-pa.tif'
    out=grid('GTiff',str(ref),4,gdal.GDT_Byte)
    output_counts=np.zeros(6,dtype=np.int64)
    inside_count=0
    for y in range(0,Y1-Y0,48):
        n=min(48,Y1-Y0-y)
        region=bounds.ReadAsArray(0,y,X1-X0,n).astype(bool)
        age=read_rows(y,n).astype('float32')
        age[(age<1)|(age>300)]=np.nan
        with warnings.catch_warnings():
            warnings.filterwarnings('ignore',message='All-NaN slice encountered')
            median=np.nanmedian(age,axis=0)
        valid=region & np.isfinite(median)
        classes=np.digitize(np.floor(median+.5),[11,21,41,81])
        inside_count+=region.sum()
        output_counts+=np.bincount((classes[valid]+1),minlength=6)
        for i,role in enumerate((gdal.GCI_RedBand,gdal.GCI_GreenBand,gdal.GCI_BlueBand,gdal.GCI_AlphaBand)):
            table=np.array([color[i] if i<3 else 255 for color in COLORS],dtype=np.uint8)
            band=out.GetRasterBand(i+1)
            band.SetColorInterpretation(role)
            band.WriteArray(np.where(valid,table[classes],0),0,y)
    out=None
    print('Class counts', output_counts.tolist()[1:], 'state-mask cells without modeled age', int(inside_count-output_counts.sum()))
    warped=work/'median-class-pa-webmercator.tif'
    size=40075016.68557849/(256*2**11)
    # Align the exact inverse projection with the global z11 pixel grid.
    gdal.Warp(str(warped),str(ref),dstSRS='EPSG:3857',xRes=size,yRes=size,
              targetAlignedPixels=True,resampleAlg='near',errorThreshold=0).FlushCache()
    subprocess.run(['gdal2tiles.py','--xyz','-w','none','--resampling=near','--processes=4','--zoom=8-11',
                    str(warped),str(ROOT/'forest-stand-age-v1')],check=True)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input',type=Path,help='Original GAMI v2.1 NetCDF or directory of 20 Pennsylvania member crops')
    parser.add_argument('work',type=Path,help='Directory for the intermediate GeoTIFF')
    args=parser.parse_args()
    args.work.mkdir(parents=True,exist_ok=True)
    if args.input.is_dir():
        samples=[np.load(args.input/f'member-{member}.npy',mmap_mode='r') for member in range(20)]
        if any(sample.shape!=(Y1-Y0,X1-X0) for sample in samples):
            raise ValueError('A member crop does not match the Pennsylvania source window')
        render(args.work,lambda y,n:np.stack([sample[y:y+n] for sample in samples]))
    else:
        import h5py
        with h5py.File(args.input,'r') as remote:
            data=remote['forest_age']
            if data.shape!=(20,202500,405000,2) or list(remote['time'][:])!=[0,3652]:
                raise ValueError('Expected the public GAMI v2.1 2010/2020 file')
            samples=data[:,Y0:Y1,X0:X1,1]
            render(args.work,lambda y,n:samples[:,y:y+n,:])


if __name__=='__main__':
    main()
