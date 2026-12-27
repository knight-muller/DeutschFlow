window.FOOTBALL_COMMENTARIES = [
  {
    id: 'opening-whistle',
    level: 'A1',
    minute: '01′',
    score: '0 : 0',
    title: '比赛开球',
    lines: [
      {de: 'So, der Ball rollt!', zh: '好，比赛开始了！'},
      {de: 'Die Gäste haben den Ball. Jetzt spielen sie nach rechts.', zh: '客队控球。他们现在把球传到右路。'},
      {de: 'Ein guter Pass. Aber der Ball ist im Aus.', zh: '传得不错，不过球出了边线。'}
    ],
    words: [
      {de: 'der Anpfiff', zh: '开场哨'},
      {de: 'der Pass', zh: '传球'},
      {de: 'im Aus', zh: '在界外；出界了'}
    ],
    question: {
      text: '球最后怎么了？',
      options: ['进门了', '出界了', '被门将拿到了'],
      answer: 1,
      evidence: 'Der Ball ist im Aus.'
    }
  },
  {
    id: 'counter-attack',
    level: 'A2',
    minute: '28′',
    score: '0 : 0',
    title: '快速反击',
    lines: [
      {de: 'Da ist der Ballgewinn, und jetzt geht es ganz schnell!', zh: '把球抢下来了，这下反击很快！'},
      {de: 'Über links, der Pass in die Mitte. Da ist Platz!', zh: '从左路推进，传到中路。这里有空当！'},
      {de: 'Der Abschluss! Oh, knapp am linken Pfosten vorbei.', zh: '起脚打门！哦，球擦着左门柱出了。'}
    ],
    words: [
      {de: 'der Ballgewinn', zh: '抢到球权'},
      {de: 'der Abschluss', zh: '完成射门'},
      {de: 'knapp vorbei', zh: '擦边而过；稍稍偏出'}
    ],
    question: {
      text: '这次反击的射门结果是什么？',
      options: ['球稍稍偏出左门柱', '球打中横梁', '门将把球抱住'],
      answer: 0,
      evidence: 'Knapp am linken Pfosten vorbei.'
    }
  },
  {
    id: 'goalkeeper-save',
    level: 'B1',
    minute: '54′',
    score: '0 : 1',
    title: '门将神扑',
    lines: [
      {de: 'Jetzt die Ecke für die Gäste. Der Ball kommt hoch an den zweiten Pfosten.', zh: '现在是客队的角球。球高高地飞向后门柱。'},
      {de: 'Der Kopfball! Was für eine Parade!', zh: '头球！这一扑太精彩了！'},
      {de: 'Der Torwart lenkt den Ball über die Latte. Es gibt noch eine Ecke.', zh: '门将把球托过了横梁。还有一个角球。'}
    ],
    words: [
      {de: 'der Kopfball', zh: '头球'},
      {de: 'die Parade', zh: '精彩扑救'},
      {de: 'die Latte', zh: '球门横梁'}
    ],
    question: {
      text: '门将把球扑到了哪里？',
      options: ['横梁上方', '球门里面', '中圈附近'],
      answer: 0,
      evidence: 'Der Torwart lenkt den Ball über die Latte.'
    }
  },
  {
    id: 'offside-flag',
    level: 'B2',
    minute: '72′',
    score: '0 : 1',
    title: '越位判罚',
    lines: [
      {de: 'Ein schöner Pass in die Tiefe. Der Stürmer der Hausherren ist durch und schiebt ein!', zh: '漂亮的直塞。主队前锋单刀，推射入网！'},
      {de: 'Moment, die Fahne ist oben. Das Tor zählt nicht.', zh: '等等，边裁举旗了。这个进球无效。'},
      {de: 'Beim Abspiel steht er einen Schritt zu weit vorne. Das war knapp.', zh: '队友出球时他超前了一步。就差那么一点。'}
    ],
    words: [
      {de: 'der Pass in die Tiefe', zh: '直塞球；向纵深传球'},
      {de: 'das Abspiel', zh: '出球；传球动作'},
      {de: 'das Abseits', zh: '越位'}
    ],
    question: {
      text: '为什么这个进球无效？',
      options: ['前锋越位', '射门前球已经出界', '前锋手球'],
      answer: 0,
      evidence: 'Beim Abspiel steht er einen Schritt zu weit vorne.'
    }
  },
  {
    id: 'late-equalizer',
    level: 'B1',
    minute: '90+3′',
    score: '1 : 1',
    title: '补时扳平',
    lines: [
      {de: 'Dritte Minute der Nachspielzeit. Vielleicht die letzte Chance für die Hausherren.', zh: '补时第三分钟。这可能是主队最后的机会。'},
      {de: 'Der Ball kommt flach in die Mitte. Jetzt der Schuss …', zh: '球贴地传到中路。现在起脚……'},
      {de: 'Tor! Da ist der Ausgleich!', zh: '球进了！扳平了！'},
      {de: 'Eins zu eins. Damit war hier kaum noch zu rechnen.', zh: '一比一。谁也没想到还能扳回来。'}
    ],
    words: [
      {de: 'die Nachspielzeit', zh: '伤停补时'},
      {de: 'die Hausherren', zh: '主队（解说常用说法）'},
      {de: 'der Ausgleich', zh: '扳平比分'}
    ],
    question: {
      text: '进球后比分变成了多少？',
      options: ['二比一', '零比一', '一比一'],
      answer: 2,
      evidence: 'Tor! Da ist der Ausgleich! Eins zu eins.'
    }
  },
  {
    id: 'final-whistle',
    level: 'C1',
    minute: '90+5′',
    score: '2 : 1',
    title: '终场与战术点评',
    lines: [
      {de: 'Und das war es! Die Heimmannschaft gewinnt mit zwei zu eins.', zh: '结束了！主队以二比一取胜。'},
      {de: 'Entscheidend war, wie gut sie nach dem Ballverlust sofort nachgesetzt hat.', zh: '关键在于，他们丢球后立刻反抢，做得非常好。'},
      {de: 'So kam der Gegner kaum noch dazu, das Spiel von hinten aufzubauen.', zh: '这样一来，对手几乎没法从后场组织进攻。'}
    ],
    words: [
      {de: 'der Schlusspfiff', zh: '终场哨'},
      {de: 'nachsetzen', zh: '继续逼抢；紧接着上抢'},
      {de: 'das Spiel aufbauen', zh: '组织进攻'}
    ],
    question: {
      text: '解说认为主队取胜的关键是什么？',
      options: ['一直退守禁区', '换上了两名前锋', '丢球后马上反抢'],
      answer: 2,
      evidence: 'Nach dem Ballverlust sofort nachgesetzt.'
    }
  }
];
