const DEFAULT_STUDY_PLAN = {newWords: 5, minutes: 15};
const NEW_WORD_GOALS = [3, 5, 10, 15];
const MINUTE_GOALS = [5, 10, 15, 20];
const NEW_WORD_BATCH = 5;
const REVIEW_BATCH = 10;
const FORGOT_DELAY = 10 * 60 * 1000;
const VOCABULARY_IDLE_MS = 90 * 1000;
const WORD_ROUND_TITLES = {
  learn: '学习新词',
  review: '到期复习',
  focus: '错词加练',
  yesterday: '昨日复习'
};
let vocabularyClock = null;

function normalizeStudyPlan(plan) {
  return {
    newWords: NEW_WORD_GOALS.includes(plan?.newWords) ? plan.newWords : DEFAULT_STUDY_PLAN.newWords,
    minutes: MINUTE_GOALS.includes(plan?.minutes) ? plan.minutes : DEFAULT_STUDY_PLAN.minutes
  };
}

function normalizeWordRounds(rounds) {
  const restored = {};
  const key = dateKey(new Date());
  for (const mode of Object.keys(WORD_ROUND_TITLES)) {
    const round = rounds?.[mode];
    if (round?.date !== key || !Array.isArray(round.ids) || !Array.isArray(round.queue)) continue;
    const ids = [...new Set(round.ids.filter(wordById))];
    const queue = [...new Set(round.queue.filter(id => ids.includes(id)))];
    if (!queue.length) continue;
    const keepIds = list => Array.isArray(list) ? [...new Set(list.filter(id => ids.includes(id)))] : [];
    restored[mode] = {
      date: key, ids, queue,
      reverseIds: keepIds(round.reverseIds),
      missedIds: keepIds(round.missedIds),
      laterIds: keepIds(round.laterIds),
      extraPractice: mode === 'yesterday' && round.extraPractice === true,
      preview: mode === 'learn' && round.preview === true,
      reveal: round.reveal?.id === queue[0] ? round.reveal : null
    };
  }
  return restored;
}

function wordRound(mode = state.activeWordMode) {
  const round = state.wordRounds[mode];
  return round?.date === dateKey(new Date()) ? round : null;
}

function hasWordRound(mode) {
  return Boolean(wordRound(mode)?.queue.length);
}

function openVocabularyHome() {
  if (state.view === 'learn' && state.learnSection === 'pronunciation') stopPronunciationRecording(true);
  stopSituationAudio();
  stopSituationSpeech();
  stopSpeech();
  state.learnSection = 'words';
  setView('learn');
}

function reviewMistakes() {
  const needsPractice = id => state.wordPractice[id]?.correct === false;
  return WORDS.filter(word => needsPractice(word.id) || getProgress(word.id).lapses > 0).sort((left, right) => {
    const first = getProgress(left.id);
    const second = getProgress(right.id);
    return Number(needsPractice(right.id)) - Number(needsPractice(left.id))
      || (first.extraPracticedAt || 0) - (second.extraPracticedAt || 0)
      || Number(second.lastRating === 'again') - Number(first.lastRating === 'again')
      || second.lapses - first.lapses
      || second.updatedAt - first.updatedAt;
  });
}

