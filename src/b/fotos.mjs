// Fotografien von Christian Strickler für den Neubau (13. November 2026: «Nimm noch etwas zum Thema Fotographie: Angebote/Werke»). Die Reihenfolge hier
// ist die Reihenfolge der Galerie auf «Werke». «gruppe» wählt aus, was wo steht: die Bühnenbilder auch auf der Leistung «Fotografie», «start»: true auf
// der Startseite. Titel und Bildbeschreibungen sind von Claude nach den Bildern geschrieben, von Christian am 13. November 2026 gutgeheissen («ok»);
// die Bühnenbilder sind offiziell für die Kaiserbühne (kaiserbuehne.ch) entstanden («kann man lassen»). Stück und Jahr fehlen; die Beschreibungen nennen niemanden. Vorlagen in src/b/fotos/, Grössen und Masse von tools/b-fotos.mjs.
export const FOTOS = [
  { slug: "buehne-3", gruppe: "buehne", fuer: { de: "für die Kaiserbühne", en: "for the Kaiserbühne" }, start: true, titel: { de: "Bühne III", en: "Stage III" },
    alt: { de: "Schwarzweiss: ein Mann kauert in einem grossen Rad aus Metallringen auf einer Steinmauer und hält sich oben fest; hinten sitzt ein Mann mit Mütze, rechts eine Frau mit einem Buch", en: "Black and white: a man crouches inside a large wheel of metal rings on a stone wall, holding on above; a man with a cap sits behind, a woman with a book on the right" } },
  { slug: "billardzimmer", gruppe: "raum", start: true, titel: { de: "Billardzimmer", en: "Billiard room" },
    alt: { de: "Ein hohes Fenster mit rot-weiss gestreiften Vorhängen zwischen dunkler Tapete, links ein ovaler Spiegel, rechts eine leuchtende Stehlampe, vorn die Ecke eines Billardtischs", en: "A tall window with red and white striped curtains between dark wallpaper, an oval mirror on the left, a glowing floor lamp on the right, the corner of a billiard table in front" } },
  { slug: "buehne-1", gruppe: "buehne", fuer: { de: "für die Kaiserbühne", en: "for the Kaiserbühne" }, titel: { de: "Bühne I", en: "Stage I" },
    alt: { de: "Bühnenszene in blauem Licht: eine Frau in gemustertem Kleid wirft den Kopf zurück und schreit, ein Mann mit Schirmmütze hält sie an den Schultern", en: "Stage scene in blue light: a woman in a patterned dress throws her head back and screams, a man in a cap holds her by the shoulders" } },
  { slug: "meer", gruppe: "landschaft", start: true, titel: { de: "Meer", en: "Sea" },
    alt: { de: "Dunkle Wolken über türkisfarbenem Meer, am Horizont ein heller Streifen", en: "Dark clouds over a turquoise sea, a bright band at the horizon" } },
  { slug: "hund-und-objektiv", gruppe: "ding", start: true, titel: { de: "Hund und Objektiv", en: "Dog and lens" },
    alt: { de: "Ein schwarzer Hund schnuppert an einem alten Objektiv, das auf einem Holzboden steht", en: "A black dog sniffs at an old lens standing on a wooden floor" } },
  { slug: "buehne-2", gruppe: "buehne", fuer: { de: "für die Kaiserbühne", en: "for the Kaiserbühne" }, titel: { de: "Bühne II", en: "Stage II" },
    alt: { de: "Schwarzweiss: eine Frau mit Locken steht lächelnd im Licht, im Vordergrund der Rücken eines Mannes im hellen Hemd, dazwischen ein Bogen aus Metallrohren", en: "Black and white: a woman with curls stands smiling in the light, in the foreground the back of a man in a light shirt, between them an arch of metal tubes" } },
  { slug: "see-und-berge", gruppe: "landschaft", titel: { de: "See und Berge", en: "Lake and mountains" },
    alt: { de: "Ein See vor einem bewaldeten Hügel mit Häusern am Ufer, dahinter blaue Berge unter Wolken", en: "A lake in front of a wooded hill with houses on the shore, blue mountains under clouds behind" } },
];

