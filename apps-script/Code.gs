/**
 * PA Showcase: หลังบ้านของเว็บผลงาน เก็บทุกอย่างใน Google Drive ของบัญชีที่ติดตั้ง
 *
 * โครงสร้าง: PA ครูธนพล (เว็บผลงาน) / ผลงานตามปี / ปีการศึกษา 2569 / เทอม 1 / 1.2 ออกแบบการเรียนรู้ / <ชื่อผลงาน> / ไฟล์
 *
 * ติดตั้งครั้งเดียว
 * 1) เลือกฟังก์ชัน setup แล้วกด Run (สร้างโฟลเดอร์และชีตให้เอง)
 *    setup จะเปิดให้ "ทุกคนที่มีลิงก์ดูได้" เฉพาะโฟลเดอร์ "ผลงานตามปี" เพราะเว็บต้องอ่านรูปได้ ชีตยังเป็นส่วนตัว
 * 2) Deploy > New deployment > Web app: Execute as = Me, Who has access = Anyone
 * 3) นำลิงก์ที่ลงท้าย /exec ไปใส่ใน config.js ช่อง apiUrl
 * 4) เปิด admin.html ครั้งแรก แล้วตั้งรหัสเข้าเอง
 * ลืมรหัส: Run ฟังก์ชัน resetCode แล้วเปิด admin.html ตั้งใหม่ทันที
 */
