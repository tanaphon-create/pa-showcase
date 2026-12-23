import os,json
P=os.path.expanduser('~/Desktop/Claude/pa-showcase/')
SITE='https://tanaphon-create.github.io/quiz-live/'
# (code, สี, ชื่อข้อ, คำตอบสั้น, [เครื่องมือ(ชื่อ, คำอธิบาย, [ข้อ])], [ภาพ(ไฟล์, คำบรรยาย)], การ์ด(หัวเรื่อง, รายละเอียด, [ภาพ]))
S=[
('1.3','#15784a','จัดกิจกรรมการเรียนรู้','นักเรียนทุกคนได้ตอบ ไม่ใช่เฉพาะคนที่ยกมือ',
 [('โหมดห้องเรียน','เปิดบนจอหน้าห้อง นักเรียนเข้ากลุ่มด้วยมือถือ ใช้กลุ่มละ 1 เครื่องก็ได้',['ทั้งกลุ่มตอบ A B C D พร้อมกัน','ให้คะแนนกลุ่มและเห็นบนจอทันที','ปุ่มกดแข่ง ระบบเรียงลำดับว่าใครกดก่อน','สุ่มผู้ตอบรายคนหรือรายกลุ่ม โดยไม่ซ้ำคนเดิม','เก็บความคิดเห็นท้ายคาบ']),
  ('โหมดจัดการเรียนรู้','ถามและตอบสดผ่าน QR ผลขึ้นจอทันทีที่นักเรียนส่ง',['เลือกตอบ พร้อมเฉลยบนจอ','เมฆคำ คำที่ตอบซ้ำกันมากจะตัวใหญ่ขึ้น','กำแพงความคิดเห็น','ให้คะแนน 1–5'])],
 [('learn-poll','โหมดจัดการเรียนรู้: คำตอบของทั้งห้องขึ้นเป็นกราฟทันที'),('learn-word','เมฆคำจากคำตอบของนักเรียน'),('live-tab2','ปุ่มกดแข่งในโหมดห้องเรียน'),('live-tab3','สุ่มผู้ตอบรายคนหรือรายกลุ่ม')],
 ('Ghost Class: ถามตอบสดและกิจกรรมกลุ่ม','นักเรียนตอบผ่านมือถือพร้อมกันทั้งห้อง ทั้งเลือกตอบ เมฆคำ กดแข่ง และสุ่มผู้ตอบ ผลขึ้นจอทันที')),
('1.4','#7a3cc4','สื่อ นวัตกรรม และเทคโนโลยี','สื่อที่ครูสร้างเอง ใช้ฟรี และเปิดได้ทุกเครื่อง',
 [('เกมคำถาม “ฟลุ๊กถูก”','สร้างชุดคำถาม เปิดห้อง แล้วให้นักเรียนสแกน QR เข้าเล่น',['เล่นได้ 8 แบบ: แข่งเดี่ยว แข่งเป็นทีม เอาตัวรอด ทีมโหวต ยึดพื้นที่ ปราบบอส เดิมพัน และแข่งจรวด','ตั้งเวลาและคะแนนแยกแต่ละข้อได้','เฉลยพร้อมกราฟว่าทั้งห้องตอบข้อไหน','บันทึกคะแนนพิเศษลงสมุดคะแนนได้']),
  ('รวมทุกเครื่องมือไว้ในเว็บเดียว','ครูเข้าสู่ระบบครั้งเดียว ใช้ได้ทุกหน้า',['ใช้ได้ทั้งมือถือ แท็บเล็ต โน้ตบุ๊ก และจอโปรเจกเตอร์','นักเรียนไม่ต้องติดตั้งแอปและไม่ต้องสมัครสมาชิก','สแกนเอกสารด้วยกล้องมือถือ บันทึกเป็นรูปหรือ PDF'])],
 [('home-all','หน้ารวมเครื่องมือทั้งหมด'),('game-lobby','ห้องรอเล่นเกม นักเรียนสแกน QR หรือใส่ PIN'),('game-question','หน้าคำถามบนจอหน้าห้อง'),('game-reveal','เฉลยพร้อมจำนวนคนที่ตอบแต่ละข้อ'),('game-podium','ประกาศผลท้ายเกม')],
 ('Ghost Class: นวัตกรรมห้องเรียนที่สร้างเอง','เว็บรวมเครื่องมือสอนที่ครูพัฒนาเอง มีเกมคำถาม 8 แบบ ถามตอบสด วงล้อ สอบออนไลน์ และสมุดคะแนน ใช้ฟรีทุกอุปกรณ์')),
('1.5','#c02c68','วัดและประเมินผล','วัดได้ทั้งระหว่างเรียนและหลังเรียน รู้ผลเร็ว',
 [('สอบนอกตาราง','ห้องสอบออนไลน์สำหรับสอบย่อย สอบซ่อม และสอบแก้ตัว',['สุ่มลำดับข้อและตัวเลือกให้แต่ละคนไม่เหมือนกัน','แจ้งครูเมื่อนักเรียนออกนอกหน้าสอบ และล็อกข้อสอบเมื่อเกินกำหนด','ครูเห็นความคืบหน้าของทุกคนระหว่างสอบ','ตรวจให้อัตโนมัติ และแจ้งผลผ่านหรือไม่ผ่านตามเกณฑ์','เปิดสอบแก้ตัวเฉพาะคนที่ไม่ผ่าน']),
  ('สแกนตรวจข้อสอบ','ใช้กล้องมือถือตรวจกระดาษคำตอบ เห็นคะแนนทันที',['ตรวจกระดาษคำตอบแบบฝนและแบบกากบาท','เห็นภาพผลตรวจว่าข้อไหนถูกหรือผิด','บันทึกคะแนนลงสมุดคะแนนได้'])],
 [('exam-proctor','หน้าคุมสอบ เห็นสถานะของทุกคนและการแจ้งเตือน'),('exam-retake','เปิดสอบแก้ตัวหรือสอบซ่อมจากรายชื่อที่ไม่ผ่าน'),('exam-editor','สร้างข้อสอบแบบเลือกตอบและแบบถูกผิด'),('exam-phone','หน้าทำข้อสอบบนมือถือ'),('exam-warn','คำเตือนเมื่อออกนอกหน้าสอบ'),('exam-review','นักเรียนดูผลและคำเฉลยรายข้อ')],
 ('Ghost Class: สอบออนไลน์และสแกนตรวจข้อสอบ','สุ่มข้อสอบรายคน คุมสอบสด ตรวจและแจ้งผลตามเกณฑ์ เปิดสอบแก้ตัวได้ และตรวจกระดาษคำตอบด้วยกล้องมือถือ')),
('1.7','#946000','จัดบรรยากาศการเรียนรู้','ห้องเรียนสนุก ปลอดภัย และกล้าแสดงความคิดเห็น',
 [('ตอบโดยไม่ระบุตัวตนได้','ครูเลือกได้ว่าจะให้ใส่ชื่อเล่น หรือไม่ต้องใส่อะไรเลย',['นักเรียนที่ไม่กล้าพูดหน้าห้องได้ร่วมแสดงความคิดเห็น','ครูซ่อนข้อความที่ไม่เหมาะสมได้']),
  ('วงล้อมหาสนุก','นักเรียนใส่ชื่อเล่นผ่าน QR แล้วครูหมุนหาผู้โชคดี',['ผู้ที่ได้แล้วออกจากวงล้อ คนอื่นจึงได้โอกาสบ้าง','รอบถัดไปวงล้อมีลูกเล่นให้ลุ้น']),
  ('ตัวละครและธีม','นักเรียนแต่งตัวละครของตัวเองก่อนเริ่มเกม',['แต่ละกลุ่มมีตัวการ์ตูนประจำกลุ่ม','มีเพลงประกอบ และธีมเปลี่ยนตามเทศกาล'])],
 [('wheel','วงล้อสุ่มชื่อผู้ตอบคำถาม'),('live-main','คะแนนกลุ่มพร้อมตัวการ์ตูนประจำกลุ่ม'),('home0','หน้าแรกเปลี่ยนตามเทศกาล'),('play-locker','แต่งตัวละครก่อนเริ่มเกม'),('lq-answer','นักเรียนตอบจากมือถือของตัวเอง')],
 ('Ghost Class: ห้องเรียนสนุกและกล้าแสดงความคิดเห็น','ตอบโดยไม่ระบุตัวตนได้ มีวงล้อสุ่มชื่อ ตัวละครที่แต่งเองได้ และตัวการ์ตูนประจำกลุ่ม เพื่อให้นักเรียนกล้ามีส่วนร่วม')),
('2.1','#1f5fd0','ข้อมูลสารสนเทศของผู้เรียนและรายวิชา','คะแนน เวลาเรียน และผลการเรียนอยู่ที่เดียว',
 [('สมุดคะแนน','บันทึกแยกตามห้องและรายวิชา แล้วเก็บลง Google Sheet',['กรอกคะแนน หรือวางคะแนนทั้งคอลัมน์จาก Excel','เช็กชื่อ 6 แบบ: มา สาย ขาด ลากิจ ลาป่วย และกิจกรรม','คำนวณคะแนนรวม ร้อยละ และเกรดให้','แจ้งผู้ที่ค้างส่งงาน หรือมีเวลาเรียนไม่ถึงร้อยละ 80','รับคะแนนจากเกมและการสอบเข้ามาโดยไม่ต้องกรอกซ้ำ','ส่งออกเป็น Excel, CSV หรือพิมพ์ได้']),
  ('นักเรียนดูคะแนนของตัวเอง','ครูเป็นผู้เปิดหรือปิดหน้านี้',['พิมพ์เลขประจำตัวเพื่อดูคะแนนของตัวเอง','ปกติหน้านี้ปิดไว้ จนกว่าครูจะเปิด'])],
 [('sb-summary','สรุปผลทั้งห้อง การกระจายเกรด และผู้ที่ต้องติดตาม'),('sb-scores','ตารางคะแนนรายห้อง'),('sb-att','เช็กชื่อรายวัน')],
 ('Ghost Class: สมุดคะแนนและเช็กชื่อ','เก็บคะแนน เวลาเรียน และผลการเรียนแยกตามห้อง เชื่อมกับ Google Sheet พร้อมแจ้งผู้ที่ค้างงานหรือเวลาเรียนไม่ถึงร้อยละ 80')),
]
PH={'play-locker','lq-answer','exam-phone','exam-warn','exam-review','play-answer'}
sid=lambda c:'k'+c.replace('.','')
def pics(L):
    f=lambda n,c:f'<figure class="{"ph" if n in PH else "wd"}"><button type="button" data-z="img/ghost/{n}.webp" aria-label="ดูภาพใหญ่: {c}"><img src="img/ghost/{n}.webp" alt="{c}" loading="lazy"></button><figcaption>{c}</figcaption></figure>'
    w=[f(*x) for x in L if x[0] not in PH]; p=[f(*x) for x in L if x[0] in PH]
    return f'<div class="pics">{"".join(w)}</div>'+(f'<div class="pics phs">{"".join(p)}</div>' if p else '')
