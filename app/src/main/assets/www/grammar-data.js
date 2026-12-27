// One numbered exercise per syllabus entry. Square brackets mark each answer.
const GRAMMAR_STAGES = [
  '名词与冠词', '第二格、弱变化名词与工具类表达', '动词变位与德语核心句子骨架',
  '时态、介词、反身动词', '句子结构、从句与关系从句', '被动语态与虚拟式',
  '形容词、副词与高阶书面表达', '语篇语法、文体与综合应试'
];
const GRAMMAR_ITEMS = `
Auf dem Tisch liegen [der] Schlüssel, [die] Karte und [das] Buch.|桌上放着那把钥匙、那张卡和那本书。|填三个定冠词|三个名词分别是阳性、阴性和中性，并列作主语，都用第一格。
Wo ist [die] Haltestelle?|那个车站在哪儿？|填定冠词|Haltestelle 是阴性名词，作主语用 die。
Ich lese ein [Buch].|我在读一本书。|把 buch 写成正确形式|普通名词即使出现在句中，首字母也要大写。
Hier sind [der] Vater und [die] Mutter.|爸爸妈妈在这儿。|按亲属称谓填定冠词|Vater 是阳性，Mutter 是阴性。
Wie hoch ist [die] Rechnung?|账单金额是多少？|看 -ung，填定冠词|由 -ung 构成的这类名词为阴性，类似的还有 -heit 和 -keit。
Das ist [der Bahnhof].|这就是那个火车站。|把 Bahnhof 和定冠词一起写出来|把 der Bahnhof 当成一个整体记，下次变格就有依据。
Hier [steht] ein Stuhl, dort [stehen] zwei Stühle.|这里有一把椅子，那里有两把。|填 stehen 的现在时|主语虽在动词后面，单数仍用 steht，复数用 stehen。
Wir brauchen zwei [Stühle].|我们需要两把椅子。|填 Stuhl 的复数|Stuhl 加 -e，词干 u 同时变成 ü。
Im Kurs sind drei [Studentinnen].|班里有三名女大学生。|填 Studentin 的复数|表示女性的 -in 变复数时通常变成 -innen。
Hier stehen drei [Häuser].|这里有三栋房子。|填 Haus 的复数|Haus 变复数时 au 变成 äu，再加 -er。
Am Bahnhof warten zwei [Taxis].|车站有两辆出租车在等候。|填 Taxi 的复数|Taxi 的复数通常加 -s，词干不变。
Das Zimmer hat zwei [Fenster].|房间有两扇窗。|填 Fenster 的复数|das Fenster 和 die Fenster 的名词形式相同。
Wir buchen zwei [Hotels].|我们预订两家酒店。|填 Hotel 的复数|外来词 Hotel 的德语复数是 Hotels。外来词的复数需要逐词记。
Da ist [eine] Katze. Daneben stehen [Hunde].|那里有一只猫，旁边站着几只狗。|前空填不定冠词，后空填 Hund 的泛指复数|阴性单数用 eine，泛指复数不加不定冠词。
Ich nehme [den] Bus, [die] Bahn oder [das] Taxi.|我坐那辆公交车、那班火车或那辆出租车。|填第四格定冠词|第四格里阳性 der 变成 den，阴性和中性形式不变。
Ich hätte gern [einen] Kaffee und [ein] Wasser.|我想要一杯咖啡和一杯水。|填不定冠词|der Kaffee 的第四格用 einen，das Wasser 用 ein。
Sie öffnet [den] Brief.|她打开那封信。|给 Brief 填定冠词|打开的对象是直接宾语，阳性单数第四格用 den。
Ich sehe [dich]. Siehst du [mich]?|我看见你了。你看得见我吗？|填 du 和 ich 的宾格|sehen 的对象用第四格，du 变 dich，ich 变 mich。
Morgens trinke ich [Milch].|我早晨喝牛奶。|用 Milch 表示泛指的物质|这里不限定哪一份牛奶，Milch 前用零冠词。
Ich habe [keinen] Hunger.|我不饿。|填 kein 的适当形式|Hunger 是阳性，作 haben 的第四格宾语，填 keinen。
Der Kaffee ist [nicht] heiß.|咖啡不热。|否定形容词|否定 heiß 时把 nicht 放在它前面。
Ich habe [kein] Auto und fahre [nicht] gern Bus.|我没有车，也不喜欢坐公交。|分别选 nicht 或 kein|kein 否定名词 Auto，nicht 否定 gern 表达的偏好。
Ich fahre mit [dem] Bus und mit [der] Bahn.|我坐那辆公交车和那班火车出行。|填第三格定冠词|mit 支配第三格，der Bus 变 dem Bus，die Bahn 变 der Bahn。
Sie spricht mit [einem] Kind und [einer] Frau.|她在和一个孩子、一位女士说话。|填不定冠词|mit 后中性用 einem，阴性用 einer。
Ich schicke [dem] Trainer ein Foto.|我给那位教练发一张照片。|给收件人填定冠词|接收照片的人用第三格，照片用第四格。
Kannst du [mir] helfen?|你能帮我吗？|填 ich 的适当形式|helfen 支配第三格，所以用 mir。
Das Kleid gefällt [ihr].|她喜欢这条裙子。|填 sie，指一位女士|裙子是主语，感到喜欢的人用第三格 ihr。
Ich gebe [dem] Kind [den] Ball.|我把那个球给那个孩子。|依次填两个定冠词|两个宾语都是名词时，通常先说接收者 dem Kind，再说物品 den Ball。
[Mein] Bruder sucht [seinen] Schlüssel.|我哥哥在找他自己的钥匙。|填 mein 和 sein|Bruder 是第一格，Schlüssel 是阳性第四格。
Wir fahren mit [unserem] Auto.|我们开自己的车去。|填 unser 的适当形式|mit 支配第三格，中性 Auto 对应 unserem。
Das ist die Tür [des] Hauses.|这是那栋房子的门。|填第二格定冠词|中性第二格用 des，Haus 还要加 -es。
Das ist das Auto [meines Vaters].|这是我父亲的车。|把 mein Vater 变成第二格|所属者放在 Auto 后，阳性第二格的冠词和名词都要变化。
Das ist das Fahrrad von [meiner] Schwester.|这是我姐姐的自行车。|填 mein 的适当形式|von 后用第三格，阴性 Schwester 配 meiner。
Das Dach des Hauses ist rot. Das Dach [von dem] Haus ist rot.|那栋房子的屋顶是红的。|把 des Hauses 改写为不缩合的 von 结构|von 后接第三格 dem Haus，口语中还可缩合为 vom Haus。
Das ist [Max’] Fahrrad.|这是马克斯的自行车。|用 Max 表示所属，末尾加撇号|以 s 音结尾的人名在这里用撇号。普通名词如 Haus 的第二格仍为 Hauses。
Ich frage den [Studenten].|我问那名大学生。|填 Student 的第四格|阳性弱变化名词 Student 在单数第二、三、四格加 -en。
Wir helfen dem [Jungen].|我们帮助那个男孩。|填 Junge 的第三格|Junge 已以 -e 结尾，弱变化再加 -n。
Die Ärztin prüft die Funktion des [Herzens].|医生检查心脏功能。|填 Herz 的第二格|das Herz 是特殊中性名词，单数第二格为 des Herzens。
Das kostet [einundzwanzig] Euro.|这要二十一欧元。|用一个词写出 21|两位数 21 先读个位 ein，再接 und 和十位 zwanzig。
Heute ist mein [zweiter] Arbeitstag.|今天是我工作的第二天。|把 zwei 变为序数词|zweit- 修饰阳性第一格 Arbeitstag，mein 后接 -er。
Es ist halb [acht].|现在是七点半。|按十二小时制写数字单词|halb 指向下一个整点，七点半说 halb acht。
Wir treffen uns am [dritten] Mai.|我们五月三日见。|用序数词写出 3|am 等于 an dem，序数词 dritt- 在这里加 -en。
Ich [lerne] Deutsch. Du [lernst] Englisch.|我学德语，你学英语。|填 lernen 的现在时|ich 接词尾 -e，du 接 -st。
Du [liest] die Zeitung.|你在看报纸。|填 lesen 的现在时|lesen 在 du 和 er/sie/es 时 e 变 ie，du liest。
Er [fährt] nach Köln.|他去科隆。|填 fahren 的现在时|fahren 在单数第二、三人称变音，a 变 ä。
Ich [bin] müde, aber ihr [seid] fit.|我累了，但你们精力充沛。|填 sein 的现在时|ich bin 和 ihr seid 要分别记忆。
Du [hast] Zeit, er [hat] frei.|你有时间，他休息。|填 haben 的现在时|du hast、er hat 的词干中没有 b。
Heute [spiele ich] Fußball.|今天我踢足球。|把 ich 和 spiele 排好|Heute 占据第一位，变位动词仍居第二位。
[Kommst du] morgen?|你明天来吗？|排列 du 和 kommst|一般疑问句以变位动词开头，主语紧跟其后。
[Was für ein] Auto ist das?|那是辆什么样的车？|用 was für 提问，补全冠词|询问种类用 was für，Auto 是中性第一格。
Ich [stehe] um sieben Uhr [auf].|我七点起床。|拆开 aufstehen 并变位|主句中 stehe 居第二位，前缀 auf 放到句末。
Ich rufe dich später [an].|我稍后给你打电话。|补上表示打电话的可分前缀|anrufen 表示打电话，可分前缀 an 留在句末。
Sie [besucht] ihre Eltern.|她去看望父母。|填 besuchen 的现在时|be- 不可分，变位时保留在词干前。
Das Boot setzt ans andere Ufer [über]. Er [übersetzt] den Text.|船渡到对岸。他翻译这篇文章。|用 übersetzen 表示渡河与翻译|表示渡河时重音在前缀，前缀分离。表示翻译时前缀不分离。
Ich versuche, früh [aufzustehen].|我试着早起。|填 aufstehen 的带 zu 不定式|可分动词把 zu 插在前缀和词干之间，写成一个词。
Der Zug fährt um acht [ab].|列车八点出发。|给 fahren 加表示出发的前缀|abfahren 表示出发，主句里 ab 和 fährt 分开。
[Hilf] mir bitte!|请帮帮我！|填 helfen 的 du 命令式|du hilfst 去掉人称词尾，保留元音变化。
[Kommt] bitte herein!|你们请进！|填 kommen 的 ihr 命令式|复数命令式沿用 ihr kommt 的动词形式，省去 ihr。
[Warten Sie] bitte hier!|请您在这里等！|用 warten 和 Sie 发出请求|尊称命令式保留 Sie，动词放在前面。
[Sei] ruhig! [Seid] ruhig!|你安静！你们安静！|填 sein 的两种非正式命令式|对一个人用 sei，对多个人用 seid。
[Werde] schnell gesund!|祝你快点康复！|填 werden 的 du 命令式|werden 的单数命令式用 werde。
Könnten Sie [bitte] langsamer sprechen?|您能不能说慢一点？|补一个表示“请”的礼貌词|Könnten Sie 配合 bitte 可以缓和请求的语气。
Wir brauchen [einen] Tisch.|我们需要一张桌子。|填不定冠词|brauchen 的直接宾语用第四格，Tisch 是阳性。
Der Mantel passt [mir].|这件大衣我穿着合身。|填 ich 的适当形式|passen 表示合身时，穿衣人用第三格。
Wir gedenken [der] Opfer.|我们缅怀那些遇难者。|填复数定冠词|gedenken 常支配第二格，复数第二格冠词是 der。
Ich warte [auf] den Bus.|我在等公交车。|补上 warten 的介词|warten auf 后接第四格，表示等待的对象。
Sie schenkt [ihm] [einen] Schal.|她送给他一条围巾。|填 er 和不定冠词|schenken 的接收者用第三格，礼物用第四格。
Ich habe das Bild an die Wand [gehängt]. Es hat dort lange [gehangen].|我把那幅画挂到了墙上。它在那里挂了很久。|填 hängen 的两种第二分词|挂起某物用 gehängt，描述悬挂状态用 gehangen。
Er wohnt seit Mai [in Berlin].|他从五月起住在柏林。|补足 wohnen 的地点，用 in|in Berlin 说明住在哪里，seit Mai 是额外的时间说明。
Wir nehmen [an] einem Kurs teil.|我们参加一门课程。|补上 teilnehmen 的介词|an etwas teilnehmen 中 an 支配第三格。
Du [kannst] gut singen. Wir [müssen] üben.|你很会唱歌。我们得练习。|填 können 和 müssen 的现在时|情态动词单数常变元音，复数 wir 使用原形。
Ich will heute Fußball [spielen].|我今天想踢足球。|填 spielen 的正确形式|will 已变位，主要动词用不带 zu 的不定式收在句尾。
[Darf] ich hier sitzen?|我可以坐这里吗？|用 dürfen 征求许可|dürfen 表许可，ich 对应 darf。
Du [musst] nicht kommen. Du [darfst] nicht rauchen.|你不必来。你不许吸烟。|用 müssen 和 dürfen 区分两种否定|nicht müssen 免除义务，nicht dürfen 表示禁止。
Sie [kann] schwimmen.|她会游泳。|用 können 表达能力|können 已经表达有能力，无需再加另一套能力表达。
Ich habe heute viel [zu tun].|我今天有很多事要做。|用 tun 补全 haben 结构|viel zu tun haben 是固定说法，这里要保留 zu。
Früher [konnte] ich nicht schwimmen.|从前我不会游泳。|填 können 的过去时|können 的过去时去掉变音，加 -te。
Ich habe lange warten [müssen].|我不得不等很久。|填 müssen 的完成时末尾形式|情态动词与另一不定式连用时，完成时常用替代不定式。
Wir haben gestern [gespielt].|我们昨天玩了。|填 spielen 的第二分词|规则动词由 ge-、词干 spiel 和 -t 构成。
Hast du das Buch [gelesen]?|你读过这本书吗？|填 lesen 的第二分词|强变化动词 lesen 的第二分词是 gelesen，词尾为 -en。
Ich habe dich [angerufen].|我给你打过电话。|填 anrufen 的第二分词|ge 插在可分前缀 an 和 rufen 之间。
Wir haben Berlin [besucht].|我们游览了柏林。|填 besuchen 的第二分词|带不可分前缀 be- 的动词不再加 ge-。
Er [hat] die Tür geöffnet.|他打开了门。|填完成时助动词|öffnen 带直接宾语，完成时用 haben。
Sie [ist] nach Hause gegangen.|她回家了。|填完成时助动词|gehen 表示位置变化，完成时用 sein。
Gestern [arbeitete] ich bis acht.|昨天我工作到八点。|填 arbeiten 的过去时|词干以 t 结尾，过去时在 t 和 -te 之间加 e。
Der Zug [kam] zu spät.|火车晚点了。|填 kommen 的过去时|强变化动词 kommen 的过去时词干是 kam。
Sie [brachte] Brot mit.|她带来了面包。|填 bringen 的过去时|bringen 的词干变为 brach-，再加 -te。
Im Bericht steht: „Er [ging] nach Hause.“ Im Gespräch sagt sie: „Er ist nach Hause [gegangen].“|报告写他回家了，交谈时也说他回家了。|用 gehen 先写过去时，再补完成时|过去时常见于书面叙述，完成时常见于日常谈话。
Als wir ankamen, [war] der Zug schon abgefahren.|我们到达时，火车已经开走了。|补过去完成时助动词|abfahren 的完成时用 sein，更早发生的动作改用 war。
[Nachdem] sie gegessen hatte, ging sie los.|她吃完饭后就出发了。|填表示“在……之后”的连词|nachdem 引出较早的动作，hatte 放在从句末尾。
Wir [werden] dich besuchen.|我们将去看你。|填 werden 的现在时|第一将来时用变位的 werden 加句末不定式。
Bis morgen werde ich das Buch gelesen [haben].|到明天我就读完这本书了。|补全第二将来时|lesen 的完成式不定式为 gelesen haben。
Er [wird] jetzt wohl schlafen.|他现在大概在睡觉。|填表示推测的 werden|werden 加不定式配合 wohl，可以推测当前情况。
Morgen [fahre] ich nach Wien.|我明天去维也纳。|用 fahren 的现在时|Morgen 已指明将来，动词可以直接用现在时。
Ich wasche [mich]. Ich wasche [mir] die Hände.|我洗漱。我洗手。|填两种反身代词|洗自己用第四格，洗手时 die Hände 已是直接宾语，自己用第三格。
Du beeilst [dich].|你在赶时间。|填 sich beeilen 的反身代词|sich beeilen 必须带反身代词，du 对应 dich。
Er wäscht das Kind. Dann wäscht er [sich].|他给孩子洗澡，然后自己洗。|把动作对象改为他本人|waschen 可以指清洗别人，对象与主语相同时用 sich。
Ich freue mich [auf] die Ferien.|我期待假期到来。|填指向未来的介词|sich auf etwas freuen 表示期待还没发生的事。
Du putzt [dir] die Zähne.|你刷牙。|填反身代词|die Zähne 是第四格宾语，du 的第三格反身形式是 dir。
Sie spricht oft über [sich] selbst.|她经常谈论她自己。|补介词后的反身代词|über 的宾语回指主语 sie，用 sich。
Wir laufen durch [den] Park.|我们跑着穿过那个公园。|填定冠词|durch 支配第四格，阳性 Park 用 den。
Ich komme aus [der] Schweiz.|我来自瑞士。|填定冠词|aus 支配第三格，die Schweiz 变为 der Schweiz。
Wegen [des] Regens bleiben wir hier.|因为下雨，我们留在这儿。|按书面语填定冠词|wegen 常接第二格，der Regen 变为 des Regens。
Das Buch liegt auf [dem] Tisch.|书在那张桌上。|填定冠词|auf 表示所在位置，回答 wo，用第三格。
Ich lege das Buch auf [den] Tisch.|我把书放到那张桌上。|填定冠词|auf 表示放到哪里，回答 wohin，用第四格。
Die Kinder laufen in [dem] Garten herum.|孩子们在那个花园里跑来跑去。|填定冠词，不缩合|奔跑发生在花园内部，没有进入花园这个方向目标，所以仍用第三格。
Wir spielen [am] Freitag [um] acht Uhr.|我们周五八点比赛。|填时间介词，能缩合时缩合|星期前常用 am，具体钟点前用 um。
Ich wohne [seit] Mai hier. [Ab] morgen arbeite ich hier.|我从五月起就住在这儿，明天起在这儿工作。|用 seit 或 ab|seit 从过去延续到现在，ab 标出新的起点。
Sie zittert [vor] Kälte.|她冷得发抖。|补表示原因的介词|vor Kälte 指寒冷引起的自然反应。
Ich schreibe [mit] einem Bleistift.|我用铅笔写字。|填表示工具的介词|mit 加第三格说明使用的工具。
Ich gehe [zum] Arzt und dann [ins] Büro.|我去看医生，然后去办公室。|缩写 zu dem 和 in das|zu dem 缩成 zum，in das 缩成 ins。
Wir gehen den Fluss [entlang].|我们沿河走。|用一个后置介词表示沿着|entlang 放在名词之后时通常支配第四格。
Sie interessiert sich [für] Musik.|她对音乐感兴趣。|补固定介词|sich für etwas interessieren 中 für 后用第四格。
Wir sind stolz [auf] dich.|我们为你骄傲。|补 stolz 的介词|stolz auf 后接第四格，du 因此变为 dich。
Er hat Angst [vor] Hunden.|他怕狗。|补 Angst 的介词|Angst vor 后接第三格，复数 Hunde 再加 -n。
Der Bus kommt gleich. Ich warte [darauf].|公交车马上来，我正等它。|用 da 复合词代替 auf den Bus|auf 以元音开头，da 和 auf 之间加 r。
[Woran] denkst du?|你在想什么？|用 wo 复合词对事物提问|denken an 中 an 以元音开头，用 woran。
Ich warte auf meine Schwester. Ich warte [auf sie].|我等我姐姐。我在等她。|用人称代词改写整个介词短语|指人时保留介词加人称代词，指事物才常用 darauf。
Der Mann [mit] dem Hut wartet vor der Tür.|戴帽子的男子在门前等。|补充修饰 Mann 的介词|mit dem Hut 说明是哪位男子，vor der Tür 说明在哪里等。
Er kommt [mit] uns. Seine Schwester kommt auch [mit].|他跟我们来。他姐姐也一起来。|两处都填表示一同的词|前一个 mit 带第三格宾语，后一个是 mitkommen 的可分成分。
Heute [bleibe] ich hier, weil ich krank [bin].|我今天留在这里，因为我病了。|填 bleiben 和 sein 的现在时|主句的动词在第二位，weil 从句的变位动词收尾。
Ich weiß, [dass] du recht hast.|我知道你说得对。|填引出陈述内容的连词|dass 引出知道的内容，hast 放在最后。
Ich trinke Wasser, [weil] ich Durst habe.|我喝水，因为我渴了。|填以 w 开头的原因连词|weil 引导原因从句，变位动词 habe 后置。
[Wenn] es morgen regnet, bleiben wir zu Hause.|如果明天下雨，我们就待在家。|填以 W 开头的条件连词|wenn 从句整体占第一位，主句紧接 bleiben。
Sie spielt, [obwohl] sie müde ist.|她尽管很累，还是参加比赛。|填以 o 开头的让步连词|obwohl 引出与主句结果相反的预期。
Weißt du, [ob] der Zug heute fährt?|你知道今天火车是否运行吗？|填表示是否的连词|没有疑问词的是非问句变成间接问句时用 ob。
[Als] ich zehn war, zog ich nach Bonn.|我十岁时搬去了波恩。|在 als 和 wenn 中选择|过去只出现一次的时间背景用 als。
Immer [wenn] es regnete, las ich ein Buch.|以前每逢下雨，我就读书。|在 als 和 wenn 中选择|immer 提示反复发生，过去的重复事件也用 wenn。
Ruf mich an, [bevor] du losgehst.|出发之前给我打电话。|填表示在……之前的连词|bevor 引出的动作发生得更晚。
[Da] es schon spät ist, gehen wir.|既然已经很晚，我们就走吧。|用两个字母引出已知原因|da 常把双方已知的原因放在句首。
Ich spreche langsam, [damit] du mich verstehst.|我说得慢，好让你听懂我。|在 damit 和 um 中选择|两个动作的主语分别是 ich 和 du，使用带主语的 damit 从句。
Ich trainiere, [um] schneller [zu] laufen.|我训练是为了跑得更快。|填表示目的的不定式结构|训练和跑步的是同一个人，可以用 um … zu。
Er spricht so leise, [dass] ich nichts höre.|他说得那么轻，我什么也听不见。|补全 so 引出的结果|so 标明程度，dass 从句交代结果。
Man lernt, [indem] man übt.|人通过练习来学习。|补以 i 开头的方式连词|indem 引出的从句说明实现目标的方法。
Sie läuft schneller, [als] ich dachte.|她跑得比我想的快。|选 als 或 wie|schneller 是比较级，比较差异时用 als。
[Falls] du Hilfe brauchst, ruf mich an.|假如你需要帮助，就给我打电话。|填以 F 开头的条件连词|falls 表示一种可能发生的情况。
[Brauchst] du Hilfe, dann ruf mich an.|如果需要帮助，就给我打电话。|去掉 wenn，把 brauchen 放在句首|省略 wenn 时可把变位动词移到条件句开头。
[Obgleich] es regnet, findet das Spiel statt.|尽管下雨，比赛照常进行。|用以 Obg 开头的连词替换 obwohl|obgleich 较正式，同样引导让步从句。
Das ist das Kind, [das] hier wohnt.|这就是住在这里的孩子。|填关系代词|Kind 是中性单数，在关系从句中作主语。
Das ist der Mann, [den] ich kenne.|这就是我认识的那位男子。|填关系代词|先行词为阳性，关系代词作 kenne 的第四格宾语。
Das ist die Frau, die neben uns [wohnt].|这就是住在我们隔壁的女士。|填 wohnen 的现在时|关系从句中变位动词在句末，die 指代一位女士。
Das ist der Freund, mit [dem] ich spiele.|这是和我一起踢球的朋友。|填介词后的关系代词|mit 支配第三格，阳性单数关系代词用 dem。
Das ist alles, [was] ich weiß.|这就是我知道的全部。|补关系代词|先行词是泛指的 alles 时常用 was。
[Wer] zuerst kommt, bekommt den Platz.|谁先来谁就得到这个座位。|用一个词表示任何先来的人|wer 自带人的含义，在从句中作主语。
Das ist die Stadt, [wo] ich geboren bin.|这就是我出生的城市。|用地点关系副词|表示所在地点可用 wo，也可以说 in der。
Ich mag die Art, [wie] du lachst.|我喜欢你笑的样子。|填表示方式的关系副词|die Art, wie 描述某个动作的方式。
Der Mann, der dort wartet, ist mein Bruder. Der dort [wartende] Mann ist mein Bruder.|在那里等的人是我哥哥。|用 warten 的第一分词缩短关系从句|warten 加 d 构成第一分词，der 后阳性第一格加 -e。
Sie gewann, [was] uns sehr freute.|她赢了，这让我们很开心。|用关系代词回指前面整件事|was 回指她获胜这个事实。
Das ist der Spieler, [dessen] Sohn hier trainiert.|这就是儿子在这里训练的球员。|填第二格关系代词|所有者是阳性单数 Spieler，用 dessen。
Das ist die Frau, [deren] Tochter hier wohnt.|这就是女儿住在这里的女士。|填第二格关系代词|所有者是阴性单数 Frau，用 deren。
Ich kenne das Kind, [dessen] Eltern hier arbeiten.|我认识那个父母在这里工作的孩子。|根据所有者填 dessen 或 deren|所有者是中性单数 Kind，后面的 Eltern 为复数也不影响选择。
Das ist der Mann, dessen [Auto] ich kaufe.|我买的就是这位男士的车。|填 Auto，判断是否需要冠词|dessen 已经标记所属，Auto 前不另加定冠词。
Das ist die Frau, deren [neuer] Hund bellt.|这位女士新养的狗在叫。|填 neu 的正确词尾形式|deren 不标出 Hund 的格，阳性第一格形容词用强变化 -er。
Wir helfen den Kindern, [deren] Eltern krank sind. Wir gedenken [derer], die fehlen.|我们帮助父母生病的孩子，也缅怀缺席的人。|分别选 deren 或 derer|deren 表示孩子们的所属关系，derer 独立指人并由后面的从句限定。
Das ist die Straße, in [welcher] ich wohne.|这是我住的街道。|用 welcher 系列填空|地点 in 后用第三格，阴性 Straße 对应 welcher。
Der Mann, [der] das Buch liest, [das] du magst, ist hier.|正在读你喜欢的那本书的男子在这里。|依次填两个关系代词|外层指 Mann 作主语，内层指 Buch 作 magst 的宾语。
Ich komme, [aber] ich bleibe nicht lange.|我会来，但不会久留。|填以 a 开头的并列连词|aber 不占后一句第一位，主语 ich 仍在 bleibe 前。
Ich gehe, [denn] ich bin müde. Ich gehe, [weil] ich müde bin.|我走了，因为我累了。|根据动词位置选 denn 或 weil|denn 后接主句语序，weil 后用从句语序。
Es regnet. Deshalb [bleiben wir] hier.|下雨了，所以我们留在这里。|排列 wir 和 bleiben|Deshalb 已占第一位，变位动词排在主语前。
Entweder fahren wir heute [oder] wir bleiben hier.|我们要么今天走，要么留在这儿。|补双重连词|entweder 与 oder 配对，连接两个选项。
Er hat länger gearbeitet [als] erwartet.|他工作的时间比预期更久。|填比较连词|比较短语 als erwartet 可以放到右句框 gearbeitet 后。
Wir fahren [nicht] heute, sondern morgen.|我们明天走，不是今天。|填局部否定词|nicht 紧挨着要否定的时间词 heute，sondern 引出修正。
Die Tür [wird] gerade geöffnet.|门正在被打开。|填过程被动的助动词|过程被动强调正在发生的动作，用 werden 加第二分词。
Die Tür [ist] schon geöffnet.|门已经开着了。|填状态被动的助动词|状态被动用 sein 加第二分词，描述结果。
Das Fenster [wird] um acht geschlossen. Um neun [ist] es geschlossen.|窗户八点被关上，九点时处于关闭状态。|区分动作和结果|八点发生关窗动作，九点描述关好后的状态。
Der Brief wurde [von] Anna geschrieben und [durch] einen Boten zugestellt.|信由安娜写成，经信使送达。|分别用 von 和 durch 表示作者与中介|von 指动作发出者，durch 在此强调传递的途径。
Die Rechnung muss heute bezahlt [werden].|账单今天必须付清。|补过程被动不定式|muss 已变位，句末放 bezahlt werden。
Das Fenster lässt [sich] leicht öffnen.|这扇窗很容易打开。|补 lassen 结构的反身代词|sich lassen 加不定式可表达某事能够被完成。
Die Aufgabe ist bis morgen [zu] erledigen.|任务必须在明天之前完成。|补 sein 与不定式之间的词|sein 加 zu 不定式在这里表达必须完成的要求。
Der Text ist gut [lesbar].|这段文字很好读。|用 lesen 派生带 -bar 的形容词|lesbar 表示能够被读，作表语不加词尾。
Ich [habe] die Rechnung zu bezahlen. Die Rechnung [ist] zu bezahlen.|我必须付账。账单必须付清。|用 haben 和 sein 区分主动与被动含义|人承担义务时用 haben，事情需要被处理时用 sein。
[Dem] Kind wird geholfen.|那个孩子得到了帮助。|填定冠词，保留 helfen 的格|helfen 的第三格宾语在被动句里仍是第三格，句首已有 dem Kind，无需 es。
Er sagt, er [sei] müde.|他说他累了。|填 sein 的第一虚拟式|间接引语中 er ist 可转为 er sei。
Sie sagt, sie [habe] schon gegessen.|她说她已经吃过饭了。|用第一虚拟式转述过去的事|第一虚拟式完成时用 habe 或 sei 加第二分词。
Er sagt, er [komme] morgen.|他说他明天来。|填 kommen 的第一虚拟式|第三人称单数用词干 komm 加 -e。
Anna sagt, [sie] brauche Hilfe.|安娜说她需要帮助。|转述 Anna 说的 Ich brauche Hilfe|换成旁人转述时，原话中的 ich 指 Anna，应改用 sie。
Am Montag sagte er, er komme am [folgenden] Tag.|周一他说他第二天来。|用 folgend 改写原话中的 morgen|从较晚的时间回看，morgen 可改为 am folgenden Tag。
Sie sagen, sie [hätten] Zeit.|他们说他们有时间。|用第二虚拟式避免 haben 与直陈式同形|复数 sie haben 不能明显标出转述，可换成 hätten。
Er sagt, er [sei] hier. Wenn er doch hier [wäre]!|他说他在这里。要是他真在这里就好了！|先转述再表达愿望，填 sein|sei 标记转述，wäre 表示与现实有距离的愿望。
Wenn ich Zeit [hätte], [würde] ich mitkommen.|如果我有时间，就会一起去。|用 haben 和 werden 的第二虚拟式|hätte 提出假设，würde 加不定式给出假设的结果。
Das [muss] ein Irrtum sein.|这一定是个误会。|用 müssen 表示高度确信|muss 表达说话人的推断，和必须做某事的义务含义不同。
Er [soll] reich sein. Er [will] alles gesehen haben.|据说他很富有。他自称目睹了一切。|用 sollen 和 wollen 区分消息来源|soll 转述他人的说法，will 标明是本人声称。
Heute regnet [es].|今天下雨。|补天气句的形式主语|天气动词 regnen 需要形式主语 es，即使时间放在句首也保留。
Hier [gibt] es einen Park.|这里有一个公园。|补全 es gibt 的倒装形式|Hier 在第一位，gibt 放第二位，es 随后。
Der [alte] Mann trägt die [schwarzen] Schuhe.|那位老人穿着那双黑鞋。|填 alt 和 schwarz|定冠词后阳性第一格加 -e，复数第四格加 -en。
Das ist ein [kleines] Kind.|这是一个小孩。|填 klein 的正确形式|ein 没有标出中性，形容词用 -es 补足。
Ich trinke [kalten] Kaffee.|我喝冷咖啡。|填 kalt 的正确形式|零冠词下阳性第四格形容词用强变化 -en。
Das [frische] Brot riecht gut. [Frisches] Brot schmeckt gut.|这块新鲜面包很香。新鲜面包好吃。|两处都填 frisch，注意句首|有 das 时词尾为 -e，零冠词中性第一格用 -es。
Heute spiele ich [besser], morgen vielleicht am [besten].|今天我踢得更好，明天也许踢得最好。|填 gut 的比较级和最高级|gut 的比较形式不规则，依次是 gut、besser、am besten。
Er ist so groß [wie] ich, aber älter [als] ich.|他和我一样高，但比我大。|分别填 wie 或 als|同级用 so … wie，比较级用 als。
Diese Lösung ist [einzigartig].|这个方案独一无二。|填 einzigartig 的原级|这里强调独一无二，按字面意义使用原级即可。
Ich fahre [morgen] [wegen des Streiks] [mit dem Rad] [zur Arbeit].|我明天因为罢工骑车上班。|按常见顺序排列 zur Arbeit、mit dem Rad、morgen、wegen des Streiks|时间、原因、方式、地点是中性语境的常见顺序，可随表达重点调整。
Das [lachende] Kind winkt.|那个正在笑的孩子挥着手。|用 lachen 的第一分词作定语|lachen 加 d 表示主动进行，再加弱变化词尾 -e。
Die [geschlossene] Tür ist rot.|那扇关着的门是红色的。|用 schließen 的第二分词作定语|geschlossen 表示关闭后的状态，die 后加 -e。
Ich sehe einen [wartenden] Mann.|我看到一名正在等候的男子。|用 warten 的第一分词作定语|wartend 修饰阳性第四格名词，einen 后加 -en。
Das [Lesen] macht Spaß. Ich lerne etwas [Neues].|阅读很有趣。我学到一些新东西。|把 lesen 和 neu 名词化|名词化的动词和形容词要大写，etwas 后的形容词在此加 -es。
Anna sagt[:] „Ich komme.“|安娜说：“我来。”|输入一个德文半角标点|引述语在完整直接引语之前时，用冒号引出原话。
Der Zug fällt aus. [Darüber] ärgert sich Mia.|列车取消了。米娅为此生气。|用 da 复合词回指整件事|sich über etwas ärgern 搭配 über，回指事件时用 darüber。
Schau [mal], da ist ein Fuchs!|快看，那儿有只狐狸！|用 m 开头的语气词缓和命令|mal 在口语中让请求显得轻松自然。
Ich [hab] heute keine Zeit.|我今天没空。|把 habe 写成省略词尾 e 的口语形式，不加撇号|熟人交谈时常说 ich hab，正式书面语通常保留 ich habe。
`.trim().split('\n').map((line, index) => {
  const [sentence, zh, instruction, explanation] = line.split('|');
  const tokens = sentence.split(/\[([^\]]+)\]/g);
  const parts = tokens.filter((_, i) => i % 2 === 0);
  const answers = tokens.filter((_, i) => i % 2 === 1);
  const number = index + 1;
  return {number, caseSensitive: number === 3 || number === 196, id:'outline-' + number, de:tokens.join(''), parts, answers, zh, instruction, explanation};
});