const ROOT_NAME = 'PA ครูธนพล (เว็บผลงาน)', SHEET_NAME = 'PA – ข้อมูลเว็บ';
const FOLDER = 'ผลงานตามปี', INDEX = 'pa-index.json';
const SEED = {                                                          // ข้อความตั้งต้นของชีต แก้ภายหลังที่ชีต
  'ข้อมูลทั่วไป': [
    ["รหัส", "รายการ", "ค่า"],
    ["name", "ชื่อ-สกุล", "นายธนพล จินตนา"],
    ["position", "ตำแหน่ง", "ครู"],
    ["school", "โรงเรียน", "โรงเรียนวังจันทร์วิทยา"],
    ["group", "กลุ่มสาระ", "กลุ่มสาระการเรียนรู้สังคมศึกษา ศาสนา และวัฒนธรรม"],
    ["year", "ปีงบประมาณ", "ปีงบประมาณ 2570"],
    ["welcome", "คำทักทาย", "ยินดีต้อนรับทุกท่านเข้าสู่ PA SITE"],
    ["motto", "คติ/คำขวัญ", "ครูผู้จุดประกายปัญญา ดั่งคบเพลิงแห่งเอเธนส์"],
    ["email", "อีเมล", "thanapon013@gmail.com"],
    ["phone", "โทรศัพท์", ""],
    ["line", "LINE", ""],
    ["facebook", "Facebook (ลิงก์)", ""],
  ],
  'หมวด': [
    ["รหัส", "ชื่อหมวด", "คำอธิบาย", "แสดง"],
    ["about", "ข้อมูลทั่วไป", "ทำความรู้จักครูผู้สอน", "ใช่"],
    ["d1", "ด้านที่ 1 การจัดการเรียนรู้", "ผลงานด้านการสอนและการเรียนรู้ของผู้เรียน", "ใช่"],
    ["d2", "ด้านที่ 2 การส่งเสริมและสนับสนุนการจัดการเรียนรู้", "ข้อมูลผู้เรียน ระบบดูแลช่วยเหลือ งานของสถานศึกษา และความร่วมมือกับผู้ปกครอง", "ใช่"],
    ["d3", "ด้านที่ 3 การพัฒนาตนเองและวิชาชีพ", "การเรียนรู้ตลอดชีวิตของครู", "ใช่"],
    ["challenge", "ประเด็นท้าทาย", "ข้อตกลงในการพัฒนางานที่ต้องการแก้ปัญหาหรือยกระดับ", "ใช่"],
    ["gallery", "ผลงานและหลักฐาน", "ภาพกิจกรรม เกียรติบัตร และลิงก์ผลงาน", "ใช่"],
  ],
  'เนื้อหา': [
    ["รหัสหมวด", "หัวข้อ", "รายละเอียด", "ลิงก์", "รูปภาพ", "แสดง", "ผลที่เกิดกับผู้เรียน"],
    ["about", "ตำแหน่ง / วิทยฐานะ", "ครู (ไม่มีวิทยฐานะ)", "", "", "ใช่"],
    ["about", "วุฒิการศึกษา", "ใส่วุฒิการศึกษาของคุณครูที่นี่", "", "", "ใช่"],
    ["about", "รายวิชาที่สอน", "ประวัติศาสตร์สากล / ศาสนาสากล / สังคมศึกษา", "", "", "ใช่"],
    ["about", "ภาระงานสอน", "ใส่จำนวนชั่วโมง/ชั้นเรียนที่รับผิดชอบที่นี่", "", "", "ใช่"],
    ["d1", "1.1 สร้างและพัฒนาหลักสูตร", "พัฒนารายวิชาประวัติศาสตร์สากล (ส32103 และ ส32104) ชั้น ม.5 โดยวิเคราะห์มาตรฐานและตัวชี้วัด จัดทำคำอธิบายรายวิชา หน่วยการเรียนรู้ และโครงสร้างรายวิชา", "", "", "ใช่", ""],
    ["d1", "1.2 ออกแบบการจัดการเรียนรู้", "ออกแบบหน่วยและแผนการเรียนรู้เชิงรุก 5 ขั้น (Think-Pair-Share และ Jigsaw) แล้วนำไปแลกเปลี่ยนใน PLC เพื่อปรับปรุง", "", "", "ใช่", ""],
    ["d1", "1.3 จัดกิจกรรมการเรียนรู้", "จัดกลุ่มคละความสามารถและหมุนเวียนบทบาททุกคาบ ใช้คำถามปลายเปิดและหลักฐานทางประวัติศาสตร์ให้อภิปราย พร้อมให้ข้อมูลย้อนกลับทันที", "", "", "ใช่", ""],
    ["d1", "1.4 สร้างและพัฒนาสื่อ นวัตกรรม เทคโนโลยี และแหล่งเรียนรู้", "สร้างใบความรู้ ใบกิจกรรม ชุดหลักฐานทางประวัติศาสตร์ และแบบทดสอบโต้ตอบออนไลน์", "", "", "ใช่", ""],
    ["d1", "1.5 วัดและประเมินผลการเรียนรู้", "ประเมินระหว่างเรียนด้วยแบบสังเกต ชิ้นงานกลุ่ม และบัตรออกจากห้องเรียน ทดสอบก่อนและหลังเรียน แล้วนำผลมาซ่อมเสริม", "", "", "ใช่", ""],
    ["d1", "1.6 ศึกษา วิเคราะห์ และสังเคราะห์ เพื่อแก้ปัญหาหรือพัฒนาการเรียนรู้", "วิเคราะห์ปัญหาผู้เรียนมีส่วนร่วมในชั้นเรียนน้อย แล้วทำวิจัยในชั้นเรียนเพื่อแก้ปัญหาและพัฒนาการเรียนรู้", "", "", "ใช่", "คะแนนเฉลี่ยเพิ่มจาก 7.90 เป็น 16.85 จาก 20 คะแนน (วิจัยสืบคดีฆาตกรรม ม.5/1 จำนวน 39 คน เทอม 1/2569)"],
    ["d1", "1.7 จัดบรรยากาศที่ส่งเสริมและพัฒนาผู้เรียน", "จัดบรรยากาศที่ปลอดภัยให้ผู้เรียนกล้าแสดงความคิดเห็น เคารพความเห็นที่ต่างกัน และชื่นชมทันทีเมื่อมีส่วนร่วม", "", "", "ใช่", ""],
    ["d1", "1.8 อบรมและพัฒนาคุณลักษณะที่ดีของผู้เรียน", "สอดแทรกคุณธรรมในคาบโฮมรูมและการสอน เพื่อให้ผู้เรียนมีวินัย มีใจอาสา และมีความพอเพียง", "", "", "ใช่", ""],
    ["d2", "2.1 จัดทำข้อมูลสารสนเทศของผู้เรียนและรายวิชา", "จัดทำสารสนเทศรายวิชาด้วย Google Sheet ทั้งการเข้าเรียน การส่งงาน และคะแนน พร้อมแจ้งผลสะท้อนกลับรายสัปดาห์", "", "", "ใช่", ""],
    ["d2", "2.2 ดำเนินการตามระบบดูแลช่วยเหลือผู้เรียน", "เป็นครูที่ปรึกษา ม.5/7 รวบรวมข้อมูลรายบุคคล ประเมิน SDQ จัดโฮมรูม และคัดกรองช่วยเหลือผู้เรียนที่มีปัญหา", "", "", "ใช่", ""],
    ["d2", "2.3 ปฏิบัติงานวิชาการและงานอื่น ๆ ของสถานศึกษา", "รับผิดชอบงานส่งเสริมประชาธิปไตย ห้องเรียนสีขาว โครงการคุณธรรม TO BE NUMBER ONE และสภานักเรียน", "", "", "ใช่", ""],
    ["d2", "2.4 ประสานความร่วมมือกับผู้ปกครอง ภาคีเครือข่าย และสถานประกอบการ", "เยี่ยมบ้าน จัดกิจกรรมประสานสัมพันธ์ผู้ปกครอง และแจ้งผลการเรียนผ่านกลุ่มไลน์", "", "", "ใช่", ""],
    ["d3", "3.1 พัฒนาตนเองอย่างเป็นระบบและต่อเนื่อง", "อบรม สัมมนา และศึกษาด้วยตนเองเรื่องการเรียนรู้เชิงรุก สื่อดิจิทัล การวัดผล และวิจัยในชั้นเรียน ไม่น้อยกว่า 20 ชั่วโมงต่อปี", "", "", "ใช่", ""],
    ["d3", "3.2 มีส่วนร่วมในการแลกเปลี่ยนเรียนรู้ทางวิชาชีพ (PLC)", "เข้าร่วม PLC กลุ่มสาระสังคมศึกษาฯ แลกเปลี่ยนวิธีส่งเสริมการมีส่วนร่วม และรับการนิเทศการสอน", "", "", "ใช่", ""],
    ["d3", "3.3 นำความรู้ ความสามารถ และทักษะมาใช้พัฒนาการจัดการเรียนรู้", "นำความรู้จากการอบรมและ PLC มาพัฒนาแผนการสอน สื่อ และนวัตกรรม", "", "", "ใช่", ""],
    ["challenge", "ประเด็นท้าทาย", "ใส่ชื่อเรื่องและสภาพปัญหา/เป้าหมายของประเด็นท้าทายที่นี่", "", "", "ใช่"],
  ],
};
const SUBS = ['1.1 หลักสูตร', '1.2 ออกแบบการเรียนรู้', '1.3 จัดกิจกรรมการเรียนรู้', '1.4 สื่อ นวัตกรรม เทคโนโลยี', '1.5 วัดและประเมินผล', '1.6 วิจัยแก้ปัญหา', '1.7 บรรยากาศการเรียนรู้', '1.8 คุณลักษณะที่ดี', '2.1 ข้อมูลสารสนเทศ', '2.2 ดูแลช่วยเหลือผู้เรียน', '2.3 งานวิชาการและงานอื่น', '2.4 ผู้ปกครองและเครือข่าย', '3.1 พัฒนาตนเอง', '3.2 PLC', '3.3 นำความรู้ไปใช้', '4.1 ประเด็นท้าทาย', 'ผลงานอื่น'];
const props_ = () => PropertiesService.getScriptProperties();

