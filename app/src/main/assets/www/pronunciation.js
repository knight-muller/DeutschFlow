let pronunciationGroup = 'letter';

let pronunciationRecording = false;
let pronunciationPending = false;
let pronunciationStatus = '';
let pronunciationTimer = null;
let pronunciationBrowserRecorder = null;
let pronunciationBrowserBlob = null;
let pronunciationAudio = null;
let pronunciationRun = 0;
let pronunciationCancelRequested = false;

function openPronunciation() {
  state.learnSection = 'pronunciation';
  saveState();
  render();
  window.scrollTo({top: 0, behavior: 'smooth'});
}

let alphabetIndex = 0;
let phonicsSection = 0;
let phonicsIndex = 0;
let playThrough = false;
let nextLetterTimer = null;

let quiz = null;
const letterTips = [
  "放低下巴，舌头平放，保持一个平稳的长 a。",
  "双唇轻闭后打开，接长 e。注意和 P 的送气区别。",
  "先读紧连的 ts，再接长 e，别在 t 和 s 之间加元音。",
  "舌尖贴上齿龈，轻轻放开，接长 e。",
  "嘴角展开，稳定地拉长 e，结尾不要滑向 i。",
  "先发短 ɛ，再让上齿轻触下唇，送气收尾。",
  "舌根抬起再放开，接长 e，听清它和 J 的区别。",
  "先轻轻哈气，再把 a 拉长。",
  "嘴角展开，舌前部抬高，保持长 i。",
  "从 j 滑到较开的圆唇元音，再用 t 收住。",
  "舌根放开时送气，后面接长 a。",
  "短 ɛ 后舌尖抵上齿龈，让气流从舌头两侧通过。",
  "先发短 ɛ，合上双唇，让声音从鼻腔出来。",
  "先发短 ɛ，舌尖贴上齿龈，嘴唇保持打开。",
  "圆唇，口形保持不动，发稳定的长 o。",
  "双唇先闭紧，送气放开，接长 e。",
  "舌根发 k 后双唇收圆，接长 u。词里常见的 qu 另有读法。",
  "短 ɛ 后舌后部轻抬，跟着示范听收尾。",
  "先发短 ɛ，再让气流从齿间擦出，不加尾音。",
  "舌尖抵上齿龈，送气放开，接长 e。",
  "双唇撮圆向前，舌后部抬高，平稳拉长。",
  "上齿轻触下唇发 f，再从 a 滑向短 u。",
  "上齿轻触下唇，让声带振动，接长 e。",
  "短 i 后紧接 k 和 s，三个音连在一起。",
  "分成 Yp · si · lon，重读第一节，开头要圆唇。",
  "先读 ts，接短 ɛ，最后用 t 收住。",
  "比读 E 时下巴再低一点，把 ɛ 音拉长。",
  "先摆长 e 的舌位，保持不动，把双唇收圆。",
  "先摆长 i 的舌位，双唇向前收圆。",
  "分成 Es 和 Zett 两部分，先慢读再连起来。"
];
const letterLessons = pronunciationLetters.map((entry,i) => ({
  ...entry, id:'name-'+entry.id, type:'name',
  tip:letterTips[i], wordTip:entry.tip
}));
const pronById = id => document.getElementById(id);
function selectedPronunciationLesson() {
  return pronunciationGroup === 'phonics' ? phonicsSections[phonicsSection].items[phonicsIndex] : letterLessons[alphabetIndex];
}
function pronunciationRecordingId(lesson) {
  return 'pron-' + lesson.id;
}
function stopPronPlayback() {
  clearTimeout(nextLetterTimer);
  playThrough = false;
  if (pronunciationAudio) {
    pronunciationAudio.onended = null;
    pronunciationAudio.pause();
    pronunciationAudio = null;
  }
  if (pronById('pronAll')) pronById('pronAll').textContent = '▶ 顺序跟读';
}
function playPronClip(file, ended) {
  const player = new Audio(audioAssetUrl('pronunciation-audio/'+file));
  pronunciationAudio = player;
  player.playbackRate = coachSpeed;
  player.onended = () => {
    if (pronunciationAudio === player && ended) ended();
  };
  player.play().catch(() => {
    if (pronunciationAudio !== player) return;
    stopPronPlayback();
    showToast('播放失败，请重新点听');
  });
}
function choosePronunciation(group) {
  stopPronunciationRecording(true);
  pronunciationGroup = group;
  
  pronunciationStatus = '';
  renderPronunciation();
}
function playAlphabet(i) {
  if (!playThrough) return;
  alphabetIndex = i;
  
  pronunciationStatus = '';
  renderPronunciation();
  playPronClip(coachFile(letterLessons[i]), () => {
    if (i === 29) {
      stopPronPlayback();
      setPronunciationStatus('30 个字母已读完，可以试试听音选字。');
    } else if (playThrough) {
      nextLetterTimer = setTimeout(() => playAlphabet(i + 1), coachSpeed < 1 ? 1300 : 850);
    }
  });
}
function alphabetTable() {
  return `<div class="alpha-head"><strong>字母与读音</strong><span>从上往下读 ↓</span></div>
    <div class="alpha-table">${letterLessons.map((l,i)=>`
      <button data-letter="${i}" aria-pressed="${alphabetIndex===i}" lang="de">
        <b>${l.label.toLowerCase()}</b><span>[${l.nameIpa.slice(1,-1)}]</span>
      </button>`).join('')}</div>`;
}
function phonicsTable() {
  const section = phonicsSections[phonicsSection];
  return `<div class="alpha-head"><strong>选一个拼读规则</strong><span>${section.items.length} 组</span></div>
    <div class="phonics-grid">${section.items.map((lesson,i)=>`
      <button data-phonics="${i}" aria-pressed="${i===phonicsIndex}">
        <b>${lesson.label}</b><span>${phonicsSection===3 ? lesson.word : '['+lesson.ipa+']'} · ${lesson.meaning}</span>
      </button>`).join('')}</div>`;
}
function newListeningRound() {
  const order = letterLessons.map((_,i)=>i);
  for(let i=order.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [order[i],order[j]]=[order[j],order[i]];
  }
  quiz = {order:order.slice(0,10),index:0,correct:0,choice:null,missed:[]};
}
function renderListening() {
  if (!quiz) newListeningRound();
  const target = quiz.order[quiz.index];
  const answered = quiz.choice !== null;
  const active = letterLessons[target];
  const finished = quiz.index === quiz.order.length;
  pronById('pronBody').innerHTML = finished ? `
    <section class="pronunciation-detail"><h2>听对 ${quiz.correct} / ${quiz.order.length} 个</h2>
      <p>${quiz.missed.length ? '再听一遍　'+quiz.missed.map(i=>letterLessons[i].label).join(' · ') : '这一轮全部听对了！'}</p>
      <button class="primary-btn full" id="quizNext">${quiz.missed.length?'重练听错的字母':'再来一轮'}</button></section>` : `
    <section class="pronunciation-detail"><div class="alpha-head"><strong>听音选字</strong><span>第 ${quiz.index+1} / ${quiz.order.length} 题</span></div>
      <button class="primary-btn full" id="quizPlay">▶ 听字母示范</button>
      <p role="status">${answered ? (quiz.choice===target?'答对了！':'这次听到的是 ')+active.label+'　'+active.nameIpa : '点播放，再选出听到的字母。'}</p>
      <div class="alphabet-quiz">${letterLessons.map((letter,i)=>`<button data-choice="${i}" ${answered?'disabled':''} class="${answered && i===target?'hit':quiz.choice===i?'miss':''}">${letter.label}</button>`).join('')}</div>
      ${answered?'<button class="secondary-btn full top-gap" id="quizNext">继续 ›</button>':''}
    </section>`;
  pronById('quizPlay')?.addEventListener('click',()=>{stopPronPlayback();playPronClip(coachFile(active));});
  app.querySelectorAll('[data-choice]').forEach(b => b.onclick=()=>{
    if(quiz.choice!==null)return;
    quiz.choice=Number(b.dataset.choice);
    if(quiz.choice===target)quiz.correct++;
    else quiz.missed.push(target);
    markStudiedToday();
    saveState();
    renderListening();
    stopPronPlayback();
    playPronClip(coachFile(active));
  });
  pronById('quizNext')?.addEventListener('click',()=>{
    stopPronPlayback();
    if(finished) {
      if(quiz.missed.length)quiz={order:quiz.missed,index:0,correct:0,choice:null,missed:[]};
      else newListeningRound();
    } else {quiz.index++;quiz.choice=null;}
    renderListening();
    pronById('quizPlay')?.click();
  });
}
function renderPronunciation() {
  pageTitle.textContent = '德语发音';
  const letter = pronunciationGroup==='letter';
  const lesson = selectedPronunciationLesson();
  const section = phonicsSections[phonicsSection];

  app.innerHTML = `
    <div class="pron-home">
      <div class="alpha-head"><button class="vocabulary-back" id="pronBack">‹ 学习</button>
        ${coachSettings()}</div>
      <div class="pronunciation-group">${[['letter','字母点读'],['phonics','自然拼读'],['quiz','听音选字'],['pairs','辨音']].map(([key,label])=>`
        <button data-pron-group="${key}" class="${key===pronunciationGroup?'active':''}">${label}</button>`).join('')}</div>
      <div id="pronBody"></div>
    </div>`;
  pronById('pronBack').onclick=()=>openSituationHome();
  bindCoachSettings(app);
  app.querySelectorAll('[data-pron-group]').forEach(b=>b.onclick=()=>{choosePronunciation(b.dataset.pronGroup);window.scrollTo(0,0);});
  if(pronunciationGroup==='pairs')return drawContrasts();
  if(pronunciationGroup==='quiz')return renderListening();
  const count = letter ? 30 : section.items.length;
  const idx = letter ? alphabetIndex : phonicsIndex;
  pronById('pronBody').innerHTML = `
    ${letter?'':`<div class="phonics-sections">${phonicsSections.map((s,i)=>`<button data-section="${i}" aria-pressed="${phonicsSection===i}">${s.name}</button>`).join('')}</div>
      <p class="phonics-note">${section.note}</p>`}
    <section class="pronunciation-detail">
      <div class="pron-focus">
        <button id="pronPrev" aria-label="上一个">‹</button>
        <div><small>${letter?'德语示范 · 字母名':section.name}　${idx+1} / ${count}</small>
          <div lang="de"><b>${letter?(lesson.label==='ß'?'ß':lesson.label+' '+lesson.label.toLowerCase()):lesson.label}</b>
            <span>${!letter && phonicsSection===3?'':'['+(letter?lesson.nameIpa.slice(1,-1):lesson.ipa)+']'}</span></div>
        </div>
        <button id="pronNext" aria-label="下一个">›</button>
      </div>
      ${letter?'':`<p class="phonics-word" lang="de"><strong>${lesson.word}</strong> ${lesson.wordIpa} · ${lesson.meaning}</p><p class="pronunciation-tip">${lesson.tip}</p>`}
      ${letter?'<p class="phonics-note">'+lesson.tip+'</p>':''}
      <div class="pronunciation-actions">
        <button id="pronPlayReference" class="primary-btn">▶ ${letter?'听字母':'听例词'}</button>
        <button id="openCoach" class="secondary-btn">● 跟读${letter?'字母':'例词'}</button>
      </div>
      ${letter?`<button id="pronExample" class="pron-example"><strong>▶ ${lesson.word}</strong> ${lesson.wordIpa} · ${lesson.meaning}</button>
      <p class="phonics-note">${lesson.wordTip}</p>`:''}
    </section>
    ${!letter?'<button class="coach-trigger top-gap" id="tryAber">练习 aber · /aː/ /b/ /ɐ/</button>':''}
    ${letter?`<button id="pronAll" class="secondary-btn full">${playThrough?'■ 停止连读':'▶ 顺序跟读'}</button>${alphabetTable()}`:phonicsTable()}
    <p class="pronunciation-note">示范采用德国德语合成语音。录音保存在本机。相似度只作练习参考，音色、语速和环境都会影响结果。</p>`;
  pronById('tryAber')?.addEventListener('click',()=>openCoach({word:'aber',wordIpa:'[ˈaːbɐ]',id:'aber'}));
  function select(i, scroll=false) {
    if(letter)alphabetIndex=i; else phonicsIndex=i;
    choosePronunciation(pronunciationGroup);
    if(scroll)window.scrollTo(0,0);
    playPronunciationReference(selectedPronunciationLesson());
  }
  pronById('pronPrev').onclick=()=>select((idx+count-1)%count);
  pronById('pronNext').onclick=()=>select((idx+1)%count);
  app.querySelectorAll('[data-letter]').forEach(b=>b.onclick=()=>select(+b.dataset.letter));
  app.querySelectorAll('[data-phonics]').forEach(b=>b.onclick=()=>select(+b.dataset.phonics,true));
  app.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>{
    phonicsSection=+b.dataset.section;phonicsIndex=0;choosePronunciation('phonics');
  });
  pronById('pronAll')?.addEventListener('click',()=>{
    if(playThrough)return stopPronPlayback();
    stopPronunciationRecording(true);
    playThrough=true;
    window.scrollTo(0,0);
    playAlphabet(0);
  });
  pronById('pronExample')?.addEventListener('click',()=>{
    if(pronunciationRecording||pronunciationPending)return;
    stopPronPlayback();
    playPronClip(coachData[lesson.word][voiceIndex][0]);
  });
  pronById('pronPlayReference').onclick=()=>playPronunciationReference(lesson);
  pronById('openCoach').onclick=()=>openCoach(lesson);
  if(letter) {
    const link=document.createElement('button');
    link.className='coach-trigger';
    link.textContent='跟读例词 · '+lesson.word;
    link.onclick=()=>openCoach({word:lesson.word,wordIpa:lesson.wordIpa,id:lesson.id});
    pronById('pronExample').parentNode.append(link);
  }
}

