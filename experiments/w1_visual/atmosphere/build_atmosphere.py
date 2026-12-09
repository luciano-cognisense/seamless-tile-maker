"""Bake periodic sky/sea and four-frame water tiles, embed actual RGBA assets.
The preview uses the editor renderer, not a painted screenshot. No external assets.
"""
from pathlib import Path
import argparse, math, json, re, base64, io
import numpy as np
from PIL import Image,ImageEnhance
from scipy.ndimage import gaussian_filter
p=argparse.ArgumentParser();p.add_argument('--renders',type=Path,required=True);a=p.parse_args();out=a.renders
root=Path(__file__).resolve().parents[3];html=root/'index.html';s=html.read_text()
rng=np.random.default_rng(914)
W,H=1536,640
Y,X=np.mgrid[:H,:W];u=X/W;v=Y/H
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def rgb(h):return np.array([int(h[i:i+2],16) for i in (0,2,4)],dtype=float)
def blend(a,b,t):return a*(1-t[...,None])+b*t[...,None]
def rgba(rgb_,alpha=255):
    alpha=np.broadcast_to(alpha,rgb_.shape[:2]);return Image.fromarray(np.clip(np.dstack([rgb_,alpha]),0,255).astype('uint8'),'RGBA')
def cloud_noise(coarse):
    n=rng.random((coarse,coarse*3));n=np.concatenate([n,n[:,:1]],axis=1)
    z=Image.fromarray((n*255).astype('uint8')).resize((W+1,H),Image.Resampling.BICUBIC)
    return np.array(z)[:,:W]/255
# Sky: broad blue gradient and soft, layered cumulus clouds, horizon warmth.
sky=blend(rgb('377DAD'),rgb('BFE5DE'),smooth(.0,.83,v))
# Cumulus banks composed from soft, horizontally elongated lobes.
# Unlike thresholded noise, these retain a readable cloud silhouette.
small=cloud_noise(22)*.7+cloud_noise(54)*.3
glow=np.exp(-((np.minimum(np.abs(u-.16),1-np.abs(u-.16))/.25)**2+((v-.12)/.42)**2))
sky=blend(sky,rgb('E6DCC0'),glow*.20)
for cx,cy,scale in [(115,161,1.12),(402,258,.68),(733,142,1.10),(1038,229,.92),(1390,159,1.05),(160,345,.42),(644,365,.34),(1217,338,.40)]:
    field=np.full((H,W),-1.0);topness=np.zeros((H,W))
    for j in range(8):
        px=(cx+(j-3.5)*24*scale+rng.uniform(-16,16)*scale)%W
        py=cy+rng.uniform(-28,25)*scale-15*scale*math.sin(j/7*math.pi)
        rx=rng.uniform(37,68)*scale;ry=rng.uniform(20,45)*scale
        dx=np.minimum(np.abs(X-px),W-np.abs(X-px))
        f=1-np.sqrt((dx/rx)**2+((Y-py)/ry)**2)
        field=np.maximum(field,f)
        topness=np.maximum(topness,np.exp(-((dx/(rx*.85))**2+((Y-(py-ry*.38))/(ry*.70))**2))*np.clip(f*3,0,1))
    alpha=smooth(-.015,.15,field+(small-.5)*.13)
    alpha=gaussian_filter(alpha,(1.2,1.2),mode=('nearest','wrap'))*.93
    shade=blend(rgb('BCCDD0'),rgb('FFF2D4'),smooth(.05,.68,topness))
    sky=blend(sky,shade,alpha)
sky=Image.fromarray(np.clip(sky,0,255).astype('uint8'),'RGB').convert('RGBA');sky.save(out/'ceu.png')
# Surface of the bay as a perspective wave field. Horizontal frequencies
# are all integral across the period; horizontal edge matches exactly.
t=np.clip((Y-363)/(H-363),0,1);q=np.log1p(t*17)*4
wave=(np.sin(2*np.pi*(23*u+q*.83+.09*np.sin(2*np.pi*(5*u+q*.14))))*.42+
      np.sin(2*np.pi*(41*u-q*.55+.12*np.sin(2*np.pi*(7*u+q*.22))))*.20+
      np.sin(2*np.pi*(8*u+q*1.12))*.38)
