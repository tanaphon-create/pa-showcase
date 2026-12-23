/* อินโทรต้อนรับ: เล่นครั้งเดียวต่อการเปิดลิงก์หนึ่งครั้ง (รีเฟรชหน้าไม่เล่นซ้ำ) เปิดดูซ้ำได้ที่ ?intro
   ระหว่างเล่น โมเดล 3D ของเว็บโหลดอยู่ข้างหลัง ภาพทั้งหมดขยับด้วย transform/opacity จึงลื่นแม้เครื่องกำลังโหลด */
(() => {
  const again = /[?&]intro\b/.test(location.search); let seen = false;
  try { seen = !!sessionStorage.getItem('pa-intro'); sessionStorage.setItem('pa-intro', '1'); } catch { /* โหมดส่วนตัว */ }
  if ((seen && !again) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;

  const MIN = 5000, MAX = 9000, root = document.documentElement;
  const ICON = ['books', 'desk', 'cap', 'target', 'trophy', 'cert', 'camera'];
  const NAV = ['ข้อมูลครู', 'จัดการเรียนรู้', 'สนับสนุนการสอน', 'พัฒนาตนเอง', 'ประเด็นท้าทาย', 'รางวัล', 'เกียรติบัตร', 'ภาพกิจกรรม'];
  let n = 0; const word = (w) => w.match(/[ก-ฮ][\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]*|./g).map((c) => `<i style="--n:${n++}">${c}</i>`).join('');
  const orbit = (side) => `<div class="in-half ${side}"><div class="in-orbit"><div class="in-spin">${ICON.map((k, i) => `<b style="--a:${i / ICON.length * 360}deg;--i:${i}"><em><img src="img/intro/${k}.webp" alt="" width="300" height="300"></em></b>`).join('')}</div></div></div>`;
  const tick = (r, len, count, w) => `<circle cx="500" cy="500" r="${r}" pathLength="${count}" stroke-width="${w}" stroke-dasharray="${len} ${1 - len}"/>`;
  const el = document.createElement('div'); el.className = 'intro'; el.id = 'intro'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'ยินดีต้อนรับ');
  el.innerHTML = `<div class="in-bg"></div>
    <div class="in-ui">
      <div class="in-light" aria-hidden="true"><i></i></div>
      <div class="in-ring" aria-hidden="true"><svg class="r1" viewBox="0 0 1000 1000">${tick(486, 0.16, 120, 14)}</svg><svg class="r2" viewBox="0 0 1000 1000">${tick(440, 0.86, 8, 5)}</svg></div>
      <p class="in-word" aria-label="ยินดีต้อนรับ"><span class="wa" aria-hidden="true">${word('ยินดี')}</span><span class="wb" aria-hidden="true">${word('ต้อนรับ')}</span></p>
      <div class="in-hero" aria-hidden="true">${orbit('back')}<div class="in-me"><img src="img/teacher-front.webp" alt="" width="600" height="1302"></div>${orbit('front')}</div>
      <div class="in-cap"><p>แฟ้มผลงานข้อตกลงพัฒนางาน (PA)</p><strong>ครูธนพล จินตนา</strong><p>โรงเรียนวังจันทร์วิทยา</p></div>
      <ol class="in-bar" aria-hidden="true">${NAV.map((t, i) => `<li style="--i:${i}"><span>${t}</span></li>`).join('')}</ol>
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
    // จังหวะแรกสองคำอยู่ชิดกันกลางจอ แล้วค่อยแยกออกให้ครูขึ้นมาตรงกลาง
    const [a, b] = ['.wa', '.wb'].map((q) => el.querySelector(q).getBoundingClientRect()), W = innerWidth, tall = innerHeight > W;
    const s = el.style;
    if (tall) { const y = innerHeight * 0.44 - (a.top + b.bottom) / 2; s.setProperty('--ay', `${y}px`); s.setProperty('--by', `${y}px`); }
    else { const x = (W - a.width - b.width) / 2; s.setProperty('--ax', `${x - a.left}px`); s.setProperty('--bx', `${x + a.width - b.left}px`); }
    el.classList.add('go');
    setTimeout(lift, MAX); if (ready) api.ready();
  }
  el.querySelector('.in-skip').onclick = lift;
  addEventListener('keydown', (e) => { if (e.key === 'Escape') lift(); });
  const pic = el.querySelector('.in-me img');
  Promise.race([Promise.all([document.fonts?.load("800 100px Prompt", 'ยินดี'), pic.decode?.().catch(() => {})]), new Promise((r) => setTimeout(r, 1500))]).then(start, start);
})();