function setPronunciationStatus(message) {
  pronunciationStatus = message;
  const element = document.getElementById('pronStatus');
  if (element) element.textContent = message;
}

function refreshPronunciationRecordButton() {
  const button = document.getElementById('pronRecord');
  if (!button) return;
  button.classList.toggle('recording', pronunciationRecording);
  button.disabled=pronunciationPending||!!coach?.busy;
  button.querySelector('b').textContent=pronunciationRecording?'■':'↻';
  button.querySelector('span').textContent=pronunciationRecording?'停止录音':coach?.busy?'分析中':pronunciationPending?'请稍候':'重新跟读';
}

function clearPronunciationTimer() {
  if (pronunciationTimer) clearTimeout(pronunciationTimer);
  pronunciationTimer = null;
}

function supportsBrowserRecording() {
  return Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
}

function browserMicrophoneMessage() {
  return window.isSecureContext
    ? '当前浏览器无法录音。请用 Safari 或 Chrome 打开网页，或先试试文字回答。'
    : '麦克风需要安全网页。请用 Safari 或 Chrome 打开 HTTPS 链接。';
}

async function captureBrowserRecording(isCurrent, onStart, onFinish) {
  // Create the meter inside the tap so Safari can resume its AudioContext.
  const meter = createBrowserRecordingMeter();
  let stream;
  const release = () => {
    stream?.getTracks().forEach(track => track.stop());
    meter?.stop();
  };
  try {
    stream = await navigator.mediaDevices.getUserMedia({audio: true});
  } catch (error) {
    release();
    if (!isCurrent()) return;
    const denied = error.name === 'NotAllowedError' || error.name === 'SecurityError';
    onFinish(denied ? 'denied' : 'error', denied
      ? '麦克风权限未开启。请在浏览器的网站设置中允许麦克风。'
      : '麦克风暂时不可用，请检查是否有其他 App 正在使用。');
    return;
  }
  if (!isCurrent()) {
    release();
    return;
  }

  try {
    const chunks = [];
    const format = ['audio/mp4', 'audio/webm;codecs=opus'].find(type => MediaRecorder.isTypeSupported?.(type));
    const recorder = new MediaRecorder(stream, format ? {mimeType: format} : undefined);
    let failed = false;
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    recorder.onerror = () => {
      failed = true;
      if (isCurrent()) onFinish('error', '录音中断，请重试。');
      release();
    };
    recorder.onstop = () => {
      const tooQuiet = meter?.isTooQuiet();
      release();
      if (failed || !isCurrent()) return;
      const blob = new Blob(chunks, {type: recorder.mimeType || chunks[0]?.type || ''});
      if (!blob.size) return onFinish('error', '录音为空，请重试。');
      if (tooQuiet) return onFinish('low_volume', '收音太低，请靠近麦克风再试一次。');
      onFinish('recorded', '', blob);
    };
    recorder.start();
    meter?.attach(stream);
    onStart(recorder);
  } catch (_) {
    release();
    if (isCurrent()) onFinish('error', '无法启动录音，请重试或用文字回答。');
  }
}

