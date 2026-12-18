// Inhalte des Neubaus auf Chinesisch (7. Dezember 2026, Christian: «kannst du mir einige wichtigen bereiche der ornament.cloud hauptseite auf
// chinesich übersetzen?»): vereinfachte Zeichen (zh-Hans), aus der englischen Fassung src/b/inhalt.en.mjs übersetzt. Nur die Seiten in ZH_SEITEN
// (tools/build-b.mjs) entstehen auf Chinesisch: Start, Über, Angebot mit den fünf Leistungen, Sehen, Werke, Zettelkasten. Was hier nicht übersetzt ist (Raster,
// Beispiele der Apps, Produkte), kommt aus der englischen Fassung und erscheint auf keiner chinesischen Seite. Gleiche Slugs, Bilder und Dateien.
// Begriffe wie auf der Theorie-Seite /alpha/theorie/zh/: Ornament 装饰, Zettel 卡片, Zettelkasten 卡片盒. ORNA-Texte werden hier nicht übersetzt.
import * as EN from "./inhalt.en.mjs";
export const { PRODUKTE, RASTER } = EN;

export const SEITE = {
  ...EN.SEITE,
  adresse: "https://ornament.cloud/zh/",
  claim: "观察是现实发生变化的契机。",
  titel: "设计、艺术教育、策展。",
  lead: "Christian Strickler 设计网站、从事艺术教育并策划展览。此外还有工具、作品和一套艺术理论。",
  claimAlt: "可以触摸的理论。",
  beschreibung: "Christian Strickler：位于苏黎世、巴塞尔与阿劳之间的网页设计、艺术教育与策展。另有一套艺术理论、浏览器中的工具和作品。",
  person: { ...EN.SEITE.person, ort: "瑞士，苏黎世、巴塞尔与阿劳之间" },
  sprache: "zh-Hans",
};

// Die Wege führen auf Seiten, die es auf Chinesisch gibt, sonst auf die englische Fassung (b/en/…)
export const DIALOG = {
  frage: "你带来了什么？",
  wahlen: [
    { id: "bild", wort: "一张图像", satz: "一张图像想要动起来。", weg: [["b/en/apps/phorma-ii/", "PHORMA II：一张网找到你照片中的形状（英文）"], ["b/en/apps/the-fictory/", "The Fictory：图像散开，又重新聚合（英文）"], ["b/zh/angebot/produkte/", "一张图像成为作品：委托与版画"]] },
    { id: "frage", wort: "一个问题", satz: "一个问题在寻找它的对面。", weg: [["b/en/apps/orna/", "ORNA：转一次，一次相遇，一个开放的问题（英文）"], ["b/zh/zettel/", "卡片盒：49 张彼此相连的卡片"], ["b/zh/angebot/vermittlung/", "一场认真对待这个问题的谈话"]] },
    { id: "auftrag", wort: "一项委托", satz: "有东西要被建造。", weg: [["b/zh/angebot/webdesign/", "网站与应用：快速、独立、不依赖外部服务"], ["b/zh/angebot/produkte/", "为一个特定地点而作的作品"], ["b/zh/angebot/", "全部服务，以及通往简报的路"]] },
    { id: "begriff", wort: "一个概念", satz: "一个概念想要被检验。", weg: [["b/zh/zettel/", "在场域里查找：从桥到未来的 49 个概念"], ["b/en/apps/orma/", "ORMA：两人作答，揭晓，继续思考（英文）"], ["b/zh/angebot/vermittlung/", "研讨课与工作坊"]] },
    { id: "gruppe", wort: "一个团体", satz: "一个班级、一个团队、一个机构。", weg: [["b/zh/angebot/vermittlung/", "教育与咨询：在机构中的研讨课、项目与工作室"], ["b/en/apps/omna-color/", "OMNA COLOR：来自两个色轮的 180 个造型练习（英文）"], ["b/zh/angebot/kuration/", "一个机构想办展：策展项目"]] },
  ],
};

