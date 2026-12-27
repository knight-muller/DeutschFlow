const FOOTBALL_AUDIO_PATH = 'audio-football/';
const FOOTBALL_PLAYBACK_SPEEDS = [1, 0.85, 0.7];
const FOOTBALL_BROADCASTS = [
  {
    title: '拜仁对柏林联合',
    detail: '拜仁官网 · 1 分 03 秒解说片段',
    url: 'https://fcbayern.com/fcbayerntv/de/video/2020/05/fc-bayern-webradio-kommentatoren-sagen-tor-gegen-union-berlin-voraus'
  },
  {
    title: '1954 年世界杯决赛',
    detail: 'ARD 档案广播 · 1:31:30 听制胜球',
    url: 'https://www.ardsounds.de/episode/urn:ard:section:56c38a2c09df0110/'
  },
  {
    title: '德甲比赛直播',
    detail: 'Sportschau · 比赛日收听单场或多场连线',
    url: 'https://www.sportschau.de/fussball/bundesliga/alle-audiostreams-der-fussball-bundesliga,audiostreams-bundesliga-uebersicht-100.html'
  }
];
let footballAudio = null;
let footballStopAt = null;
let footballCueTimer = 0;
let footballBackView = 'tools';
const footballAnswers = new Map();

function normalizeFootballPreferences(value) {
  const lessons = window.FOOTBALL_COMMENTARIES;
  return {
    episode: lessons.some(item => item.id === value?.episode) ? value.episode : lessons[0].id,
    speed: FOOTBALL_PLAYBACK_SPEEDS.includes(value?.speed) ? value.speed : 1,
    stadium: value?.stadium !== false,
    captions: ['both', 'de', 'none'].includes(value?.captions) ? value.captions : 'both'
  };
}

function footballEntryMarkup(id) {
  return `<button class="football-entry" id="${id}">
    <span class="football-entry-icon" aria-hidden="true">♫</span>
    <span><strong>足球解说</strong><small>真人比赛原声 · 离线跟读</small></span>
    <b aria-hidden="true">›</b>
  </button>`;
}

function openFootball(origin) {
  footballBackView = origin;
  stopSpeech();
  setView('football');
}

