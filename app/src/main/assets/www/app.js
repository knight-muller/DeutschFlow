const STORAGE_KEY = 'deutschflow.v2';
const LEGACY_STORAGE_KEY = 'deutschflow.v1';
const DAY = 24 * 60 * 60 * 1000;
const DAILY_EXERCISES = 2;
const WORDS_BY_ID = new Map(WORDS.map(word => [word.id, word]));
let activeSpeechAudio = null;

function audioAssetUrl(path) {
  return window.DEUTSCHFLOW_AUDIO?.[path] ?? path;
}

function freshDefaultState() {
  return {
    view: 'learn',
    dark: true,
    studyPlan: {...DEFAULT_STUDY_PLAN},
    wordRounds: {},
    activeWordMode: null,
    wordPractice: {},
    progress: {},
    sceneProgress: {},
    sceneDrafts: {},
    vorkurs: normalizeVorkurs(),
    roleplaySessions: {},
    roleplaySceneId: null,
    roleplayLevel: '全部',
    roleplayAutoSpeak: true,
    roleplayGuidedRecording: true,
    football: normalizeFootballPreferences(),
    learnSection: 'path',
    sceneLevel: 'A1',
    sceneUnitId: null,
    libraryLevel: '全部',
    libraryScope: '全部词库',
    hideMeanings: false,
    notes: {},
    grammarProgress: {},
    grammarLevel: '全部',
    grammarUnitId: null,
    dailyRecords: {},
    streak: 0,
    lastStudyDate: null
  };
}

function loadState() {
  let saved = null;
  let migratedFromLegacy = false;
  try {
    const current = localStorage.getItem(STORAGE_KEY);
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    migratedFromLegacy = !current && Boolean(legacy);
    saved = JSON.parse(current || legacy || 'null');
  } catch (_) {
    saved = null;
  }
  return normalizeLearningState(saved, migratedFromLegacy);
}

function normalizeLearningState(saved, migratedFromLegacy = false) {
  const merged = {...freshDefaultState(), ...(saved || {})};
  merged.progress = merged.progress && typeof merged.progress === 'object' ? merged.progress : {};
  merged.wordPractice = merged.wordPractice && typeof merged.wordPractice === 'object' && !Array.isArray(merged.wordPractice)
    ? merged.wordPractice : {};
  merged.sceneProgress = merged.sceneProgress && typeof merged.sceneProgress === 'object'
    ? merged.sceneProgress
    : {};
  merged.sceneDrafts = normalizeSituationDrafts(merged.sceneDrafts);
  merged.vorkurs = normalizeVorkurs(merged.vorkurs);
  if (merged.view !== 'tools') merged.vorkurs.wordList = false;
  merged.roleplaySessions = merged.roleplaySessions && typeof merged.roleplaySessions === 'object'
    ? merged.roleplaySessions
    : {};
  merged.roleplaySceneId = typeof merged.roleplaySceneId === 'string' ? merged.roleplaySceneId : null;
  merged.roleplayLevel = ['全部', 'A1', 'A2', 'B1', 'B2', 'C1'].includes(merged.roleplayLevel)
    ? merged.roleplayLevel : '全部';
  merged.roleplayAutoSpeak = merged.roleplayAutoSpeak !== false;
  merged.roleplayGuidedRecording = merged.roleplayGuidedRecording !== false;
  merged.football = normalizeFootballPreferences(merged.football);
  merged.learnSection = ['path', 'words', 'scenes', 'pronunciation', 'vorkurs', 'books'].includes(merged.learnSection) ? merged.learnSection : 'path';
  merged.publicBooks = restoreBooks(merged.publicBooks);
  merged.sceneLevel = SITUATION_LEVELS.includes(merged.sceneLevel) ? merged.sceneLevel : 'A1';
  merged.sceneUnitId = typeof merged.sceneUnitId === 'string' ? merged.sceneUnitId : null;
  merged.libraryLevel = ['全部', 'A1', 'A2', 'B1', 'B2', 'C1'].includes(merged.libraryLevel) ? merged.libraryLevel : '全部';
  merged.libraryScope = ['全部词库', '今日已学', '全部已学'].includes(merged.libraryScope) ? merged.libraryScope : '全部词库';
  merged.hideMeanings = merged.hideMeanings === true;
  merged.notes = merged.notes && typeof merged.notes === 'object' ? merged.notes : {};
  merged.grammarProgress = merged.grammarProgress && typeof merged.grammarProgress === 'object'
    ? merged.grammarProgress
    : {};
  merged.grammarLevel = ['全部', 'A1', 'A2', 'B1', 'B2', 'C1/C2'].includes(merged.grammarLevel)
    ? merged.grammarLevel
    : '全部';
  merged.grammarUnitId = typeof merged.grammarUnitId === 'string' ? merged.grammarUnitId : null;
  merged.dailyRecords = merged.dailyRecords && typeof merged.dailyRecords === 'object'
    ? merged.dailyRecords
    : {};
  merged.studyPlan = normalizeStudyPlan(merged.studyPlan);
  merged.wordRounds = normalizeWordRounds(merged.wordRounds);
  if (!Object.keys(merged.wordRounds).includes(merged.activeWordMode)) merged.activeWordMode = null;
  if (merged.view === 'word-practice' && merged.learnSection === 'vorkurs') {
    merged.view = 'learn';
  } else if (merged.view === 'today' || merged.view === 'word-practice' || (merged.view === 'learn' && !saved?.sceneLevel && merged.learnSection === 'words')) {
    merged.view = 'learn';
    merged.learnSection = 'path';
  }
  if (merged.view === 'word-session' && !merged.wordRounds[merged.activeWordMode]) merged.view = 'learn';
  // Grades from older versions already live in progress and dailyRecords.
  delete merged.session;
  delete merged.sessionIndex;
  delete merged.revealed;
  delete merged.mode;
  if (migratedFromLegacy) {
    merged.view = 'learn';
    merged.learnSection = 'path';
  }
  return merged;
}

let state = loadState();
let exerciseDrafts = {};
let dailyPracticeOpen = false;
let grammarSearch = '';
let libraryQuery = '';
const expandedLibraryWords = new Set();
let browserSpeechRecognition = null;
let roleplayListening = false;
let roleplayRecording = false;
let roleplayRecordPending = false;
let roleplayRecordingTarget = null;
let roleplayRecordStatus = '';
let roleplayEvaluating = false;
let roleplayEvaluationToken = 0;
let roleplayRecordStartedAt = 0;
let roleplayCurrentLevel = 0;
let roleplayRecordTimer = null;
let browserRoleplayRecorder = null;
let browserRoleplayRequest = 0;
const browserRecordingUrls = new Map();

const app = document.getElementById('app');
const pageTitle = document.getElementById('pageTitle');
const toastEl = document.getElementById('toast');

function saveState() {
  state.streak = calculateStreak();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateFromKey(key) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

function previousDateKey(key) {
  const date = dateFromKey(key);
  date.setDate(date.getDate() - 1);
  return dateKey(date);
}

function dayOrdinal(key) {
  const [year, month, day] = key.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / DAY);
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>'"]/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  })[char]);
}

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastEl.classList.remove('show'), 1800);
}

function pct(value, total) {
  return total ? Math.min(100, Math.round(value / total * 100)) : 100;
}

function getProgress(id) {
  return state.progress[id] || {seen: 0, due: 0, interval: 0, lapses: 0};
}

function learnedCount() {
  return Object.values(state.progress).filter(progress => progress.seen > 0).length;
}

function unseenWords() {
  return WORDS.filter(word => getProgress(word.id).seen === 0);
}

function dueWords() {
  const now = Date.now();
  return WORDS.filter(word => {
    const progress = getProgress(word.id);
    return progress.seen > 0 && progress.due <= now;
  }).sort((left, right) => getProgress(left.id).due - getProgress(right.id).due);
}

function wordById(id) {
  return WORDS_BY_ID.get(id);
}

function patternById(id) {
  return PATTERNS.find(pattern => pattern.id === id);
}

function exerciseById(id) {
  return EXERCISES.find(exercise => exercise.id === id);
}

function sceneById(id) {
  return SCENES.find(scene => scene.id === id);
}

function roleplayById(id) {
  return ROLEPLAY_SCENES.find(scene => scene.id === id);
}

function completedSceneCount() {
  return SCENES.filter(scene => state.sceneProgress[scene.id]?.completedAt).length;
}

function completedRoleplayCount() {
  return ROLEPLAY_SCENES.filter(scene => state.roleplaySessions[scene.id]?.completedAt).length;
}

function completedGrammarCount() {
  return GRAMMAR_UNITS.filter(unit => {
    const {correct, total} = vorkursScore(unit.items);
    return correct === total;
  }).length;
}

function findYesterdayWordId(todayKey) {
  const yesterdayKey = previousDateKey(todayKey);
  const yesterday = state.dailyRecords[yesterdayKey];
  if (yesterday && Array.isArray(yesterday.newWordIds) && yesterday.newWordIds.length) {
    return yesterday.newWordIds[dayOrdinal(todayKey) % yesterday.newWordIds.length];
  }

  const startToday = dateFromKey(todayKey);
  startToday.setHours(0, 0, 0, 0);
  const candidates = Object.entries(state.progress)
    .filter(([, progress]) => progress.seen > 0 && Number(progress.updatedAt || 0) < startToday.getTime())
    .sort((a, b) => Number(b[1].updatedAt || 0) - Number(a[1].updatedAt || 0));
  return candidates[0]?.[0] || null;
}

function normalizeDailyRecord(record, key) {
  const normalized = record && typeof record === 'object' ? record : {};
  normalized.scheduledWordIds = Array.isArray(normalized.scheduledWordIds)
    ? normalized.scheduledWordIds.filter(id => Boolean(wordById(id)))
    : [];
  normalized.newWordIds = Array.isArray(normalized.newWordIds)
    ? normalized.newWordIds.filter(id => normalized.scheduledWordIds.includes(id))
    : [];
  normalized.reviewedWordIds = Array.isArray(normalized.reviewedWordIds)
    ? [...new Set(normalized.reviewedWordIds.filter(wordById))]
    : [];
  normalized.vocabularySeconds = Math.max(0, Number(normalized.vocabularySeconds) || 0);
  normalized.patternId = patternById(normalized.patternId)
    ? normalized.patternId
    : chooseDailyItems(eligibleDailyItems(PATTERNS), key, 1, 'patternId')[0].id;
  normalized.patternDone = Boolean(normalized.patternDone);
  normalized.patternSeenIds = Array.isArray(normalized.patternSeenIds)
    ? normalized.patternSeenIds.filter(id => Boolean(patternById(id))) : [];
  if (!normalized.patternSeenIds.includes(normalized.patternId)) normalized.patternSeenIds.push(normalized.patternId);
  normalized.exerciseIds = Array.isArray(normalized.exerciseIds)
    ? normalized.exerciseIds.filter(id => Boolean(exerciseById(id))).slice(0, DAILY_EXERCISES)
    : [];
  if (normalized.exerciseIds.length < DAILY_EXERCISES) {
    normalized.exerciseIds = chooseDailyItems(eligibleDailyItems(EXERCISES), key, DAILY_EXERCISES, 'exerciseIds')
      .map(exercise => exercise.id);
  }
  normalized.exerciseSeenIds = Array.isArray(normalized.exerciseSeenIds)
    ? normalized.exerciseSeenIds.filter(id => Boolean(exerciseById(id))) : [];
  for (const id of normalized.exerciseIds) {
    if (!normalized.exerciseSeenIds.includes(id)) normalized.exerciseSeenIds.push(id);
  }
  normalized.exerciseDone = Array.isArray(normalized.exerciseDone)
    ? normalized.exerciseDone.filter(id => normalized.exerciseIds.includes(id))
    : [];
  normalized.yesterdayWordId = wordById(normalized.yesterdayWordId)
    ? normalized.yesterdayWordId
    : findYesterdayWordId(key);
  normalized.yesterdayDone = Boolean(normalized.yesterdayDone);
  normalized.studied = Boolean(normalized.studied);
  return normalized;
}

