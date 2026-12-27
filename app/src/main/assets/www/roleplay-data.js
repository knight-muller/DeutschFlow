window.ROLEPLAY_PARTNER = {
  name: 'Michi',
  label: '虚构足球搭档',
  voiceLabel: '口语德语男声',
  disclosure: '虚构角色 · 非托马斯·穆勒本人 · 非本人音色'
};

window.ROLEPLAY_SCENES = [
  {
    id: 'first-training',
    level: 'A2',
    icon: '⚽',
    title: '第一次参加球队训练',
    subtitle: 'Das erste Training',
    description: '在更衣室认识队友，介绍自己并聊场上位置。',
    setting: '训练开始前，你在更衣室遇见了队友 Michi。',
    goals: ['自然地自我介绍', '说明来自哪里', '说出喜欢的位置与技术特点'],
    starter: {
      de: 'Servus! Schön, dass du da bist. Ich bin Michi. Sag mal, wie heißt du?',
      zh: '嗨！你来了，真好。我是 Michi。你叫什么名字呀？'
    },
    steps: [
      {
        targets: ['heiße', 'ich bin', 'mein name'],
        suggestions: ['Hallo Michi! Ich heiße Lin.', 'Servus! Ich bin Wei. Freut mich.'],
        model: 'Hallo Michi! Ich heiße Lin. Freut mich.',
        success: '很好，你完成了问候和自我介绍。',
        hint: '用“ich heiße …”或“ich bin …”介绍姓名。',
        reply: {
          de: 'Freut mich! Woher kommst du, und wie lange lernst du schon Deutsch?',
          zh: '很高兴认识你！你来自哪里，学德语多久了？'
        }
      },
      {
        targets: ['komme', 'aus', 'lerne', 'deutsch'],
        suggestions: ['Ich komme aus China und lerne seit einem Jahr Deutsch.', 'Ich komme aus Shanghai. Deutsch lerne ich seit sechs Monaten.'],
        model: 'Ich komme aus China und lerne seit einem Jahr Deutsch.',
        success: '表达清楚。用“seit + 时间”表示从过去持续到现在。',
        hint: '试着同时使用“aus”和“seit”。',
        reply: {
          de: 'Ah, stark! Dann reden wir heute auf Deutsch. Wo spielst du denn am liebsten?',
          zh: '啊，挺棒！那我们今天就用德语聊吧。你最喜欢踢哪个位置呀？'
        }
      },
      {
        targets: ['spiele', 'stürmer', 'mittelfeld', 'abwehr', 'torwart', 'position'],
        suggestions: ['Am liebsten spiele ich im Mittelfeld.', 'Ich spiele gern als Stürmer, kann aber auch rechts spielen.'],
        model: 'Am liebsten spiele ich im Mittelfeld, weil ich gern Pässe spiele.',
        success: '位置说得很自然；加上“weil”会让回答更完整。',
        hint: '使用“ich spiele als …”或“im Mittelfeld / in der Abwehr”。',
        reply: {
          de: 'Sehr gut. Was ist deine größte Stärke auf dem Platz?',
          zh: '很好。你在球场上最大的优势是什么？'
        }
      },
      {
        targets: ['stärke', 'schnell', 'pässe', 'schuss', 'technik', 'team'],
        suggestions: ['Meine Stärke sind schnelle Pässe.', 'Ich bin schnell und spiele gern für das Team.'],
        model: 'Meine Stärke sind schnelle Pässe, und ich arbeite gern für das Team.',
        success: '很棒，你能用完整句描述自己的特点了。',
        hint: '用“meine Stärke ist/sind …”或“ich bin …”。',
        reply: {
          de: 'Das klingt gut. Dann zeig es gleich im Training – und keine Sorge, Fehler gehören dazu!',
          zh: '听起来不错。那就在训练中展示出来吧——别担心，犯错也是训练的一部分！'
        }
      }
    ],
    final: {
      de: 'Willkommen im Team! Nach dem Training trinken wir zusammen eine Apfelschorle.',
      zh: '欢迎加入球队！训练后我们一起喝杯苹果汽水。'
    }
  },
  {
    id: 'stadium-snack',
    level: 'A2',
    icon: '🥨',
    title: '球场边点餐',
    subtitle: 'Am Stadionkiosk',
    description: '和搭档一起点饮料、小吃并讨论谁来付款。',
    setting: '中场休息，你和 Michi 来到球场小吃摊。',
    goals: ['礼貌点餐', '询问价格', '讨论付款方式'],
    starter: {
      de: 'Ich hol mir eine Brezel und eine Apfelschorle. Na, was nimmst du?',
      zh: '我要个椒盐卷饼，再来杯苹果汽水。你呢，想点什么？'
    },
    steps: [
      {
        targets: ['möchte', 'nehme', 'bitte', 'hätte gern'],
        suggestions: ['Ich hätte gern eine Bratwurst und ein Wasser, bitte.', 'Ich nehme auch eine Brezel, bitte.'],
        model: 'Ich hätte gern eine Brezel und ein Wasser, bitte.',
        success: '点餐很礼貌。“Ich hätte gern …”在服务场景中非常实用。',
        hint: '使用“Ich möchte …”或“Ich hätte gern …, bitte.”',
        reply: {
          de: 'Gute Wahl. Weißt du, wie viel das zusammen kostet?',
          zh: '选得不错。你知道这些一共多少钱吗？'
        }
      },
      {
        targets: ['kostet', 'wie viel', 'preis', 'euro'],
        suggestions: ['Nein. Wie viel kostet das zusammen?', 'Sind zwölf Euro genug?'],
        model: 'Wie viel kostet das zusammen?',
        success: '很好，你用了最常见的询价句型。',
        hint: '可以问“Wie viel kostet das zusammen?”',
        reply: {
          de: 'Zusammen sind es elf Euro fünfzig. Möchtest du bar oder mit Karte zahlen?',
          zh: '一共十一欧元五十分。你想付现金还是刷卡？'
        }
      },
      {
        targets: ['bar', 'karte', 'zahlen', 'bezahlen'],
        suggestions: ['Ich zahle mit Karte.', 'Ich kann bar bezahlen.'],
        model: 'Ich zahle mit Karte. Das geht schneller.',
        success: '付款方式表达正确。',
        hint: '说“Ich zahle bar”或“Ich zahle mit Karte”。',
        reply: {
          de: 'Perfekt. Dieses Mal zahlst du, beim nächsten Spiel bin ich dran. Abgemacht?',
          zh: '好极了。这次你付，下场比赛轮到我。说定了？'
        }
      },
      {
        targets: ['abgemacht', 'einverstanden', 'klar', 'gern'],
        suggestions: ['Abgemacht!', 'Klar, beim nächsten Mal zahlst du.'],
        model: 'Abgemacht! Beim nächsten Mal zahlst du.',
        success: '对话自然收尾，很像真实口语。',
        hint: '用“Abgemacht!”表示“说定了”。',
        reply: {
          de: 'Super. Dann schnell zurück auf die Tribüne, die zweite Halbzeit beginnt!',
          zh: '太好了。那快回看台吧，下半场要开始了！'
        }
      }
    ],
    final: {
      de: 'Guten Appetit – und vergiss die Serviette nicht!',
      zh: '祝你好胃口——别忘了拿餐巾纸！'
    }
  },
  {
    id: 'fan-meeting',
    level: 'B1',
    icon: '👋',
    title: '球迷见面会',
    subtitle: 'Beim Fantreffen',
    description: '打招呼、表达欣赏、提问并礼貌请求合影。',
    setting: '一次公开的球迷活动上，你遇见了 AI 足球搭档 Michi。',
    goals: ['表达喜欢的比赛瞬间', '提出开放式问题', '礼貌请求合影'],
    starter: {
      de: 'Hallo! Schön, dass du da bist. Hast du unser letztes Spiel gesehen?',
      zh: '你好！很高兴你来了。你看了我们上一场比赛吗？'
    },
    steps: [
      {
        targets: ['gesehen', 'spiel', 'ja', 'leider'],
        suggestions: ['Ja, ich habe das ganze Spiel gesehen.', 'Leider nur die zweite Halbzeit, aber sie war spannend.'],
        model: 'Ja, ich habe das ganze Spiel gesehen. Es war sehr spannend.',
        success: '完成时使用得当，回答也有细节。',
        hint: '用“ich habe … gesehen”回答，并补充感受。',
        reply: {
          de: 'Das freut mich. Welcher Moment hat dir am besten gefallen?',
          zh: '很高兴听你这么说。你最喜欢哪个瞬间？'
        }
      },
      {
        targets: ['tor', 'pass', 'minute', 'gefallen', 'moment'],
        suggestions: ['Das Tor in der letzten Minute hat mir am besten gefallen.', 'Ich fand den schnellen Pass vor dem zweiten Tor stark.'],
        model: 'Das Tor in der letzten Minute hat mir am besten gefallen.',
        success: '很好，“hat mir gefallen”是描述喜好的标准搭配。',
        hint: '提到一个具体瞬间，并使用“hat mir gefallen”。',
        reply: {
          de: 'Ja, da hatten wir auch ein bisschen Glück. Was möchtest du über das Leben als Fußballer wissen?',
          zh: '是的，那次我们也有一点运气。关于足球运动员的生活，你想知道什么？'
        }
      },
      {
        targets: ['wie', 'warum', 'was', 'trainiert', 'training', 'druck'],
        suggestions: ['Wie oft trainiert ihr in einer normalen Woche?', 'Wie gehst du mit dem Druck vor einem wichtigen Spiel um?'],
        model: 'Wie gehst du mit dem Druck vor einem wichtigen Spiel um?',
        success: '这是一个很自然的开放式问题。',
        hint: '使用“Wie …?”、“Warum …?”或“Was …?”提出问题。',
        reply: {
          de: 'Eine feste Routine hilft mir: gut schlafen, ruhig bleiben und mich auf die nächste Aktion konzentrieren.',
          zh: '固定的习惯对我有帮助：睡好、保持冷静，并专注于下一个动作。'
        }
      },
      {
        targets: ['foto', 'bild', 'machen', 'dürfte', 'könnten'],
        suggestions: ['Könnten wir bitte noch ein Foto machen?', 'Dürfte ich Sie um ein gemeinsames Foto bitten?'],
        model: 'Könnten wir bitte noch ein gemeinsames Foto machen?',
        success: '请求非常礼貌，“Könnten wir …?”很适合这个场合。',
        hint: '用“Könnten wir bitte …?”提出礼貌请求。',
        reply: {
          de: 'Na klar! Stell dich einfach hierher, dann passt das Licht besser.',
          zh: '当然！你站到这里来，这样光线更好。'
        }
      }
    ],
    final: {
      de: 'Danke fürs Gespräch und viel Spaß beim Deutschlernen!',
      zh: '谢谢你的交流，祝你学德语愉快！'
    }
  },
  {
    id: 'post-match',
    level: 'B1/B2',
    icon: '🎙',
    title: '赛后采访',
    subtitle: 'Das Interview nach dem Spiel',
    description: '你扮演记者，追问比赛转折、战术和球队表现。',
    setting: '终场哨响后，你在混合采访区向 Michi 提问。',
    goals: ['提出清晰的采访问题', '对回答进行追问', '概括比赛表现'],
    starter: {
      de: 'Puh, das war ein intensives Spiel. Welche Frage haben Sie zuerst?',
      zh: '呼，这是一场激烈的比赛。您想先问什么？'
    },
    steps: [
      {
        targets: ['wie', 'spiel', 'beurteilen', 'zufrieden'],
        suggestions: ['Wie beurteilen Sie die Leistung Ihrer Mannschaft?', 'Sind Sie mit dem Ergebnis zufrieden?'],
        model: 'Wie beurteilen Sie die Leistung Ihrer Mannschaft?',
        success: '问题正式、清晰，很符合采访语境。',
        hint: '可以从“Wie beurteilen Sie …?”开始。',
        reply: {
          de: 'In der ersten Halbzeit waren wir zu langsam. Nach der Pause haben wir mutiger und direkter gespielt.',
          zh: '上半场我们太慢了。休息之后我们踢得更勇敢、更直接。'
        }
      },
      {
        targets: ['warum', 'pause', 'verändert', 'änderung', 'umgestellt'],
        suggestions: ['Was haben Sie in der Pause verändert?', 'Warum war die Mannschaft nach der Pause stärker?'],
        model: 'Was haben Sie in der Pause taktisch verändert?',
        success: '追问抓住了回答中的关键信息。',
        hint: '围绕“nach der Pause”追问变化或原因。',
        reply: {
          de: 'Wir haben früher gepresst und die Außenbahnen besser genutzt. Dadurch kamen wir zu mehr Chancen.',
          zh: '我们更早开始逼抢，并更好地利用了边路。因此获得了更多机会。'
        }
      },
      {
        targets: ['entscheidend', 'wendepunkt', 'moment', 'tor'],
        suggestions: ['Welcher Moment war für Sie entscheidend?', 'War das erste Tor der Wendepunkt?'],
        model: 'Welcher Moment war für Sie der Wendepunkt des Spiels?',
        success: '“Wendepunkt”让问题更有分析性。',
        hint: '询问“entscheidender Moment”或“Wendepunkt”。',
        reply: {
          de: 'Der Ausgleich war entscheidend. Danach hatten wir das Publikum und den Glauben wieder auf unserer Seite.',
          zh: '扳平比分是关键。之后观众和信心都重新站在我们这边。'
        }
      },
      {
        targets: ['nächste', 'verbessern', 'lernen', 'mitnehmen'],
        suggestions: ['Was muss das Team bis zum nächsten Spiel verbessern?', 'Was nehmen Sie aus diesem Spiel mit?'],
        model: 'Was muss die Mannschaft bis zum nächsten Spiel verbessern?',
        success: '你把采访自然地引向下一场比赛。',
        hint: '询问球队要“verbessern”什么，或能“mitnehmen”什么。',
        reply: {
          de: 'Wir müssen von Beginn an konzentrierter sein. Die Reaktion nach der Pause macht uns aber Mut.',
          zh: '我们从开场就必须更加专注。不过下半场的反应给了我们信心。'
        }
      }
    ],
    final: {
      de: 'Danke für die fairen Fragen. Jetzt brauche ich erst einmal etwas zu trinken!',
      zh: '谢谢这些公正的问题。现在我得先喝点东西了！'
    }
  },
  {
    id: 'tactics-room',
    level: 'B2',
    icon: '▦',
    title: '战术室讨论',
    subtitle: 'In der Taktikbesprechung',
    description: '分析对手、提出方案并礼貌表达不同意见。',
    setting: '训练基地的战术室里，你和 Michi 一起准备下一场比赛。',
    goals: ['分析比赛问题', '提出带理由的建议', '表达赞同或保留意见'],
    starter: {
      de: 'Unser nächster Gegner verteidigt sehr kompakt. Wo siehst du trotzdem Räume für uns?',
      zh: '我们的下一个对手防守非常紧凑。你觉得我们仍可以在哪里找到空间？'
    },
    steps: [
      {
        targets: ['raum', 'räume', 'flügel', 'außen', 'zwischen'],
        suggestions: ['Auf den Flügeln könnten Räume entstehen.', 'Zwischen Abwehr und Mittelfeld gibt es manchmal Platz.'],
        model: 'Auf den Flügeln könnten Räume entstehen, wenn wir schnell verlagern.',
        success: '分析具体，并且使用了虚拟式表达可能性。',
        hint: '指出“auf den Flügeln”或“zwischen den Linien”的空间。',
        reply: {
          de: 'Sehe ich ähnlich. Wie können wir diese Räume am besten nutzen?',
          zh: '我也有类似看法。我们怎样才能最好地利用这些空间？'
        }
      },
      {
        targets: ['sollten', 'könnten', 'pässe', 'laufen', 'wechseln', 'verlagern'],
        suggestions: ['Wir sollten mit wenigen Kontakten schnell verlagern.', 'Die Außenverteidiger könnten häufiger hinterlaufen.'],
        model: 'Wir sollten schnell verlagern und mit wenigen Kontakten spielen.',
        success: '建议明确，而且给出了可执行的动作。',
        hint: '使用“wir sollten …”或“wir könnten …”提出方案。',
        reply: {
          de: 'Guter Gedanke. Ich würde zusätzlich früh pressen. Oder wäre das zu riskant?',
          zh: '好主意。我还想尽早逼抢。还是说这样风险太大？'
        }
      },
      {
        targets: ['stimme', 'allerdings', 'risiko', 'meiner meinung', 'dagegen'],
        suggestions: ['Ich stimme dir zu, allerdings müssen wir gut absichern.', 'Meiner Meinung nach wäre das zu riskant.'],
        model: 'Ich stimme dir grundsätzlich zu, allerdings müssen wir gut absichern.',
        success: '你既表达了立场，也自然地补充了限制条件。',
        hint: '用“ich stimme zu, allerdings …”或“meiner Meinung nach …”。',
        reply: {
          de: 'Genau. Wenn das Pressing überspielt wird, brauchen wir sofort eine gute Restverteidigung.',
          zh: '没错。如果逼抢被破解，我们必须立刻有良好的后场保护。'
        }
      },
      {
        targets: ['zusammenfassen', 'also', 'plan', 'erstens', 'zweitens'],
        suggestions: ['Also: schnell verlagern, mutig pressen und gut absichern.', 'Unser Plan hat drei Punkte: Breite, Tempo und Absicherung.'],
        model: 'Also: Wir verlagern schnell, pressen mutig und sichern konsequent ab.',
        success: '总结简洁有力，适合真实的战术会议。',
        hint: '用“also”或列举结构概括三项战术重点。',
        reply: {
          de: 'Das ist unser Plan. Jetzt müssen wir ihn auf dem Platz nur noch gemeinsam umsetzen.',
          zh: '这就是我们的计划。现在只需要在球场上一起执行出来。'
        }
      }
    ],
    final: {
      de: 'Gute Analyse. Mit klarer Kommunikation wird das funktionieren.',
      zh: '分析得很好。只要沟通清楚，这个方案就会奏效。'
    }
  }
];
