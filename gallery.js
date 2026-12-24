/* ผนังรูปโค้ง 3D และตัวเปิดดูรูป/เอกสารเต็มจอ */
(() => {
  const $ = (s) => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pic = (src, alt = '') => { const i = new Image(); i.referrerPolicy = 'no-referrer'; i.alt = alt; i.src = src; i.draggable = false; return i; };

  /* ---------- เลื่อนหน้าเว็บแล้วรูปพุ่งออกมาจากความลึกทีละรูป ---------- */
  const TRIP_MAX = 8, trip = $('#trip'), cap = $('#trip-cap');
  let isFilm = false, frames = [], seat = -1, busy = false, pos = null, then = 0;
  // แถบเมนูใช้สีเดียวกับรูปที่อยู่ใต้มัน
  let tinted = '';
  const tint = () => {
    const nav = $('.nav'), r = trip.getBoundingClientRect(), on = !trip.hidden && r.top <= 32 && r.bottom > 32;
    const key = on ? trip.style.cssText : ''; if (key === tinted) return; tinted = key;
    ['bg', 'bg2', 'ink', 'acc'].forEach((k) => {
      const v = on && trip.style.getPropertyValue('--' + k);
      if (v) nav.style.setProperty('--' + k, v); else nav.style.removeProperty('--' + k);
    });
  };
  // สองเฟรม: ให้ช่วงเลื่อนรูปเปลี่ยนสีเสร็จก่อน
  addEventListener('scroll', () => requestAnimationFrame(() => requestAnimationFrame(tint)), { passive: true });

  const keep = (t) => t.replace(/\([^)]*\)/g, (m) => m.replace(/ /g, '\u00a0')).replace(/ยาเสพติด/g, 'ยา\u2060เสพติด');   // วันที่ในวงเล็บไม่แยกบรรทัด
  // คำนวณตำแหน่งแขวนรูปจากสัดส่วนรูปจริง ให้เต็มผนังโดยไม่ซ้อนกัน
  function hang(f, i) {
    const box = $('#trip-stage'), pad = innerWidth <= 760 ? 16 : Math.max(32, innerWidth * 0.05), W = Math.min(1320, box.clientWidth - pad * 2), H = box.clientHeight, phone = innerWidth <= 760 && W < H * 1.25;
    const q = f.arts.map((a) => a.r), P = 0, g = innerWidth <= 760 ? 12 : 22, flip = i % 2; let o, tw, th;
    if (q.length === 1) { const w = Math.min(W, (H - P) * q[0], 1180); o = [[0, 0, w]]; tw = w; th = w / q[0] + P; }
    else if (phone) {
      const s = 0.86, u = 0.74, need = q.length === 3 ? (w) => w / q[0] + g + (w - g) / (q[1] + q[2]) : (w) => w * s / q[0] + g + w * u / q[1];
      let w = W; while (need(w) > H && w > 120) w -= 4;
      const y = q.length === 3 ? w / q[0] + g : w * s / q[0] + g, h = (w - g) / (q[1] + q[2]);
      o = q.length === 3 ? [[0, 0, w], [0, y, h * q[1]], [h * q[1] + g, y, h * q[2]]] : [[0, 0, w * s], [w * (1 - u), y, w * u]];
      tw = w; th = need(w);
      if (flip) o = o.map(([x, yy, ww], k) => (q.length === 2 || k === 0 ? [w - x - ww, yy, ww] : [x, yy, ww]));
    } else if (q.length === 2) {   // รูปเด่นกับรูปรอง แขวนเหลื่อมระดับ
      const k = 0.74, h = Math.min((W - g * 1.6) / (q[0] + k * q[1]), (H - P) * 0.94), drop = h * (1 - k) * 0.72;
      o = [[0, 0, h * q[0]], [h * q[0] + g * 1.6, drop, h * k * q[1]]]; tw = o[1][0] + o[1][2]; th = h + P;
      if (flip) o = o.map(([x, y, w]) => [tw - x - w, y, w]);
    } else {                       // รูปใหญ่หนึ่ง รูปเล็กสองซ้อนกันด้านข้าง
      const c = 1 / (1 / q[1] + 1 / q[2]), h = Math.min(H - P, (W - g + (P + g) * c) / (q[0] + c)), w = (h - P - g) * c;
      tw = h * q[0] + g + w; th = h + P; o = [[0, 0, h * q[0]], [h * q[0] + g, 0, w], [h * q[0] + g, w / q[1] + P + g, w]];
      if (flip) o = o.map(([x, y, ww]) => [tw - x - ww, y, ww]);
    }
    const L = (box.clientWidth - tw) / 2, T = Math.max(0, (H - th) / 2);
    f.arts.forEach((a, k) => { a.b.style.cssText = `left:${L + o[k][0]}px;top:${T + o[k][1]}px;width:${o[k][2]}px;--r:${a.r}`; });
  }
  const rehang = () => { if (isFilm && !calm) frames.forEach(hang); };

  const NIL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';   // ยังไม่โหลดรูปของฉากที่อยู่ไกล
  window.PA_TRIP = (works, film) => {
    isFilm = !!film;
    const all = works.flatMap((w) => w.files.map((f, k) => ({ w, f, k })).filter((x) => x.f.kind === 'image'));
    // รูปแรกของแต่ละผลงานมาก่อน แล้วค่อยรูปที่เหลือ ภาพหน้าจอเว็บใช้เติมเมื่อรูปจริงยังน้อย
    const first = (l) => { const seen = new Set(), a = [], b = []; l.forEach((x) => { (seen.has(x.w) ? b : a).push(x); seen.add(x.w); }); return [...a, ...b]; };
    const real = first(all.filter((x) => !x.w.url)), web = first(all.filter((x) => x.w.url));
    // ภาพกิจกรรม: กิจกรรมละฉากเดียว คัดมา 1–3 รูป ดูครบทุกรูปในอัลบั้มด้านล่าง
    const use = isFilm ? works.map((w) => ({ w, files: w.top.map((k) => w.files[k]) })) : (real.length < 3 ? [...real, ...web] : real).slice(0, TRIP_MAX);
    const box = $('#trip-stage'); box.innerHTML = ''; cap.innerHTML = ''; seat = -1; frames = []; pos = null; tinted = '-';
    trip.hidden = use.length < 2; if (use.length < 2) return;
    trip.classList.toggle('flat', calm); trip.classList.toggle('film', isFilm);
    trip.style.height = calm ? '' : `${100 + (use.length - 1) * 70}vh`;
    if (isFilm) frames = use.map((x, i) => {
      const room = document.createElement('div'); room.className = 'room'; box.append(room);
      const f = { ...x, b: room, side: i % 2 ? 1 : -1, sharp: false };
      f.arts = x.files.map((file, j) => {
        const b = document.createElement('button'), im = pic(calm || i < 3 ? file.thumb : NIL), a = { f: file, b, im, r: 1.5 };
        b.className = 'art'; b.append(im); b.setAttribute('aria-label', `เปิดรูป ${file.name}`);
        im.addEventListener('load', () => { const n = im.naturalWidth / im.naturalHeight; if (n && !im.src.startsWith('data:') && Math.abs(n - a.r) > 0.01) { a.r = n; b.style.setProperty('--r', n); if (!calm) hang(f, i); } });
        b.onclick = () => window.PA_VIEW.open(works, x.w, x.w.top[j]);
        b.onfocus = () => { if (!calm && b.matches(':focus-visible')) scrollTo({ top: trip.offsetTop + i * innerHeight * 0.7, behavior: 'instant' }); };
        room.append(b); return a;
      });
      if (!calm) hang(f, i); return f;
    });
    else frames = use.map((x, i) => {
      const b = document.createElement('button'), im = pic(x.f.thumb);
      // กรอบตามสัดส่วนรูปจริง ทั้งแนวตั้งและแนวนอน
      im.addEventListener('load', () => { if (im.naturalHeight) b.style.setProperty('--r', Math.min(3, Math.max(0.5, im.naturalWidth / im.naturalHeight))); });
      b.className = 'frame'; b.append(im); b.setAttribute('aria-label', `เปิดรูป ${x.w.title}`);
      b.onclick = () => window.PA_VIEW.open(works, x.w, x.k);
      b.onfocus = () => { if (!calm && b.matches(':focus-visible')) scrollTo({ top: trip.offsetTop + i * innerHeight * 0.7, behavior: 'instant' }); };
      box.append(b); return { ...x, b, im, side: i % 2 ? 1 : -1, sharp: false };
    });
    if (calm) { trip.style.cssText = frames[0].w.vars; return; }
    fly();
  };
  // รูปไหลตามตำแหน่งเลื่อนแบบหน่วงเล็กน้อย ล้อเมาส์ที่กระโดดทีละขั้นจึงดูต่อเนื่อง จอสัมผัสลื่นอยู่แล้วจึงหน่วงน้อยกว่า
  const LAG = matchMedia('(pointer:coarse)').matches ? 55 : 120;
  function fly(now = performance.now()) {
    busy = false; if (!frames.length || trip.hidden || calm) return;
    const r = trip.getBoundingClientRect(), H = innerHeight; if (r.bottom < -H || r.top > H * 1.5) { pos = null; return; }
    const goal = Math.max(0, Math.min(1, -r.top / (r.height - H))) * (frames.length - 1), dt = Math.min(50, Math.max(1, now - then)); then = now;
    if (pos === null || Math.abs(goal - pos) > 2.5) pos = goal; else pos += (goal - pos) * (1 - Math.exp(-dt / LAG));   // กระโดดไกล เช่น กดเมนู ไปถึงทันที
    const rest = Math.abs(goal - pos) < 0.0008; if (rest) pos = goal; else ask();
    const p = pos, n = Math.floor(p), x = p - n, u = Math.max(0, Math.min(1, (x - 0.12) / 0.76)), t = n + u * u * (3 - 2 * u);      // หยุดให้ดูรูปสักพักก่อนไปรูปถัดไป
    frames.forEach((f, i) => {
      const d = i - t, near = Math.max(0, d), gone = f.arts ? d < -0.52 || d > 1.3 : d < -0.62 || d > 4;
      f.b.style.visibility = gone ? 'hidden' : '';
      if (f.arts && Math.abs(d) < 3.2 && !f.lo) { f.lo = true; f.arts.forEach((a) => { if (a.im.src.startsWith('data:')) a.im.src = a.f.thumb; }); }
      if (gone && !(f.arts && d > 0 && d < 1.6)) return;
      f.b.style.transform = `translate3d(${f.side * (d > 0 ? Math.min(1, d) * 46 : d * -70)}vw,${d > 0 ? -Math.min(1, d) * 6 : 0}vh,${-d * 900}px) rotateY(${-f.side * Math.min(1, Math.abs(d)) * 28}deg)`;
      f.b.style.opacity = d < 0 ? Math.max(0, 1 + d * 1.7) : Math.max(0, 1 - near * 0.24);
      f.b.style.zIndex = 100 - Math.round(d * 10); f.b.style.pointerEvents = Math.abs(d) < 0.5 ? '' : 'none';
      // ภาพกิจกรรม: ฉากถัดไปรออยู่ริมจอด้านหลัง ไม่โผล่ระหว่างรูป รูปในฉากเข้าเหลื่อมกันเล็กน้อย
      if (f.arts) {
        f.b.style.transform = `translate3d(${f.side * (d > 0 ? Math.min(1, d) * 92 : d * -70)}vw,${d > 0 ? -Math.min(1, d) * 6 : 0}vh,${-d * 900}px) rotateY(${-f.side * Math.min(1, Math.abs(d)) * 28}deg)`;
        f.b.style.opacity = d < 0 ? Math.max(0, 1 + d * 1.9) : 1 - near * 0.3;
        f.arts.forEach((a, k) => { a.b.style.transform = `translate3d(0,${Math.min(1, Math.abs(d)) * k * 7}vh,${-Math.min(1, Math.abs(d)) * k * 120}px)`; });
      }
      if (d < 1.6 && d > -1.6 && !f.sharp) { f.sharp = true; (f.arts || [f]).forEach((a) => { const hi = pic(a.f.src); hi.decode().then(() => { a.hi = hi; ask(); }).catch(() => {}); }); }   // โหลดภาพคมเมื่อใกล้ถึง
      if (rest) (f.arts || [f]).forEach((a) => { if (a.hi) { a.im.replaceWith(a.hi); a.im = a.hi; a.hi = null; } });   // เปลี่ยนเป็นภาพคมตอนหยุดนิ่ง ไม่ให้สะดุดระหว่างเลื่อน
    });
    const c = Math.round(t);
    if (c !== seat) {
      seat = c; const w = frames[c].w, H2 = trip.style.height; trip.style.cssText = `${w.vars};height:${H2}`;
      const tag = document.createElement('p'), name = document.createElement('h2'), num = document.createElement('span');
      tag.textContent = w.tag; name.textContent = w.title; num.textContent = `${c + 1} จาก ${frames.length}`; cap.replaceChildren(tag, name, num);
      if (isFilm) {   // ซ้าย: วันที่และชื่อกิจกรรม พร้อมรายละเอียด ขวา: คำบรรยายทุกรูปในฉาก
        const F = frames[c], l = document.createElement('div'), r = document.createElement('div'), de = document.createElement('p'), ul = document.createElement('ul');
        tag.textContent = w.tag + (w.files.length > F.files.length ? ` · คัดมา ${F.files.length} จาก ${w.files.length} รูป` : ''); de.textContent = keep(w.detail || '');
        F.files.forEach((x) => { const li = document.createElement('li'); li.textContent = keep(x.name); ul.append(li); });
        l.append(tag, name); if (w.detail) l.append(de); r.append(ul); cap.replaceChildren(l, r);
      }
    }
  }
  function ask() { if (!busy) { busy = true; requestAnimationFrame(fly); } }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', () => { rehang(); ask(); });

  /* ---------- ผนังรูป ---------- */
  let tiles = [], rows = 1, R = 0, ang = 0, v = 0, x0 = null, moved = false, hover = false, on = false, last = 0;
  const host = $('#ring-view'), ring = $('#ring');
  window.PA_WALL = (works) => {
    const shots = works.filter((w) => !w.url).flatMap((w) => w.files.map((f, k) => ({ w, f, k })).filter((x) => x.f.kind === 'image'));
    ring.innerHTML = ''; tiles = []; ang = v = 0;
    $('#wall').hidden = shots.length <= TRIP_MAX; if (shots.length <= TRIP_MAX) return;  // รูปน้อย ช่วงเลื่อนดูด้านบนแสดงครบแล้ว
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

  /* ---------- อัลบั้มกิจกรรม: รูปเรียงบนวงโค้ง คลี่ออกจากกองเมื่อเลื่อนมาถึง ปัดหรือลากให้วงหมุน ---------- */
  let arcs = [], arcEye = null, drag = null, dragEnd = 0;
  const mid = (a, i) => { const l = a.li[i]; return l.offsetLeft + l.offsetWidth / 2 - a.el.clientWidth / 2; };
  function bend(a) {
    a.wait = 0; const w = a.li[0].offsetWidth; if (!w) return;
    const gap = a.li[1] ? a.li[1].offsetLeft - a.li[0].offsetLeft : w, R = gap * 3.4, at = (a.el.scrollLeft - mid(a, 0)) / gap, s = a.s;
    a.li.forEach((l, i) => {
      const d = i - at, th = Math.max(-1.35, Math.min(1.35, d * gap / R)) * s, far = Math.abs(d) > 4.4;
      l.style.visibility = far ? 'hidden' : ''; if (far) return;
      const x = R * Math.sin(th) - d * gap, y = R * (1 - Math.cos(th)), k = 1 + 0.2 * Math.max(0, 1 - Math.abs(d)) * s;
      l.style.zIndex = 50 - Math.round(Math.abs(d) * 5);
      a.b[i].style.transform = `translate3d(${x.toFixed(2)}px,${(y + (1 - s) * 60).toFixed(2)}px,0) rotate(${(th + d * 0.07 * (1 - s)).toFixed(4)}rad) scale(${(k * (0.7 + 0.3 * s)).toFixed(4)})`;
    });
    const n = Math.max(0, Math.min(a.li.length - 1, Math.round(at)));
    if (n !== a.n) {
      a.n = n; const b = document.createElement('b'); b.textContent = `${n + 1}/${a.li.length}`;
      a.cap.replaceChildren(...(a.li.length > 1 ? [b] : []), keep(a.names[n]));
    }
  }
  const askBend = (a) => { a.wait ||= requestAnimationFrame(() => bend(a)); };
  function fan(a) {
    if (a.open) return; a.open = true; a.b.forEach((b) => { b.firstElementChild.loading = 'eager'; }); if (calm) { a.s = 1; return bend(a); }
    const t0 = performance.now(), go = (t) => { const u = Math.min(1, Math.max(0, t - t0) / 1100); a.s = 1 - (1 - u) ** 4; bend(a); if (u < 1 && a.el.isConnected) requestAnimationFrame(go); };
    requestAnimationFrame(go);
  }
  const slide = (a, i) => { a.el.scrollTo({ left: mid(a, Math.max(0, Math.min(a.li.length - 1, i))), behavior: calm ? 'auto' : 'smooth' }); };
  window.PA_ARC = (names) => {
    arcEye?.disconnect(); arcs = []; drag = null; if (!names.length) return;
    arcEye = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { fan(arcs.find((a) => a.el === e.target)); arcEye.unobserve(e.target); } }), { rootMargin: '0px 0px -28% 0px' });
    arcs = [...document.querySelectorAll('.rail')].map((el, i) => {
      const li = [...el.children], a = { el, li, b: li.map((l) => l.firstElementChild), cap: el.parentNode.querySelector('.rcap'), names: names[i], s: calm ? 1 : 0, n: -1, wait: 0, open: false };
      el.scrollLeft = mid(a, li.length - 1 >> 1);      // เริ่มจากรูปกลาง ให้วงโค้งเต็มทั้งสองข้าง
      el.addEventListener('scroll', () => askBend(a), { passive: true });
      el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.button && li.length > 1) drag = { a, x: e.clientX, from: el.scrollLeft, v: 0, px: e.clientX, t: e.timeStamp, on: false }; });
      // รูปข้าง ๆ กดแล้วหมุนมาตรงกลาง รูปกลางกดแล้วเปิดเต็มจอ (คีย์บอร์ดเปิดได้เลย)
      el.addEventListener('click', (e) => { const k = a.b.indexOf(e.target.closest('button')); if (e.timeStamp - dragEnd < 60) e.stopPropagation(); else if (k >= 0 && k !== a.n && e.detail) { e.stopPropagation(); slide(a, k); } });
      bend(a); arcEye.observe(el); return a;
    });
  };
  window.PA_ARC.step = (el, d) => { const a = arcs.find((x) => x.el === el); if (a) slide(a, a.n + d); };
  addEventListener('pointermove', (e) => {
    if (!drag) return; const d = e.clientX - drag.x; if (!drag.on && Math.abs(d) < 6) return;
    if (!drag.on) { drag.on = true; drag.a.el.classList.add('drag'); }
    const dt = Math.max(1, e.timeStamp - drag.t); drag.v = drag.v * 0.6 + (e.clientX - drag.px) / dt * 0.4; drag.px = e.clientX; drag.t = e.timeStamp;
    drag.a.el.scrollLeft = drag.from - d;
  });
  const letGo = (e) => {
    if (!drag) return; const { a, on, v } = drag; drag = null; if (!on) return; dragEnd = e.timeStamp;
    const gap = a.li[1].offsetLeft - a.li[0].offsetLeft; slide(a, Math.round((a.el.scrollLeft - mid(a, 0)) / gap - Math.max(-1.2, Math.min(1.2, v * 180 / gap))));
    clearTimeout(a.snap); a.snap = setTimeout(() => a.el.classList.remove('drag'), 700);   // เปิดการหยุดตรงรูปหลังเลื่อนเข้าที่แล้ว
  };
  addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
  addEventListener('resize', () => arcs.forEach((a) => { const n = a.n; if (n >= 0) a.el.scrollLeft = mid(a, n); askBend(a); }));

  /* ---------- สารบัญเอกสาร: หนึ่งแถวต่อหนึ่งหัวข้องาน แยกช่องเทอม 1 แล้วเทอม 2 ---------- */
  window.PA_SHELF = (works, topics, title) => {
    const docs = works.flatMap((w) => w.files.filter((f) => f.kind === 'doc').map((f) => ({ w, f })));
    const box = $('#shelves'); box.innerHTML = '';
    $('#docs').hidden = !docs.length; if (!docs.length) return;
    $('#docs-n').textContent = `ปีการศึกษา ${docs[0].w.year} มี ${docs.length} ฉบับ เรียงตามหัวข้องานและเทอม`;
    // เปิดจากตรงนี้ เลื่อนซ้ายขวาจะไปเอกสารฉบับถัดไป ไม่ปนกับรูป
    const only = works.map((w) => ({ ...w, files: w.files.filter((f) => f.kind === 'doc') })).filter((w) => w.files.length);
    const make = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
    const book = ({ w, f }) => {
      const b = make('button', 'bk'), page = make('span', 'page'), o = only.find((x) => x.i === w.i);
      page.append(pic(f.thumb));
      b.append(page, make('strong', '', o.files.length > 1 && f.name ? f.name.replace(/\.[a-z0-9]{2,5}$/i, '') : w.title));
      b.onclick = () => window.PA_VIEW.open(only, o, o.files.indexOf(f));
      return b;
    };
    const row = (t, list) => {
      if (!list.length) return;
      const el = make('section', 'topic'), h = make('h3'), cols = make('div', 'terms2');
      el.style.setProperty('--c', t.c || 'var(--deep)');
      if (t.code) h.append(make('b', '', t.code)); h.append(make('span', '', t.name), make('small', '', `${list.length} ฉบับ`));
      const col = (label, l, c = '') => { const d = make('div', c); d.append(make('h4', '', label), ...(l.length ? l.map(book) : [make('p', '', 'ยังไม่มีเอกสาร')])); cols.append(d); };
      [1, 2].forEach((n) => { const l = list.filter((x) => x.w.term === n); col(`เทอม ${n}`, l, l.length ? '' : 'nil'); });
      const whole = list.filter((x) => !x.w.term); if (whole.length) col('ใช้ทั้งปี', whole, 'whole');
      el.append(h, cols); box.append(el);
    };
    topics.forEach((t) => row(t, docs.filter((x) => x.w.code === t.code)));
    row({ name: topics.length ? 'อื่น ๆ' : title }, docs.filter((x) => !topics.some((t) => t.code === x.w.code)));
  };

  /* ---------- ตัวเปิดดูเต็มจอ ---------- */
  const V = $('#view'), stage = $('#v-stage'), strip = $('#v-strip');
  let list = [], at = 0, timer = 0, playing = false, shown = null;
  function show(i, dir = 1) {
    at = (i + list.length) % list.length;
    const { w, f, k } = list[at], old = stage.querySelector('.shot-item:not(.bye)'), el = document.createElement('div');
    V.style.cssText = w.vars; V.style.setProperty('--dir', dir);
    $('#v-tag').textContent = w.tag; $('#v-title').textContent = w.title;
    $('#v-cap').textContent = [w.files.length > 1 && `${k + 1} จาก ${w.files.length}`, f.name].filter(Boolean).join('  ');
    $('#v-de').textContent = w.detail || ''; $('#v-de').hidden = !w.detail;
    const o = $('#v-open'), url = w.url || (f.kind === 'image' ? w.full || '' : f.open);
    o.hidden = !url; o.style.display = url ? '' : 'none'; if (url) { o.href = url; o.textContent = w.url ? 'เปิดเว็บไซต์' : 'เปิดไฟล์'; }
    el.className = 'shot-item';
    if (f.kind === 'image') {
      const m = pic(f.src, f.name || w.title); el.append(m);
      const near = () => { const [x, y] = f.focus; el.scrollTo(m.offsetLeft + m.offsetWidth * (el.clientWidth < 700 ? 0.15 : 0) + (el.clientWidth < 700 ? 0 : m.offsetWidth * x - el.clientWidth / 2), m.offsetTop + m.offsetHeight * y - el.clientHeight * 0.4); };
      if (f.focus) { el.classList.add('paper', 'zoom'); m.onload = near; }                    // เอกสารเปิดมาตรงชื่อที่ไฮไลต์ กดหนึ่งครั้งเพื่อดูทั้งหน้า
      m.onerror = () => { m.onerror = null; el.innerHTML = '<p>เปิดรูปนี้ไม่ได้ ไฟล์อาจยังไม่ได้แชร์</p>'; };
      m.onclick = () => { if (!dragged) { play(false); el.classList.toggle('zoom'); if (f.focus) near(); else el.scrollTo(el.scrollWidth / 4, el.scrollHeight / 4); } };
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
    [1, -1].forEach((q) => { const nx = list[(at + q + list.length) % list.length].f; if (nx.kind === 'image') pic(nx.src).decode().catch(() => {}); });        // โหลดรูปถัดไปรอไว้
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
  const held = () => stage.querySelector('.shot-item:not(.bye)');
  const slip = (d) => { const el = held(); if (!el) return; el.style.transition = d ? 'none' : ''; el.style.transform = d ? `translateX(${d}px)` : ''; };
  stage.addEventListener('pointermove', (e) => { if (sx !== null && e.buttons && list.length > 1 && Math.abs(e.clientX - sx) > 6) { dragged = true; slip(e.clientX - sx); } });
  stage.addEventListener('pointerup', (e) => { if (sx === null) return; const d = e.clientX - sx, el = held(); sx = null; if (Math.abs(d) > 50) { dragged = true; if (el) { el.style.transition = ''; el.getBoundingClientRect(); } move(d < 0 ? 1 : -1); } else slip(0); });
  stage.addEventListener('pointercancel', () => { sx = null; slip(0); });

  window.PA_VIEW = {
    open(works, w, k = 0, auto = false) {
      list = works.flatMap((x) => x.files.map((f, n) => ({ w: x, f, k: n }))); if (!list.length) return;
      V.showModal(); stage.innerHTML = ''; shown = null; playing = auto;
      if (auto) document.documentElement.requestFullscreen?.().catch(() => {});
      show(w ? Math.max(0, list.findIndex((x) => x.w === w && x.k === k)) : 0); play(auto); $('#v-next').focus({ focusVisible: false });
    },
  };
})();
