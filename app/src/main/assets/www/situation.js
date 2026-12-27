const SITUATION_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
let situationCatalogOpen = false;
let situationListening = false;
let situationRecognition = null;

function normalizeSituationDrafts(drafts) {
  const restored = {};
  for (const scene of SCENES) {
    const draft = drafts?.[scene.id];
    if (!draft || !['listen', 'check', 'reply'].includes(draft.stage) || !Array.isArray(draft.answers)) continue;
    const answers = scene.questions.map((question, index) => {
      const answer = draft.answers[index];
      return Number.isInteger(answer) && answer >= 0 && answer < question.options.length ? answer : null;
    });
    const checked = draft.checked === true && answers.every(Number.isInteger);
    restored[scene.id] = {
      stage: draft.stage === 'reply' && !checked ? 'check' : draft.stage,
      answers,
      response: typeof draft.response === 'string' ? draft.response.slice(0, 600) : '',
      hint: draft.hint === true,
      checked,
      completed: checked && draft.completed === true,
      savedResult: checked && draft.savedResult === true
    };
  }
  return restored;
}

function nextSituation(level = state.sceneLevel) {
  const scenes = SCENES.filter(scene => scene.level === level);
  return scenes.find(scene => state.sceneDrafts[scene.id] && !state.sceneDrafts[scene.id].completed)
    || scenes.find(scene => !state.sceneProgress[scene.id]?.completedAt)
    || [...scenes].sort((left, right) =>
      (state.sceneProgress[left.id]?.updatedAt || 0) - (state.sceneProgress[right.id]?.updatedAt || 0)
    )[0];
}

function situationDraft(scene) {
  let draft = state.sceneDrafts[scene.id];
  if (!draft) {
    draft = {stage: 'listen', answers: Array(scene.questions.length).fill(null), response: '', hint: false, checked: false};
    state.sceneDrafts[scene.id] = draft;
  }
  return draft;
}

function setSituationSpeechStatus(message) {
  const status = document.getElementById('situationSpeechStatus');
  if (status) status.textContent = message;
}

function finishSituationSpeech(message) {
  situationListening = false;
  const button = document.getElementById('startSituationSpeech');
  if (button) button.textContent = '用语音输入';
  setSituationSpeechStatus(message);
}

function stopSituationSpeech() {
  if (!situationListening) return;
  finishSituationSpeech('语音输入已停止');
  if (situationRecognition) {
    const recognition = situationRecognition;
    situationRecognition = null;
    recognition.abort();
  } else window.AndroidSpeech?.stopListening?.();
}

function setSituationTranscript(transcript, final) {
  const reply = document.getElementById('situationResponse');
  if (!reply) return;
  if (final && String(transcript || '').trim()) {
    reply.value = String(transcript).trim().slice(0, reply.maxLength);
    reply.dispatchEvent(new Event('input'));
  }
  if (final) finishSituationSpeech('语音输入结束，可修改后对照示范。');
  else setSituationSpeechStatus('正在识别…');
}

function startSituationSpeech() {
  if (situationListening) return stopSituationSpeech();
  if (roleplayListening || roleplayRecordPending || roleplayRecording) return;
  stopSituationAudio();
  stopSpeech();
  situationListening = true;
  document.getElementById('startSituationSpeech').textContent = '结束语音输入';
  setSituationSpeechStatus('正在启动德语识别…');
  if (window.AndroidSpeech?.startListening) {
    window.AndroidSpeech.startListening();
    return;
  }
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) return finishSituationSpeech('当前设备没有语音识别服务，可以直接输入德语。');
  const recognition = new Recognition();
  situationRecognition = recognition;
  recognition.lang = 'de-DE';
  recognition.onresult = event => {
    if (situationRecognition !== recognition || !situationListening) return;
    const result = event.results[event.results.length - 1];
    setSituationTranscript(result[0].transcript, result.isFinal);
  };
  recognition.onerror = () => {
    if (situationRecognition === recognition && situationListening) {
      finishSituationSpeech('没有识别到德语，可以重试或直接输入。');
    }
  };
  recognition.onend = () => {
    if (situationRecognition !== recognition) return;
    situationRecognition = null;
    if (situationListening) finishSituationSpeech('语音输入结束，可以继续输入。');
  };
  try {
    recognition.start();
  } catch (_) {
    situationRecognition = null;
    finishSituationSpeech('暂时无法启动语音输入，可以直接输入。');
  }
}

