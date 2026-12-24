/* อินโทรต้อนรับ: เล่นครั้งเดียวต่อการเปิดลิงก์หนึ่งครั้ง (รีเฟรชหน้าไม่เล่นซ้ำ) เปิดดูซ้ำได้ที่ ?intro
   โมเดล 3D ของเว็บเริ่มสร้างตอนฉากต้อนรับนิ่งแล้ว (PA_INTRO.quiet) ภาพทั้งหมดขยับด้วย transform/opacity จึงลื่นแม้เครื่องกำลังโหลด */
(() => {
  const again = /[?&]intro\b/.test(location.search); let seen = false;
  try { seen = !!sessionStorage.getItem('pa-intro'); sessionStorage.setItem('pa-intro', '1'); } catch { /* โหมดส่วนตัว */ }
  if ((seen && !again) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;

  const MIN = 9000, MAX = 16000, CALM = 7400, root = document.documentElement;
  const ICON = ['books', 'desk', 'cap', 'target', 'trophy', 'cert', 'camera'];
  const NAV = ['ข้อมูลครู', 'จัดการเรียนรู้', 'สนับสนุนการสอน', 'พัฒนาตนเอง', 'ประเด็นท้าทาย', 'รางวัล', 'เกียรติบัตร', 'ภาพกิจกรรม'];
  let n = 0; const word = (w) => w.match(/[ก-ฮ][\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]*|./g).map((c) => `<i style="--n:${n++}">${c}</i>`).join('');
  const orbit = (side) => `<div class="in-half ${side}"><div class="in-orbit"><div class="in-spin">${ICON.map((k, i) => `<b style="--a:${i / ICON.length * 360}deg;--i:${i}"><em><img src="img/intro/${k}.webp" alt="" width="300" height="300"></em></b>`).join('')}</div></div></div>`;
  // จังหวะสี: [คำ, โมเดล, สีพื้น, สีคำซ้อน, ทิศที่เข้า x, y, ตำแหน่งโมเดล x%, y%]
  const BEAT = [['สอน', 'books', '#dc3a2a', '#ee5b48', 1, 0, 78, 27], ['ดูแล', 'desk', '#0f8a58', '#26a771', -1, 0, 20, 74], ['พัฒนา', 'cap', '#7f38d0', '#9a59e4', 0, 1, 80, 70],
    ['ท้าทาย', 'target', '#e07008', '#f38f2c', 0, -1, 17, 28], ['รางวัล', 'trophy', '#3c41c6', '#5b61de', 1, 0, 80, 28]];
  const STRIP = ['#1a6fdc', '#dc3a2a', '#0f8a58', '#7f38d0', '#e07008', '#3c41c6', '#0a8f99', '#d93478'];
  const beat = ([w, k, c, c2, dx, dy, x, y], i) => `<div class="bt" style="--i:${i};--c:${c};--c2:${c2};--dx:${dx};--dy:${dy};--x:${x}%;--y:${y}%;--len:${w.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, '').length}"><div class="bt-in"><p class="gh">${(w + ' ').repeat(6)}</p><p class="gh lo">${(w + ' ').repeat(6)}</p><p class="bw">${w}</p><img src="img/intro/${k}.webp" alt=""></div></div>`;
  const el = document.createElement('div'); el.className = 'intro'; el.id = 'intro'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'ยินดีต้อนรับ');
  el.innerHTML = `<div class="in-bg"></div>
    <div class="in-ui">
      <div class="in-light" aria-hidden="true"><i></i></div>
      <p class="in-word" aria-label="นายธนพล จินตนา"><span class="wa" aria-hidden="true">${word('นายธนพล')}</span><span class="wb" aria-hidden="true">${word('จินตนา')}</span></p>
      <div class="in-hero" aria-hidden="true">${orbit('back')}<div class="in-me"><img src="img/teacher-front.webp" alt="" width="600" height="1302"></div>${orbit('front')}</div>
      <div class="in-cap"><strong>ตำแหน่ง ครู</strong><p>โรงเรียนวังจันทร์วิทยา</p></div>
      <div class="say1"><p aria-label="ยินดีต้อนรับ"><span aria-hidden="true">${(n = 0, word('ยินดี'))}</span><span aria-hidden="true">${word('ต้อนรับ')}</span></p></div>
      <div class="say2"><div class="s2-in"><p class="gh" aria-hidden="true">${'PA '.repeat(12)}</p><p class="gh lo" aria-hidden="true">${'PA '.repeat(12)}</p><div class="s2-t"><p class="s2-a">เข้าสู่</p><p class="s2-b">PA</p><p class="s2-c">แฟ้มผลงานข้อตกลงในการพัฒนางาน</p></div></div></div>
      <div class="in-beats" aria-hidden="true">${BEAT.map(beat).join('')}</div>
      <div class="in-strips" aria-hidden="true">${STRIP.map((c, i) => `<i style="--i:${i};--c:${c};--s:${i % 2 ? -1 : 1}"></i>`).join('')}</div>
      <ol class="in-bar" aria-hidden="true">${NAV.map((t, i) => `<li style="--i:${i}"><span>${t}</span></li>`).join('')}</ol>
      <button class="in-skip" type="button">ข้าม</button>
    </div>`;
  document.body.prepend(el); root.classList.add('intro-on');

  let open, calm, lifted = false, ready = false, t0 = 0;
  const api = window.PA_INTRO = { open: new Promise((r) => { open = r; }), quiet: new Promise((r) => { calm = r; }), ready() { ready = true; if (t0) setTimeout(lift, Math.max(0, MIN - (performance.now() - t0))); } };
  function lift() {
    if (lifted) return; lifted = true; calm();
    el.classList.add('lift'); setTimeout(open, 330);
    setTimeout(() => { root.classList.remove('intro-on'); }, 900);
    setTimeout(() => el.remove(), 1700);
  }
  function start() {
    if (t0) return; t0 = performance.now();
    el.classList.add('go');
    setTimeout(calm, CALM);                       // ฉากต้อนรับนิ่งแล้ว จึงให้หน้าเว็บเริ่มสร้างโมเดล 3D (งานหนัก ถ้าทำระหว่างเล่น ภาพจะค้างและบางฉากหาย)
    setTimeout(lift, MAX); if (ready) api.ready();
  }
  // รอให้หน้าเว็บวาดครั้งแรกเสร็จ (ได้เฟรมลื่นติดกัน 4 เฟรม) แล้วค่อยเริ่ม จังหวะแรกจึงไม่หลุด
  function settle() {
    let ok = 0, last = performance.now(); const until = last + 2500;
    requestAnimationFrame(function f(t) { ok = t - last < 45 ? ok + 1 : 0; last = t; if (ok >= 4 || t > until) start(); else requestAnimationFrame(f); });
  }
  el.querySelector('.in-skip').onclick = lift;
  addEventListener('keydown', (e) => { if (e.key === 'Escape') lift(); });
  const pic = el.querySelector('.in-me img');
  Promise.race([Promise.all([document.fonts?.load("800 100px Prompt", 'ยินดี'), pic.decode?.().catch(() => {}), ...[...el.querySelectorAll('.bt img')].map((m) => m.decode().catch(() => {}))]), new Promise((r) => setTimeout(r, 2500))]).then(settle, settle);
})();