// Ansichten der Ausstellung «Supervisionen» (Oberer Turm Kaiserstuhl, 2026). Am 13. November 2026 zuerst zwölf Handybilder, am Abend von Christian
// ersetzt («Hier bitte die Bilder der Ausstellung ersetzen mit diesen», «mehr folgen»): sieben bearbeitete Aufnahmen, dann zwei weitere. Auf «turm-am-bild»
// und «turm-kreise» sind Besucherinnen zu erkennen; Christian hat die Bilder ausdrücklich geschickt. Die Werke an den Wänden stammen von den ausstellenden Künstler:innen; die
// Beschreibungen nennen niemanden. Steht auf der Leistung «Kuratorische Projekte» und (die ersten sechs) auf «Sehen», nicht in der Galerie auf «Werke».
export const AUSSTELLUNG = [
  { slug: "turm-leer", gruppe: "supervisionen", titel: { de: "Der Raum", en: "The room" },
    alt: { de: "Schwarzweiss: ein hoher Turmraum mit rohen Wänden und Balkendecke, in der Mitte ein Holzpfosten, rechts ein einzelner Stuhl, an der Wand lehnt ein Gemälde neben einem kleinen Fenster", en: "Black and white: a tall tower room with rough walls and a beamed ceiling, a wooden post in the centre, a single chair on the right, a painting leaning against the wall beside a small window" } },
  { slug: "turm-ecke", gruppe: "supervisionen", titel: { de: "In der Ecke", en: "In the corner" },
    alt: { de: "Eine Ecke des Turmraums: links ein grosses Bild mit gelbem und blauem Licht, rechts eine weisse Linienzeichnung auf schwarzem Grund", en: "A corner of the tower room: a large picture with yellow and blue light on the left, a white line drawing on a black ground on the right" } },
  { slug: "turm-blaetter", gruppe: "supervisionen", titel: { de: "Vor den Blättern", en: "Before the sheets" },
    alt: { de: "Drei Menschen von hinten vor gerahmten Blättern mit dunklen runden Formen, eine Frau zeigt auf ein Blatt; im Vordergrund die Scheiben eines Mobiles", en: "Three people from behind in front of framed sheets with dark round shapes, a woman pointing at one; the discs of a mobile in the foreground" } },
  { slug: "turm-farben", gruppe: "supervisionen", titel: { de: "Farbflächen", en: "Fields of colour" },
    alt: { de: "Ein Gemälde aus geschwungenen Farbflächen in Blau, Rot, Gelb und Orange an der rohen Wand, davor ein Tisch mit drei Blättern in Passepartouts", en: "A painting of curved fields of colour in blue, red, yellow and orange on the rough wall, a table with three matted sheets in front" } },
  { slug: "turm-am-bild", gruppe: "supervisionen", titel: { de: "Im Gespräch", en: "In conversation" },
    alt: { de: "Zwei Frauen stehen nah vor einem Gemälde in hellen Blau- und Sandtönen, eine streckt die Hand zur Leinwand aus", en: "Two women stand close to a painting in pale blue and sand tones, one reaching her hand towards the canvas" } },
  { slug: "turm-stillleben", gruppe: "supervisionen", titel: { de: "Vor den Stillleben", en: "Before the still lifes" },
    alt: { de: "Eine Frau im gemusterten Kleid steht mit dem Rücken zur Kamera vor vier gerahmten Blättern mit Stillleben aus Krügen, Flaschen und Schalen", en: "A woman in a patterned dress stands with her back to the camera in front of four framed sheets with still lifes of jugs, bottles and bowls" } },
  { slug: "turm-kreise", gruppe: "supervisionen", titel: { de: "Vor den Kreisen", en: "Before the circles" },
    alt: { de: "Zwei Frauen im Gespräch vor einer Reihe kleiner gerahmter Blätter mit Kreisen und Scheiben, eine erklärt mit den Händen", en: "Two women in conversation in front of a row of small framed sheets with circles and discs, one explaining with her hands" } },
  { slug: "turm-blau", gruppe: "supervisionen", klein: true, titel: { de: "Vier Bilder", en: "Four pictures" },
    alt: { de: "Eine Ecke des Turmraums mit vier Gemälden: links Felder in Gold und Schwarz, daneben ein tiefblaues Hochformat, rechts ein Wirbel in Blau und ein kleines Bild in Grau und Rosa; darüber schwarze Lichtschienen", en: "A corner of the tower room with four paintings: fields of gold and black on the left, a deep blue upright beside it, a swirl of blue and a small picture in grey and pink on the right; black lighting rails above" } },
  { slug: "turm-koepfe", gruppe: "supervisionen", klein: true, titel: { de: "Zwei Köpfe", en: "Two heads" },
    alt: { de: "An der rohen Wand zwei gemalte Köpfe in Braun- und Violetttönen, links im Anschnitt ein Bild mit gelben Spuren auf dunklem Grün", en: "Two painted heads in browns and violets on the rough wall, on the left the edge of a picture with yellow traces on dark green" } },
  { slug: "turm-plakat", gruppe: "supervisionen", titel: { de: "Das Plakat", en: "The poster" },
    alt: { de: "Das Plakat der Ausstellung in einem Schaufenster: «Supervisionen», 2. Mai bis 4. Oktober 2026, Oberer Turm Kaiserstuhl, mit vier Namen; in der Scheibe spiegelt sich ein Haus mit roten Fensterrahmen", en: "The exhibition poster in a shop window: «Supervisionen», 2 May to 4 October 2026, Oberer Turm Kaiserstuhl, with four names; a house with red window frames is reflected in the glass" } },
  { slug: "turm-karte", gruppe: "supervisionen", titel: { de: "Die Karte", en: "The card" },
    alt: { de: "Eine Hand hält Postkarten zur Ausstellung: eine gestickt wirkende Ansicht von Kaiserstuhl am Rhein mit Hase, Einhorn und Blumen auf schwarzem Grund, darunter der Schriftzug Supervisionen", en: "A hand holds postcards for the exhibition: an embroidered-looking view of Kaiserstuhl on the Rhine with a hare, a unicorn and flowers on a black ground, the word Supervisionen below" } },
];

