from playwright.sync_api import sync_playwright
from pathlib import Path
pw=sync_playwright().start()
br=pw.chromium.launch(channel="msedge")
p=br.new_page(viewport={"width":375,"height":812})
p.set_default_timeout(2500)
err=[]
p.on('pageerror',lambda e: (err.append(str(e)),print(e)))
p.goto((Path(__file__).resolve().parents[1]/'app/src/main/assets/www/index.html').as_uri())
ev=p.evaluate
click=p.click
click('[data-view=grammar]')
assert ev("document.querySelectorAll('[data-lesson]').length") == 28
assert ev("document.querySelectorAll('.outline-stage').length")==8
ev("state.vorkurs.records[VORKURS_ITEMS[0].id]={last:VORKURS_ITEMS[0].answers,draft:null};saveState()")
click('#openVorkurs')
click('[data-vorkurs-group=kommen]')
click('#vorkursHint')
click('#backFromVorkurs')
click('#backFromVorkurs')
click('[data-lesson=lektion-1]')
p.locator('.vorkurs-field').first.fill('der')
p.reload()
assert p.locator('.vorkurs-field').first.input_value()=='der'
p.locator('.vorkurs-field').nth(1).fill('die')
p.locator('.vorkurs-field').last.fill('der')
click('#checkVorkurs')
click('#backFromVorkurs')
click('#reviewGrammar')
assert ev("Array.from(document.querySelectorAll('.vorkurs-field'),x=>x.value)")==['der','die','']
p.locator('.vorkurs-field').last.fill('das')
click('#checkVorkurs')
click('#nextVorkurs')
p.fill('#grammarSearch','196')
click('[data-lesson=lektion-27]')
assert ev("state.grammarUnitId")=='outline-196'
click('#backFromVorkurs')
p.fill('#grammarSearch','')
click('#themeBtn')

p.set_viewport_size({'width':320,'height':700})
print(ev("""() => {
 const errors=[];
 for(const item of GRAMMAR_ITEMS){
   if(!item.instruction || !item.zh || !item.explanation || !item.answers.length) throw Error(item.id);
   openGrammarItem(item);
   if(document.getElementById('retryVorkurs')) document.getElementById('retryVorkurs').click();
   if(document.documentElement.scrollWidth>320)errors.push(item.number);
   const fields = [...document.querySelectorAll('.vorkurs-field')];
   if(fields.length!==item.answers.length)throw Error(item.id);
   fields.forEach((field,i)=>field.value=item.answers[i]);
   document.getElementById('checkVorkurs').click();
   if(!document.querySelector('#vorkursResult .vorkurs-right') || vorkursScore([item]).missed)throw Error(item.id);
   if(document.documentElement.scrollWidth>320)errors.push(item.number);
 }
 return [errors,completedGrammarCount(),vorkursScore(GRAMMAR_ITEMS),vorkursScore(VORKURS_ITEMS)];
}"""))
p.reload()
assert ev("completedGrammarCount()")==28
assert ev("vorkursScore(VORKURS_ITEMS).correct")>0
assert not err,err
br.close()
pw.stop()