streak=np.sin(2*np.pi*(3*u+q*3.45+.17*np.sin(2*np.pi*(12*u+q*.25))))*.56+wave*.44
sea=blend(rgb('70B0C7'),rgb('136F97'),smooth(0,1,t))
sea=blend(sea,rgb('12566F'),smooth(-.15,-.82,streak)*.30)
sea=blend(sea,rgb('B6DFD7'),smooth(.50,.93,streak)*(.63-.23*t))
glint=smooth(.8,.99,streak)*(.55+.45*np.cos(2*np.pi*(u*2+.06)))
sea=blend(sea,rgb('F7E8BC'),glint*.68)
# High frequency surface glimmers, visible near the shore, no horizontal banding.
sea=blend(sea,rgb('97DBD8'),smooth(.68,.96,np.sin(2*np.pi*(93*u+q*11))*np.sin(2*np.pi*(q*2+6*u)))*.13)
a0=smooth(362,366,Y)*255;sea=rgba(sea,a0);sea.save(out/'baia.png')
# Aerial perspective baked into the independent rendered strips.
def grade(name,outname,haze,sat,shift=0,scale=1,anchor=510,reflect=False):
    im=Image.open(out/(name+'.png')).convert('RGBA');alpha=np.array(im.getchannel('A'),dtype=float)
    rgb_im=ImageEnhance.Color(im.convert('RGB')).enhance(sat)
    arr=np.array(rgb_im,dtype=float)
    arr=arr*(1-haze)+rgb('9BC5CC')*haze
    # Fade only the outer 24 pixels. Geometry is clear of the join except
    # for a few remote rock pixels, so both boundaries end in transparency.
    fade=smooth(0,24,X)*(1-smooth(W-25,W-1,X));alpha*=fade
    im=rgba(arr,alpha)
    if scale!=1 or shift:
        small=im.resize((round(W*scale),round(H*scale)),Image.Resampling.LANCZOS)
        layer=Image.new('RGBA',im.size);layer.alpha_composite(small,((W-small.width)//2,round(anchor*(1-scale))+shift));im=layer
    if reflect:
        # Distort a very soft mirrored reflection along the waterline.
        baseline=anchor+shift
        ar=np.array(im);refl=np.zeros_like(ar)
        for y in range(baseline+1,min(H,baseline+105)):
            dy=y-baseline;src=max(0,baseline-int(dy*1.3));off=int(2+dy*.10)*math.sin(dy*.61)
            row=np.roll(ar[src],int(off),axis=0);row[:,3]=(row[:,3]*(.24*(1-dy/106))).astype('uint8')
            refl[y]=row
        under=Image.fromarray(refl,'RGBA');under.alpha_composite(im);im=under
    im.save(out/(outname+'.png'));return im
grade('ilhotes','costa_distante',.59,.87,0,.62,408)
grade('vila','costa_vila',.22,1.25,-18,.78,550,True)
grade('barcos','costa_barcos',.13,1.10,51,.85,438,True)
# Water tiles: toroidal, slowly animated caustic field. The body and the
# bottom of the top tile have exactly matching pixels, including alpha.
T=96
yy,xx=np.mgrid[:T,:T];U=xx/(T-1);V=yy/(T-1)
points=np.random.default_rng(83).random((13,2))
water={}
for f in range(4):
    phase=f/4*math.tau
    u1=(U+.055*np.sin(math.tau*(V*2+U)+phase))%1
    v1=(V+.045*np.sin(math.tau*(U*2-V)-phase))%1
    d=[]
    for a1,b1 in points:
        dx=np.abs(u1-a1);dy=np.abs(v1-b1)
        d.append(np.hypot(np.minimum(dx,1-dx)*1.1,np.minimum(dy,1-dy)))
    d=np.sort(np.stack(d),axis=0)
    caustic=np.exp(-((d[1]-d[0])/.025)**2)
    broad=np.exp(-((d[1]-d[0])/.078)**2)
    wave=np.sin(math.tau*(U*2+V+0.08*np.sin(math.tau*V))+phase)*.5+.5
    # Three distinct submerged depth bands. Their edges share the same
    # caustic field and RGB colors; no line at depth transitions.
    colors=[rgb('2089A0'),rgb('11677F'),rgb('12475F'),rgb('12475F')]
    bands=[]
    for k in range(3):
        body=blend(np.broadcast_to(colors[k],(T,T,3)),colors[k+1],smooth(0,1,V))
        body=blend(body,rgb('469BA8'),wave*.115+broad*.04)
        body=blend(body,rgb('81C9C5'),caustic*.055*(1-k*.28))
        body=np.round(body).astype('uint8');body[:,-1]=body[:,0]
        bands.append(np.dstack((body,np.full((T,T),255,dtype='uint8'))))
    # Preserve an exact common edge even though caustic attenuation differs.
    for k in range(2):
        j=bands[k+1][0].astype(float)
        for i in range(5):
            w=(5-i)/5;bands[k][-1-i]=np.round(bands[k][-1-i]*(1-w)+j*w).astype('uint8')
    bands[2][-1]=bands[2][0]
    # Shoreline at deck underside: crest and transparent air above.
    surf=65+1.9*np.sin(math.tau*U*2+phase)+1.25*np.sin(math.tau*U*3-phase)
    depth=yy-surf
    col=blend(np.broadcast_to(colors[0],(T,T,3)),rgb('29B7C0'),(1-smooth(0,25,depth))*.85)
    crest=np.exp(-((depth-.8)/1.2)**2)*(.6+.4*np.sin(math.tau*U*4+phase)**2)
    col=blend(col,rgb('D1F0DC'),crest*.9)
    col=blend(col,rgb('69E0DE'),np.exp(-((depth-4)/2.8)**2)*.39)
    alpha=smooth(-.7,.8,depth)*255
    top=np.clip(np.dstack((col,alpha)),0,255).astype('uint8')
    for j in range(5):
        t1=(5-j)/5;top[-1-j]=np.round(top[-1-j]*(1-t1)+bands[0][0]*t1).astype('uint8')
    top[:,-1]=top[:,0];top[-1]=bands[0][0]
    for n,arr in zip(['topo','corpo','profundo','fundo'],[top,*bands]):
        name=f'liquido_{n}_f{f}';Image.fromarray(arr).save(out/(name+'.png'))
        assert np.array_equal(arr[:,0],arr[:,-1])
        water[name]=base64.b64encode(arr.tobytes()).decode()
    assert np.array_equal(top[-1],bands[0][0]) and np.array_equal(bands[0][-1],bands[1][0]) and np.array_equal(bands[1][-1],bands[2][0]) and np.array_equal(bands[2][-1],bands[2][0])
# An optional, non-colliding decorative seafloor, paintable on its own layer.
# Geometric sediment grains + multiscale periodic relief; the surface rolls
# gently rather than looking like a flat rectangle.
rgen=np.random.default_rng(771)
n=rgen.normal(size=(T,T));n=gaussian_filter(n,1.1,mode='wrap')
broad=gaussian_filter(rgen.normal(size=(T,T)),4.2,mode='wrap')
noise=n*.20/(n.std()+1e-6)+broad*.22/(broad.std()+1e-6)
relief=.5+.25*np.sin(math.tau*(U*3+V*2))+.12*np.sin(math.tau*(U*7-V*5))
sediment=blend(np.broadcast_to(rgb('344F50'),(T,T,3)),rgb('827F60'),np.clip(relief*.31+noise*.25+.32,0,1))
sediment=blend(sediment,rgb('96A48D'),smooth(.33,.7,noise)*.34)
body=np.clip(np.dstack((sediment,np.full((T,T),255))),0,255).astype('uint8');body[:,-1]=body[:,0];body[-1]=body[0]
ridge=10+3.8*np.sin(math.tau*U*2)+1.5*np.sin(math.tau*U*3+.7);dep=yy-ridge
topcol=blend(sediment,rgb('8C967B'),np.exp(-(np.maximum(dep,0)/12)**2)*.38)
top=np.clip(np.dstack((topcol,smooth(-.8,.9,dep)*255)),0,255).astype('uint8')
for j in range(5):
    w=(5-j)/5;top[-1-j]=np.round(top[-1-j]*(1-w)+body[0]*w).astype('uint8')
top[:,-1]=top[:,0];top[-1]=body[0]
for name,arr in [('fundo_mar_topo',top),('fundo_mar_corpo',body)]:
    Image.fromarray(arr).save(out/(name+'.png'));water[name]=base64.b64encode(arr.tobytes()).decode()
    assert np.array_equal(arr[:,0],arr[:,-1])
assert np.array_equal(top[-1],body[0]) and np.array_equal(body[-1],body[0])
print('16 water tiles: all horizontal and vertical joins exactly matched in each animation frame')
# Embed layers within w1 alone; old background and other worlds remain intact.
m=re.search(r'window\.__bgHD=(.*?);\s*\n',s);data=json.loads(m.group(1))
for n in ['ceu','baia','costa_distante','costa_vila','costa_barcos']:
    im=Image.open(out/(n+'.png'));b=io.BytesIO();im.save(b,format='WEBP',quality=91,method=6)
    data['w1'][n]='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
s=s[:m.start(1)]+json.dumps(data,separators=(',',':'))+s[m.end(1):]
b='/* W1_WATER_DATA_START */';e='/* W1_WATER_DATA_END */'
block=b+'\nconst W1_WATER_RGBA='+json.dumps(water,separators=(',',':'))+';\n'+e
if b in s:s=s[:s.index(b)]+block+s[s.index(e)+len(e):]
else:s=s.replace('function pierEnabled(cfg){',block+'\nfunction pierEnabled(cfg){',1)
html.write_text(s)
