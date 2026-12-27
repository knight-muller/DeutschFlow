const updateCenter = (() => {
  const native = window.AndroidUpdates;
  const version = '0.28.0';
  const key = 'deutschflow.updates';
  const rollback = 'deutschflow.beforeRestore';
  const config = {repo:'knight-muller/DeutschFlow', auto:true, wifi:false, skip:'', last:0};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved.repo === 'string') Object.assign(config, saved);
  } catch (_) {}
  const save = () => localStorage.setItem(key, JSON.stringify(config));
  const byId = id => document.getElementById(id);
  let release = null, manual = false, busy = false, message = '检查 GitHub 正式发布版本';
  const action = () => !release ? '检查新版本' : release.ready ? '备份并安装' : '下载更新';
  function refresh() {
    if (!byId('updateAction')) return;
    byId('updateMessage').textContent = message;
    byId('updateNotes').textContent = release ? describe() : '';
    byId('updateAction').disabled = busy;
    byId('updateAction').textContent = action();
    byId('updateRepo').disabled = busy;
    byId('checkAgain').hidden = !release || busy;
  }
  function describe() {
    return 'v' + release.version + ' · ' + (release.size/1048576).toFixed(1) + ' MB\n' + String(release.notes).slice(0,1500);
  }
  function check(user) {
    if (!native || busy) return;
    manual = user;
    busy = true;
    release = null;
    message = '正在检查更新…';
    refresh();
    native.check(config.repo);
  }
  function download(automatic) {
    busy = true;
    message = '正在连接下载服务器…';
    refresh();
    native.download(automatic);
  }
  function proceed() {
    if (busy) return;
    if (!release) return check(true);
    if (!release.ready) return download(false);
    const data = backup();
    busy = true;
    message = '正在校验并备份…';
    refresh();
    native.install(data);
  }
  function promptUpdate() {
    const modal = document.createElement('dialog');
    modal.className = 'df-update-dialog';
    modal.innerHTML = '<h2>发现新版本</h2><p class="df-notes"></p><button class="primary-btn full"></button><div class="df-buttons"><button class="secondary-btn">稍后提醒</button><button class="secondary-btn">跳过此版本</button></div>';
    modal.querySelector('p').textContent = describe();
    const [go,later,skip] = modal.querySelectorAll('button');
    go.textContent = action();
    go.onclick = () => { modal.close(); setView('profile'); byId('updateAction').scrollIntoView({block:'center'}); proceed(); };
    later.onclick = () => modal.close();
    skip.onclick = () => { config.skip = release.version; save(); modal.close(); };
    modal.onclose = () => modal.remove();
    document.body.append(modal);
    if (typeof modal.showModal === 'function') modal.showModal();
    else { modal.remove(); showToast('发现新版本，请到「我的」查看'); }
  }
  window.updateEvent = (kind, text) => {
    if (kind === 'import') return restore(text);
    if (kind === 'notice') return showToast(text);
    busy = kind === 'progress';
    message = text;
    if (kind === 'current' || kind === 'release') {
      config.last = Date.now();
      save();
    }
    if (kind === 'release') {
      release = JSON.parse(text);
      message = release.ready ? '安装包已校验' : '发现新版本';
      if (!manual && config.skip !== release.version) {
        if (config.wifi && !release.ready) download(true);
        else promptUpdate();
      }
    } else if (kind === 'ready' && release) {
      const downloaded = !release.ready;
      release.ready = true;
      if (downloaded && !manual) promptUpdate();
    } else if (kind === 'waiting' && release) {
      release.ready = false;
      if (!manual) showToast('更新可用，请到「我的」查看');
    }
    refresh();
  };

  // Detect truncated files and accidental edits. This is not an authentication token.
  function checksum(raw) {
    let hash = 2166136261;
    for (let i=0;i<raw.length;i++) hash = Math.imul(hash ^ raw.charCodeAt(i),16777619);
    return (hash >>> 0).toString(16);
  }
  function backup() {
    const data = JSON.stringify(state);
    return JSON.stringify({app:'DeutschFlow',format:1,version,date:new Date().toISOString(),checksum:checksum(data),data});
  }
  function restore(raw) {
    let normalized, pack;
    try {
      pack = JSON.parse(raw);
      if (pack.app !== 'DeutschFlow' || pack.format !== 1 || typeof pack.data !== 'string'
        || checksum(pack.data) !== pack.checksum || !Number.isFinite(Date.parse(pack.date))) throw Error();
      const value = JSON.parse(pack.data, (k,v) => {
        if (['__proto__','constructor','prototype'].includes(k)) throw Error();
        return v;
      });
      for (const field of ['progress','dailyRecords','studyPlan','notes','sceneProgress','grammarProgress']) {
        if (!value[field] || typeof value[field] !== 'object' || Array.isArray(value[field])) throw Error();
      }
      if (Object.values(value.dailyRecords).some(record => !record || typeof record !== 'object')) throw Error();
      normalized = normalizeLearningState({...value,view:'learn',learnSection:'path',sceneUnitId:null});
    } catch (_) { return showToast('备份无效或已损坏，原进度未更改'); }
    if (!confirm('恢复 ' + new Date(pack.date).toLocaleString() + ' 的学习数据？将替换当前进度，请仅使用自己的备份。')) return;
    try {
      localStorage.setItem(rollback, backup());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch (_) { return showToast('存储空间不足，未替换当前进度'); }
    location.reload();
  }
  function exportFile() {
    const raw = backup();
    if (native) return native.backup(raw);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([raw],{type:'application/json'}));
    a.download = 'DeutschFlow-' + dateKey(new Date()) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href),30000);
  }
  function markup() {
    return `<div class="section-title"><h3>${native ? '更新与备份' : '学习数据备份'}</h3><span class="muted">v${version}</span></div>
      <section class="setting-card df-updates">
        ${native ? `<div id="updateMessage" role="status"></div><div id="updateNotes" class="df-notes"></div>
        <button class="primary-btn full" id="updateAction"></button>
        <button class="secondary-btn full" id="checkAgain">重新检查</button>
        <details><summary>自动更新设置</summary>
          <label class="setting-row">启动时自动检查<input type="checkbox" id="updateAuto" ${config.auto?'checked':''}></label>
          <label class="setting-row">非计费 Wi-Fi 下自动下载<input type="checkbox" id="updateWifi" ${config.wifi?'checked':''}></label>
          <label>GitHub 公开仓库<input id="updateRepo" class="search-box" spellcheck="false" value="${escapeHtml(config.repo)}"></label>
          <small>格式为 用户名/仓库名。自动检查最多每 6 小时成功一次，安装前需确认。学习数据不会上传。</small>
        </details>` : ''}
        <div class="df-buttons"><button class="secondary-btn" id="dfSave">导出备份</button><button class="secondary-btn" id="dfLoad">恢复备份</button></div>
        <input hidden type="file" id="dfFile" accept=".json,application/json">
        ${native ? '<button class="secondary-btn full" id="dfSnapshot">恢复安装前备份</button>' : ''}
        ${localStorage.getItem(rollback) ? '<button class="secondary-btn full" id="dfUndo">恢复上一次导入前的进度</button>' : ''}
        <small>包含学习进度、笔记和学习计划，不含录音。备份文件未加密，请妥善保管。</small>
      </section>`;
  }
  function bind() {
    byId('dfSave').onclick = exportFile;
    byId('dfLoad').onclick = () => native ? native.restore(false) : byId('dfFile').click();
    byId('dfFile').onchange = async e => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      if (f.size > 12*1024*1024) return showToast('备份文件过大');
      try { restore(await f.text()); } catch (_) { showToast('无法读取备份'); }
    };
    if (byId('dfUndo')) byId('dfUndo').onclick = () => restore(localStorage.getItem(rollback));
    if (!native) return;
    byId('dfSnapshot').onclick = () => native.restore(true);
    byId('updateAction').onclick = proceed;
    byId('checkAgain').onclick = () => check(true);
    const wifi = byId('updateWifi');
    wifi.disabled = !config.auto;
    byId('updateAuto').onchange = e => { config.auto = e.target.checked; wifi.disabled = !config.auto; save(); };
    wifi.onchange = () => { config.wifi = wifi.checked; save(); };
    byId('updateRepo').onchange = e => {
      const repo = e.target.value.trim();
      if (!/^[a-zA-Z0-9-]+\/[a-zA-Z0-9_][a-zA-Z0-9_.-]*$/.test(repo)) {
        e.target.value = config.repo;
        return showToast('请输入 用户名/仓库名');
      }
      Object.assign(config,{repo,last:0,skip:''});
      save();
      release = null;
      message = '更新源已保存，请检查新版本';
      refresh();
    };
    refresh();
  }
  return {markup,bind,start() {
    if (native && config.auto && (Date.now()-config.last >= 21600000 || Date.now()<config.last)) check(false);
  }};
})();