function openSituationHome(catalog = false) {
  if (state.learnSection === 'books') stopBookAudio();
  if (state.view === 'learn' && state.learnSection === 'pronunciation') stopPronunciationRecording(true);
  stopSituationAudio();
  stopSituationSpeech();
  stopSpeech();
  situationCatalogOpen = catalog;
  state.vorkurs.fromGrammar = false;
  state.learnSection = 'path';
  state.sceneUnitId = null;
  setView('learn');
}

function openSituation(scene) {
  stopSituationAudio();
  stopSituationSpeech();
  stopSpeech();
  state.learnSection = 'scenes';
  state.sceneUnitId = scene.id;
  state.sceneLevel = scene.level;
  if (state.sceneDrafts[scene.id]?.completed) delete state.sceneDrafts[scene.id];
  situationDraft(scene);
  setView('learn');
}

function dailyRoute() {
  const record = todayRecord();
  const today = dateKey(new Date());
  const tasks = [];
  const due = dueWords().length;
  const reviewed = record.reviewedWordIds.length;
  const fresh = record.scheduledWordIds.length;
  const learned = record.newWordIds.length;
  const stats = dailyStats(record);
  const scenes = SCENES.filter(scene => scene.level === state.sceneLevel);
  const answered = scenes.find(scene => {
    const response = state.sceneProgress[scene.id]?.response;
    return response?.text?.trim() && dateKey(new Date(response.updatedAt)) === today;
  });
  const scene = answered || nextSituation();
  if (due || reviewed || hasWordRound('review')) {
    tasks.push({name: '复习单词', detail: due ? '到期 ' + due + ' 词' : '已练 ' + reviewed + ' 词',
      done: !due && !hasWordRound('review'), run: startReviewSession});
  }
  if (fresh || hasWordRound('learn')) {
    tasks.push({name: '学习新词', detail: learned + ' / ' + fresh + ' 词',
      done: learned === fresh && !hasWordRound('learn'), run: startLearnSession});
  }
  tasks.push({name: '句型与造句', detail: stats.practiceDone + ' / ' + stats.practiceTotal + ' 项',
    done: stats.practiceDone === stats.practiceTotal, run: () => {
      openVocabularyHome();
      showDailyPractice();
    }});
  tasks.push({name: '听懂并回应', detail: scene.title, done: Boolean(answered), run: () => openSituation(scene)});
  return tasks;
}

function continueRoute() {
  const next = dailyRoute().find(task => !task.done);
  if (next) next.run();
  else openSituationHome();
}

function routeMarkup(tasks) {
  const done = tasks.filter(task => task.done).length;
  const next = tasks.find(task => !task.done);
  return `
    <section class="situation-feature route" aria-labelledby="routeHeading">
      <div class="situation-feature-top"><span>连续学习 ${state.streak} 天</span><span>已完成 ${done} / ${tasks.length} 项</span></div>
      <h2 id="routeHeading">${next ? '今日学习路线' : '今日任务已完成'}</h2>
      <progress aria-label="今日进度" value="${done}" max="${tasks.length}"></progress>
      ${tasks.map((task, i) => `
        <button type="button" class="route-row" data-route="${i}" ${task === next ? 'aria-current="step"' : ''} ${task.done ? 'disabled' : ''}>
          <b aria-label="${task.done ? '已完成' : '第' + (i + 1) + '步'}">${task.done ? '✓' : i + 1}</b>
          <strong>${task.name}</strong><span>${escapeHtml(task.detail)}</span>
        </button>`).join('')}
      ${next ? `<button class="primary-btn full" id="continueRoute">继续学习 · ${next.name} ›</button>`
        : '<p>今天的练习都做完了。想再听一段对话，可以从下面选场景。</p>'}
    </section>`;
}