function chooseDailyItems(items, key, count, recordField) {
  const ordinal = dayOrdinal(key);
  const recent = new Set(Object.entries(state.dailyRecords)
    .filter(([date]) => date < key && ordinal - dayOrdinal(date) <= 21)
    .flatMap(([, record]) => {
      const value = record[recordField];
      return Array.isArray(value) ? value : value ? [value] : [];
    }));
  const chosen = [];
  const start = (ordinal * count) % items.length;
  for (let offset = 0; offset < items.length && chosen.length < count; offset++) {
    const item = items[(start + offset) % items.length];
    if (!recent.has(item.id) && !chosen.includes(item)) chosen.push(item);
  }
  for (const item of items) {
    if (chosen.length >= count) break;
    if (!chosen.includes(item)) chosen.push(item);
  }
  return chosen;
}

function eligibleDailyItems(items) {
  const maxLevel = learnedCount() < 60 ? 1 : learnedCount() < 120 ? 2
    : learnedCount() < 160 ? 3 : learnedCount() < 200 ? 4 : 5;
  const rank = {'A1':1, 'A2':2, 'B1':3, 'B2':4, 'C1':5, 'C1/C2':5};
  return items.filter(item => (rank[item.level] || 1) <= maxLevel);
}

function ensureTodayRecord() {
  const todayKey = dateKey(new Date());
  if (!state.dailyRecords[todayKey]) {
    state.dailyRecords[todayKey] = normalizeDailyRecord({
      scheduledWordIds: [],
      newWordIds: [],
      patternDone: false,
      exerciseDone: [],
      yesterdayDone: false,
      studied: false
    }, todayKey);
  } else {
    state.dailyRecords[todayKey] = normalizeDailyRecord(state.dailyRecords[todayKey], todayKey);
  }
  // Keep already assigned words and fill any remaining slots, including an empty plan from the old word bank.
  const record = state.dailyRecords[todayKey];
  const scheduled = new Set(record.scheduledWordIds);
  const remaining = state.studyPlan.newWords - scheduled.size;
  if (remaining > 0) {
    record.scheduledWordIds.push(...unseenWords().filter(word => !scheduled.has(word.id))
      .slice(0, remaining).map(word => word.id));
  }
  state.streak = calculateStreak();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return record;
}

function todayRecord() {
  return ensureTodayRecord();
}

function markStudiedToday() {
  const key = dateKey(new Date());
  const record = ensureTodayRecord();
  record.studied = true;
  state.lastStudyDate = key;
  state.streak = calculateStreak();
}

function calculateStreak() {
  let key = dateKey(new Date());
  if (!state.dailyRecords[key]?.studied) key = previousDateKey(key);
  let streak = 0;
  while (state.dailyRecords[key]?.studied) {
    streak += 1;
    key = previousDateKey(key);
  }
  return streak;
}

function dailyStats(record) {
  const newDone = record.scheduledWordIds.filter(id => record.newWordIds.includes(id)).length;
  const newTotal = record.scheduledWordIds.length;
  const reviewTotal = record.yesterdayWordId ? 1 : 0;
  const practiceDone = (record.patternDone ? 1 : 0)
    + record.exerciseDone.length
    + (reviewTotal && record.yesterdayDone ? 1 : 0);
  return {
    done: newDone + practiceDone,
    total: newTotal + 1 + DAILY_EXERCISES + reviewTotal,
    practiceDone,
    practiceTotal: 1 + DAILY_EXERCISES + reviewTotal
  };
}

function setView(view) {
  if (state.view === 'grammar') stopSpeech();
  if (state.view === 'learn' && state.learnSection === 'books') stopBookAudio();
  if (state.view === 'learn' && state.learnSection === 'vorkurs' && view !== 'learn') stopSpeech();
  if (state.view === 'learn' && state.learnSection === 'scenes' && view !== 'learn') {
    stopSituationAudio();
    stopSituationSpeech();
    stopSpeech();
  }
  if (state.view === 'football' && view !== 'football') {
    stopFootballAudio();
    stopSpeech();
  }
  if (['word-session', 'word-practice'].includes(state.view) && view !== state.view) {
    stopVocabularyClock();
    stopSpeech();
  }
  if (state.view === 'tools' && view !== 'tools') {
    stopStudyPlayer();
    if (state.vorkurs.wordList) {
      state.vorkurs.wordList = false;
      studyIndex = 0;
      studyFeedback = '';
      studyReveal = false;
    }
  }
  if (state.view === 'roleplay' && view !== 'roleplay') {
    roleplayEvaluationToken++;
    roleplayEvaluating = false;
    if (roleplayRecording || roleplayRecordPending) cancelRoleplayRecording();
    stopRoleplayListening();
  }
  if (state.view === 'learn' && state.learnSection === 'pronunciation' && view !== 'learn') {
    stopPronunciationRecording(true);
  }
  state.view = view;
  saveState();
  syncNavigation();
  render();
  window.scrollTo(0, 0);
}

document.querySelectorAll('.nav-item').forEach(button => {
  button.addEventListener('click', () => {
    const view = button.dataset.view;
    if (view === 'learn') return openSituationHome();
    if (view === 'tools') return openStudyTool('listen');
    if (view === 'grammar') state.grammarUnitId = null;
    setView(view);
  });
});

document.getElementById('studyPlanBtn').addEventListener('click', openStudyPlan);

document.getElementById('themeBtn').addEventListener('click', () => {
  state.dark = !state.dark;
  saveState();
  applyTheme();
});

function applyTheme() {
  document.documentElement.classList.toggle('light', !state.dark);
  document.getElementById('themeBtn').textContent = state.dark ? '☾' : '☀';
}

function render() {
  ensureTodayRecord();
  const titles = {
    learn: '学习',
    'word-session': '背单词',
    'word-practice': '词汇练习',
    roleplay: '开口对话',
    football: '足球解说',
    review: '复习',
    grammar: '语法',
    library: '词库',
    tools: '学习工具',
    profile: '我的'
  };
  pageTitle.textContent = titles[state.view] || 'DeutschFlow';
  const learningHome = state.view === 'learn' && state.learnSection === 'words';
  const situationView = state.view === 'learn' && ['path', 'scenes', 'vorkurs', 'books'].includes(state.learnSection);
  document.body.classList.toggle('vocabulary-view', learningHome || situationView || ['review', 'word-session', 'word-practice', 'library'].includes(state.view));
  document.body.classList.toggle('football-active', state.view === 'football');
  document.getElementById('studyPlanBtn').hidden = !learningHome;
  if (state.view === 'learn') renderLearnHome();
  if (state.view === 'word-session') renderWordRound();
  if (state.view === 'word-practice') renderWordPractice();
  if (state.view === 'roleplay') renderRoleplay();
  if (state.view === 'football') renderFootballCommentary();
  if (state.view === 'review') renderReviewHome();
  if (state.view === 'grammar') renderGrammar();
  if (state.view === 'library') renderLibrary();
  if (state.view === 'tools') renderStudyTools();
  if (state.view === 'profile') renderProfile();
}

function dailyPracticeMarkup(record) {
  const stats = dailyStats(record);
  const pattern = patternById(record.patternId);
  const yesterdayWord = wordById(record.yesterdayWordId);
  const yesterday = yesterdayWord && !record.yesterdayDone ? `
      <div class="daily-practice-review">
        <div>
          <strong>昨日词汇回顾</strong>
          <span>回忆一个之前学过的词</span>
        </div>
        <button class="secondary-btn" id="todayYesterday">开始</button>
      </div>
    ` : '';
  return `
    <details class="daily-practice" id="dailyPractice" ${dailyPracticeOpen ? 'open' : ''}>
      <summary><strong>今日句型与造句</strong><span>${stats.practiceDone} / ${stats.practiceTotal} 已完成</span></summary>
      <div class="daily-practice-body">
        <div id="patternSection">
          <div class="section-title"><h3>今日句型 · ${escapeHtml(pattern.level || 'A1')}</h3><button id="swapPattern" ${record.patternDone ? 'disabled' : ''}>换一句</button></div>
          ${renderPatternCard(pattern, record.patternDone)}
        </div>
        <div id="exerciseSection">
          <div class="section-title"><h3>今日造句</h3><button id="swapExercises" ${record.exerciseDone.length ? 'disabled' : ''}>换一组</button></div>
          ${record.exerciseIds.map((id, index) => renderExerciseCard(exerciseById(id), index + 1, record.exerciseDone.includes(id))).join('')}
        </div>
        ${yesterday}
        <button class="secondary-btn full" id="practiceRouteHome">查看今日进度</button>
      </div>
    </details>`;
}

function bindDailyPractice() {
  const section = document.getElementById('dailyPractice');
  document.getElementById('practiceRouteHome').onclick = () => openSituationHome();
  section.ontoggle = () => { dailyPracticeOpen = section.open; };
  document.getElementById('swapPattern').onclick = rotateDailyPattern;
  document.getElementById('swapExercises').onclick = rotateDailyExercises;
  document.getElementById('todayYesterday')?.addEventListener('click', startYesterdayReview);
  document.getElementById('completePattern')?.addEventListener('click', completePattern);
  bindExerciseEvents(section);
  bindSpeechButtons(section);
}

function refreshDailyPractice(record) {
  dailyPracticeOpen = true;
  document.getElementById('dailyPractice').outerHTML = dailyPracticeMarkup(record);
  bindDailyPractice();
}

function rotateDailyPattern() {
  const record = todayRecord();
  if (record.patternDone) return;
  const candidates = eligibleDailyItems(PATTERNS).filter(item => !record.patternSeenIds.includes(item.id));
  if (!candidates.length) return showToast('今天已经看过所有句型');
  record.patternId = chooseDailyItems(candidates, dateKey(new Date()), 1, 'patternId')[0].id;
  record.patternSeenIds.push(record.patternId);
  saveState();
  refreshDailyPractice(record);
}

