from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').getenv('CHROME'),args=['--no-sandbox'])
 for w,h in [(390,844),(1440,950)]:
  t=b.new_page(viewport={'width':w,'height':h})
  errors=[]
  t.on("pageerror",lambda e:errors.append(str(e)))
  t.on("request",lambda r:errors.append(r.url) if r.url.startswith("http") else None)
  t.set_default_timeout(3000)
  t.add_init_script("window.calls=0; navigator.geolocation.getCurrentPosition=(ok,no)=>{window.calls++;no()}")
  t.goto(Path('preview.html').resolve().as_uri())
  def click(s):t.get_by_text(s,exact=True).first.click()
  def fit():assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  t.wait_for_selector('.card');fit()
  t.screenshot(path=f'/tmp/{w}.png')
  assert t.evaluate('calls===0 && localStorage.length===0')
  click('Chọn địa phương');click('Dùng GPS một lần');t.wait_for_selector('text=Không lấy được')
  click('Long Phước · Đồng Nai');t.wait_for_selector('text=Điểm A');fit()
  click('A+');fit();click('A−')
  for i,l in enumerate(json.load(open('content.json'))['lessons']):
   click(l[2]);fit()
   if not i:
    t.locator('video').evaluate('v=>v.play()')
    t.screenshot(path='/tmp/lesson.png')
   click('Aivy hướng dẫn tôi');click(l[10]);t.wait_for_selector('text=Hãy đọc lại')
   click(l[9]);click('Lưu hoàn thành trên máy này');click('Xem bài khác')
  t.reload();t.wait_for_selector('text=Đã học 10/10')
  t.on('dialog',lambda d:d.accept());click('Xóa tiến độ')
  assert t.evaluate('localStorage.length===0') and not errors,errors
  print(w,'PASS')