/* ---------- ติดตั้ง ---------- */
function setup() {
  const P = props_();
  if (!P.getProperty('ROOT')) P.setProperty('ROOT', DriveApp.createFolder(ROOT_NAME).getId());
  const base = child_(root_(), FOLDER);
  base.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  props_().setProperty('BASE', base.getId());
  if (!P.getProperty('SHEET')) P.setProperty('SHEET', makeSheet_());
  const now = new Date(), y = String(now.getFullYear() + 543 - (now.getMonth() < 4 ? 1 : 0));
  makeYear_(y);
  const ix = readIndex_(); if (!ix.current) { ix.current = y; writeIndex_(ix); }
  scanYear_(y);
  if (!ScriptApp.getProjectTriggers().some((t) => t.getHandlerFunction() === 'autoScan')) ScriptApp.newTrigger('autoScan').timeBased().everyMinutes(30).create();
  Logger.log('โฟลเดอร์: ' + base.getUrl());
}
function resetCode() { props_().deleteProperty('HASH'); }                // เปิด admin.html แล้วตั้งรหัสใหม่ทันที
function autoScan() { scanYear_(readIndex_().current); }                // เก็บไฟล์ที่ลากลง Drive โดยตรง

/* ---------- เว็บอ่านข้อมูล ---------- */
function doGet() {
  const ix = readIndex_();
  return json_({ current: ix.current, years: ix.years, works: ix.works, sheet: sheet_() });
}