function startPronunciationRecording(lesson) {
  if (pronunciationPending || pronunciationRecording) return;
  pronunciationRun++;
  
  document.getElementById('pronResult').innerHTML = '';
  stopPronPlayback();
  stopSpeech();
  pronunciationPending = true;
  pronunciationCancelRequested = false;
  setPronunciationStatus('正在启动麦克风；授权后会自动开始录音…');
  if (window.AndroidRecorder?.start) {
    window.AndroidRecorder.start(pronunciationRecordingId(lesson), 0);
    return;
  }
  if (!supportsBrowserRecording()) {
    onPronunciationRecordingState('error', browserMicrophoneMessage());
    return;
  }
  const run = pronunciationRun;
  captureBrowserRecording(
    () => run === pronunciationRun && !!coach,
    recorder => {
      pronunciationBrowserRecorder = recorder;
      onPronunciationRecordingState('recording', '正在录音 · 读完后点停止');
    },
    (result, message, blob) => {
      pronunciationBrowserRecorder = null;
      if (blob) pronunciationBrowserBlob = blob;
      onPronunciationRecordingState(result, blob ? '录音已保存，正在分析发音…' : message);
    }
  );
}

function stopPronunciationRecording(cancel = false) {
  if(cancel)stopPronPlayback();
  if (!pronunciationRecording && !pronunciationPending && !pronunciationBrowserRecorder) {
    if (cancel) pronunciationRun++;
    return;
  }
  clearPronunciationTimer();
  if (cancel) { pronunciationCancelRequested = true; pronunciationRun++; }
  if (cancel && window.AndroidRecorder?.cancel) {
    window.AndroidRecorder.cancel();
  } else if (pronunciationRecording && window.AndroidRecorder?.stop) {
    setPronunciationStatus('正在保存录音…');
    window.AndroidRecorder.stop();
  } else if (pronunciationBrowserRecorder?.state === 'recording') {
    setPronunciationStatus('正在保存录音…');
    pronunciationBrowserRecorder.stop();
  }
  if (cancel) pronunciationBrowserRecorder = null;
  pronunciationRecording = false;
  pronunciationPending = !cancel;
  refreshPronunciationRecordButton();
  if (cancel) setPronunciationStatus('已取消本次录音。');
}

