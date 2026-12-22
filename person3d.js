/* ตัวการ์ตูนครู 3D (และนักเรียน) ปั้นจากโค้ด ใช้ตัวช่วยสร้างรูปทรงจาก stage3d.js
   window.PA_PERSON(ตัวช่วย) คืนรายการท่า เช่น t_hi, t_teach แต่ละท่ามี userData.act(เวลา, ชี้อยู่แค่ไหน, เมาส์ x, y) ไว้ขยับ */
window.PA_PERSON = ({ T, M, gloss, gold, mesh, group, lathe, rod, rbox, tube, face, plate, unit, bits, make, openBook }) => {
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  const RX = 0.6, RY = 0.58, RZ = 0.55, fz = (x, y) => RZ * Math.sqrt(Math.max(0, 1 - (x / RX) ** 2 - (y / RY) ** 2));
  const put = (o, x, y, z) => { o.position.set(x, y, z); return o; };
  const ball = (m, x, y, z, a, b = a, c = a) => { const o = mesh(new T.SphereGeometry(1, 32, 24), m, x, y, z); o.scale.set(a, b, c); return o; };

  /* ผม: ทรงกลมที่ดันส่วนใบหน้าให้จมเข้าไปในหัว เหลือเฉพาะแนวผม มีร่องแสกและลอนเบา ๆ */
  function hair(girl) {
    const g = new T.SphereGeometry(1, 160, 110), p = g.attributes.position, part = girl ? 9 : -0.14;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = Math.abs(x - part), back = smooth(0.24, -0.3, z);
      const front = girl ? 0.34 - 0.5 * Math.max(0, Math.abs(x) - 0.45) : 0.66 - 0.74 * d ** 1.25 - (x > part ? 0.07 * Math.sin(Math.min(1, d) * Math.PI) : 0);
      const k = smooth(-0.045, 0.045, y - mix(front, girl ? -0.86 : -0.5, back));
      const vol = 1.075 + 0.09 * smooth(-0.1, 0.8, y) + (girl ? 0.05 * smooth(0.2, -0.6, y) : 0) + 0.014 * Math.sin((girl ? x : Math.atan2(x - part, y + 0.7)) * 26) * smooth(-0.3, 0.2, z) - (girl ? 0 : 0.075 * Math.exp(-((d / 0.05) ** 2)) * smooth(0.45, 0.7, y) * smooth(-0.3, 0.1, z));
      const r = mix(0.88, vol, k); p.setXYZ(i, x * r * RX, y * r * RY, z * r * RZ);
    }
    g.computeVertexNormals(); return mesh(g, M(girl ? '#2a1d18' : '#17151a', { roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 }));
  }
  function head(o) {
    const skin = M(o.skin, { roughness: 0.62, sheen: 0.4, sheenColor: new T.Color('#ffb59a') }), dark = gloss('#1d1512', { roughness: 0.15 }), w = M('#ffffff', { roughness: 0.4, emissive: '#ffffff', emissiveIntensity: 0.25 });
    const h = group(ball(skin, 0, 0, 0, RX, RY, RZ), hair(o.girl), ball(skin, 0, -0.13, fz(0, -0.13), 0.04, 0.032, 0.035));
    if (!o.girl) h.add(ball(skin, -0.6, -0.07, -0.02, 0.07, 0.12, 0.08), ball(skin, 0.6, -0.07, -0.02, 0.07, 0.12, 0.08));
    const eyes = [-1, 1].map((s) => { const e = group(ball(dark, 0, 0, 0, 0.064, 0.09, 0.034), ball(w, 0.02, 0.034, 0.028, 0.022, 0.026, 0.012), ball(w, -0.02, -0.03, 0.029, 0.011, 0.012, 0.008)); e.position.set(s * 0.215, -0.03, fz(0.215, -0.03) + 0.003); e.rotation.y = s * 0.32; h.add(e); return e; });
    const brow = M('#17151a', { roughness: 0.7 });
    [-1, 1].forEach((s) => { h.add(mesh(tube([[s * 0.13, 0.13, fz(0.13, 0.13) + 0.008], [s * 0.22, 0.16, fz(0.22, 0.16) + 0.008], [s * 0.31, 0.12, fz(0.31, 0.12) + 0.008]], 0.017, 24), brow)); const c = ball(M('#ff8f7d', { transparent: true, opacity: 0.38, roughness: 1 }), s * 0.35, -0.17, fz(0.35, -0.17) - 0.004, 0.075, 0.05, 0.014); c.rotation.y = s * 0.62; h.add(c); });
    const sm = new T.Shape(); sm.moveTo(-0.13, 0); sm.quadraticCurveTo(0, 0.018, 0.13, 0); sm.quadraticCurveTo(0.1, -0.12, 0, -0.125); sm.quadraticCurveTo(-0.1, -0.12, -0.13, 0);
    const tee = new T.Shape(); tee.moveTo(-0.108, -0.004); tee.quadraticCurveTo(0, 0.01, 0.108, -0.004); tee.quadraticCurveTo(0.09, -0.044, 0, -0.046); tee.quadraticCurveTo(-0.09, -0.044, -0.108, -0.004);
    const bend = (s, d) => { const g = new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 20 }), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + d + fz(p.getX(i), p.getY(i) - 0.235)); g.computeVertexNormals(); return g; };
    h.add(put(mesh(bend(sm, -0.002), M('#8a2a2c', { roughness: 0.6 })), 0, -0.235, 0), put(mesh(bend(tee, 0.006), M('#ffffff', { roughness: 0.4 })), 0, -0.235, 0));
    h.userData.eyes = eyes; return h;
  }

  /* ร่างกาย: o = { skin, shirt, pants, kid, girl }  p = { a: แขนซ้ายของภาพ, b: แขนขวา, sit } จุดศอกและมือเทียบจากไหล่ */
  function person(o, p = {}) {
    const cloth = M(o.shirt, { roughness: 0.78 }), pants = M(o.pants, { roughness: 0.8 }), skin = M(o.skin, { roughness: 0.62 }), shoe = gloss('#1c1a1c'), G = o.kid ? null : gold();
    const body = mesh(lathe([[0.001, -0.03], [0.34, -0.02], [0.37, 0.12], [0.395, 0.42], [0.385, 0.6], [0.3, 0.76], [0.17, 0.85], [0.001, 0.87]]), cloth); body.scale.z = 0.8;
    const tz = (x) => 0.8 * Math.sqrt(0.39 ** 2 - x * x), up = group(body, mesh(new T.CylinderGeometry(0.13, 0.15, 0.24, 32), skin, 0, 0.88, 0));
    const neck = plate([[-0.1, 0.12], [0.1, 0.12], [0, -0.1]], 0.02, skin); neck.scale.z = 0.3; neck.position.set(0, 0.76, 0.232); neck.rotation.x = -0.5; up.add(neck);
    [-1, 1].forEach((s) => { const c = plate([[0, 0], [s * 0.16, 0.1], [s * 0.2, -0.02], [s * 0.1, -0.17]], 0.018, cloth); c.scale.z = 0.5; c.position.set(s * 0.045, 0.75, 0.262); c.rotation.set(-0.42, s * 0.3, 0); up.add(c); });
    [0.58, 0.42, 0.26].forEach((y) => up.add(ball(o.kid ? cloth : M('#a89568'), 0, y, tz(0) + (y > 0.5 ? 0 : 0.004), 0.017, 0.017, 0.01)));
    if (!o.kid) {
      const tag = face(0.24, 0.062, 0, (c, w, h) => { c.fillStyle = '#10261d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9b45a'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#fff'; c.font = `600 ${h * 0.56}px Prompt,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ครูธนพล', w / 2, h * 0.54); });
      const rib = face(0.22, 0.085, 0, (c, w, h) => { [['#f6f0e0', '#f2c230', '#fff', '#5b3a9b', '#c9a4e0', '#5b3a9b'], ['#7b4fb8', '#fff', '#7b4fb8', '#3f7fd6', '#fff', '#3f7fd6']].forEach((r, y) => r.forEach((k, x) => { c.fillStyle = k; c.fillRect(x * w / 6, y * h / 2 + 2, w / 6 + 1, h / 2 - 4); })); });
      [[tag, -0.17], [rib, 0.17]].forEach(([f, x]) => { f.position.set(x, 0.565, tz(x) + 0.016); f.rotation.y = x * 2; up.add(f); });
      [-1, 1].forEach((s) => {
        const pk = mesh(rbox(0.19, 0.2, 0.03, 0.012), cloth, s * 0.18, 0.38, tz(0.18) + 0.002), fl = mesh(rbox(0.2, 0.065, 0.035, 0.012), cloth, s * 0.18, 0.47, tz(0.18) + 0.008); pk.rotation.y = fl.rotation.y = s * 0.42; up.add(pk, fl, ball(G, s * 0.18, 0.455, tz(0.18) + 0.03, 0.013));
        const ep = group(mesh(rbox(0.25, 0.035, 0.17, 0.015), G), ...[-0.06, 0.02].map((x) => mesh(rbox(0.03, 0.042, 0.172, 0.01), M('#fff6d8'), x * s, 0.002, 0))); ep.position.set(s * 0.32, 0.785, 0); ep.rotation.z = -s * 0.5; up.add(ep);
        up.add(ball(G, s * 0.15, 0.7, 0.288, 0.022, 0.026, 0.012));
      });
      const belt = mesh(new T.CylinderGeometry(0.363, 0.352, 0.085, 64, 1, true), M('#b7a05c', { roughness: 0.7, side: T.DoubleSide }), 0, 0.035, 0); belt.scale.z = 0.82; up.add(belt, mesh(rbox(0.13, 0.095, 0.03, 0.015), G, 0, 0.035, 0.3));
    } else if (o.girl) up.add(ball(M('#1d2f63'), 0, 0.69, 0.3, 0.035), ...[-1, 1].map((s) => { const b = ball(M('#1d2f63'), s * 0.07, 0.68, 0.29, 0.06, 0.036, 0.02); b.rotation.z = s * 0.3; return b; }));
    const low = group(); low.add(ball(pants, 0, -0.06, 0, 0.35, 0.16, 0.28));
    if (o.girl) { const sk = mesh(lathe([[0.001, -0.36], [0.44, -0.44], [0.47, -0.42], [0.37, -0.12], [0.33, 0.02]]), pants); sk.scale.z = 0.85; low.add(sk); }
    [-1, 1].forEach((s) => {
      const x = s * 0.165;
      if (p.sit) low.add(mesh(rod([x, -0.06, 0.05], [x * 1.25, -0.03, 0.5], 0.145), pants), ball(pants, x * 1.25, -0.03, 0.5, 0.145), mesh(rod([x * 1.25, -0.03, 0.5], [x * 1.3, -0.46, 0.56], 0.13), pants), mesh(rbox(0.22, 0.15, 0.36, 0.07), shoe, x * 1.3, -0.52, 0.64));
      else { const mid = o.kid ? -0.34 : -0.68; if (!o.girl) low.add(mesh(rod([x, -0.05, 0], [x, mid, 0], o.kid ? 0.17 : 0.152), pants)); if (o.kid) low.add(mesh(rod([x, -0.3, 0], [x, -0.6, 0], 0.085), skin), mesh(rod([x, -0.55, 0], [x, -0.7, 0], 0.1), M('#ffffff'))); low.add(mesh(rbox(0.24, 0.16, 0.38, 0.07), shoe, x, -0.73, 0.07)); }
    });
    const hd = head(o); hd.position.y = 1.37; up.add(hd);
    const arms = {};
    [['a', -1], ['b', 1]].forEach(([n, s]) => {
      const [e, h] = p[n] || [[s * 0.13, -0.33, 0], [-s * 0.02, -0.3, 0.1]], sh = group(), fo = group(); sh.position.set(s * 0.335, 0.68, 0); fo.position.set(...e);
      const v = new T.Vector3(...h), cut = (k) => v.clone().multiplyScalar(k).toArray(), sleeve = o.kid ? 0.12 : 0.115;
      sh.add(ball(cloth, 0, 0, 0, 0.135), mesh(rod([0, 0, 0], e, sleeve), cloth), fo);
      if (o.kid) fo.add(ball(skin, 0, 0, 0, 0.085), mesh(rod([0, 0, 0], h, 0.075), skin)); else fo.add(ball(cloth, 0, 0, 0, sleeve), mesh(rod([0, 0, 0], cut(0.78), 0.105), cloth), mesh(rod(cut(0.7), cut(0.86), 0.118), cloth));
      const hand = group(ball(skin, 0, 0, 0, 0.105, 0.115, 0.09), ball(skin, -s * 0.075, 0.05, 0.04, 0.036, 0.055, 0.036)); hand.position.copy(v); fo.add(hand); up.add(sh); arms[n] = { sh, fo, hand };
    });
    const g = group(up, low); return Object.assign(g, { up, hd, arms, low });
  }

  const ME = { skin: '#ffd6b4', shirt: '#cbbd98', pants: '#b9ab87' }, BOY = { skin: '#f6c69e', shirt: '#ffffff', pants: '#1c2740', kid: true }, GIRL = { skin: '#ffdabb', shirt: '#ffffff', pants: '#1d2f63', kid: true, girl: true };
  const UP = (s) => [[s * 0.33, 0.06, 0.06], [s * 0.07, 0.36, 0.08]], HIP = (s) => [[s * 0.29, -0.24, -0.06], [-s * 0.2, -0.15, 0.2]], HOLD = (s) => [[s * 0.1, -0.3, 0.14], [-s * 0.22, 0.06, 0.27]];
  // ชีวิตชีวา: หายใจ กะพริบตา หันหัวตามเมาส์ และขยับแขนตามท่า
  const live = (who, more) => (s, h, x, y) => {
    who.forEach((w, i) => { const t = s + i * 1.7, b = t % 3.7; w.hd.userData.eyes.forEach((e) => { e.scale.y = b < 0.13 ? 0.12 : 1; }); w.up.scale.y = 1 + Math.sin(t * 2) * 0.007; w.hd.rotation.set(y * 0.12 + Math.sin(t * 0.8) * 0.03, x * 0.32 + Math.sin(t * 0.6) * 0.1, Math.sin(t * 0.9) * 0.045 + h * 0.08); });
    more?.(s, h);
  };
  const done = (g, act) => { g.userData.act = act; return g; };
  const wave = (w, n, s, h, k = 1) => { const d = n === 'a' ? 1 : -1; w.arms[n].fo.rotation.z = d * (Math.sin(s * (3.4 + h * 0.01)) * 0.3 * k - 0.05); };
  const prop = (hand, o, x, y, z, rz = 0) => { o.position.set(x, y, z); o.rotation.z = rz; hand.add(o); return o; };

  return {
    t_hi: () => { const m = person(ME, { a: UP(-1), b: HIP(1) }); return done(group(m), live([m], (s, h) => wave(m, 'a', s, h))); },
    t_teach: () => {
      const m = person(ME, { a: [[-0.3, -0.06, 0.16], [-0.2, 0.2, 0.1]], b: HOLD(1) }), stick = mesh(rod([0, 0, 0], [-0.42, 0.3, -0.1], 0.02), gloss('#8a4a22')); m.arms.a.hand.add(stick);
      const bk = group(mesh(rbox(0.36, 0.46, 0.1, 0.02), gloss('#1a4fc4')), mesh(rbox(0.32, 0.43, 0.075, 0.01), M('#fff8e6'), 0.03, 0, 0)); prop(m.arms.b.hand, bk, -0.02, 0.12, 0.1, 0.12);
      const board = group(mesh(rbox(1.75, 1.2, 0.09, 0.03), gloss('#9a5a2b')), face(1.6, 1.05, 0.05, (c, w, h) => { c.fillStyle = '#1f6b4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fdfbe9'; c.font = `700 ${h * 0.19}px Prompt,sans-serif`; c.textAlign = 'center'; c.fillText('ประวัติศาสตร์', w * 0.42, h * 0.3, w * 0.76); c.strokeStyle = '#ffe07a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.1, h * 0.58); c.lineTo(w * 0.66, h * 0.58); c.stroke(); [0.14, 0.32, 0.5, 0.64].forEach((x, i) => { c.fillStyle = ['#ff9c8a', '#8fd0ff', '#ffe07a', '#b8f0a0'][i]; c.beginPath(); c.arc(w * x, h * 0.58, 15, 0, 7); c.fill(); }); }));
      board.position.set(-1.3, 0.86, -0.4); board.rotation.y = 0.16;
      const legs = [-1, 1].map((s) => mesh(rod([-1.3 + s * 0.6, 0.3, -0.42], [-1.3 + s * 0.72, -0.8, -0.34], 0.04), gloss('#9a5a2b')));
      return done(group(m, board, ...legs), live([m], (s) => { m.arms.a.sh.rotation.z = Math.sin(s * 1.3) * 0.12; }));
    },
    t_care: () => { const m = person(ME, { a: HOLD(-1), b: HOLD(1) }), h = unit(bits.heart(), 0.62); h.position.set(0, 0.62, 0.62); return done(group(m, h), live([m], (s, k) => { h.scale.setScalar(1 + Math.sin(s * 3) * 0.05 + k * 0.12); })); },
    t_grad: () => {
      const m = person(ME, { a: UP(-1), b: HIP(1) }), c = M('#3a1787', { roughness: 0.75 }), au = M('#f0b63a', { metalness: 0.4, roughness: 0.4 }), bd = mesh(rbox(1.12, 0.05, 1.12, 0.02), c, 0, 0.27, 0); bd.rotation.y = Math.PI / 4;
      const cap = group(bd, mesh(new T.CylinderGeometry(0.46, 0.55, 0.26, 48), c, 0, 0.12, 0), ball(au, 0, 0.31, 0, 0.045), mesh(tube([[0, 0.31, 0], [0.3, 0.31, 0.2], [0.58, 0.28, 0.3], [0.6, 0.02, 0.31]], 0.016), au), mesh(new T.CylinderGeometry(0.03, 0.055, 0.17, 20), au, 0.6, -0.06, 0.31)); cap.position.set(0, 0.46, -0.03); cap.rotation.x = -0.06; m.hd.add(cap);
      const roll = group(mesh(new T.CylinderGeometry(0.075, 0.075, 0.62, 32), M('#fff6e2')), mesh(new T.CylinderGeometry(0.083, 0.083, 0.08, 32), gloss('#e0342b'))); prop(m.arms.a.hand, roll, 0, 0.04, 0.07, 1.1);
      return done(group(m), live([m], (s, h) => { m.arms.a.sh.rotation.z = Math.sin(s * 2.2) * 0.08 - h * 0.1; }));
    },
    t_goal: () => { const m = person(ME, { a: UP(-1), b: HIP(1) }), f = unit(bits.flag(), 1.15), t = unit(make.target(), 1.25, -0.3); f.rotation.y = Math.PI; prop(m.arms.a.hand, f, -0.3, 0.3, 0.06); t.position.set(1.08, -0.2, -0.25); return done(group(m, t), live([m], (s) => { m.arms.a.sh.rotation.z = Math.sin(s * 1.6) * 0.07; })); },
    t_win: () => { const m = person(ME, { a: UP(-1), b: UP(1) }), t = unit(make.trophy(), 0.78, 0); prop(m.arms.a.hand, t, -0.14, 0.42, 0.06); return done(group(m), live([m], (s, h) => { m.position.y = Math.abs(Math.sin(s * 2.4)) * 0.05; m.arms.b.fo.rotation.z = Math.sin(s * 4.8) * 0.12; m.arms.a.sh.rotation.z = Math.sin(s * 2.4) * 0.05; })); },
    t_mega: () => {
      const m = person(ME, { a: HIP(-1), b: [[0.3, -0.06, 0.2], [0.02, 0.24, 0.2]] }), horn = group(mesh(lathe([[0.07, 0], [0.09, 0.02], [0.13, 0.2], [0.3, 0.52], [0.33, 0.54], [0.3, 0.55], [0.001, 0.4]]), gloss('#ff5a3c')), mesh(new T.CylinderGeometry(0.1, 0.1, 0.16, 32), white(), 0, -0.05, 0)); horn.rotation.set(0.75, 0, -0.95); horn.position.set(0.0, 0.13, 0.03); m.arms.b.hand.add(horn);
      const waves = [0.2, 0.33].map((r) => { const w = mesh(new T.TorusGeometry(r, 0.025, 10, 40, 1.5).rotateZ(-0.75), M('#ffd84d', { emissive: '#ffb300', emissiveIntensity: 0.4 })); w.position.set(1.28, 1.42, 0.55); w.rotation.set(0, -0.3, 0.35); return w; });
      return done(group(m, ...waves), live([m], (s) => { waves.forEach((w, i) => { const k = (Math.sin(s * 4 - i * 1.2) + 1) / 2; w.scale.setScalar(0.85 + k * 0.25); }); m.arms.b.sh.rotation.z = Math.sin(s * 2) * 0.03; }));
    },
    t_clock: () => { const m = person(ME, { a: UP(-1), b: HOLD(1) }), c = unit(bits.clock(), 0.85); prop(m.arms.a.hand, c, -0.05, 0.38, 0.1); return done(group(m), live([m], (s) => { c.rotation.z = Math.sin(s * 5) * 0.05; m.arms.b.fo.rotation.z = Math.sin(s * 1.5) * 0.08; })); },
    t_read: () => {
      const m = person(ME, { sit: 1, a: HOLD(-1), b: HOLD(1) }), bk = unit(openBook(), 0.86); bk.position.set(0, 0.5, 0.62); bk.rotation.x = 0.75; m.up.add(bk);
      const pile = group(...[['#17355f', 1.15], ['#e0452f', 1.05], ['#ffc23a', 0.98]].map(([c, w], i) => { const b = group(mesh(rbox(w, 0.17, 0.78, 0.035), gloss(c)), mesh(rbox(w - 0.05, 0.115, 0.8, 0.01), M('#fff6e0'), 0.04, 0, 0)); b.position.set(0, -0.72 + i * 0.175, 0); b.rotation.y = [0.08, -0.12, 0.05][i]; return b; }));
      return done(group(m, pile), live([m], (s) => { m.hd.rotation.x += 0.16; bk.rotation.x = 0.75 + Math.sin(s * 1.4) * 0.03; }));
    },
    t_class: () => {
      const m = person(ME, { a: UP(-1), b: HIP(1) }), b = person(BOY, { b: UP(1) }), g = person(GIRL, { a: UP(-1) }); [[g, -1.18], [b, 1.18]].forEach(([k, x]) => { k.scale.setScalar(0.8); k.position.set(x, -0.165, 0.25); k.rotation.y = -x * 0.14; });
      return done(group(m, b, g), live([m, b, g], (s, h) => { wave(m, 'a', s, h); wave(b, 'b', s + 1, h, 0.9); wave(g, 'a', s + 2, h, 0.9); }));
    },
  };
  function white() { return gloss('#fffdf6'); }
};