function rotateDailyExercises() {
  const record = todayRecord();
  if (record.exerciseDone.length) return;
  const candidates = eligibleDailyItems(EXERCISES).filter(item => !record.exerciseSeenIds.includes(item.id));
  if (candidates.length < DAILY_EXERCISES) return showToast('今天已经看过所有造句题');
  record.exerciseIds = chooseDailyItems(candidates, dateKey(new Date()), DAILY_EXERCISES, 'exerciseIds').map(item => item.id);
  record.exerciseSeenIds.push(...record.exerciseIds);
  exerciseDrafts = {};
  saveState();
  refreshDailyPractice(record);
}

function renderPatternCard(pattern, complete) {
  return `
    <article class="card pattern-card ${complete ? 'complete-card' : ''}">
      <h2>${escapeHtml(pattern.pattern)}</h2>
      <div class="meaning">${escapeHtml(pattern.zh)}</div>
      <p class="pattern-note">${escapeHtml(pattern.note)}</p>
      <div class="example">
        <div class="example-head"><strong>${escapeHtml(pattern.example)}</strong></div>
        <div class="example-zh">${escapeHtml(pattern.exampleZh)}</div>
        ${speechControls(pattern.example)}
      </div>
      <button class="${complete ? 'secondary-btn' : 'primary-btn'} full" id="completePattern" ${complete ? 'disabled' : ''}>
        ${complete ? '今日句型已学习' : '标记为已学习'}
      </button>
    </article>`;
}

function completePattern() {
  const record = todayRecord();
  record.patternDone = true;
  markStudiedToday();
  saveState();
  showToast('今日句型已完成');
  refreshDailyPractice(record);
}

function renderExerciseCard(exercise, number, complete) {
  if (!exercise) return '';
  if (complete) {
    return `
      <article class="card exercise-card complete-card">
        <div class="exercise-title"><span>练习 ${number}</span><span class="done-label">✓ 已完成</span></div>
        <div class="sentence-answer correct">${escapeHtml(exercise.answer)}</div>
        <div class="example-zh">${escapeHtml(exercise.zh)}</div>
        ${speechControls(exercise.answer)}
        ${sentenceGuide(exercise.answer)}
      </article>`;
  }

  const draft = exerciseDrafts[exercise.id] || [];
  const used = new Set(draft);
  const answerTokens = draft.map(index => exercise.tokens[index]);
  return `
    <article class="card exercise-card">
      <div class="exercise-title"><span>练习 ${number}</span><span class="muted">${escapeHtml(exercise.zh)}</span></div>
      <button class="sentence-answer ${answerTokens.length ? '' : 'empty'}" data-clear-exercise="${exercise.id}">
        ${answerTokens.length
          ? answerTokens.map((token, position) => `<span data-remove-exercise="${exercise.id}" data-draft-position="${position}">${escapeHtml(token)}</span>`).join(' ')
          : '点击下方词块组成德语句子'}
      </button>
      <div class="token-pool">
        ${exercise.tokens.map((token, index) => `
          <button data-pick-exercise="${exercise.id}" data-token-index="${index}" ${used.has(index) ? 'disabled' : ''}>${escapeHtml(token)}</button>
        `).join('')}
      </div>
      <div class="order-tip" role="status" hidden></div>
      <div class="exercise-actions">
        <button class="ghost-btn" data-reset-exercise="${exercise.id}">重置</button>
        <button class="primary-btn" data-check-exercise="${exercise.id}">检查答案</button>
      </div>
    </article>`;
}

function bindExerciseEvents(section) {
  section.querySelectorAll('[data-pick-exercise]').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.dataset.pickExercise;
      exerciseDrafts[id] = exerciseDrafts[id] || [];
      exerciseDrafts[id].push(Number(button.dataset.tokenIndex));
      refreshDailyPractice(todayRecord());
    });
  });
  section.querySelectorAll('[data-remove-exercise]').forEach(token => {
    token.addEventListener('click', event => {
      event.stopPropagation();
      const id = token.dataset.removeExercise;
      exerciseDrafts[id]?.splice(Number(token.dataset.draftPosition), 1);
      refreshDailyPractice(todayRecord());
    });
  });
  section.querySelectorAll('[data-clear-exercise], [data-reset-exercise]').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.dataset.clearExercise || button.dataset.resetExercise;
      exerciseDrafts[id] = [];
      refreshDailyPractice(todayRecord());
    });
  });
  section.querySelectorAll('[data-check-exercise]').forEach(button => {
    button.addEventListener('click', () => checkExercise(button.dataset.checkExercise));
  });
}

function normalizeSentence(sentence) {
  return sentence.trim().toLocaleLowerCase('de-DE').replace(/[.!?]+$/u, '').replace(/\s+/g, ' ');
}

function checkExercise(id) {
  const exercise = exerciseById(id);
  const draft = exerciseDrafts[id] || [];
  const answer = draft.map(index => exercise.tokens[index]).join(' ');
  if (!answer) {
    showToast('请先排列词块');
    return;
  }
  if (normalizeSentence(answer) !== normalizeSentence(exercise.answer)) {
    const tip = document.querySelector(`[data-check-exercise="${CSS.escape(id)}"]`)?.closest('.exercise-card')?.querySelector('.order-tip');
    if (tip) {
      tip.innerHTML = sentenceGuide(exercise.answer, true) || '再检查一下词块顺序。';
      tip.hidden = false;
    } else showToast('再检查一下词块顺序');
    return;
  }
  const record = todayRecord();
  if (!record.exerciseDone.includes(id)) record.exerciseDone.push(id);
  delete exerciseDrafts[id];
  markStudiedToday();
  saveState();
  showToast('造句正确');
  refreshDailyPractice(record);
}

function renderLearnHome() {
  if (state.learnSection === 'books') return renderBooks();
  if (state.learnSection === 'vorkurs') return renderVorkurs();
  if (state.learnSection === 'pronunciation') return renderPronunciation();
  if (state.learnSection === 'words') return renderVocabularyHome();
  const scene = state.learnSection === 'scenes' && sceneById(state.sceneUnitId);
  if (scene) return renderSituation(scene);
  renderSituationHome();
}

function openSceneCatalog() {
  openSituationHome(true);
}

function renderRoleplay() {
  const scene = roleplayById(state.roleplaySceneId);
  if (scene) {
    renderRoleplayConversation(scene);
    return;
  }
  state.roleplaySceneId = null;
  renderRoleplayHome();
}

function renderRoleplayHome() {
  const completed = completedRoleplayCount();
  const partner = ROLEPLAY_PARTNER;
  app.innerHTML = `
    <section class="roleplay-hero">
      <div class="partner-avatar" aria-hidden="true"><span>M</span><b>10</b></div>
      <div class="roleplay-hero-copy">
        <div class="eyebrow">SPRICH LOS · 开口对话</div>
        <h2>${escapeHtml(partner.name)} · ${escapeHtml(partner.label)}</h2>
        <p>从 A1 到 C1，先看已学词汇，再录下自己的回答、回放并继续对话。也可以用文字作答。</p>
      </div>
      <div class="identity-note"><span>ⓘ</span><span>${escapeHtml(partner.disclosure)} · ${escapeHtml(partner.voiceLabel)}配音</span></div>
    </section>
    ${footballEntryMarkup('openFootballFromDialogue')}
    <div class="roleplay-summary">
      <div><strong>${completed}</strong><span>已完成</span></div>
      <div><strong>${ROLEPLAY_SCENES.length}</strong><span>对话场景</span></div>
      <div><strong>A1–C1</strong><span>难度范围</span></div>
    </div>
    <div class="roleplay-level-filters" aria-label="按级别筛选对话">
      ${['全部', 'A1', 'A2', 'B1', 'B2', 'C1'].map(level => `<button data-roleplay-level="${level}" class="${state.roleplayLevel === level ? 'active' : ''}">${level}</button>`).join('')}
    </div>
    <div class="section-title"><h3>选择一个场景</h3><span class="muted">每场约 3–5 分钟</span></div>
    <div class="roleplay-scene-list">
      ${ROLEPLAY_SCENES.filter(scene => state.roleplayLevel === '全部' || scene.level === state.roleplayLevel).map(scene => {
        const session = state.roleplaySessions[scene.id];
        const completedScene = Boolean(session?.completedAt);
        const progress = session ? Math.min(scene.steps.length, Number(session.step || 0)) : 0;
        const learned = (scene.wordIds || []).filter(id => getProgress(id).seen > 0).length;
        return `
          <button class="roleplay-scene-card ${completedScene ? 'complete-card' : ''}" data-roleplay-scene="${scene.id}">
            <span class="roleplay-scene-icon">${escapeHtml(scene.icon)}</span>
            <span class="roleplay-scene-copy">
              <small>${escapeHtml(scene.level)} · ${escapeHtml(scene.subtitle)}</small>
              <strong>${escapeHtml(scene.title)}</strong>
              <span>${escapeHtml(scene.description)}</span>
              <em>词库关联 ${scene.wordIds?.length || 0} 词 · 你已学 ${learned} 词</em>
              ${session ? `<i><b style="width:${pct(progress, scene.steps.length)}%"></b></i>` : ''}
            </span>
            <b>${completedScene ? '✓' : session ? '继续' : '开始'}</b>
          </button>`;
      }).join('')}
    </div>`;

  document.getElementById('openFootballFromDialogue').onclick = () => openFootball('roleplay');
  document.querySelectorAll('[data-roleplay-scene]').forEach(button => {
    button.addEventListener('click', () => openRoleplayScene(button.dataset.roleplayScene));
  });
  document.querySelectorAll('[data-roleplay-level]').forEach(button => {
    button.addEventListener('click', () => {
      state.roleplayLevel = button.dataset.roleplayLevel;
      saveState();
      renderRoleplayHome();
    });
  });
}

function createRoleplaySession(scene) {
  return {
    step: 0,
    score: 0,
    startedAt: Date.now(),
    updatedAt: Date.now(),
    completedAt: null,
    recordingFeedback: {},
    messages: [{
      id: `partner-${Date.now()}`,
      role: 'partner',
      de: scene.starter.de,
      zh: scene.starter.zh
    }]
  };
}

function ensureRoleplaySession(scene) {
  let session = state.roleplaySessions[scene.id];
  if (!session || !Array.isArray(session.messages)) {
    session = createRoleplaySession(scene);
    state.roleplaySessions[scene.id] = session;
    saveState();
  }
  session.step = Math.max(0, Math.min(scene.steps.length, Number(session.step || 0)));
  session.score = Math.max(0, Number(session.score || 0));
  session.recordingFeedback = session.recordingFeedback && typeof session.recordingFeedback === 'object'
    ? session.recordingFeedback : {};
  return session;
}