function footballTime(seconds) {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function footballPhraseMarkup(phrase) {
  return `<div class="football-word">
    <div><strong lang="de">${escapeHtml(phrase.de)}</strong><span>${escapeHtml(phrase.zh)}</span></div>
    <button type="button" data-football-word="${escapeHtml(phrase.de)}" aria-label="听 ${escapeHtml(phrase.de)}">▶</button>
  </div>`;
}

function renderFootballCommentary() {
  const prefs = state.football;
  const lesson = FOOTBALL_COMMENTARIES.find(item => item.id === prefs.episode);
  const track = window.FOOTBALL_COMMENTARY_AUDIO?.[lesson.id];
  const caption = prefs.captions;
  const duration = track?.duration || 0;
  pageTitle.textContent = '足球解说';
  app.innerHTML = `<div class="football-view">
    <button class="football-back" id="footballBack">‹ ${footballBackView === 'tools' ? '随身听' : '对话'}</button>
    <section class="football-section" aria-labelledby="footballBroadcastTitle">
      <div class="football-section-head">
        <h3 id="footballBroadcastTitle">真人解说</h3>
        <small class="football-broadcast-note">浏览器打开 · 需联网</small>
      </div>
      <div class="football-broadcast-list">
        ${FOOTBALL_BROADCASTS.map(item => `
          <a class="football-broadcast" href="${escapeHtml(item.url)}" rel="noopener noreferrer">
            <span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.detail)}</small></span>
            <span aria-hidden="true">↗</span>
          </a>
        `).join('')}
      </div>
    </section>
    <section class="football-player" aria-labelledby="footballLessonTitle">
      <div class="football-scoreboard">
        <div class="football-score"><span>主队</span><strong>${escapeHtml(lesson.score)}</strong><span>客队</span></div>
        <span class="football-minute">${escapeHtml(lesson.minute)}</span>
      </div>
      <div class="football-player-body">
        <div class="football-now"><h2 id="footballLessonTitle">${escapeHtml(lesson.title)}</h2><span>${escapeHtml(lesson.level)} · 离线模拟解说</span></div>
        <div class="football-transport">
          <button type="button" id="footballPlay" class="football-play" aria-label="播放解说" ${track ? '' : 'disabled'}>▶</button>
          <div class="football-progress">
            <input type="range" id="footballSeek" min="0" max="${duration || 1}" step="0.01" value="0" aria-label="播放进度" disabled>
            <div><span id="footballElapsed">0:00</span><span id="footballDuration">${footballTime(duration)}</span></div>
          </div>
        </div>
        <div class="football-player-options">
          <label for="footballSpeed">语速 <select id="footballSpeed">
            ${FOOTBALL_PLAYBACK_SPEEDS.map(speed => `<option value="${speed}" ${speed === prefs.speed ? 'selected' : ''}>${speed}×</option>`).join('')}
          </select></label>
          <label class="football-switch"><input id="footballStadium" type="checkbox" ${prefs.stadium ? 'checked' : ''}> 球场声</label>
        </div>
        <p id="footballPlayerStatus" class="football-status" role="status">${track ? '' : '本段音频暂不可用。'}</p>
      </div>
    </section>
    <section class="football-section" aria-labelledby="footballEpisodeTitle">
      <h3 id="footballEpisodeTitle">选择片段</h3>
      <div class="football-episodes">
        ${FOOTBALL_COMMENTARIES.map(item => `<button type="button" data-football-episode="${item.id}" aria-pressed="${item.id === lesson.id}"><span>${escapeHtml(item.level)}</span>${escapeHtml(item.title)}</button>`).join('')}
      </div>
    </section>
    <section class="football-section" aria-labelledby="footballSubtitleTitle">
      <div class="football-section-head">
        <h3 id="footballSubtitleTitle">字幕</h3>
        <select id="footballCaptions" aria-label="字幕模式">
          <option value="both" ${caption === 'both' ? 'selected' : ''}>德中对照</option>
          <option value="de" ${caption === 'de' ? 'selected' : ''}>只看德语</option>
          <option value="none" ${caption === 'none' ? 'selected' : ''}>关闭字幕</option>
        </select>
      </div>
      <div class="football-transcript" id="footballTranscript" data-mode="${caption}">
        <p class="football-no-captions">字幕已关闭，可以先听一遍，再试试下方的听力题。</p>
        ${lesson.lines.map((line, index) => `<button class="football-line" type="button" data-football-line="${index}" ${track ? '' : 'disabled'}>
          <span aria-hidden="true">▶</span>
          <span><strong lang="de">${escapeHtml(line.de)}</strong><small>${escapeHtml(line.zh)}</small></span>
        </button>`).join('')}
      </div>
    </section>
    <section class="football-section" aria-labelledby="footballQuestionTitle">
      <h3 id="footballQuestionTitle">听懂了吗？</h3>
      <div class="football-question">
        <p>${escapeHtml(lesson.question.text)}</p>
        <div class="football-answer-options">
          ${lesson.question.options.map((option, index) => `<button type="button" data-football-answer="${index}">${escapeHtml(option)}</button>`).join('')}
        </div>
        <p class="football-status" id="footballAnswerStatus" role="status"></p>
      </div>
    </section>
    <section class="football-section" aria-labelledby="footballWordsTitle">
      <h3 id="footballWordsTitle">解说词汇</h3>
      <div class="football-words">${lesson.words.map(footballPhraseMarkup).join('')}</div>
    </section>
    <details class="football-credits">
      <summary>声音来源</summary>
      <p>离线片段使用 Qwen3‑TTS 合成的德语男声，解说为练习创作的虚构比赛。球场欢呼声取自 huubjeroen 的 goalloop.wav，已剪辑、循环并与人声混音。</p>
      <p>Freesound 录音编号 113698 · CC0 1.0</p>
    </details>
  </div>`;

  document.getElementById('footballBack').onclick = () => setView(footballBackView);
  document.getElementById('footballPlay').onclick = () => toggleFootballAudio(lesson);
  document.querySelectorAll('.football-broadcast').forEach(link => {
    if (!window.AndroidTTS) link.target = '_blank';
    link.onclick = () => {
      if (footballAudio && activeSpeechAudio === footballAudio) footballAudio.pause();
      else stopSpeech();
    };
  });
  const seek = document.getElementById('footballSeek');
  seek.oninput = () => {
    if (!footballAudio) return;
    footballStopAt = null;
    footballAudio.currentTime = Number(seek.value);
    updateFootballPlayer(lesson);
  };
  document.getElementById('footballSpeed').onchange = event => {
    prefs.speed = Number(event.target.value);
    if (footballAudio) setFootballRate(footballAudio);
    saveState();
  };
  document.getElementById('footballStadium').onchange = event => {
    const wasPlaying = Boolean(footballAudio && !footballAudio.paused);
    const position = footballAudio?.currentTime || 0;
    const stopAt = footballStopAt;
    prefs.stadium = event.target.checked;
    saveState();
    if (footballAudio) startFootballAudio(lesson, position, wasPlaying, stopAt);
  };
  document.getElementById('footballCaptions').onchange = event => {
    prefs.captions = event.target.value;
    document.getElementById('footballTranscript').dataset.mode = prefs.captions;
    saveState();
  };
  document.querySelectorAll('[data-football-episode]').forEach(button => {
    button.onclick = () => {
      if (button.dataset.footballEpisode === prefs.episode) return;
      stopFootballAudio();
      prefs.episode = button.dataset.footballEpisode;
      saveState();
      renderFootballCommentary();
      window.scrollTo(0, 0);
    };
  });
  document.querySelectorAll('[data-football-line]').forEach(button => {
    button.onclick = () => {
      const cue = track?.lines[Number(button.dataset.footballLine)];
      if (!cue) return;
      startFootballAudio(lesson, cue.start, true, cue.end);
    };
  });
  document.querySelectorAll('[data-football-word]').forEach(button => {
    button.onclick = () => playFootballWord(button.dataset.footballWord);
  });
  document.querySelectorAll('[data-football-answer]').forEach(button => {
    button.onclick = () => {
      footballAnswers.set(lesson.id, Number(button.dataset.footballAnswer));
      updateFootballAnswer(lesson);
    };
  });
  updateFootballAnswer(lesson);
}

