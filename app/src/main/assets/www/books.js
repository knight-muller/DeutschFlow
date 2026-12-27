const bookTerms = BOOKS.flatMap(lesson => lesson.words);
const bookDays = [2, 7, 15];
let bookAudio, bookPlayer, bookFromWords = false;
function restoreBooks(data = {}) {
  const current = data?.current === 1 ? 1 : 0;
  return {current, sets: [0,1].map(n => {
    const saved = data?.sets?.[n];
    return {lesson: n*10, records: {}, last: [], queue: [], batch: [], ...saved};
  })};
}
function bookEntry() {
  return `<button class="vocabulary-shortcut vorkurs-entry" id="openBooks">
    <span class="vocabulary-shortcut-icon">Aa</span><span><strong>分课词汇 · 选课</strong>
    <small>A1–C1　按课学词 · 先复习再学新词</small></span><b>›</b></button>`;
}
function openBooks(words = false) {
  bookFromWords = words;
  state.publicBooks ||= restoreBooks();
  state.learnSection = 'books';
  setView('learn');
}
function stopBookAudio() {
  if (bookAudio) {
    bookAudio.onended = bookAudio.onerror = null;
    bookAudio.pause();
    bookAudio.removeAttribute('src');
    bookAudio.load();
    bookAudio = null;
  }
  bookPlayer = null;
  stopSpeech();
}
function leaveBook() {
  stopBookAudio();
  if (bookPlayer || document.getElementById('bookTask') || document.getElementById('bookListen')) return renderBooks(true);
  if (bookFromWords) openVocabularyHome();
  else openSituationHome();
}
function bookDue(set, today) {
  return Object.keys(set.records).map(Number).filter(id => {
    const r = set.records[id];
    return r.stage < bookDays.length && today >= r.day + bookDays[r.stage] && today > r.checked;
  });
}
function bookSound(id, ended) {
  const audio = bookAudio ||= new Audio();
  const word = bookTerms[id][0];
  audio.onended = ended || null;
  const failed = () => {
    if (bookAudio !== audio || audio.dataset.word !== word) return;
    audio.onended = null;
    showToast('音频未能加载，请点重听');
    const play = document.getElementById('bookPlay');
    if (play) play.textContent = '重听';
  };
  audio.onerror = failed;
  audio.dataset.word = word;
  audio.src = audioAssetUrl('audio/' + OFFLINE_SPEECH[word]);
  audio.play().catch(error => { if (error.name !== 'AbortError') failed(); });
}
function listenBook(ids, start = 0) {
  let index = start;
  bookPlayer = ids;
  app.innerHTML = `<div class="vocabulary-home" id="bookListen">
    <button class="vocabulary-back" id="bookBack">‹ 分课词汇</button>
    <section class="study-minute-card"><div class="muted" id="bookCounter"></div>
    <h2 lang="de" id="bookNow"></h2><p id="bookMeaning"></p>
    <div class="situation-actions"><button class="secondary-btn" id="bookPrev">上一词</button>
    <button class="primary-btn" id="bookPlay">暂停</button><button class="secondary-btn" id="bookNext">下一词</button></div></section>
    <div class="vocabulary-shortcuts">${ids.map((id,i)=>`<button class="vocabulary-shortcut" data-track="${i}"><span>${i+1}</span><span>${bookTerms[id][0]}<small>${bookTerms[id][1]}</small></span><b>▶</b></button>`).join('')}</div></div>`;
  window.scrollTo(0,0);
  const play = document.getElementById('bookPlay');
  function go(i) {
    index = (i + ids.length) % ids.length;
    const [term, meaning] = bookTerms[ids[index]];
    document.getElementById('bookCounter').textContent = `分课随身听 · ${index+1} / ${ids.length}`;
    document.getElementById('bookNow').textContent = term;
    document.getElementById('bookMeaning').textContent = meaning;
    play.textContent = '暂停';
    bookSound(ids[index], () => {
      if (bookPlayer !== ids) return;
      if (index+1 < ids.length) go(index+1);
      else play.textContent = '重新播放';
    });
  }
  play.onclick = () => {
    if (bookAudio.ended) go(0);
    else if (bookAudio.paused) go(index);
    else {bookAudio.pause();play.textContent = '重听';}
  };
  document.getElementById('bookPrev').onclick = () => go(index-1);
  document.getElementById('bookNext').onclick = () => go(index+1);
  document.getElementById('bookBack').onclick = leaveBook;
  app.querySelectorAll('[data-track]').forEach(el=>el.onclick=()=>go(Number(el.dataset.track)));
  go(index);
}
function renderBooks(menu = false) {
  stopBookAudio();
  const {current, sets} = state.publicBooks;
  const set = sets[current];
  const today = dayOrdinal(dateKey(new Date()));
  const due = bookDue(set,today);
  const lesson = BOOKS[set.lesson];
  const ids = lesson.words.map((_,i)=>set.lesson*15+i);
  const fresh = ids.filter(id => !set.records[id]);
  const outstanding = [...new Set([...due, ...(set.pending ? set.last : [])])];
  const queued = set.queue.length > 0;
  const label = current ? '下册' : '上册';
  pageTitle.textContent = '分课词汇';
  window.scrollTo(0,0);
  if (queued && !menu) return bookQuestion(set);
  const action = queued ? `继续第 ${Math.floor(set.queue[0]/15)+1} 课练习` : outstanding.length ? `先复习 ${outstanding.length} 词` : fresh.length ? `学习新词 · ${Math.min(5,fresh.length)} 个` : '本课已学完 · 再练一次';
  app.innerHTML = `<div class="vocabulary-home book-home">
    <button class="vocabulary-back" id="bookBack">‹ ${bookFromWords ? '词汇与复习' : '学习'}</button>
    <div class="vocabulary-section-title"><h2>分课词汇</h2><span>已学 ${Object.keys(set.records).length} / 150</span></div>
    <div class="situation-levels" style="grid-template-columns:1fr 1fr">
    ${['上册','下册'].map((level,i)=>`<button data-book="${i}" aria-pressed="${current===i}">${level} · 第 ${i*10+1}–${i*10+10} 课</button>`).join('')}</div>
    <select class="search-box" id="lessonPick" aria-label="分课课次">${BOOKS.map((l,i)=>Math.floor(i/10)===current?`<option value="${i}" ${i===set.lesson?'selected':''}>第 ${i+1} 课　${l.title}</option>`:'').join('')}</select>
    <section class="situation-feature"><div class="situation-feature-top"><span>${label} · 本课精选 ${15-fresh.length} / 15</span><span>到期 ${due.length} 词</span></div>
    <h2>${lesson.title}</h2><p>每组 5 词。先复习上一组和到期词，答错的会再出现。学完后第 2、7、15 天复习。</p>
    ${queued?`<p>进行中 · ${set.review?'复习':'新词'} · 还剩 ${set.queue.length} 词</p>`:''}
    <div class="situation-actions"><button class="primary-btn" id="bookStart">${action}</button>
    <button class="secondary-btn" id="bookMode">${set.write?'拼写':'选词'} ⇄</button></div>
    <div class="situation-actions"><button class="secondary-btn" id="listenLesson">听本课</button>
    ${set.last.length?'<button class="secondary-btn" id="listenLast">重听上一组</button>':''}</div></section>
    <div class="vocabulary-section-title"><h2>本课重点词</h2><span>点词朗读</span></div>
    <div class="vocabulary-shortcuts">${ids.map(id=>{
      const r=set.records[id];
      const days=r && r.day+bookDays[r.stage]-today;
      return `<button class="vocabulary-shortcut" data-term="${id}"><span>▶</span><span><strong>${bookTerms[id][0]}</strong><small>${bookTerms[id][1]}</small></span>
      <small>${!r?'未学':r.stage>=3?'已巩固':days<=0?'待复习':days+' 天后'}</small></button>`;
    }).join('')}</div></div>`;
  const redraw = () => {saveState();renderBooks(true);};
  document.getElementById('bookBack').onclick = leaveBook;
  app.querySelectorAll('[data-book]').forEach(el=>el.onclick=()=>{state.publicBooks.current=Number(el.dataset.book);redraw();});
  document.getElementById('lessonPick').onchange=e=>{set.lesson=Number(e.target.value);redraw();};
  document.getElementById('bookMode').onclick=()=>{set.write=!set.write;redraw();};
  document.getElementById('listenLesson').onclick=()=>listenBook(ids);
  document.getElementById('listenLast')?.addEventListener('click',()=>listenBook(set.last));
  app.querySelectorAll('[data-term]').forEach(el=>el.onclick=()=>bookSound(Number(el.dataset.term)));
  document.getElementById('bookStart').onclick=()=>{
    if (!queued) {
      set.review = !!outstanding.length || !fresh.length;
      set.batch = outstanding.length ? outstanding : fresh.length ? fresh.slice(0,5) : ids;
      set.queue = [...set.batch];
      set.retries = [];
      set.preview = !set.review;
    }
    saveState();
    renderBooks();
  };
}