/* ---------- หน้าจัดการ ---------- */
function doPost(e) {
  let q; try { q = JSON.parse(e.postData.contents); } catch (x) { return json_({ error: 'คำขอไม่ถูกต้อง' }); }
  try {
    if (q.action === 'status') return json_({ first: !props_().getProperty('HASH') });
    if (q.action === 'login') return json_(login_(q.code));
    if (!valid_(q.token)) return json_({ error: 'หมดเวลาเข้าระบบ กรุณาใส่รหัสอีกครั้ง', auth: true });
    const fn = Object.keys(ACTIONS).indexOf(q.action) >= 0 && ACTIONS[q.action]; if (!fn) throw new Error('ไม่รู้จักคำสั่ง');
    const lock = LockService.getScriptLock(); lock.waitLock(25000);
    try { return json_(fn(q) || { ok: true }); } finally { lock.releaseLock(); }
  } catch (x) { return json_({ error: String(x.message || x) }); }
}
const ACTIONS = {
  list: () => { const ix = readIndex_(); return { current: ix.current, years: ix.years, works: ix.works, inds: inds_() }; },
  saveInd: (q) => {                                                     // ข้อความของตัวชี้วัด เก็บในแท็บ "เนื้อหา"
    const s = items_(), v = s.getDataRange().getDisplayValues(), r = v.findIndex((x) => /^d\d$/.test(x[0]) && x[1].indexOf(q.code + ' ') === 0), put = (h, t) => { const c = v[0].indexOf(h); if (c < 0) throw new Error('ไม่พบคอลัมน์ ' + h); s.getRange(r + 1, c + 1).setNumberFormat('@').setValue(String(t || '').trim().slice(0, 1500)); };
    if (!q.code || r < 0) throw new Error('ไม่พบตัวชี้วัดนี้ในชีต');
    put('รายละเอียด', q.detail); put('ผลที่เกิดกับผู้เรียน', q.result); CacheService.getScriptCache().remove('sheet'); return { inds: inds_() };
  },
  migrate15: (q) => { to15_(year_(q.year)); },
  addYear: (q) => { makeYear_(year_(q.year)); },
  setCurrent: (q) => { const ix = readIndex_(), y = year_(q.year); if (ix.years.indexOf(y) < 0) throw new Error('ยังไม่มีปีนี้'); ix.current = y; writeIndex_(ix); },
  rescan: (q) => { scanYear_(year_(q.year)); },
  code: (q) => { if (String(q.code || '').length < 8) throw new Error('รหัสต้องยาวอย่างน้อย 8 ตัว'); setCode_(String(q.code)); return { token: token_() }; },
  save: (q) => {                                                        // สร้างใหม่ (ไม่มี fid) หรือแก้ไข
    const title = String(q.title || '').trim(); if (!title) throw new Error('กรุณาใส่ชื่อผลงาน');
    const to = place_(q), ix = readIndex_(), note = note_(q); let w = q.key && ix.works.find((x) => x.key === q.key);   // ส่งซ้ำเพราะเน็ตหลุด ใช้ของเดิม
    if (q.fid || w) {
      w = w || find_(ix, q.fid); const it = item_(w);
      if (w.kind === 'file') { const ext = (it.getName().match(/\.[a-z0-9]{2,5}$/i) || [''])[0]; it.setName(title + ext); } else it.setName(title);
      it.setDescription(note);
      if (w.year !== String(q.year) || w.term !== +q.term || w.code !== q.code) it.moveTo(to);
    } else { const f = to.createFolder(title); f.setDescription(note); w = { fid: f.getId(), kind: 'folder', files: [], key: q.key }; ix.works.push(w); }
    Object.assign(w, { year: String(q.year), term: +q.term, code: q.code, title, detail: String(q.detail || '').trim(), url: web_(q.url) });
    if (q.file && w.kind === 'folder') add_(w, q.file, q.retry);                 // แนบไฟล์แรกมาพร้อมกัน ลดจำนวนรอบ
    writeIndex_(ix); return { fid: w.fid, work: w };
  },
  upload: (q) => {
    const ix = readIndex_(), w = find_(ix, q.fid); if (w.kind !== 'folder') throw new Error('ผลงานนี้เป็นไฟล์เดี่ยว เพิ่มไฟล์ไม่ได้');
    add_(w, q, q.retry); writeIndex_(ix); return { work: w };
  },
  removeFile: (q) => {
    const ix = readIndex_(), w = find_(ix, q.fid); if (!w.files.some((f) => f.id === q.id)) throw new Error('ไม่พบไฟล์');
    DriveApp.getFileById(q.id).setTrashed(true); w.files = w.files.filter((f) => f.id !== q.id); writeIndex_(ix); return { work: w };
  },
  remove: (q) => { const ix = readIndex_(), w = find_(ix, q.fid); item_(w).setTrashed(true); ix.works = ix.works.filter((x) => x !== w); writeIndex_(ix); },   // ลงถังขยะ กู้คืนได้ 30 วัน
};

