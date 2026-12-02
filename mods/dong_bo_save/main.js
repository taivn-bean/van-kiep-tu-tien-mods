/* Đồng Bộ Save · Tác giả: Tai Nguyen Van.
 * Đồng bộ save Vạn Kiếp Tu Tiên giữa các máy qua một GitHub Gist BÍ MẬT của chính người chơi.
 * - Lấy / nạp save bằng hàm chính thức của game: tuTien.game.exportSave() / importSave() (như nút Xuất / Nhập tệp lưu).
 * - Save được nén + mã hóa AES-GCM (khóa dẫn từ mật khẩu đồng bộ bằng PBKDF2) NGAY TRÊN MÁY trước khi gửi; GitHub chỉ thấy dữ liệu đã mã hóa.
 * - Chỉ gọi mạng tới api.github.com/gists (và raw của chính gist đó khi tệp lớn), credentials: 'omit'.
 * - Token GitHub, mật khẩu đồng bộ và trạng thái đồng bộ lưu ở localStorage khóa mod:dong_bo_save:* trên máy này.
 */
(function () {
  'use strict';
var PHIEN_BAN = '1.1.0';
  var MOD_ID = 'dong_bo_save';
  var API = 'https://api.github.com/gists';
  var MO_TA_GIST = 'Vạn Kiếp Tu Tiên · đồng bộ save (mã hóa)';
  var TEN_TEP = 'van_kiep_tu_tien_save.json';
  var KHOA = 'mod:' + MOD_ID + ':';
  var CHU_KY_DAY = 5 * 60 * 1000;          // tự đẩy mỗi 5 phút nếu save đổi
  var VONG_PBKDF2 = 200000;
  var TAO_TOKEN = 'https://github.com/settings/tokens/new?scopes=gist&description=Van%20Kiep%20Tu%20Tien%20dong%20bo';

  var TT = null, MOD = null;
  var DANG = false;                          // đang đẩy / lấy (tránh chạy chồng)
  var DANG_HOI = false;                      // đang mở hộp hỏi nạp (không mở hộp thứ 2)
  var KIEM_DAU_XONG = false;                 // đã kiểm bản trên mây lúc mở game (trước đó không tự đẩy)
  var XUNG = null;                           // bản trên mây mới hơn do máy khác đẩy, chưa xử lý
  var LOI = '';                              // lỗi gần nhất (hiện ở panel)
  var veLaiPanel = null;                     // hàm vẽ lại panel đang mở

  /* ── lưu cục bộ (chỉ khóa mod:dong_bo_save:*) ── */
  function doc(k) { try { return localStorage.getItem(KHOA + k); } catch (e) { return null; } }
  function ghi(k, v) { try { if (v == null) localStorage.removeItem(KHOA + k); else localStorage.setItem(KHOA + k, v); return true; } catch (e) { return false; } }
  function docJ(k) { try { return JSON.parse(doc(k) || 'null'); } catch (e) { return null; } }
  function ghiJ(k, v) { return ghi(k, v == null ? null : JSON.stringify(v)); }
  function cfg() { return Object.assign({ token: '', matKhau: '', gistId: '', may: tenMayMacDinh(), tuDong: true }, docJ('cfg') || {}); }
  function luuCfg(c) { ghiJ('cfg', c); }
  function sanSang(c) { return !!(c.token && c.matKhau && c.matKhau.length >= 6); }
  function tenMayMacDinh() {
    try {
      var ua = navigator.userAgent || '', may = /iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : /Win/.test(ua) ? 'PC' : 'Máy';
      var tr = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : '';
      return may + (tr ? ' · ' + tr : '');
    } catch (e) { return 'Máy'; }
  }
  function log(m) { try { MOD.log(m); } catch (e) { /* bỏ qua */ } }
  function toast(m) { try { MOD.ui.toast(m); } catch (e) { /* bỏ qua */ } }
  function loiCua(e) { return (e && e.message) || String(e); }

  /* ── trạng thái game ── */
  function tuyetMenh() { try { return !!TT.game.oneLifeActive; } catch (e) { return false; } }
  // Băm trạng thái (meta + run) để biết save có đổi thật không (chuỗi exportSave có mốc giờ nên lần nào cũng khác).
  function bamState(st) {
    var s; try { s = JSON.stringify({ m: st && st.meta, r: st && st.run }); } catch (e) { return ''; }
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16) + ':' + s.length;
  }
  function tomTat(st) {
    var o = { kiep: 0, ten: '', nam: null, canhGioi: null };
    try {
      o.kiep = Number(st.meta && st.meta.kiep) || 0;
      if (st.run && !st.run.ketThuc && st.run.nhanVat) { o.kiep += 1; o.ten = String(st.run.nhanVat.ten || ''); o.nam = Number(st.run.nam) || 0; o.canhGioi = Number(st.run.nhanVat.canhGioi) || 0; }
    } catch (e) { /* bỏ qua */ }
    return o;
  }
  var TEN_CG = ['Phàm Nhân', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần'];
  function moTa(t) {
    if (!t) return '?';
    return 'Kiếp ' + (t.kiep || '?') + (t.ten ? ' · ' + t.ten : ' · chưa vào kiếp') + (t.canhGioi != null && t.ten ? ' · ' + (TEN_CG[t.canhGioi] || 'cảnh giới ' + t.canhGioi) : '') + (t.nam != null && t.ten ? ' · năm ' + t.nam : '');
  }
  function tenCg(t) { return t && t.ten && t.canhGioi != null ? (TEN_CG[t.canhGioi] || 'CG ' + t.canhGioi) : ''; }
  // Bản gọn cho panel / toast: "K3 · Trúc Cơ · n120" (moTa đầy đủ chỉ dùng cho nhật ký).
  function moTaGon(t) {
    if (!t) return '?';
    return 'K' + (t.kiep || '?') + (t.ten ? ' · ' + tenCg(t) + (t.nam != null ? ' · n' + t.nam : '') : ' · chưa vào kiếp');
  }
  function gioGon(t) {
    var d = new Date(t); if (!t || isNaN(d.getTime())) return '?';
    var p = function (x) { return (x < 10 ? '0' : '') + x; }, nay = new Date();
    var hm = p(d.getHours()) + ':' + p(d.getMinutes());
    return d.toDateString() === nay.toDateString() ? hm : p(d.getDate()) + '/' + p(d.getMonth() + 1) + ' ' + hm;
  }

  /* ── nén + mã hóa ── */
  var enc = new TextEncoder(), dec = new TextDecoder();
  function b64(buf) { var s = '', b = new Uint8Array(buf); for (var i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); }
  function tuB64(s) { var bin = atob(s), b = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i); return b; }
  async function nen(str) {
    if (typeof CompressionStream !== 'function') return { z: false, data: enc.encode(str) };
    var cs = new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'));
    return { z: true, data: new Uint8Array(await new Response(cs).arrayBuffer()) };
  }
  async function giaiNen(bytes, z) {
    if (!z) return dec.decode(bytes);
    if (typeof DecompressionStream !== 'function') throw new Error('Trình duyệt này không giải nén được (cần bản mới hơn).');
    return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  async function khoaTu(matKhau, salt) {
    var goc = await crypto.subtle.importKey('raw', enc.encode(matKhau), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: VONG_PBKDF2, hash: 'SHA-256' }, goc, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function maHoa(obj, matKhau) {
    var n = await nen(JSON.stringify(obj));
    var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, await khoaTu(matKhau, salt), n.data);
    return { salt: b64(salt), iv: b64(iv), z: n.z, ct: b64(ct) };
  }
  async function giaiMa(goi, matKhau) {
    var k = await khoaTu(matKhau, tuB64(goi.salt)), pt;
    try { pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: tuB64(goi.iv) }, k, tuB64(goi.ct)); } catch (e) { throw new Error('Sai mật khẩu đồng bộ (hoặc dữ liệu hỏng).'); }
    return JSON.parse(await giaiNen(new Uint8Array(pt), goi.z));
  }

  /* ── GitHub Gist ── */
  async function goiApi(url, opt) {
    var c = cfg(); opt = opt || {};
    var h = { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + c.token };
    if (opt.body) h['Content-Type'] = 'application/json';
    var r = await fetch(url, { method: opt.method || 'GET', credentials: 'omit', cache: 'no-store', keepalive: !!opt.keepalive, headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined });
    if (r.status === 401) throw new Error('Token GitHub sai hoặc đã hết hạn.');
    if (r.status === 403) throw new Error('GitHub từ chối (token thiếu quyền gist, hoặc gọi quá nhiều).');
    if (r.status === 404) { var e = new Error('Không thấy gist đồng bộ.'); e.ma = 404; throw e; }
    if (!r.ok) throw new Error('GitHub trả lỗi ' + r.status + '.');
    return r.status === 204 ? null : r.json();
  }
  async function timGist() {
    for (var p = 1; p <= 5; p++) {
      var ds = await goiApi(API + '?per_page=100&page=' + p);
      for (var i = 0; i < ds.length; i++) if (ds[i].description === MO_TA_GIST && ds[i].files && ds[i].files[TEN_TEP]) return ds[i].id;
      if (ds.length < 100) break;
    }
    return '';
  }
  async function layGistId() {
    var c = cfg();
    if (c.gistId) return c.gistId;
    var id = await timGist();
    if (id) { c.gistId = id; luuCfg(c); }
    return id;
  }
  async function docGist(id) {
    var g = await goiApi(API + '/' + id), f = g.files && g.files[TEN_TEP], nd = f && f.content;
    if (f && f.truncated && f.raw_url) {
      if (String(f.raw_url).indexOf('https://gist.githubusercontent.com/') !== 0) throw new Error('Địa chỉ tệp save lạ, bỏ qua.');
      var r = await fetch(f.raw_url, { credentials: 'omit', cache: 'no-store' }); if (!r.ok) throw new Error('Không tải được tệp save lớn (' + r.status + ').'); nd = await r.text(); }
    var tep = null; try { tep = nd ? JSON.parse(nd) : null; } catch (e) { tep = null; }
    return { tep: tep, version: (g.history && g.history[0] && g.history[0].version) || '' };
  }

  /* ── Đẩy lên ── */
  // lyDo: 'tay' (bấm nút) | 'dinh_ky' | 'an' (ẩn / đóng tab). ep: ghi đè dù bản trên mây mới hơn (người chơi đã chọn).
  async function day(lyDo, ep) {
    var c = cfg();
    if (!sanSang(c) || DANG) return '';
    if (lyDo !== 'tay' && (!c.tuDong || !KIEM_DAU_XONG || XUNG)) return '';
    if (tuyetMenh()) { if (lyDo === 'tay') toast('Tuyệt Mệnh · không đồng bộ'); return ''; }
    var st = TT.state(); if (!st || !st.meta) return '';
    var bam = bamState(st), dong = docJ('dong') || {};
    if (!ep && lyDo !== 'tay' && bam === dong.bam) return 'khong_doi';
    DANG = true; veLai();   // hiện "Đang đồng bộ…" + khóa nút ngay khi bấm
    try {
      var id = await layGistId();
      if (id && !ep) {
        var tren = await docGist(id);
        if (tren.tep && tren.version !== dong.version) {   // trên mây có bản mình chưa thấy (máy khác vừa đẩy)
          XUNG = { version: tren.version, tep: tren.tep };
          try { XUNG.noi = await giaiMa(tren.tep, c.matKhau); } catch (e) { /* chỉ để hiện tóm tắt bản mây; lỗi thì bỏ qua */ }
          if (lyDo === 'tay') toast('Mây mới hơn · xem panel');
          else log('Không tự đẩy: trên mây có bản mới hơn từ "' + (tren.tep.may || '?') + '".');
          return 'xung_dot';
        }
      }
      var save = TT.game.exportSave();
      if (!save) throw new Error('Game không xuất được save.');
      var luc = Date.now(), tom = tomTat(st);
      var noi = await maHoa({ luc: luc, may: c.may, tom: tom, save: save }, c.matKhau);
      var tep = JSON.stringify(Object.assign({ v: 1, luc: luc, may: c.may }, noi));
      var files = {}; files[TEN_TEP] = { content: tep };
      var g;
      try {
        g = id ? await goiApi(API + '/' + id, { method: 'PATCH', body: { files: files }, keepalive: lyDo === 'an' && tep.length < 60000 })
          : await goiApi(API, { method: 'POST', body: { description: MO_TA_GIST, public: false, files: files } });
      } catch (e) {
        if (e.ma === 404 && id) { c.gistId = ''; luuCfg(c); g = await goiApi(API, { method: 'POST', body: { description: MO_TA_GIST, public: false, files: files } }); }
        else throw e;
      }
      if (g && g.id && g.id !== c.gistId) { c = cfg(); c.gistId = g.id; luuCfg(c); }
      ghiJ('dong', { luc: luc, version: (g && g.history && g.history[0] && g.history[0].version) || '', bam: bam, may: c.may, tom: tom, kieu: 'day' });
      XUNG = null; LOI = '';
      log('Đã đẩy save lên (' + moTa(tom) + ', ' + Math.round(tep.length / 1024) + ' KB).');
      if (lyDo === 'tay') toast('▲ Đã đẩy lên mây');
      return 'da_day';
    } catch (e) {
      LOI = 'Đẩy lên lỗi: ' + loiCua(e); log(LOI);
      if (lyDo === 'tay') toast(LOI);
      return 'loi';
    } finally { DANG = false; veLai(); }
  }

  /* ── Lấy về ── */
  // tuDong: lúc mở game (chỉ hỏi khi trên mây có bản mới hơn bản đã đồng bộ).
  async function kiemTren(tuDong) {
    var c = cfg();
    if (!sanSang(c) || DANG || DANG_HOI) return '';
    DANG = true; veLai();   // hiện "Đang đồng bộ…" + khóa nút ngay khi bấm
    var tren, noi;
    try {
      var id = await layGistId();
      if (!id) { if (!tuDong) toast('Mây trống · hãy đẩy lên'); return 'chua_co'; }
      tren = await docGist(id);
      if (!tren.tep) return 'trong';
      var dong = docJ('dong') || {};
      if (tren.version && tren.version === dong.version) { if (!tuDong) toast('Đã là bản mới nhất'); return 'trung'; }
      noi = await giaiMa(tren.tep, c.matKhau);
    } catch (e) {
      LOI = 'Kiểm bản trên mây lỗi: ' + loiCua(e); log(LOI); if (!tuDong) toast(LOI);
      return 'loi';
    } finally { DANG = false; KIEM_DAU_XONG = true; veLai(); }
    return hoiNap(noi, tren.version);
  }
  async function hoiNap(noi, version) {
    if (tuyetMenh()) { toast('Tuyệt Mệnh · không nạp được'); return 'tuyet_menh'; }
    var st = TT.state(), dong = docJ('dong') || {};
    var chuaDay = !!dong.bam && bamState(st) !== dong.bam;
    XUNG = { version: version, noi: noi };
    veLai();
    var chon;
    DANG_HOI = true;
    try { chon = await hoiNapThe(noi, tomTat(st), chuaDay || !dong.version); } finally { DANG_HOI = false; }
    if (chon === 'giu') {
      var d2 = docJ('dong') || {}; d2.version = version; ghiJ('dong', d2);   // chủ động giữ bản máy: lần đẩy sau được ghi đè
      XUNG = null; veLai();
      return 'giu';
    }
    if (chon !== 'nap') { veLai(); return 'dong'; }   // đóng hộp / lỗi: giữ trạng thái xung đột, không ghi đè mây
    return nap(noi, version);
  }
  function nap(noi, version) {
    if (tuyetMenh()) { toast('Tuyệt Mệnh · không nạp được'); return 'tuyet_menh'; }
    try {
      try { var cu = TT.game.exportSave(); if (cu) ghiJ('truoc_nap', { luc: Date.now(), tom: tomTat(TT.state()), save: cu }); } catch (e) { log('Không sao lưu được save cũ: ' + loiCua(e)); }
      var loi = TT.game.importSave(noi.save);
      if (loi) throw new Error(loi);
      ghiJ('dong', { luc: noi.luc, version: version, bam: bamState(TT.state()), may: noi.may, tom: noi.tom, kieu: 'lay' });
      XUNG = null; LOI = '';
      log('Đã nạp save từ "' + noi.may + '" (' + moTa(noi.tom) + ').');
      toast('Đã nạp · K' + ((noi.tom && noi.tom.kiep) || '?') + (tenCg(noi.tom) ? ' ' + tenCg(noi.tom) : ''));
      return 'da_nap';
    } catch (e) {
      LOI = 'Nạp lỗi: ' + loiCua(e); log(LOI); toast(LOI);
      return 'loi';
    } finally { veLai(); }
  }
  async function hoanTac() {
    var b = docJ('truoc_nap');
    if (!b || !b.save) { toast('Không có bản để hoàn tác'); return; }
    var ok = await MOD.ui.confirm({ title: 'Hoàn tác lần nạp?', text: '↶ ' + moTaGon(b.tom) + ' · ' + gioGon(b.luc) + '\n⚠ Bản đang chơi sẽ bị thay', ok: 'Hoàn tác' });
    if (!ok) return;
    var loi = TT.game.importSave(b.save);
    if (loi) { toast('Hoàn tác lỗi: ' + loi); return; }
    ghi('truoc_nap', null);
    var d = docJ('dong') || {}; d.bam = ''; ghiJ('dong', d);   // tiến trình khác bản đã đồng bộ: lần đẩy sau sẽ hỏi nếu mây mới hơn
    toast('↶ Đã hoàn tác');
    veLai();
  }

  /* ── Giao diện chung (CSS chỉ bố cục + biến màu của game) ── */
  var CSS = '.dbs{display:flex;flex-direction:column;gap:8px;font-size:calc(13px * var(--co-chu, 1))}' +
    '.dbs-tt{display:flex;flex-direction:column;gap:2px;min-width:0}.dbs-tt>b{display:flex;gap:6px;align-items:center;flex-wrap:wrap}' +
    '.dbs-ok{color:var(--ngoc-luc)}.dbs-dang{color:var(--muc-nhat)}.dbs-xung{color:var(--cam-do)}.dbs-loi{color:var(--chu-do)}' +
    '.dbs-tang{color:var(--ngoc-luc)}.dbs-giam{color:var(--chu-do)}' +
    '.dbs-xoay{display:inline-block;animation:dbs-xoay 1s linear infinite}@keyframes dbs-xoay{to{transform:rotate(360deg)}}' +
    '@media (prefers-reduced-motion: reduce){.dbs-xoay{animation:none}}' +
    '.dbs-hang{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.dbs-hang>*{min-width:0}' +
    '.dbs-dong{display:flex;flex-direction:column;gap:2px;margin-top:4px;min-width:0}' +
    '.dbs-nhan{display:flex;align-items:center;gap:2px;min-height:28px}.dbs-nhan a{margin-left:auto;color:var(--chu-do)}' +
    '.dbs-nhap{width:100%;box-sizing:border-box;text-align:left!important;padding:2px 6px!important}' +
    '.dbs .dbs-i{background:none!important;border:none!important;box-shadow:none!important;padding:0!important;min-width:36px;min-height:36px;margin:-6px 0;color:var(--muc-nhat);cursor:pointer;font-size:inherit;line-height:1}' +
    '.dbs .dbs-i[aria-expanded="true"]{color:var(--muc)}' +
    '.dbs-goi{padding:2px 6px;border-left:2px solid var(--vien-trong)}' +
    '.dbs-cai>summary{list-style:none;cursor:pointer;color:var(--muc-nhat);min-height:36px;display:flex;align-items:center}' +
    '.dbs-cai>summary::-webkit-details-marker{display:none}.dbs-cai>summary::before{content:"▸";margin-right:6px}.dbs-cai[open]>summary::before{content:"▾"}' +
    '.dbs-ss{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,1fr);gap:4px 10px;align-items:baseline}' +
    '.dbs-ss>*{min-width:0;overflow-wrap:anywhere}.dbs-ss-dau{font-weight:bold}' +
    '.hud-khung.ui-modal.mod-kit-modal:not(.ui-modal-lg):has(.dbs-ss){height:auto}';   // hộp hỏi nạp cao theo nội dung
  function taoEl(d, tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  // Hộp hỏi nạp: thẻ so sánh Mây | Máy này. Trả Promise<'nap' | 'giu' | 'dong'> ('dong' = đóng hộp / lỗi, chưa chọn).
  function hoiNapThe(noi, may, chuaDay) {
    var kit = MOD.ui.kit;
    if (kit && typeof kit.modal === 'function') {
      try {
        var m = kit.modal({
          title: '☁ Mây có bản mới hơn', size: 'sm',
          buttons: [{ text: 'Giữ bản máy', kind: 'nho' }, { text: 'Nạp mây', kind: 'chinh' }],
          mount: function (h) { veSoSanh(h, noi, may, chuaDay); }
        });
        return Promise.resolve(m && m.closed).then(function (i) { return i === 1 ? 'nap' : (i === 0 ? 'giu' : 'dong'); }, function () { return 'dong'; });
      } catch (e) { log('Không mở được hộp so sánh: ' + loiCua(e)); }
    }
    return MOD.ui.confirm({
      title: '☁ Mây có bản mới hơn',
      text: '☁ Mây: ' + moTaGon(noi.tom) + ' · từ ' + (noi.may || '?') + ' ' + gioGon(noi.luc) + '\n' +
        '💻 Máy này: ' + moTaGon(may) + (chuaDay ? ' · chưa đẩy' : '') + '\n' +
        '⚠ Ghi đè save máy này (hoàn tác được)\nGiữ bản máy → lần đẩy sau ghi đè mây',
      ok: 'Nạp mây'
    }).then(function (ok) { return ok ? 'nap' : 'giu'; }, function () { return 'dong'; });
  }
  function veSoSanh(h, noi, may, chuaDay) {
    var d = h.ownerDocument, tren = noi.tom || {};
    h.style.flex = '1 1 auto'; h.style.minHeight = '0'; h.style.overflowY = 'auto';
    h.appendChild(taoEl(d, 'style', null, CSS));
    var w = taoEl(d, 'div', 'dbs'), g = taoEl(d, 'div', 'dbs-ss');
    function o(txt, cls) { g.appendChild(taoEl(d, 'span', cls || null, txt)); }
    function so(a, b) { return a == null || b == null || a === b ? null : a > b ? 'dbs-tang' : 'dbs-giam'; }
    function hang(nhan, a, b, clsA, clsB) { o(nhan, 'hud-phu'); o(a, clsA); o(b, clsB); }
    var cungKiep = (tren.kiep || 0) === (may.kiep || 0);
    o(''); o('☁ Mây', 'dbs-ss-dau'); o('💻 Máy này', 'dbs-ss-dau');
    hang('Kiếp', String(tren.kiep || '?'), String(may.kiep || '?'), so(tren.kiep, may.kiep));
    hang('Cảnh giới', tenCg(tren) || '—', tenCg(may) || '—', cungKiep ? so(tren.ten ? tren.canhGioi : null, may.ten ? may.canhGioi : null) : null);
    hang('Năm', tren.ten && tren.nam != null ? String(tren.nam) : '—', may.ten && may.nam != null ? String(may.nam) : '—',
      cungKiep ? so(tren.ten ? tren.nam : null, may.ten ? may.nam : null) : null);
    hang('Từ', (noi.may || '?') + ' · ' + gioGon(noi.luc), (cfg().may || '—') + (chuaDay ? ' · chưa đẩy' : ''), null, chuaDay ? 'dbs-xung' : null);
    w.appendChild(g);
    w.appendChild(taoEl(d, 'div', 'dbs-loi', '⚠ Ghi đè save máy này (hoàn tác được)'));
    w.appendChild(taoEl(d, 'div', 'hud-phu', 'Giữ bản máy → lần đẩy sau ghi đè mây'));
    h.appendChild(w);
  }

  /* ── Panel ── */
  function veLai() { try { if (veLaiPanel) veLaiPanel(); } catch (e) { /* bỏ qua */ } }
  function mountPanel(host) {
    var doc0 = host.ownerDocument, kit = MOD.ui.kit, hien = [], moCai = false;
    var fTok = null, fMk = null, fMay = null;   // ô nhập của lần vẽ trước (giữ chữ đang gõ khi panel vẽ lại)
    function el(tag, cls, txt) { return taoEl(doc0, tag, cls, txt); }
    function nhap(type, val, ph, nhan) { var i = el('input', 'mod-kit-nhap dbs-nhap'); i.type = type; i.value = val || ''; i.placeholder = ph || ''; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('aria-label', nhan); return i; }
    function nut(text, kind, fn, dis) { var b = kit.button({ text: text, kind: kind || 'nho', disabled: !!dis, tip: dis && DANG ? 'Đang đồng bộ…' : undefined, onClick: fn }); hien.push(b); return b; }
    // ⓘ: bấm để mở / đóng dòng giải thích ngay dưới hàng chứa nó (dùng được trên cảm ứng).
    function nutI(text) {
      var b = el('button', 'dbs-i', 'ⓘ'), g = null;
      b.type = 'button'; b.setAttribute('aria-label', 'Giải thích'); b.setAttribute('aria-expanded', 'false');
      b.addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        if (g) { g.remove(); g = null; b.setAttribute('aria-expanded', 'false'); return; }
        var hang = b.parentNode; if (!hang || !hang.parentNode) return;
        g = el('div', 'hud-phu dbs-goi', text);
        hang.parentNode.insertBefore(g, hang.nextSibling);
        b.setAttribute('aria-expanded', 'true');
      });
      return b;
    }
    function o(input, nhan, goi, phu) {
      var r = el('div', 'dbs-dong'), n = el('div', 'dbs-nhan');
      n.appendChild(el('span', 'hud-phu', nhan));
      if (goi) n.appendChild(nutI(goi));
      if (phu) n.appendChild(phu);
      r.appendChild(n); r.appendChild(input);
      return r;
    }
    function veForm(c, daKetNoi, giu) {
      var f = el('div', 'dbs-form'), g = giu || {};
      var iT = fTok = nhap('password', g.token != null ? g.token : c.token, 'ghp_… / github_pat_…', 'Token');
      var iM = fMk = nhap('password', g.mk != null ? g.mk : c.matKhau, '≥ 6 ký tự', 'Mật khẩu');
      var iMay = fMay = nhap('text', g.may != null ? g.may : c.may, 'vd PC nhà', 'Tên máy');
      var a = el('a', null, 'Tạo token ↗'); a.href = TAO_TOKEN; a.target = '_blank'; a.rel = 'noopener noreferrer';
      f.appendChild(o(iT, 'Token', 'GitHub › Developer settings › Tokens (classic) · chỉ tick gist · lưu trên máy này', a));
      f.appendChild(o(iM, 'Mật khẩu', 'Mọi máy dùng chung 1 mật khẩu · ≥ 6 ký tự'));
      f.appendChild(o(iMay, 'Tên máy'));
      f.appendChild(el('div', 'dbs-loi', '⚠ Quên mật khẩu = mất bản mây'));
      var h = el('div', 'dbs-hang');
      h.appendChild(nut(daKetNoi ? 'Lưu' : 'Kết nối', daKetNoi ? 'nho' : 'chinh', function () {
        var c2 = cfg(), tokenMoi = iT.value.trim();
        if (tokenMoi !== c2.token) c2.gistId = '';
        c2.token = tokenMoi; c2.matKhau = iM.value; c2.may = iMay.value.trim() || tenMayMacDinh();
        if (!sanSang(c2)) { toast('Thiếu token / mật khẩu ≥6'); return; }
        luuCfg(c2); LOI = '';
        kiemTren(false).then(function (kq) { if (kq === 'chua_co') day('tay', false); });
      }, DANG));
      if (c.token) h.appendChild(nut('Quên thiết lập', 'nho', function () {
        MOD.ui.confirm({ title: 'Xóa thiết lập máy này?', text: 'Xóa token + mật khẩu khỏi máy này\n☁ Bản trên mây vẫn giữ', ok: 'Xóa' })
          .then(function (ok) { if (ok) { ghi('cfg', null); ghi('dong', null); XUNG = null; LOI = ''; fTok = fMk = fMay = null; ve(); } });
      }, DANG));
      f.appendChild(h);
      return f;
    }
    function ve() {
      var giu = fTok ? { token: fTok.value, mk: fMk.value, may: fMay.value } : null;
      hien.forEach(function (b) { try { if (b && b.destroy) b.destroy(); } catch (e) { /* bỏ qua */ } }); hien = [];
      fTok = fMk = fMay = null;
      host.replaceChildren(css);
      var c = cfg(), san = sanSang(c), dong = docJ('dong'), w = el('div', 'mod-kit dbs');
      host.appendChild(w);

      // Trạng thái: 1 dòng màu + icon, rồi tóm tắt lần đồng bộ cuối (hoặc 2 bản khi xung đột).
      var tt = el('div', 'dbs-tt'), tuMay = (XUNG && ((XUNG.noi && XUNG.noi.may) || (XUNG.tep && XUNG.tep.may))) || '?';
      var tth = !san ? ['dbs-loi', '●', 'Chưa kết nối'] : DANG ? ['dbs-dang', '⟳', 'Đang đồng bộ…'] : XUNG ? ['dbs-xung', '⚠', 'Mây mới hơn · từ ' + tuMay]
        : LOI ? ['dbs-loi', '⚠', 'Lỗi đồng bộ'] : ['dbs-ok', '●', 'Đã kết nối · ' + c.may];
      var b = el('b', tth[0]), ic = el('span', tth[1] === '⟳' ? 'dbs-xoay' : null, tth[1]);
      ic.setAttribute('aria-hidden', 'true'); b.appendChild(ic); b.appendChild(el('span', null, tth[2]));
      tt.appendChild(b);
      if (LOI) tt.appendChild(el('div', 'dbs-loi', LOI));
      if (san && XUNG) {
        tt.appendChild(el('div', null, '☁ ' + (XUNG.noi && XUNG.noi.tom ? moTaGon(XUNG.noi.tom) : gioGon(XUNG.tep && XUNG.tep.luc))));
        tt.appendChild(el('div', null, '💻 ' + moTaGon(tomTat(TT.state()))));
      } else if (san && dong) {
        tt.appendChild(el('div', 'hud-phu', (dong.kieu === 'lay' ? '▼ ' : '▲ ') + gioGon(dong.luc) + ' · ' + moTaGon(dong.tom)));
      }
      w.appendChild(tt);

      if (!san) { w.appendChild(veForm(c, false, giu)); return; }   // chưa thiết lập: chỉ hiện form

      var hang = el('div', 'dbs-hang');
      hang.appendChild(nut('▼ Lấy về', 'chinh', function () { kiemTren(false); }, DANG));
      if (XUNG) {
        hang.appendChild(nut('Ghi đè mây', 'nho', function () {
          MOD.ui.confirm({ title: 'Ghi đè mây?', text: '⚠ Bản mây (mới hơn) sẽ mất', ok: 'Ghi đè' }).then(function (ok) { if (ok) day('tay', true); });
        }, DANG));
      } else {
        hang.appendChild(nut('▲ Đẩy lên', 'nho', function () { day('tay', false); }, DANG));
      }
      if (docJ('truoc_nap')) hang.appendChild(nut('↶ Hoàn tác', 'nho', hoanTac, DANG));
      w.appendChild(hang);

      var hTd = el('div', 'dbs-hang');
      var tc = kit.checkbox({ label: 'Tự đồng bộ', checked: !!c.tuDong, onChange: function (v) { var c2 = cfg(); c2.tuDong = !!v; luuCfg(c2); } });
      hien.push(tc); hTd.appendChild(tc); hTd.appendChild(nutI('5 phút/lần · hỏi khi mở game'));
      w.appendChild(hTd);

      var chi = el('details', 'dbs-cai'); chi.open = moCai;
      chi.addEventListener('toggle', function () { moCai = chi.open; });
      chi.appendChild(el('summary', null, '⚙ Thiết lập'));
      chi.appendChild(veForm(c, true, giu));
      w.appendChild(chi);
    }
    var css = taoEl(doc0, 'style', null, CSS);   // nằm trong host, vẽ lại thì gắn lại đầu tiên
    veLaiPanel = ve;
    ve();
    return function () { veLaiPanel = null; hien.forEach(function (b) { try { if (b && b.destroy) b.destroy(); } catch (e) { /* bỏ qua */ } }); };
  }

  /* ── Đăng ký ── */
  function boot(tuTien, mod) {
    TT = tuTien; MOD = mod;
    mod.ui.addPanel({ id: 'dong_bo', title: 'Đồng Bộ Save', mount: mountPanel });
  }
  function ready(tuTien, mod) {
    TT = tuTien; MOD = mod;
    if (!TT.game || typeof TT.game.exportSave !== 'function' || typeof TT.game.importSave !== 'function') { log('Game không có exportSave / importSave: không đồng bộ được.'); return; }
    if (typeof crypto === 'undefined' || !crypto.subtle) { log('Trình duyệt không có WebCrypto (cần https): không đồng bộ được.'); return; }
    setTimeout(function () {
      var c = cfg();
      if (sanSang(c) && c.tuDong) kiemTren(true); else KIEM_DAU_XONG = true;
    }, 2500);
    setInterval(function () { day('dinh_ky', false); }, CHU_KY_DAY);
    var khiAn = function () { if (document.visibilityState === 'hidden') day('an', false); };
    document.addEventListener('visibilitychange', khiAn);
    window.addEventListener('pagehide', function () { day('an', false); });
  }

  (window.tuTienMods = window.tuTienMods || []).push({
    id: MOD_ID, name: 'Đồng Bộ Save', version: PHIEN_BAN, apiVersion: 1,
    author: 'Tai Nguyen Van',
    description: 'Đồng bộ save giữa các máy qua GitHub Gist riêng (mã hóa AES trên máy).',
    url: 'https://github.com/taivn-bean/van-kiep-tu-tien-mods',
    boot: boot, ready: ready
  });
})();