function openRoleplayScene(sceneId) {
  const scene = roleplayById(sceneId);
  if (!scene) return;
  roleplayEvaluationToken++;
  roleplayEvaluating = false;
  const isNew = !state.roleplaySessions[scene.id];
  roleplayRecordStatus = '';
  state.roleplaySceneId = scene.id;
  const session = ensureRoleplaySession(scene);
  saveState();
  render();
  window.scrollTo({top: 0, behavior: 'smooth'});
  if (isNew && state.roleplayAutoSpeak) {
    schedulePartnerSpeech(scene.id, session.messages[0].de, 220);
  }
}

function roleplayWordMarkup(wordId, focused = false) {
  const word = wordById(wordId);
  if (!word) return '';
  const label = `${word.article ? `${word.article} ` : ''}${word.word}`;
  const spoken = label.trim();
  return `<button class="roleplay-word ${focused ? 'focused' : ''} ${getProgress(wordId).seen > 0 ? 'learned' : ''}"
    data-speech="${escapeHtml(spoken)}" data-speech-rate="1" title="${escapeHtml(word.zh)}">
    <strong>${escapeHtml(label)}</strong><span>${escapeHtml(word.zh)}</span>
    <small>${getProgress(wordId).seen > 0 ? '已学' : word.level}</small></button>`;
}

function hasRoleplayRecording(sceneId, step) {
  if (window.AndroidRecorder && typeof window.AndroidRecorder.hasRecording === 'function') {
    try { return Boolean(window.AndroidRecorder.hasRecording(sceneId, step)); } catch (_) { return false; }
  }
  return browserRecordingUrls.has(`${sceneId}:${step}`);
}

function roleplayMessageMarkup(message, scene) {
  if (message.role === 'coach') {
    return `
      <article class="coach-feedback ${message.matched ? 'matched' : ''}">
        <div><span>${message.matched ? '✓' : '↗'}</span><strong>${message.matched ? '表达到位' : message.audioOnly ? '口语练习已保存' : '表达建议'}</strong></div>
        <p>${escapeHtml(message.note)}</p>
        <button data-use-model="${escapeHtml(message.model)}">参考表达：${escapeHtml(message.model)}</button>
      </article>`;
  }
  const partner = message.role === 'partner';
  return `
    <article class="chat-message ${partner ? 'partner' : 'user'}">
      <div class="chat-message-head">
        <span>${partner ? `${escapeHtml(ROLEPLAY_PARTNER.name)} · 情景搭档` : '你'}</span>
        ${partner ? `<button data-partner-speech="${escapeHtml(message.de)}" aria-label="朗读这句话">🔊</button>` : ''}
      </div>
      <strong>${escapeHtml(message.de)}</strong>
      ${message.zh ? `<p>${escapeHtml(message.zh)}</p>` : ''}
      ${!partner && Number.isInteger(message.recordingStep) && hasRoleplayRecording(scene.id, message.recordingStep)
        ? `<button class="chat-recording-play" data-play-recording="${message.recordingStep}">▶ 回放我的录音</button>` : ''}
    </article>`;
}

function renderRoleplayConversation(scene, focusChat = false) {
  const session = ensureRoleplaySession(scene);
  const currentStep = scene.steps[session.step];
  const complete = Boolean(session.completedAt) || !currentStep;
  const focusedIds = currentStep?.wordIds || [];
  const vocabulary = (scene.wordIds || []).filter(wordById)
    .sort((a, b) => Number(getProgress(b).seen > 0) - Number(getProgress(a).seen > 0));
  const recorded = !complete && hasRoleplayRecording(scene.id, session.step);
  const voiceFeedback = !complete ? session.recordingFeedback[session.step] : null;
  app.innerHTML = `
    <button class="grammar-back" id="roleplayBack">← 返回对话场景</button>
    <section class="roleplay-room-head">
      <div class="roleplay-room-top">
        <div class="partner-avatar small" aria-hidden="true"><span>M</span><b>10</b></div>
        <div>
          <div class="eyebrow">${escapeHtml(scene.level)} · ${escapeHtml(scene.subtitle)}</div>
          <h2>${escapeHtml(scene.icon)} ${escapeHtml(scene.title)}</h2>
          <span class="online-label"><i></i>${escapeHtml(ROLEPLAY_PARTNER.name)} · 离线情景搭档</span>
        </div>
      </div>
      <p>${escapeHtml(scene.setting)}</p>
      <div class="roleplay-progress"><b style="width:${pct(session.step, scene.steps.length)}%"></b></div>
      <div class="roleplay-room-meta"><span>第 ${Math.min(session.step + 1, scene.steps.length)} / ${scene.steps.length} 轮</span><span>${session.score} 次关键词命中</span></div>
    </section>
    <details class="roleplay-goals">
      <summary>本场目标与身份说明</summary>
      <ul>${scene.goals.map(goal => `<li>${escapeHtml(goal)}</li>`).join('')}</ul>
      <p>${escapeHtml(ROLEPLAY_PARTNER.disclosure)}。录音保存在应用私有目录；“语音转文字”依赖手机语音服务。</p>
    </details>
    <section class="roleplay-vocabulary">
      <div><strong>用学过的词来说</strong><span>已学 ${vocabulary.filter(id => getProgress(id).seen > 0).length} / ${vocabulary.length} · 点词可听发音</span></div>
      <div class="roleplay-word-list">${vocabulary.map(id => roleplayWordMarkup(id, focusedIds.includes(id))).join('')}</div>
    </section>
    <div class="chat-stream ${complete ? 'complete-chat' : ''}" id="roleplayChat">
      ${session.messages.map(message => roleplayMessageMarkup(message, scene)).join('')}
    </div>
    ${complete ? `
      <section class="roleplay-complete">
        <span>✓ 场景完成</span>
        <strong>${session.score} / ${scene.steps.length} 次命中关键词</strong>
        ${Object.values(session.recordingFeedback).some(item => item.kind === 'guided')
          ? `<p>跟读平均相似度 ${Math.round(Object.values(session.recordingFeedback).filter(item => item.kind === 'guided').reduce((sum, item) => sum + item.score, 0) / Object.values(session.recordingFeedback).filter(item => item.kind === 'guided').length)}/100</p>` : ''}
        <p>你可以回看并朗读每句话，或者重新练习一次。</p>
        <button class="primary-btn full" id="restartRoleplay">重新开始</button>
      </section>
    ` : `
      <div class="roleplay-input-dock">
        <div class="roleplay-practice-target">
          <label><input type="checkbox" id="roleplayGuidedRecording" ${state.roleplayGuidedRecording ? 'checked' : ''} ${roleplayRecording || roleplayRecordPending || roleplayEvaluating ? 'disabled' : ''}> 跟读评分</label>
          <span>${state.roleplayGuidedRecording ? '照着这句说，录完会比较发音' : '自由回答：只检查收音，不评内容'}</span>
          ${state.roleplayGuidedRecording ? `<div><strong>${escapeHtml(currentStep.model)}</strong><button type="button" id="roleplayHearModel">▶ 示范</button></div>` : ''}
        </div>
        <div class="turn-words"><span>本轮试用</span>${focusedIds.map(id => roleplayWordMarkup(id, true)).join('')}</div>
        <div class="reply-ideas">
          <span>可以这样说</span>
          <div>${currentStep.suggestions.map(suggestion => `<button data-roleplay-suggestion="${escapeHtml(suggestion)}">${escapeHtml(suggestion)}</button>`).join('')}</div>
        </div>
        <form class="roleplay-composer" id="roleplayComposer">
          <button type="button" class="mic-btn ${roleplayRecording ? 'listening' : ''}" id="roleplayMic" aria-label="${roleplayRecording ? '停止录音' : '开始录音'}">${roleplayRecording ? '■' : '●'}</button>
          <input id="roleplayInput" type="text" lang="de" autocomplete="off" placeholder="用德语回答…" aria-label="德语回答" />
          <button type="submit" class="send-btn" aria-label="发送回答">➜</button>
        </form>
        <div class="composer-note">
          <span id="roleplayMicStatus">${escapeHtml(roleplayRecordStatus || '点红色按钮录音，再点一次结束')}</span>
          <span class="mic-help-actions">
            <button type="button" id="roleplaySystemMic">语音转文字</button>
            <button type="button" id="roleplayMicSettings" hidden>权限设置</button>
          </span>
        </div>
        <div class="recording-meter"><span id="roleplayMeterFill"></span></div>
        <div class="recording-actions">
          <button type="button" id="roleplayCancelRecording" ${roleplayRecording || roleplayRecordPending ? '' : 'hidden'}>取消本次录音</button>
          <button type="button" id="roleplayPlayRecording" ${recorded ? '' : 'hidden'}>▶ 回放录音</button>
          <button type="button" id="roleplaySendRecording" ${recorded ? '' : 'hidden'}>用录音完成本轮 →</button>
        </div>
        <div id="roleplayVoiceFeedback">${voiceFeedback ? roleplayVoiceFeedbackHtml(voiceFeedback, currentStep) : ''}</div>
      </div>
    `}
    <label class="autospeak-toggle">
      <input type="checkbox" id="roleplayAutoSpeak" ${state.roleplayAutoSpeak ? 'checked' : ''} />
      <span>搭档回复后自动朗读（${escapeHtml(ROLEPLAY_PARTNER.voiceLabel)}）</span>
    </label>`;

  document.getElementById('roleplayBack').addEventListener('click', () => {
    roleplayEvaluationToken++;
    roleplayEvaluating = false;
    if (roleplayRecording || roleplayRecordPending) cancelRoleplayRecording();
    stopRoleplayListening();
    roleplayRecordStatus = '';
    state.roleplaySceneId = null;
    saveState();
    render();
    window.scrollTo({top: 0, behavior: 'smooth'});
  });
  document.getElementById('roleplayComposer')?.addEventListener('submit', event => {
    event.preventDefault();
    sendRoleplayMessage(scene, document.getElementById('roleplayInput').value);
  });
  document.getElementById('roleplayMic')?.addEventListener('click', () => {
    if (roleplayRecording) stopRoleplayRecording();
    else startRoleplayRecording(scene, session.step);
  });
  document.getElementById('roleplayPlayRecording')?.addEventListener('click', () => playRoleplayRecording(scene.id, session.step));
  document.getElementById('roleplayHearModel')?.addEventListener('click', () => playRoleplayModel(currentStep.model));
  document.getElementById('roleplayGuidedRecording')?.addEventListener('change', event => {
    state.roleplayGuidedRecording = event.target.checked;
    saveState();
    renderRoleplayConversation(scene);
  });
  document.getElementById('roleplayCancelRecording')?.addEventListener('click', cancelRoleplayRecording);
  document.getElementById('roleplaySendRecording')?.addEventListener('click', () => sendRoleplayAudio(scene));
  document.getElementById('roleplaySystemMic')?.addEventListener('click', startSystemRoleplayInput);
  document.getElementById('roleplayMicSettings')?.addEventListener('click', () => {
    if (window.AndroidSpeech && typeof window.AndroidSpeech.openMicrophoneSettings === 'function') {
      window.AndroidSpeech.openMicrophoneSettings();
    } else {
      showToast('请在浏览器或系统设置中开启麦克风权限');
    }
  });
  document.getElementById('restartRoleplay')?.addEventListener('click', () => {
    if (!confirm('重新开始这个场景？当前对话记录会被替换。')) return;
    roleplayEvaluationToken++;
    roleplayEvaluating = false;
    if (window.AndroidRecorder?.deleteSceneRecordings) window.AndroidRecorder.deleteSceneRecordings(scene.id);
    for (const key of browserRecordingUrls.keys()) {
      if (key.startsWith(`${scene.id}:`)) {
        URL.revokeObjectURL(browserRecordingUrls.get(key));
        browserRecordingUrls.delete(key);
      }
    }
    state.roleplaySessions[scene.id] = createRoleplaySession(scene);
    saveState();
    renderRoleplayConversation(scene);
    if (state.roleplayAutoSpeak) setTimeout(() => speak(scene.starter.de, 1, 'partner'), 180);
  });
  document.getElementById('roleplayAutoSpeak').addEventListener('change', event => {
    state.roleplayAutoSpeak = event.target.checked;
    saveState();
  });
  document.querySelectorAll('[data-roleplay-suggestion]').forEach(button => {
    button.addEventListener('click', () => sendRoleplayMessage(scene, button.dataset.roleplaySuggestion));
  });
  document.querySelectorAll('[data-use-model]').forEach(button => {
    button.addEventListener('click', () => {
      const input = document.getElementById('roleplayInput');
      if (!input) return;
      input.value = button.dataset.useModel;
      input.focus();
    });
  });
  document.querySelectorAll('[data-partner-speech]').forEach(button => {
    button.addEventListener('click', () => speak(button.dataset.partnerSpeech, 1, 'partner'));
  });
  document.querySelectorAll('[data-play-recording]').forEach(button => {
    button.addEventListener('click', () => playRoleplayRecording(scene.id, Number(button.dataset.playRecording)));
  });
  bindSpeechButtons();
  scrollRoleplayEnd(focusChat);
}

