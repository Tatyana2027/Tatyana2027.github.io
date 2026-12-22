from playwright.sync_api import sync_playwright
import json,urllib.parse as u
items=json.load(open('bank.json'))['items']
url='http://localhost:8111/oxford-game-lab/get-involved-b1/brain-boost/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 p.set_default_timeout(2500)
 reports=[]
 def mock(r):
  reports.append(u.parse_qs(u.urlsplit(r.request.url).query))
  r.fulfill(json={'ok':True},headers={'Access-Control-Allow-Origin':'*'})
 p.route('https://functions.yandexcloud.net/**',mock)
 p.on('pageerror',lambda e: print(e))
 for key,size,width in [('0-1-0',17,320),('1-1-0',10,768),('0-1-1',17,390),('0-1-2',17,1280),('0-1-3',17,375),('mixed-0',10,360)]:
  p.set_viewport_size(dict(width=width,height=820))
  p.goto(url)
  p.wait_for_selector('select')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.select_option('select',index=int(key[-1]))
  p.click('[data-key="'+key[:-2]+'"]')
  assert p.locator('.share-details input').input_value()==url+'#'+key
  for i in range(size):
   if p.query_selector('#again'):break
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   if p.query_selector('.pairs'):
    while p.query_selector('.pairs'):
     w=p.locator('.pairs button:nth-child(odd):enabled').first
     a=w.inner_text()
     w.click()
     p.get_by_text(next(q['prompt'] for q in items if q['answers'][0]==a),exact=True).click()
   else:
    s=p.inner_text('h2')
    q=next(q for q in items if s in [q['prompt'],q.get('context')])
    a=q['answers'][0]
    if p.query_selector('#hint') and i==1:p.click('#hint')
    if p.query_selector('form input'):
     p.fill('form input','wrong' if i==0 and key=='0-1-0' else a.upper())
     p.click('form button')
    else:p.get_by_text(a,exact=True).click()
    if 'rule' in q:assert q['rule'] in p.inner_text('#task')
   p.click('#next')
  print(key,p.inner_text('h2'),flush=True)
  assert ('94%' if key=='0-1-0' else '100%') in p.inner_text('h2')
  p.fill('[name=student]','test')
  p.fill('[name=group]','B')
  p.click('form button')
  p.wait_for_selector('text=Results received!')
  report=json.loads(reports[-1]['l'][0])
  assert report['total']==size
  if key=='0-1-0':
   assert report['hint']=='1/1' and len(report['errors'])==1
   p.click('#retry')
   assert p.get_attribute('progress','max')=='1'
  else:p.click('#again')
