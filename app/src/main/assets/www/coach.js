// Reference edges are measured in 10 ms units from the start of each MP3.
// Match log-mel frames monotonically and retain the path for local playback.
function coachFrames(signal) {
  const frames=pronunciationFeatures(signal);
  // Reduce pitch-harmonic spikes and persistent microphone coloration.
  const smooth=frames.map(frame=>Float32Array.from(frame,(x,i)=>
    (x*2+(frame[i-1]??x)+(frame[i+1]??x))*.25));
  const mean=Float32Array.from(smooth[0],(_,i)=>smooth.reduce((a,v)=>a+v[i],0)/smooth.length);
  for (const v of smooth) {
    for(let i=0;i<v.length;i++)v[i]-=mean[i]*.32;
    const norm=Math.hypot(...v)||1;
    for(let i=0;i<v.length;i++)v[i]/=norm;
  }
  return smooth;
}
function alignCoach(reference, recording, spec) {
  const [phones, [,edges]] = spec;
  const start = edges[0], end = edges.at(-1);
  const ref = pronunciationMono16k(reference).slice(start*160,end*160);
  const raw = pronunciationMono16k(recording);
  const energy = [];
  for (let i=0;i+320<=raw.length;i+=160) {
    let sum=0;
    for(let j=i;j<i+320;j++)sum+=raw[j]*raw[j];
    energy.push(Math.sqrt(sum/320));
  }
  const peak=Math.max(0,...energy);
  if (peak < .006) throw Error('收音太轻，请靠近麦克风再读一遍。');
  const floor=[...energy].sort((a,b)=>a-b)[Math.floor(.12*energy.length)];
  if(floor>peak*.58 || raw.filter(x=>Math.abs(x)>.995).length>raw.length*.035)
    throw Error('底噪过大或声音失真，换个安静的位置重录。');
  const gate=Math.max(.001,peak*.04,Math.min(peak*.12,floor*2.5));
  const onset=Math.max(0,energy.findIndex(v=>v>gate)-1);
  let finish=energy.length-1;
  while(finish>onset && energy[finish]<gate)finish--;
  const rec=raw.slice(onset*160,(finish+3)*160);
  const ratio=rec.length/ref.length;
  if (rec.length<1600 || ratio<.36 || ratio>3.1 || rec.length>128000)
    throw Error('录音长度和示范差别太大。只读当前内容，读完就点停止。');
  const A=coachFrames(ref), B=coachFrames(rec);
  const n=A.length,m=B.length;
  if (m<phones.length*2 || !n)throw Error('没有足够清楚的发音片段，请放慢再读。');
  const matrix=new Float32Array(n*m);
  const dp=new Float32Array(n*m).fill(Infinity), trace=new Int8Array(n*m);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const ix=i*m+j;
    let dot=0;
    for(let k=0;k<24;k++)dot+=A[i][k]*B[j][k];
    const distance=Math.max(0,1-dot);
    matrix[ix]=distance;
    let cost=i&&j?dp[ix-m-1]:ix?Infinity:0, step=0;
    if(i && dp[ix-m]+.075<cost){cost=dp[ix-m]+.075;step=1;}
    if(j && dp[ix-1]+.075<cost){cost=dp[ix-1]+.075;step=2;}
    dp[ix]=cost+distance+.55*(i/n-j/m)**2;
    trace[ix]=step;
  }
  const path=[];
  for(let i=n-1,j=m-1;i>=0&&j>=0;){
    const ix=i*m+j;
    path.push([i,j,matrix[ix]]);
    if(trace[ix]!==2)i--;
    if(trace[ix]!==1)j--;
  }
  path.reverse();
  const avg=path.reduce((sum,p)=>sum+p[2],0)/path.length;
  if(!Number.isFinite(avg)||avg>.53)throw Error('录音和示范难以对齐，暂不分音评分。听完示范后单独读一次。');
  const split=[0];
  for(let i=1;i<phones.length;i++){
    const at=path.find(([x])=>x+1>=edges[i]-start);
    split.push(Math.min(m+2-(phones.length-i),Math.max(split.at(-1)+1,(at?.[1]??m)+1)));
  }
  split.push(rec.length/160);
  const parts=phones.map((phone,i)=>{
    const left=edges[i]-start,right=edges[i+1]-start;
    const fragment=path.filter(([x])=>x+1>=left && x+1<right);
    const diff=fragment.length?fragment.reduce((sum,p)=>sum+p[2],0)/fragment.length:avg;
    const duration=split[i+1]-split[i], target=right-left;
    const relative=duration/target/(phones.length>1?ratio:1);
    const uncertain=duration<3 || target<3;
    const pace=Math.abs(Math.log(relative));
    const score=uncertain?null:Math.round(100*Math.exp(-1.92*diff-.21*pace));
    return {phone,score,diff,relative,original:[edges[i]/100,edges[i+1]/100],
      mine:[(onset+split[i])/100,(onset+split[i+1])/100]};
  });
  const usable=parts.filter(p=>p.score!==null);
  if(!usable.length)throw Error('片段太短，无法稳定定位。请再读一次。');
  return {parts,ratio,score:Math.round(usable.reduce((a,p)=>a+p.score,0)/usable.length),reference,recording};
}