/* ---------- ปรับจาก 12 เป็น 15 ตัวชี้วัด (ทำทีละปี เรียกซ้ำได้) ---------- */
function to15_(y) {
  const OLD = [['1.5 วิจัยแก้ปัญหา', '1.6 วิจัยแก้ปัญหา'], ['1.4 วัดและประเมินผล', '1.5 วัดและประเมินผล'], ['1.3 สื่อ นวัตกรรม เทคโนโลยี', '1.4 สื่อ นวัตกรรม เทคโนโลยี'], ['2.1 บริหารจัดการชั้นเรียน', '1.7 บรรยากาศการเรียนรู้'], ['2.3 ข้อมูลสารสนเทศ', '2.1 ข้อมูลสารสนเทศ']];
  if (readIndex_().years.indexOf(y) < 0) throw new Error('ยังไม่มีปีนี้');
  const yf = child_(base_(), 'ปีการศึกษา ' + y);
  [1, 2].forEach((t) => {
    const tf = child_(yf, 'เทอม ' + t), has = {}, it = tf.getFolders(); while (it.hasNext()) { const f = it.next(); has[f.getName()] = f; }
    OLD.forEach(([a, b]) => { if (has[a] && !has[b]) { has[a].setName(b); has[b] = has[a]; delete has[a]; } });
    SUBS.forEach((s) => { if (!has[s]) has[s] = tf.createFolder(s); });
    const w = has['2.2 ดูแลช่วยเหลือผู้เรียน'].getFolders(), mv = []; while (w.hasNext()) { const f = w.next(); if (f.getName().indexOf('คำสั่งมอบหมายงาน') === 0) mv.push(f); }
    mv.forEach((f) => f.moveTo(has['2.3 งานวิชาการและงานอื่น']));
  });
  const s = items_(), v = s.getDataRange().getDisplayValues();
  if (v.some((r) => r[1].indexOf('2.1 บริหารจัดการชั้นเรียน') === 0)) {   // ชีตยังเป็นชุดเก่า
    const H = SEED['เนื้อหา'][0], isInd = (r) => /^d\d$/.test(r[0]), at = v.findIndex(isInd), keep = v.slice(1).filter((r) => !isInd(r)), n = v.slice(1, at).length;
    const out = [H].concat(keep.slice(0, n), SEED['เนื้อหา'].filter(isInd), keep.slice(n)).map((r) => H.map((_, i) => r[i] || ''));
    s.getRange(1, 1, out.length, H.length).setNumberFormat('@').setValues(out); s.getRange(1, 1, 1, H.length).setFontWeight('bold');
    const c = SpreadsheetApp.openById(props_().getProperty('SHEET')).getSheetByName('หมวด'), k = c.getDataRange().getDisplayValues().findIndex((r) => r[0] === 'd2'), d2 = SEED['หมวด'].find((r) => r[0] === 'd2');
    if (k > 0) c.getRange(k + 1, 2, 1, 2).setValues([[d2[1], d2[2]]]);
    CacheService.getScriptCache().remove('sheet');
  }
  scanYear_(y);
}
const items_ = () => SpreadsheetApp.openById(props_().getProperty('SHEET')).getSheetByName('เนื้อหา');
function inds_() { const v = sheet_()['เนื้อหา'], c = (h) => v[0].indexOf(h), d = c('รายละเอียด'), r = c('ผลที่เกิดกับผู้เรียน'); return v.filter((x) => /^d\d$/.test(x[0])).map((x) => ({ code: x[1].split(' ')[0], detail: x[d] || '', result: r < 0 ? '' : x[r] || '' })); }

