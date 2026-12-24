/* โมเดล 3D ทั้งหมดสร้างจากโค้ด ไม่มีไฟล์โมเดลภายนอก */
window.PA_STAGE = async (host, themes) => {
  const names = themes.map((t) => t.obj);
  const [T, { RoomEnvironment }] = await Promise.all([import('three'), import('three/addons/environments/RoomEnvironment.js')]);
  await Promise.race([document.fonts.load('600 60px Prompt', 'สังคม'), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: false });
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 0.92;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 0.1, 60);
  scene.environment = new T.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.55;
  const sun = new T.DirectionalLight('#fff4e2', 2.6);
  sun.position.set(-3.5, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
  scene.add(sun);
  const rim = new T.DirectionalLight('#ffffff', 2.4); rim.position.set(4, 3, -5); scene.add(rim);   // แสงขอบจากด้านหลัง
  const glow = new T.PointLight('#ffffff', 14, 9); glow.position.set(2.6, -0.4, 3); scene.add(glow);

  /* ---------- ตัวช่วย ---------- */
  const M = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: 0.5, ...o });
  const gloss = (c, o) => M(c, { roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2, ...o });
  const gold = () => M('#ffc23a', { metalness: 1, roughness: 0.24, envMap: scene.environment, envMapIntensity: 1.35, emissive: '#7a4300', emissiveIntensity: 0.28 });
  const steel = () => M('#e6ecf0', { metalness: 0.85, roughness: 0.28, envMap: scene.environment, envMapIntensity: 1.2 });
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
  const group = (...c) => { const g = new T.Group(); g.add(...c); return g; };
  const cyl = (a, b, h, s = 64) => new T.CylinderGeometry(a, b, h, s);
  const lathe = (pts) => new T.LatheGeometry(new T.SplineCurve(pts.map(([x, y]) => new T.Vector2(x, y))).getPoints(90), 96);
  const lathe2 = (pts) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)).reverse(), 128);
  const tube = (pts, r, seg = 90, tension = 0.5) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), false, 'catmullrom', tension), seg, r, 16);
  const rod = (a, b, r) => {                                     // ท่อนตรง
    const p = new T.Vector3(...a), q = new T.Vector3(...b), g = cyl(r, r, p.distanceTo(q), 24);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), q.clone().sub(p).normalize()));
    return g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2);
  };
  function rbox(w, h, d, r, bend = 0) {                         // กล่องมุมมน ดัดโค้งได้
    const g = new T.BoxGeometry(w, h, d, 40, 12, 24), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      q.set(T.MathUtils.clamp(v.x, -w / 2 + r, w / 2 - r), T.MathUtils.clamp(v.y, -h / 2 + r, h / 2 - r), T.MathUtils.clamp(v.z, -d / 2 + r, d / 2 - r));
      v.sub(q); if (v.lengthSq() > 1e-12) { v.normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r); }
      v.add(q); p.setXYZ(i, v.x, v.y, v.z + bend * v.x * v.x);
    }
    return g;
  }
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  const wood = (a, b) => canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = a; c.fillRect(0, 0, w, h); c.strokeStyle = b;
    for (let i = 0; i < 70; i++) { c.globalAlpha = 0.08 + (i * 37 % 10) / 40; c.lineWidth = 1 + (i * 13 % 4); c.beginPath(); const y = i * 7.5; c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x / 90 + i * 0.4) * 5); c.stroke(); }
  });
  function star(r, d) {
    const s = new T.Shape();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, k = i % 2 ? r * 0.45 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); }
    return new T.ExtrudeGeometry(s, { depth: d, bevelSize: d * 0.4, bevelThickness: d * 0.4, bevelSegments: 4 }).center();
  }

  const picture = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  /* ---------- โมเดล ---------- */
  const make = {
    async teacher() {                                            // รูปถ่ายเรียบ ๆ สีตรงตามรูป ยืนกลางหนังสือ
      const im = await picture('img/teacher-front.webp'), H = 2.98, t = new T.Texture(im);
      t.colorSpace = T.SRGBColorSpace; t.anisotropy = R.capabilities.getMaxAnisotropy(); t.needsUpdate = true;
      const man = mesh(new T.PlaneGeometry(H * im.width / im.height, H), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.02, toneMapped: false }), 0, -1.72 + H / 2, -0.12);
      man.receiveShadow = false;
      // ของหนึ่งชิ้นแทนหนึ่งหัวข้อ กดแล้วไปหัวข้อนั้น
      const ring = [['globe', 0.8], ['books', 0.76], ['desk', 0.82], ['cap', 0.8], ['target', 0.8], ['trophy', 0.8], ['cert', 0.84], ['camera', 0.78]].map(([n, k]) => { const m = make[n](), o = unit(m, k, m.userData.ry ?? -0.3); o.userData.to = n === 'globe' ? 'teacher' : n; o.userData.ready = m.userData.ready; return o; });
      // สลับท่า: รูปทุกท่าอยู่บนผืนขนาดเดียวกัน สะโพกตรงกัน จึงยืนจุดเดิมเสมอ โหลดท่าอื่นทีหลังไม่ให้หน้าแรกช้า
      const poses = [man], HOLD = 5200, SWAP = 620; let at = 0, was = 0, clock = 0;
      if (!calm) setTimeout(async () => {
        for (const n of ['explain', 'look', 'point']) {
          try {
            const p = await picture(`img/teacher-${n}.webp`); await p.decode(); const q = new T.Texture(p), h = H * p.height / im.height;
            q.colorSpace = T.SRGBColorSpace; q.anisotropy = t.anisotropy; q.needsUpdate = true; R.initTexture(q);
            const m = mesh(new T.PlaneGeometry(h * p.width / p.height, h), new T.MeshBasicMaterial({ map: q, transparent: true, alphaTest: 0.02, toneMapped: false }), 0, -1.72 + h / 2, -0.12);
            m.receiveShadow = m.castShadow = m.visible = false; g.add(m); poses.push(m);
          } catch { /* รูปท่านี้โหลดไม่ได้ ใช้ท่าที่เหลือต่อ */ }
          await new Promise((ok) => setTimeout(ok, 250));
        }
      }, 2500);
      const pose = (dt) => {
        if (poses.length < 2) return;
        clock += dt * 1000; if (clock > HOLD) { clock = 0; was = at; at = (at + 1) % poses.length; }
        const p = was === at ? 1 : Math.min(1, clock / SWAP);
        poses.forEach((m, i) => {
          const on = i === at, u = on ? Math.max(0, (p - 0.28) / 0.72) : p / 0.42, e = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
          m.visible = on ? u > 0 : i === was && u < 1; if (!m.visible) return;
          m.castShadow = on; m.material.opacity = on ? Math.min(1, u * 2.6) : 1 - u;
          const k = on ? 0.9 + 0.1 * e : 1 - 0.06 * u; m.scale.set(k, k, 1); m.position.y = -1.72 + m.geometry.parameters.height * k / 2;
        });
      };
      const g = group(man, openBook()); g.userData = { pose, ry: 0, sway: 0, ring, ready: ring[0].userData.ready }; return g;
    },
    globe() {
      const mat = gloss('#ffffff', { roughness: 0.45, clearcoat: 0.6 });
      const draw = (topo) => canvasTex(2048, 1024, (c, w, h) => {
        c.fillStyle = '#1b5fc9'; c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2;
        for (let i = 0; i <= 12; i++) { c.beginPath(); c.moveTo(i * w / 12, 0); c.lineTo(i * w / 12, h); c.moveTo(0, i * h / 12); c.lineTo(w, i * h / 12); c.stroke(); }
        if (!topo) return;
        const { scale: k, translate: t } = topo.transform;
        const arcs = topo.arcs.map((a) => { let x = 0, y = 0; return a.map(([dx, dy]) => { x += dx; y += dy; return [(x * k[0] + t[0] + 180) / 360 * w, (90 - y * k[1] - t[1]) / 180 * h]; }); });
        c.fillStyle = '#f4d58a'; c.strokeStyle = '#b98a35'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath();
        topo.objects.land.geometries.forEach((g) => (g.type === 'Polygon' ? [g.arcs] : g.arcs).forEach((poly) => poly.forEach((ring) => {
          ring.flatMap((i) => (i < 0 ? [...arcs[~i]].reverse() : arcs[i])).forEach(([x, y], n) => c[n ? 'lineTo' : 'moveTo'](x, y)); c.closePath();
        })));
        c.fill('evenodd'); c.stroke();
      });
      mat.map = draw();
      const ready = fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json').then((r) => r.json()).then((j) => { mat.map = draw(j); mat.needsUpdate = true; }).catch(() => {});
      const ball = mesh(new T.SphereGeometry(1.2, 96, 64), mat); ball.rotation.y = -3; ball.userData.spin = true;
      const ring = mesh(new T.TorusGeometry(1.36, 0.045, 20, 120, Math.PI * 1.08), gold()); ring.rotation.z = -Math.PI / 2 - 0.12;
      const pin = (y) => mesh(cyl(0.05, 0.05, 0.22), gold(), 0, y, 0);
      const tilt = group(ball, ring, pin(1.27), pin(-1.27)); tilt.rotation.z = -0.41; tilt.position.y = 0.35;
      const w = gloss('#6b3418');
      const base = mesh(lathe([[0, 0], [0.9, 0], [0.94, 0.06], [0.86, 0.14], [0.5, 0.2], [0.2, 0.32], [0.12, 0.5], [0.1, 0.62]]), w, 0, -1.62, 0);
      const g = group(tilt, base); g.userData.ready = ready; return g;
    },
    books() {
      const page = canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#fbf1da'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(150,115,60,.35)'; for (let y = 2; y < h; y += 5) c.fillRect(0, y, w, 1.4); });
      const book = (w, h, d, col, ink, label, y, ry, x = 0) => {
        const m = gloss(col, { clearcoat: 0.35, roughness: 0.55 }), t = 0.05;
        const lab = mesh(new T.PlaneGeometry(w * 0.9, h * 0.8), new T.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: canvasTex(1024, Math.round(1024 * h * 0.8 / (w * 0.9)), (c, cw, ch) => {
          c.fillStyle = ink; c.fillRect(0, 0, 10, ch); c.fillRect(24, 0, 4, ch); c.fillRect(cw - 10, 0, 10, ch); c.fillRect(cw - 28, 0, 4, ch);
          c.font = `600 ${ch * 0.56}px Prompt, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, cw / 2, ch * 0.54, cw * 0.85);
        }) }), 0, 0, d / 2 + 0.034);
        lab.castShadow = false;
        const g = group(mesh(rbox(w, t, d, 0.022), m, 0, h / 2 - t / 2, 0), mesh(rbox(w, t, d, 0.022), m, 0, -h / 2 + t / 2, 0), mesh(rbox(w, h, 0.07, 0.03), m, 0, 0, d / 2 - 0.005), mesh(new T.BoxGeometry(w - 0.12, h - t * 2, d - 0.12), M('#fff', { map: page, roughness: 0.9 }), 0, 0, 0), lab);
        g.position.set(x, y, 0); g.rotation.y = ry; return g;
      };
      const apple = lathe([[0.001, 0.3], [0.1, 0.36], [0.27, 0.42], [0.42, 0.3], [0.45, 0.08], [0.38, -0.2], [0.24, -0.37], [0.1, -0.38], [0.001, -0.33]]);
      const leaf = new T.SphereGeometry(0.15, 24, 16); leaf.scale(1.25, 0.12, 0.55);
      const lf = mesh(leaf, M('#3d7a1d'), 0.18, 0.55, 0); lf.rotation.z = 0.45;
      const ap = group(mesh(apple, gloss('#8fc43a')), mesh(tube([[0, 0.28, 0], [0.02, 0.45, 0], [0.09, 0.6, 0]], 0.025), M('#4a2c14')), lf); ap.position.set(0.25, 1.17, 0.05);
      return group(book(2.6, 0.52, 1.8, '#17355f', '#ffd27a', 'ประวัติศาสตร์สากล', -1.05, 0.1), book(2.35, 0.44, 1.65, '#f3dcae', '#7a120f', 'ศาสนาสากล', -0.56, -0.2, 0.05), book(2.45, 0.5, 1.7, '#f0a21f', '#4a0b08', 'สังคมศึกษา', -0.08, 0.16, -0.05), book(2.0, 0.36, 1.5, '#1f6f63', '#fdf0cf', 'หน้าที่พลเมือง', 0.36, -0.12, 0.05), (ap.position.y = 0.93, ap));
    },
    desk() {
      const tx = wood('#e6b06a', '#9a5b22'), w = gloss('#ffffff', { map: tx, clearcoat: 0.5 }), s = steel(), r = 0.075, foot = () => M('#1b1b1b', { roughness: 0.8 });
      const legs = (x, z, top, bot) => [mesh(rod([x, bot, z], [x, top, z], r), s), mesh(cyl(0.11, 0.115, 0.14), foot(), x, bot, z)];
      const bar = (a, b) => mesh(rod(a, b, r * 0.85), s);
      const desk = group(mesh(rbox(2.4, 0.16, 1.25, 0.06), w, 0, 0.33, 0), mesh(rbox(1.95, 0.3, 0.9, 0.04), M('#c5d2cf', { metalness: 0.5, roughness: 0.4 }), 0, 0.12, -0.02),
        ...legs(-0.98, 0.45, 0.3, -1.5), ...legs(0.98, 0.45, 0.3, -1.5), ...legs(-0.98, -0.45, 0.3, -1.5), ...legs(0.98, -0.45, 0.3, -1.5),
        bar([-0.98, -1.15, 0.45], [-0.98, -1.15, -0.45]), bar([0.98, -1.15, 0.45], [0.98, -1.15, -0.45]), bar([-0.98, -1.15, -0.45], [0.98, -1.15, -0.45]));
      const nb = mesh(rbox(0.62, 0.07, 0.82, 0.02), gloss('#b7ee4a'), -0.45, 0.445, 0.05); nb.rotation.y = 0.25;
      const nb2 = mesh(rbox(0.6, 0.07, 0.8, 0.02), gloss('#f7f3e6'), -0.42, 0.515, 0.03); nb2.rotation.y = 0.05;
      const pc = pencil(); pc.scale.setScalar(0.62); pc.rotation.set(Math.PI / 2, 0, 0.5); pc.position.set(0.5, 0.45, 0.1);
      desk.add(nb, nb2, pc); desk.position.z = 0.35;
      const back = mesh(rbox(1.3, 0.7, 0.12, 0.05, 0.14), w, 0, 1.1, -1.22); back.rotation.x = -0.12;
      const chair = group(back, mesh(rbox(1.2, 0.09, 1.0, 0.04), w, 0, -0.3, -0.75),
        mesh(tube([[-0.5, 1.25, -1.3], [-0.5, 0.3, -1.2], [-0.5, -0.5, -1.12], [-0.52, -1.5, -1.3]], r), s), mesh(tube([[0.5, 1.25, -1.3], [0.5, 0.3, -1.2], [0.5, -0.5, -1.12], [0.52, -1.5, -1.3]], r), s),
        mesh(cyl(0.11, 0.115, 0.14), foot(), -0.52, -1.5, -1.3), mesh(cyl(0.11, 0.115, 0.14), foot(), 0.52, -1.5, -1.3), ...legs(-0.5, -0.35, -0.3, -1.5), ...legs(0.5, -0.35, -0.3, -1.5));
      const g = group(desk, chair); g.userData.ry = -0.55; return g;
    },
    cap() {
      const c = M('#3a1787', { roughness: 0.75, sheen: 1, sheenColor: new T.Color('#b79bff'), sheenRoughness: 0.5 });
      const board = mesh(rbox(2.3, 0.09, 2.3, 0.035), c, 0, 0.55, 0); board.rotation.y = Math.PI / 4;
      const skull = mesh(lathe([[0.86, -0.42], [0.9, -0.4], [0.88, 0], [0.8, 0.35], [0.7, 0.52]]), c); c.side = T.DoubleSide;
      const band = mesh(new T.TorusGeometry(0.885, 0.035, 16, 100), gold(), 0, -0.4, 0); band.rotation.x = Math.PI / 2;
      const au = M('#f0b63a', { metalness: 0.5, roughness: 0.35 });
      const t = group(mesh(new T.SphereGeometry(0.09, 32, 20), au, 0, 0.63, 0), mesh(tube([[0, 0.63, 0], [0.5, 0.63, 0.55], [0.86, 0.62, 0.86], [0.96, 0.45, 0.95], [0.97, 0, 0.96]], 0.028), au), mesh(new T.SphereGeometry(0.085, 32, 20), au, 0.97, -0.02, 0.96));
      for (let i = 0; i < 26; i++) { const a = i * 2.4, k = 0.012 + 0.07 * Math.sqrt(i / 26); t.add(mesh(tube([[0.97, -0.04, 0.96], [0.97 + Math.cos(a) * k, -0.2, 0.96 + Math.sin(a) * k], [0.97 + Math.cos(a) * k * 1.4, -0.62, 0.96 + Math.sin(a) * k * 1.4]], 0.014, 10), au)); }
      const hat = group(board, skull, band, t); hat.rotation.set(0.32, -0.3, 0.1); hat.position.y = 0.4;
      const pap = M('#fff6e2', { roughness: 0.8, side: T.DoubleSide });
      const roll = group(mesh(cyl(0.25, 0.25, 2.3), pap), mesh(cyl(0.27, 0.27, 0.2), gloss('#e0342b')), ...[-1, 1].map((d) => { const l = mesh(new T.TorusGeometry(0.15, 0.05, 14, 40), gloss('#e0342b'), 0, d * 0.17, 0.3); l.scale.set(0.7, 1.05, 0.8); return l; }), mesh(new T.SphereGeometry(0.09, 24, 16), gloss('#b91f18'), 0, 0, 0.33), mesh(cyl(0.15, 0.15, 2.32), M('#d9bf8a')));
      roll.rotation.set(0, 0.35, Math.PI / 2 - 0.12); roll.position.set(0, -0.72, 0.6);
      return group(hat, roll);
    },
    target() {
      const g = new T.Group(), cols = ['#fff6e8', '#d42a1a', '#fff6e8', '#d42a1a', '#ffd34d'];
      cols.forEach((c, i) => { const d = mesh(cyl(1.35 - i * 0.27, 1.35 - i * 0.27, 0.16, 96), gloss(c, { clearcoat: 0.4 }), 0, 0, i * 0.035); d.rotation.x = Math.PI / 2; g.add(d); });
      const rim = mesh(new T.TorusGeometry(1.36, 0.075, 20, 120), gloss('#5a2109')); g.add(rim);
      const arrow = group(mesh(cyl(0.035, 0.035, 1.9), gloss('#3a1a08'), 0, 0.95, 0));
      for (let i = 0; i < 3; i++) { const s = new T.Shape(); s.moveTo(0.03, 0); s.lineTo(0.24, 0.14); s.lineTo(0.24, 0.52); s.lineTo(0.03, 0.4); const f = mesh(new T.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: false }), gloss('#1a4fc4'), 0, 1.42, 0); f.rotation.y = i * Math.PI * 2 / 3; arrow.add(f); }
      arrow.rotation.set(1.05, 0, -0.55); arrow.position.set(0.02, 0.02, 0.2); g.add(arrow);
      g.position.y = 0.28; g.rotation.x = -0.12;
      const w = gloss('#7a3512'), leg = (a, b) => mesh(rod(a, b, 0.095), w);
      const o = group(g, leg([-0.35, 0.9, -0.2], [-0.95, -1.6, 0.25]), leg([0.35, 0.9, -0.2], [0.95, -1.6, 0.25]), leg([0, 0.9, -0.25], [0, -1.6, -1.0])); o.userData.ry = -0.45; return o;
    },
    trophy() {
      const a = gold(); a.side = T.DoubleSide;
      const cup = mesh(lathe([[0.86, 1.5], [0.9, 1.48], [0.85, 1.38], [0.83, 0.95], [0.72, 0.45], [0.42, 0.08], [0.16, -0.08], [0.1, -0.25], [0.17, -0.36], [0.1, -0.46], [0.14, -0.62], [0.42, -0.74], [0.5, -0.82]]), a);
      const inner = mesh(lathe([[0.85, 1.48], [0.79, 1.36], [0.77, 0.95], [0.66, 0.5], [0.36, 0.18], [0.001, 0.12]]), a);
      const h = (s) => mesh(tube([[s * 0.8, 1.22, 0], [s * 1.18, 1.32, 0], [s * 1.36, 1.0, 0], [s * 1.15, 0.6, 0], [s * 0.85, 0.42, 0], [s * 0.62, 0.36, 0]], 0.065), a);
      const st = mesh(star(0.3, 0.05), gloss('#fff3cf', { metalness: 0.1 }), 0, 0.93, 0.84); st.rotation.x = 0.06;
      const m = gloss('#26201a', { roughness: 0.2 });
      const plate = mesh(new T.PlaneGeometry(0.85, 0.24), new T.MeshStandardMaterial({ metalness: 0.7, roughness: 0.35, map: canvasTex(680, 192, (c, w, h2) => { c.fillStyle = '#e8b64a'; c.fillRect(0, 0, w, h2); c.fillStyle = '#2b1d04'; c.font = '600 104px Prompt, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PA', w / 2, h2 * 0.54); }) }), 0, -1.17, 0.606);
      const g = group(cup, inner, h(1), h(-1), st, mesh(rbox(1.2, 0.5, 1.2, 0.05), m, 0, -1.17, 0), mesh(rbox(1.42, 0.16, 1.42, 0.05), m, 0, -1.47, 0), mesh(rbox(1.05, 0.12, 1.05, 0.04), m, 0, -0.87, 0), plate); g.userData.ry = -0.35; return g;
    },
  };
  function openBook() {                                         // หนังสือเปิดที่คุณครูยืนอยู่กลางเล่ม
    const line = canvasTex(1024, 1024, (c, w, h) => {
      c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(40,60,110,.3)';
      for (let y = 90; y < h - 70; y += 46) for (const x of [70, w / 2 + 60]) c.fillRect(x, y, (w / 2 - 130) * (y % 5 ? 1 : 0.7), 9);
      const g = c.createLinearGradient(w * 0.4, 0, w * 0.6, 0); g.addColorStop(0, 'rgba(120,90,40,0)'); g.addColorStop(0.5, 'rgba(90,60,20,.45)'); g.addColorStop(1, 'rgba(120,90,40,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    });
    const rise = (x) => { const a = Math.abs(x) / 1.4; return 0.05 + 0.2 * Math.sin(Math.min(1, a * 1.02) ** 0.55 * Math.PI) ** 0.9 * (1 - a * 0.35); };
    const g = new T.BoxGeometry(2.8, 0.1, 1.75, 90, 1, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) > 0 ? rise(p.getX(i)) : 0);
    g.computeVertexNormals();
    const edge = M('#f0e2c2', { roughness: 0.9 }), page = M('#ffffff', { map: line, roughness: 0.85 });
    const o = group(mesh(g, [edge, edge, page, edge, edge, edge]), mesh(rbox(2.95, 0.05, 1.88, 0.02), gloss('#1a4fc4'), 0, -0.02, 0));
    o.position.y = -1.6; o.rotation.y = 0.06; return o;
  }
  function pencil() {
    return group(mesh(cyl(0.09, 0.09, 1.1, 6), gloss('#ffb52e')), mesh(cyl(0.02, 0.09, 0.24, 6), M('#f1d3a0'), 0, 0.67, 0), mesh(cyl(0.001, 0.022, 0.06, 12), M('#222'), 0, 0.81, 0), mesh(cyl(0.092, 0.092, 0.12, 24), steel(), 0, -0.6, 0), mesh(cyl(0.085, 0.085, 0.14, 24), M('#f08a8a'), 0, -0.72, 0));
  }
  const plate = (pts, d, m, hole) => { const p = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))); if (hole) p.holes.push(hole); return mesh(new T.ExtrudeGeometry(p, { depth: d, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 }).translate(0, 0, -d / 2), m); };
  const face = (w, h, z, draw) => { const m = mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ roughness: 0.6, transparent: true, map: canvasTex(512, Math.round(512 * h / w), draw) }), 0, 0, z); m.castShadow = false; return m; };
  const disc = (r, h, m, z = 0) => { const o = mesh(cyl(r, r, h, 80), m, 0, 0, z); o.rotation.x = Math.PI / 2; return o; };
  const at = (o, x, y, z = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.z = rz; return o; };
  const white = (o) => gloss('#fffdf6', o);
  const BITS = { books: ['pencil', 'bulb', 'laptop', 'lens', 'clip'], desk: ['clock', 'chat', 'clip', 'chart', 'pencil'], cap: ['medal', 'bulb', 'chat', 'cert', 'star'], target: ['flag', 'gear', 'bulb', 'chart', 'lens'], trophy: ['medal', 'camera', 'cert', 'star', 'clip'], cert: ['medal', 'star', 'cap3', 'bulb', 'pencil'], camera: ['heart', 'flag', 'team', 'star', 'chat'] };
  const bits = {
    pencil: () => { const p = pencil(); p.scale.set(1.5, 1, 1.5); p.rotation.z = -0.6; return group(p); },
    bulb: () => group(mesh(lathe([[0.001, 0.95], [0.4, 0.86], [0.64, 0.5], [0.6, 0.12], [0.4, -0.2], [0.27, -0.46]]), gloss('#ffd84a', { emissive: '#ffb300', emissiveIntensity: 0.35 })), ...[-0.54, -0.68, -0.82].map((y) => mesh(new T.TorusGeometry(0.24, 0.075, 14, 48).rotateX(Math.PI / 2), steel(), 0, y, 0)), mesh(cyl(0.22, 0.22, 0.4), steel(), 0, -0.66, 0), mesh(new T.SphereGeometry(0.14, 24, 16), M('#333'), 0, -0.92, 0)),
    laptop: () => { const lid = group(mesh(rbox(1.9, 1.25, 0.08, 0.035), steel()), face(1.72, 1.06, 0.045, (c, w, h) => { c.fillStyle = '#1b3f8f'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd34d'; c.beginPath(); c.moveTo(w * 0.42, h * 0.3); c.lineTo(w * 0.62, h * 0.5); c.lineTo(w * 0.42, h * 0.7); c.fill(); })); lid.position.set(0, 0.35, -0.4); lid.rotation.x = -0.16; const b = mesh(rbox(2.05, 0.1, 1.2, 0.045), steel(), 0, -0.34, 0.2), k = mesh(rbox(1.7, 0.03, 0.6, 0.012), M('#2a3040'), 0, -0.28, 0.08); const g = group(lid, b, k); g.rotation.x = 0.22; return group(g); },
    lens: () => { const g = group(mesh(new T.TorusGeometry(0.6, 0.1, 20, 90), gold()), disc(0.56, 0.05, M('#bfe6ff', { roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.6 })), mesh(cyl(0.09, 0.09, 0.24), gold(), 0, -0.8, 0), mesh(cyl(0.12, 0.15, 0.75), gloss('#7a2412'), 0, -1.22, 0)); g.rotation.z = 0.7; return group(g); },
    clip: () => group(mesh(rbox(1.35, 1.75, 0.1, 0.045), gloss('#b9742f')), mesh(rbox(1.14, 1.46, 0.04, 0.015), white(), 0, -0.07, 0.07), mesh(rbox(0.62, 0.22, 0.16, 0.06), steel(), 0, 0.82, 0.08), at(face(1.08, 1.36, 0.096, (c, w, h) => { [0.2, 0.47, 0.74].forEach((y) => { c.fillStyle = '#23a35a'; c.beginPath(); c.arc(w * 0.17, h * y, w * 0.095, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 13; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(w * 0.125, h * y); c.lineTo(w * 0.16, h * y + 17); c.lineTo(w * 0.22, h * y - 17); c.stroke(); c.fillStyle = '#8b97a8'; c.fillRect(w * 0.36, h * y - 13, w * 0.52, 26); }); }), 0, -0.07, 0.096)),
    clock: () => { const r = gloss('#e0342b'), g = group(disc(0.82, 0.3, r), disc(0.68, 0.06, white(), 0.15), face(1.3, 1.3, 0.19, (c, w) => { c.translate(w / 2, w / 2); c.strokeStyle = '#22304a'; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { c.lineWidth = i % 3 ? 9 : 18; c.beginPath(); c.moveTo(0, -w * 0.45); c.lineTo(0, -w * 0.38); c.stroke(); c.rotate(Math.PI / 6); } c.lineWidth = 24; c.beginPath(); c.moveTo(-w * 0.17, -w * 0.12); c.lineTo(0, 0); c.stroke(); c.lineWidth = 17; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.17, -w * 0.27); c.stroke(); c.fillStyle = '#e0342b'; c.beginPath(); c.arc(0, 0, 21, 0, 7); c.fill(); })); [-1, 1].forEach((d) => { const b = mesh(new T.SphereGeometry(0.28, 32, 16, 0, 7, 0, Math.PI / 2), gold(), d * 0.5, 0.76, 0); b.rotation.z = -d * 0.6; g.add(b, mesh(rod([d * 0.45, -0.62, 0], [d * 0.66, -0.98, 0], 0.075), r)); }); return g; },
    chat: () => { const b = (w, h, c, x, y, z, d) => group(at(mesh(rbox(w, h, 0.2, 0.1), gloss(c)), x, y, z), at(plate([[0, 0], [0.34, 0], [d < 0 ? 0 : 0.34, -0.32]], 0.12, gloss(c)), x + d * 0.38 - 0.17, y - h / 2 + 0.03, z)); const g = group(b(1.35, 0.85, '#2f7df0', -0.22, 0.32, 0, -1), b(1.15, 0.72, '#ffc93d', 0.35, -0.38, 0.24, 1)); [-0.3, 0, 0.3].forEach((x) => g.add(mesh(new T.SphereGeometry(0.075, 20, 14), white(), 0.35 + x * 0.9, -0.38, 0.35), mesh(new T.SphereGeometry(0.075, 20, 14), white(), -0.22 + x, 0.42, 0.11))); return g; },
    chart: () => group(mesh(rbox(1.75, 0.12, 0.5, 0.05), gloss('#22304a'), 0, -0.78, 0), ...[['#2f7df0', 0.6], ['#23a35a', 0.95], ['#ffb52e', 1.4]].map(([c, h], i) => mesh(rbox(0.4, h, 0.36, 0.06), gloss(c), -0.54 + i * 0.54, -0.72 + h / 2, 0))),
    medal: () => { const g = group(...[-1, 1].map((d) => at(mesh(rbox(0.36, 1.05, 0.06, 0.02), gloss(d < 0 ? '#e0342b' : '#1a4fc4')), d * 0.24, 0.62, -0.06 + d * 0.03, -d * 0.36)), at(disc(0.62, 0.16, gold()), 0, -0.3), at(mesh(new T.TorusGeometry(0.6, 0.07, 16, 80), gold()), 0, -0.3, 0.05), at(mesh(star(0.38, 0.07), white()), 0, -0.3, 0.13)); return g; },
    star: () => group(mesh(star(0.95, 0.26), gloss('#ffc93d', { emissive: '#ff9d00', emissiveIntensity: 0.15 }))),
    cert: () => group(mesh(rbox(1.85, 1.35, 0.08, 0.03), gold()), at(face(1.68, 1.18, 0.05, (c, w, h) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9952c'; c.lineWidth = 7; c.strokeRect(20, 20, w - 40, h - 40); c.fillStyle = '#5a2bb0'; c.fillRect(w * 0.26, h * 0.2, w * 0.48, 30); c.fillStyle = '#9aa3b2'; c.fillRect(w * 0.18, h * 0.42, w * 0.64, 15); c.fillRect(w * 0.26, h * 0.54, w * 0.48, 15); }), 0, 0, 0.05), at(disc(0.21, 0.07, gloss('#e0342b')), 0.5, -0.36, 0.08), at(mesh(star(0.12, 0.03), white()), 0.5, -0.36, 0.135)),
    flag: () => { const g = new T.PlaneGeometry(1.25, 0.8, 30, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 0.62) * 4.2) * 0.09); g.computeVertexNormals(); return group(mesh(rod([-0.5, -1, 0], [-0.5, 1, 0], 0.055), white()), mesh(new T.SphereGeometry(0.1, 24, 16), gold(), -0.5, 1.03, 0), mesh(g, gloss('#e0342b', { side: T.DoubleSide }), 0.13, 0.52, 0), mesh(cyl(0.34, 0.42, 0.14), gloss('#22304a'), -0.5, -1.02, 0)); },
    gear: () => { const n = 9, pts = []; for (let i = 0; i < n; i++) [[-0.32, 0.68], [-0.2, 0.92], [0.2, 0.92], [0.32, 0.68]].forEach(([a, r]) => { const t = (i + a) * Math.PI * 2 / n; pts.push([Math.cos(t) * r, Math.sin(t) * r]); }); return group(plate(pts, 0.24, gloss('#3f7fd6'), new T.Path().absarc(0, 0, 0.3, 0, Math.PI * 2)), mesh(new T.TorusGeometry(0.42, 0.07, 14, 60), gold(), 0, 0, 0.15)); },
    camera: () => group(mesh(rbox(1.8, 1.1, 0.5, 0.12), gloss('#2b3345')), mesh(rbox(1.82, 0.3, 0.51, 0.05), steel(), 0, 0.3, 0), mesh(rbox(0.6, 0.24, 0.36, 0.07), gloss('#2b3345'), 0, 0.62, 0), disc(0.44, 0.34, steel(), 0.32), disc(0.36, 0.06, M('#0f1a33', { roughness: 0.1, clearcoat: 1 }), 0.49), at(disc(0.14, 0.03, M('#5fa8ff', { roughness: 0.1 })), 0.08, 0.08, 0.53), at(disc(0.09, 0.06, gloss('#e0342b')), 0.66, 0.31, 0.27)),
    /* ชุดสำหรับส่วนเนื้อหา */
    heart: () => { const p = new T.Shape(); p.moveTo(0, -0.85); p.bezierCurveTo(-0.55, -0.4, -1, -0.02, -1, 0.38); p.bezierCurveTo(-1, 0.98, -0.25, 1.05, 0, 0.5); p.bezierCurveTo(0.25, 1.05, 1, 0.98, 1, 0.38); p.bezierCurveTo(1, -0.02, 0.55, -0.4, 0, -0.85); return group(mesh(new T.ExtrudeGeometry(p, { depth: 0.22, bevelSize: 0.14, bevelThickness: 0.16, bevelSegments: 10, curveSegments: 28 }).center(), gloss('#ec3b4b'))); },
    shield: () => { const mk = (k) => { const p = new T.Shape(); p.moveTo(0, 1 * k); p.quadraticCurveTo(0.45 * k, 0.8 * k, 0.85 * k, 0.72 * k); p.bezierCurveTo(0.9 * k, -0.2 * k, 0.55 * k, -0.75 * k, 0, -1.05 * k); p.bezierCurveTo(-0.55 * k, -0.75 * k, -0.9 * k, -0.2 * k, -0.85 * k, 0.72 * k); p.quadraticCurveTo(-0.45 * k, 0.8 * k, 0, 1 * k); return new T.ExtrudeGeometry(p, { depth: 0.14, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 6, curveSegments: 24 }).translate(0, 0, -0.07); };
      return group(mesh(mk(1), gold()), mesh(mk(0.82), gloss('#1f6fe0'), 0, 0, 0.09), mesh(tube([[-0.34, 0.02, 0.29], [-0.09, -0.26, 0.29], [0.38, 0.32, 0.29]], 0.085, 60, 0.05), white())); },
    vote: () => { const paper = group(mesh(rbox(0.86, 0.95, 0.05, 0.02), white()), mesh(tube([[-0.2, 0.16, 0.05], [-0.05, 0, 0.05], [0.24, 0.34, 0.05]], 0.055, 50, 0.05), gloss('#23a35a'))); paper.position.set(0, 0.62, 0); paper.rotation.z = -0.1;
      return group(paper, mesh(rbox(1.7, 1.1, 1.1, 0.07), gloss('#2f7df0'), 0, -0.45, 0), mesh(rbox(1.84, 0.16, 1.24, 0.06), gloss('#1b4fae'), 0, 0.12, 0), at(mesh(star(0.3, 0.06), gloss('#ffd34d')), 0, -0.47, 0.58)); },
    house: () => group(mesh(rbox(1.4, 1.05, 1.1, 0.04), gloss('#fff3d8'), 0, -0.45, 0), plate([[-1, 0], [1, 0], [0, 0.85]], 1.3, gloss('#e0452f')).translateY(0.1), mesh(rbox(0.4, 0.66, 0.08, 0.03), gloss('#8a4a22'), -0.28, -0.64, 0.56), mesh(rbox(0.4, 0.38, 0.08, 0.03), gloss('#8fd0ff'), 0.36, -0.42, 0.56), mesh(rbox(0.24, 0.5, 0.24, 0.03), gloss('#b5532f'), 0.55, 0.62, -0.2)),
    school: () => { const wall = gloss('#fff0cf'), w = gloss('#4fa3e8'), g = group(mesh(rbox(2.3, 0.95, 0.8, 0.04), wall, 0, -0.45, 0), mesh(rbox(0.8, 1.25, 1, 0.04), wall, 0, -0.3, 0.05), mesh(rbox(2.44, 0.14, 0.94, 0.04), gloss('#d9482f'), 0, 0.06, 0), plate([[-0.58, 0], [0.58, 0], [0, 0.46]], 1.1, gloss('#d9482f')).translateY(0.34).translateZ(0.05), mesh(rbox(0.32, 0.5, 0.08, 0.03), gloss('#7a4320'), 0, -0.68, 0.55), disc(0.13, 0.06, gold(), 0.56), mesh(rod([0, 0.75, 0], [0, 1.4, 0], 0.03), steel()), mesh(rbox(0.46, 0.28, 0.03, 0.012), gloss('#e0342b'), 0.24, 1.22, 0));
      [-0.9, -0.6, 0.6, 0.9].forEach((x) => [-0.22, -0.66].forEach((y) => g.add(mesh(rbox(0.19, 0.25, 0.06, 0.02), w, x, y, 0.4)))); return g; },
    team: () => { const man = (x, z, k, c) => { const g = group(mesh(new T.SphereGeometry(0.34, 40, 28), gloss('#ffd9b0'), 0, 0.72, 0), mesh(lathe([[0.001, 0.36], [0.3, 0.3], [0.5, 0.02], [0.54, -0.5], [0.5, -0.6], [0.001, -0.62]]), gloss(c))); g.position.set(x, -0.62 * (1 - k), z); g.scale.setScalar(k); return g; }; return group(man(-0.72, -0.35, 0.86, '#2f7df0'), man(0.72, -0.35, 0.86, '#23a35a'), man(0, 0.2, 1, '#ffb52e')); },
    calendar: () => group(mesh(rbox(1.7, 1.6, 0.2, 0.06), white()), mesh(rbox(1.72, 0.44, 0.22, 0.06), gloss('#e0342b'), 0, 0.6, 0), ...[-0.45, 0.45].map((x) => mesh(new T.TorusGeometry(0.13, 0.04, 12, 36).rotateY(Math.PI / 2), steel(), x, 0.86, 0)), at(face(1.5, 1, 0.105, (c, w, h) => { for (let i = 0; i < 15; i++) { c.fillStyle = i === 7 ? '#ffb52e' : '#c9d3e4'; c.beginPath(); c.roundRect(w * (0.04 + i % 5 * 0.194), h * (0.06 + Math.floor(i / 5) * 0.31), w * 0.145, h * 0.24, 12); c.fill(); } }), 0, -0.22, 0.105)),
    plant: () => { const leaf = (a, t, l, c) => { const g = new T.SphereGeometry(0.5, 28, 18); g.scale(0.42, 1, 0.12); g.translate(0, 0.5, 0); const m = mesh(g, gloss(c)); m.scale.setScalar(l); m.rotation.set(0, a, t, 'YXZ'); return m; };
      return group(mesh(lathe([[0.001, -1], [0.42, -1], [0.46, -0.95], [0.6, -0.35], [0.66, -0.33], [0.66, -0.2], [0.58, -0.2], [0.001, -0.26]]), gloss('#e2703a')), ...[[0, 0.12, 1.25, '#3fae55'], [0.4, 0.75, 1.05, '#2f9147'], [2.7, 0.7, 1.05, '#4cc065'], [1.6, 0.55, 0.95, '#2f9147'], [4.6, 0.5, 0.95, '#3fae55'], [3.6, 1.05, 0.8, '#4cc065'], [5.8, 1.05, 0.8, '#3fae55']].map(([a, t, l, c]) => { const m = leaf(a, t, l, c); m.position.y = -0.3; return m; })); },
  };

  const shadowTex = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(0.45, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  bits.cap3 = () => bits.calendar();
  // โมเดลหลักของหน้าเกียรติบัตรและภาพกิจกรรม ขยายจากชิ้นเล็กให้ยืนบนแท่น
  const tall = (o, k, y, ry) => { o.scale.setScalar(k); o.position.y = y; const g = group(o); g.userData.ry = ry; return g; };
  make.cert = () => { const c = bits.cert(), m = bits.medal(); m.scale.setScalar(0.42); m.position.set(-0.78, -0.42, 0.3); return tall(group(c, m), 1.75, -0.28, -0.32); };
  make.camera = () => tall(bits.camera(), 1.62, -0.55, -0.42);
  const objs = {};
  /* วงโคจรเอียงรอบตัว: ช่วงหน้าผ่านต่ำกว่ารูป (หน้าแท่น) ช่วงหลังอ้อมเหนือศีรษะ จึงวนรอบจริงแต่ไม่บังรูป */
  const phone = matchMedia('(max-width:900px),(max-height:500px)'), small = () => phone.matches;
  const path = (a) => { const z = Math.sin(a); return [Math.cos(a) * (small() ? 1.66 : 1.84), 0.3 - z * 1.55, z * 1.9]; };
  // หน้าหัวข้อ: ของชิ้นเล็กลอยอยู่ประจำที่สองข้าง ไม่บังโมเดลหลักและไม่หลบไปข้างหลัง
  const slots = [[-1.95, 1.5], [2.0, 1.42], [-2.4, 0.42], [2.42, 0.36], [-2.0, -0.62]], slotsS = [[-1.62, 1.72], [1.62, 1.68], [-1.86, 0.62], [1.86, 0.52], [-1.72, -0.5]];
  /* ท่าเข้าฉากของแต่ละหน้า: [โมเดลหลัก, ของชิ้นเล็ก] */
  const ENTER = { books: ['drop', 'rain'], desk: ['flip', 'rise'], cap: ['toss', 'swirl'], target: ['wheel', 'burst'], trophy: ['grow', 'rain'], cert: ['swing', 'slide'], camera: ['snap', 'burst'] };
  const c01 = (v) => Math.max(0, Math.min(1, v)), out3 = (t) => 1 - (1 - t) ** 3, back = (t) => 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2;
  const bounce = (t) => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + 0.75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + 0.9375 : n * (t -= 2.625 / d) * t + 0.984375; };
  // ms = เวลาตั้งแต่เริ่มเข้าฉาก ของชิ้นเล็กทยอยเข้าทีละชิ้น แล้วผลัดกันกระโดดหมุนระหว่างที่ดูอยู่
  function orbit(o, s, now, e, ms = 1e9) {
    const list = o.ring.length ? o.ring : o.planes, big = !o.ring.length, L = list.length;
    list.forEach((b, i) => {
      const u = b.userData, k = Math.min(1, (now - (u.pop ?? -1e9)) / 450), q = c01((ms - i * (big ? 120 : 70)) / 850), f = back(q);
      let [x, y, z] = big ? [...(small() ? slotsS : slots)[i], 0] : path(o.ph + i / L * Math.PI * 2 - (1 - e) * 1.8);
      if (big) {
        const way = o.enter?.[1], g = 1 - f;
        if (way === 'rain') y += g * 4;
        else if (way === 'rise') y -= g * 4;
        else if (way === 'slide') x *= 1 + g * 1.5;
        else if (way === 'burst') { x *= f; y = -0.2 + (y + 0.2) * f; z = g * 0.9; }
        else { const a = g * 2.6, w = 1 + (1 - q) * 0.8, X = x; x = (X * Math.cos(a) - y * Math.sin(a)) * w; y = (X * Math.sin(a) + y * Math.cos(a)) * w; }
      } else { const far = 1 + (1 - e) * 0.7; x *= far; y = 0.3 + (y - 0.3) * far; }
      const beat = s / 1.5, hop = ms > 3000 && Math.floor(beat) % L === i ? c01((beat % 1) / 0.6) : 0;
      b.position.set(x, y + Math.sin(s * 0.9 + i * 2) * (big ? 0.07 : 0.035) + Math.sin(hop * Math.PI) * (big ? 0.2 : 0.09), z);
      u.hov = (u.hov || 0) + ((b === hot ? 1 : 0) - (u.hov || 0)) * 0.15;
      b.scale.setScalar(Math.max(0.001, (big ? Math.min(1, q * 3) : Math.max(0, f)) * (1 + u.hov * 0.22 - Math.sin(k * Math.PI) * 0.12)));
      b.rotation.set(0.06, Math.sin(s * 0.55 + i * 1.7) * 0.32 + (big ? (1 - out3(q)) * Math.PI * 2 : 0) + hop * hop * (3 - 2 * hop) * Math.PI * 2, big ? (1 - f) * (i % 2 ? 0.7 : -0.7) : 0);
    });
  }
  // โมเดลหลักมีท่าเข้าของตัวเอง จบแล้วกลับมายืนบนแท่นพอดี
  function pose(o, m, way) {
    const t = o.turn, a = out3(m), b = back(m), arc = Math.sin(m * Math.PI), wob = (1 - m) ** 1.5; let sc = 1, sq = 0;
    t.rotation.x = 0;
    if (way === 'drop') { t.position.y += 3.4 * (1 - bounce(m)); sq = Math.exp(-(((m - 0.4) / 0.07) ** 2)) * 0.12; }
    else if (way === 'flip') { t.rotation.z = (1 - a) * dir * -Math.PI * 2; t.position.y += arc * 1.1; }
    else if (way === 'toss') { t.rotation.x = (1 - a) * -Math.PI * 2; t.position.y += arc * 0.95; }
    else if (way === 'wheel') { t.rotation.z = (1 - a) * dir * -Math.PI * 3; sc = Math.max(0.05, b); }
    else if (way === 'grow') { t.rotation.y += (1 - a) * Math.PI * 3; sc = Math.max(0.05, b); t.position.y -= (1 - sc) * 1.4; }
    else if (way === 'swing') { t.rotation.y += (1 - a) * Math.PI * 1.5; t.rotation.z = Math.sin(m * 12) * wob * 0.35; }
    else if (way === 'snap') { sc = Math.max(0.05, b); t.position.y += arc * 0.5; t.rotation.z = Math.sin(m * 15) * wob * 0.3; sq = Math.exp(-(((m - 0.8) / 0.05) ** 2)) * 0.07; }
    t.position.y -= sq * 1.4; t.scale.set(sc * (1 + sq), sc * (1 - sq), sc * (1 + sq));
  }
  // จัดของให้กึ่งกลางและใหญ่เท่ากันทุกชิ้น ไม่ว่าโมเดลเดิมจะขนาดเท่าไร
  function unit(o, size, ry = 0) {
    o.rotation.y = ry; const b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), d = b.getSize(new T.Vector3()), k = size / Math.max(d.x, d.y);
    o.position.sub(c); const g = group(o); g.scale.setScalar(k); return group(g);
  }

  let hot = null;
  for (const n of new Set(names)) {
    await new Promise((r) => setTimeout(r));                      // เว้นจังหวะให้หน้าเว็บไม่ค้าง
    const body = await Promise.resolve(make[n]()).catch(() => make.globe()), ry = body.userData.ry ?? -0.3;
    const sh = new T.Mesh(new T.PlaneGeometry(4.2, 2.4), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = -1.66;
    const th = themes.find((t) => t.obj === n), pm = gloss(th.bg2, { roughness: 0.3 });
    const podium = group(mesh(lathe2([[0, 0], [1.9, 0], [1.96, -0.03], [1.98, -0.09], [1.98, -0.3], [1.95, -0.36], [0, -0.36]]), pm), mesh(new T.TorusGeometry(1.985, 0.022, 12, 160).rotateX(Math.PI / 2), M(th.acc, { emissive: th.acc, emissiveIntensity: 0.5 }), 0, -0.2, 0));
    podium.position.y = -1.665; podium.scale.set(0.88, 0.9, 0.88); sh.position.y = -1.99; sh.scale.set(1.2, 1.2, 1);
    const turn = group(body), fl = n === 'teacher' ? [] : BITS[n].map((k) => { const b = unit(bits[k](), 0.66); b.traverse((o) => { o.castShadow = false; }); return b; });
    const root = group(turn, podium, sh, ...fl); root.visible = false; scene.add(root);
    const ring = body.userData.ring || []; if (ring.length) { root.add(...ring); fl.splice(0).forEach((f) => root.remove(f)); }
    objs[n] = { enter: ENTER[n], podium, sh, acc: th.acc, root, turn, fl: [...fl, ...ring], planes: fl, ring, ph: 0.4, sway: body.userData.sway ?? 1, ry, body };
    orbit(objs[n], 0, 0, 1);
  }
  await Promise.race([Promise.all(Object.values(objs).map((o) => o.body.userData.ready)), new Promise((r) => setTimeout(r, 3000))]);

  /* ---------- ภาพย่อ ---------- */
  let px = 0, py = 0, mx = 0, my = 0, Z = 10;
  if (!calm && matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const aim = (z) => { cam.position.set(px * 0.5, 1.15 - py * 0.3, z); cam.lookAt(0, -0.12, 0); };
  const thumbs = {}, icons = {};

  R.setPixelRatio(1); R.setSize(480, 480, false); cam.aspect = 1; cam.updateProjectionMatrix(); aim(9.9);
  for (const [n, o] of Object.entries(objs)) { o.root.visible = true; o.fl.forEach((f) => { f.visible = false; }); o.turn.rotation.y = o.ry; R.render(scene, cam); thumbs[n] = R.domElement.toDataURL(); o.podium.visible = o.sh.visible = false; if (o.ring.length) { cam.position.set(0, 0.88, 2.5); cam.lookAt(0, 0.88, 0); } else { const b = new T.Box3().setFromObject(o.turn), c = b.getCenter(new T.Vector3()), d = b.getSize(new T.Vector3()), z = Math.hypot(d.x, d.y) / 2 * 0.98 / Math.tan(14 * Math.PI / 180) + d.z * 0.3; cam.position.set(c.x, c.y + z * 0.1, z); cam.lookAt(c); } R.render(scene, cam); icons[n] = R.domElement.toDataURL(); aim(9.9); o.podium.visible = o.sh.visible = true; o.root.visible = false; o.fl.forEach((f) => { f.visible = true; }); }

  host.append(R.domElement);
  let half = 4, narrow = false, W = 0, H = 0;
  const fit = () => {
    W = host.clientWidth; H = host.clientHeight; if (!W || !H) return;
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(W, H, false);
    cam.aspect = W / H; narrow = phone.matches;
    const tan = Math.tan(14 * Math.PI / 180), space = narrow ? 0.88 : 0.4;           // ช่องว่างกลางจอระหว่างข้อความสองข้าง
    const z = Math.max(narrow ? 9.6 : 10.4, (3.96 / space) / (2 * tan * cam.aspect));
    Z = z; aim(z); half = tan * z * cam.aspect; cam.updateProjectionMatrix();
    cam.setViewOffset(W, H, 0, narrow ? 0 : H * 0.045, W, H); frame(last, true);
  };

  /* ---------- การเคลื่อนไหว ---------- */
  let curN = null, outN = null, t0 = -1e9, dir = 1, dragX = 0, from = 0, last = 0, seen = true;
  const outE = (t) => t * t * t, inE = (t) => { const c = 1.35; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
  let rush = 1, slack = 0;
  function frame(now, once) {
    if (slack > 0 && now - last > 120 && now > t0) { const w = Math.min(slack, now - Math.max(last, t0)); slack -= w; t0 += w; }   // เครื่องสะดุดตอนเปิดหน้า: เลื่อนเวลาออกไป (ไม่เกิน 1.5 วินาที) ท่าเข้าฉากจะได้ไม่ถูกข้าม
    const dt = Math.min(60, Math.max(0, now - last)) / 1000; last = now; const s = now / 1000, k = Math.min(1, (now - t0) / 850), off = half + 2.6;
    if (outN && outN !== curN) {
      const o = objs[outN], p = Math.min(1, k / 0.45);
      if (p >= 1 || calm) { o.root.visible = false; outN = null; } else { o.root.position.x = from - dir * off * outE(p); o.root.scale.setScalar(1 - 0.25 * outE(p)); o.turn.rotation.y = o.ry - dir * outE(p) * 1.6 * o.sway; o.turn.rotation.z = dir * outE(p) * 0.25 * o.sway; }
    }
    if (curN) {
      const o = objs[curN], p = calm ? 1 : Math.max(0, Math.min(1, (k - 0.22) / 0.78)), e = p <= 0 ? 0 : inE(p);
      o.root.scale.setScalar(0.78 + 0.22 * Math.min(1, e)); o.root.position.x = dir * off * (1 - e) + dragX * half * 1.1;
      o.turn.rotation.y = o.ry + (dir * (1 - e) * 2 + dragX * 1.8) * o.sway + (calm ? 0 : Math.sin(s * 0.55) * 0.2 * (o.sway ? 1 : 0));
      o.turn.rotation.z = 0; o.turn.position.y = calm || !o.sway ? 0 : Math.sin(s * 1.1) * 0.035;
      if (!calm) {
        o.body.userData.pose?.(dt);
        const grow = out3(c01((now - t0 - 320) / 950)); if (o.enter) pose(o, c01((now - t0 - 240) / 1250), o.enter[0]);
        rush += ((hot ? 0.12 : 1) - rush) * 0.06; o.ph += dt * 0.26 * rush; orbit(o, s, now, grow, now - t0 - 420);
        o.body.traverse((m) => { if (m.userData.spin) m.rotation.y = -3 + Math.sin(s * 0.3) * 0.45; });
      }
      if (!holding) dragX *= 0.85;
    }
    px += (mx - px) * 0.05; py += (my - py) * 0.05; aim(Z);
    if (once || seen) R.render(scene, cam);
  }
  /* ---------- ของ 3D ในส่วนเนื้อหา ----------
     ตัววาดตัวเดียวนอกจอ วาดทีละชิ้นแล้วคัดลอกลง canvas เล็กของแต่ละจุด จึงเลื่อนไปกับหน้าเว็บพอดี และวาดเฉพาะชิ้นที่อยู่ในจอ */
  const white0 = new T.Color('#fff');
  document.addEventListener('click', (e) => { const p = e.target.closest?.('.pod'), m = p?.querySelector('.main'); if (m?.f3 && !calm) { m.f3.sp = 1; p.classList.remove('hop'); void p.offsetWidth; p.classList.add('hop'); } });
  const F = { live: new Set(), kit: {}, on: false, n: 0 };
  const f3eye = new IntersectionObserver((es) => { es.forEach(({ target: t, isIntersecting: v }) => { F.live[v ? 'add' : 'delete'](t); }); f3run(); }, { rootMargin: '60px' });
  function f3init() {
    F.R = new T.WebGLRenderer({ antialias: true, alpha: true }); F.R.toneMapping = T.NeutralToneMapping; F.R.toneMappingExposure = 0.98; F.R.setPixelRatio(1);
    F.S = new T.Scene(); F.S.environment = new T.PMREMGenerator(F.R).fromScene(new RoomEnvironment(), 0.03).texture; F.S.environmentIntensity = 0.65;
    const a = new T.DirectionalLight('#fff4e2', 2.5), b = new T.DirectionalLight('#ffffff', 1.6); a.position.set(-3, 5, 5); b.position.set(4, 2, -4); F.S.add(a, b);
    F.C = new T.PerspectiveCamera(24, 1, 0.1, 30); F.C.position.set(0, 0.5, 6.1); F.C.lookAt(0, 0, 0); F.x = F.y = 0; F.max = narrow ? 560 : 760;
    const pm = gloss('#fff', { roughness: 0.3 }), pd = group(mesh(lathe2([[0, 0], [1.02, 0], [1.06, -0.02], [1.07, -0.05], [1.07, -0.17], [1.05, -0.2], [0, -0.2]]), pm), mesh(new T.TorusGeometry(1.073, 0.014, 12, 140).rotateX(Math.PI / 2), M('#ffd84a', { emissive: '#ffd84a', emissiveIntensity: 0.6 }), 0, -0.115, 0));
    const sd = new T.Mesh(new T.PlaneGeometry(2, 1.7), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false })); sd.rotation.x = -Math.PI / 2; sd.position.y = 0.006; pd.add(sd);
    pd.traverse((m) => { m.castShadow = m.receiveShadow = false; }); pd.position.y = -0.9; pd.visible = false; F.S.add(pd); F.pod = { pd, pm, sd }; F.R.setSize(F.max, F.max, false);
  }
  function f3model(n) {
    if (F.kit[n]) return F.kit[n];
    const raw = (bits[n] || make[n])(), o = unit(raw, 1.78, raw.userData.ry ?? 0);
    o.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = false; if (m.material.envMap) m.material.envMap = F.S.environment; } });
    o.userData.h = new T.Box3().setFromObject(o).getSize(new T.Vector3()).y;
    F.S.add(o); F.R.compile(F.S, F.C); o.visible = false; return (F.kit[n] = o);
  }
  function f3draw(el, s) {
    const u = el.f3, o = f3model(el.dataset.m), c = u.c, px = c.width, bob = calm ? 0 : Math.sin(s * 1.15 + u.i * 1.9);
    u.h += ((u.host?.matches(':hover') ? 1 : 0) - u.h) * 0.09;
    o.rotation.set(0.1 + F.y * 0.12, (calm ? -0.25 : Math.sin(s * 0.6 + u.i * 1.3) * 0.42) + F.x * 0.22 + u.h * 0.75, bob * 0.035); o.position.y = 0.06 + bob * 0.07; o.scale.setScalar(1 + u.h * 0.1);
    const pod = el.dataset.pod;                                    // ยืนเหนือแท่นสีของตัวชี้วัด กดแล้วหมุนหนึ่งรอบ
    if (pod) {
      const k = 0.86 + u.h * 0.05; u.sp = (u.sp || 0) * 0.94; if (u.sp < 0.004) u.sp = 0;
      o.scale.setScalar(k); o.rotation.y += u.sp * Math.PI * 2; o.position.y = -0.84 + o.userData.h * k / 2 + (calm ? 0.03 : 0.07 + bob * 0.035) + Math.sin(Math.min(1, u.sp) * Math.PI) * 0.12;
      F.pod.pd.visible = true; F.pod.pm.color.set(pod).multiplyScalar(0.72).lerp(white0, 0.03); F.pod.sd.scale.setScalar(1 - bob * 0.04); F.C.position.set(0, 1.2, 6.25); F.C.lookAt(0, -0.14, 0);
    }
    o.visible = true; F.R.setViewport(0, 0, px, px); F.R.clear(); F.R.render(F.S, F.C); o.visible = false;
    if (pod) { F.pod.pd.visible = false; F.C.position.set(0, 0.5, 6.1); F.C.lookAt(0, 0, 0); }
    const g = u.g; g.clearRect(0, 0, px, px);
    if (!el.dataset.pod && !('once' in el.dataset)) { g.save(); g.translate(px / 2, px * 0.93); g.scale(1 - bob * 0.09, 0.13); const k = g.createRadialGradient(0, 0, 0, 0, 0, px * 0.33); k.addColorStop(0, `rgba(0,0,0,${0.3 - bob * 0.05})`); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(-px / 2, -px / 2, px, px); g.restore(); }
    g.drawImage(F.R.domElement, 0, F.max - px, px, px, 0, 0, px, px);
    if (!u.ok) { u.ok = true; if (pod && !calm) u.sp = 1; el.classList.add('on'); }
  }
  function f3tick(now) {
    if (!F.live.size || document.querySelector('dialog[open]')) { F.on = false; return; }
    requestAnimationFrame(f3tick); if (narrow && F.n++ % 2) return;       // มือถือวาดครึ่งหนึ่งของเฟรม ประหยัดแบต
    F.x += (mx - F.x) * 0.06; F.y += (my - F.y) * 0.06;
    F.live.forEach((el) => { if (!el.isConnected) return F.live.delete(el); f3draw(el, now / 1000); if ('once' in el.dataset) { F.live.delete(el); f3eye.unobserve(el); } });   // ชิ้นเล็กวาดครั้งเดียว แล้วให้ CSS ขยับ
  }
  function f3run() { if (calm) { F.live.forEach((el) => el.isConnected && f3draw(el, 0)); return; } if (!F.on && F.live.size) { F.on = true; requestAnimationFrame(f3tick); } }
  function float() {
    if (!F.R) f3init();
    clearTimeout(F.warm); const todo = [...new Set([...document.querySelectorAll('.f3[data-m]')].map((e) => e.dataset.m))].filter((m) => !F.kit[m]);   // เตรียมโมเดลไว้ก่อนเลื่อนถึง ทีละชิ้นจึงไม่สะดุด
    const warm = () => { const m = todo.shift(); if (m) { f3model(m); F.warm = setTimeout(warm, 60); } }; F.warm = setTimeout(warm, 1200);
    document.querySelectorAll('.f3[data-m]').forEach((el, i) => {
      if (!el.f3) { const c = document.createElement('canvas'); el.append(c); el.f3 = { c, g: c.getContext('2d'), i, h: 0, host: el.closest('li,.ind,.pane,.part,.works-top,.foot') }; }
      const w = Math.min(F.max, Math.round(el.clientWidth * Math.min(devicePixelRatio, 2))); if (w && el.f3.c.width !== w) { el.f3.c.width = el.f3.c.height = w; }
      f3eye.unobserve(el); f3eye.observe(el);
    });
  }
  let fw = innerWidth; addEventListener('resize', () => { if (innerWidth !== fw) { fw = innerWidth; float(); } });
  document.querySelectorAll('dialog').forEach((d) => d.addEventListener('close', f3run));
  let holding = false;
  /* ชี้หรือกดของที่ลอยอยู่ */
  const tip = document.createElement('span'); tip.className = 'tip'; host.append(tip);
  const v3 = new T.Vector3();
  function near(x, y) {
    const o = objs[curN]; if (!o || calm) return null;
    const b = host.getBoundingClientRect(); let best = null, d0 = Math.max(44, H * 0.065);
    (o.ring.length ? o.ring : o.planes).forEach((m) => {
      m.getWorldPosition(v3).project(cam); const sx = b.left + (v3.x + 1) / 2 * W, sy = b.top + (1 - v3.y) / 2 * H, d = Math.hypot(sx - x, sy - y);
      if (d < d0) { d0 = d; best = { m, sx: sx - b.left, sy: sy - b.top }; }
    });
    return best;
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; R.setAnimationLoop(seen ? (n) => frame(n) : null); }).observe(host);
  new ResizeObserver(fit).observe(host); fit();
  return {
    thumbs, icons, float,
    show(n, d) {
      holding = false;
      if (outN && outN !== n) objs[outN].root.visible = false;
      if (curN === n) return;
      from = curN ? objs[curN].root.position.x : 0; outN = curN; curN = n; dir = d || 1; dragX = 0; t0 = performance.now(); slack = 1500;
      const o = objs[n]; glow.color.set(o.acc); o.root.visible = true; o.root.position.x = dir * (half + 3); hot = null; tip.classList.remove('on');
    },
    hover(x, y) {                                               // ชี้แล้วของขยาย วงช้าลง และขึ้นชื่อหัวข้อ
      const h = x === null ? null : near(x, y); hot = h?.m || null;
      const th = hot?.userData.to && themes.find((t) => t.obj === hot.userData.to), on = !!th && hot.userData.to !== curN;
      tip.classList.toggle('on', on); if (on) { tip.textContent = th.nav; tip.style.transform = `translate(${h.sx + Math.max(-1, Math.min(1, (h.sx - W / 2) / 60)) * 46}px,${h.sy + H * 0.075}px) translateX(-50%)`; }
      return !!hot;
    },
    tap(x, y) {                                                 // กดแล้วเด้งรับเบา ๆ คืนชื่อโมเดลของหัวข้อปลายทาง
      const h = near(x, y); if (!h) return null;
      h.m.userData.pop = performance.now();
      return h.m.userData.to || '';
    },
    drag(x) { holding = true; dragX = x; },
    settle() { holding = false; },
  };
};
