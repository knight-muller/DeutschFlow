// The practice target is the example word. Letter-name IPA is shown separately.
const pronunciationLetters = [
  ['a','A','/aː/','Abend','/ˈaːbənt/','晚上','张开口，舌位低；首音拉长。'],
  ['b','B','/beː/','Ball','/bal/','球','双唇先闭合，再短促放开。'],
  ['c','C','/tseː/','Café','/kaˈfeː/','咖啡馆','C 在借词中读法会变；这里读 /k/。'],
  ['d','D','/deː/','Danke','/ˈdaŋkə/','谢谢','舌尖轻触上齿龈，放开时带声。'],
  ['e','E','/eː/','Esel','/ˈeːzl̩/','驴','嘴角略展开，首音保持较长。'],
  ['f','F','/ɛf/','Fisch','/fɪʃ/','鱼','上齿轻触下唇，送出持续气流。'],
  ['g','G','/ɡeː/','Garten','/ˈɡaʁtn̩/','花园','舌根轻抬接触软腭，再放开。'],
  ['h','H','/haː/','Haus','/haʊ̯s/','房子','先轻轻送气，再滑向元音。'],
  ['i','I','/iː/','Igel','/ˈiːɡl̩/','刺猬','嘴角展开，舌前部抬高，首音拉长。'],
  ['j','J','/jɔt/','ja','/jaː/','是','像中文“呀”的起始音，迅速滑入元音。'],
  ['k','K','/kaː/','Kaffee','/kaˈfeː/','咖啡','舌根闭合后放开，气流要清楚。'],
  ['l','L','/ɛl/','Lampe','/ˈlampə/','灯','舌尖抵上齿龈，两侧让气流通过。'],
  ['m','M','/ɛm/','Mutter','/ˈmʊtɐ/','妈妈','双唇闭合，声音从鼻腔发出。'],
  ['n','N','/ɛn/','Name','/ˈnaːmə/','名字','舌尖抵上齿龈，用鼻腔发声。'],
  ['o','O','/oː/','Ofen','/ˈoːfn̩/','炉子','双唇收圆，首音要长而稳定。'],
  ['p','P','/peː/','Pause','/ˈpaʊ̯zə/','休息','双唇闭合后送气放开。'],
  ['q','Q','/kuː/','Quelle','/ˈkvɛlə/','源头','qu 在德语里常读 /kv/。'],
  ['r','R','/ɛʁ/','rot','/ʁoːt/','红色的','德语常用小舌音；放松喉后部。'],
  ['s','S','/ɛs/','Sonne','/ˈzɔnə/','太阳','词首 s 在元音前常浊化为 /z/。'],
  ['t','T','/teː/','Tag','/taːk/','天','舌尖闭合再清楚送气。'],
  ['u','U','/uː/','Uhu','/ˈuːhuː/','雕鸮','嘴唇收圆，舌后部抬高，首音拉长。'],
  ['v','V','/faʊ̯/','Vater','/ˈfaːtɐ/','爸爸','德语本族词中的 v 常读 /f/。'],
  ['w','W','/veː/','Wasser','/ˈvasɐ/','水','上齿轻触下唇，声带振动。'],
  ['x','X','/ɪks/','Taxi','/ˈtaksi/','出租车','x 常对应 /ks/，两段连读。'],
  ['y','Y','/ˈʏpsilɔn/','Yoga','/ˈjoːɡa/','瑜伽','借词 Yoga 的 y 读 /j/。'],
  ['z','Z','/tsɛt/','Zeit','/tsaɪ̯t/','时间','先短促 /t/，紧接 /s/。'],
  ['ae','Ä','/ɛː/','Äpfel','/ˈɛpfl̩/','苹果（复数）','嘴角展开，舌位比 /a/ 高。'],
  ['oe','Ö','/øː/','Öl','/øːl/','油','舌位像 /e/，嘴唇同时收圆。'],
  ['ue','Ü','/yː/','Übung','/ˈyːbʊŋ/','练习','舌位像 /i/，双唇收圆。'],
  ['sz','ß','/ɛsˈtsɛt/','Straße','/ˈʃtʁaːsə/','街道','ß 读清辅音 /s/，不读 /z/。']
].map(([id,label,nameIpa,word,wordIpa,meaning,tip]) => ({id:`letter-${id}`,type:'letter',label,nameIpa,word,wordIpa,meaning,tip}));