// Prints (13. November 2026: Christian schickt acht Motive mit dem einen Wort «Prints»). Stehen auf «Werke» unter «Prints und Originale», ohne Bildzeile:
// Titel, Technik, Format, Auflage und Preis hat Christian noch nicht genannt; die «titel» hier sind Arbeitsnamen von Claude für Tooltip und Anker.
export const PRINTS = [
  { slug: "print-kueste", gruppe: "print", titel: { de: "Küste", en: "Coast" },
    alt: { de: "Geometrische Flächen in Orange, Blau und Braun: eine Küste mit Häusern, eine orange Sonne, in der blauen Mitte kleine Segel und ein Gesicht", en: "Geometric planes in orange, blue and brown: a coast with houses, an orange sun, small sails and a face in the blue centre" } },
  { slug: "print-linien", gruppe: "print", titel: { de: "Linien", en: "Lines" },
    alt: { de: "Weisse Linien auf Schwarz: ein dichtes Geflecht aus Schraffuren, Spiralen und Bändern, aus dem ein Gesicht im Profil tritt", en: "White lines on black: a dense weave of hatching, spirals and ribbons from which a face in profile emerges" } },
  { slug: "print-kopf-blau", gruppe: "print", titel: { de: "Kopf in Blau", en: "Head in blue" },
    alt: { de: "Ein gemalter Kopf mit blauem Gesicht, roten Lippen und zwei verschiedenen Augen vor hellblauem Grund, darüber zwei gelbe Scheiben an einem schwarzen Stab", en: "A painted head with a blue face, red lips and two different eyes on a pale blue ground, two yellow discs on a black rod above" } },
  { slug: "print-fragmente", gruppe: "print", titel: { de: "Fragmente", en: "Fragments" },
    alt: { de: "Vier farbige Formen auf Schwarz, aus Feldern in Pink, Rot, Orange und Blau gefügt, mit feiner Schraffur", en: "Four coloured shapes on black, joined from fields of pink, red, orange and blue, with fine hatching" } },
  { slug: "print-gruen", gruppe: "print", titel: { de: "Grün", en: "Green" },
    alt: { de: "Eine abstrakte Fläche: oben Grün in Flecken, zur Mitte hin hell, unten Blaugrün, wie ein Garten im Wasser gespiegelt", en: "An abstract surface: patches of green above, pale towards the middle, blue-green below, like a garden mirrored in water" } },
  { slug: "print-kopf-pink", gruppe: "print", titel: { de: "Kopf in Pink", en: "Head in pink" },
    alt: { de: "Ein grob gerasterter Frauenkopf in Schwarz und Weiss vor zwei grossen Kreisen aus feinen Ringen in Pink und Gelb", en: "A coarsely rasterised woman's head in black and white before two large circles of fine rings in pink and yellow" } },
  { slug: "print-schwarzweiss", gruppe: "print", titel: { de: "Schwarz und Weiss", en: "Black and white" },
    alt: { de: "Eine schwarze Form auf Weiss, von weissen Linien geteilt: Augen, ein Fisch, Zähne, Spiralen und Fächer greifen ineinander", en: "A black shape on white divided by white lines: eyes, a fish, teeth, spirals and fans interlock" } },
  { slug: "print-raster", gruppe: "print", titel: { de: "Raster", en: "Grid" },
    alt: { de: "Weiche Farbfelder in Rot, Gelb, Blau und Weiss hinter einem feinen Raster, wie durch geriffeltes Glas gesehen", en: "Soft fields of red, yellow, blue and white behind a fine grid, as if seen through ribbed glass" } },
];

