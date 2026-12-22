/* หน้าจัดการผลงาน: ถ้า config.js มี apiUrl จะต่อ Drive จริง ไม่มีจะเป็นโหมดทดลอง */
(() => {
  const URL_ = (window.PA_CONFIG || {}).apiUrl, $ = (s) => document.querySelector(s), { drive, schoolYear } = window.PA_FILES;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DOMS = window.PA_FALLBACK.sections.filter((s) => /^d\d$/.test(s.id));
  const INDS = [...window.PA_FALLBACK.items.filter((i) => /^d\d$/.test(i.section)).map((i) => { const m = i.title.match(/^(\S+)\s+(.+)$/); return { code: m[1], name: m[2], dom: i.section }; }), { code: '4.1', name: 'ประเด็นท้าทาย', dom: '' }, { code: '', name: 'รางวัลที่ได้รับ', dom: '' }];
  const label = (x) => (x.code === '4.1' ? x.name : `${x.code} ${x.name}`.trim());   // 4.1 = รหัสโฟลเดอร์ใน Drive ไม่ใช่เลขตัวชี้วัด
  const MAX = 20 * 1048576;
  let token = sessionStorage.getItem('pa-token') || '', db = { current: '', years: [], works: [] }, Y, term, code = '1.1', edit = null, queue = [], gone = [], key = '', retry = false;

  /* ---------- เชื่อมต่อ ---------- */
  async function api(action, q = {}) {
    if (!URL_) return trial(action, q);
    let r; try { r = await (await fetch(URL_, { method: 'POST', signal: AbortSignal.timeout(300000), body: JSON.stringify({ action, token, ...q }) })).json(); } catch { throw new Error('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); }
    if (r.sheet) throw new Error('ไฟล์ใหญ่เกินที่ Google รับได้ ให้ลากลงโฟลเดอร์ใน Drive แทน');   // Google ตัดคำขอที่ใหญ่เกิน แล้วตอบเป็นหน้าอ่านข้อมูล
    if (r.auth) { token = ''; sessionStorage.removeItem('pa-token'); document.querySelectorAll('dialog[open]').forEach((d) => d.close()); gate(); }
    if (r.error) throw new Error(r.error);
    return r;
  }
  let mem;
  async function trial(a, q) {
    if (!mem) mem = { ...window.PA_DEMO, inds: window.PA_FALLBACK.items.filter((i) => /^d\d$/.test(i.section)).map((i) => ({ code: i.title.split(' ')[0], detail: i.detail, result: i.result || '' })) };
    if (a === 'saveInd') Object.assign(mem.inds.find((k) => k.code === q.code), { detail: q.detail, result: q.result });
    const w = mem.works.find((x) => x.fid === q.fid);
    if (a === 'addYear') mem.years = [...new Set([q.year, ...mem.years])].sort().reverse();
    if (a === 'setCurrent') mem.current = q.year;
    const add = (x, f) => { const image = /^image\//.test(f.mime), u = URL.createObjectURL(f.blob); x.files.push({ id: `f${Math.random()}`, kind: image ? 'image' : 'doc', name: f.name, thumb: image ? u : '', src: u }); };
    if (a === 'save') {
      const x = w || { fid: `t${Date.now()}`, files: [] }; if (!w) mem.works.push(x);
      Object.assign(x, { year: q.year, term: +q.term, code: q.code, title: q.title, detail: q.detail, url: q.url }); if (q.file) add(x, q.file);
      return { fid: x.fid, work: { ...x, files: [...x.files] } };
    }
    if (a === 'upload') { add(w, q); await new Promise((r) => setTimeout(r, 250)); return { work: { ...w, files: [...w.files] } }; }
    if (a === 'removeFile') w.files = w.files.filter((f) => (f.id || f.name) !== q.id);
    if (a === 'remove') mem.works = mem.works.filter((x) => x !== w);
    return JSON.parse(JSON.stringify(mem));
  }
  const tidy = (w) => ({ ...w, files: w.files.map((f) => (f.kind ? f : drive(f.id, f.mime, f.name))) });
  function put(w) { const x = tidy(w), i = db.works.findIndex((k) => k.fid === x.fid); if (i < 0) db.works.push(x); else db.works[i] = x; }   // ใช้คำตอบที่ได้มา ไม่ต้องโหลดทั้งหมดใหม่
  async function reload() {
    db = await api('list'); db.works = db.works.map(tidy);
    if (!db.years.includes(Y)) Y = db.current || schoolYear;
    render();
  }

  /* ---------- หน้าจอ ---------- */
  const here = (t = term, c = code) => db.works.filter((w) => w.year === Y && w.term === t && w.code === c);
  const say = (t) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => e.classList.remove('on'), 3000); };
  const badge = (f) => (f.name || '').split('.').pop().slice(0, 4).toUpperCase() || 'ไฟล์';
  const thumb = (f) => (f.thumb ? `<img src="${esc(f.thumb)}" alt="" referrerpolicy="no-referrer">` : badge(f));
  function render() {
    $('#year').innerHTML = db.years.map((y) => `<option value="${y}" ${y === Y ? 'selected' : ''}>${y}${y === db.current ? ' (ปีปัจจุบัน)' : ''}</option>`).join('') + '<option value="+">+ เพิ่มปีการศึกษา</option>';
    $('#mark').hidden = Y === db.current; $('#mark').textContent = `ตั้ง ${Y} เป็นปีปัจจุบัน`;
    $('#site').href = `index.html?${URL_ ? '' : 'demo=1&'}year=${Y}`;
    $('#terms').innerHTML = [1, 2].map((t) => `<button data-t="${t}" aria-pressed="${t === term}">เทอม ${t}<small>${db.works.filter((w) => w.year === Y && w.term === t).length} ผลงาน</small></button>`).join('');
    let dom = null;
    $('#inds').innerHTML = INDS.map((x) => { const n = here(term, x.code).length, d = DOMS.find((k) => k.id === x.dom), hd = x.dom !== dom ? `<p>${esc(d ? d.title : 'นอกตัวชี้วัด')}</p>` : ''; dom = x.dom; return `${hd}<button data-c="${x.code}" aria-current="${x.code === code}" title="${esc(x.name)}"><b>${x.code === '4.1' ? 'PA' : x.code || 'อื่น'}</b><span>${esc(x.name)}</span><i>${n || ''}</i></button>`; }).join('');
    const x = INDS.find((k) => k.code === code), ws = here();
    $('#head').textContent = label(x);
    $('#list').innerHTML = ws.map((w) => `<div class="item"><div class="pics">${w.files.slice(0, 3).filter((f) => f.thumb).map(thumb).join('')}</div><div><strong>${esc(w.title)}</strong><span>${[w.files.length && `${w.files.length} ไฟล์`, w.url && 'มีลิงก์เว็บไซต์'].filter(Boolean).join(' · ') || 'ยังไม่มีไฟล์'}</span></div><div class="acts"><button class="btn" data-edit="${esc(w.fid)}">แก้ไข</button><button class="btn red" data-del="${esc(w.fid)}">ลบ</button></div></div>`).join('') || `<p class="none">ยังไม่มีผลงานข้อนี้ในเทอม ${term} ปี ${Y}</p>`;
    words();
  }

  /* ---------- ข้อความของตัวชี้วัด (ใช้กับปีปัจจุบัน) ---------- */
  const T = $('#txt'); let shownInd = '';
  function words() {
    const x = (db.inds || []).find((k) => k.code === code); T.hidden = !x || Y !== db.current;
    if (x && shownInd !== code) { T.detail.value = x.detail; T.result.value = x.result; } shownInd = x ? code : '';   // ไม่ทับข้อความที่กำลังพิมพ์
  }
  T.onsubmit = async (e) => {
    e.preventDefault(); const b = T.querySelector('button'); b.disabled = true;
    try { db.inds = (await api('saveInd', { code, detail: T.detail.value, result: T.result.value })).inds; say('บันทึกข้อความแล้ว'); } catch (x) { say(x.message); } b.disabled = false;
  };

  /* ---------- ฟอร์มเพิ่ม/แก้ ---------- */
  const F = $('#f');
  function form(w, files = []) {
    edit = w; queue = []; gone = []; key = crypto.randomUUID ? crypto.randomUUID() : String(Math.random()); retry = false;
    $('#f-h').textContent = w ? 'แก้ไขผลงาน' : `เพิ่มผลงาน ปี ${Y}`; $('#f-err').textContent = ''; $('#f-bar').hidden = true;
    F.code.innerHTML = INDS.map((x) => `<option value="${x.code}">${esc(label(x))}</option>`).join('');
    F.title.value = w ? w.title : files.length === 1 ? files[0].name.replace(/\.[^.]+$/, '') : ''; F.detail.value = w?.detail || ''; F.url.value = w?.url || '';
    F.term.value = w ? w.term : term; F.code.value = w ? w.code : code;
    $('#f-add').hidden = w?.kind === 'file';
    busy(false); addFiles(files); $('#form').showModal(); F.title.focus();
  }
  function addFiles(fs) {
    const big = [...fs].filter((f) => f.size > MAX && !/^image\/(jpeg|png|webp)/.test(f.type));
    queue.push(...[...fs].filter((f) => !big.includes(f)).map((f) => ({ f, u: /^image\//.test(f.type) ? URL.createObjectURL(f) : '' })));
    $('#f-err').textContent = big.length ? `ไฟล์ใหญ่เกิน 20 MB ให้ลากลงโฟลเดอร์ใน Drive แทน: ${big.map((f) => f.name).join(', ')}` : '';
    draw();
  }
  function draw() {
    const old = edit && edit.kind !== 'file' ? edit.files.filter((f) => !gone.includes(f.id || f.name)) : [];
    $('#f-files').innerHTML = old.map((f) => `<div class="fi"><div class="th">${thumb(f)}</div>${esc(f.name)}<button type="button" data-old="${esc(f.id || f.name)}" aria-label="เอา ${esc(f.name)} ออก">×</button></div>`).join('')
      + queue.map((q, i) => `<div class="fi"><div class="th">${q.u ? `<img src="${q.u}" alt="">` : esc(badge(q.f))}</div>${esc(q.f.name)}<button type="button" data-new="${i}" aria-label="เอา ${esc(q.f.name)} ออก">×</button></div>`).join('');
  }
  async function shrink(f) {                                             // ย่อรูปใหญ่ก่อนส่ง ประหยัดเน็ตและพื้นที่
    if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size < 1.5e6) return { blob: f, name: f.name, mime: f.type };
    const b = await createImageBitmap(f), k = Math.min(1, 2400 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = b.width * k; c.height = b.height * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.86)); return { blob, name: f.name.replace(/\.[^.]+$/, '.jpg'), mime: 'image/jpeg' };
  }
  const b64 = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
  let working = false;
  function busy(on) { working = on; [...F.elements].forEach((e) => { e.disabled = on; }); }
  F.onsubmit = async (e) => {
    e.preventDefault(); if (working) return;
    if (!edit && !queue.length && !F.url.value) { $('#f-err').textContent = 'เพิ่มไฟล์หรือใส่ลิงก์อย่างน้อยหนึ่งอย่าง'; return; }
    const v = { year: edit ? edit.year : Y, title: F.title.value.trim(), detail: F.detail.value.trim(), url: F.url.value.trim(), term: +F.term.value, code: F.code.value };
    busy(true); $('#f-err').textContent = ''; const bar = $('#f-bar'), total = queue.length; bar.hidden = false;
    const step = (n, t) => { bar.querySelector('i').style.width = `${n * 100}%`; bar.querySelector('span').textContent = t; };
    try {
      step(0.03, 'กำลังบันทึก');
      const pack = async (f) => { const s = await shrink(f); return { name: s.name, mime: s.mime, ...(URL_ ? { data: await b64(s.blob) } : { blob: s.blob }) }; };
      const file = queue.length && edit?.kind !== 'file' ? await pack(queue[0].f) : null;
      if (file) step(0.3 / total, `กำลังส่งไฟล์ 1 จาก ${total}`);
      const r = await api('save', { ...v, fid: edit?.fid, key: edit ? '' : key, retry, ...(file && { file }) }), fid = r.fid;
      if (file) queue.shift(); retry = false; put(r.work); edit = db.works.find((w) => w.fid === fid);   // ถ้าสะดุดกลางทาง กดบันทึกอีกครั้งจะทำต่อ ไม่สร้างซ้ำ
      while (gone.length) { put((await api('removeFile', { fid, id: gone[0] })).work || { ...edit, files: edit.files.filter((f) => (f.id || f.name) !== gone[0]) }); edit = db.works.find((w) => w.fid === fid); gone.shift(); }
      while (queue.length) {
        const n = total - queue.length; step((n + 0.3) / total, `กำลังส่งไฟล์ ${n + 1} จาก ${total}`);
        put((await api('upload', { fid, retry, ...await pack(queue[0].f) })).work); queue.shift(); retry = false;
      }
      term = v.term; code = v.code; busy(false); render(); $('#form').close(); say('บันทึกแล้ว');
    } catch (x) { retry = true; $('#f-err').textContent = `${x.message} กดบันทึกอีกครั้งเพื่อทำต่อ`; bar.hidden = true; busy(false); draw(); }
  };
  $('#form').addEventListener('cancel', (e) => { if (working) e.preventDefault(); });
  $('#f-no').onclick = () => $('#form').close();
  $('#f-files').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.new) queue.splice(+b.dataset.new, 1); else gone.push(b.dataset.old); draw(); };

  /* ---------- กล่องถาม ---------- */
  function ask({ h, p = '', label, ok, type = 'text', value = '', run }) {
    const A = $('#ask'), i = $('#a-i'); $('#a-h').textContent = h; $('#a-p').textContent = p; $('#a-p').hidden = !p; $('#a-l').hidden = !label; $('#a-l span').textContent = label || ''; i.type = type; i.value = value; $('#a-ok').textContent = ok; $('#a-err').textContent = '';
    $('#a-no').onclick = () => A.close();
    A.querySelector('form').onsubmit = async (e) => { e.preventDefault(); $('#a-ok').disabled = true; try { await run(i.value.trim()); A.close(); } catch (x) { $('#a-err').textContent = x.message; } $('#a-ok').disabled = false; };
    A.showModal();
  }

  /* ---------- ปุ่มต่าง ๆ ---------- */
  let to = 'new';
  const choose = (t) => { to = t; $('#pick').value = ''; $('#pick').click(); };
  $('#pick').onchange = (e) => { const f = [...e.target.files]; if (f.length) to === 'new' ? form(null, f) : addFiles(f); };
  $('#drop').onclick = () => choose('new'); $('#f-add').onclick = () => choose('form'); $('#nolink').onclick = () => { form(null); F.url.focus(); };
  let deep = 0; const has = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
  addEventListener('dragenter', (e) => { if (has(e)) { deep++; document.body.classList.add('over'); } });
  addEventListener('dragleave', (e) => { if (has(e) && --deep <= 0) { deep = 0; document.body.classList.remove('over'); } });
  addEventListener('dragover', (e) => { if (has(e)) e.preventDefault(); });
  addEventListener('drop', (e) => {
    if (!has(e)) return; e.preventDefault(); deep = 0; document.body.classList.remove('over');
    const f = [...e.dataTransfer.files]; if ($('#app').hidden || working || $('#ask').open || !f.length) return;
    if ($('#form').open) { if (edit?.kind !== 'file') addFiles(f); } else form(null, f);
  });
  $('#terms').onclick = (e) => { const b = e.target.closest('button'); if (b) { term = +b.dataset.t; render(); } };
  $('#inds').onclick = (e) => { const b = e.target.closest('button'); if (b) { code = b.dataset.c; render(); } };
  $('#list').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; const w = db.works.find((x) => x.fid === (b.dataset.edit || b.dataset.del));
    if (b.dataset.edit) form(w); else ask({ h: 'ลบผลงานนี้ไหม', p: `"${w.title}" และไฟล์ข้างใน ${w.files.length} ไฟล์ จะย้ายไปถังขยะของ Google Drive กู้คืนได้ภายใน 30 วัน`, ok: 'ลบผลงาน', run: async () => { await api('remove', { fid: w.fid }); db.works = db.works.filter((x) => x !== w); render(); say('ลบแล้ว'); } });
  };
  $('#year').onchange = (e) => {
    if (e.target.value !== '+') { Y = e.target.value; render(); return; }
    e.target.value = Y;
    ask({ h: 'เพิ่มปีการศึกษา', p: 'เพิ่มปีเก่าเพื่อเก็บย้อนหลัง หรือปีใหม่ก็ได้', label: 'ปี พ.ศ.', ok: 'เพิ่มปี', value: String(+db.years[0] + 1), run: async (y) => { if (!/^25\d\d$/.test(y)) throw new Error('ใส่ปี พ.ศ. 4 หลัก เช่น 2570'); await api('addYear', { year: y }); Y = y; await reload(); say(`เพิ่มปี ${y} แล้ว`); } });
  };
  $('#mark').onclick = () => ask({ h: `ให้หน้าเว็บแสดงปี ${Y} เป็นหลักไหม`, p: `ปี ${db.current} จะเป็นปีเก่า เลือกดูได้จากปุ่มปีบนเว็บ ข้อมูลไม่หาย และเปลี่ยนกลับได้`, ok: 'ตั้งเป็นปีปัจจุบัน', run: async () => { await api('setCurrent', { year: Y }); await reload(); say('เปลี่ยนปีปัจจุบันแล้ว'); } });
  $('#rescan').onclick = async (e) => { e.target.disabled = true; say('กำลังอ่านโฟลเดอร์ใน Drive'); try { await api('rescan', { year: Y }); await reload(); say('ดึงข้อมูลล่าสุดแล้ว'); } catch (x) { say(x.message); } e.target.disabled = false; };
  $('#chcode').onclick = () => ask({ h: 'เปลี่ยนรหัสเข้า', label: 'รหัสใหม่ อย่างน้อย 8 ตัว', type: 'password', ok: 'เปลี่ยนรหัส', run: async (c) => { if (c.length < 8) throw new Error('รหัสต้องยาวอย่างน้อย 8 ตัว'); const r = await api('code', { code: c }); if (r.token) { token = r.token; sessionStorage.setItem('pa-token', token); } say(URL_ ? 'เปลี่ยนรหัสแล้ว' : 'โหมดทดลอง ไม่ได้เปลี่ยนจริง'); } });

  /* ---------- เริ่ม ---------- */
  function gate() { $('#app').hidden = true; $('#login').hidden = false; $('#code').focus();
    api('status').then((r) => { if (!r.first) return; $('#login label').textContent = 'ครั้งแรก: ตั้งรหัสของคุณครู อย่างน้อย 8 ตัว'; $('#code').autocomplete = 'new-password'; $('#login button').textContent = 'ตั้งรหัสและเข้าใช้'; }).catch((e) => { $('#login-err').textContent = e.message; }); }
  $('#login').onsubmit = async (e) => { e.preventDefault(); const b = e.target.querySelector('button'); b.disabled = true; $('#login-err').textContent = ''; try { token = (await api('login', { code: $('#code').value })).token; sessionStorage.setItem('pa-token', token); $('#code').value = ''; await start(); } catch (x) { $('#login-err').textContent = x.message; } b.disabled = false; };
  async function start() { const m = new Date().getMonth(); term = m >= 4 && m <= 9 ? 1 : 2; await reload(); $('#login').hidden = true; $('#app').hidden = false; }   // พ.ค.-ต.ค. = เทอม 1
  if (URL_) { if (token) start().catch((e) => { gate(); $('#login-err').textContent = e.message; }); else gate(); }
  else { $('#trial').hidden = false; const s = document.createElement('script'); s.src = 'demo/demo.js'; s.onload = start; document.head.append(s); }
})();