const GRAMMAR_HINTS = [
  "先找句子的主语。单数第一格的定冠词分别是 der、die、das。记名词时把冠词一起读出来。",
  "先看数量，再回忆复数词尾。留意 a、o、u 是否变音，也有单复数同形的名词。",
  "先问“动作直接影响谁或什么”。阳性单数第四格常带 -en。否定时先找要否定的部分。",
  "问“给谁、帮谁”时留意第三格。先找出两个宾语各自的作用，再决定冠词。",
  "先找到所有者，再看是正式的所属结构还是 von 短语。弱变化名词还要检查名词词尾。",
  "写数字时注意个位与十位的顺序。日期先找介词，钟点先看是否用了 halb。",
  "动词词尾跟主语走。先找 ich、du 或其他主语，再看动词是否需要变音。",
  "先判断前缀是否可分，再看句子需要变位动词、带 zu 的不定式，还是完整动词。",
  "先确定在对一个人、几个人还是用尊称说话。只有尊称命令式需要保留 Sie。",
  "每个动词有自己的搭配。先找动词，再问它需要什么格或哪个介词。",
  "先分清能力、许可和义务。主句中通常把情态动词变位，主要动词放在句末。",
  "第二分词先看前缀，再看强弱变化。选助动词时留意是否发生位置或状态变化。",
  "看哪个动作先发生。如果叙述的时间已经是过去，更早的动作常用过去完成时。",
  "先区分计划、将来已完成的事和推测。注意句尾是一种还是两种动词形式。",
  "找出动作是否回到主语身上。如果句中已有身体部位作第四格宾语，留意第三格反身代词。",
  "先判断介词是否固定支配某个格。双向介词要分清动作发生的地点和动作指向的目标。",
  "先还原原来的介词搭配，再看对象是人还是事物。介词以元音开头时留意连接音 r。",
  "先圈出从句的引导词，把从句中的变位动词留在末尾。",
  "先判断两件事是时间、原因、目的还是让步关系，再看两个动作的主语是否相同。",
  "先行词决定关系代词的性和数。把关系从句单独还原成句子，就能看出代词的格。",
  "找出“谁的”，看所有者的性和数。后面的形容词还要根据它修饰的名词决定词尾。",
  "先看连接词是否占据主句第一位，再安排变位动词。否定时先想清楚要纠正哪个信息。",
  "是动作正在发生，还是动作完成后留下的状态？有情态动词时再检查句末的动词组合。",
  "先分清是在转述别人的话，还是提出与现实有距离的假设、愿望或请求。",
  "判断说话人是在推测、转述还是引用当事人的自述。天气句还要检查形式主语。",
  "先看冠词是否已表达性、数、格，再决定形容词的词尾。比较时分清相同和不同。",
  "动作由名词主动发出还是由名词承受？分词作定语要变词尾，名词化要大写。",
  "先确定说话场合，再看前一句里是否有可以回指的信息。书面语还要检查标点。"
];

