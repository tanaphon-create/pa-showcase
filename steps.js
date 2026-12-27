/* เส้นทางครู ในหมวด "การทำงาน": บันได 4 ปี กดที่ปีเพื่อดูผลงานเด่นของปีนั้น
   แก้ที่ PA_YEARS: y ปีบนเกียรติบัตร, h หัวเรื่องของปี, s คำบรรยาย, pos ตำแหน่งที่ได้รับ [วันที่, ตำแหน่ง, คำประกอบ], best เลขเกียรติบัตรใน certs.js เรียงตามความเด่น
   short = ชื่อย่อของผลงาน (ไม่ใส่ = ใช้ชื่อใน certs.js) */
window.PA_YEARS = [
  { y: '2566', h: 'ก้าวแรกบนเส้นทางครู', s: 'เริ่มรับราชการที่โรงเรียนวังจันทร์วิทยา', pos: ['27 พฤศจิกายน 2566', 'ครูผู้ช่วย', 'บรรจุและแต่งตั้งให้ดำรงตำแหน่ง'], best: [] },
  { y: '2567', h: 'สร้างสื่อที่ได้รับการยอมรับ', s: 'ผลงานสื่อเทคโนโลยีได้รับรางวัลระดับเขตพื้นที่', best: ['026'] },
  { y: '2568', h: 'เติบโตสู่ตำแหน่งครู', s: 'พัฒนานวัตกรรม ควบคู่กับการดูแลช่วยเหลือผู้เรียน', pos: ['27 พฤศจิกายน 2568', 'ครู', 'แต่งตั้งให้ดำรงตำแหน่ง'], best: ['020', '016', '052'] },
  { y: '2569', h: 'ปีแห่งความภาคภูมิใจ', s: 'ผลงานครูและผู้เรียนได้รับรางวัลทั้งระดับเขตพื้นที่ ระดับจังหวัด และระดับประเทศ', best: ['059', '061', '064', '062', '058'] },
];
window.PA_BEST_NAMES = {
  '026': 'Best Practice สื่อ OBEC Content Center', '020': 'นวัตกรรมสร้างสรรค์คน\u2060ดี', '016': 'ระบบดูแลช่วยเหลือนักเรียน ม.5/3', '052': 'ภาพยนตร์สั้น งานศิลปหัตถกรรมนักเรียน ครั้งที่ 72',
  '059': 'Best Practice “ปริศนาคดีปิดโรงเรียน”', '061': 'Best Practice “นักสืบประวัติศาสตร์”', '064': 'นวัตกรรมสร้างสรรค์คน\u2060ดี', '062': 'สวดมนต์หมู่ทำนองสรภัญญะ ม.ต้น', '058': 'TO BE NUMBER ONE Dancercise Rayong 2026',
};
window.PA_STEPS = {
  html() {
    const Y = window.PA_YEARS, C = window.PA_CERTS || [], last = Y.length - 1;
    const card = (id) => { const c = C.find((x) => x.id === id); return c ? `<li><button class="aw" data-best="${id}"><img src="img/cert/${id}-s.webp" width="640" height="453" alt=""><span class="aw-t"><strong>${c.l}</strong><span>${window.PA_BEST_NAMES[id] || c.t}</span><small>${c.o}</small></span><em>ดูเกียรติบัตร</em></button></li>` : ''; };
    return `<section class="way" data-y="${last}" aria-labelledby="way-h"><header><h3 id="way-h">เส้นทางแห่งความเป็นครู</h3><p>เติบโตไปพร้อมกับผู้เรียน ตั้งแต่วันแรกที่รับราชการจนถึงวันนี้</p></header>
      <div class="way-st" role="tablist" aria-label="เลือกปี"><img class="way-me hi" src="img/toon-hi.webp" alt="ตัวการ์ตูนครูธนพลโบกมือทักทาย"><p class="way-say" aria-hidden="true">สวัสดีครับ</p><img class="way-me win" src="img/toon-win.webp" alt="ตัวการ์ตูนครูธนพลชูถ้วยรางวัล">
      ${Y.map((x, i) => `<button role="tab" id="way-t${i}" aria-controls="way-p${i}" aria-selected="${i === last}" ${i === last ? '' : 'tabindex="-1"'} data-way="${i}" style="--i:${i}"><b>${x.y}</b><span>${x.h}</span></button>`).join('')}</div>
      ${Y.map((x, i) => `<div class="way-p" role="tabpanel" id="way-p${i}" aria-labelledby="way-t${i}" data-i="${i}" ${i === last ? '' : 'hidden'}><div class="way-in"><h4>${x.h}</h4><p>${x.s}</p></div>
        ${x.pos ? `<div class="way-pos"><p>${x.pos[2]}</p><strong>${x.pos[1]}</strong><p>${x.pos[0]}</p></div>` : ''}${x.best.length ? `<ul class="aws n${x.best.length}">${x.best.map(card).join('')}</ul>` : ''}</div>`).join('')}
      <button class="btn way-all" data-go="certs">ดูเกียรติบัตรทั้งหมด</button></section>`;
  },
  run(el) {
    this.eye?.disconnect(); if (!el) return;
    const tabs = [...el.querySelectorAll('[data-way]')], pans = [...el.querySelectorAll('.way-p')];
    const hop = (i) => { const m = el.querySelector(['.hi', '', '', '.win'][i] || 'x'); if (m) { m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop'); } };
    const pick = (i, focus) => { el.dataset.y = i; tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; }); pans.forEach((p, n) => { p.hidden = n !== i; }); if (focus) tabs[i].focus(); hop(i); };
    el.addEventListener('click', (e) => { const t = e.target.closest('[data-way]'), m = e.target.closest('.way-me'); if (t) pick(+t.dataset.way); if (m) pick(m.matches('.win') ? 3 : 0); if (e.target.closest('[data-go]')) document.querySelector('.nav a[href="#certs"]')?.click(); });
    el.querySelector('.way-st').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((+el.dataset.y + d + tabs.length) % tabs.length, true); } });
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    el.classList.add('wait'); this.eye = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { el.classList.add('up'); this.eye.disconnect(); } }), { threshold: 0.3 }); this.eye.observe(el.querySelector('.way-st'));
  },
};