const pronunciationSounds = [
  ['aa','/aː/','Vater','/ˈfaːtɐ/','长 a','张口充分，元音持续较长。'],
  ['a','/a/','Apfel','/ˈapfl̩/','短 a','比长 /aː/ 更短，收尾干净。'],
  ['ee','/eː/','See','/zeː/','长 e','嘴角展开，保持稳定，不滑成双元音。'],
  ['eh','/ɛ/','Bett','/bɛt/','短 ä/e','下颌比 /eː/ 更低，发音短。'],
  ['ii','/iː/','Liebe','/ˈliːbə/','长 i','嘴角展开，舌前部抬高，拉长。'],
  ['ih','/ɪ/','bitte','/ˈbɪtə/','短 i','比 /iː/ 更松、更短。'],
  ['oo','/oː/','Brot','/bʁoːt/','长 o','双唇圆，保持稳定的长音。'],
  ['oh','/ɔ/','Sonne','/ˈzɔnə/','短 o','嘴巴比 /oː/ 更开，音更短。'],
  ['uu','/uː/','gut','/ɡuːt/','长 u','圆唇，舌后部抬高，保持长音。'],
  ['uh','/ʊ/','Mutter','/ˈmʊtɐ/','短 u','嘴唇稍松，迅速结束元音。'],
  ['y','/yː/','Tür','/tyːɐ̯/','长 ü','先摆 /iː/ 的舌位，再将唇收圆。'],
  ['yh','/ʏ/','fünf','/fʏnf/','短 ü','保持圆唇，元音短而放松。'],
  ['oe','/øː/','schön','/ʃøːn/','长 ö','舌位像 /eː/，双唇收圆。'],
  ['oeh','/œ/','können','/ˈkœnən/','短 ö','舌位像 /ɛ/，双唇收圆且发短。'],
  ['ich','/ç/','ich','/ɪç/','ich 音','舌中前部靠近硬腭，轻轻摩擦送气。'],
  ['ach','/x/','Bach','/bax/','ach 音','舌后部靠近软腭，持续送气。'],
  ['r','/ʁ/','rot','/ʁoːt/','小舌 r','放松舌尖，在喉后部形成轻摩擦。'],
  ['sh','/ʃ/','Schule','/ˈʃuːlə/','sch 音','唇略向前，气流持续，不加 /s/。'],
  ['ts','/ts/','Zeit','/tsaɪ̯t/','z 音','/t/ 与 /s/ 紧接，像一个音起步。'],
  ['ai','/aɪ̯/','mein','/maɪ̯n/','ei 双元音','从张口 /a/ 平滑滑向 /ɪ/。'],
  ['au','/aʊ̯/','Haus','/haʊ̯s/','au 双元音','从 /a/ 滑向圆唇 /ʊ/。'],
  ['eu','/ɔʏ̯/','heute','/ˈhɔʏ̯tə/','eu/äu 双元音','先 /ɔ/，再平滑滑向圆唇前元音。']
].map(([id,label,word,wordIpa,meaning,tip]) => ({id:`sound-${id}`,type:'sound',label,word,wordIpa,meaning,tip}));

window.PRONUNCIATION_LESSONS = [...pronunciationLetters, ...pronunciationSounds];