function updateFootballAnswer(lesson) {
  const choice = footballAnswers.get(lesson.id);
  if (choice === undefined) return;
  const incorrect = choice !== lesson.question.answer;
  document.querySelectorAll('[data-football-answer]').forEach(button => {
    const selected = Number(button.dataset.footballAnswer) === choice;
    button.classList.toggle('correct', selected && !incorrect);
    button.classList.toggle('wrong', selected && incorrect);
    button.setAttribute('aria-pressed', String(selected));
  });
  document.getElementById('footballAnswerStatus').textContent = incorrect
    ? '再听一遍，留意解说提到的细节。'
    : `答对了。听到的关键是 ${lesson.question.evidence}`;
}

function setFootballRate(audio) {
  audio.defaultPlaybackRate = state.football.speed;
  audio.playbackRate = state.football.speed;
  audio.preservesPitch = true;
  audio.webkitPreservesPitch = true;
}

function toggleFootballAudio(lesson) {
  if (!footballAudio) return startFootballAudio(lesson, 0, true);
  if (!footballAudio.paused) {
    footballAudio.pause();
    return updateFootballPlayer(lesson);
  }
  if (footballAudio.ended) footballAudio.currentTime = 0;
  footballStopAt = null;
  playFootballAudio(footballAudio, lesson);
}

function playFootballAudio(audio, lesson) {
  if (activeSpeechAudio !== audio) {
    stopSpeech();
    activeSpeechAudio = audio;
  }
  showFootballAudioMessage('');
  audio.play().then(() => updateFootballPlayer(lesson)).catch(() => {
    if (footballAudio === audio) showFootballAudioMessage('播放没有开始，请点播放按钮再试一次。');
  });
}

function updateFootballCueStop(audio) {
  clearTimeout(footballCueTimer);
  if (audio !== footballAudio || footballStopAt === null || audio.paused || audio.seeking) return;
  const remaining = footballStopAt - audio.currentTime;
  if (remaining <= 0.012) {
    footballStopAt = null;
    audio.pause();
    return;
  }
  footballCueTimer = setTimeout(() => updateFootballCueStop(audio), Math.max(20, remaining / audio.playbackRate * 1000));
}

