"""Prepare the CC0 MakeHuman hm08 training suit, face and hands for offline playback.
Usage: python scripts/coach-mesh.py /path/to/inputs public/coach.mesh
The directory contains data/3dobjs/base.obj, data/rigs/default_weights.mhw
and data/rigs/default.mhskel, copied side by side. Requires numpy.
"""
import json, sys, struct
from pathlib import Path
import numpy as np
from collections import defaultdict

root=Path(sys.argv[1])
body=[]; groups=defaultdict(list)
for line in (root/'base.obj').read_text().splitlines():
    if line.startswith('g '): g=line[2:].strip()
    if line.startswith('v '): body.append([float(x)/10 for x in line.split()[1:]])
    if line.startswith('f '): groups[g].append([int(f.split('/')[0])-1 for f in line.split()[1:]])
p=np.array(body)
sk=json.loads((root/'default.mhskel').read_text())
w=json.loads((root/'default_weights.mhw').read_text())
assert w['license']==sk['license']=='CC0'
def joint(bone,key='head'):
    return p[sk['joints'][sk['bones'][bone][key]]].mean(0)
def boneid(name):
    side=6 if name.endswith('.R') else 0
    for target,idx in [('upperarm',5),('lowerarm',6),('finger',7),('wrist',7),('metacarpal',7),
                       ('upperleg',8),('lowerleg',9),('toe',10),('foot',10)]:
        if name.startswith(target):return idx+side
    if name.startswith(('pelvis','root','spine05')):return 0
    if name.startswith(('spine04','spine03')):return 1
    if name.startswith(('spine01','spine02','shoulder','breast','clavicle')):return 2
    if name.startswith('neck'):return 3
    return 4
wt=np.zeros((len(p),17))
for name,pairs in w['weights'].items():
    for idx,weight in pairs:wt[idx,boneid(name)]+=weight
# One Catmull-Clark pass on the full-length compression garment
def subdivide(verts,faces):
    edges=defaultdict(list); neighbors=defaultdict(list); centers=[]
    for i,face in enumerate(faces):
        centers.append(verts[face].mean(0))
        for a,b in zip(face,face[1:]+face[:1]):
            e=(min(a,b),max(a,b))
            edges[e].append(i);neighbors[a].append((b,i))
    final=[];extra=[];lookup={}
    for i,v in enumerate(verts):
        near=neighbors[i];n=len(near)
        face=np.mean([centers[f] for _,f in near],0)
        edge=np.mean([verts[j] for j,f in near],0)
        final.append(v if n<3 else (face+edge+(n-2)*v)/n)
    for (a,b),ids in edges.items():
        lookup[(a,b)]=lookup[(b,a)]=len(final)
        final.append(np.mean([verts[a],verts[b]]+[centers[i] for i in ids],0))
    n=len(final)
    for i,f in enumerate(faces):
        for j,k in enumerate(f):extra.append([k,lookup[k,f[(j+1)%len(f)]],n+i,lookup[k,f[j-1]]])
    return np.array(final+centers),extra
mesh=[];tris=[]
def part(faces,code):
    ids=sorted({i for face in faces for i in face})
    remap={v:i for i,v in enumerate(ids)}
    mapped=[[remap[x] for x in face] for face in faces]
    verts=np.concatenate([p[ids],wt[ids]],axis=1)
    if code==0:verts,mapped=subdivide(verts,mapped)
    start=len(mesh)
    mesh.extend([(v,code) for v in verts])
    for f in mapped:
        for i in range(1,len(f)-1): tris.append([start+f[0],start+f[i],start+f[i+1]])
part(groups['helper-tights'],0)
# Face, neck and hands meet the high collar and sleeve ends.
head=[];hands=[]
for f in groups['body']:
    m=p[f].mean(0)
    if m[1]>.58 and abs(m[0])<.09:head.append(f)
    if abs(m[0])>.383 and m[2]>.130 and m[1]<.283:hands.append(f)
part(head,1)
part(groups['helper-l-eye']+groups['helper-r-eye'],2)
part(hands,3)
assert len(mesh)<65536
# Store the neutral bind pose alongside quantized 4-influence weights.
def symmetric(name):return joint(name+'.L')
anchors=np.array([[0,.049,.012],[0,.525,.015],[0,.730,.05],symmetric('upperarm01'),symmetric('lowerarm01'),symmetric('wrist'),joint('finger3-3.L','tail'),symmetric('upperleg01'),symmetric('lowerleg01'),symmetric('foot')])
with open(sys.argv[2],'wb') as out:
    out.write(struct.pack('<II',len(mesh),len(tris)))
    out.write(anchors.astype('<f4').tobytes())
    for v,part in mesh:
        pos=v[:3].copy()
        weights=v[3:].copy()
        bone=np.argmax(weights)
        if part==0:
            # Close fit, with a straighter fabric line across the front of the shirt.
            if .28<pos[1]<.51 and abs(pos[0])<.145 and pos[2]>.083:
                pos[2]-=.034*np.sin(np.pi*(pos[1]-.28)/.23)*min(1,(pos[2]-.083)/.054)
            # Add volume at the sole of the training shoe
            if bone in [10,16] and pos[1]<-.798:pos[1]=max(-.821,pos[1]-.007)
        if part in [1,2]:
            if pos[1]>.652:weights[:]=0;weights[4]=1
            if pos[1]<.61:
                weights[:]=0;weights[3]=1
        if part==3 and (bone not in [6,7,12,13]):weights[:]=0;weights[7 if pos[0]>0 else 13]=1
        idx=np.argsort(weights)[::-1][:4]
        ww=weights[idx]
        assert ww.sum()>0
        ww=np.rint(ww/ww.sum()*255).astype(int);ww[0]+=255-ww.sum()
        out.write(struct.pack('<hhh4B4BBB',*np.rint(pos*10000).astype(int),*idx,*ww,part,0))
    out.write(np.array(tris,dtype='<u2').tobytes())
print('Prepared',len(mesh),'vertices and',len(tris),'triangles')
