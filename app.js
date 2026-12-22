(() => {
  const CFG = window.PA_CONFIG || {};
  const $ = (s) => document.querySelector(s);
  // กันเบราว์เซอร์ตัดบรรทัดกลางคำประสม เพิ่มคำได้
  const KEEP = /ผู้ปกครอง|ผู้เรียน|เชิงรุก|ห้องเรียน|ชั้นเรียน|มือถือ/g;
  const esc = (s) => String(s ?? '').replace(KEEP, (w) => w.replace(/^(ผู้|เชิง|ห้อง|ชั้น|มือ)/, '$1\u2060')).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- ธีมสีของแต่ละหมวด: แก้สีตรงนี้ ----------
     bg พื้น, bg2 แสงกลางเวที, ink ตัวหนังสือ, acc สีเน้น, on ตัวหนังสือบนสีเน้น, word สีคำยักษ์, ghost คำยักษ์ด้านหลัง, obj โมเดล 3D */
  const THEMES = {
    about:     { bg: '#b9d9f5', bg2: '#e6f3fe', ink: '#0a2653', acc: '#1a4fc4', on: '#ffffff', word: '#ffffff', ghost: 'ครูธนพล', obj: 'teacher' },
    d1:        { bg: '#7d120f', bg2: '#c02b1f', ink: '#fff1df', acc: '#ffb52e', on: '#3a0705', word: '#d9412b', ghost: 'เรียนรู้', obj: 'books' },
    d2:        { bg: '#0b3a29', bg2: '#1d7350', ink: '#ecfbe6', acc: '#b7ee4a', on: '#0b2a1e', word: '#23885e', ghost: 'ห้องเรียน', obj: 'desk' },
    d3:        { bg: '#f3b3c5', bg2: '#ffe3eb', ink: '#560f2b', acc: '#b81a50', on: '#ffffff', word: '#fff4f7', ghost: 'เติบโต', obj: 'cap' },
    challenge: { bg: '#f58a12', bg2: '#ffb947', ink: '#331200', acc: '#7d2300', on: '#fff3e0', word: '#ffd98f', ghost: 'ท้าทาย', obj: 'target' },
    gallery:   { bg: '#100e0a', bg2: '#4a3c22', ink: '#f8ecd0', acc: '#e9bd4f', on: '#1d1503', word: '#5f4b22', ghost: 'ผลงาน', obj: 'trophy' },
  };
  const ORDER = Object.keys(THEMES);
  const themeOf = (id, i = 0) => THEMES[id] || THEMES[ORDER[i % ORDER.length]];
  const vars = (t) => `--bg:${t.bg};--bg2:${t.bg2};--ink:${t.ink};--acc:${t.acc};--on:${t.on};--word:${t.word}`;

  /* ---------- อ่านข้อมูลจาก Apps Script (ชีต + ไฟล์ใน Drive) ---------- */
  const shown = (o) => !/^(ไม่|no|false|0|ซ่อน)/i.test(o['แสดง'] ?? '');
  const objs = ([head = [], ...body] = []) => body.filter((x) => x.some((y) => y.trim())).map((x) => Object.fromEntries(head.map((h, i) => [h.trim(), (x[i] ?? '').trim()])));
  async function load() {
    const base = window.PA_FALLBACK;
    if (new URLSearchParams(location.search).has('demo')) {
      await new Promise((ok) => { const e = document.createElement('script'); e.src = 'demo/demo.js'; e.onload = e.onerror = ok; document.head.append(e); });
      return { ...base, drive: window.PA_DEMO };
    }
    if (!CFG.apiUrl) return base;
    // แสดงข้อมูลที่จำไว้จากครั้งก่อนทันที แล้วค่อยดึงของใหม่เบื้องหลัง
    let old = ''; try { old = localStorage.getItem(KEY) || ''; } catch { /* เบราว์เซอร์ไม่ให้เก็บ */ }
    const fresh = fetch(CFG.apiUrl).then((r) => r.text()).then((t) => {
      const d = parse(JSON.parse(t)); try { localStorage.setItem(KEY, t); } catch { /* เต็ม */ }
      return t === old ? null : d;
    });
    let now = null; if (old) try { now = parse(JSON.parse(old)); } catch { old = ''; }
    waiting = !now;
    return { ...(now || { ...base, items: base.items.filter((i) => !/^(d\d\.\d|gallery)$/.test(i.section)) }), fresh };
  }
  const KEY = 'pa-data-v1'; let waiting = false;
  function parse(j) {
    const base = window.PA_FALLBACK, T = CFG.tabs, tab = (n) => objs(j.sheet[n] || []);
    const p = tab(T.profile), s = tab(T.sections).filter(shown), i = tab(T.items).filter(shown);
    return {
      profile: p.length ? Object.fromEntries(p.filter((r) => r['รหัส']).map((r) => [r['รหัส'], r['ค่า'] || ''])) : base.profile,
      sections: s.length ? s.map((r) => ({ id: r['รหัส'], title: r['ชื่อหมวด'], subtitle: r['คำอธิบาย'] })) : base.sections,
      items: i.length ? i.map((r) => ({ section: r['รหัสหมวด'], title: r['หัวข้อ'], detail: r['รายละเอียด'], link: r['ลิงก์'], image: r['รูปภาพ'], year: r['ปี'], term: +r['เทอม'] || 0 })) : base.items,
      drive: j,
    };
  }

  /* ---------- ตัวช่วยข้อมูล ---------- */
  const isTodo = (t) => !t || /^ใส่/.test(t);
  const text = (t) => (isTodo(t) ? '<span class="void">ยังไม่ได้เพิ่มข้อมูล</span>' : esc(t));
  const href = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
  const { drive: driveFile, link: toFile, schoolYear } = window.PA_FILES;
  const links = (t) => (t || '').split(/[\s,]+/).filter(Boolean);       // ช่องเดียวใส่ได้หลายลิงก์
  function filesOf(it) {
    const all = [...links(it.image).map((u) => toFile(u, true)), ...links(it.link).map((u) => toFile(u))].filter(Boolean);
    return { files: all.filter((f) => f.kind !== 'link'), url: all.find((f) => f.kind === 'link')?.open || '' };
  }
  const imgTag = (u, alt) => `<img src="${esc(u)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer">`;

  let D, secs, inds, all, works, Y, NOW, years, cur = 0, filter = 'all', term = 0, stage3d = null;

  function model(d) {
    D = d; secs = d.sections; inds = []; all = [];
    const dr = d.drive || {};
    d.items.forEach((it) => {
      const w = it.section.match(/^(d\d+)\.(\d+)$/);            // d1.3 = ผลงานของตัวชี้วัด 1.3
      const n = it.title.match(/^(\d+\.\d+)\s+(.+)$/);
      if (w) all.push({ ...it, ...filesOf(it), dom: w[1], code: `${w[1].slice(1)}.${w[2]}` });
      else if (n && /^d\d+$/.test(it.section)) {
        inds.push({ ...it, dom: it.section, code: n[1], name: n[2] });
        const f = filesOf(it);
        if (f.files.length || f.url) all.push({ ...it, ...f, title: n[2], dom: it.section, code: n[1], self: true });
      } else if (it.section === 'gallery') all.push({ ...it, ...filesOf(it), dom: 'gallery', code: '' });
    });
    (dr.works || []).forEach((w) => all.push({ ...w, url: href(w.url), dom: w.code ? `d${w.code[0]}` : 'gallery', files: w.files.map((f) => (f.id && !f.kind ? driveFile(f.id, f.mime, f.name) : f)) }));
    NOW = String(dr.current || schoolYear);
    all.forEach((w) => { w.year = String(w.year || NOW); w.term = +w.term || 0; w.tag = [w.code ? `ตัวชี้วัด ${w.code}` : 'ผลงานอื่น', w.term && `เทอม ${w.term}`].filter(Boolean).join(' · '); w.vars = vars(theme(w.dom)); });
    all.sort((a, b) => b.term - a.term);                       // เทอมล่าสุดขึ้นก่อน
    years = [...new Set([NOW, ...all.map((w) => w.year)])].sort().reverse();
    const ask = new URLSearchParams(location.search).get('year');
    pick(years.includes(ask) ? ask : NOW);
  }
  function pick(y) { Y = y; works = all.filter((w) => w.year === y); works.forEach((w, i) => { w.i = i; }); term = 0; filter = 'all'; }
  const worksOf = (code) => works.filter((w) => w.code === code);
  const domNo = (s) => (s.title.match(/^ด้านที่\s*(\d+)/) || [])[1] || '';
  const short = (s) => s.title.replace(/^ด้านที่\s*\d+\s*/, '');
  const theme = (id) => themeOf(id, secs.findIndex((s) => s.id === id));
  const cnt = (n) => `<span class="cnt ${n ? '' : 'zero'}" aria-label="${n} ผลงาน">${n || ''}</span>`;
  const indRow = (x) => `<li><button class="row" data-ind="${esc(x.code)}"><b>${esc(x.code)}</b><span>${esc(x.name)}</span>${cnt(worksOf(x.code).length)}</button></li>`;

  /* ---------- ปีการศึกษา ---------- */
  function renderYear() {
    const old = Y !== NOW, bar = $('#yearbar');
    bar.hidden = !old; document.body.classList.toggle('old', old);
    bar.innerHTML = old ? `<span>กำลังดูปีการศึกษา ${esc(Y)}</span><button class="btn" data-year="${esc(NOW)}">กลับปีปัจจุบัน ${esc(NOW)}</button>` : '';
    $('#works-h').textContent = `ผลงานปี ${Y}`;
    grid(); matrix(); PA_TRIP(works); PA_WALL(works); PA_SHELF(works); archive();
  }
  function archive() {
    const rest = years.filter((y) => y !== Y && all.some((w) => w.year === y));
    $('#archive').hidden = $('#nav-arch').hidden = !rest.length;
    $('#arch-h').textContent = Y === NOW ? 'คลังปีเก่า' : 'ปีอื่น';
    $('#years').innerHTML = rest.map((y) => {
      const ws = all.filter((w) => w.year === y), pics = ws.flatMap((w) => w.files).slice(0, 4), t = (n) => ws.filter((w) => w.term === n).length;
      return `<button class="yr" data-year="${esc(y)}"><span class="box" aria-hidden="true">${pics.map((f, k) => `<span class="leaf ${f.kind}" style="--k:${k - (pics.length - 1) / 2}">${imgTag(f.thumb, '')}</span>`).join('')}<span class="front"><b>${esc(y)}</b></span></span><strong>ปีการศึกษา ${esc(y)}</strong><small>เทอม 1: ${t(1)} ผลงาน · เทอม 2: ${t(2)} ผลงาน</small></button>`;
    }).join('');
  }
  function toYear(y) {
    pick(y); const u = new URL(location.href); u.hash = '';
    if (y === NOW) u.searchParams.delete('year'); else u.searchParams.set('year', y);
    try { history.replaceState(null, '', u); } catch { /* เปิดจากไฟล์ในเครื่อง */ }
    renderYear(); go(cur, 0); scrollTo({ top: 0, behavior: 'instant' });
  }

  /* ---------- เวที ---------- */
  function info(s) {
    const p = D.profile;
    if (s.id === 'about') return `<p class="dom">ปีการศึกษา ${esc(Y)}</p><h1>${esc(p.name).split(' ').map((w) => `<span class="nb">${w}</span>`).join(' ')}</h1><p class="sub">${esc([p.position, p.school].filter(Boolean).join(' '))}<br>${esc(p.group)}</p>`;
    const mine = inds.filter((x) => x.dom === s.id), w = works.filter((x) => x.dom === s.id).length;
    const st = mine.length ? [[mine.length, 'ตัวชี้วัด'], [w, 'ผลงาน']] : s.id === 'gallery' ? [[works.length, 'ผลงานทั้งหมด']] : [];
    return `<p class="dom">${domNo(s) ? `ด้านที่ ${domNo(s)}` : `ปีการศึกษา ${esc(Y)}`}</p><h1>${esc(short(s))}</h1><p class="sub">${esc(s.subtitle)}</p>${st.length ? `<dl>${st.map(([n, l]) => `<div><dt>${l}</dt><dd>${n}</dd></div>`).join('')}</dl>` : ''}`;
  }
  function panel(s) {
    const mine = inds.filter((x) => x.dom === s.id);
    if (mine.length) return `<ul>${mine.map(indRow).join('')}</ul>`;
    if (s.id === 'gallery') return `<ul>${works.slice(0, 4).map((w) => `<li><button class="row" data-work="${works.indexOf(w)}"><b>${esc(w.code || '•')}</b><span>${esc(w.title)}</span></button></li>`).join('')}</ul><a class="btn" href="#works">ดูผลงานทั้งหมด</a>`;
    const its = D.items.filter((x) => x.section === s.id);
    return `<ul>${its.map((x) => `<li class="fact"><small>${esc(x.title)}</small><strong>${text(x.detail)}</strong>${href(x.link) ? `<a class="btn" href="${esc(x.link)}" target="_blank" rel="noopener">อ่านฉบับเต็ม</a>` : ''}</li>`).join('')}</ul>`;
  }
  function fitWord() {                                          // ขยายคำยักษ์ให้เต็มความกว้างจอพอดี
    const g = $('#ghost'), el = g.lastElementChild; if (!el) return;
    el.style.fontSize = '100px';
    el.style.fontSize = `${Math.min(100 * g.clientWidth * 0.95 / el.offsetWidth, g.clientHeight * (innerWidth > 900 ? 0.62 : 0.9))}px`;
  }
  addEventListener('resize', fitWord); document.fonts.ready.then(fitWord);
  function go(i, dir) {
    const n = secs.length, to = (i + n) % n;
    if (to === cur && dir !== 0) { stage3d?.settle(); return; }
    dir = dir ?? (to > cur ? 1 : -1); cur = to;
    const s = secs[cur], t = theme(s.id);
    ['bg', 'bg2', 'ink', 'acc', 'on', 'word'].forEach((k) => document.documentElement.style.setProperty('--' + k, t[k]));
    $('meta[name=theme-color]').content = t.bg;
    const g = $('#ghost'), el = document.createElement('span');
    el.textContent = t.ghost;
    [...g.children].forEach((o) => { o.style.transform = `translateX(${-dir * 40}%)`; o.style.opacity = 0; setTimeout(() => o.remove(), 500); });
    if (dir) { el.style.transform = `translateX(${dir * 40}%)`; el.style.opacity = 0; }
    g.append(el); fitWord(); el.getBoundingClientRect(); el.style.transform = ''; el.style.opacity = '';
    $('#info').classList.toggle('still', !dir); $('#info').innerHTML = info(s); $('#panel').innerHTML = panel(s);
    document.querySelectorAll('.thumb').forEach((b, k) => b.setAttribute('aria-current', k === cur));
    stage3d?.show(t.obj, dir);
  }
  addEventListener('scroll', () => $('.nav').classList.toggle('solid', scrollY > 40), { passive: true });
  function swipe() {
    const st = $('#stage'); let x0 = null, y0, dx = 0, id;
    st.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('button,a,.panel')) return; x0 = e.clientX; y0 = e.clientY; dx = 0; id = e.pointerId; });
    addEventListener('pointermove', (e) => {
      if (x0 === null || e.pointerId !== id) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) > 6) st.classList.add('drag');
      stage3d?.drag(dx / innerWidth);
    });
    const end = (e) => {
      if (x0 === null || e.pointerId !== id) return;
      x0 = null; st.classList.remove('drag');
      if (e.type === 'pointerup' && Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); else stage3d?.settle();
    };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    let lock = 0;                                                // ปัดสองนิ้วบนแทร็กแพด
    st.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (e.timeStamp < lock) { if (Math.abs(e.deltaX) > 4) lock = Math.max(lock, e.timeStamp + 120); return; }
      if (Math.abs(e.deltaX) > 12) { lock = e.timeStamp + 800; const d = e.deltaX > 0 ? 1 : -1; go(cur + d, d); }
    }, { passive: false });
    $('#prev').onclick = () => go(cur - 1, -1);
    $('#next').onclick = () => go(cur + 1, 1);
    addEventListener('keydown', (e) => {
      if ($('#dlg').open || $('#view').open || scrollY > innerHeight * 0.6 || e.metaKey || e.altKey || e.ctrlKey) return;
      if (e.key === 'ArrowRight') go(cur + 1, 1); if (e.key === 'ArrowLeft') go(cur - 1, -1);
    });
  }

  /* ---------- คลังผลงาน ---------- */
  const counts = (w) => [['image', 'รูป'], ['doc', 'เอกสาร'], ['video', 'วิดีโอ']].map(([k, l]) => [w.files.filter((f) => f.kind === k).length, l]).filter((x) => x[0]).map(([n, l]) => `${n} ${l}`).join(' · ');
  const listed = () => works.filter((w) => (filter === 'all' || w.dom === filter) && (!term || w.term === term));
  function grid() {
    $('#terms').innerHTML = [[0, 'ทั้งปี'], [1, 'เทอม 1'], [2, 'เทอม 2']].map(([k, l]) => `<button data-t="${k}" aria-pressed="${k === term}">${l}</button>`).join('');
    const opts = [['all', 'ทั้งหมด'], ...secs.filter((s) => /^d\d+$/.test(s.id)).map((s) => [s.id, short(s)]), ['gallery', 'ผลงานอื่น']];
    $('#chips').innerHTML = opts.map(([k, l]) => `<button class="chip" data-f="${esc(k)}" aria-pressed="${k === filter}">${esc(l)}</button>`).join('');
    const list = listed();
    $('#grid').innerHTML = list.map((w) => {
      const t = theme(w.dom), th = stage3d?.thumbs[t.obj], n = counts(w);
      const pile = w.files.slice(0, 3).reverse().map((f, k, a) => `<span class="sheet ${f.kind}" style="--k:${a.length - 1 - k}">${imgTag(f.thumb, '')}</span>`).join('');
      return `<button class="card" style="${w.vars}" data-work="${w.i}"><span class="pic"><span class="big${w.code ? '' : ' word'}" aria-hidden="true">${esc(w.code || t.ghost)}</span>${pile ? `<span class="pile">${pile}</span>` : th ? `<img class="obj" src="${th}" alt="">` : ''}</span><span class="tx"><span class="tag">${esc(w.tag)}${n ? `<span class="n">${n}</span>` : ''}</span><strong>${esc(w.title)}</strong>${isTodo(w.detail) ? '' : `<span class="de">${esc(w.detail)}</span>`}</span></button>`;
    }).join('') || `<div class="empty"><b>${waiting ? 'กำลังโหลดผลงาน' : 'ยังไม่มีผลงานในส่วนนี้'}</b><p>ผลงานที่เพิ่มใหม่จะแสดงที่นี่</p></div>`;
  }
  function matrix() {
    const doms = secs.filter((s) => inds.some((x) => x.dom === s.id));
    const done = inds.filter((x) => worksOf(x.code).length).length;
    $('#nums').innerHTML = `<p class="score"><b>${done}</b><span>จาก ${inds.length} ตัวชี้วัด<br>มีหลักฐานแล้ว</span></p>`;
    $('#matrix').innerHTML = doms.map((s) => {
      const t = theme(s.id), mine = inds.filter((x) => x.dom === s.id), th = stage3d?.thumbs[t.obj];
      return `<article class="dom-card" style="${vars(t)}"><div class="dom-top">${th ? `<img src="${th}" alt="">` : ''}</div><h3>${esc(s.title)}</h3><div class="bar" aria-hidden="true">${mine.map((x) => `<i class="${worksOf(x.code).length ? 'on' : ''}"></i>`).join('')}</div><ul>${mine.map(indRow).join('')}</ul></article>`;
    }).join('');
  }

  /* ---------- หน้าต่างรายละเอียด ---------- */
  const evid = (w) => `<div class="ev">${w.self ? '' : `<h3>${esc(w.title)}</h3>${isTodo(w.detail) ? '' : `<p>${esc(w.detail)}</p>`}`}${w.files.length ? `<div class="minis">${w.files.map((f, k) => `<button class="mini ${f.kind}" data-work="${w.i}" data-k="${k}" aria-label="เปิดดู ${esc(f.name || `ไฟล์ที่ ${k + 1}`)}">${imgTag(f.thumb, '')}</button>`).join('')}</div>` : ''}${w.url ? `<a class="btn" href="${esc(w.url)}" target="_blank" rel="noopener">เปิดเว็บไซต์ผลงาน</a>` : ''}</div>`;
  function open(dom, label, title, html) {
    const d = $('#dlg'); d.style.cssText = vars(theme(dom));
    d.innerHTML = `<div class="dl"><div class="top"><span>${esc(label)}</span><button class="x" aria-label="ปิด"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><h2 id="dlg-h">${esc(title)}</h2>${html}</div>`;
    d.showModal(); d.scrollTop = 0;
  }
  function clicks() {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ind],[data-work],[data-f],[data-t],[data-year],.x');
      if (e.target === $('#dlg')) return $('#dlg').close();
      if (!b) return;
      if (b.matches('.x')) $('#dlg').close();
      else if (b.dataset.year) toYear(b.dataset.year);
      else if (b.dataset.t) { term = +b.dataset.t; grid(); document.querySelector(`[data-t="${term}"]`).focus(); }
      else if (b.dataset.f) { filter = b.dataset.f; grid(); document.querySelector(`[data-f="${filter}"]`).focus(); }
      else if (b.dataset.work) { const w = works[b.dataset.work]; $('#dlg').close(); const pool = b.closest('.grid') ? listed() : works; if (w.files.length) PA_VIEW.open(pool, w, +b.dataset.k || 0); else open(w.dom, w.tag, w.title, evid({ ...w, self: true })); }
      else {
        const x = inds.find((k) => k.code === b.dataset.ind), ws = worksOf(x.code);
        open(x.dom, `ตัวชี้วัด ${x.code}`, x.name, `${Y === NOW ? `<p>${text(x.detail)}</p>` : ''}${ws.map(evid).join('') || '<div class="ev"><p>ยังไม่มีผลงานแนบในตัวชี้วัดนี้</p></div>'}`);
      }
    });
  }

  function head(d) {
    model(d); const p = d.profile, plain = (p.name || '').replace(/^(นาย|นางสาว|นาง)/, '');
    document.title = `PA ครู${plain}`;
    $('#brand-name').textContent = `ครู${plain}`;
    $('#mega').textContent = `ครู${plain}`;
    const line = [['โรงเรียน', p.school], ['อีเมล', p.email && `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`, 1], ['โทรศัพท์', p.phone && `<a href="tel:${esc(p.phone)}">${esc(p.phone)}</a>`, 1], ['LINE', p.line], ['Facebook', href(p.facebook) && `<a href="${esc(p.facebook)}" target="_blank" rel="noopener">เปิดหน้า Facebook</a>`, 1]];
    $('#foot-row').innerHTML = line.filter((r) => r[1]).map(([l, v, raw]) => `<p><small>${l}</small><strong>${raw ? v : esc(v)}</strong></p>`).join('');
    $('#thumbs').innerHTML = secs.map((s, i) => `<button class="thumb" style="--c:${theme(s.id).bg2}" data-i="${i}" aria-label="${esc(s.title)}">${stage3d ? `<img src="${stage3d.icons[theme(s.id).obj]}" alt="">` : ''}</button>`).join('');
    $('#thumbs').onclick = (e) => { const b = e.target.closest('.thumb'); if (b) go(+b.dataset.i); };
  }
  function refresh(d) {
    if ($('#dlg').open) { $('#dlg').addEventListener('close', () => refresh(d), { once: true }); return; }
    const t = term, f = filter, y = Y; waiting = false; head(d);
    if (y === Y) { term = t; filter = f; }
    renderYear(); go(Math.min(cur, secs.length - 1), 0);
  }

  load().then((d) => {
    head(d);
    go(0, 0); renderYear(); swipe(); clicks();
    d.fresh?.then((n) => { if (n) refresh(n); }).catch((e) => { console.warn('อ่านข้อมูลจาก Drive ไม่ได้:', e.message); if (waiting) refresh(window.PA_FALLBACK); });
    $('#present').onclick = () => PA_VIEW.open(listed(), null, 0, true);
    // โมเดล 3D โหลดตามมาทีหลัง ถ้าโหลดไม่ได้ เว็บส่วนอื่นยังใช้ได้ครบ
    window.PA_STAGE($('#shot'), secs.map((s) => theme(s.id))).then((s3) => {
      stage3d = s3;
      document.querySelectorAll('.thumb').forEach((b, i) => { b.innerHTML = `<img src="${s3.icons[theme(secs[i].id).obj]}" alt="">`; });
      s3.show(theme(secs[cur].id).obj, 1); grid(); matrix();
    }).catch((e) => console.warn('แสดง 3D ไม่ได้:', e));
  });
})();