function renderSituationHome() {
  const tasks = dailyRoute();
  const suggested = nextSituation();
  const progress = state.sceneProgress[suggested.id];
  const resumed = state.sceneDrafts[suggested.id] && !state.sceneDrafts[suggested.id].completed;
  const today = dateKey(new Date());
  const doneToday = SCENES.filter(scene => {
    const timestamp = state.sceneProgress[scene.id]?.response?.updatedAt;
    return state.sceneProgress[scene.id]?.response?.text?.trim() && timestamp && dateKey(new Date(timestamp)) === today;
  }).length;
  const selectedScenes = SCENES.filter(scene => scene.level === state.sceneLevel);
  const doneInLevel = selectedScenes.filter(scene => state.sceneProgress[scene.id]?.completedAt).length;

  app.innerHTML = `
    <div class="vocabulary-home situation-home">
      <div class="situation-levels" aria-label="选择场景难度">
        ${SITUATION_LEVELS.map(level => `<button type="button" data-situation-level="${level}" aria-pressed="${state.sceneLevel === level}">${level}</button>`).join('')}
      </div>
      ${routeMarkup(tasks)}
      <section class="situation-feature" aria-labelledby="nextSituationTitle">
        <div class="situation-feature-top">
          <span>${resumed ? '继续场景' : progress?.completedAt ? '回到场景' : '下一课'} · ${suggested.level}</span>
          <span>${doneToday ? `今日练过 ${doneToday} 课` : '约 5 分钟'}</span>
        </div>
        <h2 id="nextSituationTitle">${escapeHtml(suggested.title)}</h2>
        <p>${escapeHtml(suggested.description)}</p>
        <ol class="situation-steps" aria-label="练习步骤"><li>听对话</li><li>抓要点</li><li>自己回应</li></ol>
        <div class="situation-primary-actions">
          <button type="button" class="primary-btn" id="startSituation">${resumed ? '继续练习' : '进入场景'} <span aria-hidden="true">›</span></button>
          <button type="button" class="secondary-btn" id="toggleSituationCatalog" aria-expanded="${situationCatalogOpen}">选场景 <span class="situation-catalog-count">· ${selectedScenes.length}</span></button>
        </div>
      </section>
      ${state.sceneLevel === 'A1' ? vorkursEntry() : ''}
      ${bookEntry()}
      ${situationCatalogOpen ? `
        <section class="situation-catalog" id="situationCatalog" aria-labelledby="situationCatalogTitle">
          <div class="vocabulary-section-title"><h2 id="situationCatalogTitle">${state.sceneLevel} 场景</h2><span>${doneInLevel} / ${selectedScenes.length} 已练</span></div>
          <div class="vocabulary-shortcuts">
            ${selectedScenes.map(scene => `<button type="button" class="vocabulary-shortcut" data-open-situation="${scene.id}">
              <span class="vocabulary-shortcut-icon" aria-hidden="true">${escapeHtml(scene.icon)}</span>
              <span><strong>${escapeHtml(scene.title)}</strong><small>${escapeHtml(scene.subtitle)}</small></span>
              <b>${state.sceneProgress[scene.id]?.completedAt ? '✓' : '›'}</b>
            </button>`).join('')}
          </div>
        </section>` : ''}
      <section class="situation-support" aria-labelledby="supportTitle">
        <div class="vocabulary-section-title"><h2 id="supportTitle">补充练习</h2></div>
        <div class="vocabulary-shortcuts">
          <button type="button" class="vocabulary-shortcut" id="openVocabularySupport">
            <span class="vocabulary-shortcut-icon" aria-hidden="true">Aa</span>
            <span><strong>词汇与复习</strong><small>${dueWords().length} 个词到期 · 词库、例句填空和错词</small></span><b aria-hidden="true">›</b>
          </button>
          <button type="button" class="vocabulary-shortcut" id="openSituationPronunciation">
            <span class="vocabulary-shortcut-icon" aria-hidden="true">♪</span>
            <span><strong>德语发音</strong><small>德语双声示范、逐音跟读、听音辨音</small></span><b aria-hidden="true">›</b>
          </button>
          <button type="button" class="vocabulary-shortcut" id="openSituationDaily">
            <span class="vocabulary-shortcut-icon" aria-hidden="true">≡</span>
            <span><strong>今日句型与造句</strong><small>句型、词块造句和昨日复习</small></span><b aria-hidden="true">›</b>
          </button>
        </div>
      </section>
    </div>`;
  document.getElementById('continueRoute')?.addEventListener('click', continueRoute);
  app.querySelectorAll('[data-route]').forEach(button => {
    button.onclick = () => {
      const task = tasks[Number(button.dataset.route)];
      const current = dailyRoute().find(item => item.name === task.name);
      if (current && !current.done) current.run();
      else renderSituationHome();
    };
  });
  document.getElementById('startSituation').onclick = () => openSituation(suggested);
  document.getElementById('openBooks').onclick = () => openBooks();
  document.getElementById('openVorkurs')?.addEventListener('click', () => openVorkurs());
  document.getElementById('toggleSituationCatalog').onclick = () => {
    situationCatalogOpen = !situationCatalogOpen;
    renderSituationHome();
    document.getElementById('toggleSituationCatalog').focus({preventScroll: true});
  };
  document.getElementById('openVocabularySupport').onclick = openVocabularyHome;
  document.getElementById('openSituationPronunciation').onclick = openPronunciation;
  document.getElementById('openSituationDaily').onclick = () => {
    openVocabularyHome();
    showDailyPractice();
  };
  app.querySelectorAll('[data-situation-level]').forEach(button => {
    button.onclick = () => {
      state.sceneLevel = button.dataset.situationLevel;
      saveState();
      renderSituationHome();
      app.querySelector(`[data-situation-level="${state.sceneLevel}"]`).focus({preventScroll: true});
    };
  });
  app.querySelectorAll('[data-open-situation]').forEach(button => {
    button.onclick = () => openSituation(sceneById(button.dataset.openSituation));
  });
}