/* ---------- รหัสเข้า ---------- */
const hash_ = (t) => Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8));
const sign_ = (t) => Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(t, props_().getProperty('SECRET')));
function setCode_(code) { const salt = Utilities.getUuid(); props_().setProperties({ SALT: salt, HASH: hash_(salt + code), SECRET: Utilities.getUuid() + Utilities.getUuid() }); }
function token_() { const t = String(Date.now() + 12 * 3600e3); return t + '.' + sign_(t); }
function valid_(tk) { if (!props_().getProperty('HASH')) return false; const p = String(tk || '').split('.'); return p.length === 2 && +p[0] > Date.now() && sign_(p[0]) === p[1]; }
function login_(code) {
  if (!props_().getProperty('HASH')) {                                  // ครั้งแรก: เจ้าของตั้งรหัสเอง
    if (String(code || '').length < 8) return { error: 'รหัสต้องยาวอย่างน้อย 8 ตัว' };
    setCode_(String(code)); return { token: token_() };
  }
  const c = CacheService.getScriptCache(), n = +(c.get('fail') || 0);
  if (n >= 8) return { error: 'ใส่รหัสผิดหลายครั้ง กรุณารอ 10 นาที' };
  if (hash_(props_().getProperty('SALT') + String(code || '')) !== props_().getProperty('HASH')) { c.put('fail', String(n + 1), 600); return { error: 'รหัสไม่ถูกต้อง' }; }
  c.remove('fail'); return { token: token_() };
}