function onPronunciationRecordingLevel(level) {
  if (!pronunciationRecording) return;
  setPronunciationStatus(level < 5 ? '正在录音 · 收音偏低，请靠近麦克风' : '正在录音 · 已收到声音，读完点停止');
}

function onPronunciationRecordingState(recordState, message) {
  if (!coach) return;
  if (recordState === 'recording') {
    pronunciationPending = false;
    pronunciationRecording = true;
    clearPronunciationTimer();
    pronunciationTimer = setTimeout(() => stopPronunciationRecording(), 8000);
  } else if (['recorded', 'error', 'denied', 'low_volume', 'cancelled'].includes(recordState)) {
    pronunciationPending = false;
    pronunciationRecording = false;
    clearPronunciationTimer();
  }
  refreshPronunciationRecordButton();
  const cancel = document.getElementById('pronCancel');
  if (cancel) cancel.hidden = !pronunciationPending && !pronunciationRecording;
  setPronunciationStatus(message || '');
  if (recordState === 'recorded' && !pronunciationCancelRequested) {
    gradeCoach();
  }
  if (recordState === 'denied' && window.AndroidSpeech?.openMicrophoneSettings) {
    document.getElementById('pronResult').innerHTML = '<button id="pronMicSettings" class="secondary-btn">打开麦克风权限设置</button>';
    document.getElementById('pronMicSettings').addEventListener('click', () => window.AndroidSpeech.openMicrophoneSettings());
  }
}