function stopSituationAudio() {
  const audio = document.getElementById('situationAudio');
  if (!audio?.hasAttribute('src')) return;
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
}

function bindSituationPlayer(scene) {
  const audio = document.getElementById('situationAudio');
  if (!audio) return;
  const transcript = document.getElementById('situationTranscript');
  const lines = Array.from(transcript.querySelectorAll('[data-situation-line]'));
  const play = document.getElementById('playSituationDialogue');
  const replay = document.getElementById('replaySituationLine');
  const status = document.getElementById('situationAudioStatus');
  const follow = document.getElementById('followSituationLine');
  const translation = document.getElementById('toggleSituationTranslation');
  const captionMode = document.getElementById('vorkursCaptionMode');
  const speed = document.getElementById('situationSpeed');
  let lineIndex = 0;
  let following = true;
  let singleLine = false;
  let playRequest = 0;

  function centerLine(smooth = false) {
    const row = lines[lineIndex];
    const top = row.offsetTop - Math.max(0, (transcript.clientHeight - row.offsetHeight) / 2);
    const animate = smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Scroll the captions themselves so the playback and exercise controls stay in place.
    transcript.scrollTo({top, behavior: animate ? 'smooth' : 'auto'});
  }

  function setFollowing(value) {
    if (following === value) return;
    following = value;
    follow.setAttribute('aria-pressed', String(following));
    if (following) centerLine(true);
    else transcript.scrollTo({top: transcript.scrollTop, behavior: 'auto'});
  }

  function updatePlayButton() {
    if (!audio.paused && !audio.ended) play.textContent = 'Ⅱ 暂停';
    else if (audio.ended && !singleLine) play.textContent = '↻ 重播对话';
    else if (audio.ended) play.textContent = '▶ 从本句播放';
    else if (audio.hasAttribute('src') && !audio.error) play.textContent = '▶ 继续播放';
    else play.textContent = '▶ 播放对话';
  }

  function playAudio() {
    const request = ++playRequest;
    audio.play().catch(() => {
      if (request !== playRequest || !audio.isConnected || !audio.hasAttribute('src')) return;
      showToast('播放失败，请点一句重试');
      updatePlayButton();
    });
    updatePlayButton();
  }

  function playLine(index, onlyThisLine = false) {
    const file = window.OFFLINE_SPEECH?.[scene.dialogue[index].de];
    if (!file) {
      stopSituationAudio();
      showToast('这句音频暂时不可用');
      return;
    }
    lines[lineIndex].removeAttribute('aria-current');
    lines[lineIndex].classList.remove('reveal-german');
    lineIndex = index;
    singleLine = onlyThisLine;
    if (singleLine && captionMode?.value === 'zh') lines[lineIndex].classList.add('reveal-german');
    lines[lineIndex].setAttribute('aria-current', 'true');
    status.textContent = `${lineIndex + 1} / ${lines.length}`;
    if (following) centerLine(true);
    // Reuse this element across sentences to retain Safari's playback permission.
    audio.src = audioAssetUrl(`audio/${file}`);
    playAudio();
  }

  play.onclick = () => {
    if (!audio.paused && !audio.ended) {
      playRequest++;
      audio.pause();
      return;
    }
    stopSpeech();
    if (audio.ended && !singleLine) {
      setFollowing(true);
      playLine(0);
    } else if (audio.ended || !audio.hasAttribute('src') || audio.error) {
      playLine(lineIndex);
    } else {
      playAudio();
    }
  };
  replay.onclick = () => {
    stopSpeech();
    setFollowing(true);
    playLine(lineIndex, true);
  };
  lines.forEach((row, index) => {
    row.onclick = () => {
      stopSpeech();
      setFollowing(true);
      playLine(index, captionMode?.value === 'zh');
    };
  });
  audio.onended = () => {
    if (!audio.ended || !audio.isConnected) return;
    if (!singleLine && lineIndex < lines.length - 1) playLine(lineIndex + 1);
    else updatePlayButton();
  };
  audio.onplay = audio.onpause = audio.onemptied = updatePlayButton;
  speed.onclick = () => {
    const slow = audio.defaultPlaybackRate === 1;
    audio.defaultPlaybackRate = slow ? 0.65 : 1;
    audio.playbackRate = audio.defaultPlaybackRate;
    speed.textContent = `${audio.defaultPlaybackRate}×`;
    speed.setAttribute('aria-pressed', String(slow));
  };
  follow.onclick = () => setFollowing(!following);
  translation?.addEventListener('click', () => {
    const hidden = transcript.classList.toggle('hide-translation');
    translation.setAttribute('aria-pressed', String(!hidden));
    if (following) centerLine();
  });
  captionMode?.addEventListener('change', () => {
    if (captionMode.value === 'zh') audio.pause();
    lines[lineIndex].classList.remove('reveal-german');
    transcript.classList.toggle('hide-translation', captionMode.value === 'de');
    transcript.classList.toggle('hide-german', captionMode.value === 'zh');
    document.getElementById('vorkursCue').hidden = captionMode.value !== 'zh';
    if (following) centerLine();
  });
  transcript.addEventListener('wheel', event => {
    if (event.deltaY && !event.ctrlKey) setFollowing(false);
  }, {passive: true});
  transcript.addEventListener('touchmove', () => setFollowing(false), {passive: true});
  transcript.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)
        || (event.key === ' ' && event.target === transcript)) setFollowing(false);
  });
  centerLine();
}

