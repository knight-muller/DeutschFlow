(() => {
  const firstScenes = [
    {
      id: 'cafe-order', level: 'A1', title: '咖啡馆点单', subtitle: '点饮料、问价格', icon: '☕',
      description: '你走进咖啡馆，听懂一份简单的点单，再自己点一杯茶。',
      wordIds: ['kaffee', 'milch', 'tee', 'wasser', 'bitte', 'bezahlen'],
      dialogue: [
        ['店员', 'Guten Morgen! Was möchten Sie?', '早上好！您想要什么？'],
        ['顾客', 'Einen Kaffee, bitte. Mit Milch.', '请给我一杯咖啡。加牛奶。'],
        ['店员', 'Möchten Sie auch ein Glas Wasser?', '您还要一杯水吗？'],
        ['顾客', 'Ja, gern. Was kostet das zusammen?', '好啊。一共多少钱？'],
        ['店员', 'Vier Euro, bitte.', '四欧元，谢谢。'],
        ['顾客', 'Kann ich mit Karte bezahlen?', '我可以刷卡吗？']
      ].map(([speakerZh, de, zh]) => ({speakerZh, de, zh})),
      questions: [
        {promptZh: '顾客点的咖啡要加什么？', options: ['Milch', 'Zucker', 'Sahne'], answer: 0, explanation: '顾客说了「Mit Milch」，意思是加牛奶。'},
        {promptZh: '一共多少钱？', options: ['Drei Euro', 'Fünf Euro', 'Vier Euro'], answer: 2, explanation: '店员说的是「Vier Euro」，四欧元。'}
      ],
      phrases: [{de: 'Was kostet das zusammen?', zh: '一共多少钱？'}]
    },
    {
      id: 'ask-bus-stop', level: 'A1', title: '问路找公交站', subtitle: '问地点、确认方向', icon: '↗',
      description: '你在街上问路，听懂公交站的位置，再问一个你要去的地方。',
      wordIds: ['haltestelle', 'bus', 'bahnhof', 'supermarkt', 'strasse', 'wo'],
      dialogue: [
        ['乘客', 'Entschuldigung, wo ist die Haltestelle?', '打扰一下，公交站在哪里？'],
        ['路人', 'Gehen Sie geradeaus. Die Haltestelle ist vor dem Supermarkt.', '请直走。公交站在超市前面。'],
        ['乘客', 'Fährt der Bus zum Bahnhof?', '这辆公交车到火车站吗？'],
        ['路人', 'Ja. Der Bus Nummer fünf fährt zum Bahnhof.', '是的。五路公交车到火车站。']
      ].map(([speakerZh, de, zh]) => ({speakerZh, de, zh})),
      questions: [
        {promptZh: '公交站在哪里？', options: ['Hinter dem Bahnhof', 'Vor dem Supermarkt', 'In der Schule'], answer: 1, explanation: '「vor dem Supermarkt」表示在超市前面。'},
        {promptZh: '哪一路公交车到火车站？', options: ['Bus Nummer vier', 'Bus Nummer fünf', 'Bus Nummer drei'], answer: 1, explanation: '「Nummer fünf」是五号，也就是五路公交车。'}
      ],
      phrases: [{de: 'Gehen Sie geradeaus.', zh: '请直走。'}]
    }
  ];

  const tasks = {
    'cafe-order': ['像顾客一样点单，改成一杯茶。', 'Ich hätte gern einen …, bitte.', 'Ich hätte gern einen Tee, bitte.', '请给我一杯茶。', ['Tee'], '点茶时可以说「einen Tee, bitte」。'],
    'ask-bus-stop': ['换一个目的地。向路人问火车站在哪里。', 'Entschuldigung, wo ist …?', 'Entschuldigung, wo ist der Bahnhof?', '打扰一下，火车站在哪里？', ['Bahnhof'], '用「Wo ist …?」提问，Bahnhof 前用 der。'],
    housing: ['你很喜欢这套房，问房租是否包含附加费用。', 'Sind … in der Miete enthalten?', 'Sind die Nebenkosten in der Miete enthalten?', '房租包含附加费用吗？', ['Nebenkosten'], '用「in der Miete enthalten」表达“包含在房租中”。'],
    transport: ['这次你去科隆。问站务员你要不要换乘。', 'Muss ich in … umsteigen?', 'Muss ich in Köln umsteigen?', '我需要在科隆换乘吗？', ['umsteigen'], '在地点前用 in。情态动词 muss 放在句首，umsteigen 放在句末。'],
    shopping: ['你买的毛衣太小了，问店员能否换货。', 'Kann ich … umtauschen?', 'Kann ich den Pullover umtauschen?', '我可以换这件毛衣吗？', ['umtauschen'], '「umtauschen」是换货。用「Kann ich …?」礼貌提问。'],
    restaurant: ['你不点面条了。问服务员有没有素食菜。', 'Gibt es auch …?', 'Gibt es auch vegetarische Gerichte?', '也有素食菜吗？', ['vegetarisch', 'vegetarische', 'vegetarisches'], '可以用「Gibt es …?」询问店里有什么。'],
    health: ['你想在星期一看医生，向前台约个时间。', 'Haben Sie am Montag …?', 'Haben Sie am Montag noch einen Termin frei?', '您周一还有空的预约时间吗？', ['Termin'], '「einen Termin frei haben」可以用来问有没有空档。'],
    work: ['面试官介绍了会议安排。你接着礼貌问薪资。', 'Darf ich … fragen?', 'Darf ich noch nach dem Gehalt fragen?', '我还可以问一下薪资吗？', ['Gehalt'], '「nach etwas fragen」用来询问某事，nach 后接第三格。'],
    office: ['你来到市政厅，告诉工作人员你要登记住址。', 'Ich möchte … anmelden.', 'Ich möchte meinen Wohnsitz anmelden.', '我想登记住址。', ['anmelden', 'melde'], '「Ich möchte …」可以礼貌地说明来意。'],
    social: ['你周二来不了，改约对方周三见面。', 'Können wir uns … treffen?', 'Können wir uns stattdessen am Mittwoch treffen?', '我们能改到周三见面吗？', ['Mittwoch'], '「stattdessen」把新提议和原计划联系起来，意思是“改为、作为替代”。'],
    course: ['你听到了老师的建议，但还不懂这个错误。请她再讲一遍。', 'Können Sie … noch einmal erklären?', 'Können Sie mir diesen Fehler noch einmal erklären?', '您能再给我解释一下这个错误吗？', ['erklären'], '「mir」表示“给我”，「noch einmal」表示“再一次”。'],
    digital: ['你在网页上找不到上传入口，请客服告诉你怎么上传。', 'Wie kann ich … hochladen?', 'Wie kann ich die Datei hier hochladen?', '我怎么在这里上传文件？', ['hochladen', 'hoch'], '有情态动词 kann 时，hochladen 作为不定式合写在句尾。'],
    banking: ['工作人员说明了账户的月费。你接着问关闭账户要怎么解约。', 'Wie kann ich den Vertrag …?', 'Wie kann ich den Vertrag für das Konto kündigen?', '我怎么解除这个账户的合同？', ['kündigen', 'kündige'], '「einen Vertrag kündigen」是终止合同的常用搭配。'],
    workplace: ['你还有任务没完成。告诉同事你明天会给反馈。', 'Ich gebe Ihnen …', 'Ich gebe Ihnen morgen eine Rückmeldung zum Projekt.', '我明天会给您项目的反馈。', ['Rückmeldung'], '「jemandem eine Rückmeldung geben」表示给某人反馈。'],
    'home-problem': ['暖气又坏了。给物业说明问题并问什么时候能来修。', 'Die Heizung ist … Wann kann …?', 'Die Heizung ist wieder ausgefallen. Wann kann jemand zur Reparatur kommen?', '暖气又坏了。什么时候能有人来修？', ['Heizung', 'Reparatur'], '「ist ausgefallen」说明设备不能用了。接着用「Wann kann …?」问维修时间。'],
    'travel-problem': ['酒店无法换房。你想取消并问能否退全款。', 'Ich möchte … Wird mir …?', 'Ich möchte stornieren. Wird mir der gesamte Betrag erstattet?', '我想取消。能退还我全部款项吗？', ['stornieren', 'erstattet', 'Erstattung'], '「Wird mir … erstattet?」可以直接询问某笔钱能否退回。'],
    media: ['你在编辑部审稿。说说发布前为什么要再找一个独立来源。', 'Bevor wir den Bericht veröffentlichen, …', 'Bevor wir den Bericht veröffentlichen, sollten wir die Zahlen mit einer unabhängigen Quelle abgleichen.', '发布报道前，我们应该用一个独立来源核对这些数字。', ['Quelle', 'Quellen'], '「etwas mit einer Quelle abgleichen」表示与来源核对。bevor 引导的从句动词放在末尾。'],
    environment: ['开会时提一个具体的节能措施，并解释它会降低什么。', 'Eine wirksame Maßnahme wäre, …', 'Eine wirksame Maßnahme wäre, alte Straßenlampen auszutauschen, um den Stromverbrauch zu senken.', '一个有效的措施是更换旧路灯，以降低用电量。', ['Maßnahme', 'Stromverbrauch', 'Verbrauch'], '用「um … zu」交代行动的目的。'],
    presentation: ['汇报时强调年轻客户更喜欢移动端，并建议优先改进移动端。', 'Ich möchte hervorheben, dass … Deshalb würde ich …', 'Ich möchte hervorheben, dass jüngere Kunden mobile Angebote bevorzugen. Deshalb würde ich die mobile Version zuerst verbessern.', '我想强调年轻客户更偏爱移动端服务。因此我会优先改进移动版。', ['hervorheben', 'bevorzugen', 'bevorzugt'], '「Ich möchte hervorheben, dass …」适合在汇报里强调发现。'],
    negotiation: ['你可以接受更紧的交货期，条件是对方给折扣。', 'Wir könnten … akzeptieren, wenn …', 'Wir könnten die kürzere Lieferfrist akzeptieren, wenn Sie uns einen Nachlass anbieten.', '如果您给我们折扣，我们可以接受更短的交货期限。', ['Nachlass', 'Rabatt'], '用 könnten 和 wenn 提出有条件的让步，语气更委婉。'],
    research: ['向同事解释，为什么第一轮结果还不足以下明确结论。', 'Die Stichprobe …, daher …', 'Die Stichprobe ist zu klein. Daher lässt sich daraus noch keine eindeutige Schlussfolgerung ziehen.', '样本太小，因此暂时还不能据此下明确结论。', ['Stichprobe', 'Schlussfolgerung'], '「eine Schlussfolgerung ziehen」是“得出结论”的常用搭配。'],
    policy: ['你不确定该找哪个部门，问谁负责审批以及流程如何。', 'Welche Behörde ist …? Wie läuft … ab?', 'Welche Behörde ist für die Genehmigung zuständig und wie läuft das Verfahren ab?', '哪个部门负责审批，流程是什么？', ['zuständig', 'Genehmigung', 'Verfahren'], '「für etwas zuständig sein」表示负责某事。'],
    economy: ['说明营收增加了，同时指出公司仍缺专业人才。', 'Der Umsatz ist zwar …, aber …', 'Der Umsatz ist zwar gestiegen, aber es fehlt weiterhin an qualifizierten Fachkräften.', '营收虽然增长了，但仍然缺少合格的专业人才。', ['Umsatz', 'Fachkräften', 'Fachkräfte'], '「zwar …, aber …」适合在表达好消息时补充限制。'],
    society: ['提出一个应对偏见、促进机会平等的具体办法。', 'Um Vorurteile abzubauen, sollten …', 'Um Vorurteile abzubauen, sollten Schulen Begegnungen zwischen Menschen mit unterschiedlichen Erfahrungen fördern.', '为了减少偏见，学校应促进有不同经历的人相互接触。', ['Vorurteile', 'Vorurteilen', 'Chancen', 'Chancengleichheit'], '先用「um … zu」说清目的，再提出可以做的事。']
  };

  const allScenes = [...firstScenes, ...window.SCENES];
  for (const scene of allScenes) {
    const [prompt, hint, de, zh, keywords, tip] = tasks[scene.id];
    scene.response = {prompt, hint, de, zh, keywords, tip};
  }
  window.SCENES = allScenes;
})();
