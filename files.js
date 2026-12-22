/* ใช้ร่วมกันทั้งหน้าเว็บและหน้าจัดการ: แปลงไฟล์/ลิงก์เป็นรูปแบบเดียว kind = image | doc | video | link */
window.PA_FILES = (() => {
  const drive = (id, mime = '', name = '') => {
    const kind = /^image\//.test(mime) ? 'image' : /^video\//.test(mime) ? 'video' : 'doc', t = `https://drive.google.com/thumbnail?id=${id}&sz=`;
    return { id, kind, name, thumb: `${t}w800`, src: `${t}w2000`, embed: `https://drive.google.com/file/d/${id}/preview`, open: `https://drive.google.com/file/d/${id}/view` };
  };
  const link = (u, asImage) => {
    const d = u.match(/(?:drive|docs)\.google\.com\/.*?(?:\/d\/|[?&]id=)([\w-]{20,})/), y = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([\w-]{11})/);
    if (d) return drive(d[1], asImage ? 'image/*' : '');
    if (y) return { kind: 'video', name: '', thumb: `https://i.ytimg.com/vi/${y[1]}/hqdefault.jpg`, embed: `https://www.youtube-nocookie.com/embed/${y[1]}`, open: u };
    if (!/^(https?:\/\/|img\/)/i.test(u)) return null;
    return asImage ? { kind: 'image', name: '', thumb: u, src: u } : { kind: 'link', open: u };
  };
  const now = new Date();
  return { drive, link, schoolYear: String(now.getFullYear() + 543 - (now.getMonth() < 4 ? 1 : 0)) };   // ปีการศึกษาเริ่มพฤษภาคม
})();
