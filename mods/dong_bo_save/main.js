/* Đồng Bộ Save · Tác giả: Tai Nguyen Van.
 * Đồng bộ save Vạn Kiếp Tu Tiên giữa các máy qua một GitHub Gist BÍ MẬT của chính người chơi.
 * - Lấy / nạp save bằng hàm chính thức của game: tuTien.game.exportSave() / importSave() (như nút Xuất / Nhập tệp lưu).
 * - Save được nén + mã hóa AES-GCM (khóa dẫn từ mật khẩu đồng bộ bằng PBKDF2) NGAY TRÊN MÁY trước khi gửi; GitHub chỉ thấy dữ liệu đã mã hóa.
 * - Chỉ gọi mạng tới api.github.com/gists (và raw của chính gist đó khi tệp lớn), credentials: 'omit'.
 * - Token GitHub, mật khẩu đồng bộ và trạng thái đồng bộ lưu ở localStorage khóa mod:dong_bo_save:* trên máy này.
 */
(function () {
  'use strict';
var PHIEN_BAN = '1.0.0';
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
  function gio(t) { try { return new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }); } catch (e) { return String(t); } }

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
    if (f && f.truncated && f.raw_url) { var r = await fetch(f.raw_url, { credentials: 'omit', cache: 'no-store' }); if (!r.ok) throw new Error('Không tải được tệp save lớn (' + r.status + ').'); nd = await r.text(); }
    var tep = null; try { tep = nd ? JSON.parse(nd) : null; } catch (e) { tep = null; }
    return { tep: tep, version: (g.history && g.history[0] && g.history[0].version) || '' };
  }

  /* ── Đẩy lên ── */
  // lyDo: 'tay' (bấm nút) | 'dinh_ky' | 'an' (ẩn / đóng tab). ep: ghi đè dù bản trên mây mới hơn (người chơi đã chọn).
  async function day(lyDo, ep) {
    var c = cfg();
    if (!sanSang(c) || DANG) return '';
    if (lyDo !== 'tay' && (!c.tuDong || !KIEM_DAU_XONG || XUNG)) return '';
    if (tuyetMenh()) { if (lyDo === 'tay') toast('Kiếp Tuyệt Mệnh: game không cho nạp lại, nên không đồng bộ.'); return ''; }
    var st = TT.state(); if (!st || !st.meta) return '';
    var bam = bamState(st), dong = docJ('dong') || {};
    if (!ep && lyDo !== 'tay' && bam === dong.bam) return 'khong_doi';
    DANG = true;
    try {
      var id = await layGistId();
      if (id && !ep) {
        var tren = await docGist(id);
        if (tren.tep && tren.version !== dong.version) {   // trên mây có bản mình chưa thấy (máy khác vừa đẩy)
          XUNG = { version: tren.version, tep: tren.tep };
          if (lyDo === 'tay') toast('Trên mây có bản mới hơn từ "' + (tren.tep.may || '?') + '". Chọn nạp hoặc ghi đè trong panel Đồng Bộ.');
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
      if (lyDo === 'tay') toast('Đã đẩy save lên mây.');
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
    if (!sanSang(c) || DANG) return '';
    DANG = true;
    var tren, noi;
    try {
      var id = await layGistId();
      if (!id) { if (!tuDong) toast('Chưa có bản nào trên mây. Bấm "Đẩy lên ngay" ở máy có save mới nhất.'); return 'chua_co'; }
      tren = await docGist(id);
      if (!tren.tep) return 'trong';
      var dong = docJ('dong') || {};
      if (tren.version && tren.version === dong.version) { if (!tuDong) toast('Máy này đã có bản mới nhất.'); return 'trung'; }
      noi = await giaiMa(tren.tep, c.matKhau);
    } catch (e) {
      LOI = 'Kiểm bản trên mây lỗi: ' + loiCua(e); log(LOI); if (!tuDong) toast(LOI);
      return 'loi';
    } finally { DANG = false; KIEM_DAU_XONG = true; veLai(); }
    return hoiNap(noi, tren.version);
  }
  async function hoiNap(noi, version) {
    if (tuyetMenh()) { toast('Đang trong kiếp Tuyệt Mệnh: game không cho nạp bản lưu khác.'); return 'tuyet_menh'; }
    var st = TT.state(), dong = docJ('dong') || {};
    var chuaDay = !!dong.bam && bamState(st) !== dong.bam;
    XUNG = { version: version, noi: noi };
    veLai();
    var ok = await MOD.ui.confirm({
      title: 'Có bản save mới hơn trên mây',
      text: 'Trên mây: ' + moTa(noi.tom) + ' · đẩy từ "' + (noi.may || '?') + '" lúc ' + gio(noi.luc) + '.\n' +
        'Máy này: ' + moTa(tomTat(st)) + '.\n' +
        (chuaDay || !dong.version ? 'Máy này có tiến trình chưa đẩy lên: nạp bản trên mây sẽ thay thế (vẫn hoàn tác được trong panel Đồng Bộ).\n' : '') +
        'Không nạp: giữ bản máy này; lần đẩy sau sẽ ghi đè bản trên mây.',
      ok: 'Nạp bản trên mây'
    });
    if (!ok) {
      var d2 = docJ('dong') || {}; d2.version = version; ghiJ('dong', d2);   // coi như đã xem bản này: lần đẩy sau được ghi đè
      XUNG = null; veLai();
      return 'giu';
    }
    return nap(noi, version);
  }
  function nap(noi, version) {
    try {
      try { var cu = TT.game.exportSave(); if (cu) ghiJ('truoc_nap', { luc: Date.now(), tom: tomTat(TT.state()), save: cu }); } catch (e) { log('Không sao lưu được save cũ: ' + loiCua(e)); }
      var loi = TT.game.importSave(noi.save);
      if (loi) throw new Error(loi);
      ghiJ('dong', { luc: noi.luc, version: version, bam: bamState(TT.state()), may: noi.may, tom: noi.tom, kieu: 'lay' });
      XUNG = null; LOI = '';
      log('Đã nạp save từ "' + noi.may + '" (' + moTa(noi.tom) + ').');
      toast('Đã nạp bản save mới nhất (' + moTa(noi.tom) + ').');
      return 'da_nap';
    } catch (e) {
      LOI = 'Nạp lỗi: ' + loiCua(e); log(LOI); toast(LOI);
      return 'loi';
    } finally { veLai(); }
  }
  async function hoanTac() {
    var b = docJ('truoc_nap');
    if (!b || !b.save) { toast('Không có bản để hoàn tác.'); return; }
    var ok = await MOD.ui.confirm({ title: 'Hoàn tác lần nạp?', text: 'Nạp lại save của máy này trước lần nạp từ mây (' + moTa(b.tom) + ', lúc ' + gio(b.luc) + ').', ok: 'Hoàn tác' });
    if (!ok) return;
    var loi = TT.game.importSave(b.save);
    if (loi) { toast('Hoàn tác lỗi: ' + loi); return; }
    ghi('truoc_nap', null);
    var d = docJ('dong') || {}; d.bam = ''; ghiJ('dong', d);   // tiến trình khác bản đã đồng bộ: lần đẩy sau sẽ hỏi nếu mây mới hơn
    toast('Đã hoàn tác về save trước lần nạp.');
    veLai();
  }

  /* ── Panel ── */
  function veLai() { try { if (veLaiPanel) veLaiPanel(); } catch (e) { /* bỏ qua */ } }
  function mountPanel(host) {
    var doc0 = host.ownerDocument, kit = MOD.ui.kit, hien = [];
    function el(tag, cls, txt) { var e = doc0.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
    function o(input, nhan) { var r = el('label', 'dbs-dong'); r.appendChild(el('span', 'hud-phu', nhan)); r.appendChild(input); return r; }
    function nhap(type, val, ph) { var i = el('input', 'mod-kit-nhap dbs-nhap'); i.type = type; i.value = val || ''; i.placeholder = ph || ''; i.autocomplete = 'off'; i.spellcheck = false; return i; }
    function nut(text, kind, fn, dis) { var b = kit.button({ text: text, kind: kind || 'nho', disabled: !!dis, onClick: fn }); hien.push(b); return b; }
    function ve() {
      hien.forEach(function (b) { try { if (b && b.destroy) b.destroy(); } catch (e) { /* bỏ qua */ } }); hien = [];
      host.replaceChildren(css);
      var c = cfg(), dong = docJ('dong'), w = el('div', 'mod-kit dbs');
      host.appendChild(w);
      var st = el('div', 'dbs-tt');
      st.appendChild(el('b', null, !sanSang(c) ? 'Chưa thiết lập' : DANG ? 'Đang đồng bộ…' : XUNG ? 'Trên mây có bản mới hơn' : 'Đã kết nối'));
      if (dong) st.appendChild(el('div', 'hud-phu', (dong.kieu === 'lay' ? 'Lấy về' : 'Đẩy lên') + ' lần cuối: ' + gio(dong.luc) + ' · ' + moTa(dong.tom)));
      if (XUNG) st.appendChild(el('div', 'dbs-canh', 'Bản trên mây từ "' + ((XUNG.noi && XUNG.noi.may) || (XUNG.tep && XUNG.tep.may) || '?') + '" mới hơn bản máy này đã đồng bộ.'));
      if (LOI) st.appendChild(el('div', 'dbs-loi', LOI));
      w.appendChild(st);

      var hang = el('div', 'dbs-hang');
      hang.appendChild(nut('Lấy bản mới nhất', 'chinh', function () { kiemTren(false); }, !sanSang(c) || DANG));
      hang.appendChild(nut('Đẩy lên ngay', 'nho', function () { day('tay', false); }, !sanSang(c) || DANG));
      w.appendChild(hang);
      if (XUNG) {
        var h2 = el('div', 'dbs-hang');
        h2.appendChild(nut('Ghi đè bằng bản máy này', 'nho', function () {
          MOD.ui.confirm({ title: 'Ghi đè bản trên mây?', text: 'Bản trên mây (mới hơn) sẽ bị thay bằng save của máy này.', ok: 'Ghi đè' }).then(function (ok) { if (ok) day('tay', true); });
        }, DANG));
        w.appendChild(h2);
      }
      if (docJ('truoc_nap')) { var h3 = el('div', 'dbs-hang'); h3.appendChild(nut('Hoàn tác lần nạp', 'nho', hoanTac, DANG)); w.appendChild(h3); }

      var tc = kit.checkbox({ label: 'Tự đồng bộ (đẩy mỗi 5 phút khi có thay đổi, hỏi khi mở game)', checked: !!c.tuDong, onChange: function (v) { var c2 = cfg(); c2.tuDong = !!v; luuCfg(c2); } });
      hien.push(tc); w.appendChild(tc);

      var chi = el('details', 'dbs-cai'); if (!sanSang(c)) chi.open = true;
      chi.appendChild(el('summary', null, 'Thiết lập'));
      var iToken = nhap('password', c.token, 'ghp_… hoặc github_pat_…'), iMk = nhap('password', c.matKhau, 'ít nhất 6 ký tự'), iMay = nhap('text', c.may, 'vd PC nhà, Mac');
      chi.appendChild(o(iToken, 'Token GitHub (quyền gist)'));
      chi.appendChild(o(iMk, 'Mật khẩu đồng bộ (giống nhau trên mọi máy)'));
      chi.appendChild(o(iMay, 'Tên máy này'));
      var hd = el('div', 'hud-phu dbs-hd');
      hd.appendChild(doc0.createTextNode('Tạo token: GitHub → Settings → Developer settings → Tokens (classic) → chỉ tick "gist". Mở nhanh: '));
      var a = el('a', null, 'github.com/settings/tokens/new'); a.href = TAO_TOKEN; a.target = '_blank'; a.rel = 'noopener noreferrer'; hd.appendChild(a);
      hd.appendChild(doc0.createTextNode('. Token và mật khẩu chỉ lưu trong trình duyệt máy này. Quên mật khẩu đồng bộ thì không mở được bản trên mây.'));
      chi.appendChild(hd);
      var h4 = el('div', 'dbs-hang');
      h4.appendChild(nut('Lưu & kết nối', 'chinh', function () {
        var c2 = cfg(), tokenMoi = iToken.value.trim();
        if (tokenMoi !== c2.token) c2.gistId = '';
        c2.token = tokenMoi; c2.matKhau = iMk.value; c2.may = iMay.value.trim() || tenMayMacDinh();
        if (!sanSang(c2)) { toast('Cần token và mật khẩu đồng bộ (ít nhất 6 ký tự).'); return; }
        luuCfg(c2); LOI = '';
        kiemTren(false).then(function (kq) { if (kq === 'chua_co') day('tay', false); });
      }, DANG));
      if (c.token) h4.appendChild(nut('Quên thiết lập', 'nho', function () {
        MOD.ui.confirm({ title: 'Xóa thiết lập đồng bộ trên máy này?', text: 'Xóa token, mật khẩu và trạng thái đồng bộ khỏi trình duyệt này. Bản trên GitHub vẫn giữ nguyên.', ok: 'Xóa' })
          .then(function (ok) { if (ok) { ghi('cfg', null); ghi('dong', null); XUNG = null; LOI = ''; ve(); } });
      }, DANG));
      chi.appendChild(h4);
      w.appendChild(chi);
    }
    var css = doc0.createElement('style');   // nằm trong host, vẽ lại thì gắn lại đầu tiên
    {
      css.textContent ='.dbs{display:flex;flex-direction:column;gap:8px;font-size:calc(13px * var(--co-chu, 1))}' +
        '.dbs-tt b{color:var(--chu-do)}.dbs-canh{color:var(--cam-do)}.dbs-loi{color:var(--chu-do)}' +
        '.dbs-hang{display:flex;flex-wrap:wrap;gap:6px}.dbs-dong{display:flex;flex-direction:column;gap:2px;margin-top:6px}' +
        '.dbs-nhap{width:100%;text-align:left!important;padding:2px 6px!important}.dbs-cai summary{cursor:pointer;color:var(--muc-nhat)}.dbs-hd{margin-top:6px}' +
        '.dbs-hd a{color:var(--chu-do)}';
    }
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