function renderVocabularyHome() {
  pageTitle.textContent = '词汇与复习';
  const record = todayRecord();
  const due = dueWords();
  const mistakes = reviewMistakes();
  const newLeft = record.scheduledWordIds.filter(id => !record.newWordIds.includes(id));
  const minutes = Math.floor(record.vocabularySeconds / 60);
  const goal = state.studyPlan.minutes;
  const reviewActive = hasWordRound('review');
  const learnActive = hasWordRound('learn');
  const focusActive = hasWordRound('focus');
  const learned = learnedCount();
  const allLearned = !learnActive && !record.scheduledWordIds.length && learned === WORDS.length;
  app.innerHTML = `
    <div class="vocabulary-home">
      <button type="button" class="vocabulary-back" id="backFromVocabularyHome">‹ 学习</button>
      ${bookEntry()}
      <section class="study-minute-card" aria-label="今日背词时长">
        <span class="study-label">今日背词时长</span>
        <div class="study-minute-main">
          <div class="study-minute-number"><strong>${minutes}</strong><span> / ${goal} 分钟</span></div>
          <button class="study-link" id="openDailyPractice">今日练习 <span aria-hidden="true">›</span></button>
        </div>
        <progress aria-label="今日背词时长目标" max="${goal * 60}" value="${record.vocabularySeconds}"></progress>
        ${minutes >= goal ? '<p class="study-minute-done">✓ 今日时长目标已达成</p>' : ''}
      </section>

      <div class="vocabulary-queue-grid">
        <section class="vocabulary-queue review-queue">
          <h2>待复习</h2>
          <p>先练到期的旧词</p>
          <div class="queue-number"><strong>${due.length}</strong><span> 词到期</span></div>
          <p class="queue-detail">今日已复习 ${record.reviewedWordIds.length} 词</p>
          <button class="queue-action" id="startReview">${reviewActive ? '继续复习' : due.length ? '开始复习' : '查看列表'}<span aria-hidden="true">›</span></button>
        </section>
        <section class="vocabulary-queue learn-queue">
          <h2>每日新词</h2>
          <p>每批最多 ${NEW_WORD_BATCH} 个</p>
          <div class="queue-number"><strong>${allLearned ? learned : record.newWordIds.length}</strong><span> / ${allLearned ? WORDS.length : record.scheduledWordIds.length} 词</span></div>
          <p class="queue-detail">${allLearned ? '词库已学完' : learnActive ? '有一批可继续' : newLeft.length ? `还剩 ${newLeft.length} 词` : '今日计划已完成'}</p>
          <button class="queue-action" id="startLearn" ${newLeft.length || learnActive || allLearned ? '' : 'disabled'}>
            ${allLearned ? '查看词库' : learnActive ? '继续背词' : newLeft.length ? '开始背词' : '今日已完成'}<span aria-hidden="true">›</span>
          </button>
        </section>
      </div>

      <div class="vocabulary-shortcuts" aria-label="复习和错词">
        <button class="vocabulary-shortcut" id="openReviewList">
          <span class="vocabulary-shortcut-icon" aria-hidden="true">↻</span>
          <span><strong>复习列表</strong><small>查看到期和接下来要复习的词</small></span>
          <b aria-hidden="true">›</b>
        </button>
        <button class="vocabulary-shortcut" id="startMistakeReview">
          <span class="vocabulary-shortcut-icon" aria-hidden="true">↶</span>
          <span><strong>错词加练</strong><small>${focusActive ? '继续上次练习' : mistakes.length ? `${mistakes.length} 个曾忘记或拼错的词` : '没想起来的词会出现在这里'}</small></span>
          <b aria-hidden="true">›</b>
        </button>
      </div>

      <section class="vocabulary-section" aria-labelledby="practice-title">
        <div class="vocabulary-section-title"><h2 id="practice-title">练习模式</h2></div>
        <div class="vocabulary-practice-grid">
          <button id="openDictation"><strong>听写</strong><small>听德语，写单词</small></button>
          <button id="openSpelling"><strong>拼写</strong><small>看中文，写德语</small></button>
          <button id="openContextPractice" class="wide-practice"><strong>例句填空</strong><small>在句子里练用词和变形</small></button>
        </div>
      </section>

      <section class="vocabulary-section" aria-labelledby="courses-title">
        <div class="vocabulary-section-title"><h2 id="courses-title">词库与课程</h2></div>
        <div class="vocabulary-course-links">
          <button id="openVocabularyLibrary">词库 <span>已学 ${learned} / ${WORDS.length}</span></button>
          <button id="openPronunciation">字母音标 <span>跟读纠音</span></button>
          <button class="wide-practice" id="openScenes">场景会话 <span>双语课程</span></button>
        </div>
      </section>
      ${dailyPracticeMarkup(record)}
    </div>`;
  document.getElementById('backFromVocabularyHome').onclick = () => openSituationHome();
  document.getElementById('openDailyPractice').onclick = showDailyPractice;
  document.getElementById('startReview').onclick = due.length || reviewActive ? startReviewSession : () => setView('review');
  document.getElementById('startLearn').onclick = allLearned ? () => setView('library') : startLearnSession;
  document.getElementById('openReviewList').onclick = () => setView('review');
  document.getElementById('startMistakeReview').onclick = startMistakeReview;
  document.getElementById('openDictation').onclick = () => openStudyTool('dictation');
  document.getElementById('openBooks').onclick = () => openBooks(true);
  document.getElementById('openSpelling').onclick = () => openStudyTool('spelling');
  document.getElementById('openContextPractice').onclick = startContextPractice;
  document.getElementById('openVocabularyLibrary').onclick = () => setView('library');
  document.getElementById('openPronunciation').onclick = openPronunciation;
  document.getElementById('openScenes').onclick = openSceneCatalog;
  bindDailyPractice();
}