function base64AudioBuffer(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
  return bytes.buffer;
}

async function pronunciationAudioBytes(lesson, recorded, voice=voiceIndex) {
  if (recorded) {
    if (window.AndroidRecorder?.recordingBase64) {
      const encoded = window.AndroidRecorder.recordingBase64(pronunciationRecordingId(lesson), 0);
      if (!encoded) throw new Error('录音文件无法读取，请重新录制。');
      return base64AudioBuffer(encoded);
    }
    if (!pronunciationBrowserBlob?.size) throw new Error('录音文件为空，请重新录制。');
    return pronunciationBrowserBlob.arrayBuffer();
  }
  const file = coachData[coachKey(lesson)][voice][0];
  if (!file) throw new Error('没有找到标准示范音。');
  if (window.AndroidRecorder?.pronunciationReferenceBase64) {
    const encoded = window.AndroidRecorder.pronunciationReferenceBase64(file);
    if (!encoded) throw new Error('标准示范音无法读取。');
    return base64AudioBuffer(encoded);
  }
  const response = await fetch(audioAssetUrl(`pronunciation-audio/${file}`));
  if (!response.ok) throw new Error('标准示范音加载失败。');
  return response.arrayBuffer();
}

function playPronunciationReference(lesson) {
  const file = coachFile(lesson);
  if (!file) return setPronunciationStatus('没有找到标准示范音。');
  if (pronunciationRecording || pronunciationPending) return;
  stopPronPlayback();
  playPronClip(file);
}

