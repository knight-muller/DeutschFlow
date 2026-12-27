let studyMode = 'listen';
let studyIndex = 0;
let studyPlaying = false;
let studyAudio = null;
let studyFeedback = '';
let studyReveal = false;
let studyRun = 0;

function openStudyTool(mode, wordList = state.view === 'tools' && state.vorkurs.wordList) {
  if (studyMode !== mode || state.vorkurs.wordList !== wordList) {
    stopStudyPlayer();
    if (state.vorkurs.wordList !== wordList) studyIndex = 0;
    state.vorkurs.wordList = wordList;
    studyMode = mode;
    studyFeedback = '';
    studyReveal = false;
  }
  setView('tools');
}

function studyWords() {
  if (state.vorkurs.wordList) return VORKURS_WORD_IDS.map(wordById);
  const learned = WORDS.filter(word => getProgress(word.id).seen > 0);
  return learned.length ? learned : WORDS;
}

function stopStudyPlayer() {
  studyPlaying = false;
  studyRun++;
  if (studyAudio) { studyAudio.pause(); studyAudio = null; }
  stopSpeech();
}

function studySpokenWord(word) {
  return word.article ? `${word.article} ${word.word}` : word.word;
}

function playStudyWord(advance = false) {
  const words = studyWords();
  if (!words.length) return;
  if (advance) studyIndex = (studyIndex + 1) % words.length;
  const word = words[studyIndex % words.length];
  const spoken = studySpokenWord(word);
  const file = window.OFFLINE_SPEECH?.[spoken];
  if (!file) {
    if (studyAudio) {
      studyAudio.pause();
      studyAudio.onended = null;
    }
    const run = studyRun;
    speak(spoken);
    updateStudyNow();
    if (studyPlaying) setTimeout(() => {
      if (studyPlaying && run === studyRun) {
        playStudyWord(true);
        renderStudyTools();
      }
    }, 2500);
    return;
  }
  const run = studyRun;
  const audio = studyAudio ||= new Audio();
  audio.src = audioAssetUrl(`audio/${file}`);
  audio.playbackRate = 0.85;
  audio.onended = () => {
    if (studyPlaying && run === studyRun) {
      studyIndex = (studyIndex + 1) % studyWords().length;
      renderStudyTools();
      playStudyWord();
    }
  };
  audio.play().catch(() => { studyPlaying = false; setStudyFeedback('播放失败，请重试。'); });
  updateStudyNow();
}

function updateStudyNow() {
  const word = studyWords()[studyIndex % studyWords().length];
  const title = document.getElementById('studyNow');
  if (title && word) title.textContent = `${studyIndex + 1} / ${studyWords().length} · ${studySpokenWord(word)}`;
  const play = document.getElementById('studyPlay');
  if (play) play.textContent = studyPlaying ? '暂停随身听' : '开始连续播放';
}

function setStudyFeedback(message) {
  studyFeedback = message;
  const element = document.getElementById('studyFeedback');
  if (element) element.textContent = message;
}

function normalizeStudyAnswer(value) {
  return value.normalize('NFC').trim().toLocaleLowerCase('de-DE').replace(/[.!?。！？]/g, '').replace(/\s+/g, ' ');
}

function checkStudyAnswer(word, value) {
  const answer = normalizeStudyAnswer(value);
  if (!answer) return setStudyFeedback('先输入你的答案。');
  const correct = [word.word, studySpokenWord(word)].some(target => normalizeStudyAnswer(target) === answer);
  studyReveal = true;
  setStudyFeedback(correct ? '✓ 正确！' : `再练一次：${studySpokenWord(word)} · ${word.zh}`);
  document.getElementById('studyAnswer')?.classList.toggle('wrong', !correct);
  document.getElementById('studyCorrect').textContent = `${studySpokenWord(word)} · ${word.phonetic} · ${word.zh}`;
  document.getElementById('studyCorrect').hidden = false;
}