function situationListenMarkup(scene) {
  return `
    <section class="situation-panel situation-listen" aria-labelledby="listenTaskTitle">
      <div class="situation-caption-bar">
        <h3 id="listenTaskTitle">对话字幕</h3>
        <span id="situationAudioStatus" aria-label="当前句 / 总句数">1 / ${scene.dialogue.length}</span>
        ${scene.vorkurs ? `<select id="vorkursCaptionMode" aria-label="字幕模式">
          <option value="both">双语</option><option value="zh">中译德</option><option value="de">纯德语</option>
        </select>` : '<button type="button" id="toggleSituationTranslation" aria-pressed="true">译文</button>'}
        <button type="button" id="followSituationLine" aria-pressed="true">跟随字幕</button>
      </div>
      ${scene.vorkurs ? '<p id="vorkursCue" hidden>先看中文说德语，点一句就能看原文、听示范。</p>' : ''}
      <div class="situation-transcript" id="situationTranscript" role="group" aria-label="点一句从这里播放对话" tabindex="0">
        ${scene.dialogue.map((line, index) => `<button type="button" class="situation-caption" data-situation-line="${index}" ${index === 0 ? 'aria-current="true"' : ''}>
          <span class="situation-caption-speaker">${escapeHtml(line.speakerZh)}</span>
          <strong lang="de">${escapeHtml(line.de)}</strong>
          <span class="situation-translation">${escapeHtml(line.zh)}</span>
        </button>`).join('')}
      </div>
      <div class="situation-transport">
        <audio id="situationAudio" preload="none" hidden></audio>
        <button type="button" class="primary-btn" id="playSituationDialogue">▶ 播放对话</button>
        <button type="button" class="secondary-btn" id="replaySituationLine">听本句</button>
        <button type="button" class="secondary-btn" id="situationSpeed" aria-label="慢速播放" aria-pressed="false">1×</button>
      </div>
      <button type="button" class="secondary-btn full" id="goSituationCheck">继续 · 听力理解</button>
    </section>`;
}