const soundTips = {
 'a':'下巴自然下放，舌面平展，别把嘴唇撮圆。',
 'ɛ':'嘴角轻展，下巴比发 /e/ 时更低。',
 'e':'嘴角展开，舌前部抬高。保持单一音色，不要滑向 i。',
 'i':'嘴角展开，舌前部向硬腭抬高。',
 'ɪ':'比长 i 更放松，舌位稍低，短促收住。',
 'y':'保持发 i 的舌位，只把嘴唇向前收圆。',
 'ʏ':'用短 i 的舌位，嘴唇收圆后短读。',
 'ø':'舌头保持在 e 的位置，双唇同时收圆。',
 'œ':'从短 ɛ 开始，下巴放松，同时圆唇。',
 'o':'双唇收圆，舌后部抬起，保持音色稳定。',
 'ɔ':'比长 o 多张一点嘴，舌后部放松。',
 'u':'嘴唇向前收圆，舌后部抬高。',
 'ʊ':'唇形比长 u 松一些，短读后直接接下一个音。',
 'ə':'口腔放松，轻轻带过，避免重读。',
 'ɐ':'弱读时下巴微张，舌头居中，收尾轻些，不用卷舌。',
 'aɪ':'从张口的 a 滑向短 i，中间不断气。',
 'aʊ':'从张口的 a 滑向圆唇的短 u。',
 'ɔʏ':'先发较开的圆唇 o，再向短 ü 滑动。',
 'p':'双唇闭合蓄气，再短促放开，别在后面加元音。',
 'b':'双唇先合拢，再轻轻放开。对比 /p/，减少送气。',
 'd':'舌尖抵上齿龈，轻轻放开，减少送气。',
 't':'舌尖抵上齿龈，短暂阻气后放开，收尾不要加元音。',
 'k':'舌根抵软腭，短暂阻住气流后送气放开。',
 'ɡ':'舌根抵软腭，轻轻放开，送气比 /k/ 弱。',
 'f':'上齿轻触下唇，持续送气，声带不振动。',
 'v':'上齿轻触下唇，像发 f 一样送气，同时让喉咙振动。',
 's':'舌尖靠下门齿，气流从齿间擦出，声带保持放松。',
 'z':'保持 s 的口形，摸着喉咙感受声带振动。',
 'ts':'舌尖先阻住气流，立即接 s，中间别插入元音。',
 'ʃ':'嘴唇略向前，舌尖稍后移，保持一股连续气流。',
 'tʃ':'先用舌头短暂阻气，再立即接 sch 的音。',
 'pf':'双唇闭合后，上齿轻触下唇，连成 p 和 f。',
 'ç':'舌尖留在下门齿后，舌中前部靠近硬腭，轻轻送气。',
 'x':'用舌后部靠近软腭产生摩擦，喉咙不要用力挤。',
 'h':'嘴巴摆好后面元音的形状，先轻轻哈一口气。',
 'j':'从 i 的舌位迅速滑向后面的元音。',
 'ʁ':'放松舌尖，舌后部轻抬。德语 r 有多种读法，可对照听。',
 'l':'舌尖轻抵上齿龈，让声音从舌头两侧通过。',
 'm':'闭合双唇，让声音通过鼻腔，保持轻微振动。',
 'n':'舌尖贴上齿龈，嘴唇不闭合，气流从鼻腔通过。',
 'ŋ':'舌后部抵软腭，从鼻腔发声，别多读一个 g。',
 'ʔ':'元音开始前短暂收住气流，然后自然放开。'
};
function soundHint(phone) {
  const key=phone.replace(/[ː̯̩]/g,'');
  return (soundTips[key]||'慢听这个音和前后音的衔接，再跟读。')+
    (phone.includes('ː')?' 这是长元音，保持音色再延长。':phone.includes('̩')?' 这个辅音单独成节，轻读即可。':'');
}
let coach = null;
let coachContext, coachSource;
let voiceIndex = localStorage.getItem('df.coachVoice')==='2'?2:1;
let coachSpeed = 1;
function coachKey(lesson) {
  return lesson.type==='name' ? '@'+lesson.label : lesson.word;
}
function coachFile(lesson) { return coachData[coachKey(lesson)][voiceIndex][0]; }
function coachButton(word) {
  return '<button type="button" class="coach-trigger" data-coach="'+escapeHtml(word.id)+'">◉ 跟读纠音</button>';
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-coach]');
  if(!button)return;
  const word=wordById(button.dataset.coach);
  if(word)openCoach({id:word.id,word:word.word,wordIpa:word.phonetic});
});
function stopCoachSource(){
  if(coachSource){try{coachSource.stop();}catch(_){}coachSource=null;}
}
function closeCoach(){
  const current=coach;
  if(!current)return;
  coach=null;
  stopPronunciationRecording(true);
  stopCoachSource();
  current.dialog.close();
  current.dialog.remove();
  pronunciationBrowserBlob=null;
}
function coachSettings() {
  return `<div class="coach-settings">
    <button data-voice aria-label="切换德语示范声音">${voiceIndex===1?'女声':'男声'} ⇄</button>
    <button data-speed aria-label="切换播放速度">${coachSpeed}×</button>
  </div>`;
}
function bindCoachSettings(root){
  root.querySelector('[data-speed]').onclick=()=>{
    coachSpeed=coachSpeed===1?.75:coachSpeed===.75?.5:1;
    document.querySelectorAll('[data-speed]').forEach(b=>b.textContent=coachSpeed+'×');
    if(pronunciationAudio)pronunciationAudio.playbackRate=coachSpeed;
    
  };
  root.querySelector('[data-voice]').onclick=()=>{
    if(coach && (coach.busy||pronunciationPending||pronunciationRecording))return;
    stopPronPlayback();stopCoachSource();
    voiceIndex=3-voiceIndex;
    localStorage.setItem('df.coachVoice',voiceIndex);
    document.querySelectorAll('[data-voice]').forEach(b=>b.textContent=(voiceIndex===1?'女声':'男声')+' ⇄');
    if(coach){
      playPronClip(coachFile(coach.lesson));
    }else if(!['quiz','pairs'].includes(pronunciationGroup))playPronunciationReference(selectedPronunciationLesson());
  };
}
function openCoach(lesson) {
  if(coach)closeCoach();
  stopSpeech();stopPronPlayback();
  if(state.view==='tools')stopStudyPlayer();
  const key=coachKey(lesson);
  const data=coachData[key];
  if(!data)return showToast('这个词还没有分音示范');
  const d=document.createElement('dialog');
  coach={dialog:d,lesson,key,data,busy:false};
  d.className='coach-sheet';
  d.setAttribute('aria-labelledby','coachTitle');
  const title=lesson.type==='name'?lesson.label:lesson.word;
  d.innerHTML=`<div class="coach-top"><strong id="coachTitle" lang="de">${escapeHtml(title)}</strong>
    ${coachSettings()}<button id="coachClose" aria-label="关闭跟读">×</button></div>
    <button id="coachSample" lang="de">▶　${escapeHtml(lesson.type==='name'?lesson.nameIpa:lesson.wordIpa)}　<span>听示范</span></button>
    <div class="recording-meter"><span id="pronMeterFill"></span></div>
    <p id="pronStatus" role="status"></p>
    <div id="pronResult"></div>
    <div class="coach-actions">
      <button id="pronRecord"><b>●</b><span>开始跟读</span></button>
      <button id="coachReplay" disabled><b>▸</b><span>播放跟读</span></button>
    </div>`;
  document.body.append(d);
  d.showModal();
  d.oncancel=e=>{e.preventDefault();closeCoach();};
  d.querySelector('#coachClose').onclick=closeCoach;
  d.onclick=e=>{if(e.target===d && e.clientY<d.getBoundingClientRect().top)closeCoach();};
  bindCoachSettings(d);
  pronById('coachSample').onclick=()=>{
    if(pronunciationPending||pronunciationRecording)return;
    stopCoachSource();playPronunciationReference(lesson);
  };
  pronById('coachReplay').onclick=()=>{
    if(coach.recorded)playCoachBuffer(coach.recorded);
    else playPronunciationRecording(lesson);
  };
  pronById('pronRecord').onclick=()=>{
    if(pronunciationRecording)stopPronunciationRecording();
    else if(!coach.busy)beginCoach();
  };
  beginCoach();
}
function beginCoach() {
  stopCoachSource();
  coach.result=null;
  coach.recorded=null;
  pronById('coachReplay').disabled=true;
  pronById('pronMeterFill').style.width='0';
  try {
    coachContext ||= new (window.AudioContext||window.webkitAudioContext)();
    coachContext.resume().catch(()=>{});
  } catch(_) {}
  startPronunciationRecording(coach.lesson);
  refreshPronunciationRecordButton();
}
function playCoachBuffer(buffer,range) {
  if(!coachContext||!buffer)return;
  stopPronPlayback();stopCoachSource();
  coachContext.resume().catch(()=>{});
  const source=coachContext.createBufferSource();
  source.buffer=buffer;
  source.playbackRate.value=range ? .85 : 1;
  source.connect(coachContext.destination);
  const start=range?Math.max(0,range[0]-.045):0;
  const end=range?Math.min(buffer.duration,range[1]+.055):buffer.duration;
  source.start(0,start,end-start);
  coachSource=source;
}
async function gradeCoach(existing) {
  const session=coach;
  if(!session)return;
  const run=pronunciationRun;
  session.busy=true;
  session.result=null;
  pronById('pronResult').innerHTML='';
  pronById('coachReplay').disabled=true;
  setPronunciationStatus('正在对齐示范和录音…');
  refreshPronunciationRecordButton();
  try{
    if(!coachContext)throw Error('设备无法分析音频，可以回听录音。');
    const ref=await pronunciationAudioBytes(session.lesson,false);
    const reference=await coachContext.decodeAudioData(ref);
    const recording=existing||await coachContext.decodeAudioData(await pronunciationAudioBytes(session.lesson,true));
    if(coach!==session||run!==pronunciationRun)return;
    session.recorded=recording;
    const options=[];
    let problem;
    for(const v of [voiceIndex,3-voiceIndex]){
      try{
        const sample=v===voiceIndex?reference:await coachContext.decodeAudioData(await pronunciationAudioBytes(session.lesson,false,v));
        if(coach!==session||run!==pronunciationRun)return;
        const aligned=alignCoach(sample,recording,[session.data[0],session.data[v]]);
        options.push({...aligned,voice:v});
      } catch(e){problem=e;}
    }
    if(!options.length)throw problem;
    session.result=options.sort((a,b)=>b.score-a.score)[0];
    drawCoachResult();
    setPronunciationStatus('');
    markStudiedToday();saveState();
  }catch(error){
    if(coach===session)setPronunciationStatus(error.message||'无法分析，请重新跟读。');
  }finally{
    session.busy=false;
    if(coach===session){pronById('coachReplay').disabled=false;refreshPronunciationRecordButton();}
  }
}
function drawCoachResult() {
  const {parts,score}=coach.result;
  const weakest=parts.reduce((best,p,i)=>(p.score??101)<(parts[best].score??101)?i:best,0);
  const color=n=>n==null?'#9096a1':n>=78?'#97e33d':n>=57?'#ffc45b':'#ff817c';
  pronById('pronResult').innerHTML=`
    <div class="coach-scores">
      <div class="coach-total"><b style="--percent:${score}%;--tone:${color(score)}"><span>${score}</span></b>我的发音</div>
      <div class="coach-bars">${parts.map((p,i)=>`
        <button data-segment="${i}" style="--tone:${color(p.score)}" aria-label="第${i+1}音 ${p.phone} ${p.score??'未评分'}">
          <small>${p.score??'—'}</small><i><b style="height:${p.score??0}%"></b></i><span>${p.phone}</span></button>`).join('')}</div>
    </div>
    <div id="coachFeedback" aria-live="polite"></div>
    <small class="coach-disclaimer">按较接近的${coach.result.voice===1?"女声":"男声"}示范比对。点音标听片段。声学相似度受音色和切分误差影响，仅供练习参考。</small>`;
  function focus(i,play){
    const p=parts[i];
    const ms=r=>Math.round((r[1]-r[0])*1000);
    const timing=p.relative<.68?'这一段偏短，试着放慢，别急着接下一个音。':
      p.relative>1.5?'这一段偏长，收音可以更干脆。':'';
    const note=p.score===null?'这段太短，没法可靠评分，请对照听。':
      timing || (p.score<78?'时长接近，但声音和示范有差异。先对照口型，再连起来读。':'这一段与示范比较接近。');
    const prefix=p.score===null?'待复听':p.score>=78?'较接近':i===weakest?'优先练':'再练练';
    pronById('coachFeedback').innerHTML=`<strong>${prefix} · 第 ${i+1} 音 /${p.phone}/</strong>
      ${mouthGuide(p.phone)}<p>${note} ${soundHint(p.phone)}</p>
      <div class="coach-pair"><button id="segmentRef">▶ 示范约 ${ms(p.original)} ms</button><button id="segmentMine">▶ 我的约 ${ms(p.mine)} ms</button></div>`;
    const selected=pronById('pronResult').querySelector('[data-segment="'+i+'"]');
    selected.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===selected));
    selected.parentElement.scrollLeft=selected.offsetLeft-selected.parentElement.clientWidth/2+20;
    pronById('segmentRef').onclick=()=>playCoachBuffer(coach.result.reference,p.original);
    pronById('segmentMine').onclick=()=>playCoachBuffer(coach.result.recording,p.mine);
    if(play)pronById('segmentMine').click();
  }
  pronById('pronResult').querySelectorAll('[data-segment]').forEach(b=>b.onclick=()=>focus(+b.dataset.segment,true));
  focus(weakest,false);
}
const contrastSets=[
 ['I · Ü · U',['@I','@Ü','@U'],'先读 i，保持舌位只收圆嘴唇，得到 ü。再把舌头往后移，听 u。'],
 ['A · Ä',['@A','@Ä'],'发 a 时口张得较大，换成 ä 时舌前部抬高。'],
 ['O · Ö',['@O','@Ö'],'保持圆唇，o 的舌位靠后，ö 的舌位靠前。'],
 ['V · W',['Vater','Wasser'],'听第一个音。Vater 是清音 /f/，Wasser 是浊音 /v/。用手感受喉部振动。'],
 ['B · P',['Ball','Pause'],'注意开头双唇放开的瞬间，P 的气流通常更强。'],
 ['D · T',['Danke','Tag'],'听词首。T 放开时的送气通常更明显。'],
 ['G · K',['Garten','Kaffee'],'舌根抵住软腭再放开，比较词首两种送气强度。'],
 ['ch · sch',['ich','Schule','Bach'],'ich 的摩擦位置靠前，Schule 嘴唇略前伸，Bach 的摩擦位置靠后。'],
 ['ei · ie',['mein','Liebe'],'ei 从 a 滑向短 i，ie 保持长 i 的口型。']
];
let contrastIndex=0;
function mouthGuide(phone) {
  const p=phone.replace(/[ː̯]/g,'');
  if(!'aeɛiɪouʊɔyʏøœ'.includes(p)||p.length!==1)return '';
  const round='ouʊɔyʏøœ'.includes(p);
  const back='ouʊɔ'.includes(p);
  const high='iɪuyʊʏ'.includes(p);
  const low=p==='a', h=high?6:low?17:12;
  const width=round?14:28;
  return `<div class="mouth-guide">
    <svg viewBox="0 0 166 56" width="166" height="56" aria-label="口型和舌位示意图" role="img">
      <ellipse cx="36" cy="28" rx="${width+5}" ry="${h+6}" fill="#e58697"/>
      <ellipse cx="36" cy="28" rx="${width}" ry="${h}" fill="#462a39"/>
      <path d="M91 24 Q112 1 145 15 Q157 24 156 49 M91 34 Q105 52 139 49" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <path d="M95 36 Q${back?150:109} ${low?35:high?0:14} 149 38 L149 46 Q115 50 95 36" fill="#e58697"/>
    </svg><span>${round?'圆唇':low?'张口':'展唇'} · ${low?'低舌位':back?'舌后部':'舌前部'}${high?'抬高':''}</span></div>`;
}
function drawContrasts(){
 const [name,keys,note]=contrastSets[contrastIndex];
 pronById('pronBody').innerHTML=`<section class="pronunciation-detail"><h2>${name}</h2>
 <p class="phonics-note">${note}</p>
 ${keys.map(key=>`<button class="pair-sound" data-pair-key="${key}"><strong>▶ ${key.replace('@','')}　/${coachData[key][0].join('')}/</strong>${key.startsWith('@')?mouthGuide(coachData[key][0][0]):''}</button>`).join('')}
 </section><div class="phonics-grid top-gap">${contrastSets.map(([s],i)=>`<button data-pair="${i}" aria-pressed="${i===contrastIndex}">${s}</button>`).join('')}</div>`;
 app.querySelectorAll('[data-pair]').forEach(b=>b.onclick=()=>{stopPronPlayback();contrastIndex=+b.dataset.pair;drawContrasts();});
 app.querySelectorAll('[data-pair-key]').forEach(b=>b.onclick=()=>{stopPronPlayback();playPronClip(coachData[b.dataset.pairKey][voiceIndex][0]);});
}
