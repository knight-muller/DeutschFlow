let contextPracticeSession = null;

function wordFormationMarkup(word) {
  if (!word.formation) return '';
  const {parts, note} = word.formation;
  const last = parts.at(-1);
  const hasHead = last[2]?.startsWith(`${word.article} `) && last[1] !== '名词后缀';
  return `
    <details class="word-formation">
      <summary>构词拆解</summary>
      <div class="formation-parts">
        ${parts.map(([part, meaning, lemma], index) => `
          <span class="formation-part ${!lemma ? 'formation-linker' : ''} ${hasHead && index === parts.length - 1 ? 'formation-head' : ''}">
            <strong lang="de">${escapeHtml(lemma ? part : `-${part}-`)}</strong>
            <small>${escapeHtml(meaning)}</small>
            ${lemma ? `<small lang="de">${escapeHtml(lemma)}</small>` : ''}
          </span>`).join('')}
      </div>
      ${hasHead ? `<p>中心词 <b lang="de">${escapeHtml(last[2])}</b>，所以用 <b lang="de">${escapeHtml(word.article)}</b>。</p>` : ''}
      ${note ? `<p>${escapeHtml(note)}</p>` : ''}
    </details>`;
}

function wordExerciseMarkup(word, result) {
  const {parts, answers} = word.cloze;
  const sentence = parts.map((part, index) => escapeHtml(part) + (index === answers.length ? ''
    : result ? `<mark>${escapeHtml(answers[index])}</mark>`
      : `<span class="cloze-blank" aria-label="第 ${index + 1} 空">${index + 1}</span>`)).join('');
  return `
    <div class="word-exercise" id="contextExercise">
      <p class="cloze-chinese">${escapeHtml(word.exampleZh)}</p>
      <p class="cloze-sentence" lang="de">${sentence}</p>
      ${result ? wordExerciseFeedback(word, result) : `
        <p class="cloze-hint">目标词义 <strong>${escapeHtml(word.zh)}</strong></p>
        <form id="contextAnswerForm">
          ${answers.map((_, index) => `
            <label class="cloze-field"><span>第 ${index + 1} 空</span>
              <input name="gap" type="text" lang="de" maxlength="100" autocapitalize="none"
                autocomplete="off" autocorrect="off" spellcheck="false" required />
            </label>`).join('')}
          <div class="german-keys" aria-label="德语特殊字母">
            ${['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(letter =>
              `<button type="button" data-letter="${letter}" lang="de">${letter}</button>`).join('')}
          </div>
          <button class="primary-btn full" type="submit">检查答案</button>
        </form>
        <button class="vocabulary-back" id="showContextAnswer">想不起来，查看答案</button>`}
    </div>`;
}

function wordExerciseFeedback(word, result) {
  const answers = word.cloze.answers;
  const correct = result.rating === 'good';
  const matchingCase = result.typed.every((value, index) =>
    value.toLocaleLowerCase('de-DE') === answers[index].toLocaleLowerCase('de-DE'));
  return `
    <div class="cloze-feedback ${correct ? 'cloze-correct' : ''}" role="status" tabindex="-1">
      <strong>${correct ? '答对了' : result.typed.length && matchingCase ? '词形对了，留意大小写' : '核对本句的词形'}</strong>
      ${!correct && result.typed.length ? `<ul>${answers.map((answer, index) => result.typed[index] === answer ? '' :
        `<li>第 ${index + 1} 空 <span lang="de">${escapeHtml(result.typed[index])}</span> → <b lang="de">${escapeHtml(answer)}</b></li>`).join('')}</ul>` : ''}
      <p>词条 <b lang="de">${escapeHtml(studySpokenWord(word))}</b> · ${escapeHtml(word.zh)}</p>
    </div>
    ${coachButton(word)}
    ${speechControls(word.example)}
    ${wordFormationMarkup(word)}`;
}

function bindWordExercise(word, onAnswer) {
  const root = document.getElementById('contextExercise');
  bindSpeechButtons(root);
  const form = document.getElementById('contextAnswerForm');
  if (!form) return;
  const fields = [...form.querySelectorAll('input')];
  let activeField = fields[0];
  form.addEventListener('focusin', event => {
    if (fields.includes(event.target)) activeField = event.target;
  });
  form.querySelectorAll('[data-letter]').forEach(button => {
    button.addEventListener('pointerdown', event => event.preventDefault());
    button.onclick = () => {
      activeField.setRangeText(button.dataset.letter, activeField.selectionStart, activeField.selectionEnd, 'end');
      activeField.focus();
    };
  });
  const submit = typed => {
    const correct = typed.length === fields.length && typed.every((value, index) => value === word.cloze.answers[index]);
    state.wordPractice[word.id] = {correct, practicedAt: Date.now()};
    markStudiedToday();
    onAnswer({id: word.id, type: 'cloze', typed, rating: correct ? 'good' : 'again'});
  };
  form.onsubmit = event => {
    event.preventDefault();
    const typed = fields.map(field => field.value.normalize('NFC').trim().replace(/\s+/gu, ' '));
    const missing = typed.indexOf('');
    if (missing !== -1) return fields[missing].focus();
    submit(typed);
  };
  document.getElementById('showContextAnswer').onclick = () => submit([]);
}