function normalizedRoleplayText(value) {
  return value.toLocaleLowerCase('de-DE').replace(/[.,!?;:„“"']/g, ' ').replace(/\s+/g, ' ').trim();
}

function sendRoleplayMessage(scene, rawText) {
  const text = String(rawText || '').trim();
  if (!text) {
    showToast('请先用德语说一句');
    return;
  }
  advanceRoleplay(scene, text, false);
}

function sendRoleplayAudio(scene) {
  const session = ensureRoleplaySession(scene);
  if (roleplayRecording || roleplayRecordPending || roleplayEvaluating) {
    showToast('请先结束录音');
    return;
  }
  if (!hasRoleplayRecording(scene.id, session.step)) {
    showToast('请先录一段德语');
    return;
  }
  advanceRoleplay(scene, '🎙 语音回答', true);
}

function advanceRoleplay(scene, text, audioOnly) {
  const session = ensureRoleplaySession(scene);
  const step = scene.steps[session.step];
  if (!step || session.completedAt) return;
  if (roleplayRecording || roleplayRecordPending) {
    showToast('请先结束录音');
    return;
  }
  roleplayEvaluationToken++;
  roleplayEvaluating = false;
  stopRoleplayListening();
  const normalized = normalizedRoleplayText(text);
  const matched = !audioOnly && step.targets.some(target => normalized.includes(target));
  const now = Date.now();
  const voiceFeedback = audioOnly ? session.recordingFeedback[session.step] : null;
  session.messages.push({
    id: `user-${now}`, role: 'user', de: text,
    recordingStep: hasRoleplayRecording(scene.id, session.step) ? session.step : null
  });
  session.messages.push({
    id: `coach-${now}`,
    role: 'coach',
    matched,
    audioOnly,
    note: audioOnly
      ? voiceFeedback?.kind === 'guided'
        ? `跟读示范音相似度 ${voiceFeedback.score}/100。${voiceFeedback.advice} 音频未转成文字，关键词不计分。`
        : '录音已保存。自由回答只检查收音；音频未转成文字，无法判断表达内容或计算关键词得分。'
      : matched ? step.success : step.hint,
    model: step.model
  });
  session.messages.push({
    id: `partner-${now + 1}`,
    role: 'partner',
    de: step.reply.de,
    zh: step.reply.zh
  });
  if (matched) session.score += 1;
  session.step += 1;
  session.updatedAt = now;
  if (session.step >= scene.steps.length) {
    session.completedAt = now;
    session.messages.push({
      id: `partner-final-${now + 2}`,
      role: 'partner',
      de: scene.final.de,
      zh: scene.final.zh
    });
    markStudiedToday();
  }
  saveState();
  roleplayRecordStatus = '';
  renderRoleplayConversation(scene, true);
  if (state.roleplayAutoSpeak) {
    const spoken = session.completedAt ? `${step.reply.de} ${scene.final.de}` : step.reply.de;
    schedulePartnerSpeech(scene.id, spoken, 180);
  }
}

function schedulePartnerSpeech(sceneId, text, delay) {
  setTimeout(() => {
    if (state.view === 'roleplay' && state.roleplaySceneId === sceneId && state.roleplayAutoSpeak
        && !roleplayRecording && !roleplayRecordPending && !roleplayListening) {
      speak(text, 1, 'partner');
    }
  }, delay);
}

function scrollRoleplayEnd(focusChat = false) {
  requestAnimationFrame(() => {
    const chat = document.getElementById('roleplayChat');
    if (!chat) return;
    chat.scrollTop = chat.scrollHeight;
    if (focusChat) {
      const top = window.scrollY + chat.getBoundingClientRect().top - 88;
      window.scrollTo({top: Math.max(0, top), behavior: 'smooth'});
    }
  });
}

function setRoleplayMicStatus(message) {
  const status = document.getElementById('roleplayMicStatus');
  if (status) status.textContent = message;
}

function showRoleplayMicSettings(show) {
  const button = document.getElementById('roleplayMicSettings');
  if (button) button.hidden = !show;
}

function refreshRoleplayRecordingUi() {
  const micButton = document.getElementById('roleplayMic');
  if (micButton) {
    micButton.classList.toggle('listening', roleplayRecording);
    micButton.textContent = roleplayRecording ? '■' : '●';
    micButton.setAttribute('aria-label', roleplayRecording ? '停止录音' : '开始录音');
  }
  const scene = roleplayById(state.roleplaySceneId);
  const step = scene ? ensureRoleplaySession(scene).step : -1;
  const recorded = Boolean(scene && hasRoleplayRecording(scene.id, step));
  const play = document.getElementById('roleplayPlayRecording');
  const send = document.getElementById('roleplaySendRecording');
  if (play) play.hidden = !recorded;
  if (send) { send.hidden = !recorded; send.disabled = roleplayEvaluating; }
  const cancel = document.getElementById('roleplayCancelRecording');
  if (cancel) cancel.hidden = !roleplayRecording && !roleplayRecordPending;
  setRoleplayMicStatus(roleplayRecordStatus || '点红色按钮录音，再点一次结束');
}

function clearRoleplayRecordTimer() {
  if (roleplayRecordTimer) clearInterval(roleplayRecordTimer);
  roleplayRecordTimer = null;
}

function startRoleplayRecordTimer() {
  clearRoleplayRecordTimer();
  roleplayRecordStartedAt = Date.now();
  roleplayRecordTimer = setInterval(() => {
    if (!roleplayRecording) return;
    const seconds = Math.floor((Date.now() - roleplayRecordStartedAt) / 1000);
    setRoleplayMicStatus(`● 已录 ${seconds} 秒 · ${roleplayCurrentLevel < 5 ? '收音偏低，请靠近麦克风' : '已收到声音'} · 再点结束`);
  }, 500);
}

function startRoleplayRecording(scene, step) {
  if (roleplayRecording || roleplayRecordPending) return;
  stopSpeech();
  stopRoleplayListening();
  roleplayRecordPending = true;
  roleplayEvaluationToken++;
  roleplayEvaluating = false;
  roleplayCurrentLevel = 0;
  roleplayRecordingTarget = {sceneId: scene.id, step, guided: state.roleplayGuidedRecording};
  roleplayRecordStatus = '正在申请麦克风并开始录音…';
  refreshRoleplayRecordingUi();
  showRoleplayMicSettings(false);
  if (window.AndroidRecorder?.start) {
    window.AndroidRecorder.start(scene.id, step);
    return;
  }
  if (!supportsBrowserRecording()) {
    window.onNativeRecordingState('error', browserMicrophoneMessage());
    return;
  }
  const request = ++browserRoleplayRequest;
  captureBrowserRecording(
    () => browserRoleplayRequest === request && state.view === 'roleplay' && state.roleplaySceneId === scene.id,
    recorder => {
      browserRoleplayRecorder = recorder;
      window.onNativeRecordingState('recording', '正在录音 · 再点一次结束');
    },
    (result, message, blob) => {
      browserRoleplayRecorder = null;
      if (blob) {
        const key = `${scene.id}:${step}`;
        if (browserRecordingUrls.has(key)) URL.revokeObjectURL(browserRecordingUrls.get(key));
        browserRecordingUrls.set(key, URL.createObjectURL(blob));
      }
      window.onNativeRecordingState(result, blob ? '录好了，可以回放或完成本轮' : message);
    }
  );
}

function stopRoleplayRecording() {
  const wasRecording = roleplayRecording;
  roleplayRecordPending = wasRecording;
  if (window.AndroidRecorder?.stop) {
    window.AndroidRecorder.stop();
  } else if (browserRoleplayRecorder && browserRoleplayRecorder.state !== 'inactive') {
    browserRoleplayRecorder.stop();
  }
  roleplayRecording = false;
  clearRoleplayRecordTimer();
  roleplayRecordStatus = '正在保存录音…';
  refreshRoleplayRecordingUi();
}

function cancelRoleplayRecording() {
  roleplayEvaluationToken++;
  roleplayEvaluating = false;
  roleplayRecordPending = false;
  roleplayRecording = false;
  clearRoleplayRecordTimer();
  if (window.AndroidRecorder?.cancel) window.AndroidRecorder.cancel();
  else {
    browserRoleplayRequest++;
    if (browserRoleplayRecorder?.state === 'recording') browserRoleplayRecorder.stop();
    browserRoleplayRecorder = null;
  }
  roleplayRecordStatus = '已取消本次录音，上一条录音保留';
  refreshRoleplayRecordingUi();
}

function createBrowserRecordingMeter() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  let context;
  try {
    context = new Context();
    context.resume().catch(() => {});
  } catch (_) {
    return null;
  }
  let timer, peak = 0, measured = false;
  function stop() {
    clearInterval(timer);
    if (context.state !== 'closed') context.close().catch(() => {});
  }
  return {
    attach(stream) {
      try {
        const source = context.createMediaStreamSource(stream);
        const analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        source.connect(analyser);
        const samples = new Uint8Array(analyser.fftSize);
        timer = setInterval(() => {
          if (context.state !== 'running') return;
          analyser.getByteTimeDomainData(samples);
          let sum = 0;
          for (const sample of samples) sum += ((sample - 128) / 128) ** 2;
          const level = Math.min(100, Math.round(Math.sqrt(sum / samples.length) * 240));
          measured = true;
          peak = Math.max(peak, level);
          window.onNativeRecordingLevel?.(level);
        }, 200);
      } catch (_) {
        stop();
      }
    },
    isTooQuiet: () => measured && peak < 4,
    stop
  };
}

window.onNativeRecordingLevel = function onNativeRecordingLevel(level) {
  const percent = Math.max(0, Math.min(100, Number(level) || 0));
  const target = coach
    ? document.getElementById('pronMeterFill') : document.getElementById('roleplayMeterFill');
  if (target) target.style.width = `${percent}%`;
  if (coach) {
    onPronunciationRecordingLevel(percent);
  } else if (roleplayRecording) {
    roleplayCurrentLevel = percent;
  }
};

function playRoleplayRecording(sceneId, step) {
  if (!hasRoleplayRecording(sceneId, step)) {
    showToast('这轮还没有录音');
    return;
  }
  stopSpeech();
  if (window.AndroidRecorder?.play) {
    window.AndroidRecorder.play(sceneId, step);
    return;
  }
  const audio = new Audio(browserRecordingUrls.get(`${sceneId}:${step}`));
  activeSpeechAudio = audio;
  audio.onended = () => window.onNativeRecordingState('played', '播放完成，可继续对话');
  audio.play().then(() => window.onNativeRecordingState('playing', '正在回放你的录音…'))
    .catch(() => window.onNativeRecordingState('error', '回放失败，请重新录制'));
}

function playRoleplayModel(text) {
  const file = window.ROLEPLAY_PRACTICE_AUDIO?.[text];
  if (!file) return showToast('示范音暂不可用');
  stopSpeech();
  const audio = new Audio(audioAssetUrl(`audio-roleplay-practice/${file}`));
  activeSpeechAudio = audio;
  audio.play().catch(() => showToast('示范音播放失败'));
}

function roleplayVoiceFeedbackHtml(feedback, step) {
  if (feedback.kind === 'free') return `<div class="roleplay-voice-feedback"><strong>✓ 已收到录音</strong><p>收音正常，可回放。自由回答没有转成文字，暂时无法判断语句是否正确；想评发音，请打开“跟读评分”并朗读示范句。</p></div>`;
  if (feedback.kind === 'error') return `<div class="roleplay-voice-feedback"><strong>录音已保存，分析未完成</strong><p>${escapeHtml(feedback.message)}</p></div>`;
  return `<div class="roleplay-voice-feedback">
    <div class="voice-score"><strong>${feedback.score}</strong><span>示范句发音相似度 / 100</span></div>
    <p>${escapeHtml(feedback.advice)}</p>
    <p>参考句：${escapeHtml(step.model)}</p>
    <small>仅比较跟读声音与示范音；音色、语速和环境噪声都会影响分数，不判断自由回答的语法或意思。</small>
  </div>`;
}

async function roleplayRecordingBytes(sceneId, step) {
  if (window.AndroidRecorder?.recordingBase64) {
    const encoded = window.AndroidRecorder.recordingBase64(sceneId, step);
    if (!encoded) throw new Error('录音文件无法读取，请重新录制。');
    return base64AudioBuffer(encoded);
  }
  const url = browserRecordingUrls.get(`${sceneId}:${step}`);
  if (!url) throw new Error('找不到这轮录音，请重新录制。');
  return (await fetch(url)).arrayBuffer();
}

async function roleplayReferenceBytes(text) {
  const file = window.ROLEPLAY_PRACTICE_AUDIO?.[text];
  if (!file) throw new Error('缺少这轮的离线示范音。');
  if (window.AndroidRecorder?.roleplayReferenceBase64) {
    const encoded = window.AndroidRecorder.roleplayReferenceBase64(file);
    if (!encoded) throw new Error('示范音无法读取。');
    return base64AudioBuffer(encoded);
  }
  const response = await fetch(audioAssetUrl(`audio-roleplay-practice/${file}`));
  if (!response.ok) throw new Error('示范音加载失败。');
  return response.arrayBuffer();
}

async function evaluateRoleplayRecording(scene, stepNumber, guided) {
  const session = ensureRoleplaySession(scene);
  const step = scene.steps[stepNumber];
  if (!step || session.step !== stepNumber) return;
  const token = ++roleplayEvaluationToken;
  roleplayEvaluating = guided;
  if (guided) {
    delete session.recordingFeedback[stepNumber];
    const box = document.getElementById('roleplayVoiceFeedback');
    if (box) box.innerHTML = '<div class="roleplay-voice-feedback"><strong>正在分析发音…</strong></div>';
  }
  if (!guided) {
    session.recordingFeedback[stepNumber] = {kind:'free'};
    saveState();
    document.getElementById('roleplayVoiceFeedback').innerHTML = roleplayVoiceFeedbackHtml(session.recordingFeedback[stepNumber], step);
    return;
  }
  roleplayRecordStatus = '正在比对录音与示范句…';
  refreshRoleplayRecordingUi();
  await new Promise(resolve => setTimeout(resolve, 30));
  let feedback;
  try {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) throw new Error('当前设备不支持音频分析。');
    const context = new Context();
    try {
      const [referenceBytes, recordedBytes] = await Promise.all([
        roleplayReferenceBytes(step.model), roleplayRecordingBytes(scene.id, stepNumber)
      ]);
      const [reference, recorded] = await Promise.all([
        context.decodeAudioData(referenceBytes.slice(0)), context.decodeAudioData(recordedBytes.slice(0))
      ]);
      const result = comparePronunciationAudio(reference, recorded, 15);
      const pace = result.durationRatio > 1.55 ? '语速比示范慢较多，试着缩短停顿。'
        : result.durationRatio < 0.65 ? '句子比示范短较多，注意把每个词读完整。' : '';
      const advice = result.score >= 75 ? '声音节奏与示范较接近，可再听一次检查细节。'
        : result.score >= 50 ? '有相似的语音轮廓，建议慢速听一句、跟读一句。'
          : '差异较大，先听示范，再分段模仿这整句。';
      feedback = {kind:'guided', score:result.score, advice:`${advice}${pace}`};
    } finally {
      await context.close();
    }
  } catch (error) {
    feedback = {kind:'error', message:error.message || '请重录后再试。'};
  }
  if (token !== roleplayEvaluationToken || state.roleplaySceneId !== scene.id || session.step !== stepNumber) return;
  session.recordingFeedback[stepNumber] = feedback;
  roleplayEvaluating = false;
  roleplayRecordStatus = feedback.kind === 'guided' ? '分析完成，可查看下方反馈并选择重录或继续。' : feedback.message;
  saveState();
  const box = document.getElementById('roleplayVoiceFeedback');
  if (box) box.innerHTML = roleplayVoiceFeedbackHtml(feedback, step);
  refreshRoleplayRecordingUi();
}

