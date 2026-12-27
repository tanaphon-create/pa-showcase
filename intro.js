/* อินโทรต้อนรับ: เล่นครั้งเดียวต่อการเปิดลิงก์หนึ่งครั้ง (รีเฟรชหน้าไม่เล่นซ้ำ) เปิดดูซ้ำได้ที่ ?intro
   โมเดล 3D ของเว็บเริ่มสร้างตอนฉากต้อนรับนิ่งแล้ว (PA_INTRO.quiet) ภาพทั้งหมดขยับด้วย transform/opacity จึงลื่นแม้เครื่องกำลังโหลด */
(() => {
  const again = /[?&]intro\b/.test(location.search); let seen = false;
  try { seen = !!sessionStorage.getItem('pa-intro'); sessionStorage.setItem('pa-intro', '1'); } catch { /* โหมดส่วนตัว */ }
  if ((seen && !again) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;

  const END = 9100, MAX = 16000, CALM = 7600, root = document.documentElement;
  const phone = matchMedia('(max-aspect-ratio:1/1),(pointer:coarse)').matches;   // มือถือ: ฉากเบาลง คำแรก ๆ ช้าลงให้อ่านทัน และจบตรงเวลาเสมอ ไม่รอโมเดล 3D
  const CREW = ['teach', 'win'];                                           // ตัวการ์ตูนยืนหน้าคุณครูสองข้าง
  const NAV = ['ข้อมูลครู', 'จัดการเรียนรู้', 'สนับสนุนการสอน', 'พัฒนาตนเอง', 'ประเด็นท้าทาย', 'รางวัล', 'เกียรติบัตร', 'ภาพกิจกรรม'];
  let n = 0; const word = (w) => w.match(/[ก-ฮ][\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]*|./g).map((c) => `<i style="--n:${n++}">${c}</i>`).join('');
  // จังหวะสี: [คำ, ท่าการ์ตูน, สีพื้น (สีเดียวกับหน้าหัวข้อ), สีพื้นเวที, ทิศที่เข้า x, y] คู่/คี่สลับข้างกัน
  const BEAT = [['สอน', 'teach', '#dc3a2a', '#a92317', 1, 0], ['ดูแล', 'care', '#0f8a58', '#08633d', -1, 0], ['พัฒนา', 'study', '#7f38d0', '#5a1fa0', 0, 1], ['ท้าทาย', 'find', '#e07008', '#ad5000', 0, -1], ['รางวัล', 'win', '#3c41c6', '#262a92', 1, 0]];
  const STRIP = ['#0b3f94', '#0e4aa9', '#1257bd', '#1663cc', '#1a6fdc', '#2b80ee', '#5aa2f8', '#ffd93b'];
  const beat = ([w, k, c, c2, dx, dy], i) => `<div class="bt ${i % 2 ? 'odd' : ''}" style="--i:${i};--c:${c};--c2:${c2};--dx:${dx};--dy:${dy};--len:${w.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, '').length}"><div class="bt-in"><i class="sun"></i><i class="flr"></i><p class="bw">${w}</p><img src="img/toon-${k}.webp" alt=""></div></div>`;
  const el = document.createElement('div'); el.className = phone ? 'intro phone' : 'intro'; el.id = 'intro'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'ยินดีต้อนรับ');
  el.innerHTML = `<div class="in-bg"></div><i class="in-wait"></i>
    <div class="in-ui">
      <div class="in-hero" aria-hidden="true"><i class="sun"></i><div class="in-me"><img src="img/teacher-front.webp" alt="" width="600" height="1302"></div><i class="flr"></i>${CREW.map((k, i) => `<img class="tn" style="--k:${i}" src="img/toon-${k}.webp" alt="">`).join('')}</div>
      <div class="in-name"><p class="in-word" aria-label="นายธนพล จินตนา"><span class="wa" aria-hidden="true">${word('นายธนพล')}</span><span class="wb" aria-hidden="true">${word('จินตนา')}</span></p>
        <div class="in-cap"><strong>ตำแหน่ง ครู</strong><p>โรงเรียนวังจันทร์วิทยา</p></div></div>
      <div class="say1"><i class="sun"></i><i class="flr"></i><img src="img/toon-hi.webp" alt=""><p aria-label="ยินดีต้อนรับ"><span aria-hidden="true">${(n = 0, word('ยินดี'))}</span><span aria-hidden="true">${word('ต้อนรับ')}</span></p></div>
      <div class="say2"><div class="s2-in"><i class="sun"></i><p class="s2-a">เข้าสู่</p><i class="flr"></i><p class="s2-b"><span>P</span><span>A</span></p><img class="l" src="img/toon-jump.webp" alt=""><img class="r" src="img/toon-point.webp" alt=""><p class="s2-c">แฟ้มผลงานข้อตกลงในการพัฒนางาน</p></div></div>
      <div class="in-beats" aria-hidden="true">${BEAT.map(beat).join('')}</div>
      <div class="in-strips" aria-hidden="true">${STRIP.map((c, i) => `<i style="--i:${i};--c:${c};--s:1"></i>`).join('')}</div>
      <ol class="in-bar" aria-hidden="true">${NAV.map((t, i) => `<li style="--i:${i}"><span>${t}</span></li>`).join('')}</ol>
      <button class="in-skip" type="button">ข้าม</button>
    </div>`;
  document.body.prepend(el); root.classList.add('intro-on');

  let open, calm, lifted = false, ready = false, t0 = 0;
  window.PA_INTRO = { phone, open: new Promise((r) => { open = r; }), quiet: new Promise((r) => { calm = r; }), ready() { ready = true; } };
  function lift() {
    if (lifted) return; lifted = true;
    if (phone) setTimeout(calm, 1500); else calm();   // มือถือ: สร้างโมเดลหลังม่านพ้นจอแล้ว ม่านจึงไม่สะดุด
    el.classList.add('lift'); setTimeout(open, 330);
    setTimeout(() => { root.classList.remove('intro-on'); }, 900);
    setTimeout(() => el.remove(), 1700);
  }
  /* นาฬิกาของอินโทรเอง: เครื่องสะดุดเมื่อไร ทุกฉากหยุดรอแล้วเล่นต่อจากจุดเดิม ไม่กระโดดข้าม */
  function start() {
    if (t0) return; t0 = performance.now();
    el.classList.add('go');
    const all = el.getAnimations({ subtree: true }); let v = 0, last = t0, rate = phone ? 0.8 : 1;
    if (phone) all.forEach((a) => { a.playbackRate = rate; });
    requestAnimationFrame(function f(t) {
      if (lifted) return;
      const d = Math.max(0, t - last); last = t;
      if (d > 90) { v += 16 * rate; all.forEach((a) => { a.currentTime = v; }); } else v += d * rate;
      if (rate < 1 && v > 3100) { rate = 1; all.forEach((a) => { a.playbackRate = 1; }); }
      if (!phone && v > CALM) calm();
      if (v > END && (phone || ready || t - t0 > MAX)) lift(); else requestAnimationFrame(f);
    });
  }
  // รอให้หน้าเว็บวาดครั้งแรกเสร็จ (ได้เฟรมลื่นติดกัน 4 เฟรม) แล้วค่อยเริ่ม จังหวะแรกจึงไม่หลุด
  function settle() {
    let ok = 0, last = performance.now(); const until = last + 1500;
    requestAnimationFrame(function f(t) { ok = t - last < 45 ? ok + 1 : 0; last = t; if (ok >= 4 || t > until) start(); else requestAnimationFrame(f); });
  }
  el.querySelector('.in-skip').onclick = lift;
  addEventListener('keydown', (e) => { if (e.key === 'Escape') lift(); });
  const pic = el.querySelector('.in-me img');
  Promise.race([Promise.all([document.fonts?.load("800 100px Prompt", 'ยินดี'), pic.decode?.().catch(() => {}), ...[...el.querySelectorAll('.bt img,.say1 img,img.tn,.s2-in img')].map((m) => m.decode().catch(() => {}))]), new Promise((r) => setTimeout(r, 2500))]).then(settle, settle);
})();