function showDailyPractice() {
  dailyPracticeOpen = true;
  const section = document.getElementById('dailyPractice');
  section.open = true;
  section.querySelector('summary').focus({preventScroll: true});
  section.scrollIntoView({block: 'start', behavior: 'smooth'});
}

function openStudyPlan() {
  const dialog = document.createElement('dialog');
  dialog.className = 'study-plan-dialog';
  dialog.id = 'studyPlanDialog';
  dialog.setAttribute('aria-labelledby', 'studyPlanTitle');
  dialog.innerHTML = `
    <form id="studyPlanForm">
      <h2 id="studyPlanTitle">调整学习计划</h2>
      <label>每日新词数
        <select name="newWords">${NEW_WORD_GOALS.map(count => `<option value="${count}" ${count === state.studyPlan.newWords ? 'selected' : ''}>${count} 个</option>`).join('')}</select>
      </label>
      <label>每日背词时长
        <select name="minutes">${MINUTE_GOALS.map(count => `<option value="${count}" ${count === state.studyPlan.minutes ? 'selected' : ''}>${count} 分钟</option>`).join('')}</select>
      </label>
      <p>调整目标后，今日已学的词和进行中的一批会保留。</p>
      <div class="word-round-actions">
        <button type="button" class="secondary-btn" id="cancelStudyPlan">取消</button>
        <button type="submit" class="primary-btn">保存计划</button>
      </div>
    </form>`;
  app.append(dialog);
  dialog.addEventListener('close', () => dialog.remove(), {once: true});
  dialog.querySelector('#cancelStudyPlan').onclick = () => dialog.close();
  dialog.querySelector('form').onsubmit = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const plan = normalizeStudyPlan({newWords: Number(data.get('newWords')), minutes: Number(data.get('minutes'))});
    const record = todayRecord();
    if (plan.newWords !== state.studyPlan.newWords) {
      const keep = new Set([...record.newWordIds, ...(wordRound('learn')?.ids || [])]);
      const available = [
        ...record.scheduledWordIds.filter(id => !getProgress(id).seen),
        ...unseenWords().map(word => word.id)
      ];
      for (const id of available) {
        if (keep.size >= plan.newWords) break;
        keep.add(id);
      }
      record.scheduledWordIds = [...keep];
      if (keep.size > plan.newWords) showToast('今日保留已开始的词，明天按新数量安排');
      else showToast('学习计划已保存');
    } else {
      showToast('学习计划已保存');
    }
    state.studyPlan = plan;
    saveState();
    dialog.close();
    render();
  };
  dialog.showModal();
}

function reviewTimeLabel(timestamp) {
  const due = new Date(timestamp);
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const time = due.toLocaleTimeString('zh-CN', {hour: '2-digit', minute: '2-digit', hour12: false});
  if (dateKey(due) === dateKey(now)) return `今天 ${time}`;
  if (dateKey(due) === dateKey(tomorrow)) return `明天 ${time}`;
  return `${due.getMonth() + 1} 月 ${due.getDate()} 日`;
}

