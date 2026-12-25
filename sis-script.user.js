// ==UserScript==
// @name         SIS快速回复获取卡片
// @namespace    https://github.com/kingkare/sis-script
// @version      1.3.0
// @description  仅在主题 13583260 手动启动，正常间隔可设置，默认 22 秒。
// @updateURL    https://raw.githubusercontent.com/kingkare/sis-script/main/sis-script.user.js
// @downloadURL  https://raw.githubusercontent.com/kingkare/sis-script/main/sis-script.user.js
// @match        https://*.sexinsex.net/bbs/*
// @match        https://*.sis.xxx/bbs/*
// @match        https://*.1k2k3k.com/bbs/*
// @match        https://*.1g2g3g.com/bbs/*
// @match        https://*.1q1q1q.com/bbs/*
// @match        https://*.1vip2vip.com/bbs/*
// @match        https://*.bluerockcafe.com/bbs/*
// @match        https://*.1h2h3h.com/bbs/*
// @match        https://*.1x2x3x.com/bbs/*
// @match        https://*.1f2f3f.com/bbs/*
// @match        https://*.1c2c3c.com/bbs/*
// @match        https://*.whereismyhotdog.com/bbs/*
// @match        https://*.sis8.net/bbs/*
// @match        https://*.nihao3.net/bbs/*
// @run-at       document-idle
// @noframes
// @grant        none
// ==/UserScript==
(() => {
  'use strict';
  const topic = '13583260';
  function isThread() {
    const u = new URL(location.href);
    const ids = u.searchParams.getAll('tid');
    if (ids.some(id => id !== topic)) return false;
    return u.pathname === '/bbs/viewthread.php' ? ids.length === 1 :
      u.pathname.match(/^\/bbs\/thread-(\d+)-\d+-\d+\.html$/)?.[1] === topic;
  }
  const prefix = 'sis:post-time:';
  const cooldown = 21000;
  function account() {
    const uid = String(window.discuz_uid ?? '');
    return /^[1-9]\d*$/.test(uid) ? uid : 'unknown';
  }
  function mark(uid = account()) {
    const now = String(Date.now());
    localStorage.setItem(prefix + uid, now);
    localStorage.setItem(prefix + 'any', now);
  }
  function record(event) {
    const target = event.target;
    const button = event.type === 'click' ? target.closest('button,input[type="submit"],input[type="button"]') : event.submitter;
    const form = event.type === 'click' ? button?.form : target;
    if (!form?.action) return;
    const dest = new URL(form.action, location.href);
    if (dest.origin !== location.origin || !['reply','newthread'].includes(dest.searchParams.get('action'))) return;
    if (button && !['replysubmit','topicsubmit'].includes(button.name) &&
        !/发表帖子|发表回复|發表帖子|發表回覆|发布主题/.test((button.textContent || button.value || '').replace(/\s/g,''))) return;
    mark();
  }
  const active = 'sis:hua:github:pending';
  const intervalKey = 'sis:hua:github:seconds';
  function seconds() {
    const n = Number(localStorage.getItem(intervalKey));
    return Number.isSafeInteger(n) && n >= 21 && n <= 86400 ? n : 22;
  }
  function limited() {
    return /对不起[，,]您两次发表间隔少于20秒[，,]请不要灌水/.test((document.body.innerText || '').replace(/\s/g, ''));
  }
  function recover() {
    const k = sessionStorage.getItem(active);
    if (!k?.startsWith(`sis:hua:${topic}:github:`)) return false;
    const state = JSON.parse(sessionStorage.getItem(k) || 'null');
    if (!state?.running || !state.pending || Date.now() - state.pending.at > 60000 || !limited()) return false;
    mark(k.split(':').pop());
    state.confirmedAt = 0;
    state.pending = null;
    state.next = Date.now() + 30000;
    state.reason = '论坛限频，等待 30 秒';
    sessionStorage.setItem(k, JSON.stringify(state));
    sessionStorage.removeItem(active);
    location.replace(`/bbs/thread-${topic}-1-1.html`);
    return true;
  }
  if (!isThread()) {
    if (location.pathname === '/bbs/post.php' && new URL(location.href).searchParams.get('tid') === topic) recover();
    return;
  }
  if (recover() || !replyBox()) return;
  document.addEventListener('submit', record, true);
  document.addEventListener('click', record, true);
  const lines = `SIS论坛 2027 跨年活动 · 女优集卡争霸赛，卡神降临，给我多多的女优卡，我要成神
热爱女优，品鉴女优，搜集女优，女优快快出现吧。
热爱女优，品鉴女优，搜集勋章，女优快快到我碗里来吧。
2027 和我一起盖楼集女优卡 【官方专帖 听说进来回复 几率更大】
跨年活动一开，我的卡册又要开始热闹起来了，希望今年手气能比去年好一点。
刚去看了一眼自己的卡册，空位还挺多，接下来就看谁先来报到了。
集卡最有意思的就是不知道下一张是谁，每次打开都像拆小礼物一样。
希望最近运气在线，少来几张重复的，多来几张没见过的新面孔。
大家现在都收集到多少张了？我这边才刚起步，进度有点落后。
每次看到卡册里多一张新卡，成就感一下子就上来了，停不下来。
我先来占个位置许个愿，希望下一张就是我一直想要的那张。
不知道今年会不会有隐藏款，要是有的话那可就太惊喜了。
2027和我一起盖楼集女优卡，听说进来回复 几率更大 来卡 来卡 来卡
2027和我一起盖楼集女优卡，听说进来回复 几率更大 中卡 中卡 中卡
2027和我一起盖楼集女优卡，听说进来回复 几率更大 我要卡 我要卡`.split('\n');
  const uid = account();
  const key = `sis:hua:${topic}:github:${uid}`;
  const opened = Date.now();
  function readyAt() {
    const last = Number(localStorage.getItem(prefix + (uid === 'unknown' ? 'any' : uid)));
    const unknown = Number(localStorage.getItem(prefix + 'unknown'));
    return Math.max(last || opened, unknown || 0) + cooldown;
  }
  const panel = document.createElement('aside');
  panel.style.cssText = 'position:fixed;right:16px;bottom:24px;z-index:2147483647;background:#162538;color:white;padding:14px;border-radius:10px;font:14px/1.8 sans-serif;width:235px';
  panel.innerHTML = '<b>集卡 · 快速回复</b><br><label>间隔 <input type="number" min="21" max="86400" step="1" style="width:75px"> 秒</label> <button type="button" class="apply">保存</button><small style="display:block"></small><div role="status"></div><button type="button">开始</button> <button type="button">停止</button>';
  document.body.append(panel);
  const status = panel.querySelector('div');
  const [apply, start, stop] = panel.querySelectorAll('button');
  const input = panel.querySelector('input');
  const note = panel.querySelector('small');
  input.value = seconds();
  apply.onclick = () => {
    if (!input.value || !input.checkValidity()) {
      note.textContent = '请输入 21–86400 的整数';
      return;
    }
    localStorage.setItem(intervalKey, input.value);
    note.textContent = '已保存：' + seconds() + ' 秒';
    run();
  };
  stop.style.cssText = 'background:#b72531;color:white';
  const read = () => JSON.parse(sessionStorage.getItem(key) || '{"count":0,"bag":[]}');
  const save = s => sessionStorage.setItem(key, JSON.stringify(s));
  function halt(reason) {
    const s = read();
    if (sessionStorage.getItem(active) === key) sessionStorage.removeItem(active);
    s.running = false;
    s.pending = null;
    s.reason = reason;
    save(s);
    start.disabled = false;
    status.textContent = `已确认 ${s.count} 条 · ${reason}`;
  }
  stop.onclick = () => halt('已停止');
  start.onclick = () => {
    const s = read();
    if (s.running) return;
    s.running = true;
    s.next = Math.max(Date.now() + 3000, s.next || 0);
    save(s);
    run();
  };
  function pick(s) {
    if (!s.bag.length) {
      s.bag = lines.map((_, i) => i);
      for (let i = s.bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [s.bag[i], s.bag[j]] = [s.bag[j], s.bag[i]];
      }
      if (s.bag[s.bag.length - 1] === s.last) s.bag.unshift(s.bag.pop());
    }
    s.last = s.bag.pop();
    return lines[s.last];
  }
  const posts = () => [...document.querySelectorAll('[id^="postmessage_"], [id^="postmessage"]')].filter(el => /^postmessage_?\d+$/.test(el.id));
  function normalize(text) { return text.replace(/\s+/g, ''); }
  function replyBox() {
    if (!isThread()) return null;
    // 从页面底部往上找，只接受目标帖的回复表单，不碰标题栏。
    const boxes = [...document.querySelectorAll('textarea')].reverse().filter(el =>
      el.form && el.getClientRects().length && !el.disabled && !el.readOnly &&
      (el.name === 'message' || el.id === 'fastpostmessage' ||
       (/快速回[复覆]主[题題]/.test(normalize(el.form.textContent)) && el.form.querySelectorAll('textarea').length === 1)));
    return boxes.find(el => {
      const action = new URL(el.form.action, location.href);
      const ids = action.searchParams.getAll('tid');
      const hidden = el.form.elements.namedItem('tid');
      if (hidden) ids.push(hidden.value);
      return action.origin === location.origin && action.pathname === '/bbs/post.php' &&
        action.searchParams.get('action') === 'reply' && ids.length > 0 && ids.every(id => id === topic);
    });
  }
  function send(s) {
    const box = replyBox();
    if (!box) return halt('无法核对回复目标');
    const form = box.form;
    if (box.value.trim()) return halt('输入框已有内容，未覆盖');
    if (form.querySelector('input[name*="seccode"],input[name*="secanswer"],input[name*="captcha"]')) return halt('需要人工验证');
    const buttons = [...form.querySelectorAll('button, input[type="submit"], input[type="button"]')]
      .filter(el => !el.disabled && el.getClientRects().length);
    const button = buttons.find(el => /^(发表帖子|發表帖子|发表回复|發表回覆)$/.test(normalize(el.textContent || el.value))) ||
      buttons.find(el => el.id === 'fastpostsubmit' || el.name === 'replysubmit');
    if (!button) return halt('未找到可用的回复按钮');
    const text = pick(s);
    box.value = text;
    box.dispatchEvent(new Event('input', {bubbles:true}));
    box.dispatchEvent(new Event('change', {bubbles:true}));
    if (!read().running || box.value !== text) return halt('已取消提交');
    s.reason = '';
    s.pending = {text, before:posts().map(p => p.id), at:Date.now()};
    s.next = s.pending.at + seconds() * 1000;
    save(s);
    status.textContent = '正在等待回帖确认…';
    sessionStorage.setItem(active, key);
    mark(uid);
    button.click();
  }
  function due(s) {
    return Math.max(s.next || 0, (s.confirmedAt || 0) + seconds() * 1000);
  }
  function tick() {
    const s = read();
    start.disabled = !!s.running;
    if (!s.running) {
      status.textContent = `已确认 ${s.count} 条 · ${s.reason || '未启动'}`;
      return;
    }
    if (account() !== uid) return halt('账号已变化，请刷新页面');
    const p = s.pending;
    if (p) {
      if (recover()) return;
      if (Date.now() - p.at > 30000) return halt('未确认成功，请手动核对');
      const found = posts().some(el => !p.before.includes(el.id) && normalize(el.textContent) === normalize(p.text));
      if (!found) { status.textContent = '等待新回复出现…'; return; }
      mark(uid);
      sessionStorage.removeItem(active);
      s.count++;
      s.pending = null;
      s.confirmedAt = Date.now();
      s.next = 0;
      save(s);
    }
    const ready = readyAt();
    const next = due(s);
    const remain = Math.ceil((Math.max(next, ready) - Date.now()) / 1000);
    if (remain > 0) {
      status.textContent = `已确认 ${s.count} 条 · ${ready > next || s.reason === '论坛限频，等待 30 秒' ? '发帖冷却' : '等待'} ${remain} 秒`;
      return;
    }
    if (!navigator.locks) return halt('浏览器不支持跨标签页互锁');
    // 同一时刻到期的标签页必须串行复查，停止后排队的任务也不能提交。
    navigator.locks.request(prefix + 'submit', () => {
      const current = read();
      if (!current.running || current.pending || account() !== uid) return;
      if (Date.now() >= Math.max(due(current), readyAt())) send(current);
    }).catch(() => halt('提交检查失败，已暂停'));
  }
  function run() {
    try { tick(); } catch (e) { console.error(e); halt('脚本异常，已暂停'); }
  }
  run();
  setInterval(run, 1000);
})();
