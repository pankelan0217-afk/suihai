/* ============================================================
   随海 2.0 · 论坛「海边人家」生活帖存档
   格式见 docs/DATA_SCHEMA.md
   版块：life 生活 / sea 海上 / fishery 渔讯 / chat 灌水 /
         custom 民俗 / lost 失物 / old 旧帖 / notice 公告
   ============================================================ */
window.SH_FORUM_LIFE = [

  /* ---------------- 公告 notice ---------------- */
  {
    id: 'L001',
    board: 'notice',
    title: '【置顶】关于上传照片的规定',
    author: 'admin',
    time: '2012-01-01 00:00',
    views: 1522,
    icon: '顶',
    pinned: true,
    hidden: false,
    keys: [],
    body: '近期有用户上传随海节照片，其中包含清晰人像。\n请勿上传仪式现场的照片，也不要拍摄人的正面。\n已上传的由管理员统一处理，不再另行通知。\n——海边人家管理组',
    replies: [
      { author: '新来的', time: '2013-02-03 09:10', text: '那拍风景可以吧？' },
      { author: 'admin', time: '2013-02-03 09:14', text: '风景可以。人不行。' }
    ]
  },
  {
    id: 'L002',
    board: 'notice',
    title: '【置顶】旧帖检索说明（2012）',
    author: 'admin',
    time: '2012-03-11 10:00',
    views: 1987,
    icon: '顶',
    pinned: true,
    hidden: false,
    keys: [],
    body: '旧帖检索办法：\n一、在搜索框输入关键词，不要输入整句。\n二、常用关键词：旧码头、石阶、名单、太牢、师公。\n三、部分旧帖因数据迁移无法显示。\n四、检索结果仅供查阅，请勿转帖。\n——管理组',
    replies: [
      { author: '拾贝', time: '2012-03-11 12:40', text: '哎，置顶又改了。' },
      { author: 'admin', time: '2012-03-11 12:45', text: '按惯例。' }
    ]
  },
  {
    id: 'L003',
    board: 'notice',
    title: '2013 年随海节志愿者名单公示',
    author: '协会办公室',
    time: '2013-05-30 16:00',
    views: 386,
    icon: '公',
    pinned: false,
    hidden: false,
    keys: [],
    body: '经村民自愿报名、村两委与协会审核，现将 2013 年随海节志愿者名单公示如下：\n林汐、阿礁、洪月娥、吴丽珍、郑永顺。\n请以上人员于 6 月 6 日上午到旧码头集合，具体分工现场安排。公示期三天。\n南岙村民俗保护协会办公室',
    replies: [
      { author: '阿礁', time: '2013-05-30 18:20', text: '今年还是我们几个。' },
      { author: '拾贝', time: '2013-05-30 19:02', text: '哎，林家那丫头也报了？年纪还小。' },
      { author: '灶台边', time: '2013-05-30 19:30', text: '丫头手脚勤快。' }
    ]
  },
  {
    id: 'L004',
    board: 'notice',
    title: '2014 年随海节志愿者名单公示',
    author: '协会办公室',
    time: '2014-05-30 15:30',
    views: 274,
    icon: '公',
    pinned: false,
    hidden: false,
    keys: [],
    body: '经村民自愿报名及协会审核，现将 2014 年随海节志愿者名单公示如下：\n阿礁、吴丽珍、洪月娥、郑永顺、蔡明杰。\n请以上人员于 6 月 6 日上午到旧码头外围集合，领取工作安排。公示期三天。\n南岙村民俗保护协会办公室',
    replies: [
      { author: '拾贝', time: '2014-05-30 17:12', text: '诶？名单里的林汐呢？我记得她也报名了呀。' },
      { author: '新来的', time: '2014-05-30 17:40', text: '林汐是谁？' },
      { author: '灶台边', time: '2014-05-30 18:05', text: '是不是中途退出了。' }
    ]
  },
  {
    id: 'L005',
    board: 'notice',
    title: '关于旧码头 6 月 6 日至 9 日临时维护的通知',
    author: '协会办公室',
    time: '2014-06-01 09:10',
    views: 512,
    icon: '公',
    pinned: false,
    hidden: false,
    keys: [],
    body: '因设施检修，旧码头自 6 月 6 日至 6 月 9 日临时维护，暂停开放。随海节期间请村民按现场指引通行。给各位带来不便，敬请谅解。\n南岙村民俗保护协会',
    replies: [
      { author: '路过码头', time: '2014-06-01 11:05', text: '年年修。' },
      { author: '阿礁', time: '2014-06-01 12:30', text: '修给谁看。' },
      { author: '阿礁', time: '2014-06-01 12:33', text: '通知写 9 号，实际 8 号前就弄好了，别走正门。' }
    ]
  },
  {
    id: 'L006',
    board: 'notice',
    title: '站务：关于“回复被修改”的说明',
    author: 'admin',
    time: '2014-06-06 08:20',
    views: 301,
    icon: '站',
    pinned: false,
    hidden: false,
    keys: [],
    body: '本站不会修改用户回复。如发现异常，请截图联系管理员。',
    replies: [
      { author: '拾贝', time: '2014-06-06 08:46', text: '我前几天那条回复，就不是我写的。', edited: true },
      { author: 'admin', time: '2014-06-06 09:00', text: '系统记录正常。' },
      { author: '海风不咸', time: '2014-06-06 09:30', text: '我截图了。' }
    ]
  },
  {
    id: 'L007',
    board: 'notice',
    title: '关于 2013 年随海节（太牢）时间的通知',
    author: '协会办公室',
    time: '2013-05-20 08:40',
    views: 1105,
    icon: '公',
    pinned: false,
    hidden: false,
    keys: [],
    body: '经村两委与协会研究，2013 年随海节（太牢）定于 6 月 8 日（星期六）上午举行，旧码头集合，由民俗保护协会会长林望潮主持。\n请各户按惯例准备祭品。仪式期间请勿拍摄、勿询问去向。如遇风浪顺延一日。\n南岙村民俗保护协会',
    replies: [
      { author: '新来的', time: '2013-05-20 12:10', text: '太牢和往年有什么不一样？' },
      { author: '拾贝', time: '2013-05-20 12:40', text: '哎，别问。' },
      { author: '阿礁', time: '2013-05-20 13:00', text: '准备好就行。' }
    ]
  },
  {
    id: 'L008',
    board: 'notice',
    title: '站务：论坛数据迁移说明',
    author: 'admin',
    time: '2012-07-20 20:00',
    views: 890,
    icon: '站',
    pinned: false,
    hidden: false,
    keys: [],
    body: '论坛数据将于本周迁移至新服务器。迁移期间旧帖只保留标题与部分回复，时间显示可能有误。请勿以旧帖显示的回复时间为准。感谢配合。\n——管理组',
    replies: [
      { author: '修志小组', time: '2012-07-21 09:30', text: '旧帖目录请一并保留。' },
      { author: 'admin', time: '2012-07-21 09:35', text: '尽量。' }
    ]
  },
  {
    id: 'L009',
    board: 'notice',
    title: '关于 2014 年随海节（太牢）时间的通知',
    author: '协会办公室',
    time: '2014-05-20 08:40',
    views: 1032,
    icon: '公',
    pinned: true,
    hidden: false,
    keys: [],
    body: '经村两委与协会研究，2014 年随海节（太牢）定于 6 月 8 日（星期日）上午举行，旧码头集合，由民俗保护协会会长林望潮主持。请各户按惯例准备祭品。仪式期间请勿拍摄、勿询问参与者去向，勿回应陌生呼唤。如遇风浪顺延一日。\n南岙村民俗保护协会',
    replies: [
      { author: '新来的', time: '2014-05-20 12:15', text: '请问祭品要准备什么？' },
      { author: '灶台边', time: '2014-05-20 12:40', text: '家里有什么用什么，别买新的。' }
    ]
  },

  /* ---------------- 旧帖 old（早年存档） ---------------- */

  /* ---------------- 生活 life ---------------- */
  {
    id: 'L017',
    board: 'life',
    title: '今年的第一场雨',
    author: '拾贝',
    time: '2012-04-06 18:20',
    views: 96,
    icon: '帖',
    pinned: false,
    hidden: false,
    keys: [],
    body: '哎，今天这场雨下得急，晒场上的鱼干来不及收，隔壁阿珍帮我抢了一半。\n雨停了海面很平，像没下过一样。',
    replies: [
      { author: '灶台边', time: '2012-04-06 19:02', text: '我家那半筐也湿了，明天得返晒。' },
      { author: '阿礁', time: '2012-04-06 20:15', text: '下雨不出海。' }
    ]
  },
  {
    id: 'L018',
    board: 'life',
    title: '晒鱼干的最好天气',
    author: '灶台边',
    time: '2012-11-03 09:40',
    views: 132,
    icon: '帖',
    pinned: false,
    hidden: false,
    keys: [],
    body: '北风一起，晒鱼干就最好。\n今年鲅鱼便宜，家家都在晒。竹匾摆到巷口了，走路小心点，别踩着。',
    replies: [
      { author: '拾贝', time: '2012-11-03 10:12', text: '哎，晒到七八成就要收，晒太干没味道。' },
      { author: '浪里白条', time: '2012-11-03 13:05', text: '今年鱼多，晒得手酸。' }
    ]
  },
  {
    id: 'L020',
    board: 'life',
    title: '开春的大风过后，码头木桩又歪了两根',
    author: '路过码头',
    time: '2014-03-08 08:10',
    views: 214,
    icon: '图',
    pinned: false,
    hidden: false,
    keys: [],
    body: '开春那场大风刮了两天，潮一退，码头的木桩歪了两根。\n叫了村里来看，说等随海节过了再修。\n先别在上面走。',
    attachments: [
      { img: 'assets/img/pier.jpg', cap: '退潮后，歪掉的木桩' }
    ],
    replies: [
      { author: '阿礁', time: '2014-03-08 08:40', text: '歪了就歪了，别碰。' },
      { author: '拾贝', time: '2014-03-08 09:15', text: '哎，木桩原来是七根吧？我数着怎么少了一根。' },
      { author: '路过码头', time: '2014-03-08 09:50', text: '不记得了。' }
    ]
  },
  {
    id: 'L021',
    board: 'life',
    title: '谁家丢了一只黄猫',
    author: '拾贝',
    time: '2013-10-09 19:30',
    views: 63,
    icon: '帖',
    pinned: false,
    hidden: false,
    keys: [],
    body: '哎，我家那只黄猫三天没回来了，脖子上有根蓝绳。\n有看见的跟我说一声，它不咬人。',
    replies: [
      { author: '灶台边', time: '2013-10-09 20:10', text: '昨天在祠堂后头看见一只黄的，不知道是不是。' },
      { author: '拾贝', time: '2013-10-10 06:40', text: '我去看了，不是。' }
    ]
  },
  {
    id: 'L023',
    board: 'life',
    title: '电视机只有两个台',
    author: '浪里白条',
    time: '2012-06-17 21:00',
    views: 110,
    icon: '帖',
    pinned: false,
    hidden: false,
    keys: [],
    body: '天线怎么转都只有两个台，一个中央台，一个全是雪花。\n你们家能收到省台吗？',
    replies: [
      { author: '海风不咸', time: '2012-06-17 21:30', text: '我家能收到，要往东边转。' },
      { author: '路过码头', time: '2012-06-18 07:20', text: '雪花那个台，有时候有声音。' }
    ]
  },
  {
    id: 'L024',
    board: 'life',
    title: '我住的那间老屋，门锁被人换了',
    author: '新来的',
    time: '2014-04-05 10:00',
    views: 57,
    icon: '问',
    pinned: false,
    hidden: false,
    keys: [],
    body: '我住的那间老屋在石阶上去第二排，前天门锁被人换了，换的是新锁。\n房东说没换过，村里也说不知道。\n那屋子空了几年，是我今年才租的。',
    replies: [
      { author: '灶台边', time: '2014-04-05 11:12', text: '是不是村里统一换的？' },
      { author: '路过码头', time: '2014-04-05 12:03', text: '村里不换锁。' }
    ]
  },
  {
    id: 'L028',
    board: 'life',
    title: '庙里的香案又换了',
    author: '灶台边',
    time: '2014-03-30 08:20',
    views: 55,
    icon: '帖',
    pinned: false,
    hidden: false,
    keys: [],
    body: '清明前庙里收拾了一遍，香案换了个新的，旧的抬到后面柴房去了。\n旧的其实还好好的，就是一条腿有点歪。',
    replies: [
      { author: '拾贝', time: '2014-03-30 09:40', text: '旧的别扔，还能用。' },
      { author: '灶台边', time: '2014-03-30 10:15', text: '柴房堆着，没人扔。' }
    ]
  },

  /* ---------------- 海上 sea ---------------- */
  {
    id: 'L029',
    board: 'sea',
    title: '今天出海看见的，黑色的水',
    author: '浪里白条',
    time: '2013-07-14 17:30',
    views: 203,
    icon: '图',
    pinned: false,
    hidden: false,
    keys: [],
    body: '今天收网晚了，往东开了一段，看见一片水是黑的。\n不是浑，是黑，像底下有什么东西压着。\n网拉上来，鱼是活的，就是特别沉。\n老周说那是潮沟，我不信。',
    attachments: [
      { img: 'assets/img/shore-dusk.jpg', cap: '傍晚，外海方向' }
    ],
    replies: [
      { author: '老渔民', time: '2013-07-14 18:05', text: '潮沟也分深浅。看见黑的就掉头。' },
      { author: '阿礁', time: '2013-07-14 18:40', text: '别往那边开。' },
      { author: '路过码头', time: '2013-07-15 07:30', text: '老周说得对。' }
    ]
  },

  /* ---------------- 渔讯 fishery ---------------- */
  {
    id: 'L034',
    board: 'fishery',
    title: '今年渔汛来得早',
    author: '阿礁',
    time: '2013-04-02 06:20',
    views: 167,
    icon: '帖',
    pinned: false,
    hidden: false,
    keys: [],
    body: '三月底就上了鱼汛，比往年早半个月。\n小黄鱼多，带鱼少。\n网不要下太密，留点。',
    replies: [
      { author: '浪里白条', time: '2013-04-02 07:10', text: '我昨天两网都是小黄鱼。' },
      { author: '老渔民', time: '2013-04-02 08:00', text: '鱼来早了，不是好事。海里的钟比人的准。' }
    ]
  },
  {
    id: 'L036',
    board: 'fishery',
    title: '谁家有多余的渔网线',
    author: '路过码头',
    time: '2013-09-05 14:20',
    views: 44,
    icon: '问',
    pinned: false,
    hidden: false,
    keys: [],
    body: '补网要用，镇上没买到合手的线。\n谁家有多的，匀我两把。',
    replies: [
      { author: '阿礁', time: '2013-09-05 15:00', text: '我家有，晚上来拿。' },
      { author: '路过码头', time: '2013-09-05 15:10', text: '好。' }
    ]
  },
  {
    id: 'L037',
    board: 'fishery',
    title: '禁渔期补助到账了吗',
    author: '阿礁',
    time: '2014-03-12 10:40',
    views: 199,
    icon: '问',
    pinned: false,
    hidden: false,
    keys: [],
    body: '禁渔期补助，说三月初发。今天几号了。\n去村委会问，说在走流程。',
    replies: [
      { author: '灶台边', time: '2014-03-12 11:20', text: '我家也没到。' },
      { author: '路过码头', time: '2014-03-12 13:00', text: '流程走得比船慢。' }
    ]
  },
  {
    id: 'L038',
    board: 'fishery',
    title: '出海的伙计少一个',
    author: '浪里白条',
    time: '2014-05-04 18:00',
    views: 76,
    icon: '帖',
    pinned: false,
    hidden: false,
    keys: [],
    body: '我的船要找个人搭把手，一趟三天。\n年轻的都出去了，码头这边人手不够。\n有愿意的跟帖，工钱照行情。',
    replies: [
      { author: '新来的', time: '2014-05-04 19:20', text: '我不会打鱼，能去吗？' },
      { author: '阿礁', time: '2014-05-04 19:40', text: '他船不吉利，别去。' }
    ]
  },

  /* ---------------- 灌水 chat ---------------- */
  {
    id: 'L039',
    board: 'chat',
    title: '签到帖：今天你吃了吗',
    author: '路过码头',
    time: '2012-05-02 12:00',
    views: 302,
    icon: '帖',
    pinned: false,
    hidden: false,
    keys: [],
    body: '路过，签到。\n今天吃面。',
    replies: [
      { author: '浪里白条', time: '2012-05-02 12:10', text: '沙发。今天没出海，吃咸菜。' },
      { author: '灶台边', time: '2012-05-02 12:20', text: '吃的鱼。' }
    ]
  },
  {
    id: 'L040',
    board: 'chat',
    title: '村里有网吧吗',
    author: '新来的',
    time: '2013-02-01 19:40',
    views: 66,
    icon: '问',
    pinned: false,
    hidden: false,
    keys: [],
    body: '想上网，村里有网吧吗？还是要坐船去镇上？',
    replies: [
      { author: '路过码头', time: '2013-02-01 20:10', text: '小学旁边有一家，三块钱一小时。' },
      { author: '新来的', time: '2013-02-01 20:30', text: '谢谢。' }
    ]
  },
  {
    id: 'L041',
    board: 'chat',
    title: '谁有周杰伦的新专辑',
    author: '海风不咸',
    time: '2013-01-05 21:10',
    views: 95,
    icon: '问',
    pinned: false,
    hidden: false,
    keys: [],
    body: '谁有周杰伦的新专辑？借我拷一份，我用两张内存卡换。',
    replies: [
      { author: '浪里白条', time: '2013-01-05 21:40', text: '有，明天带给你。' },
      { author: '海风不咸', time: '2013-01-05 21:42', text: '说好了。' }
    ]
  },
  {
    id: 'L042',
    board: 'chat',
    title: '随海节那天放假吗',
    author: '新来的',
    time: '2014-06-04 11:00',
    views: 51,
    icon: '问',
    pinned: false,
    hidden: false,
    keys: [],
    body: '刚搬来，问一下，随海节那天村里是不是放假？学校停课吗？',
    replies: [
      { author: '灶台边', time: '2014-06-04 11:30', text: '不停课。小孩要去的。' }
    ]
  },
  {
    id: 'L043',
    board: 'chat',
    title: '论坛今天是不是卡了',
    author: '浪里白条',
    time: '2014-05-08 20:15',
    views: 38,
    icon: '帖',
    pinned: false,
    hidden: false,
    keys: [],
    body: '点开帖子转半天，回帖发出去要刷新才看得见。\n是不是服务器又不行了。',
    replies: [
      { author: '路过码头', time: '2014-05-08 20:40', text: '晚上都这样。' },
      { author: 'admin', time: '2014-05-08 21:00', text: '服务器正常。' }
    ]
  },

  /* ---------------- 民俗 custom ---------------- */
  {
    id: 'L045',
    board: 'custom',
    title: '祭祖的鱼不能去鳞',
    author: '拾贝',
    time: '2012-08-15 09:10',
    views: 108,
    icon: '帖',
    pinned: false,
    hidden: false,
    keys: [],
    body: '哎，听我一句：祭祖的鱼，鳞不能去，头要朝海。\n现在年轻人图省事，都刮干净了。',
    replies: [
      { author: '灶台边', time: '2012-08-15 10:00', text: '我家一直没去鳞。' },
      { author: '浪里白条', time: '2012-08-15 11:20', text: '头朝海是为什么？' },
      { author: '拾贝', time: '2012-08-15 12:00', text: '朝海，它认得回去的路。' }
    ]
  },
  {
    id: 'L046',
    board: 'custom',
    title: '祠堂的木门多久开一次',
    author: '新来的',
    time: '2014-01-04 15:00',
    views: 72,
    icon: '问',
    pinned: false,
    hidden: false,
    keys: [],
    body: '祠堂平时锁着，只有随海和祭祖才开。\n今天路过，看见门虚掩着，里面没人。\n是有人进去打扫吗？',
    replies: [
      { author: '灶台边', time: '2014-01-04 16:20', text: '可能是阿婆去上香。' },
      { author: '林国栋', time: '2014-03-10 15:48', text: '平时锁着，祭祖、随海节、村志整理的时候开。' },
      { author: '新来的', time: '2014-03-10 16:02', text: '里面能参观吗？' },
      { author: '林国栋', time: '2014-03-10 16:15', text: '要跟村委会说，不能一个人进。' },
      { author: '拾贝', time: '2014-03-10 17:30', text: '里面都是老物件，看看就好，别乱动。' }
    ]
  },

  /* ---------------- 失物 lost ---------------- */
  {
    id: 'L048',
    board: 'lost',
    title: '失物：一只小孩的凉鞋，在旧码头',
    author: '拾贝',
    time: '2014-05-25 08:30',
    views: 64,
    icon: '帖',
    pinned: false,
    hidden: false,
    keys: [],
    body: '哎，昨天在旧码头石阶上捡到一只小孩的凉鞋，蓝的，右脚。\n放在码头值班室窗台上了。\n谁家丢的赶紧去拿。',
    replies: [
      { author: '灶台边', time: '2014-05-25 09:10', text: '哪家的孩子？' },
      { author: '拾贝', time: '2014-05-25 09:40', text: '不知道，问了半天没人应。' }
    ]
  }
];