function renderReviewHome() {
  pageTitle.textContent = '复习列表';
  const due = dueWords();
  const upcoming = WORDS.filter(word => {
    const progress = getProgress(word.id);
    return progress.seen > 0 && progress.due > Date.now();
  }).sort((left, right) => getProgress(left.id).due - getProgress(right.id).due);
  const reviewActive = hasWordRound('review');
  const reviewRows = (items, isDue) => items.map(word => `
    <details class="review-word">
      <summary><strong lang="de">${escapeHtml(studySpokenWord(word))}</strong>
        <span>${isDue ? '已到期' : reviewTimeLabel(getProgress(word.id).due)}</span></summary>
      <div>${escapeHtml(word.zh)} · ${escapeHtml(word.phonetic)}</div>
    </details>`).join('');
  app.innerHTML = `
    <div class="vocabulary-home">
      <button class="vocabulary-back" id="backFromReviews">‹ 学习</button>
      <section class="study-minute-card review-intro">
        <h2>${due.length ? `${due.length} 个词已到期` : '暂时没有到期词'}</h2>
        <p>${due.length ? `按到期时间复习，每批最多 ${REVIEW_BATCH} 个。` : upcoming.length ? `下一次复习在${reviewTimeLabel(getProgress(upcoming[0].id).due)}。` : '学完第一批新词后，这里就会显示复习安排。'}</p>
        ${due.length || reviewActive ? `<button class="primary-btn" id="startReview">${reviewActive ? '继续复习' : '开始复习'}</button>` : ''}
      </section>
      ${due.length ? `<section class="vocabulary-section"><div class="vocabulary-section-title"><h2>现在可复习</h2><span>${due.length} 词</span></div><div class="review-words">${reviewRows(due, true)}</div></section>` : ''}
      ${upcoming.length ? `<section class="vocabulary-section"><div class="vocabulary-section-title"><h2>接下来的复习</h2><span>${upcoming.length} 词</span></div><div class="review-words">${reviewRows(upcoming, false)}</div></section>` : ''}
    </div>`;
  document.getElementById('backFromReviews').onclick = openVocabularyHome;
  document.getElementById('startReview')?.addEventListener('click', startReviewSession);
}

function startLearnSession() {
  const record = todayRecord();
  startWordRound('learn', record.scheduledWordIds.filter(id => !record.newWordIds.includes(id)).slice(0, NEW_WORD_BATCH),
    '今日新词已完成');
}

function startReviewSession() {
  startWordRound('review', dueWords().slice(0, REVIEW_BATCH).map(word => word.id), '暂时没有到期词');
}

function startMistakeReview() {
  startWordRound('focus', reviewMistakes().slice(0, REVIEW_BATCH).map(word => word.id), '开始背词后，错过的词会在这里汇总');
}

function startYesterdayReview() {
  const record = todayRecord();
  if (!record.yesterdayWordId || record.yesterdayDone) return;
  startWordRound('yesterday', [record.yesterdayWordId]);
}

function startWordRound(mode, ids, emptyMessage) {
  if (!hasWordRound(mode)) {
    if (!ids.length) return showToast(emptyMessage);
    state.wordRounds[mode] = {
      date: dateKey(new Date()),
      ids,
      queue: [...ids],
      reverseIds: ids.filter((id, index) => {
        const lastDirection = getProgress(id).lastRecallReverse;
        return typeof lastDirection === 'boolean' ? !lastDirection : index % 2 === 1;
      }),
      missedIds: [],
      laterIds: [],
      preview: mode === 'learn',
      reveal: null
    };
  }
  state.activeWordMode = mode;
  setView('word-session');
}

function leaveWordRound() {
  const fromDailyPractice = state.activeWordMode === 'yesterday';
  openVocabularyHome();
  if (fromDailyPractice) showDailyPractice();
}