function situationCheckMarkup(scene, draft) {
  const ready = draft.answers.every(Number.isInteger);
  return `
    <section class="situation-panel" aria-labelledby="checkTaskTitle">
      <h3 id="checkTaskTitle">听懂关键信息了吗？</h3>
      <div class="situation-questions">
        ${scene.questions.map((question, index) => {
          const selected = draft.answers[index];
          return `<fieldset class="situation-question">
            <legend>${escapeHtml(question.promptZh)}</legend>
            <div class="grammar-options">
              ${question.options.map((option, key) => `<button type="button"
                data-situation-question="${index}" data-situation-answer="${key}" lang="de"
                aria-pressed="${selected === key}"
                class="${draft.checked && question.answer === key ? 'correct-option' : draft.checked && selected === key ? 'wrong-option' : selected === key ? 'selected' : ''}"
                ${draft.checked ? 'disabled' : ''}>${escapeHtml(option)}</button>`).join('')}
            </div>
            ${draft.checked ? `<p class="situation-explanation">${selected === question.answer ? '答对了。' : '再听时留意这句。'} ${escapeHtml(question.explanation)}</p>` : ''}
          </fieldset>`;
        }).join('')}
      </div>
      <div class="situation-actions">
        <button type="button" class="secondary-btn" id="replaySituation">返回重听</button>
        <button type="button" class="primary-btn" id="checkSituationAnswers" ${ready ? '' : 'disabled'}>${draft.checked ? '试着回应' : '核对答案'}</button>
      </div>
    </section>`;
}

function situationResponseMarkup(scene, draft) {
  const response = scene.response;
  const result = draft.completed;
  return `
    <section class="situation-panel" aria-labelledby="responseTaskTitle">
      <h3 id="responseTaskTitle">换你回应</h3>
      <p class="situation-task">${escapeHtml(response.prompt)}</p>
      ${result ? situationFeedbackMarkup(scene, draft) : `
        <form id="situationResponseForm">
          <label for="situationResponse">用德语回答</label>
          <textarea id="situationResponse" lang="de" rows="3" maxlength="600" autocomplete="off" spellcheck="false"
            placeholder="写下你会怎么说" required>${escapeHtml(draft.response)}</textarea>
          <div class="situation-actions">
            <button type="button" class="secondary-btn" id="startSituationSpeech">用语音输入</button>
            <button type="submit" class="primary-btn">对照示范</button>
          </div>
          <p class="situation-status" id="situationSpeechStatus" role="status"></p>
        </form>
        <details class="situation-hint" id="situationHint" ${draft.hint ? 'open' : ''}><summary>给我一个句型提示</summary><p lang="de">${escapeHtml(response.hint)}</p></details>
        <details class="situation-hint" id="showSituationExample">
          <summary>先看示范</summary>
          <p>提交自己的回答后才计入今日进度。</p>
          ${situationFeedbackMarkup(scene, {response: ''})}
        </details>
      `}
    </section>`;
}

function situationResponseTokens(value) {
  return new Set(value.normalize('NFC').toLocaleLowerCase('de-DE').match(/[\p{L}\p{M}]+/gu) || []);
}