secs=''.join(f'''
<section class="k" id="{sid(c)}" style="--c:{col}">
  <header><b>{c}</b><div><h2>{n}</h2><p>{a}</p></div></header>
  <div class="tools">{''.join(f'<article><h3>{t}</h3><p>{d}</p><ul>{"".join(f"<li>{x}</li>" for x in l)}</ul></article>' for t,d,l in T)}</div>
  {pics(I)}
  <a class="back" href="./#d{c[0]}">กลับไปตัวชี้วัด {c}</a>
</section>''' for c,col,n,a,T,I,_ in S)
H=f'''<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Ghost Class นวัตกรรมห้องเรียน | PA ครูธนพล จินตนา</title>
<meta name="description" content="Ghost Class เว็บรวมเครื่องมือสอนที่ครูธนพล จินตนา พัฒนาเอง แยกตามตัวชี้วัด PA">
<meta name="theme-color" content="#1b1840">
<link rel="icon" href="img/ghost/ghost.svg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai+Looped:wght@400;600&family=Prompt:wght@500;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="ghost-class.css?v=35">
</head>
<body>
<nav class="top"><a href="./#d1">← เว็บ PA</a><div>{''.join(f'<a href="#{sid(x[0])}" style="--c:{x[1]}">{x[0]}</a>' for x in S)}</div></nav>
<main>
<section class="hero">
  <div><p class="kick">นวัตกรรมที่ครูพัฒนาเอง ปีการศึกษา 2569</p><h1>Ghost Class</h1>
  <p class="lead">เว็บเดียวที่รวมเครื่องมือสอน สอบ และเก็บคะแนน เพื่อให้นักเรียนทุกคนมีส่วนร่วมในชั้นเรียน</p>
  <p class="btns"><a class="btn" href="{SITE}" target="_blank" rel="noopener">เปิด Ghost Class</a><a class="btn line" href="#k13">ดูรายละเอียด</a></p></div>
  <img class="g" src="img/ghost/ghost.svg" alt="ผีน้อย ตัวละครประจำ Ghost Class">
</section>
<section class="why">
  <div><h2>ทำขึ้นเพื่อแก้ปัญหาอะไร</h2><p>ประเด็นท้าทายใน PA คือ <strong>นักเรียนมีส่วนร่วมในชั้นเรียนน้อย</strong> การถามปากเปล่าหน้าห้องให้ตอบได้ครั้งละคน Ghost Class จึงให้ทุกคนตอบพร้อมกันผ่านมือถือ และครูเห็นคำตอบของทั้งห้องทันที</p></div>
  <dl><div><dt>เครื่องมือของครู</dt><dd>8</dd></div><div><dt>รูปแบบเกมคำถาม</dt><dd>8</dd></div><div><dt>ตัวชี้วัดที่ตอบ</dt><dd>5</dd></div></dl>
</section>
<section class="flow"><h2>ตัวอย่างการใช้ใน 1 คาบ</h2>
  <ol><li><b>ก่อนเรียน</b>เช็กชื่อในสมุดคะแนน แล้วถามนำด้วยเมฆคำ</li><li><b>ระหว่างเรียน</b>แบ่งกลุ่มตอบ A B C D กดแข่ง หรือสุ่มผู้ตอบ</li><li><b>ท้ายคาบ</b>ทบทวนด้วยเกมคำถาม และให้นักเรียนเขียนสิ่งที่ได้เรียนรู้</li><li><b>หลังเรียน</b>บันทึกคะแนน ดูผู้ที่ต้องช่วยเหลือ และเปิดสอบแก้ตัว</li></ol>
</section>
{secs}
<section class="safe"><h2>การดูแลข้อมูลนักเรียน</h2>
  <ul><li>เครื่องมือของครูต้องเข้าสู่ระบบด้วยอีเมลที่ได้รับอนุญาต</li><li>นักเรียนเข้าร่วมด้วย PIN ไม่ต้องสมัครสมาชิก</li><li>ระหว่างสอบ เฉลยไม่ถูกส่งไปที่มือถือนักเรียน</li><li>ชื่อและคะแนนในภาพหน้านี้เป็นข้อมูลตัวอย่าง ไม่ใช่ของนักเรียนจริง</li></ul>
</section>
<section class="fin"><h2>ลองเปิดดูของจริง</h2><p>หน้าแรกและหน้าของนักเรียนเปิดดูได้ทันที ส่วนเครื่องมือครูต้องเข้าสู่ระบบ</p><p class="btns"><a class="btn" href="{SITE}" target="_blank" rel="noopener">เปิด Ghost Class</a><a class="btn line" href="./#d1">กลับเว็บ PA</a></p></section>
</main>
<dialog id="z" aria-label="ภาพขนาดใหญ่"><button type="button" aria-label="ปิด">ปิด</button><img alt=""><p></p></dialog>
<script>
const z=document.getElementById('z');
document.addEventListener('click',e=>{{const b=e.target.closest('[data-z]');if(b){{z.querySelector('img').src=b.dataset.z;z.querySelector('img').alt=z.querySelector('p').textContent=b.querySelector('img').alt;z.showModal()}}else if(e.target===z||e.target.closest('#z button'))z.close()}});
</script>
</body>
</html>
'''
open(P+'ghost-class.html','w',encoding='utf8').write(H)
W=[{'year':'2569','term':2,'code':c,'title':t,'detail':d,'url':SITE,'page':'ghost-class.html#'+sid(c),'files':[{'kind':'image','name':cap,'thumb':f'img/ghost/{n}.webp','src':f'img/ghost/{n}.webp'} for n,cap in I if n not in PH][:1]} for c,_,_,_,_,I,(t,d) in S]
open(P+'works-local.js','w',encoding='utf8').write('/* ผลงานที่มีหน้ารายละเอียดในเว็บนี้เอง (ไม่ได้มาจาก Google Drive) กดการ์ดแล้วไปที่ page */\nwindow.PA_LOCAL = '+json.dumps(W,ensure_ascii=False,indent=1)+';\n')
def ed(f,L):
    s=open(P+f,encoding='utf8').read()
    for a,b in L: assert s.count(a)==1,(f,s.count(a),a[:60]); s=s.replace(a,b)
    open(P+f,'w',encoding='utf8').write(s)
if 'PA_LOCAL' not in open(P+'app.js',encoding='utf8').read():
    ed('app.js',[
     ("    NOW = String(dr.current || schoolYear);","    (window.PA_LOCAL || []).forEach((w) => all.push({ ...w, dom: `d${w.code[0]}`, files: w.files.map((f) => ({ ...f })) }));\n    NOW = String(dr.current || schoolYear);"),
     ("const go = w.files.length ?","const go = w.page ? 'ดูรายละเอียดทั้งหมด' : w.files.length ?"),
     ("$('#dlg').close(); const pool","$('#dlg').close(); if (w.page) { location.href = w.page; return; } const pool"),
     ("PA_TRIP(own);","PA_TRIP(own.filter((w) => !w.page));")])
    ed('index.html',[('<script src="data.js?v=34"></script>','<script src="data.js?v=34"></script>\n<script src="works-local.js?v=34"></script>')])
    for f in ('index.html','admin.html'):
        h=open(P+f,encoding='utf8').read(); open(P+f,'w',encoding='utf8').write(h.replace('?v=34','?v=35'))