function playPronunciationRecording(lesson) {
  pronunciationAudio?.pause();
  if (window.AndroidRecorder?.play) {
    window.AndroidRecorder.play(pronunciationRecordingId(lesson), 0);
    return;
  }
  if (!pronunciationBrowserBlob?.size) return setPronunciationStatus('没有可回放的录音。');
  const url = URL.createObjectURL(pronunciationBrowserBlob);
  pronunciationAudio = new Audio(url);
  pronunciationAudio.onended = () => URL.revokeObjectURL(url);
  pronunciationAudio.play().catch(() => setPronunciationStatus('录音回放失败，请重试。'));
}

function pronunciationMono16k(buffer) {
  const length = Math.ceil(buffer.duration * 16000);
  const output = new Float32Array(length);
  const channels = Array.from({length:buffer.numberOfChannels}, (_, index) => buffer.getChannelData(index));
  for (let index = 0; index < length; index++) {
    const position = index * buffer.sampleRate / 16000;
    const left = Math.floor(position);
    const fraction = position - left;
    for (const channel of channels) {
      output[index] += ((channel[left] || 0) * (1 - fraction) + (channel[left + 1] || 0) * fraction) / channels.length;
    }
  }
  return output;
}

function pronunciationTrim(audio, minimumSamples = 3200, maximumSamples = 128000) {
  const frame = 320;
  const energies = [];
  for (let start = 0; start + frame <= audio.length; start += frame) {
    let sum = 0;
    for (let index = start; index < start + frame; index++) sum += audio[index] * audio[index];
    energies.push(Math.sqrt(sum / frame));
  }
  const peak = Math.max(...energies, 0);
  if (peak < 0.002) throw new Error('没有检测到清晰的人声，请靠近麦克风再读一次。');
  const threshold = Math.max(0.003, peak * 0.12);
  const first = energies.findIndex(value => value >= threshold);
  let last = energies.length - 1;
  while (last >= 0 && energies[last] < threshold) last--;
  const start = Math.max(0, (first - 3) * frame);
  const end = Math.min(audio.length, (last + 4) * frame);
  const trimmed = audio.slice(start, end);
  if (trimmed.length < minimumSamples) throw new Error('录音太短，请完整读出目标内容后再停止。');
  if (trimmed.length > maximumSamples) throw new Error('录音太长，请只读屏幕上的目标内容。');
  return trimmed;
}

function pronunciationMelFilters() {
  const hzToMel = hz => 2595 * Math.log10(1 + hz / 700);
  const melToHz = mel => 700 * (10 ** (mel / 2595) - 1);
  const low = hzToMel(90);
  const high = hzToMel(7600);
  const bins = Array.from({length:26}, (_, index) => Math.floor(melToHz(low + (high - low) * index / 25) * 512 / 16000));
  return Array.from({length:24}, (_, index) => {
    const filter = new Float32Array(257);
    for (let bin = bins[index]; bin < bins[index + 1]; bin++) filter[bin] = (bin - bins[index]) / Math.max(1, bins[index + 1] - bins[index]);
    for (let bin = bins[index + 1]; bin < bins[index + 2]; bin++) filter[bin] = (bins[index + 2] - bin) / Math.max(1, bins[index + 2] - bins[index + 1]);
    return filter;
  });
}

const pronunciationFilters = pronunciationMelFilters();

