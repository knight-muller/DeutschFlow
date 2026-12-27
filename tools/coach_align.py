"""Fit constrained monophone boundaries to the two bundled German reference voices only."""
import os
os.environ['OPENBLAS_NUM_THREADS']='1'
from coach_voices import *
import numpy as np, soundfile as sf, re
from scipy.fft import dct

def tokens(k,ipa):
    if k.startswith('sich ') and 'zɪç' not in ipa:ipa='zɪç '+ipa
    return re.findall(r'aɪ̯?|aʊ̯?|ɔʏ̯?|tʃ|dʒ|ts|pf|[a-zäöüɐɑɪʏʊɔɡɛəçøʔʃʁœŋʒ][ː̯̩]?',ipa)

def base(p):
    return p.replace('ː','').replace('̯','').replace('̩','')
def duration(p):
    if 'ː' in p or p in ['aʊ̯','aɪ̯','ɔʏ̯']:return 14
    if p in ['b','d','ɡ','ʔ','j']:return 6
    if p in ['s','ʃ','ç','f','x','ts','pf','tʃ']:return 11
    return 8
def features(path):
    x,sr=sf.read(path,dtype='float32')
    step=sr//100
    frame=np.lib.stride_tricks.sliding_window_view(x,step*3)[::step]
    power=np.mean(frame**2,1)
    mask=np.flatnonzero(power>max(power.max()*.0015,1e-7))
    first=max(0,mask[0]-1)
    last=min(len(frame),mask[-1]+3)
    y=frame[first:last]
    h=np.diff(y,axis=1)+.03*y[:,:-1]
    sp=np.abs(np.fft.rfft(h*np.hanning(h.shape[1]),1024))**2
    bins=np.rint(700*(np.exp(np.linspace(0,np.log(1+8200/700),27))-1)*1024/sr).astype(int)
    mel=np.stack([np.mean(sp[:,l:r],axis=1) for l,r in zip(bins,bins[1:])],1)
    feat=dct(np.log(mel+1e-7),norm='ortho',axis=1)[:,:14]
    return first,feat
cache=Path(sys.argv[1]) if __name__=='__main__' and len(sys.argv)>1 else Path('timings')
vocab=json.loads((cache.parent/'vocab.json').read_text(encoding='utf8')) if (cache.parent/'vocab.json').exists() else {}
def anchors(fn,phones,off,n):
    # Match peaks in the offline wav2vec2 phoneme posterior to the expected IPA.
    path=cache/(fn+'.npy')
    if not path.exists():return {}
    y=np.load(path).astype(float)
    aliases=['aɑɐʌ','eɛiɪ','ɑɐə','iɪyʏ','œøɛ','uʊoɔ','ʁrɾɹ','pb','td','kɡ','fv','szθ','ʃçx','nmŋ']
    def ids(p):
        q=base(p)
        nearby=set(next((s for s in aliases if q in s),''))
        nearby.update({'ɔʏ':['ɔø','ɔɪ'],'ts':['s'],'ʁ':['ɐ'],'pf':['f']}.get(q,[]))
        return [vocab[c] for c in nearby if c in vocab]
    pos=np.arange(len(y))*2+1-off
    prev=np.zeros(len(y))
    prior=np.array([duration(p) for p in phones],float)
    center=(np.cumsum(prior)-prior*.55)/prior.sum()*n
    trace=[]
    for i,p in enumerate(phones):
        idx=[vocab[q] for q in {p,base(p)} if q in vocab]
        nearby=ids(p)
        value=y[:,idx].max(1) if idx else np.full(len(y),-100.)
        if nearby:value=np.maximum(value,y[:,nearby].max(1)-2)
        nonblank=y[:,1:].max(1)
        strength=np.clip(nonblank-y[:,0],-5,4)*.55+np.clip(value-nonblank,-6,0)*.6
        local=strength-((pos-center[i])/max(7,n*.14))**2
        local[(pos<0)|(pos>n)]=-1e6
        best=np.maximum.accumulate(prev)
        src=np.maximum.accumulate(np.where(prev==best,np.arange(len(y)),0))
        prev=local+(np.r_[-1e6,best[:-1]] if i else 0)
        trace.append((src,strength))
    at=prev.argmax()
    picked={}
    for i in reversed(range(len(phones))):
        src,strength=trace[i]
        if strength[at]>-1.2:picked[i]=pos[at]
        at=src[max(at-1,0)]
    return picked

def align(f,phones,stats,peaks):
    n=len(f)
    prior=np.array([duration(p) for p in phones],float)
    prior*=n/prior.sum()
    if stats is None:return np.r_[0,np.cumsum(prior).round().astype(int)]
    # Each phone occupies one contiguous interval. Dynamic programming chooses
    # the acoustic transitions, with a soft duration prior for brief closures.
    score=np.full(n+1,np.inf);score[0]=0
    trace=[]
    pos=np.arange(n+1)
    length=pos[:,None]-pos[None,:]
    for j,(p,mean) in enumerate(zip(phones,prior)):
        mu,var=stats[base(p)]
        cost=np.r_[0,np.cumsum(np.mean((f-mu)**2/var+np.log(var),1))]
        dur=2.2*((length-mean)/max(3,mean))**2
        table=score[None,:]+cost[:,None]-cost[None,:]+dur
        if j in peaks:
            frame=peaks[j]
            table+=.8*(np.maximum(0,pos[None,:]-frame)**2 + np.maximum(0,frame+1-pos[:,None])**2)
        table[length<max(1,min(3,int(mean*.42)))]=np.inf
        trace.append(table.argmin(1))
        score=table.min(1)
    assert np.isfinite(score[n])
    edges=[n]
    for path in trace[::-1]:edges.append(int(path[edges[-1]]))
    return edges[::-1]
def run():
    data={}
    for k,ipa in items.items():
        if k.startswith('@') and k not in ['@ß','@Y']:names[k]=k[1:]
        phones=tokens(k,ipa)
        assert phones,k
        data[k]=[phones]
    for voice in voices:
        samples=[]
        for k,(phones,*_) in data.items():
            fn=filename(k,voice)
            if not (out/fn).exists():
                data[k].append(None);continue
            off,f=features(out/fn)
            samples.append((k,fn,off,f,phones,anchors(fn,phones,off,len(f))))
        z=np.concatenate([s[3] for s in samples])
        mu=z.mean(0);std=z.std(0)
        stats=None
        for epoch in range(6):
            train={}
            for k,fn,off,f,phones,peaks in samples:
                x=(f-mu)/std
                edges=align(x,phones,stats,peaks)
                for p,l,r in zip(phones,edges,edges[1:]):
                    train.setdefault(base(p),[]).append(x[l:r])
                if epoch==5:data[k].append([fn,[int(off+e+1) for e in edges]])
            stats={}
            for p,frames in train.items():
                X=np.concatenate(frames)
                stats[p]=(X.mean(0),np.maximum(.23,X.var(0)))
        print(voice,len(samples))
    if all(a and b for _,a,b in data.values()):
        (web/'coach-data.js').write_text('const coachData = '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
    else:
        print('missing',sum(not a or not b for _,a,b in data.values()))
    return data
if __name__=='__main__':run()