window.onNativeRecordingState = function onNativeRecordingState(recordState, message) {
  if (coach) {
    onPronunciationRecordingState(recordState, message);
    return;
  }
  if (recordState === 'recording') {
    roleplayRecordPending = false;
    roleplayRecording = true;
    startRoleplayRecordTimer();
  } else if (['recorded', 'error', 'denied', 'low_volume', 'cancelled'].includes(recordState)) {
    roleplayRecordPending = false;
    roleplayRecording = false;
    clearRoleplayRecordTimer();
    if (recordState === 'denied') showRoleplayMicSettings(true);
  }
  roleplayRecordStatus = message || '';
  if (state.view === 'roleplay' && roleplayRecordingTarget?.sceneId === state.roleplaySceneId) {
    refreshRoleplayRecordingUi();
    if (recordState === 'recorded') {
      const scene = roleplayById(roleplayRecordingTarget.sceneId);
      if (scene) evaluateRoleplayRecording(scene, roleplayRecordingTarget.step, roleplayRecordingTarget.guided);
    }
  }
};

function startRoleplayListening() {
  stopSpeech();
  roleplayListening = true;
  document.getElementById('roleplayMic')?.classList.add('listening');
  const micButton = document.getElementById('roleplayMic');
  if (micButton) micButton.textContent = '■';
  setRoleplayMicStatus('正在听，请用德语说话…');

  if (window.AndroidSpeech && typeof window.AndroidSpeech.startListening === 'function') {
    showRoleplayMicSettings(false);
    window.AndroidSpeech.startListening();
    return;
  }

  const BrowserRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!BrowserRecognition) {
    finishRoleplayListening('当前设备不支持语音识别，请使用文字输入');
    return;
  }
  browserSpeechRecognition = new BrowserRecognition();
  browserSpeechRecognition.lang = 'de-DE';
  browserSpeechRecognition.interimResults = true;
  browserSpeechRecognition.maxAlternatives = 1;
  browserSpeechRecognition.onresult = event => {
    const transcript = Array.from(event.results).map(result => result[0].transcript).join('');
    window.onNativeSpeechResult(transcript, event.results[event.results.length - 1].isFinal);
  };
  browserSpeechRecognition.onerror = () => window.onNativeSpeechError('没有听清，请再试一次');
  browserSpeechRecognition.onend = () => {
    if (roleplayListening) finishRoleplayListening('识别结束，可修改后发送');
  };
  try {
    browserSpeechRecognition.start();
  } catch (_) {
    finishRoleplayListening('麦克风暂时不可用，请再试一次');
  }
}

function startSystemRoleplayInput() {
  if (roleplayRecording || roleplayRecordPending) {
    showToast('请先结束录音，再使用语音转文字');
    return;
  }
  stopSpeech();
  showRoleplayMicSettings(false);
  if (window.AndroidSpeech && typeof window.AndroidSpeech.startSystemInput === 'function') {
    roleplayListening = true;
    document.getElementById('roleplayMic')?.classList.add('listening');
    const micButton = document.getElementById('roleplayMic');
    if (micButton) micButton.textContent = '■';
    setRoleplayMicStatus('正在打开系统语音输入…');
    window.AndroidSpeech.startSystemInput();
    return;
  }
  startRoleplayListening();
}

function finishRoleplayListening(message) {
  roleplayListening = false;
  const micButton = document.getElementById('roleplayMic');
  micButton?.classList.remove('listening');
  if (micButton) micButton.textContent = '●';
  setRoleplayMicStatus(message);
}

