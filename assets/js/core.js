/* ============================================================
   随海 2.0 · 核心
   状态 / 线索 / 访问记录 / 音频 / 站点外壳 / 慢热异常
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'suihai_archive_v3';
  var DEFAULTS = {
    v: 3,
    stage: 0,
    tide: 0,
    clues: [],
    clueTimes: {},
    visited: {},
    threadsRead: [],
    searches: [],
    flags: {},
    endings: [],
    firstVisit: 0,
    lastVisit: 0
  };

  function merge(base, extra) {
    var out = JSON.parse(JSON.stringify(base));
    if (!extra || typeof extra !== 'object') return out;
    Object.keys(extra).forEach(function (k) {
      var v = extra[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object') out[k] = merge(out[k], v);
      else if (v !== undefined) out[k] = v;
    });
    return out;
  }

  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) {}
    var parsed = null;
    try { parsed = raw ? JSON.parse(raw) : null; } catch (e) {}
    var s = merge(DEFAULTS, parsed || {});
    if (!Array.isArray(s.clues)) s.clues = [];
    if (!s.clueTimes || typeof s.clueTimes !== 'object') s.clueTimes = {};
    if (!Array.isArray(s.threadsRead)) s.threadsRead = [];
    if (!Array.isArray(s.searches)) s.searches = [];
    if (!Array.isArray(s.endings)) s.endings = [];
    if (!s.visited || typeof s.visited !== 'object') s.visited = {};
    if (!s.flags || typeof s.flags !== 'object') s.flags = {};
    if (!s.firstVisit) s.firstVisit = Date.now();
    return s;
  }

  var state = load();

  function save() {
    state.lastVisit = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  function param(name, def) {
    try {
      var v = new URLSearchParams(location.search).get(name);
      return v === null ? (def === undefined ? null : def) : v;
    } catch (e) { return def === undefined ? null : def; }
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
      pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }
  function clock(d) {
    d = d || new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /* ---------------- 线索 / 阶段 / 访问 ---------------- */
  var CLUES = (window.SH_CLUES && window.SH_CLUES.clues) || [];
  var CLUE_MAP = {};
  CLUES.forEach(function (c) { CLUE_MAP[c.id] = c; });

  function hasClue(id) { return state.clues.indexOf(id) !== -1; }
  function clueCount() { return state.clues.length; }
  function mainClues() { return CLUES.filter(function (c) { return c.main; }); }
  function mainFound() { return mainClues().filter(function (c) { return hasClue(c.id); }).length; }

  function grantClue(id, silent) {
    var c = CLUE_MAP[id];
    if (!c) return false;
    if (hasClue(id)) return false;
    state.clues.push(id);
    if (!state.clueTimes) state.clueTimes = {};
    state.clueTimes[id] = Date.now();
    save();
    // 不弹出“获得线索”提示：资料只在调查面板与浏览记录中累积。
    return true;
  }

  function stageName(n) {
    var names = ['序章 · 一封定时邮件', '第一章 · 旧手机', '第二章 · 两份名单',
      '第三章 · 公开资料的缝', '第四章 · 管理员后台', '第五章 · 许渡', '第六章 · 许渡是谁'];
    return names[n] || names[0];
  }

  function advanceStage(n) {
    n = Math.max(0, Math.min(6, n));
    if (n > state.stage) {
      state.stage = n;
      save();
      document.body.classList.remove('stage-0', 'stage-1', 'stage-2', 'stage-3', 'stage-4', 'stage-5', 'stage-6');
      document.body.classList.add('stage-' + n);
      return true;
    }
    return false;
  }

  function visit(pageId) {
    if (!state.visited[pageId]) state.visited[pageId] = { n: 0, first: Date.now(), last: 0 };
    state.visited[pageId].n += 1;
    state.visited[pageId].last = Date.now();
    save();
    return state.visited[pageId].n;
  }

  function visitCount(pageId) {
    return (state.visited[pageId] && state.visited[pageId].n) || 0;
  }

  function readThread(id) {
    if (state.threadsRead.indexOf(id) === -1) { state.threadsRead.push(id); save(); return true; }
    return false;
  }

  function flag(k, v) {
    if (v === undefined) return !!state.flags[k];
    state.flags[k] = v; save();
  }

  function addSearch(site, q, n) {
    state.searches.unshift({ site: site, q: q, n: n, t: Date.now() });
    state.searches = state.searches.slice(0, 30);
    save();
  }

  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.href = 'index.html';
  }

  /* ---------------- 提示条 ---------------- */
  function toast(msg, kind) {
    var box = document.getElementById('sh-toast');
    if (!box) {
      box = document.createElement('div');
      box.id = 'sh-toast';
      box.className = 'sh-toast';
      document.body.appendChild(box);
    }
    var item = document.createElement('div');
    item.className = 'sh-toast-item' + (kind ? ' is-' + kind : '');
    item.innerHTML = msg;
    box.appendChild(item);
    setTimeout(function () { item.classList.add('out'); }, 4200);
    setTimeout(function () { if (item.parentNode) item.parentNode.removeChild(item); }, 5200);
  }

  /* ---------------- 站点外壳 ---------------- */
  function headArchive(active, title, sub) {
    var items = [
      ['index.html', '资料备份', 'home'],
      ['forum.html', '海边人家', 'forum'],
      ['village.html', '南岙村官网', 'gov'],
      ['chat.html', '渔讯备份', 'chat'],
      ['investigate.html', '调查面板', 'invest']
    ];
    return '<div class="arc-head"><div class="in">' +
      '<div class="arc-brand"><span class="arc-mark">南岙村</span><span class="arc-name">网络资料备份</span></div>' +
      '<div class="arc-nav">' + items.map(function (it) {
        return '<a href="' + it[0] + '"' + (it[2] === active ? ' class="on"' : '') + '>' + it[1] + '</a>';
      }).join('') + '</div>' +
      '<div class="arc-meta">' + (title ? '<b>' + title + '</b>' : 'RECOVERY 2014-06-08') + '</div>' +
      '</div>' + (sub ? '<div class="arc-sub"><div class="in">' + sub + '</div></div>' : '') + '</div>';
  }

  function footArchive() {
    return '<div class="arc-foot"><div class="in">' +
      '<span>南岙村网络资料备份 · 恢复于 2014-06-08 · 本页为虚构作品</span>' +
      '<span><a href="index.html">资料目录</a> <a href="investigate.html">调查面板</a> <a href="sitemap.html">网站地图</a> <a href="about.html">说明</a></span>' +
      '</div></div>';
  }

  function headForum(active) {
    var boards = [
      ['forum.html', '全部', 'all'],
      ['forum.html?board=notice', '论坛公告', 'notice'],
      ['forum.html?board=life', '村民生活', 'life'],
      ['forum.html?board=sea', '海上见闻', 'sea'],
      ['forum.html?board=fishery', '渔讯交流', 'fishery'],
      ['forum.html?board=chat', '闲聊灌水', 'chat'],
      ['forum.html?board=custom', '民俗活动', 'custom'],
      ['forum.html?board=lost', '失物招领', 'lost'],
      ['forum.html?board=old', '历史旧帖', 'old']
    ];
    return '<div class="bbs-topbar"><div class="in">' +
      '<span class="today">2014年6月8日 星期日</span>' +
      '<span class="toplinks"><a href="index.html">资料目录</a><a href="investigate.html">调查面板</a><a href="admin.html">管理入口</a></span>' +
      '</div></div>' +
      '<div class="bbs-head"><div class="in">' +
        '<div class="bbs-brand"><div><div class="bbs-logo">海边人家</div>' +
        '<div class="bbs-sub">南岙村 · 渔民生活社区 &nbsp;/&nbsp; 渔村旧事 · 随海记忆</div></div></div>' +
        '<form class="bbs-search" action="forum.html" method="get" role="search">' +
          '<input type="search" name="q" placeholder="检索被删除的隐藏旧帖" aria-label="搜索隐藏旧帖">' +
          '<button type="submit">搜索</button>' +
          '<span class="bbs-search-tip">当前在线 1 人（你）</span>' +
        '</form>' +
      '</div></div>' +
      '<div class="bbs-nav"><div class="in">' + boards.map(function (b) {
        return '<a href="' + b[0] + '"' + (b[2] === active ? ' class="on"' : '') + '>' + b[1] + '</a>';
      }).join('') + '</div></div>';
  }

  function headGov(active) {
    var nav = [
      ['village.html', '首页', 'home'], ['village.html#about', '村庄概况', 'about'],
      ['village.html#history', '历史文化', 'history'], ['village.html#news', '活动公告', 'news'],
      ['notices.html', '公告归档', 'archive'], ['village.html#photos', '影像南岙', 'photos'],
      ['village.html#people', '机构人员', 'people'], ['village.html#contact', '联系我们', 'contact']
    ];
    return '<div class="gov-topbar"><div class="in">' +
      '<span class="today">2014年6月8日 星期日 &nbsp;|&nbsp; 农历五月初十</span>' +
      '<span><a href="index.html">资料目录</a><a href="village.html">设为首页</a><a href="notices.html">公告归档</a><a href="village.html#contact">联系我们</a></span>' +
      '</div></div>' +
      '<div class="gov-head"><div class="in">' +
        '<div class="gov-brand"><span class="logo"><img src="assets/img/logo.png" alt="南岙村村徽"></span>' +
        '<div><h1>南岙村 · 官方网站</h1><div class="en">Nanao Village Official Website</div>' +
        '<div class="slogan">靠海吃海 · 敬海护海</div></div></div>' +
        '<div class="head-photo"><img src="assets/img/header-strip.jpg" alt="南岙村海岸线"><div class="tagline">村域面积 1.8 平方公里 · 海岸线 3.2 公里</div></div>' +
      '</div></div>' +
      '<div class="gov-nav"><div class="in">' + nav.map(function (n) {
        return '<a href="' + n[0] + '"' + (n[2] === active ? ' class="on"' : '') + '>' + n[1] + '</a>';
      }).join('') + '</div></div>';
  }

  function footGov() {
    return '<div class="gov-foot gov-foot-real">' +
      '<div class="gf-main">' +
        '<div class="gf-col"><b>主办单位</b><span>南岙村村民委员会</span><span>南岙村民俗保护协会</span></div>' +
        '<div class="gf-col"><b>联系方式</b><span>地址：东海岸半岛南端 · 南岙村中心街 1 号</span><span>电话：0000-00000000</span><span>邮箱：admin@nanao-village.gov.cn</span></div>' +
        '<div class="gf-col"><b>网站维护</b><span>南岙村信息服务中心</span><span>更新时间：2014-06-08</span><span>建议使用 IE8 及以上浏览器浏览</span></div>' +
      '</div>' +
      '<div class="gf-links"><a href="village.html">网站首页</a> | <a href="village.html#about">村庄概况</a> | <a href="village.html#history">历史文化</a> | <a href="notices.html">公告归档</a> | <a href="village.html#photos">影像南岙</a> | <a href="village.html#people">机构人员</a> | <a href="village.html#contact">联系我们</a></div>' +
      '<div class="gf-copy">南岙村官方网站 · 版权所有 &nbsp;·&nbsp; 本站为虚构作品中的网页，所载机构、人物与事件均不存在 &nbsp;·&nbsp; 友情链接：<a href="forum.html">海边人家论坛</a></div>' +
      '</div>';
  }

  function headAdmin(active, simple) {
    var links = [
      ['panel.html', '控制面板', 'overview'],
      ['panel.html?m=deleted', '删帖记录', 'deleted'],
      ['panel.html?m=users', '用户记录', 'users'],
      ['panel.html?m=access', '访问日志', 'access'],
      ['panel.html?m=files', '附件目录', 'files'],
      ['panel.html?m=restore', '文件恢复', 'restore'],
      ['panel.html?m=perm', '权限异常', 'perm'],
      ['panel.html?m=db', '旧版数据库', 'db']
    ];
    if (simple) {
      return '<div class="bk-topbar"><div class="in"><span>南岙村网站管理系统 · 管理员登录</span><span><a href="index.html">资料目录</a><a href="forum.html">返回论坛</a></span></div></div>';
    }
    return '<div class="bk-topbar"><div class="in">' +
      '<span>南岙村网站管理系统 <span class="who">管理员：<b>admin</b></span></span>' +
      '<span><a href="panel.html">控制面板</a><a href="forum.html">返回论坛</a><a href="admin.html?logout=1">退出</a></span>' +
      '</div></div>' +
      '<div class="bk-nav"><div class="in">' + links.map(function (l) {
        return '<a href="' + l[0] + '"' + (active === l[2] ? ' class="on"' : '') + '>' + l[1] + '</a>';
      }).join('') + '</div></div>';
  }

  /* ---------------- 阶段视觉 ---------------- */
  function syncStage() {
    document.body.classList.add('stage-' + state.stage);
    if (state.stage >= 3) document.body.classList.add('unstable');
  }

  function unlocked() { return !!state.flags.phoneRead; }
  function setUnlocked() {
    if (state.flags.phoneRead) return false;
    state.flags.phoneRead = true;
    state.flags.phoneReadAt = Date.now();
    save();
    return true;
  }

  function checkStageFromClues() {
    if (S_endingsStarted()) advanceStage(6);
    else if (state.flags.allRequiredRead) advanceStage(5);
    else if (state.flags.loggedIn) advanceStage(Math.max(4, state.stage));
    else if (unlocked()) advanceStage(Math.max(1, state.stage));
    if (hasClue('CLUE-004') || hasClue('CLUE-006')) advanceStage(Math.max(2, state.stage));
    if (hasClue('CLUE-017') || hasClue('CLUE-018')) advanceStage(Math.max(3, state.stage));
  }
  function S_endingsStarted() { return !!(state.flags.endingStarted || (state.endings && state.endings.length)); }

  function init() {
    if (!state.firstVisit) { state.firstVisit = Date.now(); save(); }
    state.lastVisit = Date.now();
    syncStage();
  }

  window.SH = {
    state: state, save: save, param: param, esc: esc, stamp: stamp, clock: clock,
    clues: CLUES, hasClue: hasClue, grantClue: grantClue, clueCount: clueCount,
    mainClues: mainClues, mainFound: mainFound, clueMap: CLUE_MAP,
    stageName: stageName, advanceStage: advanceStage, checkStage: checkStageFromClues,
    unlocked: unlocked, setUnlocked: setUnlocked,
    visit: visit, visitCount: visitCount, readThread: readThread, flag: flag, addSearch: addSearch,
    reset: reset, toast: toast,
    headArchive: headArchive, footArchive: footArchive, footGov: footGov,
    headForum: headForum, headGov: headGov, headAdmin: headAdmin,
    init: init
  };
  init();
})();