export const ZEIGEN_FILM = { ...EN.ZEIGEN_FILM, kurz: "一张图像，24 种效果，最多三层。在调音台上，它们会变成这样一段动画：一次混合，十二秒循环。", weiter: "前往调音台",
  bildAlt: "Animations：一个由细线构成的明亮纤维状形体，边缘带着色彩，在黑色背景上缓缓盘绕" };

export const DENKEN = [
  { ...EN.DENKEN[0], name: "卡片盒", kurz: "七个循环中的 49 张卡片：运作、艺术、社会、人工交流。每张都有一句主旨、一段文字和四条参考；线索显示谁提到了相同的人。", ziel: "zettel/",
    bildAlt: "卡片盒：标题与导言，下面是 49 张卡片及其名称组成的场域", weiter: "前往卡片盒" },
];

// ornament.world 排在工具之首（2026 年 12 月 9 日）；页面为英语和德语。
export const WELT = { ...EN.WELT, kurz: "一部运动中的词典：九个领域，162 个名字，每个条目都以一幅动态图像开始。页面为英语和德语。", bildAlt: "ornament.world：左侧为标题，右侧是由九片彩色叶子和 162 个点组成的扇形" };
// «Muster»（图案）页面排在理论页面的最后（2026 年 12 月 13 日）；页面只有德语。中文没有理论页面，这一条目前不显示。
export const MUSTER = { ...EN.MUSTER, kurz: "德语“Muster”（图案、样品）一词最初的意思是：展示。九个站点的漫步，从商人的样品到警方的数据筛查，附六件用于绘制、编织和干扰的工具。页面为德语。", bildAlt: "Muster，le motif：左侧为标题，右侧是在夜蓝底色上由光点组成的菱形、星形和圆形", weiter: "打开（德语）" };
export const WERKZEUGE = [
  { ...EN.WERKZEUGE[0], kurz: "把德勒兹的八个概念当作方法：一颗晶体，每个切面通过一个概念呈现你自己的图像。", bildAlt: "The Deleuzian Scheme：左侧是由八个图像切面组成的八边形，右侧是大字排列的八个概念", weiter: "打开（英语）" },
  { ...EN.WERKZEUGE[1], kurz: "生成、剪切并混合音轨：合成器、打击乐、自然声音和自制插件。", bildAlt: "ORNAMENT COMPOSER：带速度与循环的工具条，下面是生成音轨的栏目", weiter: "打开（英语）" },
  { ...EN.WERKZEUGE[2], kurz: "时间、形式与色彩彼此逆向转动。每转一次，抽出一张卡片、一次相遇和一个练习。", bildAlt: "Das Dritte Rad：黄色背景上的三个圆环，外圈是符号，中间是一个色轮", weiter: "转一转" },
  { ...EN.WERKZEUGE[3], kurz: "一张图像成为材料，操作改变它，整个过程都被保留。界面为德语。", bildAlt: "ORNAMENT LAB：红色背景上一张画出的面孔的五个版本，下面是一句话「Ein Bild wird Material.」", weiter: "打开（德语）" },
];
export const THEORIE = { ...EN.THEORIE, name: "艺术理论", kurz: "一篇核心文本、九个领域和 60 张相互连接的卡片，中心是一个装饰。试行页面：它还在生长和变化。", ziel: "/alpha/theorie/zh/", bild: "alpha/theorie/og-theorie-zh.png",
  bildAlt: "艺术理论：左侧是标题与主命题，右侧是由细线构成的理论之体", weiter: "前往艺术理论" };