function startFootballAudio(lesson, position, autoplay, stopAt = null) {
  const files = window.FOOTBALL_COMMENTARY_AUDIO?.[lesson.id];
  if (!files) return;
  stopFootballAudio();
  stopSpeech();
  const file = state.football.stadium ? files.stadium : files.clean;
  const audio = new Audio(audioAssetUrl(FOOTBALL_AUDIO_PATH + file));
  footballAudio = audio;
  activeSpeechAudio = audio;
  footballStopAt = stopAt;
  setFootballRate(audio);
  showFootballAudioMessage('');
  if (position > 0) audio.currentTime = position;
  audio.addEventListener('loadedmetadata', () => {
    if (footballAudio !== audio) return;
    audio.currentTime = Math.min(position, audio.duration);
    updateFootballPlayer(lesson);
  }, {once: true});
  for (const event of ['timeupdate', 'playing', 'pause', 'ended', 'seeked', 'ratechange']) {
    audio.addEventListener(event, () => {
      if (footballAudio !== audio) return;
      updateFootballCueStop(audio);
      updateFootballPlayer(lesson);
    });
  }
  audio.addEventListener('error', () => {
    if (footballAudio === audio) showFootballAudioMessage('无法播放此音频。');
  });
  if (autoplay) playFootballAudio(audio, lesson);
}

function updateFootballPlayer(lesson) {
  const audio = footballAudio;
  if (!audio || state.view !== 'football' || state.football.episode !== lesson.id) return;
  const seek = document.getElementById('footballSeek');
  const play = document.getElementById('footballPlay');
  if (!seek || !play) return;
  seek.disabled = !Number.isFinite(audio.duration);
  seek.max = Number.isFinite(audio.duration) ? audio.duration : 1;
  seek.value = audio.currentTime;
  play.textContent = audio.paused ? '▶' : 'Ⅱ';
  play.setAttribute('aria-label', audio.paused ? '播放解说' : '暂停解说');
  document.getElementById('footballElapsed').textContent = footballTime(audio.currentTime);
  document.getElementById('footballDuration').textContent = footballTime(audio.duration);
  const lines = window.FOOTBALL_COMMENTARY_AUDIO[lesson.id].lines;
  const playingCue = lines.findIndex((line, index) => {
    const end = lines[index + 1]?.start || line.end + 0.25;
    return audio.currentTime >= line.start && audio.currentTime < end;
  });
  document.querySelectorAll('[data-football-line]').forEach((button, index) => {
    button.classList.toggle('active', index === playingCue && !audio.ended);
  });
}

function showFootballAudioMessage(message) {
  const status = document.getElementById('footballPlayerStatus');
  if (status) status.textContent = message;
}

function playFootballWord(text) {
  stopFootballAudio();
  updateFootballStoppedPlayer();
  const file = window.FOOTBALL_WORD_AUDIO?.[text];
  if (!file) return speak(text, state.football.speed === 1 ? 1 : 0.65);
  stopSpeech();
  const audio = new Audio(audioAssetUrl(FOOTBALL_AUDIO_PATH + file));
  activeSpeechAudio = audio;
  setFootballRate(audio);
  audio.play().catch(() => {
    if (activeSpeechAudio !== audio) return;
    showFootballAudioMessage('词汇音频暂不可用。');
  });
}

function updateFootballStoppedPlayer() {
  const play = document.getElementById('footballPlay');
  const seek = document.getElementById('footballSeek');
  if (!play || !seek) return;
  play.textContent = '▶';
  play.setAttribute('aria-label', '播放解说');
  seek.value = 0;
  seek.disabled = true;
  document.getElementById('footballElapsed').textContent = '0:00';
  document.querySelectorAll('.football-line.active').forEach(button => button.classList.remove('active'));
}

function stopFootballAudio() {
  const audio = footballAudio;
  footballAudio = null;
  footballStopAt = null;
  clearTimeout(footballCueTimer);
  if (audio) {
    if (activeSpeechAudio === audio) activeSpeechAudio = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }
}
