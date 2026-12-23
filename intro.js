/* อินโทรต้อนรับ: เล่นครั้งเดียวต่อการเปิดลิงก์หนึ่งครั้ง (รีเฟรชหน้าไม่เล่นซ้ำ) เปิดดูซ้ำได้ที่ ?intro
   ระหว่างเล่น โมเดล 3D ของเว็บโหลดอยู่ข้างหลัง ภาพทั้งหมดขยับด้วย transform/opacity จึงลื่นแม้เครื่องกำลังโหลด */
(() => {
  const again = /[?&]intro\b/.test(location.search); let seen = false;
  try { seen = !!sessionStorage.getItem('pa-intro'); sessionStorage.setItem('pa-intro', '1'); } catch { /* โหมดส่วนตัว */ }
  if ((seen && !again) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;

  const MIN = 5400, MAX = 9000, N = 12, root = document.documentElement;   // ภาพในวง: img/intro/w0–w11.webp (ผลงานจริง)
  let n = 0; const word = (w) => w.match(/[ก-ฮ][\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]*|./g).map((c) => `<i style="--n:${n++}">${c}</i>`).join('');
  const pic2 = (i) => `<img src="img/intro/w${i}.webp" alt="" width="423" height="300">`;
  const el = document.createElement('div'); el.className = 'intro'; el.id = 'intro'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'ยินดีต้อนรับ');
  el.innerHTML = `<div class="in-bg"></div>
    <div class="in-ui">
      <div class="in-view" aria-hidden="true"><div class="in-cam">
        <div class="in-floor"><svg viewBox="0 0 1000 1000"><circle cx="500" cy="500" r="494" stroke-width="3"/><circle cx="500" cy="500" r="462" pathLength="120" stroke-width="16" stroke-dasharray=".14 .86"/><circle cx="500" cy="500" r="300" stroke-width="2" opacity=".5"/></svg></div>
        <div class="in-spin">${Array.from({ length: N }, (_, i) => `<b style="--f:${i / N};--i:${i}">${pic2(i)}${pic2(i)}</b>`).join('')}</div>
        <div class="in-me"><img src="img/teacher-front.webp" alt="" width="600" height="1302"></div>
      </div></div>
      <div class="in-text"><p class="in-word" aria-label="ยินดีต้อนรับ"><span aria-hidden="true">${word('ยินดีต้อนรับ')}</span></p>
        <div class="in-cap"><strong>ครูธนพล จินตนา</strong><p>แฟ้มผลงานข้อตกลงพัฒนางาน (PA) <span>โรงเรียนวังจันทร์วิทยา</span></p></div></div>
      <div class="in-bar" aria-hidden="true"></div>
      <button class="in-skip" type="button">ข้าม</button>
    </div>`;
  document.body.prepend(el); root.classList.add('intro-on');

  let open, lifted = false, ready = false, t0 = 0;
  const api = window.PA_INTRO = { open: new Promise((r) => { open = r; }), ready() { ready = true; if (t0) setTimeout(lift, Math.max(0, MIN - (performance.now() - t0))); } };
  function lift() {
    if (lifted) return; lifted = true;
    el.classList.add('lift'); setTimeout(open, 330);
    setTimeout(() => { root.classList.remove('intro-on'); }, 900);
    setTimeout(() => el.remove(), 1700);
  }
  function start() {
    if (t0) return; t0 = performance.now();
    // จังหวะแรกคำอยู่ใหญ่กลางจอ แล้วเลื่อนลงไปเป็นชื่อเรื่องใต้วงผลงาน
    const w = el.querySelector('.in-word span').getBoundingClientRect(), z = Math.min(1.9, innerWidth * 0.86 / w.width);
    el.style.setProperty('--wy', `${innerHeight * 0.48 - (w.top + w.height / 2)}px`); el.style.setProperty('--wz', z);
    el.classList.add('go');
    setTimeout(lift, MAX); if (ready) api.ready();
  }
  el.querySelector('.in-skip').onclick = lift;
  addEventListener('keydown', (e) => { if (e.key === 'Escape') lift(); });
  const pic = el.querySelector('.in-me img');
  Promise.race([Promise.all([document.fonts?.load("800 100px Prompt", 'ยินดี'), ...[pic, ...el.querySelectorAll('.in-spin img:first-child')].map((i) => i.decode?.().catch(() => {}))]), new Promise((r) => setTimeout(r, 1500))]).then(start, start);
})();