function startContextPractice() {
  const words = learnedCount() > 0 ? WORDS.filter(word =>
    getProgress(word.id).seen > 0 || state.wordPractice[word.id]?.correct === false
  ) : WORDS;
  const ids = [...words].sort((left, right) => {
    const a = state.wordPractice[left.id];
    const b = state.wordPractice[right.id];
    return Number(b?.correct === false) - Number(a?.correct === false)
      || (a?.practicedAt || 0) - (b?.practicedAt || 0);
  }).slice(0, NEW_WORD_BATCH).map(word => word.id);
  openWordPractice(ids, 'learn');
}

function openWordPractice(ids, origin) {
  contextPracticeSession = {ids, origin, index: 0, correctCount: 0, result: null};
  stopSpeech();
  setView('word-practice');
}

function resetWordPractice() {
  contextPracticeSession = null;
}

function leaveWordPractice() {
  const session = contextPracticeSession;
  resetWordPractice();
  if (session?.origin === 'library') {
    setView('library');
    const row = document.querySelector(`[data-word-id="${session.ids[0]}"]`);
    const button = row?.querySelector('[data-practice-word]');
    button?.focus({preventScroll: true});
    row?.scrollIntoView({block: 'center'});
  } else if (session?.origin === 'situation' || session?.origin === 'vorkurs') {
    setView('learn');
    app.querySelector('.situation-words')?.setAttribute('open', '');
  } else openVocabularyHome();
}

function renderWordPractice() {
  const session = contextPracticeSession;
  if (!session) return openVocabularyHome();
  const {ids, index, result, origin} = session;
  const word = wordById(ids[index]);
  const backLabel = {situation: '返回场景', library: '返回词库', vorkurs: '返回预备课'}[origin] || '返回学习';
  const singleWord = ['library', 'situation', 'vorkurs'].includes(origin);
  if (word) startVocabularyClock(dateKey(new Date()));
  else stopVocabularyClock();
  app.innerHTML = `
    <div class="vocabulary-home">
      <button class="vocabulary-back" id="leaveContextPractice">‹ ${backLabel}</button>
      ${word ? `
        <div class="word-round-progress"><span>例句填空</span><span>${index + 1} / ${ids.length}</span></div>
        <article class="word-round-card">
          <div class="word-round-type">${escapeHtml(word.level)} · ${escapeHtml(partOfSpeechZh(word.pos))}</div>
          ${wordExerciseMarkup(word, result)}
          ${result ? `
            <div class="context-actions">
              <button class="secondary-btn" id="retryContext">再练一次</button>
              <button class="primary-btn" id="nextContext">${singleWord ? '完成' : index + 1 === ids.length ? '查看结果' : '下一词'}</button>
            </div>` : ''}
        </article>` : `
        <section class="word-round-card word-round-summary">
          <h2>本组练习完成</h2>
          <div class="round-result"><strong>${session.correctCount} / ${ids.length}</strong><span>答对的词</span></div>
          <button class="primary-btn full" id="nextContextBatch">再练一组</button>
        </section>`}
    </div>`;
  document.getElementById('leaveContextPractice').onclick = leaveWordPractice;
  document.getElementById('nextContextBatch')?.addEventListener('click', startContextPractice);
  if (!word) return;
  bindWordExercise(word, answer => {
    session.result = answer;
    saveState();
    renderWordPractice();
    document.querySelector('.cloze-feedback')?.focus();
  });
  document.getElementById('retryContext')?.addEventListener('click', () => {
    stopSpeech();
    session.result = null;
    renderWordPractice();
    document.querySelector('#contextAnswerForm input').focus();
  });
  document.getElementById('nextContext')?.addEventListener('click', () => {
    if (singleWord) return leaveWordPractice();
    stopSpeech();
    if (result.rating === 'good') session.correctCount++;
    session.index++;
    session.result = null;
    renderWordPractice();
    window.scrollTo(0, 0);
  });
}