export const ZEIGEN = [
  { ...EN.ZEIGEN[0], kurz: "时间、形式与色彩彼此逆向转动。每转一次，抽出一张卡片、一次来自 ORNA 的相遇和一个来自 OMNA COLOR 的练习。德语与英语。",
    bildAlt: "Das Dritte Rad：黄色背景上的三个圆环，外圈是符号，中间是一个色轮", weiter: "转一转" },
  { ...EN.ZEIGEN[1], ziel: "/en/apps/omna-color/", kurz: "两个色轮彼此逆向转动。它们显示的组合变成一个造型练习：一共有 180 个。",
    bildAlt: "OMNA COLOR：黑色背景上两个相互嵌套、各有七个区域的色轮", weiter: "前往应用（英文）" },
];

// Die Apps erscheinen auf Chinesisch nur als Kacheln auf der Startseite (Name, kurzer Satz, Bildbeschreibung); ihre Seiten bleiben englisch.
const APPS_ZH = {
  "the-fictory": { gattung: "图像与视频", kurz: "一张图像散开、重新排列，又重新聚合。", bildAlt: "The Fictory 示意图：一格格图块，每一块都从原位游移、转动，留下痕迹与连线" },
  "phorma-i": { gattung: "图像与视频", kurz: "一张照片变成一部影片：碎片、变形或浮雕飞行。", bildAlt: "PHORMA I 示意图：一块由碎片组成的晶体，三角形覆在圆盘上，一块碎片是蓝色" },
  "phorma-ii": { gattung: "图像与视频", kurz: "六种用于照片和视频的效果，从黏菌到水波槽再到蒙太奇。", bildAlt: "PHORMA II 示意图：从五粒种子生长出的脉络网，落定在一个形状上，那里是蓝色" },
  "phorma-iii": { gattung: "图像与视频", kurz: "声音变成图像。", bildAlt: "PHORMA III 示意图：三条由细线织成、像揉皱丝绸一样的带子，其中一条是蓝色" },
  "omna-color": { gattung: "造型", kurz: "两个色轮，180 个造型练习。", bildAlt: "OMNA COLOR 示意图：两个各有七个区域的轮盘，外圈七种颜色，内圈是线条，彼此错开" },
  orna: { gattung: "文本与理论", kurz: "转一次，一次相遇，一个开放的问题。", bildAlt: "ORNA 示意图：两个各有二十个区域的圆环彼此错开；它们停下的地方，相遇显为蓝色" },
  orma: { gattung: "文本与理论", kurz: "两人十分钟。两种视角。一个新的想法。", bildAlt: "ORMA 示意图：一个从中间分开的圆，左边是纸，右边是墨；两个人在一张桌旁" },
};
export const APPS = EN.APPS.map((a) => ({ ...a, ...APPS_ZH[a.slug] }));

