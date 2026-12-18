"""Build the public #24149 contour-only snapshot from a private local NPZ.
Usage: python derive_measured.py private.npz output.bin
Dependencies: numpy, scipy, contourpy. No data service or credential is required.
Inputs: 1-D SIMAG, SIBRY (Wb/rad), RMAXIS, ZMAXIS (m), KAPPA, Q95;
PSIRZ in MDS order, FBC:IP (kA), each with its own <name>_t (seconds).
"""
from pathlib import Path
import sys
import struct
import hashlib
import numpy as np
import contourpy as cp
from scipy.interpolate import RectBivariateSpline
from scipy.optimize import root

R = np.linspace(.2, 2.2, 129)
Z = np.linspace(-1.9, 1.9, 129)
dr, dz = R[1]-R[0], Z[1]-Z[0]
LEVELS = (.1, .2, .3, .4, .5, .6, .7, .8, .9, .98, 1.)

def contains(p,loop):
    a,b=loop[:-1],loop[1:]
    mask=(a[:,1]>p[1])!=(b[:,1]>p[1])
    q,k=a[mask],b[mask]
    return int(np.count_nonzero((q[:,0]+(p[1]-q[:,1])*(k[:,0]-q[:,0])/(k[:,1]-q[:,1]))>p[0])%2)
def signcross(a):
    l=[a[:-1,:-1],a[1:,:-1],a[:-1,1:],a[1:,1:]]
    return (np.min(l,axis=0)<=0)&(np.max(l,axis=0)>=0)

def saddles(grid, f):
    """Report only unambiguous, independently confirmed stationary saddles.
    Region labels are spatial windows, not classifications of XPT or contact.
    """
    def g(x):
        r,z=x
        return np.array([f.ev(r,z,dx=1).item(),f.ev(r,z,dy=1).item()])
    def h(x):
        r,z=x
        c=f.ev(r,z,dx=1,dy=1)
        return np.array([[f.ev(r,z,dx=2),c],[c,f.ev(r,z,dy=2)]])
    a,b=np.gradient(grid)
    cells=np.argwhere(signcross(a)&signcross(b))
    groups=[[] for _ in range(4)]
    for j,k in cells:
        if not (.40 < R[k] < 1.10 and .63 < abs(Z[j]) < 1.72):
            continue
        start=np.array([R[k]+dr/2,Z[j]+dz/2])
        s=root(g,start,jac=h,tol=1e-10)
        r,z=s.x
        if not (.45<r<1.05 and .7<abs(z)<1.65):
            continue
        if np.linalg.norm(g(s.x))>1e-6 or np.linalg.det(h(s.x))>=0 or np.linalg.norm((s.x-start)/[dr,dz])>2.5:
            continue
        group=groups[int(z>0)+2*int(abs(z)>1.17)]
        if any(np.linalg.norm(s.x-p[:2])<1e-5 for p in group):
            continue
        # Independent 5x5 quadratic fit in cell coordinates.
        m,n=int(round((r-R[0])/dr)),int(round((z-Z[0])/dz))
        y,x=np.mgrid[-2:3,-2:3].reshape(2,-1)
        X=np.array([np.ones(25),x,y,x*x,x*y,y*y]).T
        c,res,_,_=np.linalg.lstsq(X,grid[n-2:n+3,m-2:m+3].ravel(),rcond=None)
        H=[[2*c[3],c[4]],[c[4],2*c[5]]]
        if np.linalg.det(H)>=0 or np.sqrt(res[0]/25)>.01:
            continue
        xx,yy=np.linalg.solve(H,-c[1:3])
        qf=float(np.dot([1,xx,yy,xx*xx,xx*yy,yy*yy],c))
        normalized=float(f.ev(r,z))
        if np.hypot(R[m]+xx*dr-r,Z[n]+yy*dz-z)<dr and abs(normalized-qf)<.002:
            group.append((r,z,normalized))
    return [(i,*v[0]) for i,v in enumerate(groups) if len(v)==1]


def curves(grid,axis):
    generator=cp.contour_generator(x=R,y=Z,z=grid)
    for i,level in enumerate(LEVELS):
        loops=[]
        for line in generator.lines(level):
            if len(line)<2:
                continue
            if np.array_equal(line[0],line[-1]):
                if len(line)>3 and contains(axis,line):
                    loops.append(line)
            elif level==1 and np.min(line[:,0])<1.5:
                # Preserve the individual branches. No invented X point,
                # wall intersection, polygon closure or toroidal surface.
                yield 255,line
        if len(loops)==1:
            yield i,loops[0][:-1]


def build(source):
    with np.load(source, allow_pickle=False) as archive:
        data=dict(archive)
    assert int(data['shot'])==24149
    raw=data['PSIRZ_t']*1000
    times=np.rint(raw).astype(int)
    assert np.max(abs(raw-times))<.001 and np.all(np.diff(times)>0)
    for key in ['SIMAG','SIBRY','RMAXIS','ZMAXIS','KAPPA','Q95']:
        assert np.array_equal(data[key+'_t'],data['PSIRZ_t'])
        assert np.isfinite(data[key]).all()
    ip_t=data['FBC:IP_t']*1000
    indices=np.searchsorted(ip_t,times-.001)
    assert np.all(np.diff(ip_t)>0) and np.all(abs(ip_t[indices]-times)<.001)
    ip=data['FBC:IP'][indices]*1000.
    assert np.isfinite(ip).all()
    fields=data['PSIRZ'].reshape(len(times),129,129).transpose(0,2,1)
    blob=bytearray(struct.pack('<4sHH',b'EQM1',24149,len(times)))
    issues=[]
    for i,t in enumerate(times):
        a,b=data['SIMAG'][i],data['SIBRY'][i]
        axis=data['RMAXIS'][i],data['ZMAXIS'][i]
        assert abs(b-a)>1e-9 and R[0]<axis[0]<R[-1] and Z[0]<axis[1]<Z[-1]
        grid=(fields[i].astype(float)-a)/(b-a)
        assert np.isfinite(grid).all()
        spline=RectBivariateSpline(R,Z,grid.T)
        assert abs(spline.ev(*axis))<=.05
        points=saddles(grid,spline)
        lines=list(curves(grid,axis))
        if len(lines)>96:
            lines=[(kind,line) for kind,line in lines if kind!=255]
        warn=abs(axis[1])>.5 or len(lines)<5 or sum(k!=255 for k,_ in lines)<10
        if warn:
            issues.append(int(t))
        blob+=struct.pack('<H7fBBB',t,ip[i],*axis,a,b,data['Q95'][i],data['KAPPA'][i],int(warn),len(points),len(lines))
        for point in points:
            blob+=struct.pack('<B3f',*point)
        for kind,line in lines:
            assert np.max(np.abs(line))<3.2
            blob+=struct.pack('<BH',kind,len(line))
            blob+=np.rint(line*10000).astype('<i2').tobytes()
    print('warning times (ms):',issues)
    print('gaps:',[(int(a),int(b)) for a,b in zip(times,times[1:]) if b-a>1])
    print(len(times),len(blob),hashlib.sha256(blob).hexdigest())
    return blob


if __name__=='__main__':
    target=Path(sys.argv[2])
    result=build(sys.argv[1])
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_bytes(result)