function renderWordRound() {
  const mode = state.activeWordMode;
  const round = wordRound(mode);
  if (!round?.queue.length) return leaveWordRound();
  startVocabularyClock(round.date);
  pageTitle.textContent = WORD_ROUND_TITLES[mode];
  if (round.preview) return renderWordPreview(round);
  const word = wordById(round.queue[0]);
  if (round.reveal?.type === 'cloze'
      || (!round.reveal && (mode === 'learn' || (mode === 'focus' && state.wordPractice[word.id]?.correct === false)))) {
    return renderRoundWordExercise(mode, round, word);
  }
  renderWordRecall(mode, round, word);
}

function renderRoundWordExercise(mode, round, word) {
  const repeat = round.missedIds.includes(word.id);
  const result = round.reveal;
  const done = round.ids.length - round.queue.length;
  const finish = round.queue.length === 1 && (result?.rating === 'good' || repeat);
  app.innerHTML = `
    <div class="vocabulary-home">
      <button class="vocabulary-back" id="pauseWordRound">‹ 稍后继续</button>
      <div class="word-round-progress"><span>${repeat ? '错词再练' : '例句填空'}</span><span>${done} / ${round.ids.length} 已完成</span></div>
      <progress class="word-round-progress-bar" max="${round.ids.length}" value="${done}" aria-label="本批完成进度"></progress>
      <article class="word-round-card">
        <div class="word-round-type">${escapeHtml(word.level)} · ${escapeHtml(partOfSpeechZh(word.pos))}</div>
        ${wordExerciseMarkup(word, result)}
        ${result ? `<button class="primary-btn full top-gap" id="commitNewWord">${finish ? '完成这批' : '继续'}</button>` : ''}
      </article>
    </div>`;
  document.getElementById('pauseWordRound').onclick = leaveWordRound;
  bindWordExercise(word, answer => {
    revealWord(round, answer);
    document.querySelector('.cloze-feedback')?.focus();
  });
  document.getElementById('commitNewWord')?.addEventListener('click', () => gradeWord(mode, round, word, result.rating));
}

function renderWordPreview(round) {
  app.innerHTML = `
    <div class="vocabulary-home">
      <button class="vocabulary-back" id="pauseWordRound">‹ 稍后继续</button>
      <section class="word-round-card">
        <h2>先认识这 ${round.ids.length} 个词</h2>
        <p class="word-round-hint">先看释义、听发音，再把这些词填进例句。</p>
        <div class="word-preview-list">${round.ids.map(id => {
          const word = wordById(id);
          const spoken = escapeHtml(studySpokenWord(word));
          return `<div class="word-preview-item">
            <div><strong lang="de">${spoken}</strong><span>${escapeHtml(word.zh)}</span>${coachButton(word)}${wordFormationMarkup(word)}</div>
            <button class="word-audio" data-speech="${spoken}" aria-label="听 ${spoken} 的发音">▶</button>
          </div>`;
        }).join('')}</div>
        <button class="primary-btn full" id="beginRecall">开始填空</button>
      </section>
    </div>`;
  document.getElementById('pauseWordRound').onclick = leaveWordRound;
  document.getElementById('beginRecall').onclick = () => {
    round.preview = false;
    stopSpeech();
    saveState();
    renderWordRound();
    window.scrollTo(0, 0);
  };
  bindSpeechButtons();
}

function wordRecallAnswer(word, reveal) {
  const spoken = studySpokenWord(word);
  const result = reveal.typed
    ? `<p class="word-answer-note ${reveal.rating === 'again' ? 'needs-practice' : ''}" role="status">${escapeHtml(reveal.message)} <span lang="de">${escapeHtml(reveal.typed)}</span></p>`
    : '';
  return `<div class="word-answer">
    ${result}
    <div class="word-answer-heading">
      <div><strong lang="de">${escapeHtml(spoken)}</strong><span>${escapeHtml(word.phonetic)}</span></div>
      <div class="word-audio-controls">
        <button class="word-audio" data-speech="${escapeHtml(spoken)}" aria-label="播放单词">▶</button>
        <button class="word-audio" data-speech="${escapeHtml(spoken)}" data-speech-rate="0.65" aria-label="慢速播放单词">慢速</button>
      </div>
    </div>
    <p>${escapeHtml(word.zh)}</p>${coachButton(word)}
    ${wordFormationMarkup(word)}
    <details class="word-example">
      <summary>查看例句</summary>
      <div lang="de">${escapeHtml(word.example)}</div>
      <div>${escapeHtml(word.exampleZh)}</div>
      ${speechControls(word.example)}
    </details>
  </div>`;
}

