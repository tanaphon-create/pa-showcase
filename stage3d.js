/* โมเดล 3D ทั้งหมดสร้างจากโค้ด ไม่มีไฟล์โมเดลภายนอก */
window.PA_STAGE = async (host, themes) => {
  const names = themes.map((t) => t.obj);
  const T = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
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
  const gold = () => M('#e8ab35', { metalness: 1, roughness: 0.2 });
  const steel = () => M('#d5dbe0', { metalness: 1, roughness: 0.25 });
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
      const ring = [['globe', 0.23], ['books', 0.19], ['desk', 0.21], ['cap', 0.2], ['target', 0.19], ['trophy', 0.19]].map(([n, k]) => { const o = group(make[n]()); Object.assign(o.userData, { k, to: n === 'globe' ? 'teacher' : n, face: n === 'target' || n === 'desk' }); return o; });
      const g = group(man, openBook()); g.userData = { ry: 0, sway: 0, ring, ready: ring[0].children[0].userData.ready }; return g;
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
      const tx = wood('#e6b06a', '#9a5b22'), w = gloss('#ffffff', { map: tx, clearcoat: 0.5 }), s = steel(), r = 0.05, foot = () => M('#1b1b1b', { roughness: 0.8 });
      const legs = (x, z, top, bot) => [mesh(rod([x, bot, z], [x, top, z], r), s), mesh(cyl(0.075, 0.075, 0.1), foot(), x, bot, z)];
      const bar = (a, b) => mesh(rod(a, b, r * 0.85), s);
      const desk = group(mesh(rbox(2.3, 0.11, 1.15, 0.05), w, 0, 0.35, 0), mesh(rbox(1.95, 0.3, 0.9, 0.04), M('#c5d2cf', { metalness: 0.5, roughness: 0.4 }), 0, 0.12, -0.02),
        ...legs(-0.98, 0.45, 0.3, -1.5), ...legs(0.98, 0.45, 0.3, -1.5), ...legs(-0.98, -0.45, 0.3, -1.5), ...legs(0.98, -0.45, 0.3, -1.5),
        bar([-0.98, -1.15, 0.45], [-0.98, -1.15, -0.45]), bar([0.98, -1.15, 0.45], [0.98, -1.15, -0.45]), bar([-0.98, -1.15, -0.45], [0.98, -1.15, -0.45]));
      const nb = mesh(rbox(0.62, 0.07, 0.82, 0.02), gloss('#b7ee4a'), -0.45, 0.445, 0.05); nb.rotation.y = 0.25;
      const nb2 = mesh(rbox(0.6, 0.07, 0.8, 0.02), gloss('#f7f3e6'), -0.42, 0.515, 0.03); nb2.rotation.y = 0.05;
      const pc = pencil(); pc.scale.setScalar(0.62); pc.rotation.set(Math.PI / 2, 0, 0.5); pc.position.set(0.5, 0.45, 0.1);
      desk.add(nb, nb2, pc); desk.position.z = 0.35;
      const back = mesh(rbox(1.2, 0.62, 0.08, 0.035, 0.14), w, 0, 1.1, -1.22); back.rotation.x = -0.12;
      const chair = group(back, mesh(rbox(1.2, 0.09, 1.0, 0.04), w, 0, -0.3, -0.75),
        mesh(tube([[-0.5, 1.25, -1.3], [-0.5, 0.3, -1.2], [-0.5, -0.5, -1.12], [-0.52, -1.5, -1.3]], r), s), mesh(tube([[0.5, 1.25, -1.3], [0.5, 0.3, -1.2], [0.5, -0.5, -1.12], [0.52, -1.5, -1.3]], r), s),
        mesh(cyl(0.075, 0.075, 0.1), foot(), -0.52, -1.5, -1.3), mesh(cyl(0.075, 0.075, 0.1), foot(), 0.52, -1.5, -1.3), ...legs(-0.5, -0.35, -0.3, -1.5), ...legs(0.5, -0.35, -0.3, -1.5));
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
      const roll = group(mesh(cyl(0.2, 0.2, 2.3), pap), mesh(new T.TorusGeometry(0.215, 0.05, 16, 60).rotateX(Math.PI / 2), gloss('#6a2bd9')), mesh(cyl(0.12, 0.12, 2.32), M('#e2cfa6')));
      roll.rotation.set(0, 0.35, Math.PI / 2 - 0.12); roll.position.set(0, -1.1, 0.35);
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
      const w = gloss('#7a3512'), leg = (a, b) => mesh(rod(a, b, 0.075), w);
      const o = group(g, leg([-0.35, 0.9, -0.2], [-0.95, -1.6, 0.25]), leg([0.35, 0.9, -0.2], [0.95, -1.6, 0.25]), leg([0, 0.9, -0.25], [0, -1.6, -1.0])); o.userData.ry = -0.45; return o;
    },
    trophy() {
      const a = gold(); a.side = T.DoubleSide;
      const cup = mesh(lathe([[0.86, 1.5], [0.9, 1.48], [0.85, 1.38], [0.83, 0.95], [0.72, 0.45], [0.42, 0.08], [0.16, -0.08], [0.1, -0.25], [0.17, -0.36], [0.1, -0.46], [0.14, -0.62], [0.42, -0.74], [0.5, -0.82]]), a);
      const inner = mesh(lathe([[0.85, 1.48], [0.79, 1.36], [0.77, 0.95], [0.66, 0.5], [0.36, 0.18], [0.001, 0.12]]), a);
      const h = (s) => mesh(tube([[s * 0.8, 1.22, 0], [s * 1.18, 1.32, 0], [s * 1.36, 1.0, 0], [s * 1.15, 0.6, 0], [s * 0.85, 0.42, 0], [s * 0.62, 0.36, 0]], 0.065), a);
      const st = mesh(star(0.3, 0.05), gloss('#fff3cf', { metalness: 0.1 }), 0, 0.93, 0.84); st.rotation.x = 0.06;
      const m = gloss('#26201a', { roughness: 0.2 });
      const plate = mesh(new T.PlaneGeometry(0.85, 0.24), new T.MeshStandardMaterial({ metalness: 0.7, roughness: 0.35, map: canvasTex(680, 192, (c, w, h2) => { c.fillStyle = '#e8b64a'; c.fillRect(0, 0, w, h2); c.fillStyle = '#2b1d04'; c.font = '600 104px Prompt, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PA 2570', w / 2, h2 * 0.54); }) }), 0, -1.17, 0.606);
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
  const bits = {
    teacher: () => bits.globe(),                                               // ของชิ้นเล็กที่ลอยรอบ ๆ
    globe: () => { const s = new T.Shape(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0.6, -0.42, 0.1, -0.4, -0.06, 0, -0.32, 0, 0, 0.6, 0.06, 0, -0.32, 0.42, 0.1, -0.4, 0, 0, 0.6, -0.06, 0, -0.32, 0, -0.2, -0.36, 0, 0, 0.6, 0, -0.2, -0.36, 0.06, 0, -0.32], 3)); g.computeVertexNormals(); return group(mesh(g, M('#ffc93d', { side: T.DoubleSide, roughness: 0.6 }))); },
    books: pencil,
    desk: () => group(mesh(rbox(0.7, 0.05, 0.7, 0.02), M('#d9f58c', { roughness: 0.8 }))),
    cap: () => group(mesh(star(0.3, 0.09), gloss('#f0b63a', { metalness: 0.4 }))),
    target: () => { const s = new T.Shape(); s.moveTo(0.08, 0.5); s.lineTo(-0.24, -0.06); s.lineTo(-0.02, -0.06); s.lineTo(-0.1, -0.5); s.lineTo(0.24, 0.1); s.lineTo(0.03, 0.1); s.closePath(); return group(mesh(new T.ExtrudeGeometry(s, { depth: 0.08, bevelSize: 0.02, bevelThickness: 0.02 }).center(), gloss('#fff0c9'))); },
    trophy: () => group(mesh(cyl(0.27, 0.27, 0.05), gold()), mesh(new T.TorusGeometry(0.25, 0.03, 12, 60).rotateX(Math.PI / 2), gold())),
  };

  const shadowTex = canvasTex(256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(0.45, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
  const spots = [[-2.5, 1.0, -0.6, 0.85], [2.45, 1.35, -1, 0.95], [-1.95, -0.35, 1.2, 0.6], [1.8, 0.05, 1, 0.6], [-1.5, 1.9, -2, 0.6], [1.5, 2.0, -2.4, 0.6]];
  const objs = {};
  /* วงโคจรเอียงรอบตัว: ช่วงหน้าผ่านต่ำกว่ารูป (หน้าแท่น) ช่วงหลังอ้อมเหนือศีรษะ จึงวนรอบจริงแต่ไม่บังรูป */
  const small = () => innerWidth <= 900;
  const path = (a, e = 1, big) => { const z = Math.sin(a), rx = (small() ? 1.66 : 1.84) + (big ? (small() ? 0.12 : 0.4) : 0); return [Math.cos(a) * rx * e, -1.3 + (0.3 - z * 1.55 + 1.3) * e, z * 1.9 * e]; };
  function orbit(o, s, now, e) {
    const list = o.ring.length ? o.ring : o.planes, big = !o.ring.length;
    list.forEach((b, i) => {
      const u = b.userData, a = o.ph + i / list.length * Math.PI * 2 - (1 - e) * 3.2, k = Math.min(1, (now - (u.pop ?? -1e9)) / 750), hop = Math.sin(k * Math.PI);
      b.position.set(...path(a, e, big)); b.position.y += Math.sin(s * 1.3 + i * 2) * 0.05 + hop * 0.22;
      u.hov = (u.hov || 0) + ((b === hot ? 1 : 0) - (u.hov || 0)) * 0.15;
      b.scale.setScalar(Math.max(0.001, u.k * e * (1 + u.hov * 0.28 + hop * 0.35)));
      const turn = (1 - (1 - k) ** 3) * Math.PI * 2;
      b.rotation.set(big ? i + s * 0.3 : 0.12, (u.face ? Math.sin(s * 0.7 + i) * 0.55 : s * 0.7 + i * 1.3) + turn, big ? i * 0.8 : Math.sin(s * 0.8 + i) * 0.1);
    });
  }

  /* ---------- เอฟเฟกต์ ---------- */
  const glsl = (vertexShader, fragmentShader, uniforms) => new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false, toneMapped: false });
  const tintOf = (c) => ({ value: new T.Color(c).convertLinearToSRGB() });
  function halo(big, color) {                                  // เส้นวงโคจรเรืองแสง มีหัวแสงวิ่งสองดวง
    const pts = Array.from({ length: 72 }, (_, i) => new T.Vector3(...path(i / 72 * Math.PI * 2, 1, big)));
    const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 220, 0.014, 6, true), glsl(
      'varying float u;void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      'varying float u;uniform float t,e;uniform vec3 c;void main(){float h=pow(fract(u*2.-t),7.);gl_FragColor=vec4(mix(c,vec3(1.),h),(.22+.78*h)*e);}',
      { t: { value: 0 }, e: { value: 1 }, c: tintOf(color) }));
    m.renderOrder = 4; m.frustumCulled = false; return m;
  }
  function sparkle(color, n = 80) {                            // ประกายลอยขึ้นจากหนังสือ อยู่หลังตัวเสมอ
    const g = new T.BufferGeometry(), q = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) q[i] = Math.random();
    g.setAttribute('position', new T.BufferAttribute(q, 3));
    const m = new T.Points(g, glsl(
      'uniform float t,d;varying float a;void main(){float l=fract(t*(.05+position.x*.07)+position.y);float an=position.z*6.283+l*3.;float r=.35+l*2.;vec3 p=vec3(cos(an)*r,-1.45+l*3.7,-.25-abs(sin(an))*r*.6);a=sin(l*3.1416)*(.55+.45*sin(t*4.+position.x*40.));vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=d*(1.+position.x*1.6)*2.1/-v.z;}',
      'uniform vec3 c;varying float a;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float s=max(0.,1.-length(p))*.5+max(0.,1.-p.x*p.y*60.)*max(0.,1.-length(p));gl_FragColor=vec4(mix(c,vec3(1.),.45),clamp(s*a,0.,1.));}',
      { t: { value: 0 }, d: { value: 60 }, c: tintOf(color) }));
    m.renderOrder = 5; m.frustumCulled = false; return m;
  }
  function rays() {                                            // ลำแสงหมุนช้า ๆ ด้านหลัง
    const m = new T.Mesh(new T.PlaneGeometry(7.4, 7.4), glsl(
      'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      'varying vec2 p;uniform float t;void main(){float r=length(p),a=atan(p.y,p.x);float k=smoothstep(.1,.9,.5+.5*sin(a*9.+t*.35))*.6+smoothstep(.2,1.,.5+.5*sin(a*5.-t*.22))*.4;gl_FragColor=vec4(1.,1.,1.,k*.34*smoothstep(1.,.12,r));}',
      { t: { value: 0 } }));
    m.position.set(0, 0.3, -2.6); m.renderOrder = -1; return m;
  }
  const boom = (() => {                                        // พลุประกาย
    const n = 90, g = new T.BufferGeometry(), q = new Float32Array(n * 3), v = new T.Vector3();
    for (let i = 0; i < n; i++) { v.randomDirection().multiplyScalar(0.4 + Math.random() * 0.6).toArray(q, i * 3); }
    g.setAttribute('position', new T.BufferAttribute(q, 3));
    const m = new T.Points(g, glsl(
      'uniform float k,d,w;varying float a;varying float h;void main(){vec3 p=position*w*(1.-pow(1.-k,3.));p.y-=k*k*.7;h=fract(position.x*37.);a=(1.-k)*step(.001,k);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=d*(1.4+h*1.8)*(1.-k*.6)*1.7/-v.z;}',
      'uniform vec3 c;varying float a;varying float h;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(h>.5?vec3(1.):c,a*smoothstep(1.,.55,r));}',
      { k: { value: 1 }, d: { value: 60 }, w: { value: 1 }, c: tintOf('#fff') }));
    m.renderOrder = 6; m.frustumCulled = false; m.visible = false; scene.add(m);
    return { m, at: -1e9, go(p, color, w) { m.position.copy(p); m.material.uniforms.c.value.set(color).convertLinearToSRGB(); m.material.uniforms.w.value = w; this.at = performance.now(); } };
  })();
  let hot = null;
  for (const n of new Set(names)) {
    await new Promise((r) => setTimeout(r));                      // เว้นจังหวะให้หน้าเว็บไม่ค้าง
    const body = await Promise.resolve(make[n]()).catch(() => make.globe()), ry = body.userData.ry ?? -0.3;
    const sh = new T.Mesh(new T.PlaneGeometry(4.2, 2.4), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = -1.66;
    const th = themes.find((t) => t.obj === n), pm = gloss(th.bg2, { roughness: 0.3 });
    const podium = group(mesh(lathe2([[0, 0], [1.9, 0], [1.96, -0.03], [1.98, -0.09], [1.98, -0.3], [1.95, -0.36], [0, -0.36]]), pm), mesh(new T.TorusGeometry(1.985, 0.022, 12, 160).rotateX(Math.PI / 2), M(th.acc, { emissive: th.acc, emissiveIntensity: 0.5 }), 0, -0.2, 0));
    podium.position.y = -1.665; podium.scale.set(0.88, 0.9, 0.88); sh.position.y = -1.99; sh.scale.set(1.2, 1.2, 1);
    const turn = group(body), fl = spots.map((q, i) => { const b = bits[n](); b.userData.k = q[3] * 0.8; b.traverse((o) => { o.castShadow = false; }); return b; });
    const root = group(turn, podium, sh, ...fl); root.visible = false; scene.add(root);
    const ring = body.userData.ring || []; if (ring.length) { root.add(...ring); fl.splice(0).forEach((f) => root.remove(f)); }
    const big = !ring.length, fx = { halo: halo(big, big ? th.acc : '#ffffff'), spark: sparkle(th.acc), rays: big ? null : rays() }, fxl = Object.values(fx).filter(Boolean);
    root.add(...fxl);
    objs[n] = { podium, sh, acc: th.acc, root, turn, fl: [...fl, ...ring, ...fxl], fx, planes: fl, ring, ph: 0.4, sway: body.userData.sway ?? 1, ry, body };
    orbit(objs[n], 0, 0, 1);
  }
  await Promise.race([Promise.all(Object.values(objs).map((o) => o.body.userData.ready)), new Promise((r) => setTimeout(r, 3000))]);

  /* ---------- ภาพย่อ ---------- */
  let px = 0, py = 0, mx = 0, my = 0, Z = 10;
  if (!calm && matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const aim = (z) => { cam.position.set(px * 0.5, 1.15 - py * 0.3, z); cam.lookAt(0, -0.12, 0); };
  const thumbs = {}, icons = {};

  R.setPixelRatio(1); R.setSize(480, 480, false); cam.aspect = 1; cam.updateProjectionMatrix(); aim(9.9);
  for (const [n, o] of Object.entries(objs)) { o.root.visible = true; o.fl.forEach((f) => { f.visible = false; }); o.turn.rotation.y = o.ry; R.render(scene, cam); thumbs[n] = R.domElement.toDataURL(); o.podium.visible = o.sh.visible = false; aim(7.9); if (o.ring.length) { cam.position.set(0, 0.88, 2.5); cam.lookAt(0, 0.88, 0); } R.render(scene, cam); icons[n] = R.domElement.toDataURL(); aim(9.9); o.podium.visible = o.sh.visible = true; o.root.visible = false; o.fl.forEach((f) => { f.visible = true; }); }

  host.append(R.domElement);
  let half = 4, narrow = false, W = 0, H = 0;
  const fit = () => {
    W = host.clientWidth; H = host.clientHeight; if (!W || !H) return;
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(W, H, false);
    cam.aspect = W / H; narrow = innerWidth <= 900;
    const tan = Math.tan(14 * Math.PI / 180), space = narrow ? 0.88 : 0.4;           // ช่องว่างกลางจอระหว่างข้อความสองข้าง
    const z = Math.max(narrow ? 9.6 : 10.4, (3.96 / space) / (2 * tan * cam.aspect));
    Z = z; aim(z); half = tan * z * cam.aspect; cam.updateProjectionMatrix();
    cam.setViewOffset(W, H, 0, narrow ? 0 : H * 0.045, W, H); frame(last, true);
  };

  /* ---------- การเคลื่อนไหว ---------- */
  let curN = null, outN = null, t0 = -1e9, dir = 1, dragX = 0, from = 0, last = 0, seen = true;
  const outE = (t) => t * t * t, inE = (t) => { const c = 1.35; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
  let rush = 1;
  function frame(now, once) {
    const dt = Math.min(60, Math.max(0, now - last)) / 1000; last = now; const s = now / 1000, k = Math.min(1, (now - t0) / 850), off = half + 2.6;
    if (outN && outN !== curN) {
      const o = objs[outN], p = Math.min(1, k / 0.45);
      if (p >= 1 || calm) { o.root.visible = false; outN = null; } else { o.root.position.x = from - dir * off * outE(p); o.turn.rotation.y = o.ry - dir * outE(p) * 1.6 * o.sway; o.turn.rotation.z = dir * outE(p) * 0.25 * o.sway; }
    }
    if (curN) {
      const o = objs[curN], p = calm ? 1 : Math.max(0, Math.min(1, (k - 0.22) / 0.78)), e = p <= 0 ? 0 : inE(p);
      o.root.position.x = dir * off * (1 - e) + dragX * half * 1.1;
      o.turn.rotation.y = o.ry + (dir * (1 - e) * 2 + dragX * 1.8) * o.sway + (calm ? 0 : Math.sin(s * 0.55) * 0.2 * (o.sway ? 1 : 0));
      o.turn.rotation.z = 0; o.turn.position.y = calm || !o.sway ? 0 : Math.sin(s * 1.1) * 0.035;
      if (!calm) {
        const g = Math.max(0, Math.min(1, (now - t0 - 380) / 1500)), grow = 1 - (1 - g) ** 3;     // ของพุ่งออกจากกลางแท่นแล้วกางเป็นวง
        rush += ((hot ? 0.15 : 1) - rush) * 0.05; o.ph += dt * 0.42 * rush; orbit(o, s, now, grow);
        o.fx.halo.material.uniforms.t.value = s * 0.22; o.fx.halo.material.uniforms.e.value = Math.max(0, g * 2 - 1);
        o.fx.spark.material.uniforms.t.value = s; o.fx.spark.material.uniforms.d.value = boom.m.material.uniforms.d.value = H * R.getPixelRatio() * 0.16;
        if (o.fx.rays) { o.fx.rays.material.uniforms.t.value = s; o.fx.rays.scale.setScalar(narrow ? 0.58 : 1); }
        if (o.first && now - t0 > 420) { o.first = false; boom.go(new T.Vector3(0, -1.1, 0.9), o.acc, 2.4); }
        o.body.traverse((m) => { if (m.userData.spin) m.rotation.y = -3 + Math.sin(s * 0.3) * 0.45; });
        const bk = (now - boom.at) / 1100; boom.m.visible = bk < 1; boom.m.material.uniforms.k.value = Math.max(0.002, Math.min(1, bk));
      }
      if (!holding) dragX *= 0.85;
    }
    px += (mx - px) * 0.05; py += (my - py) * 0.05; aim(Z);
    if (once || seen) R.render(scene, cam);
  }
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
    thumbs, icons,
    show(n, d) {
      holding = false;
      if (outN && outN !== n) objs[outN].root.visible = false;
      if (curN === n) return;
      from = curN ? objs[curN].root.position.x : 0; outN = curN; curN = n; dir = d || 1; dragX = 0; t0 = performance.now();
      const o = objs[n]; glow.color.set(o.acc); o.root.visible = true; o.root.position.x = dir * (half + 3); o.first = true; hot = null; tip.classList.remove('on');
    },
    hover(x, y) {                                               // ชี้แล้วของขยาย วงช้าลง และขึ้นชื่อหัวข้อ
      const h = x === null ? null : near(x, y); hot = h?.m || null;
      const th = hot?.userData.to && themes.find((t) => t.obj === hot.userData.to), on = !!th && hot.userData.to !== curN;
      tip.classList.toggle('on', on); if (on) { tip.textContent = th.nav; tip.style.transform = `translate(${h.sx + Math.max(-1, Math.min(1, (h.sx - W / 2) / 60)) * 46}px,${h.sy + H * 0.075}px) translateX(-50%)`; }
      return !!hot;
    },
    tap(x, y) {                                                 // กดแล้วหมุนตัว แตกประกาย คืนชื่อโมเดลของหัวข้อปลายทาง
      const h = near(x, y); if (!h) return null;
      h.m.userData.pop = performance.now(); h.m.getWorldPosition(v3); boom.go(v3, objs[curN].acc, 0.95); rush = 5;
      return h.m.userData.to || '';
    },
    drag(x) { holding = true; dragX = x; },
    settle() { holding = false; },
  };
};
