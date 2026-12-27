const VORKURS_SCENES = SCENES.filter(scene => scene.vorkurs);
const VORKURS_ITEMS = VORKURS_GROUPS.flatMap(group => group.items);
const VORKURS_WORD_IDS = [...new Set([
  ...VORKURS_SCENES.flatMap(scene => scene.wordIds),
  ...VORKURS_GROUPS.flatMap(group => group.words)
])];

function normalizeVorkurs(saved) {
  const records = {};
  for (const item of [...VORKURS_ITEMS, ...GRAMMAR_ITEMS]) {
    const record = saved?.records?.[item.id];
    if (!record) continue;
    const restore = values => Array.isArray(values) && values.length === item.answers.length
      && values.every(value => typeof value === 'string') ? values.map(value => value.slice(0, 32)) : null;
    const last = restore(record.last);
    const draft = restore(record.draft);
    if (last || draft) records[item.id] = {last, draft};
  }
  const active = VORKURS_ITEMS.find(item => item.id === saved?.active)?.id || null;
  const recent = {};
  for (const group of [...VORKURS_GROUPS, ...GRAMMAR_UNITS]) {
    const id = saved?.recent?.[group.id];
    if (group.items.some(item => item.id === id)) recent[group.id] = id;
  }
  return {records, recent, active, review: !!active && saved?.review === true,
    fromGrammar: saved?.fromGrammar === true, wordList: saved?.wordList === true};
}

