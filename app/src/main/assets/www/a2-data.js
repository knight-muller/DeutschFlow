(() => {
  const a2Words = [
    {id:'umzug', level:'A2', scene:'housing', article:'der', word:'Umzug', phonetic:'[ˈʊmˌtsuːk]', pos:'Nomen', zh:'搬家；迁居', example:'Der Umzug findet am Samstag statt.', exampleZh:'搬家安排在星期六。'},
    {id:'miete', level:'A2', scene:'housing', article:'die', word:'Miete', phonetic:'[ˈmiːtə]', pos:'Nomen', zh:'房租', example:'Die Miete ist jeden Monat fällig.', exampleZh:'房租每个月都要支付。'},
    {id:'vermieter', level:'A2', scene:'housing', article:'der', word:'Vermieter', phonetic:'[fɛɐ̯ˈmiːtɐ]', pos:'Nomen', zh:'房东；出租人', example:'Der Vermieter repariert die Heizung.', exampleZh:'房东修理暖气。'},
    {id:'nebenkosten', level:'A2', scene:'housing', article:'die', word:'Nebenkosten', phonetic:'[ˈneːbn̩ˌkɔstn̩]', pos:'Nomen', zh:'附加住房费用；杂费', example:'Die Nebenkosten sind in der Miete enthalten.', exampleZh:'附加费用包含在房租中。'},
    {id:'moebel', level:'A2', scene:'housing', article:'die', word:'Möbel', phonetic:'[ˈmøːbl̩]', pos:'Nomen', zh:'家具（复数）', example:'Wir kaufen neue Möbel für das Wohnzimmer.', exampleZh:'我们为客厅购买新家具。'},
    {id:'schluessel', level:'A2', scene:'housing', article:'der', word:'Schlüssel', phonetic:'[ˈʃlʏsl̩]', pos:'Nomen', zh:'钥匙', example:'Ich habe meinen Schlüssel verloren.', exampleZh:'我把钥匙弄丢了。'},

    {id:'fahrkarte', level:'A2', scene:'transport', article:'die', word:'Fahrkarte', phonetic:'[ˈfaːɐ̯ˌkaʁtə]', pos:'Nomen', zh:'车票', example:'Wo kann ich eine Fahrkarte kaufen?', exampleZh:'我在哪里可以买车票？'},
    {id:'verspaetung', level:'A2', scene:'transport', article:'die', word:'Verspätung', phonetic:'[fɛɐ̯ˈʃpɛːtʊŋ]', pos:'Nomen', zh:'晚点；迟到', example:'Der Zug hat zwanzig Minuten Verspätung.', exampleZh:'火车晚点二十分钟。'},
    {id:'umsteigen', level:'A2', scene:'transport', article:'', word:'umsteigen', phonetic:'[ˈʊmˌʃtaɪ̯ɡn̩]', pos:'Verb', zh:'换乘', example:'Sie müssen in Köln umsteigen.', exampleZh:'您必须在科隆换乘。'},
    {id:'verbindung', level:'A2', scene:'transport', article:'die', word:'Verbindung', phonetic:'[fɛɐ̯ˈbɪndʊŋ]', pos:'Nomen', zh:'交通连接；班次', example:'Diese Verbindung ist besonders schnell.', exampleZh:'这趟交通连接特别快。'},
    {id:'abfahrt', level:'A2', scene:'transport', article:'die', word:'Abfahrt', phonetic:'[ˈapˌfaːɐ̯t]', pos:'Nomen', zh:'出发；发车', example:'Die Abfahrt ist um 8:35 Uhr.', exampleZh:'发车时间是八点三十五分。'},
    {id:'gepaeck', level:'A2', scene:'transport', article:'das', word:'Gepäck', phonetic:'[ɡəˈpɛk]', pos:'Nomen', zh:'行李', example:'Bitte lassen Sie Ihr Gepäck nicht allein.', exampleZh:'请不要让您的行李无人看管。'},

    {id:'kasse', level:'A2', scene:'shopping', article:'die', word:'Kasse', phonetic:'[ˈkasə]', pos:'Nomen', zh:'收银台；付款处', example:'Sie können an der Kasse bezahlen.', exampleZh:'您可以在收银台付款。'},
    {id:'quittung', level:'A2', scene:'shopping', article:'die', word:'Quittung', phonetic:'[ˈkvɪtʊŋ]', pos:'Nomen', zh:'收据', example:'Brauchen Sie eine Quittung?', exampleZh:'您需要收据吗？'},
    {id:'groesse', level:'A2', scene:'shopping', article:'die', word:'Größe', phonetic:'[ˈɡʁøːsə]', pos:'Nomen', zh:'尺寸；尺码；大小', example:'Haben Sie das Hemd in Größe M?', exampleZh:'你们有 M 码的这件衬衫吗？'},
    {id:'angebot', level:'A2', scene:'shopping', article:'das', word:'Angebot', phonetic:'[ˈanɡəˌboːt]', pos:'Nomen', zh:'优惠；报价；供应', example:'Diese Jacke ist heute im Angebot.', exampleZh:'这件夹克今天有优惠。'},
    {id:'umtauschen', level:'A2', scene:'shopping', article:'', word:'umtauschen', phonetic:'[ˈʊmˌtaʊ̯ʃn̩]', pos:'Verb', zh:'换货', example:'Kann ich den Pullover umtauschen?', exampleZh:'我可以换这件毛衣吗？'},
    {id:'zurueckgeben', level:'A2', scene:'shopping', article:'', word:'zurückgeben', phonetic:'[tsuˈʁʏkˌɡeːbn̩]', pos:'Verb', zh:'退还；归还', example:'Ich möchte das Gerät zurückgeben.', exampleZh:'我想退掉这个设备。'},

    {id:'speisekarte', level:'A2', scene:'restaurant', article:'die', word:'Speisekarte', phonetic:'[ˈʃpaɪ̯zəˌkaʁtə]', pos:'Nomen', zh:'菜单', example:'Können wir bitte die Speisekarte bekommen?', exampleZh:'可以请给我们菜单吗？'},
    {id:'gericht', level:'A2', scene:'restaurant', article:'das', word:'Gericht', phonetic:'[ɡəˈʁɪçt]', pos:'Nomen', zh:'菜肴；法院', example:'Welches Gericht können Sie empfehlen?', exampleZh:'您能推荐哪一道菜？'},
    {id:'rechnung', level:'A2', scene:'restaurant', article:'die', word:'Rechnung', phonetic:'[ˈʁɛçnʊŋ]', pos:'Nomen', zh:'账单；发票', example:'Die Rechnung, bitte.', exampleZh:'请结账。'},
    {id:'empfehlen', level:'A2', scene:'restaurant', article:'', word:'empfehlen', phonetic:'[ɛmˈpfeːlən]', pos:'Verb', zh:'推荐；建议', example:'Ich empfehle Ihnen die Gemüsesuppe.', exampleZh:'我向您推荐蔬菜汤。'},
    {id:'vegetarisch', level:'A2', scene:'restaurant', article:'', word:'vegetarisch', phonetic:'[veɡeˈtaːʁɪʃ]', pos:'Adjektiv', zh:'素食的', example:'Gibt es auch vegetarische Gerichte?', exampleZh:'也有素食菜肴吗？'},
    {id:'trinkgeld', level:'A2', scene:'restaurant', article:'das', word:'Trinkgeld', phonetic:'[ˈtʁɪŋkˌɡɛlt]', pos:'Nomen', zh:'小费', example:'Das Trinkgeld ist nicht inbegriffen.', exampleZh:'小费不包含在内。'},

    {id:'termin', level:'A2', scene:'health', article:'der', word:'Termin', phonetic:'[tɛɐ̯ˈmiːn]', pos:'Nomen', zh:'预约；约定时间', example:'Ich brauche einen Termin beim Arzt.', exampleZh:'我需要预约看医生。'},
    {id:'apotheke', level:'A2', scene:'health', article:'die', word:'Apotheke', phonetic:'[apoˈteːkə]', pos:'Nomen', zh:'药店', example:'Die Apotheke ist bis acht Uhr geöffnet.', exampleZh:'药店营业到八点。'},
    {id:'rezept', level:'A2', scene:'health', article:'das', word:'Rezept', phonetic:'[ʁeˈtsɛpt]', pos:'Nomen', zh:'处方；食谱', example:'Für dieses Medikament brauchen Sie ein Rezept.', exampleZh:'这种药需要处方。'},
    {id:'schmerzen', level:'A2', scene:'health', article:'die', word:'Schmerzen', phonetic:'[ˈʃmɛʁtsn̩]', pos:'Nomen', zh:'疼痛（复数）', example:'Ich habe seit gestern starke Schmerzen.', exampleZh:'我从昨天起一直疼得很厉害。'},
    {id:'untersuchung', level:'A2', scene:'health', article:'die', word:'Untersuchung', phonetic:'[ʊntɐˈzuːxʊŋ]', pos:'Nomen', zh:'检查；调查', example:'Die Untersuchung dauert nur wenige Minuten.', exampleZh:'检查只需要几分钟。'},
    {id:'versicherung', level:'A2', scene:'health', article:'die', word:'Versicherung', phonetic:'[fɛɐ̯ˈzɪçəʁʊŋ]', pos:'Nomen', zh:'保险', example:'Meine Versicherung übernimmt die Kosten.', exampleZh:'我的保险承担这笔费用。'},

    {id:'bewerbung', level:'A2', scene:'work', article:'die', word:'Bewerbung', phonetic:'[bəˈvɛʁbʊŋ]', pos:'Nomen', zh:'求职申请；申请材料', example:'Ich schicke die Bewerbung per E-Mail.', exampleZh:'我通过电子邮件发送求职申请。'},
    {id:'lebenslauf', level:'A2', scene:'work', article:'der', word:'Lebenslauf', phonetic:'[ˈleːbn̩sˌlaʊ̯f]', pos:'Nomen', zh:'简历', example:'Der Lebenslauf sollte aktuell sein.', exampleZh:'简历应当是最新的。'},
    {id:'erfahrung', level:'A2', scene:'work', article:'die', word:'Erfahrung', phonetic:'[ɛɐ̯ˈfaːʁʊŋ]', pos:'Nomen', zh:'经验；经历', example:'Sie hat viel Erfahrung im Verkauf.', exampleZh:'她有丰富的销售经验。'},
    {id:'besprechung', level:'A2', scene:'work', article:'die', word:'Besprechung', phonetic:'[bəˈʃpʁɛçʊŋ]', pos:'Nomen', zh:'会议；商谈', example:'Die Besprechung beginnt um zehn Uhr.', exampleZh:'会议十点开始。'},
    {id:'aufgabe', level:'A2', scene:'work', article:'die', word:'Aufgabe', phonetic:'[ˈaʊ̯fˌɡaːbə]', pos:'Nomen', zh:'任务；题目', example:'Diese Aufgabe muss heute fertig werden.', exampleZh:'这项任务今天必须完成。'},
    {id:'gehalt', level:'A2', scene:'work', article:'das', word:'Gehalt', phonetic:'[ɡəˈhalt]', pos:'Nomen', zh:'薪水', example:'Das Gehalt wird am Monatsende überwiesen.', exampleZh:'薪水在月底转账。'},

    {id:'formular', level:'A2', scene:'office', article:'das', word:'Formular', phonetic:'[fɔʁmuˈlaːɐ̯]', pos:'Nomen', zh:'表格', example:'Bitte füllen Sie dieses Formular aus.', exampleZh:'请填写这张表格。'},
    {id:'antrag', level:'A2', scene:'office', article:'der', word:'Antrag', phonetic:'[ˈanˌtʁaːk]', pos:'Nomen', zh:'申请；申请书', example:'Der Antrag kann online gestellt werden.', exampleZh:'申请可以在线提交。'},
    {id:'ausweis', level:'A2', scene:'office', article:'der', word:'Ausweis', phonetic:'[ˈaʊ̯sˌvaɪ̯s]', pos:'Nomen', zh:'身份证件', example:'Zeigen Sie bitte Ihren Ausweis.', exampleZh:'请出示您的身份证件。'},
    {id:'anmelden', level:'A2', scene:'office', article:'', word:'anmelden', phonetic:'[ˈanˌmɛldn̩]', pos:'Verb', zh:'登记；注册；报名', example:'Ich möchte meinen Wohnsitz anmelden.', exampleZh:'我想登记我的居住地址。'},
    {id:'behoerde', level:'A2', scene:'office', article:'die', word:'Behörde', phonetic:'[bəˈhøːɐ̯də]', pos:'Nomen', zh:'政府机关；主管部门', example:'Die Behörde öffnet um acht Uhr.', exampleZh:'政府机关八点办公。'},
    {id:'unterschrift', level:'A2', scene:'office', article:'die', word:'Unterschrift', phonetic:'[ˈʊntɐˌʃʁɪft]', pos:'Nomen', zh:'签名', example:'Hier fehlt noch Ihre Unterschrift.', exampleZh:'这里还缺少您的签名。'},

    {id:'einladung', level:'A2', scene:'social', article:'die', word:'Einladung', phonetic:'[ˈaɪ̯nˌlaːdʊŋ]', pos:'Nomen', zh:'邀请；请柬', example:'Vielen Dank für die Einladung.', exampleZh:'非常感谢你的邀请。'},
    {id:'verabreden', level:'A2', scene:'social', article:'', word:'verabreden', phonetic:'[fɛɐ̯ˈʔaːbʁeːdn̩]', pos:'Verb', zh:'约定；约会', example:'Wir haben uns für Freitag verabredet.', exampleZh:'我们约在星期五见面。'},
    {id:'teilnehmen', level:'A2', scene:'social', article:'', word:'teilnehmen', phonetic:'[ˈtaɪ̯lˌneːmən]', pos:'Verb', zh:'参加', example:'Kannst du an der Feier teilnehmen?', exampleZh:'你能参加聚会吗？'},
    {id:'absagen', level:'A2', scene:'social', article:'', word:'absagen', phonetic:'[ˈapˌzaːɡn̩]', pos:'Verb', zh:'取消；拒绝', example:'Leider muss ich den Termin absagen.', exampleZh:'很遗憾，我必须取消预约。'},
    {id:'gemeinsam', level:'A2', scene:'social', article:'', word:'gemeinsam', phonetic:'[ɡəˈmaɪ̯nzaːm]', pos:'Adverb', zh:'共同地；一起', example:'Wir kochen heute gemeinsam.', exampleZh:'我们今天一起做饭。'},
    {id:'geschenk', level:'A2', scene:'social', article:'das', word:'Geschenk', phonetic:'[ɡəˈʃɛŋk]', pos:'Nomen', zh:'礼物', example:'Ich suche ein Geschenk für meine Freundin.', exampleZh:'我在给女朋友寻找一份礼物。'},

    {id:'pruefung', level:'A2', scene:'course', article:'die', word:'Prüfung', phonetic:'[ˈpʁyːfʊŋ]', pos:'Nomen', zh:'考试；检验', example:'Die Prüfung findet nächste Woche statt.', exampleZh:'考试下周举行。'},
    {id:'bestehen', level:'A2', scene:'course', article:'', word:'bestehen', phonetic:'[bəˈʃteːən]', pos:'Verb', zh:'通过；存在；由……组成', example:'Sie hat die Prüfung bestanden.', exampleZh:'她通过了考试。'},
    {id:'erklaeren', level:'A2', scene:'course', article:'', word:'erklären', phonetic:'[ɛɐ̯ˈklɛːʁən]', pos:'Verb', zh:'解释；说明', example:'Können Sie die Regel noch einmal erklären?', exampleZh:'您能再解释一次这条规则吗？'},
    {id:'verbessern', level:'A2', scene:'course', article:'', word:'verbessern', phonetic:'[fɛɐ̯ˈbɛsɐn]', pos:'Verb', zh:'改进；纠正', example:'Ich möchte meine Aussprache verbessern.', exampleZh:'我想改善我的发音。'},
    {id:'fehler', level:'A2', scene:'course', article:'der', word:'Fehler', phonetic:'[ˈfeːlɐ]', pos:'Nomen', zh:'错误', example:'Aus Fehlern kann man viel lernen.', exampleZh:'人可以从错误中学到很多。'},
    {id:'note', level:'A2', scene:'course', article:'die', word:'Note', phonetic:'[ˈnoːtə]', pos:'Nomen', zh:'成绩；音符', example:'Er hat eine gute Note bekommen.', exampleZh:'他取得了一个好成绩。'},

    {id:'nachricht', level:'A2', scene:'digital', article:'die', word:'Nachricht', phonetic:'[ˈnaːxʁɪçt]', pos:'Nomen', zh:'消息；新闻', example:'Ich habe deine Nachricht gelesen.', exampleZh:'我看过你的消息了。'},
    {id:'datei', level:'A2', scene:'digital', article:'die', word:'Datei', phonetic:'[daˈtaɪ̯]', pos:'Nomen', zh:'文件', example:'Die Datei ist zu groß für die E-Mail.', exampleZh:'这个文件太大，无法通过电子邮件发送。'},
    {id:'herunterladen', level:'A2', scene:'digital', article:'', word:'herunterladen', phonetic:'[hɛˈʁʊntɐˌlaːdn̩]', pos:'Verb', zh:'下载', example:'Du kannst das Dokument kostenlos herunterladen.', exampleZh:'你可以免费下载这份文件。'},
    {id:'hochladen', level:'A2', scene:'digital', article:'', word:'hochladen', phonetic:'[ˈhoːxˌlaːdn̩]', pos:'Verb', zh:'上传', example:'Bitte laden Sie das Foto hier hoch.', exampleZh:'请把照片上传到这里。'},
    {id:'passwort', level:'A2', scene:'digital', article:'das', word:'Passwort', phonetic:'[ˈpasˌvɔʁt]', pos:'Nomen', zh:'密码', example:'Ich habe mein Passwort vergessen.', exampleZh:'我忘记密码了。'},
    {id:'bildschirm', level:'A2', scene:'digital', article:'der', word:'Bildschirm', phonetic:'[ˈbɪltˌʃɪʁm]', pos:'Nomen', zh:'屏幕；显示器', example:'Auf dem Bildschirm erscheint eine Fehlermeldung.', exampleZh:'屏幕上出现了一条错误提示。'}
  ];

  window.WORDS.push(...a2Words);

  const line = (speaker, speakerZh, de, zh) => ({speaker, speakerZh, de, zh});
  const phrase = (de, zh) => ({de, zh});
  const question = (prompt, promptZh, options, answer, explanation) => ({prompt, promptZh, options, answer, explanation});

  window.SCENES = [
    {
      id:'housing', level:'A2', icon:'⌂', title:'租房与搬家', subtitle:'Wohnung & Umzug', description:'询问房租、附加费用、入住时间和钥匙。',
      wordIds:['umzug','miete','vermieter','nebenkosten','moebel','schluessel'],
      dialogue:[
        line('Mieterin','女租客','Guten Tag, ich interessiere mich für die Wohnung.','您好，我对这套房子感兴趣。'),
        line('Vermieter','房东','Gern. Die Wohnung hat zwei Zimmer und ist ab Mai frei.','好的。这套房有两个房间，五月起可以入住。'),
        line('Mieterin','女租客','Wie hoch ist die Miete?','房租是多少？'),
        line('Vermieter','房东','Die Miete beträgt 750 Euro, dazu kommen 150 Euro Nebenkosten.','房租是750欧元，另外还有150欧元附加费用。'),
        line('Mieterin','女租客','Sind die Möbel in der Wohnung enthalten?','家具包含在房子里吗？'),
        line('Vermieter','房东','Ja. Die Schlüssel bekommen Sie bei der Übergabe.','包含。交房时您会拿到钥匙。')
      ],
      phrases:[phrase('Wie hoch ist die Miete?','房租是多少？'),phrase('Ab wann ist die Wohnung frei?','房子从什么时候起可以入住？'),phrase('Sind die Nebenkosten enthalten?','附加费用包含在内吗？')],
      questions:[question('Wie viel kostet die Wohnung insgesamt pro Monat?','这套房每个月总共多少钱？',['750 Euro','900 Euro','150 Euro'],1,'房租750欧元加附加费用150欧元，共900欧元。'),question('Wann bekommt die Mieterin die Schlüssel?','女租客什么时候拿到钥匙？',['Bei der Übergabe','Im April','Nach dem Umzug'],0,'房东说交房时会把钥匙交给她。')]
    },
    {
      id:'transport', level:'A2', icon:'⇄', title:'车站与换乘', subtitle:'Bahnhof & Umsteigen', description:'购买车票、确认站台、处理晚点与换乘。',
      wordIds:['fahrkarte','verspaetung','umsteigen','verbindung','abfahrt','gepaeck'],
      dialogue:[
        line('Reisender','旅客','Guten Morgen. Ich brauche eine Fahrkarte nach Hamburg.','早上好。我需要一张去汉堡的车票。'),
        line('Mitarbeiterin','工作人员','Möchten Sie eine direkte Verbindung?','您想要直达班次吗？'),
        line('Reisender','旅客','Ja, aber ich kann auch einmal umsteigen.','是的，不过换乘一次也可以。'),
        line('Mitarbeiterin','工作人员','Der Zug um 9:10 Uhr hat heute zwanzig Minuten Verspätung.','九点十分的火车今天晚点二十分钟。'),
        line('Reisender','旅客','Von welchem Gleis ist die Abfahrt?','从哪个站台发车？'),
        line('Mitarbeiterin','工作人员','Von Gleis sieben. Bitte achten Sie auf Ihr Gepäck.','从七号站台。请照看好您的行李。')
      ],
      phrases:[phrase('Muss ich umsteigen?','我需要换乘吗？'),phrase('Von welchem Gleis fährt der Zug ab?','火车从哪个站台出发？'),phrase('Wie viel Verspätung hat der Zug?','火车晚点多久？')],
      questions:[question('Wie lange hat der Zug Verspätung?','火车晚点多久？',['Zehn Minuten','Zwanzig Minuten','Eine Stunde'],1,'工作人员说明火车晚点二十分钟。'),question('Von welchem Gleis fährt der Zug ab?','火车从哪个站台出发？',['Gleis fünf','Gleis sechs','Gleis sieben'],2,'发车站台是七号站台。')]
    },
    {
      id:'shopping', level:'A2', icon:'袋', title:'购物与退换货', subtitle:'Einkaufen & Umtausch', description:'询问尺码和优惠，使用收据办理换货或退货。',
      wordIds:['kasse','quittung','groesse','angebot','umtauschen','zurueckgeben'],
      dialogue:[
        line('Kundin','顾客','Entschuldigung, haben Sie diese Jacke in Größe M?','打扰一下，这件夹克有 M 码吗？'),
        line('Verkäufer','店员','Ja, und sie ist heute sogar im Angebot.','有，而且今天还正好在打折。'),
        line('Kundin','顾客','Kann ich sie umtauschen, wenn sie nicht passt?','如果不合身，我可以换货吗？'),
        line('Verkäufer','店员','Natürlich. Bitte bewahren Sie die Quittung auf.','当然可以。请保留收据。'),
        line('Kundin','顾客','Kann ich die Jacke auch zurückgeben?','我也可以退掉这件夹克吗？'),
        line('Verkäufer','店员','Ja, innerhalb von vierzehn Tagen. Bezahlen können Sie an der Kasse.','可以，十四天以内。您可以在收银台付款。')
      ],
      phrases:[phrase('Haben Sie das in einer anderen Größe?','这个有其他尺码吗？'),phrase('Kann ich den Artikel umtauschen?','我可以换这件商品吗？'),phrase('Wo ist die Kasse?','收银台在哪里？')],
      questions:[question('Was muss die Kundin für einen Umtausch aufbewahren?','顾客换货需要保留什么？',['Die Tüte','Die Quittung','Die Größe'],1,'店员提醒她保留收据。'),question('Wie lange kann sie die Jacke zurückgeben?','她可以在多长时间内退货？',['Sieben Tage','Zehn Tage','Vierzehn Tage'],2,'退货期限为十四天。')]
    },
    {
      id:'restaurant', level:'A2', icon:'餐', title:'餐厅点餐与结账', subtitle:'Im Restaurant', description:'看菜单、询问素食、接受推荐并结账。',
      wordIds:['speisekarte','gericht','rechnung','empfehlen','vegetarisch','trinkgeld'],
      dialogue:[
        line('Gast','客人','Können wir bitte die Speisekarte bekommen?','可以请给我们菜单吗？'),
        line('Kellnerin','服务员','Natürlich. Möchten Sie schon etwas trinken?','当然。您想先喝点什么吗？'),
        line('Gast','客人','Ein Wasser, bitte. Welches vegetarische Gericht empfehlen Sie?','请来一杯水。您推荐哪道素食菜？'),
        line('Kellnerin','服务员','Die Gemüsesuppe und die Nudeln sind sehr beliebt.','蔬菜汤和面条很受欢迎。'),
        line('Gast','客人','Dann nehme ich die Nudeln. Später hätte ich gern die Rechnung.','那我要面条。稍后我想结账。'),
        line('Kellnerin','服务员','Gern. Das Trinkgeld ist nicht in der Rechnung enthalten.','好的。账单里不包含小费。')
      ],
      phrases:[phrase('Was können Sie empfehlen?','您能推荐什么？'),phrase('Ich hätte gern …','我想要……'),phrase('Die Rechnung, bitte.','请结账。')],
      questions:[question('Welches Gericht bestellt der Gast?','客人点了哪道菜？',['Die Gemüsesuppe','Die Nudeln','Fleisch mit Reis'],1,'客人最终选择了面条。'),question('Ist das Trinkgeld in der Rechnung enthalten?','小费包含在账单里吗？',['Ja','Nein','Nur am Wochenende'],1,'服务员明确说小费不包含在账单中。')]
    },
    {
      id:'health', level:'A2', icon:'十', title:'看医生与去药店', subtitle:'Arzt & Apotheke', description:'预约、描述症状、接受检查并领取处方。',
      wordIds:['termin','apotheke','rezept','schmerzen','untersuchung','versicherung'],
      dialogue:[
        line('Patientin','患者','Guten Tag, ich habe einen Termin um halb elf.','您好，我预约了十点半。'),
        line('Mitarbeiter','工作人员','Wie heißen Sie? Haben Sie Ihre Versicherungskarte dabei?','您叫什么名字？带医保卡了吗？'),
        line('Patientin','患者','Ja. Ich habe seit gestern starke Halsschmerzen.','带了。我从昨天起嗓子疼得厉害。'),
        line('Arzt','医生','Ich mache zuerst eine kurze Untersuchung.','我先做一个简短检查。'),
        line('Patientin','患者','Brauche ich ein Medikament?','我需要用药吗？'),
        line('Arzt','医生','Ich gebe Ihnen ein Rezept. Das Medikament bekommen Sie in der Apotheke.','我给您开一张处方。您可以在药店拿到这种药。')
      ],
      phrases:[phrase('Ich habe seit gestern Schmerzen.','我从昨天起就疼。'),phrase('Ich brauche einen Termin.','我需要预约。'),phrase('Wie oft soll ich das Medikament nehmen?','这种药我应该多久服用一次？')],
      questions:[question('Welche Beschwerden hat die Patientin?','患者有什么不适？',['Bauchschmerzen','Halsschmerzen','Rückenschmerzen'],1,'她说自己从昨天起嗓子疼。'),question('Wo bekommt sie das Medikament?','她在哪里拿药？',['In der Apotheke','Im Supermarkt','Bei der Versicherung'],0,'医生说凭处方在药店取药。')]
    },
    {
      id:'work', level:'A2', icon:'公', title:'求职与办公室', subtitle:'Bewerbung & Arbeit', description:'介绍经验、参加面试、讨论任务与工资。',
      wordIds:['bewerbung','lebenslauf','erfahrung','besprechung','aufgabe','gehalt'],
      dialogue:[
        line('Personalchefin','人事主管','Vielen Dank für Ihre Bewerbung. Ihr Lebenslauf ist sehr interessant.','感谢您的申请。您的简历很有吸引力。'),
        line('Bewerber','求职者','Danke. Ich habe drei Jahre Erfahrung im Kundenservice.','谢谢。我有三年客户服务经验。'),
        line('Personalchefin','人事主管','Welche Aufgaben hatten Sie dort?','您在那里负责哪些工作？'),
        line('Bewerber','求职者','Ich habe Kunden beraten und Termine organisiert.','我为客户提供咨询并安排预约。'),
        line('Personalchefin','人事主管','Wir haben jeden Montag eine Besprechung. Wäre das für Sie in Ordnung?','我们每周一开会。您方便吗？'),
        line('Bewerber','求职者','Ja. Darf ich noch nach dem Gehalt fragen?','方便。我还可以问一下薪资吗？')
      ],
      phrases:[phrase('Ich habe Erfahrung im Bereich …','我在……领域有经验。'),phrase('Welche Aufgaben gehören zu der Stelle?','这个岗位包括哪些任务？'),phrase('Wie hoch ist das Gehalt?','薪资是多少？')],
      questions:[question('Wie viel Berufserfahrung hat der Bewerber?','求职者有多少年工作经验？',['Ein Jahr','Zwei Jahre','Drei Jahre'],2,'他有三年客户服务经验。'),question('Wann findet die Besprechung statt?','会议什么时候举行？',['Jeden Montag','Jeden Mittwoch','Einmal im Monat'],0,'公司每周一开会。')]
    },
    {
      id:'office', level:'A2', icon:'证', title:'市政厅登记办事', subtitle:'Auf dem Amt', description:'在政府机关填写表格、提交申请和登记住址。',
      wordIds:['formular','antrag','ausweis','anmelden','behoerde','unterschrift'],
      dialogue:[
        line('Sachbearbeiterin','办事员','Guten Tag. Was kann ich für Sie tun?','您好。我能为您做什么？'),
        line('Besucher','办事人','Ich bin umgezogen und möchte meinen Wohnsitz anmelden.','我搬家了，想登记居住地址。'),
        line('Sachbearbeiterin','办事员','Bitte zeigen Sie mir Ihren Ausweis und füllen Sie dieses Formular aus.','请出示身份证件并填写这张表格。'),
        line('Besucher','办事人','Kann ich den Antrag auch online stellen?','我也可以在线提交申请吗？'),
        line('Sachbearbeiterin','办事员','Ja, aber die Behörde braucht trotzdem Ihre Unterschrift.','可以，但主管部门仍然需要您的签名。'),
        line('Besucher','办事人','Alles klar. Wo muss ich unterschreiben?','明白了。我需要在哪里签字？')
      ],
      phrases:[phrase('Ich möchte meinen Wohnsitz anmelden.','我想登记居住地址。'),phrase('Welche Unterlagen brauche ich?','我需要哪些材料？'),phrase('Wo muss ich unterschreiben?','我需要在哪里签字？')],
      questions:[question('Warum ist der Besucher bei der Behörde?','办事人为什么来政府机关？',['Er möchte seinen Wohnsitz anmelden.','Er sucht eine Wohnung.','Er braucht eine Fahrkarte.'],0,'他搬家后要登记新的居住地址。'),question('Was braucht die Behörde weiterhin?','主管部门仍然需要什么？',['Ein Foto','Eine Unterschrift','Eine Quittung'],1,'即使在线申请也仍需签名。')]
    },
    {
      id:'social', level:'A2', icon:'聚', title:'邀请、约会与取消', subtitle:'Einladung & Verabredung', description:'发出邀请、确认参加、改约和礼貌取消。',
      wordIds:['einladung','verabreden','teilnehmen','absagen','gemeinsam','geschenk'],
      dialogue:[
        line('Lena','莱娜','Hallo Wei, danke für die Einladung zu deiner Feier.','你好，魏，谢谢你邀请我参加聚会。'),
        line('Wei','魏','Gern! Kannst du am Samstag teilnehmen?','不客气！你星期六能参加吗？'),
        line('Lena','莱娜','Leider muss ich absagen. Meine Schwester besucht mich.','很遗憾我得取消，我妹妹要来看我。'),
        line('Wei','魏','Schade. Wollen wir uns nächste Woche verabreden?','真遗憾。我们约下周见面好吗？'),
        line('Lena','莱娜','Ja, wir können am Dienstag gemeinsam kochen.','好，我们星期二可以一起做饭。'),
        line('Wei','魏','Perfekt. Du brauchst übrigens kein Geschenk mitzubringen.','太好了。顺便说，你不需要带礼物。')
      ],
      phrases:[phrase('Danke für die Einladung.','谢谢你的邀请。'),phrase('Leider muss ich absagen.','很遗憾，我必须取消。'),phrase('Wollen wir uns nächste Woche treffen?','我们下周见面好吗？')],
      questions:[question('Warum sagt Lena die Feier ab?','莱娜为什么取消参加聚会？',['Sie muss arbeiten.','Ihre Schwester besucht sie.','Sie ist krank.'],1,'她的妹妹要来看她。'),question('Was planen Lena und Wei für Dienstag?','莱娜和魏计划星期二做什么？',['Gemeinsam kochen','Ein Geschenk kaufen','Eine Prüfung schreiben'],0,'他们计划一起做饭。')]
    },
    {
      id:'course', level:'A2', icon:'学', title:'语言班与考试', subtitle:'Sprachkurs & Prüfung', description:'询问规则、改正错误、备考并讨论成绩。',
      wordIds:['pruefung','bestehen','erklaeren','verbessern','fehler','note'],
      dialogue:[
        line('Kursteilnehmer','学员','Können Sie diese Grammatikregel noch einmal erklären?','您能再解释一次这条语法规则吗？'),
        line('Lehrerin','老师','Natürlich. Welchen Teil verstehen Sie nicht?','当然。哪一部分您不理解？'),
        line('Kursteilnehmer','学员','Ich mache bei den Adjektivendungen viele Fehler.','我在形容词词尾方面犯很多错误。'),
        line('Lehrerin','老师','Mit regelmäßigen Übungen können Sie sich schnell verbessern.','通过定期练习，您可以很快进步。'),
        line('Kursteilnehmer','学员','Nächste Woche habe ich eine Prüfung. Ich möchte sie unbedingt bestehen.','下周我有考试，我非常想通过。'),
        line('Lehrerin','老师','Ihre letzte Note war schon gut. Üben Sie jeden Tag ein wenig.','您上次的成绩已经不错了。每天练习一点。')
      ],
      phrases:[phrase('Können Sie das noch einmal erklären?','您能再解释一次吗？'),phrase('Wo liegt mein Fehler?','我的错误在哪里？'),phrase('Wie kann ich mich verbessern?','我怎样才能提高？')],
      questions:[question('Wobei macht der Teilnehmer viele Fehler?','学员在哪方面犯很多错误？',['Bei der Aussprache','Bei den Adjektivendungen','Bei den Zahlen'],1,'他在形容词词尾方面经常出错。'),question('Was empfiehlt die Lehrerin?','老师建议什么？',['Jeden Tag ein wenig üben','Den Kurs wechseln','Die Prüfung absagen'],0,'老师建议每天练习一点。')]
    },
    {
      id:'digital', level:'A2', icon:'网', title:'网络与技术问题', subtitle:'Digitaler Alltag', description:'处理密码、文件上传下载和屏幕错误信息。',
      wordIds:['nachricht','datei','herunterladen','hochladen','passwort','bildschirm'],
      dialogue:[
        line('Nutzerin','用户','Ich kann mich nicht anmelden. Mein Passwort funktioniert nicht.','我无法登录，我的密码不起作用。'),
        line('Support','客服','Klicken Sie bitte auf „Passwort vergessen“.','请点击“忘记密码”。'),
        line('Nutzerin','用户','Ich habe aber noch keine Nachricht bekommen.','但我还没有收到消息。'),
        line('Support','客服','Prüfen Sie bitte Ihren Spam-Ordner und laden Sie die Seite neu.','请检查垃圾邮件文件夹并重新加载页面。'),
        line('Nutzerin','用户','Jetzt geht es. Wie kann ich die Datei hochladen?','现在可以了。我怎样上传文件？'),
        line('Support','客服','Ziehen Sie die Datei einfach auf das Feld in der Mitte des Bildschirms.','直接把文件拖到屏幕中间的区域即可。')
      ],
      phrases:[phrase('Mein Passwort funktioniert nicht.','我的密码不起作用。'),phrase('Wie kann ich die Datei hochladen?','我怎样上传文件？'),phrase('Bitte laden Sie die Seite neu.','请重新加载页面。')],
      questions:[question('Wo soll die Nutzerin zuerst nach der Nachricht suchen?','用户首先应该去哪里找消息？',['Im Papierkorb','Im Spam-Ordner','Auf dem Bildschirm'],1,'客服让她检查垃圾邮件文件夹。'),question('Wie lädt sie die Datei hoch?','她怎样上传文件？',['Sie zieht sie auf das Feld.','Sie schickt eine Fahrkarte.','Sie ändert den Bildschirm.'],0,'她需要把文件拖到指定区域。')]
    }
  ];
})();