function stopRoleplayListening() {
  if (roleplayListening && window.AndroidSpeech && typeof window.AndroidSpeech.stopListening === 'function') {
    window.AndroidSpeech.stopListening();
  }
  if (browserSpeechRecognition) {
    try { browserSpeechRecognition.stop(); } catch (_) { /* already stopped */ }
    browserSpeechRecognition = null;
  }
  if (roleplayListening) finishRoleplayListening('语音输入已停止');
}

window.onNativeSpeechResult = function onNativeSpeechResult(transcript, isFinal) {
  if (situationListening) return setSituationTranscript(transcript, isFinal);
  if (!roleplayListening) return;
  const input = document.getElementById('roleplayInput');
  if (input) input.value = String(transcript || '');
  setRoleplayMicStatus(isFinal ? '已识别，可修改后发送' : '正在识别…');
  if (isFinal) finishRoleplayListening('已识别，可修改后发送');
};

window.onNativeSpeechStatus = function onNativeSpeechStatus(message) {
  if (situationListening) return setSituationSpeechStatus(message || '正在启动德语识别…');
  if (!roleplayListening) return;
  setRoleplayMicStatus(message || '正在启动语音识别…');
};

window.onNativeSpeechError = function onNativeSpeechError(message, action) {
  if (situationListening) return finishSituationSpeech(message || '没有听清，可以重试或直接输入。');
  if (!roleplayListening) return;
  finishRoleplayListening(message || '没有听清，请再试一次');
  showRoleplayMicSettings(action === 'settings');
};