function renderWordRecall(mode, round, word) {
  const reverse = round.reverseIds.includes(word.id);
  const repeat = round.missedIds.includes(word.id);
  const recallLabel = reverse ? '看中文，说出德语' : '看德语，想出中文';
  const retryLabel = reverse ? '错词再练 · 想德语' : '错词再练 · 想中文';
  const heading = reverse ? word.zh : studySpokenWord(word);
  const reveal = round.reveal;
  const done = round.ids.length - round.queue.length;
  app.innerHTML = `
    <div class="vocabulary-home">
      <button class="vocabulary-back" id="pauseWordRound">‹ 稍后继续</button>
      <div class="word-round-progress"><span>${repeat ? retryLabel : recallLabel}</span><span>${done} / ${round.ids.length} 已完成</span></div>
      <progress class="word-round-progress-bar" max="${round.ids.length}" value="${done}" aria-label="本批完成进度"></progress>
      <article class="word-round-card recall-card">
        <div class="word-round-type">${escapeHtml(word.level)} · ${escapeHtml(partOfSpeechZh(word.pos))}</div>
        <h2 class="word-cue" lang="${reverse ? 'zh-CN' : 'de'}">${escapeHtml(heading)}</h2>
        ${reveal ? wordRecallAnswer(word, reveal) : `
          <p class="word-round-hint">${reverse && word.article ? '试着连冠词一起说，然后核对。' : '在心里想或直接说出来，然后核对。'}</p>
          <button class="primary-btn full" id="revealBtn">核对答案</button>
          ${reverse ? `<details class="word-spelling">
            <summary>也可以输入德语</summary>
            <form id="wordSpellingForm">
              <input type="text" id="wordSpellingInput" lang="de" maxlength="100" autocapitalize="none" autocomplete="off" autocorrect="off" spellcheck="false" required
                placeholder="${word.article ? '写出冠词和单词' : '写出单词'}" aria-label="输入德语答案">
              <button class="secondary-btn" type="submit">检查</button>
            </form>
          </details>` : ''}
        `}
        ${reveal?.rating ? `<button class="primary-btn full top-gap" id="nextRatedWord">${done + 1 === round.ids.length && (reveal.rating !== 'again' || repeat) ? '完成这批' : '继续'}</button>` :
          reveal ? `<div class="word-grade" aria-label="回忆结果">
            <button class="word-grade-again" data-word-rating="again">没想起来</button>
            <button class="word-grade-good" data-word-rating="good">想起来了</button>
            <button class="word-grade-easy" data-word-rating="easy">很熟</button>
          </div>` : ''}
      </article>
    </div>`;
  document.getElementById('pauseWordRound').onclick = leaveWordRound;
  document.getElementById('revealBtn')?.addEventListener('click', () => revealWord(round, {id: word.id}));
  document.getElementById('wordSpellingForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const input = document.getElementById('wordSpellingInput');
    const typed = input.value.normalize('NFC').trim().replace(/\s+/g, ' ');
    if (!typed) return input.focus();
    const expected = studySpokenWord(word).normalize('NFC');
    const lower = value => value.toLocaleLowerCase('de-DE');
    const correct = word.article ? typed === expected : lower(typed) === lower(expected);
    let message = '正确，你写的是';
    if (!correct) {
      if (word.article && lower(typed) === lower(word.word)) message = '还差冠词，你写的是';
      else if (word.article && lower(typed) === lower(expected)) message = '注意大小写，你写的是';
      else if (word.article && lower(typed.replace(/^(der|die|das) /i, '')) === lower(word.word)) {
        message = '注意冠词，你写的是';
      } else message = '再核对一下拼写，你写的是';
    }
    revealWord(round, {id: word.id, typed, rating: correct ? 'good' : 'again', message});
  });
  document.getElementById('nextRatedWord')?.addEventListener('click', () => gradeWord(mode, round, word, reveal.rating));
  document.querySelectorAll('[data-word-rating]').forEach(button => {
    button.onclick = () => gradeWord(mode, round, word, button.dataset.wordRating);
  });
  bindSpeechButtons();
}

