/* ผนังรูปโค้ง 3D และตัวเปิดดูรูป/เอกสารเต็มจอ */
(() => {
  const $ = (s) => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pic = (src, alt = '') => { const i = new Image(); i.referrerPolicy = 'no-referrer'; i.alt = alt; i.src = src; i.draggable = false; return i; };

  /* ---------- ผนังรูป ---------- */
  let tiles = [], rows = 1, R = 0, ang = 0, v = 0, x0 = null, moved = false, hover = false, on = false, last = 0;
  const host = $('#ring-view'), ring = $('#ring');
  window.PA_WALL = (works) => {
    const shots = works.filter((w) => !w.url).flatMap((w) => w.files.map((f, k) => ({ w, f, k })).filter((x) => x.f.kind === 'image'));
    ring.innerHTML = ''; tiles = []; ang = v = 0;
    $('#wall').hidden = shots.length < 5; if (shots.length < 5) return;  // รูปน้อยเกินไป ไม่แสดงผนัง
    rows = shots.length >= 10 ? 2 : 1; host.style.setProperty('--rows', rows);
    const use = shots.slice(0, 48);
    let per = Math.max(15, Math.ceil(use.length / rows)); while ((per * rows) % use.length) per++;   // ให้รูปวนครบรอบพอดี ไม่ซ้ำติดกัน
    const step = 360 / per;
    for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) {
      const s = use[(i * rows + r) % use.length], b = document.createElement('button');
      b.className = 'tile'; b.append(pic(s.f.thumb)); b.setAttribute('aria-label', `เปิดรูป ${s.w.title}`);
      if (i * rows + r >= use.length) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
      b.onclick = () => { if (!moved) window.PA_VIEW.open(works, s.w, s.k); };
      ring.append(b); tiles.push({ b, a: i * step + (r ? step / 2 : 0), r, step });
    }
    lay();
  };
  function lay() {
    const w = tiles[0]?.b.offsetWidth; if (!w) return;
    R = (w + 18) / 2 / Math.tan(tiles[0].step / 2 * Math.PI / 180);
    tiles.forEach((t) => { t.b.style.transform = `rotateY(${t.a}deg) translate3d(0,${(t.r - (rows - 1) / 2) * (w * 2 / 3 + 18)}px,${-R}px)`; });
    draw();
  }
  function draw() {
    ring.style.transform = `translateZ(${R * 0.72}px) rotateY(${ang}deg)`;
    tiles.forEach((t) => { const d = Math.abs(((t.a + ang + 540) % 360 + 360) % 360 - 180); t.b.style.visibility = d > 72 ? 'hidden' : ''; });
  }
  function tick(now) {
    if (!on) return;
    const dt = Math.min(50, now - last); last = now;
    if (x0 === null) { ang += v * dt; v *= 0.95; if (!calm && !hover) ang += 0.0045 * dt; draw(); }
    requestAnimationFrame(tick);
  }
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(tick); } }).observe(host);
  new ResizeObserver(lay).observe(host);
  host.addEventListener('pointerenter', (e) => { hover = e.pointerType === 'mouse'; });
  host.addEventListener('pointerleave', () => { hover = false; });
  host.addEventListener('pointerdown', (e) => { x0 = e.clientX; v = 0; moved = false; });
  addEventListener('pointermove', (e) => {
    if (x0 === null) return; const d = e.clientX - x0;
    if (!moved && Math.abs(d) < 6) return;
    moved = true; host.classList.add('drag'); ang -= d * 0.07; v = -d * 0.07 / 16; x0 = e.clientX; draw();
  });
  const up = () => { x0 = null; host.classList.remove('drag'); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  host.addEventListener('focusin', (e) => { const t = tiles.find((k) => k.b === e.target); if (t && e.target.matches(':focus-visible')) { ang = -t.a; host.scrollLeft = 0; draw(); } });

  /* ---------- ชั้นวางเอกสาร ---------- */
  window.PA_SHELF = (works) => {
    const docs = works.flatMap((w) => w.files.map((f, k) => ({ w, f, k })).filter((x) => x.f.kind === 'doc'));
    const box = $('#shelves'); box.innerHTML = '';
    $('#docs').hidden = $('#nav-docs').hidden = !docs.length; if (!docs.length) return;
    $('#docs-n').textContent = `ปีการศึกษา ${docs[0].w.year} มี ${docs.length} ฉบับ กดที่ปกเพื่ออ่าน`;
    // เปิดจากชั้นนี้ เลื่อนซ้ายขวาจะไปเอกสารฉบับถัดไป ไม่ปนกับรูป
    const only = works.map((w) => ({ ...w, files: w.files.filter((f) => f.kind === 'doc') })).filter((w) => w.files.length);
    const shelf = (label, list) => {                                     // หนึ่งชั้นต่อหนึ่งเทอม
      box.insertAdjacentHTML('beforeend', `<h3 class="term">${label}<span>${list.length} ฉบับ</span></h3>`);
      const row = document.createElement('div'); row.className = 'shelf'; box.append(row);
      if (!list.length) row.innerHTML = '<p>ยังไม่มีเอกสารในเทอมนี้</p>';
      list.forEach((x) => row.append(book(x)));
    };
    const book = ({ w, f }) => {
      const b = document.createElement('button'), page = document.createElement('span'), name = document.createElement('strong'), tag = document.createElement('small');
      b.className = 'bk'; page.className = 'page'; page.append(pic(f.thumb));
      name.textContent = (f.name || w.title).replace(/\.[a-z0-9]{2,5}$/i, ''); tag.textContent = w.code ? `ตัวชี้วัด ${w.code}` : 'ผลงานอื่น';
      b.append(page, name, tag);
      b.onclick = () => { const o = only.find((x) => x.i === w.i); window.PA_VIEW.open(only, o, o.files.indexOf(f)); };
      return b;
    };
    [1, 2].forEach((t) => shelf(`เทอม ${t}`, docs.filter((x) => x.w.term === t)));
    const whole = docs.filter((x) => !x.w.term); if (whole.length) shelf('ใช้ทั้งปี', whole);
  };

  /* ---------- ตัวเปิดดูเต็มจอ ---------- */
  const V = $('#view'), stage = $('#v-stage'), strip = $('#v-strip');
  let list = [], at = 0, timer = 0, playing = false, shown = null;
  function show(i, dir = 1) {
    at = (i + list.length) % list.length;
    const { w, f, k } = list[at], old = stage.querySelector('.shot-item:not(.bye)'), el = document.createElement('div');
    V.style.cssText = w.vars; V.style.setProperty('--dir', dir);
    $('#v-tag').textContent = w.tag; $('#v-title').textContent = w.title;
    $('#v-cap').textContent = [`${k + 1} จาก ${w.files.length}`, f.name].filter(Boolean).join('  ');
    const o = $('#v-open'), url = w.url || (f.kind === 'image' ? '' : f.open);
    o.hidden = !url; o.style.display = url ? '' : 'none'; if (url) { o.href = url; o.textContent = w.url ? 'เปิดเว็บไซต์' : 'เปิดไฟล์'; }
    el.className = 'shot-item';
    if (f.kind === 'image') {
      const m = pic(f.src, f.name || w.title); el.append(m);
      m.onerror = () => { m.onerror = null; el.innerHTML = '<p>เปิดรูปนี้ไม่ได้ ไฟล์อาจยังไม่ได้แชร์</p>'; };
      m.onclick = () => { if (!dragged) { play(false); el.classList.toggle('zoom'); el.scrollTo(el.scrollWidth / 4, el.scrollHeight / 4); } };
    } else { const fr = document.createElement('iframe'); fr.src = f.embed; fr.title = f.name || w.title; fr.allow = 'autoplay; fullscreen'; el.append(fr); }
    if (old) { old.classList.add('bye'); old.classList.remove('zoom'); old.style.transform = `translateX(${-dir * 60}%) rotateY(${dir * 40}deg)`; old.style.opacity = 0; setTimeout(() => old.remove(), 450); }
    if (old && !calm) { el.style.transform = `translateX(${dir * 60}%) rotateY(${-dir * 40}deg)`; el.style.opacity = 0; }
    stage.append(el); el.getBoundingClientRect(); el.style.transform = ''; el.style.opacity = '';
    if (shown !== w) {
      shown = w; strip.innerHTML = '';
      w.files.forEach((x, n) => { const b = document.createElement('button'); b.className = `mini ${x.kind}`; b.setAttribute('aria-label', x.name || `ไฟล์ที่ ${n + 1}`); b.append(pic(x.thumb)); b.onclick = () => { play(false); const to = list.findIndex((q) => q.w === w && q.k === n); show(to, to >= at ? 1 : -1); }; strip.append(b); });
      strip.hidden = w.files.length < 2; strip.style.display = w.files.length < 2 ? 'none' : '';
    }
    [...strip.children].forEach((b, n) => b.setAttribute('aria-current', n === k));
    const c = strip.children[k]; if (c) strip.scrollTo({ left: c.offsetLeft - strip.clientWidth / 2 + 40, behavior: calm ? 'auto' : 'smooth' });
    const nx = list[(at + 1) % list.length].f; if (nx.kind === 'image') pic(nx.src);        // โหลดรูปถัดไปรอไว้
    arm();
  }
  function arm() {
    clearTimeout(timer); V.querySelector('.timer')?.remove();
    if (!playing) return;
    const ms = list[at].f.kind === 'image' ? 6000 : 15000, bar = document.createElement('i');
    bar.className = 'timer'; bar.style.animationDuration = `${ms}ms`; V.append(bar);
    timer = setTimeout(() => show(at + 1, 1), ms);
  }
  function play(on) { playing = on; $('#v-play').setAttribute('aria-pressed', on); $('#v-play').setAttribute('aria-label', on ? 'หยุดเล่นอัตโนมัติ' : 'เล่นอัตโนมัติ'); arm(); }
  const move = (d) => { play(false); show(at + d, d); };
  $('#v-prev').onclick = () => move(-1); $('#v-next').onclick = () => move(1);
  $('#v-play').onclick = () => play(!playing); $('#v-x').onclick = () => V.close();
  V.addEventListener('close', () => { play(false); stage.innerHTML = ''; shown = null; if (document.fullscreenElement) document.exitFullscreen(); });
  V.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') move(1); else if (e.key === 'ArrowLeft') move(-1); else if (e.key === ' ' && e.target === V) { e.preventDefault(); play(!playing); } });
  let sx = null, dragged = false;
  stage.addEventListener('pointerdown', (e) => { dragged = false; sx = stage.querySelector('.zoom') ? null : e.clientX; });
  stage.addEventListener('pointerup', (e) => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 50) { dragged = true; move(d < 0 ? 1 : -1); } });
  stage.addEventListener('pointercancel', () => { sx = null; });

  window.PA_VIEW = {
    open(works, w, k = 0, auto = false) {
      list = works.flatMap((x) => x.files.map((f, n) => ({ w: x, f, k: n }))); if (!list.length) return;
      V.showModal(); stage.innerHTML = ''; shown = null; playing = auto;
      if (auto) document.documentElement.requestFullscreen?.().catch(() => {});
      show(w ? Math.max(0, list.findIndex((x) => x.w === w && x.k === k)) : 0); play(auto); $('#v-next').focus({ focusVisible: false });
    },
  };
})();
