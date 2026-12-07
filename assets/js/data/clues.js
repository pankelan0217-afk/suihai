/* 随海 3.0 · 线索 / 时间线 / 人物 / 提示 */
window.SH_CLUES = {
  clues: [
    { id: 'CLUE-001', name: '渔讯备份', site: '渔讯', source: 'chat.html', how: '打开旧手机里的渔讯备份', main: true, related: ['CLUE-002', 'CLUE-019'], note: '备份人：旧手机（阿礁）。最后一条记录停在 2014-06-11。' },
    { id: 'CLUE-002', name: '林汐的最后留言', site: '渔讯', source: 'chat.html?c=linxi', how: '读完林汐与阿礁的聊天', main: true, related: ['CLUE-003', 'CLUE-004'], note: '6 月 5 日晚，林汐留言：“明早我要是没吱声，你要来找我，就来旧码头吧。”随后于当夜失踪。' },
    { id: 'CLUE-003', name: '后台密码线索', site: '渔讯', source: 'chat.html?c=linxi', how: '读到 6 月 5 日的最后一段', main: true, related: ['CLUE-011'], note: '“密码是我爸那个称号的拼音加他接任那年。”后台账号已由旧手机记录为 admin。' },
    { id: 'CLUE-004', name: '六人名单截图', site: '渔讯', source: 'chat.html?c=linxi', how: '查看 5 月 30 日阿礁发来的截图', main: true, related: ['CLUE-006', 'CLUE-010'], note: '截图名单：林汐、阿礁、吴丽珍、洪月娥、郑永顺、蔡明杰。' },
    { id: 'CLUE-005', name: '2013 年志愿者公示', site: '官网', source: 'notice.html?id=G012', how: '在公告归档中查看 2013 年名单', main: false, related: ['CLUE-004', 'CLUE-006'], note: '2013 年名单中有林汐。' },
    { id: 'CLUE-006', name: '2014 年五人公示', site: '官网', source: 'notice.html?id=G019', how: '查看官网 2014 年志愿者名单', main: true, related: ['CLUE-004', 'CLUE-010'], note: '官网现行名单只有五人，没有林汐。' },
    { id: 'CLUE-007', name: '论坛里的追问', site: '论坛', source: 'thread.html?id=L004', how: '打开 2014 年志愿者名单帖', main: false, related: ['CLUE-006', 'CLUE-008'], note: '拾贝在楼下问：名单里的林汐呢？后面有人说“是不是中途退出了”。' },
    { id: 'CLUE-008', name: '2013 太牢名单草稿', site: '论坛', source: 'thread.html?id=h32', how: '在论坛检索“阿海”后打开缓存旧帖', main: true, related: ['CLUE-009'], note: '名单中“阿海”后被划掉，旁注“外来无籍，自愿”。' },
    { id: 'CLUE-009', name: '2013 年太牢经办册', site: '后台', source: 'dossier.html?id=A01', how: '登录后台，打开 2013 年太牢经办册', main: true, related: ['CLUE-008', 'CLUE-010'], note: '主祭林望潮；送海位所书姓名“许渡”；经办附记“阿海，送海”。' },
    { id: 'CLUE-010', name: '志愿者公示修订记录', site: '后台', source: 'dossier.html?id=A02', how: '打开 2014 年志愿者公示修订记录', main: true, related: ['CLUE-004', 'CLUE-011'], note: '林汐 6 月 5 日夜失踪后，林望潮于 6 月 6 日删除“林汐”，名单由六人改为五人。' },
    { id: 'CLUE-011', name: '六月五日至六日值班记录', site: '后台', source: 'dossier.html?id=A03', how: '打开值班记录', main: true, related: ['CLUE-003', 'CLUE-010'], note: '6 月 5 日 23:40 林汐登录；6 月 6 日 00:20 林望潮登录。次日上午林汐未到。' },
    { id: 'CLUE-012', name: '论坛删帖及恢复记录', site: '后台', source: 'dossier.html?id=A04', how: '打开删帖及恢复记录', main: true, related: ['CLUE-008', 'CLUE-017'], note: '被删的两条旧帖均可在站务备份中点开。' },
    { id: 'CLUE-013', name: '历代许渡交接名录', site: '后台', source: 'dossier.html?id=A05', how: '打开历代许渡交接名录', main: true, related: ['CLUE-014'], note: '第十二代：林望潮，2012 年接任；第十三代候选：林汐。' },
    { id: 'CLUE-014', name: '首代师公旧录', site: '后台', source: 'dossier.html?id=A06', how: '从名录第一行旁的“附”字打开残页', main: true, related: ['CLUE-013'], note: '“名许渡。乡人推为师公。村中奉随海之约，自此始。”' },
    { id: 'CLUE-015', name: '随海之约（随海公卷轴）', site: '后台', source: 'dossier.html?id=A07', how: '打开随海之约卷轴', main: true, related: ['CLUE-016'], note: '卷轴正文载明太牢送一人随海；裱背细圈旁写：“拆到此处，内有折纸一叶。字面向里。另摄。”' },
    { id: 'CLUE-016', name: '夹层手迹', site: '后台', source: 'dossier.html?id=A08', how: '从卷轴修复影像打开夹层附页', main: true, related: ['CLUE-013'], note: '“于是我把名字从族谱上抹掉。这样，每一代领头人都可以叫许渡。”' },
    { id: 'CLUE-017', name: '《第一代师公到底叫什么？》', site: '论坛', source: 'thread.html?id=h31', how: '在论坛检索“师公”后打开缓存旧帖', main: true, related: ['CLUE-009', 'CLUE-013'], note: '发帖人“海风不咸”问“许渡”，帖子被 admin 锁定删除。' },
    { id: 'CLUE-018', name: '《林汐不是去镇上了吗？》', site: '论坛', source: 'thread.html?id=h33', how: '在论坛检索“林汐”后打开缓存旧帖', main: false, related: ['CLUE-002', 'CLUE-006'], note: '有人说看见林汐站在海边，不挥手也不回头。' },
    { id: 'CLUE-019', name: '阿礁的最后留言', site: '渔讯', source: 'chat.html?c=shibei', how: '打开拾贝的对话', main: true, related: ['CLUE-001', 'CLUE-002'], note: '阿礁留给拾贝：去旧码头看看；若三天没回来，去祠堂后杂物间晒盐耙子下面。' },
    { id: 'CLUE-020', name: '2015 年太牢完成通告', site: '官网', source: 'village.html', how: '在选项一之后回到官网首页', main: false, related: [], note: '“本年度太牢事毕，特此通告。”' },
    { id: 'CLUE-021', name: '另一片海岸', site: '结局', source: 'ending.html?e=xudu2', how: '抵达南岙后选择说出真话', main: false, related: ['CLUE-016'], note: '海图上，墨线停在一片空白前。' }
  ],

  timeline: [
    { id: 'TL-01', date: '2010 年前后', title: '海边人家论坛建立', text: '第十一代许渡任内建立论坛。', clue: 'CLUE-017' },
    { id: 'TL-02', date: '2011-06', title: '2011 年随海节（太牢）', text: '旧码头实行临时管理。', clue: null },
    { id: 'TL-03', date: '2012-03', title: '林望潮任协会会长', text: '协会公告：林望潮自 2012 年 3 月起任会长。', clue: null },
    { id: 'TL-04', date: '2012-07-20', title: '论坛迁移新服务器', text: '旧帖只保留标题与部分回复。', clue: null },
    { id: 'TL-05', date: '2013-06-01', title: '太牢名单草稿', text: '草稿上写着“阿海”，后被划去。', clue: 'CLUE-008' },
    { id: 'TL-06', date: '2013-06-08', title: '2013 年太牢', text: '经办附记：“阿海，送海。”官方记录为离村失联。', clue: 'CLUE-009' },
    { id: 'TL-07', date: '2014-05-20', title: '2014 年太牢公告', text: '公告发布，定于 6 月 8 日在旧码头举行。', clue: 'CLUE-006' },
    { id: 'TL-08', date: '2014-05-30', title: '志愿者名单公示', text: '首发名单六人，含林汐。', clue: 'CLUE-004' },
    { id: 'TL-09', date: '2014-06-05', title: '林汐夜失踪', text: '她登录后台、留下留言，随后于当夜失踪；当夜家属发现未归。', clue: 'CLUE-002' },
    { id: 'TL-10', date: '2014-06-06', title: '名单被修订', text: '发现林汐失踪后，林望潮删除“林汐”，六人改为五人；上午林汐未到集合。', clue: 'CLUE-010' },
    { id: 'TL-11', date: '2014-06-07', title: '阿礁发帖被删', text: '小号“海风不咸”发帖问“许渡”，被 admin 删除。', clue: 'CLUE-017' },
    { id: 'TL-12', date: '2014-06-08', title: '2014 年太牢', text: '仪式举行；阿礁去旧码头后失踪。', clue: 'CLUE-019' },
    { id: 'TL-13', date: '2014-06-11', title: '定时邮件', text: '恢复小组收到阿礁的邮件。', clue: 'CLUE-001' },
    { id: 'TL-14', date: '2015-06-08', title: '2015 年太牢完成通告', text: '“本年度太牢事毕，特此通告。”', clue: 'CLUE-020' }
  ],

  people: [
    {
      name: '林汐', role: '林望潮女儿 / 第十三代许渡候选',
      known: ['2013 年随海节志愿者', '2014-06-05 登录后台并留下留言', '2014-06-05 夜间在旧码头附近失踪'],
      unknown: ['失踪后的去向', '是否知道名录的全部含义'],
      relations: [['林望潮', '父女'], ['阿礁', '好友'], ['拾贝', '邻里长辈']],
      clue: 'CLUE-004'
    },
    {
      name: '阿礁', role: '渔民之子 / 旧手机主人',
      known: ['林汐的朋友', '2013、2014 随海节志愿者', '2014-06-08 去旧码头后失踪'],
      unknown: ['失踪后的去向', '在旧码头看到了什么'],
      relations: [['林汐', '好友'], ['拾贝', '托付旧手机的人']],
      clue: 'CLUE-019'
    },
    {
      name: '林望潮', role: '民俗保护协会会长 / 第十二代许渡',
      known: ['2012 年接任第十二代许渡', '主持 2013、2014 年太牢', '2014-06-06 修订志愿者名单'],
      unknown: ['他对仪式的真实态度', '为什么删除林汐的名字'],
      relations: [['林汐', '父女'], ['许渡', '承名'], ['郑明', '同事']],
      clue: 'CLUE-010'
    },
    {
      name: '许渡', role: '第一代师公',
      known: ['第一代师公', '立随海之约', '把名字从族谱上抹去，让历代领头人共用“许渡”之名'],
      unknown: ['真实姓名', '生卒年', '从哪一片海岸来'],
      relations: [['林望潮', '第十二代承名者'], ['历代师公', '共用同一祭名']],
      clue: 'CLUE-014'
    },
    {
      name: '拾贝（洪月娥）', role: '论坛会员 / 邻里长辈',
      known: ['把祠堂后杂物间钥匙给过林汐', '替阿礁给恢复小组发邮件'],
      unknown: ['她是否知道旧手机的完整内容'],
      relations: [['林汐', '邻里长辈'], ['阿礁', '受托保管旧手机']],
      clue: 'CLUE-001'
    },
    {
      name: '郑明', role: '协会信息员 / 论坛管理员',
      known: ['负责网站与论坛信息维护', '论坛管理组的主要管理员（共用账号 admin）'],
      unknown: ['删帖时是否当班'],
      relations: [['林望潮', '同事'], ['协会办公室', '同属协会']],
      clue: 'CLUE-012'
    },
    {
      name: '陈海生', role: '村党支部书记 / 村委会主任',
      known: ['主持村务公开', '分管随海节筹备'],
      unknown: ['对旧档案的知情程度'],
      relations: [['林望潮', '工作搭档']],
      clue: null
    },
    {
      name: '海风不咸', role: '论坛会员 / 阿礁小号',
      known: ['发帖问“第一代师公到底叫什么”', '被 admin 锁定删除'],
      unknown: ['是否还有未发出的内容'],
      relations: [['阿礁', '本人小号'], ['林汐', '好友']],
      clue: 'CLUE-017'
    },
    {
      name: '阿海', role: '外来船工',
      known: ['2013 年太牢名单上的名字', '官方记录为“离村失联”'],
      unknown: ['身份来历', '是否自愿'],
      relations: [['林望潮', '主祭'], ['2013 年太牢', '受献者']],
      clue: 'CLUE-009'
    }
  ],

  stageInfo: [
    { n: 0, title: '序章 · 一封定时邮件', desc: '恢复小组收到阿礁在三日前设下的定时邮件。你被派到南岙村，恢复一部旧手机和一批网页备份。', goal: '打开资料目录，先查看“渔讯”备份。' },
    { n: 1, title: '第一章 · 旧手机', desc: '旧手机属于阿礁。渔讯里保存着他与林汐、拾贝、路过码头的聊天。', goal: '读完林汐与阿礁的聊天，论坛与官网会同时解锁。' },
    { n: 2, title: '第二章 · 两份名单', desc: '官网贴出五人名单，聊天截图里却有六个人。', goal: '对照官网公告、论坛帖子与聊天截图。' },
    { n: 3, title: '第三章 · 公开资料的缝', desc: '论坛里有些旧帖不在版块列表中，只能通过检索调出。', goal: '在论坛检索“师公”“林汐”等关键词，找到被删除的旧帖。' },
    { n: 4, title: '第四章 · 管理员后台', desc: '后台账号由旧手机记录，密码藏在最后一段聊天里。历代沿用同一个账号。', goal: '登录网站管理系统，查看档案目录。' },
    { n: 5, title: '第五章 · 许渡', desc: '经办册、名录、首代残档、卷轴夹层。真相只剩最后一层。', goal: '读完全部必读档案。' },
    { n: 6, title: '第六章 · 许渡是谁', desc: '系统停在最后一页，要求你作出判断。', goal: '选择你的答案。' }
  ],

  hintsAll: [
    '先读阿礁旧手机里的聊天，再去论坛和村官网看看。',
    '同一件事，不同的人是怎么说的？留意那些对不上的细节。',
    '论坛里的加粗词可以用来搜旧帖。读到后台档案时，也留意附页。'
  ]
};
