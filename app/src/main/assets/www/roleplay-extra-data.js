// Extra practice scenes reuse the exact vocabulary IDs from the A1–C1 word library.
(() => {
  const line = (de, zh) => ({de, zh});
  const step = (wordIds, targets, suggestions, model, success, hint, replyDe, replyZh) => ({
    wordIds, targets, suggestions, model, success, hint, reply: line(replyDe, replyZh)
  });

  const wordLists = {
    'first-training': ['hallo', 'kommen', 'lernen', 'schnell', 'verbessern', 'fehler'],
    'stadium-snack': ['wasser', 'trinken', 'speisekarte', 'gericht', 'rechnung', 'trinkgeld'],
    'fan-meeting': ['ergebnis', 'rueckmeldung', 'vorschlag', 'verantwortung'],
    'post-match': ['ergebnis', 'ursache', 'loesung', 'vorschlag', 'verantwortung'],
    'tactics-room': ['standpunkt', 'zustimmen', 'widersprechen', 'kompromiss', 'massnahme', 'auswirkung']
  };
  const perStepWords = {
    'first-training': [['hallo'], ['kommen', 'lernen'], ['schnell'], ['verbessern', 'schnell']],
    'stadium-snack': [['speisekarte', 'gericht'], ['rechnung'], ['wasser'], ['trinkgeld']],
    'fan-meeting': [['ergebnis'], ['ergebnis'], ['verantwortung'], ['rueckmeldung']],
    'post-match': [['ergebnis'], ['ursache'], ['loesung'], ['vorschlag']],
    'tactics-room': [['standpunkt'], ['massnahme'], ['zustimmen', 'widersprechen'], ['kompromiss']]
  };
  for (const scene of window.ROLEPLAY_SCENES) {
    scene.wordIds = wordLists[scene.id] || [];
    scene.steps.forEach((item, index) => { item.wordIds = perStepWords[scene.id]?.[index] || []; });
    if (scene.id === 'post-match') scene.level = 'B1';
  }

  window.ROLEPLAY_SCENES.unshift(
    {
      id: 'hello-team', level: 'A1', icon: '👋', title: '认识新队友', subtitle: 'Hallo im Team',
      description: '用最简单的德语打招呼，介绍自己。',
      setting: '第一次来到球场，Michi 主动跟你打招呼。',
      goals: ['打招呼并说名字', '说出来自哪里', '介绍你的德语学习'],
      wordIds: ['hallo', 'ich', 'kommen', 'wohnen', 'lernen', 'gut'],
      starter: line('Hallo! Ich bin Michi. Wie heißt du?', '你好！我是 Michi。你叫什么名字？'),
      steps: [
        step(['hallo', 'ich'], ['hallo', 'heiße', 'ich bin'],
          ['Hallo! Ich heiße Lin.', 'Hallo Michi! Ich bin Wei.'],
          'Hallo Michi! Ich heiße Lin.', '问候和姓名表达得很好。',
          '可以说“Hallo! Ich heiße …”。',
          'Hallo! Woher kommst du?', '你好！你来自哪里？'),
        step(['kommen'], ['komme', 'aus'],
          ['Ich komme aus China.', 'Ich komme aus Shanghai.'],
          'Ich komme aus China.', '“kommen aus”用得很自然。',
          '试试“Ich komme aus …”。',
          'Schön! Wo wohnst du jetzt?', '真好！你现在住在哪里？'),
        step(['wohnen'], ['wohne', 'in'],
          ['Ich wohne in Berlin.', 'Ich wohne jetzt in München.'],
          'Ich wohne jetzt in München.', '你用“wohnen in”说出了居住地。',
          '可以说“Ich wohne in …”。',
          'Gut. Lernst du auch Deutsch?', '很好。你也在学德语吗？'),
        step(['lernen', 'gut'], ['lerne', 'deutsch', 'gut'],
          ['Ja, ich lerne Deutsch.', 'Ja, ich lerne Deutsch. Das ist gut!'],
          'Ja, ich lerne Deutsch.', '很好，完整回答了问题。',
          '可以说“Ja, ich lerne Deutsch”。',
          'Super! Dann lernen wir zusammen.', '太好了！那我们一起学。')
      ],
      final: line('Bis bald auf dem Platz!', '球场上见！')
    },
    {
      id: 'water-break', level: 'A1', icon: '💧', title: '训练休息喝水', subtitle: 'Eine kurze Pause',
      description: '说出想喝什么、想吃什么，练习礼貌请求。',
      setting: '训练暂停，Michi 带你去拿水和小吃。',
      goals: ['说想喝的东西', '表达感谢', '说明今天想吃什么'],
      wordIds: ['wasser', 'trinken', 'bitte', 'danke', 'essen', 'brot', 'heute'],
      starter: line('Wir machen eine Pause. Was möchtest du trinken?', '我们休息一下。你想喝什么？'),
      steps: [
        step(['wasser', 'trinken'], ['wasser', 'trinken', 'möchte'],
          ['Ich möchte Wasser trinken.', 'Wasser, bitte.'],
          'Ich möchte Wasser trinken.', '你用学过的“Wasser”和“trinken”回答了。',
          '可以说“Ich möchte Wasser trinken”。',
          'Hier ist dein Wasser. Bitte schön!', '这是你的水。给你！'),
        step(['danke'], ['danke', 'vielen dank'],
          ['Danke, Michi!', 'Vielen Dank für das Wasser!'],
          'Danke, Michi!', '感谢表达很得体。',
          '说“Danke!”就可以。',
          'Gern! Möchtest du auch etwas essen?', '不客气！你还想吃点东西吗？'),
        step(['essen', 'brot'], ['essen', 'brot', 'ja', 'nein'],
          ['Ja, ich möchte Brot essen.', 'Nein, danke. Ich esse später.'],
          'Ja, ich möchte Brot essen.', '你能说出是否想吃东西。',
          '试试“Ja, ich möchte Brot essen”。',
          'Gut. Was machst du heute nach dem Training?', '好。你今天训练后做什么？'),
        step(['heute'], ['heute', 'gehe', 'lerne', 'mache'],
          ['Heute lerne ich Deutsch.', 'Heute gehe ich nach Hause.'],
          'Heute lerne ich Deutsch.', '你用“heute”说出了今天的计划。',
          '用“Heute …”开头说一个计划。',
          'Klingt gut. Viel Spaß dabei!', '听起来很好。祝你玩得开心！')
      ],
      final: line('Die Pause ist vorbei. Los geht’s!', '休息结束，开始吧！')
    }
  );

  window.ROLEPLAY_SCENES.push(
    {
      id: 'media-check', level: 'B2', icon: '📰', title: '核查赛场新闻', subtitle: 'Eine Meldung prüfen',
      description: '讨论报道来源、证据和可信度。',
      setting: '网上出现一条球队新闻，你和 Michi 一起核查。',
      goals: ['核查信息来源', '比较报道与证据', '有理有据地表达立场'],
      wordIds: ['quelle', 'behauptung', 'bericht', 'glaubwuerdig', 'standpunkt', 'widersprechen'],
      starter: line('Im Netz gibt es eine Behauptung über unser Team. Welche Quelle sollten wir zuerst prüfen?', '网上有一条关于我们球队的说法。我们应该先核查什么来源？'),
      steps: [
        step(['quelle'], ['quelle', 'quellen'],
          ['Wir sollten zuerst die ursprüngliche Quelle prüfen.', 'Eine verlässliche Quelle wäre wichtig.'],
          'Wir sollten zuerst die ursprüngliche Quelle prüfen.', '你先核查来源，思路清晰。',
          '试着使用“Quelle”。',
          'Richtig. Der erste Bericht nennt allerdings keine konkreten Namen.', '没错。但第一篇报道并没有给出具体姓名。'),
        step(['bericht', 'behauptung'], ['bericht', 'behauptung'],
          ['Der Bericht belegt die Behauptung nicht.', 'Diese Behauptung ist im Bericht nicht belegt.'],
          'Der Bericht belegt die Behauptung nicht.', '你把报道和说法区分开了。',
          '使用“Bericht”或“Behauptung”说明问题。',
          'Genau. Ein zweiter Artikel nennt dagegen mehrere Zeugen. Ist er damit automatisch glaubwürdig?', '对。第二篇文章提到几名证人。这就说明它一定可信吗？'),
        step(['glaubwuerdig'], ['glaubwürdig', 'prüfen', 'belege'],
          ['Nicht unbedingt. Wir müssen prüfen, ob die Zeugen glaubwürdig sind.', 'Ohne Belege wirkt die Meldung nicht glaubwürdig.'],
          'Ohne unabhängige Belege wirkt die Meldung nicht glaubwürdig.', '你说明了可信度取决于证据。',
          '试着用“glaubwürdig”表达可信度。',
          'Da stimme ich zu. Wie würdest du deinen Standpunkt sachlich zusammenfassen?', '我同意。你会怎样客观总结自己的立场？'),
        step(['standpunkt', 'widersprechen'], ['standpunkt', 'widerspreche', 'belegt'],
          ['Mein Standpunkt ist: Die Behauptung ist bisher nicht belegt.', 'Ich widerspreche der Behauptung, weil Belege fehlen.'],
          'Mein Standpunkt ist: Die Behauptung ist bisher nicht ausreichend belegt.', '立场明确，也保留了审慎态度。',
          '使用“Standpunkt”或“widersprechen”总结。',
          'Gute Zusammenfassung. Dann warten wir auf weitere überprüfbare Informationen.', '总结得好。那我们等待更多可核查的信息。')
      ],
      final: line('Erst prüfen, dann teilen – das gilt auch beim Fußball.', '先核实再转发，足球新闻也是如此。')
    },
    {
      id: 'research-lab', level: 'C1', icon: '🔬', title: '运动研究访谈', subtitle: 'Im Forschungslabor',
      description: '讨论研究方法、样本、证据和结论。',
      setting: '球队参观运动科学实验室，你和 Michi 讨论训练研究。',
      goals: ['说明研究方法', '质疑样本与证据', '谨慎作出结论'],
      wordIds: ['forschung', 'methode', 'stichprobe', 'beleg', 'these', 'schlussfolgerung'],
      starter: line('Die Forschung behauptet, dass kurze Pausen die Leistung verbessern. Welche Methode würdest du für eine Untersuchung wählen?', '有研究认为短暂休息能提高表现。你会用什么方法调查？'),
      steps: [
        step(['methode', 'forschung'], ['methode', 'vergleichen', 'untersuchen'],
          ['Als Methode würde ich zwei Trainingsgruppen vergleichen.', 'Ich würde verschiedene Pausenlängen systematisch untersuchen.'],
          'Als Methode würde ich zwei Trainingsgruppen über mehrere Wochen vergleichen.', '方法具体，并考虑了比较。',
          '试着用“Methode”描述研究设计。',
          'Das klingt sinnvoll. Wie groß müsste die Stichprobe sein, damit wir ein belastbares Ergebnis bekommen?', '听起来合理。样本要多大，结果才更可靠？'),
        step(['stichprobe'], ['stichprobe', 'teilnehmer', 'gruppen'],
          ['Die Stichprobe sollte viele Spieler aus mehreren Teams umfassen.', 'Eine kleine Stichprobe wäre nicht repräsentativ.'],
          'Die Stichprobe sollte Spieler aus mehreren Teams umfassen.', '你注意到样本代表性的问题。',
          '使用“Stichprobe”说说样本范围。',
          'Genau. Ein Trainer zeigt nun eine Grafik als Beleg. Reicht dir das?', '没错。教练拿出一张图作为证据。你觉得够吗？'),
        step(['beleg', 'these'], ['beleg', 'belege', 'these'],
          ['Ein einzelner Beleg reicht für diese These nicht aus.', 'Wir brauchen weitere Belege, um die These zu prüfen.'],
          'Ein einzelner Beleg reicht nicht aus, um die These zu bestätigen.', '你区分了证据和论点。',
          '把“Beleg”和“These”放进回答。',
          'Da bin ich bei dir. Welche Schlussfolgerung ist im Moment vertretbar?', '我同意。目前能得出什么合理结论？'),
        step(['schlussfolgerung'], ['schlussfolgerung', 'vorläufig', 'begrenzt'],
          ['Meine Schlussfolgerung ist vorläufig: Die Pausen könnten helfen.', 'Eine sichere Schlussfolgerung ist bei diesen Daten noch nicht möglich.'],
          'Eine sichere Schlussfolgerung ist auf Grundlage dieser Daten noch nicht möglich.', '结论审慎，也交代了数据局限。',
          '用“Schlussfolgerung”表达谨慎的结论。',
          'Sehr gut. Dann sollten wir die Untersuchung erweitern.', '很好。那我们应该扩大调查。')
      ],
      final: line('Eine gute Frage ist oft wichtiger als eine schnelle Antwort.', '一个好问题常常比仓促的回答更重要。')
    },
    {
      id: 'diverse-team', level: 'C1', icon: '🤝', title: '多元球队讨论', subtitle: 'Vielfalt im Team',
      description: '讨论归属感、偏见和公平参与。',
      setting: '球队准备接待来自不同国家的新队友，你和 Michi 讨论如何欢迎他们。',
      goals: ['解释多样性的价值', '提出减少偏见的做法', '讨论平等参与与归属感'],
      wordIds: ['vielfalt', 'vorurteil', 'gleichberechtigung', 'zugehoerigkeit', 'gesellschaft', 'vermitteln'],
      starter: line('In unserem neuen Team treffen viele Sprachen und Erfahrungen aufeinander. Warum kann Vielfalt eine Stärke sein?', '新球队有不同语言和经历。为什么多样性会成为优势？'),
      steps: [
        step(['vielfalt'], ['vielfalt', 'perspektiven', 'erfahrungen'],
          ['Vielfalt bringt unterschiedliche Perspektiven ins Team.', 'Die Vielfalt unserer Erfahrungen kann neue Lösungen ermöglichen.'],
          'Vielfalt bringt unterschiedliche Perspektiven und Erfahrungen ins Team.', '你具体解释了多样性的作用。',
          '使用“Vielfalt”说明价值。',
          'Das sehe ich auch so. Trotzdem können Vorurteile die Zusammenarbeit erschweren. Was hilft dagegen?', '我也这么看。但偏见会妨碍合作。什么能改善？'),
        step(['vorurteil'], ['vorurteil', 'vorurteile', 'kontakt'],
          ['Direkter Kontakt kann Vorurteile abbauen.', 'Wir sollten Vorurteile offen ansprechen.'],
          'Direkter Kontakt und offene Gespräche können Vorurteile abbauen.', '你提出了可实践的办法。',
          '用“Vorurteil”或“Vorurteile”提出对策。',
          'Richtig. Wie gewährleisten wir Gleichberechtigung bei der Verteilung der Spielzeit?', '对。怎样保障上场时间分配的平等？'),
        step(['gleichberechtigung'], ['gleichberechtigung', 'faire', 'kriterien'],
          ['Gleichberechtigung braucht transparente Kriterien.', 'Faire Kriterien und regelmäßiges Feedback sind wichtig.'],
          'Gleichberechtigung braucht faire und transparente Kriterien.', '你提出了明确的公平原则。',
          '使用“Gleichberechtigung”或“faire Kriterien”。',
          'Einverstanden. Wie schaffen wir für alle ein Gefühl der Zugehörigkeit?', '同意。怎样让每个人都有归属感？'),
        step(['zugehoerigkeit'], ['zugehörigkeit', 'gemeinsam', 'einbeziehen'],
          ['Zugehörigkeit entsteht, wenn wir alle einbeziehen.', 'Gemeinsame Aufgaben können Zugehörigkeit vermitteln.'],
          'Zugehörigkeit entsteht, wenn alle mitreden und Verantwortung übernehmen können.', '你把归属感与参与联系起来了。',
          '试着使用“Zugehörigkeit”。',
          'Das ist ein guter Ansatz. So wird aus vielen Einzelnen ein Team.', '这个思路很好。这样大家才能成为一支球队。')
      ],
      final: line('Auf dem Platz zählt, dass alle ihren Platz finden.', '在球场上，重要的是每个人都能找到自己的位置。')
    }
  );
})();
