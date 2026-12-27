from pathlib import Path
import sys,asyncio,json,hashlib,subprocess,edge_tts
web=Path(__file__).resolve().parents[1]/'app/src/main/assets/www'
out=web/'pronunciation-audio'
script="""const fs=require('fs'),vm=require('vm'),box={window:{}};
for(const f of ['data','a2-data','advanced-data','vocabulary-extra-data','pronunciation-data'])vm.runInNewContext(fs.readFileSync(f+'.js','utf8'),box);
const all=box.window.PRONUNCIATION_LESSONS;
console.log(JSON.stringify([...all.slice(0,30).map(l=>['@'+l.label,l.nameIpa]),...all.map(l=>[l.word,l.wordIpa]),['aber','/ˈaːbɐ/'],...box.window.WORDS.map(w=>[w.word,w.phonetic])]))"""
items=dict(json.loads(subprocess.check_output(['node','-e',script],cwd=web)))
names='A Be Ce De E Eff Ge Ha I Jott Ka Ell Em En O Pe Kuh Er Es Te U Vau We Ix Ypsilon Zett Ä Ö Ü Eszett'.split()
names={k:(k[1:] if k not in ['@ß','@Y'] else name) for k,name in zip(list(items)[:30],names)}
voices=['de-DE-KatjaNeural','de-DE-ConradNeural']
def filename(key,v):
 text=names.get(key,key)
 return hashlib.sha256((v+'\0'+text).encode()).hexdigest()[:16]+'.mp3'
async def gen(sem,key,v):
 path=out/filename(key,v)
 if path.exists() and path.stat().st_size>1000:return
 async with sem:
  for retry in range(4):
   try:
    tmp=path.with_suffix('.part')
    await edge_tts.Communicate(names.get(key,key),v,rate='-10%' if key.startswith('@') else '+0%').save(str(tmp))
    if tmp.stat().st_size>1000:
     tmp.replace(path)
     return
   except Exception as e:
    if retry==3:print(key,type(e).__name__,flush=True)
   await asyncio.sleep(1+retry)
async def main():
 sem=asyncio.Semaphore(9)
 keys=list(items)
 for offset in range(0,len(keys),25):
  await asyncio.gather(*(gen(sem,k,v) for k in keys[offset:offset+25] for v in voices))
  print(offset+25,flush=True)
if __name__=='__main__':asyncio.run(main())
