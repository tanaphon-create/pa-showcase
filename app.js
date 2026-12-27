(() => {
  const CFG = window.PA_CONFIG || {};
  const $ = (s) => document.querySelector(s);
  // กันเบราว์เซอร์ตัดบรรทัดกลางคำประสม เพิ่มคำได้
  const KEEP = /ผู้ปกครอง|ผู้เรียน|เชิงรุก|ห้องเรียน|ชั้นเรียน|มือถือ|หน้าเสาธง|สภานักเรียน|แต่ละวัน|อาคารสถานที่|รำไพพรรณี|ตัดสินใจ|คำบรรยาย|คุณพระรัตนตรัย/g;
  const esc = (s) => String(s ?? '').replace(/ประชาธิปไตย/g, 'ประชา\u2060ธิป\u2060ไตย').replace(/ยาเสพติด/g, 'ยา\u2060เสพ\u2060ติด').replace(KEEP, (w) => w.replace(/^(ผู้|เชิง|ห้อง|ชั้น|มือ|หน้าเสา|สภา|แต่ละ|อาคารสถาน|รำไพ|ตัดสิน|คำ|คุณพระรัตน)/, '$1\u2060')).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- ธีมสีของแต่ละหมวด: แก้สีตรงนี้ ----------
     bg พื้น, bg2 แสงกลางเวที, ink ตัวหนังสือ, acc สีเน้น, on ตัวหนังสือบนสีเน้น, word สีคำยักษ์, ghost คำยักษ์ด้านหลัง, obj โมเดล 3D */
  const THEMES = {
    about:     { bg: '#0e50b4', bg2: '#1f74e0', ink: '#ffffff', acc: '#ffd93b', on: '#1c1a3a', word: '#6fb4ff', paper: '#e8f2ff', deep: '#0c2f6e', nav: 'ข้อมูลครู', ghost: 'ครูธนพล', obj: 'teacher' },
    d1:        { bg: '#ac1a17', bg2: '#dc3a26', ink: '#ffffff', acc: '#ffd93b', on: '#1c1a3a', word: '#ff8a73', paper: '#ffeee9', deep: '#6b1210', nav: 'จัดการเรียนรู้', ghost: 'การสอน', obj: 'books' },
    d2:        { bg: '#07633f', bg2: '#12884f', ink: '#ffffff', acc: '#ffd93b', on: '#1c1a3a', word: '#4fce92', paper: '#e6f7ee', deep: '#08402b', nav: 'สนับสนุนการสอน', ghost: 'ห้องเรียน', obj: 'desk' },
    d3:        { bg: '#6420ae', bg2: '#8a45e0', ink: '#ffffff', acc: '#ffd93b', on: '#1c1a3a', word: '#c48fff', paper: '#f5edff', deep: '#3c127a', nav: 'พัฒนาตนเอง', ghost: 'เติบโต', obj: 'cap' },
    challenge: { bg: '#b54700', bg2: '#d05c00', ink: '#ffffff', acc: '#ffd93b', on: '#1c1a3a', word: '#ffa640', paper: '#fff2e0', deep: '#5e2600', nav: 'ประเด็นท้าทาย', ghost: 'ท้าทาย', obj: 'target' },
    gallery:   { bg: '#2b2e9c', bg2: '#4d55dc', ink: '#ffffff', acc: '#ffd93b', on: '#1c1a3a', word: '#969eff', paper: '#eeefff', deep: '#1a1c66', nav: 'รางวัล', ghost: 'รางวัล', obj: 'trophy' },
    certs:     { bg: '#006670', bg2: '#04858d', ink: '#ffffff', acc: '#ffd93b', on: '#1c1a3a', word: '#45cdd0', paper: '#e4f7f7', deep: '#053f46', nav: 'เกียรติบัตร', ghost: 'เกียรติบัตร', obj: 'cert' },
    acts:      { bg: '#a81656', bg2: '#d93578', ink: '#ffffff', acc: '#ffd93b', on: '#1c1a3a', word: '#ff83b4', paper: '#ffeef5', deep: '#6a0f39', nav: 'ภาพกิจกรรม', ghost: 'กิจกรรม', obj: 'camera' },
  };
  /* 15 ตัวชี้วัดตามข้อตกลง PA: [ชื่อย่อในเมนู, ขอบข่ายงาน (ใช้กับปีเก่าหรือเมื่อชีตยังว่าง), เป้าหมายกับผู้เรียนในข้อตกลง PA ปีงบ 2570] */
  const SCOPE = {
    '1.1': ["หลักสูตร", "วิเคราะห์มาตรฐานและตัวชี้วัด แล้วจัดทำรายวิชาและหน่วยการเรียนรู้ให้เหมาะกับบริบทของโรงเรียนและผู้เรียน", "ผู้เรียนร้อยละ 80 มีผลการเรียนผ่านเกณฑ์ขั้นต่ำ"],
    '1.2': ["ออกแบบการเรียนรู้", "วางแผนการสอนที่ให้ผู้เรียนได้คิด ลงมือทำ แลกเปลี่ยน และสรุปความรู้ด้วยตนเอง", "ผู้เรียนร้อยละ 80 มีทักษะการทำงานร่วมกัน คิดวิเคราะห์ และสรุปความรู้ด้วยตนเอง"],
    '1.3': ["จัดกิจกรรมการเรียนรู้", "จัดกิจกรรมที่ให้ผู้เรียนมีส่วนร่วมและได้พัฒนาเต็มตามศักยภาพ", "ผู้เรียนร้อยละ 80 มีส่วนร่วมในชั้นเรียนระดับดีขึ้นไป และมีผลสัมฤทธิ์สูงกว่าก่อนเรียน"],
    '1.4': ["สื่อและนวัตกรรม", "สร้าง เลือกใช้ และปรับปรุงสื่อหรือเทคโนโลยี เพื่อให้ผู้เรียนเข้าใจบทเรียนและฝึกทักษะการคิด", "ผู้เรียนร้อยละ 80 เข้าถึงสื่อได้อย่างทั่วถึง และพึงพอใจระดับมากขึ้นไป"],
    '1.5': ["วัดและประเมินผล", "ใช้วิธีวัดผลที่หลากหลายและตรงกับจุดประสงค์ แล้วนำผลกลับมาช่วยพัฒนาผู้เรียน", "ผู้เรียนร้อยละ 80 ได้รับการประเมินทั้งก่อน ระหว่าง และหลังเรียน และมีผลสัมฤทธิ์สูงกว่าก่อนเรียน"],
    '1.6': ["วิจัยเพื่อแก้ปัญหา", "ศึกษาสาเหตุของปัญหาในชั้นเรียน ทดลองวิธีแก้ และนำผลที่ได้มาปรับการสอน", "ผู้เรียนร้อยละ 80 ได้รับการส่งเสริม พัฒนา และแก้ปัญหาด้านการเรียน"],
    '1.7': ["บรรยากาศการเรียนรู้", "จัดบรรยากาศให้ปลอดภัยและน่าเรียน เสริมแรงให้ผู้เรียนกล้าคิดและกล้าแสดงออก", "ผู้เรียนร้อยละ 80 พึงพอใจต่อบรรยากาศการเรียนรู้ระดับมากขึ้นไป"],
    '1.8': ["คุณลักษณะที่ดี", "ปลูกฝังวินัย คุณธรรม และค่านิยมที่ดีผ่านการสอนและกิจกรรมโฮมรูม", "ผู้เรียนร้อยละ 80 มีผลประเมินคุณลักษณะอันพึงประสงค์ระดับดีขึ้นไป"],
    '2.1': ["ข้อมูลสารสนเทศ", "รวบรวมข้อมูลผู้เรียนและรายวิชาให้เป็นระบบ เพื่อใช้ติดตามและพัฒนาการเรียนรู้", "ผู้เรียนร้อยละ 80 ได้รับผลสะท้อนกลับและการช่วยเหลือที่จำเป็น"],
    '2.2': ["ดูแลช่วยเหลือผู้เรียน", "รู้จักผู้เรียนเป็นรายบุคคล คัดกรอง ช่วยเหลือ และส่งเสริมให้ตรงกับความต้องการของแต่ละคน", "ผู้เรียนที่มีปัญหาร้อยละ 80 ได้รับการช่วยเหลือและพัฒนา"],
    '2.3': ["งานของสถานศึกษา", "ปฏิบัติงานวิชาการและงานอื่นที่โรงเรียนมอบหมาย เพื่อยกระดับคุณภาพการศึกษา", "ผู้เรียนร้อยละ 80 ได้ร่วมโครงการและกิจกรรมที่ครูรับผิดชอบ"],
    '2.4': ["ผู้ปกครองและเครือข่าย", "ทำงานร่วมกับผู้ปกครอง ชุมชน และหน่วยงานที่เกี่ยวข้อง เพื่อดูแลและพัฒนาผู้เรียน", "ผู้เรียนและผู้ปกครองร้อยละ 80 ได้รับการเยี่ยมบ้านและร่วมกิจกรรม"],
    '3.1': ["พัฒนาตนเอง", "วางแผนพัฒนาตนเองทั้งด้านเนื้อหา วิธีสอน และเทคโนโลยี ผ่านการอบรมและการศึกษาค้นคว้า", "ผู้เรียนร้อยละ 80 พึงพอใจต่อการจัดการเรียนรู้ระดับมากขึ้นไป"],
    '3.2': ["แลกเปลี่ยนเรียนรู้ (PLC)", "แลกเปลี่ยนเรียนรู้กับเพื่อนครู ร่วมกันวิเคราะห์ปัญหา ออกแบบวิธีแก้ และสะท้อนผล", "ผู้เรียนร้อยละ 80 ที่มีปัญหาการเรียนหรือการมีส่วนร่วมได้รับการแก้ไข"],
    '3.3': ["นำความรู้ไปใช้", "นำสิ่งที่ได้จากการอบรมและ PLC มาใช้จริงในห้องเรียน แล้วติดตามผลที่เกิดกับผู้เรียน", "ผู้เรียนร้อยละ 80 มีผลการเรียนรู้สูงขึ้นจากเดิม"],
  };
  const IND_C = { '1.1': '#1f5fd0', '1.2': '#b83a12', '1.3': '#15784a', '1.4': '#7a3cc4', '1.5': '#c02c68', '1.6': '#0a7282', '1.7': '#4a45c9', '1.8': '#b3282d', '2.1': '#1f5fd0', '2.2': '#c02c68', '2.3': '#4a45c9', '2.4': '#15784a', '3.1': '#7a3cc4', '3.2': '#0a7282', '3.3': '#b83a12' };
  const ORDER = Object.keys(THEMES);
  const themeOf = (id, i = 0) => THEMES[id] || THEMES[ORDER[i % ORDER.length]];
  const vars = (t) => `--bg:${t.bg};--bg2:${t.bg2};--ink:${t.ink};--acc:${t.acc};--on:${t.on};--word:${t.word};--paper:${t.paper};--deep:${t.deep}`;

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
  const KEY = 'pa-data-v2'; let waiting = false;
  function parse(j) {
    const base = window.PA_FALLBACK, T = CFG.tabs, tab = (n) => objs(j.sheet[n] || []);
    const p = tab(T.profile), s = tab(T.sections).filter(shown), i = tab(T.items).filter(shown);
    return {
      profile: p.length ? Object.fromEntries(p.filter((r) => r['รหัส']).map((r) => [r['รหัส'], r['ค่า'] || ''])) : base.profile,
      sections: s.length ? s.map((r) => (r['รหัส'] === 'gallery' && r['ชื่อหมวด'] === 'ผลงานและหลักฐาน' ? base.sections.find((b) => b.id === 'gallery') : { id: r['รหัส'], title: r['ชื่อหมวด'], subtitle: r['คำอธิบาย'] })) : base.sections,   // ชื่อเดิมในชีตเปลี่ยนเป็นรางวัล
      items: i.length ? i.map((r) => ({ section: r['รหัสหมวด'], title: r['หัวข้อ'], detail: r['รายละเอียด'], link: r['ลิงก์'], image: r['รูปภาพ'], result: r['ผลที่เกิดกับผู้เรียน'], year: r['ปี'], term: +r['เทอม'] || 0 })) : base.items,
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

  /* เกียรติบัตรและภาพกิจกรรม: ข้อมูลอยู่ใน certs.js และ acts.js ขึ้นตามปีการศึกษาที่เลือก (พ.ค.–เม.ย. คิดจากวันที่) */
  const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.'];
  const ayear = (d) => { const y = +(/25\d\d/.exec(d) || [])[0]; return String(MON.some((m) => d.includes(m)) ? y - 1 : y); };
  const CK = { T: ['อบรม', 'อบรมและพัฒนาตนเอง', '#0a6fb8'], C: ['แข่งขัน', 'แข่งขันและรางวัล', '#a3460f'], S: ['วิทยากร', 'วิทยากรและกรรมการ', '#6a3fb5'] };
  const CERT_ALL = (window.PA_CERTS || []).map((c, i) => ({ ...c, i, ay: ayear(c.d) })), ACT_ALL = (window.PA_ACTS || []).map((a) => ({ ...a, ay: ayear(a.date) }));
  let CERTS = [], ACTS = [];                                    // เฉพาะปีที่เลือก
  const EVER = {
    certs: { id: 'certs', title: 'เกียรติบัตร', subtitle: 'การอบรม การแข่งขัน และการเป็นวิทยากร' },
    acts: { id: 'acts', title: 'ภาพกิจกรรม', subtitle: 'ภาพจากห้องเรียนและงานของโรงเรียน พร้อมคำบรรยาย' },
  };
  const shotsN = () => ACTS.reduce((n, a) => n + a.shots.length, 0);
  let ckind = '';                                               // ประเภทเกียรติบัตรที่กำลังกรองอยู่
  const certWorks = (L = CERTS.filter((c) => !ckind || c.k === ckind)) => L.map((c) => ({ i: c.i, vars: vars(THEMES.certs), tag: `${CK[c.k][1]} · ${c.d}`, title: [c.l, c.t].filter(Boolean).join(' '), url: c.u, detail: c.n, files: [{ kind: 'image', name: c.o, thumb: `img/cert/${c.id}-s.webp`, src: `img/cert/${c.id}.webp` }] }));
  const actWorks = () => ACTS.map((a, i) => ({ i, vars: vars(THEMES.acts), tag: a.date, title: a.title, detail: a.text, top: (a.top || a.shots.map((x) => x[0])).slice(0, 3).map((n) => a.shots.findIndex((x) => x[0] === n)), files: a.shots.map(([f, cap]) => ({ kind: 'image', name: cap, thumb: `img/act/${f}-s.webp?v=40`, src: `img/act/${f}.webp?v=40` })) }));
  let D, secs, inds, all, works, Y, NOW, years, cur = 0, term = 0, stage3d = null;

  function model(d) {
    D = d; secs = [...d.sections.filter((s) => !EVER[s.id]), ...Object.values(EVER)]; inds = []; all = [];
    const dr = d.drive || {};
    d.items.forEach((it) => {
      const w = it.section.match(/^(d\d+)\.(\d+)$/);            // d1.3 = ผลงานของตัวชี้วัด 1.3
      const n = it.title.match(/^(\d+\.\d+)\s+(.+)$/);
      if (w) all.push({ ...it, ...filesOf(it), dom: w[1], code: `${w[1].slice(1)}.${w[2]}` });
      else if (n && /^d\d+$/.test(it.section)) {
        inds.push({ ...it, dom: it.section, code: n[1], name: n[2] });
        const f = filesOf(it);
        if (f.files.length || f.url) all.push({ ...it, ...f, title: n[2], dom: it.section, code: n[1], self: true });
      } else if (it.section === 'challenge') { const f = filesOf(it); if (f.files.length || f.url) all.push({ ...it, ...f, dom: 'challenge', code: '', self: true });
      } else if (it.section === 'gallery') all.push({ ...it, ...filesOf(it), dom: 'gallery', code: '' });
    });
    (dr.works || []).forEach((w) => all.push({ ...w, code: w.code === '4.1' ? '' : w.code, url: href(w.url), dom: w.code === '4.1' ? 'challenge' : w.code ? `d${w.code[0]}` : 'gallery', files: w.files.map((f) => (f.id && !f.kind ? driveFile(f.id, f.mime, f.name) : f)) }));
    (window.PA_LOCAL || []).forEach((w) => all.push({ ...w, dom: `d${w.code[0]}`, files: w.files.map((f) => ({ ...f })) }));
    NOW = String(dr.current || schoolYear);
    all.forEach((w) => { w.year = String(w.year || NOW); w.term = +w.term || 0; w.tag = [w.code ? `ตัวชี้วัด ${w.code}` : w.dom === 'challenge' ? 'ประเด็นท้าทาย' : 'รางวัลที่ได้รับ', w.term && `เทอม ${w.term}`].filter(Boolean).join(' · '); w.vars = vars(theme(w.dom)); });
    all.sort((a, b) => String(a.code || '9').localeCompare(String(b.code || '9'), 'en', { numeric: true }) || (a.term || 9) - (b.term || 9) || String(a.title).localeCompare(String(b.title), 'th', { numeric: true }));   // ตามตัวชี้วัด แล้วเทอม 1 ก่อนเทอม 2 (งานทั้งปีไว้ท้าย)
    years = [...new Set([NOW, ...[...all, ...CERT_ALL, ...ACT_ALL].map((w) => w.ay || w.year)])].sort().reverse();
    const ask = new URLSearchParams(location.search).get('year');
    pick(years.includes(ask) ? ask : NOW);
  }
  function pick(y) { Y = y; works = all.filter((w) => w.year === y); works.forEach((w, i) => { w.i = i; }); term = 0; ckind = ''; pdAt = 0; CERTS = CERT_ALL.filter((c) => c.ay === y); ACTS = ACT_ALL.filter((a) => a.ay === y); }
  // ข้อความประเด็นท้าทายในชีตเป็นของปีปัจจุบัน ปีอื่นใช้คำอธิบายจากข้อตกลง PA ของปีนั้น
  const itemsOf = (id) => D.items.filter((x) => x.section === id).map((x) => (id !== 'challenge' || Y === NOW ? x : { ...x, detail: (works.find((w) => w.dom === id && !isTodo(w.detail))?.detail || '').replace(/^ประเด็นท้าทาย:\s*/, '') }));
  const worksOf = (code) => works.filter((w) => w.code === code);
  const domNo = (s) => (s.title.match(/^ด้านที่\s*(\d+)/) || [])[1] || '';
  const short = (s) => s.title.replace(/^ด้านที่\s*\d+\s*/, '');
  const theme = (id) => themeOf(id, secs.findIndex((s) => s.id === id));
  const cnt = (n) => `<span class="cnt ${n ? '' : 'zero'}" aria-label="${n} ผลงาน">${n || ''}</span>`;
  const indRow = (x) => `<li><button class="row" data-ind="${esc(x.code)}"><b>${esc(x.code)}</b><span>${esc(SCOPE[x.code]?.[0] || x.name)}</span>${cnt(worksOf(x.code).length)}</button></li>`;

  /* ---------- ปีการศึกษา ---------- */
  function renderYear() {
    const old = Y !== NOW, bar = $('#yearbar');
    bar.hidden = !old; document.body.classList.toggle('old', old);
    bar.innerHTML = old ? `<span>กำลังดูปีการศึกษา ${esc(Y)}</span><button class="btn" data-year="${esc(NOW)}">กลับปีปัจจุบัน ${esc(NOW)}</button>` : '';
    const sel = $('#yr'); $('.pickyr').hidden = years.length < 2;
    sel.innerHTML = years.map((y) => `<option value="${esc(y)}" ${y === Y ? 'selected' : ''}>ปี ${esc(y)}</option>`).join('');
    lower();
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
    if (s.id === 'about') return `<p class="dom">ปีการศึกษา ${esc(Y)}</p><h1>${esc(p.name).split(' ').map((w) => `<span class="nb">${w}</span>`).join(' ')}</h1><p class="sub">${esc([p.position, p.school].filter(Boolean).join(' '))}<br>${esc(p.group)}</p>${p.motto ? `<p class="motto">${esc(p.motto.replace(/\s*ดั่งคบเพลิง.*/, ''))}</p>` : ''}`;
    if (EVER[s.id]) { const st = s.id === 'certs' ? Object.entries(CK).map(([k, c]) => [CERTS.filter((x) => x.k === k).length, c[0]]) : [[ACTS.length, 'กิจกรรม'], [shotsN(), 'ภาพ']];
      return `<p class="dom">ปีการศึกษา ${esc(Y)}${s.id === 'certs' ? ` รวม ${CERTS.length} ใบ` : ''}</p><h1>${esc(s.title)}</h1><p class="sub">${esc(s.subtitle)}</p><dl>${st.map(([n, l]) => `<div><dt>${l}</dt><dd>${n}</dd></div>`).join('')}</dl>`; }
    const mine = inds.filter((x) => x.dom === s.id), w = works.filter((x) => x.dom === s.id).length;
    const fs = ofDom(s.id).flatMap((x) => x.files), st = mine.length ? [[mine.length, 'ตัวชี้วัด'], [w, 'ผลงาน'], [fs.length, 'ไฟล์']] : s.id === 'gallery' && w ? [[w, 'รางวัล'], [fs.length, 'ไฟล์']] : [];
    return `<p class="dom">${domNo(s) ? `ด้านที่ ${domNo(s)}` : `ปีการศึกษา ${esc(Y)}`}</p><h1>${esc(short(s))}</h1><p class="sub">${esc(s.subtitle)}</p>${st.length ? `<dl>${st.map(([n, l]) => `<div><dt>${l}</dt><dd>${n}</dd></div>`).join('')}</dl>` : ''}`;
  }
  /* ปีที่เลือกยังว่าง: บอกตรง ๆ แล้วให้กดไปปีที่มี */
  const elsewhere = (A, what) => `<div class="none nd">${doll('laptop')}<div><p>ยังไม่มี${what}ในปีการศึกษา ${esc(Y)}</p><p class="gos">${[...new Set(A.map((x) => x.ay))].sort().reverse().map((y) => `<button class="btn" data-year="${y}">ดูปี ${y}</button>`).join('')}</p></div></div>`;
  const ofDom = (id) => works.filter((w) => w.dom === id);
  function panel(s) {
    if (s.id === 'certs' && CERTS.length) return `<ul>${Object.entries(CK).map(([k, c]) => { const L = CERTS.filter((x) => x.k === k); return L.length ? `<li><button class="row go" data-to="kind-${k}"><span><strong>${c[1]}</strong><small>ล่าสุด ${esc(L[0].d)}</small></span>${cnt(L.length)}</button></li>` : ''; }).join('')}</ul>`;
    if (EVER[s.id] && !(s.id === 'certs' ? CERTS : ACTS).length) return `<ul><li class="fact"><strong>ยังไม่มี${esc(s.title)}ในปี ${esc(Y)}</strong></li></ul>`;
    if (s.id === 'acts') return `<ul class="tight">${ACTS.slice(0, 6).map((a, i) => `<li><button class="row go" data-to="act-${i}"><span><strong>${esc(a.title)}</strong><small>${esc(a.date)}</small></span>${cnt(a.shots.length)}</button></li>`).join('')}</ul>`;
    const mine = inds.filter((x) => x.dom === s.id);
    if (mine.length) {
      const ok = mine.filter((x) => worksOf(x.code).length).length;
      return `<p class="prog"><span>มีผลงานแล้ว ${ok} จาก ${mine.length} ตัวชี้วัด</span><i style="--p:${ok / mine.length}"></i></p><ul>${mine.map(indRow).join('')}</ul>`;
    }
    if (s.id === 'gallery') return !ofDom(s.id).length ? `<ul><li class="fact"><strong>${waiting ? 'กำลังโหลด' : `ยังไม่มีรางวัลในปี ${esc(Y)}`}</strong></li></ul>` : `<ul>${ofDom(s.id).slice(0, 4).map((w) => `<li><button class="row" data-work="${w.i}"><b>•</b><span>${esc(w.title)}</span></button></li>`).join('')}</ul><a class="btn" href="#works">เลื่อนดูรางวัล</a>`;
    if (s.id === 'about') return `<ul>${meParts().map(([id, h, sum]) => `<li><button class="row go" data-to="${id}"><span><strong>${esc(h)}</strong><small>${esc(sum)}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button></li>`).join('')}</ul>`;
    const its = itemsOf(s.id);
    return `<ul>${its.map((x) => `<li class="fact"><small>${esc(x.title)}</small><strong>${text(x.detail)}</strong>${href(x.link) ? `<a class="btn" href="${esc(x.link)}" target="_blank" rel="noopener">อ่านฉบับเต็ม</a>` : ''}</li>`).join('')}</ul>`;
  }
  /* ---------- หน้าข้อมูลครู: แบ่งเป็นหมวด แก้ข้อความได้ในชีตแท็บ "เนื้อหา" ----------
     about = ข้อมูลทั่วไป, edu = การศึกษา (สถานศึกษา | จังหวัด | ปี, ช่องรูปภาพ = โลโก้), duty = หน้าที่พิเศษ (หน้าที่ | คำอธิบาย), ตารางสอนอยู่ใน timetable.js */
  const rowsOf = (id) => { const x = D.items.filter((i) => i.section === id); return x.length ? x : window.PA_FALLBACK.items.filter((i) => i.section === id); };
  const cut = (t) => String(t || '').split('|').map((x) => x.trim());
  const fact1 = (re) => itemsOf('about').find((x) => re.test(x.title) && !isTodo(x.detail))?.detail || '';
  const logo = (u, cls = '') => (/^(img\/|https:\/\/)/.test(u || '') ? `<span class="crest ${cls}">${imgTag(/^img\//.test(u) ? u : toFile(u, true)?.thumb || u, '')}</span>` : `<span class="crest ${cls}"></span>`);
  let ttTerm = 0;                                               // เทอมของตารางสอนที่กำลังดู
  const ttOf = () => (window.PA_TIMETABLE || []).filter((t) => t.year === Y).sort((a, b) => a.term - b.term);
  const ttNow = () => { const L = ttOf(); return L.find((t) => t.term === ttTerm) || L[L.length - 1]; };
  const TT_ICO = [[/สากล/, '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>'],
    [/ไทย/, '<path d="M12 2v3M5 11l7-6 7 6M3 11h18M6 11v8M10 11v8M14 11v8M18 11v8M3 20h18"/>'], [/ทุจริต/, '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5"/>'],
    [/EEC/, '<path d="M5 19C4 9 10 4 20 4c0 10-5 16-15 15zM5 19c3-5 6-8 10-10"/>'], [/สังคม/, '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>'],
    [/./, '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1L6.4 20l1.2-6.2L3 9.5l6.3-.8z"/>']];
  const ttIco = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${TT_ICO.find(([re]) => re.test(n))[1]}</svg>`;
  function timetable() {
    const L = ttOf(), t = ttNow(); if (!t) return '';
    const last = Math.max(...t.rows.flatMap((r) => r.slots.map((x) => x.n))), ns = t.hours.slice(0, last).map((_, k) => k + 1);
    const used = (n) => t.rows.some((r) => r.slots.some((x) => x.n === n));
    const cell = (x) => `<div class="cls t${x.tone}">${ttIco(x.key.startsWith('กิจ') ? '-' : x.name)}<b>${esc(x.cls || x.name)}</b>${x.cls ? `<span>${esc(x.name)}</span>` : ''}${x.at ? `<small>${esc(x.at)}</small>` : ''}</div>`;
    return `<div class="tt-top">${L.length > 1 ? `<div class="seg" role="group" aria-label="เลือกเทอมของตารางสอน">${L.map((x) => `<button data-tt="${x.term}" aria-pressed="${x === t}">เทอม ${x.term}</button>`).join('')}</div>` : `<p class="only">เทอม ${t.term}</p>`}<p class="sum"><b>${t.sum}</b> ${t.unit}ต่อสัปดาห์</p></div>
      <ul class="subj" aria-label="กดวิชาเพื่อดูเฉพาะคาบของวิชานั้น">${t.list.map((x) => `<li><button class="t${x.tone}" data-tone="${x.tone}" aria-pressed="false">${ttIco(x.act ? '-' : x.name)}<span>${esc(x.name)}${x.code ? `<small>${esc(x.code)}</small>` : ''}</span><b>${x.n}<small>${t.unit}</small></b></button></li>`).join('')}</ul>
      <div class="tt-box"><table class="tt"><caption class="vh">ตารางสอนเทอม ${t.term} ปีการศึกษา ${esc(Y)}</caption><thead><tr><th scope="col">คาบ</th>${ns.map((n) => `<th scope="col" class="${used(n) ? '' : 'free'}"><b>${n}</b><small>${t.hours[n - 1].replace('–', '–<wbr>')}</small></th>`).join('')}</tr></thead>
      <tbody>${t.rows.map((r, i) => `<tr class="d${i}"><th scope="row"><span>${r.day}</span></th>${ns.map((n) => { const x = r.slots.find((y) => y.n === n); return `<td>${x ? cell(x) : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="days">${t.rows.map((r, i) => `<section class="d${i}"><h4>วัน${r.day}<small>${r.slots.length} ${t.unit}</small></h4><ol>${r.slots.map((x) => `<li><time>${t.hours[x.n - 1].replace("–", "–<wbr>")}</time>${cell(x)}</li>`).join('')}</ol></section>`).join('')}</div>
      <p class="src"><a href="${t.img}" target="_blank" rel="noopener">ดูภาพตารางสอนฉบับของโรงเรียน</a></p>`;
  }
  /* หน้าที่พิเศษ: งานเด่นเป็นแผงกดขยาย งานอื่นเป็นรายการพร้อมไอคอน (ภาพและรายละเอียดอยู่ใน duties.js) */
  const f3 = (m, cls = '') => (m ? `<span class="f3 ${cls}" data-m="${m}" aria-hidden="true"></span>` : '');
  const BIG = { 1.1: 'หลักสูตร', 1.2: 'ออกแบบ', 1.3: 'กิจกรรม', 1.4: 'สื่อ', 1.5: 'วัดผล', 1.6: 'วิจัย', 1.7: 'บรรยากาศ', 1.8: 'คุณธรรม', 2.1: 'ข้อมูล', 2.2: 'ดูแล', 2.3: 'โรงเรียน', 2.4: 'เครือข่าย', 3.1: 'พัฒนา', 3.2: 'แลกเปลี่ยน', 3.3: 'ต่อยอด' };   // คำใหญ่หลังโมเดล
  const BITS3 = { 1.1: ['clip', 'pencil', 'lens', 'star'], 1.2: ['bulb', 'clip', 'clock', 'chat'], 1.3: ['team', 'clock', 'bulb', 'star'], 1.4: ['bulb', 'camera', 'gear', 'chat'], 1.5: ['pencil', 'chart', 'clock', 'star'], 1.6: ['chart', 'clip', 'bulb', 'pencil'], 1.7: ['heart', 'star', 'chat', 'bulb'], 1.8: ['heart', 'medal', 'shield', 'team'], 2.1: ['clip', 'laptop', 'calendar', 'team'], 2.2: ['house', 'chat', 'shield', 'team'], 2.3: ['calendar', 'gear', 'flag', 'clip'], 2.4: ['team', 'chat', 'heart', 'school'], 3.1: ['cert', 'laptop', 'star', 'bulb'], 3.2: ['chat', 'bulb', 'clip', 'clock'], 3.3: ['gear', 'laptop', 'star', 'pencil'] };
  const IND3 = { 1.1: 'books', 1.2: 'pencil', 1.3: 'chat', 1.4: 'laptop', 1.5: 'clip', 1.6: 'lens', 1.7: 'plant', 1.8: 'star', 2.1: 'chart', 2.2: 'heart', 2.3: 'school', 2.4: 'house', 3.1: 'cap', 3.2: 'team', 3.3: 'bulb' };
  let orderList = [];                                           // งานพิเศษที่เปิดดูในคำสั่งได้ เรียงตามหน้าเว็บ
  const orderGo = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7"/></svg>';
  function openOrder(n) {
    const src = works.find((w) => w.title.startsWith('คำสั่งมอบหมายงาน')), w = { vars: vars(theme('about')), tag: `คำสั่งที่ ${(window.PA_FALLBACK.orders || {})[Y]}`, title: 'งานที่ได้รับมอบหมาย', full: src?.files[0]?.open || '', files: orderList };
    PA_VIEW.open([w], w, n);
  }
  function duties(lead, rest, order) {
    const X = window.PA_DUTY, gi = (x) => X.GROUPS.findIndex(([g]) => g === (X.of(x.title).g || 'kids')); rest.sort((p, q) => gi(p) - gi(q)); const P = [...lead, ...rest].map((x) => X.page(x.title, Y)); orderList = P.filter(Boolean).map((p) => p.file);
    const link = (i) => (P[i] ? `data-order="${orderList.indexOf(P[i].file)}"` : ''), say = (i) => `ดูชื่อในคำสั่ง หน้า ${P[i].no}${orderGo}`;
    return `${X.SCHOOL}<p class="lede">ปีการศึกษา ${esc(Y)} รับผิดชอบ ${lead.length + rest.length} งาน${lead.length ? ' <span class="nb">กดที่แผงเพื่อดูว่าทำอะไรบ้าง</span>' : ''}</p><div class="shelf-top">${doll('proud', 'on')}</div>
      <div class="panes">${lead.map((x, k) => { const o = X.of(x.title); return `<article class="pane ${k ? '' : 'on'}">${X.art(o.art)}${f3(o.m)}<h3><button data-pane aria-expanded="${!k}" aria-controls="pane-${k}"><mark>${esc(x.role)}</mark><span class="t">${esc(x.title)}</span><i aria-hidden="true"></i></button></h3><div class="body" id="pane-${k}"><div><p>${text(x.note)}</p>${o.list ? `<h4>${esc(o.head || 'สิ่งที่ทำ')}</h4><ul>${o.list.map((t, n) => `<li style="--k:${n}">${esc(t)}</li>`).join('')}</ul>` : ''}${P[k] ? `<button class="ord" ${link(k)}>${say(k)}</button>` : ''}</div></div></article>`; }).join('')}</div>
      ${rest.length ? `<h3 class="more-h">งานอื่นที่ได้รับมอบหมาย <small>${rest.length} งาน</small></h3>${X.GROUPS.map(([g, h]) => { const L = rest.map((x, j) => ({ x, i: lead.length + j, o: X.of(x.title) })).filter((e) => (e.o.g || 'kids') === g); return L.length ? `<h4 class="grp">${h}<small>${L.length} งาน</small></h4><ul class="jobs" style="--n:${L.length > 5 ? 3 : Math.max(L.length, 3)}">${L.map(({ x, i, o }) => { const el = P[i] ? 'button' : 'div'; return `<li><${el} class="job" style="--c:${o.c || '#ffd93b'}" ${link(i)}><span class="ic">${X.icon(o.icon)}${f3(o.m)}<b>${esc(x.role)}</b></span><span class="jt"><strong>${esc(x.title)}</strong><span>${esc(o.note || '')}</span>${P[i] ? `<em>${say(i)}</em>` : ''}</span></${el}></li>`; }).join('')}</ul>` : ''; }).join('')}` : ''}
      ${order ? `<p class="src">ตามคำสั่งโรงเรียนวังจันทร์วิทยา ที่ ${esc(order)}</p>` : ''}`;
  }
  function meParts() {
    const p = D.profile, t = ttNow(), duty = rowsOf('duty').filter((x) => (x.year || NOW) === Y).map((x) => { const [role, note] = cut(x.detail); return { title: x.title, role, note }; });
    const lead = duty.filter((x) => x.note), rest = duty.filter((x) => !x.note);   // มีคำอธิบาย = งานเด่น
    const order = (window.PA_FALLBACK.orders || {})[Y];
    const since = fact1(/^บรรจุ/) || window.PA_FALLBACK.profile.since;
    const dl = [['ตำแหน่ง', fact1(/^ตำแหน่ง/) || p.position], ['กลุ่มสาระการเรียนรู้', String(p.group || '').replace(/^กลุ่มสาระการเรียนรู้/, '')], ['บรรจุแต่งตั้ง ตำแหน่งครูผู้ช่วย', since], ['ได้รับแต่งตั้ง ตำแหน่งครู', window.PA_FALLBACK.profile.promoted], ['รายวิชาที่สอน', fact1(/^รายวิชา/).split(/\s*\/\s*/).join(', ')]].filter((x) => x[1]);
    return [
      ['me-work', 'การทำงาน', `${p.position || 'ครู'} ${p.school || ''}`, `<div class="inst">${logo('img/logo-wangchan.webp', 'big')}<div><h4>${esc(p.school)}</h4><dl>${dl.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></div>${window.PA_STEPS?.html() || ''}`],
      ['me-edu', 'การศึกษา', 'ประถมศึกษาถึงปริญญาตรี', `<ol class="edu">${rowsOf('edu').map((x) => { const [at, city, yr] = cut(x.detail); const ag = (/^(ประถม|มัธยม|ปริญญา)/.exec(x.title) || [])[1]; return `<li><div class="grow ${{ ประถม: 'g1', มัธยม: 'g2', ปริญญา: 'g3' }[ag] || ''}"><figure class="then">${x.photo ? `<img src="${esc(x.photo)}" width="560" height="700" loading="lazy" alt="ครูธนพล สมัยเรียน${esc(x.title.split(' ')[0])}">` : ''}${logo(x.image)}</figure>${ag ? doll({ ประถม: 'primary', มัธยม: 'secondary', ปริญญา: 'graduate' }[ag]) : ''}</div><div class="edu-t"><p class="yr">${esc(yr)}</p><h4>${esc(x.title).replace(/สาขาวิชา\S*/, '<span class="nw">$&</span>')}</h4><p>${esc(at)}</p><p class="sub">${esc(city)}</p></div></li>`; }).join('')}</ol>`],
      t && ['me-time', 'ตารางสอน', `เทอม ${t.term} สอน ${t.sum} ${t.unit}ต่อสัปดาห์`, `<div id="tt">${timetable()}</div>`],
      duty.length && ['me-duty', 'หน้าที่พิเศษ', `${lead[0]?.role || ''}${lead[0]?.title || ''}`, duties(lead, rest, order)],
    ].filter(Boolean);
  }
  /* ตัวการ์ตูนครูประจำแต่ละหัวข้อ: รหัสหัวข้อ > ชื่อรูป img/toon-*.webp */
  const TOON = { about: 'hi', d1: 'teach', d2: 'care', d3: 'study', challenge: 'find', gallery: 'win', certs: 'cert', acts: 'camera', work: 'cert', edu: 'study', time: 'teach' };
  const toon = (id) => (TOON[id] ? `<img class="toon" src="img/toon-${TOON[id]}.webp" alt="">` : '');
  // ตัวการ์ตูนที่แทรกในเนื้อหา มีคำพูดได้
  const doll = (n, cls = '', say = '') => `<span class="doll ${cls}"><img class="toon" src="img/toon-${n}.webp" alt="" loading="lazy">${say ? `<em>${say}</em>` : ''}</span>`;
  const HELP = { 1.1: 'books', 1.2: 'laptop', 1.3: 'teach', 1.4: 'point', 1.5: 'find', 1.6: 'study', 1.7: 'care', 1.8: 'wai', 2.1: 'laptop', 2.2: 'care', 2.3: 'proud', 2.4: 'hi', 3.1: 'study', 3.2: 'books', 3.3: 'jump' };
  const KDOLL = { T: 'laptop', C: 'jump', S: 'proud' };
  document.addEventListener('click', (e) => { const t = e.target.closest?.('.toon'); if (t) { t.classList.remove('hop'); void t.offsetWidth; t.classList.add('hop'); } });
  const me = () => { const P = meParts(); return `<nav class="jump" aria-label="หมวดในหน้านี้">${P.map(([id, h]) => `<button data-to="${id}">${esc(h)}</button>`).join('')}</nav>${P.map(([id, h, , body]) => `<section class="part" id="${id}">${id === 'me-duty' ? `<h2>${esc(h)}</h2>` : `<div class="band"><h2>${esc(h)}</h2>${PA_SCENE(id.slice(3))}${toon(id.slice(3))}</div>`}${body}</section>`).join('')}`; };
  /* มือถือ: จอแรกเป็นเวทีเต็มจอพอดี รายการข้อมูลย้ายไปเป็นหน้าที่สอง */
  const phone = matchMedia('(max-width:900px),(max-height:500px)');
  const place = () => { if (phone.matches) $('#facts').append($('#panel')); else $('#stage').insertBefore($('#panel'), $('.switch')); };
  phone.addEventListener('change', place); place();
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function leave(el, dir) {                                     // ข้อความเดิมเลื่อนออกก่อน ข้อความใหม่จึงเข้ามา
    if (still || !el.childElementCount || el.closest('#facts')) return;
    const c = el.cloneNode(true); c.removeAttribute('id'); c.removeAttribute('aria-live'); c.setAttribute('aria-hidden', 'true'); c.inert = true;
    c.classList.remove('still'); c.classList.add('leaving');
    c.style.cssText = `position:absolute;margin:0;left:${el.offsetLeft}px;top:${el.offsetTop}px;width:${el.offsetWidth}px;right:auto;bottom:auto;--d:${dir}`;
    el.parentNode.append(c); setTimeout(() => c.remove(), 420);
  }
  const letters = (t) => (window.Intl?.Segmenter ? [...new Intl.Segmenter('th').segment(t)].map((x) => x.segment) : [t]);
  function fitWord() {                                          // ขยายคำยักษ์ให้เต็มความกว้างจอพอดี
    const g = $('#ghost'), el = g.lastElementChild; if (!el) return;
    g.style.bottom = ''; el.style.fontSize = '100px';
    el.style.fontSize = `${Math.min(100 * g.clientWidth * 0.95 / el.offsetWidth, g.clientHeight * (phone.matches ? 0.9 : 0.62))}px`;
    const p = $('#panel'), top = p.offsetTop - 12, H = g.parentNode.clientHeight;
    if (phone.matches || !p.offsetHeight) return;               // รายการยาวชนคำยักษ์: ย่อและยกคำขึ้น ตัวหนังสือจะได้ไม่กลืน
    const fs = parseFloat(el.style.fontSize), mid = g.clientHeight / 2;
    if (mid + fs * 0.4 > top) { const f = Math.min(fs, (top - 84) / 0.86); el.style.fontSize = `${f}px`; g.style.bottom = `${H - 2 * (top - f * 0.4)}px`; }
  }
  addEventListener('resize', fitWord); document.fonts.ready.then(fitWord);
  function go(i, dir) {
    const n = secs.length, to = (i + n) % n;
    if (to === cur && dir !== 0) { stage3d?.settle(); return; }
    dir = dir ?? (to > cur ? 1 : -1); cur = to;
    const s = secs[cur], t = theme(s.id);
    ['bg', 'bg2', 'ink', 'acc', 'on', 'word', 'paper', 'deep'].forEach((k) => document.documentElement.style.setProperty('--' + k, t[k]));
    $('meta[name=theme-color]').content = t.bg;
    const g = $('#ghost'), el = document.createElement('span');
    el.innerHTML = letters(t.ghost).map((c, k) => `<i style="--n:${k}">${c}</i>`).join('');
    [...g.children].forEach((o) => { if (dir) { o.style.setProperty('--d', dir); o.className = 'bye'; setTimeout(() => o.remove(), 700); } else o.remove(); });
    el.style.setProperty('--d', dir); if (dir) el.className = 'hey';
    g.append(el); fitWord(); requestAnimationFrame(fitWord);
    if (dir) { leave($('#info'), dir); leave($('#panel'), dir); }
    $('#info').style.setProperty('--d', dir); $('#panel').style.setProperty('--d', dir); $('#panel').classList.toggle('still', !dir);
    $('#facts-h').textContent = s.id === 'about' ? 'ข้อมูลครู' : inds.some((x) => x.dom === s.id) ? 'ตัวชี้วัดในด้านนี้' : short(s);
    $('#info').classList.toggle('still', !dir); $('#info').innerHTML = info(s); $('#panel').innerHTML = panel(s);
    document.querySelectorAll('.thumb').forEach((b, k) => b.setAttribute('aria-current', k === cur));
    document.querySelectorAll('#menu a').forEach((b, k) => { if (k === cur) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (dir) { term = 0; scrollTo({ top: 0, behavior: 'instant' }); try { history.replaceState(null, '', `#${s.id}`); } catch { /* เปิดจากไฟล์ในเครื่อง */ } }
    document.documentElement.style.setProperty('--sc', t.bg);   // สีฉากลายน้ำ
    document.body.classList.toggle('ever', !!EVER[s.id]);
    lower();
    stage3d?.show(t.obj, dir);
  }
  addEventListener('scroll', () => {
    $('.nav').classList.toggle('solid', scrollY > 40);
    $('#stage').style.setProperty('--sc', still ? 0 : Math.min(1, scrollY / innerHeight).toFixed(3));   // เวทีค่อย ๆ เลื่อนออกตามการเลื่อน
  }, { passive: true });
  /* เลื่อนเข้าเมื่อถึงจอ เลื่อนออกเมื่อพ้นจอ ทั้งขาขึ้นและขาลง */
  const SHOW = '.part>h2,.inst,.edu li,#tt,.lede,.pane,.more-h,.grp,.jobs li,.works-top,.ind>header,.ind>.none,#grid>.none,.card,.say,.facts h2,.facts .prog,.facts li,.wall h2,.docs-top,.topic,.yr-h,.kind-h,.cf,.act-h,.end>*,.mega,.foot-row>p';
  /* แถบตัวชี้วัด: เน้นข้อที่กำลังอ่านอยู่ */
  let onInd = null, tick = 0;
  const follow = () => {
    tick = 0; const bar = $('.jump'); if (!bar) return;
    let c = ''; document.querySelectorAll('.ind').forEach((e) => { if (e.getBoundingClientRect().top < 220) c = e.id.slice(4); });
    const b = c && bar.querySelector(`[data-ind="${c}"]`); if (b === onInd && (!b || b.isConnected)) return;
    bar.querySelectorAll('.on').forEach((x) => x.classList.remove('on')); onInd = b;
    if (b) { b.classList.add('on'); bar.scrollTo({ left: b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' }); }
  };
  addEventListener('scroll', () => { tick ||= requestAnimationFrame(follow); }, { passive: true });
  const eye = still ? null : new IntersectionObserver((es) => es.forEach(({ target: t, isIntersecting: on, boundingClientRect: b }) => {
    t.classList.toggle('off', !on); t.style.setProperty('--y', b.top > innerHeight / 2 ? 1 : -1);
  }), { rootMargin: '-7% 0px 0px 0px' });
  function reveal() {
    stage3d?.float();
    if (!eye) return; eye.disconnect();
    document.querySelectorAll(SHOW).forEach((e) => { const sib = [...e.parentNode.children].filter((x) => x.matches(SHOW)); e.classList.add('rv'); e.style.setProperty('--n', Math.min(sib.indexOf(e), 6)); eye.observe(e); });
  }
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
    // ของที่ลอยรอบแท่น: ชี้แล้วขึ้นชื่อ กดแล้วไปหัวข้อนั้น
    const free = (e) => !e.target.closest('button,a,.panel');
    st.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && x0 === null) st.style.cursor = stage3d?.hover(...(free(e) ? [e.clientX, e.clientY] : [null])) ? 'pointer' : ''; });
    st.addEventListener('pointerleave', () => stage3d?.hover(null));
    st.addEventListener('click', (e) => {
      if (!free(e) || Math.abs(dx) > 6) return;
      const to = stage3d?.tap(e.clientX, e.clientY), i = to ? secs.findIndex((s) => theme(s.id).obj === to) : -1;
      if (i >= 0 && i !== cur) { const was = cur; setTimeout(() => { if (cur === was) go(i); }, 260); }
    });
    let lock = 0;                                                // ปัดสองนิ้วบนแทร็กแพด
    st.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (e.timeStamp < lock) { if (Math.abs(e.deltaX) > 4) lock = Math.max(lock, e.timeStamp + 120); return; }
      if (Math.abs(e.deltaX) > 12) { lock = e.timeStamp + 800; const d = e.deltaX > 0 ? 1 : -1; go(cur + d, d); }
    }, { passive: false });
    $('#cue').onclick = () => (secs[cur].id === 'about' ? $('#me') : $('#facts')).scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    const F = $('#full'), root = document.documentElement, can = document.fullscreenEnabled;
    F.hidden = matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone === true || (!can && !phone.matches);
    F.onclick = () => {
      if (can) { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } else open(secs[cur].id, 'ดูแบบเต็มจอ', 'เพิ่มเว็บไว้ที่หน้าจอโฮม', '<p>iPhone เปิดเต็มจอจากปุ่มนี้ไม่ได้ แต่ทำได้โดยเพิ่มเว็บไว้ที่หน้าจอโฮม</p><ol><li>กดปุ่มแชร์ของ Safari</li><li>เลือก "เพิ่มไปยังหน้าจอโฮม"</li><li>เปิดจากไอคอนบนหน้าจอโฮม เว็บจะแสดงเต็มจอ</li></ol>');
    };
    document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; F.classList.toggle('on', on); F.setAttribute('aria-label', on ? 'ออกจากเต็มจอ' : 'แสดงเต็มจอ'); F.title = F.getAttribute('aria-label'); });
    $('#yr').onchange = (e) => toYear(e.target.value);
    $('#prev').onclick = () => go(cur - 1, -1);
    $('#next').onclick = () => go(cur + 1, 1);
    addEventListener('keydown', (e) => {
      if ($('#dlg').open || $('#view').open || scrollY > innerHeight * 0.6 || e.metaKey || e.altKey || e.ctrlKey) return;
      if (e.key === 'ArrowRight') go(cur + 1, 1); if (e.key === 'ArrowLeft') go(cur - 1, -1);
    });
  }

  /* ---------- คลังผลงาน ---------- */
  const tally = (l) => counts({ files: l.flatMap((w) => w.files) });
  const counts = (w) => [['image', 'รูป'], ['doc', 'เอกสาร'], ['video', 'วิดีโอ']].map(([k, l]) => [w.files.filter((f) => f.kind === k).length, l]).filter((x) => x[0]).map(([n, l]) => `${n} ${l}`).join(' · ');
  const listed = () => ofDom(secs[cur].id).filter((w) => !term || w.term === term);
  const card = (w) => {
    const t = theme(w.dom), th = stage3d?.thumbs[t.obj], n = counts(w);
    const pile = w.files.slice(0, 3).reverse().map((f, k, a) => `<span class="sheet ${f.kind}" style="--k:${a.length - 1 - k}">${imgTag(f.thumb, '')}</span>`).join('');
    const go = w.page ? 'ดูรายละเอียดทั้งหมด' : w.files.length ? `เปิดดู${n ? ` ${n}` : ''}` : 'ดูรายละเอียด';
    return `<button class="card" style="${w.vars}" data-work="${w.i}"><span class="pic ${w.files[0]?.kind || ''}">${pile ? `<span class="pile">${pile}</span>` : th ? `<img class="obj" src="${th}" alt="">` : ''}</span><span class="tx">${w.term || w.tag ? `<span class="tag">${w.term ? `เทอม ${w.term}` : esc(w.tag)}</span>` : ''}<strong>${esc(w.title)}</strong>${isTodo(w.detail) ? '' : `<span class="de">${esc(w.detail)}</span>`}<span class="go">${go}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span></button>`;
  };
  const none = (t, big) => (big ? `<div class="none nd">${doll('laptop')}<p>${waiting ? 'กำลังโหลดผลงาน' : t}</p></div>` : `<p class="none">${waiting ? 'กำลังโหลดผลงาน' : t}</p>`);
  /* ส่วนล่างของหน้า: มีเฉพาะเนื้อหาของหัวข้อที่เลือกอยู่ ไม่ปนหัวข้ออื่น */
  function lower() {
    const s = secs[cur], own = ofDom(s.id), about = s.id === 'about';
    $('#me').hidden = !about; $('#facts').hidden = about; $('#me').innerHTML = about ? me() : ''; window.PA_STEPS?.run($('#me .way'));
    $('#works').hidden = $('#end').hidden = about; $('#contact').hidden = !about;
    $('#works-p').textContent = domNo(s) ? `ด้านที่ ${domNo(s)} ${short(s)}` : s.title;
    $('#works-h').textContent = EVER[s.id] ? `${s.id === 'certs' ? 'เกียรติบัตร' : 'อัลบั้มกิจกรรม'}ปี ${Y}` : s.id === 'challenge' ? 'รายละเอียด' : `${s.id === 'gallery' ? 'รางวัล' : 'ผลงาน'}ปี ${Y}`;
    $('#works-3').innerHTML = PA_SCENE(s.id) + toon(s.id);
    const nx = secs[(cur + 1) % secs.length]; $('#end-t').textContent = `จบหัวข้อ ${short(s)}`; $('#end-toon').src = `img/toon-${TOON[nx.id] || 'hi'}.webp`; $('#go-next').textContent = `ไปต่อ: ${short(nx)}`; $('#go-next').dataset.next = (cur + 1) % secs.length;
    $('#present').hidden = EVER[s.id] ? !(s.id === 'certs' ? CERTS : ACTS).length : !own.some((w) => w.files.length);
    const film = s.id === 'acts';                               // ภาพกิจกรรม: เลื่อนดูภาพเด่นก่อน แล้วค่อยถึงอัลบั้ม
    $('#works')[film ? 'before' : 'after']($('#trip'));
    grid(); PA_TRIP(film ? actWorks() : own.filter((w) => !w.page), film); PA_WALL(own); PA_SHELF(own, inds.filter((x) => x.dom === s.id).map((x) => ({ code: x.code, name: SCOPE[x.code]?.[0] || x.name, c: IND_C[x.code] })), short(s)); reveal();
  }
  // ผลจริงขึ้นก่อน ถ้ายังไม่มีให้บอกตรง ๆ ว่าเป็นเป้าหมาย
  function outcome(x) {
    if (Y !== NOW) return '';
    const done = !isTodo(x.result), t = done ? x.result : NOW === '2569' && SCOPE[x.code]?.[2];
    const pc = t && /ร้อยละ\s*(\d+)/.exec(t), up = t && /จาก ([\d.]+) เป็น ([\d.]+)/.exec(t);
    return t ? `<div class="out ${done ? 'done' : ''}">${up ? `<b class="up"><small>${up[1]}</small>${up[2]}</b>` : pc ? `<b>${pc[1]}%</b>` : ''}<p><strong>${done ? 'ผลที่เกิดกับผู้เรียน' : 'เป้าหมายกับผู้เรียน'}</strong>${esc(t)}</p></div>` : '';
  }
  /* โพเดียมเกียรติบัตร: โชว์ทีละผลงาน รางวัลสูงขึ้นก่อน ป้ายหน้าแท่นบอกระดับ (ข้อความตามใบจริง) */
  const RANK = [/ประเทศ/, /ชนะเลิศ/, /ยอดเยี่ยม/, /ดีเยี่ยม/, /ดีเด่น/, /เหรียญ/, /ต้นแบบ/, /ระดับดี/, /เผยแพร่/];
  const rank = (c) => { const n = RANK.findIndex((x) => x.test(c.l || '')); return n < 0 ? 99 : n; };
  let pdAt = 0, pdTimer = 0, pdX = 0, pdRaf = 0, pdOpen = false;
  const PDC = [['#b5122f', '#e02440', '#5c0718'], ['#1446b8', '#2f74ee', '#0a2560'], ['#6420ae', '#9148ea', '#35106a'], ['#0a6b3f', '#14945a', '#053a22'], ['#b54700', '#dd6606', '#5e2600'], ['#006670', '#04929c', '#053f46']];
  const pdCol = (i) => { const c = PDC[i % PDC.length]; return `--bg:${c[0]};--bg2:${c[1]};--pf:${c[2]}`; };
  const pdList = () => { const C = CERTS.filter((c) => c.k === 'C'), A = C.filter((c) => rank(c) < 99); return (A.length ? A : C).sort((a, b) => rank(a) - rank(b)); };
  const pdLab = (c) => esc(c.l || CK[c.k][0]);
  const pdText = (c) => `<p class="pd-o">${esc(c.o)}</p><h3>${esc(c.t)}</h3><p class="pd-d">${esc(c.d)}</p>`;
  const pdArrow = (d, l, p) => `<button class="arrow pd-a ${d < 0 ? 'l' : 'r'}" data-pd="${d}" aria-label="${l}"><svg viewBox="0 0 24 24"><path d="${p}"/></svg></button>`;
  function podium() {
    const L = pdList(); if (!L.length || (ckind && ckind !== 'C')) return '';
    pdAt %= L.length; pdX = pdAt; const c = L[pdAt], many = L.length > 1;
    return `<section class="pd ${pdOpen || still ? 'open' : ''}" id="pd" style="${pdCol(pdAt)}" aria-label="โพเดียมเกียรติบัตร">
      <div class="pd-s"><i class="pd-rays"></i><i class="pd-sun"></i><i class="pd-beam"></i><i class="pd-beam b"></i><i class="pd-f"></i>
        <span class="pdb l"></span><span class="pdb r"></span><span class="pdb m"></span>
        <div class="pd-h">${L.map((x, i) => `<button class="pd-c" data-cert="${x.i}" data-n="${i}" aria-label="${pdLab(x)} ${esc(x.t)}"><img src="img/cert/${x.id}.webp" alt="" draggable="false"></button>`).join('')}</div>
        <img class="pd-toon" src="img/toon-win.webp" alt="" draggable="false"><img class="pd-cup" src="${stage3d ? stage3d.icons.trophy : ''}" alt="" draggable="false" ${stage3d ? '' : 'hidden'}>
        <p class="pd-l"><span>${pdLab(c)}</span></p><div class="pd-fx" aria-hidden="true"></div>
        ${many ? pdArrow(-1, 'ผลงานก่อนหน้า', 'M15 5l-7 7 7 7') + pdArrow(1, 'ผลงานถัดไป', 'M9 5l7 7-7 7') : ''}</div>
      <div class="pd-t" aria-live="polite">${pdText(c)}</div>
      ${many ? `<div class="pd-m" role="group" aria-label="เลือกผลงาน">${L.map((x, i) => `<button data-pdi="${i}" ${i === pdAt ? 'aria-current="true"' : ''}><img src="img/cert/${x.id}-s.webp" alt="" draggable="false"><span>${pdLab(x)}</span></button>`).join('')}</div>` : ''}
      <i class="pd-cur l"></i><i class="pd-cur r"></i></section>`;
  }
  /* วางทุกใบตามตำแหน่งเลื่อน pdX (ทศนิยมได้ตอนลาก) วนต่อกันเมื่อมีตั้งแต่ 3 ใบ */
  function pdPlace() {
    const cs = document.querySelectorAll('.pd-c'), n = cs.length, u = parseFloat(getComputedStyle($('.pd-h')).width) / 36, gap = innerWidth <= 900 ? 30 : 34;
    cs.forEach((el, i) => {
      let d = i - pdX; if (n > 2) d -= Math.round(d / n) * n;
      const m = Math.abs(d), o = Math.max(0, Math.min(1, n > 2 ? (Math.min(n / 2, 2.4) - m) * 2.4 : 2 - m));
      el.style.transform = `translateX(${(d * gap * u).toFixed(1)}px) translateY(${(-Math.min(m, 1) * 3 * u).toFixed(1)}px) rotateY(${(-Math.max(-1, Math.min(1, d)) * 34).toFixed(1)}deg) scale(${Math.max(0.4, 1 - 0.38 * m).toFixed(3)})`;
      el.style.opacity = o.toFixed(2); el.style.visibility = o ? '' : 'hidden'; el.style.zIndex = 10 - Math.round(m * 2); el.tabIndex = m < 0.5 ? 0 : -1;
    });
  }
  function pdParty() {                                          // ใบขึ้นแท่นแล้ว: ป้ายประทับ คนกับถ้วยกระโดด กระดาษสีโปรย
    const box = $('#pd'); if (!box || still) return;
    box.classList.remove('hit'); box.getBoundingClientRect(); box.classList.add('hit');
    const col = ['#ffd93b', '#ffffff', '#ff7ab0', '#6fe0ff', '#ffb02e'];
    box.querySelector('.pd-fx').innerHTML = Array.from({ length: innerWidth < 700 ? 26 : 44 }, (_, i) => { const l = i % 2 ? 1 : -1, r = Math.random; return `<i style="left:${50 + l * 19}%;--x:${(l * (r() * 34 - 13)).toFixed(1)};--y:${(-14 - r() * 20).toFixed(1)};--r:${Math.round(r() * 900 - 450)}deg;--t:${(1.5 + r() * 0.9).toFixed(2)}s;background:${col[i % 5]}"></i>`; }).join('');
    clearTimeout(pdParty.t); pdParty.t = setTimeout(() => { const f = $('.pd-fx'); if (f) f.innerHTML = ''; }, 2600);
  }
  function pdTo(i, by) {                                        // i นับต่อเนื่องได้ (เช่น -1 คือวนไปใบท้าย)
    const box = $('#pd'), L = pdList(), n = L.length; if (!box || n < 2) return;
    if (by) clearInterval(pdTimer);                             // ผู้ชมเลือกเองแล้ว หยุดเปลี่ยนอัตโนมัติ
    if (n < 3) i = (i + n) % n;
    const at = ((i % n) + n) % n, c = L[at], from = pdX, moved = at !== pdAt, d = i > from ? 1 : -1, t0 = performance.now(), ms = still ? 1 : 720;
    if (moved) {
      pdAt = at; box.style.cssText = pdCol(at); box.style.setProperty('--d', d); box.classList.remove('hit');
      const t = box.querySelector('.pd-t'); t.innerHTML = pdText(c); t.classList.remove('in'); t.getBoundingClientRect(); t.classList.add('in');
      box.querySelector('.pd-l span').innerHTML = pdLab(c);
      const m = box.querySelector('.pd-m'); [...m.children].forEach((b, k) => { if (k === at) { b.setAttribute('aria-current', 'true'); m.scrollTo({ left: b.offsetLeft - (m.clientWidth - b.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' }); } else b.removeAttribute('aria-current'); });
    }
    cancelAnimationFrame(pdRaf);
    const step = (now) => {
      if (!box.isConnected) return;
      const p = Math.min(1, Math.max(0, (now - t0) / ms)), e = 1 + 2.1 * (p - 1) ** 3 + 1.1 * (p - 1) ** 2;      // เลยนิดหนึ่งแล้วเด้งกลับเข้าที่
      pdX = from + (i - from) * e; pdPlace();
      if (p < 1) pdRaf = requestAnimationFrame(step); else { pdX = at; pdPlace(); if (moved) pdParty(); }
    };
    pdRaf = requestAnimationFrame(step);
  }
  const pdGo = (d, by) => pdTo(pdAt + d, by);
  function pdPlay() {
    clearInterval(pdTimer); cancelAnimationFrame(pdRaf); const box = $('#pd'); if (!box) return;
    const n = pdList().length; pdPlace();
    if (!box.classList.contains('open')) { const io = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; io.disconnect(); pdOpen = true; box.classList.add('open'); setTimeout(pdParty, 900); }, { threshold: 0.35 }); io.observe(box); }
    if (n < 2) return;
    let d0 = null;                                              // ลากด้วยเมาส์หรือนิ้ว การ์ดตามมือ
    const w = () => $('.pd-h').offsetWidth * 0.9;
    box.onpointerdown = (e) => { if (e.button || e.target.closest('.pd-m,.arrow')) return; d0 = { x: e.clientX, p: pdX, t: performance.now(), on: false }; };
    box.onpointermove = (e) => {
      if (!d0) return; const dx = e.clientX - d0.x;
      if (!d0.on) { if (Math.abs(dx) < 8) return; d0.on = true; d0.p = pdX; cancelAnimationFrame(pdRaf); clearInterval(pdTimer); box.setPointerCapture(e.pointerId); box.classList.add('drag'); box.dataset.drag = 1; }
      pdX = d0.p - dx / w(); if (n < 3) pdX = Math.max(-0.25, Math.min(n - 0.75, pdX)); pdPlace();
    };
    const end = (e) => {
      if (!d0) return; const q = d0; d0 = null; if (!q.on) return;
      box.classList.remove('drag'); setTimeout(() => { delete box.dataset.drag; }, 60);
      const dx = e.clientX - q.x, fast = Math.abs(dx) > 30 && performance.now() - q.t < 350;
      let to = Math.round(pdX); if (e.type !== 'pointercancel' && to === Math.round(q.p) && (fast || Math.abs(dx) > w() * 0.18)) to += dx < 0 ? 1 : -1;
      if (n < 3) to = Math.max(0, Math.min(n - 1, to)); pdTo(to, 1);
    };
    box.onpointerup = end; box.onpointercancel = end;
    if (!pdPlay.rs) { pdPlay.rs = 1; addEventListener('resize', () => { if ($('.pd-h')) pdPlace(); }); }
    if (still) return;
    pdTimer = setInterval(() => { const b = $('#pd')?.getBoundingClientRect(); if (!b) return clearInterval(pdTimer); if (document.hidden || d0 || $('#view').open || $('#pd').matches(':hover,:focus-within') || b.top > innerHeight * 0.6 || b.bottom < innerHeight * 0.4) return; pdGo(1); }, 6000);
  }
  /* เกียรติบัตรของปีที่เลือก แยก อบรม / แข่งขัน / วิทยากร */
  function certs() {
    if (!CERTS.length) return elsewhere(CERT_ALL, 'เกียรติบัตร');
    const L = CERTS.filter((c) => !ckind || c.k === ckind);
    const one = (c) => `<li><button class="cf" data-cert="${c.i}"><span class="fr ${c.p ? 'tall' : ''}"><img src="img/cert/${c.id}-s.webp" alt="" loading="lazy" width="${c.p ? 453 : 640}" height="${c.p ? 640 : 453}"></span>${c.l ? `<em>${esc(c.l)}</em>` : ''}<strong>${esc(c.t)}</strong><span class="by">${esc(c.o)}</span><time>${esc(c.d)}</time></button></li>`;
    return podium() + `<div class="ctools"><div class="seg" role="group" aria-label="เลือกประเภทเกียรติบัตร">${[['', 'ทั้งหมด', CERTS.length], ...Object.entries(CK).map(([k, c]) => [k, c[0], CERTS.filter((x) => x.k === k).length])].filter((x) => x[2]).map(([k, l, n]) => `<button data-ck="${k}" aria-pressed="${k === ckind}">${l} <small>${n}</small></button>`).join('')}</div></div>`
      + Object.entries(CK).map(([k, c]) => { const g = L.filter((x) => x.k === k); return g.length ? `<section class="kind" id="kind-${k}" style="--c:${c[2]}"><h3 class="kind-h">${c[1]}<small>${g.length} ใบ</small></h3>${doll(KDOLL[k] || 'cert', 'on')}<ul class="cfs">${g.map(one).join('')}</ul></section>` : ''; }).join('');
  }
  /* อัลบั้มกิจกรรม: แต่ละกิจกรรมเป็นแถวภาพเลื่อนซ้ายขวา มีคำบรรยายใต้ภาพ */
  // ปุ่มกระโดดไปแต่ละเดือน ขึ้นเมื่อมีหลายกิจกรรม
  const monthNav = () => {
    if (ACTS.length < 7) return '';
    const M = []; ACTS.forEach((a, i) => { const m = (/[ก-์]+\.[ก-์]+\./.exec(a.date) || [])[0], x = M.find((q) => q.m === m); if (x) x.n++; else if (m) M.push({ m, i, n: 1 }); });
    return `<nav class="ctools months" aria-label="ไปยังเดือน"><div class="seg">${M.map((q) => `<button data-to="act-${q.i}">${q.m} <small>${q.n}</small></button>`).join('')}</div></nav>`;
  };
  const albums = () => !ACTS.length ? elsewhere(ACT_ALL, 'ภาพกิจกรรม') : monthNav() + ACTS.map((a, i) => `<section class="act" id="act-${i}"><header class="act-h"><p>${esc(a.date)} · ${a.shots.length > 1 ? `ทั้งหมด ${a.shots.length} รูป` : '1 รูป'}</p><h3>${esc(a.title)}</h3><p class="de">${esc(a.text)}</p>${i ? '' : doll('point', 'on', 'เลื่อนซ้ายขวาดูรูปได้เลยครับ')}</header><div class="rail-w"><ul class="rail" tabindex="0" aria-label="ภาพกิจกรรม ${esc(a.title)} เลื่อนซ้ายขวา">${a.shots.map(([f, cap], k) => `<li><button data-act="${i}" data-k="${k}" aria-label="เปิดรูป ${esc(cap)}"><img src="img/act/${f}-s.webp?v=40" alt="" loading="lazy" width="900" height="675" draggable="false"></button></li>`).join('')}</ul><p class="rcap" aria-hidden="true"></p>${a.shots.length > 1 ? `<button class="arrow rl" data-rail="-1" aria-label="ภาพก่อนหน้า"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="arrow rr" data-rail="1" aria-label="ภาพถัดไป"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>` : ''}</div></section>`).join('');
  function grid() {
    const ev = secs[cur].id; if (EVER[ev]) { $('#terms').hidden = true; $('#grid').innerHTML = ev === 'certs' ? certs() : albums(); pdPlay(); PA_ARC(ev === 'certs' ? [] : ACTS.map((a) => a.shots.map((x) => x[1]))); return; }
    const s = secs[cur], list = listed(), xs = inds.filter((x) => x.dom === s.id), cards = (l) => `<div class="grid">${l.map(card).join('')}${l.length > 1 && l.length % 2 ? `<div class="fill" aria-hidden="true">${doll(s.id === 'gallery' ? 'jump' : 'hi', '', 'กดที่การ์ดเพื่อเปิดดูได้เลยครับ')}</div>` : ''}</div>`;
    $('#terms').hidden = !ofDom(s.id).length || s.id === 'challenge';
    $('#terms').innerHTML = [[0, 'ทั้งปี'], [1, 'เทอม 1'], [2, 'เทอม 2']].map(([k, l]) => `<button data-t="${k}" aria-pressed="${k === term}">${l}</button>`).join('');
    const hue = (x) => `--c:${IND_C[x.code] || '#33507a'}`, had = (x) => list.filter((w) => w.code === x.code);
    /* ฉากของตัวชี้วัด: โมเดลบนแท่น ของชิ้นเล็กลอยรอบ และคำใหญ่ด้านหลัง แบบเดียวกับหน้าแรกของหัวข้อ */
    const show = (x) => {
      const word = BIG[x.code] || x.name, len = letters(word).length;
      return `<header class="show"><span class="big" style="--len:${len}" aria-hidden="true">${esc(word)}</span><div class="say0"><b class="no">${esc(x.code)}</b><h3>${esc(x.name)}</h3><p>${esc(Y === NOW && !isTodo(x.detail) ? x.detail : SCOPE[x.code]?.[1] || '')}</p>${outcome(x)}</div><div class="pod" aria-hidden="true"><span class="f3 main" data-m="${IND3[x.code]}" data-pod="${IND_C[x.code]}"></span>${(BITS3[x.code] || []).map((m, i) => `<span class="f3 bit b${i}" data-m="${m}" data-once></span>`).join('')}${doll(HELP[x.code] || 'hi')}</div></header>`;
    };
    const block = (x, l) => l.length && IND3[x.code] ? `<section class="ind stage3" id="ind-${esc(x.code)}" style="${hue(x)}">${show(x)}${cards(l)}</section>` : `<section class="ind ${l.length ? '' : 'nil'}" id="ind-${esc(x.code)}" style="${hue(x)}"><header><b class="no">${esc(x.code)}</b><div class="hd"><h3>${esc(x.name)}</h3><p>${esc(Y === NOW && !isTodo(x.detail) ? x.detail : SCOPE[x.code]?.[1] || '')}</p></div>${outcome(x)}${f3(IND3[x.code])}</header>${l.length ? cards(l) : none(term ? `ยังไม่มีผลงานในเทอม ${term}` : 'ยังไม่มีผลงานในตัวชี้วัดนี้')}</section>`;
    const jump = () => `<nav class="jump" aria-label="ไปยังตัวชี้วัด">${xs.map((x) => { const n = had(x).length; return `<button data-ind="${esc(x.code)}" style="${hue(x)}" class="${n ? '' : 'nil'}"><b>${esc(x.code)}</b>${esc(SCOPE[x.code]?.[0] || x.name)}${n ? `<i>${n}</i>` : ''}</button>`; }).join('')}</nav>`;
    // แยกข้อความเป็น ปัญหา วิธีแก้ เป้าหมาย ถ้าเขียนไว้ในรูปแบบเดิม
    const challenge = (x) => {
      const m = /^การแก้ปัญหา([\s\S]+?)\s+ด้วย([\s\S]+?)\s+เป้าหมายคือ([\s\S]+)$/.exec(String(x.detail || '').trim());
      return `<article class="say chal"><h3>${esc(x.title)}</h3>${doll('point', 'on')}${m ? `<ol class="steps3">${[['ปัญหา', 'lens'], ['วิธีแก้', 'bulb'], ['เป้าหมาย', 'target']].map(([h, k], i) => `<li>${f3(k)}<div><h4>${h}</h4><p>${esc(m[i + 1])}</p></div></li>`).join('')}</ol>` : `<p>${text(x.detail)}</p>`}</article>`;
    };
    if (xs.length) {
      const rest = list.filter((w) => !xs.some((x) => x.code === w.code));
      $('#grid').innerHTML = jump() + xs.map((x) => block(x, had(x))).join('') + (rest.length ? cards(rest) : '');
    } else if (s.id === 'challenge') {
      $('#grid').innerHTML = (Y !== NOW && list.length ? [] : itemsOf(s.id)).map(challenge).join('') + (list.length ? `<div class="stage3 free" style="--c:#a84a00">${cards(list)}</div>` : '');
    } else $('#grid').innerHTML = list.length ? `<div class="stage3 free" style="--c:#3d42c4">${cards(list)}</div>` : none(term ? `ยังไม่มีรางวัลในเทอม ${term}` : `ยังไม่มีรางวัลในปี ${Y}`, 1);
  }

  /* ---------- หน้าต่างรายละเอียด ---------- */
  const evid = (w) => `<div class="ev">${w.self ? '' : `<h3>${esc(w.title)}</h3>${isTodo(w.detail) ? '' : `<p>${esc(w.detail)}</p>`}`}${w.files.length ? `<div class="minis">${w.files.map((f, k) => `<button class="mini ${f.kind}" data-work="${w.i}" data-k="${k}" aria-label="เปิดดู ${esc(f.name || `ไฟล์ที่ ${k + 1}`)}">${imgTag(f.thumb, '')}</button>`).join('')}</div>` : ''}${w.url ? `<a class="btn" href="${esc(w.url)}" target="_blank" rel="noopener">เปิดเว็บไซต์ผลงาน</a>` : ''}</div>`;
  function open(dom, label, title, html) {
    const d = $('#dlg'); d.style.cssText = vars(theme(dom));
    d.innerHTML = `<div class="dl"><div class="top"><span>${esc(label)}</span><button class="x" aria-label="ปิด"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div><h2 id="dlg-h">${esc(title)}</h2>${html}</div>`;
    d.showModal(); d.scrollTop = 0;
  }
  function clicks() {
    if (!still && matchMedia('(hover:hover)').matches) document.addEventListener('pointermove', (e) => {   // กองเอกสารเอียงตามเมาส์
      const c = e.target.closest?.('.card'); if (!c) return; const b = c.getBoundingClientRect();
      c.style.setProperty('--ry', `${((e.clientX - b.left) / b.width - 0.5) * 16}deg`); c.style.setProperty('--rx', `${((e.clientY - b.top) / b.height - 0.5) * -12}deg`);
    }, { passive: true });
    $('#go-next').addEventListener('click', (e) => go(+e.currentTarget.dataset.next, 1));
    document.addEventListener('click', (e) => {
      const sj = e.target.closest('[data-tone]');             // กดวิชา = เน้นเฉพาะคาบของวิชานั้น กดซ้ำ = ดูทั้งหมด
      if (sj) { const o = $('#tt'), on = o.dataset.f !== sj.dataset.tone; if (on) o.dataset.f = sj.dataset.tone; else delete o.dataset.f; o.querySelectorAll('[data-tone]').forEach((b) => b.setAttribute('aria-pressed', on && b === sj)); return; }
      const tt = e.target.closest('[data-tt]'); if (tt) { delete $('#tt').dataset.f; ttTerm = +tt.dataset.tt; $('#tt').innerHTML = timetable(); $(`#tt [data-tt="${ttTerm}"]`)?.focus({ preventScroll: true }); return; }
      const pn = e.target.closest('[data-pane]'); if (pn) {
        const me = pn.closest('.pane'), shut = me.classList.contains('on') && getComputedStyle(me.parentNode).flexDirection === 'column';   // มือถือกดซ้ำเพื่อปิด จอใหญ่เปิดไว้หนึ่งแผงเสมอ
        me.parentNode.querySelectorAll('.pane').forEach((p) => { const on = p === me && !shut; p.classList.toggle('on', on); p.classList.toggle('play', on); p.querySelector('button').setAttribute('aria-expanded', on); }); return;
      }
      const ck = e.target.closest('[data-ck]'); if (ck) { ckind = ck.dataset.ck; grid(); reveal(); $(`[data-ck="${ckind}"]`).focus({ preventScroll: true }); const y = $('.works').offsetTop; if (scrollY > y) $('.ctools').scrollIntoView({ block: 'start' }); return; }
      const bs = e.target.closest('[data-best]'); if (bs) { const L = certWorks([...bs.closest('ul').querySelectorAll('[data-best]')].map((b) => CERT_ALL.find((c) => c.id === b.dataset.best))); return PA_VIEW.open(L, L[[...bs.closest('ul').children].indexOf(bs.parentNode)]); }
      const pd = e.target.closest('[data-pd]'); if (pd) return pdGo(+pd.dataset.pd, 1);
      const pi = e.target.closest('[data-pdi]'); if (pi) { const n = pdList().length; let d = +pi.dataset.pdi - pdAt; if (n > 2) d -= Math.round(d / n) * n; return pdGo(d, 1); }
      const pc = e.target.closest('.pd-c'); if (pc && !pc.closest('[data-drag]') && +pc.dataset.n !== pdAt) { const n = pdList().length; let d = +pc.dataset.n - pdAt; if (n > 2) d -= Math.round(d / n) * n; return pdGo(d, 1); }
      const ce = e.target.closest('[data-cert]'); if (ce && ce.closest('[data-drag]')) return; if (ce) { const L = certWorks(); return PA_VIEW.open(L, L.find((w) => w.i === +ce.dataset.cert)); }
      const ac = e.target.closest('[data-act]'); if (ac) { const L = actWorks(); return PA_VIEW.open(L, L[ac.dataset.act], +ac.dataset.k); }
      const rl = e.target.closest('[data-rail]'); if (rl) { PA_ARC.step(rl.parentNode.querySelector('.rail'), +rl.dataset.rail); return; }
      const od = e.target.closest('[data-order]'); if (od) return openOrder(+od.dataset.order);
      const to = e.target.closest('[data-to]'); if (to) { if (ckind && /^kind-/.test(to.dataset.to)) { ckind = ''; grid(); } $('#' + to.dataset.to)?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); return; }
      const b = e.target.closest('[data-ind],[data-work],[data-t],[data-year],.x');
      if (e.target === $('#dlg')) return $('#dlg').close();
      if (!b) return;
      if (b.matches('.x')) $('#dlg').close();
      else if (b.dataset.year) toYear(b.dataset.year);
      else if (b.dataset.t) { term = +b.dataset.t; grid(); reveal(); document.querySelector(`[data-t="${term}"]`).focus(); }
      else if (b.dataset.work) { const w = works[b.dataset.work]; $('#dlg').close(); if (w.page) { location.href = w.page; return; } const pool = b.closest('.grid') ? listed() : ofDom(w.dom); if (w.files.length) PA_VIEW.open(pool, w, +b.dataset.k || 0); else open(w.dom, w.tag, w.title, evid({ ...w, self: true })); }
      else {                                                     // กดตัวชี้วัด: เลื่อนลงไปที่ตัวชี้วัดนั้นในหน้าเดียวกัน
        if (term) { term = 0; grid(); reveal(); }
        document.getElementById(`ind-${b.dataset.ind}`)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
      }
    });
  }

  function head(d) {
    model(d); const p = d.profile, plain = (p.name || '').replace(/^(นาย|นางสาว|นาง)/, '');
    document.title = `PA ครู${plain}`;
    $('#brand-name').innerHTML = `ครู${esc(plain.split(' ')[0])}<span class="sn"> ${esc(plain.split(' ').slice(1).join(' '))}</span>`;
    $('#mega').textContent = `ครู${plain}`;
    const line = [['โรงเรียน', p.school], ['อีเมล', p.email && `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`, 1], ['โทรศัพท์', p.phone && `<a href="tel:${esc(p.phone)}">${esc(p.phone)}</a>`, 1], ['LINE', p.line], ['Facebook', href(p.facebook) && `<a href="${esc(p.facebook)}" target="_blank" rel="noopener">เปิดหน้า Facebook</a>`, 1]];
    $('#foot-row').innerHTML = line.filter((r) => r[1]).map(([l, v, raw]) => `<p><small>${l}</small><strong>${raw ? v : esc(v)}</strong></p>`).join('');
    $('#thumbs').innerHTML = secs.map((s, i) => `<button class="thumb" style="--c:${theme(s.id).bg2}" data-i="${i}" aria-label="${esc(s.title)}">${stage3d ? `<img src="${stage3d.icons[theme(s.id).obj]}" alt="">` : ''}</button>`).join('');
    $('#menu').innerHTML = secs.map((s) => `<a href="#${esc(s.id)}">${esc(theme(s.id).nav || short(s))}</a>`).join('');
    $('#menu').onclick = (e) => { const b = e.target.closest('a'); if (!b) return; e.preventDefault(); const i = [...$('#menu').children].indexOf(b); if (i === cur) scrollTo({ top: 0 }); else go(i); };
    $('#thumbs').onclick = (e) => { const b = e.target.closest('.thumb'); if (b) go(+b.dataset.i); };
  }
  function refresh(d) {
    if ($('#dlg').open) { $('#dlg').addEventListener('close', () => refresh(d), { once: true }); return; }
    const t = term, y = Y; waiting = false; head(d);
    if (y === Y) term = t;
    renderYear(); go(Math.min(cur, secs.length - 1), 0);
  }

  load().then((d) => {
    head(d);
    const at = () => secs.findIndex((s) => `#${s.id}` === location.hash);
    cur = Math.max(0, at()); go(cur, 0); renderYear(); swipe(); clicks();
    addEventListener('hashchange', () => { if (at() >= 0) go(at()); });
    d.fresh?.then(async (n) => { await window.PA_INTRO?.open; if (n) refresh(n); }).catch((e) => { console.warn('อ่านข้อมูลจาก Drive ไม่ได้:', e.message); if (waiting) refresh(window.PA_FALLBACK); });
    $('#present').onclick = () => EVER[secs[cur].id] ? PA_VIEW.open(secs[cur].id === 'certs' ? certWorks() : actWorks(), null, 0, true) : PA_VIEW.open(listed().filter((w) => w.files.length), null, 0, true);
    // โมเดล 3D โหลดตามมาทีหลัง ถ้าโหลดไม่ได้ เว็บส่วนอื่นยังใช้ได้ครบ
    if (window.PA_INTRO?.phone) {                                  // มือถือ: ระหว่างรอโมเดล 3D มีรูปยืนแทนบนเวที เนื้อหาด้านล่างอ่านได้ทันที
      const t = secs[cur].id, im = Object.assign(new Image(), { className: 'shot-wait', alt: '', src: t === 'about' ? 'img/teacher-front.webp' : `img/toon-${TOON[t] || 'hi'}.webp` });
      $('#shot').append(im); PA_INTRO.open.then(() => { grid(); reveal(); });
    }
    Promise.resolve(window.PA_INTRO?.quiet).then(() => window.PA_STAGE($('#shot'), secs.map((s) => theme(s.id)))).then(async (s3) => {
      stage3d = s3; const sw = $('.shot-wait'); if (sw) { sw.classList.add('bye'); setTimeout(() => sw.remove(), 500); }
      document.querySelectorAll('.thumb').forEach((b, i) => { b.innerHTML = `<img src="${s3.icons[theme(secs[i].id).obj]}" alt="">`; });
      const cup = $('.pd-cup'); if (cup) { cup.src = s3.icons.trophy; cup.hidden = false; }
      if (window.PA_INTRO) { grid(); reveal(); PA_INTRO.ready(); await PA_INTRO.open; s3.show(theme(secs[cur].id).obj, 1); return; }
      s3.show(theme(secs[cur].id).obj, 1); grid(); reveal();
    }).catch((e) => { console.warn('แสดง 3D ไม่ได้:', e); window.PA_INTRO?.ready(); });
    window.PA_INTRO?.open.then(() => {                            // ม่านอินโทรเปิด: ข้อความหน้าแรกเลื่อนเข้าพร้อมโมเดล
      ['#info', '#panel'].forEach((q) => { $(q).style.setProperty('--d', 1); $(q).classList.remove('still'); });
      const w = $('#ghost').lastElementChild; if (w) { w.style.setProperty('--d', 1); w.className = 'hey'; }
    });
  });
})();