window.GRAMMAR_UNITS = [
  [1,"名词的性与定冠词第一格",1,6],
  [2,"名词的数与不定冠词",7,14],
  [3,"第四格与否定体系",15,22],
  [4,"第三格与双宾语结构",23,30],
  [5,"第二格体系与特殊名词变格",31,38],
  [6,"数字、时间与日期语法",39,42],
  [7,"动词现在时完整变位",43,50],
  [8,"可分 / 不可分动词前缀体系",51,56],
  [9,"三制式命令式体系",57,62],
  [10,"动词配价、格支配与不定式基础",63,70],
  [11,"情态动词完整体系",71,78],
  [12,"现在完成时完整体系",79,84],
  [13,"过去时 & 过去完成时",85,90],
  [14,"双将来时体系",91,94],
  [15,"反身动词与反身代词全体系",95,100],
  [16,"介词 —— 按语义系统分类",101,112],
  [17,"代副词与介词搭配闭环",113,120],
  [18,"从句底层核心机制",121,126],
  [19,"全品类状语从句体系",127,138],
  [20,"基础关系从句体系",139,148],
  [21,"第二格高阶关系从句",149,156],
  [22,"并列复合句与语序深化",157,162],
  [23,"被动态完整体系 + 替代结构",163,172],
  [24,"双虚拟式体系",173,180],
  [25,"情态主观用法与 es 无人称体系",181,184],
  [26,"形容词变格与副词规则",185,192],
  [27,"分词结构与名词化",193,196],
  [28,"语篇语法与综合应用",197,200]
].map(([lesson,title,start,end]) => {
  const stage = [4,6,11,17,22,25,27,28].findIndex(limit => lesson <= limit) + 1;
  const items = GRAMMAR_ITEMS.slice(start - 1, end);
  const level = ['A1','A2','A2','B1','B1','B2','B2','C1'][stage-1];
  return {id:'lektion-' + lesson, title, lesson, stage, start, end, level, items, hint:GRAMMAR_HINTS[lesson-1]};
});