// Spelling, sound, word, pronunciation, meaning, articulation cue.
const phonicsSections = [
  ['元音','对比长短音。两个相同的元音字母、ie 和延长音 h 常提示长音，双写辅音前的重读元音常读短音。',`
a · ah · aa|aː|fahren|ˈfaːʁən|乘车|下巴放低，舌头平放。把 a 拉长，h 不单独读。
a|a|Apfel|ˈapfl̩|苹果|嘴巴张开，短读 a 后直接接 pf。
e · ee · eh|eː|See|zeː|湖|嘴角展开，舌位较高。保持音色，别滑向 i。
e|ɛ|Bett|bɛt|床|下颌比长 e 低一点，碰到双写的 tt 就收住。
e|ə|Name|ˈnaːmə|名字|重音在 Na，末尾的 e 放松、轻短地读。
i · ie|iː|Igel|ˈiːɡl̩|刺猬|舌前部抬高，嘴角展开，首音稍长。
i|ɪ|bitte|ˈbɪtə|请|嘴角放松，短读 i，末尾的 e 轻读。
o · oo · oh|oː|Ofen|ˈoːfn̩|炉子|双唇收圆，保持第一个元音平稳。
o|ɔ|Sonne|ˈzɔnə|太阳|圆唇稍放松，下巴比长 o 再低一点。
u · uh|uː|Uhr|uːɐ̯|钟表|双唇向前收圆，u 拉长，h 不另发音。
u|ʊ|Mutter|ˈmʊtɐ|妈妈|嘴唇比长 u 放松，短促收音。
ä · äh|ɛː|spät|ʃpɛːt|迟的|嘴角展开，口略开，把 ä 稳定地拉长。
ä|ɛ|ändern|ˈɛndɐn|改变|首音短，和 Bett 中的 e 接近。
ö · öh|øː|Öl|øːl|油|先发长 e，保持舌位不动，再把嘴唇收圆。
ö|œ|öffnen|ˈœfnən|打开|先摆短 e 的舌位，双唇收圆，声音要短。
ü · üh|yː|üben|ˈyːbn̩|练习|保持长 i 的舌位，只改变唇形，把嘴唇收圆。
ü|ʏ|fünf|fʏnf|五|短 i 的舌位配合圆唇，迅速过渡到 n。`],
  ['辅音','先找字母在词里的位置，再听声带是否振动。注意 b、d、g 在音节末常清化。',`
b|b|Blume|ˈbluːmə|花|双唇闭合，轻轻放开，直接连到 l。
b|p|ab|ap|从……起|词尾 b 清化，双唇闭合后放开，不要再加元音。
c|k|Café|kaˈfeː|咖啡馆|外来词 c 的读法跟词有关。这里舌根先抵软腭，再放开。
c|ts|Cent|tsɛnt|欧分|先用舌尖堵住气流，放开时紧接 s。
d|d|Deutsch|dɔʏ̯tʃ|德语|舌尖抵上齿龈，轻轻放开，直接滑入 eu。
d|t|Rad|ʁaːt|车轮|词尾 d 清化成 t。留意前面的长 a。
f · ff · ph|f|Fisch|fɪʃ|鱼|上齿轻触下唇，让气流通过，声带不振动。
g|ɡ|geben|ˈɡeːbn̩|给|舌后部抵软腭再放开，首音接长 e。
g|k|Tag|taːk|日子|末尾 g 读清辅音 k，长 a 后干净收尾。
-ig|ɪç|richtig|ˈʁɪçtɪç|正确的|标准德语里词末 -ig 常读成短 i 加轻摩擦音。
h|h|Haus|haʊ̯s|房子|音节开头的 h 要送气。对照 Uhr，那里 h 只标记长音。
j|j|Junge|ˈjʊŋə|男孩|舌前部抬高，像“呀”开头那样迅速滑入元音。
k · ck|k|Kaffee|kaˈfeː|咖啡|舌根短暂闭合，再放开送气。
l|l|Leben|ˈleːbn̩|生活|舌尖抵上齿龈，气流从舌头两侧出来。
m|m|Mann|man|男人|双唇闭合，声音从鼻腔出来。
n|n|Name|ˈnaːmə|名字|舌尖抵上齿龈，气流从鼻腔通过。
p|p|Plan|plaːn|计划|双唇闭合后送气，直接连到 l。
q · qu|kv|Qualität|kvaliˈtɛːt|质量|先短读 k，再用上齿轻触下唇发 v。
r|ʁ|rot|ʁoːt|红色的|舌尖放松，舌后部轻轻靠近小舌。也能听到舌尖颤音的读法。
-er|ɐ|Vater|ˈfaːtɐ|父亲|词尾 -er 弱化成轻短的元音，不必用力颤舌。
s|z|See|zeː|湖|词首 s 后接元音时常读浊音，手摸喉咙感受振动。
s · ss · ß|s|Bus|bʊs|公交车|这里的 s 只送气，声带不振动。
t|t|Tee|teː|茶|舌尖短暂抵住上齿龈，再送气放开。
v|f|Vater|ˈfaːtɐ|父亲|上齿轻触下唇，只送气。许多德语本族词的 v 都这样读。
v|v|Vase|ˈvaːzə|花瓶|保持 f 的口形，让声带振动。对比 Vater。
w|v|Wurst|vʊʁst|香肠|上齿触下唇，发浊音。不要把双唇撮圆。
x|ks|Taxi|ˈtaksi|出租车|先发 k 再发 s，中间不加元音。
y|yː|Typ|tyːp|类型|这里的 y 像长 ü。把舌位保持在 i，双唇收圆。
y|j|Yoga|ˈjoːɡa|瑜伽|这里的 y 像 ja 中的 j，快速滑向 o。
z|ts|zwei|tsvaɪ̯|二|t 和 s 紧接着读，再连到 w，不要添元音。
ß|s|Straße|ˈʃtʁaːsə|街道|ß 在单词里发清音 s，前面的 a 是长音。`],
  ['字母组合','把组合当成一个拼读单位。先对比 ei 和 ie，再练 ch 在不同元音后的读法。',`
ch|x|Bach|bax|小溪|a、o、u、au 后的 ch 通常由舌后部靠近软腭摩擦发出。
ch|ç|ich|ɪç|我|舌尖靠下门齿，舌中前部向硬腭抬起，气流轻轻擦过。
sch|ʃ|Schule|ˈʃuːlə|学校|嘴唇略前伸，持续送气，三个字母合读一个音。
tsch|tʃ|Deutsch|dɔʏ̯tʃ|德语|先短暂阻住气流，再放开发 sch 的音。
qu|kv|Quelle|ˈkvɛlə|源头|舌根发 k 后紧接浊音 v，u 不另读。
eu|ɔʏ̯|heute|ˈhɔʏ̯tə|今天|从较开的圆唇元音滑向短 ü 的位置。
äu|ɔʏ̯|Häuser|ˈhɔʏ̯zɐ|房屋（复数）|äu 和 eu 通常同音。对照单数 Haus 的 au。
au|aʊ̯|Haus|haʊ̯s|房子|从张口的 a 滑向圆唇的短 u，一口气读完。
ei · ai|aɪ̯|mein|maɪ̯n|我的|从 a 平滑地滑向短 i，两个字母合成一个音节。
ie|iː|Liebe|ˈliːbə|爱|ie 在这里合读长 i，嘴角展开，舌位保持不动。
ng|ŋ|singen|ˈzɪŋən|唱歌|舌后部贴软腭，让气流从鼻腔出来，不额外发 g。
nk|ŋk|Bank|baŋk|银行|先发后鼻音，再放开舌根接 k。和 ng 对照听。
pf|pf|Pferd|pfeːɐ̯t|马|双唇先闭合，放开时上齿轻触下唇，气流继续擦出。
sp|ʃp|Spiel|ʃpiːl|游戏|在这个词开头，先读 sch 音再接 p。
st|ʃt|Stein|ʃtaɪ̯n|石头|在这个词开头，先读 sch 音再接 t。`],
  ['音节与重音','先分音节，重读的部分用大写标出。音标里的 ˈ 标在重读音节前，ː 表示长音。',`
SCHU · le|ˈʃuːlə|Schule|ˈʃuːlə|学校|第一音节要清楚、饱满，词尾 e 轻读。
MUT · ter|ˈmʊtɐ|Mutter|ˈmʊtɐ|妈妈|第一音节短而有力，第二音节 -er 弱读。
ver · STE · hen|fɛɐ̯ˈʃteːən|verstehen|fɛɐ̯ˈʃteːən|理解|不可分前缀 ver- 不重读，重点放在 ste。
be · SU · chen|bəˈzuːxn̩|besuchen|bəˈzuːxn̩|拜访|轻读 be，把重音落在第二个音节。
AN · kom · men|ˈankɔmən|ankommen|ˈankɔmən|到达|可分前缀 an- 带重音，后面两个音节自然放轻。
AUF · ste · hen|ˈaʊ̯fʃteːən|aufstehen|ˈaʊ̯fʃteːən|起床|可分前缀 auf- 重读。先连读 au，再接 f。
Qua · li · TÄT|kvaliˈtɛːt|Qualität|kvaliˈtɛːt|质量|重音在末尾的 -tät。先慢读三个音节，再连起来。`]
].map(([name, note, rows], section) => ({
  name, note, items:rows.trim().split('\n').map((line,i) => {
    const [label,ipa,word,wordIpa,meaning,tip] = line.split('|');
    return {id:'phonics-'+section+'-'+i,type:'phonics',label,ipa,word,wordIpa:'/'+wordIpa+'/',meaning,tip,section};
  })
}));
window.PRONUNCIATION_LESSONS.push(...phonicsSections.flatMap(section => section.items));