function vorkursMatches(value, answer, caseSensitive = false) {
  const normalize = str => str.trim().normalize('NFC').replace(/\s+/g,' ').replace(/['‘]/g,'’');
  if (caseSensitive) return normalize(value) === answer;
  const text = normalize(value).toLocaleLowerCase('de-DE');
  const key = answer.toLocaleLowerCase('de-DE');
  const plain = str => str.replace(/ß/g,'ss').replace(/ü/g,'ue').replace(/ä/g,'ae').replace(/ö/g,'oe');
  return text === key || plain(text) === plain(key);
}

function vorkursScore(items) {
  let correct = 0, total = 0, missed = 0;
  for (const item of items) {
    const last = state.vorkurs.records[item.id]?.last;
    total += item.answers.length;
    if (!last) continue;
    const count = item.answers.filter((answer, i) => vorkursMatches(last[i], answer, item.caseSensitive)).length;
    correct += count;
    missed += item.answers.length - count;
  }
  return {correct, total, missed};
}

function matchesVorkurs(search) {
  const topics = VORKURS_GROUPS.map(group => [group.title, group.meaning, ...group.words.map(id => wordById(id).word)].join(' '));
  return `A1 德语预备课 Vorkurs 1 必掌握句型 Vorkurs 2 动词填空 词尾 变位 现在时 ${topics.join(' ')}`
    .toLocaleLowerCase('de-DE').includes(search.trim().toLocaleLowerCase('de-DE'));
}

function vorkursEntry(grammar = false) {
  const {correct, total} = vorkursScore(VORKURS_ITEMS);
  const done = VORKURS_SCENES.filter(scene => state.sceneProgress[scene.id]?.completedAt).length;
  return `
    <button type="button" class="vocabulary-shortcut vorkurs-entry" id="openVorkurs">
      <span class="vocabulary-shortcut-icon">A1</span>
      <span><strong>Vorkurs · ${grammar ? '动词填空' : '德语预备课'}</strong>
        <small>${grammar ? '现在时变位' : `句型场景 ${done} / ${VORKURS_SCENES.length}`}　·　答对 ${correct} / ${total} 空</small>
      </span><b aria-hidden="true">›</b>
    </button>`;
}

function vorkursBridge(scene) {
  const links = {
    'first-meeting': ['kommen-ich', '用 kommen 说自己来自哪里'],
    'cafe-order': ['trinken-ihr', '用 trinken 说你们喝什么'],
    'vorkurs-classroom': [scene.vorkurs, 'Das ist … 中的 sein 和 du 怎么搭配？'],
    'vorkurs-surname': [scene.vorkurs, '用 ich 介绍姓名和正在学的语言'],
    'vorkurs-mistaken-name': [scene.vorkurs, '把“我叫……”换成“她叫……”'],
    'vorkurs-introduction': [scene.vorkurs, '介绍另一位朋友的家乡和工作']
  };
  if (!links[scene.id]) return '';
  const [id, prompt] = links[scene.id];
  return `<button type="button" id="relatedVorkurs" data-item="${id}" class="vorkurs-link">
    <span><small>Vorkurs 2 · 接着填空</small>${escapeHtml(prompt)}</span><b aria-hidden="true">›</b>
  </button>`;
}

function openVorkurs(id = null, review = false) {
  stopSituationAudio();
  stopSituationSpeech();
  stopSpeech();
  if (state.view === 'grammar') state.vorkurs.fromGrammar = true;
  state.learnSection = 'vorkurs';
  state.sceneUnitId = null;
  state.vorkurs.active = id;
  state.vorkurs.review = review;
  const group = VORKURS_GROUPS.find(g => g.items.some(item => item.id === id));
  if (group) state.vorkurs.recent[group.id] = id;
  if (review) {
    const item = VORKURS_ITEMS.find(item => item.id === id);
    const record = state.vorkurs.records[id];
    if (!record.draft) record.draft = vorkursRetryValues(item, record.last);
  }
  setView('learn');
}

function backFromVorkurs() {
  if (state.vorkurs.active) return openVorkurs();
  if (state.vorkurs.fromGrammar) {
    state.vorkurs.fromGrammar = false;
    state.learnSection = 'path';
    return setView('grammar');
  }
  openSituationHome();
}

function vorkursGroupStart(group) {
  const {records, recent} = state.vorkurs;
  return group.items.find(item => item.id === recent[group.id] && records[item.id]?.draft)
    || group.items.find(item => records[item.id]?.draft)
    || group.items.find(item => !records[item.id]?.last)
    || group.items.find(item => vorkursScore([item]).missed)
    || group.items[0];
}

function renderVorkurs() {
  const course = state.vorkurs;
  const group = VORKURS_GROUPS.find(g => g.items.some(item => item.id === course.active));
  if (group) return renderVorkursQuestion(group, group.items.find(item => item.id === course.active));
  const done = VORKURS_SCENES.filter(scene => state.sceneProgress[scene.id]?.completedAt).length;
  const {correct, total, missed} = vorkursScore(VORKURS_ITEMS);
  pageTitle.textContent = '德语预备课';
  app.innerHTML = `
    <div class="vocabulary-home vorkurs">
      <button class="vocabulary-back" id="backFromVorkurs">‹ ${course.fromGrammar ? '语法' : '学习'}</button>
      <section id="vorkursScenes">
        <div class="vocabulary-section-title"><h2>Vorkurs 1 · 必掌握句型</h2><span>${done} / ${VORKURS_SCENES.length} 场景</span></div>
        <p class="vorkurs-note">听对话，或切换到「中译德」先自己说。每个场景练完都能接着做相关填空。</p>
        <div class="vocabulary-shortcuts">
          ${VORKURS_SCENES.map(scene => {
            const resume = state.sceneDrafts[scene.id] && !state.sceneDrafts[scene.id].completed;
            return `<button class="vocabulary-shortcut" data-vorkurs-scene="${scene.id}">
              <span class="vocabulary-shortcut-icon" aria-hidden="true">${scene.icon}</span>
              <span><strong>${escapeHtml(scene.title)}</strong><small>${escapeHtml(scene.subtitle)}</small></span>
              <b>${resume ? '继续' : state.sceneProgress[scene.id]?.completedAt ? '✓' : '›'}</b>
            </button>`;
          }).join('')}
        </div>
      </section>
      <section id="vorkursExercises">
        <div class="vocabulary-section-title"><h2>Vorkurs 2 · 动词填空</h2><span>答对 ${correct} / ${total} 空</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct(correct, total)}%"></div></div>
        ${missed ? `<button class="secondary-btn full" id="reviewVorkurs">重练错题 · 还有 ${missed} 空</button>` : ''}
        <div class="vocabulary-shortcuts">
          ${VORKURS_GROUPS.map((group, index) => {
            const score = vorkursScore(group.items);
            const first = vorkursGroupStart(group);
            return `<button class="vocabulary-shortcut" data-vorkurs-group="${group.id}">
              <span class="vocabulary-shortcut-icon" aria-hidden="true">0${index + 1}</span>
              <span><strong>${group.title}</strong><small>${course.records[first.id]?.draft ? '继续 · ' : ''}${group.meaning}</small></span>
              <b>${score.correct} / ${score.total}　›</b>
            </button>`;
          }).join('')}
        </div>
      </section>
      <button class="vorkurs-link" id="vorkursWords">
        <span><small>预备课词表 · ${VORKURS_WORD_IDS.length} 个重点词</small>随身听、听写与拼写</span><b aria-hidden="true">›</b>
      </button>
    </div>`;
  if (course.fromGrammar) document.getElementById('vorkursScenes').before(document.getElementById('vorkursExercises'));
  document.getElementById('backFromVorkurs').onclick = backFromVorkurs;
  document.getElementById('vorkursWords').onclick = () => openStudyTool('listen', true);
  app.querySelectorAll('[data-vorkurs-scene]').forEach(button => {
    button.onclick = () => openSituation(sceneById(button.dataset.vorkursScene));
  });
  app.querySelectorAll('[data-vorkurs-group]').forEach(button => {
    const group = VORKURS_GROUPS.find(g => g.id === button.dataset.vorkursGroup);
    button.onclick = () => openVorkurs(vorkursGroupStart(group).id);
  });
  document.getElementById('reviewVorkurs')?.addEventListener('click', () => {
    openVorkurs(VORKURS_ITEMS.find(item => vorkursScore([item]).missed).id, true);
  });
}

function vorkursRetryValues(item, last) {
  const allCorrect = item.answers.every((answer, i) => vorkursMatches(last[i], answer, item.caseSensitive));
  return item.answers.map((answer, i) => !allCorrect && vorkursMatches(last[i], answer, item.caseSensitive) ? answer : '');
}

function vorkursPicker(group, active) {
  return `<nav class="vorkurs-picker" aria-label="选择小题">
    ${group.items.map((item, i) => {
      const score = vorkursScore([item]);
      const status = score.missed ? 'missed' : score.correct ? 'correct' : '';
      const label = group.id === 'profile' ? item.id.slice(-1) : i + 1;
      const detail = score.missed ? '有错空' : score.correct ? '答对' : '待练';
      return `<button data-vorkurs-item="${item.id}" type="button" class="${status}"
        aria-current="${item === active ? 'step' : 'false'}" aria-label="小题 ${label} · ${detail}">${label}</button>`;
    }).join('')}
  </nav>`;
}

function vorkursPrompt(group, item, draft) {
  const blanks = item.answers.map((_, i) => {
    const verb = item.verbs?.[i] || group.title;
    const hint = item.verbs ? ` <small>(${verb})</small>` : '';
    const field = `<input type="text" class="vorkurs-field" ${group.lesson ? `style="width:${Math.min(22,Math.max(7,item.answers[i].length + 3))}ch"` : ''} lang="de" autocorrect="off" autocapitalize="none"
      spellcheck="false" autocomplete="off" maxlength="32" aria-label="第 ${i + 1} 空 · ${verb}${group.stem ? ' 词尾' : ''}"
      enterkeyhint="${i < draft.length - 1 ? 'next' : 'done'}" value="${escapeHtml(draft[i])}">`;
    const before = item.parts[i];
    return group.stem
      ? escapeHtml(before.slice(0, -group.stem.length)) + `<span class="vorkurs-ending">${group.stem}${field}</span>`
      : escapeHtml(before) + field + hint;
  });
  return `<p lang="de" class="vorkurs-sentence">${blanks.join('')}${escapeHtml(item.parts[item.answers.length])}</p>`;
}

function vorkursResult(item, last) {
  const {correct, total, missed} = vorkursScore([item]);
  const sentence = item.answers.map((answer, i) => {
    const right = vorkursMatches(last[i], answer, item.caseSensitive);
    return escapeHtml(item.parts[i]) + `<span class="${right ? 'vorkurs-right' : 'vorkurs-error'}">${answer}</span>`;
  }).join('') + escapeHtml(item.parts[total]);
  const corrections = item.answers.map((answer, i) => vorkursMatches(last[i], answer, item.caseSensitive) ? ''
    : `<li>第 ${i + 1} 空　${last[i] ? `<del lang="de">${escapeHtml(last[i])}</del>` : '未填'} → <b lang="de">${answer}</b></li>`).join('');
  return `<div id="vorkursResult" tabindex="-1" role="status">
    <strong class="${missed ? 'vorkurs-error' : 'vorkurs-right'}">${missed ? `答对 ${correct} / ${total} 空` : '✓ 全部正确'}</strong>
    <p lang="de" class="vorkurs-sentence">${sentence}</p>
    ${corrections ? `<ul>${corrections}</ul>` : ''}
    ${speechControls(item.de)}
    <p class="vorkurs-explanation">${escapeHtml(item.explanation)}</p>
  </div>`;
}

function vorkursHelp(group) {

  return `<details class="situation-words">
    <summary>看提示 · 变位规则与词义</summary>
    <p>${group.id === 'sein' ? 'ich bin · du bist · er/sie/es ist · wir sind · ihr seid · sie/Sie sind'
      : '规则动词现在时词尾：ich -e · du -st · er/sie/es -t · wir -en · ihr -t · sie/Sie -en。'}</p>
    ${group.words.map(wordById).filter(Boolean).map(word => `
      <div class="vorkurs-word">
        <button type="button" class="vocabulary-back" data-speech="${escapeHtml(studySpokenWord(word))}" lang="de">▶ ${escapeHtml(studySpokenWord(word))}</button>
        <span>${escapeHtml(word.zh)}</span>
        <button type="button" class="vocabulary-back" data-vorkurs-practice="${word.id}">练词 ›</button>
      </div>`).join('')}
  </details>`;
}

function renderVorkursQuestion(group, item) {
  const {records} = state.vorkurs;
  const outline = !!group.lesson;
  const review = outline ? state.grammarReview : state.vorkurs.review;
  const pool = outline ? GRAMMAR_ITEMS : VORKURS_ITEMS;
  const go = (id, retry = false) => outline ? openGrammarItem(pool.find(q => q.id === id), retry) : openVorkurs(id, retry);
  const back = outline ? () => openGrammarItem(null) : backFromVorkurs;
  const record = records[item.id] || (records[item.id] = {draft: item.answers.map(() => ''), last: null});
  const {draft, last} = record;
  const index = group.items.indexOf(item);
  const next = review
    ? pool.slice(pool.indexOf(item) + 1).find(other => vorkursScore([other]).missed)
    : group.items[index + 1] || (outline && GRAMMAR_ITEMS[item.number]);
  const related = outline ? null : VORKURS_SCENES.find(scene => scene.vorkurs === item.id)
    || sceneById(({kommen: 'first-meeting', trinken: 'cafe-order', sein: 'vorkurs-mistaken-name', profile: 'vorkurs-introduction'})[group.id]);
  const location = group.id === 'profile' ? `第 2 大题（${item.id.slice(-1)}）` : `第 1 大题 · ${index + 1} / ${group.items.length}`;
  pageTitle.textContent = review ? '重练错题' : outline ? '语法填空' : '动词填空';
  app.innerHTML = `
    <div class="vocabulary-home vorkurs ${outline ? 'outline-exercise' : ''}">
      <button type="button" class="vocabulary-back" id="backFromVorkurs">‹ ${outline ? '语法目录' : '预备课'}</button>
      <div class="vocabulary-section-title">
        <h2>${escapeHtml(group.title)}</h2><span>${outline ? `Lektion ${group.lesson} · 知识点 ${item.number}` : `Vorkurs 2 · ${location}`}</span>
      </div>
      ${review ? '' : vorkursPicker(group, item)}
      <section class="situation-panel">
        ${draft ? `<h3>${escapeHtml(item.instruction || group.instruction)}</h3>` : ''}
        <p class="vorkurs-note">${escapeHtml(item.zh)}</p>
        ${draft ? `<form id="vorkursQuestion">
          ${vorkursPrompt(group, item, draft)}
          ${outline ? `<div class="vorkurs-keys">${['ä','ö','ü','ß'].map(letter =>
            `<button type="button" class="secondary-btn" data-vorkurs-key="${letter}">${letter}</button>`).join('')}</div>` : item.verbs ? `<div class="vorkurs-keys">
            <button type="button" class="secondary-btn" data-vorkurs-key="ß">ß</button>
            <button type="button" class="secondary-btn" data-vorkurs-key="ü">ü</button>
            <small>也可以用 ss、ue</small>
          </div>` : ''}
          <div class="situation-actions">
            <button type="button" class="secondary-btn" id="vorkursHint">查看答案</button>
            <button type="submit" class="primary-btn" id="checkVorkurs">检查答案</button>
          </div></form>` : `
          ${vorkursResult(item, last)}
          <div class="situation-actions">
            <button type="button" class="secondary-btn" id="retryVorkurs">${vorkursScore([item]).missed ? '订正错空' : '再练一次'}</button>
            <button type="button" class="primary-btn" id="nextVorkurs">${next ? (outline && !review && item.number === group.end ? '下一课 ›' : '下一题 ›') : outline ? '回到目录' : '回到预备课'}</button>
          </div>`}
      </section>
      ${outline ? `<details class="situation-words"><summary>看提示 · 本课思路</summary>
        <p>${escapeHtml(group.hint)}</p></details>` : vorkursHelp(group)}
      ${!draft && related ? `<button type="button" id="vorkursScene" class="vorkurs-link">
        <span><small>把句子用到对话里</small>${escapeHtml(related.title)}</span><b aria-hidden="true">›</b></button>` : ''}
    </div>`;
  document.getElementById('backFromVorkurs').onclick = back;
  app.querySelectorAll('[data-vorkurs-item]').forEach(button => {
    button.onclick = () => go(button.dataset.vorkursItem);
  });
  app.querySelectorAll('[data-vorkurs-practice]').forEach(button => {
    button.onclick = () => openWordPractice([button.dataset.vorkursPractice], 'vorkurs');
  });
  bindSpeechButtons(app);
  if (draft) return bindVorkursForm(group, item, record);
  document.getElementById('retryVorkurs').onclick = () => {
    record.draft = vorkursRetryValues(item, last);
    go(item.id, review);
    const fields = Array.from(app.querySelectorAll('.vorkurs-field'));
    fields.find(field => !field.value)?.focus();
  };
  document.getElementById('nextVorkurs').onclick = () => next ? go(next.id, review) : go(null);
  if (related) document.getElementById('vorkursScene').onclick = () => openSituation(related);
}

function bindVorkursForm(group, item, record) {
  const form = document.getElementById('vorkursQuestion');
  const fields = Array.from(form.querySelectorAll('.vorkurs-field'));
  let selected = fields.find(field => !field.value) || fields[0];
  fields.forEach((field, i) => {
    field.onfocus = () => { selected = field; };
    field.oninput = () => {
      record.draft[i] = field.value;
      saveState();
    };
    field.onkeydown = event => {
      if (event.key !== 'Enter' || event.isComposing) return;
      event.preventDefault();
      if (fields[i + 1]) fields[i + 1].focus();
      else form.requestSubmit();
    };
  });
  form.querySelectorAll('[data-vorkurs-key]').forEach(key => {
    key.onpointerdown = event => event.preventDefault();
    key.onclick = () => {
      selected.focus();
      if (selected.value.length >= selected.maxLength && selected.selectionStart === selected.selectionEnd) return;
      selected.setRangeText(key.dataset.vorkursKey, selected.selectionStart, selected.selectionEnd, 'end');
      selected.dispatchEvent(new Event('input'));
    };
  });

  function check(showAnswer) {
    const missing = fields.find(field => !field.value.trim());
    if (missing && !showAnswer) {
      missing.focus();
      return showToast('请先填完每一空');
    }
    stopSpeech();
    record.last = fields.map((field, i) => {
      const text = field.value.trim();
      if (group.stem && vorkursMatches(text, group.stem + item.answers[i])) return item.answers[i];
      return text;
    });
    record.draft = null;
    if (record.last.some(Boolean)) markStudiedToday();
    saveState();
    renderVorkursQuestion(group, item);
    document.getElementById('vorkursResult').focus({preventScroll: true});
    window.scrollTo(0, 0);
  }
  form.onsubmit = event => { event.preventDefault(); check(false); };
  document.getElementById('vorkursHint').onclick = () => check(true);
}