function situationFeedbackMarkup(scene, draft) {
  const answer = draft.response;
  const tokens = situationResponseTokens(answer);
  const matched = scene.response.keywords.filter(word => tokens.has(word.toLocaleLowerCase('de-DE')));
  return `
    <div class="situation-feedback" role="status" tabindex="-1">
      ${answer ? `<p class="situation-answer"><span>你的回答</span><strong lang="de">${escapeHtml(answer)}</strong></p>` : ''}
      <div class="situation-model">
        <span>一种说法</span>
        <strong lang="de">${escapeHtml(scene.response.de)}</strong>
        <p>${escapeHtml(scene.response.zh)}</p>
        ${speechControls(scene.response.de)}
      </div>
      ${matched.length ? `<p>用到了 <b lang="de">${escapeHtml(matched.join('、'))}</b>。</p>` : ''}
      <p>${escapeHtml(scene.response.tip)}</p>
    </div>`;
}

function situationWordsMarkup(scene) {
  return `
    <details class="situation-words">
      <summary>本场景的词与表达</summary>
      <div class="situation-phrases">
        ${scene.phrases.map(phrase => `
          <div class="situation-phrase"><button type="button" data-speech="${escapeHtml(phrase.de)}" lang="de">▶ ${escapeHtml(phrase.de)}</button>
          <span>${escapeHtml(phrase.zh)}</span></div>`).join('')}
      </div>
      <div class="situation-word-list">
        ${scene.wordIds.map(wordById).filter(Boolean).map(word => `
          <details class="situation-word">
            <summary><strong lang="de">${escapeHtml(studySpokenWord(word))}</strong> <span>${escapeHtml(word.zh)}</span></summary>
            <button type="button" class="vocabulary-back" data-speech="${escapeHtml(studySpokenWord(word))}">▶ 听单词</button>
            <p lang="de">${escapeHtml(word.example)}</p>
            <p>${escapeHtml(word.exampleZh)}</p>
            ${speechControls(word.example)}
            ${wordFormationMarkup(word)}
            <button type="button" class="vocabulary-back" data-situation-practice="${word.id}">练这个词 ›</button>
          </details>`).join('')}
      </div>
    </details>`;
}

function renderSituation(scene) {
  const draft = situationDraft(scene);
  const {stage} = draft;
  const panel = stage === 'listen' ? situationListenMarkup : stage === 'check' ? situationCheckMarkup : situationResponseMarkup;
  pageTitle.textContent = '场景练习';
  app.innerHTML = `
    <div class="vocabulary-home situation-lesson${stage === 'listen' ? ' situation-lesson-listening' : ''}">
      <button type="button" class="vocabulary-back" id="backFromSituation">‹ ${scene.vorkurs ? '预备课' : '场景目录'}</button>
      <div class="situation-lesson-title">
        <span>${scene.vorkurs ? 'Vorkurs 1' : escapeHtml(scene.level)} · ${escapeHtml(scene.subtitle)}</span>
        <h2>${escapeHtml(scene.title)}</h2>
      </div>
      <ol class="situation-steps" aria-label="练习进度">
        ${[['listen', '听对话'], ['check', '抓要点'], ['reply', '自己回应']].map(([key, label]) =>
          `<li ${key === stage ? 'aria-current="step"' : ''}>${label}</li>`).join('')}
      </ol>
      ${panel(scene, draft)}
      ${stage === 'reply' && draft.completed ? vorkursBridge(scene) : ''}
      ${stage === 'reply' && draft.completed && !scene.vorkurs ? '<button class="secondary-btn full" id="sceneRouteHome">查看今日进度</button>' : ''}
      ${stage !== 'listen' ? situationWordsMarkup(scene) : ''}
      ${stage === 'reply' && draft.completed ? `
        <div class="situation-actions">
          <button type="button" class="secondary-btn" id="trySituationAgain">再说一次</button>
          <button type="button" class="primary-btn" id="finishSituation">${scene === VORKURS_SCENES[VORKURS_SCENES.length - 1] ? '回到预备课' : '下一场景'}</button>
        </div>` : ''}
    </div>`;
  bindSituationEvents(scene, draft);
}

function showSituationStage(scene, draft, stage) {
  stopSituationAudio();
  stopSituationSpeech();
  stopSpeech();
  draft.stage = stage;
  saveState();
  renderSituation(scene);
  window.scrollTo(0, 0);
}