function pronunciationSpectrum(frame) {
  const real = new Float32Array(512);
  const imaginary = new Float32Array(512);
  for (let index = 0; index < 512; index++) {
    const previous = index ? frame[index - 1] : 0;
    real[index] = (frame[index] - 0.97 * previous) * (0.54 - 0.46 * Math.cos(2 * Math.PI * index / 511));
  }
  for (let index = 1, bit = 0; index < 512; index++) {
    let mask = 256;
    while (bit & mask) { bit ^= mask; mask >>= 1; }
    bit ^= mask;
    if (index < bit) {
      [real[index], real[bit]] = [real[bit], real[index]];
    }
  }
  for (let size = 2; size <= 512; size *= 2) {
    const half = size / 2;
    for (let start = 0; start < 512; start += size) {
      for (let index = 0; index < half; index++) {
        const angle = -2 * Math.PI * index / size;
        const cosine = Math.cos(angle);
        const sine = Math.sin(angle);
        const right = start + index + half;
        const left = start + index;
        const tr = cosine * real[right] - sine * imaginary[right];
        const ti = sine * real[right] + cosine * imaginary[right];
        real[right] = real[left] - tr;
        imaginary[right] = imaginary[left] - ti;
        real[left] += tr;
        imaginary[left] += ti;
      }
    }
  }
  return Float32Array.from({length:257}, (_, index) => real[index] ** 2 + imaginary[index] ** 2);
}

function pronunciationFeatures(audio) {
  const vectors = [];
  for (let start = 0; start + 512 <= audio.length; start += 160) {
    const spectrum = pronunciationSpectrum(audio.subarray(start, start + 512));
    const vector = pronunciationFilters.map(filter => {
      let power = 0;
      for (let bin = 0; bin < 257; bin++) power += spectrum[bin] * filter[bin];
      return Math.log(1e-7 + power);
    });
    const mean = vector.reduce((sum, value) => sum + value, 0) / vector.length;
    let norm = 0;
    for (let index = 0; index < vector.length; index++) {
      vector[index] -= mean;
      norm += vector[index] ** 2;
    }
    norm = Math.sqrt(norm) || 1;
    vectors.push(Float32Array.from(vector, value => value / norm));
  }
  return vectors;
}

function pronunciationDtw(first, second) {
  const width = second.length + 1;
  let previous = new Float32Array(width).fill(Infinity);
  let current = new Float32Array(width);
  let previousSteps = new Uint16Array(width);
  let currentSteps = new Uint16Array(width);
  previous[0] = 0;
  const band = Math.max(24, Math.abs(first.length - second.length) + Math.ceil(Math.max(first.length, second.length) * 0.3));
  for (let row = 1; row <= first.length; row++) {
    current.fill(Infinity);
    currentSteps.fill(0);
    const center = Math.round(row * second.length / first.length);
    for (let col = Math.max(1, center - band); col <= Math.min(second.length, center + band); col++) {
      let cosine = 0;
      for (let index = 0; index < 24; index++) cosine += first[row - 1][index] * second[col - 1][index];
      const cost = Math.max(0, 1 - cosine);
      let best = previous[col - 1];
      let steps = previousSteps[col - 1];
      if (previous[col] < best) { best = previous[col]; steps = previousSteps[col]; }
      if (current[col - 1] < best) { best = current[col - 1]; steps = currentSteps[col - 1]; }
      current[col] = best + cost;
      currentSteps[col] = steps + 1;
    }
    [previous, current] = [current, previous];
    [previousSteps, currentSteps] = [currentSteps, previousSteps];
  }
  return previous[second.length] / Math.max(1, previousSteps[second.length]);
}

function comparePronunciationAudio(referenceBuffer, recordedBuffer, maxSeconds = 8) {
  const maximumSamples = maxSeconds * 16000;
  const reference = pronunciationTrim(pronunciationMono16k(referenceBuffer), 2400, maximumSamples);
  const recorded = pronunciationTrim(pronunciationMono16k(recordedBuffer), 3200, maximumSamples);
  const referenceFeatures = pronunciationFeatures(reference);
  const recordedFeatures = pronunciationFeatures(recorded);
  const distance = pronunciationDtw(referenceFeatures, recordedFeatures);
  if (!Number.isFinite(distance)) throw new Error('录音分析失败，请重试。');
  const durationRatio = recorded.length / reference.length;
  const pacePenalty = 0.1 * Math.abs(Math.log(durationRatio));
  const score = Math.max(0, Math.min(100, Math.round(100 * Math.exp(-3.2 * distance - pacePenalty))));
  return {score, durationRatio};
}
