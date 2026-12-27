// Brackets preserve the exact gap boundaries in Vorkurs 2, including stem-only prompts.
(() => {
  const groups = [
    {
      id: 'kommen', title: 'kommen', meaning: '来自哪里',
      instruction: '给 komm 补上词尾。', stem: 'komm', words: ['kommen'],
      items: [
        ['maria', 'Maria komm[t] aus Rom.', '玛丽亚来自罗马。', 'Maria 是一个人，相当于 sie（她），kommen 变为 kommt。'],
        ['carlos', 'Carlos komm[t] aus Madrid.', '卡洛斯来自马德里。', 'Carlos 是一个人，相当于 er（他），词干 komm 加 -t。'],
        ['ich', 'Ich komm[e] aus China.', '我来自中国。', '主语 ich 用第一人称单数，komm 加 -e。'],
        ['karl-eva', 'Karl und Eva komm[en] aus Passau.', '卡尔和埃娃来自帕绍。', 'Karl und Eva 是两个人，相当于 sie（他们），用复数 kommen。']
      ]
    },
    {
      id: 'trinken', title: 'trinken', meaning: '喝什么',
      instruction: '给 trink 补上词尾。', stem: 'trink', words: ['trinken', 'saft', 'kaffee', 'bier', 'wasser'],
      items: [
        ['du', 'Du trink[st] Saft.', '你喝果汁。', 'du 是第二人称单数，trink 加 -st。'],
        ['ihr', 'Ihr trink[t] Kaffee.', '你们喝咖啡。', 'ihr 是第二人称复数，trink 加 -t。'],
        ['ich', 'Ich trink[e] Bier.', '我喝啤酒。', '说自己喝什么时用 ich trinke，词尾是 -e。'],
        ['robert', 'Robert trink[t] Wasser.', '罗伯特喝水。', 'Robert 相当于 er。第三人称单数用 trinkt，和 ihr 的形式相同。']
      ]
    },
    {
      id: 'sein', title: 'sein', meaning: '人在哪里',
      instruction: '填入 sein 的完整变位形式。', words: ['sein'],
      items: [
        ['julia-maria', 'Julia und Maria [sind] in Italien.', '尤利娅和玛丽亚在意大利。', 'Julia und Maria 是两个人。sein 的第三人称复数是 sind。'],
        ['du', 'Du [bist] hier.', '你在这里。', 'du 搭配 bist。确认身份时也用这个形式，例如 Bist du Lukas Müller?'],
        ['ihr', 'Ihr [seid] nicht in Rom.', '你们不在罗马。', 'ihr 搭配 seid，词尾是 d。seit 表示“自从”。']
      ]
    },
    {
      id: 'profile', title: '人物介绍', meaning: '动词综合填空',
      instruction: '按括号里的原形填动词。', words: ['lehren', 'studieren', 'wohnen', 'leben', 'ueben', 'machen', 'kommen', 'heissen', 'lernen'],
      items: [
        ['a', 'Herr Zhou [kommt] aus China. Er [lehrt] Chinesisch.', '周先生来自中国。他教汉语。', 'Herr Zhou 和后一句的 er 指同一个人，都用第三人称单数。lehren 是“教”，lernen 是“学”。', ['kommen', 'lehren']],
        ['b', 'Ich [heiße] Müller und [lerne] Chinesisch.', '我叫穆勒，正在学汉语。', '两个动词共用主语 ich，都用 -e。heißen 去掉 -en 后留下 heiß，再加 -e。', ['heißen', 'lernen']],
        ['c', 'Sie [heißt] Jinny und [studiert] in Amerika.', '她叫金妮，在美国上大学。', '这里的 Sie 指“她”，只因在句首而大写。heiß 加 -t 得到 heißt，studier 加 -t 得到 studiert。', ['heißen', 'studieren']],
        ['d', 'Frau und Herr Mayer [wohnen] in London und [lernen] Englisch.', '迈尔夫妇住在伦敦，正在学英语。', 'Frau und Herr Mayer 是两个人，两个动词都用第三人称复数 -en。', ['wohnen', 'lernen']],
        ['e', 'Herr Huber [lebt] in München. Er [lehrt] Deutsch.', '胡贝尔先生生活在慕尼黑。他教德语。', 'Herr Huber 和 er 都指一个人。leben 变为 lebt，lehren 变为 lehrt。', ['leben', 'lehren']],
        ['f', 'Frau Clinton [kommt] aus England. Sie [wohnt] in Deutschland und [übt] Deutsch.', '克林顿女士来自英格兰。她住在德国，练习德语。', '第二句的 Sie 代指 Frau Clinton。三个动词共用第三人称单数形式，üben 的 ü 要保留。', ['kommen', 'wohnen', 'üben']],
        ['g', 'Herr Li [kommt] aus Shandong. Er [lernt] Deutsch am Deutsch-Kolleg und [macht] Übungen im Unterricht. Er [wohnt] im Hotel.', '李先生来自山东。他在德语学院学德语，课上做练习。他住在酒店。', '四个动作的主语都是李先生，用第三人称单数。Übungen machen 表示“做练习”，练习是宾语，动词跟着主语 er 变。', ['kommen', 'lernen', 'machen', 'wohnen']]
      ]
    }
  ];

  for (const group of groups) {
    group.items = group.items.map(([key, marked, zh, explanation, verbs]) => {
      const pieces = marked.split(/\[([^\]]+)\]/u);
      const parts = pieces.filter((_, i) => i % 2 === 0);
      const answers = pieces.filter((_, i) => i % 2 === 1);
      return {id: group.id + '-' + key, parts, answers, verbs, de: pieces.join(''), zh, explanation};
    });
  }
  window.VORKURS_GROUPS = groups;
})();
