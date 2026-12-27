(() => {
  const rows = [
    ['konto','B1','banking','das','Konto','[ˈkɔnto]','Nomen','账户','Ich möchte ein neues Konto eröffnen.','我想开一个新账户。'],
    ['ueberweisung','B1','banking','die','Überweisung','[yːbɐˈvaɪ̯zʊŋ]','Nomen','转账；汇款','Die Überweisung dauert zwei Werktage.','转账需要两个工作日。'],
    ['betrag','B1','banking','der','Betrag','[bəˈtʁaːk]','Nomen','金额；数额','Bitte prüfen Sie den Betrag noch einmal.','请再核对一次金额。'],
    ['gebuehr','B1','banking','die','Gebühr','[ɡəˈbyːɐ̯]','Nomen','手续费；费用','Für die Karte fällt eine Gebühr an.','这张卡会产生一笔手续费。'],
    ['vertrag','B1','banking','der','Vertrag','[fɛɐ̯ˈtʁaːk]','Nomen','合同','Lesen Sie den Vertrag vor der Unterschrift.','签字前请阅读合同。'],
    ['kuendigen','B1','banking','','kündigen','[ˈkʏndɪɡn̩]','Verb','解约；辞职；解雇','Ich möchte den Vertrag zum Monatsende kündigen.','我想在月底终止合同。'],
    ['bestaetigen','B1','banking','','bestätigen','[bəˈʃtɛːtɪɡn̩]','Verb','确认；证实','Können Sie den Eingang schriftlich bestätigen?','您能书面确认已经收到吗？'],
    ['frist','B1','banking','die','Frist','[fʁɪst]','Nomen','期限','Die Frist endet am kommenden Freitag.','期限在下周五结束。'],
    ['schulden','B1','banking','die','Schulden','[ˈʃʊldn̩]','Nomen','债务（复数）','Er möchte seine Schulden schnell bezahlen.','他想尽快还清债务。'],
    ['sparen','B1','banking','','sparen','[ˈʃpaːʁən]','Verb','储蓄；节省','Wir sparen jeden Monat einen festen Betrag.','我们每月存一笔固定金额。'],

    ['abteilung','B1','workplace','die','Abteilung','[ˈapˌtaɪ̯lʊŋ]','Nomen','部门','Sie arbeitet in der technischen Abteilung.','她在技术部门工作。'],
    ['verantwortung','B1','workplace','die','Verantwortung','[fɛɐ̯ˈʔantvɔʁtʊŋ]','Nomen','责任','Er übernimmt die Verantwortung für das Projekt.','他承担这个项目的责任。'],
    ['rueckmeldung','B1','workplace','die','Rückmeldung','[ˈʁʏkˌmɛldʊŋ]','Nomen','反馈；回复','Ich freue mich auf Ihre Rückmeldung.','我期待您的回复。'],
    ['vorschlag','B1','workplace','der','Vorschlag','[ˈfoːɐ̯ˌʃlaːk]','Nomen','建议；提议','Ihr Vorschlag klingt sehr praktisch.','您的建议听起来很实用。'],
    ['ergebnis','B1','workplace','das','Ergebnis','[ɛɐ̯ˈɡeːpnɪs]','Nomen','结果','Wir stellen morgen die Ergebnisse vor.','我们明天介绍结果。'],
    ['projekt','B1','workplace','das','Projekt','[pʁoˈjɛkt]','Nomen','项目','Das Projekt muss bis Juni fertig sein.','项目必须在六月前完成。'],
    ['abgabetermin','B1','workplace','der','Abgabetermin','[ˈapɡaːbəˌtɛɐ̯miːn]','Nomen','提交期限','Der Abgabetermin wurde verschoben.','提交期限被推迟了。'],
    ['erledigen','B1','workplace','','erledigen','[ɛɐ̯ˈleːdɪɡn̩]','Verb','完成；处理','Ich erledige die Aufgabe noch heute.','我今天就把任务完成。'],
    ['vereinbaren','B1','workplace','','vereinbaren','[fɛɐ̯ˈʔaɪ̯nbaːʁən]','Verb','约定；协调一致','Wir sollten einen neuen Termin vereinbaren.','我们应该约一个新时间。'],
    ['zuverlaessig','B1','workplace','','zuverlässig','[ˈtsuːfɛɐ̯ˌlɛsɪç]','Adjektiv','可靠的','Sie ist freundlich und sehr zuverlässig.','她很友好，也非常可靠。'],

    ['schaden','B1','home-problem','der','Schaden','[ˈʃaːdn̩]','Nomen','损坏；损失','Der Schaden muss sofort gemeldet werden.','损坏必须立即报告。'],
    ['reparatur','B1','home-problem','die','Reparatur','[ʁepaʁaˈtuːɐ̯]','Nomen','维修','Die Reparatur dauert ungefähr zwei Stunden.','维修大约需要两个小时。'],
    ['heizung','B1','home-problem','die','Heizung','[ˈhaɪ̯tsʊŋ]','Nomen','暖气；供暖设备','Die Heizung funktioniert seit gestern nicht.','暖气从昨天起就不能用了。'],
    ['strom','B1','home-problem','der','Strom','[ʃtʁoːm]','Nomen','电；电流','Am Morgen ist der Strom ausgefallen.','早上停电了。'],
    ['stoerung','B1','home-problem','die','Störung','[ˈʃtøːʁʊŋ]','Nomen','故障；干扰','Der Techniker sucht nach der Störung.','技术人员正在查找故障。'],
    ['melden','B1','home-problem','','melden','[ˈmɛldn̩]','Verb','报告；登记；联系','Bitte melden Sie das Problem dem Vermieter.','请把问题报告给房东。'],
    ['dringend','B1','home-problem','','dringend','[ˈdʁɪŋənt]','Adjektiv','紧急的；迫切的','Wir brauchen dringend einen Handwerker.','我们急需一名维修工。'],
    ['ursache','B1','home-problem','die','Ursache','[ˈuːɐ̯ˌzaxə]','Nomen','原因','Die Ursache des Problems ist noch unklar.','问题的原因还不清楚。'],
    ['loesung','B1','home-problem','die','Lösung','[ˈløːzʊŋ]','Nomen','解决办法；答案','Wir finden bestimmt eine Lösung.','我们一定能找到解决办法。'],
    ['beschaedigt','B1','home-problem','','beschädigt','[bəˈʃɛːdɪçt]','Adjektiv','损坏的','Das Fenster wurde beim Sturm beschädigt.','窗户在暴风雨中损坏了。'],

    ['unterkunft','B1','travel-problem','die','Unterkunft','[ˈʊntɐˌkʊnft]','Nomen','住宿；住处','Die Unterkunft liegt direkt am Bahnhof.','住宿地点就在火车站旁。'],
    ['beschwerde','B1','travel-problem','die','Beschwerde','[bəˈʃveːɐ̯də]','Nomen','投诉；抱怨','Ich möchte eine Beschwerde einreichen.','我想提出投诉。'],
    ['stornieren','B1','travel-problem','','stornieren','[ʃtɔʁˈniːʁən]','Verb','取消预订','Kann ich die Buchung kostenlos stornieren?','我可以免费取消预订吗？'],
    ['erstattung','B1','travel-problem','die','Erstattung','[ɛɐ̯ˈʃtatʊŋ]','Nomen','退款；报销','Die Erstattung erfolgt innerhalb einer Woche.','退款会在一周内完成。'],
    ['reiseversicherung','B1','travel-problem','die','Reiseversicherung','[ˈʁaɪ̯zəfɛɐ̯ˌzɪçəʁʊŋ]','Nomen','旅行保险','Eine Reiseversicherung kann sinnvoll sein.','购买旅行保险可能很有必要。'],
    ['sehenswuerdigkeit','B1','travel-problem','die','Sehenswürdigkeit','[ˈzeːənsˌvʏʁdɪçkaɪ̯t]','Nomen','名胜；景点','Diese Sehenswürdigkeit ist sehr bekannt.','这个景点非常有名。'],
    ['fuehrung','B1','travel-problem','die','Führung','[ˈfyːʁʊŋ]','Nomen','导览；领导','Die Führung durch das Museum beginnt um elf.','博物馆导览十一点开始。'],
    ['auskunft','B1','travel-problem','die','Auskunft','[ˈaʊ̯sˌkʊnft]','Nomen','信息；咨询处','An der Information erhalten Sie eine Auskunft.','您可以在问讯处获取信息。'],
    ['vermutlich','B1','travel-problem','','vermutlich','[fɛɐ̯ˈmuːtlɪç]','Adverb','大概；可能','Der Flug startet vermutlich später.','航班可能会晚些起飞。'],
    ['verfuegbar','B1','travel-problem','','verfügbar','[fɛɐ̯ˈfyːkbaːɐ̯]','Adjektiv','可用的；有货的','Im Hotel ist nur noch ein Zimmer verfügbar.','酒店只剩一个房间可订。'],

    ['standpunkt','B2','media','der','Standpunkt','[ˈʃtantˌpʊŋkt]','Nomen','立场；观点','Sie begründet ihren Standpunkt mit Zahlen.','她用数据论证自己的立场。'],
    ['behauptung','B2','media','die','Behauptung','[bəˈhaʊ̯ptʊŋ]','Nomen','主张；断言','Für diese Behauptung gibt es keinen Beleg.','这个说法没有证据。'],
    ['quelle','B2','media','die','Quelle','[ˈkvɛlə]','Nomen','来源；源头','Prüfen Sie, ob die Quelle zuverlässig ist.','请检查信息来源是否可靠。'],
    ['bericht','B2','media','der','Bericht','[bəˈʁɪçt]','Nomen','报道；报告','Der Bericht fasst die wichtigsten Fakten zusammen.','这篇报道概括了最重要的事实。'],
    ['veroeffentlichen','B2','media','','veröffentlichen','[fɛɐ̯ˈʔœfn̩tlɪçn̩]','Verb','发表；公布','Die Zeitung veröffentlichte ein Interview.','报纸刊登了一篇采访。'],
    ['glaubwuerdig','B2','media','','glaubwürdig','[ˈɡlaʊ̯pˌvʏʁdɪç]','Adjektiv','可信的','Seine Erklärung wirkt glaubwürdig.','他的解释听起来可信。'],
    ['beeinflussen','B2','media','','beeinflussen','[bəˈʔaɪ̯nflʊsn̩]','Verb','影响','Soziale Medien beeinflussen unsere Meinung.','社交媒体影响我们的看法。'],
    ['zustimmen','B2','media','','zustimmen','[ˈtsuːˌʃtɪmən]','Verb','同意；赞同','Ich kann diesem Argument nur teilweise zustimmen.','我只能部分同意这个论点。'],
    ['widersprechen','B2','media','','widersprechen','[ˈviːdɐˌʃpʁɛçn̩]','Verb','反驳；不同意','Mehrere Fachleute widersprechen dieser Aussage.','多位专家反驳这一说法。'],
    ['nachrichtenagentur','B2','media','die','Nachrichtenagentur','[ˈnaːxʁɪçtn̩aɡɛnˌtuːɐ̯]','Nomen','通讯社','Die Meldung stammt von einer Nachrichtenagentur.','这条消息来自一家通讯社。'],

    ['nachhaltigkeit','B2','environment','die','Nachhaltigkeit','[ˈnaːxhaltɪçkaɪ̯t]','Nomen','可持续性','Nachhaltigkeit spielt für das Unternehmen eine große Rolle.','可持续性对这家公司非常重要。'],
    ['verbrauch','B2','environment','der','Verbrauch','[fɛɐ̯ˈbʁaʊ̯x]','Nomen','消耗；消费量','Der Verbrauch von Energie ist gesunken.','能源消耗已经下降。'],
    ['erneuerbar','B2','environment','','erneuerbar','[ɛɐ̯ˈnɔɪ̯ɐbaːɐ̯]','Adjektiv','可再生的','Wir brauchen mehr erneuerbare Energie.','我们需要更多可再生能源。'],
    ['massnahme','B2','environment','die','Maßnahme','[ˈmaːsˌnaːmə]','Nomen','措施','Die Stadt plant neue Maßnahmen gegen Lärm.','市政府计划采取新的降噪措施。'],
    ['reduzieren','B2','environment','','reduzieren','[ʁeduˈtsiːʁən]','Verb','减少；降低','Wir müssen den Plastikverbrauch reduzieren.','我们必须减少塑料消耗。'],
    ['vermeiden','B2','environment','','vermeiden','[fɛɐ̯ˈmaɪ̯dn̩]','Verb','避免','Kurze Autofahrten lassen sich oft vermeiden.','短途开车通常可以避免。'],
    ['abfall','B2','environment','der','Abfall','[ˈapˌfal]','Nomen','废物；垃圾','Der Abfall wird getrennt und recycelt.','垃圾会被分类和回收。'],
    ['ressource','B2','environment','die','Ressource','[ʁeˈsʊʁsə]','Nomen','资源','Wasser ist eine wertvolle Ressource.','水是一种宝贵资源。'],
    ['klimawandel','B2','environment','der','Klimawandel','[ˈkliːmaˌvandl̩]','Nomen','气候变化','Der Klimawandel betrifft alle Regionen.','气候变化影响所有地区。'],
    ['beitragen','B2','environment','','beitragen','[ˈbaɪ̯ˌtʁaːɡn̩]','Verb','作贡献；有助于','Jeder kann zum Umweltschutz beitragen.','每个人都能为环境保护作贡献。'],

    ['vortrag','B2','presentation','der','Vortrag','[ˈfoːɐ̯ˌtʁaːk]','Nomen','报告；演讲','Der Vortrag dauert etwa zwanzig Minuten.','演讲大约持续二十分钟。'],
    ['darstellung','B2','presentation','die','Darstellung','[ˈdaːɐ̯ˌʃtɛlʊŋ]','Nomen','展示；表述','Die grafische Darstellung ist leicht verständlich.','图形展示很容易理解。'],
    ['zusammenhang','B2','presentation','der','Zusammenhang','[tsuˈzamənˌhaŋ]','Nomen','联系；背景关系','Zwischen beiden Faktoren besteht ein Zusammenhang.','两个因素之间存在联系。'],
    ['schwerpunkt','B2','presentation','der','Schwerpunkt','[ˈʃveːɐ̯ˌpʊŋkt]','Nomen','重点；重心','Der Schwerpunkt liegt auf praktischen Beispielen.','重点在实际例子上。'],
    ['erlaeutern','B2','presentation','','erläutern','[ɛɐ̯ˈlɔɪ̯tɐn]','Verb','阐述；说明','Ich möchte die Ergebnisse kurz erläutern.','我想简要说明这些结果。'],
    ['hervorheben','B2','presentation','','hervorheben','[hɛɐ̯ˈfoːɐ̯ˌheːbn̩]','Verb','强调；突出','Die Rednerin hebt drei Punkte hervor.','演讲者强调了三点。'],
    ['beruecksichtigen','B2','presentation','','berücksichtigen','[bəˈʁʏksɪçtɪɡn̩]','Verb','考虑；顾及','Wir müssen alle Kosten berücksichtigen.','我们必须考虑所有成本。'],
    ['voraussetzung','B2','presentation','die','Voraussetzung','[foˈʁaʊ̯sˌzɛtsʊŋ]','Nomen','前提；条件','Gute Sprachkenntnisse sind eine wichtige Voraussetzung.','良好的语言能力是一项重要前提。'],
    ['entwicklung','B2','presentation','die','Entwicklung','[ɛntˈvɪklʊŋ]','Nomen','发展；变化趋势','Die Entwicklung ist deutlich zu erkennen.','这一发展趋势清晰可见。'],
    ['auswirkung','B2','presentation','die','Auswirkung','[ˈaʊ̯sˌvɪʁkʊŋ]','Nomen','影响；后果','Die Entscheidung hat langfristige Auswirkungen.','这一决定具有长期影响。'],

    ['konflikt','B2','negotiation','der','Konflikt','[kɔnˈflɪkt]','Nomen','冲突；矛盾','Der Konflikt sollte offen angesprochen werden.','这个冲突应该公开讨论。'],
    ['kompromiss','B2','negotiation','der','Kompromiss','[kɔmpʁoˈmɪs]','Nomen','妥协；折中方案','Beide Seiten suchen nach einem Kompromiss.','双方都在寻求妥协方案。'],
    ['verhandlung','B2','negotiation','die','Verhandlung','[fɛɐ̯ˈhandlʊŋ]','Nomen','谈判；协商','Die Verhandlungen werden morgen fortgesetzt.','谈判将在明天继续。'],
    ['forderung','B2','negotiation','die','Forderung','[ˈfɔʁdəʁʊŋ]','Nomen','要求；诉求','Die Forderung ist aus ihrer Sicht berechtigt.','在她看来，这项要求是合理的。'],
    ['bedingung','B2','negotiation','die','Bedingung','[bəˈdɪŋʊŋ]','Nomen','条件','Wir akzeptieren das Angebot unter einer Bedingung.','我们在一个条件下接受报价。'],
    ['sachlich','B2','negotiation','','sachlich','[ˈzaxlɪç]','Adjektiv','客观的；就事论事的','Trotz des Konflikts blieb das Gespräch sachlich.','尽管存在冲突，谈话仍然理性客观。'],
    ['ablehnen','B2','negotiation','','ablehnen','[ˈapˌleːnən]','Verb','拒绝；反对','Der Kunde lehnt den ersten Vorschlag ab.','客户拒绝了第一个建议。'],
    ['ueberzeugen','B2','negotiation','','überzeugen','[yːbɐˈtsɔɪ̯ɡn̩]','Verb','说服；使信服','Die Zahlen haben uns überzeugt.','这些数据说服了我们。'],
    ['einigen','B2','negotiation','','sich einigen','[ˈaɪ̯nɪɡn̩]','Verb','达成一致','Wir haben uns auf einen Termin geeinigt.','我们就一个时间达成了一致。'],
    ['entgegenkommen','B2','negotiation','','entgegenkommen','[ɛntˈɡeːɡn̩ˌkɔmən]','Verb','迁就；作出让步','Der Anbieter ist uns beim Preis entgegengekommen.','供应商在价格上向我们作出了让步。'],

    ['forschung','C1','research','die','Forschung','[ˈfɔʁʃʊŋ]','Nomen','研究；科研','Die Forschung konzentriert sich auf neue Materialien.','这项研究聚焦于新材料。'],
    ['erkenntnis','C1','research','die','Erkenntnis','[ɛɐ̯ˈkɛntnɪs]','Nomen','认识；研究发现','Die Studie liefert wichtige neue Erkenntnisse.','这项研究提供了重要的新发现。'],
    ['methode','C1','research','die','Methode','[meˈtoːdə]','Nomen','方法','Die gewählte Methode eignet sich für kleine Gruppen.','所选方法适合小型群体。'],
    ['ansatz','C1','research','der','Ansatz','[ˈanˌzats]','Nomen','方法；思路；起点','Dieser Ansatz verbindet Theorie und Praxis.','这一方法把理论和实践结合起来。'],
    ['beleg','C1','research','der','Beleg','[bəˈleːk]','Nomen','证据；凭证','Für die These fehlen überzeugende Belege.','这个论点缺少有说服力的证据。'],
    ['auswertung','C1','research','die','Auswertung','[ˈaʊ̯sˌveːɐ̯tʊŋ]','Nomen','分析；评估','Die Auswertung der Daten dauert mehrere Wochen.','数据分析需要数周。'],
    ['stichprobe','C1','research','die','Stichprobe','[ˈʃtɪçˌpʁoːbə]','Nomen','样本；抽样', 'Die Stichprobe umfasst fünfhundert Personen.','样本包括五百人。'],
    ['these','C1','research','die','These','[ˈteːzə]','Nomen','论点；命题','Die Autorin überprüft ihre These anhand von Daten.','作者依据数据检验自己的论点。'],
    ['nachweisen','C1','research','','nachweisen','[ˈnaːxˌvaɪ̯zn̩]','Verb','证明；检测出','Ein direkter Zusammenhang ließ sich nicht nachweisen.','无法证明存在直接联系。'],
    ['schlussfolgerung','C1','research','die','Schlussfolgerung','[ˈʃlʊsˌfɔlɡəʁʊŋ]','Nomen','结论；推论','Diese Schlussfolgerung ist gut begründet.','这个结论论证充分。'],

    ['gesetzgebung','C1','policy','die','Gesetzgebung','[ɡəˈzɛtsɡeːbʊŋ]','Nomen','立法；法律体系','Die Gesetzgebung wird regelmäßig angepasst.','相关法律会定期调整。'],
    ['vorschrift','C1','policy','die','Vorschrift','[ˈfoːɐ̯ˌʃʁɪft]','Nomen','规定；条例','Die neuen Vorschriften gelten ab Januar.','新规定从一月起生效。'],
    ['genehmigung','C1','policy','die','Genehmigung','[ɡəˈneːmɪɡʊŋ]','Nomen','许可；批准','Für den Umbau ist eine Genehmigung erforderlich.','改建需要获得许可。'],
    ['anspruch','C1','policy','der','Anspruch','[ˈanˌʃpʁʊx]','Nomen','权利；要求；标准','Beschäftigte haben Anspruch auf Urlaub.','雇员享有休假权。'],
    ['verpflichtung','C1','policy','die','Verpflichtung','[fɛɐ̯ˈpflɪçtʊŋ]','Nomen','义务；承诺','Aus dem Vertrag ergeben sich mehrere Verpflichtungen.','这份合同产生多项义务。'],
    ['verstoss','C1','policy','der','Verstoß','[fɛɐ̯ˈʃtoːs]','Nomen','违反；违规行为','Ein Verstoß kann eine Geldstrafe zur Folge haben.','违规可能导致罚款。'],
    ['verfahren','C1','policy','das','Verfahren','[fɛɐ̯ˈfaːʁən]','Nomen','程序；方法；诉讼','Das Verfahren kann mehrere Monate dauern.','这一程序可能持续数月。'],
    ['zustaendig','C1','policy','','zuständig','[ˈtsuːˌʃtɛndɪç]','Adjektiv','负责的；有管辖权的','Welche Behörde ist dafür zuständig?','哪个部门对此负责？'],
    ['umsetzen','C1','policy','','umsetzen','[ˈʊmˌzɛtsn̩]','Verb','实施；转化','Die Richtlinie muss national umgesetzt werden.','该指令必须在国家层面实施。'],
    ['gewaehrleisten','C1','policy','','gewährleisten','[ɡəˈvɛːɐ̯laɪ̯stn̩]','Verb','保障；确保','Die Regelung soll mehr Sicherheit gewährleisten.','这项规定旨在保障更高的安全性。'],

    ['wirtschaft','C1','economy','die','Wirtschaft','[ˈvɪʁtʃaft]','Nomen','经济；工商界','Die Wirtschaft wächst langsamer als erwartet.','经济增长慢于预期。'],
    ['wettbewerb','C1','economy','der','Wettbewerb','[ˈvɛtbəˌvɛʁp]','Nomen','竞争；竞赛','Starker Wettbewerb kann Innovationen fördern.','激烈竞争可以促进创新。'],
    ['nachfrage','C1','economy','die','Nachfrage','[ˈnaːxˌfʁaːɡə]','Nomen','需求','Die Nachfrage nach Fachkräften steigt.','对专业人才的需求正在上升。'],
    ['umsatz','C1','economy','der','Umsatz','[ˈʊmˌzats]','Nomen','营业额；销售额','Der Umsatz ist im letzten Quartal gestiegen.','上季度营业额有所增长。'],
    ['fachkraft','C1','economy','die','Fachkraft','[ˈfaxˌkʁaft]','Nomen','专业人才；技术人员','Viele Betriebe suchen qualifizierte Fachkräfte.','许多企业正在寻找合格的专业人才。'],
    ['beschaeftigung','C1','economy','die','Beschäftigung','[bəˈʃɛftɪɡʊŋ]','Nomen','就业；工作；活动','Die Beschäftigung hat leicht zugenommen.','就业人数略有增加。'],
    ['unternehmen','C1','economy','das','Unternehmen','[ʊntɐˈneːmən]','Nomen','企业；公司','Das Unternehmen investiert in neue Technologien.','这家公司投资新技术。'],
    ['investition','C1','economy','die','Investition','[ɪnvɛstiˈtsi̯oːn]','Nomen','投资','Die Investition soll langfristig Arbeitsplätze sichern.','这项投资旨在长期保障就业岗位。'],
    ['foerdern','C1','economy','','fördern','[ˈfœʁdɐn]','Verb','促进；资助','Der Staat fördert kleine und mittlere Unternehmen.','国家扶持中小企业。'],
    ['sinken','C1','economy','','sinken','[ˈzɪŋkn̩]','Verb','下降；下沉','Die Kosten sind deutlich gesunken.','成本明显下降了。'],

    ['gesellschaft','C1','society','die','Gesellschaft','[ɡəˈzɛlʃaft]','Nomen','社会；公司；交往','Die Gesellschaft verändert sich ständig.','社会在不断变化。'],
    ['vielfalt','C1','society','die','Vielfalt','[ˈfiːlˌfalt]','Nomen','多样性','Kulturelle Vielfalt bereichert das Zusammenleben.','文化多样性丰富了共同生活。'],
    ['gleichberechtigung','C1','society','die','Gleichberechtigung','[ˈɡlaɪ̯çbəˌʁɛçtɪɡʊŋ]','Nomen','平等权利','Gleichberechtigung bleibt ein wichtiges Ziel.','平等权利仍是一项重要目标。'],
    ['vorurteil','C1','society','das','Vorurteil','[ˈfoːɐ̯ˌʔʊʁtaɪ̯l]','Nomen','偏见','Direkter Kontakt kann Vorurteile abbauen.','直接接触可以消除偏见。'],
    ['zugehoerigkeit','C1','society','die','Zugehörigkeit','[ˈtsuːɡəhøːʁɪçkaɪ̯t]','Nomen','归属；隶属','Sprache kann ein Gefühl von Zugehörigkeit schaffen.','语言可以带来归属感。'],
    ['wandel','C1','society','der','Wandel','[ˈvandl̩]','Nomen','变迁；转变','Der digitale Wandel verändert die Arbeitswelt.','数字化转型正在改变职场。'],
    ['wahrnehmung','C1','society','die','Wahrnehmung','[ˈvaːɐ̯ˌneːmʊŋ]','Nomen','感知；看法','Medien prägen unsere Wahrnehmung der Realität.','媒体塑造我们对现实的认知。'],
    ['vermitteln','C1','society','','vermitteln','[fɛɐ̯ˈmɪtl̩n]','Verb','传达；调解；介绍','Die Ausstellung vermittelt ein differenziertes Bild.','展览传达了一幅多层面的图景。'],
    ['auseinandersetzen','C1','society','','sich auseinandersetzen','[aʊ̯sʔaɪ̯ˈnandɐˌzɛtsn̩]','Verb','深入探讨；应对','Wir müssen uns kritisch mit dem Thema auseinandersetzen.','我们必须批判性地探讨这个主题。'],
    ['gesellschaftlich','C1','society','','gesellschaftlich','[ɡəˈzɛlʃaftlɪç]','Adjektiv','社会的；社会层面的','Das Problem hat eine gesellschaftliche Dimension.','这个问题具有社会层面的维度。']
  ];

  window.WORDS.push(...rows.map(([id, level, scene, article, word, phonetic, pos, zh, example, exampleZh]) => ({
    id, level, scene, article, word, phonetic, pos, zh, example, exampleZh
  })));

  const line = (speaker, speakerZh, de, zh) => ({speaker, speakerZh, de, zh});
  const phrase = (de, zh) => ({de, zh});
  const question = (prompt, promptZh, options, answer, explanation) => ({prompt, promptZh, options, answer, explanation});

  const advancedScenes = [
    {
      id:'banking', level:'B1', icon:'银', title:'银行账户与合同', subtitle:'Bank & Vertrag', description:'开户、了解费用、办理转账并确认合同期限。',
      wordIds:['konto','ueberweisung','betrag','gebuehr','vertrag','kuendigen','bestaetigen','frist','schulden','sparen'],
      dialogue:[
        line('Kundin','客户','Guten Tag, ich möchte ein Girokonto eröffnen.','您好，我想开一个活期账户。'),
        line('Berater','银行顾问','Gern. Das Konto kostet monatlich fünf Euro Gebühr.','好的。这个账户每月收取五欧元费用。'),
        line('Kundin','客户','Wie lange ist der Vertrag gültig und welche Kündigungsfrist gilt?','合同有效期多长，适用什么解约期限？'),
        line('Berater','银行顾问','Sie können jederzeit mit einer Frist von vier Wochen kündigen.','您可以随时解约，提前四周通知即可。'),
        line('Kundin','客户','Kann ich größere Beträge auch online überweisen?','较大的金额我也可以在线转账吗？'),
        line('Berater','银行顾问','Ja. Nach der Eröffnung erhalten Sie eine schriftliche Bestätigung.','可以。开户后您会收到书面确认。')
      ],
      phrases:[phrase('Ich möchte ein Konto eröffnen.','我想开一个账户。'),phrase('Welche Gebühren fallen an?','会产生哪些费用？'),phrase('Wie kann ich den Vertrag kündigen?','我怎样解除合同？')],
      questions:[question('Wie hoch ist die monatliche Gebühr?','每月费用是多少？',['Drei Euro','Fünf Euro','Zehn Euro'],1,'账户每月收取五欧元。'),question('Wann erhält die Kundin eine Bestätigung?','客户什么时候会收到确认？',['Vor dem Gespräch','Nach der Kontoeröffnung','Erst nach einem Jahr'],1,'开户完成后银行会发出书面确认。')]
    },
    {
      id:'workplace', level:'B1', icon:'职', title:'项目会议与反馈', subtitle:'Projektbesprechung', description:'汇报结果、分配责任、提出方案并商定截止日期。',
      wordIds:['abteilung','verantwortung','rueckmeldung','vorschlag','ergebnis','projekt','abgabetermin','erledigen','vereinbaren','zuverlaessig'],
      dialogue:[
        line('Teamleiterin','团队主管','Wie weit sind wir mit dem Projekt?','我们的项目进展到哪里了？'),
        line('Mitarbeiter','员工','Die ersten Ergebnisse sind gut, aber zwei Aufgaben sind noch nicht erledigt.','第一批结果不错，但还有两项任务尚未完成。'),
        line('Teamleiterin','团队主管','Wer ist für die technische Prüfung verantwortlich?','谁负责技术检查？'),
        line('Mitarbeiter','员工','Ich übernehme sie. Mein Vorschlag wäre, die Frist um zwei Tage zu verschieben.','我来负责。我的建议是把截止日期推迟两天。'),
        line('Teamleiterin','团队主管','Einverstanden. Unser gemeinsames Ziel bleibt die Veröffentlichung am Freitag.','同意。我们的共同目标仍是在星期五发布。'),
        line('Mitarbeiter','员工','Danke. Ich gebe Ihnen morgen eine Rückmeldung.','谢谢。我明天给您反馈。')
      ],
      phrases:[phrase('Wer ist dafür verantwortlich?','谁对此负责？'),phrase('Mein Vorschlag wäre, …','我的建议是……'),phrase('Ich gebe Ihnen morgen Rückmeldung.','我明天给您反馈。')],
      questions:[question('Warum soll die Frist verschoben werden?','为什么要推迟截止日期？',['Zwei Aufgaben sind noch offen.','Das Team hat Urlaub.','Das Ziel wurde geändert.'],0,'还有两项任务没有完成。'),question('Wann gibt der Mitarbeiter Rückmeldung?','员工什么时候给反馈？',['Heute Abend','Morgen','Am Freitag'],1,'他承诺明天反馈。')]
    },
    {
      id:'home-problem', level:'B1', icon:'修', title:'住房报修与处理', subtitle:'Schaden & Reparatur', description:'报告故障、描述损坏、预约维修并追问原因。',
      wordIds:['schaden','reparatur','heizung','strom','stoerung','melden','dringend','ursache','loesung','beschaedigt'],
      dialogue:[
        line('Mieter','租客','Guten Morgen, ich möchte einen dringenden Schaden melden.','早上好，我想报告一个紧急故障。'),
        line('Hausverwaltung','物业管理','Was ist passiert?','发生了什么？'),
        line('Mieter','租客','Die Heizung ist ausgefallen und ein Fenster schließt nicht mehr.','暖气坏了，而且有一扇窗户关不上了。'),
        line('Hausverwaltung','物业管理','Wir schicken heute einen Handwerker. Können wir einen Termin um vier Uhr vereinbaren?','我们今天派维修工过去。可以约在四点吗？'),
        line('Mieter','租客','Ja. Wissen Sie schon, was die Ursache sein könnte?','可以。您知道可能是什么原因吗？'),
        line('Hausverwaltung','物业管理','Das prüft der Handwerker. Die Reparatur wird für Sie kostenlos sein.','维修工会检查。此次维修对您免费。')
      ],
      phrases:[phrase('Ich möchte einen Schaden melden.','我想报告一处损坏。'),phrase('Die Heizung ist ausgefallen.','暖气坏了。'),phrase('Wann kann jemand zur Reparatur kommen?','什么时候能有人来维修？')],
      questions:[question('Welche zwei Probleme gibt es?','住房里有哪两个问题？',['Heizung und Fenster','Tür und Wasser','Strom und Dach'],0,'暖气坏了，窗户也关不上。'),question('Wer prüft die Ursache?','谁来检查故障原因？',['Der Mieter','Der Handwerker','Die Nachbarin'],1,'维修工会检查原因。')]
    },
    {
      id:'travel-problem', level:'B1', icon:'旅', title:'旅行变更与投诉', subtitle:'Reiseproblem', description:'处理预订变更、提出投诉、申请退款并寻找替代方案。',
      wordIds:['unterkunft','beschwerde','stornieren','erstattung','reiseversicherung','sehenswuerdigkeit','fuehrung','auskunft','vermutlich','verfuegbar'],
      dialogue:[
        line('Reisender','旅客','Guten Tag, ich habe eine Beschwerde zu meiner Reservierung.','您好，我要投诉我的预订。'),
        line('Mitarbeiterin','工作人员','Was stimmt mit der Unterkunft nicht?','住宿有什么问题？'),
        line('Reisender','旅客','Das Zimmer ist nicht wie beschrieben und sehr weit vom Zentrum entfernt.','房间与描述不符，而且离市中心很远。'),
        line('Mitarbeiterin','工作人员','Ein anderes Hotel ist noch verfügbar. Möchten Sie umbuchen?','还有另一家酒店有空房。您想改订吗？'),
        line('Reisender','旅客','Nein, ich möchte stornieren. Wird mir der Betrag vollständig erstattet?','不，我想取消。金额会全额退给我吗？'),
        line('Mitarbeiterin','工作人员','Ja. Ich storniere auch den gebuchten Ausflug und schicke Ihnen einen Reiseführer als Entschuldigung.','会的。我也会取消已订的游览，并寄给您一本旅行指南作为致歉。')
      ],
      phrases:[phrase('Ich habe eine Beschwerde.','我要投诉。'),phrase('Ist noch eine Unterkunft verfügbar?','还有住宿可订吗？'),phrase('Wird mir der Betrag erstattet?','款项会退给我吗？')],
      questions:[question('Warum gefällt dem Reisenden das Zimmer nicht?','旅客为什么不满意房间？',['Es ist zu teuer.','Es entspricht nicht der Beschreibung.','Es hat kein Frühstück.'],1,'房间与预订页面的描述不符。'),question('Was wird zusätzlich storniert?','还有什么会被一并取消？',['Der Reiseführer','Der Ausflug','Der Zug'],1,'工作人员还会取消预订的游览。')]
    },
    {
      id:'media', level:'B2', icon:'媒', title:'新闻与信息核查', subtitle:'Medien & Quellen', description:'判断信息来源、核实说法并在编辑部表达立场。',
      wordIds:['standpunkt','behauptung','quelle','bericht','veroeffentlichen','glaubwuerdig','beeinflussen','zustimmen','widersprechen','nachrichtenagentur'],
      dialogue:[
        line('Redakteurin','编辑','Ist die Quelle für diesen Bericht glaubwürdig?','这篇报道的来源可靠吗？'),
        line('Reporter','记者','Ich habe gründlich recherchiert, aber eine Behauptung ist noch nicht nachgewiesen.','我进行了深入调查，但有一项说法尚未得到证实。'),
        line('Redakteurin','编辑','Dann sollten wir den Bericht noch nicht veröffentlichen.','那我们暂时不应该发布这篇报道。'),
        line('Reporter','记者','Dem stimme ich zu. Ich bitte das Unternehmen um eine Stellungnahme.','我同意。我会请该公司发表回应。'),
        line('Redakteurin','编辑','Gut. Wenn es widerspricht, müssen wir beide Positionen darstellen.','好。如果该公司反驳，我们必须呈现双方立场。'),
        line('Reporter','记者','Ich prüfe außerdem, ob unabhängige Quellen die Zahlen bestätigen.','我还会核查独立来源是否能证实这些数字。')
      ],
      phrases:[phrase('Wie glaubwürdig ist diese Quelle?','这个来源有多可靠？'),phrase('Diese Behauptung ist nicht nachgewiesen.','这一说法尚未得到证实。'),phrase('Dazu möchte ich Stellung nehmen.','我想就此表态。')],
      questions:[question('Warum wird der Bericht noch nicht veröffentlicht?','为什么报道暂时不发布？',['Eine Behauptung ist nicht belegt.','Der Reporter ist im Urlaub.','Es gibt keine Zahlen.'],0,'其中一项说法还缺少证据。'),question('Wen kontaktiert der Reporter?','记者将联系谁？',['Die Polizei','Das Unternehmen','Die Leser'],1,'记者会请涉事公司发表回应。')]
    },
    {
      id:'environment', level:'B2', icon:'绿', title:'环保与城市方案', subtitle:'Umwelt & Nachhaltigkeit', description:'讨论可持续措施、资源消耗和可再生能源。',
      wordIds:['nachhaltigkeit','verbrauch','erneuerbar','massnahme','reduzieren','vermeiden','abfall','ressource','klimawandel','beitragen'],
      dialogue:[
        line('Bürgermeisterin','市长','Welche Maßnahmen helfen uns, nachhaltiger zu werden?','哪些措施能帮助我们变得更可持续？'),
        line('Experte','专家','Wir sollten den Energieverbrauch reduzieren und erneuerbare Energien ausbauen.','我们应该降低能源消耗，并扩大可再生能源。'),
        line('Bürgerin','市民','Wie können Haushalte ihre Ressourcen besser nutzen?','家庭怎样才能更好地利用资源？'),
        line('Experte','专家','Produkte länger zu verwenden und Abfälle richtig zu entsorgen, hat eine große Wirkung.','延长产品使用时间并正确处理垃圾会产生很大作用。'),
        line('Bürgermeisterin','市长','Welche Auswirkungen hat der Klimawandel bereits auf unsere Stadt?','气候变化已经对本市产生了哪些影响？'),
        line('Experte','专家','Hitzewellen treten häufiger auf. Deshalb brauchen wir mehr Bäume und Grünflächen.','热浪出现得更频繁。因此我们需要更多树木和绿地。')
      ],
      phrases:[phrase('Wir müssen den Verbrauch reduzieren.','我们必须降低消耗。'),phrase('Welche Maßnahme wäre besonders wirksam?','哪项措施会特别有效？'),phrase('Das hat positive Auswirkungen auf die Umwelt.','这对环境有积极影响。')],
      questions:[question('Welche Energie soll ausgebaut werden?','应该扩大哪种能源？',['Erneuerbare Energie','Kohleenergie','Keine Energie'],0,'专家建议发展可再生能源。'),question('Warum braucht die Stadt mehr Bäume?','城市为什么需要更多树木？',['Wegen häufigerer Hitzewellen','Wegen des Verkehrs','Wegen der Miete'],0,'气候变化使热浪更加频繁。')]
    },
    {
      id:'presentation', level:'B2', icon:'讲', title:'演讲与数据说明', subtitle:'Präsentation', description:'组织演讲、解释数据、突出结论并回答问题。',
      wordIds:['vortrag','darstellung','zusammenhang','schwerpunkt','erlaeutern','hervorheben','beruecksichtigen','voraussetzung','entwicklung','auswirkung'],
      dialogue:[
        line('Referentin','演讲者','Zuerst stelle ich die Entwicklung der letzten fünf Jahre dar.','首先我展示过去五年的发展。'),
        line('Zuhörer','听众','Auf welchen Daten beruht Ihre Präsentation?','您的演讲基于哪些数据？'),
        line('Referentin','演讲者','Wir haben aktuelle Kundendaten ausgewertet. Dabei zeigt sich ein klarer Zusammenhang.','我们分析了最新客户数据，其中显示出明确关联。'),
        line('Zuhörer','听众','Können Sie diesen Zusammenhang an einem Beispiel erläutern?','您能用一个例子解释这种关联吗？'),
        line('Referentin','演讲者','Gern. Ich möchte besonders hervorheben, dass jüngere Kunden mobile Angebote bevorzugen.','可以。我特别想强调，年轻客户更偏爱移动端服务。'),
        line('Zuhörer','听众','Welche Schlussfolgerung ziehen Sie daraus?','您从中得出什么结论？')
      ],
      phrases:[phrase('Ich möchte drei Punkte hervorheben.','我想强调三点。'),phrase('Die Daten zeigen einen klaren Zusammenhang.','数据表明存在明确关联。'),phrase('Daraus lässt sich folgende Schlussfolgerung ziehen.','由此可以得出以下结论。')],
      questions:[question('Welche Daten wurden ausgewertet?','分析了哪些数据？',['Kundendaten','Wetterdaten','Verkehrsdaten'],0,'演讲者使用了最新客户数据。'),question('Was bevorzugen jüngere Kunden?','年轻客户更偏爱什么？',['Gedruckte Kataloge','Mobile Angebote','Längere Verträge'],1,'分析显示年轻客户更偏爱移动端服务。')]
    },
    {
      id:'negotiation', level:'B2', icon:'谈', title:'商务谈判与妥协', subtitle:'Verhandlung', description:'讨论报价和交付条件，提出让步并达成协议。',
      wordIds:['konflikt','kompromiss','verhandlung','forderung','bedingung','sachlich','ablehnen','ueberzeugen','einigen','entgegenkommen'],
      dialogue:[
        line('Einkäuferin','采购方','Ihr Angebot ist interessant, aber der Preis liegt über unserem Budget.','你们的报价很有吸引力，但价格超出了我们的预算。'),
        line('Lieferant','供应商','Bei einer größeren Bestellung können wir einen Nachlass von acht Prozent anbieten.','如果订单量更大，我们可以提供百分之八的折扣。'),
        line('Einkäuferin','采购方','Dafür fordern wir eine zuverlässige Lieferung innerhalb von zwei Wochen.','为此我们要求在两周内可靠交货。'),
        line('Lieferant','供应商','Unter dieser Bedingung könnten wir uns auf drei Wochen einigen.','在这个条件下，我们可以协商为三周。'),
        line('Einkäuferin','采购方','Als Kompromiss akzeptieren wir zweieinhalb Wochen.','作为折中，我们接受两周半。'),
        line('Lieferant','供应商','Einverstanden. Ich schicke Ihnen die Vereinbarung noch heute.','同意。我今天就把协议发给您。')
      ],
      phrases:[phrase('Unter welcher Bedingung wäre das möglich?','在什么条件下可以做到？'),phrase('Können Sie uns einen Nachlass anbieten?','您能给我们折扣吗？'),phrase('Darauf können wir uns einigen.','我们可以就此达成一致。')],
      questions:[question('Wie hoch ist der angebotene Nachlass?','供应商提出多少折扣？',['Fünf Prozent','Acht Prozent','Zehn Prozent'],1,'大订单可获得百分之八的折扣。'),question('Auf welche Lieferzeit einigen sie sich?','双方最终同意多长交货期？',['Zwei Wochen','Zweieinhalb Wochen','Vier Wochen'],1,'双方以两周半作为折中方案。')]
    },
    {
      id:'research', level:'C1', icon:'研', title:'研究方法与结论', subtitle:'Forschung & Studie', description:'介绍研究设计、样本、分析结果和论文论证。',
      wordIds:['forschung','erkenntnis','methode','ansatz','beleg','auswertung','stichprobe','these','nachweisen','schlussfolgerung'],
      dialogue:[
        line('Professorin','教授','Welche These möchten Sie in Ihrer Studie untersuchen?','您想在研究中检验什么论点？'),
        line('Doktorand','博士生','Ich untersuche, wie digitale Medien das Lernverhalten beeinflussen.','我研究数字媒体如何影响学习行为。'),
        line('Professorin','教授','Welche Methode und welche Stichprobe verwenden Sie?','您采用什么方法和什么样本？'),
        line('Doktorand','博士生','Wir befragen fünfhundert Studierende und werten ihre Lerndaten aus.','我们调查五百名大学生，并分析他们的学习数据。'),
        line('Professorin','教授','Lassen sich Ihre ersten Erkenntnisse statistisch belegen?','您的初步发现能用统计数据证明吗？'),
        line('Doktorand','博士生','Teilweise. Für eine eindeutige Folgerung brauchen wir noch eine zweite Erhebung.','部分可以。要得出明确结论，我们还需要进行第二次调查。')
      ],
      phrases:[phrase('Die Studie untersucht die Frage, ob …','该研究探讨是否……的问题。'),phrase('Die Ergebnisse lassen sich statistisch belegen.','结果可以用统计数据证明。'),phrase('Daraus ergibt sich folgende Folgerung.','由此得出以下结论。')],
      questions:[question('Wie groß ist die Stichprobe?','样本规模是多少？',['Fünfzig Personen','Fünfhundert Studierende','Fünftausend Schüler'],1,'研究调查五百名大学生。'),question('Warum ist eine zweite Erhebung nötig?','为什么需要第二次调查？',['Für eine eindeutige Folgerung','Für eine neue These','Für weniger Daten'],0,'现有结果还不足以得出明确结论。')]
    },
    {
      id:'policy', level:'C1', icon:'政', title:'政策、法规与审批', subtitle:'Politik & Verwaltung', description:'讨论主管机关、审批流程、法规落实和公共保障。',
      wordIds:['gesetzgebung','vorschrift','genehmigung','anspruch','verpflichtung','verstoss','verfahren','zustaendig','umsetzen','gewaehrleisten'],
      dialogue:[
        line('Unternehmerin','企业经营者','Welche Behörde ist für die Genehmigung zuständig?','哪个主管机关负责审批？'),
        line('Sachbearbeiter','办事员','Das Umweltamt führt das Verfahren durch.','环保局负责办理该程序。'),
        line('Unternehmerin','企业经营者','Welche Vorschriften und Richtlinien müssen wir beachten?','我们必须遵守哪些规定和指导方针？'),
        line('Sachbearbeiter','办事员','Die neue Verordnung muss vollständig umgesetzt werden.','新条例必须得到全面落实。'),
        line('Unternehmerin','企业经营者','Welche Folgen hätte ein Verstoß?','违规会有什么后果？'),
        line('Sachbearbeiter','办事员','Es droht ein Bußgeld. Die Regeln sollen den Schutz der Bevölkerung gewährleisten.','可能会被罚款。这些规则旨在保障公众安全。')
      ],
      phrases:[phrase('Welche Behörde ist dafür zuständig?','哪个主管机关对此负责？'),phrase('Wie läuft das Genehmigungsverfahren ab?','审批流程是怎样的？'),phrase('Die Richtlinie muss vollständig umgesetzt werden.','该指导方针必须得到全面落实。')],
      questions:[question('Welche Behörde führt das Verfahren durch?','哪个机关负责办理程序？',['Das Finanzamt','Das Umweltamt','Die Universität'],1,'环保局负责审批程序。'),question('Was kann bei einem Verstoß passieren?','违规可能会怎样？',['Es droht ein Bußgeld.','Die Miete sinkt.','Die Genehmigung wird schneller.'],0,'违反规定可能面临罚款。')]
    },
    {
      id:'economy', level:'C1', icon:'经', title:'经济形势与企业战略', subtitle:'Wirtschaft & Unternehmen', description:'分析需求、竞争、营业额、就业与长期投资。',
      wordIds:['wirtschaft','wettbewerb','nachfrage','umsatz','fachkraft','beschaeftigung','unternehmen','investition','foerdern','sinken'],
      dialogue:[
        line('Analystin','分析师','Wie hat sich der Umsatz im letzten Quartal entwickelt?','上季度营业额走势如何？'),
        line('Geschäftsführer','总经理','Er ist gestiegen, obwohl die allgemeine Nachfrage leicht gesunken ist.','尽管总体需求略有下降，营业额仍有所增长。'),
        line('Analystin','分析师','Wie reagiert das Unternehmen auf den stärkeren Wettbewerb?','公司如何应对更激烈的竞争？'),
        line('Geschäftsführer','总经理','Wir planen eine langfristige Investition in klimafreundliche Technologien.','我们计划对环保技术进行长期投资。'),
        line('Analystin','分析师','Fehlen Ihnen dafür qualifizierte Fachkräfte?','你们是否缺少相应的专业人才？'),
        line('Geschäftsführer','总经理','Ja. Staatliche Förderung könnte zusätzliche Beschäftigung ermöglichen.','是的。国家扶持可以创造更多就业。')
      ],
      phrases:[phrase('Die Nachfrage ist leicht gesunken.','需求略有下降。'),phrase('Das Unternehmen steht unter starkem Wettbewerbsdruck.','公司面临强大竞争压力。'),phrase('Die Investition sichert langfristig Arbeitsplätze.','这项投资长期保障就业岗位。')],
      questions:[question('Was ist mit dem Umsatz passiert?','营业额发生了什么变化？',['Er ist gestiegen.','Er ist stark gesunken.','Er blieb immer gleich.'],0,'上季度营业额有所增长。'),question('Worin will das Unternehmen investieren?','公司想投资什么？',['In klimafreundliche Technologien','In neue Restaurants','In Reiseführer'],0,'公司计划投资环保技术。')]
    },
    {
      id:'society', level:'C1', icon:'社', title:'社会变化与多样性', subtitle:'Gesellschaft & Vielfalt', description:'探讨平等、偏见、归属感、媒体影响与数字化转型。',
      wordIds:['gesellschaft','vielfalt','gleichberechtigung','vorurteil','zugehoerigkeit','wandel','wahrnehmung','vermitteln','auseinandersetzen','gesellschaftlich'],
      dialogue:[
        line('Moderatorin','主持人','Wie verändert der digitale Wandel unsere Gesellschaft?','数字化转型如何改变我们的社会？'),
        line('Soziologe','社会学家','Er beeinflusst Arbeit, Bildung und unser Gefühl der Zugehörigkeit.','它影响工作、教育以及我们的归属感。'),
        line('Moderatorin','主持人','Welche Rolle spielen Medien für unsere Wahrnehmung von Vielfalt?','媒体对我们理解多样性起什么作用？'),
        line('Soziologe','社会学家','Sie können ein differenziertes Bild vermitteln, aber auch Vorurteile verstärken.','媒体可以传递多元图景，也可能强化偏见。'),
        line('Moderatorin','主持人','Wie erreichen wir mehr gesellschaftliche Gleichberechtigung?','我们怎样实现更高程度的社会平等？'),
        line('Soziologe','社会学家','Wir müssen uns kritisch mit Benachteiligung auseinandersetzen und gleiche Chancen schaffen.','我们必须批判性地审视不利待遇，并创造平等机会。')
      ],
      phrases:[phrase('Wir müssen uns kritisch damit auseinandersetzen.','我们必须对此进行批判性探讨。'),phrase('Medien prägen unsere Wahrnehmung.','媒体塑造我们的认知。'),phrase('Vielfalt stärkt den gesellschaftlichen Zusammenhalt.','多样性增强社会凝聚力。')],
      questions:[question('Was können Medien laut dem Soziologen verstärken?','社会学家认为媒体可能强化什么？',['Vorurteile','Investitionen','Genehmigungen'],0,'媒体既能展示多样性，也可能强化偏见。'),question('Was ist für mehr Gleichberechtigung nötig?','实现更多平等需要什么？',['Gleiche Chancen schaffen','Weniger Bildung anbieten','Vielfalt vermeiden'],0,'需要反思不利待遇并创造平等机会。')]
    }
  ];

  window.SCENES.push(...advancedScenes);
})();