function revealWord(round, reveal) {
  if (wordRound() !== round) return leaveWordRound();
  round.reveal = reveal;
  saveState();
  renderWordRound();
}

function nextWordReview(rating, progress, repeated) {
  if (rating === 'again') return {interval: 0, delay: FORGOT_DELAY};
  let interval = 1;
  if (!repeated && rating === 'easy') {
    interval = progress.seen > 0 ? Math.min(60, Math.max(3, Math.round((progress.interval || 1) * 2.5))) : 3;
  } else if (!repeated && progress.interval > 0) {
    interval = Math.min(30, progress.interval * 2);
  }
  return {interval, delay: interval * DAY};
}

function gradeWord(mode, round, word, rating) {
  if (wordRound(mode) !== round) return leaveWordRound();
  if (word.id !== round.queue[0] || !round.reveal) return;
  stopSpeech();
  const repeated = round.missedIds.includes(word.id);
  const record = todayRecord();
  const progress = getProgress(word.id);
  const now = Date.now();
  const earlyYesterday = mode === 'yesterday' && !repeated && progress.due > now;
  const extraPractice = round.extraPractice || earlyYesterday;
  if (earlyYesterday) round.extraPractice = true;
  if (mode !== 'focus' && !extraPractice) {
    const {interval, delay} = nextWordReview(rating, progress, repeated);
    state.progress[word.id] = {
      ...progress,
      seen: Number(progress.seen || 0) + (repeated ? 0 : 1),
      interval,
      due: now + delay,
      lapses: Number(progress.lapses || 0) + (rating === 'again' && !repeated ? 1 : 0),
      lastRecallReverse: round.reverseIds.includes(word.id),
      lastRating: rating, updatedAt: now,
      firstSeenDate: progress.firstSeenDate || round.date
    };
    if (mode === 'learn' && !record.newWordIds.includes(word.id)) record.newWordIds.push(word.id);
  }
  if ((mode === 'review' || mode === 'yesterday') && !record.reviewedWordIds.includes(word.id)) {
    record.reviewedWordIds.push(word.id);
  }
  if (mode === 'focus' && progress.seen > 0 && (repeated || rating !== 'again')) {
    progress.extraPracticedAt = now;
  }
  if (extraPractice && rating === 'again' && !repeated) {
    progress.lapses = Number(progress.lapses || 0) + 1;
  }
  round.queue.shift();
  if (rating === 'again') {
    if (repeated) round.laterIds.push(word.id);
    else {
      round.missedIds.push(word.id);
      round.queue.push(word.id);
      showToast('稍后再练一次');
    }
  }
  round.reveal = null;
  markStudiedToday();
  if (!round.queue.length) {
    if (mode === 'yesterday') record.yesterdayDone = true;
    finishWordRound(mode, round);
  } else {
    saveState();
    renderWordRound();
    window.scrollTo(0, 0);
  }
}