function syncNavigation() {
  const view = state.view === 'football' ? footballBackView
    : ['review', 'word-session', 'word-practice', 'library'].includes(state.view) ? 'learn' : state.view;
  document.querySelectorAll('.nav-item').forEach(button => {
    const selected = button.dataset.view === view;
    button.classList.toggle('active', selected);
    if (selected) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
}

function partOfSpeechZh(part) {
  return {
    Interjektion: '感叹词',
    Verb: '动词',
    Nomen: '名词',
    Adjektiv: '形容词',
    Adverb: '副词',
    Fragewort: '疑问词',
    Pronomen: '代词'
  }[part] || part;
}

function speechControls(text) {
  return `
    <div class="speech-controls">
      <button data-speech="${escapeHtml(text)}" data-speech-rate="1" aria-label="正常语速播放">🔊 正常</button>
      <button data-speech="${escapeHtml(text)}" data-speech-rate="0.65" aria-label="0.65倍慢速播放">🐢 0.65×</button>
    </div>`;
}

function bindSpeechButtons(root = document) {
  root.querySelectorAll('[data-speech]').forEach(button => {
    button.addEventListener('click', () => {
      speak(button.dataset.speech, Number(button.dataset.speechRate || 1));
    });
  });
}

function speak(text, rate = 1, voiceProfile = 'standard') {
  const safeRate = rate === 0.65 ? 0.65 : 1;

  const partnerVoice = voiceProfile === 'partner';
  const offlineFile = partnerVoice ? window.PARTNER_SPEECH?.[text] : window.OFFLINE_SPEECH?.[text];
  if (offlineFile) {
    stopSpeech();
    const audio = new Audio(audioAssetUrl(`${partnerVoice ? 'audio-partner' : 'audio'}/${offlineFile}`));
    audio.defaultPlaybackRate = safeRate;
    audio.playbackRate = safeRate;
    audio.preservesPitch = true;
    audio.webkitPreservesPitch = true;
    activeSpeechAudio = audio;
    audio.addEventListener('ended', () => {
      if (activeSpeechAudio === audio) activeSpeechAudio = null;
    }, {once: true});
    audio.play().catch(() => {
      if (activeSpeechAudio !== audio) return;
      activeSpeechAudio = null;
      speakWithSystemVoice(text, safeRate, voiceProfile);
    });
    return;
  }

  stopSpeech();
  speakWithSystemVoice(text, safeRate, voiceProfile);
}

function stopSpeech() {
  if (activeSpeechAudio) {
    activeSpeechAudio.pause();
    activeSpeechAudio.currentTime = 0;
    activeSpeechAudio = null;
  }
  if (window.AndroidTTS && typeof window.AndroidTTS.stop === 'function') {
    window.AndroidTTS.stop();
  }
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}

function speakWithSystemVoice(text, rate, voiceProfile = 'standard') {
  if (voiceProfile === 'partner'
      && window.AndroidTTS
      && typeof window.AndroidTTS.speakPartner === 'function') {
    window.AndroidTTS.speakPartner(text, rate);
    return;
  }
  if (window.AndroidTTS && typeof window.AndroidTTS.speak === 'function') {
    window.AndroidTTS.speak(text, rate);
    return;
  }
  if (!('speechSynthesis' in window)) {
    showToast('当前设备没有可用的德语语音引擎');
    return;
  }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'de-DE';
  utterance.rate = rate;
  if (voiceProfile === 'partner') {
    const germanVoices = speechSynthesis.getVoices().filter(voice => voice.lang.toLowerCase().startsWith('de'));
    const preferred = germanVoices.find(voice => /conrad|stefan|karl|male|männlich/i.test(voice.name));
    if (preferred) utterance.voice = preferred;
    utterance.pitch = 0.92;
  }
  speechSynthesis.speak(utterance);
}

function openGrammarItem(item, review = false) {
  stopSpeech();
  state.grammarUnitId = item?.id || null;
  state.grammarReview = review && Boolean(item);
  if (item) {
    const group = GRAMMAR_UNITS.find(unit => unit.items.includes(item));
    state.vorkurs.recent[group.id] = item.id;
    state.lastGrammarItem = item.id;
    const record = state.vorkurs.records[item.id];
    if (review && record?.last && !record.draft) record.draft = vorkursRetryValues(item, record.last);
  }
  setView('grammar');
}

function renderGrammar() {
  const active = GRAMMAR_ITEMS.find(item => item.id === state.grammarUnitId);
  if (active) return renderVorkursQuestion(GRAMMAR_UNITS.find(unit => unit.items.includes(active)), active);
  state.grammarUnitId = null;
  const score = vorkursScore(GRAMMAR_ITEMS);
  const completed = completedGrammarCount();
  const last = GRAMMAR_ITEMS.find(item => item.id === state.lastGrammarItem);
  const pending = item => !state.vorkurs.records[item.id]?.last || state.vorkurs.records[item.id].draft;
  const next = (last && pending(last) && last) || (last && GRAMMAR_ITEMS.slice(last.number).find(pending)) || GRAMMAR_ITEMS.find(pending)
    || GRAMMAR_ITEMS.find(item => vorkursScore([item]).missed);
  app.innerHTML = `
    <div class="vocabulary-home grammar-path">
      <section class="situation-feature">
        <div class="situation-feature-top"><span>8 个阶段 · 200 个知识点</span><span>完成 ${completed} / 28 课</span></div>
        <h2>语法填空</h2>
        <div class="progress-track"><div class="progress-fill" style="width:${pct(score.correct,score.total)}%"></div></div>
        <p>答对 ${score.correct} / ${score.total} 空</p>
        ${next ? `<button class="primary-btn full" id="resumeGrammar">${last ? '继续' : '开始'}练习 · 知识点 ${next.number} ›</button>` : '<strong>全部答对了，挑一课再练练吧！</strong>'}
        ${score.missed ? `<button class="secondary-btn full top-gap" id="reviewGrammar">重练错空 · ${score.missed} 空</button>` : ''}
      </section>
      <input id="grammarSearch" type="search" class="search-box" aria-label="搜索语法" placeholder="搜索课名、知识点编号或例句" value="${escapeHtml(grammarSearch)}">
      <div id="grammarList" class="vocabulary-home"></div>
    </div>`;
  document.getElementById('resumeGrammar')?.addEventListener('click', () => openGrammarItem(next));
  document.getElementById('reviewGrammar')?.addEventListener('click', () =>
    openGrammarItem(GRAMMAR_ITEMS.find(item => vorkursScore([item]).missed), true));
  document.getElementById('grammarSearch').oninput = e => {
    grammarSearch = e.target.value;
    drawGrammarList();
  };
  drawGrammarList();
}

function drawGrammarList() {
  const query = grammarSearch.trim().toLocaleLowerCase('de-DE');
  const list = document.getElementById('grammarList');
  const targets = new Map();
  const sections = GRAMMAR_STAGES.map((title, i) => {
    const groups = GRAMMAR_UNITS.filter(group => group.stage === i + 1);
    const stageScore = vorkursScore(groups.flatMap(group => group.items));
    const cards = groups.map(group => {
      const groupText = title + ' Lektion ' + group.lesson + ' ' + group.title;
      const match = group.items.find(item => /^\d+$/.test(query) ? item.number === Number(query)
        : [item.de,item.zh,item.instruction,item.explanation].join(' ').toLocaleLowerCase('de-DE').includes(query));
      const full = !query || (!/^\d+$/.test(query) && groupText.toLocaleLowerCase('de-DE').includes(query));
      if (!full && !match) return '';
      const first = full ? vorkursGroupStart(group) : match;
      targets.set(group.id, first);
      const score = vorkursScore(group.items);
      return `<button class="vocabulary-shortcut vorkurs-entry" data-lesson="${group.id}">
        <span class="vocabulary-shortcut-icon">${String(group.lesson).padStart(2,'0')}</span>
        <span><strong>${escapeHtml(group.title)}</strong>
          <small>知识点 ${full ? group.start + '–' + group.end : first.number}　·　答对 ${score.correct} / ${score.total} 空</small></span>
        <b aria-hidden="true">${score.correct === score.total ? '✓' : '›'}</b>
      </button>`;
    }).join('');
    if (!cards) return '';
    return `<section class="outline-stage"><small>第 ${i+1} 阶段<span>答对 ${stageScore.correct} / ${stageScore.total} 空</span></small><h3>${title}</h3>
      <div class="vocabulary-shortcuts">${cards}</div></section>`;
  }).join('');
  const intro = matchesVorkurs(query) && !/^\d+$/.test(query) ? vorkursEntry(true) : '';
  list.innerHTML = intro + sections || '<p class="muted">没有找到匹配的练习，试试其他关键词。</p>';
  document.getElementById('openVorkurs')?.addEventListener('click', () => openVorkurs());
  list.querySelectorAll('[data-lesson]').forEach(btn => {
    btn.onclick = () => openGrammarItem(targets.get(btn.dataset.lesson));
  });
}

function renderLibrary() {
  app.innerHTML = `
    <button class="vocabulary-back" id="backFromLibrary">‹ 学习</button>
    <input id="search" class="search-box" type="search" aria-label="搜索词库" placeholder="搜索德语 / 中文 / 词性" />
    <div class="library-toolbar">
      <select id="libraryScope" aria-label="已学范围">${['全部词库', '今日已学', '全部已学'].map(scope => `<option ${state.libraryScope === scope ? 'selected' : ''}>${scope}</option>`).join('')}</select>
      <button id="toggleMeanings" class="secondary-btn">${state.hideMeanings ? '显示释义' : '隐藏释义'}</button>
    </div>
    <div class="grammar-filters library-filters">
      ${['全部', 'A1', 'A2', 'B1', 'B2', 'C1'].map(level => `<button data-library-level="${level}" class="${state.libraryLevel === level ? 'active' : ''}">${level}</button>`).join('')}
    </div>
    <div class="section-title"><h3>A1–C1 高频词库</h3><span class="muted">${WORDS.length} 词</span></div>
    <div id="wordList" class="word-list"></div>`;
  const input = document.getElementById('search');
  const list = document.getElementById('wordList');
  input.value = libraryQuery;
  document.getElementById('backFromLibrary').onclick = openVocabularyHome;
  const draw = (query = '') => {
    const normalized = query.trim().toLocaleLowerCase('de-DE');
    const todayIds = state.libraryScope === '今日已学' ? new Set(todayRecord().newWordIds) : null;
    const items = WORDS.filter(word => {
      const matchesLevel = state.libraryLevel === '全部' || word.level === state.libraryLevel;
      const matchesScope = state.libraryScope === '全部词库'
        || (state.libraryScope === '全部已学' && getProgress(word.id).seen > 0)
        || todayIds?.has(word.id);
      const matchesSearch = !normalized
        || `${word.article} ${word.word} ${word.zh} ${word.pos} ${partOfSpeechZh(word.pos)}`
          .toLocaleLowerCase('de-DE')
          .includes(normalized);
      return matchesLevel && matchesSearch && matchesScope;
    });
    list.innerHTML = items.map(word => {
      const progress = getProgress(word.id);
      const status = progress.seen ? (progress.due <= Date.now() ? '待复习' : '已学习') : '未学习';
      const spokenWord = studySpokenWord(word);
      const expanded = expandedLibraryWords.has(word.id);
      const practice = state.wordPractice[word.id];
      return `
        <div class="word-row expandable ${expanded ? 'expanded' : ''}" data-word-id="${word.id}">
          <div>
            <button class="word-expand" data-expand="${word.id}" aria-expanded="${expanded}"><span class="word-level">${escapeHtml(word.level)}</span><span lang="de">${escapeHtml(spokenWord)}</span> <small>${expanded ? '⌃' : '⌄'}</small></button>
            <div class="zh">${state.hideMeanings && !expanded ? '释义已隐藏 · 点词展开' : `${escapeHtml(word.zh)} · ${escapeHtml(partOfSpeechZh(word.pos))}`}</div>
          </div>
          <div class="word-row-actions">
            <button data-speech="${escapeHtml(spokenWord)}" data-speech-rate="1" aria-label="播放单词">🔊</button>
            <div class="state">${status}</div>
          </div>
          ${expanded ? `<div class="word-expanded">
            <span>${escapeHtml(word.phonetic)}</span> ${coachButton(word)}
            <div class="library-example"><strong lang="de">${escapeHtml(word.example)}</strong><span>${escapeHtml(word.exampleZh)}</span></div>
            ${speechControls(word.example)}
            ${wordFormationMarkup(word)}
            <button class="primary-btn" data-practice-word="${word.id}">${practice?.correct ? '已答对 · 再练这个词' : practice ? '重练这个词' : '练这个词'}</button>
            <label>我的笔记<textarea data-note="${word.id}" maxlength="500" placeholder="记下用法、易错点…">${escapeHtml(state.notes[word.id] || '')}</textarea></label>
          </div>` : ''}
        </div>`;
    }).join('') || '<div class="muted empty-result">没有找到</div>';
    bindSpeechButtons(list);
    list.querySelectorAll('[data-expand]').forEach(button => button.onclick = () => {
      const id = button.dataset.expand;
      if (expandedLibraryWords.has(id)) expandedLibraryWords.delete(id);
      else expandedLibraryWords.add(id);
      draw(input.value);
      list.querySelector(`[data-expand="${id}"]`)?.focus({preventScroll: true});
    });
    list.querySelectorAll('[data-practice-word]').forEach(button => {
      button.onclick = () => openWordPractice([button.dataset.practiceWord], 'library');
    });
    list.querySelectorAll('[data-note]').forEach(field => field.oninput = () => {
      state.notes[field.dataset.note] = field.value;
      saveState();
    });
  };
  input.addEventListener('input', event => {
    libraryQuery = event.target.value;
    draw(libraryQuery);
  });
  document.getElementById('libraryScope').onchange = event => { state.libraryScope = event.target.value; saveState(); draw(input.value); };
  document.getElementById('toggleMeanings').onclick = () => {
    state.hideMeanings = !state.hideMeanings;
    saveState();
    document.getElementById('toggleMeanings').textContent = state.hideMeanings ? '显示释义' : '隐藏释义';
    draw(input.value);
  };
  document.querySelectorAll('[data-library-level]').forEach(button => {
    button.addEventListener('click', () => {
      state.libraryLevel = button.dataset.libraryLevel;
      saveState();
      document.querySelectorAll('[data-library-level]').forEach(item => item.classList.toggle('active', item === button));
      draw(input.value);
    });
  });
  draw(libraryQuery);
}

function renderProfile() {
  const record = todayRecord();
  const stats = dailyStats(record);
  const fills = vorkursScore(VORKURS_ITEMS);
  app.innerHTML = `
    <section class="hero">
      <div class="eyebrow">YOUR PATH · 学习路径</div>
      <h2 class="hero-title">词汇 · 对话 · 场景 · 语法</h2>
      <p>每日词汇保持轻量；足球主题互动对话训练开口，分级场景强化实际交流，语法课程从 A1 延伸到 C1/C2。</p>
    </section>
    ${updateCenter.markup()}
    <div class="section-title"><h3>学习状态</h3></div>
    <div class="setting-card">
      <div class="setting-row"><span><b>每日新词</b><div class="muted">可在「词汇与复习」调整计划</div></span><strong>${state.studyPlan.newWords} 个</strong></div>
      <div class="setting-row"><span><b>今日任务</b><div class="muted">进度保存在本机</div></span><strong>${stats.done} / ${stats.total}</strong></div>
      <div class="setting-row"><span><b>连续学习</b><div class="muted">完成任意学习行为即记录</div></span><strong>${state.streak} 天</strong></div>
      <div class="setting-row"><span><b>德语发音</b><div class="muted">内置德国德语离线语音，支持正常与 0.65×</div></span><strong>开启</strong></div>
      <div class="setting-row"><span><b>已学单词</b><div class="muted">按选择自动安排复习</div></span><strong>${learnedCount()} 词</strong></div>
      <div class="setting-row"><span><b>A1–C1 词库</b><div class="muted">五级分层高频词与双语例句</div></span><strong>${WORDS.length} 词</strong></div>
      <div class="setting-row"><span><b>A1–C1 场景会话</b><div class="muted">${SCENES.length} 个生活与进阶场景</div></span><strong>${completedSceneCount()} / ${SCENES.length}</strong></div>
      <div class="setting-row"><span><b>Vorkurs 2 · 动词填空</b><div class="muted">已答对的空格</div></span><strong>${fills.correct} / ${fills.total}</strong></div>
      <div class="setting-row"><span><b>足球互动对话</b><div class="muted">虚构搭档 · 本地录音 · A1–C1 词汇练习</div></span><strong>${completedRoleplayCount()} / ${ROLEPLAY_SCENES.length}</strong></div>
      <div class="setting-row"><span><b>语法课程</b><div class="muted">8 个阶段，共 ${GRAMMAR_UNITS.length} 个单元</div></span><strong>${completedGrammarCount()} / ${GRAMMAR_UNITS.length}</strong></div>
    </div>
    <button class="secondary-btn full top-gap" id="profileTools">随身听、练习与 PDF 导出</button>
    <button class="danger-btn" id="resetBtn">清空学习进度</button>`;
  updateCenter.bind();
  document.getElementById('profileTools').onclick = () => setView('tools');
  document.getElementById('resetBtn').addEventListener('click', () => {
    if (!confirm('确定清空所有学习进度？此操作无法撤销。')) return;
    if (window.AndroidRecorder?.deleteSceneRecordings) {
      ROLEPLAY_SCENES.forEach(scene => window.AndroidRecorder.deleteSceneRecordings(scene.id));
    }
    for (const url of browserRecordingUrls.values()) URL.revokeObjectURL(url);
    browserRecordingUrls.clear();
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    localStorage.removeItem('deutschflow.beforeRestore');
    grammarSearch = "";
    state = freshDefaultState();
    syncNavigation();
    dailyPracticeOpen = false;
    resetWordPractice();
    libraryQuery = '';
    expandedLibraryWords.clear();
    exerciseDrafts = {};
    roleplayListening = false;
    ensureTodayRecord();
    applyTheme();
    render();
    showToast('学习进度已清空');
  });
}

window.handleAppBack = function handleAppBack() {
  if(coach){closeCoach();return true;}
  if (state.view === 'learn' && state.learnSection === 'books') {
    leaveBook();
    return true;
  }
  const studyPlan = document.getElementById('studyPlanDialog');
  if (studyPlan?.open) {
    studyPlan.close();
    return true;
  }
  if (state.view === 'football') {
    setView(footballBackView);
    return true;
  }
  if (state.view === 'tools' && state.vorkurs.wordList) {
    openVorkurs();
    return true;
  }
  if (state.view === 'word-session') {
    leaveWordRound();
    return true;
  }
  if (state.view === 'word-practice') {
    leaveWordPractice();
    return true;
  }
  if (['review', 'library'].includes(state.view)) {
    openVocabularyHome();
    return true;
  }
  if (state.view === 'learn' && state.learnSection === 'pronunciation') {
    stopPronunciationRecording(true);
    openSituationHome();
    return true;
  }
  if (state.view === 'roleplay' && state.roleplaySceneId) {
    roleplayEvaluationToken++;
    roleplayEvaluating = false;
    stopRoleplayListening();
    state.roleplaySceneId = null;
    saveState();
    render();
    window.scrollTo({top: 0, behavior: 'smooth'});
    return true;
  }
  if (state.view === 'learn' && state.learnSection === 'vorkurs') {
    backFromVorkurs();
    return true;
  }
  if (state.view === 'learn' && state.learnSection === 'scenes') {
    backFromSituation();
    return true;
  }
  if (state.view === 'grammar' && state.grammarUnitId) {
    state.grammarUnitId = null;
    saveState();
    render();
    window.scrollTo({top: 0, behavior: 'smooth'});
    return true;
  }
  if (state.view !== 'learn' || state.learnSection !== 'path') {
    openSituationHome();
    return true;
  }
  return false;
};

ensureTodayRecord();
applyTheme();
syncNavigation();
render();
updateCenter.start();