/* ---------- Drive ---------- */
const json_ = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const sort_ = (a, b) => a.name.localeCompare(b.name, 'th', { numeric: true });
const base_ = () => DriveApp.getFolderById(props_().getProperty('BASE'));
const file_ = (f) => ({ id: f.getId(), name: f.getName(), mime: f.getMimeType() });
const add_ = (w, f, retry) => { if (retry && w.files.some((x) => x.name === f.name)) return; w.files.push(file_(item_(w).createFile(Utilities.newBlob(Utilities.base64Decode(f.data), f.mime || 'application/octet-stream', String(f.name))))); w.files.sort(sort_); };
const web_ = (u) => (/^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '');
const note_ = (q) => [String(q.detail || '').trim(), web_(q.url) && 'ลิงก์: ' + web_(q.url)].filter(Boolean).join('\n');
const root_ = () => DriveApp.getFolderById(props_().getProperty('ROOT'));
function makeSheet_() {
  const ss = SpreadsheetApp.create(SHEET_NAME), first = ss.getSheets()[0];
  Object.keys(SEED).forEach((n) => { const s = ss.insertSheet(n), v = SEED[n].map((r) => SEED[n][0].map((_, i) => r[i] || '')); s.getRange(1, 1, v.length, v[0].length).setNumberFormat('@').setValues(v); s.setFrozenRows(1); s.getRange(1, 1, 1, v[0].length).setFontWeight('bold'); });
  ss.deleteSheet(first); DriveApp.getFileById(ss.getId()).moveTo(root_());
  return ss.getId();
}
function child_(p, n) { const it = p.getFoldersByName(n); return it.hasNext() ? it.next() : p.createFolder(n); }
function year_(y) { if (!/^25\d\d$/.test(String(y))) throw new Error('ปีการศึกษาไม่ถูกต้อง'); return String(y); }
function place_(q) {
  const sub = SUBS.find((s) => (q.code ? s.indexOf(q.code + ' ') === 0 : s === 'ผลงานอื่น')); if (!sub || [1, 2].indexOf(+q.term) < 0) throw new Error('เลือกตัวชี้วัดและเทอมก่อน');
  if (readIndex_().years.indexOf(year_(q.year)) < 0) throw new Error('ยังไม่มีปีนี้');
  return child_(child_(child_(base_(), 'ปีการศึกษา ' + q.year), 'เทอม ' + q.term), sub);
}
function find_(ix, fid) { const w = ix.works.find((x) => x.fid === fid); if (!w) throw new Error('ไม่พบผลงานนี้'); return w; }   // แตะได้เฉพาะของที่อยู่ในรายการ
const item_ = (w) => (w.kind === 'file' ? DriveApp.getFileById(w.fid) : DriveApp.getFolderById(w.fid));
function makeYear_(y) {
  const f = child_(base_(), 'ปีการศึกษา ' + y);
  [1, 2].forEach((t) => { const tf = child_(f, 'เทอม ' + t); SUBS.forEach((s) => child_(tf, s)); });
  const ix = readIndex_(); if (ix.years.indexOf(y) < 0) { ix.years.push(y); ix.years.sort().reverse(); writeIndex_(ix); }
}
function scanYear_(y) {
  const found = [], yf = child_(base_(), 'ปีการศึกษา ' + y);
  [1, 2].forEach((term) => {
    const subs = child_(yf, 'เทอม ' + term).getFolders();
    while (subs.hasNext()) {
      const s = subs.next(), code = (s.getName().match(/^\d\.\d/) || [''])[0], al = s.getFolders(), fs = s.getFiles();
      const add = (it, kind, title, files) => { const n = it.getDescription() || '', m = n.match(/\n?ลิงก์: (https?:\/\/\S+)\s*$/); found.push({ fid: it.getId(), kind, year: y, term, code, title, detail: m ? n.slice(0, m.index) : n, url: m ? m[1] : '', files }); };
      while (al.hasNext()) { const a = al.next(), files = [], it = a.getFiles(); while (it.hasNext()) files.push(file_(it.next())); add(a, 'folder', a.getName(), files.sort(sort_)); }
      while (fs.hasNext()) { const f = fs.next(); add(f, 'file', f.getName().replace(/\.[a-z0-9]{2,5}$/i, ''), [file_(f)]); }
    }
  });
  const ix = readIndex_(); ix.works = ix.works.filter((w) => w.year !== y).concat(found); writeIndex_(ix);
}
function indexFile_() { const it = root_().getFilesByName(INDEX); return it.hasNext() ? it.next() : null; }
function readIndex_() { const f = indexFile_(); return f ? JSON.parse(f.getBlob().getDataAsString('UTF-8')) : { current: '', years: [], works: [] }; }
function writeIndex_(ix) { const f = indexFile_(), t = JSON.stringify(ix); if (f) f.setContent(t); else root_().createFile(INDEX, t, 'application/json'); }
function sheet_() {                                                     // จำไว้ 5 นาที เว็บจะได้ตอบเร็ว
  const c = CacheService.getScriptCache(), hit = c.get('sheet'); if (hit) return JSON.parse(hit);
  const ss = SpreadsheetApp.openById(props_().getProperty('SHEET')), o = {};
  ['ข้อมูลทั่วไป', 'หมวด', 'เนื้อหา'].forEach((n) => { const s = ss.getSheetByName(n); o[n] = s ? s.getDataRange().getDisplayValues() : []; });
  try { c.put('sheet', JSON.stringify(o), 300); } catch (e) { /* ใหญ่เกินที่แคชรับได้ */ }
  return o;
}