function renderStudyTools() {
  pageTitle.textContent = studyMode === 'listen' ? '随身听' : '学习工具';
  const words = studyWords();
  studyIndex %= words.length;
  const word = words[studyIndex];
  const course = state.vorkurs.wordList;
  const source = course ? '预备课词表' : getProgress(word.id).seen ? '已学单词' : '词库预览';
  app.innerHTML = `
    ${course ? '<button class="grammar-back" id="backToVorkurs">‹ 德语预备课</button>' : studyMode === 'listen' ? footballEntryMarkup('openFootballFromListen') : ''}
    <section class="hero study-source">
      <div class="eyebrow">${course ? 'VORKURS · 德语预备课' : 'PRACTICE · 随时练习'}</div>
      <div class="study-source-row">
        <h2>${source} · ${words.length} 词</h2>
        <button class="secondary-btn" id="switchStudyWords">${course ? '切回日常词表' : '练预备课词表'}</button>
      </div>
    </section>
    <div class="study-tabs">
      ${[['listen','随身听'],['dictation','听写'],['spelling','拼写'],['notes','笔记']].map(([id,label]) => `<button data-study-mode="${id}" class="${studyMode === id ? 'active' : ''}">${label}</button>`).join('')}
    </div>
    <section class="study-panel">
      ${studyMode === 'listen' ? `<div class="eyebrow">AUDIO PLAYER</div><h2 id="studyNow">${studyIndex + 1} / ${words.length} · ${escapeHtml(studySpokenWord(word))}</h2>
        <p class="muted">按顺序播放当前词表，切到其他页面会暂停。</p>
        <div class="study-actions"><button class="primary-btn" id="studyPlay">${studyPlaying ? '暂停随身听' : '开始连续播放'}</button><button class="secondary-btn" id="studyNext">下一个</button></div>` : ''}
      ${studyMode === 'dictation' || studyMode === 'spelling' ? `<div class="eyebrow">${studyMode === 'dictation' ? 'HÖREN & SCHREIBEN' : 'BUCHSTABIEREN'}</div>
        <h2>${studyMode === 'dictation' ? '听音写词' : escapeHtml(word.zh)}</h2>
        <p class="muted">${studyMode === 'dictation' ? '先听发音，写出德语单词。' : '根据中文释义写出德语单词。'} 接受带冠词或不带冠词的答案。</p>
        ${studyMode === 'dictation' ? '<button class="secondary-btn" id="studyHear">▶ 播放单词</button>' : ''}
        <input id="studyAnswer" class="search-box" lang="de" autocomplete="off" placeholder="输入德语单词" />
        <div class="study-actions"><button class="primary-btn" id="studyCheck">检查答案</button><button class="secondary-btn" id="studyNext">换一个</button></div>
        <p id="studyCorrect" class="study-correct" ${studyReveal ? '' : 'hidden'}>${studyReveal ? `${escapeHtml(studySpokenWord(word))} · ${escapeHtml(word.phonetic)} · ${escapeHtml(word.zh)}` : ''}</p>` : ''}
      ${studyMode === 'notes' ? `<div class="eyebrow">MEINE NOTIZEN</div><h2>${escapeHtml(studySpokenWord(word))}</h2>
        <p class="muted">${escapeHtml(word.phonetic)} · ${escapeHtml(word.zh)}<br>${escapeHtml(word.example)}</p>
        <textarea id="studyNote" maxlength="500" placeholder="记下搭配、用法或易错点…">${escapeHtml(state.notes[word.id] || '')}</textarea>
        <div class="study-actions"><button class="secondary-btn" id="studyPrev">上一个</button><button class="secondary-btn" id="studyNext">下一个</button></div>` : ''}
      <p id="studyFeedback" class="study-feedback" role="status">${escapeHtml(studyFeedback)}</p>
    </section>
    <section class="setting-card top-gap"><strong>导出${course ? '预备课' : '学习'}词表</strong><p class="muted">包含当前词表的单词、音标、中文释义及笔记。Android 会打开系统打印界面，选择“另存为 PDF”。</p>
      <button class="secondary-btn full" id="studyExport">导出 PDF</button></section>`;
  document.getElementById('switchStudyWords').onclick = () => openStudyTool(studyMode, !course);
  document.getElementById('backToVorkurs')?.addEventListener('click', () => openVorkurs());
  document.querySelectorAll('[data-study-mode]').forEach(button => button.onclick = () => {
    stopStudyPlayer();
    studyMode = button.dataset.studyMode;
    studyFeedback = '';
    studyReveal = false;
    renderStudyTools();
  });
  document.getElementById('openFootballFromListen')?.addEventListener('click', () => openFootball('tools'));
  document.getElementById('studyPlay')?.addEventListener('click', () => {
    if (studyPlaying) { stopStudyPlayer(); updateStudyNow(); }
    else { studyPlaying = true; studyRun++; playStudyWord(); updateStudyNow(); }
  });
  document.getElementById('studyNext')?.addEventListener('click', () => {
    if (studyAudio) studyAudio.pause();
    studyIndex = (studyIndex + 1) % words.length;
    studyFeedback = '';
    studyReveal = false;
    renderStudyTools();
    if (studyPlaying) playStudyWord();
  });
  document.getElementById('studyPrev')?.addEventListener('click', () => {
    studyIndex = (studyIndex - 1 + words.length) % words.length;
    renderStudyTools();
  });
  document.getElementById('studyHear')?.addEventListener('click', () => speak(studySpokenWord(word)));
  document.getElementById('studyCheck')?.addEventListener('click', () => checkStudyAnswer(word, document.getElementById('studyAnswer').value));
  document.getElementById('studyAnswer')?.addEventListener('keydown', event => {
    if (event.key === 'Enter') { event.preventDefault(); checkStudyAnswer(word, event.target.value); }
  });
  document.getElementById('studyNote')?.addEventListener('input', event => { state.notes[word.id] = event.target.value; saveState(); setStudyFeedback('笔记已保存到本机。'); });
  document.getElementById('studyExport').onclick = exportStudyPdf;
}