function backFromSituation() {
  if (sceneById(state.sceneUnitId)?.vorkurs) openVorkurs();
  else openSituationHome(true);
}

function bindSituationEvents(scene, draft) {
  document.getElementById('backFromSituation').onclick = backFromSituation;
  document.getElementById('relatedVorkurs')?.addEventListener('click', event => openVorkurs(event.currentTarget.dataset.item));
  bindSituationPlayer(scene);
  document.getElementById('goSituationCheck')?.addEventListener('click', () => showSituationStage(scene, draft, 'check'));
  document.getElementById('replaySituation')?.addEventListener('click', () => showSituationStage(scene, draft, 'listen'));
  app.querySelectorAll('[data-situation-question]').forEach(button => {
    button.onclick = () => {
      const {situationQuestion, situationAnswer} = button.dataset;
      draft.answers[Number(situationQuestion)] = Number(situationAnswer);
      saveState();
      for (const option of app.querySelectorAll(`[data-situation-question="${situationQuestion}"]`)) {
        option.classList.toggle('selected', option === button);
        option.setAttribute('aria-pressed', String(option === button));
      }
      document.getElementById('checkSituationAnswers').disabled = !draft.answers.every(Number.isInteger);
    };
  });
  document.getElementById('checkSituationAnswers')?.addEventListener('click', () => {
    if (draft.checked) return showSituationStage(scene, draft, 'reply');
    if (!draft.answers.every(Number.isInteger)) return;
    draft.checked = true;
    saveState();
    renderSituation(scene);
    document.getElementById('checkSituationAnswers').focus();
  });

  const reply = document.getElementById('situationResponse');
  reply?.addEventListener('input', () => {
    draft.response = reply.value;
    saveState();
  });
  document.getElementById('situationHint')?.addEventListener('toggle', event => {
    draft.hint = event.target.open;
    saveState();
  });
  document.getElementById('situationResponseForm')?.addEventListener('submit', event => {
    event.preventDefault();
    const answer = reply.value.trim();
    if (!answer) return reply.focus();
    finishSituation(scene, draft, answer);
  });
  document.getElementById('startSituationSpeech')?.addEventListener('click', startSituationSpeech);
  document.getElementById('trySituationAgain')?.addEventListener('click', () => {
    stopSpeech();
    draft.completed = false;
    saveState();
    renderSituation(scene);
    document.getElementById('situationResponse').focus();
  });
  document.getElementById('sceneRouteHome')?.addEventListener('click', () => openSituationHome());
  document.getElementById('finishSituation')?.addEventListener('click', () => {
    if (scene.vorkurs) {
      const following = VORKURS_SCENES[VORKURS_SCENES.indexOf(scene) + 1];
      return following ? openSituation(following) : openVorkurs();
    }
    const next = nextSituation(scene.level);
    if (next.id === scene.id) openSituationHome(true);
    else openSituation(next);
  });
  app.querySelectorAll('[data-situation-practice]').forEach(button => {
    button.onclick = () => openWordPractice([button.dataset.situationPractice], 'situation');
  });
  bindSpeechButtons(app);
}

function finishSituation(scene, draft, answer) {
  if (!answer.trim()) return;
  stopSituationSpeech();
  stopSpeech();
  draft.response = answer;
  draft.completed = true;
  const score = scene.questions.reduce((total, question, index) => total + Number(draft.answers[index] === question.answer), 0);
  const previous = state.sceneProgress[scene.id] || {};
  const now = Date.now();
  const repeatedResponse = Boolean(draft.savedResult);
  state.sceneProgress[scene.id] = {
    ...previous,
    completedAt: previous.completedAt || now,
    updatedAt: now,
    lastAnswers: [...draft.answers],
    lastScore: score,
    bestScore: Math.max(Number(previous.bestScore || 0), score),
    attempts: Number(previous.attempts || 0) + Number(!repeatedResponse),
    response: {text: answer, updatedAt: now}
  };
  draft.savedResult = true;
  markStudiedToday();
  saveState();
  renderSituation(scene);
  app.querySelector('.situation-feedback')?.focus();
}

window.addEventListener('pagehide', () => {
  stopSituationAudio();
  stopSituationSpeech();
});
