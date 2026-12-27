(() => {
  // Forms that differ from the dictionary headword, in their order in the existing example.
  const exampleForms = {
    sein: ['bin'], gehen: ['gehe'], kommen: ['Kommst'], lernen: ['lerne'], machen: ['machst'],
    arbeiten: ['arbeitet'], wohnen: ['wohne'], verstehen: ['verstehe'], brauchen: ['brauche'],
    moegen: ['mag'], trinken: ['trinkt'], kaufen: ['kaufe'], lesen: ['lese'], schreiben: ['Schreib'],
    klein: ['kleinen'], empfehlen: ['empfehle'], vegetarisch: ['vegetarische'],
    verabreden: ['uns', 'verabredet'], bestehen: ['bestanden'], fehler: ['Fehlern'],
    hochladen: ['laden', 'hoch'], ergebnis: ['Ergebnisse'], erledigen: ['erledige'],
    veroeffentlichen: ['veröffentlichte'], erneuerbar: ['erneuerbare'], massnahme: ['Maßnahmen'],
    hervorheben: ['hebt', 'hervor'], auswirkung: ['Auswirkungen'], verhandlung: ['Verhandlungen'],
    ablehnen: ['lehnt', 'ab'], ueberzeugen: ['überzeugt'], einigen: ['uns', 'geeinigt'],
    entgegenkommen: ['entgegengekommen'], erkenntnis: ['Erkenntnisse'], beleg: ['Belege'],
    vorschrift: ['Vorschriften'], verpflichtung: ['Verpflichtungen'], umsetzen: ['umgesetzt'],
    fachkraft: ['Fachkräfte'], foerdern: ['fördert'], sinken: ['gesunken'], vorurteil: ['Vorurteile'],
    vermitteln: ['vermittelt'], auseinandersetzen: ['uns', 'auseinandersetzen'],
    gesellschaftlich: ['gesellschaftliche']
  };

  // Written component, Chinese meaning, and optional dictionary form.
  const compounds = {
    familienname: [['Familien', '家庭', 'die Familie'], ['name', '名字', 'der Name']],
    vorname: [['Vor', '在前面', 'vor'], ['name', '名字', 'der Name']],
    bahnhof: [['Bahn', '铁路', 'die Bahn'], ['hof', '场地、院子', 'der Hof']],
    fahrrad: [['Fahr', '行驶、骑行', 'fahren'], ['rad', '轮子', 'das Rad']],
    haltestelle: [['Halte', '停、停靠', 'halten'], ['stelle', '地点', 'die Stelle']],
    supermarkt: [['Super', '大型的、超大的', 'super-'], ['markt', '市场', 'der Markt']],
    fruehstueck: [['Früh', '早', 'früh'], ['stück', '一块、一份', 'das Stück']],
    abendessen: [['Abend', '晚上', 'der Abend'], ['essen', '一餐、食物', 'das Essen']],
    mittagspause: [['Mittag', '中午', 'der Mittag'], ['s', '连接成分'], ['pause', '休息', 'die Pause']],
    fussball: [['Fuß', '脚', 'der Fuß'], ['ball', '球', 'der Ball']],

    nebenkosten: [['Neben', '附加的', 'neben-'], ['kosten', '费用（复数）', 'die Kosten']],
    fahrkarte: [['Fahr', '乘车、行驶', 'fahren'], ['karte', '卡、票', 'die Karte']],
    speisekarte: [['Speise', '菜品、食物', 'die Speise'], ['karte', '卡、单子', 'die Karte']],
    trinkgeld: [['Trink', '喝', 'trinken'], ['geld', '钱', 'das Geld']],
    lebenslauf: [['Leben', '人生', 'das Leben'], ['s', '连接成分'], ['lauf', '历程、经过', 'der Lauf']],
    passwort: [['Pass', '这里指通行、验证身份', 'der Pass'], ['wort', '词', 'das Wort']],
    bildschirm: [['Bild', '图像', 'das Bild'], ['schirm', '屏、遮挡物', 'der Schirm']],
    fahrplan: [['Fahr', '行驶、乘车', 'fahren'], ['plan', '计划表', 'der Plan']],
    monatskarte: [['Monat', '月', 'der Monat'], ['s', '连接成分'], ['karte', '票', 'die Karte']],
    fahrkartenautomat: [['Fahrkarten', '车票（复数）', 'die Fahrkarte'], ['automat', '自动售卖设备', 'der Automat']],
    gehweg: [['Geh', '步行', 'gehen'], ['weg', '道路', 'der Weg']],
    fahrradhelm: [['Fahrrad', '自行车', 'das Fahrrad'], ['helm', '头盔', 'der Helm']],
    einkaufsliste: [['Einkauf', '购物、采购', 'der Einkauf'], ['s', '连接成分'], ['liste', '清单', 'die Liste']],
    sonderangebot: [['Sonder', '特别的', 'sonder-'], ['angebot', '优惠、报价', 'das Angebot']],
    kundenservice: [['Kunden', '顾客', 'der Kunde'], ['service', '服务', 'der Service']],
    geldautomat: [['Geld', '钱', 'das Geld'], ['automat', '自动设备', 'der Automat']],
    lebensmittel: [['Leben', '生命、生活', 'das Leben'], ['s', '连接成分'], ['mittel', '维持、实现某事的物品或手段', 'das Mittel']],
    kuehlschrank: [['Kühl', '凉、冷却', 'kühl'], ['schrank', '柜子', 'der Schrank']],
    waschmaschine: [['Wasch', '洗', 'waschen'], ['maschine', '机器', 'die Maschine']],
    hausaufgabe: [['Haus', '家', 'das Haus'], ['aufgabe', '任务', 'die Aufgabe']],
    sprachkurs: [['Sprach', '语言', 'die Sprache'], ['kurs', '课程', 'der Kurs']],
    stundenplan: [['Stunden', '课时（复数）', 'die Stunde'], ['plan', '计划表', 'der Plan']],
    geburtstagsfeier: [['Geburtstag', '生日', 'der Geburtstag'], ['s', '连接成分'], ['feier', '庆祝活动', 'die Feier']],
    regenschirm: [['Regen', '雨', 'der Regen'], ['schirm', '伞', 'der Schirm']],
    wetterbericht: [['Wetter', '天气', 'das Wetter'], ['bericht', '报告', 'der Bericht']],
    rueckfahrkarte: [['Rück', '返回、返程', 'rück-'], ['fahrkarte', '车票', 'die Fahrkarte']],
    wartezimmer: [['Warte', '等候', 'warten'], ['zimmer', '房间', 'das Zimmer']],
    arzttermin: [['Arzt', '医生', 'der Arzt'], ['termin', '预约、约定时间', 'der Termin']],
    halsweh: [['Hals', '喉咙、脖子', 'der Hals'], ['weh', '疼痛', 'das Weh']],

    abgabetermin: [['Abgabe', '提交', 'die Abgabe'], ['termin', '约定时间、日期', 'der Termin']],
    reiseversicherung: [['Reise', '旅行', 'die Reise'], ['versicherung', '保险', 'die Versicherung']],
    sehenswuerdigkeit: [['Sehen', '看', 'sehen'], ['s', '连接成分'], ['würdig', '值得的', 'würdig'], ['keit', '名词后缀', '-keit']],
    arbeitsvertrag: [['Arbeit', '工作', 'die Arbeit'], ['s', '连接成分'], ['vertrag', '合同', 'der Vertrag']],
    arbeitszeit: [['Arbeit', '工作', 'die Arbeit'], ['s', '连接成分'], ['zeit', '时间', 'die Zeit']],
    krankenversicherungskarte: [['Kranken', '病人、患病者', 'die Kranken'], ['versicherung', '保险', 'die Versicherung'], ['s', '连接成分'], ['karte', '卡', 'die Karte']],
    mietvertrag: [['Miet', '租用、租赁', 'mieten'], ['vertrag', '合同', 'der Vertrag']],
    stromrechnung: [['Strom', '电', 'der Strom'], ['rechnung', '账单', 'die Rechnung']],
    hausverwaltung: [['Haus', '房屋', 'das Haus'], ['verwaltung', '管理、管理机构', 'die Verwaltung']],
    nebenkostenabrechnung: [['Neben', '附加的', 'neben-'], ['kosten', '费用', 'die Kosten'], ['abrechnung', '结算、结算单', 'die Abrechnung']],
    wohnungsbesichtigung: [['Wohnung', '住房', 'die Wohnung'], ['s', '连接成分'], ['besichtigung', '实地查看', 'die Besichtigung']],
    schluesseluebergabe: [['Schlüssel', '钥匙', 'der Schlüssel'], ['übergabe', '交接', 'die Übergabe']],
    datenschutz: [['Daten', '数据（复数）', 'die Daten'], ['schutz', '保护', 'der Schutz']],
    zugangsdaten: [['Zugang', '访问、进入', 'der Zugang'], ['s', '连接成分'], ['daten', '数据（复数）', 'die Daten']],
    benutzerkonto: [['Benutzer', '用户', 'der Benutzer'], ['konto', '账户', 'das Konto']],
    bahnsteig: [['Bahn', '铁路', 'die Bahn'], ['steig', '这里指上下车的平台', 'der Steig']],
    anschlusszug: [['Anschluss', '接续、换乘', 'der Anschluss'], ['zug', '火车', 'der Zug']],
    gepaeckaufbewahrung: [['Gepäck', '行李', 'das Gepäck'], ['aufbewahrung', '保管、寄存', 'die Aufbewahrung']],
    kundendienst: [['Kunden', '顾客', 'der Kunde'], ['dienst', '服务', 'der Dienst']],
    lieferadresse: [['Liefer', '配送', 'liefern'], ['adresse', '地址', 'die Adresse']],
    rueckgabefrist: [['Rückgabe', '归还、退回', 'die Rückgabe'], ['frist', '期限', 'die Frist']],
    vorstellungsgespraech: [['Vorstellung', '这里指求职时的自我介绍', 'die Vorstellung'], ['s', '连接成分'], ['gespräch', '谈话、面谈', 'das Gespräch']],
    berufserfahrung: [['Beruf', '职业、工作', 'der Beruf'], ['s', '连接成分'], ['erfahrung', '经验', 'die Erfahrung']],
    zusammenarbeit: [['Zusammen', '一起', 'zusammen'], ['arbeit', '工作', 'die Arbeit']],
    spielstand: [['Spiel', '比赛', 'das Spiel'], ['stand', '当前状态、情况', 'der Stand']],
    heimspiel: [['Heim', '自己的主场', 'das Heim'], ['spiel', '比赛', 'das Spiel']],

    standpunkt: [['Stand', '站立、所处的位置', 'der Stand'], ['punkt', '点、位置', 'der Punkt']],
    nachrichtenagentur: [['Nachrichten', '新闻（复数）', 'die Nachricht'], ['agentur', '机构', 'die Agentur']],
    klimawandel: [['Klima', '气候', 'das Klima'], ['wandel', '变化', 'der Wandel']],
    schwerpunkt: [['Schwer', '重', 'schwer'], ['punkt', '点', 'der Punkt']],
    arbeitsunfaehigkeitsbescheinigung: [['Arbeit', '工作', 'die Arbeit'], ['s', '连接成分'], ['un', '不、缺乏', 'un-'], ['fähig', '有能力的', 'fähig'], ['keit', '名词后缀', '-keit'], ['s', '连接成分'], ['bescheinigung', '证明', 'die Bescheinigung']],
    verbraucherzentrale: [['Verbraucher', '消费者', 'der Verbraucher'], ['zentrale', '中心、总部', 'die Zentrale']],
    gleichgewicht: [['Gleich', '相同的、相等的', 'gleich'], ['gewicht', '重量', 'das Gewicht']],
    arbeitsbelastung: [['Arbeit', '工作', 'die Arbeit'], ['s', '连接成分'], ['belastung', '负担、压力', 'die Belastung']],
    fachkraeftemangel: [['Fachkräfte', '专业人才（带变音的复数）', 'die Fachkraft'], ['mangel', '缺乏、短缺', 'der Mangel']],
    arbeitsmarkt: [['Arbeit', '工作', 'die Arbeit'], ['s', '连接成分'], ['markt', '市场', 'der Markt']],
    einkommensgrenze: [['Einkommen', '收入', 'das Einkommen'], ['s', '连接成分'], ['grenze', '界限', 'die Grenze']],
    lieferkette: [['Liefer', '供应、交付', 'liefern'], ['kette', '链条', 'die Kette']],
    rohstoff: [['Roh', '未加工的', 'roh'], ['stoff', '材料', 'der Stoff']],
    ressourcenverbrauch: [['Ressourcen', '资源（复数）', 'die Ressource'], ['verbrauch', '消耗', 'der Verbrauch']],
    energieeffizienz: [['Energie', '能源', 'die Energie'], ['effizienz', '效率', 'die Effizienz']],
    stromverbrauch: [['Strom', '电力', 'der Strom'], ['verbrauch', '消耗', 'der Verbrauch']],
    umweltbelastung: [['Umwelt', '环境', 'die Umwelt'], ['belastung', '负担、压力', 'die Belastung']],
    kreislaufwirtschaft: [['Kreislauf', '循环', 'der Kreislauf'], ['wirtschaft', '经济', 'die Wirtschaft']],
    abwasser: [['Ab', '排出、离开', 'ab-'], ['wasser', '水', 'das Wasser']],
    muelltrennung: [['Müll', '垃圾', 'der Müll'], ['trennung', '分开、分类', 'die Trennung']],
    energieversorgung: [['Energie', '能源', 'die Energie'], ['versorgung', '供应', 'die Versorgung']],
    meinungsfreiheit: [['Meinung', '意见', 'die Meinung'], ['s', '连接成分'], ['freiheit', '自由', 'die Freiheit']],
    faktencheck: [['Fakten', '事实（复数）', 'der Fakt'], ['check', '检查、核实', 'der Check']],
    gegenargument: [['Gegen', '反对、针对', 'gegen'], ['argument', '论据、理由', 'das Argument']],
    interessenvertretung: [['Interessen', '利益（复数）', 'das Interesse'], ['vertretung', '代表', 'die Vertretung']],
    torverhaeltnis: [['Tor', '进球', 'das Tor'], ['verhältnis', '比率、对比', 'das Verhältnis']],
    nachspielzeit: [['Nach', '在……之后', 'nach'], ['spielzeit', '比赛时间', 'die Spielzeit']],

    fachkraft: [['Fach', '专业领域', 'das Fach'], ['kraft', '具有某种能力的人员', 'die Kraft']],
    schlussfolgerung: [['Schluss', '结论、收束', 'der Schluss'], ['folgerung', '推论', 'die Folgerung']],
    gesetzgebung: [['Gesetz', '法律', 'das Gesetz'], ['gebung', '制定、授予', 'geben']],
    vorurteil: [['Vor', '预先', 'vor-'], ['urteil', '判断', 'das Urteil']],
    chancengleichheit: [['Chancen', '机会（复数）', 'die Chance'], ['gleichheit', '平等', 'die Gleichheit']],
    meinungsverschiedenheit: [['Meinung', '意见', 'die Meinung'], ['s', '连接成分'], ['verschiedenheit', '不同、差异', 'die Verschiedenheit']],
    interessenkonflikt: [['Interessen', '利益（复数）', 'das Interesse'], ['konflikt', '冲突', 'der Konflikt']],
    zielkonflikt: [['Ziel', '目标', 'das Ziel'], ['konflikt', '冲突', 'der Konflikt']],
    entscheidungsgrundlage: [['Entscheidung', '决定、决策', 'die Entscheidung'], ['s', '连接成分'], ['grundlage', '基础、依据', 'die Grundlage']],
    entscheidungsverfahren: [['Entscheidung', '决定、决策', 'die Entscheidung'], ['s', '连接成分'], ['verfahren', '程序、流程', 'das Verfahren']],
    verhandlungsspielraum: [['Verhandlung', '谈判', 'die Verhandlung'], ['s', '连接成分'], ['spielraum', '余地、可调整的空间', 'der Spielraum']],
    handlungsspielraum: [['Handlung', '行动', 'die Handlung'], ['s', '连接成分'], ['spielraum', '余地', 'der Spielraum']],
    rechenschaftspflicht: [['Rechenschaft', '对行为作交代', 'die Rechenschaft'], ['s', '连接成分'], ['pflicht', '义务', 'die Pflicht']],
    sorgfaltspflicht: [['Sorgfalt', '谨慎、细致', 'die Sorgfalt'], ['s', '连接成分'], ['pflicht', '义务', 'die Pflicht']],
    rechtsgrundlage: [['Recht', '法律、法', 'das Recht'], ['s', '连接成分'], ['grundlage', '依据、基础', 'die Grundlage']],
    gesetzesentwurf: [['Gesetz', '法律', 'das Gesetz'], ['es', '连接成分'], ['entwurf', '草案', 'der Entwurf']],
    gesetzesaenderung: [['Gesetz', '法律', 'das Gesetz'], ['es', '连接成分'], ['änderung', '改变、修订', 'die Änderung']],
    folgenabschaetzung: [['Folgen', '后果（复数）', 'die Folge'], ['abschätzung', '估计、评估', 'die Abschätzung']],
    beweislast: [['Beweis', '证明、证据', 'der Beweis'], ['last', '负担', 'die Last']],
    begruendungspflicht: [['Begründung', '对理由的说明', 'die Begründung'], ['s', '连接成分'], ['pflicht', '义务', 'die Pflicht']],
    'kosten-nutzen-analyse': [['Kosten', '成本', 'die Kosten'], ['Nutzen', '收益、效益', 'der Nutzen'], ['Analyse', '分析', 'die Analyse']],
    kausalzusammenhang: [['Kausal', '因果的', 'kausal'], ['zusammenhang', '联系、关系', 'der Zusammenhang']],
    forschungsstand: [['Forschung', '研究', 'die Forschung'], ['s', '连接成分'], ['stand', '现状、进度', 'der Stand']],
    datenlage: [['Daten', '数据（复数）', 'die Daten'], ['lage', '状况、局面', 'die Lage']],
    datengrundlage: [['Daten', '数据（复数）', 'die Daten'], ['grundlage', '基础、依据', 'die Grundlage']],
    stichprobenverzerrung: [['Stichproben', '样本（复数）', 'die Stichprobe'], ['verzerrung', '偏差、失真', 'die Verzerrung']],
    wettbewerbsfaehigkeit: [['Wettbewerb', '竞争', 'der Wettbewerb'], ['s', '连接成分'], ['fähigkeit', '能力', 'die Fähigkeit']],
    konjunkturabschwung: [['Konjunktur', '经济景气', 'die Konjunktur'], ['abschwung', '下行、转弱', 'der Abschwung']],
    verschuldungsgrad: [['Verschuldung', '负债', 'die Verschuldung'], ['s', '连接成分'], ['grad', '程度、比率', 'der Grad']],
    wertschoepfungskette: [['Wert', '价值', 'der Wert'], ['schöpfung', '创造', 'die Schöpfung'], ['s', '连接成分'], ['kette', '链条', 'die Kette']]
  };

  const formationNotes = {
    familienname: 'Familien- 是 Familie 在这里的构词形式。Familienname 也叫 Nachname，指姓氏。',
    vorname: 'Vorname 指名。介绍中文姓名时，姓和名的顺序可以与德语习惯不同。',
    arbeitsunfaehigkeitsbescheinigung: '先看右侧的 Bescheinigung（证明）。unfähig + -keit 变成 Unfähigkeit（没有能力），Arbeitsunfähigkeit 指因病等原因无法工作。',
    krankenversicherungskarte: 'Kranken + Versicherung 先组成 Krankenversicherung（医疗保险），再接上 s 和 Karte。',
    fahrradhelm: '先把 Fahr + Rad 读成 Fahrrad（自行车），再加上 Helm（头盔）。',
    fahrkartenautomat: 'Fahrkarte 可以再拆成 Fahr（乘车）和 Karte（票）。这里的 Fahrkarten 是复数。',
    geburtstagsfeier: 'Geburtstag 本身也能拆成 Geburt（出生）+ s + Tag（日子）。',
    nachspielzeit: 'Spielzeit 又可拆为 Spiel（比赛）和 Zeit（时间）。球赛用 Nachspielzeit 表示为中断而补上的时间。',
    sehenswuerdigkeit: 'sehenswürdig 表示“值得看的”，加上 -keit 后可以指一个值得游览的地方。',
    wertschoepfungskette: 'Wert + Schöpfung 先组成 Wertschöpfung（价值创造）。最后的 Kette 指由多个环节组成的链条。'
  };

  function makeCloze(word) {
    const example = word.example;
    const forms = exampleForms[word.id] || [word.word];
    const parts = [];
    const answers = [];
    let offset = 0;
    for (const form of forms) {
      const literal = form.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const match = new RegExp(`(^|[^\\p{L}\\p{M}])(${literal})(?![\\p{L}\\p{M}])`, 'iu').exec(example.slice(offset));
      if (!match) throw new Error(`Missing example form for ${word.id}: ${form}`);
      const start = offset + match.index + match[1].length;
      parts.push(example.slice(offset, start));
      answers.push(match[2]);
      offset = start + match[2].length;
    }
    parts.push(example.slice(offset));
    return {parts, answers};
  }

  for (const word of window.WORDS) {
    word.cloze ||= makeCloze(word);
    const parts = compounds[word.id];
    if (parts) word.formation = {parts, note: formationNotes[word.id]};
  }
})();