function finishWordRound(mode, round) {
  stopVocabularyClock();
  delete state.wordRounds[mode];
  saveState();
  pageTitle.textContent = '本批完成';
  const firstTry = round.ids.length - round.missedIds.length;
  const later = round.laterIds.length;
  const record = todayRecord();
  const nextNew = mode === 'learn' && record.scheduledWordIds.some(id => !record.newWordIds.includes(id));
  const nextReview = mode === 'review' && dueWords().length > 0;
  const laterCopy = mode === 'focus' || round.extraPractice
    ? `${later} 个词可以下次再练。` : `${later} 个还不熟的词约 10 分钟后再复习。`;
  app.innerHTML = `
    <div class="vocabulary-home">
      <section class="word-round-card word-round-summary">
        <h2>${mode === 'yesterday' ? '昨日复习完成' : '这一批练完了'}</h2>
        <div class="round-result"><strong>${firstTry} / ${round.ids.length}</strong><span>首轮就想起来的词</span></div>
        ${round.missedIds.length ? `<p>${round.missedIds.length - later} 个错词在重练后想起来了。 ${later ? laterCopy : ''}</p>` : ''}
        ${nextNew || nextReview ? `<button class="primary-btn full" id="nextWordBatch">${nextNew ? '背下一批新词' : '复习下一批'}</button>` : ''}
        <button class="secondary-btn full" id="wordRouteHome">查看今日进度</button>
        <button class="secondary-btn full" id="finishWordBack" >${mode === 'yesterday' ? '回到今日练习' : '返回学习'}</button>
      </section>
    </div>`;
  document.getElementById('wordRouteHome').onclick = () => openSituationHome();
  document.getElementById('finishWordBack').onclick = leaveWordRound;
  document.getElementById('nextWordBatch')?.addEventListener('click', nextNew ? startLearnSession : startReviewSession);
  window.scrollTo(0, 0);
}

function saveVocabularyTime() {
  if (!vocabularyClock) return;
  const now = performance.now();
  const activeUntil = Math.min(now, vocabularyClock.lastInteraction + VOCABULARY_IDLE_MS);
  const seconds = (activeUntil - vocabularyClock.lastTick) / 1000;
  vocabularyClock.lastTick = now;
  const record = state.dailyRecords[vocabularyClock.date];
  if (record && seconds > 0) {
    record.vocabularySeconds += seconds;
    saveState();
  }
}

function startVocabularyClock(date) {
  if (document.hidden || vocabularyClock) return;
  const now = performance.now();
  vocabularyClock = {
    date,
    lastTick: now,
    lastInteraction: now,
    timer: setInterval(saveVocabularyTime, 5000)
  };
}

function trackVocabularyInteraction() {
  if (!vocabularyClock) return;
  const now = performance.now();
  if (now - vocabularyClock.lastInteraction > VOCABULARY_IDLE_MS) {
    saveVocabularyTime();
    vocabularyClock.lastTick = now;
  }
  vocabularyClock.lastInteraction = now;
}

function stopVocabularyClock() {
  if (!vocabularyClock) return;
  clearInterval(vocabularyClock.timer);
  saveVocabularyTime();
  vocabularyClock = null;
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) return stopVocabularyClock();
  if (state.view === 'word-practice' && document.getElementById('contextExercise')) {
    startVocabularyClock(dateKey(new Date()));
    return;
  }
  if (state.view !== 'word-session') return;
  const round = wordRound();
  if (round) startVocabularyClock(round.date);
  else if (document.getElementById('pauseWordRound')) leaveWordRound();
});
window.addEventListener('pagehide', stopVocabularyClock);
document.addEventListener('pointerdown', trackVocabularyInteraction);
document.addEventListener('keydown', trackVocabularyInteraction);
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  if (state.view === 'word-practice' && document.getElementById('contextExercise')) startVocabularyClock(dateKey(new Date()));
  const round = wordRound();
  if (state.view === 'word-session' && round) startVocabularyClock(round.date);
});

window.addEventListener('keydown', event => {
  if (state.view !== 'word-session' || event.repeat || event.altKey || event.ctrlKey || event.metaKey
      || event.target.closest?.('button, input, textarea, summary, [contenteditable]')) return;
  const rating = {1:'again', 2:'good', 3:'easy'}[event.key];
  const button = event.code === 'Space' ? document.getElementById('revealBtn')
    : rating && document.querySelector(`[data-word-rating="${rating}"]`);
  if (button) {
    event.preventDefault();
    button.click();
  }
});