const ANGEBOTE_ZH = {
  webdesign: { name: "网页设计", kurz: "网站与应用：快速、独立、不依赖外部服务。",
    text: "一个不到一秒就打开、不从第三方加载任何内容的网站：没有 Cookie，没有广告，没有追踪，字体和脚本都在自己的服务器上。另有在浏览器中运行的应用，可以放到手机主屏幕上，断网也能继续工作。从第一次谈话到上线，设计与制作出自一人之手，搜索引擎和分享所需的一切都已包含。这个网站本身就是例子，七个应用也是。",
    fuer: "适合需要一个长久地址、或一个不住在应用商店里的工具的艺术家、诊所、协会、画廊、博物馆、学校和小企业。",
    ablauf: ["一次谈话：网站或应用要做什么，为谁而做。", "在浏览器里的草稿，可以亲手试用，而不只是一张图；应用在几天内就有可运行的原型。", "制作、文字、图片，在你自己的地址上线；之后一切都在你手中。"],
    schau: [
      { von: "一家剧院的网站", bildAlt: "Kaiserbühne 网站：2026/27 演出季的节目以彩色方块呈现，上面是剧目名称，顶部是新闻、票务、节目、关于和场地租用",
        text: "Kaiserbühne 剧院的网站，节目以彩色方块呈现。德语。" },
      { von: "为 Katharina Strickler 而作", bildAlt: "Principesse 影片：三位戴王冠的手绘公主和一只戴王冠的狗，作为人物漂浮在有月亮和星星的夜空前",
        text: "一个以小影片开场的单页网站：公主走出她的画，跳出来，随着滚动在页面中飞行。结尾是一张可以选择并预览的订购卡。德语。" },
      { von: "以一颗钻石为入口的页面", bildAlt: "Brillante Ideen：夜蓝色背景上写着“Brillante Ideen.”，字母 i 上的点是一颗闪烁的钻石，发出细细的光谱色光线",
        text: "一个入口页面，字母 i 上的点是一颗明亮式切割的钻石。静止时它缓缓转动，投出细细的光谱光线；点一下、转一转，就能翻阅网站、应用、程序、作品与教育，每一项都配有例子。四种语言。" },
      { von: "展览网站", bildAlt: "展览《Supervisionen》的网站：黄色页头上是标题和“Werkdialog”，下面是一场开幕的邀请和一幅斜卧人像",
        text: "凯泽斯图尔上塔展览的网站：节目、开幕、评论，以及作为展览空间的塔楼。做得朴素，好在六个月里随时快速更新。" },
      { name: "ornament.cloud，Gamma 版", von: "自己的网站", bildAlt: "Gamma：页面像一条彩带穿过黑暗空间，上面是网站、艺术教育、策展、工具、理论和作品六个区域",
        text: "整个服务作为一个空间：六个区域排在一条带子上，随着滚动穿行其间；也可以切换成平面阅读。它显示一个网站可以离开常见形式多远。德语。" },
      { name: "光谱菜单", von: "以棱镜为入口的页面", bildAlt: "光谱菜单：一束白光射入玻璃棱镜，散开成光谱；棱镜周围的色环选择颜色，选中的菜单项大字显示在下方",
        text: "一个几乎没有文字的入口页面：转动棱镜周围的圆环，屏幕上便换成另一种光谱色，每种颜色对应一个菜单项。折射是计算出来的，不是画出来的。" },
      { name: "版画", von: "版画的入口页面", bildAlt: "版画：一张印刷样张，上面是一个由黄、品红、青、黑四色网点组成的女性头像，带裁切线、套准标记和色条",
        text: "一个版画的入口页面：第一个图像以四色网点一版一版地叠印出来。下面是八个图像，每个都有放大镜和挂在墙上的效果。" },
      { von: "作为应用的网站", bildAlt: "Das Dritte Rad 影片：轮盘的标志慢慢成形，一个色环转过整个画面，然后出现带三个圆环的应用",
        text: "一个用来操作而不是阅读的网站：三个圆环彼此逆向转动，每转一次抽出一张卡片、一次相遇和一个造型练习。在浏览器中运行，无需安装。" },
      { von: "作为工作台的网站", bildAlt: "Multiverse：四个应用并排成列，ORNA、PHORMA III、Das Dritte Rad 和 The Fictory，上方有一条用来开关它们的栏",
        text: "九个应用，清楚排开，可以并排显示或隐藏。这种网站设计方式目前特别受委托人欢迎。" },
    ],
    dialog: [
      { frage: "要做出什么？", wahlen: ["一个网站", "一个应用", "两者都要", "还不知道"] },
      { frage: "已经有什么？", wahlen: ["什么都没有", "一个旧网站", "文字和图片", "标志和颜色"] },
      { frage: "多大？", wahlen: ["一个页面或一个工具", "五到十个页面", "带商店或数据库", "待定"] },
    ] },
  produkte: { name: "作品", kurz: "作品、版画、限量版与委托创作，传统与数字。",
    text: "纸上与画布上的作品，小版数版画，结合图像、运动与声音的装置，为空间和屏幕而作的作品。另有来自卡片盒的出版物：书、卡片套装、海报和笔记本，按需印刷。通过电子邮件订购，以二维码账单或 TWINT 付款；瑞士境内含运费。为机构、企业和私人的委托创作，在一次谈话之后开始。",
    fuer: "适合收藏者、建筑师、企业、市镇、机构，以及每一位在为某个特定地方寻找一件作品或一本书的人。",
    ablauf: ["在“作品”页面上挑选，或就地点及其需要谈一谈。", "通过电子邮件订购，确认时附上账单；委托创作先有草图或动态预览。", "保价寄送，或制作、安装并连同证书交付。"],
    dialog: [
      { frage: "什么？", wahlen: ["一幅版画或原作", "书、卡片、海报", "一项委托创作", "用于屏幕的作品"] },
      { frage: "为哪里？", wahlen: ["家中", "办公室或接待处", "公共空间", "作为礼物"] },
      { frage: "多少？", wahlen: ["一件", "一个小系列", "一个限量版", "待定"] },
    ] },
  vermittlung: { name: "教育与咨询", kurz: "与学校和团队一起的研讨课、工作坊、项目；为机构提供咨询。",
    text: "半天、一整天、项目周或系列课程：二阶观察、没有门槛的系统论、把艺术作为团体的工具。另为希望让艺术成为工作一部分的住宿机构、工坊、基金会和学校提供咨询：建立工作室，展示服务对象的作品，把艺术治疗确立为一项服务。背景是在机构中 25 年的社会工作经验和艺术治疗的专业训练。",
    fuer: "适合学校、博物馆、企业、行政部门、诊所团队、继续教育机构，以及那些有着被低估了能力的人的机构。",
    ablauf: ["一次谈话：关于这个团体或机构，以及它带来的问题。", "一份方案：内容安排、时长、材料与价格。", "这一天、这一周，或长达一年的陪伴；最后在机构内或网上做一次展示。"],
    dialog: [
      { frage: "谁？", wahlen: ["一个学校班级", "一个企业团队", "住宿机构、工坊或基金会", "开放课程"] },
      { frage: "什么？", wahlen: ["研讨课或工作坊", "项目周", "建立工作室", "关于机构中艺术的咨询"] },
      { frage: "多久？", wahlen: ["两小时", "半天或一整天", "一个系列", "一年"] },
    ] },
  kuration: { name: "策展项目", kurz: "构思、编排与布置展览。",
    text: "从构想到闭幕：挑选作品，阅读空间，撰写文字，与艺术家和主办方协商，设计布展，同时考虑观众的进入方式。最近的项目是《Supervisionen》：在凯泽斯图尔上塔，九位艺术家，为期六个月，为 Pro Kaiserstuhl 和楚尔察赫市镇举办（2026）；此前是在阿劳 Behmen 为期一年的服务对象作品展，为阿尔高 BKS 和 FARO 基金会举办（2024）。",
    fuer: "适合市镇、艺术空间、画廊、基金会、拥有空间的企业，以及不想独自承担一场展览的艺术家。",
    ablauf: ["带着主题走一遍空间。", "把构想、作品选择和活动安排写在纸上，包括预算和日期。", "布展、开幕、配套活动、撤展。"],
    referenzen: [["2026", "《Supervisionen》，凯泽斯图尔上塔：六个月，九位艺术家；为 Pro Kaiserstuhl 与楚尔察赫市镇。展览与网站。", "https://www.oberer-turm.ch/", "oberer-turm.ch"], ["2024", "服务对象作品展，阿劳 Behmen：为期一年；为阿尔高 BKS 与 FARO 基金会"]],
    schau: [{ von: "展览网站", bildAlt: "手机上的《Supervisionen》展览网站：黄色页头，标题“Der Obere Turm als Ausstellungsraum”，以及凯泽斯图尔屋顶上方塔楼的照片", text: "这场展览的网站：节目、开幕，以及作为展览空间的塔楼。它同样出自 Christian Strickler 之手。" }],
    dialog: [
      { frage: "什么空间？", wahlen: ["一栋有历史的房子", "白立方", "公共场所", "办公室或店铺"] },
      { frage: "谁来展出？", wahlen: ["一个人", "一个团体", "一项收藏", "待定"] },
      { frage: "什么时候？", wahlen: ["三个月后", "一年后", "明年", "待定"] },
    ] },
  fotografie: { name: "摄影", kurz: "各类摄影委托，从肖像到风景。",
    text: "各类摄影委托：人物、活动、空间、地点、产品、艺术作品、舞台与风景。彩色或黑白，用于网站、媒体和印刷。这里展示的舞台照片是为 Kaiserbühne 剧院拍摄的。",
    fuer: "适合企业、机构、协会、剧院、艺术家和私人：适合每一个需要好照片的人。",
    ablauf: ["一次谈话：拍什么，在哪里拍，用来做什么。", "拍摄，无论在哪里：在你那里，在活动现场，室内或户外。", "一组经过处理的精选照片，按你需要的尺寸交付。"],
    dialog: [
      { frage: "拍什么？", wahlen: ["排练或演出", "一场展览", "一个空间或一栋房子", "别的"] },
      { frage: "用来做什么？", wahlen: ["网站", "媒体", "印刷", "存档"] },
      { frage: "多少？", wahlen: ["一次拍摄", "一天", "一个系列", "待定"] },
    ] },
};
export const ANGEBOTE = EN.ANGEBOTE.map((a) => {
  const z = ANGEBOTE_ZH[a.slug];
  return { ...a, ...z, schau: a.schau && a.schau.map((s, i) => ({ ...s, ...(z.schau?.[i] || {}) })) };
});