// Chinesisch (7. Dezember 2026, für die Seiten unter /zh/): Titel, Bildbeschreibung und Bildzeile, aus der deutschen und englischen Fassung übersetzt
const ZH = {
  "buehne-3": ["舞台 III", "黑白：一名男子蹲在石墙上一个由金属圆环组成的大轮子里，抓住上方；后面坐着一个戴帽子的男子，右边是一位拿着书的女子", "为 Kaiserbühne 剧院拍摄"],
  billardzimmer: ["台球室", "深色墙纸之间一扇挂着红白条纹窗帘的高窗，左边一面椭圆形镜子，右边一盏亮着的落地灯，前景是台球桌的一角"],
  "buehne-1": ["舞台 I", "蓝光中的舞台场景：一位穿花纹连衣裙的女子仰头喊叫，一个戴鸭舌帽的男子扶着她的肩膀", "为 Kaiserbühne 剧院拍摄"],
  meer: ["海", "青绿色海面上方的乌云，地平线上一道亮带"],
  "hund-und-objektiv": ["狗与镜头", "一只黑狗在嗅一个立在木地板上的旧镜头"],
  "buehne-2": ["舞台 II", "黑白：一位卷发女子微笑着站在光里，前景是一个穿浅色衬衫的男子的背影，中间是一道金属管做的拱", "为 Kaiserbühne 剧院拍摄"],
  "see-und-berge": ["湖与山", "一片湖，前面是岸边有房屋的林木山丘，后面是云下的蓝色群山"],
  "turm-leer": ["空间", "黑白：一个墙面粗糙、有梁木顶棚的高塔楼房间，中间一根木柱，右边一把椅子，墙边一幅画靠在小窗旁"],
  "turm-ecke": ["角落里", "塔楼房间的一角：左边一幅有黄色和蓝色光的大画，右边一幅黑底白线的素描"],
  "turm-blaetter": ["在纸页前", "三个人的背影，站在装框的、有深色圆形的纸页前，一位女子指着其中一张；前景是一件动态雕塑的圆片"],
  "turm-farben": ["色块", "粗糙墙面上一幅由蓝、红、黄、橙弯曲色块组成的画，前面一张桌子上放着三张带卡纸的作品"],
  "turm-am-bild": ["交谈中", "两位女子站在一幅浅蓝与沙色调的画前，其中一位把手伸向画布"],
  "turm-stillleben": ["在静物前", "一位穿花纹连衣裙的女子背对镜头，站在四幅装框的静物画前，画中是罐子、瓶子和碗"],
  "turm-kreise": ["在圆形前", "两位女子在一排装框的小幅圆形与圆盘作品前交谈，其中一位用手比划着解释"],
  "turm-blau": ["四幅画", "塔楼房间的一角挂着四幅画：左边是金色与黑色的色块，旁边一幅深蓝色竖幅，右边一个蓝色漩涡和一幅灰粉色的小画"],
  "turm-koepfe": ["两个头像", "粗糙墙面上两个棕色与紫色调的画中头像，左边露出一幅深绿底上有黄色痕迹的画"],
  "turm-plakat": ["海报", "橱窗里的展览海报：《Supervisionen》，2026 年 5 月 2 日至 10 月 4 日，凯泽斯图尔上塔，有四个名字；玻璃上映出一栋房子"],
  "turm-karte": ["明信片", "一只手拿着展览的明信片：一幅像刺绣一样的莱茵河畔凯泽斯图尔风景，有兔子、独角兽和花，黑色背景，下面是 Supervisionen 字样"],
  "print-kueste": ["海岸", "橙、蓝、棕的几何色面：一段有房屋的海岸，一轮橙色太阳，蓝色中央有小帆和一张脸"],
  "print-linien": ["线条", "黑底白线：由排线、螺旋和带子织成的密网，从中浮现一张侧脸"],
  "print-kopf-blau": ["蓝色头像", "一个画出来的头像，蓝色的脸，红色嘴唇，两只不一样的眼睛，浅蓝背景，上方一根黑杆上挂着两个黄色圆盘"],
  "print-fragmente": ["碎片", "黑底上四个彩色形状，由粉、红、橙、蓝色块拼成，带细密排线"],
  "print-gruen": ["绿", "一片抽象的面：上方是斑驳的绿，往中间变亮，下方是蓝绿，像倒映在水中的花园"],
  "print-kopf-pink": ["粉色头像", "一个粗网点的黑白女性头像，前面是两个由粉色和黄色细环组成的大圆"],
  "print-schwarzweiss": ["黑与白", "白底上一个被白线分割的黑色形状：眼睛、鱼、牙齿、螺旋和扇形彼此咬合"],
  "print-raster": ["网格", "红、黄、蓝、白的柔和色块在细密网格后面，像透过波纹玻璃看到的"],
};
for (const f of [...FOTOS, ...AUSSTELLUNG, ...PRINTS]) {
  const z = ZH[f.slug]; if (!z) throw new Error(`fotos.mjs: chinesischer Titel fehlt für ${f.slug}`);
  f.titel.zh = z[0]; f.alt.zh = z[1]; if (f.fuer) f.fuer.zh = z[2] || f.fuer.en;
}
