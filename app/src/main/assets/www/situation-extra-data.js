(() => {
  const scenes = [
    {
      id: 'first-meeting', level: 'A1', icon: '◎',
      title: '第一次见面', subtitle: '说姓名和来自哪里',
      description: '在德语课上认识新同学，介绍自己并问对方来自哪里。',
      wordIds: ['hallo', 'kommen', 'wohnen', 'lernen', 'sprechen'],
      dialogue: [
        ['莉娜', 'Hallo! Ich heiße Lena. Wie heißt du?', '你好！我叫莉娜。你叫什么名字？'],
        ['林', 'Ich heiße Lin. Ich komme aus China.', '我叫林。我来自中国。'],
        ['莉娜', 'Wohnst du jetzt in Bonn?', '你现在住在波恩吗？'],
        ['林', 'Ja, ich wohne in Bonn. Ich lerne hier Deutsch.', '对，我住在波恩。我在这里学德语。']
      ],
      questions: [
        ['林来自哪里？', ['Deutschland', 'China', 'Österreich'], 1, '林说「Ich komme aus China」。aus 在这里引出来自的地方。'],
        ['林现在住在哪里？', ['In Berlin', 'In Köln', 'In Bonn'], 2, '林用「Ich wohne in Bonn」说了现在的住处。']
      ],
      phrases: [
        ['Wie heißt du?', '你叫什么名字？'],
        ['Woher kommst du?', '你来自哪里？']
      ],
      response: ['轮到你了。用自己的名字和家乡自我介绍，再问对方来自哪里。', 'Ich heiße … Ich komme aus … Woher …?', 'Ich heiße Mei. Ich komme aus Guangzhou. Woher kommst du?', '我叫梅，来自广州。你来自哪里？', ['heiße', 'komme', 'woher'], '把例句里的名字和地点换成自己的。woher 问来处，wo 问所在地点。']
    },
    {
      id: 'fruit-market', level: 'A1', icon: '◇',
      title: '市场买水果', subtitle: '数量、价格和付款',
      description: '听懂摊主报的价格，试着调整购买数量。',
      wordIds: ['apfel', 'kaufen', 'brot', 'geld', 'bitte', 'bezahlen'],
      dialogue: [
        ['顾客', 'Guten Tag! Was kosten die Äpfel?', '您好！苹果多少钱？'],
        ['摊主', 'Ein Kilo kostet drei Euro.', '一公斤三欧元。'],
        ['顾客', 'Dann nehme ich ein Kilo Äpfel, bitte.', '那我买一公斤苹果，谢谢。'],
        ['摊主', 'Gern. Sie können auch mit Karte bezahlen.', '好的。您也可以刷卡。']
      ],
      questions: [
        ['苹果每公斤多少钱？', ['Drei Euro', 'Zwei Euro', 'Vier Euro'], 0, '听到「Ein Kilo kostet drei Euro」，就是一公斤三欧元。'],
        ['顾客要买多少？', ['Ein halbes Kilo', 'Zwei Kilo', 'Ein Kilo'], 2, '顾客说「Dann nehme ich ein Kilo Äpfel」，决定买一公斤。']
      ],
      phrases: [
        ['Was kosten die Äpfel?', '苹果多少钱？'],
        ['Dann nehme ich ein Kilo Äpfel, bitte.', '那我买一公斤苹果，谢谢。']
      ],
      response: ['你改主意了，想买两公斤苹果。告诉摊主，再问能不能刷卡。', 'Ich nehme … Kann ich mit … bezahlen?', 'Ich nehme zwei Kilo Äpfel, bitte. Kann ich mit Karte bezahlen?', '请给我两公斤苹果。我可以刷卡吗？', ['Äpfel', 'Karte', 'bezahlen'], '报数量时可以说「zwei Kilo Äpfel」。问付款方式可以用「mit Karte bezahlen」。']
    },
    {
      id: 'football-meetup', level: 'A1', icon: '⚽',
      title: '周末约球', subtitle: '约时间和见面地点',
      description: '朋友约你踢球，听清时间和集合地点，再提一个新时间。',
      wordIds: ['fussball', 'wann', 'wo', 'uhr', 'zeit', 'schule'],
      dialogue: [
        ['朋友', 'Spielst du am Samstag mit uns Fußball?', '你周六跟我们一起踢球吗？'],
        ['你', 'Ja, gern. Um wie viel Uhr?', '好啊。几点？'],
        ['朋友', 'Um drei Uhr. Wir treffen uns vor der Schule.', '三点。我们在学校门口碰面。'],
        ['你', 'Super. Bis Samstag!', '太好了。周六见！']
      ],
      questions: [
        ['大家几点踢球？', ['Um zwei Uhr', 'Um drei Uhr', 'Um vier Uhr'], 1, '「Um drei Uhr」是三点。'],
        ['大家在哪里集合？', ['Am Bahnhof', 'Im Park', 'Vor der Schule'], 2, '朋友说「Wir treffen uns vor der Schule」。']
      ],
      phrases: [
        ['Um wie viel Uhr?', '几点？'],
        ['Wir treffen uns vor der Schule.', '我们在学校门口碰面。']
      ],
      response: ['你三点没空。告诉朋友你四点有空，问四点行不行。', 'Um drei … Ich habe um … Zeit.', 'Um drei kann ich nicht. Ich habe um vier Uhr Zeit. Geht das?', '我三点不行。我四点有空。可以吗？', ['vier', 'Uhr', 'Zeit'], '「um vier Uhr」表示在四点。用「Geht das?」确认新时间对方是否方便。']
    },
    {
      id: 'borrow-a-pen', level: 'A1', icon: '✎',
      title: '课上向同学借东西', subtitle: '说自己缺什么',
      description: '上课没带笔，听听同学的回应，再换成借一本书。',
      wordIds: ['buch', 'tisch', 'brauchen', 'haben', 'schreiben', 'bitte'],
      dialogue: [
        ['学员', 'Entschuldigung, hast du einen Stift?', '打扰一下，你有笔吗？'],
        ['同学', 'Ja, hier ist ein Stift.', '有，这儿有一支。'],
        ['学员', 'Danke. Ich muss meinen Namen schreiben.', '谢谢。我得写一下我的名字。'],
        ['同学', 'Gern. Leg den Stift danach bitte auf den Tisch.', '没问题。用完请把笔放在桌上。']
      ],
      questions: [
        ['学员借了什么？', ['Ein Buch', 'Ein Handy', 'Einen Stift'], 2, '「Hast du einen Stift?」是在问对方有没有笔。'],
        ['用完后把笔放在哪里？', ['Auf den Tisch', 'An die Tür', 'Ins Zimmer'], 0, '同学说「auf den Tisch」，也就是放到桌上。']
      ],
      phrases: [
        ['Hast du einen Stift?', '你有笔吗？'],
        ['Ich brauche kurz ein Buch.', '我得借用一下书。']
      ],
      response: ['你忘了带德语书，问同学能不能借用一下对方的书。', 'Kann ich kurz dein … haben?', 'Kann ich kurz dein Deutschbuch haben, bitte?', '请问我能借用一下你的德语书吗？', ['Deutschbuch', 'Buch', 'kurz'], '对同学用 du。「Kann ich kurz … haben?」适合开口借用一会儿。']
    },
    {
      id: 'hotel-room-directions', level: 'A1', icon: '⌂',
      title: '酒店前台找房间', subtitle: '听懂房号、楼层和时间',
      description: '到酒店后确认房间在哪一层，以及第二天几点有早餐。',
      wordIds: ['zimmer', 'fruehstueck', 'nummer', 'uhr', 'wo', 'wann'],
      dialogue: [
        ['住客', 'Guten Abend. Ich bin Lin Chen.', '晚上好，我叫林晨。'],
        ['前台', 'Guten Abend. Ihr Zimmer ist Nummer zwölf, im ersten Stock.', '晚上好。您的房间是十二号，在二楼。'],
        ['住客', 'Danke. Wann gibt es Frühstück?', '谢谢。几点有早餐？'],
        ['前台', 'Das Frühstück gibt es ab sieben Uhr.', '早餐从七点开始供应。']
      ],
      questions: [
        ['房间号是多少？', ['Zehn', 'Zwölf', 'Zwanzig'], 1, '「Nummer zwölf」就是十二号。'],
        ['早餐什么时候开始？', ['Ab acht Uhr', 'Ab neun Uhr', 'Ab sieben Uhr'], 2, '「ab sieben Uhr」表示从七点开始。']
      ],
      phrases: [
        ['Wo ist mein Zimmer?', '我的房间在哪里？'],
        ['Wann gibt es Frühstück?', '什么时候有早餐？']
      ],
      response: ['你记住了早餐时间。再问前台，在哪里吃早餐。', 'Entschuldigung, wo gibt es …?', 'Entschuldigung, wo gibt es Frühstück?', '打扰一下，请问在哪里吃早餐？', ['Frühstück', 'wo'], '询问时间用 wann，想问地点就换成 wo。']
    },
    {
      id: 'vorkurs-classroom', level: 'A1', icon: '灯', vorkurs: 'sein-du',
      title: '教室里问物品', subtitle: '这是什么？用德语怎么说？',
      description: '老师指着灯和黑板说德语。没听清时，请老师再说一遍，再和同学确认。',
      wordIds: ['lampe', 'tafel', 'heissen', 'wiederholen', 'wissen', 'sein', 'bitte', 'wie'],
      dialogue: [
        ['学生', 'Was ist das?', '这是什么？'],
        ['老师', 'Das ist eine Lampe.', '这是一盏灯。'],
        ['学生', 'Und wie heißt das auf Deutsch?', '那这个用德语怎么说？'],
        ['老师', 'Das heißt „Tafel“.', '这个叫黑板。'],
        ['学生', 'Wie bitte? Können Sie das bitte wiederholen?', '什么？请您再说一遍，好吗？'],
        ['老师', 'Tafel.', '黑板。'],
        ['同学甲', 'Wie sagt man das auf Deutsch?', '黑板用德语怎么说？'],
        ['同学乙', 'Das weiß ich nicht.', '我不知道。'],
        ['同学甲', 'Heißt das auf Deutsch „Tafel“?', '黑板用德语是不是叫 Tafel？'],
        ['学生', 'Ja, das heißt auf Deutsch „Tafel“.', '是的，黑板用德语叫 Tafel。']
      ],
      questions: [
        ['老师最先指的是什么？', ['Eine Tafel.', 'Eine Lampe.', 'Ein Tisch.'], 1, '第一句回答是 Das ist eine Lampe. 后来才说到 Tafel。'],
        ['没听清老师说的话时，可以怎么说？', ['Das weiß ich nicht.', 'Wie heißt du?', 'Wie bitte? Können Sie das bitte wiederholen?'], 2, 'Wie bitte? 表示请对方再说一遍。面对老师可以用敬称 Sie。']
      ],
      phrases: [
        ['Wie heißt das auf Deutsch?', '这个用德语怎么说？'],
        ['Können Sie das bitte wiederholen?', '能请您重复一遍吗？'],
        ['Das weiß ich nicht.', '我不知道。']
      ],
      response: ['你指着一个新物品，先问老师它用德语怎么说，再请老师重复一遍。', 'Wie heißt …? Können Sie …?', 'Wie heißt das auf Deutsch? Können Sie das bitte wiederholen?', '这个用德语怎么说？您能重复一遍吗？', ['heißt', 'Deutsch', 'bitte', 'wiederholen'], '问物品是什么用 Was ist das?，问德语名称用 Wie heißt das auf Deutsch?。']
    },
    {
      id: 'vorkurs-surname', level: 'A1', icon: '姓', vorkurs: 'profile-b',
      title: '请叫我李先生', subtitle: '礼貌问姓名，分清姓和名',
      description: '晚上报到时，对方把你的名当成了姓。先介绍自己，再解释该怎么称呼你。',
      wordIds: ['name', 'vorname', 'familienname', 'heissen', 'entschuldigung', 'abend', 'ich'],
      dialogue: [
        ['接待员', 'Guten Abend! Wie heißen Sie?', '晚上好！您叫什么名字？'],
        ['李涛', 'Ich heiße Li Tao.', '我叫李涛。'],
        ['接待员', 'Guten Abend, Herr Tao!', '您好，涛先生！'],
        ['李涛', 'Nein, Li ist mein Familienname und Tao ist mein Vorname.', '不对，李是我的姓，涛是我的名。'],
        ['李涛', 'Ich bin nicht Herr Tao. Ich bin Herr Li.', '我不是涛先生，我是李先生。'],
        ['接待员', 'Oh, Entschuldigung!', '哦，对不起！']
      ],
      questions: [
        ['接待员接下来应该怎么称呼李涛？', ['Herr Li', 'Herr Tao', 'Frau Li'], 0, 'Herr 后面接姓。Li 是 Familienname，Tao 是 Vorname。'],
        ['正式场合怎样换一种方式询问对方的名字？', ['Wie heißt du?', 'Wie ist Ihr Name?', 'Wer ist das?'], 1, 'Wie ist Ihr Name? 和 Wie heißen Sie? 都用敬称。Ihr 表示“您的”。']
      ],
      phrases: [
        ['Wie ist Ihr Name?', '您的名字是什么？'],
        ['Mein Name ist Li Tao.', '我的名字是李涛。'],
        ['Li ist mein Familienname.', '李是我的姓。']
      ],
      response: ['接待员叫你“涛先生”。请用李涛的身份说明你的姓和名，再告诉对方怎么称呼你。', 'Li ist mein … und Tao ist mein … Ich bin Herr …', 'Li ist mein Familienname und Tao ist mein Vorname. Ich bin Herr Li.', '李是我的姓，涛是我的名。我是李先生。', ['Familienname', 'Vorname', 'Herr', 'Li'], '中文姓名按姓在前的顺序介绍也可以。补上 Familienname 和 Vorname，听者就能分清。']
    },
    {
      id: 'vorkurs-mistaken-name', level: 'A1', icon: '名', vorkurs: 'profile-c',
      title: '认错同学了', subtitle: '用 du 确认身份、纠正名字',
      description: '在教室门口找 Lukas Müller，你遇到了另一位姓 Müller 的同学。',
      wordIds: ['du', 'heissen', 'sein', 'name', 'entschuldigung'],
      dialogue: [
        ['你', 'Bist du Lukas Müller?', '你是卢卡斯·穆勒吗？'],
        ['同学', 'Nein, ich heiße Thomas Müller.', '不，我叫托马斯·穆勒。'],
        ['你', 'Oh, Entschuldigung!', '哦，对不起！'],
        ['同学', 'Kein Problem!', '没关系！']
      ],
      questions: [
        ['眼前的这位同学叫什么？', ['Lukas Müller', 'Li Tao', 'Thomas Müller'], 2, 'Nein 否定了对方的猜测。ich heiße 后面才是他的名字。'],
        ['换用 heißen 确认同学的姓名，该怎么问？', ['Heißt du Lukas Müller?', 'Heißen du Lukas Müller?', 'Wie heißen Sie?'], 0, '确认猜测时，把变位动词提到句首。heißen 的词干以 ß 结尾，du 用 heißt。']
      ],
      phrases: [
        ['Heißt du Lukas Müller?', '你叫卢卡斯·穆勒吗？'],
        ['Nein, ich bin Thomas Müller.', '不，我是托马斯·穆勒。'],
        ['Oh, Entschuldigung!', '哦，对不起！']
      ],
      response: ['你是 Thomas Müller。同学把你认成了 Lukas，请否认并说出自己的名字。', 'Nein, ich …', 'Nein, ich heiße Thomas Müller.', '不，我叫托马斯·穆勒。', ['Nein', 'heiße', 'Thomas', 'Müller'], '回答身份可以说 ich bin，介绍姓名也可以说 ich heiße。']
    },
    {
      id: 'vorkurs-introduction', level: 'A1', icon: '识', vorkurs: 'profile-a',
      title: '认识新同学杨芳', subtitle: '问“这是谁”、初次问候和道别',
      description: '早晨上课前，你向朋友打听新同学的名字，和她打个招呼。',
      wordIds: ['wer', 'sein', 'kennenlernen'],
      dialogue: [
        ['你', 'Wer ist das?', '这是谁？'],
        ['朋友', 'Das ist Yang Fang.', '这是杨芳。'],
        ['你', 'Guten Morgen, Yang Fang! Schön, dich kennenzulernen.', '早上好，杨芳！很高兴认识你。'],
        ['杨芳', 'Guten Morgen! Freut mich auch. Tschüss!', '早上好！我也很高兴认识你。再见！']
      ],
      questions: [
        ['你想知道站在那边的人是谁，应该问什么？', ['Was ist das?', 'Wer ist das?', 'Wo ist das?'], 1, 'wer 问人，was 问事物，wo 问地点。'],
        ['哪句话回应了“很高兴认识你”？', ['Freut mich auch.', 'Guten Abend!', 'Wie bitte?'], 0, 'auch 表示“也”。初次见面时可以用 Freut mich auch. 回应对方。']
      ],
      phrases: [
        ['Wer ist das?', '这是谁？'],
        ['Freut mich, dich kennenzulernen.', '很高兴认识你。'],
        ['Auf Wiedersehen!', '再见！（较正式）']
      ],
      response: ['早上第一次见到杨芳，向她问好并说你很高兴认识她。', 'Guten Morgen, …! Schön, …', 'Guten Morgen, Yang Fang! Schön, dich kennenzulernen.', '早上好，杨芳！很高兴认识你。', ['Morgen', 'Yang', 'dich', 'kennenzulernen'], '跟同学说 dich，正式场合用 Sie。kennenlernen 加 zu 时写成 kennenzulernen。']
    },
    {
      id: 'parcel-pickup', level: 'A2', icon: '▣',
      title: '取快递与代领', subtitle: '核对证件并问清取件时间',
      description: '收到取件通知后到店里取包裹，听清柜台还需要哪些信息。',
      wordIds: ['nachricht', 'ausweis', 'abholen', 'adresse', 'nachfragen'],
      dialogue: [
        ['顾客', 'Guten Tag. Ich habe eine Nachricht bekommen und möchte ein Paket abholen.', '您好。我收到了通知，想来取一个包裹。'],
        ['店员', 'Zeigen Sie mir bitte die Nachricht und Ihren Ausweis.', '请出示通知和您的身份证件。'],
        ['顾客', 'Hier, bitte. Das Paket ist für mich. Stimmt die Adresse?', '给您。包裹是我的。地址对吗？'],
        ['店员', 'Ja, die Adresse stimmt. Unterschreiben Sie bitte hier.', '对，地址没错。请在这里签字。'],
        ['顾客', 'Morgen kommt noch ein Paket. Haben Sie auch am Samstag geöffnet?', '明天还有一个包裹到。你们周六也营业吗？'],
        ['店员', 'Ja, samstags von neun bis zwölf Uhr.', '营业，周六九点到十二点。']
      ],
      questions: [
        ['除了通知，还要出示什么？', ['Eine Fahrkarte', 'Den Ausweis', 'Die Quittung'], 1, '店员说「die Nachricht und Ihren Ausweis」，要看通知和证件。'],
        ['周六最晚几点前来取？', ['Bis zwölf Uhr', 'Bis neun Uhr', 'Bis fünf Uhr'], 0, '「von neun bis zwölf Uhr」的结束时间是十二点。']
      ],
      phrases: [
        ['Ich möchte ein Paket abholen.', '我想取一个包裹。'],
        ['Haben Sie auch am Samstag geöffnet?', '你们周六也营业吗？']
      ],
      response: ['朋友今天来不了。问店员你能不能替朋友取包裹，需要出示什么。', 'Kann ich ein Paket für … abholen? Was muss ich …?', 'Kann ich ein Paket für einen Freund abholen? Was muss ich dafür mitbringen?', '我能替朋友取包裹吗？需要带什么？', ['abholen', 'mitbringen'], '「für einen Freund」说明是替朋友办理。各店要求可能不同，练习中用第二个问题确认。']
    },
    {
      id: 'library-renewal', level: 'A2', icon: '▤',
      title: '图书馆续借', subtitle: '问归还日期和续借条件',
      description: '书快到归还日期了，你想多借一周，先问清能否续借。',
      wordIds: ['buch', 'lesen', 'ausweis', 'zurueckgeben', 'woche', 'frist'],
      dialogue: [
        ['读者', 'Ich lese das Buch noch. Wann muss ich es zurückgeben?', '我还在读这本书。什么时候得还？'],
        ['馆员', 'Die Leihfrist endet am Donnerstag.', '借阅期限到周四。'],
        ['读者', 'Kann ich das Buch noch eine Woche behalten?', '我可以再借一周吗？'],
        ['馆员', 'Ja, das geht. Das Buch ist noch nicht reserviert.', '可以。这本书还没有被预约。'],
        ['读者', 'Muss ich dafür meinen Ausweis zeigen?', '续借要出示我的证件吗？'],
        ['馆员', 'Den Bibliotheksausweis, bitte. Dann verlängere ich die Frist.', '请出示借书证。我就可以帮您延长借阅期限。']
      ],
      questions: [
        ['原本要在星期几还书？', ['Am Dienstag', 'Am Freitag', 'Am Donnerstag'], 2, '「Die Leihfrist endet am Donnerstag」表示原借期在周四结束。'],
        ['馆员最后要看什么？', ['Den Bibliotheksausweis', 'Den Mietvertrag', 'Die Quittung'], 0, '馆员说「Den Bibliotheksausweis, bitte」，这里指借书证。']
      ],
      phrases: [
        ['Wann muss ich das Buch zurückgeben?', '我什么时候得还书？'],
        ['Kann ich die Leihfrist verlängern?', '我可以延长借阅期限吗？']
      ],
      response: ['这次你忘了带借书证。问可不可以在网上续借。', 'Ich habe meinen … nicht dabei. Kann ich … online verlängern?', 'Ich habe meinen Bibliotheksausweis nicht dabei. Kann ich die Leihfrist online verlängern?', '我没带借书证。我可以在网上续借吗？', ['Bibliotheksausweis', 'Leihfrist', 'verlängern'], '「etwas nicht dabeihaben」是“没随身带某物”。「die Leihfrist verlängern」就是续借。']
    },
    {
      id: 'museum-visit', level: 'A2', icon: '▥',
      title: '博物馆买票与导览', subtitle: '问场次、语种和集合点',
      description: '你想参加博物馆的讲解，听懂当天的场次和集合位置。',
      wordIds: ['fuehrung', 'teilnehmen', 'kasse', 'sprache', 'wann', 'gebuehr'],
      dialogue: [
        ['游客', 'Gibt es heute eine Führung auf Deutsch?', '今天有德语讲解吗？'],
        ['售票员', 'Ja, um elf und um fünfzehn Uhr.', '有，十一点和十五点各有一场。'],
        ['游客', 'Ich möchte an der Führung um elf Uhr teilnehmen. Kostet sie extra?', '我想参加十一点的讲解。要另外付费吗？'],
        ['售票员', 'Nein, die Führung ist im Eintrittspreis enthalten.', '不用，讲解包含在门票价格里。'],
        ['游客', 'Wo trifft sich die Gruppe?', '大家在哪里集合？'],
        ['售票员', 'Gleich neben der Kasse. Seien Sie bitte fünf Minuten früher da.', '就在售票处旁边。请提前五分钟到。']
      ],
      questions: [
        ['游客选了哪一场？', ['Um fünfzehn Uhr', 'Um elf Uhr', 'Um zwölf Uhr'], 1, '游客确认「an der Führung um elf Uhr teilnehmen」。'],
        ['大家在哪里集合？', ['Vor dem Museum', 'Im ersten Stock', 'Neben der Kasse'], 2, '「gleich neben der Kasse」是就在售票处旁边。']
      ],
      phrases: [
        ['Gibt es heute eine Führung auf Deutsch?', '今天有德语讲解吗？'],
        ['Ist die Führung im Eintrittspreis enthalten?', '讲解包含在门票价格里吗？']
      ],
      response: ['十一点你来不了。问售票员下午三点的讲解还有没有两个名额。', 'Sind bei der Führung um … noch zwei Plätze frei?', 'Sind bei der Führung um fünfzehn Uhr noch zwei Plätze frei?', '下午三点的讲解还有两个名额吗？', ['Führung', 'Plätze', 'fünfzehn'], '用「Sind noch … Plätze frei?」问还有没有空位。十五点就是下午三点。']
    },
    {
      id: 'lost-and-found', level: 'A2', icon: '⌕',
      title: '失物招领找手机', subtitle: '描述物品和遗失地点',
      description: '手机落在公交车上，试着说明外观和时间，让工作人员帮忙找。',
      wordIds: ['handy', 'bus', 'nummer', 'kaufen', 'abholen', 'ausweis'],
      dialogue: [
        ['乘客', 'Ich habe gestern mein Handy im Bus verloren.', '我昨天把手机落在公交车上了。'],
        ['工作人员', 'Welche Linie war das? Und wie sieht Ihr Handy aus?', '是哪条线路？您的手机是什么样的？'],
        ['乘客', 'Linie acht. Das Handy ist schwarz und hat eine rote Hülle.', '八路。手机是黑色的，套着红色手机壳。'],
        ['工作人员', 'Ein Handy mit roter Hülle wurde heute abgegeben.', '今天有人交来一部套着红壳的手机。'],
        ['乘客', 'Kann ich es heute noch abholen?', '我今天还能来取吗？'],
        ['工作人员', 'Ja, bis sechzehn Uhr. Bringen Sie bitte Ihren Ausweis mit.', '可以，十六点之前。请带上身份证件。']
      ],
      questions: [
        ['手机壳是什么颜色的？', ['Schwarz', 'Blau', 'Rot'], 2, '手机本身是 schwarz，手机壳是「eine rote Hülle」。'],
        ['今天几点之前能来取？', ['Bis vierzehn Uhr', 'Bis sechzehn Uhr', 'Bis achtzehn Uhr'], 1, '工作人员说「bis sechzehn Uhr」，即下午四点前。']
      ],
      phrases: [
        ['Ich habe mein Handy im Bus verloren.', '我的手机落在公交车上了。'],
        ['Kann ich es heute noch abholen?', '我今天还能来取吗？']
      ],
      response: ['换一个情况。你把钥匙落在八路公交车上，问有没有人送来。', 'Ich habe … verloren. Hat jemand … abgegeben?', 'Ich habe meinen Schlüssel im Bus der Linie acht verloren. Hat jemand einen Schlüssel abgegeben?', '我把钥匙落在八路公交车上了。有人送来钥匙吗？', ['Schlüssel', 'Linie', 'abgegeben'], '「im Bus」说明东西落在哪里。「etwas abgeben」在这里指把拾到的东西交给工作人员。']
    },
    {
      id: 'shared-laundry', level: 'A2', icon: '↻',
      title: '合租公寓用洗衣机', subtitle: '确认使用时间和操作方法',
      description: '室友在用公用洗衣机，问什么时候能轮到你。',
      wordIds: ['waschmaschine', 'woche', 'uhr', 'einschalten', 'ausschalten', 'erklaeren'],
      dialogue: [
        ['新室友', 'Ist die Waschmaschine heute Abend frei?', '今天晚上洗衣机有空吗？'],
        ['室友', 'Ab acht Uhr. Vorher wasche ich noch meine Sachen.', '八点之后有空。之前我还要洗衣服。'],
        ['新室友', 'Kannst du mir kurz erklären, wie ich sie einschalte?', '你能简单告诉我怎么启动它吗？'],
        ['室友', 'Wähl zuerst das Programm. Drück dann auf Start.', '先选程序，再按启动。'],
        ['新室友', 'Kann ich auch am Sonntag waschen?', '我周日也可以洗吗？'],
        ['室友', 'Ja, klar. Sag mir einfach vorher Bescheid.', '当然可以。提前跟我说一声就行。']
      ],
      questions: [
        ['今晚什么时候能用？', ['Ab sieben Uhr', 'Ab acht Uhr', 'Erst morgen'], 1, '室友说「Ab acht Uhr」，因为八点前还在洗自己的衣服。'],
        ['按启动之前要先做什么？', ['Das Programm wählen', 'Die Maschine ausschalten', 'Dem Vermieter schreiben'], 0, '「Wähl zuerst das Programm」说明第一步是选程序。']
      ],
      phrases: [
        ['Ist die Waschmaschine heute Abend frei?', '今晚能用洗衣机吗？'],
        ['Sag mir bitte vorher Bescheid.', '请提前告诉我一声。']
      ],
      response: ['你想周日上午十点洗衣服，先告诉室友，再问对方是否也要用。', 'Ich möchte am Sonntag um … waschen. Brauchst du …?', 'Ich möchte am Sonntag um zehn Uhr waschen. Brauchst du die Waschmaschine dann auch?', '我想周日上午十点洗衣服。那时你也要用洗衣机吗？', ['Sonntag', 'Waschmaschine', 'waschen'], '「am Sonntag」给出星期，「um zehn Uhr」给出具体时间。']
    },
    {
      id: 'bike-repair', level: 'B1', icon: '⚙',
      title: '自行车送修', subtitle: '描述故障、商量费用',
      description: '骑车时发现后刹车不灵，去修车店说明问题并约定取车。',
      wordIds: ['fahrrad', 'reparatur', 'ursache', 'betrag', 'abholen', 'bestaetigen'],
      dialogue: [
        ['车主', 'Seit gestern funktioniert die Hinterradbremse nicht richtig. Können Sie sie überprüfen?', '从昨天起后刹车就不太灵。您能检查一下吗？'],
        ['技师', 'Ich sehe mir zuerst das Bremskabel an. Vielleicht lässt es sich noch einstellen.', '我先检查刹车线。也许还能调一下。'],
        ['车主', 'Was würde es kosten, wenn Sie das Kabel ersetzen müssen?', '如果必须换刹车线，要花多少钱？'],
        ['技师', 'Mit Arbeit etwa fünfunddreißig Euro. Wenn es teurer wird, rufe ich Sie vorher an.', '算上工时大约三十五欧元。如果更贵，我会先打电话给您。'],
        ['车主', 'Ich brauche das Fahrrad morgen früh. Wann kann ich es abholen?', '我明天早上要用车。什么时候能取车？'],
        ['技师', 'Heute ab siebzehn Uhr. Ich schicke Ihnen eine Nachricht, sobald es fertig ist.', '今天十七点之后。修好我就给您发消息。']
      ],
      questions: [
        ['如果需要换刹车线，预估要多少钱？', ['Fünfundzwanzig Euro', 'Fünfunddreißig Euro', 'Fünfundvierzig Euro'], 1, '在询问换线的费用后，技师答「Mit Arbeit etwa fünfunddreißig Euro」。'],
        ['技师在什么情况下会先打电话？', ['Wenn es teurer wird', 'Wenn das Rad fertig ist', 'Wenn der Laden schließt'], 0, '费用更高时会先打电话。修好则会发消息。']
      ],
      phrases: [
        ['Was würde die Reparatur ungefähr kosten?', '维修大概要花多少钱？'],
        ['Wann kann ich das Fahrrad abholen?', '我什么时候能取车？']
      ],
      response: ['你的预算是四十欧元。请技师在预计超过预算时先打电话确认。', 'Könnten Sie mich …, falls die Reparatur … kostet?', 'Könnten Sie mich vorher anrufen, falls die Reparatur mehr als vierzig Euro kostet?', '如果维修费用超过四十欧元，您能先打电话给我吗？', ['anrufen', 'Reparatur', 'vorher'], '「falls」引出条件，从句中的 kostet 在句尾。']
    },
    {
      id: 'damaged-delivery', level: 'B1', icon: '▣',
      title: '到货有损坏', subtitle: '向客服说明情况并要求换货',
      description: '收到的商品有裂痕，你要向客服说明情况并确认处理步骤。',
      wordIds: ['beschaedigt', 'kundendienst', 'beschwerde', 'erstattung', 'lieferadresse', 'umtauschen'],
      dialogue: [
        ['顾客', 'Das Paket kam gestern an. Leider ist die Lampe beschädigt.', '包裹昨天到了。可惜台灯有破损。'],
        ['客服', 'Tut mir leid. Können Sie uns ein Foto von der Lampe und die Bestellnummer schicken?', '很抱歉。您能发一张台灯的照片和订单号给我们吗？'],
        ['顾客', 'Ja. Am Fuß der Lampe ist ein Riss. Bekomme ich Ersatz oder eine Erstattung?', '可以。台灯底座上有裂痕。我能换一件还是退款？'],
        ['客服', 'Sie können wählen. Eine Ersatzlampe könnten wir am Freitag verschicken.', '您可以选择。如果换货，我们周五就可以寄出一盏新的。'],
        ['顾客', 'Dann wäre mir Ersatz lieber. Muss ich die kaputte Lampe zurückschicken?', '那我更想换货。坏台灯要寄回吗？'],
        ['客服', 'Ja. Wir schicken Ihnen dafür ein Rücksendeetikett per E-Mail.', '是的。我们会通过邮件给您寄回用的退货标签。']
      ],
      questions: [
        ['台灯哪儿坏了？', ['Am Kabel', 'Am Schalter', 'Am Fuß'], 2, '「Am Fuß der Lampe ist ein Riss」表示底座有裂痕。'],
        ['客服怎么发送退货标签？', ['Per E-Mail', 'Per Brief', 'Per SMS'], 0, '客服说会「per E-Mail」发送 Rücksendeetikett。']
      ],
      phrases: [
        ['Die Ware ist beschädigt angekommen.', '商品送到时已经有破损。'],
        ['Mir wäre eine Erstattung lieber.', '我更想退款。']
      ],
      response: ['现在你改成退款。告诉客服你的选择，并问什么时候能收到退款。', 'Ich hätte lieber … Wann kann ich mit … rechnen?', 'Ich hätte lieber eine Erstattung. Wann kann ich mit der Rückzahlung rechnen?', '我更想退款。我大概什么时候能收到退款？', ['Erstattung', 'Rückzahlung'], '「mit etwas rechnen」在这里指预计什么时候能得到某样东西。']
    },
    {
      id: 'match-debrief', level: 'B1', icon: '⚽',
      title: '和球友聊赛后感想', subtitle: '概括转折，说明原因',
      description: '球队在补时把比分扳平。和朋友聊转折，并说说哪一刻最关键。',
      wordIds: ['mannschaft', 'heimspiel', 'spielstand', 'nachspielzeit', 'unentschieden', 'fussball'],
      dialogue: [
        ['米拉', 'Hast du unser Heimspiel gesehen? Zur Pause lagen wir null zu eins zurück.', '你看我们这场主场比赛了吗？半场时我们零比一落后。'],
        ['托比', 'Ja. Nach der Pause hat die Mannschaft viel höher verteidigt.', '看了。下半场球队的防线提得更靠前了。'],
        ['米拉', 'Dadurch hatten wir mehr vom Spiel, aber der Ausgleich fiel erst in der Nachspielzeit.', '这样我们更多掌握了场上主动，但直到补时才扳平。'],
        ['托比', 'Für mich war die Rettung auf der Linie entscheidend. Ohne sie hätte es null zu zwei gestanden.', '我觉得那次门线解围最关键。否则比分本来会变成零比二。'],
        ['米拉', 'Stimmt. Ein eins zu eins ist nach diesem Spiel in Ordnung.', '没错。这场踢成这样，一比一也可以接受。'],
        ['托比', 'Ein Punkt ist besser als keiner. Was war für dich der Wendepunkt?', '拿一分总比没分好。你觉得转折点是哪一刻？']
      ],
      questions: [
        ['球队什么时候扳平？', ['Kurz vor der Pause', 'In der Nachspielzeit', 'Direkt nach der Pause'], 1, '注意「erst in der Nachspielzeit」，意思是直到补时阶段才扳平。'],
        ['托比认为哪一刻最关键？', ['Der erste Eckball', 'Die Einwechslung', 'Die Rettung auf der Linie'], 2, '托比选的是「die Rettung auf der Linie」，那次门线解围。']
      ],
      phrases: [
        ['Zur Pause lagen wir zurück.', '半场时我们落后。'],
        ['Für mich war das der Wendepunkt.', '对我来说，那就是转折点。']
      ],
      response: ['回答托比。选一个你认为最关键的瞬间，说明为什么。', 'Für mich war … entscheidend, weil …', 'Für mich war der Ausgleich in der Nachspielzeit entscheidend, weil die Mannschaft dadurch noch einen Punkt geholt hat.', '我觉得补时扳平最关键，因为球队因此还能拿到一分。', ['Ausgleich', 'Nachspielzeit', 'Punkt', 'Rettung'], '先用「Für mich」表明你的看法，再用 weil 解释。你也可以选门线解围。']
    },
    {
      id: 'missed-connection', level: 'B1', icon: '↗',
      title: '晚点错过末班换乘', subtitle: '比较替代路线并提出需求',
      description: '晚点后错过了换乘，听清两条替代路线，再向服务台说明你的需求。',
      wordIds: ['anschlusszug', 'verspaetung', 'verbindung', 'bahnsteig', 'fahrkarte', 'auskunft'],
      dialogue: [
        ['旅客', 'Wegen der Verspätung habe ich meinen Anschlusszug nach Ulm verpasst.', '因为晚点，我错过了去乌尔姆的接续列车。'],
        ['工作人员', 'Sie können um einundzwanzig Uhr zehn über Augsburg fahren. Sie kommen kurz vor Mitternacht an.', '您可以坐二十一点十分的车经奥格斯堡去。快到午夜时抵达。'],
        ['旅客', 'Gibt es eine Verbindung, bei der ich nicht noch einmal umsteigen muss?', '有不用再换一次车的路线吗？'],
        ['工作人员', 'Der direkte Zug fährt erst um sechs Uhr morgen früh.', '直达列车要到明天早上六点才发车。'],
        ['旅客', 'Dann nehme ich lieber die Verbindung über Augsburg. Von welchem Gleis fährt sie ab?', '那我还是选经奥格斯堡的路线吧。从哪个站台发车？'],
        ['工作人员', 'Von Gleis sieben. Die Anzeige am Bahnsteig zeigt Ihnen die Abfahrt an.', '从七号站台。站台显示屏上能看到发车信息。']
      ],
      questions: [
        ['还有哪条路线能在午夜前到乌尔姆？', ['Über Augsburg', 'Über Berlin', 'Mit dem direkten Zug am Morgen'], 0, '二十一点十分可经 Augsburg 换乘，快到午夜时抵达。'],
        ['直达列车什么时候发车？', ['Heute um einundzwanzig Uhr', 'Morgen um acht Uhr', 'Morgen um sechs Uhr'], 2, '「erst um sechs Uhr morgen früh」表示要等到明早六点。']
      ],
      phrases: [
        ['Ich habe meinen Anschlusszug verpasst.', '我错过了接续列车。'],
        ['Gibt es eine Verbindung ohne weiteren Umstieg?', '有不用再换乘的路线吗？']
      ],
      response: ['你想改坐明早直达车。告诉工作人员你的选择，再问现在这张票是否还有效。', 'Ich würde lieber … nehmen. Gilt meine … auch dafür?', 'Ich würde lieber den direkten Zug morgen früh nehmen. Gilt meine Fahrkarte auch dafür?', '我更想坐明天早上的直达列车。我这张车票坐那趟也有效吗？', ['Fahrkarte', 'direkten', 'gilt'], '「lieber」表达偏好。「dafür」在此指代刚才提到的直达列车。']
    },
    {
      id: 'shift-swap', level: 'B1', icon: '◷',
      title: '和同事商量换班', subtitle: '说明冲突，提出可行的交换',
      description: '你周四上午有约，想跟同事换班并把新的安排确认下来。',
      wordIds: ['arbeitszeit', 'termin', 'vereinbaren', 'abteilung', 'bestaetigen', 'puenktlich'],
      dialogue: [
        ['同事甲', 'Ich habe am Donnerstagvormittag einen Termin. Könntest du meine Frühschicht übernehmen?', '周四上午我有个预约。你能替我上早班吗？'],
        ['同事乙', 'Das geht, wenn du dafür meine Spätschicht am Freitag übernimmst.', '可以，条件是你替我上周五的晚班。'],
        ['同事甲', 'Einverstanden. Ich muss am Freitag aber spätestens um achtzehn Uhr anfangen.', '同意。但我周五最晚得在十八点开始上班。'],
        ['同事乙', 'Die Schicht beginnt schon um fünfzehn Uhr. Das passt also.', '班次十五点就开始，所以没问题。'],
        ['同事甲', 'Sollen wir der Abteilungsleitung kurz Bescheid geben?', '我们要跟部门负责人说一声吗？'],
        ['同事乙', 'Ja, schick ihr bitte eine Nachricht. Dann ist der Tausch auch im Dienstplan eingetragen.', '要，请给她发消息。这样换班也会登记到排班表里。']
      ],
      questions: [
        ['为什么要换周四的班？', ['Wegen eines Termins', 'Wegen einer Fortbildung', 'Wegen einer Reise'], 0, '同事甲先说「Ich habe am Donnerstagvormittag einen Termin」。'],
        ['周五的班几点开始？', ['Um zwölf Uhr', 'Um fünfzehn Uhr', 'Um achtzehn Uhr'], 1, '实际班次十五点开始。十八点是同事甲说的最晚可上班时间。']
      ],
      phrases: [
        ['Könntest du meine Frühschicht übernehmen?', '你可以替我上早班吗？'],
        ['Ich übernehme dafür deine Spätschicht.', '作为交换，我替你上晚班。']
      ],
      response: ['给部门负责人发一句话，说明谁上周四早班、谁上周五晚班，再请她确认。', 'Meine Kollegin übernimmt …, und ich … Könnten Sie … bestätigen?', 'Meine Kollegin übernimmt am Donnerstag die Frühschicht, und ich arbeite am Freitag in der Spätschicht. Könnten Sie den Tausch bestätigen?', '我的同事周四上早班，我周五上晚班。您能确认一下这次换班吗？', ['Frühschicht', 'Spätschicht', 'bestätigen'], '用「am Donnerstag」和「am Freitag」把两个班次说明白，对负责人用 Sie。']
    },
    {
      id: 'video-referee-debate', level: 'B2', icon: '⚽',
      title: '讨论视频助理裁判', subtitle: '承认好处，同时提出改进',
      description: '听两位球迷讨论视频回看，解释你支持什么，还希望改进什么。',
      wordIds: ['standpunkt', 'nachvollziehbar', 'einwand', 'torverhaeltnis', 'nachspielzeit', 'massnahme'],
      dialogue: [
        ['雅娜', 'Beim gestrigen Spiel hat der Videoassistent einen klaren Fehler korrigiert. Das finde ich fair.', '昨天比赛里，视频助理裁判纠正了一个明显错误。我觉得这很公平。'],
        ['塞姆', 'Das sehe ich auch so. Im Stadion wusste aber minutenlang niemand, warum das Tor überprüft wurde.', '这点我也同意。但在现场，好几分钟都没人知道为什么要回看那个进球。'],
        ['雅娜', 'Der Einwand ist nachvollziehbar. Vielleicht könnte man den Grund auf der Anzeigetafel nennen.', '这个顾虑可以理解。也许可以在记分屏上注明原因。'],
        ['塞姆', 'Genau. Eine kurze Erklärung würde mir reichen. Die Bilder selbst muss ich gar nicht sehen.', '对。一句简短说明我就满足了。我其实不一定要看回放画面。'],
        ['雅娜', 'Ich würde außerdem nur bei klaren Fehlern eingreifen, damit das Spiel nicht ständig unterbrochen wird.', '我还会把介入限制在明显错判时，这样比赛就不会老是中断。'],
        ['塞姆', 'Damit könnte ich leben. Entscheidend ist für mich, dass die Entscheidung verständlich bleibt.', '我能接受这个做法。对我来说，关键是判罚要让人听得明白。']
      ],
      questions: [
        ['塞姆主要抱怨什么？', ['Das Ergebnis war ihm egal.', 'Die Prüfung wurde im Stadion nicht erklärt.', 'Der Schiedsrichter hat gar nichts überprüft.'], 1, '塞姆认同纠正错判。他抱怨现场观众不知道回看的原因。'],
        ['雅娜建议把介入限制在什么情况下？', ['Bei klaren Fehlern', 'Bei jedem Tor', 'Nur in der Nachspielzeit'], 0, '她说「nur bei klaren Fehlern eingreifen」，只在明显错判时介入。']
      ],
      phrases: [
        ['Der Einwand ist nachvollziehbar.', '这个顾虑可以理解。'],
        ['Damit könnte ich leben.', '我能接受这个做法。']
      ],
      response: ['给出你的立场。承认视频回看的一个好处，再说你希望现场怎样解释。', 'Zwar kann …, aber …', 'Zwar kann der Videoassistent klare Fehler korrigieren, aber das Stadionpublikum sollte erfahren, warum eine Entscheidung überprüft wird.', '视频助理裁判虽然能纠正明显错误，但现场观众应该知道为什么要复核一项判罚。', ['Videoassistent', 'Stadionpublikum', 'überprüft', 'Erklärung'], '「zwar …, aber …」先承认对方的理由，再补充自己的看法。']
    },
    {
      id: 'hybrid-work', level: 'B2', icon: '⇄',
      title: '协商混合办公', subtitle: '比较两个方案，提出试行条件',
      description: '团队在商量每周到岗天数。听懂同事的不同顾虑，提一个可试行的安排。',
      wordIds: ['arbeitszeit', 'arbeitsbelastung', 'vereinbarkeit', 'vorschlag', 'kompromiss', 'rueckmeldung'],
      dialogue: [
        ['负责人', 'Ich schlage zwei feste Bürotage pro Woche vor. So können wir neue Mitarbeitende besser einarbeiten.', '我建议每周固定两天到办公室。这样我们能更好地带新人。'],
        ['同事', 'Das leuchtet mir ein. Bei einem langen Arbeitsweg sind zwei feste Tage aber schwer mit dem Familienalltag zu vereinbaren.', '我理解。不过通勤很长的话，固定两天到岗很难和家庭生活协调。'],
        ['负责人', 'Wäre ein gemeinsamer Tag plus ein frei wählbarer zweiter Tag für Sie praktikabler?', '大家固定一天，另一天自选，这对您会更可行吗？'],
        ['同事', 'Ja, sofern wir den zweiten Tag nicht in jeder Woche neu abstimmen müssen.', '会，只要第二天不用每周重新协商。'],
        ['负责人', 'Dann testen wir das sechs Wochen. Danach holen wir vom ganzen Team Rückmeldungen ein.', '那我们试行六周。然后收集整个团队的反馈。'],
        ['同事', 'Einverstanden. Wir sollten auch prüfen, ob die Einarbeitung tatsächlich besser klappt.', '同意。我们也应该看看新人上手是否真的更顺了。']
      ],
      questions: [
        ['负责人最初提议固定到岗的目的是什么？', ['Strom sparen', 'Mehr Kunden gewinnen', 'Neue Mitarbeitende besser einarbeiten'], 2, '她说「So können wir neue Mitarbeitende besser einarbeiten」，重点是帮助新人上手。'],
        ['试行多久后收集反馈？', ['Nach zwei Wochen', 'Nach sechs Wochen', 'Nach einem Jahr'], 1, '「Dann testen wir das sechs Wochen」给了明确的试行时长。']
      ],
      phrases: [
        ['Das leuchtet mir ein.', '这个道理我明白。'],
        ['Nach der Testphase holen wir Rückmeldungen ein.', '试行结束后，我们收集反馈。']
      ],
      response: ['提一个折中方案：大家周二到岗，另一天自选。说明六周后准备评估什么。', 'Als Kompromiss würde ich … vorschlagen. Nach sechs Wochen …', 'Als Kompromiss würde ich einen festen Dienstag und einen zweiten, frei wählbaren Bürotag vorschlagen. Nach sechs Wochen sollten wir prüfen, ob die Einarbeitung dadurch besser klappt.', '我建议折中为固定周二到岗，另选一天办公。六周后应该看看新人是否因此上手更顺利。', ['Kompromiss', 'Einarbeitung', 'vorschlagen', 'Bürotag'], '先说两个到岗日如何安排，再用「prüfen, ob …」说明想评估的问题。']
    },
    {
      id: 'repair-or-replace', level: 'B2', icon: '⚙',
      title: '家电修理还是更换', subtitle: '比较长期成本和资源消耗',
      description: '社区修理站在比较维修和换新，你需要根据条件给出建议。',
      wordIds: ['reparatur', 'stromverbrauch', 'ressourcenverbrauch', 'energieeffizienz', 'rohstoff', 'waschmaschine'],
      dialogue: [
        ['志愿者', 'Die Waschmaschine lässt sich vermutlich reparieren. Das Ersatzteil ist noch erhältlich.', '这台洗衣机大概能修。配件还买得到。'],
        ['顾客', 'Ein neues Modell verbraucht weniger Strom. Wäre ein Neukauf auf Dauer sinnvoller?', '新款更省电。从长远看，换新会更合适吗？'],
        ['志愿者', 'Das hängt davon ab, wie oft Sie waschen. Bei zwei Waschgängen pro Woche ist die Stromersparnis eher gering.', '这取决于您洗得多频繁。每周洗两次的话，省下的电比较少。'],
        ['顾客', 'Andererseits braucht ein neues Gerät bei der Herstellung zusätzliche Rohstoffe.', '另一方面，制造一台新机器还会额外用到原材料。'],
        ['志愿者', 'Richtig. Prüfen wir zuerst, ob das Ersatzteil mit Einbau im Budget liegt.', '对。我们先看看配件加工时费是否在预算内。'],
        ['顾客', 'Wenn der Einbau bezahlbar bleibt, würde ich das Gerät lieber weiterverwenden.', '如果维修费能负担，我更愿意继续用这台。']
      ],
      questions: [
        ['为什么新机器省下的电可能不多？', ['Das neue Gerät hat keine Sparfunktion.', 'Der Strompreis bleibt immer gleich.', 'Die Maschine läuft nur zweimal pro Woche.'], 2, '志愿者说每周只洗两次，因此实际省下的用电量比较小。'],
        ['作决定之前，志愿者建议先确认什么？', ['Die Lieferadresse', 'Die Kosten inklusive Einbau', 'Die Farbe des Geräts'], 1, '「Ersatzteil mit Einbau」包括零件和安装。']
      ],
      phrases: [
        ['Das hängt davon ab, wie oft Sie waschen.', '这取决于您洗得多频繁。'],
        ['Liegt die Reparatur im Budget?', '维修费用在预算内吗？']
      ],
      response: ['建议这个家庭先修机器。说明适用条件，并解释为何换新未必划算。', 'Solange …, würde ich …, weil …', 'Solange die Reparatur im Budget liegt, würde ich das Gerät weiterverwenden, weil die mögliche Stromersparnis bei so wenigen Waschgängen gering ist.', '只要维修费用在预算内，我就建议继续使用，因为洗得这么少，换新后省下的电也有限。', ['Reparatur', 'Stromersparnis', 'weiterverwenden', 'Budget'], '「solange」把建议限制在你提出的条件内。']
    },
    {
      id: 'permission-to-publish', level: 'B2', icon: '▧',
      title: '活动照片该不该发', subtitle: '回应顾虑并提出发布条件',
      description: '社团想把活动照片发到公开账号。听懂几方意见，再给出一个可执行的办法。',
      wordIds: ['datenschutz', 'veroeffentlichen', 'vorschlag', 'einwand', 'beruecksichtigen', 'sachlich'],
      dialogue: [
        ['组织者', 'Wir würden gern Fotos vom Sommerfest auf unserem öffentlichen Profil veröffentlichen.', '我们想把夏日聚会的照片发到公开账号上。'],
        ['成员', 'Einige Gäste sind auf den Fotos gut zu erkennen. Zwei haben mir gesagt, dass sie nicht online erscheinen möchten.', '有些来宾的脸拍得很清楚。有两个人告诉我他们不想出现在网上。'],
        ['组织者', 'Dann könnten wir Fotos wählen, auf denen man vor allem den Raum und die Dekoration sieht.', '那我们可以选主要拍场地和装饰的照片。'],
        ['成员', 'Das wäre besser. Bei einem Gruppenfoto würde ich die abgebildeten Personen trotzdem vorher fragen.', '这样更好。要发合照的话，我还是会先问照片上的人。'],
        ['组织者', 'In Ordnung. Ich stelle eine kleine Auswahl zusammen und zeige sie euch, bevor etwas online geht.', '好。我先选几张，发布前给你们看。'],
        ['成员', 'Dann können wir auch prüfen, ob auf den Bildern Namensschilder lesbar sind.', '这样我们也能看看照片上的姓名牌是否读得出来。']
      ],
      questions: [
        ['为什么成员对发布照片有顾虑？', ['Manche Gäste möchten nicht online erscheinen.', 'Die Fotos sind zu dunkel.', 'Das Fest wurde abgesagt.'], 0, '成员说有两位来宾不想在网上露脸。'],
        ['除了人物，成员还想检查什么？', ['Die Bildgröße', 'Die Uhrzeit', 'Lesbare Namensschilder'], 2, '最后一句提到要检查照片上的 Namensschilder 是否清晰可读。']
      ],
      phrases: [
        ['Ich würde die Betroffenen vorher fragen.', '我会事先问相关人员。'],
        ['Bevor etwas online geht, prüfen wir die Auswahl.', '发到网上前，我们检查一下选出的照片。']
      ],
      response: ['你负责社团账号。说说你会选什么照片，如果要发合照会先做什么。', 'Ich würde zunächst … Bei einem Gruppenfoto …', 'Ich würde zunächst Bilder ohne erkennbare Personen auswählen. Bei einem Gruppenfoto würde ich die abgebildeten Personen vor der Veröffentlichung fragen.', '我会先选照片里认不出人的图片。如果是合照，我会在发布前询问照片上的人。', ['Gruppenfoto', 'Veröffentlichung', 'auswählen', 'fragen'], '用「zunächst」说第一步，用「bei einem Gruppenfoto」引出另一种情况。']
    },
    {
      id: 'public-space-uses', level: 'B2', icon: '▦',
      title: '社区广场怎么用', subtitle: '回应反对意见，提出试行方案',
      description: '社区要改造广场。听居民和商户的看法，提出兼顾两边的方案。',
      wordIds: ['standpunkt', 'konflikt', 'kompromiss', 'bedingung', 'massnahme', 'rueckmeldung'],
      dialogue: [
        ['商户', 'Ein Wochenmarkt würde mehr Menschen auf den Platz bringen. Davon hätten auch die umliegenden Geschäfte etwas.', '每周开集市能吸引更多人来广场，周边商铺也能受益。'],
        ['居民', 'Ich bin für einen Markt, aber samstags möchte ich morgens nicht vom Aufbau geweckt werden.', '我支持办集市，但不想周六大早就被搭摊的声音吵醒。'],
        ['城建人员', 'Könnten wir den Aufbau erst ab neun Uhr erlauben und die Stände auf eine Seite des Platzes beschränken?', '能否只允许九点后搭摊，并把摊位限制在广场一侧？'],
        ['商户', 'Ab neun Uhr wäre machbar, solange die Zufahrt für Lieferungen frei bleibt.', '九点可以，只要运货车辆能进来。'],
        ['居民', 'Damit wäre ich einverstanden. Wichtig ist mir auch, dass der Platz danach sauber hinterlassen wird.', '这样我能接受。我也希望散场后把广场收拾干净。'],
        ['城建人员', 'Dann testen wir den Markt an drei Samstagen und werten die Rückmeldungen danach aus.', '那我们在三个周六试行，之后汇总反馈。']
      ],
      questions: [
        ['居民最初担心什么？', ['Der Aufbau ist morgens zu laut.', 'Die Preise steigen.', 'Die Haltestelle wird verlegt.'], 0, '居民说不想一大早被搭摊吵醒。'],
        ['商户能接受九点开始的条件是什么？', ['Der Markt findet sonntags statt.', 'Die Zufahrt für Lieferungen bleibt frei.', 'Es gibt keine anderen Geschäfte.'], 1, '「solange die Zufahrt für Lieferungen frei bleibt」是商户给出的条件。']
      ],
      phrases: [
        ['Unter dieser Bedingung wäre ich einverstanden.', '在这个条件下，我同意。'],
        ['Wir werten danach die Rückmeldungen aus.', '之后我们会汇总分析反馈。']
      ],
      response: ['你来总结折中方案。说明几点能开始搭摊，再提一条散场后的要求。', 'Als Kompromiss schlage ich vor, … Danach …', 'Als Kompromiss schlage ich vor, den Aufbau erst ab neun Uhr zu erlauben. Nach dem Markt sollen die Händler ihre Bereiche sauber hinterlassen.', '我建议折中为九点之后才允许搭摊。集市结束后，商户应把各自的区域收拾干净。', ['Kompromiss', 'Aufbau', 'neun', 'sauber'], '用「erst ab」强调最早开始时间。分两句说，可以让安排更清楚。']
    },
    {
      id: 'budget-hearing', level: 'C1', icon: '≋',
      title: '预算不足时怎么取舍', subtitle: '权衡受益范围和长期影响',
      description: '图书馆只能为一项服务追加预算。听懂两方的优先事项，再说明你的取舍标准。',
      wordIds: ['abwaegen', 'zielkonflikt', 'entscheidungsgrundlage', 'chancengleichheit', 'handlungsspielraum', 'hinreichend'],
      dialogue: [
        ['馆长', 'Der Zuschuss reicht entweder für längere Öffnungszeiten oder für einen zusätzlichen mobilen Bücherbus. Beides lässt der Haushalt derzeit nicht zu.', '补助金只够延长开放时间，或增设一辆流动图书车。目前的预算无法两项都做。'],
        ['委员', 'Mit längeren Öffnungszeiten würden wir vor allem Berufstätige erreichen. Der Bücherbus käme hingegen Stadtteilen ohne Bibliothek zugute.', '延长开放主要能方便上班族。图书车则能惠及没有图书馆的街区。'],
        ['馆长', 'Bisher erfassen wir nur die Besuche vor Ort. Ausgerechnet über die Menschen, die nicht zu uns kommen können, wissen wir am wenigsten.', '目前我们只统计到馆人数。偏偏那些没法来馆的人，我们了解得最少。'],
        ['委员', 'Dann taugen die Besuchszahlen allein kaum als Entscheidungsgrundlage. Ich würde gezielt in den betroffenen Stadtteilen nachfragen.', '那仅凭到馆人数很难作决策依据。我建议到相关街区有针对性地了解需求。'],
        ['馆长', 'Ein befristeter Test in zwei Stadtteilen würde uns außerdem zeigen, wie regelmäßig das Angebot genutzt wird.', '先在两个街区试行一段时间，还能看出居民多频繁地使用这项服务。'],
        ['委员', 'Einverstanden. Wir sollten vorab klären, ab welcher Nutzung sich eine dauerhafte Finanzierung rechtfertigen lässt.', '同意。我们应该提前明确，使用量达到什么程度才值得长期投入。']
      ],
      questions: [
        ['为什么只看现有到馆人数会有偏差？', ['Die Zahlen enthalten doppelte Einträge.', 'Die Angaben sind nur zwei Wochen alt.', 'Menschen ohne Zugang zur Bibliothek bleiben unberücksichtigt.'], 2, '现有数字只反映实际到馆的人，没涵盖那些无法到馆的人。'],
        ['委员希望试行前先谈清楚什么？', ['Nach welchen Kriterien eine dauerhafte Finanzierung beschlossen wird', 'Welcher Bus den meisten Platz hat', 'Wie hoch die Eintrittskarten kosten'], 0, '最后一句问使用量要达到什么水平，长期投入才有理由。']
      ],
      phrases: [
        ['Die Zahlen allein taugen kaum als Entscheidungsgrundlage.', '仅凭这些数字很难作决策依据。'],
        ['Wir sollten die Mittel zunächst befristet einsetzen.', '我们应该先在限定时间内投入这笔资金。']
      ],
      response: ['建议先试行图书车。说明它能方便谁，并给一个决定是否长期投入的评估标准。', 'Ich würde … zunächst …, weil … Für eine Fortsetzung wäre entscheidend, ob …', 'Ich würde den Bücherbus zunächst befristet einsetzen, weil er Menschen ohne Bibliothek im eigenen Stadtteil erreicht. Für eine dauerhafte Finanzierung wäre entscheidend, ob diese Menschen das Angebot regelmäßig nutzen.', '我建议先限期试行图书车，因为它能服务自己街区没有图书馆的人。能否长期投入，关键看这些人是否经常使用。', ['Bücherbus', 'befristet', 'Finanzierung', 'regelmäßig'], '把“谁能受益”和“怎样判断是否有效”各说一句，建议就更清楚。']
    },
    {
      id: 'disclosing-conflict', level: 'C1', icon: '◇',
      title: '公开说明利益冲突', subtitle: '主动披露关系，并说明回避安排',
      description: '评审前有人发现与候选机构有关系。听懂方案，再模拟向委员会说明。',
      wordIds: ['interessenkonflikt', 'entscheidungsverfahren', 'rechenschaftspflicht', 'abwaegen', 'sachlich', 'verantwortung'],
      dialogue: [
        ['评审', 'Bevor wir über die Anträge beraten, möchte ich etwas offenlegen. Ich habe bis vor einem Jahr für einen der Bewerber gearbeitet.', '在讨论申请前，我想披露一件事。我直到一年前还在其中一家申请机构工作。'],
        ['主任', 'Danke für den Hinweis. Gibt es noch laufende vertragliche Beziehungen zu dieser Organisation?', '谢谢说明。您和该机构还有未结束的合同关系吗？'],
        ['评审', 'Nein. Trotzdem könnte der Eindruck entstehen, dass ich ihre Bewerbung bevorzuge.', '没有。即便如此，别人还是可能觉得我会偏袒这份申请。'],
        ['主任', 'Dann halten wir die frühere Tätigkeit im Protokoll fest. Bei der Bewertung dieses Antrags sollten Sie weder mitberaten noch abstimmen.', '那就把您以前的任职情况记入会议纪要。评估这一申请时，您应回避讨论和表决。'],
        ['评审', 'Damit bin ich einverstanden. An den übrigen Beratungen kann ich aber teilnehmen?', '我同意。我还能参加其他申请的讨论吗？'],
        ['主任', 'Ja, sofern dort kein vergleichbarer Interessenkonflikt besteht.', '可以，只要其他申请没有类似的利益冲突。']
      ],
      questions: [
        ['评审想主动说明什么？', ['Er hat früher für einen Bewerber gearbeitet.', 'Er erhält noch Geld von allen Bewerbern.', 'Er kennt die Kriterien der Bewertung nicht.'], 0, '评审披露的是过去的雇佣关系。他说明目前没有进行中的合同。'],
        ['主任提出怎样处理相关的这一份申请？', ['Er liest den Antrag und stimmt nur schriftlich ab.', 'Er berät mit, nimmt aber nicht an der Abstimmung teil.', 'Er beteiligt sich weder an der Beratung noch an der Abstimmung.'], 2, '「weder mitberaten noch abstimmen」同时涵盖讨论和表决。']
      ],
      phrases: [
        ['Ich möchte einen möglichen Interessenkonflikt offenlegen.', '我想披露一个可能的利益冲突。'],
        ['Das halten wir im Protokoll fest.', '我们把这件事记入会议纪要。']
      ],
      response: ['你与一家申请机构去年有合作。用两句话说明情况，并明确你会回避该案的讨论与表决。', 'Ich möchte offenlegen, dass … Deshalb werde ich mich weder … noch … beteiligen.', 'Ich möchte offenlegen, dass ich im vergangenen Jahr mit einem der Bewerber zusammengearbeitet habe. Deshalb werde ich mich bei diesem Antrag weder an der Beratung noch an der Abstimmung beteiligen.', '我想披露，我去年与其中一家申请机构合作过。因此对这份申请，我会回避讨论和表决。', ['offenlegen', 'Beratung', 'Abstimmung', 'beteiligen'], '「weder … noch …」用于并列两件都要回避的事。']
    },
    {
      id: 'appeal-automated-decision', level: 'C1', icon: '⇄',
      title: '申请被自动拒绝后申诉', subtitle: '要求解释依据，并请求人工复核',
      description: '一个系统发来拒绝通知，理由却不够具体。练习有条理地追问并申请复核。',
      wordIds: ['entscheidungsverfahren', 'begruendungspflicht', 'datengrundlage', 'voraussetzung', 'ablehnen', 'nachvollziehbar'],
      dialogue: [
        ['申请人', 'Im Bescheid steht nur, dass ich die Voraussetzungen nicht erfülle. Welche Voraussetzung ist gemeint?', '通知里只写我不符合条件。指的是哪项条件？'],
        ['客服', 'Das System hat den Nachweis über Ihre Berufserfahrung nicht erkannt. In der Datei fehlen möglicherweise maschinenlesbare Angaben.', '系统没识别出您的工作经验证明。文件里可能缺少机器能读到的内容。'],
        ['申请人', 'Der Nachweis liegt als Scan vor. Wurde geprüft, ob der Inhalt für eine Entscheidung ausreicht?', '证明是扫描件。有没有人核对过它的内容是否足以作决定？'],
        ['客服', 'Bisher wurde nur die automatische Prüfung durchgeführt. Sie können um eine manuelle Überprüfung bitten.', '目前只进行了自动审查。您可以请求人工复核。'],
        ['申请人', 'Das möchte ich. Bitte teilen Sie mir auch mit, welche Angaben für die Prüfung erforderlich sind.', '我想申请复核。也请告诉我审核需要哪些信息。'],
        ['客服', 'Ich leite Ihre Bitte weiter. Sie bekommen anschließend eine Antwort, in der die Entscheidung genauer begründet wird.', '我会转交您的请求。之后您会收到一份更具体说明决定理由的答复。']
      ],
      questions: [
        ['系统没有识别到哪种证明？', ['Den Identitätsnachweis', 'Den Nachweis über Berufserfahrung', 'Eine Bestätigung des Eingangs'], 1, '客服说「den Nachweis über Ihre Berufserfahrung nicht erkannt」。'],
        ['到目前为止做过什么审核？', ['Eine Prüfung durch zwei Mitarbeitende', 'Eine telefonische Rückfrage beim Arbeitgeber', 'Nur die automatische Prüfung'], 2, '直到这次通话之前，都只有自动审查这一步。']
      ],
      phrases: [
        ['Welche Voraussetzung ist konkret gemeint?', '具体指哪项要求？'],
        ['Ich bitte um eine manuelle Überprüfung.', '我请求人工复核。']
      ],
      response: ['写一段给客服的回应，请对方具体说明哪项条件未满足，并明确要求人工看扫描件。', 'Bitte legen Sie dar, welche … Außerdem bitte ich darum, … manuell zu prüfen.', 'Bitte legen Sie dar, welche Voraussetzung in meinem Fall als nicht erfüllt gilt. Außerdem bitte ich darum, den eingereichten Scan manuell zu prüfen.', '请说明在我这个案例中，认定我不满足的是哪项条件。另外，请人工核对我提交的扫描件。', ['Voraussetzung', 'Scan', 'manuell', 'prüfen'], '「welche Voraussetzung … gilt」具体问理由。「ich bitte darum, … zu prüfen」清楚提出复核请求。']
    },
    {
      id: 'supplier-risk-review', level: 'C1', icon: '▤',
      title: '评审供应链风险', subtitle: '处理交期、成本与备选方案',
      description: '关键零件可能晚到。听懂采购和生产的判断，给出带触发条件的备选方案。',
      wordIds: ['lieferkette', 'entscheidungsverfahren', 'voraussetzung', 'auswirkung', 'abwaegen', 'wertschoepfungskette'],
      dialogue: [
        ['采购经理', 'Unser Hauptlieferant kann den Termin für die nächste Charge nicht garantieren. Die Auskunft gilt bisher nur mündlich.', '主供应商不能保证下一批的交货时间。目前只有口头答复。'],
        ['生产主管', 'Mit dem Lagerbestand kommen wir noch knapp drei Wochen aus. Danach müssten wir die Fertigung drosseln.', '现有库存勉强还能撑三周。之后我们就得降低产量。'],
        ['采购经理', 'Ein zweiter Anbieter könnte kurzfristig liefern, verlangt aber zwölf Prozent mehr. Außerdem müssen seine Teile zuerst geprüft werden.', '第二家可以很快供货，但报价高百分之十二，零件还得先检测。'],
        ['生产主管', 'Dann sollten wir die Qualitätsprüfung schon jetzt anstoßen. Die Mehrkosten sind überschaubar, wenn wir nur eine kleine Übergangsmenge bestellen.', '那应该现在就着手做质检。如果只订少量过渡用的零件，额外成本还能控制。'],
        ['采购经理', 'Einverstanden. Falls bis Freitag keine schriftliche Zusage vorliegt, könnten wir diese Menge beim zweiten Anbieter abrufen.', '同意。如果到周五还没有书面承诺，我们就可以向第二家提取这批货。'],
        ['生产主管', 'Vorausgesetzt, die Teile erfüllen bis dahin unsere Anforderungen. Sonst müssen wir den Produktionsplan anpassen.', '前提是那批零件届时已达到我们的要求。否则就得调整生产计划。']
      ],
      questions: [
        ['如果没有补货，库存大约够用多久？', ['Knapp drei Wochen', 'Genau zwölf Tage', 'Etwa sechs Wochen'], 0, '「noch knapp drei Wochen」是还够用不到三周。'],
        ['启用第二家供应商之前，还需要满足什么？', ['Der erste Lieferant muss zustimmen.', 'Die Teile müssen die Qualitätsanforderungen erfüllen.', 'Die Produktion muss bereits eingestellt sein.'], 1, '生产主管强调「Vorausgesetzt, die Teile erfüllen … unsere Anforderungen」。']
      ],
      phrases: [
        ['Die Mehrkosten sind bei einer kleinen Menge überschaubar.', '数量少的话，额外成本还可控。'],
        ['Falls keine schriftliche Zusage vorliegt, brauchen wir eine Alternative.', '如果没有书面承诺，我们就需要备选方案。']
      ],
      response: ['给经理简短汇报。建议先做质检，再说明到什么时候、满足什么条件才向第二家下单。', 'Ich würde vorab … Falls bis …, sofern …', 'Ich würde die Teile des zweiten Anbieters vorab prüfen lassen. Falls bis Freitag keine schriftliche Zusage des Hauptlieferanten vorliegt, würde ich eine kleine Menge bestellen, sofern die Teile die Qualitätsprüfung bestanden haben.', '我会先请人检测第二家供应商的零件。如果主供应商到周五还没有书面承诺，我会下一笔小订单，前提是零件已经通过质检。', ['schriftliche', 'Zusage', 'Qualitätsprüfung', 'bestellen'], '用「falls」给出启用备选方案的条件，用「sofern」补充还必须满足的条件。']
    },
    {
      id: 'assessment-method', level: 'C1', icon: '⌕',
      title: '质疑一份满意度调查', subtitle: '区分初步发现与可推广的结论',
      description: '同事想把调查结果写进对外公告。听懂样本的局限，再换一种严谨的说法。',
      wordIds: ['stichprobe', 'stichprobenverzerrung', 'datenlage', 'datengrundlage', 'relativieren', 'schlussfolgerung'],
      dialogue: [
        ['负责人', 'Vier von fünf Befragten sind mit dem neuen Onlineangebot zufrieden. Können wir damit werben, dass die Mehrheit aller Kundinnen und Kunden zufrieden ist?', '五分之四的受访者对新的线上服务满意。我们可以据此宣传大多数客户都满意吗？'],
        ['数据分析师', 'Die Rückmeldungen stammen ausschließlich von Personen, die das Angebot bereits online nutzen. Wer keinen Zugang hat oder früh abgebrochen hat, taucht in der Stichprobe kaum auf.', '反馈全来自已经在网上使用服务的人。无法访问或很早就放弃的人几乎没有出现在样本里。'],
        ['负责人', 'Aber wir haben immerhin achthundert Antworten. Macht die große Zahl das Ergebnis nicht belastbarer?', '但我们毕竟收到了八百份回复。样本多一点不就更可靠吗？'],
        ['数据分析师', 'Sie erhöht die Genauigkeit innerhalb dieser Gruppe. Eine mögliche Stichprobenverzerrung gleicht sie jedoch nicht aus.', '它提高了对这一群体的估计精度，但无法消除可能的抽样偏差。'],
        ['负责人', 'Dann beschränken wir die Aussage auf die Befragten und holen zusätzlich Rückmeldungen am Schalter ein.', '那我们把说法限定在受访者，并再到线下柜台收集反馈。'],
        ['数据分析师', 'So lässt sich später besser einschätzen, ob sich die Erfahrungen beider Gruppen systematisch unterscheiden.', '这样之后能更好地判断两组人的体验是否有系统差异。']
      ],
      questions: [
        ['哪些人的体验可能没被充分收集？', ['Personen, die keinen Zugang hatten oder früh abgebrochen haben', 'Personen, die das Onlineangebot regelmäßig nutzen', 'Alle Mitarbeitenden der Statistikabteilung'], 0, '调查主要接触到线上用户，较难覆盖无法访问和过早退出的人。'],
        ['负责人最后准备增加哪种数据？', ['Kosten der Werbekampagne', 'Rückmeldungen am Schalter', 'Zugriffe auf die Startseite'], 1, '负责人提议「zusätzlich Rückmeldungen am Schalter einholen」，到线下柜台补充收集。']
      ],
      phrases: [
        ['Die Aussage gilt zunächst nur für die Befragten.', '这个说法目前只适用于受访者。'],
        ['Eine größere Stichprobe beseitigt diese Verzerrung nicht automatisch.', '扩大样本并不会自动消除这种偏差。']
      ],
      response: ['替负责人拟一句对外表述。给出四比五的反馈结果，同时明确只适用于此次受访者。', 'Unter den Befragten … Ob sich das Ergebnis …, bleibt …', 'Unter den Befragten waren vier von fünf mit dem Onlineangebot zufrieden. Ob sich dieses Ergebnis auf alle Kundinnen und Kunden übertragen lässt, bleibt offen.', '受访者中有五分之四对线上服务满意。这个结果是否适用于所有客户，目前还没有定论。', ['Befragten', 'zufrieden', 'übertragen', 'offen'], '「unter den Befragten」界定了统计对象。「bleibt offen」表示目前还无法确定。']
    }
  ];

  window.SCENES.push(...scenes.map(scene => {
    const [prompt, hint, de, zh, keywords, tip] = scene.response;
    return {
      ...scene,
      dialogue: scene.dialogue.map(([speakerZh, de, zh]) => ({speakerZh, de, zh})),
      questions: scene.questions.map(([promptZh, options, answer, explanation]) => ({promptZh, options, answer, explanation})),
      phrases: scene.phrases.map(([de, zh]) => ({de, zh})),
      response: {prompt, hint, de, zh, keywords, tip}
    };
  }));
})();