export const UEBER = {
  text: [
    "Christian Strickler 生活和工作在瑞士的苏黎世、巴塞尔与阿劳之间。他把理论变成可以触摸的东西：一个卡片盒，一个让艺术家与理论家相遇的轮盘，带练习的色轮，从照片和声音中生成图像的机器，以及用来追问理论、文本和身体事件的检验框架。",
    "三项服务：网页设计、教育与咨询、策展项目。他设计并制作网站和应用，与学校和团队一起主持研讨课和项目，为希望让艺术成为工作一部分的机构提供咨询，并策划展览。此外，他还拍摄舞台、空间和地点，并出售作品、版画和限量版。",
    "这个网站上的一切都不依赖外部服务：没有 Cookie，没有广告，没有追踪。访问量的统计不使用 Cookie。应用在你的设备上计算；你的图像不会离开它。",
  ],
  hintergrund: {
    titel: "背景",
    text: [
      "自 1998 年起，Christian Strickler 在社会工作领域工作，在为残障人士服务的住宿机构、工坊和基金会里：Stiftung Wagerenhof、NOVEOS Zürcher Oberland、wohnstätten zwyssig、Stiftung Züriwerk、Stiftung Kind & Autismus、温迪施的 Stiftung FARO。他在那里参与建立工作室，展示服务对象的作品，也学会了艺术如何在一栋并非为艺术而建的房子里发生作用。",
      "此外，他曾在苏黎世大学学习德语语言文学（1994–1998），在圣加仑社会工作应用科学大学学习（2011–2013），并在苏黎世 iac 接受艺术治疗训练（2022–2025）。",
      "最近的策展工作：在阿劳 Behmen 为期一年的服务对象作品展，为阿尔高 BKS 与 FARO 基金会（2024）；以及在凯泽斯图尔上塔的《Supervisionen》，六个月，九位艺术家，为 Pro Kaiserstuhl 与楚尔察赫市镇（2026）。",
    ],
  },
  liste: { titel: "有新作品完成时，我会写信", text: "没有固定节奏，也没有预告。当一个应用、一件作品或一篇文字可以使用时，发一封简短的邮件。邮件为英语或德语。", mailto: "mailto:info@ornament.cloud?subject=List&body=Please%20add%20me%20to%20the%20list." },
};

export const SEO = {
  start: "Christian Strickler，瑞士，网页设计，应用设计，策展，系统论，卡片盒，艺术与理论",
};