function studyPdfHtml() {
  const words = studyWords();
  const rows = words.map((word, index) => `<tr><td>${index + 1}</td><td>${escapeHtml(studySpokenWord(word))}<small>${escapeHtml(word.phonetic)}</small></td><td>${escapeHtml(word.zh)}</td><td>${escapeHtml(state.notes[word.id] || '')}</td></tr>`).join('');
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>DeutschFlow 学习词表</title><style>
    @page{size:A4;margin:16mm}body{font-family:sans-serif;color:#18232b;font-size:11px}h1{font-size:21px;margin:0 0 6px}p{color:#687782;margin:0 0 17px}table{width:100%;border-collapse:collapse}th,td{text-align:left;vertical-align:top;padding:7px 5px;border-bottom:1px solid #d8dfe1;word-break:break-word}th{background:#edf3f2}td small{display:block;color:#617581}tr{break-inside:avoid}td:nth-child(1){width:6%}td:nth-child(2){width:28%}td:nth-child(3){width:22%}
    </style></head><body><h1>DeutschFlow · ${state.vorkurs.wordList ? 'Vorkurs 预备课词表' : '我的学习词表'}</h1><p>${words.length} 个单词 · ${new Date().toLocaleDateString('zh-CN')}</p><table><thead><tr><th>#</th><th>德语 / 音标</th><th>中文</th><th>笔记</th></tr></thead><tbody>${rows}</tbody></table></body></html>`;
}

function exportStudyPdf() {
  const html = studyPdfHtml();
  if (window.AndroidExport?.exportPdf) {
    window.AndroidExport.exportPdf(html);
    return;
  }
  const frame = document.createElement('iframe');
  frame.style.display = 'none';
  frame.onload = () => { frame.contentWindow.print(); setTimeout(() => frame.remove(), 60000); };
  document.body.appendChild(frame);
  frame.srcdoc = html;
}
