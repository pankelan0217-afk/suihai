/* ============================================================
   随海 2.0 · 页面渲染引擎
   ============================================================ */
(function () {
  'use strict';

  var SH = window.SH;
  var S = SH.state;
  var A = window.SH_ARCHIVE;
  var G = window.SH_GOV || { notices: [], years: [], population: [], volunteers: [], photos: [], people: [], history: [], contradictions: [] };
  var C = window.SH_CLUES;
  var app = document.getElementById('app');

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return SH.esc(s); }

  /* 站内检索会用到的词：正文里只做轻微加粗，不做颜色 / 下划线提示 */
  /* 正文里会轻微加粗的可检索词。只保留与剧情解谜相关的词；
     地点、台阶等泛用词不再加粗。 */
  var KEY_TERMS = ['林望潮', '许渡', '师公', '林汐', '阿礁', '阿海', '名单', '太牢', '少牢', '卷轴', '夹层', '第十三代', '名录', '祭册'];
  /* 只有这些加粗关键词能调出隐藏旧帖；其他关键词只检索公开帖子。 */
  var HIDDEN_REVEAL_KEYS = ['师公', '林汐', '阿海', '太牢', '少牢'];
  function hiddenRevealKey(q) {
    var nq = norm(q);
    return HIDDEN_REVEAL_KEYS.some(function (k) { return norm(k) === nq; });
  }
  function markKeys(html) {
    var used = 0;
    for (var i = 0; i < KEY_TERMS.length && used < 3; i++) {
      var k = KEY_TERMS[i];
      var at = html.indexOf(k);
      if (at === -1) continue;
      html = html.slice(0, at) + '<b class="kwb">' + k + '</b>' + html.slice(at + k.length);
      used++;
    }
    return html;
  }
  /* 先转义，再放行作者写死的站内 <a>，最后做检索词加粗 */
  function restoreLinks(s) {
    return s.replace(/&lt;a href=&quot;([^&"]*)&quot;&gt;([\s\S]*?)&lt;\/a&gt;/g, function (m, href, text) {
      if (!/^[a-z0-9._-]+\.html(\?[a-z0-9=&_%.-]*)?$/i.test(href)) return m;
      return '<a href="' + href + '">' + text + '</a>';
    });
  }
  function rich(t) { return markKeys(restoreLinks(esc(t))); }
  function richNl(t) { return rich(t).replace(/\n/g, '<br>'); }

  function paras(t) { return String(t == null ? '' : t).split('\n').map(function (x) { return '<p>' + rich(x) + '</p>'; }).join(''); }
  function nl(t) { return String(t == null ? '' : t).replace(/\n/g, '<br>'); }

  var BOARDS = [
    { id: 'notice', name: '论坛公告', desc: '站务与管理员公告' },
    { id: 'life', name: '村民生活', desc: '家长里短，柴米油盐' },
    { id: 'sea', name: '海上见闻', desc: '出海、风浪、鱼汛与旧事' },
    { id: 'fishery', name: '渔讯交流', desc: '船、网、潮水与码头' },
    { id: 'chat', name: '闲聊灌水', desc: '随便聊聊' },
    { id: 'custom', name: '民俗活动', desc: '随海、祠堂、节庆' },
    { id: 'lost', name: '失物招领', desc: '丢了东西来这里说一声' },
    { id: 'old', name: '历史旧帖', desc: '2011 年以前的旧帖' }
  ];
  function boardName(id) {
    var b = null; BOARDS.forEach(function (x) { if (x.id === id) b = x; });
    return b ? b.name : '论坛';
  }

  function allThreads() {
    var story = window.SH_FORUM_STORY || [];
    var life = window.SH_FORUM_LIFE || [];
    // 只保留已发现的隐藏帖
    function keep(t) { return !t.hidden || foundHidden().indexOf(t.id) !== -1; }
    return story.filter(keep).concat(life.filter(keep));
  }
  function allRawThreads() {
    return (window.SH_FORUM_STORY || []).concat(window.SH_FORUM_LIFE || []);
  }
  function threadById(id) {
    var out = null;
    allRawThreads().concat(A.epilogue).forEach(function (t) { if (t.id === id) out = t; });
    return out;
  }
  function foundHidden() {
    var f = S.flags.foundHidden;
    return Array.isArray(f) ? f : [];
  }
  function markHidden(id) {
    var f = foundHidden();
    if (f.indexOf(id) === -1) { f.push(id); S.flags.foundHidden = f; SH.save(); return true; }
    return false;
  }
  function hiddenThreads() { return allRawThreads().filter(function (t) { return t.hidden; }); }
  function hiddenFoundCount() { return foundHidden().length; }

  function textOf(t) {
    return (t.title || '') + ' ' + (t.body || '') + ' ' + (t.rules ? t.rules.join(' ') : '') + ' ' +
      (t.replies || []).map(function (r) { return r.text || ''; }).join(' ');
  }
  function norm(s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); }

  function searchForum(q) {
    var res = { visible: [], hidden: [] };
    var nq = norm(q);
    if (!nq) return res;
    allRawThreads().forEach(function (t) {
      if (!t.hidden) { if (norm(textOf(t)).indexOf(nq) !== -1) res.visible.push(t); return; }
      if (!hiddenRevealKey(q)) return;
      var hit = (t.keys || []).some(function (k) {
        var nk = norm(k);
        return HIDDEN_REVEAL_KEYS.indexOf(k) !== -1 && nk === nq;
      });
      if (hit) res.hidden.push(t);
    });
    return res;
  }

  function userLine(name) {
    var u = { '海风不咸': '注册会员', '退潮之后': '注册会员', '阿礁': '中级会员', '拾贝': '高级会员', '路过码头': '注册会员', '新来的': '新手上路', '灶台边': '中级会员', '浪里白条': '中级会员', '旧手机': '注册会员', 'admin': '论坛管理员', '协会办公室': '认证机构', '匿名': '游客', '老渔民': '资深会员', '修志小组': '认证机构', '签到君': '注册会员', '村委会': '认证机构', '陈海生': '村委会', '林国栋': '协会理事', '陈月娥': '村妇女主任', '小学王老师': '注册会员', '修船老陈': '中级会员', '海雾预报': '注册会员', '路见不平': '注册会员', '灌水小张': '注册会员', '小卖部阿珍': '注册会员', '医生老林': '注册会员', '海风': '注册会员' };
    return u[name] || '注册会员';
  }
  function avatar(name) {
    var map = { admin: '管', '退潮之后': '汐', '海风不咸': '海', '阿礁': '礁', '拾贝': '贝', '灶台边': '灶', '路过码头': '过', '新来的': '新', '浪里白条': '浪', '旧手机': '旧', '老渔民': '渔', '协会办公室': '协', '修志小组': '志', '匿名': '？', '签到君': '签', '村委会': '村', '陈海生': '陈', '林国栋': '林', '陈月娥': '娥', '小学王老师': '王', '修船老陈': '陈', '海雾预报': '雾', '路见不平': '路', '灌水小张': '张', '小卖部阿珍': '珍', '医生老林': '林' };
    var ch = map[name] || (name || '客').slice(0, 1);
    var cls = name === 'admin' ? ' avatar admin' : ' avatar';
    return '<div class="' + cls.trim() + '" aria-hidden="true">' + esc(ch) + '</div>';
  }
  function userCol(name) {
    return '<div class="post-user">' + avatar(name) +
      '<div class="u-name">' + esc(name) + (name === 'admin' ? '<span class="admin-badge">管理</span>' : '') + '</div>' +
      '<div class="u-title">' + esc(userLine(name)) + '</div>' +
      '<div class="u-stat">帖子：' + (name === 'admin' ? 999 : 20 + (name.length * 17) % 400) + '<br>注册：2010-0' + (2 + name.length % 4) + '-1' + name.length % 9 + '</div></div>';
  }

  function grant(id) { if (id) SH.grantClue(id); SH.checkStage(); }

  /* ============================================================
     解锁：读完渔讯里林汐与阿礁的聊天后，论坛与官网同时开放
     ============================================================ */
  function lockedPage(title, desc, extra) {
    app.className = '';
    app.innerHTML = SH.headArchive('', '', '访问受限') +
      '<div class="arc-body"><div class="arc-hero">' +
        '<div class="arc-kicker">ACCESS PENDING · 需要先校验旧手机</div>' +
        '<h1>' + esc(title || '这部分资料还没解锁') + '</h1>' +
        '<p class="arc-p">' + esc(desc || '恢复小组的校验顺序是：先读取旧手机里的渔讯备份，再开放论坛与官网快照。') + '</p>' +
        (extra ? '<p class="arc-p">' + esc(extra) + '</p>' : '') +
        '<div class="arc-actions"><a class="arc-btn" href="chat.html?c=linxi">打开渔讯 · 林汐</a>' +
        '<a class="arc-btn ghost" href="index.html">回到资料目录</a></div>' +
      '</div></div>' + SH.footArchive();
  }
  function requireUnlocked() {
    if (SH.unlocked()) return true;
    lockedPage('请先读取渔讯备份', '旧手机里有一段林汐与阿礁的聊天。读过之后，论坛与官网快照才会同时开放。');
    return false;
  }

  /* ============================================================
     后台必读档案进度
     ============================================================ */
  function requiredDossiers() {
    return (A.dossiers || []).filter(function (d) { return d.required; });
  }
  function readDossiers() {
    var r = S.flags.readDossiers;
    return Array.isArray(r) ? r : [];
  }
  function markDossierRead(id) {
    var r = readDossiers();
    if (r.indexOf(id) === -1) { r.push(id); S.flags.readDossiers = r; SH.save(); }
  }
  function allRequiredRead() {
    var req = requiredDossiers();
    if (!req.length) return false;
    var r = readDossiers();
    return req.every(function (d) { return r.indexOf(d.id) !== -1; });
  }
  function dossierRead(id) { return readDossiers().indexOf(id) !== -1; }

  /* “许渡是谁？”弹窗：读完所有必读档案后出现一次 */
  function maybeAskXudu() {
    if (S.flags.xuduAsked) return;
    if (!allRequiredRead()) return;
    S.flags.allRequiredRead = true;
    S.flags.xuduAsked = true;
    S.flags.endingStarted = true;
    SH.save();
    SH.advanceStage(5);
    var q = A.endingFlow.question;
    var old = document.querySelector('.xudu-modal');
    if (old) old.parentNode.removeChild(old);
    var modal = document.createElement('div');
    modal.className = 'xudu-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = '<div class="xm-box"><div class="xm-kicker">' + esc(q.kicker) + '</div>' +
      '<h2>' + esc(q.title) + '</h2><p>' + esc(q.text) + '</p>' +
      '<div class="xm-options">' + q.options.map(function (o) {
        return '<a class="xm-opt" href="' + esc(o.href) + '"><b>' + esc(o.label) + '</b><span>' + esc(o.note || '') + '</span></a>';
      }).join('') + '</div>' +
      '<p class="xm-tiny">选择后无法撤销。建议先确认已读完 8 份必读档案。</p></div>';
    document.body.appendChild(modal);
  }

  function xuduWarning(text) {
    var old = document.querySelector('.xudu-modal');
    if (old) old.parentNode.removeChild(old);
    var modal = document.createElement('div');
    modal.className = 'xudu-modal is-quiet';
    modal.setAttribute('role', 'alertdialog');
    modal.innerHTML = '<div class="xm-box xm-quiet"><p class="xm-warn">' + esc(text) + '</p>' +
      '<p class="xm-tiny">缓存记录已被锁定。继续阅读，或返回帖子列表。</p>' +
      '<button type="button" class="xm-close">关闭</button></div>';
    document.body.appendChild(modal);
    modal.querySelector('.xm-close').addEventListener('click', function () { modal.parentNode.removeChild(modal); });
  }

  /* ============================================================
     档案特殊块渲染
     ============================================================ */
  function dossierTable(t) {
    return '<table class="doc-table"><thead><tr>' + (t.head || []).map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + (t.rows || []).map(function (r) {
        return '<tr>' + r.map(function (c) { return '<td>' + rich(c) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }
  function dossierRevision(rev) {
    var changed = rev.changed || '';
    function namesHtml(v) {
      return (v.names || []).map(function (n) {
        return '<span class="rev-name' + (n === changed ? ' is-changed' : '') + '">' + esc(n) + '</span>';
      }).join('、');
    }
    return '<div class="rev-block" data-rev="0">' +
      '<div class="rev-tabs"><button type="button" class="rev-tab on" data-ver="0">首发版本</button><button type="button" class="rev-tab" data-ver="1">现行版本</button>' +
        '<button type="button" class="rev-diff">显示改动</button></div>' +
      '<div class="rev-page">' +
        '<h3>2014 年随海节志愿者名单公示</h3>' +
        '<div class="rev-sub">发布日期：2014 年 5 月 30 日</div>' +
        '<p class="rev-names" data-before="' + esc(namesHtml(rev.before)) + '" data-after="' + esc(namesHtml(rev.after)) + '">' + namesHtml(rev.before) + '</p>' +
        '<p class="rev-note" data-before="' + esc(rev.before.note) + '" data-after="' + esc(rev.after.note) + '">' + esc(rev.before.note) + '</p>' +
        '<div class="rev-flag">' + esc(rev.meta[0][1]) + '</div>' +
      '</div>' +
      '<table class="doc-table rev-meta"><tbody>' + (rev.meta || []).map(function (m) {
        return '<tr><th>' + esc(m[0]) + '</th><td>' + rich(m[1]) + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  function setupRevision(root) {
    var block = root.querySelector('.rev-block');
    if (!block) return;
    var names = block.querySelector('.rev-names');
    var note = block.querySelector('.rev-note');
    var flag = block.querySelector('.rev-flag');
    var tabs = $$('.rev-tab', block);
    var diff = block.querySelector('.rev-diff');
    var ver = 0, shown = false;
    function paint() {
      tabs.forEach(function (t) { t.classList.toggle('on', Number(t.getAttribute('data-ver')) === ver); });
      var baseNames = names.getAttribute(ver ? 'data-after' : 'data-before') || '';
      if (shown && ver === 1) {
        baseNames += ' <span class="rev-name is-changed is-removed">林汐（已删除）</span>';
      }
      names.innerHTML = baseNames;
      note.textContent = note.getAttribute(ver ? 'data-after' : 'data-before') || '';
      flag.textContent = ver ? '现行版本 · 名单五人' : '首发版本 · 名单六人';
      block.classList.toggle('show-diff', shown);
      diff.textContent = shown ? '隐藏改动' : '显示改动';
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { ver = Number(t.getAttribute('data-ver')); paint(); });
    });
    diff.addEventListener('click', function () { shown = !shown; paint(); });
    paint();
  }
  function setupArchiveLinks(root) {
    $$('.dossier-jump', root).forEach(function (a) {
      if (a.getAttribute('data-read') === '0') { a.classList.add('is-locked'); a.removeAttribute('href'); }
    });
  }


  /* ============================================================
     序章
     ============================================================ */
  function pagePrologue() {
    SH.visit('prologue');
    SH.advanceStage(0);
    var logs = [
      ['2014-06-08 00:00', '系统', '停止服务，归档旧论坛数据'],
      ['2014-06-08 00:03', 'admin', '尝试清除访问日志（失败）'],
      ['2014-09-12 10:22', '恢复小组', '从旧服务器镜像中提取 13,204 个文件'],
      ['2019-11-03 16:40', '恢复小组', '从损坏的备份中恢复论坛数据库（部分）'],
      ['2024-07-18 09:11', '恢复小组', '发现未列入目录的文件夹 /data/2014/'],
      ['——', '系统', '该文件夹的最后修改时间无法读取']
    ];
    var dir = [
      ['forum.html', '海边人家 · 论坛备份', '主题 ' + ((window.SH_FORUM_STORY || []).length + (window.SH_FORUM_LIFE || []).length) + ' · 帖子 1,204 · 最后归档 2014-06-08', '可访问'],
      ['village.html', '南岙村官方网站 · 快照', '页面 8 · 公告 20 · 最后更新 2014-06-08', '可访问'],
      ['chat.html', '渔讯 · 聊天记录备份', '联系人 5 · 备份者：旧手机', '部分恢复'],
      ['admin.html', '网站管理系统 · 镜像', '管理员入口 · 需要访问凭据', '受限'],
      ['dossier.html', '未编目档案', '13 份 · 来源不明', '需权限']
    ];
    app.className = '';
    app.innerHTML = SH.headArchive('home', '', '2014-06-08 · 资料恢复记录') +
      '<div class="arc-body">' +
        '<div class="arc-hero">' +
          '<div class="arc-kicker">RECOVERY RECORD · NANAO / 2014</div>' +
          '<h1>南岙村网络资料备份</h1>' +
          '<div class="arc-subtitle">2014年6月8日 · 资料恢复记录</div>' +
          '<p class="arc-lead">这份资料来自一台已经停止维护多年的旧服务器。</p>' +
          '<p class="arc-p">服务器最初属于南岙村的民间信息交流网站。由于设备老化，部分数据已经无法正常读取。</p>' +
          '<p class="arc-p">在整理过程中，工作人员发现了一批没有被列入原始备份目录的文件。其中包括论坛帖子、私人聊天记录、村庄公告、图片文件，以及一组无法解释的访问记录。</p>' +
          '<p class="arc-p">这些资料原本应该在 2014 年 6 月之后被彻底清除。</p>' +
          '<p class="arc-p strong">但它们仍然存在。</p>' +
          '<div class="arc-warning">“如果你看到这份记录，请不要相信最后一次更新时间。”</div>' +
          '<div class="arc-actions"><a class="arc-btn" href="forum.html">进入资料目录 &gt;&gt;</a>' +
          '<a class="arc-btn ghost" href="investigate.html">调查面板</a>' +
          '<a class="arc-btn ghost" href="about.html">说明</a></div>' +
        '</div>' +
        '<div class="arc-side">' +
          '<div class="arc-card"><h2>资料目录</h2>' +
            '<ul class="arc-dir">' + dir.map(function (d) {
              return '<li><a href="' + d[0] + '">' + esc(d[1]) + '</a><span class="ad-meta">' + esc(d[2]) + '</span><span class="ad-state">' + esc(d[3]) + '</span></li>';
            }).join('') + '</ul>' +
          '</div>' +
          '<div class="arc-card"><h2>恢复日志</h2>' +
            '<table class="arc-log">' + logs.map(function (l) {
              return '<tr><td>' + esc(l[0]) + '</td><td>' + esc(l[1]) + '</td><td>' + esc(l[2]) + '</td></tr>';
            }).join('') + '</table>' +
            '<p class="arc-tiny">恢复小组备注：最后一条日志由系统自动生成，未找到对应账号。</p>' +
          '</div>' +
          '<div class="arc-card"><h2>说明</h2>' +
            '<p class="arc-tiny">建议按“资料目录”从上往下浏览。各站均提供站内检索，可按标题、人物、时间或文件编号查找。<br>浏览进度保存在本机浏览器。</p>' +
          '</div>' +
        '</div>' +
      '</div>' + SH.footArchive();
    SH.advanceStage(0);
  }

  /* ============================================================
     论坛
     ============================================================ */
  function pageForum() {
    if (!requireUnlocked()) return;
    SH.visit('forum');
    SH.advanceStage(Math.max(1, S.stage));
    var q = (SH.param('q') || '').trim();
    var board = SH.param('board') || 'all';
    var page = Math.max(1, parseInt(SH.param('page', '1'), 10) || 1);
    var search = searchForum(q);
    var newly = 0;
    if (q) search.hidden.forEach(function (t) { if (markHidden(t.id)) newly++; });
    if (q && search.hidden.length) SH.addSearch('forum', q, search.hidden.length);

    function rows(list) {
      return list.map(function (t) {
        var tag = t.pinned ? '<span class="tag">置顶</span>' : '';
        var hid = '';
        var last = (t.replies && t.replies.length) ? t.replies[t.replies.length - 1] : { author: t.author, time: t.time };
        return '<tr><td class="c-icon">' + (t.pinned ? '★' : (t.icon || '帖')) + '</td>' +
          '<td class="c-title"><div class="t-title-row">' + tag + hid + '<a class="thread-title-link" href="thread.html?id=' + t.id + '">' + esc(t.title) + '</a></div>' +
          '<span class="t-sub">' + esc(boardName(t.board)) + ' · ' + esc(t.author) + '</span></td>' +
          '<td class="c-author">' + esc(t.author) + '</td>' +
          '<td class="c-count">' + (t.replies ? t.replies.length : 0) + ' / ' + (t.views || 0) + '</td>' +
          '<td class="c-last">' + esc(last.author) + '<br>' + esc(String(last.time).slice(5, 16)) + '</td></tr>';
      }).join('');
    }

    var list;
    var searchHtml = '';
    if (q) {
      /* 论坛检索只用于调出被删除 / 缓存的隐藏旧帖；原本公开的帖子不参与检索，直接浏览版块。 */
      list = search.hidden;
      searchHtml = '<div class="search-result-panel">' +
        '<div class="sr-hd">检索：“' + esc(q) + '”</div>' +
        '<div class="sr-meta">公开帖子不参与论坛检索；在旧帖缓存中找到 <b>' + list.length + '</b> 条隐藏记录。</div>' +
        (list.length ? '<ul class="sr-list">' + list.map(function (t) {
          return '<li><a href="thread.html?id=' + t.id + '">' + esc(t.title) + '</a>' +
            '<span class="muted"> — ' + esc(t.author) + ' · ' + esc(t.time) + '</span></li>';
        }).join('') + '</ul>' : '<div class="sr-hint">没有找到可恢复的隐藏旧帖。请调整检索词。</div>') +
        '<div class="sr-hint">公开帖子请直接浏览下方版块；论坛检索只调出被删除的旧帖。</div></div>';
    } else {
      var pool = allThreads();
      if (board !== 'all') pool = pool.filter(function (t) { return t.board === board; });
      pool.sort(function (a, b) { if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1; return String(a.time) < String(b.time) ? 1 : -1; });
      list = pool;
    }
    var totalPages = Math.max(1, Math.ceil(list.length / 20));
    if (page > totalPages) page = totalPages;
    var pageList = q ? list : list.slice((page - 1) * 20, page * 20);

    var guide = '';

    var foundPanel = foundHidden().length ?
      '<div class="found-panel"><div class="fp-hd">旧帖索引 <span class="fp-count">检索补充</span></div>' +
      '<table class="thread-table"><tbody>' + rows(hiddenThreads().filter(function (t) { return foundHidden().indexOf(t.id) !== -1; })) + '</tbody></table></div>' : '';

    app.className = '';
    var boardHtml = q ? '' :
      '<div class="board-hd"><h2>' + (board === 'all' ? '全部版块' : esc(boardName(board))) + ' <small>' + (board === 'all' ? '渔村旧事 / 随海记忆' : '') + '</small></h2>' +
        '<span class="tools">主题：' + allThreads().length + '</span></div>' +
      '<table class="thread-table"><thead><tr><th class="c-icon"></th><th>标题</th><th class="c-author">作者</th><th class="c-count">回复/查看</th><th class="c-last">最后发表</th></tr></thead>' +
      '<tbody>' + (pageList.length ? rows(pageList) : '<tr><td colspan="5" class="bbs-empty">没有找到帖子。</td></tr>') + '</tbody></table>' +
      (totalPages > 1 ? '<div class="bbs-pager">' + Array.from({ length: totalPages }, function (_, i) {
        var n = i + 1;
        return '<a href="forum.html?board=' + board + '&page=' + n + '"' + (n === page ? ' class="on"' : '') + '>' + n + '</a>';
      }).join('') + '</div>' : '') +
      foundPanel;
    app.innerHTML = SH.headForum(board) +
      '<div class="bbs-shell"><div class="bbs-crumb"><a href="index.html">资料目录</a><span class="sep">›</span><a href="forum.html">海边人家</a>' +
      (board !== 'all' ? '<span class="sep">›</span>' + esc(boardName(board)) : '') + '</div>' +
      '<div class="bbs-layout"><div class="bbs-main">' + guide + searchHtml + boardHtml +
        '<div class="notice-panel" style="margin-top:12px"><div class="big">随海记忆 · 子版块</div>' +
          '<div>本版块用于存档随海相关旧帖与口述记录，部分帖子只能通过检索调出。</div></div>' +
      '</div>' +
      '<div class="bbs-side">' +
        '<div class="side-box"><div class="side-hd">浏览记录</div><div class="side-bd">' +
          '<div class="row"><span>已浏览页面</span><b>' + Object.keys(S.visited).length + '</b></div>' +
          '<div class="row"><span>资料记录</span><b>' + SH.clueCount() + '</b></div>' +
          '<a href="investigate.html">打开调查记录 →</a></div></div>' +
        '<div class="side-box"><div class="side-hd">版块</div><div class="side-bd">' +
          BOARDS.map(function (b) { return '<a href="forum.html?board=' + b.id + '">' + b.name + '</a>'; }).join('') +
        '</div></div>' +
        '<div class="side-box"><div class="side-hd">友情链接</div><div class="side-bd">' +
          '<a href="village.html">南岙村官方网站</a><a href="old.html">旧帖存档（2011）</a><a href="admin.html">论坛管理入口</a>' +
        '</div></div>' +
      '</div></div></div>' + SH.footArchive();
    SH.checkStage();
  }

  /* ============================================================
     帖子
     ============================================================ */
  function pageThread() {
    if (!requireUnlocked()) return;
    var id = SH.param('id', 't02');
    var t = threadById(id);
    if (t && t.hidden && foundHidden().indexOf(t.id) === -1) t = null;
    if (!t) {
      app.className = '';
      app.innerHTML = SH.headForum('all') + '<div class="bbs-shell"><div class="notice-panel"><div class="big">主题不存在或已被删除</div><div>该主题不存在或已被删除。</div><p style="margin-top:12px"><a href="forum.html">返回版块列表</a></p></div></div>' + SH.footArchive();
      return;
    }
    SH.visit('thread:' + id);
    var visits = SH.visitCount('thread:' + id);
    SH.readThread(id);
    if (id === 'h31') grant('CLUE-017');
    if (id === 'h32') grant('CLUE-008');
    if (id === 'h33') grant('CLUE-018');
    if (id === 'L003') grant('CLUE-005');
    if (id === 'L004') { grant('CLUE-006'); grant('CLUE-007'); }

    var author = t.author;
    var views = t.views || 0;

    function bodyHtml() {
      if (t.special === 'rules') {
        var logged = S.flags.loggedIn || S.stage >= 4;
        return '<ol class="rules">' + t.rules.map(function (r, i) {
          return '<li>' + esc(i === 4 && logged ? '你已查过存档。' : r) + '</li>';
        }).join('') + '</ol><p class="small">（本主题已于 2012-01-01 锁定，无法回复）</p>';
      }
      if (t.special === 'photos') {
        return '<p>' + rich(t.body) + '</p><div class="figure-list">' +
          '<figure><div class="photo-old"><img src="assets/img/shore-dusk.jpg" alt="图1：海边的傍晚"></div><figcaption>图1　海边的傍晚。</figcaption></figure>' +
          '<figure><div class="photo-old"><img src="assets/img/pier.jpg" alt="图2：木栈桥"></div><figcaption>图2　码头。</figcaption></figure>' +
          '<figure><div class="photo-old"><img src="assets/img/shore-figure.jpg" alt="图3：岸边站着个人，背对镜头"></div>' +
          '<figcaption>图3　岸边站着个人，背对镜头。</figcaption></figure></div>';
      }
      var html = paras(t.body);
      if (t.attachments && t.attachments.length) {
        html += '<div class="figure-list">' + t.attachments.map(function (f, i) {
          return '<figure><div class="photo-old"><img src="' + esc(f.img) + '" alt="' + esc(f.cap || '附件') + '"></div>' +
            '<figcaption>附件 ' + (i + 1) + '　' + esc(f.cap || '') + '</figcaption></figure>';
        }).join('') + '</div>';
      }
      if (t.link) html += '<p style="margin-top:14px"><a class="reply-link" href="' + t.link.href + '">' + esc(t.link.text) + '</a></p>';
      return html;
    }

    var html = '<div class="post">' + userCol(author) + '<div class="post-main"><div class="post-hd"><span>发表于 ' + esc(t.time) + '</span><span class="floor">楼主</span></div><div class="post-body">' + bodyHtml() + '</div></div></div>';
    (t.replies || []).forEach(function (r, i) {
      var body = r.deleted ? '<span class="deleted">该回复已被删除。</span>' : rich(r.text);
      html += '<div class="post' + (r.admin ? ' is-admin' : '') + '">' + userCol(r.author) + '<div class="post-main">' +
        '<div class="post-hd"><span>发表于 ' + esc(r.time) + '</span><span class="floor">' + (i + 2) + '楼</span></div>' +
        '<div class="post-body">' + body + (r.edited ? '<span class="edited">（该回复已被编辑）</span>' : '') + '</div></div></div>';
    });

    var pool = allThreads();
    var idx = -1; pool.forEach(function (x, i) { if (x.id === id) idx = i; });
    var prev = idx > 0 ? pool[idx - 1] : null;
    var next = idx >= 0 && idx < pool.length - 1 ? pool[idx + 1] : null;

    app.className = '';
    app.innerHTML = SH.headForum(t.board) + '<div class="bbs-shell">' +
      '<div class="bbs-crumb"><a href="index.html">资料目录</a><span class="sep">›</span><a href="forum.html">海边人家</a><span class="sep">›</span><a href="forum.html?board=' + t.board + '">' + esc(boardName(t.board)) + '</a></div>' +
      '<div class="thread-title-bar"><h1>' + esc(t.title) + '</h1>' +
      '<div class="thread-meta"><span>作者：<b>' + esc(author) + '</b></span><span>发表于 <b>' + esc(t.time) + '</b></span><span class="views">浏览：<b>' + views + '</b> 次</span><span>回复：<b>' + (t.replies ? t.replies.length : 0) + '</b></span></div></div>' +
      html +
      '<div class="thread-nav"><span>' + (prev ? '上一主题：<a href="thread.html?id=' + prev.id + '">' + esc(prev.title) + '</a>' : '') + '</span>' +
      '<span><a href="forum.html?board=' + t.board + '">返回版块</a></span>' +
      '<span>' + (next ? '下一主题：<a href="thread.html?id=' + next.id + '">' + esc(next.title) + '</a>' : '') + '</span></div>' +
      '</div>' + SH.footArchive();
    document.title = t.title + ' · 海边人家';
    if (id === 'h31' && !S.flags.warnedXudu) {
      S.flags.warnedXudu = true; SH.save();
      xuduWarning('你不该知道。');
    }
    SH.checkStage();
  }

  /* ============================================================
     旧帖存档
     ============================================================ */
  function pageOld() {
    if (!requireUnlocked()) return;
    SH.visit('old');
    var O = A.old;
    app.className = '';
    app.innerHTML = SH.headForum('old') + '<div class="old-shell"><div class="old-frame">' +
      '<div class="old-top"><h1>' + esc(O.title) + '</h1><span class="meta">只读存档 · 数据迁移于 2014-06-05</span></div>' +
      '<p style="font-size:12px;color:#8a7f66;margin-bottom:12px">' + esc(O.intro) + '</p>' +
      (O.posts.length ? O.posts.map(function (p) {
        return '<div class="old-post"><h2>' + esc(p.title) + '</h2><div class="oline">作者：' + esc(p.author) + ' &nbsp;|&nbsp; 发表于 ' + esc(p.time) + '</div>' +
          '<div class="otext">' + rich(p.body) + '</div>' +
          (p.url ? '<div class="oline">原帖地址：' + esc(p.url) + '</div>' : '') +
          (p.replies || []).map(function (r) {
            return '<div class="oreply"><span class="' + (r.weird ? 'weird-time' : '') + '">' + esc(r.author) + '　' + esc(r.time) + '</span><br>' + rich(r.text) + '</div>';
          }).join('') +
        '</div>';
      }).join('') : '<div class="old-empty">本批旧帖在 2011 年数据迁移中丢失，未恢复出可公开的正文。</div>') +
      '<div class="old-foot"><span><a href="forum.html">← 返回海边人家论坛</a></span><span>旧帖存档 · 2011</span></div>' +
      '</div></div>' + SH.footArchive();
    SH.checkStage();
  }

  /* ============================================================
     聊天
     ============================================================ */
  function pageChat() {
    SH.visit('chat');
    var chat = window.SH_CHAT;
    if (!chat || !chat.contacts) {
      app.className = '';
      app.innerHTML = SH.headArchive('chat') + '<div class="arc-body"><div class="arc-hero"><h1>聊天备份损坏</h1><p>该备份尚未恢复。</p></div></div>' + SH.footArchive();
      return;
    }
    var cid = SH.param('c', 'linxi');
    var contact = null;
    chat.contacts.forEach(function (c) { if (c.id === cid) contact = c; });
    if (!contact) contact = chat.contacts[0];
    var conv = (chat.conversations && chat.conversations[contact.id]) || [];

    var wasLocked = !SH.unlocked();
    if (contact.id === 'linxi') {
      if (SH.setUnlocked()) {
        SH.advanceStage(1);
        setTimeout(function () { SH.toast('渔讯校验完成：论坛与官网快照已同时开放。', 'ok'); }, 700);
      }
    }
    var unlockedNow = SH.unlocked();

    function shotCard(m) {
      var names = ['林汐', '阿礁', '吴丽珍', '洪月娥', '郑永顺', '蔡明杰'];
      return '<div class="chat-shot">' +
        '<div class="cs-bar"><span>渔讯图片</span><span>2014-05-30 20:16</span></div>' +
        '<div class="cs-img"><div class="cs-doc">' +
          '<div class="cs-doc-hd">南岙村民俗保护协会</div>' +
          '<h4>2014 年随海节志愿者名单公示</h4>' +
          '<div class="cs-doc-date">发布日期：2014 年 5 月 30 日</div>' +
          '<p>经村民自愿报名及协会审核，现将 2014 年随海节志愿者名单公示如下：</p>' +
          '<p class="cs-names">' + names.map(function (n) { return '<span>' + esc(n) + '</span>'; }).join('') + '</p>' +
          '<p>请以上人员于 6 月 6 日上午到旧码头外围集合。</p>' +
          '<div class="cs-doc-sign">南岙村民俗保护协会办公室</div>' +
        '</div></div>' +
        '<div class="cs-cap">' + esc(m.imageCap || '阿礁发来的截图') + '</div></div>';
    }

    function msgHtml(m) {
      if (m.who === '系统') return '<div class="im-system">' + esc(m.text) + '</div>';
      var right = m.who === (chat.owner || '阿礁');
      var inner = '<div class="who">' + esc(m.who) + '</div>';
      if (m.image) {
        inner += shotCard(m);
      } else if (m.draft) {
        inner += '<div class="bubble is-draft">' + esc(m.text) + '<span class="draft-tag">未发送</span></div>';
      } else {
        inner += '<div class="bubble">' + richNl(m.text) + '</div>';
      }
      return '<div class="msg ' + (right ? 'right' : 'left') + '"><div class="face">' + esc((m.who || '？').slice(0, 1)) + '</div>' +
        '<div>' + inner + '</div></div>';
    }

    var statusLine = unlockedNow
      ? '<span class="chat-ok">校验完成 · 论坛与官网已开放</span>'
      : '<span class="chat-wait">待校验 · 读完林汐的聊天后开放论坛与官网</span>';

    app.className = '';
    app.innerHTML = SH.headArchive('chat', '', '渔讯 · 备份文件 / 旧手机') +
      '<div class="chat-shell">' +
        '<div class="chat-side">' +
          '<div class="chat-side-hd">联系人</div>' +
          chat.contacts.map(function (c) {
            return '<a class="chat-contact' + (c.id === contact.id ? ' on' : '') + '" href="chat.html?c=' + c.id + '">' +
              '<span class="cc-av">' + esc(c.avatar || c.name.slice(0, 1)) + '</span>' +
              '<span class="cc-main"><b>' + esc(c.name) + '</b><em>' + esc(c.status || '离线') + '</em></span></a>';
          }).join('') +
          '<div class="chat-side-note">备份说明：本文件由“旧手机”（阿礁）于 2014-06-11 交到祠堂后杂物间，2024 年由恢复小组读取。部分消息无法恢复。<br><br>' + statusLine + '</div>' +
        '</div>' +
        '<div class="chat-main">' +
          '<div class="im-frame"><div class="im-hd"><span>渔讯 · ' + esc(contact.name) + '</span><span class="sub">' + esc(contact.status || '离线') + '</span></div>' +
          '<div class="im-log" id="im-log">' +
            (conv.length ? conv.map(function (g) {
              return '<div class="im-date">' + esc(g.date) + '</div>' + (g.msgs || []).map(msgHtml).join('');
            }).join('') : '<div class="im-empty">该对话记录已损坏。</div>') +
          '</div>' +
          '<div class="im-foot">以上记录由旧手机备份 · 最后同步 2014-06-11</div></div>' +
          '<div class="chat-hint">' + (unlockedNow ? '相关入口：<a href="forum.html">海边人家论坛</a> · <a href="village.html">南岙村官网</a> · <a href="old.html">旧帖存档（2011）</a>' : '恢复小组提示：请先读完林汐与阿礁的聊天。') + '</div>' +
        '</div>' +
      '</div>' + SH.footArchive();

    SH.advanceStage(Math.max(1, S.stage));
    SH.visit('chat:' + contact.id);
    grant('CLUE-001');
    if (contact.id === 'linxi') { grant('CLUE-002'); grant('CLUE-003'); grant('CLUE-004'); }
    if (contact.id === 'shibei') grant('CLUE-019');
    SH.checkStage();
    var log = document.getElementById('im-log');
    if (log) log.scrollTop = log.scrollHeight;
  }

  /* ============================================================
     官网
     ============================================================ */
  /* ============================================================
     官方网站
     ============================================================ */

  function govPhotos() { return G.photos || []; }

  var TYPE_ORDER = ['村务公告', '活动公告', '民俗保护', '人员公示', '设施维护', '其他通知'];
  function noticeType(n) {
    var tags = (n.tags || []).join(' ');
    var t = (n.title || '') + ' ' + tags;
    if (/人员|名单|公示|志愿者|招聘|任免/.test(t)) return '人员公示';
    if (/随海|活动|节庆|庙会|祭祀/.test(t)) return '活动公告';
    if (/民俗|村志|文物|保护|非遗|祠堂/.test(t)) return '民俗保护';
    if (/维护|修缮|施工|建设|设施|码头|路灯|道路|工程/.test(t)) return '设施维护';
    if (/人口|迁出|统计|防汛|台风|海域|安全|登记|换届|村务/.test(t)) return '村务公告';
    return '其他通知';
  }
  function noticeHref(n) { return 'notice.html?id=' + encodeURIComponent(n.id); }
  function noticeById(id) {
    var out = null;
    (G.notices || []).forEach(function (n) { if (n.id === id) out = n; });
    return out;
  }
  function attMeta(n) {
    var a = n.attachment;
    if (!a) return null;
    var m = /\.([a-z0-9]+)(?=$|\?)/i.exec(a.name || '');
    var ext = m ? m[1].toLowerCase() : 'pdf';
    var sizeMap = { pdf: '1.2 MB', docx: '286 KB', xlsx: '64 KB', jpg: '2.1 MB', png: '1.8 MB' };
    var pageMap = { pdf: 4, docx: 3, xlsx: 2, jpg: 1, png: 1 };
    var status = a.status || '正常';
    return {
      name: a.name, ext: ext, size: sizeMap[ext] || '540 KB',
      pages: pageMap[ext] || 2, status: status, hint: a.hint || '',
      date: n.date, missing: status === '部分缺失' ? [3] : []
    };
  }
  function attScan(n) {
    /* 旧版附件扫描图带有废弃剧情（第十七代、牧羊者等），已从站内移除。
       附件预览改用公告正文生成文字版页面。 */
    return '';
  }
  var TAG_THREADS = {
    '随海节': ['t02', 'L003', 'L004', 'L007', 'L009'],
    '太牢': ['L007', 'L009', 'L004', 't02'],
    '少牢': ['t04', 'L045'],
    '旧码头': ['L005', 'L020', 'L048'],
    '临时管理': ['L005'],
    '志愿者': ['L003', 'L004'],
    '公示': ['L003', 'L004'],
    '村志': [],
    '资料征集': [],
    '旧照片': [],
    '民俗保护': ['t02', 'L045', 'L046'],
    '人事': ['L003', 'L004'],
    '协会': ['t12'],
    '修缮': ['L005', 'L020'],
    '修缮验收': ['L020'],
    '文物': ['L020', 'L048'],
    '文物普查': ['L020'],
    '文物保护': ['L020'],
    '人口': [],
    '迁出登记': [],
    '村务': ['L008'],
    '档案': ['L008'],
    '防汛防台': ['L020'],
    '海上安全': ['L052', 'L059'],
    '海域管理': ['L029'],
    '养殖用海': ['L029'],
    '登记': ['L005'],
    '安全': ['L052'],
    '荣誉': ['t02'],
    '村委换届': [],
    '选举': [],
    '管理': ['t02'],
    '祭品': ['t04', 'L045']
  };
  function relatedThreads(n) {
    var ids = [];
    (n.tags || []).forEach(function (tag) {
      (TAG_THREADS[tag] || []).forEach(function (id) { if (ids.indexOf(id) === -1) ids.push(id); });
    });
    return ids.slice(0, 3);
  }
  function threadLink(id) {
    var t = threadById(id);
    return t ? '<a href="thread.html?id=' + id + '">' + esc(t.title) + '</a>' : '';
  }
  function relatedNotices(n) {
    var tags = n.tags || [];
    return (G.notices || []).filter(function (x) {
      return x.id !== n.id && (x.tags || []).some(function (t) { return tags.indexOf(t) !== -1; });
    }).slice(0, 4);
  }
  function govBreadcrumb(sec, title) {
    var names = { home: '首页', about: '村庄概况', history: '历史文化', news: '活动公告', photos: '影像南岙', people: '机构人员', contact: '联系我们', archive: '公告归档' };
    if (sec === 'home') return '<div class="gov-crumb"><a href="village.html">首页</a></div>';
    return '<div class="gov-crumb"><a href="village.html">首页</a><span class="sep">›</span>' + esc(title || names[sec] || '') + '</div>';
  }

  /* ---------- 首页 ---------- */
  function govHome() {
    var notices = (G.notices || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var latest = notices[0] || { title: '南岙村随海节（太牢）公告', date: '2014-06-01', body: [''] };
    var list = notices.slice(0, 8);
    return '<div class="home-banner"><img src="assets/img/village-banner.jpg" alt="南岙村全景"><div class="cap"><span>南岙村全景 · 摄于后山</span><span>2014 年 5 月</span></div></div>' +
      '<div class="gov-cols"><div class="gov-main">' +
      '<div class="box"><div class="box-hd"><h2>村务要闻</h2><a class="more" href="notices.html">更多公告 &gt;&gt;</a></div><div class="box-bd">' +
        '<div class="lead-news"><div class="thumb"><img src="assets/img/gallery-harbor.jpg" alt="南岙村"></div><div><h3><a href="' + noticeHref(latest) + '">' + esc(latest.title) + '</a></h3><p>' + esc((latest.body || [''])[0]) + '</p></div></div>' +
        '<ul class="news-list">' + list.map(function (n) {
          return '<li><a href="' + noticeHref(n) + '">' + esc(n.title) + '</a><span class="date">' + esc(n.date) + '</span></li>';
        }).join('') + '</ul></div></div>' +
      '<div class="box"><div class="box-hd"><h2>村庄概况</h2><a class="more" href="village.html#about">查看详情 &gt;&gt;</a></div><div class="box-bd about-excerpt">' +
        '<p>南岙村位于东海岸半岛南端。先祖登岸时，见此处海岙幽深，三面环山，一面临海，风浪不侵，遂定居于此，取名“南岙”。</p>' +
        '<p>全村现有户籍人口 486 人，以海洋捕捞、海水养殖和民俗旅游为主要产业。</p>' +
        '<div class="motto">村训：靠海吃海，敬海护海。</div></div></div>' +
      '<div class="box"><div class="box-hd"><h2>村民生活</h2><a class="more" href="forum.html">海边人家论坛 &gt;&gt;</a></div><div class="box-bd"><p style="font-size:12.5px;line-height:2;color:#5b6f84">村里的事，大家也常在“海边人家”论坛上说。天气、鱼汛、码头、孩子上学，都有人记一笔。</p>' +
        '<p style="margin-top:6px"><a href="forum.html">前往论坛 &gt;&gt;</a></p></div></div>' +
      '</div><div class="gov-side">' +
      '<div class="box"><div class="box-hd"><h2>今日潮汐</h2><span class="more">2014-06-08</span></div><div class="box-bd"><table class="tide-table"><tr><th>涨潮</th><th>退潮</th></tr><tr><td>04:37</td><td>10:52</td></tr><tr><td>17:09</td><td>23:24</td></tr></table><p style="font-size:11px;color:#8ba0b5;margin-top:8px">潮位数据由村海洋观测点提供，仅供参考。</p></div></div>' +
      '<div class="box"><div class="box-hd"><h2>常用服务</h2></div><div class="box-bd"><div class="side-svc">' +
        '<a href="notices.html"><span class="ic">▤</span>公告归档</a><a href="village.html#photos"><span class="ic">▣</span>影像南岙</a><a href="village.html#people"><span class="ic">☰</span>机构人员</a><a href="village.html#contact"><span class="ic">✉</span>联系我们</a>' +
      '</div></div></div>' +
      '<div class="box"><div class="box-hd"><h2>网站公告</h2></div><div class="box-bd side-bd-mini">本站开通于 2009 年，由南岙村信息服务中心维护。部分历史资料仍在整理中。</div></div>' +
      '</div></div>';
  }

  /* ---------- 村庄概况 ---------- */
  function govAbout() {
    return govBreadcrumb('about') + '<div class="box"><div class="box-hd"><h2>村庄概况</h2><span class="more">更新时间：2014-05-30</span></div><div class="box-bd article">' +
      '<h1>南岙村概况</h1><div class="article-body">' +
      '<div class="lead">南岙村位于东海岸半岛南端，村域面积约 1.8 平方公里，海岸线长约 3.2 公里。</div>' +
      '<p>全村现有户籍人口 486 人，以海洋捕捞、海水养殖和民俗旅游为主要产业。村内保留清代石屋 37 栋、旧码头遗址 1 处，2012 年列入县级传统村落名录。</p>' +
      '<p>村中姓氏以陈、林、郑三姓为主，方言属东海岸闽语片。村南旧码头为清代渔业码头遗存，现存石阶十二级、系船木桩七根，是村民出入海上的通道。</p>' +
      '<table class="info-table"><tr><th>村域面积</th><td>约 1.8 平方公里</td></tr><tr><th>海岸线</th><td>约 3.2 公里</td></tr><tr><th>户籍人口</th><td>486 人</td></tr><tr><th>主要姓氏</th><td>陈、林、郑</td></tr><tr><th>主要产业</th><td>海洋捕捞、海水养殖、民俗旅游</td></tr><tr><th>传统村落名录</th><td>2012 年列入县级名录</td></tr><tr><th>村委会地址</th><td>南岙村中心街 1 号</td></tr></table>' +
      '<h2>历史沿革</h2><table class="info-table">' +
        '<tr><th>明代</th><td>先祖自北岸迁入，定居南岙</td></tr><tr><th>清代</th><td>旧码头建成，石阶十二级</td></tr><tr><th>1958 年</th><td>《南岙村志》初修</td></tr><tr><th>1987 年</th><td>村志第七卷修订</td></tr><tr><th>1998 年</th><td>台风过境，村中少十一户（官册记海难）</td></tr><tr><th>2011 年</th><td>启动村志续修</td></tr><tr><th>2012 年</th><td>列入县级传统村落名录</td></tr><tr><th>2013 年</th><td>旧码头修缮、随海节（太牢）</td></tr><tr><th>2014 年</th><td>随海节（太牢）于 6 月 8 日举行</td></tr>' +
      '</table><div class="monument">岙中藏羊，海不扬波；随海以礼，永世安妥。</div><p style="text-align:center;font-size:11px;color:#8ba0b5">村口旧碑（残）</p></div></div></div>';
  }

  /* ---------- 历史文化 ---------- */
  function govHistory() {
    var base = (G.history || []).map(function (s) {
      return '<h2>' + esc(s.h) + '</h2>' + s.p.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    }).join('');
    var extra =
      '<h2>渔业生产与传统生活</h2>' +
      '<p>村中以近海捕捞和滩涂养殖为主，主要渔获为鲳鱼、带鱼、小黄鱼、虾蟹与贝类。每年春汛、秋汛为出海旺季，休渔期按县里统一规定执行。</p>' +
      '<p>村民日常饮食以海鲜、番薯、米面为主。旧时晒鲞、腌蟹、做鱼丸是家家户户的手艺，至今仍有老人保留。村中小卖部兼售渔具、酱油、冰棍和日用小百货。</p>' +
      '<h2>村庄传统建筑</h2>' +
      '<p>村内现存清代石屋 37 栋，多为花岗岩砌墙、小青瓦覆顶，依山势错落分布。部分老屋已无人居住，由村委会登记造册，纳入传统村落保护范围。</p>' +
      '<p>祠堂位于村中部，为陈、林、郑三姓共用，存有清代木匾与旧祭器。祠堂平时上锁，祭祖、随海节及村志编纂时开放。</p>' +
      '<h2>民俗节庆</h2>' +
      '<p>村中主要节庆有春节、清明、端午、中秋、冬至及随海节。随海节一年两次，春季少牢、秋季太牢。节日期间，外出村民多会回村，旧码头和祠堂一带较为热闹。</p>' +
      '<h2>民俗保护协会</h2>' +
      '<p>南岙村民俗保护协会成立于 2009 年，负责村内民俗资料收集、仪式记录、旧码头文物点日常巡查及随海节筹备。协会办公室设在村委会二楼，现有理事七人。</p>' +
      '<h2>《南岙村志》编纂</h2>' +
      '<p>《南岙村志》始修于 1958 年，1987 年完成第七卷修订。因部分卷页散佚，2011 年启动续修，2014 年 3 月完成第七卷修订本。修订本设沿革、随海、旧码头、村志、人口迁移五目，纸质版存村委会档案室及祠堂各一册。</p>';
    return govBreadcrumb('history') + '<div class="box"><div class="box-hd"><h2>历史文化</h2><span class="more">更新时间：2014-05-30</span></div><div class="box-bd article"><h1>南岙村历史文化</h1><div class="article-body">' + base + extra +
      '<div class="article-foot">资料来源：《南岙村志》第七卷修订本、村委会档案室、民俗保护协会资料室。</div></div></div></div>';
  }

  /* ---------- 活动公告 ---------- */
  function govNews() {
    var notices = (G.notices || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 10);
    return govBreadcrumb('news') + '<div class="box"><div class="box-hd"><h2>活动公告</h2><a class="more" href="notices.html">全部公告 &gt;&gt;</a></div><div class="box-bd">' +
      '<ul class="notice-list">' + notices.map(function (n) {
        return '<li><div><span class="nt-title"><a href="' + noticeHref(n) + '">' + esc(n.title) + '</a></span><span class="nt-date">' + esc(n.date) + '</span></div>' +
          '<div class="nt-body">' + esc((n.body || [''])[0]) + '</div>' +
          '<div class="nt-meta">' + esc(n.no) + ' &nbsp;·&nbsp; ' + esc(n.dept) + ' &nbsp;·&nbsp; <a href="' + noticeHref(n) + '">查看全文</a></div></li>';
      }).join('') + '</ul></div></div>';
  }

  /* ---------- 影像南岙 ---------- */
  function govPhotosSection() {
    var photos = govPhotos();
    return govBreadcrumb('photos') + '<div class="box"><div class="box-hd"><h2>影像南岙</h2><span class="more">共 ' + photos.length + ' 组</span></div><div class="box-bd">' +
      '<p style="font-size:12px;color:#7a93ab;margin-bottom:10px">以下照片由村委会、民俗保护协会及村民提供，部分早期照片的拍摄时间与作者已无法确认。</p>' +
      '<div class="gallery">' + photos.map(function (p, i) {
        return '<div class="gallery-item' + (i === 0 ? ' wide' : '') + '" data-photo="' + i + '">' +
          '<div class="shot watermark-host"><img src="' + esc(p.img) + '" alt="' + esc(p.title) + '"></div>' +
          '<div class="cap"><span class="no">图 ' + ('0' + (i + 1)).slice(-2) + '</span>' + esc(p.title) +
          '<br><span style="color:#8a9aa2">' + esc(p.date) + ' · ' + esc(p.cap) + '</span></div></div>';
      }).join('') + '</div></div></div>';
  }
  function setupPhotoLightbox() {
    var old = document.querySelector('.photo-modal'); if (old) old.parentNode.removeChild(old);
    var items = $$('.gallery-item[data-photo]');
    if (!items.length) return;
    var photos = govPhotos();
    var modal = document.createElement('div');
    modal.className = 'photo-modal';
    modal.innerHTML = '<div class="pm-box"><div class="pm-img"><img alt=""><button class="pm-prev" type="button">‹</button><button class="pm-next" type="button">›</button><button class="pm-close" type="button">×</button></div>' +
      '<div class="pm-meta"><h3></h3><div class="pm-rows"></div><a class="pm-orig" target="_blank">查看原图</a></div></div>';
    document.body.appendChild(modal);
    var idx = 0;
    function render() {
      var p = photos[idx];
      modal.querySelector('img').src = p.img;
      modal.querySelector('img').alt = p.title;
      modal.querySelector('h3').textContent = p.title;
      var file = (p.img || '').split('/').pop();
      var rows = [
        ['图片编号', 'NP-' + ('000' + (idx + 1)).slice(-3)],
        ['拍摄日期', p.date || '不详'],
        ['拍摄地点', p.place || '南岙村'],
        ['摄影 / 来源', p.by || '协会信息员'],
        ['原始文件', file],
        ['图片说明', p.cap || '—']
      ];
      modal.querySelector('.pm-rows').innerHTML = rows.map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('');
      modal.querySelector('.pm-orig').href = p.img;
      modal.classList.add('on');
    }
    function close() { modal.classList.remove('on'); }
    function move(d) { idx = (idx + d + photos.length) % photos.length; render(); }
    items.forEach(function (el) {
      el.addEventListener('click', function () { idx = Number(el.getAttribute('data-photo')); render(); });
    });
    modal.querySelector('.pm-close').addEventListener('click', close);
    modal.querySelector('.pm-prev').addEventListener('click', function (e) { e.stopPropagation(); move(-1); });
    modal.querySelector('.pm-next').addEventListener('click', function (e) { e.stopPropagation(); move(1); });
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('on')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'ArrowRight') move(1);
    });
  }

  /* ---------- 机构人员 ---------- */
  function govPeopleSection() {
    return govBreadcrumb('people') + '<div class="box"><div class="box-hd"><h2>机构人员</h2><span class="more">更新时间：2014-05-30</span></div><div class="box-bd"><div class="people-grid">' +
      (G.people || []).map(function (p) {
        var nameHtml = '<a href="person.html?id=' + encodeURIComponent(p.name) + '">' + esc(p.name) + '</a>';
        var photo = p.photo ? '<div class="photo"><img src="' + p.photo + '" alt="' + esc(p.name) + '"></div>' :
          '<div class="photo"><div class="no-photo"><svg viewBox="0 0 100 120"><circle cx="50" cy="36" r="19" fill="#b8c9d8"/><path d="M11 120c0-25 17-41 39-41s39 16 39 41z" fill="#b8c9d8"/></svg><span>暂无照片</span></div></div>';
        return '<div class="person">' + photo + '<h3 class="name-wrap">' + nameHtml + '</h3><div class="role">' + esc(p.role) + '</div><div class="desc">' + esc(p.desc) + '</div>' +
          '<a class="go" href="person.html?id=' + encodeURIComponent(p.name) + '">查看资料 →</a></div>';
      }).join('') + '</div></div></div>';
  }

  /* ---------- 联系我们 ---------- */
  function govContact() {
    var rows = (G.people || []).map(function (p) { return '<tr><th>' + esc(p.name) + '</th><td>' + esc(p.role) + '</td></tr>'; }).join('');
    return govBreadcrumb('contact') + '<div class="box"><div class="box-hd"><h2>联系我们</h2></div><div class="box-bd">' +
      '<div class="contact-card">' +
      '<div><span class="label">地址</span>东海岸半岛南端 · 南岙村中心街 1 号</div>' +
      '<div><span class="label">电话</span>0000-00000000</div>' +
      '<div><span class="label">邮箱</span><a href="mail.html">admin@nanao-village.gov.cn</a></div>' +
      '<div><span class="label">办公时间</span>周一至周五 8:30–11:30，14:00–17:00（法定节假日除外）</div>' +
      '<div><span class="label">网站维护</span>南岙村信息服务中心 · 郑明</div>' +
      '</div>' +
      '<h2 style="font-family:SimHei,sans-serif;font-size:15px;color:#1a4a86;margin:22px 0 8px">机构联系方式</h2>' +
      '<table class="info-table"><tr><th>机构 / 人员</th><th>职务</th></tr>' + rows + '</table>' +
      '<p style="margin-top:12px;font-size:12px;color:#7a93ab">提示：本站邮箱为自动回复系统。如需人工处理，请到村委会现场咨询。</p>' +
      '</div></div>';
  }

  function renderVillageSection(sec) {
    switch (sec) {
      case 'about': return govAbout();
      case 'history': return govHistory();
      case 'news': return govNews();
      case 'photos': return govPhotosSection();
      case 'people': return govPeopleSection();
      case 'contact': return govContact();
      default: return govHome();
    }
  }

  /* ---------- 选项一结局：官网首页置顶 2015 太牢通告 ---------- */
  function govTeacherEnding() {
    var N = A.teacherNotice;
    if (S.endings.indexOf('teacher') === -1) { S.endings.push('teacher'); SH.save(); }
    S.flags.endingTeacher = true; S.flags.endingStarted = true; SH.save();
    grant('CLUE-020');
    SH.advanceStage(6);
    app.className = '';
    app.innerHTML = SH.headGov('home') + '<div class="gov-shell">' +
      '<div class="gov-cols"><div class="gov-main">' +
        '<div class="box ending-notice-pin"><div class="box-hd"><h2>村务要闻 · 置顶</h2><span class="more">' + esc(N.date) + '</span></div><div class="box-bd">' +
          '<div class="notice-article"><h1>' + esc(N.title) + '</h1>' +
          '<div class="notice-meta">' + esc(N.no) + ' &nbsp;|&nbsp; ' + esc(N.dept) + ' &nbsp;|&nbsp; ' + esc(N.date) + '</div>' +
          '<div class="notice-body">' + N.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
          '<div class="notice-sign">' + esc(N.dept) + '<br>' + esc(N.date) + '</div></div>' +
        '</div></div>' +
        '<div class="ending-freeze">画面停在“太牢事毕”四个字上。</div>' +
        '<div class="gov-end-actions"><a href="index.html">回到资料目录</a><a href="investigate.html">调查记录</a></div>' +
      '</div><div class="gov-side">' +
        '<div class="box"><div class="box-hd"><h2>网站公告</h2></div><div class="box-bd side-bd-mini">2015 年太牢仪式已经完成。本站其余档案仍停留在 2014 年 6 月。</div></div>' +
        '<div class="box"><div class="box-hd"><h2>返回</h2></div><div class="box-bd side-bd-mini"><a href="index.html">回到资料目录</a><br><br><a href="investigate.html">调查记录</a></div></div>' +
      '</div></div></div>' + SH.footGov();
    document.body.dataset.sec = 'home';
    var td = document.querySelector('.gov-topbar .today');
    if (td) td.textContent = '2015年6月8日 星期一　|　农历四月廿二';
    SH.checkStage();
  }

  function pageVillage() {
    if (!requireUnlocked()) return;
    if (SH.param('end') === 'teacher') {
      if (!endingAllowed()) { location.replace('panel.html'); return; }
      try { history.replaceState(null, '', 'village.html'); } catch (e) {}
      govTeacherEnding(); return;
    }
    function render() {
      var sec = (location.hash || '#home').replace('#', '');
      if (sec === 'archive') { location.replace('notices.html'); return; }
      var valid = ['home', 'about', 'history', 'news', 'photos', 'people', 'contact'];
      if (valid.indexOf(sec) === -1) sec = 'home';
      app.className = '';
      app.innerHTML = SH.headGov(sec) + '<div class="gov-shell">' +
        renderVillageSection(sec) + '</div>' + SH.footGov();
      document.body.dataset.sec = sec;
      SH.visit('gov:' + sec);
      if (sec === 'photos') setupPhotoLightbox();
      SH.checkStage();
      try { window.scrollTo(0, 0); } catch (e) {}
    }
    render();
    if (!window.__govHashBound) {
      window.__govHashBound = true;
      window.addEventListener('hashchange', render);
    }
  }

  /* ============================================================
     公告归档列表
     ============================================================ */
  function pageNotices() {
    if (!requireUnlocked()) return;
    SH.visit('gov:archive');
    var year = SH.param('year', 'all');
    var type = SH.param('type', 'all');
    var q = (SH.param('q', '') || '').trim();
    var page = Math.max(1, parseInt(SH.param('page', '1'), 10) || 1);
    var all = (G.notices || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).reverse();
    var years = ['all', '2014', '2013', '2012', '2011'];
    var types = ['all'].concat(TYPE_ORDER);
    var filtered = all.filter(function (n) {
      if (year !== 'all' && n.date.slice(0, 4) !== year) return false;
      if (type !== 'all' && noticeType(n) !== type) return false;
      if (q) {
        var hay = [n.title, n.no, n.dept, (n.body || []).join(' ')].join(' ');
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    var per = 8;
    var totalPages = Math.max(1, Math.ceil(filtered.length / per));
    if (page > totalPages) page = totalPages;
    var rows = filtered.slice((page - 1) * per, page * per);
    function link(params) {
      var base = { year: year, type: type, q: q, page: 1 };
      Object.keys(params || {}).forEach(function (k) { base[k] = params[k]; });
      var parts = [];
      if (base.year !== 'all') parts.push('year=' + encodeURIComponent(base.year));
      if (base.type !== 'all') parts.push('type=' + encodeURIComponent(base.type));
      if (base.q) parts.push('q=' + encodeURIComponent(base.q));
      if (base.page > 1) parts.push('page=' + base.page);
      return 'notices.html' + (parts.length ? '?' + parts.join('&') : '');
    }
    var side = '<div class="gov-side">' +
      '<div class="box"><div class="box-hd"><h2>按年份</h2></div><div class="box-bd filter-list">' +
        years.map(function (y) { return '<a href="' + link({ year: y, page: 1 }) + '"' + (year === y ? ' class="on"' : '') + '>' + (y === 'all' ? '全部年份' : y + ' 年') + '</a>'; }).join('') +
      '</div></div>' +
      '<div class="box"><div class="box-hd"><h2>按分类</h2></div><div class="box-bd filter-list">' +
        types.map(function (t) { return '<a href="' + link({ type: t, page: 1 }) + '"' + (type === t ? ' class="on"' : '') + '>' + (t === 'all' ? '全部分类' : t) + '</a>'; }).join('') +
      '</div></div>' +
      '<div class="box"><div class="box-hd"><h2>关键词检索</h2></div><div class="box-bd">' +
        '<form class="gov-search-form" action="notices.html" method="get">' +
          '<input type="hidden" name="year" value="' + esc(year) + '"><input type="hidden" name="type" value="' + esc(type) + '">' +
          '<input type="search" name="q" value="' + esc(q) + '" placeholder="标题、文号、正文或部门">' +
          '<button type="submit">检索</button></form>' +
        (q ? '<p class="search-tip">当前检索：“' + esc(q) + '” &nbsp;<a href="' + link({ q: '', page: 1 }) + '">清除</a></p>' : '<p class="search-tip">可检索标题、文号、正文与发布部门。</p>') +
      '</div></div></div>';
    var list = rows.length ? rows.map(function (n) {
      var meta = attMeta(n);
      return '<div class="gov-archive-item"><div class="ga-hd"><span class="ga-no">' + esc(n.no) + '</span><span class="ga-date">' + esc(n.date) + '</span></div>' +
        '<div class="ga-title"><a href="' + noticeHref(n) + '">' + esc(n.title) + '</a></div>' +
        '<div class="ga-body">' + esc((n.body || [''])[0]) + '</div>' +
        '<div class="ga-foot">发布：' + esc(n.dept) + ' &nbsp;·&nbsp; 分类：' + esc(noticeType(n)) +
          (meta ? ' &nbsp;·&nbsp; 附件：<span class="' + (meta.status !== '正常' ? 'att-bad' : '') + '">' + esc(meta.name.replace(/^附件：/, '')) + '（' + esc(meta.status) + '）</span>' : '') +
          ' &nbsp;·&nbsp; <a href="' + noticeHref(n) + '">查看全文</a></div></div>';
    }).join('') : '<div class="gov-empty">未找到符合条件的公告，请调整查询条件。</div>';
    var pager = totalPages > 1 ? '<div class="gov-pager">' + Array.from({ length: totalPages }, function (_, i) {
      var n = i + 1;
      return '<a href="' + link({ page: n }) + '"' + (n === page ? ' class="on"' : '') + '>' + n + '</a>';
    }).join('') + '</div>' : '';
    app.className = '';
    app.innerHTML = SH.headGov('archive') + '<div class="gov-shell">' +
      '<div class="gov-crumb"><a href="village.html">首页</a><span class="sep">›</span>公告归档</div>' +
      '<div class="gov-cols"><div class="gov-main"><div class="box"><div class="box-hd"><h2>历年公告归档</h2><span class="more">共 ' + filtered.length + ' 条</span></div><div class="box-bd">' +
        '<p class="archive-intro">本栏目收录南岙村村民委员会、民俗保护协会及相关部门历年公开发布的公告。部分早期公告的附件已无法读取。</p>' +
        list + pager + '</div></div></div>' + side + '</div></div>' + SH.footGov();
    document.body.dataset.sec = 'archive';
    if (q && filtered.length) SH.addSearch('gov', q, filtered.length);
    SH.checkStage();
  }

  /* ============================================================
     公告详情
     ============================================================ */
  function pageNotice() {
    if (!requireUnlocked()) return;
    var id = SH.param('id', '');
    var n = noticeById(id);
    if (!n) {
      app.className = '';
      app.innerHTML = SH.headGov('archive') + '<div class="gov-shell"><div class="box"><div class="box-bd gov-empty">公告不存在或已经撤下。<p style="margin-top:10px"><a href="notices.html">返回公告归档</a></p></div></div></div>' + SH.footGov();
      return;
    }
    SH.visit('notice:' + id);
    if (id === 'G012') grant('CLUE-005');
    if (id === 'G019') grant('CLUE-006');
    var meta = attMeta(n);
    var attHtml = '';
    if (meta) {
      attHtml = '<div class="notice-attach"><h3>附件</h3>' +
        '<div class="att-line"><span class="att-name">' + esc(meta.name.replace(/^附件：/, '')) + '</span>' +
        '<span class="att-meta">' + esc(meta.ext.toUpperCase()) + ' · ' + esc(meta.size) + ' · 上传 ' + esc(meta.date) + '</span></div>' +
        '<div class="att-line att-status-line">状态：<span class="' + (meta.status !== '正常' ? 'att-bad' : '') + '">' + esc(meta.status) + '</span>' +
        (meta.hint ? ' &nbsp;·&nbsp; ' + esc(meta.hint) : '') + '</div>' +
        '<p style="margin-top:8px"><a class="att-btn" href="attachment.html?n=' + encodeURIComponent(n.id) + '&a=0' + (meta.status === '已失效' ? '&expired=1' : '') + '">查看附件</a></p></div>';
    }
    var relThreads = relatedThreads(n);
    var relNotices = relatedNotices(n);
    var relatedHtml = '';
    if (relThreads.length || relNotices.length) {
      relatedHtml = '<div class="notice-related"><h3>相关资料</h3>' +
        (relThreads.length ? '<p><b>论坛讨论：</b>' + relThreads.map(threadLink).filter(Boolean).join(' &nbsp;·&nbsp; ') + '</p>' : '') +
        (relNotices.length ? '<p><b>同类公告：</b>' + relNotices.map(function (x) { return '<a href="' + noticeHref(x) + '">' + esc(x.title) + '</a>'; }).join('<br>') + '</p>' : '') +
        '</div>';
    }
    app.className = '';
    app.innerHTML = SH.headGov('archive') + '<div class="gov-shell">' +
      '<div class="gov-crumb"><a href="village.html">首页</a><span class="sep">›</span><a href="notices.html">公告归档</a><span class="sep">›</span>公告正文</div>' +
      '<div class="box"><div class="box-bd notice-article">' +
        '<h1>' + esc(n.title) + '</h1>' +
        '<div class="notice-meta">' + esc(n.no) + ' &nbsp;|&nbsp; ' + esc(n.dept) + ' &nbsp;|&nbsp; ' + esc(n.date) + ' &nbsp;|&nbsp; 浏览：' + esc(n.views || 0) + '</div>' +
        '<div class="notice-body">' + (n.body || []).map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('') + '</div>' +
        '<div class="notice-sign">' + esc(n.dept) + '<br>' + esc(n.date) + '</div>' +
        attHtml + relatedHtml +
        '<div class="notice-foot"><a href="notices.html">← 返回公告列表</a> &nbsp;·&nbsp; <a href="village.html">返回官网首页</a></div>' +
      '</div></div></div>' + SH.footGov();
    document.body.dataset.sec = 'archive';
    SH.checkStage();
  }

  /* ============================================================
     人物详情
     ============================================================ */
  function pagePerson() {
    if (!requireUnlocked()) return;
    var id = SH.param('id', '');
    var p = null;
    (G.people || []).forEach(function (x) { if (x.name === id) p = x; });
    if (!p) {
      app.className = '';
      app.innerHTML = SH.headGov('people') + '<div class="gov-shell"><div class="box"><div class="box-bd gov-empty">未找到该人员资料。<p style="margin-top:10px"><a href="village.html#people">返回机构人员</a></p></div></div></div>' + SH.footGov();
      return;
    }
    var role = p.role;
    var notices = (G.notices || []).filter(function (n) {
      return (n.body || []).join(' ').indexOf(p.name) !== -1;
    }).slice(0, 6);
    var volunteerYears = (G.volunteers || []).filter(function (v) { return (v.list || []).indexOf(p.name) !== -1; });
    var photo = p.photo ? '<div class="person-photo"><img src="' + p.photo + '" alt="' + esc(p.name) + '"></div>' :
      '<div class="person-photo"><div class="no-photo"><svg viewBox="0 0 100 120"><circle cx="50" cy="36" r="19" fill="#b8c9d8"/><path d="M11 120c0-25 17-41 39-41s39 16 39 41z" fill="#b8c9d8"/></svg><span>暂无照片</span></div></div>';
    var rows = [
      ['姓名', p.name],
      ['职务', role],
      ['任职时间', /20\d\d 年/.test(p.desc) ? (p.desc.match(/20\d\d 年[^。；]*/) || [''])[0] : '资料未载'],
      ['工作职责', p.role],
      ['个人简介', p.desc]
    ];
    app.className = '';
    app.innerHTML = SH.headGov('people') + '<div class="gov-shell">' +
      '<div class="gov-crumb"><a href="village.html">首页</a><span class="sep">›</span><a href="village.html#people">机构人员</a><span class="sep">›</span>' + esc(p.name) + '</div>' +
      '<div class="box"><div class="box-hd"><h2>' + esc(p.name) + '</h2><span class="more">资料来源：村委会、民俗保护协会</span></div><div class="box-bd person-detail">' +
        '<div class="person-detail-top">' + photo + '<table class="info-table">' + rows.map(function (r) {
          return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>';
        }).join('') + '</table></div>' +
        '<h2>相关公告</h2>' + (notices.length ? '<ul class="notice-list">' + notices.map(function (n) {
          return '<li><div><span class="nt-title"><a href="' + noticeHref(n) + '">' + esc(n.title) + '</a></span><span class="nt-date">' + esc(n.date) + '</span></div></li>';
        }).join('') + '</ul>' : '<p class="muted">暂无相关公告记录。</p>') +
        '<h2>活动记录</h2>' + (volunteerYears.length ? '<p>' + volunteerYears.map(function (v) { return esc(v.year) + ' 年随海节志愿者名单'; }).join('、') + '。</p>' : '<p class="muted">暂无公开活动记录。</p>') +
        '<div class="notice-foot"><a href="village.html#people">← 返回机构人员</a> &nbsp;·&nbsp; <a href="village.html">返回官网首页</a></div>' +
      '</div></div></div>' + SH.footGov();
    document.body.dataset.sec = 'people';
  }

  /* ============================================================
     附件预览
     ============================================================ */
  function pageAttachment() {
    if (!requireUnlocked()) return;
    var id = SH.param('n', '');
    var n = noticeById(id);
    var meta = n ? attMeta(n) : null;
    if (!n || !meta) {
      app.className = '';
      app.innerHTML = SH.headGov('archive') + '<div class="gov-shell"><div class="box"><div class="box-bd gov-empty">附件不存在。<p style="margin-top:10px"><a href="notices.html">返回公告归档</a></p></div></div></div>' + SH.footGov();
      return;
    }
    SH.visit('attachment:' + id);
    var expired = meta.status === '已失效' || SH.param('expired') === '1';
    var page = Math.max(1, parseInt(SH.param('page', '1'), 10) || 1);
    var pageLabels = [];
    for (var i = 1; i <= meta.pages; i++) pageLabels.push(i);
    var missing = (meta.missing || []).slice();
    var isMissing = missing.indexOf(page) !== -1;
    var scan = attScan(n);
    var header = '<div class="gov-crumb"><a href="village.html">首页</a><span class="sep">›</span><a href="notices.html">公告归档</a><span class="sep">›</span><a href="' + noticeHref(n) + '">' + esc(n.title) + '</a><span class="sep">›</span>附件</div>';
    if (expired) {
      app.className = '';
      app.innerHTML = SH.headGov('archive') + '<div class="gov-shell">' + header +
        '<div class="box"><div class="box-bd file-fail">' +
          '<h1>文件无法打开</h1>' +
          '<p>该附件可能已从原服务器移除。</p>' +
          '<table class="info-table"><tr><th>文件名称</th><td>' + esc(meta.name.replace(/^附件：/, '')) + '</td></tr>' +
          '<tr><th>格式</th><td>' + esc(meta.ext.toUpperCase()) + '</td></tr><tr><th>大小</th><td>' + esc(meta.size) + '</td></tr>' +
          '<tr><th>上传日期</th><td>' + esc(meta.date) + '</td></tr><tr><th>状态</th><td>已失效</td></tr></table>' +
          '<p style="margin-top:16px"><a href="' + noticeHref(n) + '">← 返回公告</a> &nbsp;·&nbsp; <a href="notices.html">公告归档</a></p>' +
        '</div></div></div>' + SH.footGov();
      return;
    }
    var content = '';
    if (isMissing) {
      content = '<div class="dv-missing"><b>第 ' + page + ' 页缺失</b><p>该页在扫描或上传过程中丢失，无法显示。</p></div>';
    } else if (page === 1 && scan) {
      content = '<div class="dv-scan"><img src="assets/img/' + scan + '" alt="附件扫描件"><div class="dv-scan-note">扫描件 · 第 1 页 · 原件存村委会档案室</div></div>';
    } else {
      var paras = n.body || [''];
      var start = (page - 1) * 2;
      var pageParas = paras.slice(start, start + 2);
      content = '<div class="dv-page"><div class="dv-page-hd">' + esc(n.no) + ' &nbsp;·&nbsp; ' + esc(n.title) + '</div>' +
        (pageParas.length ? pageParas.map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('') : '<p class="muted">（本页为空白）</p>') +
        '<div class="dv-page-foot">第 ' + page + ' 页 / 共 ' + meta.pages + ' 页</div></div>';
    }
    var nav = pageLabels.map(function (p) {
      var miss = missing.indexOf(p) !== -1;
      return '<a href="attachment.html?n=' + encodeURIComponent(n.id) + '&a=0&page=' + p + '"' + (p === page ? ' class="on"' : '') + (miss ? ' data-missing="1"' : '') + '>' + (miss ? p + '（缺失）' : p) + '</a>';
    }).join('');
    app.className = '';
    app.innerHTML = SH.headGov('archive') + '<div class="gov-shell">' + header +
      '<div class="box"><div class="box-hd"><h2>附件预览</h2><span class="more">' + esc(meta.status) + '</span></div><div class="box-bd">' +
        '<div class="dv-wrap"><div class="dv-viewer">' + content + '</div><div class="dv-side">' +
          '<h3>' + esc(meta.name.replace(/^附件：/, '')) + '</h3>' +
          '<div class="dv-meta"><div><span>格式</span><b>' + esc(meta.ext.toUpperCase()) + '</b></div><div><span>大小</span><b>' + esc(meta.size) + '</b></div>' +
          '<div><span>上传日期</span><b>' + esc(meta.date) + '</b></div><div><span>页数</span><b>' + esc(String(meta.pages)) + '</b></div>' +
          '<div><span>状态</span><b>' + esc(meta.status) + '</b></div></div>' +
          '<div class="dv-pager">' + nav + '</div>' +
          '<p class="dv-note">' + (meta.status === '部分缺失' ? '原件部分页面缺失。' : '如需核对原件，请联系村委会档案室。') + '</p>' +
          '<p><a href="' + noticeHref(n) + '">← 返回公告</a></p>' +
        '</div></div>' +
      '</div></div></div>' + SH.footGov();
    document.body.dataset.sec = 'archive';
  }

  /* ============================================================
     管理后台
     ============================================================ */
  function pageAdmin() {
    if (!requireUnlocked()) return;
    if (SH.param('logout') === '1') { S.flags.loggedIn = false; SH.save(); }
    if (S.flags.loggedIn) { location.replace('panel.html'); return; }
    var err = '';
    app.className = '';
    app.innerHTML = SH.headAdmin('', true) + '<div class="login-wrap"><div class="login-box">' +
      '<div class="login-hd"><h1>南岙村网站管理系统</h1><div class="sub">NANAO VILLAGE CMS · 管理员登录</div></div>' +
      '<div class="login-bd"><form id="login-form" autocomplete="off">' +
        '<label>用户名</label><input id="u" type="text" value="admin" placeholder="管理员账号">' +
        '<label>密码</label><input id="p" type="password" placeholder="密码">' +
        '<button class="btn" type="submit">登 录</button>' +
        '<span class="login-err" id="login-err">' + err + '</span></form>' +
        '<p style="margin-top:14px;font-size:11px;color:#9aa7ad;line-height:1.8">本系统仅对授权管理员开放。账号已由旧手机记录；如遗忘密码，请查阅内部资料。</p></div>' +
      '<div class="login-foot"><a href="forum.html">← 返回海边人家论坛</a> · <a href="index.html">资料目录</a></div></div></div>';
    document.getElementById('login-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var u = (document.getElementById('u').value || '').trim();
      var p = document.getElementById('p').value || '';
      if (u === 'admin' && p === 'xudu2012') {
        S.flags.loggedIn = true; S.flags.loginName = u; SH.save();
        SH.advanceStage(4); SH.checkStage();
        location.href = 'panel.html';
      } else {
        document.getElementById('login-err').textContent = '账号或密码错误。请确认你是否知道师公的名字。';
      }
    });
  }

  function requireAdmin() {
    if (!S.flags.loggedIn) { location.replace('admin.html'); return false; }
    return true;
  }

  function pagePanel() {
    if (!requireUnlocked()) return;
    if (!requireAdmin()) return;
    SH.visit('panel');
    SH.advanceStage(Math.max(4, S.stage));
    var m = SH.param('m', 'overview');
    function table(head, rows, cls, rowClasses) {
      return '<table class="del-table ' + (cls || '') + '"><thead><tr>' + head.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (r, ri) {
          var rc = rowClasses && rowClasses[ri] ? ' class="' + rowClasses[ri] + '"' : '';
          return '<tr' + rc + '>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table>';
    }
    var body = '';
    if (m === 'overview') {
      var req = requiredDossiers(), readN = req.filter(function (d) { return dossierRead(d.id); }).length;
      body = '<div class="panel-box"><div class="hd"><span>系统状态</span><span>' + SH.stamp() + '</span></div><div class="bd">' +
        '<p>登录用户：<b>admin</b>　权限：超级管理员</p><p>待处理举报：0　待审核主题：0　异常计数：<b style="color:#a3543c">3</b></p>' +
        '<p>最近一次登录：刚刚（本机 IP 127.0.0.1）</p>' +
        '<p class="req-progress">必读档案：<b>' + readN + ' / ' + req.length + '</b>' + (readN === req.length ? '　<span class="tag-new">已读完</span>' : '') + '</p></div></div>' +
        '<div class="panel-box"><div class="hd"><span>档案目录</span><span>' + req.length + ' 份必读</span></div><div class="bd"><ul class="dossier-list">' +
        req.map(function (d) {
          var done = dossierRead(d.id);
          return '<li class="' + (done ? 'is-read' : '') + '"><a href="dossier.html?id=' + d.id + '">' + esc(d.title) + '</a>' +
            '<span class="dl-meta">' + esc(d.id) + ' · ' + esc(d.type) + ' · ' + esc(d.modified) + '</span>' +
            (done ? '<span class="dl-read">已读</span>' : '<span class="dl-lock">待读</span>') + '</li>';
        }).join('') + '</ul>' +
        (readN === req.length ? '<p class="search-note">全部必读档案已读完。系统即将要求你确认“许渡”的含义。<br><a class="req-go" href="ending.html?e=question">继续：许渡是谁？ →</a></p>' : '<p class="search-note">读完以上档案后，系统才会继续。</p>') +
        '</div></div>';
    }
    if (m === 'deleted') {
      var rows = A.admin.deleted.map(function (r) { return r.map(function (c, i) { return i === 0 ? '<span class="mono">' + esc(c) + '</span>' : esc(c); }); });
      rows.push(['<span class="mono">' + SH.stamp() + '</span>', '登录后台', '—', 'admin', '<span class="tag-new">新访客 · 本次</span>']);
      body = '<div class="panel-box"><div class="hd"><span>删帖 / 操作记录</span><span>共 ' + rows.length + ' 条</span></div><div class="bd">' + table(['时间', '操作', '对象', '操作人', '备注'], rows, '', rows.map(function (_, i) { return i === rows.length - 1 ? 'player-row' : ''; })) +
        '<p class="search-note">最后一条记录由系统自动写入。操作时间取自当前设备。</p></div></div>';
      grant('CLUE-012');
    }
    if (m === 'users') {
      body = '<div class="panel-box"><div class="hd"><span>用户记录</span><span>214 人</span></div><div class="bd">' +
        table(['用户名', '姓名', '组别', '最后登录', '状态', '备注'], A.admin.users.map(function (r) { return r.map(function (c) { return esc(c); }); })) + '</div></div>';
    }
    if (m === 'access') {
      var rows = A.admin.access.map(function (r) { return r.map(function (c) { return esc(c); }); });
      rows.push([SH.stamp(), 'guest', '127.0.0.1', '当前页面', '浏览']);
      body = '<div class="panel-box"><div class="hd"><span>访问日志</span><span>最后更新：实时</span></div><div class="bd">' +
        table(['时间', '用户', 'IP', '页面', '动作'], rows) +
        '<p class="search-note">日志中最后一条与你当前的访问时间一致。</p></div></div>';
      grant('CLUE-011');
    }
    if (m === 'files') {
      body = '<div class="panel-box"><div class="hd"><span>附件目录</span><span>' + A.admin.files.length + ' 个文件</span></div><div class="bd">' +
        table(['文件名', '类型', '大小', '日期', '状态', '备注'], A.admin.files.map(function (r) { return r.map(function (c) { return esc(c); }); })) + '</div></div>';
    }
    if (m === 'restore') {
      body = '<div class="panel-box"><div class="hd"><span>文件恢复系统</span><span>队列</span></div><div class="bd">' +
        table(['文件', '类型', '状态', '说明'], A.admin.restore.map(function (r) { return r.map(function (c) { return esc(c); }); })) +
        '<p class="search-note">部分文件无法恢复。恢复队列中存在一个不在原始目录中的文件：visitor_register.csv。</p></div></div>';
    }
    if (m === 'perm') {
      body = '<div class="panel-box"><div class="hd"><span>权限异常记录</span><span>6 条</span></div><div class="bd">' +
        table(['时间', '账号', '动作', '对象', '说明'], A.admin.perm.map(function (r) { return r.map(function (c) { return esc(c); }); })) + '</div></div>';
    }
    if (m === 'db') {
      body = '<div class="panel-box"><div class="hd"><span>旧版本数据库</span><span>备份 2014-06-08</span></div><div class="bd">' +
        table(['表名', '记录数', '最后修改', '备注'], A.admin.db.map(function (r) { return r.map(function (c) { return esc(c); }); })) + '</div></div>';
    }
    app.className = '';
    app.innerHTML = SH.headAdmin(m === 'overview' ? 'overview' : m) + '<div class="bk-shell">' + body + '</div>';
    SH.checkStage();
    maybeAskXudu();
  }

  /* ============================================================
     档案
     ============================================================ */
  function pageDossier() {
    if (!requireUnlocked()) return;
    if (!requireAdmin()) return;
    var id = SH.param('id', 'A01');
    var d = null;
    A.dossiers.forEach(function (x) { if (x.id === id) d = x; });
    if (!d) { location.replace('panel.html'); return; }
    SH.visit('dossier:' + id);
    SH.advanceStage(Math.max(4, S.stage));
    markDossierRead(id);
    (d.clues || []).forEach(function (c) { grant(c); });
    if (id === 'A01' || id === 'A02' || id === 'A03' || id === 'A04' || id === 'A05') SH.advanceStage(Math.max(4, S.stage));
    if (id === 'A06' || id === 'A07' || id === 'A08') SH.advanceStage(5);

    var blocks = [];
    (d.body || []).forEach(function (p) { blocks.push('<p>' + rich(p) + '</p>'); });
    (d.tables || []).forEach(function (t) { blocks.push(dossierTable(t)); });
    if (d.scrollText && d.scrollText.length) {
      blocks.push('<div class="doc-scroll">' +
        (d.scrollTitle ? '<div class="ds-title">' + esc(d.scrollTitle) + '</div>' : '') +
        d.scrollText.map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('') +
        '</div>');
    }
    (d.afterTables || []).forEach(function (p) { blocks.push('<p>' + rich(p) + '</p>'); });
    if (d.revision) blocks.push(dossierRevision(d.revision));
    if (d.quote) blocks.push('<blockquote class="doc-quote">' + d.quote.split('\n').map(function (l) { return '<span>' + rich(l) + '</span>'; }).join('') + '</blockquote>');
    if (d.hand) blocks.push('<div class="doc-hand">' + d.hand.split('\n').map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>');
    if (d.gallery) blocks.push('<div class="dossier-gallery">' + d.gallery.map(function (g) {
      return '<figure class="scan-figure"><div class="photo-old"><img src="' + esc(g.img) + '" alt="' + esc(g.title) + '"></div><figcaption>' + esc(g.title) + '</figcaption></figure>';
    }).join('') + '</div>');
    if (d.links && d.links.length) {
      blocks.push('<div class="dossier-links">' + d.links.map(function (l) {
        return '<a href="' + esc(l.href) + '">' + esc(l.text) + ' →</a>';
      }).join('') + '</div>');
    }
    var att = (d.attachments && d.attachments.length) ? '<div class="doc-attach"><h3>附件</h3>' + d.attachments.map(function (f) {
      return '<div class="att-row"><span class="att-name">' + esc(f.name) + '</span><span class="att-status ' + (f.status === '正常' ? '' : 'bad') + '">' + esc(f.status) + '</span></div>';
    }).join('') + '</div>' : '';
    var req = requiredDossiers(), readN = req.filter(function (x) { return dossierRead(x.id); }).length;
    app.className = '';
    app.innerHTML = SH.headAdmin('') + '<div class="bk-shell">' +
      '<div class="doc"><div class="doc-stamp ' + (d.stamp === '绝密' || d.stamp === '已删除' ? '' : 'blue') + '">' + esc(d.stamp) + '</div>' +
      '<div class="doc-hd"><h1>' + esc(d.title) + '</h1><div class="meta">' +
        '档案编号：' + esc(d.id) + '<br>类型：' + esc(d.type) + '<br>创建：' + esc(d.created) + '<br>最后修改：' + esc(d.modified) + '<br>来源：' + esc(d.source) + '<br>状态：' + esc(d.status) +
      '</div></div>' +
      (d.summary ? '<p class="doc-summary">' + esc(d.summary) + '</p>' : '') +
      blocks.join('') + att +
      '<div class="doc-foot"><span>档案编号：' + esc(d.id) + ' · 必读 ' + readN + ' / ' + req.length + '</span><span><a href="panel.html">← 返回控制面板</a></span></div></div></div>';
    setupRevision(app);
    SH.checkStage();
    maybeAskXudu();
  }

  function pageScroll() {
    if (!S.flags.loggedIn) { location.replace('admin.html'); return; }
    location.replace('dossier.html?id=A08');
  }

  function pageVisitor() {
    location.replace('panel.html');
  }

  /* ============================================================
     结局：许渡是谁？
     ============================================================ */
  function endingRecord(id) {
    if (S.endings.indexOf(id) === -1) { S.endings.push(id); SH.save(); }
    S.flags.endingStarted = true; S.flags.endingId = id; SH.save();
    SH.advanceStage(6);
  }
  function endingActions(extra, at) {
    var attrs = (at != null) ? ' data-at="' + at.toFixed(2) + '" style="display:none;opacity:0"' : '';
    return '<div class="ending-actions"' + attrs + '>' + (extra || '') +
      '<a href="index.html">回到资料目录</a><a href="investigate.html">调查记录</a><a href="about.html">关于本作品</a></div>';
  }
  function endingLineDuration(l) {
    var n = String(l || '').length;
    return Math.max(2.6, Math.min(7.0, 1.4 + n * 0.055));
  }
  function endingSequence(lines, startAt) {
    var t = (startAt == null ? 0.9 : startAt);
    var html = (lines || []).map(function (l) {
      var at = t;
      t += endingLineDuration(l);
      return '<p class="ending-line" data-at="' + at.toFixed(2) + '" style="display:none;opacity:0">' + esc(l) + '</p>';
    }).join('');
    return { html: html, end: t };
  }
  function paintEndingReveals() {
    var nodes = $$('[data-at]', app);
    nodes.sort(function (a, b) { return Number(a.getAttribute('data-at')) - Number(b.getAttribute('data-at')); });
    nodes.forEach(function (el) {
      var at = Number(el.getAttribute('data-at')) || 0;
      setTimeout(function () {
        if (!document.body.contains(el)) return;
        el.style.display = el.getAttribute('data-block') === '1' ? 'block' : '';
        el.style.opacity = '1';
        el.style.animation = 'ending-in 1.15s ease-out forwards';
        try {
          var rect = el.getBoundingClientRect();
          if (rect.bottom > window.innerHeight - 32) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        } catch (e) {}
      }, at * 1000);
    });
  }
  function endingAllowed() { return !!S.flags.endingStarted || allRequiredRead(); }
  function pageEnding() {
    if (!endingAllowed()) { location.replace('panel.html'); return; }
    var e = SH.param('e', 'first');
    if (e === 'teacher' || e === '1') { location.replace('village.html?end=teacher'); return; }
    var F = A.endingFlow;
    if (e === '2' || e === '3') e = 'first';
    if (e === 'question') {
      S.flags.endingStarted = true; SH.save();
      var Q = F.question;
      app.className = '';
      app.innerHTML = '<div class="ending-wrap"><div class="ending-kicker">' + esc(Q.kicker) + '</div>' +
        '<h1>' + esc(Q.title) + '</h1><div class="ending-body"><p>' + esc(Q.text) + '</p></div>' +
        '<div class="ending-choices">' + Q.options.map(function (o) {
          return '<a class="ending-choice" href="' + esc(o.href) + '">' + esc(o.label) + '</a>';
        }).join('') + '</div>' +
        '<div class="ending-actions"><a href="panel.html">返回控制面板</a><a href="index.html">回到资料目录</a></div></div>';
      SH.advanceStage(6);
      return;
    }
    var D = F[e];
    if (e === 'after') {
      var X = F.xudu2;
      D = {
        kicker: X.afterKicker || '真结局后日谈 · 另一片海岸',
        title: X.afterTitle || '',
        lines: X.after || [],
        endTitle: '真结局 · 另一片海岸'
      };
      endingRecord('xudu2');
      grant('CLUE-021');
    }
    if (!D) { location.replace('index.html'); return; }
    if (e === 'xudu1') endingRecord('xudu1');
    if (e === 'xudu2') { endingRecord('xudu2'); grant('CLUE-021'); }
    var main = endingSequence(D.lines || [], 0.9);
    var cursor = main.end;
    var promptAt = main.end + 0.2;
    var body = '<div class="ending-wrap">' +
      '<div class="ending-kicker">' + esc(D.kicker || 'ENDING') + '</div>' +
      '<h1>' + esc(D.title || '') + '</h1>' +
      '<div class="ending-body">' + main.html + '</div>';
    if (D.prompt) body += '<div class="ending-prompt" data-at="' + promptAt.toFixed(2) + '" style="display:none;opacity:0">' + esc(D.prompt) + '</div>';
    if (D.options) {
      body += '<div class="ending-choices" data-at="' + promptAt.toFixed(2) + '" style="display:none;opacity:0">' + D.options.map(function (o) {
        return '<a class="ending-choice" href="' + esc(o.href) + '">' + esc(o.label) + '</a>';
      }).join('') + '</div>';
    }
    if (D.next) body += '<div class="ending-choices" data-at="' + promptAt.toFixed(2) + '" style="display:none;opacity:0"><a class="ending-choice" href="' + esc(D.next) + '">' + esc(D.nextLabel || '继续') + ' →</a></div>';
    if (D.tail) {
      var tailAt = cursor + 0.2;
      body += '<div class="ending-last ending-tail" data-at="' + tailAt.toFixed(2) + '" style="display:none;opacity:0">' + esc(D.tail) + '</div>';
      cursor = tailAt + 1.9;
    }
    if (D.endTitle) {
      var titleAt = cursor + 0.5;
      body += '<div class="ending-final" data-at="' + titleAt.toFixed(2) + '" style="display:none;opacity:0">' + esc(D.endTitle) + '</div>';
      cursor = titleAt + 1.2;
    }
    var finalAt = cursor + 0.3;
    if (e === 'xudu2') {
      body += '<div class="ending-choices ending-next-chapter" data-at="' + finalAt.toFixed(2) + '" style="display:none;opacity:0"><a class="ending-choice" href="ending.html?e=after">后日谈 · 另一片海岸 →</a></div>';
    }
    if (e === 'first') body += endingActions('', finalAt);
    else if (e === 'xudu1') body += endingActions('<a href="village.html?end=teacher">查看 2015 年太牢通告</a>', finalAt + 0.3);
    else if (e === 'xudu2') body += endingActions('', finalAt + 1.0);
    else body += endingActions('', finalAt);
    body += '<div class="ending-tiny" data-at="' + (finalAt + (e === 'xudu2' ? 1.6 : 0.8)).toFixed(2) + '" style="display:none;opacity:0">已记录结局：' + S.endings.length + ' / 3</div></div>';
    app.className = '';
    app.innerHTML = body;
    paintEndingReveals();
    try { window.scrollTo(0, 0); } catch (err) {}
    SH.checkStage();
  }

  /* ============================================================
     调查面板
     ============================================================ */
function pageInvestigate() {
    SH.visit('investigate');
    var tab = SH.param('tab', S.flags.invTab || 'home');
    if (tab === 'clues') tab = 'records';
    if (['home', 'records', 'timeline', 'people', 'hints'].indexOf(tab) === -1) tab = 'home';
    S.flags.invTab = tab; SH.save();
    var info = C.stageInfo[S.stage] || C.stageInfo[0];
    function tabs() {
      return '<div class="inv-tabs">' + [['home', '概览'], ['records', '资料记录'], ['timeline', '时间线'], ['people', '人物'], ['hints', '提示']].map(function (t) {
        return '<a href="investigate.html?tab=' + t[0] + '"' + (tab === t[0] ? ' class="on"' : '') + '>' + t[1] + '</a>';
      }).join('') + '</div>';
    }
    function fmtTime(ts) {
      if (!ts) return '—';
      var d = new Date(ts);
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + ' ' +
        ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }
    function clueTime(id) { return (S.clueTimes && S.clueTimes[id]) || 0; }
    function sourceLink(c) { return '<a href="' + esc(c.source) + '">' + esc(c.site) + '</a>'; }
    var content = '';

    if (tab === 'home') {
      /* 内部页面 ID 转成玩家看得懂的中文名，避免把 gov:people 这类键直接露出来 */
      function visitLabel(k) {
        var secs = { home: '首页', about: '村庄概况', history: '历史文化', news: '活动公告', photos: '影像南岙', people: '机构人员', contact: '联系我们', archive: '公告归档' };
        if (k === 'prologue') return '资料目录';
        if (k === 'forum') return '海边人家论坛';
        if (k === 'old') return '旧帖存档（2011）';
        if (k === 'chat') return '渔讯聊天备份';
        if (k === 'investigate') return '调查记录';
        if (k === 'search') return '档案检索';
        if (k === 'panel') return '网站后台 · 控制面板';
        if (k === 'scroll') return '档案 · 夹层附页（手迹）';
        if (k.indexOf('gov:') === 0) return '官网 · ' + (secs[k.slice(4)] || '栏目');
        if (k.indexOf('thread:') === 0) {
          var t = threadById(k.slice(7));
          return t ? '论坛 · ' + t.title : '论坛帖子';
        }
        if (k.indexOf('chat:') === 0) {
          var cid = k.slice(5), cname = cid;
          ((window.SH_CHAT && window.SH_CHAT.contacts) || []).forEach(function (c) { if (c.id === cid) cname = c.name; });
          return '渔讯 · ' + cname;
        }
        if (k.indexOf('notice:') === 0) {
          var n = noticeById(k.slice(7));
          return n ? '公告 · ' + n.title : '公告正文';
        }
        if (k.indexOf('attachment:') === 0) {
          var an = noticeById(k.slice(11));
          return an ? '附件 · ' + an.title : '附件预览';
        }
        if (k.indexOf('dossier:') === 0) {
          var did = k.slice(8), dd = null;
          (A.dossiers || []).forEach(function (d) { if (d.id === did) dd = d; });
          return dd ? '档案 · ' + dd.title : '档案';
        }
        return k;
      }
      /* 按最后一次浏览时间排序；调查记录本身不算“浏览内容”，排除以免永远占第一条 */
      var recent = Object.keys(S.visited).filter(function (k) { return k !== 'investigate'; }).sort(function (a, b) {
        return ((S.visited[b] && S.visited[b].last) || 0) - ((S.visited[a] && S.visited[a].last) || 0);
      }).slice(0, 8);
      var notes = [];
      if (SH.hasClue('CLUE-004') && SH.hasClue('CLUE-006')) notes.push('聊天截图里的志愿者名单有六人，官网现行公示只有五人。');
      if (SH.hasClue('CLUE-011')) notes.push('两次后台登录使用了同一个账号：admin。');
      if (SH.visitCount('thread:h31') >= 1) notes.push('被删除的旧帖在缓存里保留了最后一楼。');
      if (S.flags.loggedIn) notes.push('后台访问日志最后一条记录的时间与当前访问时间一致。');
      if (S.flags.allRequiredRead) notes.push('8 份必读档案已全部读完。');
      content = '<div class="inv-grid"><div class="inv-main">' +
        '<div class="inv-card"><div class="ic-hd">当前整理</div><div class="ic-bd">' +
          '<div class="inv-stage"><span class="is-no">调查记录 · 本地</span><h2>' + esc(info.title.replace(/^第.章 · /, '')) + '</h2>' +
          '<p>' + esc(info.desc) + '</p>' +
          '<p class="inv-tip">下一步可以查阅：' + esc(info.goal) + '</p></div></div></div>' +
        '<div class="inv-card"><div class="ic-hd">最近浏览</div><div class="ic-bd"><ul class="inv-list">' +
          (recent.length ? recent.map(function (k) {
            var label = visitLabel(k);
            return '<li><span class="vl" title="' + esc(label) + '">' + esc(label) + '</span><em>' + (S.visited[k].n) + ' 次</em></li>';
          }).join('') : '<li class="muted">还没有浏览记录。</li>') +
        '</ul></div></div>' +
        '<div class="inv-card"><div class="ic-hd">资料中的不一致记录 <span class="ic-count">' + notes.length + '</span></div><div class="ic-bd">' +
          (notes.length ? '<ul class="inv-anomaly">' + notes.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' : '<p class="muted">暂未记录。</p>') +
        '</div></div>' +
      '</div><div class="inv-side">' +
        '<div class="inv-card"><div class="ic-hd">整理概况</div><div class="ic-bd">' +
          '<div class="inv-row"><span>资料记录</span><b>' + SH.clueCount() + ' 条</b></div>' +
          '<div class="inv-row"><span>已浏览页面</span><b>' + Object.keys(S.visited).length + ' 个</b></div>' +
          '<div class="inv-row"><span>已读公告</span><b>' + Object.keys(S.visited).filter(function (k) { return k.indexOf('notice:') === 0; }).length + ' 条</b></div>' +
          '<div class="inv-row"><span>结局</span><b>' + S.endings.length + ' / 3</b></div>' +
          '<p class="inv-tip">浏览与记录保存在本机浏览器，刷新不会丢失。</p></div></div>' +
        '<div class="inv-card"><div class="ic-hd">常用入口</div><div class="ic-bd inv-links">' +
          '<a href="forum.html">海边人家论坛</a><a href="village.html">南岙村官网</a><a href="notices.html">公告归档</a><a href="chat.html">渔讯备份</a><a href="panel.html">网站后台</a><a href="dossier.html?id=A01">档案目录（需权限）</a>' +
        '</div></div></div></div>';
    }

    if (tab === 'records') {
      var got = C.clues.filter(function (c) { return SH.hasClue(c.id); });
      content = '<div class="inv-card"><div class="ic-hd">资料记录 <span class="ic-count">' + got.length + ' 条</span></div><div class="ic-bd">' +
        '<p class="inv-tip">浏览重要页面时，系统会自动留下一条资料记录；记录只保存资料来源与原文摘要，不替玩家下结论。</p>' +
        (got.length ? '<div class="record-list">' + got.map(function (c) {
          return '<div class="record-row"><div class="rr-main"><div class="rr-name">' + esc(c.name) + '</div>' +
            '<div class="rr-note">' + esc(c.note) + '</div>' +
            '<div class="rr-meta">来源：' + sourceLink(c) + ' &nbsp;·&nbsp; 记录时间：' + fmtTime(clueTime(c.id)) + '</div></div>' +
            '<div class="rr-side"><a href="' + esc(c.source) + '">查看原文</a></div></div>';
        }).join('') + '</div>' : '<div class="notes-empty">还没有资料记录。浏览论坛、官网、聊天或档案时，重要页面会自动记录在这里。</div>') +
      '</div></div>';
    }

    if (tab === 'timeline') {
      var known = C.timeline.filter(function (e) { return !e.clue || SH.hasClue(e.clue); });
      content = '<div class="inv-card"><div class="ic-hd">时间线 <span class="ic-count">' + known.length + ' 个节点</span></div><div class="ic-bd">' +
        '<p class="inv-tip">时间线按资料中出现的日期整理，条目下标注来源。不同来源的日期可能不完全一致。</p>' +
        '<ul class="timeline">' + known.map(function (e) {
          var src = e.clue && SH.clueMap[e.clue] ? SH.clueMap[e.clue] : null;
          return '<li><span class="tl-date">' + esc(e.date) + '</span><span class="tl-dot"></span><span class="tl-main"><b>' + esc(e.title) + '</b>' +
            '<em>' + esc(e.text) + '</em>' +
            (src ? '<span class="tl-src">来源：' + sourceLink(src) + '</span>' : '<span class="tl-src">来源：村志 / 村委会资料</span>') + '</span></li>';
        }).join('') + '</ul></div></div>';
    }

    if (tab === 'people') {
      var people = C.people.filter(function (p) { return !p.clue || SH.hasClue(p.clue); });
      content = '<div class="inv-card"><div class="ic-hd">人物资料</div><div class="ic-bd">' +
        '<p class="inv-tip">只列出已有资料提及的人物。关系未证实的，标注为“资料提及”或“尚未核实”。</p>' +
        '<div class="people-list">' + people.map(function (p) {
          var confirmed = p.clue && SH.hasClue(p.clue);
          return '<div class="people-row"><div class="pr-hd"><b>' + esc(p.name) + '</b><span>' + esc(p.role) + '</span></div>' +
            '<div class="pr-body"><p><b>已知：</b>' + p.known.map(esc).join('；') + '</p>' +
            '<p><b>未确认：</b>' + p.unknown.map(esc).join('；') + '</p>' +
            '<p><b>关系：</b>' + p.relations.map(function (r) { return esc(r[0]) + '（' + esc(r[1]) + '，' + (confirmed ? '资料提及' : '尚未核实') + '）'; }).join('、') + '</p>' +
            (p.clue && SH.clueMap[p.clue] ? '<p class="pr-src">来源：' + sourceLink(SH.clueMap[p.clue]) + '</p>' : '') +
            '</div></div>';
        }).join('') + '</div></div></div>';
    }

    if (tab === 'hints') {
      var hs = C.hintsAll || C.hints[S.stage] || C.hints[0];
      content = '<div class="inv-card"><div class="ic-hd">调查提示</div><div class="ic-bd">' +
        '<p class="inv-tip">提示只提供方向，不提供答案。建议先自行浏览。</p>' +
        hs.map(function (h, i) { return '<div class="hint-line"><span class="hl-no">' + ['方向', '关联', '查找'][i] + '</span><p>' + esc(h) + '</p></div>'; }).join('') +
        '<div class="hint-sub"><a href="investigate.html?tab=home">返回概览</a></div></div></div>';
    }

    app.className = '';
    app.innerHTML = SH.headArchive('invest', '', '调查记录 · 本地整理') +
      '<div class="inv-wrap"><div class="inv-hd"><h1>调查记录</h1><span class="inv-sub">本地整理 · 自动保存</span></div>' + tabs() + content + '</div>' + SH.footArchive();
    SH.checkStage();
  }

  /* ============================================================
     全站检索
     ============================================================ */
  function pageSearch() {
    if (!requireUnlocked()) return;
    SH.visit('search');
    var q = (SH.param('q', '') || '').trim();
    var nq = norm(q);
    var groups = [];

    function has(text) { return nq && norm(text).indexOf(nq) !== -1; }
    function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
    function hl(text) {
      var t = esc(text);
      if (!q) return t;
      try { return t.replace(new RegExp('(' + escRe(q) + ')', 'ig'), '<b class="kwb">$1</b>'); } catch (e) { return t; }
    }
    function cut(text, len) {
      var s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
      if (s.length <= len) return s;
      var i = s.toLowerCase().indexOf(q.toLowerCase());
      if (i > 24) {
        var start = Math.max(0, i - 26);
        return '…' + s.slice(start, start + len) + '…';
      }
      return s.slice(0, len) + '…';
    }
    function push(title, items) { if (items.length) groups.push({ title: title, items: items }); }

    var restrictedQuery = !!nq && nq.indexOf('许渡') !== -1;
    if (nq) {
      var posts = searchForum(q).visible.slice(0, 12).map(function (t) {
        return { href: 'thread.html?id=' + t.id, title: t.title, meta: t.author + ' · ' + t.time, text: t.body };
      });
      push('论坛主题', posts);

      var notices = (G.notices || []).filter(function (n) {
        return has([n.title, n.no, n.dept, (n.body || []).join(' '), (n.tags || []).join(' ')].join(' '));
      }).slice(0, 12).map(function (n) {
        return { href: noticeHref(n), title: n.title, meta: n.no + ' · ' + n.date, text: (n.body || [''])[0] };
      });
      push('公告', notices);

      var people = (G.people || []).filter(function (p) {
        return has([p.name, p.role, p.desc].join(' '));
      }).map(function (p) {
        return { href: 'person.html?id=' + encodeURIComponent(p.name), title: p.name, meta: p.role, text: p.desc };
      });
      push('机构人员', people);

      var chat = window.SH_CHAT;
      var chatItems = [];
      ((chat && chat.contacts) || []).forEach(function (c) {
        var conv = (chat.conversations && chat.conversations[c.id]) || [];
        var texts = [];
        var firstMsg = '';
        var hitMsg = '';
        conv.forEach(function (g) {
          (g.msgs || []).forEach(function (m) {
            if (!firstMsg && m.text) firstMsg = m.text;
            if (!hitMsg && has((m.who || '') + ' ' + (m.text || ''))) hitMsg = m.text;
            texts.push(m.who + ' ' + m.text);
          });
        });
        if (has(c.name + ' ' + texts.join(' '))) {
          chatItems.push({ href: 'chat.html?c=' + c.id, title: '渔讯 · ' + c.name, meta: c.status || '聊天备份', text: hitMsg || firstMsg });
        }
      });
      push('渔讯聊天', chatItems);

      var photos = (G.photos || []).filter(function (p) {
        return has([p.title, p.cap, p.place, p.by].join(' '));
      }).map(function (p) {
        return { href: 'village.html#photos', title: p.title, meta: (p.date || '') + ' · ' + (p.place || ''), text: p.cap };
      });
      push('影像南岙', photos);

      var olds = ((A.old && A.old.posts) || []).filter(function (p) {
        return has([p.title, p.body, (p.replies || []).map(function (r) { return r.text; }).join(' ')].join(' '));
      }).map(function (p) {
        return { href: 'old.html', title: p.title, meta: p.author + ' · ' + p.time, text: p.body };
      });
      push('旧帖存档', olds);

      var chron = ((A.chronicle && A.chronicle.sections) || []).filter(function (s) {
        return has([s.h].concat(s.p || []).join(' '));
      }).slice(0, 6).map(function (s) {
        return { href: 'chronicle.html', title: '南岙村志 · ' + s.h, meta: '村志残页', text: (s.p || []).join(' ') };
      });
      push('村志', chron);

      if (S.flags.loggedIn) {
        var doss = (A.dossiers || []).filter(function (d) {
          return has([d.title, d.summary, (d.body || []).join(' '), (d.tables || []).map(function (t) { return (t.rows || []).map(function (r) { return r.join(' '); }).join(' '); }).join(' '), d.id].join(' '));
        }).slice(0, 10).map(function (d) {
          return { href: 'dossier.html?id=' + d.id, title: d.title, meta: d.id + ' · ' + d.type, text: d.summary || (d.body || [''])[0] };
        });
        push('未编目档案', doss);
      }
      if (restrictedQuery && !S.flags.loggedIn) groups = [];
    }

    var restrictedHtml = '';
    if (restrictedQuery && !S.flags.loggedIn) {
      restrictedHtml = '<section class="ps-group ps-restricted"><h2>受限记录<span>2 条</span></h2>' +
        '<ul class="ps-list">' +
          '<li><span class="ps-lock">论坛删帖及恢复记录</span><span class="ps-meta">需管理员权限</span><p>该记录未公开。登录网站管理系统后可查阅。</p></li>' +
          '<li><span class="ps-lock">历代许渡交接名录（残）</span><span class="ps-meta">需管理员权限</span><p>该档案未公开。登录网站管理系统后可查阅。</p></li>' +
        '</ul><p class="ps-note">公开资料中没有“许渡”的相关记录。管理员入口见资料目录右侧或论坛页脚。</p></section>';
    }

    var total = groups.reduce(function (n, g) { return n + g.items.length; }, 0);
    var groupsHtml = groups.map(function (g) {
      return '<section class="ps-group"><h2>' + esc(g.title) + '<span>' + g.items.length + ' 条</span></h2><ul class="ps-list">' +
        g.items.map(function (it) {
          return '<li><a href="' + esc(it.href) + '">' + hl(it.title) + '</a>' +
            '<span class="ps-meta">' + esc(it.meta || '') + '</span>' +
            (it.text ? '<p>' + hl(cut(it.text, 96)) + '</p>' : '') + '</li>';
        }).join('') + '</ul></section>';
    }).join('');

    var form = '<form class="ps-search" action="search.html" method="get" role="search">' +
      '<input type="search" name="q" value="' + esc(q) + '" placeholder="输入姓名、地点、年份或档案编号" autocomplete="off">' +
      '<button type="submit">检索</button></form>';

    var empty = '<div class="ps-empty">没有找到“' + esc(q) + '”相关内容。可换用人物名、地点、年份或公告文号。</div>';
    var hint = '<div class="ps-empty">可检索论坛主题、公告、机构人员、渔讯聊天、影像说明、旧帖存档与村志残页；输入关键词后按回车。</div>';
    var resultHtml;
    if (!nq) resultHtml = hint;
    else if (groups.length) resultHtml = groupsHtml + restrictedHtml;
    else if (restrictedQuery) resultHtml = restrictedHtml;
    else resultHtml = empty;

    app.className = '';
    app.innerHTML = SH.headArchive('', '', '档案检索 · 全站关键词') +
      '<div class="ps-wrap"><div class="ps-hd"><h1>档案检索</h1><span>' +
        (nq ? '关键词：“' + esc(q) + '” · 公开 ' + total + ' 条' + (restrictedQuery && !S.flags.loggedIn ? ' · 受限 2 条' : '') : '全站关键词检索') +
      '</span></div>' + form +
      resultHtml +
      '<p class="ps-note">论坛中未列入版块的旧帖，仍需在海边人家论坛内单独检索。</p>' +
      '</div>' + SH.footArchive();
    SH.checkStage();
  }

  /* ============================================================
     村志 / 关于 / 站点地图
     ============================================================ */
  function pageChronicle() {
    if (!requireUnlocked()) return;
    SH.visit('chronicle');
    var C2 = A.chronicle;
    app.className = '';
    app.innerHTML = SH.headForum('old') + '<div class="old-shell"><div class="old-frame">' +
      '<div class="old-top"><h1>' + esc(C2.title) + '</h1><span class="meta">' + esc(C2.meta) + '</span></div>' +
      '<p style="font-size:12px;color:#8a7f66;margin-bottom:16px">以下内容由搜索索引从旧帖缓存中恢复，与原志可能有出入。</p>' +
      '<div class="chronicle-body">' + C2.sections.map(function (s) {
        return '<h2>' + esc(s.h) + '</h2>' + s.p.map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('');
      }).join('') + '</div>' +
      '<div class="old-foot"><span><a href="forum.html">← 返回海边人家论坛</a></span><span><a href="village.html#history">官网 · 历史文化</a></span></div>' +      '</div></div>' + SH.footArchive();
    SH.checkStage();
  }

  function pageAbout() {
    app.className = '';
    app.innerHTML = SH.headArchive('', '', '说明') + '<div class="arc-body"><div class="arc-hero">' +
      '<div class="arc-kicker">ABOUT THIS ARCHIVE</div><h1>关于《随海》</h1>' +
      '<p class="arc-p">《随海》是一部民俗恐怖 / 档案解谜类网页叙事作品。你以一名资料恢复人员的身份，进入 2014 年南岙村的旧网页存档。</p>' +
      '<h2>怎么玩</h2><p class="arc-p">从资料目录开始浏览。各站点均提供站内检索，可按标题、人物、时间或文件编号查找资料。找不到方向时，可以打开调查面板查看已浏览的记录、时间线与提示。</p>' +
      '<p class="arc-p">进度保存在浏览器 localStorage，刷新不会丢失。清除进度请点击下方按钮。</p>' +
      '<h2>内容说明</h2><p class="arc-p">人物、机构、事件均属虚构。图片为创作素材，无外部依赖。</p>' +
      '<p><button id="reset-btn" class="arc-btn ghost">重置全部进度</button></p>' +
      '<p style="margin-top:16px"><a href="index.html">← 返回资料目录</a></p></div></div>' + SH.footArchive();
    var b = document.getElementById('reset-btn');
    if (b) b.addEventListener('click', function () { if (confirm('确定清除全部进度？')) SH.reset(); });
  }

  function pageSitemap() {
    app.className = '';
    app.innerHTML = SH.headArchive('', '', '网站地图') + '<div class="arc-body"><div class="arc-hero">' +
      '<h1>网站地图</h1><p class="arc-p">本页为恢复小组整理的站点结构。部分条目需要权限。</p>' +
      '<div class="sitemap">' +
      '<h2>公开页面</h2><a href="index.html">资料目录</a><a href="search.html">档案检索</a><a href="forum.html">海边人家论坛</a><a href="old.html">旧帖存档（2011）</a>' +
      '<a href="chat.html">渔讯聊天备份</a><a href="village.html">南岙村官方网站</a><a href="notices.html">公告归档</a><a href="old.html">旧帖存档（2011）</a><a href="investigate.html">调查记录</a><a href="about.html">说明</a>' +      '<h2>受限页面</h2><a href="admin.html">网站管理系统</a><a href="panel.html">控制面板</a><a href="dossier.html?id=A01">档案目录</a>' +
      '<span style="color:#5f7276">/backup/2014/（目录不存在）</span><span style="color:#5f7276">/data/2014/visitor_register.csv（无法读取）</span>' +
      '</div></div></div>' + SH.footArchive();
  }

  /* ============================================================
     邮箱自动回复
     ============================================================ */
  function pageMail() {
    if (!requireUnlocked()) return;
    var M = A.mail;
    var unlocked = S.flags.loggedIn || S.stage >= 1;
    var variant = S.flags.loggedIn && SH.param('v') === '1';
    var body = variant ? M.variant : (unlocked ? M.body : M.generic);
    var sig = variant ? '' : (unlocked ? M.sig : M.genericSig);
    app.className = '';
    app.innerHTML = SH.headGov('contact') + '<div class="mail-shell"><div class="mail-card' + (variant ? ' is-variant' : '') + '">' +
      '<div class="mail-hd"><h1>' + (variant ? 'Re: 你好' : esc(M.subject)) + '</h1><div class="addr">' + (variant ? 'zhengming@nanao-village.gov.cn' : esc(M.to)) + '</div></div>' +
      '<div class="mail-meta"><div><b>发件人：</b>' + (variant ? '郑明 &lt;zhengming@nanao-village.gov.cn&gt;' : '南岙民俗保护协会 &lt;' + esc(M.to) + '&gt;') + '</div>' +
      '<div><b>收件人：</b>admin@nanao-village.gov.cn</div><div><b>时间：</b>' + SH.stamp() + '</div></div>' +
      '<div class="mail-body">' + body.map(function (p, i) { return '<p' + (variant && i === 1 ? ' class="variant"' : '') + '>' + esc(p) + '</p>'; }).join('') +
      (sig ? '<div class="sig">' + esc(sig).replace(/\n/g, '<br>') + '</div>' : '') + '</div>' +
      '<div class="mail-foot">' + (variant ? '<a href="panel.html">← 返回后台继续</a>' : '<a href="village.html#contact">← 返回联系我们</a>') +
      (!unlocked ? ' &nbsp;·&nbsp; <span style="color:#8a9aa2">更多信息请先阅读论坛存档</span>' : '') + '</div></div></div>' + SH.footGov();
  }

  /* ============================================================
     路由
     ============================================================ */
  function boot() {
    var page = document.body.dataset.page;
    switch (page) {
      case 'prologue': pagePrologue(); break;
      case 'forum': pageForum(); break;
      case 'thread': pageThread(); break;
      case 'old': pageOld(); break;
      case 'chat': pageChat(); break;
      case 'village': pageVillage(); break;
      case 'admin': pageAdmin(); break;
      case 'panel': pagePanel(); break;
      case 'dossier': pageDossier(); break;
      case 'scroll': pageScroll(); break;
      case 'visitor': pageVisitor(); break;
      case 'ending': pageEnding(); break;
      case 'investigate': pageInvestigate(); break;
      case 'search': pageSearch(); break;
      case 'chronicle': pageChronicle(); break;
      case 'about': pageAbout(); break;
      case 'sitemap': pageSitemap(); break;
      case 'mail': pageMail(); break;
      case 'notices': pageNotices(); break;
      case 'notice': pageNotice(); break;
      case 'person': pagePerson(); break;
      case 'attachment': pageAttachment(); break;
      default: break;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