function bookQuestion(set) {
  const id = set.queue[0];
  const [word,zh] = bookTerms[id];
  const lesson = Math.floor(id/15);
  const options = BOOKS[lesson].words.map(w=>w[0]).filter(w=>w!==word);
  for (let i=options.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [options[i],options[j]]=[options[j],options[i]];
  }
  options.length=3;
  options.splice(Math.floor(Math.random()*4),0,word);
  app.innerHTML=`<div class="vocabulary-home" id="bookTask">
    <button class="vocabulary-back" id="bookBack">‹ 分课词汇</button>
    <section class="situation-feature"><div class="situation-feature-top"><span>第 ${lesson+1} 课 · ${set.review?'复习':'新词'}</span><span>还剩 ${set.queue.length} 词</span></div>
    <h2>${zh}</h2>
    <div id="bookBody">${set.preview ? `<h2 lang="de">${word}</h2><button class="secondary-btn" id="sayBook">▶ 再听一次</button>` :
      set.write ? `<form id="bookForm"><p>写出德语，名词带冠词。可用 ae、oe、ue、ss。</p><input required id="bookInput" class="search-box" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="德语拼写"><button class="primary-btn full top-gap">检查答案</button></form>` :
      `<p>选出对应的德语表达</p><div class="vocabulary-home">${options.map((w,i)=>`<button class="secondary-btn" data-answer="${i}">${w}</button>`).join('')}</div>`}
    </div>
    <button id="bookNext" class="primary-btn full top-gap" ${set.preview?'':'hidden'}>试着回忆</button>
    </section></div>`;
  document.getElementById('bookBack').onclick=leaveBook;
  const next=document.getElementById('bookNext');
  if (set.preview) {
    bookSound(id);
    document.getElementById('sayBook').onclick=()=>bookSound(id);
    next.onclick=()=>{set.preview=false;saveState();renderBooks();};
    return;
  }
  const normalize = text => text.normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase()
    .replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue').replaceAll('ß','ss');
  function check(answer) {
    if (!answer.trim()) return;
    const correct = normalize(answer)===normalize(word);
    document.getElementById('bookBody').innerHTML=`<p role="status">${correct?'✓ 正确':'再练一次 · 你选填了 '+escapeHtml(answer)}</p>
      <h2 lang="de">${word}</h2><button class="secondary-btn" id="sayBook">▶ 重听</button>`;
    document.getElementById('sayBook').onclick=()=>bookSound(id);
    bookSound(id);
    next.hidden=false;
    next.textContent=correct && set.queue.length===1?'完成本组':'下一词';
    next.onclick=()=>{
      set.queue.shift();
      if (!correct) {set.queue.push(id); (set.retries ||= []).push(id);}
      else {
        const day=dayOrdinal(dateKey(new Date()));
        const r=set.records[id];
        if (!r) set.records[id]={day,stage:0,checked:day};
        else if (day>r.checked && day>=r.day+bookDays[r.stage]) {
          r.stage++;
          r.checked=day;
        }
      }
      markStudiedToday();
      if (!set.queue.length) {
        if (!set.review) set.last=set.batch;
        set.pending=!set.review;
        showToast(set.review?'复习完成':'已学完本组，可以重听了');
      } else set.preview=!set.review && !set.records[set.queue[0]] && !set.retries?.includes(set.queue[0]);
      saveState();
      renderBooks();
    };
  }
  app.querySelectorAll('[data-answer]').forEach(el=>el.onclick=()=>check(options[el.dataset.answer]));
  document.getElementById('bookForm')?.addEventListener('submit',e=>{e.preventDefault();check(document.getElementById('bookInput').value);});
}
