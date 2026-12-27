// Additional A1 sentence frames keep early daily practice varied before higher levels unlock.
window.PATTERNS.push(
  {id:'daily-a1-aus', level:'A1', pattern:'Ich komme aus ...', zh:'我来自……', note:'来自国家或城市时常用 aus。', example:'Ich komme aus China.', exampleZh:'我来自中国。'},
  {id:'daily-a1-wohnen', level:'A1', pattern:'Ich wohne in ...', zh:'我住在……', note:'用 in 加地点说明居住地。', example:'Ich wohne in Berlin.', exampleZh:'我住在柏林。'},
  {id:'daily-a1-seit', level:'A1', pattern:'Ich lerne seit ...', zh:'我学习……已经……', note:'seit 加时间段表示从过去持续到现在。', example:'Ich lerne seit einem Jahr Deutsch.', exampleZh:'我学德语已经一年了。'},
  {id:'daily-a1-brauchen', level:'A1', pattern:'Ich brauche ...', zh:'我需要……', note:'brauchen 后通常接第四格宾语。', example:'Ich brauche heute mehr Zeit.', exampleZh:'我今天需要更多时间。'},
  {id:'daily-a1-mag', level:'A1', pattern:'Ich mag ...', zh:'我喜欢……', note:'mag 是 mögen 与 ich 搭配的形式。', example:'Ich mag Kaffee und Tee.', exampleZh:'我喜欢咖啡和茶。'},
  {id:'daily-a1-kann', level:'A1', pattern:'Ich kann ...', zh:'我会……；我能……', note:'情态动词 kann 后的主要动词放在句末。', example:'Ich kann ein bisschen Deutsch sprechen.', exampleZh:'我会说一点德语。'},
  {id:'daily-a1-darf', level:'A1', pattern:'Darf ich ...?', zh:'我可以……吗？', note:'用于礼貌地征求许可。', example:'Darf ich hier sitzen?', exampleZh:'我可以坐这里吗？'},
  {id:'daily-a1-muss', level:'A1', pattern:'Ich muss ...', zh:'我必须……', note:'muss 后接动词原形，放到句末。', example:'Ich muss morgen früh arbeiten.', exampleZh:'我明天必须早起工作。'},
  {id:'daily-a1-gibt', level:'A1', pattern:'Es gibt ...', zh:'有……；存在……', note:'es gibt 后通常接第四格名词。', example:'Hier gibt es einen Supermarkt.', exampleZh:'这里有一家超市。'},
  {id:'daily-a1-uhr', level:'A1', pattern:'Wie spät ist es?', zh:'现在几点？', note:'询问时间的常用句。', example:'Wie spät ist es jetzt?', exampleZh:'现在几点了？'},
  {id:'daily-a1-wann', level:'A1', pattern:'Wann beginnt ...?', zh:'……什么时候开始？', note:'Wann 询问时间，变位动词紧随其后。', example:'Wann beginnt der Kurs?', exampleZh:'课程什么时候开始？'},
  {id:'daily-a1-mit', level:'A1', pattern:'Ich fahre mit ...', zh:'我乘……出行', note:'交通工具前常用 mit 加第三格。', example:'Ich fahre mit dem Bus.', exampleZh:'我乘公交车。'},
  {id:'daily-a1-hast', level:'A1', pattern:'Hast du ...?', zh:'你有……吗？', note:'一般疑问句以变位动词开头。', example:'Hast du heute Zeit?', exampleZh:'你今天有时间吗？'},
  {id:'daily-a1-treffen', level:'A1', pattern:'Wir treffen uns ...', zh:'我们约在……见面', note:'sich treffen 是反身动词，wir 对应 uns。', example:'Wir treffen uns morgen im Café.', exampleZh:'我们明天在咖啡馆见面。'},
  {id:'daily-a1-gern', level:'A1', pattern:'Ich hätte gern ...', zh:'我想要……', note:'点单时很常用的礼貌表达。', example:'Ich hätte gern ein Wasser, bitte.', exampleZh:'我想要一杯水，谢谢。'},
  {id:'daily-a1-haben-sie', level:'A1', pattern:'Haben Sie ...?', zh:'您有……吗？', note:'Sie 是正式称呼，动词用复数形式。', example:'Haben Sie einen Tisch frei?', exampleZh:'您有空桌吗？'}
);

// Reuse reviewed course examples so daily practice has a much wider, consistent pool.
for (const unit of window.GRAMMAR_UNITS) {
  const example = unit.items[0];
  if (!example?.de || !example?.zh) continue;
  window.PATTERNS.push({
    id: `daily-${unit.id}`,
    level: unit.level,
    pattern: unit.title,
    zh: example.instruction,
    note: example.explanation,
    example: example.de,
    exampleZh: example.zh
  });
}

const dailyExerciseSentences = new Set(window.EXERCISES.map(item => item.answer));
const dailyExerciseSources = [
  ...window.WORDS.map(word => ({id: `word-${word.id}`, level: word.level, de: word.example, zh: word.exampleZh})),
  ...window.GRAMMAR_UNITS.flatMap(unit => unit.items.map((example, index) => ({
    id: `grammar-${unit.id}-${index}`, level: unit.level, de: example.de, zh: example.zh
  })))
];
for (const source of dailyExerciseSources) {
  if (!source.de || !source.zh || dailyExerciseSentences.has(source.de)) continue;
  const words = source.de.trim().split(/\s+/);
  if (words.length < 4 || words.length > 11) continue;
  dailyExerciseSentences.add(source.de);
  let seed = [...source.id].reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 17);
  const tokens = [...words];
  for (let index = tokens.length - 1; index > 0; index--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const swap = seed % (index + 1);
    [tokens[index], tokens[swap]] = [tokens[swap], tokens[index]];
  }
  if (tokens.join(' ') === words.join(' ')) tokens.push(tokens.shift());
  window.EXERCISES.push({id: `daily-${source.id}`, level: source.level, tokens, answer: source.de, zh: source.zh});
}
