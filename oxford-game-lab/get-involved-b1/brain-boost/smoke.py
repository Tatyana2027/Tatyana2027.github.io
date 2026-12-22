"""Run from this directory with the site served on localhost:8111."""
import json
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from playwright.sync_api import sync_playwright

bank = json.loads(Path("bank.json").read_text())
items = bank["items"]
url = "http://localhost:8111/oxford-game-lab/get-involved-b1/brain-boost/"
assert len({q["id"] for q in items}) == len(items)
for kind, size, offset in [("Vocabulary", 136, 2), ("Grammar", 39, 1)]:
    original = [q for q in items if q["id"].startswith("bb-" + kind[0].lower())]
    assert sorted(q["source"]["number"] for q in original) == list(range(1, size+1))
    for q in original:
        assert q["source"]["slide"] == q["source"]["number"] + offset
        assert q["prompt"] and q["answers"][0]
        if kind == "Grammar":
            assert q["rule"] and q["key"]
            assert not q.get("options") or q["answers"][0] in q["options"]
        else:
            assert "___" in q["context"] and "___" in q["hint"]
            assert bool(q.get("translation")) == bool(q.get("sentenceRu"))

play = """({items, key, wrong})=>{
 const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
 const check=(v,msg)=>{if(!v)throw Error(key+' '+msg)}
 const [k,b,m]=key.split('-')
 $('select').selectedIndex=Number(m||b)
 $('[data-key="'+(k==='mixed'?k:k+'-'+b)+'"]').click()
 check($('.share-details input').value===location.href,'share')
 const size=$('progress').max
 let count=0,hints=0
 while(!$('#again')){
  check(count<size,'loop')
  check(document.documentElement.scrollWidth<=innerWidth,'overflow '+$('#task').innerText)
  if($('.pairs')){
   while($('.pairs')){
    const w=$('.pairs button:nth-child(odd):enabled')
    const q=items.find(q=>q.answers[0]===w.textContent && q.kind==='Vocabulary')
    w.click()
    all('.pairs button:enabled').find(btn=>btn.textContent===q.prompt).click()
    count++
   }
  }else{
   const prompt=$('h2').textContent
   const q=items.find(q=>q.prompt===prompt || q.context===prompt)
   check(q,prompt)
   if($('#hint')){
    check(!$('#task').textContent.includes(q.hint),'early clue')
    if(count%2){$('#hint').click(); hints++}
   }
   const inputs=all('form input')
   if(inputs.length){
    const values=q.fields?q.answers.at(-1).split(' / '):[q.answers[0]]
    if(!q.fields && inputs.length===2)values.splice(0,1,...q.answers[2].split(" / "))
    inputs.forEach((el,i)=>el.value=wrong&&!count?'incorrect':values[i].toUpperCase())
    $('form').requestSubmit()
   }else all('form button').find(el=>el.textContent===q.answers[0]).click()
   if(q.rule)check($('#task').textContent.includes(q.rule),'rule')
   if(q.translation)check($('details').textContent.includes(q.sentenceRu),'translation')
   count++
  }
  check($('#next'), 'next')
  if(!(wrong&&count===1))check(!$('.bad'),$('#task').innerText)
  $('#next').click()
 }
 check(size===count,'size')
 return {count,hints}
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path="/usr/bin/chromium", args=["--no-sandbox"])
    page = browser.new_page()
    page.set_default_timeout(4000)
    reports = []
    attempts = set()

    def intercept(route):
        req = route.request
        target = urlsplit(req.url)
        if target.hostname == "localhost":
            return route.continue_()
        assert target.hostname == "functions.yandexcloud.net"
        assert target.path == "/d4e6a8hb8dpme19oj6i2"
        params = parse_qs(target.query)
        assert params["a"] == ["home-done"] and params["n"] == ["Test & 01"]
        reports.append(json.loads(params["l"][0]))
        route.fulfill(json={"ok": not fail}, headers={"Access-Control-Allow-Origin":"*"})

    page.route("**/*", intercept)
    keys = [f"{i}-{b}-{mode}" for i,kind in enumerate(["Vocabulary","Grammar"])
            for b in sorted({q["block"] for q in items if q["kind"]==kind})
            for mode in range(1 if i else 4)] + ["mixed-0","0-1-0"]
    for index,key in enumerate(keys):
        wrong = index == 0
        fail = index == len(keys)-1
        page.set_viewport_size(dict(width=[320,390,768,1280][index%4],height=820))
        page.goto(url)
        page.wait_for_selector("select")
        result = page.evaluate(play,dict(items=items,key=key,wrong=wrong))
        page.fill("[name=student]", "Test & 01")
        page.fill("[name=group]", "Тест B1")
        page.click("form button")
        page.wait_for_selector("text=Delivery unconfirmed" if fail else "text=Results received!")
        assert page.is_disabled("form button")
        assert len(reports)==index+1
        report=reports[-1]
        assert report["group"]=="Тест B1" and report["version"]==bank["version"]
        assert report["attempt_id"] not in attempts
        attempts.add(report["attempt_id"])
        assert report["total"]==len(set(report["ids"]))==result["count"]
        assert report["correct"]==result["count"]-int(wrong)
        assert report["accuracy"]==(94 if wrong else 100)
        assert len(report["hinted_ids"])==result["hints"]
        assert report["completion"]==100 and len(report["errors"])==int(wrong)
        if wrong:
            page.click("#retry")
            assert page.get_attribute("progress","max")=="1"
        else:
            page.click("#again")
            assert int(page.get_attribute("progress","max"))==result["count"]
    print(len(reports),"mock reports,",sum(r["total"] for r in reports),"questions OK")
