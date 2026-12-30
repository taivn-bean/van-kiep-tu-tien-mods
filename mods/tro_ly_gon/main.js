/* Trợ Lý Gọn · Tác giả: Tai Nguyen Van. Dựa trên "Vạn Kiếp Tu Tiên Tool · Trợ Lý" (xem README của repo, mục Ghi công).
 * Mod cho Vạn Kiếp Tu Tiên (apiVersion 1): cài file .zip ở Cấu hình → Mods.
 * Toàn bộ phép tính gọi lõi game qua window.tuTien.core (tên hàm gốc, không dò regex). */
(function () { // bọc để Nạp lại nhiều lần không báo khai báo trùng
var PHIEN_BAN = '1.4.0';
(window.tuTienMods ??= []).push({
  id: 'tro_ly_gon',
  name: 'Trợ Lý Gọn',
  version: PHIEN_BAN,
  author: 'Tai Nguyen Van',
  apiVersion: 1,
  ready(tt, mod) {
    function chay(tt, mod) {
    const vkxT0 = performance.now(), vkxMocL = [];   // 8.4.2-thu.7: đo thời gian khởi động (console.info [VKX] khởi động)
    const vkxMoc = (n) => { try { const ms = Math.round(performance.now() - vkxT0); vkxMocL.push(n + " " + ms); if (n === "xong") console.info("[VKX] khởi động", ms + " ms", "(" + vkxMocL.join(" · ") + ")"); } catch (e) { /* bỏ qua */ } };
    try { (function (TT, MOD) { 
  var gWin = window;
  var TOOL_VER = PHIEN_BAN;
  if (gWin.__vkxMerged) {
    try { gWin.__vkxMerged.open(); } catch (e) {}
    // 8.7.1-thu.6: nạp lại mod không F5 mà số bản khác: bản cũ vẫn chạy (không tự dọn: nhiều listener), nhắc F5 thay vì lặng lẽ mở bản cũ
    try {
      if (gWin.__vkxVer && gWin.__vkxVer !== TOOL_VER) {
        var nhac = 'Đã nạp bản ' + TOOL_VER + ' nhưng trang vẫn chạy bản ' + gWin.__vkxVer + '. Tải lại trang (F5) để dùng bản mới.';
        console.warn('[Trợ Lý] ' + nhac);
        if (typeof gWin.__vkxMerged.notify === 'function') gWin.__vkxMerged.notify(nhac, 15000);
      }
    } catch (e) {}
    return;
  }
  // ═════════════ VIỆC CHẠY NGẦM: BẢNG, CÔNG TẮC "TẮT HẲN", ĐO TẢI (8.7.1-thu.3) ═════════════
  // Các việc tự nghe state/đồng hồ dù cửa sổ Tool đóng. Mỗi việc có id trong bảng; id bị tắt (localStorage mod:van_kiep_tro_ly:tat, mảng id, đọc một lần lúc nạp) thì KHÔNG đăng ký gì.
  // nen: true = Auto/ghi sổ cần chạy cả khi trang ẩn; nhe: true = nằm trong "Chế độ nhẹ" (gợi ý ngầm, không phải Auto).
  const VKX_NEN = [
    { id: 'bando', ten: 'Lớp đánh dấu sự kiện trên bản đồ', nhom: 'Bản đồ', nhe: true, mo_ta: 'Quét sự kiện và nơi đặc biệt mỗi 2 giây và mỗi lần state đổi để vẽ chấm lên bản đồ game.' },
    { id: 'dg', ten: 'Ghi nhớ danh mục đấu giá', nhom: 'Kiếm Lời', nhe: true, mo_ta: 'Mỗi lần state đổi, xem nhà đấu giá và ghi danh mục vào bộ nhớ để Đấu Giá ước xác suất.' },
    { id: 'sdbao', ten: 'Báo săn đồ (báo ngầm)', nhom: 'Kiếm Lời', nhe: true, mo_ta: 'Sau mỗi lần state đổi, xem tiệm/đấu giá/sự kiện đang mở để báo món bạn đang săn.' },
    { id: 'skdlg', ten: 'Kết quả dưới nút lựa chọn sự kiện', nhom: 'Tra Cứu', nhe: true, nen: true, mo_ta: 'Vẽ dòng "kết quả" dưới nút lựa chọn trong hộp sự kiện của game (theo dõi thay đổi giao diện khi có sự kiện).' },
    { id: 'skkq', ten: 'Đối chiếu dự đoán sự kiện', nhom: 'Tra Cứu', nhe: true, nen: true, mo_ta: 'Chụp tỉ lệ dự đoán mỗi lần state đổi, ghi lại khi bạn chọn để so với kết quả thật.' },
    { id: 'bossdb', ten: 'Báo boss rơi dị bảo', nhom: 'Tra Cứu', nhe: true, mo_ta: 'Boss có tỉ lệ rơi dị bảo xuất hiện trên bản đồ thì hiện thông báo (bấm để mở tab Dị Bảo).' },
    { id: 'qt', ten: 'Theo dõi sự kiện quan tâm', nhom: 'Tra Cứu', nhe: true, mo_ta: 'Khi đổi tháng/di chuyển/state đổi, quét sự kiện đang có để báo cái bạn đã đánh dấu quan tâm.' },
    { id: 'gyt', ten: 'Báo nổi gợi ý lượt trận', nhom: 'Đột Phá', nhe: true, mo_ta: 'Khi dock Mod đóng, tính gợi ý lượt đánh và báo nổi (mặc định tắt trong cấu hình).' },
    { id: 'thu', ten: 'Sổ thu được theo nguồn', nhom: 'Nhân Vật', nen: true, mo_ta: 'Ghi mỗi lần nhận vật phẩm để thống kê nguồn thu.' },
    { id: 'bc', ten: 'Auto phá bình cảnh', nhom: 'Tự Động', nen: true, auto: true, mo_ta: 'Mỗi 20 giây xem có kẹt ải bình cảnh để dùng đan / yêu tài phá một phần ải (chỉ làm việc khi bạn bật).' },
    { id: 'sd', ten: 'Auto săn đồ', nhom: 'Tự Động', nen: true, auto: true, mo_ta: 'Nghe state và đồng hồ 4 giây để tự mua món săn (chỉ làm việc khi bạn bật).' },
    { id: 'skauto', ten: 'Auto Sự Kiện', nhom: 'Tự Động', nen: true, auto: true, mo_ta: 'Nghe state và đồng hồ 4 giây để tự chọn trong sự kiện (chỉ làm việc khi bạn bật).' }
  ];
  const VKX_NEN_KEY = 'mod:van_kiep_tro_ly:tat';
  const nenDocTat = () => { try { const a = JSON.parse(localStorage.getItem(VKX_NEN_KEY) || '[]'); return Array.isArray(a) ? a.filter((x) => typeof x === 'string') : []; } catch (e) { return []; } };
  const VKX_TAT = new Set(nenDocTat());
  const VKX_DO = {};
  const NEN_GIU = new Set(['bossdb', 'skauto', 'dagap']);
  const nenTat = (id) => VKX_TAT.has(id) || !NEN_GIU.has(id);
  function nenGhi(id, ms, dem) {
    const o = VKX_DO[id] || (VKX_DO[id] = { lan: 0, ms: 0, max: 0, bo: 0 });
    if (dem === 'bo') { o.bo++; return; }
    if (dem) o.lan++;
    o.ms += ms; if (ms > o.max) o.max = ms;
  }
  function nenDo(id, fn) { const t = performance.now(); try { return fn(); } finally { nenGhi(id, performance.now() - t, false); } } // đo phần nặng thật (chỉ cộng ms, không cộng lần)
  function nenBoc(id, fn) {
    const m = VKX_NEN.find((x) => x.id === id);
    return function () {
      if (document.hidden && !(m && m.nen)) { nenGhi(id, 0, 'bo'); return; }
      const t = performance.now();
      try { return fn.apply(this, arguments); } catch (e) { vkxLoi('nền:' + id, e); throw e; } finally { nenGhi(id, performance.now() - t, true); }
    };
  }
  // 8.9.2-thu.5: sổ "lỗi Tool đã bắt" (≤ 50 mục, mỗi nhãn chỉ console.warn một lần), hiện ở tab Báo Lỗi
  const VKX_LOI_BO = [], VKX_LOI_NHAN = new Set();
  function vkxLoi(nhan, e) {
    try {
      const m = (e && e.message) || String(e), st = String((e && e.stack) || '').split('\n').slice(1, 2).join('').trim();
      VKX_LOI_BO.push({ gio: new Date().toLocaleTimeString('vi-VN'), nhan: String(nhan), msg: String(m).slice(0, 300), stack: st.slice(0, 200) });
      if (VKX_LOI_BO.length > 50) VKX_LOI_BO.shift();
      if (!VKX_LOI_NHAN.has(nhan)) { VKX_LOI_NHAN.add(nhan); console.warn('[VKX lỗi bỏ qua] ' + nhan, e); }
    } catch (x) { /* sổ lỗi không được gây lỗi */ }
  }
  const nenRong = function () { /* việc đã tắt hẳn: không đăng ký gì */ };
  function nenSub(id, fn) { if (nenTat(id) || typeof TT.subscribe !== 'function') return nenRong; return TT.subscribe(nenBoc(id, fn)); }
  function nenOn(id, ev, fn) { if (nenTat(id) || typeof TT.on !== 'function') return nenRong; return TT.on(ev, nenBoc(id, fn)); }
  function nenInt(id, fn, ms) { if (nenTat(id)) return 0; return setInterval(nenBoc(id, fn), ms); }

    var GAME_CSS = "/* ═════ TRỢ LÝ GỌN · CHỈ MỘT GIAO DIỆN: THEO GAME ═════\n   Cửa sổ mang lớp hud-khung của game: nền giấy, viền mực, phông, cỡ chữ (--co-chu), nút, ô chọn, ô tích đều lấy từ CSS game.\n   Ở đây chỉ còn bố cục và các chi tiết game không có sẵn (thẻ, bảng, thanh tiến độ), vẽ theo đúng luật của game. */\n#vkx-win, #vkx-fab, #vkx-toast {\n  --bg:var(--giay); --bg2:#ffffff40; --bg3:#ffffff80; --line:var(--vien-trong); --txt:var(--muc); --mut:var(--muc-nhat);\n  --acc:var(--chu-do); --acc2:var(--vang-kim); --ink:var(--giay); --ok:var(--ngoc-luc); --bad:var(--chu-do); --warn:var(--cam-do);\n  --glow:transparent; --shade:#2b2b2b33; --hi:#7a1f1a12;\n}\n#vkx-win *, #vkx-win *::before, #vkx-win *::after { box-sizing:border-box; }\n\n/* nút mở nổi */\n#vkx-fab { position:fixed; right:14px; bottom:190px; z-index:14; width:40px; height:40px; display:none; cursor:pointer;\n  color:var(--chu-do); background:var(--nen-hud); border:1px solid var(--vien-muc); outline:1px solid var(--vien-trong); outline-offset:-4px;\n  border-radius:1px; box-shadow:0 2px 10px #2b2b2b33; font-size:20px; line-height:1; }\n#vkx-fab:hover { background:#7a1f1a12; border-color:var(--chu-do); }\n@media (min-width:721px){ #vkx-fab { bottom:24px; right:24px; } }\n\n/* cửa sổ (hud-khung lo nền, viền, phông) */\n#vkx-win.hud-khung { position:fixed; top:16px; right:16px; width:460px; max-width:calc(100vw - 16px); height:min(88vh,800px); max-height:min(88vh,800px);\n  z-index:12; display:none; flex-direction:column; overflow:hidden; padding:6px 4px 4px; color:var(--muc); }\n#vkx-win.hud-khung.open { display:flex; }\n#vkx-win.vkx-m.hud-khung { left:0 !important; right:0 !important; width:auto !important; max-width:100vw !important; border-width:0; outline-offset:-3px; }\n#vkx-win.vkx-tach.hud-khung { position:fixed !important; border:0 !important; outline:0 !important; box-shadow:none !important; }\n#vkx-win.vkx-tach .vkx-resize, #vkx-win.vkx-tach #vkx-close { display:none !important; }\n\n/* đầu cửa sổ: như tiêu đề hộp thoại của game */\n.vkx-hd { display:flex; align-items:center; gap:8px; padding:2px 8px 6px 10px; margin:0 4px; border-bottom:1px solid var(--vien-muc); cursor:grab; user-select:none; -webkit-user-select:none; touch-action:none; }\n.vkx-hd:active { cursor:grabbing; }\n#vkx-win.vkx-m .vkx-hd { cursor:default; touch-action:auto; }\n.vkx-logo { flex:0 0 26px; width:26px; height:26px; display:grid; place-items:center; color:var(--giay); background:var(--chu-do);\n  box-shadow:inset 0 0 0 2px var(--chu-do),inset 0 0 0 3px #f0e9d6bf; font-size:15px; line-height:1; }\n.vkx-ttl { flex:1; min-width:0; display:flex; align-items:baseline; flex-wrap:wrap; gap:0 8px; line-height:1.25; }\n.vkx-ttl b { font-size:calc(16px * var(--co-chu, 1)); font-weight:700; letter-spacing:.12em; color:var(--chu-do); white-space:nowrap; }\n.vkx-ttl span, .vkx-ver { font-style:normal; color:var(--muc-nhat); font-size:calc(11px * var(--co-chu, 1)); }\n#vkx-win.vkx-xs .vkx-ttl span, #vkx-win.vkx-land .vkx-ver { display:none; }\n#vkx-win .vkx-ib { flex:0 0 auto; min-width:26px; height:26px; padding:0 6px; line-height:1; }\n#vkx-win .vkx-ib.x:hover:not(:disabled) { color:var(--chu-do); }\n/* nút của bản gốc không dùng ở bản gọn */\n#vkx-win #vkx-theme, #vkx-win #vkx-zoom, #vkx-win #vkx-find, #vkx-win #vkx-log, #vkx-win #vkx-tach, #vkx-win .vkx-seg,\n#vkx-q, #vkx-tree, #vkx-hint, #vkx-ch, #vkx-zpop, #vkx-fpop { display:none !important; }\n\n/* mục và thẻ: thanh tab như .ui-tabs của game */\n.vkx-sec { display:none; flex:1; min-height:0; flex-direction:column; }\n.vkx-sec.on { display:flex; }\n.vkx-tabbar { order:1; display:flex; align-items:flex-end; gap:6px; padding:4px 8px 0; }\n.vkx-subbar { order:2; padding:0 8px; }\n#vkx-sec-tl > .vkx-scroll { order:3; }\n#vkx-groups, #vkx-tabs { flex:1; display:flex; gap:0; overflow-x:auto; scrollbar-width:none; border-bottom:1px solid var(--vien-muc);\n  touch-action:pan-x pinch-zoom; overscroll-behavior-x:contain; -webkit-overflow-scrolling:touch; }\n#vkx-groups::-webkit-scrollbar, #vkx-tabs::-webkit-scrollbar { display:none; }\n#vkx-tabs { border-bottom-color:var(--vien-trong); margin-top:2px; }\n#vkx-win #vkx-groups button, #vkx-win #vkx-tabs button { flex:0 0 auto; background:transparent; border:0; border-bottom:2px solid transparent; margin-bottom:-1px;\n  box-shadow:none; padding:3px 14px; white-space:nowrap; color:var(--muc-nhat); }\n#vkx-win #vkx-groups button { font-size:calc(13px * var(--co-chu, 1)); letter-spacing:.06em; }\n#vkx-win #vkx-groups button:hover:not(:disabled), #vkx-win #vkx-tabs button:hover:not(:disabled) { background:transparent; color:var(--chu-do); }\n#vkx-win #vkx-groups button.on, #vkx-win #vkx-tabs button.on { border-bottom-color:var(--chu-do); font-weight:700; color:var(--muc); }\n#vkx-win #vk-rf { flex:0 0 auto; min-width:24px; height:24px; padding:0 6px !important; margin:0 0 3px !important; line-height:1; }\n\n/* vùng nội dung cuộn */\n.vkx-scroll { flex:1; min-height:0; overflow-y:auto; overflow-x:hidden; overflow-wrap:break-word; padding:8px 8px 16px; overscroll-behavior:contain;\n  -webkit-overflow-scrolling:touch; touch-action:manipulation; scrollbar-width:thin; }\n#vkx-win:not(.vkx-m) .vkx-scroll { margin-right:4px; }\n\n/* tay nắm đổi kích thước */\n.vkx-resize { position:absolute; z-index:30; display:block; touch-action:none; user-select:none; -webkit-user-select:none; }\n.vkx-resize.n, .vkx-resize.s { left:14px; right:14px; height:7px; cursor:ns-resize; }\n.vkx-resize.n { top:0; } .vkx-resize.s { bottom:0; }\n.vkx-resize.e, .vkx-resize.w { top:14px; bottom:14px; width:7px; cursor:ew-resize; }\n.vkx-resize.e { right:0; } .vkx-resize.w { left:0; }\n.vkx-resize.ne, .vkx-resize.nw, .vkx-resize.se, .vkx-resize.sw { width:14px; height:14px; }\n.vkx-resize.ne { top:0; right:0; cursor:nesw-resize; } .vkx-resize.nw { top:0; left:0; cursor:nwse-resize; }\n.vkx-resize.se { bottom:0; right:0; cursor:nwse-resize; } .vkx-resize.sw { bottom:0; left:0; cursor:nesw-resize; }\n#vkx-win.vkx-m .vkx-resize { display:none !important; }\n\n/* thông báo nổi: khung hud của game */\n#vkx-toast { position:fixed; left:50%; bottom:26px; transform:translate(-50%,16px); z-index:300; max-width:min(92vw,520px);\n  padding:7px 14px; color:var(--muc); background:var(--nen-hud); border:1px solid var(--vien-muc); outline:1px solid var(--vien-trong); outline-offset:-4px;\n  border-radius:1px; box-shadow:0 2px 10px #2b2b2b33; font-size:calc(13px * var(--co-chu, 1)); line-height:1.5; opacity:0; pointer-events:none; transition:opacity .2s,transform .2s; }\n#vkx-toast.on { opacity:1; transform:translate(-50%,0); }\n#vkx-toast:not(.on) { pointer-events:none !important; }\n\n/* ── thành phần trong nội dung ── */\n#vkx-win h3 { margin:0 0 6px; font-size:calc(14px * var(--co-chu, 1)); font-weight:700; letter-spacing:.06em; color:var(--chu-do); }\n#vkx-win .vk-card { margin:0 0 8px; padding:8px 10px; background:#ffffff40; border:1px solid var(--vien-trong); }\n#vkx-win details.vk-card > summary, #vkx-win details > summary { cursor:pointer; }\n#vkx-win .vk-mu { color:var(--muc-nhat); }\n#vkx-win .vk-ok { color:var(--ngoc-luc); font-weight:700; }\n#vkx-win .vk-bad { color:var(--chu-do); font-weight:700; }\n#vkx-win .vk-warn { color:var(--cam-do); }\n#vkx-win .vk-row { display:flex; justify-content:space-between; gap:10px; padding:3px 0; border-bottom:1px dotted var(--vien-trong); }\n#vkx-win .vk-row:last-child { border-bottom:0; }\n#vkx-win .vk-row > b { min-width:0; text-align:right; overflow-wrap:anywhere; }\n#vkx-win .vk-btn { margin:3px 6px 3px 0; }\n#vkx-win .vk-btn:not(.sec):not(.vkx-ib) { font-weight:700; letter-spacing:.08em; color:var(--giay); background:var(--chu-do); border-color:var(--chu-do);\n  box-shadow:inset 0 0 0 2px var(--chu-do),inset 0 0 0 3px #f0e9d6bf; }\n#vkx-win .vk-btn:not(.sec):hover:not(:disabled) { color:var(--giay); background:#5e1713; border-color:#5e1713; box-shadow:inset 0 0 0 2px #5e1713,inset 0 0 0 3px #f0e9d6e6; }\n#vkx-win .vk-btn:not(.sec):disabled { color:var(--muc-nhat); background:transparent; border-color:var(--vien-hud); box-shadow:none; }\n#vkx-win .vk-btn.on { color:var(--chu-do); border-color:var(--chu-do); background:#7a1f1a12; }\n#vkx-win select, #vkx-win .vk-sel { max-width:100%; }\n#vkx-win input[type=text], #vkx-win input[type=search], #vkx-win textarea { padding:1px 6px; font:inherit; color:inherit; border:1px solid var(--vien-hud); background:#ffffff80; border-radius:0; max-width:100%; }\n#vkx-win input[type=text]:focus, #vkx-win textarea:focus, #vkx-win select:focus { outline:none; border-color:var(--chu-do); }\n#vkx-win label { cursor:pointer; }\n#vkx-win table.vk-t { width:100%; border-collapse:collapse; }\n#vkx-win table.vk-t th { padding:3px 5px; text-align:left; font-weight:600; color:var(--muc-nhat); font-size:calc(12px * var(--co-chu, 1)); border-bottom:1px solid var(--vien-muc); }\n#vkx-win table.vk-t td { padding:3px 5px; text-align:left; vertical-align:top; border-bottom:1px dotted var(--vien-trong); }\n#vkx-win table.vk-t tr:last-child td { border-bottom:0; }\n#vkx-win .vk-bar { height:10px; margin:6px 0; padding:1px; background:#2b2b2b1a; border:1px solid var(--vien-hud); overflow:hidden; }\n#vkx-win .vk-bar i { display:block; height:100%; width:0; background:linear-gradient(90deg,rgba(122,31,26,.55),var(--chu-do)); transition:width .15s; }\n#vkx-win .vk-err { padding:8px 10px; color:var(--muc); background:#7a1f1a12; border:1px solid var(--chu-do); }\n#vkx-win .vk-lg { display:flex; align-items:center; gap:8px; padding:2px 0; }\n#vkx-win .vk-sw { flex:0 0 22px; width:22px; height:22px; display:inline-flex; align-items:center; justify-content:center; color:#fff; font-weight:700; }\n#vkx-win .vk-dibao-actions { margin-top:8px; display:flex; gap:6px; flex-wrap:wrap; }\n#vkx-win .tc-lk, #vkx-win a { color:var(--chu-do); text-decoration:underline; text-underline-offset:2px; cursor:pointer; }\n#vkx-win .tc-sb { display:flex; align-items:center; gap:6px; padding:0 6px; border:1px solid var(--vien-hud); background:#ffffff80; }\n#vkx-win .tc-sb input { flex:1; min-width:0; border:0 !important; background:none !important; }\n#vkx-win hr { border:0; border-top:1px solid var(--vien-trong); }\n#vkx-win ul, #vkx-win ol { padding-left:18px; }\n\n/* ẩn câu giải thích phụ (nút ⓘ). Dữ liệu (lớp vk-mu) luôn hiện */\n#vkx-win.vkx-an-chu .vkx-meo { display:none !important; }\n\n/* thẻ Đề Xuất */\n#vkx-win .dx-hang { display:flex; flex-wrap:wrap; gap:4px; align-items:center; }\n#vkx-win .dx-tag { display:inline-block; padding:0 6px; font-size:calc(11px * var(--co-chu, 1)); line-height:1.5; white-space:nowrap; color:var(--muc); background:#ffffff80; border:1px solid var(--vien-hud); }\n#vkx-win .dx-tag.do { color:var(--chu-do); border-color:var(--chu-do); }\n#vkx-win .dx-tag.tot { color:var(--ngoc-luc); border-color:var(--ngoc-luc); }\n#vkx-win .dx-tag.xau { color:var(--cam-do); border-color:var(--cam-do); }\n#vkx-win .dx-tv { margin-top:6px; display:block; font-size:calc(12px * var(--co-chu, 1)); }\n#vkx-win .dx-cg { margin:0 0 8px; }\n#vkx-win .dx-cg .vk-btn { margin:0; }\n#vkx-win .dx-chu { margin-left:auto; font-size:calc(11px * var(--co-chu, 1)); }\n#vkx-win .dx-huong > summary { display:flex; justify-content:space-between; align-items:center; gap:8px; list-style:none; }\n#vkx-win .dx-huong > summary::-webkit-details-marker { display:none; }\n#vkx-win .dx-diem { flex:0 0 auto; min-width:44px; padding:0 4px; text-align:center; font-weight:700; color:var(--chu-do); border:1px solid var(--vien-hud);\n  background:linear-gradient(90deg,#7a1f1a26 var(--d),transparent var(--d)); }\n#vkx-win .dx-ly { margin:6px 0 2px; }\n#vkx-win .dx-nhom { margin-top:6px; }\n#vkx-win .dx-nhom > b { display:block; margin-bottom:2px; font-weight:600; color:var(--muc-nhat); font-size:calc(12px * var(--co-chu, 1)); }\n#vkx-win .dx-mon { display:flex; align-items:center; gap:6px; padding:2px 0; border-bottom:1px dotted var(--vien-trong); }\n#vkx-win .dx-mon .dx-ten { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }\n#vkx-win .dx-mon.co .dx-ten { text-decoration:underline dotted; }\n#vkx-win .dx-ph { flex:0 0 auto; padding:0 4px; border:1px solid currentColor; color:var(--muc-nhat); font-size:calc(10.5px * var(--co-chu, 1)); }\n#vkx-win .dx-ph.pham-2 { color:var(--pham-2); } #vkx-win .dx-ph.pham-3 { color:var(--pham-3); } #vkx-win .dx-ph.pham-4 { color:var(--pham-4); }\n#vkx-win .dx-ph.pham-5 { color:var(--pham-5); } #vkx-win .dx-ph.pham-6 { color:var(--pham-6); } #vkx-win .dx-ph.pham-7 { color:var(--pham-7); }\n#vkx-win .dx-ph.pham-8, #vkx-win .bnv-pham.pham-8 { color:var(--pham-8); }\n#vkx-win .dx-gia { flex:0 0 auto; color:var(--muc-nhat); font-size:calc(11.5px * var(--co-chu, 1)); }\n#vkx-win .dx-con { margin:4px 2px 8px; font-size:calc(11.5px * var(--co-chu, 1)); }\n#vkx-win .dx-con-ten { color:var(--apt,inherit); font-weight:600; }\n#vkx-win details.dx-mon-k > summary { list-style:none; cursor:pointer; }\n#vkx-win details.dx-mon-k > summary::-webkit-details-marker { display:none; }\n#vkx-win details.dx-mon-k > summary::after { content:\"▸\"; flex:0 0 auto; color:var(--muc-nhat); font-size:10px; }\n#vkx-win details.dx-mon-k[open] > summary::after { content:\"▾\"; }\n#vkx-win details.dx-mon-k > summary:hover .dx-ten { text-decoration:underline; }\n#vkx-win .dx-ic { flex:0 0 28px; width:28px; height:28px; display:inline-flex; align-items:center; justify-content:center; overflow:hidden; }\n#vkx-win .dx-ic > * { max-width:28px; max-height:28px; }\n#vkx-win .dx-ic img, #vkx-win .dx-ic svg, #vkx-win .dx-ic canvas { width:100%; height:100%; object-fit:contain; }\n#vkx-win .dx-mon .dx-tag { flex:0 0 auto; padding:0 4px; }\n#vkx-win .dx-the { padding:4px 0 8px 34px; border-bottom:1px dotted var(--vien-trong); }\n#vkx-win .dx-the > * { max-width:100%; }\n";
    // Trợ Lý Gọn 1.2: phần CSS thêm cho giao diện gọn (nạp sau GAME_CSS)
    var GAME_CSS_GON = [
        '/* ═════ Trợ Lý Gọn 1.2: thanh 6 tab có icon, chip, công tắc, thẻ số, nút ⓘ (chỉ bố cục; màu lấy biến game) ═════ */',
        '#vkx-win .vkx-ttl b { text-transform:uppercase; }',
        '#vkx-win #vkx-tabs, #vkx-win #vkx-auchip { display:none !important; }',
        '#vkx-win #vkx-groups button { display:inline-flex; align-items:center; gap:3px; padding:4px 8px; letter-spacing:0; }',
        '#vkx-win #vkx-groups .vkx-tic { font-size:calc(14px * var(--co-chu, 1)); line-height:1; }',
        '#vkx-win #vkx-groups .vkx-cham { color:var(--ngoc-luc); font-size:9px; line-height:1; }',
        '#vkx-win #vkx-groups .vkx-vach { flex:0 0 1px; align-self:center; height:16px; margin:0 2px; background:var(--vien-hud); }',
        '#vkx-win.vkx-xs #vkx-groups button { padding:4px 5px; }',
        '#vkx-win .vkx-hd #vk-rf { margin:0 !important; }',
        '/* nút ⓘ: rê chuột hiện title, bấm (cảm ứng) mở / đóng ô giải thích */',
        '#vkx-win button.vkx-tip { display:inline-grid; place-items:center; min-width:18px; min-height:0; height:18px; padding:0 2px; margin:0 1px; border:0; outline:0; background:none; box-shadow:none;',
        '  color:var(--muc-nhat); font-size:calc(12px * var(--co-chu, 1)); font-weight:400; line-height:1; letter-spacing:0; cursor:help; vertical-align:middle; }',
        '#vkx-win button.vkx-tip:hover, #vkx-win button.vkx-tip.on { color:var(--chu-do); background:none; }',
        '#vkx-win .vkx-tipbox { position:absolute; z-index:70; max-width:min(300px, calc(100% - 12px)); padding:6px 9px; color:var(--muc); background:var(--nen-hud);',
        '  border:1px solid var(--vien-muc); outline:1px solid var(--vien-trong); outline-offset:-4px; box-shadow:0 2px 10px #2b2b2b33;',
        '  font-size:calc(12px * var(--co-chu, 1)); line-height:1.45; white-space:pre-line; }',
        '/* câu giải thích phụ: nút ⓘ trên đầu cửa sổ bật / tắt */',
        '#vkx-win .vkx-meo { color:var(--muc-nhat); font-size:calc(11.5px * var(--co-chu, 1)); }',
        '/* chip chọn nhiều */',
        '#vkx-win .vkx-chips { display:flex; flex-wrap:wrap; gap:6px; align-items:center; margin:2px 0 4px; }',
        '#vkx-win .vkx-chip { display:inline-flex; align-items:center; gap:4px; padding:1px 8px 1px 4px; border:1px solid var(--vien-hud); border-radius:1px; background:#ffffff80;',
        '  font-size:calc(12.5px * var(--co-chu, 1)); white-space:nowrap; cursor:pointer; }',
        '#vkx-win .vkx-chip > input { margin:0; }',
        '#vkx-win .vkx-chip:has(> input:checked) { border-color:var(--chu-do); background:#7a1f1a12; }',
        '#vkx-win .vkx-chip.nguy { color:var(--chu-do); }',
        '#vkx-win .vkx-chip .vkx-x { margin-left:2px; text-decoration:none; }',
        '#vkx-win .vkx-lab { min-width:44px; font-weight:600; }',
        '#vkx-win .vkx-chips > div { flex-basis:100%; }',
        '#vkx-win .dx-tag .dx-diem { min-width:0; padding:0 2px; border:0; background:none; }',
        '/* 1.4: nút đánh dấu tìm (cùng màu vàng viền món đang tìm của game) */',
        '#vkx-win .dx-dau { flex:0 0 auto; margin:0; padding:0 3px; min-width:26px; min-height:22px; line-height:1; font-size:calc(12px * var(--co-chu, 1)); background:none; border:1px solid var(--vien-trong); border-radius:3px; cursor:pointer; filter:grayscale(1); opacity:.55; }',
        '#vkx-win .dx-dau:hover { opacity:1; }',
        '#vkx-win .dx-dau.on { filter:none; opacity:1; border-color:#e2a200; background:#f2bd2c40; box-shadow:0 0 4px #f0b414bf; }',
        '#vkx-win .dx-dau-dem { color:#8a5a00; border-color:#e2a200; }',
        '/* công tắc một dòng */',
        '#vkx-win .vkx-sw { display:flex; align-items:center; gap:6px; margin:3px 0; min-height:24px; }',
        '#vkx-win .vkx-sw > input { flex:0 0 auto; margin:0; }',
        '#vkx-win .vkx-sw > span { min-width:0; }',
        '/* nhãn + ô (lưới 2 cột trên điện thoại) */',
        '#vkx-win .vkx-r { display:flex; justify-content:space-between; align-items:center; gap:8px; margin:4px 0; }',
        '#vkx-win .vkx-r > span:first-child { min-width:0; }',
        '#vkx-win .vkx-r > select, #vkx-win .vkx-r > .vkx-ctl { flex:0 1 auto; width:170px; max-width:62%; min-width:0; }',
        '#vkx-win .vkx-r > input { flex:0 0 auto; width:84px; text-align:right; }',
        '#vkx-win .vkx-ctl { display:inline-flex; align-items:center; gap:4px; justify-content:flex-end; }',
        '#vkx-win .vkx-ctl > input, #vkx-win .vkx-ctl > select { min-width:0; }',
        '#vkx-win .vkx-ctl > input[type=number] { width:76px; text-align:right; }',
        '#vkx-win .vkx-dv { color:var(--muc-nhat); font-size:calc(11.5px * var(--co-chu, 1)); white-space:nowrap; }',
        '#vkx-win.vkx-m .vkx-r { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); }',
        '#vkx-win.vkx-m .vkx-r > select, #vkx-win.vkx-m .vkx-r > input, #vkx-win.vkx-m .vkx-r > .vkx-ctl { width:auto !important; max-width:none; min-width:0; }',
        '#vkx-win.vkx-m .vkx-ctl > input[type=number], #vkx-win.vkx-m .vkx-ctl > select { flex:1 1 0; width:auto; }',
        '/* hàng thẻ số, viên trạng thái */',
        '#vkx-win .vkx-stat { display:flex; flex-wrap:wrap; gap:4px 12px; align-items:baseline; margin:4px 0; }',
        '#vkx-win .vkx-st { white-space:nowrap; color:var(--muc-nhat); font-size:calc(12px * var(--co-chu, 1)); cursor:default; }',
        '#vkx-win .vkx-st > b { color:var(--muc); font-size:calc(14px * var(--co-chu, 1)); }',
        '#vkx-win .vkx-st.tot > b { color:var(--ngoc-luc); } #vkx-win .vkx-st.xau > b { color:var(--chu-do); }',
        '#vkx-win .vkx-pill { display:inline-flex; align-items:center; gap:3px; padding:0 7px; border:1px solid currentColor; border-radius:1px;',
        '  font-size:calc(11.5px * var(--co-chu, 1)); font-weight:600; line-height:1.6; white-space:nowrap; color:var(--muc-nhat); }',
        '#vkx-win .vkx-pill.tot { color:var(--ngoc-luc); } #vkx-win .vkx-pill.vang { color:var(--vang-kim); } #vkx-win .vkx-pill.xau { color:var(--chu-do); }',
        '#vkx-win .vkx-dong { display:flex; flex-wrap:wrap; gap:2px 10px; align-items:center; font-size:calc(12.5px * var(--co-chu, 1)); }',
        '#vkx-win .vkx-dong > span { white-space:nowrap; }',
        '/* mục thu gọn có tóm tắt giá trị */',
        '#vkx-win details.vkx-thu { margin:6px 0 0; border-top:1px dotted var(--vien-trong); }',
        '#vkx-win details.vkx-thu > summary { display:flex; align-items:center; gap:6px; padding:5px 0; list-style:none; font-weight:600; }',
        '#vkx-win details.vkx-thu > summary::-webkit-details-marker { display:none; }',
        '#vkx-win details.vkx-thu > summary::before { content:\'▸\'; flex:0 0 auto; color:var(--muc-nhat); font-size:10px; }',
        '#vkx-win details.vkx-thu[open] > summary::before { content:\'▾\'; }',
        '#vkx-win details.vkx-thu > summary > .vkx-tt { flex:1 1 auto; min-width:0; text-align:right; font-weight:400; color:var(--muc-nhat);',
        '  font-size:calc(11.5px * var(--co-chu, 1)); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }',
        '#vkx-win details.vkx-thu > :not(summary) { margin-left:4px; }',
        '#vkx-win .vkx-nhan { margin:8px 0 2px; font-weight:600; font-size:calc(12.5px * var(--co-chu, 1)); color:var(--muc-nhat); }',
        '/* hàng nút chạy: nút chính bên phải */',
        '#vkx-win .vkx-act { display:flex; flex-wrap:wrap; gap:6px; margin-top:10px; align-items:stretch; }',
        '#vkx-win .vkx-act > .vk-btn { margin:0; }',
        '#vkx-win .vkx-act > #au-one, #vkx-win .vkx-act > #au-smp { order:1; } #vkx-win .vkx-act > #au-stop { order:2; }',
        '#vkx-win .vkx-act > #au-run { order:3; flex:1 1 auto; }',
        '/* Đề xuất: điểm tô theo mức, viền ô ảnh theo phẩm */',
        '#vkx-win .dx-diem.cao { color:var(--ngoc-luc); } #vkx-win .dx-diem.vua { color:var(--vang-kim); } #vkx-win .dx-diem.thap { color:var(--cam-do); }',
        '#vkx-win .dx-diem { background:linear-gradient(90deg,color-mix(in srgb,currentColor 18%,transparent) var(--d),transparent var(--d)); }',
        '#vkx-win .dx-ic { border:1px solid var(--vien-trong); }',
        '/* Dị bảo */',
        '#vkx-win .db-dau { display:flex; flex-wrap:wrap; align-items:center; gap:4px 8px; }',
        '#vkx-win .db-dau > h3 { margin:0; flex:1 1 auto; min-width:0; }',
        '#vkx-win .db-ev { margin-top:2px; font-size:calc(12px * var(--co-chu, 1)); color:var(--muc-nhat); }',
        '/* điện thoại: vùng bấm ≥ 36px */',
        '#vkx-win.vkx-m .vkx-ib, #vkx-win.vkx-m #vk-rf { min-width:36px; height:36px; }',
        '#vkx-win.vkx-m #vkx-groups button { min-height:38px; }',
        '#vkx-win.vkx-m .vk-btn, #vkx-win.vkx-m .vk-quick-tele { min-height:36px; }',
        '#vkx-win.vkx-m .vkx-chip, #vkx-win.vkx-m .vkx-sw { min-height:36px; }',
        '#vkx-win.vkx-m details.vkx-thu > summary { min-height:36px; }',
        '#vkx-win.vkx-m button.vkx-tip { min-width:32px; height:32px; margin:-7px -4px; }',
        '#vkx-win.vkx-m .vkx-r select, #vkx-win.vkx-m .vkx-r input { min-height:34px; }',
        '@media (prefers-reduced-motion: reduce) { #vkx-win * { transition:none !important; } }',
        ''
    ].join('\n');

    /* ═══════════════ GIAO DIỆN CHUNG (SHELL) ═══════════════ */
    var UI = (function () {
        function ls(k, v) {
            try {
                if (v === undefined) return localStorage.getItem(k);
                localStorage.setItem(k, v);
            } catch (e) {}
            return null;
        }

        try { var tw0 = window.__vkxTachW; if (tw0 && !tw0.closed) tw0.close(); window.__vkxTachW = null; } catch (e) {}   /* Nạp lại khi đang tách: đóng cửa sổ phụ của bản cũ */
        var old = document.getElementById('vkx-win');
        if (old) old.remove();
        ['vkx-fab', 'vkx-toast', 'vkx-style'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.remove();
        });

        var style = document.createElement('style');
        style.id = 'vkx-style';
        style.textContent = GAME_CSS + GAME_CSS_GON;
        document.head.appendChild(style);

        var win = document.createElement('div');
        win.id = 'vkx-win';
        win.className = 'hud-khung';
        win.innerHTML =
            '<div class="vkx-hd" id="vkx-hd">' +
            '<div class="vkx-logo" title="Trợ Lý Gọn">☯</div>' +
            '<div class="vkx-ttl"><b>Trợ Lý Gọn</b><em class="vkx-ver">v' + PHIEN_BAN + '</em></div>' +
            '<button class="vkx-ib" id="vkx-find" title="Tìm trong mod (tên mục, vật phẩm, quái, địa danh, sự kiện, chữ trong các mục đã mở)" aria-label="Tìm trong mod">🔍</button>' +
            '<button class="vkx-ib" id="vkx-log" title="Nhật Ký Cập Nhật" aria-label="Nhật Ký Cập Nhật">📜</button>' +
            '<button class="vkx-ib" id="vkx-tach" title="Tách ra cửa sổ riêng (kéo sang màn hình khác)" aria-label="Tách ra cửa sổ riêng">⧉</button>' +
            '<button class="vkx-ib" id="vkx-chu" title="Hiện / ẩn câu giải thích phụ" aria-label="Hiện / ẩn câu giải thích phụ">ⓘ</button>' +
            '<button class="vkx-ib" id="vk-rf" title="Làm mới" aria-label="Làm mới">↻</button>' +
            '<button class="vkx-ib x" id="vkx-close" title="Thu gọn">✕</button>' +
            '</div>' +
            '<div class="vkx-sec" id="vkx-sec-nk"><div class="vkx-scroll" id="vkx-nk-body"></div></div>' +
            '<div class="vkx-sec on" id="vkx-sec-tl">' +
            '<div class="vkx-tabbar"><input id="vkx-q" type="text" placeholder="Tìm mục…" autocomplete="off" spellcheck="false"><div id="vkx-tree"></div><div id="vkx-groups"></div><div id="vkx-hint">Alt+T mở/đóng · Esc đóng · 1–6 đổi mục</div></div>' +
            '<div class="vkx-subbar"><div id="vkx-ch"><h2 id="vkx-cht"></h2><p id="vkx-chs"></p></div><div id="vkx-tabs"></div></div>' +
            '<div class="vkx-scroll" id="vkx-body"></div>' +
            '</div>' +
            '<div class="vkx-resize n" data-rz="n" aria-hidden="true"></div>' +
            '<div class="vkx-resize e" data-rz="e" aria-hidden="true"></div>' +
            '<div class="vkx-resize s" data-rz="s" aria-hidden="true"></div>' +
            '<div class="vkx-resize w" data-rz="w" aria-hidden="true"></div>' +
            '<div class="vkx-resize ne" data-rz="ne" aria-hidden="true"></div>' +
            '<div class="vkx-resize nw" data-rz="nw" aria-hidden="true"></div>' +
            '<div class="vkx-resize se" data-rz="se" aria-hidden="true"></div>' +
            '<div class="vkx-resize sw" data-rz="sw" aria-hidden="true"></div>' +
            /* thu.34: ô nổi Cỡ giao diện (thanh trượt) và Tìm trong mod */
            '<div id="vkx-zpop" style="display:none;position:absolute;top:72px;right:14px;z-index:60;padding:12px 14px;border-radius:12px;background:var(--bg2,#111b18);border:1px solid var(--line,#233832);box-shadow:0 10px 30px #0009;color:var(--txt,#e7f1ec);font-size:13px;box-sizing:border-box;min-width:270px"><div style="display:flex;justify-content:space-between;gap:10px"><b>Cỡ giao diện</b><span id="vkx-zval"></span></div>' +
            '<input type="range" id="vkx-zr" min="50" max="200" step="5" style="width:100%;margin:10px 0;accent-color:var(--acc,#3ddc97)">' +
            '<div style="display:flex;gap:6px"><button class="vk-btn sec" id="vkx-zauto" style="margin:0">Tự động</button><button class="vk-btn sec" id="vkx-z100" style="margin:0">100%</button><button class="vk-btn sec" id="vkx-zm" style="margin:0">−</button><button class="vk-btn sec" id="vkx-zp" style="margin:0">+</button></div>' +
            '<div style="font-size:11px;opacity:.7;margin-top:6px">Kéo thanh rồi thả tay để áp dụng (50% – 200%).</div></div>' +
            '<div id="vkx-fpop" style="display:none;position:absolute;top:72px;right:14px;z-index:60;padding:12px 14px;border-radius:12px;background:var(--bg2,#111b18);border:1px solid var(--line,#233832);box-shadow:0 10px 30px #0009;color:var(--txt,#e7f1ec);font-size:13px;box-sizing:border-box;width:min(560px,calc(100% - 28px))"><div class="tc-sb" style="margin:0"><span class="tc-sb-ic">🔍</span><input type="text" id="vkx-fq" placeholder="Tìm trong mod (không cần dấu): hoi khi dan, tho nguyen, auto san…" autocomplete="off"></div>' +
            '<div id="vkx-fres" style="max-height:min(60vh,520px);overflow:auto;margin-top:8px"></div></div>';
        document.body.appendChild(win);
        try { // Trợ Lý Gọn: mặc định ẩn đoạn chú thích dài trong thẻ; nút ⓘ bật lại
            var nutChu = win.querySelector('#vkx-chu');
            var datChu = function (an) { win.classList.toggle('vkx-an-chu', an); nutChu.style.opacity = an ? '.55' : '1'; };
            datChu(ls('vkx_gon_an_chu') !== '0');
            nutChu.onclick = function () { var an = !win.classList.contains('vkx-an-chu'); datChu(an); ls('vkx_gon_an_chu', an ? '1' : '0'); };
        } catch (e) {}

        var fab = document.createElement('button');
        fab.id = 'vkx-fab';
        fab.title = 'Mở Vạn Kiếp Tu Tiên Tool';
        fab.textContent = '☯';
        document.body.appendChild(fab);

        var toastEl = document.createElement('div');
        toastEl.id = 'vkx-toast';
        document.body.appendChild(toastEl);

        /* ---- toast ---- */
        var toastTimer = null;
        function toastReset() { toastEl.onclick = null; toastEl.style.pointerEvents = ''; toastEl.style.cursor = ''; }
        function notify(msg, ms, onClick) {
            toastReset();
            toastEl.textContent = msg;
            toastEl.onclick = onClick ? function () { toastEl.classList.remove('on'); toastReset(); try { onClick(); } catch (e) { /* bỏ qua */ } } : null;
            toastEl.style.pointerEvents = onClick ? 'auto' : ''; toastEl.style.cursor = onClick ? 'pointer' : '';
            toastEl.classList.add('on');
            if (toastTimer) clearTimeout(toastTimer);
            toastTimer = setTimeout(function () { toastEl.classList.remove('on'); toastReset(); }, ms > 0 ? ms : 2800);
        }

        /* ---- mở / đóng / chuyển phần ---- */
        var api = {
            win: win, fab: fab, notify: notify,
            nkBody: win.querySelector('#vkx-nk-body'),
            tabs: win.querySelector('#vkx-tabs'),
            groups: win.querySelector('#vkx-groups'),
            body: win.querySelector('#vkx-body'),
            refreshBtn: win.querySelector('#vk-rf'),
            _section: 'tl', _secCb: null, _openCb: null
        };
        try { var vv = win.querySelector('.vkx-ver'); if (vv && typeof TOOL_VER !== 'undefined') vv.textContent = 'v' + TOOL_VER; } catch (e) { /* bỏ qua */ }
        var segBtns = win.querySelectorAll('.vkx-seg button');
        /* Tách cửa sổ: các lắng nghe sự kiện toàn cục (phím, bấm ngoài) phải gắn thêm vào cửa sổ phụ khi tách. */
        api.tach = null; api._tachHooks = []; api._tachCb = null;
        api.tachThem = function (type, fn, cap) { api._tachHooks.push([type, fn, cap]); if (api.tach) { try { api.tach.w.addEventListener(type, fn, cap); } catch (e) { /* bỏ qua */ } } };
        api.onTach = function (fn) { api._tachCb = fn; };
        api.doc = function () { return win.ownerDocument || document; };

        api.setSection = function (name) {
            api._section = name;
            ls('vkx_sec', name);
            for (var i = 0; i < segBtns.length; i++) segBtns[i].classList.toggle('on', segBtns[i].dataset.s === name);
            win.querySelector('#vkx-sec-nk').classList.toggle('on', name === 'nk');
            win.querySelector('#vkx-sec-tl').classList.toggle('on', name === 'tl');
            if (api._secCb) api._secCb(name, win.classList.contains('open'));
        };
        api.isOpen = function () { return win.classList.contains('open'); };
        api.open = function () {
            if (api.tach) { try { api.tach.w.focus(); } catch (e) { /* bỏ qua */ } return; }
            win.classList.add('open');
            if (api.fit && api.fit.run) api.fit.run();
            fab.style.display = 'none';
            ls('vkx_open', '1');
            if (api._openCb) api._openCb(true);
            if (api._secCb) api._secCb(api._section, true);
        };
        api.close = function () {
            if (api.tach && api.ganLai) api.ganLai();
            win.classList.remove('open');
            fab.style.display = 'block';
            ls('vkx_open', '0');
            if (api._openCb) api._openCb(false);
        };
        api.onSection = function (fn) { api._secCb = fn; };
        api.onOpenChange = function (fn) { api._openCb = fn; };

        for (var i = 0; i < segBtns.length; i++) {
            (function (b) { b.onclick = function () { api.setSection(b.dataset.s); }; })(segBtns[i]);
        }
        win.querySelector('#vkx-log').onclick = function () {
            api.setSection(api._section === 'nk' ? 'tl' : 'nk');
        };
        win.querySelector('#vkx-close').onclick = api.close;
        fab.onclick = api.open;

        /* ---- thu.34: ô nổi Tìm trong mod (nút 🔍) ---- */
        (function () {
            var fpop = win.querySelector('#vkx-fpop'), fq = win.querySelector('#vkx-fq'), fres = win.querySelector('#vkx-fres'), ds = [], tm = 0;
            function escH(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
            api.closePops = function () { ['#vkx-zpop', '#vkx-fpop'].forEach(function (s) { var el = win.querySelector(s); if (el) el.style.display = 'none'; }); };
            function ve() {
                var q = fq.value;
                try { ds = api.timMod ? api.timMod(q) : []; } catch (e) { console.error('[vkx tim]', e); ds = []; }
                if (q.trim().length < 2) { fres.innerHTML = '<div style="opacity:.7;font-size:12px;padding:4px">Gõ ít nhất 2 chữ. Tìm được: tên mục (tab), vật phẩm, quái vật, địa danh, sự kiện, và chữ trong các mục đã mở ở lần này.</div>'; return; }
                if (!ds.length) { fres.innerHTML = '<div style="opacity:.7;padding:4px">Không thấy gì khớp.</div>'; return; }
                var nhom = '', h = '';
                ds.forEach(function (r, i) {
                    if (r.nhom !== nhom) { nhom = r.nhom; h += '<div style="font-size:11px;font-weight:800;opacity:.65;margin:8px 2px 2px;text-transform:uppercase">' + escH(nhom) + '</div>'; }
                    h += '<button class="vkx-fr" data-i="' + i + '" style="display:block;width:100%;text-align:left;padding:6px 8px;margin:2px 0;border-radius:8px;border:1px solid var(--line,#233832);background:var(--bg3,#16231f);color:inherit;cursor:pointer;font-size:13px"><b>' + escH(r.ten) + '</b>' + (r.sub ? '<div style="font-size:11px;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + escH(r.sub) + '</div>' : '') + '</button>';
                });
                fres.innerHTML = h;
            }
            function chon(i) { var r = ds[i]; if (!r) return; fpop.style.display = 'none'; api.setSection('tl'); try { r.go(); } catch (e) { console.error('[vkx tim]', e); } }
            win.querySelector('#vkx-find').onclick = function (e) {
                e.stopPropagation();
                var on = fpop.style.display === 'none'; api.closePops();
                if (on) { fpop.style.display = 'block'; ve(); fq.focus(); fq.select(); }
            };
            fq.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(ve, 180); });
            fq.addEventListener('keydown', function (e) { if (e.key === 'Enter' && ds.length) chon(0); else if (e.key === 'Escape') fpop.style.display = 'none'; });
            fres.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.vkx-fr'); if (b) chon(+b.dataset.i); });
            var dongPop = function (e) {
                ['#vkx-zpop', '#vkx-fpop'].forEach(function (s) {
                    var el = win.querySelector(s); if (!el || el.style.display === 'none') return;
                    if (el.contains(e.target) || (e.target.closest && e.target.closest('#vkx-zoom, #vkx-find'))) return;
                    el.style.display = 'none';
                });
            };
            document.addEventListener('pointerdown', dongPop, true);
            api.tachThem('pointerdown', dongPop, true);
        })();

        /* ---- kéo nút ☯ bằng ngón tay / chuột (nhớ vị trí) ---- */
        (function () {
            var st = null, moved = false;
            fab.style.touchAction = 'none';
            function kk() { return (api.fit && api.fit.k) || 1; }
            function vp() { return api.fit && api.fit.lw ? [api.fit.lw, api.fit.vh] : [window.innerWidth, window.innerHeight]; }
            function size() { return [(fab.offsetWidth || 50) * kk(), (fab.offsetHeight || 50) * kk()]; }
            function place(x, y) {
                var s = size(), v = vp();
                x = Math.min(Math.max(4, x), Math.max(4, v[0] - s[0] - 4));
                y = Math.min(Math.max(4, y), Math.max(4, v[1] - s[1] - 4));
                fab.style.left = x + 'px'; fab.style.top = y + 'px';
                fab.style.right = 'auto'; fab.style.bottom = 'auto'; fab.style.transformOrigin = '0 0';
                return { x: x, y: y };
            }
            api.refitFab = function () { if (fab.style.left) place(parseFloat(fab.style.left) || 0, parseFloat(fab.style.top) || 0); };
            try { var sv = JSON.parse(ls('vkx_fab') || 'null'); if (sv && typeof sv.x === 'number' && typeof sv.y === 'number') place(sv.x, sv.y); } catch (e) {}
            fab.addEventListener('pointerdown', function (e) {
                var r = fab.getBoundingClientRect();
                st = { sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top };
                moved = false;
                try { fab.setPointerCapture(e.pointerId); } catch (x) {}
            });
            fab.addEventListener('pointermove', function (e) {
                if (!st) return;
                var dx = e.clientX - st.sx, dy = e.clientY - st.sy;
                if (!moved && Math.abs(dx) + Math.abs(dy) < 8) return;
                moved = true;
                place(st.ox + dx, st.oy + dy);
            });
            function end() {
                if (st && moved) { var r = fab.getBoundingClientRect(); ls('vkx_fab', JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); fab._dragged = true; setTimeout(function () { fab._dragged = false; }, 60); }
                else if (st) { setTimeout(function () { if (!api.isOpen()) api.open(); }, 0); }
                st = null;
            }
            fab.addEventListener('pointerup', end);
            fab.addEventListener('pointercancel', end);
            fab.addEventListener('click', function (e) { if (fab._dragged) { e.stopImmediatePropagation(); e.preventDefault(); fab._dragged = false; } }, true);
        })();

        /* tránh phím gõ trong bảng kích hoạt phím tắt của game */
        ['keydown', 'keyup', 'keypress'].forEach(function (t) {
            win.addEventListener(t, function (e) { e.stopPropagation(); });
        });

        /* ---- CÔ LẬP KHỎI TRANG GAME ----
           Khi đang cầm một món ở màn Kinh Mạch, game gắn trình nghe cấp cửa sổ gọi preventDefault() cho MỌI cuộn chuột / touchmove / chuột phải
           (để xoay món). Sự kiện trong cửa sổ Tool nổi lên tới đó nên cuộn, vuốt và nhấn giữ trong Tool bị chặn → trông như "đứng im".
           Chặn nổi bọt đúng 3 loại này ở ngay cửa sổ Tool (không chặn pointerup/cancel để không làm game kẹt trạng thái kéo). */
        ['wheel', 'touchmove', 'contextmenu'].forEach(function (t) {
            win.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true });
        });
        [fab, toastEl].forEach(function (el) {
            ['wheel', 'touchmove', 'contextmenu'].forEach(function (t) { el.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
        });

        /* ---- TỰ THÍCH NGHI MÀN HÌNH ----
           Đo lại mỗi khi xoay máy, đổi cỡ cửa sổ, hiện/ẩn bàn phím ảo hay thanh địa chỉ; tự chọn bố cục (điện thoại / ngang / bảng / máy tính),
           tự bù khi trang đang ở "chế độ trang máy tính" trên điện thoại hoặc màn hình rất lớn, tránh tai thỏ, và cho chỉnh cỡ tay bằng nút 🔍. */
        var Fit = (function () {
            var canScale = !!(window.CSS && CSS.supports && CSS.supports('scale', '1.2'));
            var idx = 0, raf = 0, vvT = 0, customRect = null, pickV = 'auto'; /* thu.34: pickV = 'auto' hoặc hệ số 0.5 – 2 */
            var F = { k: 1, comp: 1, lw: 0, lh: 0, vh: 0, vtop: 0, dpr: 1, coarse: false, land: false, phone: false };
            (function () {
                var sv = ls('vkx_scale'), nv = parseFloat(sv); if (sv && sv !== 'auto' && nv >= 0.5 && nv <= 2) { pickV = String(nv); idx = 1; }
                try { var wr = JSON.parse(ls('vkx_win_rect') || 'null'); if (wr && ['width','height','right','top'].every(function (k) { return Number.isFinite(wr[k]); })) customRect = wr; } catch (e) {}
            })();
            var probe = document.createElement('div');
            probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
            document.body.appendChild(probe);
            var mqC = window.matchMedia('(pointer:coarse)'), mqL = window.matchMedia('(orientation:landscape)'), mqF = window.matchMedia('(hover:hover) and (pointer:fine)');
            function clamp(v, lo, hi) { return Math.min(Math.max(v, lo), hi); }
            function measure() {
                var vv = window.visualViewport, de = document.documentElement;
                var lw = de.clientWidth || window.innerWidth, lh = window.innerHeight;
                var pinch = !!vv && vv.scale > 1.05;
                var vh = vv && !pinch ? vv.height : lh, vtop = vv && !pinch ? vv.offsetTop : 0;
                var coarse = mqC.matches || (navigator.maxTouchPoints > 0 && !mqF.matches);
                var sw = (window.screen && screen.width) || lw, sh = (window.screen && screen.height) || lh;
                var land = mqL.matches, dw = land ? Math.max(sw, sh) : Math.min(sw, sh);
                var comp = 1;
                if (coarse && dw > 0 && lw > dw * 1.25) comp = Math.min(3, lw / dw);      /* trang đang ở chế độ máy tính trên điện thoại/bảng: phóng giao diện cho đọc được */
                else if (!coarse && lw >= 3200) comp = 1.5;
                else if (!coarse && lw >= 2400) comp = 1.25;
                var k = 1;   // Trợ Lý Gọn: không phóng to / thu nhỏ, theo cỡ chữ của game
                if (!canScale) k = 1;
                k = clamp(k, 0.5, Math.max(0.5, lw / 300));                               /* không phóng quá mức làm cửa sổ hẹp dưới 300 px */
                var cs = getComputedStyle(probe);
                return { k: k, comp: comp, lw: lw, lh: lh, vh: vh, vtop: vtop, dpr: window.devicePixelRatio || 1, coarse: coarse, land: land,
                    ins: { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 } };
            }
            function runTach() { /* đang tách: cỡ theo cửa sổ phụ, không có điện thoại / kéo / đổi kích thước */
                var w2 = api.tach.w, d2 = w2.document, lw = (d2.documentElement && d2.documentElement.clientWidth) || w2.innerWidth, vh = w2.innerHeight;
                var k = 1;
                k = clamp(k, 0.5, Math.max(0.5, lw / 300));
                var effW = lw / k, effH = vh / k;
                F.k = k; F.comp = 1; F.lw = lw; F.lh = vh; F.vh = vh; F.vtop = 0; F.dpr = w2.devicePixelRatio || 1; F.coarse = false; F.land = lw > vh; F.phone = false;
                [win, toastEl].forEach(function (el) { el.style.setProperty('--vkx-k', String(k)); });
                win.classList.remove('vkx-m'); win.classList.remove('vkx-t'); win.classList.remove('vkx-land');
                win.classList.toggle('vkx-xs', effW < 370);
                win.classList.toggle('vkx-wide', effW >= 760);
                var s = win.style;
                s.boxSizing = 'border-box'; s.maxWidth = 'none'; s.maxHeight = 'none'; s.left = '0px'; s.right = 'auto'; s.top = '0px';
                s.width = effW + 'px'; s.height = effH + 'px'; s.paddingTop = s.paddingBottom = s.paddingLeft = s.paddingRight = '0px';
                toastEl.style.bottom = '26px'; toastEl.style.maxWidth = Math.min(0.92 * lw / k, 520) + 'px';
            }
            /* Chiều cao (px) thanh công cụ đáy của game (.hud-phai > .hud-cong-cu, điện thoại) tính từ mép trên của nó tới đáy vùng nhìn; không có thì 0 */
            function dayCongCu(vh, vtop) {
                try {
                    var tb = document.querySelector('.hud-phai > .hud-cong-cu');
                    if (!tb) return 0;
                    var r = tb.getBoundingClientRect();
                    if (!r.height || r.top < (vtop || 0) + vh / 2) return 0;   /* thanh không nằm ở đáy (máy tính) */
                    return Math.max(0, Math.min(vh * 0.4, (vtop || 0) + vh - r.top + 4));
                } catch (e) { return 0; }
            }
            function run() {
                raf = 0;
                if (api.tach) { runTach(); return; }
                var m = measure(), k = m.k, effW = m.lw / k, effH = m.vh / k, ins = m.ins;
                var phone = effW <= 720 || (m.coarse && effH <= 520);
                F.k = k; F.comp = m.comp; F.lw = m.lw; F.lh = m.lh; F.vh = m.vh; F.vtop = m.vtop; F.dpr = m.dpr; F.coarse = m.coarse; F.land = m.land; F.phone = phone;
                [win, fab, toastEl].forEach(function (el) { el.style.setProperty('--vkx-k', String(k)); });
                win.classList.toggle('vkx-m', phone);
                win.classList.toggle('vkx-t', m.coarse);
                win.classList.toggle('vkx-xs', effW < 370);
                win.classList.toggle('vkx-land', phone && effH <= 520 && effW > effH);
                var wide = false, s = win.style;
                s.boxSizing = 'border-box'; s.maxWidth = 'none'; s.maxHeight = 'none'; s.left = 'auto';
                if (phone) {
                    /* Trợ Lý Gọn 1.2: chừa thanh công cụ đáy của game (đo động), không che nó */
                    var day = dayCongCu(m.vh, m.vtop);
                    s.width = effW + 'px'; s.height = Math.max(200, effH - day / k) + 'px'; s.right = '0px'; s.top = m.vtop + 'px';
                    s.paddingTop = ins.t / k + 'px'; s.paddingBottom = (day ? 0 : ins.b / k) + 'px'; s.paddingLeft = ins.l / k + 'px'; s.paddingRight = ins.r / k + 'px';
                } else {
                    var wideOk = effW >= 1000;
                    var w = wideOk ? Math.min(820, effW - 28) : Math.min(m.coarse ? 520 : 480, effW - 16);
                    var h = wideOk ? Math.min(effH - 28, 900) : Math.min(effH * 0.88, 800), r = 16, t = 16;
                    if (customRect) {
                        var minW = Math.min(420, Math.max(240, effW - 16)), minH = Math.min(360, Math.max(220, effH - 16));
                        /* thu.34: right/top tính bằng px màn hình, width/height bằng px bố cục (hiện ra ×k vì scale neo góc trên phải) */
                        w = clamp(customRect.width, minW, Math.max(minW, effW));
                        h = clamp(customRect.height, minH, Math.max(minH, effH));
                        r = clamp(customRect.right, 0, Math.max(0, m.lw - w * k));
                        t = clamp(customRect.top, 0, Math.max(0, m.vh - h * k));
                        customRect = { width: w, height: h, right: r, top: t };
                    }
                    s.width = w + 'px'; s.height = h + 'px'; s.right = r + 'px'; s.top = t + 'px';
                    s.paddingTop = s.paddingBottom = s.paddingLeft = s.paddingRight = '0px';
                    wide = w >= 760;
                }
                win.classList.toggle('vkx-wide', wide);
                if (!fab.style.left) {
                    fab.style.right = (14 + ins.r / k) + 'px';
                    fab.style.bottom = ((phone ? Math.max(14, Math.min(190, effH * 0.3)) : 24) + ins.b / k) + 'px';
                    fab.style.transformOrigin = '100% 100%';
                } else if (api.refitFab) api.refitFab();
                toastEl.style.bottom = (26 + ins.b / k) + 'px';
                toastEl.style.maxWidth = Math.min(0.92 * m.lw / k, 520) + 'px';
            }
            function sched() { if (!raf) raf = requestAnimationFrame(run); }
            function schedVv() { var a = document.activeElement, t = a && a.tagName; if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') { clearTimeout(vvT); vvT = setTimeout(sched, 200); } else sched(); }
            window.addEventListener('resize', sched);
            window.addEventListener('orientationchange', function () { sched(); setTimeout(sched, 160); });
            window.addEventListener('pageshow', sched);
            document.addEventListener('fullscreenchange', sched);
            if (window.visualViewport) { window.visualViewport.addEventListener('resize', schedVv); window.visualViewport.addEventListener('scroll', schedVv); }
            [mqC, mqL].forEach(function (q) { try { q.addEventListener('change', sched); } catch (e) { try { q.addListener(sched); } catch (x) {} } });

            /* Kéo cửa sổ và đổi kích thước bằng viền/góc trên PC; kích thước được nhớ trong máy người chơi. */
            var hd = win.querySelector('#vkx-hd'), drag = null;
            function saveRect() {
                if (F.phone) return;
                customRect = {
                    width: parseFloat(win.style.width) || 480,
                    height: parseFloat(win.style.height) || 640,
                    right: isFinite(parseFloat(win.style.right)) ? parseFloat(win.style.right) : 8, /* thu.34: 0 là hợp lệ (sát mép) */
                    top: isFinite(parseFloat(win.style.top)) ? parseFloat(win.style.top) : 8
                };
                ls('vkx_win_rect', JSON.stringify(customRect));
            }
            hd.addEventListener('pointerdown', function (e) {
                if (F.phone || api.tach || e.target.closest('button')) return;
                drag = { dx: e.clientX - (F.lw - (parseFloat(win.style.right) || 16) - (parseFloat(win.style.width) || 480) * F.k),
                    dy: e.clientY - (parseFloat(win.style.top) || 16) };
                try { hd.setPointerCapture(e.pointerId); } catch (x) {}
            });
            hd.addEventListener('pointermove', function (e) {
                if (!drag) return;
                var w = parseFloat(win.style.width) || 480, h = parseFloat(win.style.height) || 640;
                var left = clamp(e.clientX - drag.dx, 0, Math.max(0, F.lw - w * F.k));
                var y = clamp(e.clientY - drag.dy, 0, Math.max(0, F.vh - 60));
                customRect = { width: w, height: h, right: Math.max(0, F.lw - left - w * F.k), top: y };
                win.style.right = customRect.right + 'px'; win.style.top = y + 'px';
            });
            function endDrag() { if (drag) saveRect(); drag = null; }
            hd.addEventListener('pointerup', endDrag);
            hd.addEventListener('pointercancel', endDrag);
            hd.addEventListener('lostpointercapture', endDrag);

            win.querySelectorAll('.vkx-resize').forEach(function (handle) {
                var resize = null, dir = handle.dataset.rz || '';
                handle.addEventListener('pointerdown', function (e) {
                    if (F.phone || api.tach || e.button !== undefined && e.button !== 0) return;
                    e.preventDefault(); e.stopPropagation();
                    resize = {
                        x: e.clientX, y: e.clientY,
                        width: parseFloat(win.style.width) || 480,
                        height: parseFloat(win.style.height) || 640,
                        right: parseFloat(win.style.right) || 16,
                        top: parseFloat(win.style.top) || 16
                    };
                    try { handle.setPointerCapture(e.pointerId); } catch (x) {}
                });
                handle.addEventListener('pointermove', function (e) {
                    if (!resize) return;
                    e.preventDefault(); e.stopPropagation();
                    /* thu.34: tính bằng px màn hình. Cửa sổ phóng ×k quanh góc trên phải nên cạnh thấy được là
                       trái = lw − right − width·k, đáy = top + height·k. Trước đây trộn hai hệ nên khi k ≠ 1 kéo đáy bị kẹt,
                       kéo cạnh trên làm đáy chạy theo, cạnh trái dừng sớm. */
                    var k = F.k || 1, dxS = e.clientX - resize.x, dyS = e.clientY - resize.y;
                    var minW = Math.min(420, Math.max(240, F.lw / k - 16));
                    var minH = Math.min(360, Math.max(220, F.vh / k - 16));
                    var left0 = F.lw - resize.right - resize.width * k, bottom0 = resize.top + resize.height * k;
                    var left = left0, top = resize.top, width = resize.width, height = resize.height;
                    if (dir.indexOf('w') >= 0) {
                        left = clamp(left0 + dxS, 0, Math.max(0, left0 + (resize.width - minW) * k));
                        width = (F.lw - resize.right - left) / k;
                    }
                    if (dir.indexOf('e') >= 0) {
                        width = clamp(resize.width + dxS / k, minW, Math.max(minW, (F.lw - left0) / k));
                    }
                    if (dir.indexOf('n') >= 0) {
                        top = clamp(resize.top + dyS, 0, Math.max(0, bottom0 - minH * k));
                        height = (bottom0 - top) / k;
                    }
                    if (dir.indexOf('s') >= 0) {
                        height = clamp(resize.height + dyS / k, minH, Math.max(minH, (F.vh - resize.top) / k));
                    }
                    var right = Math.max(0, F.lw - left - width * k);
                    win.style.width = width + 'px'; win.style.height = height + 'px';
                    win.style.right = right + 'px'; win.style.top = top + 'px';
                    win.classList.toggle('vkx-wide', width >= 760);
                    customRect = { width: width, height: height, right: right, top: top };
                });
                function endResize() { if (resize) saveRect(); resize = null; }
                handle.addEventListener('pointerup', endResize);
                handle.addEventListener('pointercancel', endResize);
                handle.addEventListener('lostpointercapture', endResize);
            });

            /* thanh tab: ngón tay vuốt (trình duyệt lo), con lăn chuột đổi thành cuộn ngang, chuột kéo được; không lỡ bấm nhầm sau khi kéo */
            function strip(el) {
                if (!el) return;
                el.addEventListener('wheel', function (e) {
                    if (el.scrollWidth <= el.clientWidth + 1 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
                    e.preventDefault(); el.scrollLeft += e.deltaY;
                }, { passive: false });
                var st = null;
                el.addEventListener('pointerdown', function (e) {
                    if (e.pointerType !== 'mouse' || e.button !== 0) return;
                    st = { x: e.clientX, sl: el.scrollLeft, moved: false, id: e.pointerId };
                });
                el.addEventListener('pointermove', function (e) {
                    if (!st || e.pointerId !== st.id) return;
                    var dx = e.clientX - st.x;
                    if (!st.moved && Math.abs(dx) > 6) { st.moved = true; el.classList.add('vkx-dragging'); try { el.setPointerCapture(e.pointerId); } catch (x) {} }
                    if (st.moved) el.scrollLeft = st.sl - dx / (F.k || 1);
                });
                function fin() { if (st && st.moved) { el._noClick = true; setTimeout(function () { el._noClick = false; }, 0); } st = null; el.classList.remove('vkx-dragging'); }
                el.addEventListener('pointerup', fin);
                el.addEventListener('pointercancel', fin);
                el.addEventListener('lostpointercapture', fin);
                el.addEventListener('click', function (e) { if (el._noClick) { e.stopPropagation(); e.preventDefault(); } }, true);
            }
            strip(win.querySelector('#vkx-groups')); strip(win.querySelector('#vkx-tabs'));

            /* nút 🔍: Tự động → 85% → 100% → 115% → 130% → 150% */
            /* thu.34: nút 📐 mở ô nổi có thanh trượt 50% – 200% (thay cho bấm xoay vòng các mức) */
            var zpop = win.querySelector('#vkx-zpop'), zr = win.querySelector('#vkx-zr'), zval = win.querySelector('#vkx-zval');
            function zLabel(v) { zval.textContent = pickV === 'auto' && v === undefined ? 'Tự động · đang ' + Math.round(F.k * 100) + '%' : (v !== undefined ? v : Math.round(F.k * 100)) + '%'; }
            function zSet(v) {
                pickV = v === 'auto' ? 'auto' : String(clamp(Math.round(v / 5) * 5, 50, 200) / 100); idx = pickV === 'auto' ? 0 : 1;
                ls('vkx_scale', pickV); run(); zr.value = Math.round(F.k * 100); zLabel();
            }
            (win.querySelector('#vkx-zoom') || {}).onclick = function (e) {
                e.stopPropagation();
                if (!canScale) { notify('📐 Trình duyệt này chưa hỗ trợ đổi cỡ giao diện'); return; }
                var on = zpop.style.display === 'none'; if (api.closePops) api.closePops();
                if (on) { zpop.style.display = 'block'; zr.value = Math.round(F.k * 100); zLabel(); }
            };
            zr.addEventListener('input', function () { zLabel(+zr.value); });
            zr.addEventListener('change', function () { zSet(+zr.value); });
            win.querySelector('#vkx-zauto').onclick = function () { zSet('auto'); };
            win.querySelector('#vkx-z100').onclick = function () { zSet(100); };
            win.querySelector('#vkx-zm').onclick = function () { zSet(Math.round(F.k * 100) - 5); };
            win.querySelector('#vkx-zp').onclick = function () { zSet(Math.round(F.k * 100) + 5); };
            F.run = run; F.vp = function () { return [F.lw, F.vh]; };
            F.info = function () {
                return F.lw + '×' + Math.round(F.vh) + ' px · DPR ' + (Math.round(F.dpr * 100) / 100) + ' · ' + (F.phone ? (win.classList.contains('vkx-land') ? 'điện thoại ngang' : 'điện thoại') : (F.coarse ? 'máy tính bảng' : 'máy tính')) +
                    ' · cỡ ' + Math.round(F.k * 100) + '%' + (idx === 0 ? ' (tự động' + (F.comp > 1.01 ? ', đã bù ×' + F.comp.toFixed(2) + ' vì trang đang ở chế độ máy tính hoặc màn hình rất lớn' : '') + ')' : ' (chọn tay)') + (canScale ? '' : ' · trình duyệt không hỗ trợ phóng');
            };
            api.fit = F;
            return F;
        })();
        api.fitInfo = Fit.info;

        /* ---- TÁCH CỬA SỔ: đưa nguyên cửa sổ Tool sang cửa sổ phụ (Document Picture-in-Picture, không có thì popup) ---- */
        (function () {
            var tBtn = win.querySelector('#vkx-tach');
            function chepKieu(d2) {
                var ds = document.querySelectorAll('style[id^="vkx-"], link[rel="stylesheet"][id^="vkx-"]');
                for (var i = 0; i < ds.length; i++) { try { d2.head.appendChild(d2.importNode(ds[i], true)); } catch (e) { /* bỏ qua */ } }
            }
            function popup() { var w = null; try { w = window.open('', 'vkx_tro_ly', 'popup,width=1000,height=760'); } catch (e) { w = null; } return w; }
            api.tachNen = function () {
                try { var t = api.tach; if (!t) return; var c = (t.w.getComputedStyle(win).getPropertyValue('--bg') || '').trim() || '#0b1210'; t.w.document.body.style.background = c; t.w.document.documentElement.style.background = c; } catch (e) { /* bỏ qua */ }
            };
            function dung(w2) {
                var d2 = w2.document;
                try { d2.title = 'Vạn Kiếp Tu Tiên Tool'; } catch (e) { /* bỏ qua */ }
                try { Array.prototype.slice.call(d2.head.querySelectorAll('style, link[rel="stylesheet"]')).forEach(function (n) { n.remove(); }); d2.body.innerHTML = ''; } catch (e) { /* bỏ qua */ }
                chepKieu(d2);
                d2.documentElement.style.cssText = 'margin:0;height:100%;overflow:hidden';
                d2.body.style.cssText = 'margin:0;height:100%;overflow:hidden';
                if (api._tachCb) { try { api._tachCb(true); } catch (e) { /* bỏ qua */ } }
                var t = { w: w2, iv: 0, fn: { pagehide: function () { api.ganLai(); }, resize: function () { if (api.fit && api.fit.run) api.fit.run(); } } };
                api.tach = t; window.__vkxTachW = w2;
                win.classList.add('vkx-tach'); win.classList.add('open');
                d2.body.appendChild(win); d2.body.appendChild(toastEl);
                fab.style.display = 'none';
                api._tachHooks.forEach(function (h) { try { w2.addEventListener(h[0], h[1], h[2]); } catch (e) { /* bỏ qua */ } });
                w2.addEventListener('pagehide', t.fn.pagehide); w2.addEventListener('resize', t.fn.resize);
                t.iv = setInterval(function () { if (w2.closed) api.ganLai(); }, 700);
                tBtn.title = 'Gắn lại vào trang game';
                api.tachNen();
                if (api.fit && api.fit.run) api.fit.run();
                try { w2.focus(); } catch (e) { /* bỏ qua */ }
            }
            api.ganLai = function () {
                var t = api.tach; if (!t) return;
                if (api._tachCb) { try { api._tachCb(false); } catch (e) { /* bỏ qua */ } }
                api.tach = null; window.__vkxTachW = null;
                clearInterval(t.iv);
                try { api._tachHooks.forEach(function (h) { t.w.removeEventListener(h[0], h[1], h[2]); }); t.w.removeEventListener('pagehide', t.fn.pagehide); t.w.removeEventListener('resize', t.fn.resize); } catch (e) { /* bỏ qua */ }
                win.classList.remove('vkx-tach');
                document.body.appendChild(win); document.body.appendChild(toastEl);
                tBtn.title = 'Tách ra cửa sổ riêng (kéo sang màn hình khác)';
                fab.style.display = win.classList.contains('open') ? 'none' : 'block';
                if (api.fit && api.fit.run) api.fit.run();
                try { if (!t.w.closed) t.w.close(); } catch (e) { /* bỏ qua */ }
            };
            tBtn.onclick = function (e) {
                e.stopPropagation();
                if (api.tach) { api.ganLai(); return; }
                var pip = window.documentPictureInPicture, p;
                try { p = (pip && typeof pip.requestWindow === 'function') ? pip.requestWindow({ width: 900, height: 700 }).catch(function () { return popup(); }) : Promise.resolve(popup()); } catch (x) { p = Promise.resolve(popup()); }
                p.then(function (w2) {
                    if (!w2) { notify('Trình duyệt chặn cửa sổ bật lên: cho phép popup cho trang game rồi bấm lại.', 6000); return; }
                    dung(w2);
                });
            };
            window.addEventListener('pagehide', function () { if (api.tach) { try { api.tach.w.close(); } catch (e) { /* bỏ qua */ } } });
        })();

        /* ---- trạng thái ban đầu ---- */
        api.setSection('tl');   // Trợ Lý Gọn: đã bỏ mục Nhật Ký Cập Nhật
        if (ls('vkx_open') === '0') { win.classList.remove('open'); fab.style.display = 'block'; }
        else { win.classList.add('open'); fab.style.display = 'none'; }
        Fit.run();
        return api;
    })();
    /* Tài liệu (document) đang chứa cửa sổ Tool: trang game, hoặc cửa sổ phụ khi đã tách. Phần tử nằm TRONG Tool phải tìm / tạo ở đây; phần tử của GAME thì vẫn dùng `document`. */
    function vkDoc() { try { return UI.doc(); } catch (e) { return document; } }

    /* ═══════════════ DỮ LIỆU NGỰ LINH (thư viện game mới nhất) ═══════════════ */
    var NL_META = {"item.am_binh_lenh": ["phu_lieu", "hon"], "item.am_hon_cham": ["phap_khi", "hon"], "item.am_phach_chau": ["lieu", "hon"], "item.am_phu_chi": ["phu_lieu", "hon"], "item.am_thi_tho": ["lieu", "thi"], "item.am_thuy_chau": ["phu_lieu", "hon"], "item.au_trung_bich_hat": ["trung", "trung"], "item.au_trung_doc_ngo": ["trung", "trung"], "item.au_trung_hac_chu": ["trung", "trung"], "item.au_trung_huyet_co": ["trung", "trung"], "item.au_trung_kim_giap": ["trung", "trung"], "item.bach_co_phe_than": ["cong_phap", "trung"], "item.bach_co_sao": ["phap_khi", "trung"], "item.bach_cot_phan": ["phu_lieu", "thi"], "item.bach_khoi_tam_kinh": ["cong_phap", "khoi_loi"], "item.bach_mao_thi_quan": ["do_pho", "khoi_loi"], "item.bach_quy_chan_kinh": ["cong_phap", "hon"], "item.bach_quy_phien": ["phap_khi", "hon"], "item.bach_quy_vuong_phien": ["do_pho", "khoi_loi"], "item.bach_thu_cao": ["lieu", "thu"], "item.bach_thu_cuong_hong": ["cong_phap", "thu"], "item.bach_thu_linh_bai": ["phap_khi", "thu"], "item.bach_thu_thong_ngu": ["cong_phap", "thu"], "item.bach_trung_kinh": ["cong_phap", "trung"], "item.bat_hoa_dong_cot": ["do_pho", "khoi_loi"], "item.bat_hu_thi_kinh": ["cong_phap", "thi"], "item.bich_hat_vi": ["lieu", "trung"], "item.canh_kim_tinh": ["phu_lieu", "khoi_loi"], "item.chien_hon_phien": ["do_pho", "khoi_loi"], "item.chieu_hon_linh": ["phap_khi", "hon"], "item.chu_doc_nang": ["lieu", "trung"], "item.chuong_doc_tinh": ["phu_lieu", "trung"], "item.co_dinh": ["phap_khi", "trung"], "item.co_huyet_phan_bo": ["cong_phap", "trung"], "item.co_huyet_tinh": ["lieu", "trung"], "item.co_khoi_hach": ["phu_lieu", "khoi_loi"], "item.co_khoi_tan_giap": ["phu_lieu", "khoi_loi"], "item.co_mau_tam_kinh": ["cong_phap", "trung"], "item.co_mo_bach_cot": ["do_pho", "khoi_loi"], "item.co_moc_tam": ["phu_lieu", "linh_thu"], "item.cuong_sat_tinh": ["lieu", "thi"], "item.cuong_thi_nha": ["phu_lieu", "thi"], "item.cuu_am_thi_quan": ["phap_khi", "thi"], "item.cuu_chuyen_khoi_dien": ["cong_phap", "khoi_loi"], "item.cuu_u_am_hoa": ["phu_lieu", "hon"], "item.cuu_u_hon_hach": ["lieu", "hon"], "item.cuu_u_thi_hach": ["lieu", "thi"], "item.cuu_u_thi_kinh": ["cong_phap", "thi"], "item.dang_trien_thi_hai": ["do_pho", "khoi_loi"], "item.do_pho_cu_khoi": ["do_pho", "khoi_loi"], "item.do_pho_dong_giap": ["do_pho", "khoi_loi"], "item.do_pho_dong_hac": ["do_pho", "khoi_loi"], "item.do_pho_khoi_binh": ["do_pho", "khoi_loi"], "item.do_pho_khoi_tuong": ["do_pho", "khoi_loi"], "item.do_pho_moc_hau": ["do_pho", "khoi_loi"], "item.do_pho_moc_khoi": ["do_pho", "khoi_loi"], "item.do_pho_moc_lang": ["do_pho", "khoi_loi"], "item.do_pho_moc_nhan": ["do_pho", "khoi_loi"], "item.do_pho_thiet_thi": ["do_pho", "khoi_loi"], "item.doc_co_chan_kinh": ["cong_phap", "trung"], "item.dong_khoi_hach": ["phu_lieu", "khoi_loi"], "item.dp_thu_linh_phu": ["don_phuong", ""], "item.dp_thu_thu_phu": ["don_phuong", ""], "item.duong_co_quyet": ["cong_phap", "trung"], "item.duong_co_ung": ["phap_khi", "trung"], "item.duong_hach_dang": ["phap_khi", "khoi_loi"], "item.duong_hon_moc": ["phap_khi", "hon"], "item.duong_hon_quyet": ["cong_phap", "hon"], "item.duong_quy_kinh": ["cong_phap", "hon"], "item.duong_thi_quan": ["phap_khi", "thi"], "item.duong_thi_quyet": ["cong_phap", "thi"], "item.duong_thu_quyet": ["cong_phap", "thu"], "item.han_bang_thi_quan": ["do_pho", "khoi_loi"], "item.han_thiet": ["phu_lieu", "khoi_loi"], "item.hat_doc_nang": ["phu_lieu", "trung"], "item.hoang_tuyen_quy_kinh": ["cong_phap", "hon"], "item.hoe_am_moc": ["phu_lieu", "hon"], "item.hon_nguyen_kim_tuy": ["lieu", "khoi_loi"], "item.hon_phach_tan": ["lieu", "hon"], "item.hon_phien_tan": ["do_pho", "khoi_loi"], "item.huyen_am_thi_dinh": ["phap_khi", "thi"], "item.huyen_ti_quyet": ["cong_phap", "khoi_loi"], "item.huyen_van_phan": ["lieu", "khoi_loi"], "item.huyet_anh_tinh": ["phu_lieu", "thi"], "item.huyet_linh_chi": ["phu_lieu", "linh_thu"], "item.huyet_ngoc_quan": ["do_pho", "khoi_loi"], "item.huyet_sat_chau": ["lieu", "thi"], "item.huyet_tinh_yeu_thu": ["phu_lieu", "thu"], "item.huyet_tri_cot": ["do_pho", "khoi_loi"], "item.khoi_loi_ban": ["phap_khi", "khoi_loi"], "item.khoi_loi_hien_than": ["cong_phap", "khoi_loi"], "item.khoi_loi_nang": ["phap_khi", "khoi_loi"], "item.khoi_ti_thoa": ["phap_khi", "khoi_loi"], "item.khu_khoi_thuat": ["cong_phap", "khoi_loi"], "item.khu_thi_linh": ["phap_khi", "thi"], "item.khu_yeu_tien": ["phap_khi", "thu"], "item.kim_giap_xac": ["lieu", "trung"], "item.kim_tinh_phien": ["lieu", "linh_thu"], "item.kim_trung_si": ["lieu", "trung"], "item.le_hon_phien": ["do_pho", "khoi_loi"], "item.le_phach_tinh": ["lieu", "hon"], "item.linh_giao_binh": ["phap_khi", "khoi_loi"], "item.linh_kim_vun": ["lieu", "khoi_loi"], "item.linh_nhuc_can": ["lieu", "thu"], "item.linh_thu_dai": ["phap_khi", "thu"], "item.luyen_hon_quyet": ["cong_phap", "hon"], "item.luyen_thi_bi_luc": ["cong_phap", "thi"], "item.mang_hon_chi": ["phu_lieu", "linh_thu"], "item.moc_khoi_hach": ["phu_lieu", "khoi_loi"], "item.moc_khoi_quyet": ["cong_phap", "khoi_loi"], "item.muc_yeu_kinh": ["cong_phap", "thu"], "item.ngan_ti_khien_hoan": ["phap_khi", "khoi_loi"], "item.ngo_cong_doc_nang": ["phu_lieu", "trung"], "item.ngu_doc_co_tam": ["lieu", "trung"], "item.ngu_doc_dich": ["lieu", "trung"], "item.ngu_thu_an": ["cong_phap", "thu"], "item.ngu_thu_hoan": ["phap_khi", "thu"], "item.nhiep_hach_thuat": ["cong_phap", "khoi_loi"], "item.nhiep_hon_thuat": ["cong_phap", "hon"], "item.oan_hon_tinh": ["lieu", "hon"], "item.oan_hon_ty": ["phu_lieu", "hon"], "item.pham_thi": ["do_pho", "khoi_loi"], "item.phan_than_khoi_an": ["phap_khi", "khoi_loi"], "item.phe_kim_nha": ["lieu", "trung"], "item.phong_thao_nho": ["lieu", "linh_thu"], "item.phuc_thu_an_quyet": ["cong_phap", "thu"], "item.quy_khoc_thuat": ["cong_phap", "hon"], "item.tang_hon_chung": ["phap_khi", "hon"], "item.tao_hoa_khoi_kinh": ["cong_phap", "khoi_loi"], "item.thai_co_thu_huyet": ["lieu", "thu"], "item.thanh_doc_nang": ["lieu", "trung"], "item.thanh_dong_khau": ["lieu", "khoi_loi"], "item.thao_khoi_quyet": ["cong_phap", "khoi_loi"], "item.that_thai_doc_nang": ["lieu", "trung"], "item.thi_am_chau": ["lieu", "thi"], "item.thi_cot_tien": ["phap_khi", "thi"], "item.thi_du": ["phu_lieu", "thi"], "item.thi_hach": ["phu_lieu", "thi"], "item.thi_hoang_an": ["phap_khi", "thi"], "item.thi_huyet_tinh": ["lieu", "thi"], "item.thi_khi_nang": ["lieu", "thi"], "item.thi_khoi_hach": ["phu_lieu", "khoi_loi"], "item.thi_mao": ["phu_lieu", "thi"], "item.thi_no_chu": ["cong_phap", "thi"], "item.thi_sat_chan_kinh": ["cong_phap", "thi"], "item.thi_sat_trao": ["phap_khi", "thi"], "item.thi_vuong_cot_truong": ["phap_khi", "thi"], "item.thi_vuong_hieu_lenh": ["cong_phap", "thi"], "item.thien_cong_hap": ["phap_khi", "khoi_loi"], "item.thien_la_khoi_vong": ["phap_khi", "khoi_loi"], "item.thien_ngoai_van_thiet": ["phu_lieu", "khoi_loi"], "item.thien_nien_ha_thu_o": ["phu_lieu", "linh_thu"], "item.thien_tam_ti": ["lieu", "trung"], "item.thiet_moc_tiet": ["lieu", "khoi_loi"], "item.thieu_hon_quyet": ["cong_phap", "hon"], "item.thu_co_an": ["cong_phap", "trung"], "item.thu_hoang_chan_kinh": ["cong_phap", "thu"], "item.thu_linh_phu": ["phu", ""], "item.thu_thi_an": ["cong_phap", "thi"], "item.thu_thu_phu": ["phu", ""], "item.thu_vuong_tuy": ["lieu", "thu"], "item.thuc_khoi_chi": ["cong_phap", "khoi_loi"], "item.tinh_than_sa": ["lieu", "khoi_loi"], "item.toa_hon_ho_lo": ["do_pho", "khoi_loi"], "item.toai_hon_dinh": ["phap_khi", "hon"], "item.tram_ho_thi": ["do_pho", "khoi_loi"], "item.tram_hon_binh": ["do_pho", "khoi_loi"], "item.tran_van_an_hinh": ["phu", ""], "item.tran_van_co_chien": ["phu", ""], "item.tran_van_cu_luc": ["phu", ""], "item.tran_van_cuong_bao": ["phu", ""], "item.tran_van_dong_tam": ["phu", ""], "item.tran_van_giap_da": ["phu", ""], "item.tran_van_ho_chu": ["phu", ""], "item.tran_van_hut_linh": ["phu", ""], "item.tran_van_kiem_y": ["phu", ""], "item.tran_van_lien_no": ["phu", ""], "item.tran_van_nguyen_to": ["phu", ""], "item.tran_van_phan_chan": ["phu", ""], "item.tran_van_yeu_nha": ["phu", ""], "item.trung_bach_hac": ["trung", "linh_thu"], "item.trung_bach_linh_ho": ["trung", "linh_thu"], "item.trung_bach_ngac": ["trung", "thu"], "item.trung_bach_van_au_ho": ["trung", "linh_thu"], "item.trung_bang_so": ["trung", "thu"], "item.trung_bich_lan_mang": ["trung", "thu"], "item.trung_boi_son_quy": ["trung", "thu"], "item.trung_cam_ly": ["trung", "linh_thu"], "item.trung_giap_phien": ["lieu", "trung"], "item.trung_hac_phong_bao": ["trung", "thu"], "item.trung_hoa_lan": ["trung", "thu"], "item.trung_hoa_loan": ["trung", "thu"], "item.trung_hoa_nha": ["trung", "linh_thu"], "item.trung_hoa_vu_ke": ["trung", "thu"], "item.trung_huyen_quy": ["trung", "thu"], "item.trung_kim_mao_thu": ["trung", "linh_thu"], "item.trung_liet_khong_ung": ["trung", "thu"], "item.trung_ly_long": ["trung", "thu"], "item.trung_mac_ngoc_linh_mieu": ["trung", "linh_thu"], "item.trung_ngan_giac_loc": ["trung", "linh_thu"], "item.trung_ngan_nguyet_au_lang": ["trung", "linh_thu"], "item.trung_ngoc_tho": ["trung", "linh_thu"], "item.trung_phan_son_ho": ["trung", "thu"], "item.trung_sa_tich": ["trung", "thu"], "item.trung_tam_bao_dieu": ["trung", "linh_thu"], "item.trung_thanh_dieu": ["trung", "linh_thu"], "item.trung_thanh_loan": ["trung", "thu"], "item.trung_thanh_ngoc_linh_xa": ["trung", "linh_thu"], "item.trung_thanh_nguu": ["trung", "linh_thu"], "item.trung_thanh_van_quy": ["trung", "thu"], "item.trung_thanh_vu_hac": ["trung", "thu"], "item.trung_vuong_giap": ["lieu", "trung"], "item.tu_am_bai": ["phap_khi", "thi"], "item.tu_hon_binh": ["phap_khi", "hon"], "item.tu_kim": ["phu_lieu", "khoi_loi"], "item.tu_lan_thao": ["lieu", "thu"], "item.tu_si_thi_hai": ["do_pho", "khoi_loi"], "item.u_minh_hon_phien": ["do_pho", "khoi_loi"], "item.u_minh_hon_tinh": ["lieu", "hon"], "item.u_minh_quy_dien": ["cong_phap", "hon"], "item.van_co_no": ["phap_khi", "khoi_loi"], "item.van_co_phien": ["phap_khi", "trung"], "item.van_co_thien_kinh": ["cong_phap", "trung"], "item.van_doc_phien": ["phap_khi", "trung"], "item.van_hon_phien": ["phap_khi", "hon"], "item.van_quy_phien": ["phap_khi", "hon"], "item.van_thu_quy_tong": ["cong_phap", "thu"], "item.van_thu_te_minh": ["cong_phap", "thu"], "item.van_yeu_phien": ["phap_khi", "thu"], "item.xich_dong_khoi_quyet": ["cong_phap", "khoi_loi"], "item.xich_kim_dich": ["lieu", "khoi_loi"], "item.yeu_dan_1": ["phu_lieu", "thu"], "item.yeu_dan_2": ["phu_lieu", "thu"], "item.yeu_dan_3": ["phu_lieu", "thu"], "item.yeu_dan_4": ["phu_lieu", "thu"], "item.yeu_dan_5": ["phu_lieu", "thu"], "item.yeu_hoang_phien": ["phap_khi", "thu"], "item.yeu_lang_nhuc": ["lieu", "thu"], "item.huyen_co_lang_do": ["do_pho", "khoi_loi"], "item.kim_hac_bi_do": ["do_pho", "khoi_loi"], "item.chien_khoi_chan_do": ["do_pho", "khoi_loi"], "item.tuong_hon_ho_phu": ["do_pho", "hon"], "item.hong_y_le_phach": ["do_pho", "hon"], "item.cuu_tu_hon_dang": ["do_pho", "hon"], "item.toa_hoa_dao_khu": ["do_pho", "thi"], "item.huyen_bang_co_quan": ["do_pho", "thi"], "item.han_bat_tan_khu": ["do_pho", "thi"], "item.trung_xich_diem_cau": ["trung", "linh_thu"], "item.trung_tu_dien_hau": ["trung", "linh_thu"], "item.trung_thuc_thiet_thu": ["trung", "linh_thu"], "item.trung_bach_trach": ["trung", "linh_thu"], "item.trung_da_anh_kieu": ["trung", "linh_thu"], "item.trung_huyen_duc_buc": ["trung", "linh_thu"], "item.tran_van_toa_cot": ["phu", ""], "item.tran_van_tien_vu": ["phu", ""], "item.tran_van_ti_thuan": ["phu", ""], "item.tran_van_lien_khoi": ["phu", ""], "item.tran_van_thien_ti": ["phu", ""], "item.tran_van_hac_vu": ["phu", ""], "item.tran_van_thi_bao": ["phu", ""], "item.tran_van_thiet_thuan": ["phu", ""], "item.tran_van_chan_dia": ["phu", ""], "item.tran_van_tran_hon": ["phu", ""], "item.tran_van_xuyen_giap": ["phu", ""], "item.tran_van_loi_tieu": ["phu", ""], "item.tran_van_loi_vuc": ["phu", ""], "item.tran_van_lien_quan": ["phu", ""]}; /* mã vật phẩm → [nhóm, nhánh] */
     /* [mã, tên, nguồn, nơi, địa hình, cảnh giới, vật phẩm, loại] */
     /* bản dự phòng khi game không đưa dữ liệu sinh vật ra ngoài */
    /* Kho Thể Chất đóng gói sẵn: dự phòng cho mô tả Thể Chất của Trợ Lý khi game chưa trả dữ liệu. */
    var THE_CHAT_DB = {"the_chat.pham_the": {"id": "the_chat.pham_the", "ten": "Phàm Thể", "mo_ta": "Thân thể bình thường, kinh mạch không có gì đặc biệt.", "icon": "👤", "khuon": ". . f 4 e 4 5 . .\n. d 3 2 2 2 3 3 .\n5 3 2 1 1 1 2 3 5\n4 2 1 0 0 0 1 c 4\n4 2 1 0 D 0 1 2 4\n4 2 1 0 0 0 1 2 4\n5 3 2 1 b 1 2 3 5\n. 3 3 2 2 2 3 3 .\n. . 5 4 e 4 5 . .\n", "ti_le": 80}, "the_chat.bach_thao": {"id": "the_chat.bach_thao", "ten": "Bách Thảo Thể", "mo_ta": "Huyết mạch quen mùi thảo mộc từ trong bụng mẹ. Kinh mạch như người thường, nhưng thuốc vào người thấm nhanh, đan dược, linh quả lâu nhạt hơn người khác; đan hồi trong trận mạnh thêm 50%, khí huyết dày hơn một chút.", "icon": "🌿", "khuon": ". . f 4 e 4 5 . .\n. d 3 2 2 2 3 3 .\n5 3 2 1 1 1 2 3 5\n4 2 1 0 0 0 1 c 4\n4 2 1 0 D 0 1 2 4\n4 2 1 0 0 0 1 2 4\n5 3 2 1 b 1 2 3 5\n. 3 3 2 2 2 3 3 .\n. . 5 4 e 4 5 . .\n", "dac_tinh": {"duoc_khang": 0.3, "dan_tran": 0.5, "khi_huyet": 0.1, "khang_doc": 0.2}, "ti_le": 4, "ti_le_xuat_than": {"hoc_do_dan_phong": 20, "con_thay_lang": 20}}, "the_chat.thiet_cot": {"id": "the_chat.thiet_cot", "ten": "Thiết Cốt", "mo_ta": "Gân cốt rắn như sắt, kinh mạch rộng mà ít huyệt khiếu. Chịu đòn tốt, hợp thể tu.", "icon": "🛡️", "khuon": ". . f 5 4 4 4 5 5 . .\n. 3 3 3 2 2 2 3 3 3 .\n5 3 2 2 1 1 1 2 2 3 5\n4 2 1 1 0 0 0 1 1 c 4\n4 2 1 1 0 D 0 1 1 2 4\n4 2 1 1 0 0 0 1 1 2 4\n5 3 2 2 1 1 1 2 2 3 5\n. 3 3 3 2 2 2 3 3 3 .\n. . 5 5 4 e 4 5 5 . .\n", "dac_tinh": {"khi_huyet": 0.3, "ho_the": 0.05, "the_uy_luc": 0.15, "khang_hieu_ung": 0.1}, "ti_le": 8, "ti_le_xuat_than": {"con_chau_tuan_bien": 60}}, "the_chat.kiem_cot": {"id": "the_chat.kiem_cot", "ten": "Kiếm Cốt", "mo_ta": "Xương sống thẳng như kiếm, kinh mạch dài và hẹp. Kiếm trong tay như mọc ra từ thân.", "icon": "⚔️", "khuon": ". . f . .\n. 5 4 5 .\n5 4 e 4 5\n4 4 3 4 4\n4 3 d 3 4\n3 3 2 3 3\n3 2 c 2 3\n2 2 1 2 2\n2 1 b 1 2\n1 0 0 0 1\n1 0 D 0 1\n1 0 0 0 1\n. 1 1 1 .\n", "dac_tinh": {"kiem_uy_luc": 0.25, "kinh_lo_toi_da": 7}, "ti_le": 4}, "the_chat.hoang_co": {"id": "the_chat.hoang_co", "ten": "Hoang Cổ Thánh Thể", "mo_ta": "Thể chất thượng cổ. Kinh mạch rộng như sông, sinh ra không một huyệt khiếu, thân thể nuốt linh khí nên tu luyện chậm; mỗi cảnh giới đạt Hoàn Mỹ, thân thể lại tôi thêm một tầng và mở ra một huyệt khiếu.", "icon": "👑", "khuon": ". . 5 5 4 4 4 5 5 . .\n. 3 3 3 2 2 2 3 3 3 .\n5 3 2 2 1 1 1 2 2 3 5\n5 3 2 2 1 1 1 2 2 3 5\n4 2 1 1 0 0 0 1 1 2 4\n4 2 1 1 0 D 0 1 1 2 4\n4 2 1 1 0 0 0 1 1 2 4\n5 3 2 2 1 1 1 2 2 3 5\n5 3 2 2 1 1 1 2 2 3 5\n. 3 3 3 2 2 2 3 3 3 .\n. . 5 5 4 4 4 5 5 . .\n", "dac_tinh": {"khi_huyet": 0.5, "hoan_my_khi_huyet": 0.05, "phan_phe": 0.5, "toc_do": -0.15, "khang_hieu_ung": 0.1}, "ti_le": 4}, "the_chat.cuu_am": {"id": "the_chat.cuu_am", "ten": "Cửu Âm Tuyệt Mạch", "mo_ta": "Âm khí tụ trong chín đường kinh mạch. Huyệt khiếu dày đặc, âm khí hóa chiêu băng càng sắc, tu luyện nhanh; nhưng chưa bước vào Luyện Khí thì khó sống quá ba mươi.", "icon": "❄️", "khuon": "5 4 4 e 4 4 5\nf d 2 b 2 c 5\n3 c 0 0 0 2 3\n4 1 0 D 0 1 e\n3 2 0 0 0 c 3\n4 c 2 b 2 3 4\n5 5 3 d 3 f 5\n", "dac_tinh": {"ep_bang": 0.3, "tho_pham_nhan": 30, "toc_do": 0.2, "uy_luc_he": {"bang": 0.25}, "khang_bang": 0.2}, "ti_le": 4}, "the_chat.am_hon": {"id": "the_chat.am_hon", "ten": "Âm Hồn Thể", "mo_ta": "Hồn phách nặng hơn thân xác, sinh ra đã nghe được tiếng người chết. Huyệt khiếu nhiều, khí huyết mỏng; người luyện thi, dưỡng hồn nuôi thi khôi, quỷ hồn tốn ít ngự lực hơn.", "icon": "👻", "khuon": ". . . 5 f 5 . . .\n. . 4 4 e 4 4 . .\n. 5 3 2 2 2 3 d .\n5 3 2 1 1 1 2 3 5\ne 2 1 0 0 0 1 2 4\n4 c 1 0 D 0 1 c 4\n5 3 2 0 0 0 2 3 5\n. 4 b 1 1 1 2 4 .\n. . 3 2 . 2 3 . .\n. . . 5 . 5 . . .\n", "dac_tinh": {"khi_huyet": -0.1}, "ti_le": 2, "ti_le_xuat_than": {"con_thay_cung": 15}}, "the_chat.huyen_vu": {"id": "the_chat.huyen_vu", "ten": "Huyền Vũ Thể", "mo_ta": "Thân như mai rùa, kinh mạch tròn kín, gần như không một huyệt khiếu. Chịu đòn giỏi, tà công khó phản phệ, nhưng tu luyện chậm.", "icon": "🐢", "khuon": ". . . 5 4 4 4 5 . . .\n. . 5 3 3 3 3 3 5 . .\n. 4 3 2 2 2 2 2 3 4 .\n5 3 2 1 1 1 1 1 2 3 5\n4 3 2 1 0 0 0 1 2 c 4\n4 2 1 1 0 D 0 1 1 2 4\n4 3 2 1 0 0 0 1 2 3 4\n5 3 2 1 1 1 1 1 2 3 5\n. 4 3 2 2 2 2 2 3 4 .\n. . 5 3 3 3 3 3 5 . .\n. . . 5 4 e 4 5 . . .\n", "dac_tinh": {"khi_huyet": 0.4, "phan_phe": 0.5, "toc_do": -0.15, "ho_the": 0.1, "ho_the_tran": 0.05, "khang_hieu_ung": 0.15}, "ti_le": 2, "ti_le_xuat_than": {"nguoi_giu_dai": 15}}, "the_chat.liet_duong": {"id": "the_chat.liet_duong", "ten": "Liệt Dương Thể", "mo_ta": "Dương khí trong người cháy như mặt trời giữa trưa. Kinh mạch nhỏ mà tu luyện nhanh, có điều tà công vào người thì phản phệ dữ hơn.", "icon": "☀️", "khuon": ". . . . . 5 . . . . .\n. . . . . f . . . . .\n. . . 4 3 3 3 4 . . .\n. . 3 2 1 1 1 2 3 . .\n. 4 2 1 0 0 0 1 2 4 .\n5 d 3 1 0 D 0 1 3 e 5\n. 4 2 1 0 0 0 1 2 4 .\n. . 3 2 1 b 1 2 3 . .\n. . . 4 3 3 3 4 . . .\n. . . . . c . . . . .\n. . . . . 5 . . . . .\n", "dac_tinh": {"toc_do": 0.2, "phan_phe": 1.5, "uy_luc_he": {"hoa": 0.25}, "khang_hoa": 0.2}, "ti_le": 2, "ti_le_xuat_than": {"linh_quan_ai": 12}}, "the_chat.van_doc": {"mo_ta": "Sinh ra đã ngậm độc khí trong máu, rắn rết cắn phải tự lăn ra chết. Độc qua tay càng thêm hiểm, độc ngấm vào kẻ khác lại nuôi thân mình; có điều thuốc thang vào người bị độc khí ăn mất một phần.", "ti_le": 2, "khuon": ". . . 5 f 5 . . .\n. . 4 4 e 4 4 . .\n. . 4 3 3 3 4 . .\n. . . 3 d 3 . . .\n. . 3 2 2 2 3 . .\n. 3 2 1 1 1 2 3 .\n5 3 1 0 0 0 1 c 5\n4 2 1 0 D 0 1 2 4\n5 3 1 0 0 0 1 3 5\n. 4 2 b 1 1 2 4 .\n. . 5 3 2 3 5 . .\n", "dac_tinh": {"doc_uy_luc": 0.3, "doc_tang": 1, "doc_duong": 0.3, "khang_doc": 0.3, "dan_tran": -0.3, "duoc_khang": -0.1}, "id": "the_chat.van_doc", "ten": "Vạn Độc Thể", "icon": "☠️"}, "the_chat.cuu_u": {"mo_ta": "Thân sinh ra nơi âm khí chín tầng đất tụ lại, đèn trong phòng tự lụi khi ngươi bước vào. Ám khí trong kinh mạch hóa chiêu Ám càng hiểm, kẻ trúng mà muốn hồi sức thì sinh cơ chảy sang ngươi; nhưng lôi hỏa đánh vào thân này đau gấp bội.", "ti_le": 2, "khuon": ". . 5 e 4 4 5 . .\n. 4 3 3 d 3 3 5 .\n5 3 2 1 1 1 c 3 4\n4 3 1 0 0 0 1 3 e\n4 d 1 0 D 0 1 2 4\nf 3 c 0 0 0 1 3 4\n5 3 2 1 b 1 2 3 5\n. 5 3 2 2 2 3 4 .\n. . 5 4 f 4 5 . .\n", "dac_tinh": {"ep_am": 0.3, "uy_luc_he": {"am": 0.25}, "doat_sinh": 0.5, "than_am": true}, "id": "the_chat.cuu_u", "ten": "Cửu U Thể", "icon": "🌑"}};

    /* ═══════════════ MODULE 1: TRỢ LÝ (tính toán, chỉ đọc dữ liệu game) ═══════════════ */
    var Assist = (function (UI) {
  const S = { core: null, best: null, abort: false, gen: 0 };
  const body = UI.body, tabsEl = UI.tabs, groupsEl = UI.groups;

  // ───────────────────────── 1. Nạp lõi game (qua tuTien.core, không còn dò regex hay nạp bản sao game) ─────────────────────────
  // Mọi hàm lấy theo tên gốc trong mã nguồn game (tuTien.core['<module>'].<hàm>), nên không vỡ khi game đổi tên rút gọn sau mỗi bản build.
  // Cột 1: khóa Tool dùng · cột 2: module · cột 3: tên hàm trong game. Bắt buộc: thiếu thì Tool báo rõ module.hàm nào mất.
  const CORE_REQUIRED = [
    ['tinhTocChien', 'combat/autoCombat', 'tinhTocChien'], ['taoBenTa', 'combat/setup', 'taoBenTa'], ['taoBenDich', 'combat/setup', 'taoBenDich'],
    ['tinhKinhMach', 'character/kinh_mach', 'tinhKinhMach'], ['oCuaManh', 'character/kinh_mach', 'oCuaManh'], ['kiemTraDat', 'character/kinh_mach', 'kiemTraDat'],
    ['chuanBiDotPha', 'progress/dot_pha', 'chuanBiDotPha'], ['hangTong', 'progress/tong_mon', 'hangTong'], ['thieuDeThangCap', 'progress/tong_mon', 'thieuDeThangCap'],
    ['tongMonCua', 'progress/tong_mon', 'tongMonCua'], ['thoNguyenToiDa', 'character/character', 'thoNguyenToiDa'], ['trialOpponent', 'progress/tournament', 'trialOpponent'],
    ['timDich', 'character/npc', 'timDich'], ['tenCanhGioi', 'kernel/realms', 'tenCanhGioi'], ['travelYears', 'world/travel', 'travelYears'],
    ['canhGioi', 'kernel/realms', 'canhGioi'], ['Rng', 'kernel/rng', 'Rng'], ['giaMua', 'world/phong_tho', 'giaMua'], ['slotDaMo', 'world/suong', 'slotDaMo'],
    ['shelfStock', 'encounter/shop/market', 'shelfStock'],
  ];
  // Tính năng phụ: thiếu thì chỉ tính năng đó tắt, phần còn lại vẫn chạy.
  const CORE_OPTIONAL = [
    ['dotShapeCost', 'balance/cultivation', 'dotShapeCost', 'giá văn độc/thiêu/huyết (Bản Mệnh)'], ['validPlacements', 'character/kinh_mach', 'validPlacements', 'chỗ đặt hợp lệ nhanh (Auto Build)'], ['nextLoadoutCost', 'character/meridianLoadout', 'nextLoadoutCost', 'giá mở bộ kinh mạch kế (8.8.1-thu.2)'],
    ['viewShop', 'encounter/shop/view', 'viewShop', 'hàng tiệm đúng như game vẽ (Tìm Đồ)'],
    ['pillFitsRealm', 'progress/dot_pha', 'pillFitsRealm', 'đan hợp cảnh giới đột phá'], ['pillMaxRealm', 'progress/dot_pha', 'pillMaxRealm', 'cảnh giới tối đa của đan'],
    ['facilitiesAt', 'encounter/director', 'facilitiesAt', 'tên tiện ích ở một nơi'], ['placeActivities', 'encounter/director', 'placeActivities', 'mã tiện ích ở một nơi'], ['giaBan', 'world/phong_tho', 'giaBan', 'giá bán'],
    ['tinhDiemKiep', 'progress/luan_hoi', 'tinhDiemKiep', 'điểm luân hồi'], ['xepBang', 'character/nhan_vat', 'xepBang', 'bảng Thiên Kiêu'],
    ['chuanBiBeQuan', 'progress/be_quan', 'chuanBiBeQuan', 'thông tin bế quan'], ['retreatTargetGain', 'progress/be_quan', 'retreatTargetGain', 'tu vi còn thiếu'],
    ['retreatGain', 'progress/be_quan', 'retreatGain', 'tu vi theo số năm'], ['tocDoTuLuyen', 'character/character', 'tocDoTuLuyen', 'tốc độ tu luyện'],
    ['phanBoKhaoHach', 'progress/luyen_che', 'phanBoKhaoHach', 'thi nghề'], ['thieuDeKhaoHach', 'progress/luyen_che', 'thieuDeKhaoHach', 'điều kiện thi nghề'],
    ['chuanBiLuyen', 'progress/luyen_che', 'chuanBiLuyen', 'luyện chế'], ['nguonDiemGoc', 'progress/luyen_che', 'nguonDiemGoc', 'điểm luyện chế'],
    ['bangTreoThuong', 'world/bounty', 'bangTreoThuong', 'bảng treo thưởng'], ['bongLoc', 'progress/tong_mon', 'bongLoc', 'bổng lộc'],
    ['tienCuDuoc', 'progress/tong_mon', 'tienCuDuoc', 'tiến cử'], ['revealedCombatRisk', 'encounter/choice_risk', 'revealedCombatRisk', 'ước lượng trận của game'],
    ['createRun', 'kernel/run', 'createRun', 'tạo kiếp mới (Auto Reroll)'], ['glutRoom', 'world/market_glut', 'glutRoom', 'chợ ngập hàng'], ['conCho', 'character/tui_do', 'conCho', 'chỗ trong túi (Auto Buôn Bán)'], ['glutNation', 'world/market_glut', 'glutNation', 'nước của chợ (Auto Buôn Bán)'], ['glutKind', 'world/market_glut', 'glutKind', 'loại tính ngập hàng'], ['glutCluster', 'world/market_glut', 'glutCluster', 'cụm phẩm tính ngập hàng'],
    ['doChenh', 'encounter/do_hiem', 'doChenh', 'độ nguy hiểm (chênh cấp)'], ['mucHiem', 'encounter/do_hiem', 'mucHiem', 'độ nguy hiểm (mức)'],
    ['namLinhNgo', 'character/kinh_mach', 'namLinhNgo', 'năm lĩnh ngộ'], ['masteryMult', 'character/kinh_mach', 'masteryMult', 'hệ số lĩnh ngộ'],
    ['effectiveStat', 'character/stats', 'effectiveStat', 'chỉ số nhân vật'], ['gradeMult', 'character/pham', 'gradeMult', 'hệ số phẩm'],
    ['skillCap', 'character/pham', 'skillCap', 'trần pháp lực của món'], ['spellPower', 'balance/combat', 'spellPower', 'pháp lực theo cảnh giới'],
    ['drugCapped', 'character/character', 'drugCapped', 'đan đã kháng ở cảnh giới này'], ['drugUsesLeft', 'character/character', 'drugUsesLeft', 'số viên đan còn thấm (lượt dồn theo cảnh giới)'],
    ['drugTargetsOf', 'character/character', 'drugTargetsOf', 'chỉ số của đan bị dược kháng'], ['drugRetention', 'character/character', 'drugRetention', 'hệ số dược kháng mỗi lần dùng'], ['nextAutomatedAction', 'combat/playerAutomation', 'nextAutomatedAction', 'AI tự đánh từng lượt (Auto Săn Yêu)'],
    ['checkChance', 'kernel/checks', 'checkChance', 'tỉ lệ kiểm tra chỉ số (Soi Sự Kiện)'], ['partialChance', 'kernel/checks', 'partialChance', 'tỉ lệ nửa vời (Soi Sự Kiện)'], ['chiSoHieuDung', 'kernel/checks', 'chiSoHieuDung', 'chỉ số hiệu dụng (Soi Sự Kiện)'], ['doKho', 'kernel/checks', 'doKho', 'độ khó kiểm tra (Soi Sự Kiện)'], ['linhThachBac', 'kernel/realms', 'linhThachBac', 'quy linh thạch theo bậc (Soi Sự Kiện)'], ['currentChoices', 'encounter/encounter', 'currentChoices', 'lựa chọn đang hiện (Soi Sự Kiện)'],
    ['huntTargets', 'world/hunt', 'huntTargets', 'sổ loài săn theo ô (Tìm Đồ)'], ['shelfCandidates', 'encounter/shop/market', 'shelfCandidates', 'hàng có thể bày của kệ tiệm (Tìm Đồ)'], ['herbsAt', 'world/forage', 'herbsAt', 'dược liệu mọc ở ô (Tìm Đồ)'],
    ['huntDrops', 'world/hunt', 'huntDrops', 'tỉ lệ rơi khi săn (Săn Nguyên Liệu)'], ['tableDropChances', 'combat/loot', 'tableDropChances', 'tỉ lệ rơi theo mức địch (Săn Nguyên Liệu)'], ['beastCoreChance', 'combat/loot', 'beastCoreChance', 'tỉ lệ yêu đan theo mức (Săn Nguyên Liệu)'], ['itemSources', 'content/itemSources', 'itemSources', 'nguồn ra của vật (Săn Nguyên Liệu)'],
    ['healTooWeak', 'kernel/effects', 'healTooWeak', 'đan chữa thương quá yếu'], ['itemUseBlockReason', 'kernel/effects', 'itemUseBlockReason', 'lý do chặn dùng vật'],
    ['describeCondition', 'kernel/conditions', 'describeCondition', 'mô tả điều kiện chưa thỏa'],
    ['soLinhThachThuong', 'kernel/effects', 'soLinhThachThuong', 'linh thạch thật của thưởng sự kiện'], ['capViec', 'kernel/context', 'capViec', 'cấp việc tính linh thạch'], ['tocDoTuLuyen', 'character/character', 'tocDoTuLuyen', 'tốc độ tu luyện (tu vi sự kiện)'],
    ['namLanhHet', 'kernel/time', 'namLanhHet', 'năm lành thương (Auto Săn Yêu dưỡng thương)'],
    ['hanhDong', 'combat/actions', 'hanhDong', 'mô phỏng hành động trận (Dự Kiến Thật)'], ['ketQuaTran', 'combat/result', 'ketQuaTran', 'kết quả trận mô phỏng (Dự Kiến Thật)'],
    ['giaBoChay', 'combat/actions', 'giaBoChay', 'giá bỏ chạy theo luật game'], ['escapeGreed', 'combat/actions', 'escapeGreed', 'loại tài sản địch chấp nhận khi dụ bỏ chạy'], ['escapeBlock', 'combat/actions', 'escapeBlock', 'điều kiện game khóa mọi đường bỏ chạy'], ['giaTriGoiNem', 'combat/actions', 'giaTriGoiNem', 'giá trị gói vật phẩm hối lộ'], ['tiLeThoatNem', 'combat/actions', 'tiLeThoatNem', 'xác suất thoát bằng gói hối lộ'],
    ['refineQuote', 'character/natal', 'refineQuote', 'chi phí tế luyện bản mệnh'], ['ascendQuote', 'character/natal', 'ascendQuote', 'chi phí nâng giai bản mệnh'],
    ['refineBlock', 'character/natal', 'refineBlock', 'kiểm tra tế luyện'], ['natalItemError', 'character/natal', 'natalItemError', 'món làm bản mệnh'],
    ['ascendBlock', 'character/natal', 'ascendBlock', 'kiểm tra nâng giai'], ['temperBlock', 'character/natal', 'temperBlock', 'kiểm tra huyết luyện'],
    ['devourCandidates', 'progress/natal_act', 'devourCandidates', 'ứng viên văn khi nuốt'], ['devourItemError', 'progress/natal_act', 'devourItemError', 'kiểm tra nuốt món'],
    ['innateRuneOf', 'character/natalRunes', 'innateRuneOf', 'văn bẩm sinh của món'],
    ['breakthroughGrade', 'progress/dot_pha', 'breakthroughGrade', 'phẩm đạo cơ khi đột phá thành công'],
    ['fateBound', 'character/npc', 'fateBound', 'NPC bị mệnh đồ trói (nhãn ở Nhân Mạch / Thiên Kiêu)'], ['coLuatHieuLuc', 'combat/turn', 'coLuatHieuLuc', 'trận còn giữ luật (trần thương thế ở Dự Kiến Thật)'],
    ['xungKich', 'progress/dot_pha', 'xungKich', 'đoán trước kết quả xung kích trên bản sao (cột Dự đoán ở Đột Phá)'],
    ['hasFiveIntent', 'progress/intent', 'hasFiveIntent', 'linh căn Ngũ Hành có Ngũ hành ý (dòng Linh căn ở Tổng Quan)'], ['fiveWeakest', 'progress/intent', 'fiveWeakest', 'hệ yếu nhất của Ngũ hành ý'], ['fiveHeTier', 'progress/intent', 'fiveHeTier', 'bậc một hệ Ngũ hành ý'], ['intentPointsOf', 'progress/intent', 'intentPointsOf', 'điểm từng hệ ý cảnh'], ['intentName', 'progress/intent', 'intentName', 'tên ý cảnh (thẻ Ý Cảnh)'], ['intentTier', 'progress/intent', 'intentTier', 'bậc ý cảnh theo điểm'], ['intentTierName', 'progress/intent', 'intentTierName', 'tên bậc ý cảnh'], ['mainIntentOf', 'progress/intent', 'mainIntentOf', 'ý cảnh đang theo'], ['activeIntent', 'progress/intent', 'activeIntent', 'ý cảnh đang có buff'], ['intentBuffText', 'progress/intent', 'intentBuffText', 'lời buff ý cảnh'], ['pickDiTuong', 'progress/intent', 'pickDiTuong', 'dị anh khi đột phá'], ['intentLabelForGrade', 'progress/intent', 'intentLabelForGrade', 'tên ý cảnh trong phẩm Hóa Thần'], ['fiveElementTier', 'progress/intent', 'fiveElementTier', 'bậc Ngũ hành ý'], ['mercyBuff', 'progress/intent', 'mercyBuff', 'buff Từ bi'],
    ['pityPoints', 'kernel/pity', 'pityPoints', 'điểm xui pity ẩn (khối Cơ duyên tích dần)'], ['pityChance', 'kernel/pity', 'pityChance', 'tỉ lệ thật khi có pity (khối Cơ duyên tích dần)'],
    ['isBorrowedHeirloom', 'character/heirloom', 'isBorrowedHeirloom', 'đồ trấn phái đang mượn của tông (thẻ Đồ mượn)'], ['heirloomRedeemCost', 'progress/tong_mon', 'heirloomRedeemCost', 'tiền chuộc đồ mượn khi xuống núi (thẻ Đồ mượn)'], ['giaDoiTong', 'progress/tong_mon', 'giaDoi', 'giá cống hiến của một món ở tông mình (thẻ Đồ mượn)'],
    ['karmaOf', 'character/stats', 'karmaOf', 'nghiệp hiện có (khối Tâm ma & Nghiệp ở Đột Phá)'], ['ordinaryDemonOf', 'character/stats', 'ordinaryDemonOf', 'tâm ma thường (khối Tâm ma & Nghiệp)'], ['penanceAmount', 'progress/heartDemon', 'penanceAmount', 'nghiệp gỡ một lần khổ tu (khối Tâm ma & Nghiệp)'], ['penanceBlock', 'progress/heartDemon', 'penanceBlock', 'lý do chưa khổ tu sám hối được (khối Tâm ma & Nghiệp)'],
    ['datThienMenh', 'progress/luan_hoi', 'datThienMenh', 'chọn Thiên Mệnh (Auto Reroll)'], ['xuatThanCoThe', 'kernel/run', 'xuatThanCoThe', 'danh sách xuất thân chọn được (Auto Reroll)'], ['isHardcoreOrWorse', 'balance/difficulty', 'isHardcoreOrWorse', 'Đạo Lộ bỏ Thiên Mệnh (Auto Reroll)'],
    ['techniqueSpeedBonus', 'character/character', 'techniqueSpeedBonus', 'sức dẫn kinh mạch: nén "Tu luyện" của mảnh vượt ngưỡng'],
    // 7.17.4-thu.24: Bản Mệnh gợi ý pháp khí + văn khắc (chỉ hàm thuần, tính trên món giả, không ghi state)
    ['fieldBeds', 'progress/dong_phu', 'fieldBeds', 'số luống linh điền (thẻ Linh điền)'], ['namChin', 'progress/dong_phu', 'namChin', 'năm chín linh dược ở linh điền (thẻ Linh điền)'],
    ['natalItemOf', 'character/natalOutput', 'natalItemOf', 'chiêu bản mệnh sau tầng/phẩm/văn (gợi ý bản mệnh)'], ['collectRuneMods', 'character/natalRunes', 'collectRuneMods', 'tác dụng của bộ văn lên chiêu (gợi ý văn khắc)'],
    ['groupAllows', 'character/natalRunes', 'groupAllows', 'luật nhóm văn khắc (gợi ý văn khắc)'],
    ['spiritRootChoices', 'progress/luan_hoi', 'spiritRootChoices', 'phẩm linh căn chọn được (Auto Reroll)'], ['constitutionChoices', 'progress/luan_hoi', 'constitutionChoices', 'thể chất chọn được (Auto Reroll)'], ['birthCost', 'progress/luan_hoi', 'birthCost', 'phí chọn linh căn / thể chất (Auto Reroll)'],
    // 7.17.4-thu.14: công thức thật thay ước lượng (Kế Hoạch Đi, Vực, Lộ trình, Tìm Đồ, Đấu giá); chỉ hàm đọc/thuần
    ['huntCount', 'world/hunt', 'huntCount', 'số lần săn còn tính ở ô (Kế Hoạch Đi)'],
    ['herbPatchAt', 'world/forage', 'herbPatchAt', 'ổ thuốc thật của ô theo mùa (Kế Hoạch Đi)'], ['seasonStarts', 'world/forage', 'seasonStarts', 'mốc đầu mùa của ô (Kế Hoạch Đi)'], ['yearsToNextHerbSeason', 'world/forage', 'yearsToNextHerbSeason', 'số năm tới mùa thuốc kế (Kế Hoạch Đi)'],
    ['giaBanLo', 'world/phong_tho', 'giaBanLo', 'tổng tiền bán một lô (Đấu giá)'], ['tuViCan', 'kernel/realms', 'tuViCan', 'tu vi đầy một tiểu cảnh giới (Lộ trình)'],
    ['encounterRoute', 'encounter/route', 'encounterRoute', 'tuyến của sự kiện (Tìm Đồ)'],
    ['restoreByPill', 'combat/actions', 'restoreByPill', 'hồi phục khi nuốt đan trong trận (Vực)'],
    ['prepareReforge', 'progress/grade', 'prepareReforge', 'xem trước trùng kết (Đột Phá)'], ['reforgeBlockReason', 'progress/grade', 'reforgeBlockReason', 'lý do chưa trùng kết được'], ['nurtureBlockReason', 'progress/grade', 'nurtureBlockReason', 'lý do chưa ôn dưỡng được'], ['phamDotPha', 'progress/dot_pha', 'phamDotPha', 'phẩm đạo cơ hiện tại'],
    ['vaoTongMon', 'progress/tong_mon', 'vaoTongMon', 'bái nhập tông trên bản sao (Tìm Tông Môn)'], ['xemTongMon', 'progress/tong_mon', 'xemTongMon', 'đặc ân / chủ tu của tông (Tìm Tông Môn)'], ['giaLinhMachNam', 'progress/tong_mon', 'giaLinhMachNam', 'giá linh mạch sư môn'], ['phiXuongNui', 'progress/tong_mon', 'phiXuongNui', 'phí xuống núi êm'],
    ['taoTran', 'combat/setup', 'taoTran', 'dựng trận mô phỏng (đo sức linh vật / hảo hữu)'], ['taoDongMinh', 'combat/setup', 'taoDongMinh', 'dựng đồng minh (hảo hữu)'], ['scaleAlly', 'combat/setup', 'scaleAlly', 'sức đồng minh khi đi hai người'],
    ['familiarSetup', 'combat/familiar', 'familiarSetup', 'đội linh vật vào trận (đo sức linh vật)'], ['equipFamiliar', 'familiar/slots', 'equipFamiliar', 'đeo linh vật trên bản sao (đo sức)'],
    ['dongHanhTran', 'character/nhan_vat', 'dongHanhTran', 'bạn đồng hành vào trận (hảo hữu)'], ['canInviteCompanion', 'character/place_social', 'canInviteCompanion', 'mời đồng hành được ngay (hảo hữu)'],
    ['kinhNghiemMe', 'progress/luyen_che', 'kinhNghiemMe', 'kinh nghiệm một mẻ luyện chế (Lộ trình nghề)'], ['tranKinhNghiem', 'progress/luyen_che', 'tranKinhNghiem', 'ngưỡng kinh nghiệm bậc nghề (Lộ trình nghề)'],
    ['towerBetweenFloorsSelf', 'tower/climb', 'towerBetweenFloorsSelf', 'bên ta giữa hai tầng vực (Vực)'], ['isBetweenFloorPill', 'tower/climb', 'isBetweenFloorPill', 'đan dùng được giữa hai tầng (Vực)'],
    ['theCucName', 'world/noi', 'theCucName', 'tên thế cục (đại hội đấu giá)'],
    ['phamLinhCanKeys', 'character/linh_can', 'phamLinhCanKeys', 'danh sách phẩm linh căn sống (Auto Reroll)'], ['linhCanDef', 'character/linh_can', 'linhCanDef', 'tên phẩm linh căn (Auto Reroll)'],
    ['familiarCostOf', 'familiar/slots', 'familiarCostOf', 'giá ngự lực của con (Auto Build đàn linh vật)'], ['familiarBudget', 'familiar/slots', 'familiarBudget', 'ngân sách ngự lực (Auto Build đàn linh vật)'], ['openKinds', 'familiar/slots', 'openKinds', 'loại linh vật đã mở trên lưới (Auto Build đàn linh vật)'], ['familiarDiscount', 'familiar/slots', 'familiarDiscount', 'mức giảm giá ngự lực theo loại (Auto Build đàn linh vật)'],
  ];
  // Chữ ký (số tham số, tức fn.length) của từng hàm lõi Tool gọi, ghi từ game 0.0.2 (apiVersion 1), đã đối chiếu lại với bản build mới ngày 07/11/2026 và game 0.3.0 ngày 21/11/2026 (hangTong thêm tham số slot cho khách khanh). Game đổi tham số một hàm thì
  // buildCore ghi vào K.arityDrift và Tự Kiểm Tra báo LỖI ngay, không cần mốc cũ. Cập nhật bảng này sau khi đã sửa Tool cho khớp bản game mới.
  const CORE_ARITY = {'combat/autoCombat.tinhTocChien': 3, 'combat/setup.taoBenTa': 2, 'combat/setup.taoBenDich': 2, 'character/kinh_mach.tinhKinhMach': 2, 'character/kinh_mach.oCuaManh': 3, 'character/kinh_mach.kiemTraDat': 3, 'progress/dot_pha.chuanBiDotPha': 1, 'progress/tong_mon.hangTong': 3, 'progress/tong_mon.thieuDeThangCap': 1, 'progress/tong_mon.tongMonCua': 1, 'character/character.thoNguyenToiDa': 1, 'progress/tournament.trialOpponent': 3, 'character/npc.timDich': 2, 'kernel/realms.tenCanhGioi': 2, 'world/travel.travelYears': 2, 'kernel/realms.canhGioi': 1, 'kernel/rng.Rng': 1, 'world/phong_tho.giaMua': 3, 'world/suong.slotDaMo': 2, 'encounter/shop/market.shelfStock': 3, 'progress/dot_pha.pillFitsRealm': 2, 'progress/dot_pha.pillMaxRealm': 1, 'encounter/director.facilitiesAt': 2, 'encounter/director.placeActivities': 2, 'world/phong_tho.giaBan': 3, 'progress/luan_hoi.tinhDiemKiep': 3, 'character/nhan_vat.xepBang': 1, 'progress/be_quan.chuanBiBeQuan': 1, 'progress/be_quan.retreatTargetGain': 2, 'progress/be_quan.retreatGain': 4, 'character/character.tocDoTuLuyen': 2, 'progress/luyen_che.phanBoKhaoHach': 3, 'progress/luyen_che.thieuDeKhaoHach': 3, 'progress/luyen_che.chuanBiLuyen': 3, 'progress/luyen_che.nguonDiemGoc': 7, 'world/bounty.bangTreoThuong': 1, 'progress/tong_mon.bongLoc': 1, 'progress/tong_mon.tienCuDuoc': 1, 'encounter/choice_risk.revealedCombatRisk': 3, 'kernel/run.createRun': 3, 'world/market_glut.glutRoom': 2, 'encounter/do_hiem.doChenh': 3, 'encounter/do_hiem.mucHiem': 1, 'character/kinh_mach.namLinhNgo': 1, 'character/kinh_mach.masteryMult': 2, 'character/stats.effectiveStat': 4, 'character/pham.gradeMult': 2, 'character/pham.skillCap': 1, 'balance/combat.spellPower': 2, 'combat/actions.giaBoChay': 1, 'combat/actions.escapeGreed': 1, 'combat/actions.escapeBlock': 1, 'combat/actions.giaTriGoiNem': 2, 'combat/actions.tiLeThoatNem': 3, 'character/natal.refineQuote': 2, 'character/natal.ascendQuote': 2, 'character/natal.refineBlock': 2, 'character/natal.natalItemError': 1, 'character/natal.ascendBlock': 1, 'character/natal.temperBlock': 1, 'progress/natal_act.devourCandidates': 2, 'progress/natal_act.devourItemError': 2, 'character/natalRunes.innateRuneOf': 1, 'progress/dot_pha.breakthroughGrade': 2, 'character/character.drugCapped': 2, 'character/character.drugUsesLeft': 2, 'character/character.drugTargetsOf': 1, 'character/character.drugRetention': 3, 'combat/playerAutomation.nextAutomatedAction': 3};
  // Hằng số bản mệnh: khóa Tool → tên hằng trong core['balance/natal'].
  const BM_CONST = {
    realmMin: 'NATAL_MIN_REALM', gradeMin: 'NATAL_MIN_GRADE', gradeMax: 'NATAL_MAX_GRADE', pickMax: 'NATAL_MAX_BASE_GRADE',
    teYears: 'NATAL_REFINE_YEARS', teEss: 'NATAL_ESSENCE_YEARS', upEss: 'NATAL_ASCEND_YEARS', hoaYears: 'NATAL_RELEASE_YEARS', tempEss: 'NATAL_TEMPER_YEARS',
    stone: 'NATAL_REFINE_COST', runeStone: 'NATAL_ENGRAVE_COST', reserve: 'NATAL_LIFESPAN_GUARD',
    ess: 'NATAL_CRAFT_ESSENCE_MULT', fail: 'NATAL_CRAFT_FAIL', byp: 'NATAL_CRAFT_BYPRODUCT', failEss: 'NATAL_FAIL_ESSENCE_RATIO',
    tier: 'NATAL_TIER_EXP', mult: 'NATAL_GRID_MULT', slotT: 'NATAL_SLOTS_BY_TIER', slotMax: 'NATAL_MAX_SLOTS',
    winExp: 'NATAL_EXP_WIN', winGap: 'NATAL_WIN_REALM_GAP', seatRate: 'NATAL_EXP_YEAR', seatCap: 'NATAL_EXP_YEAR_CAP', breakExp: 'NATAL_EXP_BREAKTHROUGH',
    tempExp: 'NATAL_EXP_TEMPER', tempMax: 'NATAL_TEMPER_PER_REALM', loseKeep: 'NATAL_LOSS_RATIO', upCap: 'NATAL_GRADE_CAP', upExp: 'NATAL_ASCEND_EXP',
    runeLv: 'NATAL_RUNE_LEVEL_POINTS', devourMax: 'NATAL_DEVOUR_PER_YEAR', weakGap: 'NATAL_DEVOUR_LOW_GAP', weakMul: 'NATAL_DEVOUR_LOW_RATIO',
    newGap: 'NATAL_LEARN_GAP', cand: 'NATAL_RUNE_CANDIDATES',
  };
  // Hằng số bồi văn cấp cao (game 0.0.2 mới): tùy chọn, thiếu thì dùng số dự phòng trong BM_DEF.
  const BM_CONST_OPT = {
    runeMax: 'NATAL_RUNE_MAX_LEVEL', runeHigh: 'NATAL_RUNE_HIGH_CHANCE', runeLuck: 'NATAL_RUNE_LUCK_STEP', runeHighGap: 'NATAL_RUNE_HIGH_GAP',
    runeFail: 'NATAL_RUNE_FAIL_CHANCE', runeLucky: 'NATAL_RUNE_LUCKY_CHANCE', runeLuckyMult: 'NATAL_RUNE_LUCKY_MULT',
    runeMut: 'NATAL_RUNE_MUTANT_CHANCE', runeMutTop: 'NATAL_RUNE_MUTANT_CHANCE_TOP', runeMutMult: 'NATAL_RUNE_MUTANT_MULT', runeMutForm: 'NATAL_RUNE_MUTANT_FORM',
    runeSkip: 'NATAL_RUNE_MUTANT_SKIP', runeFormKeys: 'NATAL_RUNE_FORM_KEYS',
    winLower: 'NATAL_EXP_WIN_LOWER', winYearCap: 'NATAL_EXP_WIN_YEAR_CAP', // game mới: thắng quái thấp hơn 1 cảnh giới chỉ được nửa điểm, tổng điểm từ thắng trận có trần mỗi năm
  };
  const BM_RUNE_KEYS = ['liet', 'phagiap', 'lienhoan', 'hothe', 'kimchung', 'hutmau', 'tulinh', 'effect_chance', 'troi', 'phan', 'van', 'quy', 'nhiem', 'uanbao', 'inner_stat'];

  function buildCore(tt) {
    const R = tt.core;
    if (!R) throw new Error('Game chưa mở tuTien.core. Hãy cập nhật game.');
    const K = { gameVersion: tt.gameVersion, bundle: 'v' + tt.gameVersion, healed: [], healFail: [], optMissing: [], arityDrift: [] };
    const miss = [];
    // Tìm hàm theo đúng chỗ cũ; mất thì tự dò lại theo tên / dấu vân tay thân hàm của mốc (xem Kho Dữ Liệu Game).
    const dsBase = dsLoadBase();
    const pick = (mod, name) => {
      let f; try { f = R[mod] && R[mod][name]; } catch (e) { f = undefined; }
      if (f !== undefined) return f;
      let r = null; try { r = dsRelocate(R, mod, name, dsBase); } catch (e) { r = null; }
      if (r) { K.healed.push(mod + '.' + name + ' → ' + r.where + ' (' + r.how + ')'); return r.fn; }
      return undefined;
    };
    for (const [key, mod, name] of CORE_REQUIRED) {
      const f = pick(mod, name);
      if (f === undefined) miss.push(mod + '.' + name); else K[key] = f;
    }
    if (miss.length) throw new Error('Game vừa cập nhật nên Tool chưa nhận ra: ' + miss.join(', ') + '. Hãy bấm “Sao chép báo cáo nhanh” ở thẻ Kho Dữ Liệu Game bên dưới rồi dán gửi Claude để sửa Tool.');
    for (const [key, mod, name, label] of CORE_OPTIONAL) {
      const f = pick(mod, name);
      if (f !== undefined) K[key] = f; else { K.optMissing.push(label + ' (' + mod + '.' + name + ')'); K.healFail.push(mod + '.' + name); }
    }
    // 8.10.1-thu.20: định nghĩa "tà" theo game (không có thì kmIsTa rơi về cách cũ); đọc thẳng, không vào bảng báo thiếu/CORE_ARITY
    try { const f = R['character/evilSchool'] && R['character/evilSchool'].evilSchoolOf; if (typeof f === 'function') K.evilSchoolOf = f; } catch (e) { /* bỏ qua */ }
    // 8.10.1-thu.22 (G4): hàm thuần dựng linh thú mẫu (pickFamiliarTemplate / buildOwnerFamiliarUnit / playerOwner); thiếu thì kmLinhThuMau bỏ qua
    try { const F = R['familiar/template'], B = R['combat/familiar'], O = R['familiar/slots']; if (F && B && O && typeof F.pickFamiliarTemplate === 'function' && typeof B.buildOwnerFamiliarUnit === 'function' && typeof O.playerOwner === 'function') K.mauLinhThu = { pick: F.pickFamiliarTemplate, build: B.buildOwnerFamiliarUnit, owner: O.playerOwner }; } catch (e) { /* bỏ qua */ }
    try { const f = R['combat/evilGear'] && R['combat/evilGear'].isEvilGear; if (typeof f === 'function') K.isEvilGear = f; } catch (e) { /* bỏ qua */ }
    // Đối chiếu chữ ký với bảng CORE_ARITY (bản game đã kiểm).
    K.arityDrift = [];
    for (const [key, mod, name] of CORE_REQUIRED.concat(CORE_OPTIONAL)) {
      const f = K[key], want = CORE_ARITY[mod + '.' + name];
      if (typeof f === 'function' && want !== undefined && f.length !== want) K.arityDrift.push(mod + '.' + name + ' (' + want + ' → ' + f.length + ' tham số)');
    }
    // Lưới kinh mạch: khuonCua(content, nhânVật). ctx có đủ .items nên truyền thẳng được.
    const KM = R['character/kinh_mach'];
    K.luoiKinhMach = (c, nv) => KM.khuonCua(c, nv);
    // Hằng đọc sống từ game (hằng khai 'export let' đổi theo độ khó), không chép ra biến lúc nạp.
    const live = (name, mod, key) => Object.defineProperty(K, name, { enumerable: true, get() { try { const v = R[mod][key]; return v === undefined ? undefined : v; } catch (e) { return undefined; } } });
    live('AMBUSH_MIN_DISTANCE', 'balance/encounter', 'AMBUSH_MIN_DISTANCE'); live('ENEMY_REALM_SPREAD', 'balance/encounter', 'ENEMY_REALM_SPREAD');   // 8.10.1-thu.8: bảng rải cảnh giới địch cho trận mẫu mới (kmBenchSpread)
    live('FAMILIAR_FIELD_MAX', 'balance/familiar', 'FAMILIAR_FIELD_MAX'); live('PACK_WEAPON_BONUS', 'balance/familiar', 'PACK_WEAPON_BONUS'); // 8.4.2-thu.5: Auto Build đàn linh vật (trần số con, cộng bầy đàn)
    live('AUCTION_TOP_GRADE_CHANCE', 'balance/economy', 'AUCTION_TOP_GRADE_CHANCE'); live('AUCTION_HAND_LOT_SHARE', 'balance/economy', 'AUCTION_HAND_LOT_SHARE'); // 7.17.4-thu.46: ước xác suất danh mục đấu giá
    live('DEATH_INJURY_FROM', 'balance/combat', 'DEATH_INJURY_FROM'); // 7.13.0-thu.1: từ mức Thương Thế này, đánh thua là tử trận (game: 2)
    live('TU_VI_MOI_NAM', 'balance/cultivation', 'TU_VI_MOI_NAM'); live('HE_SO_TU_VI_SU_KIEN', 'balance/cultivation', 'HE_SO_TU_VI_SU_KIEN'); // 7.13.0-thu.29: tu vi thật của sự kiện = n × hai số này × tốc độ tu
    live('COMBAT_YEARS_PER_ROUND', 'balance/combat', 'COMBAT_YEARS_PER_ROUND'); live('COMBAT_YEARS_MAX', 'balance/combat', 'COMBAT_YEARS_MAX'); // 7.17.4-thu.14: thời gian một trận (Kế Hoạch Đi)
    live('SO_THU', 'balance/cultivation', 'SO_THU'); // 7.17.4-thu.25: số cây thu mỗi luống linh điền (thẻ Linh điền)
    for (const nm of ['INTENT_KEYS', 'INTENT_TIER_POINTS', 'INTENT_FIVE_TIER_POINTS', 'INTENT_FIVE_KEYS', 'INTENT_WIN_POINTS', 'INTENT_WINS_PER_YEAR', 'INTENT_KILL_NAMED', 'INTENT_SPARE_POINTS', 'INTENT_EXECUTE_POINTS', 'INTENT_YEAR_POINTS', 'INTENT_MIN_REALM']) live(nm, 'balance/intent', nm); // 8.6.2-thu.27: thẻ Ý Cảnh (đọc sống)
    live('DI_TUONG', 'progress/dot_pha', 'DI_TUONG'); live('UY_DI_ANH', 'balance/combat', 'UY_DI_ANH'); // 8.6.2-thu.28: tên và uy lực dị anh (thẻ Ý Cảnh, đọc sống)
    live('HO_THE_MAX', 'balance/combat', 'HO_THE_MAX'); // 7.4.0: trần Hộ Thể trong trận (game: 0,6)
    live('SPEED_CHANNEL_CAPACITY', 'balance/cultivation', 'SPEED_CHANNEL_CAPACITY'); // game mới: sức dẫn kinh mạch (0,6), tùy chọn
    live('GUARDIAN_BONUS', 'balance/breakthrough', 'GUARDIAN_BONUS'); live('TI_LE_LINH_KHI', 'balance/breakthrough', 'TI_LE_LINH_KHI'); live('NOI_CONG', 'balance/breakthrough', 'NOI_CONG'); live('NURTURE_CAP', 'balance/breakthrough', 'NURTURE_CAP'); // 7.17.4-thu.26: thẻ Cách nâng tỉ lệ / Trùng kết
    live('CONG_PHAP_CAP', 'balance/breakthrough', 'CONG_PHAP_CAP'); // 7.4.0: trần Đột Phá cộng từ công pháp (game: 0,12)
    live('DIFFICULTY', 'balance/difficulty', 'DIFFICULTY'); // 7.7.0: hệ số độ khó đang áp (game đặt lại theo Đạo Lộ của kiếp), có drugUsesPerRealm
    live('DIFFICULTY_LABELS', 'balance/difficulty', 'DIFFICULTY_LABELS');
    live('DIFFICULTY_GROUP', 'balance/difficulty', 'DIFFICULTY_GROUP'); live('DIFFICULTY_GROUP_LABELS', 'balance/difficulty', 'DIFFICULTY_GROUP_LABELS'); // giải thích Đạo Lộ theo nhóm (tùy chọn)
    live('DIFFICULTY_MODES', 'balance/difficulty', 'DIFFICULTY_MODES'); live('DIFFICULTY_KNOB_INFO', 'balance/difficulty', 'DIFFICULTY_KNOB_INFO'); live('DIFFICULTY_POINTS', 'balance/difficulty', 'DIFFICULTY_POINTS'); // thu.36: giải thích Đạo Lộ ở Auto Reroll
    live('SKILL_SHAPE_COST', 'balance/cultivation', 'SKILL_SHAPE_COST'); live('NATAL_EFFECT_UY_MULT', 'balance/natal', 'NATAL_EFFECT_UY_MULT'); live('NATAL_STATUS_TURNS', 'balance/natal', 'NATAL_STATUS_TURNS'); // 8.2.0-thu.6: giá văn Thiêu/Độc/Huyết (bmPN), tùy chọn
    live('CAP_BAC', 'balance/sect', 'CAP_BAC'); // tên cấp bậc tông môn: Tạp dịch … Trưởng lão
    if (!Array.isArray(K.CAP_BAC) || !K.CAP_BAC.length) throw new Error('Game vừa cập nhật nên Tool chưa nhận ra: balance/sect.CAP_BAC (tên cấp bậc tông môn). Hãy chụp màn hình này gửi Claude để sửa Tool.');
    const numArr = (a, n) => Array.isArray(a) && (n === undefined || a.length === n) && a.every(Number.isFinite);
    Object.defineProperty(K, 'bm', {
      enumerable: true, get() {
        try {
          const N = R['balance/natal'], o = {};
          for (const [k, nm] of Object.entries(BM_CONST)) o[k] = N[nm];
          const arr6 = ['teYears', 'teEss', 'upEss', 'hoaYears', 'tempEss', 'ess', 'fail', 'byp'];
          const ok = arr6.every((k) => numArr(o[k], 6)) && numArr(o.tier, 4) && numArr(o.mult, 4) && numArr(o.slotT, 4) && numArr(o.runeLv, 2)
            && Object.entries(o).every(([k, v]) => Array.isArray(v) ? v.every(Number.isFinite) : Number.isFinite(v));
          if (!ok) return undefined;
          // Hằng bồi văn cấp cao: nhận khi đúng kiểu, sai/thiếu thì giữ số dự phòng.
          for (const [k, nm] of Object.entries(BM_CONST_OPT)) {
            const v = N[nm];
            if (k === 'runeSkip' || k === 'runeFormKeys') { if (Array.isArray(v) && v.every((x) => typeof x === 'string')) o[k] = v.slice(); }
            else if (Array.isArray(v)) { if (v.length && v.every(Number.isFinite)) o[k] = v.slice(); }
            else if (Number.isFinite(v)) o[k] = v;
          }
          return o;
        } catch (e) { return undefined; }
      },
    });
    Object.defineProperty(K, 'bmRune', {
      enumerable: true, get() {
        try { const o = R['balance/natal'].NATAL_RUNE_VALUE; return o && BM_RUNE_KEYS.every((k) => numArr(o[k]) && o[k].length >= 3) ? o : undefined; } catch (e) { return undefined; }
      },
    });
    Object.defineProperty(K, 'rare', {
      enumerable: true, get() {
        try {
          const C = R['balance/combat'], dH = C.RARE_DROP_CHANCE, rank = C.RARE_DROP_RANK_FACTOR;
          if (!numArr(dH) || !rank || !Object.values(rank).every(Number.isFinite)) return undefined;
          return { dH, rank, nhanHo: TC_RARE.nhanHo };
        } catch (e) { return undefined; }
      },
    });
    Object.defineProperty(K, 'san', {
      enumerable: true, get() {
        try { const E = R['balance/encounter'], max = E.HUNTS_PER_SLOT, hoi = E.HUNT_RECOVERY_YEARS; return max > 0 && hoi > 0 ? { max, hoi } : undefined; } catch (e) { return undefined; }
      },
    });
    // Săn cạn: số lần tối đa mỗi nơi và số năm hồi một lần (đọc lại mỗi lần vẽ vì hằng có thể đổi theo độ khó).
    K.sync = () => { const s = K.san; if (s) { AU_T4 = s.max; AU_ZAN = s.hoi; } };
    K.sync();
    return K;
  }
  // Nạp lõi: đồng bộ (tuTien.core có sẵn từ pha ready). Giữ dạng async để các chỗ gọi cũ không phải đổi.
  async function loadCore(progress) {
    const g = G();
    if (!g || !g.env || !g.env.content) throw new Error('Chưa thấy game. Hãy đợi game tải xong rồi bấm Thử Lại.');
    progress('Đang nối lõi game…');
    const K = buildCore(TT);
    return K;
  }



  // ───────────────────────── 2. Tiện ích ─────────────────────────
  const G = () => TT.game;
  const C = () => G().env.content;
  // 8.4.2-thu.2: nhớ kết quả lọc nặng trên dữ liệu nội dung game (Cc.items...) theo đúng object C(); đổi nội dung (nạp lại game) thì tự bỏ. Chỉ dùng cho thứ phụ thuộc C() + khóa truyền vào, KHÔNG phụ thuộc state kiếp.
  const NHOC = { c: null, m: new Map() };
  function nhoC(khoa, fn) { const c = C(); if (NHOC.c !== c) { NHOC.c = c; NHOC.m.clear(); } if (!NHOC.m.has(khoa)) NHOC.m.set(khoa, fn(c)); return NHOC.m.get(khoa); }
  const clone = (x) => structuredClone(x);
  const sleep0 = () => new Promise((r) => setTimeout(r, 0));
  // 7.16.0-thu.4: tab game đang ẩn thì chỉ hoãn phần VẼ giao diện tới lúc hiện lại (logic Auto không đi qua đây, vẫn chạy nền).
  const tabAn = () => typeof document !== "undefined" && document.hidden;
  const KHI_HIEN = new Map();
  function hoanKhiAn(key, fn) { if (tabAn()) { KHI_HIEN.set(key, fn); return true; } return false; }
  try { document.addEventListener("visibilitychange", () => { if (document.hidden || !KHI_HIEN.size) return; setTimeout(async () => { const ds = Array.from(KHI_HIEN.values()); KHI_HIEN.clear(); for (const f of ds) { try { f(); } catch (e) { /* bỏ qua */ } await sleep0(); } }, 250); }); } catch (e) { /* bỏ qua */ }
  // 7.15.1-thu.3: nhường luồng theo thời gian (MessageChannel, không bị kẹp 4 ms); cứ ~80 ms lại nhường bằng setTimeout để giao diện kịp vẽ.
  let _yT = performance.now(), _yPaint = performance.now();
  const pct = (x, d = 0) => (x * 100).toFixed(d).replace('.', ',') + '%';
  const num = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toString().replace('.', ',');
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // ── Trợ Lý Gọn 1.2: mảnh giao diện gọn. Chữ giải thích nằm trong nút ⓘ (rê chuột: title; bấm / chạm: ô nổi), không trải ra màn.
  const tip = (t) => t ? `<button type="button" class="vkx-tip" data-tip="${esc(t)}" title="${esc(t)}" aria-label="Giải thích">ⓘ</button>` : '';
  const swRow = (id, lab, on, t) => `<label class="vkx-sw"><input type="checkbox" id="${id}"${on ? ' checked' : ''}><span>${lab}</span>${tip(t)}</label>`;
  const fldRow = (lab, ctl, t) => `<div class="vkx-r"><span>${lab}${tip(t)}</span>${ctl}</div>`;   // div: bấm chữ nhãn không kích hoạt nút ⓘ
  const numCtl = (id, v, dv, mm) => `<span class="vkx-ctl"><input class="vk-sel" id="${id}" type="number" step="any"${mm ? ` min="${mm.min}" max="${mm.max}"` : ''} value="${esc(String(v))}">${dv ? `<span class="vkx-dv">${dv}</span>` : ''}</span>`;
  const statRow = (ds) => `<div class="vkx-stat">${ds.filter(Boolean).map(([ic, v, t, cls]) => `<span class="vkx-st${cls ? ' ' + cls : ''}" title="${esc(t || '')}">${ic} <b>${v}</b></span>`).join('')}</div>`;
  const pill = (txt, cls, t) => `<span class="vkx-pill${cls ? ' ' + cls : ''}"${t ? ` title="${esc(t)}"` : ''}>${txt}</span>`;
  const thuGon = (ten, tom, inner, mo, id) => `<details class="vkx-thu"${id ? ` id="${id}"` : ''}${mo ? ' open' : ''}><summary>${ten}<span class="vkx-tt">${tom || ''}</span></summary>${inner}</details>`;
  const soGon = (n) => { const a = Math.abs(n), d = n < 0 ? '−' : ''; return a >= 1e6 ? d + num(a / 1e6, 1) + 'tr' : a >= 1e4 ? d + num(a / 1e3, 1) + 'k' : d + String(Math.round(a)); };
  (function () { // ô nổi của nút ⓘ: một ô mỗi lúc, bấm lại / bấm chỗ khác / cuộn thì đóng
    let box = null, cur = null;
    const dong = () => { if (box) { box.remove(); box = null; } if (cur) { cur.classList.remove('on'); cur = null; } };
    UI.win.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('button.vkx-tip');
      if (!b) { if (box && !(e.target.closest && e.target.closest('.vkx-tipbox'))) dong(); return; }
      e.preventDefault(); e.stopPropagation();   // không bật/tắt ô tích, không mở/đóng mục thu gọn chứa nút
      if (cur === b) { dong(); return; }
      dong(); cur = b; b.classList.add('on');
      try {
        box = UI.win.ownerDocument.createElement('div'); box.className = 'vkx-tipbox'; box.textContent = b.dataset.tip || '';
        UI.win.appendChild(box);
        const wr = UI.win.getBoundingClientRect(), r = b.getBoundingClientRect(), bw = box.offsetWidth, bh = box.offsetHeight;
        let x = r.left - wr.left + r.width / 2 - bw / 2; x = Math.max(6, Math.min(x, wr.width - bw - 6));
        let y = r.bottom - wr.top + 4; if (y + bh > wr.height - 6) y = Math.max(6, r.top - wr.top - bh - 4);
        box.style.left = x + 'px'; box.style.top = y + 'px';
      } catch (er) { dong(); }
    }, true);
    body.addEventListener('scroll', dong, { passive: true });
  })();
  const HE = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', bang: 'Băng', loi: 'Lôi', phong: 'Phong', am: 'Ám', vo_sac: 'Vô sắc' };
  const heTen = (h) => HE[h] ?? h;

  function ctx() {
    const rc = G().readCtx && G().readCtx(); // ctx chính thức của game, dựng trên bản sao kiếp đang chơi
    if (rc) return rc;
    const K = S.core, st = G().state;
    const run = clone(st.run), meta = clone(st.meta), F = K.Rng, o = new Map();
    run.rngKeys ??= {};
    return {
      ...G().env, run, meta, rng: new F(run.rng), enc: run.active, noticeLines: [],
      rngFor(r) {
        let u = o.get(r);
        if (!u) { const l = Object.hasOwn(run.rngKeys, r) ? run.rngKeys[r] : undefined; u = l === undefined ? F.fromSeed(`${run.seed}|rng|${r}`) : new F(l); o.set(r, u); }
        return u;
      },
    };
  }
  const nvNow = () => clone(G().state.run.nhanVat);
  const REALM_TEN = ['Phàm Nhân', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần'];
  const realmName = (i) => { try { return S.core.canhGioi(i).ten; } catch { return REALM_TEN[i] || 'Cảnh Giới ' + i; } };

  function fight(P, E) {
    try { return S.core.tinhTocChien(clone(P), clone(E), {}); } catch { return { thang: false, nHiep: 30, khiHuyetThapNhat: 0, stTa: 0 }; }
  }

  // ───────────────────────── 4. Tối ưu kinh mạch ─────────────────────────
  // ───────────────────────── Hướng xếp: Tiên Tu (tương sinh) / Ma Tu (tương khắc) + ưu tiên linh căn & huyệt ─────────────────────────
  // Điểm cộng thêm ngoài điểm do chính code game tính (K.tinhKinhMach/K.taoBenTa). Trọng số là ước lượng của tool, không phải số liệu game.
  const SINH_HE = { kim: 'thuy', thuy: 'moc', moc: 'hoa', hoa: 'tho', tho: 'kim' };
  const KHAC_HE = { kim: 'moc', moc: 'tho', tho: 'thuy', thuy: 'hoa', hoa: 'kim' };
  const GOC_HE = { loi: 'moc', phong: 'moc', bang: 'thuy', am: 'thuy' };
  const gocHe = (h) => GOC_HE[h] || h;
  const heTacDong = (a, b) => { const x = gocHe(a), y = gocHe(b); return SINH_HE[x] === y ? 1 : KHAC_HE[x] === y ? -1 : 0; };
  /* ═════ BẢN 6.14: Ô KINH MẠCH HỢP HỆ (sinh · được sinh · cùng gốc) ═════
     Ô hệ X dùng được: X và hệ cùng gốc (Băng ~ Thủy; Lôi, Phong ~ Mộc), hệ sinh ra X, hệ mà X sinh ra (cùng với các hệ cùng gốc của chúng).
     Ví dụ ô Thủy: Thủy, Băng (cùng gốc) · Kim (Kim sinh Thủy) · Mộc, Lôi, Phong (Thủy sinh Mộc). */
  const sinhRa = (h) => SINH_HE[gocHe(h)];
  const sinhBoi = (h) => Object.keys(SINH_HE).find((k) => SINH_HE[k] === gocHe(h));
  S.dir = S.dir || ''; if (S.prio === undefined) S.prio = true; S.full = false; /* đã bỏ Xếp Full Ô */ if (S.biasK === undefined) S.biasK = 5;

  // ═════ BẢN 6.19: TRẦN PHÁP LỰC · PHẨM BẰNG CẢNH GIỚI ═════
  /* Luật game (đọc từ code): uy lực chiêu của món nhân thêm min(1, trần pháp lực của món / pháp lực của người chơi).
     Trần của món = pháp lực ở đầu cảnh giới kế tiếp của phẩm đó; Nghịch Thiên không có trần. Món chưa chạm trần giữ nguyên uy lực;
     "phẩm bằng cảnh giới" là món có trần đúng bằng pháp lực đầu cảnh giới kế của người chơi (vừa sức, dùng được lâu nhất trước khi chạm trần). */

  // ═════════════ BẢN 7.4.0: TRẦN CHỈ SỐ CỦA GAME · XẾP CHẠM TRẦN, KHÔNG THỪA ═════════════
  /* Trần đọc từ code game (game có xuất hằng thì đọc sống, không thì dùng số dự phòng):
       Đột Phá: công pháp chỉ cộng tối đa balance/breakthrough.CONG_PHAP_CAP (0,12) vào tỉ lệ đột phá → min(CONG_PHAP_CAP, bị động đột phá).
       Hộ Thể: giáp trong trận = min(balance/combat.HO_THE_MAX (0,6) + hộ thể trong trận của thể chất, hộ thể công pháp + hộ thể của thể chất).
       Kháng Tâm Ma: game kẹp min(1, kháng tâm ma).
     Tốc Độ Tu Luyện: game mới (sức dẫn kinh mạch) nén phần "Tu luyện" của mảnh vượt SPEED_CHANNEL_CAPACITY (0,6) qua techniqueSpeedBonus; Tool chấm bằng giá trị đã nén (kmTocEff), không thì dùng số thô. Khí Huyết game không kẹp.
     Phần vượt trần là phần bỏ phí: Tool không thưởng, còn trừ nhẹ để nhường ô cho món khác. */




  // Món tà (công pháp / pháp khí lưu phái ma, độc, hợp hoan, thi, quỷ hoặc tag nghịch): làm lưới ngả tà.
  const kmIsTa = (it) => {   // 8.10.1-thu.20: theo hàm của game (evilSchoolOf / isEvilGear), giữ tag 'nghich'; không có hàm thì cách cũ
    if (!it) return false;
    if ((it.tag || []).includes('nghich')) return true;
    try { const K = S.core; if (K && typeof K.evilSchoolOf === 'function') return !!K.evilSchoolOf(it); if (K && typeof K.isEvilGear === 'function') return !!K.isEvilGear(it); } catch (e) { /* rơi về cách cũ */ }
    return schoolsOf(it).some((s) => HB_TA.includes(s));
  };
  // Cấm món tà khi hướng Tiên Tu, hoặc đã chọn Hướng Build chính đạo (nhóm khác "Tà đạo").
  // 7.17.4-thu.29: Phẩm tối thiểu theo loại (công pháp / pháp khí) và Cấm món. S.phMin = { cp, pk, auto } (0 = không lọc); S.kmCam = Set id. Món chủ đạo (S.kmCore) luôn qua.
  // Đề xuất "theo cảnh giới": phẩm cao nhất ứng với cảnh giới R (bảng TIER_CG, không tính Nghịch Thiên) trừ 2, tối thiểu 1; số chọn tay (> 0) thắng đề xuất.
  const kmPhOf = (R) => { let p = 1; for (let i = 0; i < 7; i++) if (TIER_CG[i] <= R) p = i + 1; return p; };
  const kmPhMin = (it, R) => { const m = S.phMin; if (!m || !it) return 0; const tay = it.loai === 'cong_phap' ? m.cp : m.pk; if (tay > 0) return tay; return m.auto ? Math.max(1, kmPhOf(R) - 2) : 0; };
  const kmPhOK = (it, R) => { if (S.kmPhBo) return true; const mn = kmPhMin(it, R); return !mn || (it.pham_cap || 0) >= mn || !!(S.kmCore && S.kmCore.has(it.id)); };
  const kmMoi = () => S.kmAlgo !== 'cu';   // 8.10.1-thu.4: thuật toán xếp Mới (mặc định) / Cũ; auKmPin đặt S.kmAlgo từ cfg.km.algo
  const kmHeOK = (it, nv) => {
    if (!it || (S.kmCore && S.kmCore.has(it.id))) return true;
    if (S.kmHeChi && S.kmHeChi.length) {   // 8.3.2-thu.2: "Chỉ dùng các hệ": món phải có MỌI hệ (trừ vô sắc) nằm trong danh sách; món vô sắc chỉ qua khi danh sách có vô sắc
      const hc = (it.he || []).filter((h) => h && h !== 'vo_sac');
      return hc.length ? hc.every((h) => S.kmHeChi.includes(h)) : S.kmHeChi.includes('vo_sac');
    }
    if (!S.prio) return true;
    const lc = (((nv && nv.linhCan && nv.linhCan.he) || []).filter((h) => h && h !== 'vo_sac')).map(gocHe); if (!lc.length) return true;
    const hs = ((it.he || []).filter((h) => h && h !== 'vo_sac')).map(gocHe); if (!hs.length) return true;
    return !hs.some((h) => lc.some((l) => KHAC_HE[l] === h || KHAC_HE[h] === l));
  };
  const kmDiBaoOut = (id) => { if (!S.kmDiBao) return false; try { const it = C().items.get(id); if (!it || !Array.isArray(it.tag) || !it.tag.includes('di_bao')) return false; } catch (e) { return false; } return !(S.kmCore && (S.kmCore.has(id) || S.kmCore.has(idGoc(id))));   };   // 8.9.2-thu.4: Không dùng dị bảo (trừ món muốn có)
  const kmCamOut = (id) => (!!(S.kmCam && S.kmCam.has(id)) && !(S.kmCore && S.kmCore.has(id))) || kmDiBaoOut(id) || kmPhaiOut(id);
  // ═════ 8.11.1-thu.1: TÙY CHỌN CHI TIẾT (Đợt H) ═════
  // Chỉ áp cho thuật toán Mới (S.kmH = null ở Cũ). Ý rõ ràng của người chơi (mẫu chiêu, Chỉ phái, đệ, đủ linh lực) là RÀNG BUỘC (vp, so theo bậc);
  // ưu tiên mềm (hộ thể, khí huyết, hồi linh lực, uy chiêu, phái Ưu tiên, ma niệm) chỉ phá hòa: mỗi khoản nén ≤ 3% bSum, vào hx, không vào điểm tìm kiếm.
  const KM_LOAI = [['thu', 'Thủ (hộ thuẫn)'], ['hoi', 'Hồi phục'], ['regen', 'Hồi liên tục'], ['ctrl', 'Khống chế'], ['haste', 'Ngự phong (tăng tốc)'], ['dmg', 'Sát thương đơn'], ['aoe', 'Sát thương lan / quần'], ['leech', 'Hút huyết'], ['dot', 'Độc / Thiêu / Xuất huyết'], ['sunder', 'Phá giáp'], ['chill', 'Băng hàn'], ['decay', 'Suy yếu'], ['empower', 'Cường hóa bản thân'], ['markA', 'Đặt ấn ký'], ['markB', 'Kích nổ ấn ký'], ['body', 'Chiêu thân thể']];
  // Mẫu build có sẵn: mn = mức tối thiểu (ràng buộc); ph = khoản phá hòa nén; du = bật ràng buộc "đủ linh lực mọi chiêu".
  const KM_MAU = {
    chong_chiu: { ten: 'Chống chịu · hồi máu', mn: { thu: 2, hoi: 2 }, ph: ['ht', 'khi'] },
    phat: { ten: 'Phật tu', mn: { thu: 1, hoi: 1, ctrl: 1 }, ph: ['ktm', 'phai:phat'] },
    the: { ten: 'Thể tu', mn: { body: 2 }, ph: ['uyBody'] },
    kiem: { ten: 'Kiếm tu', mn: { dmg: 3 }, ph: ['phai:kiem'] },
    lan: { ten: 'Lan / quần', mn: { aoe: 2 }, ph: ['uyAoe'] },
    an_ky: { ten: 'Ấn ký / kích nổ', mn: { markA: 1, markB: 1 }, ph: [] },
    pha_giap: { ten: 'Phá giáp / suy yếu', mn: { sunder: 1, decay: 1 }, ph: [] },
    buff: { ten: 'Buff bản thân', mn: { empower: 1, haste: 1 }, ph: [] },
    hut_mau: { ten: 'Cấu rỉa · hút máu · hiệu ứng', mn: { leech: 1, dot: 1 }, ph: [] },
    khong_che: { ten: 'Khống chế', mn: { ctrl: 2 }, ph: [] },
    ben_ll: { ten: 'Bền linh lực', mn: {}, ph: ['llHoi'], du: true },
    nam_quy: { ten: '5 quy tắc', mn: { thu: 1, hoi: 1, dmg: 2 }, ph: ['ht', 'llHoi', 'uyDmg'], du: true },
  };
  const KM_DE = [['linh_thu', 'Linh thú'], ['thu', 'Ngự thú'], ['khoi_loi', 'Khôi lỗi'], ['trung', 'Độc trùng'], ['thi', 'Thi'], ['hon', 'Hồn / quỷ']];   // 8.11.1-thu.2 (H5): loại đệ ra trận (FAMILIAR_KINDS)
  let KM_PH_C = null;
  function kmPhaiOf(it) {   // khóa phái của món (hàm game itemSchool, rơi về tag phái); null = món không phái
    if (!it) return null;
    const c = C(); if (!KM_PH_C || KM_PH_C.src !== c) KM_PH_C = { src: c, m: new Map() };
    let v = KM_PH_C.m.get(it.id); if (v !== undefined) return v;
    v = null;
    try { const f = lpCore('character/playerSchool', 'itemSchool'); if (typeof f === 'function') { const k = f(c, it); if (k) v = lpKey(k); } } catch (e) { v = null; }
    if (!v) { try { const t = schoolsOf(it); v = t.length ? t[0] : null; } catch (e) { v = null; } }
    KM_PH_C.m.set(it.id, v); return v;
  }
  const kmPhaiOut = (id) => {   // "Chỉ phái X": món có phái khác X bị loại (món không phái, món chủ đạo vẫn dùng)
    const KH = kmMoi() ? S.kmH : null; if (!KH || !KH.phai || KH.phai.mode !== 'chi') return false;
    if (S.kmCore && S.kmCore.has(id)) return false;
    try { const p = kmPhaiOf(C().items.get(id)); return !!p && p !== KH.phai.x; } catch (e) { return false; }
  };
  // 8.3.2-thu.4: món biến thể do mod khác tạo (id `<gốc>~<mã>`): kinh mạch chỉ đặt MỘT món mỗi id gốc. Tool chỉ ĐỌC (không gọi addItemVariant / hook mod nào).
  // 8.6.2-thu.23: idGoc(id) = id gốc của món (biến thể `<gốc>~<mã>` -> gốc); dùng khi tra bảng nhúng theo id món. Tên / chỉ số vẫn đọc từ C().items.get(id) trước.
  const idGoc = (id) => { try { return String(TT.itemBase ? TT.itemBase(id) : String(id).split('~')[0]); } catch (e) { return String(id).split('~')[0]; } };
  const kmGoc = idGoc;
  // Món biến thể mà người chơi CHƯA có (túi / kinh mạch / trang bị): ẩn khỏi các danh sách duyệt toàn bộ dữ liệu game.
  const kmBienLa = (id, nv) => { try { if (kmGoc(id) === String(id)) return false; const n = nv || G().state.run.nhanVat; return !((n.tuiDo && n.tuiDo[id] > 0) || JSON.stringify(n.kinhMach || {}).includes('"' + id + '"') || JSON.stringify(n.trangBi || {}).includes('"' + id + '"')); } catch (e) { return false; } };





  // ═════ thu.1: CHÈN MÓN VÀO Ô TRỐNG · "THỬ CHÈN" ═════
  /* Điểm thật = điểm makeEval trừ phần bias (bias là sở thích hướng build, không phải sức mạnh). */





    // ───────────────────────── 6. Gắn vào giao diện chung ─────────────────────────
  UI.refreshBtn.onclick = () => { S.best = null; S.cho = null; S.thMemo = null; S.tCache = null; render(); };

  const TABS = [['dxd', 'Lưu phái & đồ'], ['dxn', 'Đường ngự linh'], ['arr', 'Reroll tư chất'], ['asy', 'Săn yêu'], ['aus', 'Sự kiện'], ['db', 'Dị bảo']];






  const TNAME = Object.fromEntries(TABS);
  // Trợ Lý Gọn 1.2: một thanh 6 tab (icon + chữ ngắn); nhóm chỉ còn là vạch ngăn. Tên đầy đủ ở title.
  const TAB_NGAN = { dxd: ['🧭', 'Phái'], dxn: ['🐉', 'Ngự'], arr: ['🎲', 'Reroll'], asy: ['⚔', 'Săn'], aus: ['📜', 'SK'], db: ['💎', 'Bảo'] };
  // Tab auto đang chạy (chấm ● trên tab)
  function tabDangChay(k) {
    try {
      if (k === 'arr') return !!(AU.run && AU.run.running && AU.run.kind === 'rr');
      if (k === 'asy') return !!(AU.run && AU.run.running && AU.run.kind === 'san');
      if (k === 'aus') return !!SKC.soi.auto;
    } catch (e) { /* chưa dựng xong */ }
    return false;
  }
  const GROUPS = [['dx', 'Đề xuất', ['dxd', 'dxn']], ['au', 'Tự động', ['arr', 'asy', 'aus']], ['tc', 'Tra cứu', ['db']]];
  const grpOf = (k) => GROUPS.find((g) => g[2].includes(k)) || GROUPS[0];
  S.tab = 'dxd';
  // Dựng lại thanh tab nhưng giữ nguyên vị trí vuốt (trước đây mỗi lần bấm tab là thanh nhảy về đầu) và cuộn nút đang chọn vào vùng nhìn thấy.
  function keepVisible(strip) {
    const b = strip.querySelector('.on'); if (!b) return;
    const k = (UI.fit && UI.fit.k) || 1, r = b.getBoundingClientRect(), s = strip.getBoundingClientRect();
    if (!r.width || !s.width) return;
    if (r.left < s.left) strip.scrollLeft -= (s.left - r.left + 8) / k; else if (r.right > s.right) strip.scrollLeft += (r.right - s.right + 8) / k;
  }
  // 7.17.4-thu.7: nhớ tab cuối của từng nhóm (vkx_glast) để bấm nhóm quay lại đúng tab đang dở.
  let GLAST = {};
  try { GLAST = JSON.parse(localStorage.getItem('vkx_glast') || '{}') || {}; } catch (e) { GLAST = {}; }
  function glastLuu(gk, k) { if (GLAST[gk] === k) return; GLAST[gk] = k; try { localStorage.setItem('vkx_glast', JSON.stringify(GLAST)); } catch (e) { /* bỏ qua */ } }
  const glastTab = (g) => (GLAST[g[0]] && g[2].includes(GLAST[g[0]])) ? GLAST[g[0]] : g[2][0];
  // 7.17.4-thu.22: mô tả ngắn từng mục (tiêu đề cột phải khi cửa sổ rộng + ô tìm mục). Mục mới nhớ thêm một dòng ở đây.
  const TAB_DESC = {
    dxd: 'Mọi hướng tu theo linh căn + thể chất, đồ nên lấy, đánh dấu tìm.', dxn: 'Đủ 6 loại ngự linh theo linh căn: công pháp, mầm, phụ liệu, thức ăn.',
    tq: 'Tình trạng, cảnh báo, độ mạnh và ngưỡng chỉ số của nhân vật', tkc: 'Công pháp, pháp khí trong Tàng Kinh Các: nên mua gì', bm: 'Pháp bảo bản mệnh: chăm, tế luyện, văn khắc',
    dp: 'Tỉ lệ đột phá, đan, chỗ bế quan, kế hoạch thọ nguyên', tr: 'Dự kiến trận đánh, thử đánh quái, Vực, khảo hạch', tcn: 'Mọi thể chất: tỉ lệ, đặc tính, khuôn kinh mạch, so với của bạn', lpk: 'Phái (đạo thống) của bạn, ảnh hưởng từng phái, khuyến cáo',
    tien: 'Cách kiếm linh thạch và đồ trong túi bán được', cho: 'Giá và hàng ở các chợ quanh nơi đang đứng', ld: 'Đan phương đã thuộc, nguyên liệu, lãi từng mẻ',
    cph: 'Phù phương đã thuộc, nguyên liệu, lãi từng mẻ', lbo: 'Bảo phương luyện pháp khí, nguyên liệu và lãi', tph: 'Trận pháp: phương, nguyên liệu, công dụng', tt: 'Việc treo thưởng đang nhận và bảng treo thưởng',
    tcv: 'Tra cứu vật phẩm: giá, công dụng, nơi lấy', tcq: 'Tra cứu quái vật: chỉ số, rơi đồ, nơi gặp', tcd: 'Tra cứu địa danh, gia tộc, thế gia, hào tộc', tce: 'Tra cứu sự kiện: điều kiện, lựa chọn, phần thưởng',
    tbm: 'Tra cứu bộ món theo tên, phẩm, hệ', san: 'Đồ nên săn theo nhân vật hiện tại', bd: 'Bản đồ, đường đi an toàn, cơ duyên và sự kiện', tkh: 'Lập kế hoạch chuyến đi vài năm: săn, hái, cơ duyên', syt: 'Các bãi săn yêu trong bán kính: loài, thử sức, rơi kỳ vọng', hth: 'Ổ thuốc mùa này trong bán kính: cây, kẻ canh, giá bán', db: 'Dị bảo đã nhận và nơi rơi',
    nlw: 'Tổng quan Ngự Linh: đội và sức mạnh', nlm: 'Linh thú, khôi lỗi, thi, hồn của bạn', nls: 'Sinh vật có thể thu phục', nlv: 'Vật phẩm cho Ngự Linh', nlc: 'Cơ duyên liên quan Ngự Linh',
    lhs: 'Mở khóa Luân Hồi', lht: 'Thành tựu và phần thưởng', lhd: 'Dự tính điểm Luân Hồi và món mua thêm được', tkb: 'Thiên Kiêu Bảng và thứ hạng', nmn: 'Nhân Mạch: người quen và quan hệ',
    abb: 'Tự động buôn bán đường dài', asy: 'Tự động săn yêu', akm: 'Tự động xếp kinh mạch và hướng build', arr: 'Tự động reroll tư chất', atd: 'Tìm đồ ở đâu, danh sách đồ cần săn', adg: 'Chờ nhà đấu giá có món cần, xem danh mục các nhà đấu giá',
    aus: 'Bật/tắt Auto Sự Kiện, tùy chọn giao chiến, sự kiện bỏ qua, nhật ký',
    hts: 'Cập nhật bản mới, hướng dẫn và hỏi đáp, tự kiểm tra, mod khác đang chạy, kho dữ liệu game, xuất Excel',
    bl: 'Gửi báo lỗi, đề xuất cải tiến hoặc tính năng mới kèm ảnh và báo cáo nhanh'
  };
  const GICON = { nv: '🧘', cd: '⚡', kl: '💰', tc: '🔎', nl: '🐉', lh: '♾️', nm: '👥', au: '🤖', ht: '⚙️' };
  const qFold = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  const treeEl = UI.win.querySelector('#vkx-tree'), treeQ = UI.win.querySelector('#vkx-q'), chT = UI.win.querySelector('#vkx-cht'), chS = UI.win.querySelector('#vkx-chs');
  // 8.4.2-thu.3: bấm tab liên tục: tô nút ngay (chỉ đổi class, không dựng lại thanh), dồn mọi cú bấm trong cùng một khung thành MỘT lần dựng ở khung kế; không làm mờ, không chờ
  function renderHoan() {
    try {
      for (const bt of groupsEl.querySelectorAll('button[data-k]')) bt.classList.toggle('on', bt.dataset.k === S.tab);
    } catch (e) { /* bỏ qua */ }
    if (S.choRender) return;
    S.choRender = requestAnimationFrame(() => { S.choRender = 0; render(); });
  }
  const goTab = (k) => { if (!TNAME[k]) return; if (!ltBusy()) S.abort = true; S.tab = k; render(); };
  // Cây mục (CSS chỉ hiện khi cửa sổ rộng): mọi nhóm + mục thụt lề; ô tìm lọc theo tên mục, tên nhóm, mô tả.
  function drawTree() {
    if (!treeEl) return;
    const ws = qFold(treeQ && treeQ.value).split(/\s+/).filter(Boolean);
    let h = '';
    GROUPS.forEach((g) => {
      const ks = g[2].filter((k) => { const hay = qFold(g[1] + ' ' + TNAME[k] + ' ' + (TAB_DESC[k] || '')); return ws.every((w) => hay.includes(w)); });
      if (!ks.length) return;
      h += `<div class="vkx-th">${GICON[g[0]] || ''} ${esc(g[1])}</div>` + ks.map((k) => `<button data-k="${k}" class="${k === S.tab ? 'on' : ''}" title="${esc(TAB_DESC[k] || '')}">${esc(TNAME[k])}</button>`).join('');
    });
    if (!h) h = '<div class="vk-mu" style="font-size:12px;padding:8px 4px">Không có mục nào khớp.</div>';
    if (treeEl._h !== h) { treeEl._h = h; treeEl.innerHTML = h; }
    const bar = treeEl.parentElement, b = treeEl.querySelector('button.on');
    if (bar && b && bar.clientHeight) {
      const k = (UI.fit && UI.fit.k) || 1, r = b.getBoundingClientRect(), s = bar.getBoundingClientRect();
      if (r.height) { if (r.top < s.top) bar.scrollTop -= (s.top - r.top + 8) / k; else if (r.bottom > s.bottom) bar.scrollTop += (r.bottom - s.bottom + 8) / k; }
    }
  }
  if (treeEl) treeEl.onclick = (e) => { const b = e.target.closest && e.target.closest('button[data-k]'); if (b && TNAME[b.dataset.k]) { if (!ltBusy()) S.abort = true; S.tab = b.dataset.k; renderHoan(); } };
  if (treeQ) {
    treeQ.addEventListener('input', drawTree);
    treeQ.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { const b = treeEl && treeEl.querySelector('button[data-k]'); if (b) { e.preventDefault(); goTab(b.dataset.k); } }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (treeQ.value) { treeQ.value = ''; drawTree(); } else treeQ.blur(); }
    });
  }
  function drawTabs() {
    const g = grpOf(S.tab), gl = groupsEl.scrollLeft;
    const nut = (k) => { const n = TAB_NGAN[k] || ['', TNAME[k]]; return `<button data-k="${k}" class="${k === S.tab ? 'on' : ''}" title="${esc(TNAME[k])}"><span class="vkx-tic">${n[0]}</span>${esc(n[1])}${tabDangChay(k) ? '<span class="vkx-cham" title="Đang chạy">●</span>' : ''}</button>`; };
    const gh = GROUPS.map((x) => x[2].map(nut).join('')).join('<span class="vkx-vach" aria-hidden="true"></span>');
    if (groupsEl._h !== gh) { groupsEl._h = gh; groupsEl.innerHTML = gh; }
    groupsEl.scrollLeft = gl;
    S.tabGrp = g[0]; glastLuu(g[0], S.tab);
    keepVisible(groupsEl);
    if (chT) chT.textContent = TNAME[S.tab] || ''; if (chS) chS.textContent = TAB_DESC[S.tab] || '';
    drawTree();
  }
  groupsEl.onclick = (e) => { const b = e.target.closest && e.target.closest('button[data-k]'); const k = b && b.dataset.k; if (k && TNAME[k]) { if (!ltBusy()) S.abort = true; S.tab = k; renderHoan(); } };
  tabsEl.onclick = (e) => { const k = e.target.dataset && e.target.dataset.k; if (k) { if (!ltBusy()) S.abort = true; S.tab = k; renderHoan(); } };

  // 7.17.4-thu.42: phím mở/đóng tùy chọn (vkx_hotkey). Mặc định Alt+T (Alt+V trùng mod Trợ lý Vạn Kiếp). Esc đóng và phím 1..6 chọn tab là tùy chọn riêng.
  // Esc không đóng khi đang gõ trong ô nhập (Esc trong ô tìm mục chỉ xóa ô). Bắt ở pha capture vì cửa sổ Tool chặn nổi bọt phím.
  let hkBP = false; // đã thấy keydown thật = có bàn phím
  try { hkBP = !!(window.matchMedia && window.matchMedia('(any-pointer: fine)').matches); } catch (e) { /* bỏ qua */ }
  const vkxCoBanPhim = () => hkBP;
  if (!hkBP) { const bat = (e) => { if (e && e.isTrusted === false) return; hkBP = true; window.removeEventListener('keydown', bat, true); try { hkHint(); const h = UI.win.querySelector('#vk-hk'); if (h && h.isConnected) hkMount(h); } catch (er) { /* bỏ qua */ } }; window.addEventListener('keydown', bat, true); }
  const HK_DEF = { on: true, alt: true, ctrl: false, shift: false, code: 'KeyT', esc: true, nums: true };
  let HK = Object.assign({}, HK_DEF), hkRec = null;
  try { const j = JSON.parse(localStorage.getItem('vkx_hotkey') || 'null'); if (j && typeof j === 'object') HK = Object.assign({}, HK_DEF, j); } catch (e) { /* dùng mặc định */ }
  function hkLuu() { try { localStorage.setItem('vkx_hotkey', JSON.stringify(HK)); } catch (e) { /* bỏ qua */ } hkHint(); }
  const hkMa = (c) => String(c || '').replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ').replace(/^Arrow/, '');
  const hkTen = (h) => (h.ctrl ? 'Ctrl+' : '') + (h.alt ? 'Alt+' : '') + (h.shift ? 'Shift+' : '') + (hkMa(h.code) || '?');
  const hkKhop = (e) => HK.on && !!HK.code && e.code === HK.code && !!e.altKey === !!HK.alt && !!e.ctrlKey === !!HK.ctrl && !!e.shiftKey === !!HK.shift && !e.metaKey;
  function hkHint() {
    const el = UI.win && UI.win.querySelector('#vkx-hint'); if (!el) return;
    const a = []; if (HK.on) a.push(hkTen(HK) + ' mở/đóng'); if (HK.esc) a.push('Esc đóng'); if (HK.nums) a.push('1–6 đổi mục');
    el.innerHTML = '<span style="cursor:pointer" title="Đổi phím tắt">' + esc(a.length ? a.join(' · ') : 'Phím tắt: đang tắt') + ' · <u>Đổi phím</u></span>';
    const sp = el.firstChild; if (sp) sp.onclick = () => { S.hkFocus = true; goTab('hts'); };
  }
  hkHint();
  const hkKd1 = (e) => {
    try {
      if (hkRec) return;
      if (hkKhop(e)) { e.preventDefault(); e.stopPropagation(); if (UI.isOpen()) UI.close(); else UI.open(); return; }
      if (!HK.esc || HDN.on || e.key !== 'Escape' || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !UI.isOpen() || UI.tach) return;   // đang tách: Esc không đóng / gắn lại Tool
      const t = e.target, tg = t && t.tagName;
      if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (t && t.isContentEditable)) return;
      e.preventDefault(); e.stopPropagation(); UI.close();
    } catch (err) { /* bỏ qua */ }
  };
  window.addEventListener('keydown', hkKd1, true); UI.tachThem('keydown', hkKd1, true);

  // Phím 1..6 đổi mục (Trợ Lý Gọn 1.2: một thanh 6 tab) khi Tool đang mở và tiêu điểm không ở ô nhập.
  const hkKd2 = (e) => {
    try {
      if (!HK.nums || hkRec || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || !/^[1-9]$/.test(e.key) || !UI.isOpen()) return;
      const t = e.target, tg = t && t.tagName;
      if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT' || (t && t.isContentEditable)) return;
      const tb = TABS[Number(e.key) - 1]; if (!tb) return;   // Trợ Lý Gọn 1.2: phím 1..6 = tab theo thứ tự trên thanh
      e.preventDefault(); if (!ltBusy()) S.abort = true; S.tab = tb[0]; renderHoan();
    } catch (err) { /* bỏ qua */ }
  };
  window.addEventListener('keydown', hkKd2); UI.tachThem('keydown', hkKd2, false);
  // Thẻ "Phím tắt" (tab Hệ Thống): tick bật/tắt từng phím, bắt tổ hợp mới, về mặc định.
  function hkMount(host) {
    if (!host) return;
    const paint = () => {
      const kbp = vkxCoBanPhim();
      host.innerHTML = `<h3>Phím tắt</h3>
        ${kbp ? '' : '<div class="vk-mu" style="font-size:12.5px;margin-bottom:6px">Phím tắt chỉ dùng được khi có bàn phím (máy tính). Trên điện thoại mở Tool bằng nút nổi.</div>'}
        <div class="vk-row"><span>Phím mở / đóng Tool</span><b>${HK.on ? esc(hkTen(HK)) : 'đang tắt'}</b></div>
        <label style="display:block;margin:6px 0"><input type="checkbox" id="hk-on"${HK.on ? ' checked' : ''}> Bật phím mở/đóng Tool</label>
        <label style="display:block;margin:6px 0"><input type="checkbox" id="hk-esc"${HK.esc ? ' checked' : ''}> Esc đóng Tool (không khi đang gõ)</label>
        <label style="display:block;margin:6px 0"><input type="checkbox" id="hk-nums"${HK.nums ? ' checked' : ''}> Phím 1–6 đổi mục</label>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="vk-btn sec" id="hk-rec">Đổi phím</button><button class="vk-btn sec" id="hk-def">Mặc định (Alt+T)</button></div>
        <div id="hk-out" class="vk-mu" style="font-size:12.5px;margin-top:6px"></div>
        <div class="vk-mu" style="font-size:12px;margin-top:6px">Trước đây phím mở/đóng là Alt+V, trùng với mod Trợ lý Vạn Kiếp nên mặc định đổi sang Alt+T. Muốn dùng lại Alt+V: bấm Đổi phím rồi bấm Alt+V. Tắt ô đầu nếu không muốn Tool bắt phím nào (vẫn mở được bằng nút nổi).</div>`;
      const $ = (id) => host.querySelector(id), out = $('#hk-out');
      if (!kbp) { host.querySelectorAll('input,button').forEach((el) => { el.disabled = true; }); host.style.opacity = '.7'; } else host.style.opacity = '';
      $('#hk-on').onchange = (ev) => { HK.on = ev.target.checked; hkLuu(); paint(); };
      $('#hk-esc').onchange = (ev) => { HK.esc = ev.target.checked; hkLuu(); };
      $('#hk-nums').onchange = (ev) => { HK.nums = ev.target.checked; hkLuu(); };
      $('#hk-def').onclick = () => { HK = Object.assign({}, HK_DEF); hkLuu(); paint(); };
      $('#hk-rec').onclick = () => {
        if (hkRec) return;
        out.textContent = 'Bấm tổ hợp mới… (Esc để hủy)';
        const stop = () => { window.removeEventListener('keydown', fn, true); clearTimeout(tm); hkRec = null; };
        const fn = (e) => {
          e.preventDefault(); e.stopPropagation();
          if (e.key === 'Escape') { stop(); out.textContent = 'Đã hủy.'; return; }
          if (/^(Alt|Control|Shift|Meta|OS)(Left|Right)?$/.test(e.code) || ['Alt', 'Control', 'Shift', 'Meta'].includes(e.key)) return;
          if (e.metaKey) { out.textContent = 'Phím Windows/Cmd không dùng được, thử tổ hợp khác.'; return; }
          stop();
          HK.code = e.code; HK.alt = !!e.altKey; HK.ctrl = !!e.ctrlKey; HK.shift = !!e.shiftKey; HK.on = true; hkLuu(); paint();
          const o2 = host.querySelector('#hk-out');
          if (o2) o2.innerHTML = (!HK.alt && !HK.ctrl) ? '<span class="vk-bad">Tổ hợp không có Alt/Ctrl: dễ đụng phím của game hay của ô nhập chữ. Nên thêm Alt hoặc Ctrl.</span>' : '<span class="vk-ok">Đã đổi sang ' + esc(hkTen(HK)) + '.</span>';
        };
        const tm = setTimeout(() => { if (hkRec) { stop(); out.textContent = 'Hết thời gian chờ, giữ phím cũ.'; } }, 20000);
        hkRec = { stop };
        window.addEventListener('keydown', fn, true);
      };
    };
    paint();
  }

  // ═════════════ HƯỚNG DẪN NHANH (8.1.0-thu.2) ═════════════
  // Tour 6 bước chỉ vào từng phần của cửa sổ Tool (lớp phủ #vkx-hdn, khung sáng + hộp chữ), tự mở một lần đầu (vkx_hdn_xong),
  // xem lại ở Hệ Thống; nút "?" ở thanh trên giải thích mục đang mở. Chỉ vẽ giao diện, không đụng state game.
  const HDN = { on: false, mode: '', i: 0, tab0: null, daMo: false };
  try { ['vkx-hdn', 'vkx-hdn-css'].forEach((id) => { const o = document.getElementById(id); if (o) o.remove(); }); } catch (e) { /* bỏ qua */ }
  /* (Trợ Lý Gọn: đã bỏ) */


  const errBox = (e) => `<div class="vk-err"><b>Có lỗi:</b> ${esc(e && e.message || e)}<br><span class="vk-mu" style="font-size:12px">Tool ${TOOL_VER}${S.core ? ' · game ' + esc(S.core.bundle) : ''}. Nếu lỗi lặp lại, chụp màn hình gửi Claude.</span></div>`;

  // ───────────────────────── 7.8.0. Thứ tự ưu tiên của các thẻ trong từng tab ─────────────────────────
  // Mỗi tab liệt kê thẻ theo ưu tiên từ cao xuống thấp (thẻ đầu danh sách hiện đầu tiên khi cuộn). Khớp theo tiêu đề thẻ (h3 hoặc summary);
  // {t: regex} khớp theo toàn bộ chữ trong thẻ (dùng cho thẻ có tiêu đề là tên nhân vật). Thẻ không có trong danh sách giữ nguyên thứ tự và xuống cuối.
  // Chỉ xếp lại các thẻ (.vk-card) nằm trực tiếp trong khung nội dung; mọi thành phần khác giữ nguyên chỗ. Muốn đổi ưu tiên chỉ cần sửa bảng này.
  const TAB_PRIO = {
    tq: [/^Cảnh báo/, /^Tình trạng/, { t: /Lượt khai thông kinh mạch/ }, /^Cơ duyên sắp hết hạn/, /^Sư môn/, /^Độ mạnh chung/, /^Ngưỡng chỉ số/],
    hts: [/^Hướng dẫn nhanh/, /^Cập nhật/, /^Tự kiểm tra/, /^Mod Khác/, /^Kho Dữ Liệu Game/, /^Xuất & tải/, /^Phím tắt/],
    tkc: [/^Nên mua gì/, /^Tàng Kinh Các/],
    bm: [/^Bản Mệnh Của/, /^Bản Mệnh Pháp Bảo/, /^Chăm Bản Mệnh/, /^Món Trong Túi Tế Luyện Được/, /^Nuốt Món Ngộ Văn/, /^Cách Bản Mệnh Lớn Lên/],
    dp: [/^Tự Phá Bình Cảnh/, /^Kế hoạch tới Đại viên mãn/, /^Kế hoạch thọ nguyên/, /^Muốn đạt tỉ lệ đột phá cao nhất/, /^Cách nâng tỉ lệ đột phá/, /^Trùng kết đạo cơ/, /^Hạn mức đan/, /^Đan giúp tu vi và thọ/, /^Chỗ bế quan tốt nhất/],
    tr: [/^Khảo hạch thăng cấp/, /^Nhiệm vụ/, /^Thử đánh quái/],
    tien: [/^Cách kiếm linh thạch/, /^Đồ trong túi bán được/, /^Treo thưởng/],
    ld: [/đã thuộc/, /^Thi /], cph: [/đã thuộc/, /^Thi /], lbo: [/đã thuộc/, /^Thi /], tph: [/đã thuộc/, /^Thi /],
    tt: [/^Việc đang nhận/, /^Bảng treo thưởng/],
    bd: [/^Cơ duyên và sự kiện/, /^Đường đi an toàn/],
    // db: Trợ Lý Gọn 1.2 tự xếp sẵn (thẻ đầu, các dị bảo, thẻ gộp boss / rơi chung / ngẫu nhiên ở cuối), không xếp lại
    tkb: [/^Thiên Kiêu Bảng/, /^Nếu Bảng Cập Nhật/, /^Bảng Hiện Tại/],
    nmn: [/^Nhân Mạch/, /^Danh Sách/],
    lhd: [/^Dự Tính Điểm/, /^Sẽ Mua Được Thêm/],
    abb: [/^Auto /, /^Tiến Trình/, /^Nhật Ký/], asy: [/^Săn yêu/], arr: [/^Reroll/, /^Tiến trình/],
    atd: [/^Tìm Đồ/, /^Săn Đồ/],
    aus: [/^Auto sự kiện/, /^Sự kiện bỏ qua/],
    adg: [/^Auto Đấu Giá/, /^Tiến Trình/, /^Nhật Ký/, /^Nhà Đấu Giá/, /^Thế Cục/],
    aap: [/^Auto Ấp Trứng/, /^Tiến Trình/, /^Nhật Ký/],
    tbm: [/^Tra Cứu Bộ Món/],
    lpk: [/^Phái Của Bạn/, /^Khuyến Cáo Cho Bạn/, /^Các Phái Và Ảnh Hưởng/],
    tkh: [/^Kế Hoạch Đi/, /^Lộ trình/],
    // 7.14.0-thu.7: theo mức dùng (nhiều → ít); thẻ không có tên ở đây bị dồn xuống cuối, nên thẻ mới phải thêm vào bảng này.
    akm: [/^Món Chủ Đạo/, /^(Auto|Hướng) Build · Cài Đặt Chung/, /^Auto Kinh Mạch/, /^Tiến Trình Auto/, /^Nhật Ký Auto/, /^Đang xếp trong game/, /^Kiểm Tra Lưới Kinh Mạch/,
      /^Xếp Từ Đồ Trong Túi/, /^Tư Vấn Hướng Build/, /^Hai bộ kinh mạch/, /^Ô kinh mạch nên mở/, /^Phép Tính Giả Định/, /^Xếp Theo Cảnh Giới/, /^Quét Kỹ Năng/,
      /^Xếp Kinh Mạch Theo Hướng Này/, /^Lộ trình theo cảnh giới/, /^Hướng Build Khả Dụng/, /· Cốt Lõi$/, /^Kinh mạch · /, /^Ở .* Cần Làm Gì/, /^Luật Chung/, /^Nguyên Lý Kinh Mạch/],
  };
  const isCardEl = (el) => el.nodeType === 1 && el.classList.contains('vk-card');
  function cardRank(el, list) {
    const h = el.querySelector(':scope > h3, :scope > summary');
    const head = h ? h.textContent.trim() : '';
    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      if (r instanceof RegExp ? (head && r.test(head)) : (r && r.t && r.t.test(el.textContent || ''))) return i;
    }
    return list.length;
  }
  let prioBusy = false;
  function prioritizeCards() {
    const list = TAB_PRIO[S.tab];
    if (!list || prioBusy) return;
    prioBusy = true;
    try {
      const kids = Array.from(body.children), cards = kids.filter(isCardEl);
      if (cards.length < 2) return;
      const ranked = cards.map((el, i) => ({ el, i, r: cardRank(el, list) })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.el);
      if (ranked.every((el, i) => el === cards[i])) return;
      let n = 0;
      const out = kids.map((k) => (isCardEl(k) ? ranked[n++] : k));
      out.forEach((el) => body.appendChild(el));
      prioObs.takeRecords();
    } catch (e) { console.error('[prio]', e); } finally { prioBusy = false; }
  }
  // Nhiều thẻ được chèn thêm sau khi tab vẽ xong (cảnh báo, tự kiểm tra, bước tính chạy nền), nên xếp lại mỗi khi khung nội dung đổi.
  let prioQueued = false;
  const prioObs = new MutationObserver(() => {
    if (prioBusy || prioQueued) return;
    prioQueued = true;
    Promise.resolve().then(() => { prioQueued = false; prioritizeCards(); });
  });
  prioObs.observe(body, { childList: true });

  /* (Trợ Lý Gọn: đã bỏ) */

  async function renderCore() {
     
    drawTabs();
    body.onclick = null;
    try {
      
      if (S.tab === 'arr') { S.abort = false; tabAutoReroll(); return; }
       
       
      if (!S.core) {
        const myTab = S.tab;
        body.innerHTML = `<div class="vk-card">⏳ <span id="vk-pg">Đang chuẩn bị…</span></div>`;
        // chỉ nạp code game MỘT lần dù người dùng bấm tab/làm mới liên tục trong lúc chờ (trước đây mỗi lần bấm nạp thêm một bản → nặng, đứng hình)
        if (!S.coreP) S.coreP = loadCore((m) => { const el = body.querySelector('#vk-pg'); if (el) el.textContent = m; }).then((k) => { S.core = k; return k; }, (e) => { S.coreP = null; throw e; });
        const wd = setTimeout(() => { const el = body.querySelector('#vk-pg'); if (el && !S.core) el.parentElement.insertAdjacentHTML('beforeend', '<div class="vk-mu" style="font-size:12px;margin-top:6px">Đang lâu hơn bình thường. Nếu quá 30 giây, bấm ↻ để thử lại.</div>'); }, 15000);
        try { await S.coreP; } finally { clearTimeout(wd); }
        if (S.tab !== myTab) return; // người dùng đã chuyển tab trong lúc chờ: lượt render của tab mới lo phần còn lại
      }
      if (!G().state.run) { body.innerHTML = `<div class="vk-card">Chưa có kiếp nào đang chơi. Vào game (tạo hoặc nạp kiếp) rồi bấm <b>Làm mới</b>.</div>`; return; }
      S.abort = false; if (S.core && S.core.sync) S.core.sync();
      clearTimeout(S.skxT); // 8.4.2-thu.3: dựng ngầm chỉ mục sự kiện chỉ khi người dùng đứng yên ~5 s (mỗi lần dựng tab lại tính từ đầu) và luồng rảnh, mỗi lô ≤ 40 ms
      if (S.tab !== 'tce' && !(S.skx && S.skx.src === C()) && !S.skxP) S.skxT = setTimeout(() => { try { const chay = () => { try { if (G().state.run) skIndexLo(); } catch (e) { /* bỏ qua */ } }; if (typeof requestIdleCallback === 'function') requestIdleCallback(chay, { timeout: 5000 }); else chay(); } catch (e) { /* bỏ qua */ } }, 5000);
      (({ db: tabDiBao, asy: tabAutoSan, arr: tabAutoReroll, aus: tabAutoSuKien, dxd: tabDeXuat, dxn: tabDeXuatNgu })[S.tab] || ((S.tab = 'dxd'), tabDeXuat))();
      timChup(S.tab);
    } catch (e) {
      console.error(e); body.innerHTML = errBox(e) + '<button class="vk-btn sec" id="vk-retry">↻ Thử Lại</button>';
      const rb = body.querySelector('#vk-retry'); if (rb) rb.onclick = () => { S.core = null; S.coreP = null; render(); };
      // Lõi hỏng sau khi game cập nhật vẫn xuất được báo cáo dữ liệu (không cần lõi): gửi Claude.
      
    }
  }
  // 7.16.0-thu.4: đo thời gian dựng tab (kể cả chờ nạp lõi lần đầu); chậm quá 300 ms thì ghi console.debug để gửi khi còn lag.
  // 7.17.4-thu.7: nhớ vị trí cuộn từng tab (RAM + sessionStorage); đổi tab / Làm mới xong thì trả về chỗ cũ.
  const SCROLL = (() => { try { return JSON.parse(sessionStorage.getItem('vkx_scroll') || '{}') || {}; } catch (e) { return {}; } })();
  function scrollLuu() { try { sessionStorage.setItem('vkx_scroll', JSON.stringify(SCROLL)); } catch (e) { /* bỏ qua */ } }
  async function render() {
    S.gen++; if (S.choRender) { try { cancelAnimationFrame(S.choRender); } catch (e) { /* bỏ qua */ } S.choRender = 0; }
    const t0 = performance.now(), cur = S.tab;
    if (S.scTab && body.scrollHeight > 0) { SCROLL[S.scTab] = body.scrollTop; scrollLuu(); }
    S.scTab = cur;
    try { return await renderCore(); } finally {
      auBarVe();
      const y = SCROLL[cur] || 0;
      if (y > 0) requestAnimationFrame(() => requestAnimationFrame(() => { try { if (S.tab === cur) body.scrollTop = y; } catch (e) { /* bỏ qua */ } })); try { const ms = Math.round(performance.now() - t0); if (ms > 50) console.info('[VKX] dựng', S.tab, ms + ' ms'); } catch (e) { /* bỏ qua */ } } }




  // ── Tab Dị Bảo (ý tưởng từ Di Bảo Companion: đọc trạng thái dị bảo thật trong save; dữ liệu 21 dị bảo kèm trong script)
  const DIBAO = {"ev":[{"id":"ev.di_bao_u_hon_dien","ten":"Cửa U Hồn Điện","relic":"item.yeu_hoang_huyet_kinh","gate":[5,5],"hc":120,"dia":"U Hồn Điện","p":0.07,"bv":"Hạt Hoàng Thủ Lăng","bvcg":5,"chk":null,"noi":"Di tích"},{"id":"ev.di_bao_kiem_trach","ten":"Kiếm lành giữa đầm","relic":"item.bat_chiet_kiem","gate":[5,5],"hc":120,"dia":"Kiếm Trạch","p":0.07,"bv":"Vạn Kiếm Oán Hồn","bvcg":5,"chk":"than_thuc +65","noi":"Sơn thủy"},{"id":"ev.di_bao_tien_van_dien","ten":"Đá ba mặt","relic":"item.tam_sinh_thach","gate":[4,5],"hc":120,"dia":"Tiên Vân Điện","p":0.03,"bv":null,"bvcg":null,"chk":"dao_tam +75","noi":"Di tích"},{"id":"ev.di_bao_yeu_phong_mo","ten":"Lửa đen Yêu Phong Mộ","relic":"item.cuu_u_hoang_hoa","gate":[5,5],"hc":120,"dia":"Yêu Phong Mộ","p":0.07,"bv":"Hổ Hoàng Tàn Hồn","bvcg":5,"chk":null,"noi":"Di tích"},{"id":"ev.di_bao_han_giao_linh","ten":"Vảy rồng Giao tộc","relic":"item.thai_co_long_lan","gate":[5,5],"hc":120,"dia":null,"p":0.07,"bv":"Giao Hoàng","bvcg":5,"chk":null,"noi":"Hoang dã"},{"id":"ev.di_bao_kiem_dai","ten":"Chiến kỳ trên Kiếm Đài","relic":"item.doan_thien_chien_ky","gate":[5,5],"hc":120,"dia":"Kiếm Đài","p":0.07,"bv":"Đoạn Thiên Chiến Hồn","bvcg":5,"chk":null,"noi":"Di tích"},{"id":"ev.bien_trieu_khu","ten":"Đêm Triều Khư","relic":"item.phong_thien_an","gate":null,"hc":120,"dia":null,"p":0.07,"bv":"Ngũ Tổ Tàn Trận","bvcg":5,"chk":null,"noi":null},{"id":"ev.bien_thuyen_rong","ten":"Thuyền đầu rồng","relic":"item.thai_hu_chu","gate":null,"hc":120,"dia":null,"p":0.03,"bv":null,"bvcg":null,"chk":"than_thuc +100","noi":null},{"id":"ev.di_bao_hon_thap","ten":"Kinh không tiếng","relic":"item.luan_hoi_chan_kinh","gate":[4,5],"hc":120,"dia":"Hồn Tháp","p":0.03,"bv":null,"bvcg":null,"chk":"ngo_tinh +70","noi":"Di tích"},{"id":"ev.di_bao_u_dien","ten":"Đèn trong U Điện","relic":"item.van_kiep_hon_dang","gate":[4,5],"hc":120,"dia":"U Điện","p":0.07,"bv":"U Minh Quỷ Mẫu","bvcg":4,"chk":null,"noi":"Di tích"},{"id":"ev.di_bao_lan_dai","ten":"Nhẫn trên ngón xương","relic":"item.can_khon_gioi","gate":[4,5],"hc":120,"dia":"Lan Đài","p":0.07,"bv":"Cổ Chiến Khôi Lỗi","bvcg":5,"chk":null,"noi":"Di tích"},{"id":"ev.di_bao_tan_phong","ten":"Kiếm gãy trên Tàn Phong","relic":"item.toai_thien_kiem","gate":[4,5],"hc":120,"dia":"Tàn Phong","p":0.07,"bv":"Thái Cổ Lôi Linh","bvcg":5,"chk":null,"noi":"Sơn thủy"},{"id":"ev.di_bao_van_dan_trung","ten":"Mộ không đọng tuyết","relic":"item.nghich_menh_dan","gate":[4,5],"hc":120,"dia":"Vạn Đan Trủng","p":0.07,"bv":"Hạn Bạt","bvcg":4,"chk":null,"noi":"Di tích"},{"id":"ev.di_bao_tuyen_phong","ten":"Bình trên Tuyền Phong","relic":"item.cam_lo_tinh_binh","gate":[4,5],"hc":120,"dia":"Tuyền Phong","p":0.03,"bv":null,"bvcg":null,"chk":"dao_tam +68","noi":"Sơn thủy"},{"id":"ev.di_bao_dan_coc","ten":"Mộ y gia Đan Cốc","relic":"item.than_nong_bach_thao_kinh","gate":[4,5],"hc":120,"dia":"Đan Cốc","p":0.03,"bv":null,"bvcg":null,"chk":"ngo_tinh +45","noi":"Sơn thủy"},{"id":"ev.di_bao_xich_trung","ten":"Lò lửa Xích Trủng","relic":"item.hon_nguyen_dan_dinh","gate":[4,5],"hc":120,"dia":"Xích Trủng","p":0.07,"bv":"Âm Hỏa Hồn Vương","bvcg":5,"chk":null,"noi":"Di tích"},{"id":"ev.di_bao_van_son","ten":"Gấu ngủ Vân Sơn","relic":"item.tu_linh_chau","gate":[4,5],"hc":120,"dia":"Vân Sơn","p":0.07,"bv":"Thái Nhạc Hùng","bvcg":5,"chk":null,"noi":"Sơn thủy"},{"id":"ev.di_bao_kim_dao_dien","ten":"Nghìn chậu đồng","relic":"item.tu_bao_bon","gate":[4,5],"hc":120,"dia":"Kim Đao Điện","p":0.03,"bv":null,"bvcg":null,"chk":"than_thuc +100","noi":"Di tích"},{"id":"ev.di_bao_bang_hon_trung","ten":"Chuông trong mộ băng","relic":"item.do_hon_linh","gate":[4,5],"hc":120,"dia":"Băng Hồn Trủng","p":0.07,"bv":"Vạn Oán Quỷ","bvcg":5,"chk":null,"noi":"Di tích"}],"rel":{"item.luan_hoi_chan_kinh":{"ten":"Luân Hồi Chân Kinh","loai":"cong_phap","gia":5000,"bd":"Có"},"item.nghich_menh_dan":{"ten":"Nghịch Mệnh Đan","loai":"dan_duoc","gia":6000,"bd":"Không"},"item.yeu_hoang_huyet_kinh":{"ten":"Yêu Hoàng Huyết Kinh","loai":"cong_phap","gia":9000,"bd":"Có"},"item.phong_thien_an":{"ten":"Phong Thiên Ấn","loai":"cong_phap","gia":8000,"bd":"Có"},"item.bat_chiet_kiem":{"ten":"Bất Chiết Kiếm","loai":"phap_khi","gia":9000,"bd":"Có"},"item.tam_sinh_thach":{"ten":"Tam Sinh Thạch","loai":"phap_khi","gia":10000,"bd":"Có"},"item.thai_hu_chu":{"ten":"Thái Hư Chu","loai":"phuong_tien","gia":12000,"bd":"Có"},"item.cuu_u_hoang_hoa":{"ten":"Cửu U Hoàng Hỏa","loai":"di_hoa","gia":15000,"bd":"Có"},"item.thai_co_long_lan":{"ten":"Thái Cổ Long Lân","loai":"phap_khi","gia":12000,"bd":"Có"},"item.doan_thien_chien_ky":{"ten":"Đoạn Thiên Chiến Kỳ","loai":"phap_khi","gia":8000,"bd":"Không"},"item.nghich_lan_thuan":{"ten":"Nghịch Lân Thuẫn","loai":"phap_khi","gia":8000,"bd":"Không"},"item.thien_dien_dan":{"ten":"Thiên Diễn Đan","loai":"dan_duoc","gia":9000,"bd":"Không"},"item.cam_lo_tinh_binh":{"ten":"Cam Lộ Tịnh Bình","loai":"phap_khi","gia":7000,"bd":"Có"},"item.than_nong_bach_thao_kinh":{"ten":"Thần Nông Bách Thảo Kinh","loai":"cong_phap","gia":7000,"bd":"Không"},"item.hon_nguyen_dan_dinh":{"ten":"Hỗn Nguyên Đan Đỉnh","loai":"dung_cu","gia":12000,"bd":"Không"},"item.tu_linh_chau":{"ten":"Tụ Linh Châu","loai":"phap_khi","gia":9000,"bd":"Không"},"item.tu_bao_bon":{"ten":"Tụ Bảo Bồn","loai":"tru_vat","gia":8000,"bd":"Không"},"item.do_hon_linh":{"ten":"Độ Hồn Linh","loai":"phap_khi","gia":9000,"bd":"Có"},"item.van_kiep_hon_dang":{"ten":"Vạn Kiếp Hồn Đăng","loai":"phap_khi","gia":5000,"bd":"Có"},"item.toai_thien_kiem":{"ten":"Toái Thiên Kiếm","loai":"phap_khi","gia":5000,"bd":"Không"},"item.can_khon_gioi":{"ten":"Càn Khôn Giới","loai":"tru_vat","gia":8000,"bd":"Có"}},"boss":["item.nghich_lan_thuan","item.thien_dien_dan"]};
  const LOAI_VI = { cong_phap: 'Công pháp', phap_khi: 'Pháp khí', dan_duoc: 'Đan dược', dung_cu: 'Dụng cụ', phuong_tien: 'Phương tiện', tru_vat: 'Vật trữ đồ', di_hoa: 'Dị hỏa', luyen_che: 'Dụng cụ luyện chế' };
  const CHI_SO_VI = { than_thuc: 'thần thức', ngo_tinh: 'ngộ tính', dao_tam: 'đạo tâm', can_cot: 'căn cốt', khi_van: 'khí vận', than_phap: 'thân pháp' };
  function scanDiBao(roots) {
    const flags = new Set(), history = new Map(), relics = new Set(); let nodes = null;
    const visit = (o, d) => {
      if (!o || typeof o !== 'object' || d > 7) return;
      if (Array.isArray(o)) { if (o.length < 5000) for (const x of o) visit(x, d + 1); return; }
      if (!nodes && o.nodes && typeof o.nodes === 'object' && !Array.isArray(o.nodes)) nodes = o.nodes;
      for (const [k, v] of Object.entries(o)) {
        if (k.startsWith('di_bao_xong_')) flags.add(k.slice(12));
        if (Array.isArray(v)) { if (k === 'relics' || k === 'newRelics') for (const r of v) if (typeof r === 'string' && r.startsWith('item.')) relics.add(r); }
        else if (v && typeof v === 'object') { if (typeof v.namCuoi === 'number') history.set(k, v); }
      }
      for (const v of Object.values(o)) visit(v, d + 1);
    };
    roots.forEach((r) => visit(r, 0));
    return { flags, history, relics, nodes };
  }
  const DIBAO_SUA = { 'ev.bien_thuyen_rong': { p: 0.07 } }; // game 2026-11-23: Thái Hư Chu 3% → 7%
  // ═════ 8.9.2-thu.10: LỌC "ĐANG CÓ / CÒN THIẾU / ĐÃ GẶP" (Vật Phẩm, Dị Bảo) ═════
  // Đang có = túi + món đang gắn kinh mạch + trang bị + bản mệnh. Đã gặp = đang có HOẶC từng nhận qua sự kiện itemGained / từng thấy trong túi lúc Tool quét; lưu id vào localStorage (chung mọi kiếp, không ghi vào save).
  const TT_OPTS = [['', 'Tất cả'], ['co', 'Đang có'], ['thieu', 'Còn thiếu'], ['gap', 'Đã gặp'], ['chua', 'Chưa gặp']];
  const DAGAP_KEY = 'mod:van_kiep_tro_ly:da_gap';
  const DAGAP = { set: null, t: 0 };
  function dagapSet() {
    if (DAGAP.set) return DAGAP.set;
    DAGAP.set = new Set();
    try { const a = JSON.parse(localStorage.getItem(DAGAP_KEY) || '[]'); if (Array.isArray(a)) a.forEach((x) => typeof x === 'string' && DAGAP.set.add(x)); } catch (e) { /* bỏ qua */ }
    return DAGAP.set;
  }
  function dagapLuu() { DAGAP.t = 0; try { localStorage.setItem(DAGAP_KEY, JSON.stringify([...dagapSet()])); } catch (e) { /* bỏ qua */ } }
  function dagapThem(id) { const st = dagapSet(); if (!id || st.has(id)) return; st.add(id); if (!DAGAP.t) DAGAP.t = setTimeout(dagapLuu, 2000); }
  function vkxDangCo() {
    const out = new Set();
    try {
      const nv = G().state.run.nhanVat;
      for (const [id, n] of Object.entries(nv.tuiDo || {})) if (n > 0) out.add(id);
      for (const m of ((nv.kinhMach && nv.kinhMach.manh) || [])) if (m && m.item) out.add(m.item);
      for (const v of Object.values(nv.trangBi || {})) if (typeof v === 'string' && v) out.add(v);
      if (nv.natal && nv.natal.item) out.add(nv.natal.item);
    } catch (e) { /* chưa vào kiếp */ }
    return out;
  }
  function dagapQuet() { try { for (const id of vkxDangCo()) dagapThem(id); } catch (e) { /* bỏ qua */ } }
  const ttLay = (k) => { try { const v = localStorage.getItem('vkx_tt_' + k) || ''; return TT_OPTS.some((o) => o[0] === v) ? v : ''; } catch (e) { return ''; } };
  const ttLuu = (k, v) => { try { localStorage.setItem('vkx_tt_' + k, v); } catch (e) { /* bỏ qua */ } };
  const ttOk = (tt, id, co) => { if (!tt) return true; if (tt === 'co') return co; if (tt === 'thieu') return !co; const g = co || dagapSet().has(id); return tt === 'gap' ? g : !g; };
  const ttSelHtml = (k, v) => `<label>Tình trạng <select class="vk-sel" id="tt-${k}">${TT_OPTS.map(([a, b]) => `<option value="${a}"${a === v ? ' selected' : ''}>${b}</option>`).join('')}</select></label>`;
  try { if (typeof TT.on === 'function') nenOn('dagap', 'itemGained', (p) => { try { if (p && p.id && p.count > 0) dagapThem(p.id); } catch (e) { /* bỏ qua */ } }); dagapQuet(); } catch (e) { /* bỏ qua */ }
  function tabDiBao() {
    const st = G().state, run = st.run, nv = run.nhanVat, nam = typeof run.nam === 'number' ? run.nam : null;
    const sc = scanDiBao([run, st.meta]);
    const nodeByEnc = new Map();
    if (run.nodes) for (const [slot, nd] of Object.entries(run.nodes)) if (nd && typeof nd.encounter === 'string' && !nodeByEnc.has(nd.encounter)) nodeByEnc.set(nd.encounter, { slot, node: nd });
    dagapQuet();
    const dangCo = vkxDangCo(), has = (id) => sc.relics.has(id) || sc.flags.has(id.replace('item.', '')) || (nv.tuiDo && nv.tuiDo[id] > 0) || dangCo.has(id);
    const tt = ttLay('db'), okTt = (id) => ttOk(tt, id, has(id));   // 8.9.2-thu.10: lọc Tình trạng
    const rows = DIBAO.ev.map((e0) => {
      let hcSong = null;
      try { const dd = C().encounters.get(e0.id); hcSong = dd && dd.limits && dd.limits.hoi_chieu_nam; } catch (x) { hcSong = null; }
      const e = Object.assign({}, e0, DIBAO_SUA[e0.id] || {}, hcSong ? { hc: hcSong } : {}); // hồi chiêu đọc sống từ game, tỉ lệ vá theo bản game mới
      const done = has(e.relic), info = DIBAO.rel[e.relic] || DIBAO.rel[idGoc(e.relic)] || {};
      const gateOk = !e.gate || nv.canhGioi >= e.gate[0];
      let stt = 'ok', left = null;
      const h = sc.history.get(e.id);
      if (done) stt = 'done';
      else if (h && e.hc && nam != null && nam < h.namCuoi + e.hc) { stt = 'cd'; left = h.namCuoi + e.hc - nam; }
      else if (!gateOk) stt = 'lock';
      const nd = nodeByEnc.get(e.id);
      let nodeLeft = null;
      if (!done && stt !== 'cd' && nd) { stt = 'map'; if (typeof nd.node.hetHanNam === 'number' && nam != null) nodeLeft = nd.node.hetHanNam - nam; }
      const targetSlot = ddResolveEventSlot(e.id, e.dia, run);
      return { e, info, stt, left, nodeLeft, gateOk, targetSlot };
    });
    const ORD = { map: 0, ok: 1, cd: 2, lock: 3, done: 4 };
    rows.sort((a, b) => ORD[a.stt] - ORD[b.stt]);
    const randRows = diBaoRandom(sc, nodeByEnc, nv, nam);
    const bossRows = DIBAO.boss.map((id) => ({ id, info: DIBAO.rel[id] || DIBAO.rel[idGoc(id)] || {}, done: has(id) }));
    const chung = diBaoChung();
    const chungRows = chung.items.map((i) => ({ ...i, done: has(i.id) }));
    const nDone = rows.filter((r) => r.stt === 'done').length + bossRows.filter((r) => r.done).length + chungRows.filter((r) => r.done).length;
    // Trợ Lý Gọn 1.2: trạng thái = viên ngắn (title đầy đủ), dữ liệu luôn hiện, giải thích vào ⓘ, nút Đi ngắn (title giữ địa danh)
    const conNam = (x) => Math.max(0, Math.floor(x)) + 'n';
    const badge = (r) => {
      if (r.stt === 'map') return pill('◉ Trên map' + (r.nodeLeft != null ? ' ' + conNam(r.nodeLeft) : ''), 'tot', 'Đang có trên bản đồ' + (r.nodeLeft != null ? ' · còn ' + Math.max(0, Math.floor(r.nodeLeft)) + ' năm' : ''));
      if (r.stt === 'ok') return pill('○ Chờ', '', 'Đủ điều kiện · chưa xuất hiện');
      if (r.stt === 'cd') return pill('⏳ ' + Math.ceil(r.left) + 'n', 'vang', 'Chờ hồi chiêu · còn ' + Math.ceil(r.left) + ' năm');
      if (r.stt === 'lock') return pill('🔒 ' + (r.e.gate ? esc(realmName(r.e.gate[0])) : 'Cảnh giới'), 'xau', 'Chưa đủ cảnh giới' + (r.e.gate ? ' (cần ' + realmName(r.e.gate[0]) + ')' : ''));
      return pill('✓', 'tot', 'Đã nhận');
    };
    const daNhan = (done) => done ? pill('✓', 'tot', 'Đã nhận') : pill('○', '', 'Chưa có');
    const nutDi = (slot, noi) => ddQuickTravelButton(slot, run.viTri, 'Đi', noi);
    const card = (r) => {
      const e = r.e, i = r.info, bits = [];
      bits.push(`<span>${esc(LOAI_VI[i.loai] || i.loai || '')}${i.gia ? ' · ◈ ' + i.gia : ''}</span>`);
      if (e.dia || e.noi) bits.push(`<span title="Nơi">📍 ${esc([e.dia, e.noi].filter(Boolean).join(' · '))}</span>`);
      if (e.bv) bits.push(`<span title="Canh giữ">⚔ ${esc(e.bv)}${e.bvcg != null ? ' (' + esc(realmName(e.bvcg)) + ')' : ''}</span>`);
      if (e.chk) bits.push(`<span title="Kiểm định">🎯 ${esc(e.chk.replace(/^[a-z_]+/, (m) => CHI_SO_VI[m] || m))}</span>`);
      if (e.p != null) bits.push(`<span>~${pct(e.p)}${tip('Tỉ lệ theo dữ liệu của Di Bảo Companion, chưa rõ cách tính.')}</span>`);
      if (i.bd === 'Có') bits.push('<span title="Theo hồn qua kiếp: Có">👻 Qua kiếp</span>');
      const bay = r.targetSlot ? nutDi(r.targetSlot, 'Đi tới ' + (e.dia || 'địa điểm')) : '';
      const noTarget = !r.targetSlot && r.stt !== 'done' ? `<div class="vk-mu" style="font-size:12px;margin-top:6px">⚠ Chưa rõ ô bản đồ${tip('Chưa xác định được ô bản đồ cho địa điểm này trong save hiện tại.')}</div>` : '';
      return `<div class="vk-card"><div class="db-dau"><h3>${esc(i.ten || e.relic)}</h3>${badge(r)}${bay}</div><div class="db-ev">«${esc(e.ten)}»</div><div class="vkx-dong" style="margin-top:4px">${bits.join('')}</div>${noTarget}</div>`;
    };
    const rowsV = rows.filter((r) => okTt(r.e.relic)), bossV = bossRows.filter((r) => okTt(r.id)), chungV = chungRows.filter((r) => okTt(r.id));
    // 8.13.1-thu.1: thẻ "Boss rơi dị bảo" (boss có tỉ lệ rơi dị bảo; đang có trên bản đồ thì xếp đầu kèm nút Đi)
    const bossMap = diBaoBossTrenMap(), bossDs = diBaoBossDs();
    const bossCard = (() => {
      if (!bossDs.length) return '';
      const rowsB = bossDs.map((b) => ({ b, on: bossMap.filter((m) => m.boss.id === b.id) })).sort((x, y) => (y.on.length > 0) - (x.on.length > 0));
      const dong = ({ b, on }) => {
        const head = `<span>${esc(b.ten)} <span class="vk-mu">· ${b.cg != null ? esc(realmName(b.cg)) : ''}${b.rate != null ? ' · ' + pct(b.rate, 1) : ''}</span></span>`;
        if (!on.length) return `<div class="vk-row">${head}<b>${pill('○', '', 'Chưa xuất hiện')}</b></div>`;
        return `<div class="vk-row">${head}<b>${pill('◉ Trên map', 'tot', 'Đang có trên bản đồ')}</b></div>` + on.map((m) => `<div class="vkx-dong" style="margin:0 0 4px 10px">📍 ${esc(qtNoi(m.slot))}${m.hetHan != null ? ' · ' + conNam(m.hetHan) : ''} ${nutDi(m.slot, 'Đi tới ' + qtNoi(m.slot))}</div>`).join('');
      };
      return thuGon(`⚔ Boss rơi dị bảo ${tip('Hạ boss này có thể rơi dị bảo (rơi chung, không rõ món nào).')}`, bossMap.length ? '◉ ' + bossMap.length + ' trên map' : bossDs.length, rowsB.map(dong).join(''), bossMap.length > 0);
    })();
    const nhomCard = (inner) => inner ? `<div class="vk-card">${inner}</div>` : '';
    const nTong = rows.length + bossRows.length + chungRows.length;
    body.innerHTML = `<div class="vk-card"><div class="db-dau"><h3>💎 Đã nhận ${nDone}/${nTong}${tip('Trạng thái đọc thẳng từ save đang chơi. Dị bảo chỉ hiện trên bản đồ khi game cho sự kiện xuất hiện; node tồn tại vài năm rồi tan, nên đủ điều kiện chưa chắc đã thấy.')}</h3>${ttSelHtml('db', tt)}</div>${tt ? `<div class="vk-mu" style="font-size:12px;margin-top:4px" title="Mục “ngẫu nhiên” không lọc được">hiện ${rowsV.length + bossV.length + chungV.length}/${nTong}</div>` : ''}</div>` +
      rowsV.map(card).join('') +
      nhomCard(bossCard +
        (bossV.length ? thuGon(`Chỉ rơi từ boss Hóa Thần`, bossV.filter((b) => b.done).length + '/' + bossV.length, bossV.map((b) => `<div class="vk-row"><span>${esc(b.info.ten || b.id)}</span><b>${daNhan(b.done)}</b></div>`).join('')) : '') +
        (chungV.length ? thuGon(`Rơi chung ${tip('Không có sự kiện riêng. Rơi ngẫu nhiên một dị bảo khi hạ boss có rơi dị bảo, hoặc từ thủ quan Vô Nhai Uyên tầng 40 trở lên.')}`, chungV.filter((r) => r.done).length + '/' + chungV.length, chungV.map((r) => `<div class="vk-row"><span>${esc(r.ten)} <span class="vk-mu">· ${esc(LOAI_VI[r.loai] || (r.loai ? loaiTen(r.loai) : ''))}</span></span><b>${daNhan(r.done)}</b></div>`).join('')) : '') +
        (randRows.length ? thuGon(`Ngẫu nhiên ${tip('Sự kiện chỉ cho một vật ngẫu nhiên theo loại, không có món cố định, nên không đánh dấu “đã nhận”. Đọc thẳng từ dữ liệu game.')}`, randRows.filter((r) => r.stt === 'map').length ? '◉ ' + randRows.filter((r) => r.stt === 'map').length + ' trên map' : randRows.length, randRows.map((r) => `<div class="vk-row" style="align-items:flex-start"><span>${esc(r.ten)}<div class="vk-mu" style="font-size:12px">${esc(r.noi)}${r.gate ? ' · 🔒 ' + esc(realmName(r.gate[0])) : ''}${r.loai ? ' · ' + esc(LOAI_VI[r.loai] || loaiTen(r.loai)) : ''}${r.hc ? ' · ⏳ ' + r.hc + 'n' : ''}</div></span><b>${r.stt === 'map' ? pill('◉ Trên map' + (r.nodeLeft != null ? ' ' + conNam(r.nodeLeft) : ''), 'tot', 'Đang có trên bản đồ') : r.stt === 'cd' ? pill('⏳ ' + Math.ceil(r.left) + 'n', 'vang', 'Hồi chiêu') : r.stt === 'lock' ? pill('🔒', 'xau', 'Chưa đủ cảnh giới') : pill('○ Chờ', '', 'Đủ điều kiện')}</b></div>`).join('')) : ''));
    { const se = body.querySelector('#tt-db'); if (se) se.onchange = () => { ttLuu('db', se.value); tabDiBao(); }; }
    ddBindQuickTravel(body);
  }
  // 8.13.1-thu.1: boss có tỉ lệ rơi dị bảo (quái có roi_di_bao). Đệm theo object content (đổi content thì quét lại).
  let DBB_C = null, DBB_DS = [], DBB_ENC = new Map(), DBB_QUET = false;
  function diBaoBossDs() {
    try {
      const c = C();
      if (DBB_C !== c) {
        DBB_C = c; DBB_DS = []; DBB_ENC = new Map(); DBB_QUET = false;
        for (const def of c.enemies.values()) {
          const js = JSON.stringify((def && def.roi) || '');
          if (js.indexOf('"roi_di_bao"') < 0) continue;
          const m = /"roi_di_bao":([\d.]+)/.exec(js);
          DBB_DS.push({ id: def.id, ten: def.ten || def.id, cg: def.canh_gioi, tc: def.tieu_canh_gioi, rate: m ? parseFloat(m[1]) : null });
        }
      }
    } catch (e) { console.error('[dibao] boss ds', e); }
    return DBB_DS;
  }
  // Encounter nào có chuỗi id boss (đúng cả chuỗi, có nháy) trong định nghĩa: encId → [boss…]. Quái gọi trực tiếp (combat: "enemy.x") hoặc qua vars mặc định của encounter.
  function diBaoEncBoss() {
    const ds = diBaoBossDs();
    if (DBB_QUET || !ds.length) return DBB_ENC;
    try {
      for (const [eid, def] of C().encounters) {
        const js = JSON.stringify(def || '');
        const hit = ds.filter((b) => b.id && js.indexOf('"' + b.id + '"') >= 0);
        if (hit.length) DBB_ENC.set(eid, hit);
      }
    } catch (e) { console.error('[dibao] enc boss', e); }
    DBB_QUET = true;
    return DBB_ENC;
  }
  // Boss rơi dị bảo đang có trên bản đồ: node có encounter thuộc bảng trên, hoặc vars có giá trị là id boss.
  function diBaoBossTrenMap() {
    const out = [];
    try {
      const run = G().state.run, nam = typeof run.nam === 'number' ? run.nam : null, byEnc = diBaoEncBoss(), byId = new Map(diBaoBossDs().map((b) => [b.id, b]));
      for (const [slot, nd] of Object.entries(run.nodes || {})) {
        if (!nd) continue;
        const got = new Map();
        if (typeof nd.encounter === 'string' && byEnc.has(nd.encounter)) for (const b of byEnc.get(nd.encounter)) got.set(b.id, b);
        if (nd.vars && typeof nd.vars === 'object') for (const v of Object.values(nd.vars)) if (typeof v === 'string' && byId.has(v)) got.set(v, byId.get(v));
        for (const b of got.values()) out.push({ slot, encId: nd.encounter || '', boss: b, hetHan: typeof nd.hetHanNam === 'number' && nam != null ? nd.hetHanNam - nam : null });
      }
    } catch (e) { console.error('[dibao] boss tren map', e); }
    return out;
  }
  // Báo boss rơi dị bảo (việc ngầm 'bossdb'): boss mới hiện trên bản đồ thì thông báo một lần; rời bản đồ rồi hiện lại thì báo lại. Khóa đã báo nhớ ở localStorage vkx_bossdb_v1.
  const DBB_DA = new Set((() => { try { const a = JSON.parse(localStorage.getItem('vkx_bossdb_v1') || '[]'); return Array.isArray(a) ? a.filter((x) => typeof x === 'string').slice(-200) : []; } catch (e) { return []; } })());
  let DBB_TM = 0, DBB_T0 = 0;
  function diBaoBossBao() {
    try {
      const ds = diBaoBossDs(); if (!ds.length) return;
      const cur = diBaoBossTrenMap(), moi = [], dang = new Set();
      for (const m of cur) { const k = m.slot + '|' + (m.encId || m.boss.id); dang.add(k); if (!DBB_DA.has(k)) { DBB_DA.add(k); moi.push(m); } }
      let doi = moi.length > 0;
      for (const k of [...DBB_DA]) if (!dang.has(k)) { DBB_DA.delete(k); doi = true; }
      if (doi) { try { localStorage.setItem('vkx_bossdb_v1', JSON.stringify([...DBB_DA].slice(-200))); } catch (e) { /* bỏ qua */ } }
      if (!moi.length) return;
      const mo = () => { try { if (!UI.isOpen()) UI.open(); UI.setSection('tl'); goTab('db'); } catch (e) { /* bỏ qua */ } };
      if (moi.length === 1) { const m = moi[0]; UI.notify('Boss rơi dị bảo xuất hiện: ' + m.boss.ten + ' tại ' + qtNoi(m.slot) + (m.boss.rate != null ? ' (tỉ lệ ' + pct(m.boss.rate, 1) + ')' : '') + ' — bấm để xem', 8000, mo); return; }
      UI.notify('Boss rơi dị bảo xuất hiện: ' + moi.slice(0, 3).map((m) => m.boss.ten + ' (' + qtNoi(m.slot) + ')').join(', ') + (moi.length > 3 ? '…' : '') + ' — bấm để xem', 8000, mo);
    } catch (e) { console.error('[dibao] bao boss', e); }
  }
  function diBaoBossHen() { // gộp nhịp: tối đa một lần quét mỗi ~2 giây
    if (DBB_TM) return;
    const cho = Math.max(0, 2000 - (Date.now() - DBB_T0));
    DBB_TM = setTimeout(() => { DBB_TM = 0; DBB_T0 = Date.now(); diBaoBossBao(); }, cho);
  }
  try {
    if (typeof TT.on === 'function') for (const ev of ['timePass', 'travel']) nenOn('bossdb', ev, diBaoBossHen);
    nenSub('bossdb', diBaoBossHen);
  } catch (e) { /* bỏ qua */ }
  setTimeout(() => { try { if (!nenTat('bossdb')) diBaoBossHen(); } catch (e) { /* bỏ qua */ } }, 3500);
  // Dị bảo rơi chung (game 0.0.3): vật tag di_bao không thuộc DIBAO nhúng, không có sự kiện riêng; rơi từ quái có roi_di_bao hoặc thủ quan Vô Nhai Uyên 40+.
  function diBaoChung() {
    const out = { items: [], boss: [] };
    try {
      const known = new Set([...Object.keys(DIBAO.rel || {}), ...DIBAO.ev.map((e) => e.relic), ...DIBAO.boss]);
      for (const it of C().items.values()) {
        if (!it || !Array.isArray(it.tag) || !it.tag.includes('di_bao') || known.has(it.id) || known.has(idGoc(it.id))) continue;
        out.items.push({ id: it.id, ten: it.ten || it.id, loai: it.loai, gia: it.gia, bd: it.theo_kiep ? 'Có' : 'Không' });
      }
      out.boss = diBaoBossDs().slice();
    } catch (e) { console.error('[dibao] chung', e); return { items: [], boss: [] }; }
    return out;
  }
  // Dị bảo ngẫu nhiên (game 0.0.2): sự kiện ev.di_bao_* không có món cố định, vật thưởng bốc ngẫu nhiên theo loại và cảnh giới.
  // Không nhúng sẵn: đọc thẳng từ game.env.content nên game thêm sự kiện loại này thì Tool tự thấy.
  function diBaoRandom(sc, nodeByEnc, nv, nam) {
    const out = [], known = new Set(DIBAO.ev.map((e) => e.id));
    try {
      for (const [id, d] of C().encounters) {
        if (!/^ev\.di_bao_/.test(id) || known.has(id) || !d || !d.vars || !d.vars.bao) continue;
        const tg = d.tags || {}, gate = Array.isArray(tg.canh_gioi) ? tg.canh_gioi : null, hc = d.limits && d.limits.hoi_chieu_nam;
        const h = sc.history.get(id), nd = nodeByEnc.get(id);
        let stt = 'ok', left = null, nodeLeft = null;
        if (h && hc && nam != null && nam < h.namCuoi + hc) { stt = 'cd'; left = h.namCuoi + hc - nam; }
        else if (gate && nv.canhGioi < gate[0]) stt = 'lock';
        if (nd && stt !== 'cd') { stt = 'map'; if (typeof nd.node.hetHanNam === 'number' && nam != null) nodeLeft = nd.node.hetHanNam - nam; }
        out.push({ id, ten: d.ten || id, noi: (tg.noi || []).map((x) => NLW_NOI[x] || ({ son_thuy: 'Sơn Thủy' })[x] || String(x).replace(/_/g, ' ')).join(', '), gate, hc, loai: d.vars.bao.loai, stt, left, nodeLeft });
      }
    } catch (e) { console.error('[dibao] random', e); }
    const ORD = { map: 0, ok: 1, cd: 2, lock: 3 };
    return out.sort((a, b) => ORD[a.stt] - ORD[b.stt]);
  }

  // ═════════════ KINH MẠCH 6.5: Lĩnh Ngộ · áp dụng bằng hàm của game · ô mở được ═════════════
  // Lĩnh Ngộ (đọc từ code game): món LẦN ĐẦU đặt lên kinh mạch bắt đầu ở độ thông 0 và nhân sức ×(0,5 + 0,5 × độ thông), đầy dần theo số năm
  // (phẩm càng cao càng lâu, ngộ tính cao thì nhanh hơn); đủ thông và đeo ≥ 500 năm thì Viên Mãn ×1,1. Hệ số này nằm sẵn trong hàm tính của game,
  // nên Tool chỉ cần nạp đúng độ thông (mastery) vào nhân vật thử là mọi phép tính khớp game.
  const isKmItem = (it) => !!it && (it.loai === 'cong_phap' || it.loai === 'phap_khi') && !!(it.hinh && it.hinh.length);

  const kmAutoRunning = () => !!(AU.km && AU.km.running); // 7.17.4-thu.45: Auto Build có state riêng (AU.km), không chiếm AU.run

  // Tự kiểm ở Console: __vkxKmTran() in đội đặc tính, số quái mỗi đặc tính, thời gian một trận bằng bộ đang gắn. Chỉ đọc.
  /* (Trợ Lý Gọn: đã bỏ) */

  /* (Trợ Lý Gọn: đã bỏ) */

  /* (Trợ Lý Gọn: đã bỏ) */

  const linhCanHe = (nv) => ((nv.linhCan && nv.linhCan.he) || []).filter((h) => h && h !== 'vo_sac'); // hệ linh căn (bỏ vô sắc)


  // ═════ BẢN 7.2.0: GIẢ ĐỊNH FULL TẨY TỦY THEO LINH CĂN + ĐỒ MẠNH NHẤT CỦA HỆ LIÊN QUAN ═════
  /* Ý tưởng (từ góp ý người chơi): lấy linh căn kiếp này, xét các hệ liên quan (hệ linh căn, hệ sinh ra nó, hệ sinh nó và Vô sắc),
     với mỗi hệ giả định đã có món mạnh nhất của hệ đó trong cả game, rồi cho phép đổi màu MỌI ô sang hệ linh căn (giả định đủ lượt đổi màu)
     và để Tool xếp lại tối ưu. So với mốc đang có để biết nên săn món nào ở cuối game.
     Điểm/trận mẫu là của Tool (cùng cách tính các phép giả định khác); "mạnh nhất" xếp theo phẩm, cảnh giới, trần pháp lực: là ước lượng của Tool, không phải số liệu game. */




  const bcFn = (n) => { try { const f = TT.core['character/character'][n]; return typeof f === 'function' ? f : null; } catch (e) { return null; } };
  // 8.10.1-thu.2: đạo chướng / ngộ (game 0.3.1a), chỉ đọc. Tool KHÔNG tự gọi chooseEnlightenment.
  const dcFn = (mod, n) => { try { const f = TT.core[mod][n]; return typeof f === 'function' ? f : null; } catch (e) { return null; } };
  function dcCho(nv) { const f = dcFn('progress/obstacle', 'pendingEnlightenment'); if (!f || !nv || !nv.pendingEnlightenment) return null; try { return f(nv, C()) || null; } catch (e) { return null; } }
  function dcChoText(nv) { const p = dcCho(nv); return p ? (p.obstacle && p.obstacle.ten ? p.obstacle.ten : 'đạo chướng') + ': ' + (p.options || []).map((o, i) => (i + 1) + '. ' + o.ten).join(' · ') : ''; }
  function bcAt(nv) { const f = bcFn('atBottleneck'); if (!f) return null; try { return !!f(nv); } catch (e) { return null; } }





  // ── Tab Chợ quanh đây: quét hàng các tiệm ở những nơi đi tới được, đo món nào lợi nhất với linh thạch hiện có
  const LOAI_TEN = { cong_phap: 'Công pháp', phap_khi: 'Pháp khí', dan_duoc: 'Đan dược', dung_cu: 'Dụng cụ', linh_duoc: 'Linh dược', yeu_tai: 'Yêu tài', nguyen_lieu: 'Nguyên liệu', phu_luc: 'Phù', phuong_tien: 'Đi lại' };
  // 8.0.1-thu.13: tên loại vật phẩm dùng chung (Dọn kho, Bán ở đâu, Vật Phẩm...). Thiếu trong bảng thì đổi mã thành chữ (bỏ gạch dưới, viết hoa chữ đầu), không hiện mã thô.
  const LOAI_TEN_THEM = { tru_vat: 'Trữ vật', dac_san: 'Hàng buôn', lenh_bai: 'Lệnh bài', khac: 'Khác', di_hoa: 'Dị hỏa', don_phuong: 'Đơn phương', tran_van: 'Trận văn', trung_thu: 'Trứng thú', tran_ban: 'Trận bàn' };
  function loaiTen(l) {
    if (!l) return 'Khác';
    return LOAI_TEN[l] || LOAI_TEN_THEM[l] || String(l).replace(/_/g, ' ').replace(/(^|\s)\S/g, (m) => m.toUpperCase());
  }

  // ═════════════════════════ BẢN 2.0: các tính năng mới ═════════════════════════
  const has = (...ks) => ks.every((k) => typeof S.core[k] === 'function');
  // 7.10.0: facilitiesAt của game trả TÊN HIỂN THỊ ("Tiệm tạp hóa"), không phải mã sự kiện nên mọi chỗ dò tiệm theo mã đều trượt hết (Auto Buôn Bán báo "không có chuyến nào").
  // Mã tiện ích lấy qua placeActivities, đúng danh sách giao diện game dùng (bỏ tiện ích đang bị khóa); thiếu hàm thì đổi tên thành mã theo tên sự kiện.
  function facIds(c, slot) {
    const K = S.core, Cc = C();
    if (typeof K.placeActivities === 'function') return (K.placeActivities(c, slot) || []).filter((a) => a && a.loai === 'tien_ich' && !a.lockedReason).map((a) => a.id);
    const names = K.facilitiesAt(c, slot) || [];
    if (names.length && Cc.encounters.has(names[0])) return names; // bản game cũ: facilitiesAt trả mã
    const out = []; for (const d of Cc.encounters.values()) if (d.tien_ich && d.dia_diem && d.ten && names.includes(d.ten)) out.push(d.id);
    return out;
  }
  const placeName = (c, slot) => { try { return c.world.info(slot).ten || slot; } catch { return slot; } };
  const danger = (c, slot) => { try { return S.core.mucHiem(S.core.doChenh(c, c.run, slot)); } catch { return null; } };
  const dangerTag = (d) => !d ? '' : `<span class="${d.id === 'hiem' || d.id === 'tu_dia' ? 'vk-bad' : d.id === 'ngang_suc' ? '' : 'vk-ok'}">${esc(d.ten)}</span>`;
  const yrs = (y) => (y < 0.05 ? 'ngay đây' : num(y) + ' năm');
  const cleanTxt = (x) => String(x ?? '').replace(/[-]/g, '').replace(/\{[^}]*\}/g, '…').replace(/\s+/g, ' ').trim();
  function withPlace(c, slot) { const c2 = { ...c, run: { ...c.run, viTri: slot, active: undefined }, enc: undefined }; return c2; }
  function nearSlots(c, maxY) {
    const W = c.world, cur = c.run.viTri; let land; try { land = W.tho(cur); } catch {}
    const out = [];
    for (const s of W.slots) {
      if (s.an) continue;
      try { if (land !== undefined && W.tho(s.id) !== land) continue; } catch { continue; }
      let y; try { y = S.core.travelYears(c, s.id); } catch { continue; }
      if (!(y <= maxY)) continue;
      try { if (S.core.slotDaMo && !S.core.slotDaMo(c, s.id)) continue; } catch {}
      out.push({ slot: s.id, y });
    }
    return out.sort((a, b) => a.y - b.y);
  }
  // Mô phỏng nhanh 1 quái ở cảnh giới của nó, trả về chuỗi kết quả
  function simFoe(P, def, tcs) {
    tcs = tcs || (String(def.id || '').startsWith('npc.') && def.tieu_canh_gioi !== undefined ? [def.tieu_canh_gioi] : [0, 2]);
    const res = tcs.map((tc) => { try { const E = S.core.taoBenDich({ ...def, tieu_canh_gioi: tc }, C(), def.muc ? { muc: def.muc } : {}); return fight(P, E).thang; } catch { return null; } });
    if (res.every((r) => r === true)) return { ok: 2, txt: '<span class="vk-ok">Thắng chắc</span>' };
    if (res.some((r) => r === true)) return { ok: 1, txt: '<span>Có thể thắng</span>' };
    if (res.every((r) => r === null)) return { ok: -1, txt: '<span class="vk-mu">?</span>' };
    return { ok: 0, txt: '<span class="vk-bad">Thua</span>' };
  }
  function foesOf(c, vars) {
    const out = [];
    for (const v of Object.values(vars || {})) {
      if (typeof v !== 'string') continue;
      let def; try { def = S.core.timDich(c, v); } catch {}
      if (!def && C().enemies.has(v)) def = C().enemies.get(v);
      if (def && def.ten) out.push(def);
    }
    return out;
  }









  // ── Bản đồ: cơ duyên + đường đi an toàn
  function routeSafe(c, target) {
    const W = c.world, start = c.run.viTri, PO = S.core.AMBUSH_MIN_DISTANCE || 30;
    let land; try { land = W.tho(start); } catch {}
    const nodes = W.slots.filter((s) => !s.an && (() => { try { return W.tho(s.id) === land; } catch { return false; } })());
    const idx = new Map(nodes.map((s, i) => [s.id, i]));
    if (!idx.has(target) || !idx.has(start)) return null;
    const pen = nodes.map((s) => { const d = danger(c, s.id); return d && d.id === 'tu_dia' ? 40 : d && d.id === 'hiem' ? 12 : 0; });
    const N = nodes.length, dist = new Float64Array(N).fill(Infinity), prev = new Int32Array(N).fill(-1), done = new Uint8Array(N);
    const si = idx.get(start), ti = idx.get(target); dist[si] = 0;
    const lim = PO * 0.97;
    for (;;) {
      let u = -1, b = Infinity; for (let i = 0; i < N; i++) if (!done[i] && dist[i] < b) { b = dist[i]; u = i; }
      if (u < 0 || u === ti) break; done[u] = 1;
      const a = nodes[u];
      for (let v = 0; v < N; v++) {
        if (done[v]) continue;
        const d = Math.hypot(a.x - nodes[v].x, a.y - nodes[v].y); if (d > lim) continue;
        const w = d + 2 + (v === ti ? 0 : pen[v]);
        if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
      }
    }
    if (!isFinite(dist[ti])) return null;
    const path = []; for (let v = ti; v >= 0; v = prev[v]) path.push(nodes[v]); path.reverse();
    let len = 0; for (let i = 1; i < path.length; i++) len += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y);
    return { path, len };
  }

  // ═════════════════════════ TRA CỨU: ĐỊA DANH · ĐI ĐẾN · DỊCH CHUYỂN ĐẾN ═════════════════════════
  // Đọc danh mục địa danh thẳng từ bản đồ game đang chạy (world.slots · world.diaDanh · world.info) nên game thêm hoặc đổi nơi là tự khớp.
  // Hai nút đều điều khiển game bằng hàm công khai của chính game, không tự đổi vị trí:
  //   • Đi Đến = game.travelTo (đi bộ thật, tốn năm đường, có thể gặp biến cố giữa đường).
  //   • Dịch Chuyển Đến = truyền tống của game: Trận Truyền Tống (thành, kinh đô, đại tông môn, động phủ có trận) hoặc Truyền Tống Phù trong túi.
  //     Tool mở bảng truyền tống rồi gọi game.resume(nơi đến), game tự thu linh thạch, tự kiểm tra tầm, vượt biển, nơi khóa…
  const DD_LOAI = { thon: 'Thôn', tran: 'Trấn', thanh: 'Thành', kinh_do: 'Kinh Đô', tong_mon: 'Tông Môn', bi_canh: 'Bí Cảnh', di_tich: 'Di Tích', sao_huyet: 'Sào Huyệt Yêu Thú', lanh_dia_yeu: 'Lãnh Địa Yêu Thú', nui: 'Núi', dinh: 'Đỉnh', coc: 'Cốc', rung: 'Rừng', dam: 'Đầm', thac: 'Thác', ho: 'Hồ', song: 'Sông', linh_mach: 'Linh Mạch', khoang_mach: 'Khoáng Mạch', quan_ai: 'Quan Ải', phuong_thi: 'Phường Thị', an_si: 'Ẩn Cư', vo_nhai_uyen: 'Vô Nhai Uyên', gia_toc: 'Gia Tộc', khu_ta: 'Khu Tà Tu' };
  const ddLoai = (l) => DD_LOAI[l] || tcWord(String(l || 'khác').replace(/_/g, ' '));
  S.dd = S.dd || { q: '', loai: '', qg: '', cl: '', phai: '', he: '', kham: false, may: false, sort: 'gan', n: 30, focus: null };
  S.dd.phai ??= ''; S.dd.he ??= '';
  let ddCache = null;

  const DD_DAO = { chinh: 'Chính Đạo', trung_lap: 'Trung Lập', ma: 'Ma Đạo', ta: 'Tà Đạo' };

  // Dựng danh mục một lần cho mỗi bản đồ (cache theo đối tượng world).
  function ddBuild(c) {
    const W = c.world;
    if (ddCache && ddCache.W === W) return ddCache;
    const list = [];
    for (const s of W.slots) {
      if (!s || !s.dia_danh || s.an) continue;
      let dd = null; try { dd = W.diaDanh(s.dia_danh); } catch (e) { dd = null; }
      if (!dd || !dd.ten) continue;
      let qg = '', tho = 0;
      try { const i = W.info(s.id); if (i && i.quocGia) qg = W.tenQuocGia(i.quocGia) || ''; } catch (e) { /* bỏ qua */ }
      try { tho = W.tho(s.id); } catch (e) { tho = 0; }
      list.push({ id: s.id, phai: dd.phai || '', he: dd.he || null, dao: dd.chinh_ma || '', ht: !!dd.ho_thanh, name: dd.ten, han: dd.ten_han || '', loai: dd.loai || '', tang: dd.tang || '', qg: String(qg || ''), tho, cap: s.cap_nen !== undefined ? s.cap_nen : dd.cap_nen, key: fold(dd.ten + ' ' + (dd.ten_han || '')), d: 0 });
    }
    const loais = [...new Set(list.map((x) => x.loai))].map((l) => [l, ddLoai(l)]).sort((a, b) => a[1].localeCompare(b[1], 'vi'));
    const qgs = [...new Set(list.map((x) => x.qg).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi')).map((q) => [q, q]);
    return (ddCache = { W, list, loais, qgs, byId: new Map(list.map((x) => [x.id, x])) });
  }

  // 7.17.4-thu.18: gia tộc / thế gia / hào tộc không có ô riêng trên bản đồ, game đặt chúng trong thành trấn (core world/dac_trung.giaTocTai).
  // Mỗi nhà thành một mục: id = ô thành chứa (để Đi Đến, Ghim, khám phá dùng như mọi nơi khác), gid = mã nhà (dùng hỏi factionBrief).
  const DD_NHA = 'nha_toc';
  DD_LOAI[DD_NHA] = 'Gia Tộc, Thế Gia, Hào Tộc';


  // Đi bộ tới nơi đã chọn bằng game.travelTo.
  function ddDoTravel(slot) {
    const g = G(), run = g.state.run;
    if (!run) return { ok: false, msg: 'Chưa có kiếp nào đang chơi.' };
    if (run.ketThuc) return { ok: false, msg: 'Kiếp này đã kết thúc.' };
    if (run.active || run.tran || run.bienCo) return { ok: false, msg: 'Đang có việc dở hoặc biến cố trong game. Xử lý xong rồi hãy đi.' };
    if (run.viTri === slot) return { ok: false, msg: 'Bạn đang đứng ở đây rồi.' };
    const r = auCall(() => g.travelTo(slot));
    if (!r.ok) return { ok: false, msg: r.err };
    const r2 = G().state.run;
    if (r2.viTri !== slot) return { ok: false, msg: 'Giữa đường có việc xảy ra (biến cố hoặc gặp người). Xem trong game.' };
    return { ok: true, msg: 'Đã tới nơi bằng đường bộ.' };
  }


  // Nguồn/nơi truyền tống được hỏi lại từ game mỗi lần bấm; không tự sửa vị trí hay bỏ qua điều kiện của game.
  // Nút đi tới nhanh: luôn dùng game.travelTo (tự đi theo lộ trình của game), không dùng truyền tống.
  function ddQuickTravelButton(slot, currentSlot, label, noi) {   // noi (Trợ Lý Gọn 1.2): địa danh đưa vào title khi nhãn nút rút gọn
    if (!slot) return '';
    const same = slot === currentSlot;
    const hint = (noi ? noi + ' · ' : '') + (same ? 'Bạn đang ở địa điểm này' : 'Đi tới bằng đường đi của game; thời gian, phương tiện và biến cố do game xử lý.');
    const pin = same ? '' : ` <button type="button" class="vk-guide-btn" data-vk-pin="${esc(slot)}" title="Ghim nơi này và đường đi lên bản đồ game">${noi ? '📌' : '📌 Ghim'}</button>`;
    return `<button type="button" class="vk-quick-tele" data-vk-quick-go="${esc(slot)}" title="${esc(hint)}"${same ? ' disabled' : ''}>↗ ${esc(label || 'Đi tới')}</button>${pin}`;
  }
  // Ghim lên bản đồ game (module Ghim ở cuối file, qua UI.pin). tuyen = chuỗi chặng của bdShowGuide (routeSafe), không có thì đường thẳng.
  function pinTuyen(c, slot) {
    try { const r = routeSafe(c, slot); if (r && r.path && r.path.length >= 2) return r.path.map((s) => s.id); } catch (e) { /* đường thẳng */ }
    return [c.run.viTri, slot];
  }
  function pinMot(slot, nguon, nhan) {
    if (!UI.pin) return;
    let c; try { c = ctx(); } catch (e) { UI.notify('Chưa có kiếp nào đang chơi.'); return; }
    UI.pin.dat(nguon, S.tab, [{ slot, ten: placeName(c, slot), nhan: nhan || '' }], pinTuyen(c, slot));
    UI.notify('📌 Đã ghim ' + placeName(c, slot) + ' lên bản đồ game.');
  }
  function ddResolvePlaceSlot(placeNameValue, activeNodeSlot) {
    if (activeNodeSlot) return activeNodeSlot;
    if (!placeNameValue) return null;
    try {
      const W = ctxLite().world, key = fold(placeNameValue);
      let best = null, bestScore = Infinity;
      for (const sl of W.slots || []) {
        if (!sl || !sl.dia_danh) continue;
        let d = null; try { d = W.diaDanh(sl.dia_danh); } catch (e) {}
        if (!d || !d.ten) continue;
        const n = fold(d.ten);
        if (n === key) return sl.id;
        // The companion's human label can omit prefixes such as "Cửa"; accept a unique containing match.
        if (n.includes(key) || key.includes(n)) {
          const score = Math.abs(n.length - key.length);
          if (score < bestScore) { best = sl.id; bestScore = score; }
        }
      }
      return best;
    } catch (e) { return null; }
  }
  function ddResolveEventSlot(eventId, placeNameValue, run) {
    const W = ctxLite().world;
    // Active node on the current map is the most accurate destination for this occurrence.
    for (const [slot, nd] of Object.entries((run && run.nodes) || {})) {
      if (nd && nd.encounter === eventId && !(typeof nd.hetHanNam === 'number' && typeof run.nam === 'number' && nd.hetHanNam <= run.nam)) return slot;
    }
    // Official event content uses requires.dia_danh IDs (not necessarily the display name in the companion table).
    try {
      const def = C().encounters.get(eventId);
      const req = def && def.requires && def.requires.dia_danh;
      for (const id of [].concat(req || []).filter((x) => typeof x === 'string')) {
        try { if (W.hasSlot && W.hasSlot(id)) return id; } catch (e) {}
        const slot = (W.slots || []).find((x) => x && (x.id === id || x.dia_danh === id));
        if (slot) return slot.id;
        try {
          const d = W.diaDanh(id);
          if (d && d.id) {
            const hit = (W.slots || []).find((x) => x && x.dia_danh === d.id);
            if (hit) return hit.id;
          }
        } catch (e) {}
      }
    } catch (e) {}
    // Last fallback only; event requirements above remain authoritative.
    return ddResolvePlaceSlot(placeNameValue, null);
  }
  function ddBindQuickTravel(root) {
    if (!root) return;
    root.querySelectorAll('[data-vk-pin]').forEach((btn) => {
      if (btn.dataset.vkBound === '1') return;
      btn.dataset.vkBound = '1';
      btn.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); pinMot(btn.dataset.vkPin, TNAME[S.tab] || 'Bản đồ'); });
    });
    root.querySelectorAll('[data-vk-quick-go]').forEach((btn) => {
      if (btn.dataset.vkBound === '1') return;
      btn.dataset.vkBound = '1';
      btn.addEventListener('click', (ev) => {
        ev.preventDefault(); ev.stopPropagation();
        const slot = btn.dataset.vkQuickGo, g = G();
        if (!slot || !g.state.run) { UI.notify('Không xác định được địa điểm cần đi tới.'); return; }
        const c = ctxLite(), run = g.state.run;
        let name = slot, years = null;
        try { name = c.world.info(slot).ten || placeName(c, slot) || slot; } catch (e) { try { name = placeName(c, slot) || slot; } catch (_) {} }
        try { const y = S.core.travelYears(c, slot); if (Number.isFinite(y)) years = y; } catch (e) {}
        if (run.viTri === slot) { UI.notify('Bạn đang ở ' + name + ' rồi.'); return; }
        const r = ddDoTravel(slot);
        UI.notify((r.ok ? '✅ ' : '❌ ') + r.msg);
        render();
      });
    });
  }


  // ═════════════════════════ KHO DỮ LIỆU SỐNG (API game) ═════════════════════════
  // Mục đích: không cần tải file source của game mỗi lần game cập nhật.
  //  1) Quét sống tuTien.core (module/hàm/hằng), game.env.content (các bộ dữ liệu), game (hàm, state) → "bản chụp".
  //  2) Lưu bản chụp làm MỐC (localStorage). Game đổi bản → so sánh mốc với hiện tại, chỉ ra thay đổi chạm vào Tool.
  //  3) Hàm lõi biến mất/đổi tên/đổi module → tự dò lại theo tên hoặc theo "dấu vân tay" thân hàm của mốc.
  //  4) Bảng nhúng sẵn (Ngự Linh, Dị Bảo) → đối chiếu với dữ liệu sống, tự ẩn mục game đã xóa, báo mục mới.
  //  5) Xuất gói dữ liệu (báo cáo nhanh / gói đầy đủ) để gửi Claude thay cho việc tải source.
  const DS_KEY = 'vkx_ds_base_v1';
  const dsHash = (s) => { let h = 0x811c9dc5; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); };
  const dsFnSrc = (f) => { try { return Function.prototype.toString.call(f); } catch (e) { return ''; } };

  function dsLoadBase() { try { const s = localStorage.getItem(DS_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  // Tìm lại một hàm lõi không còn ở chỗ cũ: ưu tiên cùng thân hàm với mốc (đổi tên/module), sau đó cùng tên ở module khác.
  function dsRelocate(R, mod, name, base) {
    const want = base && base.core && base.core[mod] && base.core[mod][name], wantFn = want && want[0] === 'fn' ? want : null;
    let byName = null;
    for (const m of Object.keys(R)) {
      let o; try { o = R[m]; } catch (e) { continue; }
      if (!o || (typeof o !== 'object' && typeof o !== 'function')) continue;
      if (m !== mod && !byName) { let f; try { f = o[name]; } catch (e) { f = undefined; } if (typeof f === 'function') byName = { fn: f, where: m + '.' + name, how: 'cùng tên, đổi module' }; }
      if (wantFn) {
        let ks; try { ks = Object.keys(o); } catch (e) { continue; }
        for (const k of ks) { let g; try { g = o[k]; } catch (e) { continue; } if (typeof g === 'function' && g.length === wantFn[1] && dsHash(dsFnSrc(g)) === wantFn[2]) return { fn: g, where: m + '.' + k, how: 'cùng thân hàm với mốc, đổi tên/module' }; }
      }
    }
    return byName;
  }









  // tìm quái theo tên, không phân biệt dấu
  const fold = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  // Gợi ý tên cho ô <input list>: chỉ nhét ≤ 30 mục khớp chữ đang gõ (không dấu), debounce 150 ms. Datalist lớn làm iOS đơ.
  function dlGoiY(root, sel, dl, layTen) {
    if (!root || !dl) return;
    // 8.4.2-thu.3: root sống mãi (body) thì mỗi lần dựng tab chỉ cập nhật bản ghi (dl, layTen mới, xóa cache), listener gắn MỘT lần cho mỗi root
    const reg = root.__vkxGoiY || (root.__vkxGoiY = new Map());
    let rec = reg.get(sel);
    if (rec) { rec.dl = dl; rec.layTen = layTen; rec.ds = null; return; }
    rec = { dl, layTen, ds: null, tm: 0 }; reg.set(sel, rec);
    const nap = () => { if (!rec.ds) { const a = rec.layTen() || []; rec.ds = a.map((t) => [t, fold(t)]); } return rec.ds; };
    const loc = (el) => {
      const q = fold(el.value).trim(); if (!q) { rec.dl.innerHTML = ''; return; }
      const out = [], ds2 = nap();
      for (const [t, f] of ds2) { if (f.startsWith(q)) { out.push(t); if (out.length >= 30) break; } }
      if (out.length < 30) for (const [t, f] of ds2) { if (!f.startsWith(q) && f.includes(q)) { out.push(t); if (out.length >= 30) break; } }
      rec.dl.innerHTML = out.map((t) => '<option value="' + esc(t) + '">').join('');
    };
    if (!root.__vkxGoiYL) {
      root.__vkxGoiYL = 1;
      root.addEventListener('input', (ev) => {
        const el = ev.target; if (!el.matches) return;
        for (const [sl, r] of root.__vkxGoiY) {
          if (!el.matches(sl)) continue;
          clearTimeout(r.tm); r.tm = setTimeout(() => { try { r.loc(el); } catch (e) { console.warn('[vkx goiy]', e); } }, 150);
        }
      });
    }
    rec.loc = loc;
  }


  // ═════════════════════════ BẢN 2.3: Đồ nên săn + Đồ trong game ═════════════════════════
  const NOT_SHOP = { chi_luyen: 'chỉ luyện chế', chi_khai_bao: 'chỉ có trong bí cảnh / rương', di_bao: 'dị bảo', nghich_thien: 'nghịch thiên', tong_mon: 'đổi ở tông môn', khong_nguon: 'không rõ nguồn', noi_bo: 'nội bộ tông' };
  const shopable = (it) => it.gia > 0 && !it.theo_kiep && it.loai !== 'lenh_bai' && !(it.tag || []).some((t) => NOT_SHOP[t]);


  const NLW_NOI = { hoang_da: 'Hoang Dã', thon: 'Thôn', tran: 'Trấn', thanh: 'Thành', kinh_do: 'Kinh Đô', thanh_tri: 'Thành Trì', tong_mon: 'Tông Môn', di_tich: 'Di Tích', bi_canh: 'Bí Cảnh' };
  const tcWord = (s) => String(s || '').replace(/(^|[\s(\-\/])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
  S.nl = S.nl || { sch: 'all', qs: '', qv: '', qc: '', grp: 'all', own: false, realm: false };







  const qtNoi = (slot) => { try { return G().env.world.info(slot).ten || slot; } catch (e) { return slot; } };
  // 8.6.2-thu.3: chấm đỏ có số trên nút nổi ☯ khi sự kiện ★ hiện lúc cửa sổ đang đóng; mở cửa sổ thì xóa.
  /* (Trợ Lý Gọn: đã bỏ) */
  // Đăng ký một lần lúc nạp (không đăng ký lại khi vẽ tab). Listener bọc try vì game tạm tắt mod nếu listener ném lỗi.
  /* (Trợ Lý Gọn: đã bỏ) */



  // ═════════════════════════ BẢN 2.5: Hướng build theo lưu phái (2.6: nối vào Kinh mạch) ═════════════════════════
  // Trợ Lý Gọn 1.4: thêm các phái game 0.3.6 (Nho, Huyết, Thích khách, Nhạc, Đan, Khí, Phù, Trận) theo nhãn món (content.schools[].loc.tag).
  const SCHOOLS = ['kiem', 'phat', 'the', 'ngu_thu', 'khoi_loi', 'ma', 'thi', 'doc', 'hop_hoan', 'quy', 'nho', 'huyet', 'am_sat', 'am', 'dan', 'khi', 'phu', 'tran'];
  const NL2S = { thu: 'ngu_thu', khoi_loi: 'khoi_loi', trung: 'doc', thi: 'thi', hon: 'quy' };
  const schoolsOf = (it) => { const t = (it.tag || []).filter((x) => SCHOOLS.includes(x)); const nl = it.ngu_linh && NL2S[it.ngu_linh.loai]; if (nl && !t.includes(nl)) t.push(nl); if ((it.tag || []).includes('nghich') && !t.includes('ma')) t.push('ma'); return t; };
  // Phẩm → cảnh giới mà món còn đủ sức (code game: uy bị kẹp khi vượt quá cảnh giới (bậc phẩm)+1; hiệu ứng giảm nửa khi vượt 2, mất khi vượt 3)
  const TIER_CG = [0, 0, 1, 2, 3, 4, 5, 99];
  const PHAM_TEN = ['Phàm', 'Hoàng', 'Huyền', 'Địa', 'Thiên', 'Tiên', 'Thần', 'Nghịch Thiên'];


  const BUILDS = [
    { k: 'kiem', ten: 'Kiếm Tu', nhom: 'Chính đạo', he: ['kim'], core: [
      'Đồ có nhãn kiếm: chiêu × (1 + kiếm uy lực). Thể chất hợp: {tc:the_chat.kiem_cot} — chuỗi kinh lộ dài hơn người thường, nên pháp khí kiếm cuối chuỗi được cộng nhiều hơn.',
      'Kiếm phần lớn hệ Kim; đặt kiếm lên huyệt, nối chuỗi tâm pháp Kim từ đan điền tới kiếm (mỗi công pháp cùng họ hệ +10%).',
      'Tông kiếm: mảnh kiếm trong sơn môn rẻ hơn.',
      'Dị hỏa trang bị cùng hệ với chiêu (vd Kim) cho chiêu +6% → +20% theo phẩm dị hỏa.'] },
    { k: 'the', ten: 'Thể Tu', nhom: 'Chính đạo', he: ['tho', 'kim'], core: [
      'Bắt buộc: một <b>tâm pháp luyện thể</b> (nhãn thể) đang thông. Có rồi thì quyền cước và chiêu công của đồ thể tu đánh bằng sức thân: sức = sức pháp × 1,15 × √((1 + 1%×căn cốt) × (1 + khí huyết thân)). Chưa có thì đồ thể tu chỉ như món thường.',
      'Gom căn cốt và đồ tăng khí huyết; càng về sau tăng càng chậm (căn bậc hai).',
      'Thể chất hợp: {tc:the_chat.thiet_cot}; {tc:the_chat.huyen_vu}; {tc:the_chat.hoang_co}.',
      'Coi chừng địch có Thạch Bì (đòn thường, thể tu bị giảm) và Phản Chấn (phản lại sát thương thể tu): gặp chúng nên dùng pháp thuật.'] },
    { k: 'phat', ten: 'Phật Tu', nhom: 'Chính đạo', he: ['kim'], core: [
      'Đồ Phật nhiều kháng tâm ma, chiêu thủ và khống chế: lối chậm mà chắc, đột phá ít hụt.',
      'Tông Phật: tâm ma tăng chỉ còn một nửa (perk chùa −25% nữa). Nhưng giết tu sĩ người là phạm sát giới, bị trừ cống hiến.',
      'Chính đạo: mỗi điểm tâm ma −1% đột phá; hóa giải bằng đan tĩnh tâm, tĩnh tâm ở chùa, sư phụ áp chế.',
      (() => { let ny = 3, cap = 5; try { const P = TT.core['balance/path']; if (P && P.PENANCE_YEARS > 0) ny = P.PENANCE_YEARS; if (P && P.DEED_KARMA_YEAR_CAP > 0) cap = P.DEED_KARMA_YEAR_CAP; } catch (e) { /* dùng số cố định */ } return 'Riêng nghiệp (tâm ma do việc ác tự chọn) thì đan, chùa, sư phụ không gỡ được: gỡ bằng sám hối, thắng/trảm tâm ma, khổ tu sám hối ' + ny + ' năm hoặc làm việc thiện (mỗi năm tối đa ' + cap + ').'; })()] },
    { k: 'ma', ten: 'Ma Tu', nhom: 'Tà đạo', he: ['hoa'], core: [
      'Mảnh tà chiếm ≥ 1/3 số ô đang thông thì lưới ngả tà; giữ đủ số năm (5/5/10/20/40/60 năm theo cảnh giới) thì đạo cơ đổi sang tà.',
      '<b>Ma niệm</b>: chiêu tà ×(1 + 3% mỗi 10 ma niệm), tu nhanh hơn, đột phá không bị trừ. Trần = 30 + 10×cảnh giới + bản tâm; vượt trần mỗi điểm +2% mất kiểm soát trong trận (tối đa 50%), đột phá dễ tẩu hỏa.',
      'Ma công hút máu 10% + 1% mỗi 10 ma niệm; khi ma niệm ≥ 80% trần và chiêu có \"ma hóa\" thì hút gấp đôi.',
      'Mang mảnh tà là có ma khí: vào đất chính đạo dễ bị nhận ra (tới 80% mỗi lần), thành lớn, sơn môn, chùa soi kỹ nhất. Liễm Tức giảm nguy cơ.',
      'Thể chất: {tcn:the_chat.huyen_vu} (phản phệ {pp:the_chat.huyen_vu}) và {tcn:the_chat.hoang_co} (phản phệ {pp:the_chat.hoang_co}) hợp tà công; {tcn:the_chat.liet_duong} (phản phệ {pp:the_chat.liet_duong}) thì tránh.'] },
    { k: 'doc', ten: 'Độc Cổ Tu', nhom: 'Tà đạo', he: ['moc', 'thuy'], core: [
      'Chiêu độc mạnh theo ma niệm: tỉ lệ độc ×(1 + 1% mỗi 10 ma niệm); khi ma hóa độc kéo dài thêm 2 lượt.',
      'Nuôi <b>cổ trùng</b> (nghi thức Luyện cổ: độc nang, cổ huyết tinh…): cần công pháp triệu trùng trên kinh mạch mới mở ô ngự linh.',
      'Thể chất hợp: {tc:the_chat.van_doc} — độc của bạn gây thêm sức, giữ thêm bản độc cùng phát tác và hồi lại một phần độc phát tác; đổi lại thuốc thang vào người kém hiệu quả.',
      'Luật tà đạo, ma niệm, ma khí giống Ma Tu.'] },
    { k: 'hop_hoan', ten: 'Hợp Hoan Tu', nhom: 'Tà đạo', he: ['moc', 'thuy'], core: [
      'Chiêu khống chế tỉ lệ +1% mỗi 10 ma niệm; ma hóa khống thêm 1 lượt.',
      'Song tu kiểu hợp hoan: phải là tà tu và có công pháp hợp hoan đang vận hành.',
      'Luật tà đạo, ma niệm, ma khí giống Ma Tu.'] },
    { k: 'thi', ten: 'Luyện Thi Tu', nhom: 'Tà đạo', he: ['tho', 'kim'], core: [
      '<b>Thi khôi</b> từ nghi thức Luyện thi (thi du, bạch cốt phấn, thi hạch…): chỉ lớn khi chủ luyện, không ham đồ khi bị ném dụ. Cần công pháp triệu thi để mở ô (tối đa 3 ô ngự linh).',
      'Ma hóa: thi khí bồi thân, cộng khí huyết cho thi khôi.',
      'Thể chất hợp: {tc:the_chat.am_hon} — giữ thêm 1 thi khôi/quỷ hồn. Tông ma/thi: thắng trận được thêm cống hiến.'] },
    { k: 'quy', ten: 'Quỷ Tu', nhom: 'Tà đạo', he: ['hoa', 'thuy'], core: [
      '<b>Quỷ hồn</b> từ nghi thức Luyện hồn (oán hồn ty, âm phù chỉ…). Tâm pháp quỷ (Dưỡng Hồn, Dưỡng Quỷ, Bách Quỷ…) mở 1–2 ô hồn.',
      'Ma hóa: chiêu quỷ gắn ấn hồn lên địch.',
      'Thể chất hợp: {tc:the_chat.am_hon} — giữ thêm 1 hồn; {tc:the_chat.cuu_u} — thân mang âm khí hợp lối quỷ. Trận Câu Hồn: địch ngã đứng dậy đánh cho mình 2 lượt (trận tà, +1 tâm ma mỗi lần bày).'] },
    { k: 'ngu_thu', ten: 'Ngự Thú Tu', nhom: 'Ngự linh', he: ['moc', 'tho'], core: [
      'Ai cũng có 1 ô linh thú. Công pháp ngự thú mở thêm ô (tối đa 3); tháo công pháp thì ô đóng, con về túi.',
      'Thú ấp từ trứng (Ấp thú: yêu đan, huyết linh chi…), lớn theo năm và khi cho ăn; tới bình cảnh phải tiến hóa mới lên tiếp.',
      'Trận Khốn: hạ địch bằng đòn nào cũng xét thu phục (cần công pháp triệu hồi đúng loại).',
      'Đồ nhãn Ngự Thú gồm cả tâm pháp lẫn chiêu công, nhưng lực chiến chính vẫn nằm ở linh thú và trứng: kinh mạch lo mở ô và nâng chỉ số.'] },
    { k: 'khoi_loi', ten: 'Khôi Lỗi Tu', nhom: 'Ngự linh', he: ['kim', 'tho'], core: [
      'Cần <b>đồ phổ khôi lỗi</b> + nghi thức Luyện khôi (hàn thiết, linh kim, yêu đan, khôi hạch…). Khôi lỗi chỉ lớn khi chủ luyện, không ăn, không ham đồ.',
      'Công pháp khôi lỗi (Nhiếp Hạch Thuật…) mở ô; khôi lỗi hỏng có thể sửa, thu hồi không tốn lượt.',
      'Hợp với nghề Luyện bảo (thần thức, căn cốt) để tự làm vật liệu.',
      'Đồ nhãn Khôi Lỗi gồm tâm pháp, chiêu công và bảo vật (nhiều nhất hệ Kim, rồi Thổ); lực chiến chính vẫn nằm ở khôi lỗi.'] },
    { k: 'nho', ten: 'Nho Tu', nhom: 'Chính đạo', he: ['moc', 'kim'], core: ['Đồ nhãn Nho: chiêu khống chế, nối chuỗi; hợp Kiếm, Nhạc, Phù tu, khắc Ma / Thi / Quỷ / Hợp Hoan.'] },
    { k: 'am', ten: 'Nhạc Tu', nhom: 'Chính đạo', he: [], core: ['Đồ nhãn Nhạc (đàn, tiêu): khống chế và nối chuỗi; nhiều món vô sắc nên ít phụ thuộc linh căn. Hợp Phật tu, Nho tu.'] },
    { k: 'dan', ten: 'Đan Tu', nhom: 'Chính đạo', he: ['moc', 'hoa'], core: ['Đồ nhãn Đan: lối đánh bền, hợp nghề Luyện đan. Thể chất hợp: {tc:the_chat.bach_thao}. Hợp Ngự thú sư.'] },
    { k: 'khi', ten: 'Khí Tu', nhom: 'Chính đạo', he: ['kim', 'hoa'], core: ['Đồ nhãn Khí (luyện khí, pháp bảo): bạo phát và thủ; hợp nghề Luyện bảo, hợp Kiếm tu.'] },
    { k: 'phu', ten: 'Phù Tu', nhom: 'Chính đạo', he: ['thuy', 'tho', 'hoa'], core: ['Đồ nhãn Phù: phù ném mạnh, hợp nghề Chế phù và Trận tu. Thể chất hợp: {tc:the_chat.spirit_rune}.'] },
    { k: 'tran', ten: 'Trận Tu', nhom: 'Chính đạo', he: ['tho'], core: ['Đồ nhãn Trận: khống chế trước, bày nhiều trận. Thể chất hợp: {tc:the_chat.spirit_rune}. Hợp Kiếm tu, Phù tu.'] },
    { k: 'am_sat', ten: 'Thích Khách', nhom: 'Trung lập', he: ['kim', 'am'], core: ['Đồ nhãn Ám sát: kết liễu, khống chế trước; không gắn chính / tà.'] },
    { k: 'huyet', ten: 'Huyết Tu', nhom: 'Tà đạo', he: ['thuy'], core: ['Đồ nhãn Huyết: tà công, hợp Ma tu, khắc Phật / Nho. Luật tà đạo, ma niệm, ma khí giống Ma Tu.'] },
  ];
  for (const [h, ten] of [['kim', 'Kim Tu'], ['moc', 'Mộc Tu'], ['thuy', 'Thủy Tu'], ['hoa', 'Hỏa Tu'], ['tho', 'Thổ Tu'], ['bang', 'Băng Tu'], ['phong', 'Phong Tu'], ['loi', 'Lôi Tu'], ['am', 'Ám Tu']]) {
    BUILDS.push({ k: 'he_' + h, ten, nhom: 'Theo hệ', he: [h], elem: h, core: [
      `Dồn công pháp, pháp khí hệ ${heTen(h)}; linh căn có ${heTen(h)} thì ô kinh mạch màu ${heTen(h)} nhiều, đặt đúng màu tối đa ×1,3.`,
      `Trang bị <b>dị hỏa</b> hệ ${heTen(h)} (nếu có): mọi chiêu hệ ${heTen(h)} +6% (Huyền) → +20% (Nghịch Thiên).`,
      `Trận bàn Ngũ hành hệ ${heTen(h)}: đòn đúng hệ +20% khi bày.`,
      'Sinh khắc: món kề nhau mà hệ này sinh hệ kia +15%, khắc −15%; chọn hệ phụ là hệ sinh ra hệ chính để nối chuỗi.'] });
  }
  BUILDS.find((x) => x.k === 'he_hoa').core.push('Thể chất hợp: {tc:the_chat.liet_duong} — hợp Hỏa Tu chính đạo; tà công thì tránh (phản phệ {pp:the_chat.liet_duong}).');
  BUILDS.find((x) => x.k === 'he_bang').core.push('Thể chất hợp: {tc:the_chat.cuu_am} — dồn băng công, nhưng phải bước vào Luyện Khí sớm vì thọ phàm nhân ngắn.');
  BUILDS.find((x) => x.k === 'he_am').core.push('Ám là hệ biến dị gốc Thủy (Kim sinh Thủy, Thủy sinh Mộc): món Ám ngồi được ô Thủy và nối chuỗi với Kim, Mộc.');
  BUILDS.find((x) => x.k === 'he_am').core.push('Thể chất hợp: {tc:the_chat.cuu_u} — dồn chiêu Ám; lôi hỏa đánh vào thân này đau gấp bội nên tránh kẻ địch hệ Lôi.');
  /* Bản đầy đủ của danh sách hướng (trước khi lọc theo dữ liệu game). hbScanBuilds dựng lại BUILDS từ đây mỗi lần quét: hướng thiếu đồ bị ẩn (HB_DROP), hướng game thêm mới được nối vào. */
  // ═════ 7.12.4-thu.14: hướng build kết hợp nhiều hệ (tối đa 3). Hướng ảo, không nằm trong BUILDS / BUILDS_FULL. ═════
  const HE9 = ['kim', 'moc', 'thuy', 'hoa', 'tho', 'bang', 'phong', 'loi', 'am'];
  // Các hệ đang chọn cho hướng mix: cfg.mixHe, rỗng thì lấy hệ linh căn của nhân vật (tối đa 3).
  function mixHeOf() {
    let a = ((AU.cfg.km.mixHe) || []).filter((h) => HE9.includes(h));
    if (!a.length) { try { a = (((nvNow().linhCan || {}).he) || []).filter((h) => HE9.includes(h)); } catch (e) { a = []; } }
    return [...new Set(a)].slice(0, 3);
  }
  function mixBuild(hes) {
    hes = (hes && hes.length ? hes : mixHeOf());
    const lc = (() => { try { return ((nvNow().linhCan || {}).he) || []; } catch (e) { return []; } })(), core = [];
    for (let i = 0; i < hes.length; i++) for (let j = i + 1; j < hes.length; j++) {
      const a = hes[i], b = hes[j], t1 = heTacDong(a, b), t2 = heTacDong(b, a);
      if (t1 === 1) core.push(`${heTen(a)} sinh ${heTen(b)}: đặt kề nhau, món kề nhau tương sinh +15%.`);
      if (t2 === 1) core.push(`${heTen(b)} sinh ${heTen(a)}: đặt kề nhau, món kề nhau tương sinh +15%.`);
      if (t1 === -1) core.push(`⚠ ${heTen(a)} khắc ${heTen(b)}: hợp Ma Tu (tương khắc), Tiên Tu thì đừng đặt kề nhau.`);
      if (t2 === -1) core.push(`⚠ ${heTen(b)} khắc ${heTen(a)}: hợp Ma Tu (tương khắc), Tiên Tu thì đừng đặt kề nhau.`);
      if (!t1 && !t2) core.push(`${heTen(a)} và ${heTen(b)} không sinh khắc nhau (cùng gốc hoặc xa nhau): đặt kề nhau không lợi không hại.`);
    }
    const lcIn = hes.filter((h) => lc.includes(h));
    core.push(lcIn.length ? `Hệ trùng linh căn: ${lcIn.map(heTen).join(', ')} (ô kinh mạch màu đúng hệ cho hệ số cao nhất).` : 'Chưa hệ nào trùng linh căn: ô đúng màu sẽ ít, hệ số thấp hơn.');
    const out = (h) => hes.filter((x) => x !== h && heTacDong(h, x) === 1).length - hes.filter((x) => x !== h && heTacDong(x, h) === 1).length, order = hes.slice().sort((x, y) => out(y) - out(x));
    if (hes.length >= 2 && order.some((h) => out(h) !== 0)) core.push(`Gợi ý xếp chuỗi: đặt ${heTen(order[0])} (hệ sinh) gần đan điền, ${heTen(order[order.length - 1])} (hệ được sinh) ở cuối chuỗi.`);
    return { k: 'mix', ten: hes.map(heTen).join(' + ') + ' Tu', nhom: 'Theo hệ', he: hes, elems: hes, mix: true, core };
  }
  // Tìm hướng theo khóa lưu trong cấu hình; 'mix' thì dựng hướng ảo từ cfg.mixHe.
  const kbBuild = (kb) => (kb === 'mix' ? mixBuild(mixHeOf()) : (kb ? BUILDS.find((x) => x.k === kb) : undefined));
  // ═════════════ BẢN 2.6: Hướng build ↔ Kinh mạch · mô tả thể chất đọc thẳng từ kho dữ liệu game ═════════════
  // Ưu tiên dữ liệu game đang chạy (C().theChat); thiếu thì dùng THE_CHAT_DB đóng gói sẵn. Số liệu không gõ cứng trong chữ.
  function tcMap() {
    const out = {};
    try { for (const k of Object.keys(THE_CHAT_DB)) out[k] = THE_CHAT_DB[k]; } catch (e) {}
    try {
      const live = C().theChat;
      if (live) {
        const ents = typeof live.entries === 'function' ? [...live.entries()] : Object.entries(live);
        for (const [k, v] of ents) if (v && typeof v === 'object' && v.ten) out[k] = { ...(out[k] || {}), ...v };
      }
    } catch (e) {}
    return out;
  }
  const tcTen = (k) => { const t = tcMap()[k]; return t ? t.ten : k; };
  const tcPP = (k) => { const t = tcMap()[k]; const v = t && t.dac_tinh && t.dac_tinh.phan_phe; return v == null ? '?' : '×' + num(v, 2); };
  const BUILD_TC = { kiem: ['the_chat.kiem_cot'], the: ['the_chat.thiet_cot', 'the_chat.huyen_vu', 'the_chat.hoang_co'], thi: ['the_chat.am_hon'], quy: ['the_chat.am_hon', 'the_chat.cuu_u'],
    ma: ['the_chat.huyen_vu', 'the_chat.hoang_co'], doc: ['the_chat.van_doc', 'the_chat.huyen_vu', 'the_chat.hoang_co'], he_hoa: ['the_chat.liet_duong'], he_bang: ['the_chat.cuu_am'], he_am: ['the_chat.cuu_u'] };
  const BUILD_TC_TRANH = { ma: ['the_chat.liet_duong'], doc: ['the_chat.liet_duong'], hop_hoan: ['the_chat.liet_duong'], thi: ['the_chat.liet_duong'], quy: ['the_chat.liet_duong'] };
  // Trợ Lý Gọn 1.4: bổ sung thể chất hợp / kỵ từ dữ liệu game đang chạy: theChat[].favored_by { schools, elements } → hướng; phan_phe > 1 → kỵ mọi hướng tà.
  const SCH2B = { bang_phap: 'he_bang', hoa_phap: 'he_hoa', am_phap: 'he_am', loi_phap: 'he_loi', phong_phap: 'he_phong', water_magic: 'he_thuy', moc_phap: 'he_moc', kim_phap: 'he_kim', tho_phap: 'he_tho', ma_huyet: 'huyet' };
  let TC_SYNC = null;
  function tcBuildSync() {
    let c; try { c = C(); } catch (e) { return; }
    if (!c || TC_SYNC === c) return; TC_SYNC = c;
    const them = (o, k, tc) => { (o[k] = o[k] || []); if (!o[k].includes(tc)) o[k].push(tc); };
    try {
      for (const [id, t] of Object.entries(tcMap())) {
        if (!t || !String(id).startsWith('the_chat.')) continue;
        const f = t.favored_by || {};
        for (const s of f.schools || []) them(BUILD_TC, SCH2B[s] || s, id);
        for (const h of f.elements || []) them(BUILD_TC, 'he_' + h, id);
        const pp = t.dac_tinh && +t.dac_tinh.phan_phe;
        if (pp > 1) for (const k of HB_TA) them(BUILD_TC_TRANH, k, id);
      }
    } catch (e) { console.warn('[vkx] tcBuildSync', e); }
  }
  /* ═════ BẢN 6.14: PHƯƠNG ÁN HƯỚNG BUILD (đối chiếu content game v8.8) ═════ */

  function kmDemHuong(nv, Cc, b) { // số món thuộc hướng b: đang trên kinh mạch / trong túi (công pháp, pháp khí)
    let onKm = 0, inBag = 0;
    for (const m of nv.kinhMach.manh) { const it = Cc.items.get(m.item); if (it && buildMatch(b, it)) onKm++; }
    for (const [id, n] of Object.entries(nv.tuiDo)) { const it = Cc.items.get(id); if (n > 0 && it && (it.loai === 'cong_phap' || it.loai === 'phap_khi') && buildMatch(b, it)) inBag++; }
    return { onKm, inBag };
  }
  function buildMatch(b, it) {
    if (b.elems) return (it.he || []).some((h) => b.elems.includes(h));
    if (b.elem) return (it.he || []).includes(b.elem);
    return schoolsOf(it).includes(b.k);
  }



  const HB_RATIO = { '55': ['5 : 5 (Chuẩn)', 0.5], '64': ['6 : 4 (Nghiêng Tâm Pháp)', 0.6], '46': ['4 : 6 (Nghiêng Chiến Pháp)', 0.4], '0': ['Không Ép Tỉ Lệ', null] };
  const HB_TA = ['ma', 'doc', 'hop_hoan', 'thi', 'quy', 'huyet'];
  const hbCls = (it) => (it.loai === 'cong_phap' ? (it.chieu ? 'dau' : 'tam') : (it.chieu ? 'pk' : 'bv'));
  const hbCells = (it) => (it.hinh || []).reduce((a, r) => a + [...String(r)].filter((ch) => ch !== '.').length, 0);
  function hbTraits(it) {
    const t = new Set(), bd = it.bi_dong || {};
    for (const [k, v] of Object.entries(bd)) { if (k === 'chi_so') { for (const s of Object.keys(v || {})) t.add('cs.' + s); } else if (v) t.add(k); }
    const ch = it.chieu;
    if (ch) { t.add('dg.' + ch.dang); for (const e of ch.effects || []) t.add('ef.' + e.kind); if (ch.ma_hoa) t.add('ma_hoa'); }
    return t;
  }

  /* Dòng tóm tắt số món của một hướng, đếm trực tiếp từ dữ liệu game (không gõ cứng số). */
  // Số món theo nhóm của từng hướng (toàn game, không lọc phẩm) và số món dùng được ở cảnh giới R.
  function hbCatalog(R, extra) {
    const out = new Map(), LST = extra ? [...BUILDS, ...[].concat(extra)] : BUILDS;
    for (const b of LST) out.set(b.k, { n: { tam: 0, dau: 0, pk: 0, bv: 0 }, tot: 0, ok: { tam: 0, chien: 0 }, phMin: 9, phMax: 0 });
    for (const it of C().items.values()) {
      if (!isKmItem(it) || it.theo_kiep) continue;
      const cls = hbCls(it), cg = it.canh_gioi ?? 0, ph = it.pham_cap || 1;
      for (const b of LST) {
        if (!buildMatch(b, it)) continue;
        const s = out.get(b.k); s.n[cls]++; s.tot++; s.phMin = Math.min(s.phMin, ph); s.phMax = Math.max(s.phMax, ph);
        if (cg <= R) s.ok[cls === 'tam' ? 'tam' : 'chien']++;
      }
    }
    return out;
  }

  // ── 2) Chọn đồ theo hướng, cảnh giới, phẩm, nguyên tố, đặc tính
  function hbMatch(b, it) {
    const sch = schoolsOf(it), isTa = kmIsTa(it), taB = b.nhom === 'Tà đạo';
    if (!taB && (isTa || (it.tag || []).includes('liem_tuc'))) return null;   // mảnh tà làm lưới ngả tà: hướng chính đạo không lấy
    const fam = buildMatch(b, it), hs = it.he || [];
    let w;
    if (b.elem || b.elems) {
      if (fam) w = 2.2;
      else {
        const els = b.elems || [b.elem], parents = els.map((h) => sinhBoi(h)).filter(Boolean), children = els.map((h) => sinhRa(h)).filter(Boolean);
        if (parents.length && hs.some((h) => parents.includes(gocHe(h)))) w = 1.1;
        else if (children.length && hs.some((h) => children.includes(gocHe(h)))) w = 0.9;
        else if (!hs.length || hs.every((h) => h === 'vo_sac')) w = 0.7;
        else return null;
      }
    } else {
      w = fam ? 2.2 : (sch.length && !sch.includes(b.k) ? 0.45 : 1);
      if ((b.he || []).some((h) => hs.includes(h))) w *= 1.25;
    }
    return { w, fam };
  }
  const hbHeOK = (it, F) => (!F.he && !F.heSet) || (F.he ? (it.he || []).includes(F.he) : (it.he || []).some((h) => F.heSet.includes(h))) || (F.vo && (it.he || []).every((h) => h === 'vo_sac'));
  function hbVal(it, R, w, F) {
    let fit = 1; try { if (S.core && S.core.gradeMult) fit = S.core.gradeMult(it, R); } catch (e) { fit = 1; }
    if (!(fit > 0)) fit = 0.1;
    const bd = it.bi_dong || {}, ch = it.chieu;
    let v = 14 * (it.linh_luc || 0) + 120 * (bd.toc_do || 0) + 120 * (bd.dot_pha || 0) + 50 * (bd.khi_huyet || 0) + 50 * (bd.ho_the || 0) + 40 * (bd.khang_tam_ma || 0) + 10 * (bd.an_tuc || 0);
    for (const x of Object.values(bd.chi_so || {})) v += 5 * (+x || 0);
    // 6.19: chiêu của món đã chạm trần pháp lực chỉ còn phần kẹp; món phẩm bằng cảnh giới được cộng nhẹ (cả tâm pháp lẫn chiến pháp).
    let capF = 1, tier = 1;
    try { const K = S.core; if (K && K.skillCap && K.spellPower) { const base = K.spellPower(R, (F && F.st) || 0), nxt = K.spellPower(R + 1, 0), hb = K.skillCap(it); if (base > 0 && hb !== Infinity && hb > 0) { capF = Math.min(1, hb / base); if (Number.isFinite(nxt) && Math.abs(hb - nxt) < 1e-6 * Math.max(1, nxt)) tier = 1.12; } } } catch (e) { capF = 1; tier = 1; }
    if (ch) v += (40 * (ch.uy || 0) * (ch.dang === 'cong' ? 1 : ch.dang === 'khong_che' ? 0.8 : 0.65) + 6 * (ch.effects || []).length) * Math.max(0.05, capF) + 4 * (it.pham_cap || 1);
    v *= fit * w * tier;
    if (F.dt && hbTraits(it).has(F.dt)) v *= 3;
    return v;
  }
  function hbSelect(b, R, F, nvReal) {
    const all = [], skip = { realm: 0, pham: 0, he: 0, huong: 0, own: 0 }, traits = new Map();
    for (const it of C().items.values()) {
      if (!isKmItem(it) || it.theo_kiep) continue;
      if (kmBienLa(it.id, nvReal)) continue;   // 8.3.2-thu.4: món biến thể chưa có
      if ((it.canh_gioi ?? 0) > R) { skip.realm++; continue; }
      const ph = it.pham_cap || 1; if (ph < F.phMin || ph > F.phMax || !kmPhOK(it, R) || kmCamOut(it.id)) { skip.pham++; continue; }   // thu.29: Phẩm tối thiểu + Cấm món
      if (!hbHeOK(it, F)) { skip.he++; continue; }
      if (!kmHeOK(it, nvReal)) { skip.lc = (skip.lc || 0) + 1; continue; }   // 8.3.1-thu.2: hệ khắc linh căn
      const have = (nvReal.tuiDo[it.id] || 0) > 0;
      if (F.src === 'own' && !have) { skip.own++; continue; }
      const m = hbMatch(b, it); if (!m) { skip.huong++; continue; }
      const cls = hbCls(it), cells = hbCells(it) || 1, val = hbVal(it, R, m.w, F);
      for (const tr of hbTraits(it)) traits.set(tr, (traits.get(tr) || 0) + 1);
      all.push({ it, cls, cells, val, dens: val / cells, fam: m.fam, have });
    }
    const by = { tam: [], dau: [], pk: [], bv: [] };
    for (const x of all) by[x.cls].push(x);
    for (const k of Object.keys(by)) by[k].sort((a, c) => c.dens - a.dens);
    return { all, by, skip, traits };
  }


  // ═════ 7.12.4-thu.15: THẺ TƯ VẤN HƯỚNG BUILD ═════
  // Chấm điểm từng hướng bằng phép đếm và luật (không chạy trận mẫu) nên vẽ rất nhanh. Trọng số là ước lượng của Tool, không phải số liệu game.
  // Điểm thô (cộng các mục) quy về 0–100: (thô + 20) / 60. Các mục tách riêng để hiện bảng điểm và lý do.
  const ADV = { key: '', res: null };
  const advDao = () => { try { const K = S.core, c = ctx(), tm = K.tongMonCua(c); if (!tm) return { tm: null, x: null, dao: '' }; const x = ddBuild(c).byId.get(tm.slot) || null; return { tm, x, dao: (x && x.dao) || '' }; } catch (e) { return { tm: null, x: null, dao: '' }; } };
  // Các mục điểm của một hướng: [{ ten, pt, txt }]
  function advParts(b, nv, cat0, cat1, dao) {
    const Cc = C(), parts = [], add = (ten, pt, txt) => parts.push({ ten, pt, txt });
    const lc = ((nv.linhCan && nv.linhCan.he) || []).filter((h) => h && h !== 'vo_sac'), hs = (b.elems || b.he || []).filter((h) => h && h !== 'vo_sac');
    // 1) Linh căn
    { let pt = 0; const tx = [];
      const same = hs.filter((h) => lc.includes(h)); if (same.length) { pt += 4 * same.length; tx.push('trùng linh căn ' + same.map(heTen).join('/')); }
      const goc = hs.filter((h) => !lc.includes(h) && lc.some((l) => gocHe(l) === gocHe(h))); if (goc.length) { pt += 2 * goc.length; tx.push('cùng gốc với linh căn ' + goc.map(heTen).join('/')); }
      const kh = hs.filter((h) => !lc.includes(h) && lc.some((l) => heTacDong(l, h) === -1)); if (kh.length) { pt -= 2 * kh.length; tx.push('linh căn khắc hệ ' + kh.map(heTen).join('/')); }
      add('Linh Căn', pt, tx.length ? tx.join('; ') : (hs.length ? 'không trùng linh căn' : 'hướng không gắn hệ')); }
    // 2) Thể chất
    { const tc = String(nv.theChat || ''), tcs = (k) => tc.includes(k.replace('the_chat.', ''));
      const hop = (BUILD_TC[b.k] || []).find(tcs), tranh = (BUILD_TC_TRANH[b.k] || []).find(tcs);
      if (hop) add('Thể Chất', 25, tcTen(hop) + ' hợp hướng này (thể chất hợp mạnh hơn hẳn phàm thể cùng cảnh giới)'); // 7.13.0-thu.20: 8 → 25
      else if (tranh) add('Thể Chất', -12, tcTen(tranh) + ' phản phệ tà công ' + tcPP(tranh));
      else add('Thể Chất', 0, 'trung tính'); }
    // 3) Đồ đang có
    { let onKm = 0, inBag = 0;
      { const r = kmDemHuong(nv, Cc, b); onKm = r.onKm; inBag = r.inBag; }
      add('Đồ Đang Có', Math.min(8, 2 * onKm + Math.min(3, Math.round(inBag / 2))), onKm + ' món trên kinh mạch, ' + inBag + ' món trong túi'); }
    // 4) Đồ trong game dùng được ở cảnh giới này và cảnh giới kế
    { const o0 = (cat0.get(b.k) || {}).ok, o1 = (cat1.get(b.k) || {}).ok;
      if (o0) {
        let pt = Math.min(3, o0.tam) + Math.min(3, o0.chien); const tx = ['Tâm ' + o0.tam + ', chiêu ' + o0.chien + ' (cảnh giới này)'];
        if (o0.tam === 0) { pt -= 10; tx.push('thiếu tâm pháp hệ này'); }
        if (o0.chien === 0) { pt -= 10; tx.push('thiếu chiêu / pháp khí'); }
        if (o1) { const d = (o1.tam + o1.chien) - (o0.tam + o0.chien); pt += Math.min(2, Math.max(0, d)) * 0.5; tx.push('cảnh giới kế thêm ' + d + ' món'); }
        if (b.thin) { pt -= 4; tx.push('kho mỏng (' + b.thin + ')'); }
        add('Đồ Trong Game', pt, tx.join('; ')); } }
    // 5) Sinh khắc nội bộ (hướng mix)
    if (b.mix) { let pt = 0; const tx = [];
      for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) {
        const a = hs[i], c2 = hs[j];
        if (heTacDong(a, c2) === 1 || heTacDong(c2, a) === 1) { pt += 2; tx.push(heTen(a) + ' · ' + heTen(c2) + ' sinh nhau'); }
        if (heTacDong(a, c2) === -1 || heTacDong(c2, a) === -1) { if (S.dir !== 'ma') { pt -= 2; tx.push(heTen(a) + ' · ' + heTen(c2) + ' khắc nhau'); } else tx.push(heTen(a) + ' · ' + heTen(c2) + ' khắc nhau (hợp Ma Tu)'); }
      }
      add('Sinh Khắc Nội Bộ', pt, tx.length ? tx.join('; ') : 'các hệ không sinh khắc nhau'); }
    // 6) Chính / tà so với tông hiện tại
    { const ta = b.nhom === 'Tà đạo';
      if (!dao) add('Tông Môn', 0, 'chưa vào tông (tự do chọn)');
      else if (ta && dao === 'chinh') add('Tông Môn', -30, 'tông chính đạo sẽ trở mặt, phải rời tông');
      else if (!ta && (dao === 'ma' || dao === 'ta')) add('Tông Môn', -10, 'lệch đạo với tông hiện tại (' + (DD_DAO[dao] || dao) + ')');
      else add('Tông Môn', 0, 'không lệch đạo với tông hiện tại'); }
    return parts;
  }
  const advScore = (parts) => { const raw = parts.reduce((a, p) => a + p.pt, 0); return { raw, score: Math.max(0, Math.min(100, Math.round((raw + 20) / 70 * 100))) }; }; // 7.13.0-thu.20: thang mới (thể chất 25, đồ tối đa 15)
  // Danh sách hướng đã chấm, xếp cao → thấp. Có cache theo cảnh giới, linh căn, thể chất, đồ trong túi và tông.
  function advRank(nv, dao) {
    tcBuildSync();
    const key = JSON.stringify([nv.canhGioi, nv.tieuCanhGioi, nv.linhCan, nv.theChat, Object.keys(nv.tuiDo || {}).filter((id) => nv.tuiDo[id] > 0).sort(), (nv.kinhMach.manh || []).map((m) => m.item).sort(), dao, BUILDS.length, S.dir]);
    if (ADV.key === key && ADV.res) return ADV.res;
    const R = Math.max(0, Math.min(5, nv.canhGioi || 0)), lc = ((nv.linhCan && nv.linhCan.he) || []).filter((h) => HE9.includes(h));
    const seen = new Set(), mixes = [], addMix = (a, b2) => { if (!a || !b2 || a === b2) return; const hes = [a, b2].sort(), k = hes.join('+'); if (seen.has(k)) return; seen.add(k); mixes.push({ ...mixBuild(hes), k: 'mix:' + k }); };
    for (let i = 0; i < lc.length; i++) { for (let j = i + 1; j < lc.length; j++) addMix(lc[i], lc[j]); const ra = sinhRa(lc[i]); if (ra && HE9.includes(ra)) addMix(lc[i], ra); }
    const cat0 = hbCatalog(R, mixes), cat1 = hbCatalog(Math.min(5, R + 1), mixes);
    const all = [...BUILDS, ...mixes].map((b) => { const parts = advParts(b, nv, cat0, cat1, dao), sc = advScore(parts); return { b, parts, ...sc, blocked: b.nhom === 'Tà đạo' && dao === 'chinh' }; });
    all.sort((x, y) => y.score - x.score || y.raw - x.raw);
    const res = { ok: all.filter((x) => !x.blocked), blocked: all.filter((x) => x.blocked), R };
    ADV.key = key; ADV.res = res; return res;
  }
  // Thẻ tư vấn: top 5 hướng, các hướng còn lại, và (Phần 3) mục Tông Môn Nên Vào theo hướng đang chọn.
  // 7.13.0-thu.21: lời khuyên theo thể chất, rút từ dac_tinh và khuôn lưới trong dữ liệu game (THE_CHAT_DB / C().theChat).
  // Dữ liệu game: màu ô do linh căn tô (hạt mỗi hệ, gieo ngẫu nhiên theo save), thể chất chỉ cho khuôn lưới (rộng hẹp, huyệt) và đặc tính; không thấy thể chất nào gắn với một hệ linh căn, trừ Cửu Âm (ép ô sang Băng), Cửu U (ép ô sang Ám) và uy lực hệ của Liệt Dương (Hỏa), Cửu Âm (Băng), Cửu U (Ám).
  const TC_TU_VAN = {
    pham_the: 'Không có đặc tính; chọn hướng theo linh căn và đồ đang có.',
    bach_thao: 'Đan hồi trong trận mạnh thêm 50%, thuốc thấm nhanh, kháng độc: hợp lối đánh bền dựa vào đan dược (nhất là theo Đan phái). Không gắn hướng công pháp nào.',
    thiet_cot: 'Khí huyết +30%, nền thể +15% (cần tâm pháp luyện thể), hộ thể +5%, kháng hiệu ứng: <b>Thể Tu</b>. Lưới rộng nhưng chỉ 3 huyệt nên dành huyệt cho món mạnh nhất.',
    kiem_cot: 'Uy lực kiếm +25%, kinh lộ tối đa 7; lưới dài hẹp, 5 huyệt xếp dọc: <b>Kiếm Tu</b>, xếp chuỗi dài công pháp cùng họ hệ từ đan điền để ăn kinh lộ.',
    hoang_co: 'Khí huyết +50%, mỗi cảnh giới đạt Hoàn Mỹ thêm khí huyết và mở một huyệt, tà công phản phệ chỉ ×0,5, tu luyện −15%; lưới to nhất nhưng sinh ra không có huyệt: <b>Thể Tu</b>, hoặc tà công (Ma Tu, Độc Cổ). Nên đột phá Hoàn Mỹ để có huyệt.',
    cuu_am: '30% ô bị ép sang Băng, uy lực chiêu Băng +25%, tu luyện +20%, kháng băng; lưới nhỏ dày huyệt: <b>hướng hệ Băng</b>. Phàm Nhân chỉ sống tới 30 tuổi, phải lên Luyện Khí sớm.',
    am_hon: 'Khí huyết −10%, luyện thi, dưỡng hồn, quỷ hồn tốn ít ngự lực: <b>Luyện Thi Tu</b> hoặc <b>Quỷ Tu</b>.',
    huyen_vu: 'Khí huyết +40%, hộ thể +10% và trần hộ thể +5%, kháng hiệu ứng 15%, tà công phản phệ ×0,5, tu luyện −15%; lưới to, 2 huyệt: <b>Thể Tu</b> thiên thủ (Chế Độ Thuần Thủ hợp), hoặc tà công (Ma Tu, Độc Cổ).',
    liet_duong: 'Tu luyện +20%, uy lực chiêu Hỏa +25%, kháng hỏa, nhưng tà công phản phệ ×1,5: <b>hướng hệ Hỏa chính đạo</b>, tránh Ma Tu, Độc Cổ, Hợp Hoan, Luyện Thi, Quỷ Tu.',
    van_doc: 'Độc gây mạnh thêm 30%, thêm một tầng độc, độc phát tác hồi khí huyết, kháng độc, nhưng đan hồi yếu 30%: <b>Độc Cổ Tu</b>, đánh bền bằng độc thay vì đan.',
    cuu_u: '30% ô bị ép sang Ám, uy lực chiêu Ám +25%, đoạt sinh; thân mang hệ Ám nên chịu Lôi / Hỏa đặc khắc: <b>hướng hệ Ám</b> hoặc <b>Quỷ Tu</b>, cẩn thận địch Lôi / Hỏa.',
    // Trợ Lý Gọn 1.4: thể chất mới của game 0.3.6 (số lấy từ dac_tinh / favored_by)
    thu_tam: 'Nuôi thú, dưỡng trùng tốn ít ngự lực hơn 20%, con bị đánh thì đòn kế của bạn nặng hơn: <b>Ngự Thú</b> hoặc <b>Cổ trùng</b>.',
    tu_loi: 'Uy lực chiêu Lôi +25%, tu luyện +15%, khí huyết +10%, nhưng tà công phản phệ ×1,25: <b>hướng hệ Lôi chính đạo</b>, tránh tà công.',
    thanh_phong: 'Uy lực chiêu Phong +30%, tu luyện +20%, khí huyết +25%, kinh lộ tối đa 6: <b>hướng hệ Phong</b>, xếp chuỗi dài.',
    nhuoc_thuy: 'Uy lực chiêu Thủy +18%, khí huyết +25%, kháng hỏa, đan trong trận +15%: <b>hướng hệ Thủy</b>, đánh bền.',
    truong_sinh: 'Uy lực chiêu Mộc +20%, khí huyết +30%, kháng độc, đan lâu nhạt, tu luyện −10%: <b>hướng hệ Mộc</b>, đánh bền.',
    canh_kim: 'Uy lực chiêu Kim +30%, hộ thể +8%, thêm điểm Luyện bảo: <b>hướng hệ Kim</b> (hợp cả Kiếm Tu, Khôi Lỗi).',
    hau_tho: 'Uy lực chiêu Thổ +15%, khí huyết +25%, hộ thể: <b>hướng hệ Thổ</b> hoặc <b>Thể Tu</b> thiên thủ.',
    phat_cot: 'Khí huyết +25%, kháng hiệu ứng 15%, uy lực Kim / Thổ +15%, tu luyện −10%: <b>Phật Tu</b>.',
    benh_the: 'Khí huyết −25%, tu luyện −10%, thọ −30% (chỉ có ở thử thách): chọn hướng theo linh căn, ưu tiên đồ tăng khí huyết, thọ.',
    spirit_rune: 'Bày thêm 1 trận, trận nhãn bền hơn, phù mạnh hơn, phù đầu tiên miễn phí: <b>Phù Tu</b> hoặc <b>Trận Tu</b>.',
  };
  // ═════ BẢN 7.17.4-thu.13: LỘ TRÌNH THEO CẢNH GIỚI (kế hoạch ghi-chu/ke-hoach/lo-trinh-canh-gioi.md) ═════
  // Từ cảnh giới hiện tại tới cảnh giới đích: mỗi cảnh giới xếp một bộ kinh mạch (kmSolve, xuất phát từ bộ cảnh giới trước) trên nhân vật giả định
  // (tiểu cảnh giới 3, mọi ô vùng <= cảnh giới thông, túi = đồ đang có + món có thể kiếm), rồi liệt kê món giữ / mới / cần kiếm / tháo ra. Chạy nền, chỉ nút Dừng hủy.
  const LT = { run: false, stop: false, res: null, prog: null, den: 5, khongDiBao: true };
  const ltBusy = () => !!LT.run;   // bấm tab / nhóm sang chỗ khác không được hủy lộ trình (xem groupsEl.onclick)

  

  const TC_LOAI = { dan_duoc: 'Đan Dược', phu_luc: 'Phù Lục', cong_phap: 'Công Pháp', phap_khi: 'Pháp Khí', linh_duoc: 'Linh Dược', nguyen_lieu: 'Nguyên Liệu', yeu_tai: 'Yêu Tài', don_phuong: 'Đơn Phương', tru_vat: 'Trữ Vật', dung_cu: 'Dụng Cụ', phuong_tien: 'Phương Tiện', di_hoa: 'Dị Hỏa', dac_san: 'Hàng Buôn', lenh_bai: 'Lệnh Bài', tran_van: 'Trận Văn', trung_thu: 'Trứng Thú', tran_ban: 'Trận Bàn', khac: 'Khác' };
  // Số dự phòng; khi đã nạp lõi game thì lấy số thật từ code game (K.rare).
  const TC_RARE = { dH: [1, 0.7, 0.4, 0.1, 0.07, 0.05, 0.03, 0.015], rank: { lau_la: 0.5, thuong: 1, tinh_anh: 1.5, boss: 2 }, nhanHo: 0.4 };
  const TC_F0 = {
    v: { q: '', nhom: '', cg: '', he: '', phai: '', pham: '', pham2: '', cd: [], cdAnd: false, tt: '', desc: false, n: 40 },
    q: { q: '', loai: '', muc: '', cg: '', he: '', dh: '', desc: false, n: 40 },
  };
  S.tcs = S.tcs || { v: { ...TC_F0.v }, q: { ...TC_F0.q } };
  S.tcs.v.phai ??= '';
  S.tcs.v.tt = ttLay('vp'); delete S.tcs.v.own;   // 8.9.2-thu.10: Tình trạng thay ô “Chỉ Món Đang Có”

  const tcRealm = (i) => realmName(i);
  const tcClean = (s) => tcWord(String(s ?? '').replace(/\{[^}]*\}/g, '…').replace(/\s+/g, ' ').trim());
  // 8.13.1-thu.1: hình ô kinh mạch của công pháp / pháp khí (it.hinh: '.' = trống, 'X' / 'A' = hệ đầu, 'B'… = hệ kế theo CHU_HE). Màu theo hệ lấy từ BASE ở mục "Vẽ kinh mạch".
  try { const o = document.getElementById('vkx-hinh-css'); if (o) o.remove(); const st = document.createElement('style'); st.id = 'vkx-hinh-css'; st.textContent = '.tc-hinh{display:grid;gap:2px;justify-content:end;margin:2px 0}.tc-hinh i{display:block;width:14px;height:14px;border-radius:3px;background:var(--hc,#888)}.tc-hinh i.k{background:transparent;box-shadow:inset 0 0 0 1px #8883}.tc-hinh.nho{gap:1px;margin:0 0 0 auto;flex:0 0 auto}.tc-hinh.nho i{width:6px;height:6px;border-radius:1px}.tc-hinh.nho i.k{box-shadow:none}.tc-hinh-n{font-size:11px;color:var(--mut);text-align:right}'; document.head.appendChild(st); } catch (e) { /* bỏ qua */ }
  const tcItemName = (id) => { const it = C().items.get(id); return it ? tcWord(it.ten) : tcWord(String(id).replace(/^item\./, '').replace(/_/g, ' ')); };
  const tcMonName = (id) => { const e = C().enemies.get(id); return e ? tcWord(e.ten) : tcWord(String(id).replace(/^enemy\./, '').replace(/_/g, ' ')); };








  const SK_CHISO = { than_thuc: 'Thần thức', ngo_tinh: 'Ngộ tính', khi_van: 'Khí vận', than_phap: 'Thân pháp', can_cot: 'Căn cốt', dao_tam: 'Đạo tâm', tam_ma: 'Tâm ma' };
  // Dấu: 1 tốt · -1 xấu · 0 trung tính · 's' theo dấu của số · 'n' ngược dấu (dương là xấu).
  const SK_HU = {
    add_item: ['vat', 'Nhận', 1], roi_quy: ['vat', 'Rơi vật (bảng quỷ)', 1], roi_ho: ['vat', 'Rơi theo họ quái', 1], roi_toc: ['vat', 'Rơi theo tộc yêu', 1], yeu_dan: ['vat', 'Yêu đan', 1],
    mua: ['vat', 'Mua', 0], doi: ['vat', 'Đổi', 0], ban: ['linh_thach', 'Bán', 0], ban_loai: ['linh_thach', 'Bán theo loại', 0], ban_dac_san: ['linh_thach', 'Bán đặc sản', 0],
    remove_item: ['xau', 'Mất vật', -1], mat_kho: ['xau', 'Mất kho', -1], mat_dac_san: ['xau', 'Mất đặc sản', -1],
    linh_thach: ['linh_thach', 'Linh thạch', 's'], tu_vi: ['tu_vi', 'Tu vi', 's'], tu_luyen: ['tu_vi', 'Tu luyện', 1],
    dao_tam: ['dao_tam', 'Đạo tâm', 's'], khi_van: ['khi_van', 'Khí vận', 's'], tam_ma: ['tam_ma', 'Tâm ma', 'n'], tram_tam_ma: ['tam_ma', 'Trảm tâm ma', 1], ap_che_tam_ma: ['tam_ma', 'Áp chế tâm ma', 1],
    tho_nguyen: ['tho_nguyen', 'Thọ nguyên', 's'], injury: ['xau', 'Thương thế', 'n'], heal: ['khac', 'Chữa thương', 1],
    linh_ngo: ['cong_phap', 'Lĩnh ngộ', 1], hoc_don_phuong: ['cong_phap', 'Học đan phương', 1], truyen_don_phuong: ['cong_phap', 'Truyền đan phương', 1], kinh_nghiem_nghe: ['cong_phap', 'Kinh nghiệm nghề', 1],
    npc_relation: ['quan_he', 'Quan hệ', 's'], danh_vong: ['quan_he', 'Danh vọng', 's'], danh_vong_lap: ['quan_he', 'Danh vọng', 's'], cong_hien: ['quan_he', 'Cống hiến tông môn', 's'], dong_minh: ['quan_he', 'Đồng minh', 1],
    npc_danh_phan: ['quan_he', 'Đánh giá NPC', 0], ghi_thu: ['quan_he', 'Kết thù', -1], giai_thu: ['quan_he', 'Giải thù', 0], npc_dong_hanh: ['quan_he', 'NPC đồng hành', 1], npc_giet: ['quan_he', 'NPC bị giết', 0],
    npc_chet: ['quan_he', 'NPC chết', 0], npc_tang: ['quan_he', 'Tặng NPC', 0], npc_muon: ['quan_he', 'NPC mượn', -1], npc_tra_no: ['quan_he', 'NPC trả nợ', 1], npc_truc_xuat: ['quan_he', 'Trục xuất NPC', 0],
    npc_thua: ['quan_he', 'NPC thua', 0], npc_ghi_nho: ['quan_he', 'NPC ghi nhớ', 0], nhan_vat_chi: ['quan_he', 'Ghi Nhân vật chí', 0], npc_tinh_y: ['quan_he', 'NPC có tình ý', 0], npc_dau_hieu: ['quan_he', 'Dấu hiệu NPC', 0],
    combat: ['tran', 'Trận đánh', 0], tu_chien: ['tran', 'Tự chiến', 0],
    pha_binh_canh: ['khac', 'Phá phần ải bình cảnh', 1], co_duyen_binh_canh: ['khac', 'Cơ duyên phá ải (hệ số)', 1], pha_chuong: ['khac', 'Phá đạo chướng, mở chọn ngộ', 1], loi_choi: ['khac', 'Mở lối chơi / mini game', 0], // 8.10.1-thu.2
    plant_seed: ['hau', 'Gieo nhân', 0], phuc_phan: ['hau', 'Nhân quả về sau', 0], start_chain: ['hau', 'Mở chuỗi sự kiện', 0], advance_chain: ['hau', 'Chuỗi sự kiện tiến thêm', 0], fail_chain: ['hau', 'Chuỗi sự kiện hỏng', 0],
    goto_encounter: ['hau', 'Chuyển sang sự kiện', 0], hen_tai: ['hau', 'Hẹn gặp lại', 0], hang: ['hau', 'Tiến độ hang', 0],
  };
  const SK_BO = new Set(['time', 'flag', 'unflag', 'node_flag', 'not_node_flag', 'ten', 'repeat_choices', 'ghi_nam', 'dem_gan', 'xu_tri', 'nghe_tin', 'nghe_bang', 'keo_be', 'treo_thuong_xong', 'npc_gap', 'nhan', 'reveal', 'ghi_thi_tuyen']);
  const SK_CHU = new Set(['log', 'say', 'ket_qua', 'loi', 'tin_tong']);
  const SK_PHU = new Set(['if', 'uu_the', 'kem', 'muc', 'id', 'so', 'cua']); // khóa phụ cùng object với khóa chính
  const SK_TRAN = { won: 'nếu thắng', lost: 'nếu thua', fled: 'nếu chạy thoát' };
  const SK_TS0 = { tu_vi: 100, dao_tam: 10, tam_ma: 5, than_thuc: 40, can_cot: 80, khi_van: 100, ngo_tinh: 25, than_phap: 25, tho_nguyen: 10, linh_thach: 0.1, vat: 1, tran: 30, thuong: 50, cong_phap: 20 };
  const skCfgLoad = () => { try { return JSON.parse(localStorage.getItem('vkx_sk') || 'null') || {}; } catch (e) { return {}; } };
  const SKC = (() => { const o = skCfgLoad(); if (o.v !== 2) delete o.ts; o.ts = { ...SK_TS0, ...(o.ts || {}) }; o.soi = { on: true, thuc: false, auto: false, dlg: true, ...(o.soi || {}), auto: false }; /* thu.1: Auto sự kiện luôn tắt khi nạp */ o.au = { coTran: 'an', mot: 'khong', nguong: 0, max: 4, kieu: 'loi', boQua: [], neNghiep: true, ...(o.au || {}) }; o.au.neNghiep = o.au.neNghiep !== false; /* thu.43: tùy chọn Auto Sự Kiện */ if (!Array.isArray(o.au.boQua)) o.au.boQua = []; return o; })();
  const skCfgSave = () => { try { localStorage.setItem('vkx_sk', JSON.stringify({ v: 2, ts: SKC.ts, soi: SKC.soi, au: SKC.au })); } catch (e) { /* bỏ qua */ } };
  const skStr = (v) => (v === null || v === undefined ? '' : typeof v === 'object' ? (Array.isArray(v) ? v.map(skStr).join(', ') : Object.entries(v).map(([a, b]) => a + ': ' + skStr(b)).join(', ')) : String(v));
  const skGoiLoi = new Set(); // tên hiệu ứng lạ gặp khi phân tích (cho Tự Kiểm Tra)

  // ───── 7.13.0-thu.29: VIỆT HÓA mã không dấu (cờ, khóa điều kiện, hiệu ứng lạ) ─────
  // Học cách viết có dấu từ chính chữ của game (tên + lời kể mọi sự kiện, tên vật, nơi, chuỗi): đếm từ đơn và cặp từ theo dạng bỏ dấu,
  // gặp mã `gap_thuyen_rong` thì ghép lại "gặp thuyền rồng" theo dạng hay gặp nhất (ưu tiên cặp từ). Không đoán được thì giữ nguyên.
  // 8.4.2-thu.3: quét chữ có dấu thành generator (nhường luồng ~30 ms một lần khi chạy nền qua skViBuoc); skViMap() gọi trực tiếp thì chạy một mạch như cũ
  function skViMap() {
    const ct = C(); if (S.skVi && S.skVi.ct === ct) return S.skVi;
    if (!(S.skViG && S.skViG.ct === ct)) S.skViG = { ct, it: skViGen(ct) };
    const g = S.skViG; while (!g.it.next().done) { /* chạy hết */ }
    return S.skVi;
  }
  function skViBuoc() { // true = xong
    const ct = C(); if (S.skVi && S.skVi.ct === ct) return true;
    if (!(S.skViG && S.skViG.ct === ct)) S.skViG = { ct, it: skViGen(ct) };
    return !!S.skViG.it.next().done;
  }
  function* skViGen(ct) {
    const uni = new Map(), bi = new Map();
    const add = (m, k, w) => { let x = m.get(k); if (!x) m.set(k, x = new Map()); x.set(w, (x.get(w) || 0) + 1); };
    const fm = new Map(), fw = (w) => { let r = fm.get(w); if (r === undefined) { r = fold(w); fm.set(w, r); } return r; }; // thu.34: nhớ fold từng từ (gặp lại rất nhiều)
    const hoc = (s) => {
      if (typeof s !== 'string' || !/[^\x00-\x7f]/.test(s)) return;
      for (const doan of s.toLowerCase().split(/[^\p{L}\s]+/u)) {
        const ws = doan.split(/\s+/).filter(Boolean);
        for (let i = 0; i < ws.length; i++) { const f0 = fw(ws[i]); add(uni, f0, ws[i]); if (i + 1 < ws.length) add(bi, f0 + ' ' + fw(ws[i + 1]), ws[i] + ' ' + ws[i + 1]); }
      }
    };
    const quet = (o, d) => { if (d > 8 || o === null || o === undefined) return; if (typeof o === 'string') { hoc(o); return; } if (typeof o !== 'object') return; for (const v of Array.isArray(o) ? o : Object.values(o)) quet(v, d + 1); };
    let tY = Date.now();
    try {
      for (const k of ['encounters', 'items', 'noiChon', 'chains', 'quocGia', 'theCuc', 'enemies', 'npc', 'thuatNgu']) { const m = ct[k]; if (m && m.values) for (const v of m.values()) { quet(k === 'encounters' ? v : { ten: v && v.ten, mo_ta: v && v.mo_ta }, 0); if (Date.now() - tY > 30) { yield; tY = Date.now(); } } }
    } catch (e) { /* bỏ qua */ }
    const best = (m) => { let w = null, n = 0; for (const [k, v] of m) if (v > n) { n = v; w = k; } return w; };
    S.skVi = { ct, uni, bi, best }; S.skViG = null;
  }
  // 8.6.2-thu.7: biến hệ thống `{doi_tuong}`… do game gắn lúc mở sự kiện (không khai trong def.vars) → chữ người đọc được, không lòi tên biến thô
  const SK_BIEN = { nd: 'người đó', doi_tuong: 'người trong chuyện', nha: 'thế lực', a: 'người bên ta', b: 'người bên kia', mon: 'món', dich: 'địch', ke: 'khách', nguoi: 'người', the_luc: 'thế lực', vat: 'vật', noi: 'nơi', dia_danh: 'địa danh', yeu_thu: 'yêu thú', gia_toc: 'gia tộc', loi_phai: 'môn phái', tai: 'đứa trẻ thiên tài', dl: 'đạo lữ', c1: 'lựa chọn 1', c2: 'lựa chọn 2', c3: 'lựa chọn 3', x: 'người được nhắc', dt: 'đối thủ', doi: 'đối thủ', thu: 'người thứ', ban: 'bạn', doi_phuong: 'bên kia', nguoi_di_cung: 'người đi cùng', phoi_ngau: 'phối ngẫu', sp: 'sư phụ', c: 'sư phụ', ct: 'con', cu: 'người quen cũ', hung_thu: 'hung thủ', thien_kieu: 'thiên kiêu', ke_cuop: 'kẻ cướp', ke_trom: 'kẻ trộm', doi_thu: 'đối thủ', bien: 'biến' };
  // 8.6.2-thu.8: biến có số thứ tự (t0..t2 phần thưởng hạng, con0..2, dd0..2) + tên nhóm người chọn ngẫu nhiên (the_luc_nguoi, ban_cu…)
  const SK_BIEN_SO = [[/^t(\d)$/, 'phần thưởng hạng '], [/^con(\d)$/, 'con thứ '], [/^dd(\d)$/, 'đồ đệ thứ ']];
  const SK_NGUOI = { the_luc_nguoi: 'người của thế lực nơi này', ban_cu: 'một bạn cũ', su_mon: 'người trong sư môn', con_ta: 'con của ngươi', do_de_ta: 'đồ đệ của ngươi', dao_lu_gan: 'đạo lữ', khach_khanh_ta: 'khách khanh của ngươi', hoi_truong_lao: 'một trưởng lão', the_luc_chuyen: 'người của thế lực trong chuyện', mat_su_mon: 'người sư môn cũ', nguoi_hop_duyen: 'người hợp duyên', dai_hoi_dich: 'đối thủ đại hội', duoc_dien: 'cây trong dược điền', duoc_dien_dich: 'kẻ giữ dược điền' };
  const skBienChu = (raw) => { const n = String(raw).trim().split('.')[0]; if (SK_BIEN[n]) return SK_BIEN[n]; for (const [re, t] of SK_BIEN_SO) { const m = re.exec(n); if (m) return t + (+m[1] + 1); } if (SK_NGUOI[n]) return SK_NGUOI[n]; return 'một người/vật (' + skViHoa(n) + ')'; };
  // 8.6.2-thu.11: từ điển cố định cho skViHoa. SK_CUM = cả cụm; SK_TU = từ đơn chắc nghĩa; SK_TU2 = từ đa nghĩa, chỉ dùng khi ngu = true (tên tham số / id cảnh), ưu tiên trước chữ "học dấu" từ game.
  const SK_CUM = { luyen_thu: 'luyện thử', doi_ten_con: 'đổi tên con', dat_ten_con: 'đặt tên con', doi_ten: 'đổi tên', duong_nui: 'đường núi', ho_phap: 'hộ pháp', tu_tim: 'tự tìm', song_tu: 'song tu' };
  const SK_TU = { luyen: 'luyện', giu: 'giữ', nui: 'núi', cach: 'cách' };
  const SK_TU2 = { chon: 'chọn', on: 'ổn', thuong: 'thường', lieu: 'liều', hong: 'hỏng', nghe: 'nghề', pham: 'phẩm' };
  function skViHoa(s, ngu) {
    s = String(s ?? ''); if (s.indexOf('{') >= 0 && /\{[^}]*\}/.test(s)) return s.split(/(\{[^}]*\})/).map((p) => (p[0] === '{' && p[p.length - 1] === '}' ? skBienChu(p.slice(1, -1)) : skViHoa(p, ngu))).join('');
    if (!s || /[^\x00-\x7f]/.test(s)) return s.replace(/_/g, ' ');
    let M; try { M = skViMap(); } catch (e) { return s.replace(/_/g, ' '); }
    return s.replace(/[a-z][a-z_ ]*[a-z]|[a-z]/gi, (run) => {
      { const cum = SK_CUM[run.toLowerCase().replace(/[ _]+/g, '_')]; if (cum) return cum; }
      const ws = run.split(/[_ ]+/).filter(Boolean), out = [];
      for (let i = 0; i < ws.length; i++) {
        const k1 = ws[i].toLowerCase();
        if (i + 1 < ws.length) { const b = M.bi.get(k1 + ' ' + ws[i + 1].toLowerCase()); if (b) { out.push(M.best(b)); i++; continue; } }
        const u = M.uni.get(k1); out.push((ngu && SK_TU2[k1]) || SK_TU[k1] || (u ? M.best(u) : ws[i]));
      }
      return out.join(' ');
    });
  }
  const SK_NGHE_TEN = { luyen_dan: 'Luyện đan', che_phu: 'Chế phù', luyen_bao: 'Luyện bảo', tran_phap: 'Trận pháp' };
  const skCmpVi = (v) => { if (typeof v === 'number') return String(v); if (typeof v !== 'string') return null; const m = /^\s*(>=|<=|==|!=|>|<)\s*(-?[\d.]+)\s*$/.exec(v); return m ? ({ '>=': '≥', '<=': '≤', '==': '=', '!=': '≠', '>': '>', '<': '<' }[m[1]]) + ' ' + m[2] : null; };
  function skNoiTen(id) { try { const c = ctx(); const t = placeName(c, id); if (t && t !== id) return t; } catch (e) { /* bỏ qua */ } try { const d = C().noiChon.get(String(id).startsWith('noi.') ? id : 'noi.' + id); if (d && d.ten) return d.ten; } catch (e) { /* bỏ qua */ } return skViHoa(String(id).replace(/^[a-z]+\./, '')); }
  // Một khóa điều kiện → chữ tiếng Việt. Khóa lạ: Việt hóa tên khóa + giá trị.
  function skDkVi(k, v) {
    const cmp = skCmpVi(v), gt = (x) => (Array.isArray(x) ? x.map(gt).join(' / ') : x && typeof x === 'object' ? Object.entries(x).map(([a, b]) => skViHoa(a, true) + ' ' + (skCmpVi(b) || gt(b))).join(', ') : typeof x === 'string' && (/^(item|enemy|npc|world|lore)\./.test(x) || /^\{[^}]*\}$/.test(x)) ? skRef(x).t : typeof x === 'boolean' ? (x ? 'có' : 'không') : skViHoa(String(x ?? '')));
    switch (k) {
      case 'canh_gioi': { const m = typeof v === 'string' && /^(>=|<=|==|>|<)\s*(\d+)$/.exec(v.trim()); return m ? 'cảnh giới ' + ({ '>=': '≥', '<=': '≤', '==': '=', '>': '>', '<': '<' }[m[1]]) + ' ' + tcRealm(+m[2]) : typeof v === 'number' ? 'cảnh giới ' + tcRealm(v) : 'cảnh giới ' + gt(v); }
      case 'npc': return skRef(v).t;
      case 'nghe': return 'có nghề ' + [].concat(v).map((x) => SK_NGHE_TEN[x] || skViHoa(x)).join(' / ');
      case 'linh_thach': return 'linh thạch ' + (cmp || gt(v));
      case 'dia_danh': return 'ở ' + [].concat(v).map(skNoiTen).join(' / ');
      case 'co_item': case 'co_vat': return 'có ' + [].concat(v).map((x) => skRef(x).t).join(' / ');
      case 'node_flag': return 'nơi này đã ' + [].concat(v).map((x) => '“' + skViHoa(String(x).replace(/^[a-z]+\./, '')) + '”').join(', ');
      case 'not_node_flag': return 'nơi này chưa ' + [].concat(v).map((x) => '“' + skViHoa(String(x).replace(/^[a-z]+\./, '')) + '”').join(', ');
      case 'flag': return 'đã ' + [].concat(v).map((x) => '“' + skViHoa(x) + '”').join(', ');
      case 'not_flag': return 'chưa ' + [].concat(v).map((x) => '“' + skViHoa(x) + '”').join(', ');
      case 'chenh_canh_gioi': return v && typeof v === 'object' ? 'chênh cảnh giới với ' + skViHoa(String(v.voi ?? '')) + ' ' + (skCmpVi(v.so) || gt(v.so)) : 'chênh cảnh giới ' + gt(v);
      default: return skViHoa(k) + (v === true ? '' : v === false ? ': không' : ': ' + (cmp || gt(v)));
    }
  }
  // Điều kiện `if`: chuỗi 'won'/'lost'/'fled' (kết quả trận) hoặc object điều kiện ({all:[…]}, {any:[…]}, ngau_nhien…). Không phải hiệu ứng.
  function skDk(c) {
    if (c === undefined || c === null) return null;
    if (typeof c === 'string') return SK_TRAN[c] ? { nh: c, p: 1, text: SK_TRAN[c] } : { nh: '', p: 1, text: 'nếu ' + skViHoa(c.replace(/^[a-z]+\./, '')) };
    let p = 1; const t = [];
    const go = (o) => {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o)) { o.forEach(go); return; }
      for (const [k, v] of Object.entries(o)) {
        if (k === 'ngau_nhien' && typeof v === 'number') p *= v;
        else if (k === 'all' || k === 'any') go(v);
        else t.push(skDkVi(k, v));
      }
    };
    go(c);
    return { nh: '', p, text: (t.length ? 'nếu ' + t.join(', ') : '') + (p < 1 ? (t.length ? ', ' : '') + 'xác suất ' + Math.round(p * 100) + '%' : '') };
  }
  // Duyệt chuỗi hiệu ứng: mỗi object = một khóa chính + khóa phụ. Kết quả trận nằm ở các hiệu ứng anh em sau có `if: won`, không lồng.
  function skWalk(effs, cb) {
    for (const e of Array.isArray(effs) ? effs : []) {
      if (!e || typeof e !== 'object' || Array.isArray(e)) continue;
      const k = Object.keys(e).find((x) => !SK_PHU.has(x));
      if (k !== undefined) cb(k, e[k], e, skDk(e.if));
    }
  }
  const skSpec = (sp) => {
    if (!sp || typeof sp !== 'object') return 'ngẫu nhiên';
    const la = (x) => [].concat(x).map((y) => tcWord(String(y).replace(/_/g, ' '))).join('/');
    if (sp.from === 'item') return 'vật ngẫu nhiên' + (sp.loai ? ' (' + la(sp.loai) + ')' : sp.tag ? ' (' + la(sp.tag) + ')' : '');
    if (sp.from === 'enemy') return 'địch ngẫu nhiên' + (sp.tag ? ' (' + la(sp.tag) + ')' : sp.ho_quai ? ' (' + la(sp.ho_quai) + ')' : sp.toc ? ' (' + la(sp.toc) + ')' : '');
    if (sp.from === 'ten') return 'một người ngẫu nhiên';
    if (SK_NGUOI[sp.from]) return SK_NGUOI[sp.from]; // thu.8: tên nhóm người thay vì 'ngẫu nhiên (id)'
    return 'ngẫu nhiên (' + skViHoa(String(sp.from || '?')) + ')';
  };
  // Tên (và liên kết nếu có) của một vật / địch / người từ giá trị hiệu ứng, thay `{biến}` bằng id đã chốt (vars) hoặc mô tả vòng quay của biến.
  function skRef(v, def, vars, depth) {
    if ((depth || 0) > 3) return { t: skStr(v) };
    if (Array.isArray(v)) return { t: v.map((x) => skRef(x, def, vars, (depth || 0) + 1).t).join(' / ') };
    if (v && typeof v === 'object') return skRef(v.id !== undefined ? v.id : v.loai !== undefined ? v.loai : v.npc !== undefined ? v.npc : skStr(v), def, vars, (depth || 0) + 1);
    if (typeof v !== 'string') return { t: skStr(v) };
    if (v.startsWith('@')) {
      try {
        const M = TT.core && TT.core['character/place_person_var'];
        const pv = M && M.decodePlaceVar && M.decodePlaceVar(v);
        if (pv && pv.name) return { t: pv.name + (pv.label ? ' (' + pv.label + ')' : '') };
      } catch (e) {}
      const p = v.split('|');
      if (p.length > 3 && p[3]) return { t: p[3] + (p[4] ? ' (' + p[4] + ')' : '') };
    }
    const m = /^\{([^}.]+)(?:\.[^}]*)?\}$/.exec(v);
    if (m) {
      const id = vars && vars[m[1]];
      if (id) return skRef(id, def, null, (depth || 0) + 1);
      const sp = def && def.vars && def.vars[m[1]];
      return { t: sp ? skSpec(sp) : skBienChu(m[1]) };
    }
    if (/^(world|lore)\./.test(v)) { // thu.8: biến cố thế giới / mảnh ghi chép, tra tên trong content, không có thì Việt hóa phần sau dấu chấm
      const w = v.startsWith('world.'); let ten = null;
      try { const c = C(), d = (w ? (c.bienTheGioi && c.bienTheGioi.get(v)) || (c.theCuc && c.theCuc.get(v)) : c.lore && c.lore.get(v)); if (d && d.ten) ten = tcClean(d.ten); } catch (er) { ten = null; }
      return { t: (w ? 'Biến cố thế giới: ' : 'Ghi chép: ') + (ten || skViHoa(v.replace(/^[a-z]+\./, ''))) };
    }
    if (v.startsWith('item.')) return { t: tcItemName(v), k: 'v', id: v };
    if (v.startsWith('enemy.')) return { t: tcMonName(v), k: 'q', id: v };
    return { t: tcClean(skViHoa(v.replace(/^[a-z_]+\./, ''))) };
  }
  const skSo = (v) => { if (typeof v === 'number') return v; if (v && typeof v === 'object') for (const f of ['so', 'gia_tri', 'nam', 'bac', 'nuoc', 'tang']) if (typeof v[f] === 'number') return v[f]; return null; };
  const skSign = (h, so) => (h === 1 || h === -1 || h === 0 ? h : so === null || so === 0 ? 0 : (h === 's' ? 1 : -1) * Math.sign(so));
  const skFmt = (n) => (n > 0 ? '+' : '') + String(Math.round(n * 100) / 100).replace('.', ',');
  // 8.6.2-thu.8: hiệu ứng chưa có trong SK_HU nhưng nghĩa rõ (chỉ số thế giới, thế lực, việc nghề, tĩnh thất, lò); chỉ đổi chữ hiển thị, dấu tốt/xấu để 0
  const SK_CHI_RIENG = { ma_khi: 'Ma khí', yeu_trieu: 'Yêu triều', tru_ta: 'Trừ tà', tay_minh: 'Tẩy minh' };
  const SK_THE_LUC_CS = { uy_danh: 'Uy danh', the_luc: 'Thế lực', phong_thu: 'Phòng thủ', tai_nguyen: 'Tài nguyên' };
  const SK_HOA = { on: 'ổn', thuong: 'thường', lieu: 'liều' };
  function skHuRieng(k, v, e, dk) {
    const mk = (nhan, txt, so, tip) => [{ key: k, nhom: 'khac', nhan, so: so === undefined ? null : so, ct: '', loi: 0, dk, e, txt, tip }];
    // 8.6.2-thu.16: nghiệp (game 25/11): tâm ma do việc ác chủ ý; đan/chùa/sư phụ không gỡ được. Xếp nhóm tâm ma, dương = xấu, âm = gỡ nghiệp
    if (k === 'nghiep' && typeof v === 'number') return [{ key: k, nhom: 'tam_ma', nhan: 'Nghiệp', so: v, ct: '', loi: -Math.sign(v), dk, e, txt: v > 0 ? 'Nghiệp +' + skFmt(v).replace(/^\+/, '') + ' (đan/chùa không gỡ được)' : 'Gỡ ' + skFmt(Math.abs(v)).replace(/^\+/, '') + ' nghiệp' }];
    if (typeof v === 'number' && SK_CHI_RIENG[k]) return mk(SK_CHI_RIENG[k], SK_CHI_RIENG[k] + ' ' + skFmt(v), v);
    if (typeof v === 'number' && SK_THE_LUC_CS[k]) return mk(SK_THE_LUC_CS[k], SK_THE_LUC_CS[k] + ' ' + skFmt(v) + (e.cua === 'gia' ? ' (gia tộc)' : e.cua ? ' (' + skViHoa(String(e.cua)) + ')' : ''), v);
    if (k === 'cap_bac' && (typeof v === 'string' || typeof v === 'number')) return mk('Cấp bậc tông môn', 'Cấp bậc tông môn → ' + skViHoa(String(v)));
    if (k === 'nghe' && typeof v === 'string' && (e.hoa !== undefined || e.pham !== undefined)) { const t = 'Việc nghề: ' + (SK_NGHE_TEN[v] || skViHoa(v)) + (e.pham !== undefined ? ' phẩm ' + skViHoa(String(e.pham)) : '') + (e.hoa !== undefined ? ' (' + (SK_HOA[e.hoa] || skViHoa(String(e.hoa))) + ')' : ''); return mk('Việc nghề', t); }
    if (v && typeof v === 'object' && !Array.isArray(v) && !SK_HU[k]) {
      // 8.6.2-thu.11: các mẫu hiệu ứng nhận ra theo hình dạng tham số (khóa gốc suy từ chip người dùng gửi, chưa có trong dump)
      const ng = (x) => (typeof x === 'string' && (/^(item|enemy|npc|world|lore)\./.test(x) || /^\{[^}]*\}$/.test(x)) ? skRef(x).t : skViHoa(String(x ?? ''), true));
      if (v.chon !== undefined && (/ten/.test(k) || v.npc !== undefined)) return mk('Đặt tên con', 'Đặt tên con: chọn tên thứ ' + v.chon + (v.npc !== undefined ? ' (cho ' + ng(v.npc) + ')' : ''));
      if (typeof v.nghe === 'string' && v.hoa !== undefined) { const lb = k === 'luyen_thu' ? 'Luyện thử' : 'Việc nghề'; return mk(lb, lb + ': ' + (SK_NGHE_TEN[v.nghe] || skViHoa(v.nghe, true)) + (v.pham !== undefined ? ' phẩm ' + skViHoa(String(v.pham)) : '') + ', cách ' + (SK_HOA[v.hoa] || skViHoa(String(v.hoa), true)), undefined, 'Hỏa hầu: ổn = chắc tay (an toàn), thường, liều = được nhiều mà dễ hỏng (nghề đốt thọ nguyên khi dùng liều)'); }
      if (k === 'song_tu' && (v.npc !== undefined || v.ten !== undefined)) return mk('Song tu', 'Song tu với ' + (v.npc !== undefined ? ng(v.npc) : ng(v.ten)));
      if (k === 'ho_phap' && v.npc !== undefined) return mk('Hộ pháp', 'Hộ pháp cho ' + ng(v.npc) + (v.cach !== undefined ? ' (cách: ' + (({ giu: 'giữ' })[v.cach] || skViHoa(String(v.cach), true)) + ')' : ''));
      if (v.npc !== undefined && v.tong !== undefined) return mk('Vào tộc', ng(v.npc) + ' vào ' + (v.tong === 'toc' ? 'tộc' : skViHoa(String(v.tong), true)));
      if (v.npc !== undefined && v.tu_tim !== undefined) return mk('Tự tìm tới', ng(v.npc) + ' tự tìm tới');
      if (v.kieu === 'split' && v.nguoi !== undefined) return mk('Chia phe', 'Chia phe: ' + ng(v.nguoi));
      if (v.loai !== undefined && typeof v.diem === 'number') { const lo = ng(v.loai); return mk(lo, lo + ' ' + skFmt(v.diem), v.diem); }
      if (v.moc_toi_da !== undefined || v.quay !== undefined || (v.he_so !== undefined && v.ten !== undefined && v.rent === undefined)) return mk('Tĩnh thất', 'Tĩnh thất' + (v.ten ? ': ' + skViHoa(String(v.ten)) : '') + (typeof v.he_so === 'number' ? ' ×' + String(v.he_so).replace('.', ',') : ''));
      if (v.rent !== undefined && v.ten !== undefined) return mk('Lò', 'Lò: ' + skViHoa(String(v.ten)) + (typeof v.lo === 'number' ? ', lò cấp ' + v.lo : '') + (v.rent ? ' (thuê)' : ''));
    }
    return null;
  }
  // 8.6.2-thu.12: dịch khóa hiệu ứng lạ bằng bảng viết tay (không đoán dấu từ chữ game). SK_GT = giá trị mã → Việt; SK_TS = nhãn tham số; SK_LA = [nhãn, dấu]; SK_LA_FN = hàm riêng trả [nhãn, chữ, dấu]
  // SK_LA_BEGIN
  const SK_GT = { thang: 'thắng', thua: 'thua', giu_duoc: 'giữ được', thanh: 'thành công', collude_enemy: 'cấu kết địch', cover_up: 'che giấu', false_accuse: 'vu cáo', neglect_duty: 'bỏ bê nhiệm vụ', hall: 'điện', cave: 'động phủ', branch: 'chi nhánh', spouse: 'phu thê', elder: 'trưởng lão', guest_elder: 'trưởng lão khách', none: 'không', nhuong: 'nhường', nhan: 'nhận', tuyen: 'tuyển', tha: 'thả', danh: 'đánh', chinh: 'chính đạo', ta: 'tà đạo', cu: 'cũ', gia: 'gia tộc', tong: 'tông', tong_mon: 'tông môn', tien_cu: 'tiến cử', dao_tac: 'đạo tặc', khach: 'khách', dao_lu: 'đạo lữ', doi_phuong: 'đối phương', nguoi_dung_dau: 'người đứng đầu', bat_dau: 'bắt đầu', y: 'y' };
  const SK_TS = { nang: 'nặng', nghe: 'nghề', kin: 'kín', seen: 'bị thấy', dieu: '', cap_bac: 'cấp bậc', ten: '', diem: 'điểm', lo: 'lò cấp', npc: '', bien: '', a: '', b: '', cua: '' };
  const SK_LA = {
    dong_noi_chon: ['Đóng nơi chốn', 0], // chưa chắc nghĩa (d.ts không ghi; giá trị dạng "100 / 200"), hiện nhãn tạm
    nghiep: ['Nghiệp', 'n'], hung_thinh: ['Hưng thịnh thế lực', 's'], hung_thinh_doi_phuong: ['Hưng thịnh bên địch', 'n'], tranh_co_duyen: ['Tranh cơ duyên với kẻ khác', 0],
    nhan_khach_khanh: ['Nhận làm khách khanh', 1], lap_cong: ['Lập công', 's'], lam_ngo_khach_khanh: ['Làm ngơ (khách khanh)', 0], cuop_nop: ['Nộp của cho cướp', -1], luan_dao_moi: ['Mời luận đạo', 0],
    ket_cuc_trieu_dinh: ['Kết cục triều đình', 0], ket_cuc_vay_son: ['Kết cục vây sơn', 0], ket_cuc_dai_chien: ['Kết cục đại chiến', 0], ket_cuc_chien_tranh: ['Kết cục chiến tranh', 0],
    danh_nghe: ['Danh tiếng nghề', 's'], nghia_vu_dem: ['Nghĩa vụ đêm', 0], chi_diem_xong: ['Chỉ điểm xong', 0], gia_nhap_mon_phai: ['Gia nhập môn phái', 0], roi_mon_phai: ['Rời môn phái', 0],
    san_nghiep_dung: ['Dựng sản nghiệp', 0], san_nghiep_thu: ['Thu sản nghiệp', 1], san_nghiep_phi: ['Sản nghiệp tốn phí', -1], mo_quan_ly: ['Mở quản lý', 0], diet_noi_chon: ['Diệt nơi này', -1],
    lap_dong_phu: ['Lập động phủ', 1], truyen_cong: ['Truyền công cho', 0], lap_the_luc: ['Lập thế lực', 0], lap_the_luc_ta: ['Lập thế lực', 0], nghi_su_xong: ['Xong nghị sự', 0], tieng_ac: ['Mang tiếng ác', -1],
    lo_ta_phai: ['Lộ tà phái', -1], phe_ung_vien: ['Theo phe ứng viên', 0], gui_con_vao_tong: ['Gửi con vào tông', 0], cau_vien: ['Cầu viện', 0], tin_vat_toc: ['Tín vật của tộc', 0],
    cong_pha_phu_de: ['Công phá phủ đệ', 0], thu_do_de: ['Thu đồ đệ', 1], kho_tu_sam_hoi: ['Khổ tu sám hối', 0], luyen_che: ['Nơi luyện chế', 0], dinh_phai: ['Định phái', 0], len_tong_chu: ['Lên làm tông chủ', 1],
    tu_thu: ['Tự thú', 0], contest_watch: ['Đại hội: xem', 0], contest_enter: ['Đại hội: dự thi', 0], moi_phai_xong: ['Xong việc mời phái', 0], dot_pha: ['Đột phá', 0], be_quan_tiep: ['Bế quan tiếp', 0], be_quan_thoi: ['Thôi bế quan', 0],
    be_quan_linh_mach: ['Bế quan ở linh mạch', 0], trung_ket: ['Phá đi kết lại (trùng kết)', 0], treo_thuong: ['Treo thưởng', 0], mo_truyen_tong: ['Mở truyền tống', 0], hop_muu: ['Hợp mưu', 0], khach_khanh_tong: ['Khách khanh tông', 0],
    tra_lenh_bai: ['Trả lệnh bài', 0], ban_honor: ['Ban danh hiệu', 1], tu_choi_honor: ['Từ chối danh hiệu', 0], tuyen_gia_chu: ['Tuyển gia chủ', 0], tinh_tam_chua: ['Tĩnh tâm (chưa)', 0], diet_the_luc: ['Diệt thế lực', 0],
    nhan_quoc_su: ['Nhận làm quốc sư', 1], tu_choi_quoc_su: ['Từ chối làm quốc sư', 0], loai_ung_cu: ['Loại ứng cử viên', 0], nhan_ho_toc: ['Nhận hộ tộc', 1], lo_toi_kin: ['Lộ tội kín', -1], nang_an: ['Nâng ấn', 0],
    ti_thi_thang: ['Tỉ thí thắng', 1], ra_tay_chay: ['Ra tay rồi chạy', 0], dai_hoi_dang_ky: ['Đại hội: đăng ký', 0], dai_hoi_ket_qua: ['Đại hội: kết quả', 0], dai_hoi_nhan_thuong: ['Đại hội: nhận thưởng', 1],
    san_yeu: ['Săn yêu', 0], defeat_wild_master: ['Hạ chủ lãnh thổ', 1], cho_mua_thuoc: ['Chờ mùa thuốc', 0], cau_tu: ['Cầu tự', 0], do_ghen: ['Dỗ ghen', 0], do_hoi: ['Dò hỏi', 0],
    mo_kho: ['Mở kho', 0], linh_dien: ['Linh điền', 0], tran_nhan: ['Trận nhãn', 0], bo_dong_phu: ['Bỏ động phủ', -1], pha_linh_dien: ['Phá linh điền', -1], mo_tinh_that: ['Mở tĩnh thất', 0], tra_do_tinh_that: ['Tra đồ tĩnh thất', 0], mo_nhan_su: ['Mở nhân sự', 0],
    chien_su_xong: ['Chiến sự xong', 0], chien_dich_ket: ['Chiến dịch kết', 0], lap_tru: ['Lập trữ', 0], thoi_lam_nguoi_nha: ['Thôi làm người nhà', -1], phan_gia: ['Phân gia', 0], bong_khach_khanh: ['Bổng lộc khách khanh', 0],
    phieu_khach: ['Phiếu khách', 0], phe_tong_chu: ['Phế tông chủ', 0], len_lao_to: ['Lên làm lão tổ', 1], nhap_gia: ['Nhập gia', 0], do_duong: ['Dò đường', 0], ky_uc_kiep_truoc: ['Ký ức kiếp trước', 0], ve_su_mon: ['Về sư môn', 0],
    nghe_chuyen_cu: ['Nghe chuyện cũ', 0], linh_bong_loc: ['Lĩnh bổng lộc', 1], thanh_tich: ['Thành tích', 0], dai_bi_ket_qua: ['Kết quả đại bỉ', 0], sect_realm_contest: ['Tranh suất bí cảnh tông môn', 0],
    chuoc_toi: ['Chuộc tội', 0], xet_an: ['Xét án', 0], tranh_co_duyen_ket: ['Kết tranh cơ duyên', 0],
  };
  const skGtNg = (x) => {
    if (x === true) return 'có'; if (x === false) return 'không'; if (typeof x === 'number') return String(x);
    if (Array.isArray(x)) return x.map(skGtNg).join(' / ');
    if (x && typeof x === 'object') return skGtGf(x);
    const s = String(x ?? '');
    if (/^(item|enemy|npc|world|lore)\./.test(s) || /^\{[^}]*\}$/.test(s)) return skRef(s).t;
    if (SK_GT[s]) return SK_GT[s];
    if (s.length > 2 && (SK_NGUOI[s] || SK_BIEN[s])) return SK_NGUOI[s] || SK_BIEN[s];
    return s.replace(/_/g, ' ');
  };
  function skGtGf(o) {
    return Object.entries(o).filter((p) => p[1] !== null && p[1] !== undefined && p[1] !== false).map(([a, b]) => {
      const lb = SK_TS[a] !== undefined ? SK_TS[a] : a.replace(/_/g, ' ');
      if (b === true) return lb;
      const val = a === 'nghe' && SK_NGHE_TEN[b] ? SK_NGHE_TEN[b].toLowerCase() : skGtNg(b);
      return lb ? lb + ' ' + val : val;
    }).join(', ');
  }
  const skLaRef = (v) => { const t = String(skRef(v).t); return t.replace(/^[^:]{1,30}:\s*/, ''); };
  const SK_LA_FN = {
    lore: (v) => ['Ghi chép', 'Ghi chép: ' + skLaRef(v), 0],
    ket_thuc_the_cuc: (v) => ['Kết thúc thế cục', 'Kết thúc thế cục: ' + skLaRef(v), 0],
    quan_he_the_luc: (v) => ['Quan hệ thế lực', 'Quan hệ thế lực: ' + (v === 'none' ? 'trung lập' : skGtNg(v)), 0],
    the_gioi: (v) => { const t = v && typeof v === 'object' ? Object.entries(v).map(([a, b]) => (SK_CHI_RIENG[a] || a.replace(/_/g, ' ')) + (typeof b === 'number' ? ' ' + skFmt(b) : ': ' + skGtNg(b))).join(', ') : skGtNg(v); return ['Thế giới', 'Thế giới: ' + t, 0]; },
    chi_so_quan_ly: (v) => { if (!v || typeof v !== 'object') return ['Chỉ số thế lực', 'Chỉ số thế lực: ' + skGtNg(v), 0]; const t = Object.entries(v).filter((p) => p[0] !== 'cua').map(([a, b]) => (SK_THE_LUC_CS[a] || a.replace(/_/g, ' ')) + (typeof b === 'number' ? ' ' + skFmt(b) : ': ' + skGtNg(b))).join(', '); return ['Chỉ số thế lực', 'Chỉ số thế lực: ' + t + (v.cua !== undefined ? ' (' + skGtNg(v.cua) + ')' : ''), 0]; },
    pham_quy: (v) => { if (!v || typeof v !== 'object') return ['Phạm quy', 'Phạm quy: ' + skGtNg(v), -1]; const ex = []; if (v.kin) ex.push('kín'); if (v.seen) ex.push('bị thấy'); if (v.nang !== undefined) ex.push('nặng ' + v.nang); return ['Phạm quy', 'Phạm quy: ' + (v.dieu !== undefined ? skGtNg(v.dieu) : '') + (ex.length ? ' (' + ex.join(', ') + ')' : ''), -1]; },
    tao_thien_tai: () => ['Sinh đứa trẻ thiên tài', 'Sinh ra đứa trẻ thiên tài', 1],
    be_quan: (v) => (v && typeof v === 'object' && v.song_tu ? ['Song tu', 'Bế quan song tu' + (v.npc !== undefined ? ' với ' + skGtNg(v.npc) : ''), 0] : ['Bế quan', 'Bế quan' + (v && typeof v === 'object' && Object.keys(v).length ? ': ' + skGtGf(v) : ''), 0]),
    song_tu: (v) => ['Song tu', 'Song tu' + (typeof v === 'string' && v ? ' với ' + skGtNg(v) : ''), 0],
    npc_hoa_giai: (v) => ['Hòa giải', 'Hòa giải ' + (v && v.a !== undefined ? skGtNg(v.a) : '?') + ' và ' + (v && v.b !== undefined ? skGtNg(v.b) : '?'), 1],
    npc_trong_thuong: (v) => ['Trọng thương', skGtNg(v) + ' trọng thương', -1],
    luyen_che: (v) => ['Nơi luyện chế', 'Nơi luyện chế' + (v && typeof v === 'object' && Object.keys(v).length ? ': ' + skGtGf(v) : ''), 0],
    ghe_noi_con: (v) => ['Ghé nơi con hải tộc', 'Ghé nơi con hải tộc' + (typeof v === 'string' && v ? ': ' + skNoiTen(v) : ''), 0],
    vuot_bien: (v) => ['Vượt biển', 'Vượt biển' + (typeof v === 'string' && v ? ': ' + skNoiTen(v) : ''), 0],
  };
  function skHuLa(k, v, e, dk) {
    if (SK_HU[k]) return null;
    const a = SK_LA[k], fn = SK_LA_FN[k];
    if (!a && !fn) return null;
    const so = typeof v === 'number' ? v : v && typeof v === 'object' && !Array.isArray(v) ? skSo(v) : null;
    let nhan, txt, h = 0;
    if (fn) { const r = fn(v, e); nhan = r[0]; txt = r[1]; h = r[2] || 0; }
    else {
      nhan = a[0]; h = a[1] || 0;
      const rong = v === true || v === null || v === undefined || v === '' || (v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length);
      txt = nhan + (typeof v === 'number' ? ' ' + (h === 's' || h === 'n' ? skFmt(v) : v) : rong ? '' : ': ' + skGtNg(v));
    }
    return [{ key: k, nhom: 'khac', nhan, so, ct: '', loi: skSign(h, so), dk, e, txt }];
  }
  // SK_LA_END
  // 8.6.2-thu.11: tên cảnh (SceneDef không có tên trong d.ts): dùng ten / tieu_de nếu def có, không thì dựng từ id (viết hoa đầu từ); còn toàn chữ không dấu thì gắn tho cho Kiểm chữ thô
  function skTenCanh(sid, sc) {
    const ten = sc && (sc.ten || sc.tieu_de); if (typeof ten === 'string' && ten) return { ten: tcClean(ten), tho: false };
    const t = skViHoa(String(sid).replace(/^[a-z]+\./, ''), true).replace(/(^|\s)\S/g, (m) => m.toUpperCase());
    const tho = /^[\x00-\x7f]*$/.test(t) && /[a-z]{3,}/i.test(t);
    // 8.6.2-thu.12: tên cảnh còn thô thì nối 30 ký tự đầu lời dẫn để người đọc nhận ra cảnh nào, và không tính là chữ thô
    if (tho && sc && typeof sc.text === 'string') { const dan = tcClean(sc.text.replace(/<[^>]*>/g, '')).slice(0, 30).trim(); if (dan) return { ten: 'Cảnh ' + t + ' — ' + dan + '…', tho: false }; }
    return { ten: 'Cảnh ' + t, tho };
  }
  // Một hiệu ứng → 0..n mục { key, nhom, nhan, so, ct, loi, dk, e, ref, unk }.
  function skItems(k, v, e, dk, def, vars) {
    if (SK_BO.has(k) || SK_CHU.has(k) || k === 'goto_scene') return [];
    if (k === 'stat' && v && typeof v === 'object') {
      return Object.entries(v).filter((p) => typeof p[1] === 'number').map(([s, n]) => ({ key: 'stat.' + s, nhom: SK_CHISO[s] && s !== 'tam_ma' ? s : 'khac', nhan: SK_CHISO[s] || tcWord(s.replace(/_/g, ' ')), so: n, ct: '', loi: Math.sign(n), dk, e, txt: (SK_CHISO[s] || s) + ' ' + skFmt(n) }));
    }
    { const r = skHuRieng(k, v, e, dk); if (r) return r; }
    { const r = skHuLa(k, v, e, dk); if (r) return r; }
    const h = SK_HU[k];
    if (!h) { skGoiLoi.add(k); return [{ key: k, nhom: 'khac', nhan: k.replace(/_/g, ' '), so: skSo(v), ct: skViHoa(skStr(v)), loi: 0, dk, e, unk: true, tho: true, thoLy: 'khóa lạ: ' + k + (v && typeof v === 'object' && !Array.isArray(v) ? ' {' + Object.keys(v).join(', ') + '}' : ''), txt: (() => { const t = skDkVi(k, v), p = skViHoa(k); return t.startsWith(p) ? k.replace(/_/g, ' ') + t.slice(p.length) : t; })() }]; } // thu.12: tên khóa lạ giữ không dấu thay vì đoán dấu sai // thu.29: Việt hóa hiệu ứng lạ
    const so = skSo(v);
    let ct = '', ref = null;
    if (h[0] === 'vat' || k === 'remove_item' || k === 'ban' || k === 'mat_kho') {
      const r = skRef(v, def, vars); ct = r.t; if (r.k) ref = r;
      const nn = v && typeof v === 'object' && typeof v.so === 'number' ? v.so : typeof e.so === 'number' ? e.so : 1; if (nn !== 1) ct += ' ×' + nn;
      if (k === 'doi' && v && typeof v.gia === 'number') ct += ' (giá ' + v.gia + ')';
      if (k === 'mat_kho' && typeof v === 'number') ct = Math.round(v * 100) + '% kho';
      if (k === 'ban' && v && v.so === 'het') ct += ' (hết)';
    } else if (k === 'linh_thach') ct = v && typeof v === 'object' && typeof v.bac === 'number' ? 'tùy cấp việc' : ''; // thu.29: số thật tính lúc vẽ (skThat)
    else if (k === 'tu_vi' && typeof v === 'number') ct = Math.abs(v) < 1 ? '(tỉ lệ)' : '';
    else if (k === 'tu_luyen' && v && typeof v === 'object') ct = (v.nam !== undefined ? v.nam + ' năm' : '') + (v.he_so ? ' hệ số ' + String(v.he_so).replace('.', ',') : '');
    else if (k === 'combat' || k === 'tu_chien') {
      if (k === 'combat') { const r = skRef(v, def, vars); ct = r.t; if (r.k) ref = r; if (Array.isArray(e.kem) && e.kem.length) ct += ' + ' + e.kem.map((x) => skRef(x, def, vars).t + (x && x.so > 1 ? ' ×' + x.so : '')).join(', '); ct += e.uu_the === 'ta' ? ' (ta ra tay trước)' : e.uu_the === 'dich' ? ' (địch ra tay trước)' : ''; if (e.muc === 'tinh_anh') ct += ' [tinh anh]'; }
    } else if (k === 'npc_relation' && v && typeof v === 'object') ct = skRef(v.npc, def, vars).t;
    else if (k === 'nhan_vat_chi' && v && typeof v === 'object') { const mc = v.muc === undefined ? '' : String(v.muc); const mt = { bi_mat: 'bí mật', gap: 'tính tình', tinh: 'tính tình', chet: 'chết' }[mc] || (/^menh_do/.test(mc) ? 'mệnh đồ' + (mc.indexOf('.') > 0 ? ' (' + skViHoa(mc.slice(mc.indexOf('.') + 1)) + ')' : '') : skViHoa(mc)); ct = skRef(v.npc, def, vars).t + (mt ? ' – ' + mt : ''); }
    else if (k === 'npc_dau_hieu') { const nguoi = skRef(v, def, vars).t; return [{ key: k, nhom: h[0], nhan: h[1], so: null, ct: nguoi, loi: 0, dk, e, ref: null, txt: nguoi.charAt(0).toUpperCase() + nguoi.slice(1) + ' lộ dấu hiệu' }]; }
    else if (k === 'danh_vong' || k === 'danh_vong_lap') ct = v && typeof v === 'object' && v.nuoc !== undefined ? '(nước)' : '';
    else if (k === 'hang') ct = v && typeof v === 'object' && v.tang !== undefined ? 'tới tầng ' + v.tang : v && v.so !== undefined ? '+' + v.so + ' lượt' : '';
    else if (k === 'goto_encounter') { const a = [].concat(v).map((x) => (x && typeof x === 'object' ? x.id || x.encounter : x)).filter(Boolean); ct = a.length > 1 ? a.length + ' khả năng' : a[0] ? (C().encounters.get(a[0]) ? tcClean(C().encounters.get(a[0]).ten) : String(a[0])) : ''; return [{ key: k, nhom: h[0], nhan: h[1], so: null, ct, loi: 0, dk, e, ref: null, txt: h[1] + ': ' + ct, gotoIds: a }]; }
    else if (k === 'start_chain' || k === 'advance_chain' || k === 'fail_chain') { let t = null; try { const ch = C().chains.get(String(v)) || C().chains.get('chain.' + String(v).replace(/^chain\./, '')); if (ch && ch.ten) t = tcClean(ch.ten); } catch (er) { t = null; } ct = t || skViHoa(String(v).replace(/^chain\./, '')); }
    else if (k === 'plant_seed' || k === 'phuc_phan') ct = v && typeof v === 'object' ? [v.loai || v.nhom ? '“' + skViHoa(String(v.loai || v.nhom).replace(/^[a-z]+\./, '')) + '”' : '', v.cua_so_nam ? 'ứng trong ' + [].concat(v.cua_so_nam).join('–') + ' năm' : ''].filter(Boolean).join(', ') : '';
    else if (k === 'ghi_thu' || k === 'giai_thu') ct = v && typeof v === 'object' ? skRef(v.the_luc, def, vars).t : '';
    else if (typeof v === 'object' && !(so !== null && ['cong_hien', 'tho_nguyen'].includes(k))) ct = v && !Array.isArray(v) ? Object.entries(v).map(([a, b]) => skDkVi(a, b)).join(', ') : skStr(v);
    else if (typeof v === 'string') ct = skRef(v, def, vars).t;
    const loi = skSign(h[2], so);
    const sv = so !== null && (h[2] === 's' || h[2] === 'n') && (typeof v === 'number' || ['cong_hien', 'npc_relation'].includes(k) || (k === 'tho_nguyen')) ? ' ' + skFmt(so) : '';
    const txt = h[1] + sv + (ct ? (ct[0] === '(' ? ' ' : ': ') + ct : '');
    return [{ key: k, nhom: h[0], nhan: h[1], so, ct, loi, dk, e, ref, txt }];
  }
  function skNhanh(effs, def, vars) {
    const o = { items: [], chu: [], goto: [] };
    skWalk(effs, (k, v, e, dk) => {
      if (SK_CHU.has(k)) { const s = k === 'say' ? (v && v.text) : v; if (typeof s === 'string') o.chu.push(s); return; }
      if (k === 'goto_scene') { if (typeof v === 'string') o.goto.push({ id: v, dk }); return; }
      for (const it of skItems(k, v, e, dk, def, vars)) o.items.push(it);
    });
    return o;
  }
  function skLc(ch, i, def, vars) {
    const nh = { chung: skNhanh(ch.effects, def, vars), thanh: skNhanh(ch.success, def, vars), nua: skNhanh(ch.partial, def, vars), bai: skNhanh(ch.failure, def, vars) };
    const all = [nh.chung, nh.thanh, nh.nua, nh.bai];
    const items = all.flatMap((b) => b.items);
    return { i, capViec: ch.cap_viec, text: ch.text, requires: ch.requires, hien: ch.hien_khi, hidden: ch.hidden, check: ch.check || null, coNua: !!ch.partial, xacNhan: !!ch.xac_nhan, nh, items,
      coTran: items.some((x) => x.key === 'combat' || x.key === 'tu_chien'), coXau: items.some((x) => x.loi < 0 && x.nhom !== 'tran') || (!!ch.check && nh.bai.items.some((x) => x.loi < 0)), goto: all.flatMap((b) => b.goto.map((g) => g.id)) };
  }
  // Phân tích một sự kiện. `vars` (tùy chọn): biến đã chốt của sự kiện đang mở, để ghi đúng tên vật / địch.
  function skPhanTich(def, vars) {
    const a = { id: def.id, def, ten: tcClean(def.ten || def.id), kind: def.kind, noi: ((def.tags && def.tags.noi) || []).slice(), cg: def.tags && Array.isArray(def.tags.canh_gioi) ? def.tags.canh_gioi : null, qg: (def.tags && def.tags.quoc_gia) || null,
      weight: def.weight, limits: def.limits || {}, hoiNam: def.hoi_nam || 0, mot: def.kind === 'bi_canh' || !!def.mat_bi, nhom: new Set(), nhomTot: new Set(), chiSo: new Set(), coTran: false, coXau: false, chu: [] };
    a.lc = (def.choices || []).map((ch, i) => skLc(ch, i, def, vars));
    a.scenes = {};
    for (const [sid, sc] of Object.entries(def.scenes || {})) if (sc) a.scenes[sid] = { ...skTenCanh(sid, sc), text: sc.text, lc: (sc.choices || []).map((ch, i) => skLc(ch, i, def, vars)) };
    for (const l of a.lc.concat(...Object.values(a.scenes).map((s) => s.lc))) {
      if (l.check && l.check.chi_so) a.chiSo.add(l.check.chi_so);
      if (l.coTran) a.coTran = true;
      if (l.coXau) a.coXau = true;
      for (const it of l.items) { a.nhom.add(it.nhom); if (it.loi > 0) a.nhomTot.add(it.nhom); if (it.key === 'start_chain' || it.key === 'advance_chain' || it.key === 'fail_chain') a.chuoi = true; }
      for (const b of Object.values(l.nh)) a.chu.push(...b.chu);
    }
    return a;
  }
  // Chỉ mục cho cả Map sự kiện: dựng một lần, cache theo C() như tcBuild.
  // thu.34: tách phần xử lý một sự kiện (skIndexMot) để skIndexLo dựng theo lô, không đứng hình lúc bấm tab Sự Kiện.
  function skIndexMot(X, def) {
    {
      let a; try { a = skPhanTich(def); } catch (e) { X.loi++; return; }
      a.kTen = fold(a.ten);
      // 8.6.2-thu.14: sự kiện ẩn (def.an: bản đồ không lộ tên; def.mat_bi: mật bí của nơi chốn). kId để gõ id tìm được; kAn để gõ "ẩn", "mật bí", "bất thường" ra.
      a.an = !!def.an; a.matBi = !!def.mat_bi;
      a.kId = fold(String(a.id)) + ' ' + fold(String(a.id)).replace(/_/g, ' ');
      a.kAn = a.an || a.matBi ? 'su kien an mat bi bat thuong co gi do bat thuong' : '';
      const tx = [def.text, ...(def.text_theo || []).map((t) => t && t.text)];
      for (const l of a.lc.concat(...Object.values(a.scenes).map((s) => s.lc))) { tx.push(l.text); for (const it of l.items) tx.push(it.txt); }
      for (const s of Object.values(a.scenes)) tx.push(s.text);
      tx.push(...a.chu);
      a.kNd = fold(tx.filter((x) => typeof x === 'string').join(' \n ').replace(/\{[^}]*\}/g, ' '));
      a.tx = tx.filter((x) => typeof x === 'string').join(' ').replace(/\{[^}]*\}/g, '…').replace(/\s+/g, ' ');
      a.dm = null;
      X.list.push(a); X.byId.set(a.id, a);
      for (const n of a.noi) X.noi.add(n); X.kinds.add(a.kind); if (a.qg) [].concat(a.qg).forEach((q) => X.qg.add(q));
    }
  }
  const skXMoi = (Cc) => ({ src: Cc, list: [], byId: new Map(), noi: new Set(), kinds: new Set(), qg: new Set(), loi: 0 });
  function skIndex() {
    const Cc = C();
    if (S.skx && S.skx.src === Cc) return S.skx;
    const X = skXMoi(Cc);
    for (const def of Cc.encounters.values()) skIndexMot(X, def);
    S.skx = X;
    return X;
  }
  function skIndexLo(onP) {
    const Cc = C();
    if (S.skx && S.skx.src === Cc) return Promise.resolve(S.skx);
    if (S.skxP && S.skxP.src === Cc) { if (onP) S.skxP.cbs.push(onP); return S.skxP.p; }
    const job = { src: Cc, cbs: onP ? [onP] : [] };
    job.p = new Promise((ok) => {
      const defs = [...Cc.encounters.values()], X = skXMoi(Cc); let i = 0;
      const buoc = () => {
        if (C() !== Cc) { S.skxP = null; ok(skIndex()); return; } // dữ liệu đổi giữa chừng: dựng lại một mạch cho chắc
        if (i === 0) { let xong = true; try { xong = skViBuoc(); } catch (e) { /* bỏ qua */ } if (xong) i = 1; } // học chữ có dấu: nhiều lô nhỏ
        else { const t0 = Date.now(); while (i <= defs.length && Date.now() - t0 < 40) { skIndexMot(X, defs[i - 1]); i++; } }
        job.cbs.forEach((f) => { try { f(Math.max(0, Math.min(i - 1, defs.length)), defs.length); } catch (e) { /* bỏ qua */ } });
        if (i > defs.length) { S.skx = X; S.skxP = null; ok(X); return; }
        setTimeout(buoc, 0);
      };
      setTimeout(buoc, 0);
    });
    S.skxP = job;
    return job.p;
  }
  function skTiLe(chk, c) {
    if (!chk || !has('checkChance')) return null;
    try {
      const p = S.core.checkChance(c, chk); if (!Number.isFinite(p)) return null;
      const o = { p, pp: 0, chi: null, kho: null };
      try { if (has('partialChance')) { const q = S.core.partialChance(p); if (Number.isFinite(q)) o.pp = q; } } catch (e) { /* bỏ qua */ }
      try { if (has('chiSoHieuDung')) { const q = S.core.chiSoHieuDung(c, chk); if (Number.isFinite(q)) o.chi = q; } } catch (e) { /* bỏ qua */ }
      try { if (has('doKho')) { const q = S.core.doKho(c, chk); if (Number.isFinite(q)) o.kho = q; } } catch (e) { /* bỏ qua */ }
      return o;
    } catch (e) { return null; }
  }
  const SK_LV = { an_toan: [0, 0.97], ngang_suc: [1, 0.85], hiem: [3, 0.45], tu_dia: [8, 0.15], unknown: [2, 0.6] };
  function skRuiRo(it, c) {
    if (!has('revealedCombatRisk') || !it.e) return null;
    try { const r = S.core.revealedCombatRisk(c, it.e.combat, it.e); return r || null; } catch (e) { return null; }
  }
  function skGia(id, c) { try { return S.core.giaBan ? S.core.giaBan(c, id, undefined, 0) : Math.round(((C().items.get(id) || {}).gia || 0) * 0.6); } catch (e) { return Math.round(((C().items.get(id) || {}).gia || 0) * 0.6); } }
  const SK_CHI_SO_NHOM = new Set(['dao_tam', 'can_cot', 'khi_van', 'than_thuc', 'ngo_tinh', 'than_phap']);
  // Điểm kỳ vọng của một danh sách mục (một nhánh). pThang: xác suất thắng trận trong nhánh (mục có `if: won` nhân theo đó).
  function skDiemNhanh(b, c, ts, rr) {
    let d = 0; const pT = rr ? rr.p : 0.6;
    for (const it of b.items) {
      let w = it.dk ? it.dk.p : 1;
      if (it.dk && it.dk.nh === 'won') w *= pT; else if (it.dk && it.dk.nh === 'lost') w *= 1 - pT; else if (it.dk && it.dk.nh === 'fled') w *= 0.1;
      else if (it.dk && it.dk.text && !SK_TRAN[it.dk.nh]) w *= 0.7; // điều kiện chưa rõ: giảm trọng số
      let v = 0;
      if (it.nhom === 'vat') { if (it.ref && it.ref.k === 'v') v = skGia(it.ref.id, c) * (it.e && it.e.so > 1 ? it.e.so : 1) * ts.vat; }
      else if (it.nhom === 'linh_thach' && it.key === 'linh_thach' && skThat(it, c, null)) v = skThat(it, c, null).n * ts.linh_thach; // thu.29: số thật
      else if (it.nhom === 'linh_thach') v = (it.key === 'linh_thach' && it.so !== null ? ((has('linhThachBac') ? (() => { try { return S.core.linhThachBac(c.run.nhanVat.canhGioi || 0, Math.abs(it.so)); } catch (e) { return 10 * Math.abs(it.so); } })() : 10 * Math.abs(it.so)) * Math.sign(it.so)) : 0) * ts.linh_thach;
      else if (it.nhom === 'tu_vi') v = (it.so !== null ? it.so : 0) * ts.tu_vi;
      else if (SK_CHI_SO_NHOM.has(it.nhom)) v = (it.so || 0) * (ts[it.nhom] ?? 30);
      else if (it.nhom === 'tam_ma') v = it.key === 'tam_ma' || it.key === 'nghiep' ? -(it.so || 0) * ts.tam_ma : ts.tam_ma;
      else if (it.nhom === 'tho_nguyen') v = (it.so || 0) * ts.tho_nguyen;
      else if (it.key === 'injury') v = -(it.so || 1) * ts.thuong;
      else if (it.key === 'remove_item') { v = it.ref && it.ref.k === 'v' ? -skGia(it.ref.id, c) * ts.vat : 0; }
      else if (it.nhom === 'cong_phap') v = ts.cong_phap;
      else if (it.key === 'combat') v = -(rr ? rr.pen : 2) * ts.tran;
      d += v * w;
    }
    return d;
  }
  function skDiemLc(a, lc, c, ts, depth) {
    const nh = lc.nh, cuCap = c ? c.capViec : undefined; if (c && lc.capViec !== undefined) c.capViec = lc.capViec; // thu.29: linh thạch theo cấp việc của lựa chọn
    const cb = lc.items.find((x) => x.key === 'combat'); let rr = { p: 0.6, pen: 2 };
    if (cb) { const r = skRuiRo(cb, c); const lv = SK_LV[(r && r.level) || 'unknown'] || SK_LV.unknown; rr = { p: lv[1], pen: lv[0], level: r && r.level }; }
    let d = skDiemNhanh(nh.chung, c, ts, rr);
    let tl = null;
    if (lc.check) {
      tl = skTiLe(lc.check, c);
      const p = tl ? tl.p : 0.5, pp = tl && lc.coNua ? tl.pp : 0;
      d += p * skDiemNhanh(nh.thanh, c, ts, rr) + pp * skDiemNhanh(nh.nua, c, ts, rr) + (1 - p - pp) * skDiemNhanh(nh.bai, c, ts, rr);
    } else { d += skDiemNhanh(nh.thanh, c, ts, rr) + skDiemNhanh(nh.bai, c, ts, rr); }
    if (lc.goto.length && depth < 3) {
      let best = null;
      for (const g of lc.goto) { const sc = a.scenes[g]; if (!sc || !sc.lc.length) continue; const v = Math.max(...sc.lc.map((l) => skDiemLc(a, l, c, ts, depth + 1).d)); if (best === null || v > best) best = v; }
      if (best !== null) d += 0.7 * best;
    }
    if (c) c.capViec = cuCap;
    return { d, tl, rr };
  }

  const skF0 = () => ({ q: '', ten: true, nd: true, nhom: [], du: false, kind: '', noi: '', qg: '', cg: '', hop: null, chi: '', tran: '', xau: false, an: false, gh: '', vat: '', sort: 'ten', n: 40, focus: null });
  S.tcs.tce = S.tcs.tce || skF0();
  // 7.13.0-thu.29: số THẬT game sẽ cộng. Tu vi sự kiện `tu_vi: n` = n × TU_VI_MOI_NAM × HE_SO_TU_VI_SU_KIEN × tốc độ tu (tocDoTuLuyen);
  // linh thạch = soLinhThachThuong(ctx, v) với cấp việc của lựa chọn (`cap_viec`), đã nhân độ khó như game. Thiếu hàm → null (giữ số gốc).
  function skThat(it, c, lc) {
    if (!c || !it || !it.e || !S.core) return null;
    const raw = it.e[it.key];
    try {
      if (it.key === 'tu_vi' && typeof raw === 'number') {
        const a = Number(S.core.TU_VI_MOI_NAM), b = Number(S.core.HE_SO_TU_VI_SU_KIEN); if (!(a > 0 && b > 0)) return null;
        let sp = NaN; try { if (has('tocDoTuLuyen')) sp = Number(S.core.tocDoTuLuyen(c.run.nhanVat, C())); } catch (e) { sp = NaN; }
        return Number.isFinite(sp) && sp > 0 ? { n: raw * a * b * sp, ghi: 'theo tốc độ tu hiện tại ×' + (Math.round(sp * 100) / 100).toString().replace('.', ',') } : { n: raw * a * b, ghi: 'chưa nhân tốc độ tu' };
      }
      if (it.key === 'linh_thach' && raw !== undefined && has('soLinhThachThuong')) {
        const cu = c.capViec; if (lc && lc.capViec !== undefined) c.capViec = lc.capViec;
        let n; try { n = Number(S.core.soLinhThachThuong(c, raw)); } finally { c.capViec = cu; }
        return Number.isFinite(n) ? { n, ghi: raw && typeof raw === 'object' ? 'theo cấp của việc này' : '' } : null;
      }
    } catch (e) { return null; }
    return null;
  }
  /* (Trợ Lý Gọn: đã bỏ) */

  const SK_QG_FIX = { luong: 'Lương', minh: 'Minh', thinh: 'Thịnh', ung: 'Ứng', viem: 'Viêm' };
  const skQgTen = (q) => { try { const t = ctx().world.tenQuocGia(q); if (t) return tcWord(t); } catch (e) { /* bỏ qua */ } return SK_QG_FIX[q] || tcWord(String(q).replace(/_/g, ' ')); };

  // ═════════════════════════ SỰ KIỆN: Ô NỔI SOI SỰ KIỆN ═════════════════════════
  // Khi đang mở một sự kiện: mỗi lựa chọn cho gì, thất bại bị gì, tỉ lệ thật của bạn, ★ nên chọn. Chỉ ĐỌC (encounterView + readCtx); không bấm chọn hộ, không gieo xúc xắc.
  function skLuaChonHienTai(c, def, ac) { // lựa chọn đang hiện của sự kiện: hỏi lõi game, không có thì lấy theo cảnh
    let defCh = null;
    if (has('currentChoices')) { try { defCh = S.core.currentChoices(c, def, c.enc || ac); } catch (e) { defCh = null; } }
    if (!Array.isArray(defCh)) defCh = ac.scene && def.scenes && def.scenes[ac.scene] ? def.scenes[ac.scene].choices : def.choices;
    return defCh;
  }
  // Game 0.3.1a xáo mảng choices của view nhưng vc.index vẫn là số thứ tự gốc: ghép theo index, không ra thì theo chữ (chữ trong def có thể chứa {biến}); trả chỉ số trong defCh hoặc -1.
  const skNt = (x) => String(x ?? '').replace(/\s+/g, ' ').trim();
  function skGhepCh(defCh, vc) {
    if (!Array.isArray(defCh) || !vc) return -1;
    if (Number.isInteger(vc.index) && defCh[vc.index]) return vc.index; // 8.10.1-thu.2: ChoiceView.index là số thứ tự gốc trong YAML (game chỉ xáo mảng choices): ghép theo index trước, chữ chỉ để dự phòng
    const t = skNt(vc.text); if (!t) return -1;
    let ds = []; defCh.forEach((ch, j) => { if (ch && skNt(ch.text) === t) ds.push(j); });
    if (!ds.length) defCh.forEach((ch, j) => {
      const d = skNt(ch && ch.text); if (!d || !/\{[^}]*\}/.test(d)) return;
      try { if (new RegExp('^' + d.split(/\{[^}]*\}/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.+?') + '$').test(t)) ds.push(j); } catch (e) { /* bỏ qua */ }
    });
    if (!ds.length) return -1;
    return ds.length === 1 ? ds[0] : (ds.includes(vc.index) ? vc.index : ds[0]);
  }
  // Hai chỗ cắm có thể mount trước khi lõi game (S.core) được nối (chưa mở Tool): nối rồi vẽ lại.
  function skCoreSan(redo) {
    if (S.core) return true;
    try { if (!S.coreP) S.coreP = loadCore(() => {}).then((k) => { S.core = k; return k; }, (e) => { S.coreP = null; throw e; }); S.coreP.then(redo, () => {}); } catch (e) { /* bỏ qua */ }
    return false;
  }
  function soiTinh(redo) {
    if (!SKC.soi.on) return { idle: 'Ô Soi Sự Kiện đang tắt. Bật lại ở tab Tra Cứu → Sự Kiện (hàng tùy chọn dưới bộ lọc).' };
    if (!skCoreSan(redo)) return { idle: 'Đang nối lõi game…' };
    const g = G(), run = g.state && g.state.run, ac = run && run.active;
    if (!ac || ac.done) return { idle: 'Chưa gặp sự kiện nào. Khi bạn mở một sự kiện, Tool hiện ở đây mỗi lựa chọn cho gì, mất gì, tỉ lệ bao nhiêu.' };
    if (typeof g.encounterView !== 'function') return { idle: 'Game API thiếu encounterView, không soi được.' };
    const v = g.encounterView(); if (!v) return { idle: 'Chưa gặp sự kiện nào.' };
    const def = C().encounters.get(v.id); if (!def) return { idle: 'Sự kiện ' + esc(v.id) + ' không có trong dữ liệu game.' };
    if (v.kind === 'cua_hang') return { idle: 'Cửa hàng: không soi (là mua bán, không phải lựa chọn có thưởng phạt).' };
    const vars = ac.vars || {}, a = skPhanTich(def, vars), c = ctx(), thuc = !!SKC.soi.thuc;
    const defCh = skLuaChonHienTai(c, def, ac);
    const rows = [], vcs = v.choices || [], gh = vcs.map((vc) => skGhepCh(defCh, vc)), theoIdx = !gh.some((j) => j >= 0); // 8.10.1-thu.2: skGhepCh ghép index trước; theoIdx chỉ khi cả index lẫn chữ đều không ra (lúc đó rows rỗng)
    for (let q = 0; q < vcs.length; q++) {
      const vc = vcs[q], j = theoIdx ? vc.index : gh[q], ch = defCh && j >= 0 ? defCh[j] : null; if (!ch) continue;
      const lc = skLc(ch, j, def, vars);
      let r; try { r = skDiemLc(a, lc, c, SKC.ts, 0); } catch (e) { r = { d: 0, tl: null, rr: null }; }
      rows.push({ vc, lc, r, d: thuc ? 0 : r.d });
    }
    const mot = a.mot;
    const ok = rows.filter((x) => x.vc.available);
    let best = null;
    return { v, def, a, rows, mot, best, thuc, c, theoIdx: theoIdx && vcs.length > 0 };
  }

  // Nghe ngay khi nạp (không cần mở Tool): chụp dự đoán mỗi khi state đổi, ghi khi game báo đã chọn.
  /* (Trợ Lý Gọn: đã bỏ) */

  // ═════════════════════════ SỰ KIỆN: AUTO SỰ KIỆN (7.13.0-thu.27) ═════════════════════════
  // Bật ở ô nổi Soi Sự Kiện (mặc định tắt). Khi hộp sự kiện chờ chọn: chọn lựa chọn có điểm kỳ vọng cao nhất (trọng số tab Sự Kiện).
  // Chốt an toàn: không tự chọn ở nơi "chỉ chọn một" (bí cảnh, mật bí), bỏ lối có trận trừ trận game báo an toàn, điểm tốt nhất ≤ 0
  // thì để người chơi chọn; Auto Săn Yêu / Buôn Bán đang chạy thì nhường. Chỉ bấm bằng lệnh game choose(index).
  const SKAUTO = { key: '', log: [], tong: 0 };
  function skAutoGhi(s) { SKAUTO.log.push(s); if (SKAUTO.log.length > 20) SKAUTO.log.shift(); try { console.info('[vkx auto sự kiện] ' + s); } catch (e) { /* bỏ qua */ } }
  // 7.14.0-thu.4: sửa "lúc chạy lúc không". Trước: (1) cần S.core mà không tự nối lõi (lõi chỉ nối khi mở bảng Tool / ô Soi vẽ), (2) ghi dấu "đã xét" trước khi
  // xét xong, nên lần đầu lõi chưa sẵn là kẹt tới khi game đổi trạng thái (tắt / bật lại thì xóa dấu nên chạy ngay). Nay: tự nối lõi, chỉ ghi dấu khi đã quyết,
  // lỗi tạm thì thử lại sau 1,5 giây; thêm nhịp kiểm 4 giây (chỉ đọc vài trường state) phòng khi sự kiện mở mà game không bắn subscribe.
  // skAutoChon: chỉ quyết, không bấm. Trả { tam } (lỗi tạm, thử lại), { bo, msg } (để người chơi chọn), { vc, lc, d, ten } (nên chọn).
  function skAutoChon(ac) {
    if (!S.core) { skCoreSan(() => skAutoHen(300)); return { tam: true }; }
    let t; const on0 = SKC.soi.on; SKC.soi.on = true; try { t = soiTinh(() => {}); } catch (e) { return { tam: true }; } finally { SKC.soi.on = on0; } // không cần bật ô nổi
    if (!t) return { tam: true };
    if (t.idle) return /lõi/i.test(String(t.idle)) ? { tam: true } : { bo: true, msg: '' };
    const ten = tcClean(t.v.ten || t.def.ten || t.def.id);
    if (t.v.kind && t.v.kind !== 'su_kien') return { bo: true, msg: '' };
    if (t.theoIdx) return { bo: true, msg: '“' + ten + '”: không nhận ra lựa chọn (game đổi?), để bạn tự chọn.' }; // 8.10.1-thu.2: cả index lẫn chữ đều không khớp def thì không bấm // chỉ sự kiện thường: không đụng tu luyện, đột phá, trận, tiệm, bí cảnh
    // 7.17.4-thu.43: tùy chọn ở tab Tự Động → Auto Sự Kiện (SKC.au)
    const au = SKC.au || {}, bq = Array.isArray(au.boQua) ? au.boQua : [];
    if (bq.includes(ac.id) || bq.includes(t.def.id)) return { bo: true, msg: '“' + ten + '”: nằm trong danh sách bỏ qua, để bạn tự chọn.' };
    if (t.mot && au.mot !== 'co') return { bo: true, msg: '“' + ten + '”: chỉ chọn được một lối, để bạn tự chọn.' };
    if (SKAUTO.id !== ac.id) { SKAUTO.id = ac.id; SKAUTO.dem = 0; }
    const maxN = Math.max(1, Math.floor(Number(au.max)) || 4);
    if (SKAUTO.dem >= maxN) return { bo: true, msg: '“' + ten + '”: đã tự chọn ' + maxN + ' lần trong cùng sự kiện, nhường bạn chọn tiếp (tránh lặp).' };
    const lvOf = (x) => (x.vc.risk && x.vc.risk.level) || '';
    const an = (x) => !x.lc.coTran || (au.coTran === 'khong' ? false : au.coTran === 'ngang' ? (lvOf(x) === 'an_toan' || lvOf(x) === 'ngang_suc') : lvOf(x) === 'an_toan');
    // game 28/11/2026: né lựa chọn cộng nghiệp (nghiệp > 0 ở bất kỳ nhánh nào: luôn / thành / nửa vời / bại)
    const coNghiep = (x) => [x.lc.nh.chung, x.lc.nh.thanh, x.lc.nh.nua, x.lc.nh.bai].some((b) => b && (b.items || []).some((it) => it.key === 'nghiep' && !(typeof it.so === 'number' && it.so <= 0)));
    const cand0 = t.rows.filter((x) => x.vc.available && an(x));
    const cand = (au.neNghiep !== false ? cand0.filter((x) => !coNghiep(x)) : cand0).sort((x, y) => (y.r.d || 0) - (x.r.d || 0));
    if (!cand.length) return { bo: true, msg: cand0.length ? '“' + ten + '”: mọi lựa chọn đều cộng nghiệp, để bạn tự chọn.' : '“' + ten + '”: không có lối nào hợp tùy chọn giao chiến, để bạn tự chọn.' };
    const ng = Number.isFinite(Number(au.nguong)) ? Number(au.nguong) : 0;
    let best = cand[0];
    if (!t.mot && !((best.r.d || 0) > ng)) return { bo: true, msg: '“' + ten + '”: không lối nào có lợi rõ (điểm tốt nhất ' + (Math.round((best.r.d || 0) * 10) / 10) + ', ngưỡng ' + ng + '), để bạn tự chọn.' };
    if (au.kieu === 'antoan' && !t.mot) { // trong các lối có lợi, lấy lối ít rủi ro nhất (không trận < an toàn < ngang sức < còn lại), cùng mức thì điểm cao hơn
      const rk = (x) => (!x.lc.coTran ? 0 : lvOf(x) === 'an_toan' ? 1 : lvOf(x) === 'ngang_suc' ? 2 : 3);
      best = cand.filter((x) => (x.r.d || 0) > ng).sort((x, y) => rk(x) - rk(y) || (y.r.d || 0) - (x.r.d || 0))[0] || best;
    }
    return { vc: best.vc, lc: best.lc, d: best.r.d || 0, ten };
  }
  const skAutoKey = (ac) => [ac.id, ac.scene || '', (ac.transcript || []).length].join('|');
  function skAutoBuoc() {
    if (!SKC.soi.auto) return;
    try { if (AU.run && AU.run.running) return; } catch (e) { return; } // Auto Săn Yêu / Buôn Bán đang chạy: chúng tự gọi Auto Sự Kiện (auPending)
    const g = G(), run = g.state && g.state.run, ac = run && run.active;
    if (!ac || ac.done) SKAUTO.id = null;
    if (!ac || ac.done || ac.waiting || typeof g.choose !== 'function') return;
    const k = skAutoKey(ac); if (k === SKAUTO.key) return;
    const q = skAutoChon(ac);
    if (q.tam) { if (SKAUTO.thu !== k) { SKAUTO.thu = k; SKAUTO.nThu = 0; } if (++SKAUTO.nThu <= 20) skAutoHen(1500); return; }
    SKAUTO.key = k;
    if (q.bo) { if (q.msg) skAutoGhi(q.msg); return; }
    SKAUTO.dem++; SKAUTO.tong++;
    const r = auCall((x) => x.choose(q.vc.index));
    skAutoGhi('“' + q.ten + '”: ' + (r.ok ? 'đã chọn “' : 'chọn không được “') + cleanTxt(q.lc.text || '').slice(0, 50) + '” (điểm ' + (Math.round(q.d * 10) / 10) + ')' + (r.ok ? '.' : ': ' + r.err));
  }
  // Gọi từ auPending khi Auto Săn Yêu / Buôn Bán đang chạy và gặp sự kiện thường: dùng cách chọn của Auto Sự Kiện. null = để Auto tự lo như cũ.
  function skAutoTrongAuto(ac, ep) {
    if (!ep || !ac) return null; // 7.17.4-thu.21: chỉ chạy khi ô Auto Sự Kiện của chính Auto Săn / Buôn bật (không đọc cờ toàn cục SKC.soi.auto)
    const q = skAutoChon(ac); if (q.tam || q.bo) return null;
    SKAUTO.dem++; SKAUTO.tong++; SKAUTO.key = skAutoKey(ac);
    const r = auCall((x) => x.choose(q.vc.index));
    const msg = '“' + q.ten + '”: chọn “' + cleanTxt(q.lc.text || '').slice(0, 50) + '” (điểm ' + (Math.round(q.d * 10) / 10) + ')';
    skAutoGhi((r.ok ? '' : 'không được: ') + msg);
    if (!r.ok) return null;
    auLog('Auto Sự Kiện: ' + msg + '.', 'vk-ok');
    return 'ok';
  }
  let skAutoTm = 0;
  function skAutoHen(ms) { if (skAutoTm) return; skAutoTm = setTimeout(() => { skAutoTm = 0; try { skAutoBuoc(); } catch (e) { console.warn('[vkx auto sự kiện]', e); } }, ms); }
  try { nenSub('skauto', () => { if (SKC.soi.auto) skAutoHen(600); }); } catch (e) { /* bỏ qua */ }
  try { nenInt('skauto', () => { try { if (!SKC.soi.auto) return; const ac = G().state.run.active; if (ac && !ac.done && !ac.waiting && skAutoKey(ac) !== SKAUTO.key) skAutoHen(0); } catch (e) { /* bỏ qua */ } }, 4000); } catch (e) { /* bỏ qua */ }

  // ═════════════════════════ TAB AUTO SỰ KIỆN (7.17.4-thu.43) ═════════════════════════
  // Công tắc chính (SKC.soi.auto, mặc định TẮT mỗi lần nạp) + tùy chọn SKC.au + nhật ký SKAUTO.log. Logic chọn ở skAutoChon (không đổi chỗ).
  function skAutoBat(on) {
    SKC.soi.auto = !!on; if (on && !SKC.soi.on) SKC.soi.on = true; skCfgSave(); SKAUTO.key = '';
    if (on) setTimeout(() => { try { skAutoBuoc(); } catch (e) { /* bỏ qua */ } }, 0);
  }
  let SKAU_TEN = null;
  function skAuTen() { // [id, tên, tên đã bỏ dấu] của sự kiện thường, dựng một lần cho mỗi bản content
    const Cc = C(); if (SKAU_TEN && SKAU_TEN.src === Cc) return SKAU_TEN.ds;
    const ds = []; try { for (const [id, d] of Cc.encounters) { if (!d || (d.kind && d.kind !== 'su_kien')) continue; const t = tcClean(String(d.ten || d.tieu_de || d.name || '')); if (t) ds.push([id, t, qFold(t)]); } } catch (e) { /* bỏ qua */ }
    SKAU_TEN = { src: Cc, ds }; return ds;
  }
  function skAuTenOf(id) { try { const d = C().encounters.get(id); const t = d && (d.ten || d.tieu_de || d.name); return t ? tcClean(String(t)) : id; } catch (e) { return id; } }
  body.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('[data-aus-go]'); if (a) { e.preventDefault(); goTab('aus'); } });
  function tabAutoSuKien() {
    const au = SKC.au, on = !!SKC.soi.auto;
    // Trợ Lý Gọn 1.2: 1 công tắc lớn + các ô ngắn; giải thích vào nút ⓘ. Giữ nguyên id ô và khóa cấu hình.
    const sel = (id, opts, v) => `<select class="vk-sel" id="${id}">` + opts.map(([k, t]) => `<option value="${k}"${String(v) === k ? ' selected' : ''}>${esc(t)}</option>`).join('') + '</select>';
    const gioiThieu = 'Khi bật, mỗi lần gặp sự kiện thường, Tool tự bấm lựa chọn có lợi nhất theo cách chấm của Tool. Không tự đánh nhau nguy hiểm, không đụng bí cảnh, đột phá, tiệm. Tắt là bạn tự bấm.\n'
      + 'Mặc định TẮT mỗi lần tải lại game. Khi Auto Săn Yêu đang chạy, sự kiện trên đường chỉ tự chọn nếu bật ô "Tự chọn sự kiện" trong tab Săn.';
    body.innerHTML = `<div class="vk-card" id="aus-main"><h3>Auto sự kiện${tip(gioiThieu)}</h3>
      <button class="vk-btn" id="aus-sw" style="width:100%;margin:4px 0 6px;padding:12px;font-size:15px"></button>
      <div class="vkx-dong"><span id="aus-st" class="vk-mu" title="Số lần đã tự chọn trong phiên này"></span></div>
      ${fldRow('Giao chiến', sel('aus-ct', [['khong', 'Không bao giờ'], ['an', 'Khi an toàn'], ['ngang', 'Cả ngang sức']], au.coTran), 'Gặp lối có giao chiến: không bao giờ chọn / chỉ khi game báo an toàn (mặc định) / cả khi ngang sức.')}
      ${fldRow('Một lối', sel('aus-mot', [['khong', 'Để tôi bấm'], ['co', 'Tự bấm']], au.mot), 'Sự kiện chỉ có một lối: để bạn tự bấm (mặc định) hay Tool bấm luôn.')}
      ${fldRow('Ưu tiên', sel('aus-kieu', [['loi', 'Lời nhất'], ['antoan', 'An toàn nhất']], au.kieu), 'Lời nhất theo trọng số (mặc định), hoặc an toàn nhất: ít rủi ro nhất trong các lối có lợi.')}
      ${fldRow('Ngưỡng điểm', `<input class="vk-sel" id="aus-ng" type="number" step="any" value="${esc(String(au.nguong))}">`, 'Chỉ chọn khi điểm lối tốt nhất lớn hơn số này. Điểm = thưởng thật × tỉ lệ, trừ thương thế / tâm ma / mất đồ (trọng số mặc định của Tool). Ngưỡng 0: chỉ chọn khi lối tốt nhất có lời.')}
      ${fldRow('Tối đa/sự kiện', `<input class="vk-sel" id="aus-max" type="number" min="1" max="20" value="${esc(String(au.max))}">`, 'Số lần tự chọn tối đa trong một sự kiện (1 – 20).')}
      ${swRow('aus-nn', 'Né cộng nghiệp', au.neNghiep !== false, 'Không chọn lựa chọn làm cộng nghiệp.')}
      ${swRow('aus-bm', 'Bỏ qua mini game', au.boMini !== false, 'Auto bấm Bỏ qua (kết theo chỉ số) khi game cho phép; hoặc bật Cấu hình → Trò chơi → Tắt mini game để game tự kết. Gặp lựa chọn có hiệu ứng Tool chưa biết hay màn lạ, Auto dừng nhường bạn.')}</div>
      <div class="vk-card"><h3>Sự kiện bỏ qua${tip('Gặp các sự kiện này Tool không tự chọn, để bạn bấm.')}</h3>
        <div id="aus-chips" class="vkx-chips"></div>
        <input class="vk-sel" id="aus-q" type="text" placeholder="Thêm sự kiện…" autocomplete="off" style="width:100%"><div id="aus-sg" style="margin-top:4px"></div></div>
      ${thuGon('📜 Nhật ký', '', '<div id="aus-log" style="font-size:12.5px"></div>')}`;
    const $ = (id) => body.querySelector(id);
    const paintTop = () => {
      const o = !!SKC.soi.auto, st = $('#aus-st'), sw = $('#aus-sw'); if (!st || !sw) return;
      st.textContent = '✓ ' + SKAUTO.tong + ' lần';
      sw.textContent = o ? '● Đang bật · Tắt' : '▶ Bật Auto sự kiện'; sw.className = 'vk-btn' + (o ? ' sec' : '');
      sw.title = o ? 'Đang bật: bấm để tắt' : 'Đang tắt: bấm để bật';
      const lg = SKAUTO.log.slice().reverse(); $('#aus-log').innerHTML = lg.length ? lg.map((x) => '<div>' + esc(x) + '</div>').join('') : '<div class="vk-mu">Chưa có.</div>';
    };
    const paintChips = () => {
      const bq = au.boQua || [];
      $('#aus-chips').innerHTML = bq.length ? bq.map((id, i) => `<span class="vkx-chip" style="cursor:default">${esc(skAuTenOf(id))} <a href="#" class="vkx-x" data-x="${i}" title="Bỏ">×</a></span>`).join('') : '<span class="vk-mu" style="font-size:12.5px">Chưa có.</span>';
    };
    $('#aus-sw').onclick = () => { skAutoBat(!SKC.soi.auto); paintTop(); tabChamVe(); };
    $('#aus-ct').onchange = (e) => { au.coTran = e.target.value; skCfgSave(); SKAUTO.key = ''; };
    $('#aus-nn').onchange = (e) => { au.neNghiep = !!e.target.checked; skCfgSave(); SKAUTO.key = ''; };
    $('#aus-bm').onchange = (e) => { au.boMini = !!e.target.checked; skCfgSave(); };
    $('#aus-mot').onchange = (e) => { au.mot = e.target.value; skCfgSave(); SKAUTO.key = ''; };
    $('#aus-kieu').onchange = (e) => { au.kieu = e.target.value; skCfgSave(); SKAUTO.key = ''; };
    $('#aus-ng').onchange = (e) => { const v = Number(e.target.value); au.nguong = Number.isFinite(v) ? v : 0; skCfgSave(); SKAUTO.key = ''; };
    $('#aus-max').onchange = (e) => { const v = Math.floor(Number(e.target.value)); au.max = Number.isFinite(v) && v >= 1 ? Math.min(20, v) : 4; e.target.value = au.max; skCfgSave(); };
    $('#aus-chips').onclick = (e) => { const x = e.target.dataset && e.target.dataset.x; if (x == null) return; e.preventDefault(); au.boQua.splice(Number(x), 1); skCfgSave(); paintChips(); };
    $('#aus-q').oninput = (e) => {
      const ws = qFold(e.target.value).split(/\s+/).filter(Boolean), sg = $('#aus-sg');
      if (!ws.length) { sg.innerHTML = ''; return; }
      const hit = skAuTen().filter((x) => !au.boQua.includes(x[0]) && ws.every((w) => x[2].includes(w))).slice(0, 8);
      sg.innerHTML = hit.length ? hit.map((x) => `<button class="vk-btn sec" data-id="${esc(x[0])}" style="margin:2px 4px 2px 0;padding:4px 8px;font-size:12.5px">${esc(x[1])}</button>`).join('') : '<span class="vk-mu" style="font-size:12.5px">Không thấy sự kiện nào khớp.</span>';
    };
    $('#aus-sg').onclick = (e) => { const b = e.target.closest && e.target.closest('button[data-id]'); if (!b) return; au.boQua.push(b.dataset.id); skCfgSave(); $('#aus-q').value = ''; $('#aus-sg').innerHTML = ''; paintChips(); };
    paintTop(); paintChips();
    const tm = setInterval(() => { if (S.tab !== 'aus' || !$('#aus-st')) { clearInterval(tm); return; } paintTop(); }, 2000);
  }



  /* (Trợ Lý Gọn: đã bỏ) */

  // ═══════════════ TỰ ĐỘNG: AUTO BUÔN BÁN · AUTO SĂN YÊU ═══════════════
  // Điều khiển game bằng chính các hàm công khai của game (travelTo, doAction, tocChienTran, shopBuy, shopSell…),
  // nên không phụ thuộc tên hàm bị rút gọn. Việc nguy hiểm hoặc cần người chơi quyết định thì Auto dừng lại.
  const AU_KEY = 'vkx_auto_cfg';
  const AU_DEF = {
    buon: { maxY: 3, banY: 5, von: 60, giu: 100, lai: 20, chuyen: 5, hiem: 'ngang_suc', tho: 15, toc: 'nhanh', sk: true, sks: false, thoGia: 0, nhieu: true, banTui: false, tuiLoai: [], tuiPham: 3, tuiGiu: 5, tuiKhong: '', tuiRieng: '', tuiDs: '' },
    san: { maxY: 3, mau: ['an_toan', 'ngang_suc', 'hiem'], tran: 20, thuong: 2, tho: 15, rut: 30, mucLa: 'chay', cach: 'ngau', kt: true, neDebuff: true, giaiTu: 0, giaiDen: 5, muc: ['thuong'], duoi: false, toc: 'nhanh', sk: true, sks: false, dkt: true, doanTruoc: true, dktThang: 90, dktNang: 10, dktSom: 30, dktKhong: 'dung', giuNL: true, duong: false, duongMax: 30, danThuong: true, nlMuc: [] },
    km: { petKind: 'linh_thu', mode: 'bal', algo: 'moi', tranThat: 'xn', thuan: 'day', linhThuMau: true, mau: { id: '', bat: false, loai: {} }, de: {}, kieuTran: 'don', phai: '', uu: { ht: false, ll: false, du: false, ma: '' }, dir: 'tien', kb: '', prio: false, khongNghich: true, lapDay: true, uuBo: true, bk: 5, ratio: '0', iters: 3000, mo: false, moMax: 1, two: false, mixHe: [], bo: '1', fb: 'bal', ln: 'tho', tay: false, bos: [], thuTu: 'danh,tu,dot', keep: 'tu', moBo: false, watch: false, core: [], coreBo: '', boUu: '', duBo: true, khongDiBao: false, coreW: 'manh', phamCao: true, phMinCp: 0, phMinPk: 0, phMinAuto: false, cam: [], heChi: [], dt: [], pet: '', petN: 0 },
    sd: { on: false, ds: [], duTru: 0, bao: true },
    ap: { lieu: '', aux: 'tot', max: 5, quy: false, giu: 500, tho: 15, tu: 6, dac: '', dong: 0 },   // 8.12.1-thu.1 (I3): Auto Ấp Trứng
    phi: { tu: true, tran: 200 },   // 8.11.1-thu.9 (K1): Auto tự nộp lệ phí vào thành / tông (dùng chung các Auto đi lại)
    dg: { ds: [], noi: '', tho: 15, giuLt: 0, toc: 'nhanh', cach: 'yen' },   // 7.17.4-thu.30: Auto Đấu Giá
    rr: { pham: ['thien', 'bien_di'], he: [], heMode: 'any', tc: [], join: 'and', max: 3000, smp: 400, toc: 'nhanh', swap: false, lp: false, dl: 'normal', lh: false, lhIds: [], lhKeep: 0, tm: { nuoc: '', xt: '', he: '', lc: '', tc: '' } },
  };
  // Hằng số lấy từ code game; mô tả trên giao diện đọc lại từ đây nên đổi một chỗ là khớp hết.
  let AU_T4 = 3, AU_ZAN = 2; // Săn cạn: tối đa AU_T4 lần mỗi nơi, hồi 1 lần mỗi AU_ZAN năm
  const AU_SAN_BU = 0.5;       // 7.13.0-thu.5: năm bù cho thời gian săn khi tính lượt săn trên mỗi năm đường
  const AU_KT = 0.8;           // Kiểm Tra Sức: cần thắng chắc từ 80% yêu thú mẫu cùng cảnh giới
  const AU_TT_MAX = 3;         // Thương Thế cao nhất, game giới hạn bằng Math.min(3, …)
  const AU_TT_TEN = ['Lành lặn', 'Thương nhẹ', 'Thương nặng', 'Trọng thương']; // đúng bảng Lh của game
  const AU_HIEM = { an_toan: 0, ngang_suc: 1, hiem: 2, tu_dia: 3 };
  // Màu mức nguy hiểm đúng như game: Xanh (an toàn) · Vàng (ngang sức) · Đỏ (nguy hiểm) · Tím (tử địa; “thần thức không dò ra” game cũng tô tím).
  const AU_MAU = {
    an_toan: ['Xanh', 'var(--ngoc-luc)', 'dễ thắng'],
    ngang_suc: ['Vàng', 'var(--vang-kim)', 'thắng được nhưng mang thương'],
    hiem: ['Đỏ', 'var(--chu-do)', 'khó thắng'],
    tu_dia: ['Tím', 'var(--pham-7)', 'tử địa'],
    unknown: ['Tím', 'var(--pham-7)', 'thần thức không dò ra'],
  };
  const auMauOf = (lv) => AU_MAU[lv] || AU_MAU.unknown;
  // Auto Săn Yêu: người dùng tích các màu được phép đi tới và giao chiến. Mức không đọc được (“thần thức không dò ra”, game tô tím) tính là Tím.
  const AU_MAU_ID = ['an_toan', 'ngang_suc', 'hiem', 'tu_dia'];
  const AU_MAU_DEF = ['an_toan', 'ngang_suc', 'hiem'];
  const auMauNorm = (a) => { const s = new Set(Array.isArray(a) ? a : []); const r = AU_MAU_ID.filter((k) => s.has(k)); return r.length ? r : AU_MAU_DEF.slice(); };
  const auColorOK = (lv, mau) => mau.includes(AU_MAU_ID.includes(lv) ? lv : 'tu_dia');
  const auMauLabel = (mau) => { const n = mau.map((k) => AU_MAU[k][0]); return n.length > 1 ? n.slice(0, -1).join(', ') + ' và ' + n[n.length - 1] : n[0]; };
  const auRedPurple = (id) => id === 'hiem' || id === 'tu_dia';
  const AU = { cfg: null, run: null, log: [], plan: null };
  // 7.17.4-thu.51: khóa lệnh ghi. Lệnh game là đồng bộ nên chỉ các đoạn có `await` ở giữa (một bước Auto đi lại / Đấu Giá, một lần áp kinh mạch của Auto Build)
  // mới có thể chen nhau; mỗi đoạn như vậy chạy qua auGhi để nối đuôi, không chồng lên nhau. Chỉ một Auto chạy thì không đổi gì (hàng đợi trống).
  AU.cmdLock = Promise.resolve();
  function auGhi(fn) { const p = AU.cmdLock.then(() => fn()); AU.cmdLock = p.then(() => {}, () => {}); return p; }
  // Một bước của Auto đi lại: giữ khóa, đặt AU.run.inStep = true trong lúc chạy (Auto Build thấy cờ này thì đợi, không áp xếp chen giữa bước).
  function auBuoc(st, fn) { return auGhi(async () => { st.inStep = true; try { return await fn(); } finally { st.inStep = false; } }); }
  // Tốc độ chạy: số mili giây nghỉ giữa hai bước. 0 = chạy liền, chỉ nhường giao diện game vẽ sau mỗi ~20 ms làm việc.
  const AU_TOC = { nhanh: ['Nhanh', 0], vua: ['Vừa', 40], cham: ['Chậm', 120] };
  const auYield = (() => {
    if (typeof MessageChannel !== 'function') return () => new Promise((r) => setTimeout(r, 0));
    const ch = new MessageChannel(), q = []; ch.port1.onmessage = () => { const f = q.shift(); if (f) f(); };
    return () => new Promise((r) => { q.push(r); ch.port2.postMessage(0); });
  })();
  // Bản nhẹ của ctx() cho vòng Auto: không sao chép cả kiếp chơi (game đã tự sao chép ở mỗi thao tác).
  // Chỉ dùng cho hàm CHỈ ĐỌC (đo đường, nguy hiểm, tên nơi, nơi hoang dã, mức chợ ngập); mô phỏng hay ghi thì vẫn dùng ctx().
  function ctxLite() {
    const K = S.core, st = G().state, run = { ...st.run }, F = K.Rng, o = new Map();
    run.rngKeys = run.rngKeys || {};
    return {
      ...G().env, run, meta: st.meta, rng: new F(run.rng), enc: run.active, noticeLines: [],
      rngFor(r) { let u = o.get(r); if (!u) { const l = Object.hasOwn(run.rngKeys, r) ? run.rngKeys[r] : undefined; u = l === undefined ? F.fromSeed(`${run.seed}|rng|${r}`) : new F(l); o.set(r, u); } return u; },
    };
  }

  // ── 7.12.2: Giai mục tiêu của Auto Săn Yêu. Theo mã game, ev.san_yeu sinh yêu thú có cảnh giới đúng bằng phần nguyên của "cấp nền" nơi đó
  // (world.info(slot).capNen, kẹp 0..5): 0 Phàm Nhân (Vô Giai), 1 Luyện Khí (Nhất Giai) … 5 Hóa Thần (Ngũ Giai). Chọn giai nào thì Auto chỉ tới các nơi có cấp nền thuộc giai đó.
  const AU_GIAI_TEN = ['Vô Giai', 'Nhất Giai', 'Nhị Giai', 'Tam Giai', 'Tứ Giai', 'Ngũ Giai'];
  function auGiaiNorm(v) { if (v === 'all' || v === undefined || v === null || v === '') return 'all'; const n = Math.floor(Number(v)); return Number.isFinite(n) && n >= 0 && n <= 5 ? n : 'all'; }
  const auGiaiLabel = (g) => g === 'all' ? 'mọi giai' : AU_GIAI_TEN[g] + ' - ' + (REALM_TEN[g] || '');
  // 7.13.0-thu.4: khoảng giai Từ → Đến (cfg.san.giaiTu / giaiDen, 0..5), thay cho một giai cố định.
  function auGiaiRange(cfg) { let lo = Math.floor(Number(cfg && cfg.giaiTu)), hi = Math.floor(Number(cfg && cfg.giaiDen)); if (!Number.isFinite(lo)) lo = 0; if (!Number.isFinite(hi)) hi = 5; lo = Math.max(0, Math.min(5, lo)); hi = Math.max(0, Math.min(5, hi)); return lo <= hi ? [lo, hi] : [hi, lo]; }
  const auGiaiFull = (cfg) => { const r = auGiaiRange(cfg); return r[0] === 0 && r[1] === 5; };
  function auGiaiRangeLabel(cfg) { const [lo, hi] = auGiaiRange(cfg); return lo === 0 && hi === 5 ? 'mọi giai' : lo === hi ? auGiaiLabel(lo) : AU_GIAI_TEN[lo] + ' → ' + AU_GIAI_TEN[hi]; }
  function auGiaiOf(c, slot) { try { const v = Number(c.world.info(slot).capNen); return Number.isFinite(v) ? Math.max(0, Math.min(5, Math.floor(v))) : null; } catch (e) { return null; } }
  // Nơi hợp khi cấp nền nằm trong khoảng giai; có st.giaiOK (sau Kiểm Tra Sức) thì còn phải thuộc các giai thắng chắc. Không đọc được cấp nền chỉ nhận khi chọn mọi giai.
  function auGiaiOK(c, slot, cfg, st) {
    const [lo, hi] = auGiaiRange(cfg), v = auGiaiOf(c, slot);
    if (v === null) return lo === 0 && hi === 5 && !(st && st.giaiOK);
    if (v < lo || v > hi) return false;
    return !(st && st.giaiOK) || st.giaiOK.has(v);
  }
  // ── 7.12.3: Loại quái mục tiêu (Thường / Tinh Anh / Boss) và AI tự đánh khi game không cho Tốc Chiến.
  // Game chỉ cho Tốc Chiến khi dự đoán thắng, đối thủ thuộc loại thường và khí huyết không tụt dưới 60%. Với màu Đỏ/Tím (dự đoán thua), Tinh Anh, Boss,
  // Tool giao chiến rồi dùng chính bộ AI tự chiến đấu của game (nextAutomatedAction) ra chiêu từng lượt, dùng đúng cài đặt “Tự chiến đấu” trong game.
  const AU_MUC_ID = ['thuong', 'tinh_anh', 'boss'];
  const AU_MUC_TEN = { thuong: 'Quái Thường', tinh_anh: 'Quái Tinh Anh', boss: 'Quái Boss' };
  function auMucNorm(a) { const set = new Set(Array.isArray(a) ? a : []); const r = AU_MUC_ID.filter((k) => set.has(k)); return r.length ? r : ['thuong']; }
  const auMucLabel = (a) => auMucNorm(a).map((k) => AU_MUC_TEN[k]).join(', ');
  const auMucKey = (m) => m === 'boss' ? 'boss' : m === 'tinh_anh' ? 'tinh_anh' : 'thuong'; // lau_la gộp vào thường
  function auMucBad(tran, mucs) { const bad = new Set(); for (const d of (tran && tran.dich) || []) { const k = auMucKey(d && d.muc); if (!mucs.includes(k)) bad.add(k); } if (tran && tran.muc) { const k = auMucKey(tran.muc); if (!mucs.includes(k)) bad.add(k); } return [...bad]; } // 7.13.0-thu.3: xét cả mức ép của sự kiện (tran.muc)
  // 7.13.0-thu.3: mức quái của một lựa chọn có giao chiến. Hiệu ứng combat không ghi muc thì lấy muc của khuôn địch (combat: "enemy.x" hoặc "{biến}" tra trong vars của việc đang mở); không ghi nữa thì là thường.
  // Trả null nếu lựa chọn không có giao chiến; có nhiều trận thì lấy mức cao nhất.
  function auChoiceMuc(def, ch, vars) {
    if (!def || !ch) return null;
    const rank = { thuong: 0, tinh_anh: 1, boss: 2 }; let best = null;
    for (const key of ['effects', 'success', 'failure']) for (const ef of ch[key] || []) {
      if (!ef || typeof ef !== 'object' || ef.combat === undefined) continue;
      let k = ef.muc ? auMucKey(ef.muc) : null;
      if (!k) {
        let t = ef.combat; if (t && typeof t === 'object') t = t.id || t.enemy || t.khuon;
        if (typeof t === 'string') { const m = /^\{(.+)\}$/.exec(t); if (m) t = vars && vars[m[1]]; }
        let en = null; try { en = typeof t === 'string' ? C().enemies.get(t) : null; } catch (e) { en = null; }
        k = auMucKey(en && en.muc);
      }
      for (const km of Array.isArray(ef.kem) ? ef.kem : []) { const kk = km && km.muc ? auMucKey(km.muc) : null; if (kk && rank[kk] > rank[k]) k = kk; } // 7.13.0-thu.18: xét cả địch đi kèm (kem[].muc)
      if (best === null || rank[k] > rank[best]) best = k;
    }
    return best;
  }
  // Số lượt săn tối thiểu một nơi phải còn: Lùng đầu đàn (Tinh Anh) tốn 2 lượt, săn thường tốn 1.
  const auNeedHunts = (cfg) => auMucNorm(cfg && cfg.muc).includes('thuong') ? 1 : 2;
  function auAutoSettings() {
    let o = null; try { o = G().state.meta.settings['tu-tien:combat-automation']; } catch (e) { /* bỏ qua */ }
    const ok = o && typeof o === 'object' && typeof o.usePills === 'boolean' && typeof o.useTalismans === 'boolean' && Array.isArray(o.skillPriority);
    return Object.assign({}, ok ? o : { usePills: false, useTalismans: false, skillPriority: [] }, { enabled: true, autoEndTurn: true });
  }
  // 7.13.0-thu.1: mang Thương Thế từ mức này mà đánh thua là tử trận (balance combat.DEATH_INJURY_FROM, game: 2). Không đọc được thì lấy 2.
  function auDeathInjury() { try { const v = Number(S.core.DEATH_INJURY_FROM); return Number.isFinite(v) && v >= 1 ? v : 2; } catch (e) { return 2; } }
  // Trận dự đoán thua mà nhân vật đang mang Thương Thế tới mức tử trận → bỏ chạy (hoặc dừng nếu không chạy được). Trả null nếu không rơi vào ca này.
  function auDeathGuard(st, tran, p) {
    let tt = 0; try { tt = Number(G().state.run.nhanVat.thuongThe) || 0; } catch (e) { return null; }
    if (tt < auDeathInjury() || !p || p.thang) return null;
    const r = auEscapeTargets(st, tran, [{ name: 'trận dự đoán thua khi đang mang ' + (AU_TT_TEN[Math.min(3, tt)] || 'thương nặng') + ' (đánh thua lúc này là tử trận)' }]);
    if (r && r.stop) r.stop = 'Đánh thua lúc này là tử trận (đang ' + (AU_TT_TEN[Math.min(3, tt)] || 'thương nặng') + '). ' + r.stop;
    return r;
  }
  // ── 7.13.0-thu.8: Dự Kiến Thật. Mô phỏng N trận trên BẢN SAO của trận đang mở bằng chính Auto của game (nextAutomatedAction + cài đặt “Tự chiến đấu” + túi thật),
  // mỗi trận một rng ngẫu nhiên (không đọc rng thật của trận). Dự kiến của game (duKienTran) tính theo AI không dùng đồ nên lệch xa Auto thật (ghi-chu/ke-hoach/du-kien-that.md).
  // Chỉ đọc: không gửi lệnh trận, không đổi state.
  const AU_DKT_N = 100;
  function dktOk() { const K = S.core; return !!(K && typeof K.hanhDong === 'function' && typeof K.ketQuaTran === 'function' && typeof K.nextAutomatedAction === 'function' && K.Rng && typeof K.Rng.fromSeed === 'function'); }
  function dktCoTheTinh(t) { return !!(t && !t.ketThuc && !t.pvp && !(t.daGiaoChien && t.luot !== 'ta')); }
  // Một trận mô phỏng tới hết. Trả null nếu kẹt (không tới lượt mình, hành động không hợp lệ liên tục).
  function dktMot(t0, set, ct, sd, realm, a0, tl, own) { // a0 (tùy chọn): hành động đầu tiên ép làm (Gợi ý lượt); không hợp lệ thì trả null. tl (tùy chọn, 7.17.4-thu.32): đánh theo trợ lý, xem dktChonDau
    const K = S.core, s0 = Object.assign({}, t0, { nhatKy: [], fx: undefined, fxCtx: undefined }), s = own ? s0 : structuredClone(s0);   // 8.10.1-thu.15 (E2): own = t0 là trận dùng một lần (kmTranMot vừa dựng), khỏi clone lần hai
    s.rng = sd; const ir = K.Rng.fromSeed('vkx-dkt-' + sd);
    if (!s.daGiaoChien) K.hanhDong(s, ct, { loai: 'giao_chien' }, ir);
    if (a0 && K.hanhDong(s, ct, a0, ir)) return null;
    let tlHiep = -1;
    for (let n = 0; n < 3000 && !s.ketThuc; n++) {
      if (s.luot !== 'ta') return null;
      if (tl && s.hiep !== tlHiep && s.daGiaoChien) { tlHiep = s.hiep; const b = dktChonDau(s, ct, set, realm, tl); if (b && !K.hanhDong(s, ct, b, ir)) continue; }
      let a = null; try { a = K.nextAutomatedAction(s, ct, set); } catch (e) { a = null; }
      if (!a || a.loai === 'giao_chien') a = { loai: 'ket_luot' };
      if (K.hanhDong(s, ct, a, ir) && K.hanhDong(s, ct, { loai: 'ket_luot' }, ir)) return null;
    }
    if (!s.ketThuc) return null;
    let r = null; try { r = K.ketQuaTran(s, realm); } catch (e) { r = null; }
    let eT = 0, eL = 0; for (const d of s.dich || []) { const m = Math.max(1, d.khiHuyetToiDa || 0); eT += m; eL += Math.max(0, Math.min(m, d.khiHuyet || 0)); }   // 8.10.1-thu.14: phần máu địch đã mất (dealt cho makeEval)
    const dm = (s.ketThuc === 'thang' || s.ketThuc === 'enemy_fled') ? 1 : eT ? 1 - eL / eT : 0;
    return { kt: s.ketThuc, dm, r: r || {}, mau: s.ta.khiHuyetThapNhat / Math.max(1, s.ta.khiHuyetToiDa), hp: s.ta.khiHuyet, linh: s.ta.linhLuc, hpMax: s.ta.khiHuyetToiDa, hiep: s.hiep, dung: s.ta.tieuHao || {}, tho: s.ta.thoNguyenMat || 0 };
  }
  // 7.17.4-thu.32: "Đánh theo trợ lý" cho Vực. Đầu mỗi lượt của mình, chấm vài phương án mở đầu (đánh thường, chiêu, đan/phù đầu túi) bằng tl.n trận tính tiếp bằng Auto thật
  // (cùng hạt giống cho mọi phương án), chọn phương án thắng cao nhất / máu cao nhất; hết giờ tl.han thì trả null (Auto game tự đánh). Chạy trên bản sao, không lệnh thật.
  function dktChonDau(s, ct, set, realm, tl) {
    if (Date.now() > tl.han) { tl.tre++; return null; }
    let ds; try { ds = gytKeHoach(s, ct); } catch (e) { return null; }
    ds = ds.filter((p) => p.a.loai !== 'thieu_dot').slice(0, tl.cap);
    const seeds = Array.from({ length: tl.n }, () => ((Math.random() * 4294967295) >>> 0) || 1);
    let best = null, bsc = -1;
    for (const p of [{ a: null }].concat(ds)) {
      let th = 0, mau = 0, n = 0;
      for (const sd of seeds) { let x = null; try { x = dktMot(s, set, ct, sd, realm, p.a); } catch (e) { x = null; } if (!x) { if (p.a) break; continue; } n++; if (x.kt === 'thang') { th++; mau += x.hp / Math.max(1, x.hpMax); } }
      if (!n || (p.a && n < seeds.length)) continue;
      const sc = th / n + 0.01 * (th ? mau / th : 0) + (p.a ? 0.0005 : 0.001); // hòa thì ưu tiên Auto
      if (sc > bsc) { bsc = sc; best = p.a; }
    }
    tl.q++; if (best) tl.doi++;
    return best;
  }
  function dktMoi(t0) {
    let realm; try { realm = Number(G().state.run.nhanVat.canhGioi); } catch (e) { realm = undefined; }
    return { t0, set: auAutoSettings(), ct: C(), realm: Number.isFinite(realm) ? realm : undefined, truoc: Object.assign({}, (t0.ta && t0.ta.tieuHao) || {}), o: { n: 0, loi: 0, thang: 0, thua: 0, chay: 0, rut: 0, khac: 0, tt: [0, 0, 0, 0], tuTran: 0, mau: 0, hiep: 0, mon: 0, tho: 0, dung: {}, ms: 0 } };
  }
  function dktBuoc(j) {
    const o = j.o, sd = ((Math.random() * 4294967295) >>> 0) || 1; let x = null;
    try { x = dktMot(j.t0, j.set, j.ct, sd, j.realm); } catch (e) { x = null; }
    if (!x) { o.loi++; return; }
    o.n++;
    if (x.kt === 'thang') o.thang++; else if (x.kt === 'thua') o.thua++; else if (x.kt === 'enemy_fled') { o.thang++; o.chay++; } else if (x.kt === 'het_hiep') o.rut++; else o.khac++;
    o.tt[Math.max(0, Math.min(3, Math.floor(Number(x.r.thuongThe) || 0)))]++; if (x.r.tuTran) o.tuTran++;
    o.mau += x.mau; o.hiep += x.hiep; o.tho += x.tho - ((j.t0.ta && j.t0.ta.thoNguyenMat) || 0);
    for (const [id, v] of Object.entries(x.dung)) { const d = v - (j.truoc[id] || 0); if (d > 0) { o.dung[id] = (o.dung[id] || 0) + d; o.mon += d; } }
  }
  function dktTinh(t0, n) { // chạy liền (Auto dùng)
    if (!dktOk() || !dktCoTheTinh(t0)) return null;
    const j = dktMoi(t0), t = Date.now(); for (let i = 0; i < n; i++) dktBuoc(j);
    j.o.ms = Date.now() - t; return j.o.n ? j.o : null;
  }
  // 8.7.1-thu.5: trận còn giữ luật → trần thương thế (TranState.req.woundCap, mặc định 2 = thương nặng); null nếu không có luật
  function dktLuatCap(t) {
    try {
      if (!t) return null; const K = S.core, req = t.req || {};
      const on = K && typeof K.coLuatHieuLuc === 'function' ? !!K.coLuatHieuLuc(t) : !!req.coLuat;
      if (!on) return null;
      const c = Number(req.woundCap); return Number.isFinite(c) ? Math.max(0, Math.min(3, Math.floor(c))) : 2;
    } catch (e) { return null; }
  }
  function gytKeHoach(t, ct) {
    const L = [{ ten: 'Đánh thường', a: { loai: 'danh_thuong' } }];
    for (const c of (t.ta.chieu || [])) if (c && c.id) L.push({ ten: 'Chiêu ' + (c.ten || c.id), a: { loai: 'chieu', id: c.id } });
    const tui = t.ta.tui || {}, dung = t.ta.tieuHao || {};
    for (const id of Object.keys(tui).slice(0, 60)) {
      if ((tui[id] || 0) - (dung[id] || 0) <= 0) continue;
      const it = ct.items.get(id), nm = (it && it.ten) || id;
      L.push({ ten: 'Dùng ' + nm, a: { loai: 'dan', item: id }, alt: { loai: 'bay_tran', item: id }, altTen: 'Bày ' + nm });
    }
    L.push({ ten: 'Thiêu đốt', a: { loai: 'thieu_dot' } });
    return L;
  }
  // Auto Săn Yêu: trước khi để AI của game tự đánh, xem Dự Kiến Thật; không đạt ngưỡng thì bỏ chạy (hoặc dừng nếu không chạy được). Thiếu hàm / không tính được thì giữ cách cũ.
  function auDktGate(st, tran) {
    const cfg = AU.cfg.san; if (!cfg || cfg.dkt === false || !dktOk()) return null;
    let o = null; try { o = dktTinh(tran, AU_DKT_N); } catch (e) { o = null; }
    if (!o) { auLog('Dự Kiến Thật: không mô phỏng được trận này, dùng cách cũ.', 'vk-warn'); return null; }
    const thang = 100 * o.thang / o.n, nang = 100 * (o.tt[2] + o.tt[3]) / o.n, tu = 100 * o.tuTran / o.n;
    const luatCap = dktLuatCap(tran), boNang = luatCap !== null && luatCap < 2; // 8.7.1-thu.5: trận có luật trần < thương nặng thì không thể thương nặng / tử trận
    const nguongThang = Number(cfg.dktThang), nguongNang = Number(cfg.dktNang);
    const tom = 'Dự Kiến Thật (' + o.n + ' trận theo Auto của bạn): thắng ' + Math.round(thang) + '%, ' + Math.round(nang) + '% số trận bị thương nặng trở lên' + (o.tuTran ? ', tử trận ' + Math.round(tu) + '%' : '') + ', ~' + (o.mon / o.n).toFixed(1) + ' đan/phù';
    let ly = '';
    if (o.tuTran > 0 && !boNang) ly = 'có ' + Math.round(tu) + '% tử trận';
    else if (Number.isFinite(nguongThang) && thang < nguongThang) ly = 'thắng ' + Math.round(thang) + '% dưới ngưỡng ' + nguongThang + '%';
    else if (!boNang && Number.isFinite(nguongNang) && nang > nguongNang) ly = Math.round(nang) + '% số trận bị thương nặng, trên ngưỡng ' + nguongNang + '%';
    st.dktCuoi = 'Dự Kiến Thật trước trận: thắng ' + Math.round(thang) + '%' + (o.tuTran ? ', tử trận ' + Math.round(tu) + '%' : '');
    if (!ly) { auLog(tom + '. Đánh.', 'vk-ok'); return null; }
    auLog(tom + '. Không đánh: ' + ly + '.', 'vk-warn');
    if (cfg.dktKhong !== 'chay') return { stop: 'Dự Kiến Thật: ' + ly + '. Dừng để bạn quyết định (đánh tay hoặc chạy). Muốn Auto tự bỏ chạy thì đổi ô "Dự Kiến Thật không đạt thì" sang Bỏ chạy.' }; // 8.15.2-thu.1
    const r = auEscapeTargets(st, tran, [{ name: 'trận ' + ly + ' (Dự Kiến Thật)' }]);
    if (r === 'ok') st.retreats = (st.retreats || 0) + 1;
    return r;
  }
  // 7.13.0-thu.22: giữa trận, mỗi hiệp mới của mình mô phỏng lại AU_DKT_SOM_N trận từ thế hiện tại; thắng % dưới ngưỡng `dktSom`
  // (hoặc có tử trận) thì bỏ chạy luôn thay vì uống đan kéo dài rồi vẫn thua. 0 = tắt. Mỗi hiệp chỉ tính một lần.
  const AU_DKT_SOM_N = 60;
  function auDktSom(st, tran) {
    const cfg = AU.cfg.san, nguong = Number(cfg && cfg.dktSom);
    if (!cfg || !(nguong > 0) || !dktOk() || !tran || !tran.daGiaoChien || tran.luot !== 'ta') return null;
    const k = tran.hiep + '|' + (tran.dich || []).map((d) => d.ma).join(',');
    if (st.dktSomK === k) return null;
    st.dktSomK = k;
    let o = null; try { o = dktTinh(tran, AU_DKT_SOM_N); } catch (e) { o = null; }
    if (!o) return null;
    const thang = 100 * o.thang / o.n, tu = 100 * o.tuTran / o.n;
    if (thang >= nguong && tu < 5) return null;
    const ly = tu >= 5 ? Math.round(tu) + '% số trận mô phỏng tử trận' : 'thắng chỉ còn ' + Math.round(thang) + '% (dưới ngưỡng ' + nguong + '%)';
    auLog('Dự Kiến Thật giữa trận (hiệp ' + tran.hiep + ', ' + o.n + ' trận): ' + ly + '. Bỏ chạy sớm.', 'vk-warn');
    const r = auEscapeTargets(st, tran, [{ name: ly + ' giữa trận (Dự Kiến Thật)' }]);
    if (r === 'ok') { st.retreats = (st.retreats || 0) + 1; st.aiFight = false; }
    return r;
  }
  // Một bước của trận do AI tự đánh: giao chiến nếu chưa, rồi mỗi lần gọi ra một hành động của lượt mình.
  function auAiStep(st, tran, desc) {
    const g = G();
    if (typeof g.hanhDongTran !== 'function' || typeof S.core.nextAutomatedAction !== 'function')
      return { stop: 'Trận ' + desc + ' cần AI tự đánh nhưng Game API thiếu hanhDongTran hoặc nextAutomatedAction. Dừng để bạn tự đánh trong game.' };
    if (tran.pvp) return { stop: 'Trận ' + desc + ' là trận có luật/đấu bạn; Auto không để AI tự đánh. Dừng để bạn tự đánh trong game.' };
    if (!tran.daGiaoChien) {
      const r = auCall(() => g.hanhDongTran({ loai: 'giao_chien' }));
      if (!r.ok) return { stop: 'Không giao chiến được: ' + r.err };
      st.aiFight = true; st.aiTurns = 0; st.dktSomK = null;
      auLog('Trận ' + desc + ': game không cho Tốc Chiến, giao chiến và để AI tự ra chiêu từng lượt.', '');
      return 'ok';
    }
    st.aiFight = true;
    if (tran.luot !== 'ta') return { stop: 'Trận ' + desc + ': chưa tới lượt nhân vật mà AI không đánh được. Dừng để bạn kiểm tra trong game.' };
    if (++st.aiTurns > 400) return { stop: 'AI đã đánh quá 400 hành động trong một trận, dừng để an toàn.' };
    { let pp = null; try { pp = g.duKienTran(); } catch (e) { pp = null; } const gd = auDeathGuard(st, tran, pp); if (gd) return gd; // 7.13.0-thu.1: mang thương nặng mà dự đoán thua → bỏ chạy
      // 7.13.0-thu.2: khí huyết tụt dưới ngưỡng rút lui mà dự đoán không thắng (không đọc được = không thắng) → bỏ chạy giữa trận
      const rut = Math.max(0, Number(AU.cfg.san.rut) || 0), hp = Number(tran.ta && tran.ta.khiHuyet), hpMax = Number(tran.ta && tran.ta.khiHuyetToiDa);
      if (rut > 0 && hpMax > 0 && Number.isFinite(hp) && hp / hpMax * 100 < rut && !(pp && pp.thang)) {
        const r = auEscapeTargets(st, tran, [{ name: 'khí huyết còn ' + Math.round(hp / hpMax * 100) + '% (dưới ngưỡng rút lui ' + rut + '%)' }]);
        if (r === 'ok') { st.retreats = (st.retreats || 0) + 1; st.aiFight = false; }
        return r;
      } }
    { const r = auDktSom(st, tran); if (r) return r; } // 7.13.0-thu.22: bỏ chạy sớm giữa trận theo Dự Kiến Thật
    let act = null;
    try { act = S.core.nextAutomatedAction(tran, C(), auAutoSettings()); } catch (e) { return { stop: 'AI tự đánh lỗi: ' + String((e && e.message) || e) + '. Dừng để bạn tự đánh trong game.' }; }
    if (!act) return { stop: 'AI không chọn được hành động tiếp theo (có thể hết chiêu hoặc linh lực). Dừng để bạn tự quyết trong game.' };
    const r = auCall(() => g.hanhDongTran(act));
    return r.ok ? 'ok' : { stop: 'AI ra lệnh không được game nhận: ' + r.err + '. Dừng để bạn tự đánh trong game.' };
  }
  function auLoad() {
    let o = {}; try { o = JSON.parse(localStorage.getItem(AU_KEY) || '{}') || {}; } catch (e) { o = {}; }
    AU.cfg = { buon: { ...AU_DEF.buon, ...(o.buon || {}) }, san: { ...AU_DEF.san, ...(o.san || {}) }, km: { ...AU_DEF.km, ...(o.km || {}) }, rr: { ...AU_DEF.rr, ...(o.rr || {}) }, sd: { ...AU_DEF.sd, ...(o.sd || {}) }, dg: { ...AU_DEF.dg, ...(o.dg || {}) }, ap: { ...AU_DEF.ap, ...(o.ap || {}) }, phi: { ...AU_DEF.phi, ...(o.phi || {}) } };
    { const a = AU.cfg.ap; a.lieu = typeof a.lieu === 'string' ? a.lieu : ''; a.aux = a.aux === 'khong' ? 'khong' : 'tot'; a.max = Math.max(1, Math.min(200, Math.floor(+a.max || 5))); a.quy = !!a.quy; a.giu = Math.max(0, Math.floor(+a.giu || 0)); a.tho = Math.max(0, Math.floor(+a.tho || 0)); a.tu = Math.max(0, Math.min(6, Math.floor(+a.tu || 0))); a.dac = typeof a.dac === 'string' ? a.dac : ''; a.dong = Math.max(0, Math.min(8, Math.floor(+a.dong || 0))); }   // 8.12.1-thu.1
    AU.cfg.phi.tu = AU.cfg.phi.tu !== false; AU.cfg.phi.tran = Math.max(0, Math.floor(Number(AU.cfg.phi.tran))); if (!Number.isFinite(AU.cfg.phi.tran)) AU.cfg.phi.tran = 200;
    { const d = AU.cfg.dg; d.ds = (Array.isArray(d.ds) ? d.ds : []).filter((m) => m && typeof m.id === 'string').map((m) => ({ id: m.id, ten: String(m.ten || m.id), giaMax: Number(m.giaMax) < 0 ? -1 : Math.max(0, Number(m.giaMax) || 0) })); d.tho = Math.max(0, Number(d.tho) || 0); d.giuLt = Math.max(0, Number(d.giuLt) || 0); d.noi = typeof d.noi === 'string' ? d.noi : ''; if (!AU_TOC[d.toc]) d.toc = 'nhanh'; if (d.cach !== 'vong') d.cach = 'yen'; }   // 7.17.4-thu.30
    { const s = AU.cfg.sd; s.on = !!s.on; s.bao = s.bao !== false; s.duTru = Math.max(0, Number(s.duTru) || 0); s.ds = (Array.isArray(s.ds) ? s.ds : []).filter((m) => m && typeof m.id === 'string').map((m) => ({ id: m.id, ten: String(m.ten || m.id), can: Math.max(1, Math.floor(Number(m.can) || 1)), giaMax: Math.max(0, Number(m.giaMax) || 0) })); }
    for (const k of ['pham', 'he', 'tc']) if (!Array.isArray(AU.cfg.rr[k])) AU.cfg.rr[k] = AU_DEF.rr[k].slice();
    { const t = AU.cfg.rr.tm && typeof AU.cfg.rr.tm === 'object' ? AU.cfg.rr.tm : {}; AU.cfg.rr.tm = { nuoc: typeof t.nuoc === 'string' ? t.nuoc : '', xt: typeof t.xt === 'string' ? t.xt : '', he: typeof t.he === 'string' ? t.he : '', lc: typeof t.lc === 'string' ? t.lc : '', tc: typeof t.tc === 'string' ? t.tc : '' }; }
    if (!['easy', 'normal', 'hardcore', 'oneLife'].includes(AU.cfg.rr.dl)) AU.cfg.rr.dl = 'normal';
    AU.cfg.rr.lp = !!AU.cfg.rr.lp;
    // 6.19: một lần duy nhất, đưa Auto Kinh Mạch về mặc định mới (ép hướng Mạnh, hướng xếp Tiên Tu) cho cả máy đã lưu cấu hình cũ.
    // 7.17.4-thu.29: Ưu Tiên Phẩm Cao mặc định BẬT; cấu hình cũ (mặc định tắt) được bật một lần, sau đó tôn trọng lựa chọn của người dùng.
    if (AU.cfg.km.v_pc1 !== 1) { AU.cfg.km.v_pc1 = 1; AU.cfg.km.phamCao = true; }
    // 8.10.1-thu.5: Auto Build 3: game không có luật lọc theo linh căn / ép tỉ lệ tâm pháp:chiến pháp nên mặc định tắt; cấu hình cũ chuyển một lần (cfgV < 3), sau đó tôn trọng lựa chọn
    if ((Number(AU.cfg.km.cfgV) || 0) < 3) { AU.cfg.km.cfgV = 3; AU.cfg.km.prio = false; AU.cfg.km.ratio = '0'; try { localStorage.setItem(AU_KEY, JSON.stringify(AU.cfg)); } catch (e) { /* bỏ qua */ } if (Object.keys(o).length) setTimeout(() => { try { UI.notify('Auto Build: đã tắt lọc cứng theo linh căn và ép tỉ lệ tâm pháp:chiến pháp (game không có luật này; bật lại ở Cài Đặt Chung nếu muốn).', 12000); } catch (e) { /* bỏ qua */ } }, 4000); }
    AU.cfg.km.heChi = (Array.isArray(AU.cfg.km.heChi) ? AU.cfg.km.heChi : []).filter((h) => HE[h]);   // 8.3.2-thu.2
    AU.cfg.km.dt = (Array.isArray(AU.cfg.km.dt) ? AU.cfg.km.dt : []).filter((t) => typeof t === 'string' && t).slice(0, 64);   // 8.8.1-thu.7
    if (!['du', 'chinh', 'bay'].includes(AU.cfg.km.pet)) AU.cfg.km.pet = ''; AU.cfg.km.petN = Math.max(0, Math.min(5, Math.floor(+AU.cfg.km.petN || 0))); if (!KM_DE.some((d) => d[0] === AU.cfg.km.petKind)) AU.cfg.km.petKind = 'linh_thu';   // 8.4.2-thu.5
    AU.cfg.km.cam = (Array.isArray(AU.cfg.km.cam) ? AU.cfg.km.cam : []).filter((id) => typeof id === 'string'); AU.cfg.km.phMinCp = Math.max(0, Math.min(8, Math.floor(+AU.cfg.km.phMinCp || 0))); AU.cfg.km.phMinPk = Math.max(0, Math.min(8, Math.floor(+AU.cfg.km.phMinPk || 0))); AU.cfg.km.phMinAuto = !!AU.cfg.km.phMinAuto;
    if (AU.cfg.km.v619 !== 1) { AU.cfg.km.v619 = 1; AU.cfg.km.bk = 5; if (!AU.cfg.km.dir) AU.cfg.km.dir = 'tien'; }
    { const k = AU.cfg.km; if (!(o.km && o.km.bo) && k.two) k.bo = '2'; if (k.bo === '2') { k.bo = 'n'; if (!(o.km && o.km.thuTu)) { k.bos = ['tu', 'danh']; k.thuTu = 'tu,danh,dot'; } } if (k.bo !== 'n') k.bo = '1'; k.two = k.bo === 'n'; if (!Array.isArray(k.bos)) k.bos = []; k.bos = k.bos.filter((m) => ['danh', 'tu', 'dot'].includes(m)); if (typeof k.thuTu !== 'string') k.thuTu = 'danh,tu,dot'; if (!['danh', 'tu', 'dot'].includes(k.keep)) k.keep = 'tu'; if (!['tu', 'danh', 'bal', 'dot'].includes(k.fb)) k.fb = 'bal'; if (!['tho', 'dai', 'nay'].includes(k.ln)) k.ln = 'tho'; if (!Array.isArray(k.mixHe)) k.mixHe = []; } // 7.12.4-thu.8: ô tích "Xếp 2 Bộ" thành ô chọn Số Bộ
    { const b = AU.cfg.buon; if (!(o.buon && typeof o.buon.tuiDs === 'string')) { // thu.34: gộp hai ô cũ (Không bán / Giữ riêng) vào danh sách một ô
      const ln = (t) => String(t || '').split(/[\n;,]+/).map((x) => x.trim()).filter(Boolean);
      b.tuiDs = ln(b.tuiKhong).map((x) => x + ' *').concat(ln(b.tuiRieng).map((x) => x.replace(/\s*[=:]\s*(\d+)\s*$/, ' $1'))).join('\n');
    } if (typeof b.tuiDs !== 'string') b.tuiDs = ''; }
    AU.cfg.rr.lh = !!AU.cfg.rr.lh; if (!Array.isArray(AU.cfg.rr.lhIds)) AU.cfg.rr.lhIds = []; AU.cfg.rr.lhKeep = Math.max(0, Number(AU.cfg.rr.lhKeep) || 0);
    AU.cfg.san.cach = ['truy', 'nl'].includes(AU.cfg.san.cach) ? AU.cfg.san.cach : 'ngau'; if (!Array.isArray(AU.cfg.san.nlMuc)) AU.cfg.san.nlMuc = []; AU.cfg.san.mucLa = AU.cfg.san.mucLa === 'dung' ? 'dung' : 'chay'; AU.cfg.san.dktKhong = AU.cfg.san.dktKhong === 'chay' ? 'chay' : 'dung'; AU.cfg.san.giuNL = AU.cfg.san.giuNL !== false; AU.cfg.san.muc = auMucNorm(AU.cfg.san.muc); delete AU.cfg.san.khongThucThiet;
    { const sn = AU.cfg.san; if (sn.giai !== undefined) { const gv = auGiaiNorm(sn.giai); if (!(o.san && (o.san.giaiTu !== undefined || o.san.giaiDen !== undefined))) { sn.giaiTu = gv === 'all' ? 0 : gv; sn.giaiDen = gv === 'all' ? 5 : gv; } delete sn.giai; } const gr = auGiaiRange(sn); sn.giaiTu = gr[0]; sn.giaiDen = gr[1]; } // 7.13.0-thu.4: cfg cũ giai → khoảng // 7.12.2: bỏ tickbox Thực Thiết, thêm chọn giai mục tiêu
    AU.cfg.san.mau = auMauNorm(AU.cfg.san.mau); delete AU.cfg.san.hiem; // Auto Săn Yêu: màu được phép do người dùng tích (mặc định Xanh, Vàng và Đỏ; Tím dừng)
  }
  function auSave() { try { localStorage.setItem(AU_KEY, JSON.stringify(AU.cfg)); } catch (e) { /* bỏ qua */ } }
  auLoad();

  const auSleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const auClamp = (v, lo, hi, d) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
  const auChamCuoi = (m) => (/[.!?…]\s*$/.test(m || '') ? '' : '.');   // 8.10.1-thu.12: không thêm dấu chấm khi lý do dừng đã kết thúc bằng dấu câu (tránh "..")
  function auLog(msg, cls) {
    AU.log.push({ msg: String(msg), cls: cls || '' });
    if (AU.log.length > 80) AU.log.splice(0, AU.log.length - 80);
    auPaintSoon();
  }
  // Vẽ giãn nhịp (tối đa 4 lần/giây) để vòng chạy nhanh không bị kéo chậm bởi việc dựng lại giao diện.
  let auPT = 0;
  function auPaintSoon() { if (auPT) return; if (hoanKhiAn("auPaint", auPaint)) return; auPT = setTimeout(() => { auPT = 0; if (hoanKhiAn("auPaint", auPaint)) return; auPaint(); }, 250); } // thu.4: tab ẩn thì chỉ vẽ lại 1 lần khi hiện lại

  // Gọi một hàm của game rồi kiểm tra có lỗi không (game nuốt lỗi vào state.error, không ném ra ngoài).
  function auCall(fn) {
    S.rev = (S.rev | 0) + 1; // 8.4.2-thu.3: Tool gửi lệnh game: báo cho kyState()
    const g = G(), e0 = g.state.error, r0 = g.state.run;
    try { fn(g); } catch (e) { return { ok: false, err: String((e && e.message) || e) }; }
    const s = g.state, e1 = s.error;
    if (e1 && (e1 !== e0 || s.run === r0)) return { ok: false, err: String(e1) };
    return { ok: true };
  }
  function auSig() {
    const r = G().state.run; if (!r) return 'x';
    const a = r.active;
    return [r.nam, r.viTri, r.oNoi || '', a ? a.id + ':' + (a.done ? 1 : 0) + ':' + (a.waiting ? 1 : 0) + ':' + ((a.transcript && a.transcript.length) || 0) : '',
      r.tran ? ['t', r.tran.ketThuc ? 1 : 0, r.tran.daGiaoChien ? 1 : 0, r.tran.luot, r.tran.hiep, Math.round(r.tran.ta.khiHuyet), Math.round(r.tran.ta.linhLuc || 0), r.tran.ta.daDanhThuong ? 1 : 0, Math.round((r.tran.dich || []).reduce((a, d) => a + (d.khiHuyet || 0), 0))].join(':') : '', r.nhanVat.linhThach, r.thongBao || ''].join('|');
  }
  const auLifeLeft = () => { try { const nv = G().state.run.nhanVat; return S.core.thoNguyenToiDa(nv) - nv.tuoi; } catch (e) { return Infinity; } };
  const auBag = (id) => (G().state.run.nhanVat.tuiDo && G().state.run.nhanVat.tuiDo[id]) || 0;

  // Khớp de()/vb() của game: nơi chốn = nơi cố định có địa danh mà loại đó nằm trong danh mục nơi chốn (content.noiChon),
  // điểm biển tương tự, hoặc nơi đã có chủ nhận. Còn lại (chưa ẩn) là hoang dã, săn yêu được.
  let auSettle = null;
  function auSettleLoai() {
    let map; try { map = C().noiChon; } catch (e) { return null; }
    if (!map || typeof map.values !== 'function') return null;
    if (auSettle && auSettle.map === map) return auSettle.set;
    const set = new Set(); for (const d of map.values()) for (const l of (d && d.loai) || []) set.add(l);
    auSettle = { map, set }; return set;
  }
  function auIsWild(c, slot) {
    try {
      const W = c.world, sl = W.slot(slot); if (!sl || sl.an) return false;
      const nc = c.run.noiChon && c.run.noiChon[slot]; if (nc && nc.chuNhan) return false;
      const set = auSettleLoai(), sea = W.seaPoint && W.seaPoint(slot);
      if (sea) return set ? !set.has(sea.loai) : false;
      const i = W.info(slot);
      if (!i.slot || !i.slot.co_dinh || !i.diaDanh) return true;
      return set ? !set.has(i.diaDanh.loai) : false; // không đọc được danh mục thì coi là nơi chốn cho an toàn
    } catch (e) { return false; }
  }
  function auHuntLeft(run, slot) {
    const e = run.sanYeu && run.sanYeu[slot];
    const sy = e ? Math.max(0, e[0] - (run.nam - e[1]) / AU_ZAN) : 0;
    return AU_T4 - sy;
  }

  // ── Bảng xác nhận của game (Tử Địa, Huyết Độn, Ném Đồ Bỏ Chạy, xác nhận của lựa chọn…).
  // Bảng là phần giao diện của game (role=alertdialog, nút đầu = Hủy, nút “nut-chinh” = Đồng ý). Auto điều khiển thẳng engine nên
  // tự nó không bật bảng; nhưng bảng đang hiện thì Auto phải đóng được. Chỉ đi đường HỦY, tuyệt đối không bấm nút đồng ý.
  const AU_PANEL = '.hud-man-hoi [role="alertdialog"], [role="alertdialog"].hud-xac-nhan';
  function auConfirmPanel() { try { return document.querySelector(AU_PANEL); } catch (e) { return null; } }
  async function auDismissConfirm() {
    const p = auConfirmPanel(); if (!p) return null;
    const info = { title: String(p.getAttribute('aria-label') || (p.querySelector('h1') || {}).textContent || '').trim(), nguy: p.classList.contains('nguy'), closed: false };
    const tries = [
      () => { const b = [...p.querySelectorAll('.hud-xac-nhan-nut button')].find((x) => !x.classList.contains('nut-chinh')); if (b) b.click(); }, // nút Hủy / Thôi
      () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })),                              // phím Esc
      () => { const bg = p.closest('.hud-man-hoi'); if (bg) bg.click(); },                                                                       // bấm nền
    ];
    for (const f of tries) {
      try { f(); } catch (e) { /* thử đường kế */ }
      await auSleep(0);
      if (!auConfirmPanel()) { info.closed = true; break; }
    }
    return info;
  }
  // Trả về thông tin bảng vừa đóng (hoặc null nếu không có bảng), có ghi nhật ký.
  async function auBypassConfirm() {
    if (!auConfirmPanel()) return null;
    const r = await auDismissConfirm();
    if (r) auLog('Phát hiện bảng xác nhận “' + (r.title || 'không tên') + '”' + (r.nguy ? ' (cảnh báo nguy hiểm)' : '') + ': ' + (r.closed ? 'đã đóng theo đường Hủy, không đồng ý.' : 'chưa đóng hẳn được, bạn đóng giúp.'), 'vk-bad');
    return r;
  }
  // Mức rủi ro của trận đang mở, tính y như game tô màu lựa chọn giao chiến (thắng → Xanh/Vàng; thua → Đỏ, cách ≥ 4 bậc → Tím).
  function auBattleLevel(run, p) {
    if (!p) return 'unknown';
    if (p.thang) return (p.ketQua && p.ketQua.thuongThe) ? 'ngang_suc' : 'an_toan';
    try { const t = run.tran, d = Math.max(...t.dich.map((x) => x.bac)) - t.ta.bac; if (d >= 4) return 'tu_dia'; } catch (e) { /* bỏ qua */ }
    return 'hiem';
  }

  // ── 7.12.1: Né yêu thú bị dính debuff sau khi bị giết. Đọc sống từ bảng rơi (roi) của chính yêu thú trong content game:
  // mục nào cộng số ÂM vào chỉ số (khi_van -1 của các loài Hạc…) hoặc cộng Tâm Ma/Thương Thế/Nghiệp thì coi là hậu quả xấu. Không còn dò theo chữ "Hạc" trong tên,
  // nên loài mới (hoặc do mod thêm) có hậu quả tương tự cũng được né, còn loài tên Hạc mà game không phạt thì không bị né oan.
  const AU_KILL_META = new Set(['if', 'log', 'lore', 'loi', 'uu_tien', 'so', 'ngau_nhien']);
  const AU_KILL_POS_BAD = new Set(['tam_ma', 'thuong_the', 'nghiep', 'nghiep_luc']);
  const AU_KILL_LABEL = { khi_van: 'Khí Vận', tho_nguyen: 'Thọ Nguyên', tam_ma: 'Tâm Ma', thuong_the: 'Thương Thế', linh_thach: 'Linh Thạch', tu_vi: 'Tu Vi', nghiep: 'Nghiệp', nghiep_luc: 'Nghiệp' };
  const auKillCache = new Map();
  function auKillDebuff(def) {
    if (!def || !Array.isArray(def.roi)) return [];
    const key = def.id || def.ten; if (key && auKillCache.has(key)) return auKillCache.get(key);
    const out = [];
    for (const r of def.roi) {
      if (!r || typeof r !== 'object') continue;
      for (const [k, v] of Object.entries(r)) {
        if (AU_KILL_META.has(k)) continue;
        const n = typeof v === 'number' ? v : (v && typeof v === 'object' && typeof v.so === 'number' && ['linh_thach', 'tu_vi', 'khi_van', 'tho_nguyen'].includes(k) ? v.so : NaN);
        if (!Number.isFinite(n)) continue;
        if (n < 0 || (AU_KILL_POS_BAD.has(k) && n > 0)) {
          const ch = r.if && typeof r.if.ngau_nhien === 'number' ? Math.round(r.if.ngau_nhien * 100) + '%' : 'chắc chắn';
          out.push((AU_KILL_LABEL[k] || k) + ' ' + (n > 0 ? '+' : '') + n + ' (' + ch + ')');
        }
      }
    }
    if (key) auKillCache.set(key, out);
    return out;
  }
  // Nhận diện mục tiêu cần né: yêu thú có hậu quả xấu khi bị giết theo bảng rơi của game (7.12.2: bỏ riêng Thực Thiết Thú, tickbox debuff đã thay).
  function auAvoidTargets(tran, opt) {
    const out = [], seen = new Set();
    if (!opt.neDebuff) return out;
    for (const e of (tran && tran.dich) || []) {
      if (!e || (e.khiHuyet != null && e.khiHuyet <= 0)) continue;
      let def = null; try { def = C().enemies.get(e.id); } catch (_) {}
      const name = String((def && def.ten) || e.ten || e.id || ''), debuff = auKillDebuff(def);
      if (debuff.length && !seen.has(e.id || name)) { out.push({ id: e.id, name: name + ' (giết bị ' + debuff.join(', ') + ')' }); seen.add(e.id || name); }
    }
    return out;
  }

  // Chỉ đưa vào gói những món có thể thay thế; không dùng đồ khóa, phẩm 8 hoặc vật phẩm có tag đặc biệt.
  // Phẩm 7 chỉ là phương án dự phòng khi giá game <= 26.000 và không có tag đánh dấu đồ quý.
  // 8.15.2-thu.1: món nguyên liệu chế tác (dược liệu, khoáng, phù liệu, yêu tài, đặc sản): loại nguyên_lieu / linh_duoc / yeu_tai / dac_san hoặc có trong NL_META (bảng nguyên liệu của Tool)
  function auLaNguyenLieu(item) {
    if (!item) return false;
    if (item.loai === 'nguyen_lieu' || item.loai === 'linh_duoc' || item.loai === 'yeu_tai' || item.loai === 'dac_san') return true;
    try { return !!(NL_META[item.id] || NL_META[idGoc(item.id)]); } catch (e) { return false; }
  }
  function auBuildGiftOffer(tran, greed, cost) {
    const core = S.core, content = C(), player = G().state.run.nhanVat;
    if (!core || typeof core.giaTriGoiNem !== 'function' || typeof core.tiLeThoatNem !== 'function')
      return { error: 'Game API thiếu giaTriGoiNem/tiLeThoatNem; không thể xác minh gói hối lộ.' };
    if (!cost || !Number.isFinite(Number(cost.linhThach)) || Number(cost.linhThach) <= 0)
      return { error: 'Không đọc được giá trị Linh Thạch cần để bỏ chạy.' };
    const locked = new Set(Array.isArray(player.lockedItems) ? player.lockedItems : []);
    const inventory = tran.ta && tran.ta.tui || {};
    const protectedTags = new Set(['di_bao', 'chi_khai_bao', 'ngu_linh', 'nghich_thien', 'co']);
    const cfgSan = AU.cfg.san || {}, giuNL = cfgSan.giuNL !== false, giuId = new Set(auNlDs(cfgSan).map((m) => m.id));
    const candidates = [];
    for (const [id, count0] of Object.entries(inventory)) {
      const count = Math.floor(Number(count0) || 0);
      if (count <= 0 || locked.has(id)) continue;
      const item = content.items && content.items.get(id);
      if (!item || item.loai === 'lenh_bai') continue;
      if (giuId.has(id) || (giuNL && auLaNguyenLieu(item))) continue; // 8.15.2-thu.1: không ném nguyên liệu đang săn / nguyên liệu chế tác
      const grade = Number(item.pham_cap), price = Number(item.gia);
      if (!Number.isFinite(grade) || grade < 1 || grade >= 8 || !Number.isFinite(price) || price <= 0) continue;
      const tags = Array.isArray(item.tag) ? item.tag : [];
      if (tags.some((tag) => protectedTags.has(tag))) continue;
      if (grade === 7 && price > 26000) continue;
      candidates.push({ id, count, grade, price, name: item.ten || id });
    }
    candidates.sort((a, b) => a.grade - b.grade || a.price - b.price || a.id.localeCompare(b.id));

    const offer = { linhThach: 0, items: {} };
    const valueOf = () => Number(core.giaTriGoiNem(offer, content));
    const chanceOf = () => Number(core.tiLeThoatNem(tran, offer, content));
    const safe = () => {
      const value = valueOf(), chance = chanceOf();
      return Number.isFinite(value) && Number.isFinite(chance) && chance >= 1;
    };
    const result = () => ({ offer: { linhThach: offer.linhThach, items: { ...offer.items } }, value: valueOf(), chance: chanceOf(), items: candidates.filter((x) => offer.items[x.id]).map((x) => ({ name: x.name, count: offer.items[x.id] })) });
    for (const item of candidates) {
      const have = Math.max(0, Math.floor(item.count));
      if (!have) continue;
      const previous = offer.items[item.id] || 0;
      offer.items[item.id] = previous + have;
      if (safe()) {
        // Tìm số lượng nhỏ nhất được chính helper game xác nhận chắc chắn thoát.
        let lo = 1, hi = have;
        while (lo < hi) {
          const mid = Math.floor((lo + hi) / 2);
          offer.items[item.id] = previous + mid;
          if (safe()) hi = mid; else lo = mid + 1;
        }
        offer.items[item.id] = previous + lo;
        return result();
      }
    }

    // Chỉ policy all mới cho phép bù phần thiếu bằng Linh Thạch; policy items tuyệt đối không ném tiền.
    if (greed === 'all') {
      const available = Math.max(0, Math.floor(Number(tran.ta.linhThach || 0) - Number(tran.ta.linhThachMat || 0)));
      if (available > 0) {
        offer.linhThach = available;
        if (safe()) {
          let lo = 1, hi = available;
          while (lo < hi) {
            const mid = Math.floor((lo + hi) / 2);
            offer.linhThach = mid;
            if (safe()) hi = mid; else lo = mid + 1;
          }
          offer.linhThach = lo;
          return result();
        }
      }
    }
    return null;
  }

  // Né mục tiêu trước Tốc Chiến/đòn đánh. Hối lộ chỉ thực hiện khi helper game xác nhận chắc chắn 100% thoát.
  function auEscapeTargets(st, tran, targets) {
    const g = G(), names = targets.map((x) => x.name).join('、'), neIds = ((tran && tran.dich) || []).map((d) => d && d.id).filter(Boolean); // 8.15.2-thu.1
    if (!tran || tran.ketThuc) return { stop: 'Phát hiện ' + names + ' nhưng trận đã kết thúc; Auto không thể đảo ngược kết quả.' };
    if (tran.pvp) return { stop: 'Gặp ' + names + ' trong trận có luật/đấu bạn; Auto không tự bỏ chạy.' };
    if (tran.daGiaoChien && tran.luot !== 'ta') return { stop: 'Gặp ' + names + ' nhưng chưa tới lượt nhân vật. Auto dừng, không Tốc Chiến hay tung chiêu.' };
    const core = S.core;
    if (!core || typeof core.escapeBlock !== 'function' || typeof core.escapeGreed !== 'function' || typeof core.giaBoChay !== 'function')
      return { stop: 'Gặp ' + names + ' nhưng Game API thiếu hàm kiểm tra đường chạy/greed/giá chạy. Auto dừng, không tấn công.' };
    let blocked = '';
    try { blocked = core.escapeBlock(tran) || ''; } catch (e) { blocked = String(e && e.message || e); }
    if (blocked) return { stop: 'Gặp ' + names + ' nhưng game khóa đường bỏ chạy: ' + blocked + '. Auto dừng, không tấn công.' };

    let greed, cost;
    try { greed = core.escapeGreed(tran); cost = core.giaBoChay(tran); }
    catch (e) { return { stop: 'Không đọc được policy/giá bỏ chạy từ game: ' + String(e && e.message || e) + '. Auto dừng, không tấn công.' }; }
    if (!['none', 'items', 'all'].includes(greed)) return { stop: 'Game trả policy hối lộ không xác định (' + String(greed) + '). Auto dừng, không đoán.' };
    if (!cost || !Number.isFinite(Number(cost.nam))) return { stop: 'Không đọc được giá Huyết Độn từ core game; Auto dừng để tránh tiêu thọ không kiểm soát.' };

    let method = 'huyet_don', gift = null, giftFallbackReason = '';
    if (greed === 'items' || greed === 'all') {
      try { gift = auBuildGiftOffer(tran, greed, cost); }
      catch (e) { giftFallbackReason = 'không kiểm tra được gói hối lộ: ' + String(e && e.message || e); }
      if (gift && gift.error) { giftFallbackReason = gift.error; gift = null; }
      if (gift) method = 'nem_do';
      else if (!giftFallbackReason) giftFallbackReason = 'không có gói đạt xác suất thoát 100%';
    } else giftFallbackReason = 'đối thủ không nhận Linh Thạch/vật phẩm';
    if (method === 'huyet_don') {
      const lifeLeft = auLifeLeft(), minLife = Math.max(0, Number(AU.cfg.san.tho) || 0), years = Number(cost.nam);
      if (!Number.isFinite(lifeLeft) || !Number.isFinite(years) || years < 0)
        return { stop: 'Không xác minh được Thọ Nguyên còn lại/chi phí Huyết Độn. Auto dừng, không tấn công.' };
      if (lifeLeft - years < minLife) return { stop: 'Gặp ' + names + ': Huyết Độn cần ' + years + ' năm, sẽ làm Thọ Nguyên còn ' + Math.floor(lifeLeft - years) + ' năm, thấp hơn ngưỡng dừng ' + minLife + '. Auto dừng, không tấn công.' };
      if (tran.daGiaoChien) {
        const injury = Number(g.state.run.nhanVat.thuongThe);
        const injuryLimit = Math.max(1, Math.floor(Number(AU.cfg.san.thuong) || 1));
        if (!Number.isFinite(injury) || injury + 1 >= injuryLimit)
          return { stop: 'Gặp ' + names + ': Huyết Độn khi đã giao chiến gây thêm 1 bậc Thương Thế; sẽ chạm ngưỡng dừng ' + AU_TT_TEN[injuryLimit] + '. Auto dừng, không tấn công.' };
      }
    }
    if (typeof g.hanhDongTran !== 'function') return { stop: 'Gặp ' + names + ' nhưng Game API hiện tại không có hanhDongTran; Auto dừng để tránh giao chiến.' };
    const action = method === 'nem_do'
      ? { loai: 'bo_chay', gia: 'nem_do', nem: gift.offer }
      : { loai: 'bo_chay', gia: 'huyet_don' };
    const r = auCall(() => g.hanhDongTran(action));
    if (!r.ok) return { stop: 'Gặp ' + names + ' nhưng game không cho bỏ chạy: ' + r.err + '. Auto dừng, không tấn công.' };
    const after = G().state.run.tran;
    if (!after || after.ketThuc !== 'bo_chay')
      return { stop: 'Đã gửi lệnh bỏ chạy với ' + names + ' nhưng game chưa xác nhận kết quả bo_chay. Auto dừng ngay, không thử tấn công.' };
    st.avoidedTargets = (st.avoidedTargets || 0) + 1;
    if (!st.neDich) st.neDich = new Set(); for (const id of neIds) st.neDich.add(id); // 8.15.2-thu.1: nhớ con vừa bỏ chạy, không chọn lại trong phiên Auto
    const detail = method === 'nem_do'
      ? 'gói đồ ' + gift.items.map((x) => x.name + (x.count > 1 ? ' ×' + x.count : '')).join(', ') + (gift.offer.linhThach ? ' + ' + gift.offer.linhThach + ' Linh Thạch' : '') + ' (giá trị ' + gift.value + ', xác suất ' + Math.round(gift.chance * 100) + '%)'
      : 'Huyết Độn (đốt ' + cost.nam + ' năm Thọ Nguyên; ' + giftFallbackReason + ')';
    auLog('Phát hiện ' + names + ' · tự bỏ chạy bằng ' + detail + ', không Tốc Chiến/không tấn công.', 'vk-ok');
    return 'ok';
  }

  // ── Xử lý việc đang dở (trận, sự kiện) dùng chung cho cả hai Auto.
  // Trả về 'idle' (không có việc dở), 'ok' (vừa xử lý một bước) hoặc { stop: lý do }.
  const AU_KIND_BIET = ['su_kien', 'chien_dau', 'tu_luyen', 'cua_hang', 'bi_canh', 'dot_pha', 'tong_mon', 'linh_mach']; // EncounterKind trong tu-tien.d.ts
  function auPending(st, opt) {
    opt = opt || {}; opt.neDich = st.neDich || null;
    const g = G(), run = g.state.run;
    if (run.thongBaoDai) auCall(() => g.closeLongNotice());
    if (run.tran) {
      if (run.tran.ketThuc) {
        const kq = run.tran.ketThuc, aiF = st.aiFight; st.aiFight = false;
        if (kq === 'thua' && (st.dktCuoi || st.doanCuoi !== undefined)) { auLog('Thua trận. ' + (st.dktCuoi || 'Dự Kiến Thật chưa chạy') + '; dự đoán nhanh lúc chọn con: ' + ({ 2: 'thắng chắc', 1: 'có thể thắng', 0: 'thua', '-1': 'không rõ' }[st.doanCuoi] || 'chưa có') + '.', 'vk-bad'); }
        st.dktCuoi = null; st.doanCuoi = undefined;
        const r = auCall(() => g.xongTran());
        if (r.ok && aiF) { st.fights++; st.aiFights = (st.aiFights || 0) + 1; if (kq === 'thang' || kq === 'enemy_fled') st.wins++; auLog('AI đánh xong trận: ' + ({ thang: 'đắc thắng', thua: 'bại trận', bo_chay: 'thoát thân', enemy_fled: 'đối phương tháo chạy', het_hiep: 'đối phương rút đi' }[kq] || kq) + '.', (kq === 'thang' || kq === 'enemy_fled') ? 'vk-ok' : kq === 'het_hiep' ? '' : 'vk-bad'); }
        return r.ok ? 'ok' : { stop: 'Không kết thúc được trận: ' + r.err };
      }
      if (opt.hunt && st.tranSeen !== run.tran) { // 7.13.0-thu.3: ghi nguồn trận để biết Tinh Anh/Boss tới từ đâu
        st.tranSeen = run.tran;
        try {
          const kIn = run.viTri + '|' + (run.tran.dich || []).map((d) => d.id).join(',') + '|' + run.nam, inLai = st.tranKey === kIn; st.tranKey = kIn; // 8.15.2-thu.1: cùng chỗ, cùng địch, cùng thời điểm thì không in lại
          let src = 'phục kích hoặc trận mở sẵn'; if (run.active) { const ed = C().encounters.get(run.active.id); src = 'việc lạ “' + ((ed && ed.ten) || run.active.id) + '”'; }
          const lp = st.lastPick ? ' › ' + st.lastPick : ''; st.lastPick = null;
          if (!inLai) auLog('Vào trận: ' + ((run.tran.dich || []).map((d) => (d.ten || d.id) + ' [' + auMucKey(d.muc) + ']').join(', ') || '?') + (run.tran.muc ? ' · mức ép ' + run.tran.muc : '') + ' · nguồn: ' + src + lp + '.', '');
        } catch (e) { /* bỏ qua */ }
      }
      if (opt.hunt && st.aiFight && run.tran.daGiaoChien && !auMucBad(run.tran, auMucNorm(opt.muc)).length) return auAiStep(st, run.tran, 'đang đánh'); // 7.13.0-thu.18: trận nối tiếp / đối thủ mới nhảy vào có loại chưa tích thì không đánh tiếp mà xuống kiểm loại quái
      if (opt.hunt && opt.neDebuff) {
        const targets = auAvoidTargets(run.tran, opt);
        if (targets.length) return auEscapeTargets(st, run.tran, targets);
      }
      const p = g.duKienTran();
      if (!p) return { stop: 'Không đọc được dự đoán của trận đang mở. Dừng để bạn tự đánh trong game.' };
      const lv = auBattleLevel(run, p), m = auMauOf(lv);
      if (opt.hunt) { const gd = auDeathGuard(st, run.tran, p); if (gd) return gd; } // 7.13.0-thu.1: chặn tử trận khi mang thương
      if (opt.hunt && !auColorOK(lv, opt.mau)) return { stop: 'Trận ' + m[0] + ' (' + m[2] + ') nằm ngoài màu đã chọn (' + auMauLabel(opt.mau) + '). Dừng để bạn tự quyết định trong game.', danger: lv };
      if (opt.hunt) { // 7.12.3: loại quái mục tiêu
        const mucs = auMucNorm(opt.muc), bad = auMucBad(run.tran, mucs);
        if (bad.length) {
          const msg = 'Đối thủ là ' + bad.map((k) => AU_MUC_TEN[k]).join(', ') + ', ngoài loại mục tiêu đã chọn (' + auMucLabel(mucs) + ').';
          if (opt.mucLa !== 'dung') { // 7.13.0-thu.3: Gặp Loại Quái Không Tích = Bỏ chạy (mặc định)
            const r = auEscapeTargets(st, run.tran, [{ name: bad.map((k) => AU_MUC_TEN[k]).join(', ') + ' (ngoài loại mục tiêu)' }]);
            if (r && r.stop) return { stop: msg + ' Không bỏ chạy được: ' + r.stop };
            return r;
          }
          return { stop: msg + ' Dừng để bạn tự quyết định trong game.' };
        }
      }
      if (p.duocTocChien) {
        const r = auCall(() => g.tocChienTran());
        if (!r.ok) return { stop: 'Không Tốc Chiến được: ' + r.err };
        st.fights++; if (p.thang) st.wins++;
        return 'ok';
      }
      if (opt.hunt) { const gd = auDktGate(st, run.tran); if (gd) return gd; } // 7.13.0-thu.8: Dự Kiến Thật trước khi để AI tự đánh
      if (opt.hunt) { // màu đã được tích nên để AI của game tự đánh thay vì dừng
        const names = [...new Set((run.tran.dich || []).map((d) => d.ten || d.id))].slice(0, 3).join(', ');
        return auAiStep(st, run.tran, m[0] + ' (' + m[2] + ') với ' + (names || 'đối thủ'));
      }
      if (!p.thang) return { stop: 'Trận ' + m[0] + ' (' + m[2] + '): game dự đoán thua nên không cho Tốc Chiến, Auto không tự đánh tay. Dừng để bạn tự đánh trong game.' };
      return { stop: 'Trận ' + m[0] + ' nhưng game không cho Tốc Chiến (đối thủ Tinh Anh hay Boss, hoặc khí huyết có lúc dưới 60%). Dừng để bạn tự đánh trong game.' };
    }
    if (run.nhanVat && run.nhanVat.pendingEnlightenment) return { stop: 'Phá được đạo chướng: chọn một trong ba ngộ trong game rồi bật lại Auto.' + (dcChoText(run.nhanVat) ? ' (' + dcChoText(run.nhanVat) + ')' : '') }; // 8.10.1-thu.2: Tool không tự chọn ngộ
    if (run.active) {
      const a = run.active;
      if (opt.shopId && a.id === opt.shopId && g.shopView()) return 'idle';
      if (opt.dgId && a.id === opt.dgId && typeof g.auctionView === 'function' && g.auctionView()) return 'idle';   // thu.30: Auto Đấu Giá đang ở trong phiên
      if (a.done) { const r = auCall(() => g.closeEncounter()); return r.ok ? 'ok' : { stop: 'Không đóng được việc: ' + r.err }; }
      if (a.waiting && a.waiting.kind === 'enemy_escape') { // 7.12.4: đối phương mang thương tháo chạy sau trận: Buông tha (nhặt nửa chiến lợi phẩm) nếu game không cảnh báo hậu quả
        if (typeof g.pursuitOptions !== 'function' || typeof g.choosePursuit !== 'function') return { stop: 'Đối phương tháo chạy nhưng Game API thiếu pursuitOptions hoặc choosePursuit. Xử lý trong game rồi bấm chạy lại.' };
        let ops = []; try { ops = g.pursuitOptions() || []; } catch (e) { ops = []; }
        const chs = ops.find((o) => o && o.id === 'chase'); // 8.15.1-thu.1: ô "Đuổi theo khi địch bỏ chạy" của Auto Săn Yêu
        if (opt.hunt && AU.cfg.san.duoi === true && chs && !chs.canhBao) {
          const r0 = auCall(() => g.choosePursuit('chase'));
          if (!r0.ok) return { stop: 'Không chọn được Đuổi theo: ' + r0.err };
          auLog('Đối phương tháo chạy: Đuổi theo.', '');
          return 'ok';
        }
        const rel = ops.find((o) => o && o.id === 'release');
        if (!rel) return { stop: 'Đối phương tháo chạy nhưng không đọc được lựa chọn Buông tha. Xử lý trong game rồi bấm chạy lại.' };
        if (rel.canhBao) return { stop: 'Đối phương tháo chạy; Buông tha có hậu quả (' + String(rel.canhBao).slice(0, 120) + '). Dừng để bạn tự quyết định trong game.' };
        const r = auCall(() => g.choosePursuit('release'));
        if (!r.ok) return { stop: 'Không chọn được Buông tha: ' + r.err };
        auLog('Đối phương mang thương tháo chạy: Buông tha, nhặt nửa chiến lợi phẩm.', '');
        return 'ok';
      }
      if (a.waiting && a.waiting.kind === 'loi_choi' && SKC.au.boMini !== false && typeof g.questModeView === 'function' && typeof g.questModeAct === 'function') { // 8.10.1-thu.2: mini game: bấm Bỏ qua khi game cho (kết theo chỉ số)
        let qv = null; try { qv = g.questModeView(); } catch (e) { qv = null; }
        const sk = qv && qv.skip;
        if (sk && sk.allowed && !qv.busy) {
          const key = a.id + '|' + (qv.kind || ''); st.bmN = st.bmKey === key ? (st.bmN || 0) + 1 : 1; st.bmKey = key;
          if (st.bmN > 6) return { stop: 'Bấm Bỏ qua mini game nhiều lần mà game vẫn giữ màn này. Xử lý trong game rồi bấm chạy lại.' };
          const r = auCall(() => g.questModeAct(sk.session ? { type: 'skip_session' } : { type: 'skip' }));
          if (r.ok) { auLog('Bỏ qua ' + auSach((G().env.content.encounters.get(a.id) || {}).ten || a.id) + ' (kết theo chỉ số: ' + (sk.level || '?') + (typeof sk.p === 'number' ? ', ' + Math.round(sk.p * 100) + '%' : '') + ').', ''); return 'ok'; }
          return { stop: 'Không bấm được Bỏ qua mini game: ' + r.err + '. Xử lý trong game rồi bấm chạy lại.' };
        }
        return { stop: 'Mini game đang chờ bạn' + (sk && sk.reason ? ' (không Bỏ qua được: ' + sk.reason + ')' : '') + '. Xử lý trong game rồi bấm chạy lại.' };
      }
      if (a.waiting) return { stop: 'Có việc đang chờ bạn quyết định (' + a.waiting.kind + '). Xử lý trong game rồi bấm chạy lại.' };
      const v = g.encounterView();
      if (!v) return { stop: 'Có việc dở mà Tool không đọc được. Xử lý trong game rồi bấm chạy lại.' };
      if (v.kind && !AU_KIND_BIET.includes(v.kind)) return { stop: 'Gặp màn lạ (kind “' + v.kind + '”: “' + (v.ten || v.id) + '”, mini game hay kỳ ngộ mới?), Auto không biết xử lý. Xử lý trong game rồi bấm chạy lại.' }; // game 0.3.1a
      if (opt.hunt && v.id === 'ev.san_yeu') { const sy = auSanYeuMo(st, v, opt, a); if (sy) return sy; } // 7.14.0-thu.2: xét cả đầu đàn và "Săn loài khác…"
      // 7.14.0-thu.4 / thu.21: bật ô Auto Sự Kiện của Auto Săn / Buôn (cfg.sks) thì sự kiện thường gặp trên đường (Săn Yêu, Buôn Bán) chọn theo Auto Sự Kiện (lối lời nhất, không trận hiểm); không có lối lợi rõ thì như cũ.
      if ((!v.kind || v.kind === 'su_kien') && !/^ev\.(san_yeu|truy_tim_|yeu_thu_lang_thang)/.test(v.id)) { const sk = skAutoTrongAuto(a, !!opt.skAuto); if (sk) return sk; }
      const pick = auPick(v, opt);
      if (!pick) return { stop: 'Gặp việc cần bạn quyết định: “' + (v.ten || v.id) + '”. Xử lý trong game rồi bấm chạy lại.' };
      if (opt.hunt && pick.risk && !auColorOK(pick.risk.level, opt.mau)) { // lựa chọn giao chiến có màu ngoài danh sách được tích
        const m = auMauOf(pick.risk.level);
        return { stop: 'Lựa chọn “' + pick.text + '” là ' + m[0] + ' (' + m[2] + '), ngoài màu đã chọn (' + auMauLabel(opt.mau) + '). Dừng để bạn tự quyết định trong game.', danger: pick.risk.level };
      }
      if (opt.hunt && !pick.thoat) { // 7.13.0-thu.18: chốt cuối, không bao giờ chọn lựa chọn giao chiến có loại quái chưa tích
        let def = null; try { def = C().encounters.get(v.id); } catch (e) { def = null; }
        const ch = def && ((def.choices || [])[pick.index] || (def.choices || []).find((y) => y.text === pick.text));
        const mk = ch ? auChoiceMuc(def, ch, a.vars) : null, mucs = auMucNorm(opt.muc);
        if (mk !== null && !mucs.includes(mk)) {
          const out = (v.choices || []).find((c) => c.available && c.thoat);
          if (out) {
            if (v.id === 'ev.san_yeu') { const vt = run.viTri; st.thoiSY = st.thoiSY || {}; st.thoiSY[vt] = (st.thoiSY[vt] || 0) + 1; if (st.thoiSY[vt] >= 3) { st.bad.add(vt); st.thoiSY[vt] = 0; auLog('Săn yêu ở ' + placeName(ctxLite(), vt) + ': 3 lần chỉ ra loài chưa tích, bỏ qua nơi này.', 'vk-warn'); } } // 8.6.1-thu.1: lưới chống lặp vô hạn
            auLog('Việc lạ “' + auSach(v.ten || v.id) + '”: lựa chọn “' + auSach(pick.text) + '” có ' + AU_MUC_TEN[mk] + ' (chưa tích), chọn “' + auSach(out.text) + '”.', ''); const r = auCall(() => g.choose(out.index)); return r.ok ? 'ok' : { stop: 'Không chọn được “' + out.text + '”: ' + r.err }; }
          return { stop: 'Việc lạ “' + (v.ten || v.id) + '”: lựa chọn còn lại “' + pick.text + '” có ' + AU_MUC_TEN[mk] + ', ngoài loại mục tiêu đã chọn (' + auMucLabel(mucs) + '). Dừng để bạn tự quyết định trong game.' };
        }
      }
      if (pick._safe != null) auLog('Việc lạ “' + (v.ten || v.id) + '”: chọn “' + pick.text + '” (lối nhẹ nhất, mức hại ước ' + Math.round(pick._safe) + ').', '');
      st.lastPick = auSach(pick.text) + (v.id === 'ev.san_yeu' && auDauDan(pick) ? ' (đầu đàn)' : ''); // 8.15.2-thu.1
      const r = auCall(() => g.choose(pick.index));
      return r.ok ? 'ok' : { stop: 'Không chọn được “' + pick.text + '”: ' + r.err };
    }
    if (run.bienCo) return { stop: 'Đang có biến cố chưa xử lý. Xem trong game rồi bấm chạy lại.' };
    try { if (sdKiem(true)) return 'ok'; } catch (e) { console.warn('[vkx săn đồ]', e); } // Săn Đồ: dừng chân ở nơi có tiệm bán món cần thì tự vào mua
    return 'idle';
  }
  // 7.12.3: việc lạ có lựa chọn giao chiến với Tinh Anh/Boss mà người dùng đã tích làm mục tiêu: chọn lựa chọn đó (Boss trước), miễn màu được tích
  // và không kèm hậu quả xấu khác ngoài trận đánh.
  function auPickElite(v, cs, opt, mucs) {
    let def = null; try { def = C().encounters.get(v.id); } catch (e) { return null; }
    if (!def) return null;
    let best = null;
    for (const vc of cs) {
      if (vc.thoat || vc.chance) continue;
      const ch = (def.choices || [])[vc.index] || (def.choices || []).find((x) => x.text === vc.text); if (!ch) continue;
      const mk = auChoiceMuc(def, ch, (G().state.run.active || {}).vars); if (mk === null || !mucs.includes(mk) || mk === 'thuong') continue; // 7.13.0-thu.3: mức quái lấy cả từ khuôn địch
      if (vc.risk && !auColorOK(vc.risk.level, opt.mau)) continue;
      let harm = null; try { harm = auChoiceHarm(def, vc, G().state.run, (lv) => auColorOK(lv, opt.mau), mucs); } catch (e) { harm = null; }
      if (harm === null) continue;
      const rank = (mk === 'boss' ? 0 : 1);
      if (!best || rank < best.rank) best = { vc, rank };
    }
    return best ? best.vc : null;
  }
  // 7.14.0-thu.2: ev.san_yeu đang mở. Game có 2 lựa chọn thật (con {yeu_thu}, con {dau_dan}) và nút giao diện "Săn loài khác… · N loài"
  // (không nằm trong choices: bấm loài là gọi targetedHunt ngay trong sự kiện). Trước đây Auto chỉ xét 2 lựa chọn thật; con đó sai màu / sai loại /
  // dính debuff thì dừng. Nay: lựa chọn thật nào đúng màu, đúng loại đã tích, không dính debuff thì để auPick chọn như cũ (không tốn tháng truy tìm);
  // không có thì truy tìm loài hợp nhất trong cả sổ loài của ô (auTruyPick). Trả null = để luồng cũ lo.
  // 7.14.0-thu.5: nhận lựa chọn 'Lùng con đầu đàn' theo dữ liệu sự kiện (combat {dau_dan}), không theo chữ trên nút (game đã có bản tiếng Anh).
  // 8.15.1-thu.1: bền hơn: index của view có thể lệch def.choices (thử cả tìm theo chữ), chấp nhận 'dau_dan' không ngoặc, rồi mới xét chữ
  function auDauDan(x) { try { const d = C().encounters.get('ev.san_yeu'), cs = (d && d.choices) || [], chs = [cs[x.index], cs.find((y) => y && y.text === x.text)].filter(Boolean); for (const ch of chs) if (/dau_dan/.test(JSON.stringify([ch.effects || [], ch.success || [], ch.failure || []]))) return true; } catch (e) { /* dùng chữ */ } return /đầu đàn|leader|alpha|头/i.test(String(x.text || '')); }
  // 8.6.1-thu.1: bỏ ký tự điều khiển / ô □ khỏi nhãn in vào nhật ký (chỉ dùng khi in, không dùng để so khớp)
  function auSach(s) { return String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2060\ufeff\u25a1\u25a0\ufffd]/g, '').replace(/\s+/g, ' ').trim(); }
  // 8.6.1-thu.1: mức quái thật của một lựa chọn ev.san_yeu (con {yeu_thu} có thể là Tinh Anh dù nhãn chỉ ghi "Săn X"); null nếu không đọc được
  function auSyMuc(x, vars) { try { const def = C().encounters.get('ev.san_yeu'); return auChoiceMuc(def, def && (def.choices || [])[x.index], vars); } catch (e) { return null; } }
  // 8.15.2-thu.1: khuôn địch của một lựa chọn ev.san_yeu (con {yeu_thu} hoặc {dau_dan}); null nếu không đọc được
  function auSyEnemy(x, vars) { const k = auDauDan(x) ? 'dau_dan' : 'yeu_thu', w = (vars || {})[k]; const id = typeof w === 'string' ? w : w && (w.id || w.value); let d = null; try { d = id ? C().enemies.get(id) : null; } catch (e) { d = null; } return d; }
  function auSanYeuMo(st, v, opt, a) {
    const g = G(), cfg = AU.cfg.san, mucs = auMucNorm(opt.muc), vars = (a && a.vars) || {};
    const cs = (v.choices || []).filter((c) => c.available && !c.thoat);
    const mk0 = (x) => { const m = auSyMuc(x, vars); return m && m !== 'thuong' ? m : (auDauDan(x) ? 'tinh_anh' : undefined); };
    const enemyOf = (x) => auSyEnemy(x, vars);
    const hop = cs.filter((x) => {
      if (auDauDan(x) ? !mucs.includes('tinh_anh') : !mucs.includes('thuong')) return false;
      if (st.neDich && st.neDich.size) { const dn = enemyOf(x), idn = dn && (dn.id || (typeof vars[auDauDan(x) ? 'dau_dan' : 'yeu_thu'] === 'string' ? vars[auDauDan(x) ? 'dau_dan' : 'yeu_thu'] : null)); if (idn && st.neDich.has(idn)) { if (st._syNe !== idn) { st._syNe = idn; auLog('Săn yêu: “' + auSach(x.text) + '” là con vừa bỏ chạy, săn loài khác.', ''); } return false; } } // 8.15.2-thu.1
      const mk = auSyMuc(x, vars); if (mk !== null && !mucs.includes(mk)) { if (!st._syLog || st._syLog !== x.text) { st._syLog = x.text; auLog('Săn yêu: “' + auSach(x.text) + '” là ' + AU_MUC_TEN[mk] + ' (chưa tích), săn loài khác.', ''); } return false; } // 8.6.1-thu.1: con thật là loại chưa tích
      if (x.risk && !auColorOK(x.risk.level, opt.mau)) return false;
      if (opt.neDebuff) { const d = enemyOf(x); if (d && auKillDebuff(d).length) return false; }
      if (cfg.doanTruoc !== false) { const d = enemyOf(x); if (d && auDoanTruoc(d, mk0(x)) === 0) { if (st._syDoan !== x.text) { st._syDoan = x.text; auLog('Săn yêu: “' + auSach(x.text) + '” dự đoán thua, săn loài khác.', ''); } return false; } }
      return true;
    });
    if (hop.length) return null; // auPick chọn (ưu tiên đầu đàn khi tích Tinh Anh)
    const chiTinhAnh = !mucs.includes('thuong') && mucs.includes('tinh_anh'); // 8.15.1-thu.1: chỉ tích Tinh Anh: không đi săn con thường
    const syKey = (v.id || '') + '|' + cs.map((x) => x.text).join('/');
    if (chiTinhAnh && st._syDiag !== syKey) { st._syDiag = syKey; auLog('Săn yêu (chẩn đoán, chỉ tích Tinh Anh): ' + (cs.map((x) => '“' + auSach(x.text) + '” #' + x.index + ' đầu đàn=' + (auDauDan(x) ? 'có' : 'không') + ' mức=' + (auSyMuc(x, vars) || '?')).join('; ') || 'không có lựa chọn') + '.', ''); }
    const thoi = () => { const out = (v.choices || []).find((c) => c.available && c.thoat); if (!out) return null; auLog('Săn yêu: chỉ tích Tinh Anh, không có con đầu đàn hợp → chọn “' + auSach(out.text) + '”, không săn con thường.', ''); const r = auCall(() => g.choose(out.index)); return r.ok ? 'ok' : { stop: 'Không chọn được “' + out.text + '”: ' + r.err }; };
    if (typeof g.targetedHunt !== 'function') return chiTinhAnh ? thoi() : null;
    const tp = auTruyPick(st, Object.assign({}, cfg, { cach: cfg.cach === 'nl' ? 'nl' : 'truy' }));
    if (tp === 'ok') { auLog('“Săn ' + (cs[0] ? auSach(cs[0].text).replace(/^Săn\s*/i, '') : 'yêu thú') + '” và con đầu đàn không hợp (màu / loại / debuff) → chọn loài khác trong sổ loài của ô.', ''); return 'ok'; }
    if (tp === 'skip') { const out = (v.choices || []).find((c) => c.available && c.thoat); if (out) { const r = auCall(() => g.choose(out.index)); return r.ok ? 'ok' : { stop: 'Không chọn được “' + out.text + '”: ' + r.err }; } }
    return chiTinhAnh ? thoi() : null;
  }
  function auPick(v, opt) {
    const cs = (v.choices || []).filter((c) => c.available);
    if (opt.hunt) {
      const mucs = auMucNorm(opt.muc), okC = (x) => !x.risk || auColorOK(x.risk.level, opt.mau);
      if (v.id === 'ev.san_yeu') {
        const syVars = (G().state.run.active || {}).vars, syOK = (x) => { const mk = auSyMuc(x, syVars); if (opt.neDich && opt.neDich.size) { const dn = auSyEnemy(x, syVars); if (dn && opt.neDich.has(dn.id)) return false; } return mk === null || mucs.includes(mk); }; // 8.6.1-thu.1
        const norm = mucs.includes('thuong') ? cs.find((x) => !x.thoat && !auDauDan(x) && syOK(x)) : null;
        const apex = mucs.includes('tinh_anh') ? cs.find((x) => !x.thoat && auDauDan(x) && syOK(x)) : null;
        const list = [apex, norm].filter(Boolean); // Tinh Anh được ưu tiên khi cùng được tích
        const c = list.find(okC) || list[0]; if (c) return c;
      }
      if (mucs.includes('tinh_anh') || mucs.includes('boss')) { const c = auPickElite(v, cs, opt, mucs); if (c) return c; }
      if (v.id === 'ev.yeu_thu_lang_thang' || v.id === 'ev.truy_tim_yeu' || v.id === 'ev.truy_tim_dau_dan') { // 7.13.0-thu.3: bỏ lựa chọn giao chiến có loại quái ngoài danh sách tích
        let def = null; try { def = C().encounters.get(v.id); } catch (e) { def = null; }
        const vars = (G().state.run.active || {}).vars, mucOK = (x) => { if (!def) return true; const ch = (def.choices || [])[x.index] || (def.choices || []).find((y) => y.text === x.text); const mk = auChoiceMuc(def, ch, vars); return mk === null || mucs.includes(mk); };
        const dtOn = AU.cfg.san.doanTruoc !== false, doanOK = (x) => { if (!dtOn || !def) return true; const ch = (def.choices || [])[x.index] || (def.choices || []).find((y) => y.text === x.text); return auDoanVars(vars, auChoiceMuc(def, ch, vars)) !== 0; };
        const base = cs.filter((x) => !x.thoat && !x.chance && mucOK(x));
        const c = base.find((x) => okC(x) && doanOK(x)); if (c) return c; // 8.6.2-thu.2: thêm kiểm màu và dự đoán
        if (base.length && !cs.some((x) => x.thoat)) { auLog('Việc lạ “' + auSach(v.ten || v.id) + '”: không có lối thoát, vào trận để Dự Kiến Thật quyết.', ''); return base[0]; }
      }
    }
    const out = cs.find((x) => x.thoat) || cs.find((x) => /^bỏ qua/i.test(String(x.text || '').trim())); // việc lạ: chọn lối thoát không tốn gì (game 0.3.1a: mini game có nút "Bỏ qua")
    if (out) return out;
    return opt.safe ? auSafePick(v, cs, opt.hunt ? auMucNorm(opt.muc) : null) : null;
  }
  // 7.10.0: không có lối thoát miễn phí thì chấm thiệt hại tệ nhất của từng lối theo định nghĩa sự kiện trong dữ liệu game rồi chọn lối nhẹ nhất.
  // Chặn hẳn (trả null → Auto dừng cho bạn quyết): tâm ma, hao thọ, mất đồ, giao chiến Đỏ/Tím hay không đọc được màu, mất quá 30% linh thạch, việc cần xác nhận hay nhận việc.
  function auChoiceHarm(def, vc, run, okColor, mucs) {
    const ch = (def.choices || [])[vc.index] || (def.choices || []).find((x) => x.text === vc.text);
    if (!ch || ch.xac_nhan || ch.cap_viec) return null;
    if (!vc.thoat) { // game 0.3.1a: hiệu ứng Tool chưa biết (mini game, kỳ ngộ mới) → chưa rõ, không tự chọn
      try { const vr = (run && run.active && run.active.vars) || {}; for (const key of ['effects', 'success', 'partial', 'failure']) if (ch[key] && skNhanh(ch[key], def, vr).items.some((it) => it.unk)) return null; } catch (e) { return null; }
    }
    if (mucs) { const mk = auChoiceMuc(def, ch, run && run.active && run.active.vars); if (mk !== null && !mucs.includes(mk)) return null; } // 7.13.0-thu.3: giao chiến loại quái không tích thì không chọn
    const lt = Math.max(100, (run.nhanVat && run.nhanVat.linhThach) || 0);
    let h = 0;
    // game 28/11/2026: nghiệp/tâm ma > 0 ở mọi độ sâu và cả nhánh partial (random / chọn / danh sách con)
    const xauNgam = (x, d) => { if (!x || typeof x !== 'object' || d > 8) return false; if (Array.isArray(x)) return x.some((y) => xauNgam(y, d + 1)); return Object.entries(x).some(([k, v]) => ((k === 'tam_ma' || k === 'nghiep') && (typeof v !== 'number' || v > 0)) || (v && typeof v === 'object' && xauNgam(v, d + 1))); };
    for (const key of ['effects', 'success', 'partial', 'failure']) if (xauNgam(ch[key], 0)) return null;
    for (const key of ['effects', 'success', 'failure']) for (const ef of ch[key] || []) {
      if (!ef || typeof ef !== 'object') continue;
      for (const [k, v] of Object.entries(ef)) {
        if ((k === 'tam_ma' || k === 'nghiep') && (typeof v !== 'number' || v > 0)) return null; // thu.16: nghiệp cũng như tâm ma (đan/chùa không gỡ được)
        if (k === 'tho_nguyen' && (typeof v !== 'number' || v < 0)) return null;
        if (k === 'loi_choi' && SKC.au.boMini === false) return null; // 8.10.1-thu.2: mở mini game chỉ an toàn khi Auto tự Bỏ qua
        if (k === 'remove_item' || k === 'mat_dac_san' || k === 'tra_do_tinh_that') return null;
        if (k === 'injury') h += 25 * (Number(v) || 1);
        else if (k === 'linh_thach') { if (typeof v !== 'number') h += 30; else if (v < 0) { if (-v > lt * 0.3) return null; h += Math.min(100, -v * 100 / lt); } }
        else if (k === 'goto_scene') h += 20;
        else if (k === 'combat') { const lv = vc.risk && vc.risk.level; if (lv === 'an_toan') h += 10; else if (lv === 'ngang_suc') h += 40; else if (okColor && lv && okColor(lv)) h += 60; else return null; }
      }
    }
    return h;
  }
  const AU_SK_MAX = 60;
  function auSafePick(v, cs, mucs) {
    let def = null, run = null;
    try { def = C().encounters.get(v.id); run = G().state.run; } catch (e) { return null; }
    if (!def || !run) return null;
    let best = null;
    for (const c of cs) {
      const h = auChoiceHarm(def, c, run, null, mucs);
      if (h == null || h > AU_SK_MAX) continue;
      if (!best || h < best.h) best = { c, h };
    }
    if (!best) return null;
    return Object.assign({}, best.c, { _safe: best.h });
  }

  // ── 7.17.4-thu.48: phân loại Auto. Auto đi lại (dùng chung AU.run, một cái mỗi lúc vì nhân vật chỉ ở một nơi) và Auto nền (chạy cùng được).
  const AU_TEN = { buon: 'Auto Buôn Bán', san: 'Auto Săn Yêu', dg: 'Auto Đấu Giá', rr: 'Auto Reroll Tư Chất', tdbq: 'Tìm Đồ (bế quan)', ap: 'Auto Ấp Trứng' }, AU_TABK = { buon: 'abb', san: 'asy', dg: 'adg', rr: 'arr', tdbq: 'atd', ap: 'aap' };
  // Bấm Chạy khi Auto đi lại khác đang chạy: hộp hỏi ngay dưới nút thay cho nút xám im lặng. Trả true nếu đã hiện hộp (đừng làm gì thêm).
  // opt (7.17.4-thu.50): { neo: nút để chèn hộp ngay sau, nhan: chữ động từ trên nút "Dừng nó và …" (vd 'đi'), dùng cho nút Đi Đến không phải Auto }.
  function auChanHoi(kind, chay, opt) {
    const r = AU.run; if (!r || !r.running || r.kind === kind) return false;
    opt = opt || {};
    const cu = AU_TEN[r.kind] || 'Auto khác', moi = AU_TEN[kind] || 'Auto này';
    const old = body.querySelector('#au-xd'); if (old) old.remove();
    const box = document.createElement('div'); box.id = 'au-xd'; box.className = 'vk-warn'; box.style.cssText = 'margin-top:8px;padding:8px;font-size:13px';
    box.innerHTML = `Đang chạy <b>${esc(cu)}</b> (đã ${r.steps || 0} bước). Nhân vật chỉ ở một nơi nên chỉ chạy một Auto đi lại mỗi lúc.<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px"><button type="button" class="vk-btn" data-y="1">Dừng nó và ${opt.nhan ? esc(opt.nhan) : 'chạy ' + esc(moi)}</button><button type="button" class="vk-btn sec" data-n="1">Thôi</button></div>`;
    const row = (body.querySelector('.au-go') || {}).parentNode;
    if (opt.neo && opt.neo.isConnected) opt.neo.insertAdjacentElement('afterend', box);
    else if (row && row !== body) row.insertAdjacentElement('afterend', box); else body.insertAdjacentElement('afterbegin', box);
    box.querySelector('[data-n]').onclick = () => box.remove();
    box.querySelector('[data-y]').onclick = async () => {
      box.remove(); auStop(opt.nhan ? 'Bạn chọn ' + opt.nhan + ' đến nơi khác' : 'Chuyển sang ' + moi);
      for (let i = 0; i < 150 && AU.run && AU.run.running; i++) await auSleep(100);
      if (AU.run && AU.run.running) { UI.notify('Auto cũ chưa kịp dừng, thử lại sau ít giây.'); return; }
      chay();
    };
    return true;
  }
  // Nút Chạy: xám khi chính Auto này đang chạy; khi Auto đi lại khác chạy thì để bấm được (ra hộp hỏi) và ghi chữ "Đang chạy: …".
  function auGoPaint(kind) {
    const r = !!(AU.run && AU.run.running), cung = r && AU.run.kind === kind, kia = r && !cung;
    body.querySelectorAll('.au-go').forEach((x, i) => {
      x.disabled = cung;
      if (i !== 0) return;
      if (kia) { if (x.dataset.t0 === undefined) x.dataset.t0 = x.textContent; x.textContent = 'Đang chạy: ' + (AU_TEN[AU.run.kind] || 'Auto khác'); }
      else if (x.dataset.t0 !== undefined) { x.textContent = x.dataset.t0; delete x.dataset.t0; }
    });
    const sp = body.querySelector('#au-stop'); if (sp) sp.disabled = !cung;
  }
  // Thanh trạng thái Auto: đầu mọi tab nhóm Tự Động + chip nhỏ dưới thanh tab khi có Auto chạy.
  function auBarDs() {
    const walk = AU.run && AU.run.running ? { ten: AU_TEN[AU.run.kind] || 'Auto', tab: AU_TABK[AU.run.kind], id: 'walk' } : null, nen = [];
    if (kmAutoRunning()) nen.push({ ten: 'Auto Build' + (AU.cfg.km.watch ? ' (theo dõi)' : ''), tab: 'akm', id: 'km' });
    if (AU.cfg.sd && AU.cfg.sd.on) nen.push({ ten: 'Săn Đồ', tab: 'atd', id: 'sd' });
    if (SKC.soi.auto) nen.push({ ten: 'Auto Sự Kiện', tab: 'aus', id: 'sk' });
    return { walk, nen };
  }
  function auBarDung(id) {
    if (id === 'walk') auStop('Bạn bấm Dừng'); else if (id === 'km') auStop('Bạn bấm Dừng', 'km');
    else if (id === 'sd') { AU.cfg.sd.on = false; auSave(); } else if (id === 'sk') skAutoBat(false);
    auBarVe(); if (S.tab === 'atd' || S.tab === 'aus') render();
  }
  // Trợ Lý Gọn 1.2: chấm ● trên tab auto đang chạy; chỉ dựng lại thanh tab khi có tab đổi trạng thái
  function tabChamVe() {
    try { for (const b of groupsEl.querySelectorAll('button[data-k]')) if (tabDangChay(b.dataset.k) !== !!b.querySelector('.vkx-cham')) { drawTabs(); return; } } catch (e) { /* bỏ qua */ }
  }
  function auBarVe() {
    tabChamVe();
    try {
      const d = auBarDs(), co = !!(d.walk || d.nen.length);
      let chip = UI.win.querySelector('#vkx-auchip');
      if (!chip) { const sb = UI.win.querySelector('.vkx-subbar'); if (sb) { chip = document.createElement('div'); chip.id = 'vkx-auchip'; chip.style.cssText = 'display:none;font-size:11px;padding:2px 0;cursor:pointer;opacity:.85'; chip.onclick = () => { const dd = auBarDs(), t = (dd.walk || dd.nen[0] || {}).tab; if (t) goTab(t); }; sb.appendChild(chip); } }
      if (chip) { chip.style.display = co ? 'block' : 'none'; chip.textContent = co ? 'Auto: ' + (d.walk ? d.walk.ten : 'không đi lại') + (d.nen.length ? ' · nền ' + d.nen.length : '') : ''; }
      const old = body.querySelector('#au-bar');
      if (grpOf(S.tab)[0] !== 'au') { if (old) old.remove(); return; }
      if (!co) { if (old) old.remove(); return; }   // Trợ Lý Gọn 1.2: không có Auto nào chạy thì không hiện thanh
      const lk = (x) => `<span><span class="vkx-cham" style="color:var(--ngoc-luc)">●</span> <a data-aub="${x.tab}">${esc(x.ten)}</a> <button type="button" class="vk-btn sec" data-aus="${x.id}" title="Dừng ${esc(x.ten)}" style="padding:0 6px;min-height:0;font-size:11px;line-height:18px">■</button></span>`;
      const h = `<div id="au-bar" class="vkx-dong" title="Auto đi lại chỉ chạy một cái mỗi lúc vì nhân vật chỉ ở một nơi; Auto nền (Auto Build, Săn Đồ, Auto Sự Kiện) chạy cùng được." style="padding:4px 8px;margin-bottom:8px;border:1px solid var(--vien-trong)">${[d.walk].concat(d.nen).filter(Boolean).map(lk).join('')}</div>`;
      if (old) { if (old.dataset.k === h) return; old.remove(); }
      body.insertAdjacentHTML('afterbegin', h);
      const bar = body.querySelector('#au-bar');
      bar.dataset.k = h;
      bar.onclick = (ev) => { const a = ev.target.closest && ev.target.closest('[data-aub]'), b = ev.target.closest && ev.target.closest('[data-aus]'); if (b) auBarDung(b.dataset.aus); else if (a) goTab(a.dataset.aub); };
    } catch (e) { /* thanh trạng thái hỏng thì bỏ qua */ }
  }
  // ── Vòng chạy chung
  function auStart(kind, once) {
    if (AU.run && AU.run.running) { if (!auChanHoi(kind, () => auStart(kind, once))) auPaint(); return; }
    const g = G();
    if (!g || !g.state || !g.state.run) { UI.notify('Chưa có kiếp nào đang chơi.'); return; }
    if (g.state.run.ketThuc) { UI.notify('Kiếp này đã kết thúc.'); return; }
    auReadCfg(kind);
    AU.run = { kind, running: true, stop: false, once: !!once, fights: 0, wins: 0, trips: 0, profit: 0, steps: 0, stuck: 0,
      phase: 'plan', route: null, bad: new Set(), tried: 0, avoidedTargets: 0, msg: '', nam0: g.state.run.nam, lt0: g.state.run.nhanVat.linhThach, delay: (AU_TOC[AU.cfg[kind].toc] || AU_TOC.nhanh)[1], t0: performance.now() };
    auLog(kind === 'buon' ? 'Bắt đầu Auto Buôn Bán.' : 'Bắt đầu Auto Săn Yêu.', 'vk-ok');
    drawTabs(); auLoop();
  }
  function auStop(why, kind) {
    const st = kind === 'km' ? AU.km : AU.run; if (!st || !st.running) return;
    st.stop = true; if (why) st.msg = why; if (kind === 'km') S.kmAbort = true; auPaint();
  }
  async function auLoop() {
    const st = AU.run;
    try {
      if (!S.core) S.core = await loadCore((m) => { st.msg = m; auPaint(); });
      let slice = performance.now();
      while (!st.stop) {
        if (!G().state.run || G().state.run.ketThuc) { st.msg = 'Kiếp đã kết thúc.'; break; }
        const sig0 = auSig();
        const res = await auBuoc(st, () => auSanStep(st));
        st.steps++;
        if (res && res.stop) { st.msg = res.stop; break; }
        if (auSig() === sig0 && st.phase !== 'plan') { if (++st.stuck >= 4) { st.msg = 'Không tiến triển thêm (trạng thái game đứng yên). Kiểm tra trong game rồi chạy lại.' + (G().state.run.gateAsk ? ' Đang đứng ngoài cổng thu lệ phí: bật Tự nộp lệ phí vào thành hoặc tự nộp / vào trong game.' : ''); break; } } else st.stuck = 0;
        if (st.steps >= 4000) { st.msg = 'Đã chạy đủ 4000 bước, dừng để an toàn.'; break; }
        if (st.once) { st.msg = 'Đã chạy 1 bước.'; break; }
        auPaintSoon();
        if (st.delay > 0) { await auSleep(st.delay); slice = performance.now(); }
        else if (performance.now() - slice > 20) { await auYield(); slice = performance.now(); }
      }
    } catch (e) { console.error(e); st.msg = 'Lỗi: ' + ((e && e.message) || e); }
    st.running = false; st.stop = false; st.tEnd = performance.now();
    auLog('Dừng: ' + (st.msg || 'theo yêu cầu') + auChamCuoi(st.msg), st.msg && /^Đã (chạy đủ|đánh đủ)/.test(st.msg) ? 'vk-ok' : 'vk-bad');
    try { UI.notify('Tự Động dừng: ' + (st.msg || 'theo yêu cầu')); } catch (e) { /* bỏ qua */ }
    if (auPT) { clearTimeout(auPT); auPT = 0; }
    drawTabs(); auPaint();
  }

  const AU_KM_MODE = [['bal', 'Cân Bằng (Đánh + Tu Luyện)'], ['danh', 'Ưu Tiên Đánh Nhau'], ['tu', 'Ưu Tiên Tu Luyện'], ['dot', 'Ưu Tiên Đột Phá'], ['thu', 'Thuần Thủ (Hộ Thể, Khí Huyết, Sống Lâu)'], ['cong', 'Thuần Công (Sát Thương, Hạ Nhanh)']];
  // 7.13.0-thu.19: Nhiều Bộ: tích mục đích từng bộ (Đánh / Tu Luyện / Đột Phá), thứ tự bộ chọn riêng; không tích gì thì xếp cả ba theo thứ tự.
  const AU_KM_BO_ID = ['danh', 'tu', 'dot'], AU_KM_BO_TEN = { danh: 'Đánh', tu: 'Tu Luyện', dot: 'Đột Phá' };
  const AU_KM_THU_TU = ['danh,tu,dot', 'danh,dot,tu', 'tu,danh,dot', 'tu,dot,danh', 'dot,danh,tu', 'dot,tu,danh'].map((k) => [k, k.split(',').map((m) => AU_KM_BO_TEN[m]).join(' → ')]);
  const AU_KM_IT = [[1500, 'Nhanh'], [3000, 'Vừa'], [6000, 'Kỹ (Lâu)']];
  const AU_KM_BK = 5; // 6.19: bỏ ô chọn Độ Ép Hướng Sinh / Khắc, cố định ở mức Mạnh
  const KM_CORE_W = { vua: ['Vừa', 150], manh: ['Mạnh', 400], max: ['Tối Đa (Dồn Hết Cho Món Này)', 1500] }; // 7.14.0-thu.3: điểm mỗi đơn vị heSo của Món Chủ Đạo

  // Đặt các thiết lập chung của bộ xếp theo cấu hình Auto, trả về hàm khôi phục.
  const auNghNorm = (c) => (c && (c.nghich === 'cam' || c.nghich === 'cho' || c.nghich === 'tranh')) ? c.nghich : (c && c.khongNghich === false ? 'cho' : 'tranh');   // 8.11.1-thu.7 (J4): cấu hình cũ khongNghich true → 'tranh', false → 'cho'
  const auTtNorm = (v) => (v === 'all' ? 'all' : (v === 'off' || v === false || v === 'nhanh') ? 'off' : 'xn');   // 8.10.1-thu.16: cấu hình cũ true / undefined → 'xn', false → 'off'



  function auKmStatus(st) {
    const PH = { plan: 'Chuẩn Bị', open: 'Dò Ô Nên Mở', solve: 'Tìm Cách Xếp', apply: 'Áp Dụng Vào Game', watch: 'Theo Dõi', wait: 'Đợi Game Rảnh', done: 'Xong' };
    const rows = [['Trạng Thái', st.running ? '<span class="vk-ok">Đang chạy…</span> · ' + esc(PH[st.phase] || st.phase) : 'Đã dừng']];
    if (st.running) rows.push(['Tiến Độ', esc(st.label || '') + ' ' + Math.round((st.prog || 0) * 100) + '%']); else rows.push(['Lý Do Dừng', esc(st.msg || '—')]);
    rows.push(['Số Lần Xếp Lại', st.applied || 0], ['Số Ô Đã Mở', st.opened || 0]);
    if (st.fbNote) rows.push(['Bộ Kinh Mạch', '<span style="color:var(--warn)">' + esc(st.fbNote) + '</span>']);
    if (st.last && st.last.length) rows.push(['Điểm Trước → Sau', st.last.map((x) => num(x.cur, 0) + ' → ' + num(x.best, 0)).join(' · ')]);
    return rows.map((r) => `<div class="vk-row"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
  }

  // ═════════ AUTO SĂN YÊU ═════════
  // Nơi này có màu nằm trong danh sách được tích không (không đọc được màu thì coi là không được).
  function auSanSpotOK(c, slot, cfg, st) { const d = danger(c, slot); return !!d && auColorOK(d.id, cfg.mau) && auGiaiOK(c, slot, cfg, st); }
  function auHuntSpots(c, cfg, st) {
    const run = c.run, out = [];
    for (const x of nearSlots(c, cfg.maxY)) {
      if (!auIsWild(c, x.slot) || (st && st.bad.has(x.slot))) continue;
      const left = auHuntLeft(run, x.slot); if (left < auNeedHunts(cfg)) continue;
      if (!auSanSpotOK(c, x.slot, cfg, st)) continue;
      out.push({ slot: x.slot, y: x.y, left, d: danger(c, x.slot), giai: auGiaiOf(c, x.slot), diem: Math.floor(left) / (x.y + AU_SAN_BU) });
    }
    // 7.13.0-thu.5: ưu tiên lượt săn trên mỗi năm đường (cộng AU_SAN_BU năm bù), rồi màu an toàn hơn, rồi nơi gần.
    return out.sort((a, b) => (b.diem - a.diem) || ((AU_HIEM[a.d.id] ?? 3) - (AU_HIEM[b.d.id] ?? 3)) || (a.y - b.y));
  }
  // Đếm nơi hoang dã còn lượt săn nhưng bị bỏ vì màu không được tích.
  function auSkipColor(c, cfg, st) {
    let n = 0;
    try { for (const x of nearSlots(c, cfg.maxY)) { if (!auIsWild(c, x.slot) || (st && st.bad.has(x.slot)) || auHuntLeft(c.run, x.slot) < auNeedHunts(cfg)) continue; const d = danger(c, x.slot); if (d && !auColorOK(d.id, cfg.mau)) n++; } } catch (e) { /* bỏ qua */ }
    return n;
  }
  // Đếm nơi hoang dã còn lượt săn, đúng màu nhưng khác giai đã chọn.
  function auSkipGiai(c, cfg, st) {
    if (auGiaiFull(cfg) && !(st && st.giaiOK)) return 0; let n = 0;
    try { for (const x of nearSlots(c, cfg.maxY)) { if (!auIsWild(c, x.slot) || (st && st.bad.has(x.slot)) || auHuntLeft(c.run, x.slot) < auNeedHunts(cfg)) continue; const d = danger(c, x.slot); if (d && auColorOK(d.id, cfg.mau) && !auGiaiOK(c, x.slot, cfg, st)) n++; } } catch (e) { /* bỏ qua */ }
    return n;
  }
  // 7.13.0-thu.9: Săn Nguyên Liệu (Cách Săn = 'nl'). Truy tìm đích danh loài có kỳ vọng rơi món cần cao nhất mỗi tháng, tới khi túi đủ số (ghi-chu/ke-hoach/san-nguyen-lieu.md).
  // Tỉ lệ con thường: world/hunt.huntDrops (game tự gộp bảng rơi tộc, tầng cố định, bảng chung ước tính, yêu đan). Đầu đàn: cộng phần chênh của bảng chung và yêu đan theo mức tinh anh.
  const AU_NL_MAX = 3;
  function auNlDs(cfg) { return (Array.isArray(cfg && cfg.nlMuc) ? cfg.nlMuc : []).filter((m) => m && m.id && m.so > 0); }
  function auNlTen(id) { try { const it = C().items.get(id); return (it && it.ten) || id; } catch (e) { return id; } }
  function auNlThieu(cfg) { return auNlDs(cfg).map((m) => ({ id: m.id, ten: auNlTen(m.id), so: m.so, co: auBag(m.id) })).filter((m) => m.co < m.so); }
  function auNlTienDo(cfg) { return auNlDs(cfg).map((m) => auNlTen(m.id) + ' ' + auBag(m.id) + '/' + m.so).join(', '); }
  // Tỉ lệ rơi từng món khi hạ một con (Map id → xác suất), có cache theo lần chạy.
  function auNlTiLe(st, id, apex) {
    st.nlP = st.nlP || {}; const key = id + (apex ? ':a' : ':t'); if (st.nlP[key]) return st.nlP[key];
    const K = S.core; let rc = null, def = null;
    try { rc = G().readCtx(); def = C().enemies.get(id); } catch (e) { return null; }
    if (!rc || !def || typeof K.huntDrops !== 'function') return null;
    const m = new Map(), add = (k, p) => { if (p > 0) m.set(k, Math.min(1, (m.get(k) || 0) + p)); };
    try { for (const d of K.huntDrops(rc, id) || []) add(d.id, Number(d.chance) || 0); } catch (e) { return null; }
    if (apex) {
      try { if (typeof K.tableDropChances === 'function') { const a = K.tableDropChances(C(), def, 'tinh_anh'), b = K.tableDropChances(C(), def, 'thuong'); for (const [k, v] of a || []) add(k, v - ((b && b.get(k)) || 0)); } } catch (e) { /* bỏ qua */ }
      try { if (typeof K.beastCoreChance === 'function') { const a = K.beastCoreChance(rc, def, 'tinh_anh'), b = K.beastCoreChance(rc, def, 'thuong'); if (a && a.id) add(a.id, a.chance - ((b && b.id === a.id && b.chance) || 0)); } } catch (e) { /* bỏ qua */ }
    }
    st.nlP[key] = m; return m;
  }
  // Chọn loài + thường/đầu đàn có điểm = Σ tỉ lệ rơi món còn thiếu / số tháng truy tìm. 'skip' = ô này không có loài nào rơi món cần (đã bỏ nơi này).
  function auNlChon(st, cfg, cands, run) {
    const can = auNlThieu(cfg); if (!can.length) return null;
    const left = auHuntLeft(run, run.viTri); let best = null;
    for (const x of cands) {
      if (x.apex && left < 2) continue; // đầu đàn tốn 2 lượt săn
      const pm = auNlTiLe(st, x.t.id, x.apex); if (!pm) continue;
      let v = 0; const parts = [];
      for (const m of can) { const p = pm.get(m.id) || 0; if (p > 0) { v += p; parts.push(m.ten + ' ~' + Math.round(p * 100) + '%'); } }
      if (v <= 0) continue;
      const diem = v / Math.max(0.25, x.mo);
      if (!best || diem > best.diem + 1e-9 || (Math.abs(diem - best.diem) <= 1e-9 && (AU_HIEM[x.lv] ?? 3) < (AU_HIEM[best.lv] ?? 3))) best = Object.assign({}, x, { diem, parts });
    }
    if (!best) {
      st.bad.add(run.viTri);
      auLog('Săn nguyên liệu: ở ' + placeName(ctxLite(), run.viTri) + ' không có loài nào (đúng màu, đúng loại quái đã tích) rơi ' + can.map((m) => m.ten).join(', ') + '. Bỏ nơi này.', 'vk-warn');
      return 'skip';
    }
    best.nlLog = ' · mỗi con: ' + best.parts.join(', ');
    return best;
  }
  // Gợi ý tên món cho ô nhập: món có nguồn từ yêu thú / địch / bảng rơi (content/itemSources); không đọc được thì mọi vật.
  function auNlGoiY() {
    if (AU.nlGoiY) return AU.nlGoiY;
    let ct = null; try { ct = C(); } catch (e) { return []; }
    const ids = new Set();
    try { if (S.core && typeof S.core.itemSources === 'function') for (const [id, src] of S.core.itemSources(ct)) if ((src || []).some((s) => /^(enemy|beast_clan|loot)/.test(String(s.kind)))) ids.add(id); } catch (e) { /* bỏ qua */ }
    if (!ids.size) for (const [id] of ct.items) ids.add(id);
    const names = [...new Set([...ids].map((id) => { const it = ct.items.get(id); return it && it.ten; }).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi'));
    if (S.core) AU.nlGoiY = names; // lõi chưa nạp thì chưa lọc được theo nguồn: lần sau tính lại
    return names;
  }
  // Tên món chỉ tính ở lần gõ đầu tiên (dlGoiY), không dựng datalist lúc focus: iOS đơ khi datalist lớn.
  function auNlBind() {
    dlGoiY(UI.win.querySelector('#au-nl-box'), '[id^="au-nl-ten-"]', UI.win.querySelector('#au-nl-ds'), auNlGoiY);
  }
  function auNlHtml(c) {
    const ds = Array.isArray(c.nlMuc) ? c.nlMuc : [];
    let h = '<div id="au-nl-box" style="margin:4px 0 8px;padding:6px 8px;border:1px dashed var(--vien-hud);border-radius:1px' + (c.cach === 'nl' ? '' : ';display:none') + '">'
      + '<div style="font-size:13px;margin-bottom:4px"><b>Nguyên liệu cần săn</b>' + tip('Dùng khi Cách săn = Nguyên liệu; đủ số trong túi thì dừng. Tự chọn loài và con thường / đầu đàn theo tỉ lệ rơi mỗi tháng truy tìm; đầu đàn chỉ xét khi tích Tinh anh.') + '</div>' + '<datalist id="au-nl-ds"></datalist>'; setTimeout(auNlBind, 0); // thu.33: dựng gợi ý khi bấm vào ô, không quét itemSources lúc vẽ (gây đơ)
    for (let i = 0; i < AU_NL_MAX; i++) {
      const m = ds[i] || {}, ten = m.id ? auNlTen(m.id) : '';
      h += '<div style="display:flex;gap:6px;align-items:center;margin:3px 0;font-size:13px"><input class="vk-sel" id="au-nl-ten-' + i + '" list="au-nl-ds" placeholder="Tên món…" value="' + esc(ten) + '" style="flex:1;min-width:0">'
        + '<input class="vk-sel" id="au-nl-so-' + i + '" type="number" min="0" max="9999" value="' + (m.so || '') + '" placeholder="Số" style="width:70px">'
        + (m.id ? '<span class="vk-mu" style="font-size:11px;white-space:nowrap">có ' + auBag(m.id) + '</span>' : '') + '</div>';
    }
    return h + '</div>';
  }
  function auNlRead(c, q) {
    let ct = null; try { ct = C(); } catch (e) { return; }
    const byTen = new Map(); for (const [id, it] of ct.items) if (it && it.ten && !byTen.has(it.ten)) byTen.set(it.ten, id);
    const out = [];
    for (let i = 0; i < AU_NL_MAX; i++) {
      const a = q('au-nl-ten-' + i), b = q('au-nl-so-' + i);
      if (!a) { const old = Array.isArray(c.nlMuc) ? c.nlMuc[i] : null; if (old) out.push(old); continue; }
      const t = String(a.value || '').trim(); if (!t) continue;
      const id = ct.items.has(t) ? t : byTen.get(t), so = Math.max(0, Math.min(9999, Math.floor(Number(b && b.value) || 0)));
      if (!id) { try { UI.notify('Không thấy món “' + t + '” trong game.'); } catch (e) { /* bỏ qua */ } continue; }
      if (so > 0) out.push({ id, so });
    }
    c.nlMuc = out;
  }
  // 7.13.0-thu.7: Truy Tìm Đích Danh. Ở nơi săn được, chọn một loài an toàn trong sổ loài của ô (huntTargets) rồi truy tìm đúng loài đó (targetedHunt)
  // thay vì săn ngẫu nhiên. Trả 'ok' (đã truy tìm), 'skip' (mọi loài bị né, đã bỏ nơi này) hoặc null (không dùng được → săn ngẫu nhiên như cũ).
  // 8.6.2-thu.2: dự đoán nhanh trước khi chọn con săn (simFoe, AI mặc định, không đan/phù). Trả 2 thắng chắc / 1 có thể / 0 thua chắc / -1 không rõ. Nhớ theo (con, mức, năm, cảnh giới, thương thế).
  const auDtCache = new Map();
  function auDoanTruoc(def, muc) {
    try {
      if (!def || !has('taoBenTa', 'taoBenDich')) return -1;
      const c = ctx(), nv = c.run.nhanVat, k = def.id + '|' + (muc || def.muc || '') + '|' + c.run.nam + '|' + nv.canhGioi + '.' + (nv.tieuCanhGioi || 0) + '|' + Math.floor(nv.thuongThe || 0);
      if (auDtCache.has(k)) return auDtCache.get(k);
      if (auDtCache.size > 400) auDtCache.clear();
      const r = simFoe(S.core.taoBenTa(nv, C()), muc && def.muc !== muc ? { ...def, muc } : def, [0, 2]).ok;
      auDtCache.set(k, r); return r;
    } catch (e) { return -1; }
  }
  // Dự đoán xấu nhất trong các địch có trong vars của sự kiện (mk = mức quái của lựa chọn). -1 nếu không đọc được.
  function auDoanVars(vars, mk) {
    let w = -1;
    try { for (const d of foesOf(ctx(), vars)) { const r = auDoanTruoc(d, mk && mk !== 'thuong' ? mk : undefined); if (r === 0) return 0; if (r > w) w = r; } } catch (e) { return -1; }
    return w;
  }
  function auTruyPick(st, cfg) {
    const g = G(), run = g.state.run;
    if (cfg.cach === 'nl' && !auNlThieu(cfg).length) return null;
    const warn = (m) => { if (cfg.cach === 'nl') { st.bad.add(run.viTri); auLog('Săn nguyên liệu: ' + m + ', bỏ nơi này.', 'vk-warn'); return 'skip'; } if (!st.truyWarn) { st.truyWarn = true; auLog('Truy Tìm Đích Danh: ' + m + ' → săn ngẫu nhiên.', 'vk-warn'); } return null; };
    if (typeof g.huntTargets !== 'function' || typeof g.targetedHunt !== 'function' || typeof g.huntRisk !== 'function') return warn('Game API thiếu huntTargets/targetedHunt/huntRisk');
    let blk; try { blk = g.targetHuntBlock ? g.targetHuntBlock() : undefined; } catch (e) { blk = String((e && e.message) || e); }
    if (blk) return warn('game chưa cho truy tìm ở đây (' + String(blk).slice(0, 100) + ')');
    let list = []; try { list = g.huntTargets() || []; } catch (e) { return warn('không đọc được sổ loài'); }
    if (!list.length) return warn('sổ loài của ô này trống');
    const mucs = auMucNorm(cfg.muc), cands = [], reasons = { debuff: 0, mau: 0, doan: 0 }, dtOn = cfg.doanTruoc !== false;
    for (const t of list) {
      let def = null; try { def = C().enemies.get(t.id); } catch (e) { def = null; }
      if (cfg.neDebuff !== false && auKillDebuff(def).length) { reasons.debuff++; continue; }
      const mucLoai = auMucKey(def && def.muc); // 8.6.1-thu.1: loài thường mà thật ra là Tinh Anh/Boss thì chỉ chọn khi loại đó được tích
      for (const apex of [false, true]) {
        if (apex ? !mucs.includes('tinh_anh') : !mucs.includes('thuong')) continue;
        if (!apex && !mucs.includes(mucLoai)) continue;
        let risk = null; try { risk = g.huntRisk(t.id, apex); } catch (e) { risk = null; }
        const lv = risk && risk.level ? risk.level : 'unknown';
        if (!auColorOK(lv, cfg.mau)) { reasons.mau++; continue; }
        const doan = dtOn ? auDoanTruoc(def, apex ? 'tinh_anh' : undefined) : -1;
        if (doan === 0) { reasons.doan++; st._doanLog = st._doanLog || new Set(); const lk = t.id + '|' + apex; if (!st._doanLog.has(lk)) { st._doanLog.add(lk); auLog('Bỏ truy ' + auSach(t.ten || t.id) + (apex ? ' (đầu đàn)' : '') + ': dự đoán thua.', ''); } continue; }
        cands.push({ t, apex, lv, doan, mo: Number(apex ? t.apexMonths : t.months) || 99 });
      }
    }
    if (!cands.length) {
      if (reasons.doan) { st.bad.add(run.viTri); auLog('Truy Tìm Đích Danh: mọi loài hợp màu / loại ở ' + placeName(ctxLite(), run.viTri) + ' đều dự đoán thua, bỏ nơi này.', 'vk-warn'); return 'skip'; }
      if (reasons.debuff && !reasons.mau) { st.bad.add(run.viTri); auLog('Truy Tìm Đích Danh: mọi loài ở ' + placeName(ctxLite(), run.viTri) + ' đều dính debuff khi bị giết, bỏ nơi này.', 'vk-warn'); return 'skip'; }
      return warn('không có loài nào đúng màu, đúng loại quái đã tích');
    }
    let best = null;
    if (cfg.cach === 'nl') { best = auNlChon(st, cfg, cands, run); if (best === 'skip') return 'skip'; if (!best) return warn('không tính được tỉ lệ rơi'); } // 7.13.0-thu.9
    else { cands.sort((a, b) => ((AU_HIEM[a.lv] ?? 3) - (AU_HIEM[b.lv] ?? 3)) || (a.mo - b.mo)); best = cands[0]; }
    const r = auCall(() => g.targetedHunt(best.t.id, best.apex));
    if (!r.ok) { st.truyFail = (st.truyFail || 0) + 1; auLog('Truy tìm ' + best.t.ten + ' không được: ' + r.err, 'vk-warn'); return st.truyFail >= 3 ? warn('truy tìm liên tục thất bại') : null; }
    st.truyN = (st.truyN || 0) + 1; st.doanCuoi = best.doan;
    auLog('Truy tìm ' + (best.apex ? 'đầu đàn ' : '') + best.t.ten + ' (' + auMauOf(best.lv)[0] + ', ~' + num(best.mo, 1) + ' tháng' + (best.nlLog || '') + ').', '');
    return 'ok';
  }
  // 7.13.0-thu.32: từ Thương Nặng trở lên (thương nhẹ thì thôi) uống đan chữa thương trong túi trước, đỡ phải bế quan.
  // Đan = vật có hiệu ứng `heal` trong `dung`; bỏ đan quá yếu với cảnh giới (healTooWeak) và đan bị chặn (itemUseBlockReason); dùng đan rẻ trước.
  // Mỗi lần gọi uống tối đa 4 viên, tới khi xuống dưới Thương Nặng. Trả 'ok' nếu đã uống, null nếu không có gì để uống.
  function auDanThuong(st, nv) {
    const g = G(); if (typeof g.useItem !== 'function') return null;
    const tt0 = Number(nv.thuongThe) || 0; if (Math.floor(tt0) < 2) return null;
    const ct = C(), ds = [];
    for (const [id, n] of Object.entries(nv.tuiDo || {})) {
      if (!(n > 0)) continue; const it = ct.items.get(id); if (!it || !Array.isArray(it.dung)) continue;
      if (!it.dung.some((e) => e && typeof e === 'object' && e.heal !== undefined)) continue;
      try { if (typeof S.core.healTooWeak === 'function' && S.core.healTooWeak(nv, it)) continue; } catch (e) { /* bỏ qua */ }
      try { if (typeof S.core.itemUseBlockReason === 'function' && S.core.itemUseBlockReason(nv, it, undefined, ct)) continue; } catch (e) { /* bỏ qua */ }
      ds.push({ id, it, gia: Number(it.gia) || 0 });
    }
    if (!ds.length) { if (!st.danThuongBao) { st.danThuongBao = true; auLog('Thương Thế ' + AU_TT_TEN[Math.min(AU_TT_MAX, Math.floor(tt0))] + ' nhưng túi không có đan chữa thương dùng được.', 'vk-warn'); } return null; }
    ds.sort((a, b) => a.gia - b.gia);
    let dung = 0;
    for (let i = 0; i < 4; i++) {
      const tt = Number(G().state.run.nhanVat.thuongThe) || 0; if (Math.floor(tt) < 2) break;
      const x = ds.find((d) => (G().state.run.nhanVat.tuiDo[d.id] || 0) > 0); if (!x) break;
      const r = auCall((gg) => gg.useItem(x.id));
      if (!r.ok) { auLog('Uống ' + tcClean(x.it.ten || x.id) + ' không được: ' + r.err, 'vk-warn'); ds.splice(ds.indexOf(x), 1); continue; }
      dung++; auLog('Thương Thế ' + AU_TT_TEN[Math.min(AU_TT_MAX, Math.floor(tt))] + ': uống ' + tcClean(x.it.ten || x.id) + ' → ' + AU_TT_TEN[Math.min(AU_TT_MAX, Math.floor(Number(G().state.run.nhanVat.thuongThe) || 0))] + '.', 'vk-ok');
    }
    if (dung) st.danThuongBao = false;
    return dung ? 'ok' : null;
  }
  // 7.13.0-thu.25: Thương Thế tới mức dừng mà bật "Bế quan dưỡng thương": bế quan tại chỗ (không đan, không luyện hóa yêu đan)
  // đủ số năm lành hẳn (namLanhHet, năm thật khi không bế quan, nên là cận trên), không quá `duongMax` và chừa `tho` năm thọ.
  // Bế quan bằng lệnh game: beQuan() mở màn chuẩn bị, nhapDinh(lc) ngồi. Biến cố khi ngồi do auPending lo như việc lạ. Trả null = chạy tiếp.
  // 8.0.1-thu.2: bế quan chờ có kiểm chặn, dùng chung cho Auto Đấu Giá và dưỡng thương. Game không ném lỗi khi nơi có biến: nhapDinh chạy ~0 năm và mở hộp
  // “không sao tĩnh tâm”. Nên: (1) trước khi ngồi hỏi chuanBiBeQuan(...).chan; chặn thì ngồi đợi (nếu có hẹn) hoặc sang nơi yên gần đó (<= 1 năm đường) hoặc dừng báo lý do;
  // (2) sau khi ngồi so run.nam trước/sau: tăng < 0.05 năm là bị chặn, đóng hộp thông báo, 2 lần liền thì đổi chỗ / dừng. slotNeo = nơi Auto cần quay lại (chỉ để ghi nhật ký).
  // Trả { stop } hoặc { troi: số năm THẬT đã trôi, noi: tên nơi đã ngồi }.
  function auChoBeQuan(st, nam, slotNeo) {
    const g = G(), K = S.core;
    const dongTb = () => { const r = G().state.run; if (r && r.thongBaoDai) auCall(() => G().closeLongNotice()); if (r && r.thongBao && typeof G().dongThongBao === 'function') auCall(() => G().dongThongBao()); };
    const chanCua = (c) => { try { const b = typeof K.chuanBiBeQuan === 'function' ? K.chuanBiBeQuan(c) : null; return b && b.chan ? String(b.chan) : ''; } catch (e) { return ''; } };
    const cong = (slot) => { const b = gateChk(ctx(), slot); if (!b) return false; const cf = auPhiCfg(); return !cf.tu || (Number(b.fee) || 0) > cf.tran; };
    const doiNoi = () => { // sang nơi yên gần nhất (cùng đất liền, <= 1 năm đường) rồi bế quan ở đó; lần sau Auto tự quay lại nơi cần
      const c = ctx(); let list = []; try { list = nearSlots(c, 1); } catch (e) { list = []; }
      for (const x of list) {
        if (x.slot === c.run.viTri) continue;
        let ok = false; try { const b = K.chuanBiBeQuan(withPlace(c, x.slot)); ok = !!(b && !b.chan && b.tuViNam > 0); } catch (e) { ok = false; }
        if (!ok) continue;
        if (cong(x.slot)) continue;   // 8.11.1-thu.9 (K1): ô khóa mà không tự nộp được thì bỏ qua
        const r = auCall(() => g.enterNode(x.slot));
        if (G().state.run.gateAsk) { const q = auQuaCong(x.slot, 0); if (!q || q.stop) { if (q && q.stop) auLog(q.stop, 'vk-warn'); continue; } }
        if (!r.ok || G().state.run.viTri !== x.slot) continue;
        return x.slot;
      }
      return null;
    };
    const ngoi = () => {
      if (typeof g.beQuan !== 'function' || typeof g.nhapDinh !== 'function') return { stop: 'Game API thiếu beQuan/nhapDinh nên không tự bế quan được' };
      const n0 = G().state.run.nam;
      const r1 = auCall((x) => x.beQuan()); if (!r1.ok) return { stop: 'Mở màn bế quan không được: ' + r1.err };
      const r2 = auCall((x) => x.nhapDinh({ nam, dan: [], luyenHoa: false, nextMinorRealm: false, untilExhausted: false }));
      if (!r2.ok) { auCall((x) => x.nhapDinh(null)); return { stop: 'Bế quan không được: ' + r2.err }; }
      const run3 = G().state.run, troi3 = run3.nam - n0;
      if (troi3 < nam - 0.05 && run3.active) return { troi: troi3, ngat: true };   // 8.10.1-thu.12 (C10): thư nhà / sự kiện chen vào làm bế quan dừng giữa chừng: không phải "bị chặn"; để auPending xử lý rồi mới ngồi tiếp
      return { troi: troi3 };
    };
    const ngatKq = (w, noi) => { auLog('Bế quan bị ngắt sau ' + num(Math.round(w.troi * 10) / 10) + ' năm vì có thư / sự kiện chờ (xem trong game, có hạn); Auto xử lý rồi mới ngồi tiếp phần còn lại.', 'vk-warn'); return { troi: w.troi, noi: noi + ' (bị ngắt: có thư / sự kiện chờ)' }; };
    let c = ctx(), run = G().state.run;
    try { if (st && !st.baoAi && bcAt(run.nhanVat) === true) { st.baoAi = true; auLog('Đang ở ải bình cảnh: bế quan chỉ để trôi thời gian, tu vi ×0,1.', 'vk-warn'); } } catch (e) { /* đọc không được thì như cũ */ }
    let chan = chanCua(c);
    if (!chan && st.chan >= 2) chan = 'bế quan ở đây liền hai lần mà không trôi được thời gian';
    if (chan) {
      // (i) có hẹn để ngồi đợi
      try {
        if (typeof g.coHenDoi === 'function' && typeof g.ngoiDoi === 'function' && g.coHenDoi(run.viTri)) {
          const n0 = run.nam, r = auCall((x) => x.ngoiDoi());
          if (r.ok) { const troi = G().state.run.nam - n0; if (troi >= 0.05) return { troi, noi: placeName(ctx(), G().state.run.viTri) + ' (ngồi đợi, không bế quan được: ' + chan + ')' }; }
        }
      } catch (e) { /* thử cách khác */ }
      // (ii) nơi yên gần đó
      const s2 = doiNoi();
      if (!s2) return { stop: 'Không bế quan được ở ' + placeName(ctx(), G().state.run.viTri) + ' (' + chan + ') và không có nơi yên nào trong 1 năm đường để sang. Dừng để bạn tự xử lý' };
      st.chan = 0; dongTb();
      const w = ngoi(); if (w.stop) return w;
      if (w.ngat) return ngatKq(w, placeName(ctx(), s2));
      dongTb();
      if (!(w.troi >= 0.05)) return { stop: 'Sang ' + placeName(ctx(), s2) + ' nhưng bế quan cũng không trôi được thời gian. Dừng để bạn xem lại' };
      return { troi: w.troi, noi: placeName(ctx(), s2) + ' (chuyển chỗ vì ' + chan + ')' };
    }
    const w = ngoi(); if (w.stop) return w;
    if (w.ngat) { st.chan = 0; return ngatKq(w, placeName(ctx(), G().state.run.viTri)); }
    if (w.troi >= 0.05) { st.chan = 0; return { troi: w.troi, noi: placeName(ctx(), G().state.run.viTri) }; }
    const tb = G().state.run.thongBao ? String(G().state.run.thongBao) : '';
    dongTb(); st.chan = (st.chan || 0) + 1;
    auLog('Bế quan ở ' + placeName(ctx(), G().state.run.viTri) + ' không trôi thời gian' + (tb ? ' (“' + tb + '”)' : '') + (slotNeo ? ', thử lại / đổi chỗ' : '') + '.', 'vk-bad');
    return { troi: 0, noi: placeName(ctx(), G().state.run.viTri) + ' (bị chặn)' };
  }
  function auDuongThuong(st, nv, cfg) {
    const g = G(), muc = AU_TT_TEN[Math.min(AU_TT_MAX, Math.floor(nv.thuongThe || 0))];
    if (typeof g.beQuan !== 'function' || typeof g.nhapDinh !== 'function') return { stop: 'Thương Thế ' + muc + '. Game API thiếu beQuan/nhapDinh nên không tự dưỡng thương được, dừng để bạn chữa thương' };
    st.duongN = (st.duongN || 0) + 1;
    if (st.duongN > 3) return { stop: 'Đã bế quan dưỡng thương 3 lần liền mà Thương Thế vẫn ' + muc + ', dừng để bạn xem lại' };
    let y = NaN; try { if (typeof S.core.namLanhHet === 'function') y = Number(S.core.namLanhHet(nv)); } catch (e) { y = NaN; }
    if (!Number.isFinite(y) || y <= 0) y = Number(cfg.duongMax) || 30;
    const tran = Math.max(1, Number(cfg.duongMax) || 30), conTho = Math.floor(auLifeLeft() - (Number(cfg.tho) || 0) - 1);
    const nam = Math.min(Math.ceil(y), tran, conTho);
    if (!(nam >= 1)) return { stop: 'Thương Thế ' + muc + ' nhưng Thọ Nguyên không đủ để bế quan dưỡng thương (còn chừa ' + cfg.tho + ' năm), dừng' };
    const w = auChoBeQuan(st, nam, null);
    if (w.stop) return { stop: 'Thương Thế ' + muc + ', ' + w.stop + '. Dừng để bạn chữa thương' };
    let sau = '?'; try { sau = AU_TT_TEN[Math.min(AU_TT_MAX, Math.floor(G().state.run.nhanVat.thuongThe || 0))]; } catch (e) { /* bỏ qua */ }
    auLog('Thương Thế ' + muc + ': bế quan dưỡng thương tại ' + w.noi + ', đã trôi ' + num(Math.round(w.troi * 10) / 10) + ' năm thật (định ' + nam + ' năm; lành hẳn cần ~' + Math.ceil(y) + ' năm nếu không bế quan). Sau khi ngồi: ' + sau + '.', w.troi >= 0.05 ? 'vk-ok' : 'vk-bad');
    return null;
  }
  async function auSanStep(st) {
    const g = G(), cfg = AU.cfg.san;
    // Bảng xác nhận đang hiện: đóng bằng nút Hủy rồi dừng (không bao giờ tự đồng ý).
    const cp = await auBypassConfirm();
    if (cp) return { stop: 'Phát hiện bảng xác nhận của game “' + (cp.title || 'không tên') + '”' + (cp.nguy ? ' (cảnh báo nguy hiểm)' : '') + ', Auto ' + (cp.closed ? 'đã đóng theo đường Hủy' : 'chưa đóng hẳn được, bạn đóng giúp') + ' và dừng, không tự đồng ý' };
    const p = auPending(st, { hunt: true, mau: cfg.mau, muc: auMucNorm(cfg.muc), mucLa: cfg.mucLa, neDebuff: cfg.neDebuff !== false, safe: cfg.sk !== false, skAuto: cfg.sks === true });
    if (p !== 'idle') {
      if (p === 'ok') return null;
      if (p.danger) { const r = await auBypassConfirm(); if (r) p.stop += ' (đã đóng bảng xác nhận “' + (r.title || 'không tên') + '”)'; }
      return p;
    }
    const run = g.state.run, nv = run.nhanVat;
    if (st.fights >= cfg.tran) return { stop: 'Đã đánh đủ ' + cfg.tran + ' trận như đã đặt' };
    if (cfg.danThuong !== false && Math.floor(nv.thuongThe || 0) >= 2 && auDanThuong(st, nv) === 'ok') return null; // thu.32: uống đan chữa thương trước
    if ((nv.thuongThe || 0) >= cfg.thuong) { if (cfg.duong) return auDuongThuong(st, nv, cfg); return { stop: 'Thương Thế đã tới mức ' + AU_TT_TEN[Math.min(AU_TT_MAX, Math.floor(nv.thuongThe))] + ', dừng để bạn chữa thương' }; } else st.duongN = 0;
    if (auLifeLeft() < cfg.tho) return { stop: 'Thọ Nguyên còn dưới ' + cfg.tho + ' năm, dừng để bảo vệ Thọ Nguyên' };
    const c = ctxLite();
    if (cfg.cach === 'nl') { // 7.13.0-thu.9: Săn Nguyên Liệu
      if (!auNlDs(cfg).length) return { stop: 'Cách Săn là Săn nguyên liệu nhưng chưa chọn món nào. Nhập món và số lượng cần rồi chạy lại' };
      if (typeof g.huntTargets !== 'function' || typeof g.targetedHunt !== 'function' || typeof S.core.huntDrops !== 'function') return { stop: 'Săn nguyên liệu cần Game API huntTargets/targetedHunt và hàm lõi huntDrops; bản game này thiếu. Đổi Cách Săn khác' };
      const td = auNlTienDo(cfg); if (td !== st.nlTd) { if (st.nlTd !== undefined) auLog('Nguyên liệu: ' + td + '.', 'vk-ok'); st.nlTd = td; }
      if (!auNlThieu(cfg).length) return { stop: 'Đã đủ nguyên liệu: ' + td };
    }
    const dNow = danger(c, run.viTri); // nơi đang đứng tô Đỏ hoặc Tím mà không được tích: phát hiện và dừng
    if (dNow && auRedPurple(dNow.id) && !auColorOK(dNow.id, cfg.mau)) {
      const m = auMauOf(dNow.id), r = await auBypassConfirm();
      return { stop: 'Nơi đang đứng là ' + m[0] + ' (' + dNow.ten + '): ngoài màu đã chọn (' + auMauLabel(cfg.mau) + '). Dừng để bạn tự quyết định' + (r ? ' (đã đóng bảng xác nhận “' + (r.title || 'không tên') + '”)' : ''), danger: dNow.id };
    }
    if (st.phase === 'plan') {
      st.phase = 'run';
      if (cfg.kt) {
        const pw = auHuntPower(cfg); // 7.13.0-thu.4: đo từng giai trong khoảng, loại giai chưa thắng chắc từ 80%
        if (pw && pw.rows.length) {
          const ok = new Set(), cut = [];
          for (const r of pw.rows) { if (r.n && r.win < Math.ceil(r.n * AU_KT)) cut.push(r); else ok.add(r.giai); }
          for (const r of cut) auLog('Bỏ ' + AU_GIAI_TEN[r.giai] + ': chỉ thắng chắc ' + r.win + '/' + r.n + ' yêu thú mẫu (cần ' + Math.round(AU_KT * 100) + '%).', 'vk-warn');
          if (!ok.size) return { stop: 'Kiểm tra sức: không giai nào trong khoảng ' + auGiaiRangeLabel(cfg) + ' thắng chắc từ ' + Math.round(AU_KT * 100) + '% yêu thú mẫu (' + cut.map((r) => AU_GIAI_TEN[r.giai] + ' ' + r.win + '/' + r.n).join(', ') + '). Tăng sức hoặc tắt “Kiểm tra sức trước khi chạy” nếu vẫn muốn chạy' };
          if (cut.length) st.giaiOK = ok; else delete st.giaiOK;
        }
      }
    }
    // Đang đứng nơi săn được thì săn ngay
    if (auIsWild(c, run.viTri) && !st.bad.has(run.viTri) && auSanSpotOK(c, run.viTri, cfg, st) && g.canDo('ev.san_yeu')) {
      if (cfg.cach === 'truy' || cfg.cach === 'nl') { const tp = auTruyPick(st, cfg); if (tp === 'ok' || tp === 'skip') return null; if (cfg.cach === 'nl') { st.bad.add(run.viTri); return null; } } // nl: không săn ngẫu nhiên
      const r = auCall(() => g.doAction('ev.san_yeu'));
      if (!r.ok) { st.bad.add(run.viTri); auLog('Không săn được ở đây: ' + r.err); }
      return null;
    }
    if (auIsWild(c, run.viTri) && !g.canDo('ev.san_yeu')) st.bad.add(run.viTri);
    // Hết lượt ở đây: sang nơi hoang dã khác gần nhất
    const spots = auHuntSpots(c, cfg, st).filter((x) => x.slot !== run.viTri);
    if (!spots.length) {
      let hoi = ''; // 7.13.0-thu.6: nơi đúng màu, đúng giai gần nhất sẽ hồi đủ lượt sau bao lâu
      try {
        let best = null; const need = auNeedHunts(cfg);
        for (const x of nearSlots(c, cfg.maxY)) {
          if (!auIsWild(c, x.slot) || st.bad.has(x.slot) || !auSanSpotOK(c, x.slot, cfg, st)) continue;
          const w = Math.max(0, (need - auHuntLeft(run, x.slot)) * AU_ZAN); if (!best || w < best.w || (w === best.w && x.y < best.y)) best = { slot: x.slot, w, y: x.y };
        }
        if (best) hoi = ' Nơi gần nhất hồi đủ lượt sau ~' + num(Math.ceil(best.w * 10) / 10, 1) + ' năm (' + placeName(c, best.slot) + ').';
      } catch (e) { hoi = ''; }
      const sk = auSkipColor(c, cfg, st), sg = auSkipGiai(c, cfg, st), gi = auGiaiFull(cfg) && !st.giaiOK ? 'all' : 'khoang';
      return { stop: 'Không còn nơi hoang dã thuộc màu đã chọn (' + auMauLabel(cfg.mau) + ')' + (gi === 'all' ? '' : ' và ' + auGiaiRangeLabel(cfg) + (st.giaiOK ? ' (giai còn lại sau Kiểm Tra Sức: ' + [...st.giaiOK].map((k) => AU_GIAI_TEN[k]).join(', ') + ')' : '')) + ' trong ' + cfg.maxY + ' năm đường (đã săn cạn' + (sk ? ', bỏ qua ' + sk + ' nơi ngoài màu đã chọn' : '') + (sg ? ', bỏ qua ' + sg + ' nơi khác giai' : '') + '). Chờ vài năm cho yêu thú hồi lại, nới bán kính hoặc đổi mục tiêu.' + hoi };
    }
    const t = spots[0];
    const r = auCall(() => g.travelTo(t.slot));
    const r2 = G().state.run;
    if (!r.ok || (r2.viTri !== t.slot && !r2.active && !r2.tran && !r2.bienCo)) {
      st.bad.add(t.slot); if (++st.tried >= 4) return { stop: 'Không đi tới được các nơi săn: ' + (r.err || r2.thongBao || 'bị chặn') };
      return null;
    }
    st.tried = 0;
    auLog('Tới ' + placeName(c, t.slot) + ' (' + num(t.y) + ' năm).');
    return null;
  }
  function auHuntPower(cfg) { // 7.13.0-thu.4: đo từng giai trong khoảng; rows[i] = { giai, n, win, maybe, lose, realm }
    const K = S.core, c = ctx(), nv = c.run.nhanVat, Cc = C();
    if (!has('taoBenTa', 'taoBenDich', 'tinhTocChien')) return null;
    const P = K.taoBenTa(nv, Cc), [lo, hi] = auGiaiRange(cfg), rows = [];
    for (let gi = lo; gi <= hi; gi++) {
      const defs = [...Cc.enemies.values()].filter((e) => e.loai === 'yeu_thu' && e.canh_gioi === gi && (!e.muc || e.muc === 'thuong'));
      if (!defs.length) { rows.push({ giai: gi, n: 0, win: 0, maybe: 0, lose: 0, realm: realmName(gi) }); continue; }
      const step = Math.max(1, Math.floor(defs.length / 14));
      const sample = defs.filter((_, i) => i % step === 0).slice(0, 14);
      let win = 0, maybe = 0, lose = 0;
      for (const d of sample) { const r = simFoe(P, d, [0, 1, 2, 3]); if (r.ok === 2) win++; else if (r.ok === 1) maybe++; else lose++; }
      rows.push({ giai: gi, n: sample.length, win, maybe, lose, realm: realmName(gi) });
    }
    return { rows };
  }

  function auShopCtx(c, slot, y, id) {
    const run = c.run, arrive = run.nam + y;
    const runA = { ...run, nam: arrive, viTri: slot, active: { id, slot, vars: {}, nodeFlags: {} } };
    return { ...c, run: runA, noi: slot, enc: runA.active };
  }
  function auOffers(cc, slot, id, def) {
    const K = S.core, Cc = C(), rows = [];
    if (def.ke_hang && def.ke_hang.length && has('shelfStock', 'giaMua')) {
      try {
        for (const e of K.shelfStock(cc, id, slot) || []) {
          const it = Cc.items.get(e.itemId); if (!it) continue;
          const pf = e.priceFactor ?? 1, gia = pf === 1 ? undefined : Math.max(1, Math.round((it.gia || 0) * pf));
          let price; try { price = K.giaMua(cc, e.itemId, gia, 0); } catch (err) { price = gia ?? it.gia; }
          rows.push(auTon({ itemId: e.itemId, it, price, shelf: true }, cc, slot, id, e.ton, undefined));
        }
      } catch (e) { /* tiệm này bỏ qua */ }
    }
    for (const ch of def.choices || []) for (const ef of ch.effects || []) {
      if (ef.if !== undefined || ef.mua === undefined) continue;
      const m = typeof ef.mua === 'string' ? { id: ef.mua } : ef.mua, it = Cc.items.get(m.id); if (!it) continue;
      let price; try { price = K.giaMua(cc, m.id, m.gia, 0); } catch (err) { price = m.gia ?? it.gia; }
      rows.push(auTon({ itemId: m.id, it, price }, cc, slot, id, ch.ton, ch));
    }
    return rows.filter((r) => r.price > 0);
  }
  // 8.6.2-thu.1: tồn kho. Ghi vào món `con` (số còn trên kệ), `het` (hết), `hoi` (năm nữa có lại). Core không có hàm tồn thì để nguyên (không rõ tồn).
  function auTon(row, cc, slot, id, tonGhi, ch) {
    const K = S.core;
    if (!has('baseStock', 'boughtAt', 'stockLeft', 'stockKey')) return row;
    try {
      const ton = tonGhi ?? K.baseStock(cc, row.itemId, slot, ch);
      if (!(ton >= 0)) return row;
      const left = K.stockLeft(ton, K.boughtAt(cc, slot, K.stockKey(id, row.itemId), ton));
      if (!(left >= 0)) return row;
      row.con = left;
      if (left <= 0) {
        row.het = true;
        try { if (typeof K.yearsToRestock === 'function') { const h = K.yearsToRestock(ton, left, 1); if (h >= 0) row.hoi = h; } } catch (e) { /* bỏ qua */ }
      }
    } catch (e) { /* không rõ tồn */ }
    return row;
  }
  // 8.6.2-thu.4: hàng tiệm đúng như game vẽ (viewShop). Bỏ hàng giả đã nhìn ra, vật phủ bụi, món khóa vì điều kiện (phe/danh vọng/cảnh giới);
  // thiếu tiền / túi đầy không tính là khóa. Giữ món hết (het/hoi) và hàng để dành (reserve). Thiếu viewShop hoặc lỗi thì rơi về auOffers (tự dựng).
  // cc phải là ctx dựng từ bản sao (auShopCtx), không phải state thật.
  function auOffersSan(cc, slot, id, def) {
    const K = S.core;
    if (typeof K.viewShop === 'function') {
      try {
        const v = K.viewShop(cc);
        if (v && Array.isArray(v.offers)) return auMapOffers(v.offers);
      } catch (e) { /* rơi về cách cũ */ }
    }
    return auOffers(cc, slot, id, def);
  }
  function auMapOffers(offers) {
    const K = S.core, Cc = C(), rows = [];
    for (const o of offers) {
      if (!o || o.fake || o.treasure) continue;
      const it = Cc.items.get(o.itemId); if (!it) continue;
      const price = o.unitPrice; if (!(price > 0)) continue;
      const row = { itemId: o.itemId, it, price, reserve: !!o.reserve, shelf: !!o.shelf };
      const finite = Number.isFinite(o.stock) && Number.isFinite(o.maxStock) && o.maxStock > 0;
      if (finite) {
        row.con = Math.max(0, o.stock);
        if (o.stock <= 0) {
          row.het = true;
          try { if (typeof K.yearsToRestock === 'function') { const h = K.yearsToRestock(o.maxStock, o.stock, 1); if (h >= 0) row.hoi = h; } } catch (e) { /* bỏ qua */ }
        }
      }
      if (!row.het && o.lockedReason && !o.lockCode) continue; // khóa vì điều kiện, không mua được
      rows.push(row);
    }
    return rows;
  }



  // 8.11.1-thu.9 (K1): lệ phí vào thành / tông. Game không ném lỗi khi cổng chặn: enterNode đặt run.gateAsk và KHÔNG đặt oNoi, nên Auto cứ gọi lại enterNode
  // rồi báo "Không tiến triển". Gọi hàm này ngay sau enterNode: trả null (không phải cổng / game cũ: đi đường cũ), 'ok' (đã nộp phí lượt, đã vào) hoặc { stop }.
  // Chỉ dùng lệnh game passGate('fee'); KHÔNG BAO GIỜ tự mua lệnh bài ('pass'), chỉ gợi ý khi tổng phí đã nộp cao.
  function gateChk(c, slot) { try { const m = TT.core && TT.core['world/gate']; return m && typeof m.gateCheck === 'function' ? (m.gateCheck(c, slot) || null) : null; } catch (e) { return null; } }
  function auPhiCfg() { const p = AU.cfg && AU.cfg.phi; return { tu: !p || p.tu !== false, tran: p && Number.isFinite(Number(p.tran)) ? Number(p.tran) : 200 }; }
  function auQuaCong(slot, giu) {
    const g = G(), run = g.state.run;
    if (!run || run.oNoi === slot || !run.gateAsk || typeof g.gateView !== 'function' || typeof g.passGate !== 'function') return null;
    let v = null; try { v = g.gateView(); } catch (e) { v = null; }
    if (!v || (v.slot && v.slot !== slot)) return null;
    const cf = auPhiCfg(), fee = Number(v.fee) || 0, money = Math.floor(Number(v.linhThach != null ? v.linhThach : run.nhanVat.linhThach) || 0), ten = v.ten || placeName(ctxLite(), slot);
    const goiY = v.passPrice ? ' Lệnh bài thông hành ' + num(v.passPrice, 0) + ' linh thạch (' + (v.passScope || 'cả nước') + '), bạn tự mua trong game nếu muốn.' : '';
    if (!cf.tu) return { stop: 'Bị chặn ở cổng ' + ten + ': lệ phí ' + num(fee, 0) + ' linh thạch, linh thạch ' + num(money, 0) + ' (đang tắt Tự nộp lệ phí vào thành; bật lại hoặc tự vào trong game).' + goiY };
    if (fee > cf.tran) return { stop: 'Bị chặn ở cổng ' + ten + ': lệ phí ' + num(fee, 0) + ' linh thạch vượt trần ' + num(cf.tran, 0) + ' mỗi lần (tăng trần ở mục Tự nộp lệ phí).' + goiY };
    if (money - fee < Math.max(0, Number(giu) || 0)) return { stop: 'Bị chặn ở cổng ' + ten + ': lệ phí ' + num(fee, 0) + ' linh thạch, linh thạch ' + num(money, 0) + (giu > 0 ? ' (phải giữ lại ' + num(giu, 0) + ')' : '') + ' không đủ.' + goiY };
    const r = auCall((x) => x.passGate('fee'));
    if (!r.ok) return { stop: 'Nộp lệ phí vào ' + ten + ' không được: ' + r.err };
    auLog('Nộp lệ phí vào ' + ten + ': ' + num(fee, 0) + ' linh thạch.');
    if (v.passPrice > 0 && AU.run) {   // tổng phí đã nộp trong lượt Auto theo phạm vi lệnh bài
      const k = v.passScope || v.kind || '?', t = (AU.run.phiTong = AU.run.phiTong || {}), o = (t[k] = t[k] || { sum: 0, nhac: false });
      o.sum += fee;
      if (!o.nhac && o.sum >= v.passPrice * 0.5) { o.nhac = true; auLog('Đã nộp ' + num(o.sum, 0) + ' linh thạch lệ phí (' + k + '), bằng nửa giá lệnh bài. Mua lệnh bài thông hành (' + num(v.passPrice, 0) + ' linh thạch) để vào tự do mọi thành của nước này (tự mua trong game).', 'vk-warn'); }
    }
    return G().state.run.oNoi === slot ? 'ok' : null;
  }
  function auPhiHtml() {
    const c = auPhiCfg();
    return swRow('au-phi-tu', 'Tự nộp lệ phí', c.tu, 'Vào thành / tông bị cổng chặn thì nộp phí lượt; không bao giờ tự mua lệnh bài. Mặc định bật.') + fldRow('Trần lệ phí', numCtl('au-phi-tran', c.tran, '◈'), 'Phí mỗi lần cao hơn số này (linh thạch) thì Auto dừng báo.');
  }
  function auPhiRead() {
    const p = AU.cfg.phi || (AU.cfg.phi = { ...AU_DEF.phi }), a = body.querySelector('#au-phi-tu'), b = body.querySelector('#au-phi-tran');
    if (a) p.tu = a.checked;
    if (b) p.tran = auClamp(b.value, 0, 1e9, p.tran);
  }

  // Đi tới một tiệm và mở nó ra. Trả về 'here' (đã mở), null (vừa làm một bước) hoặc { stop }.
  function auGoStep(st, slot, encId) {
    const g = G(), run = g.state.run;
    if (run.active) {
      const v = g.shopView();
      if (v && v.encounterId === encId) return 'here';
      if (v) { const r = auCall(() => g.leaveShop()); return r.ok ? null : { stop: 'Không rời được tiệm: ' + r.err }; }
      return null;
    }
    if (run.viTri !== slot || run.oNoi !== slot) {
      const r = auCall(() => g.enterNode(slot)); const r2 = G().state.run;
      if (!r.ok) return { stop: 'Không đi tới được ' + placeName(ctxLite(), slot) + ': ' + r.err };
      { const q = auQuaCong(slot, AU.cfg.buon.giu); if (q) return q === 'ok' ? null : q; }   // 8.11.1-thu.9 (K1)
      if (r2.viTri !== slot && !r2.active && !r2.tran && !r2.bienCo) return { stop: 'Không đi tới được ' + placeName(ctxLite(), slot) + (r2.thongBao ? ': ' + r2.thongBao : '') };
      return null;
    }
    const r = auCall(() => g.chooseActivity(encId));
    if (!r.ok) return { stop: 'Không mở được tiệm: ' + r.err };
    const r3 = G().state.run;
    if (!r3.active) return { stop: 'Tiệm không mở được' + (r3.thongBao ? ': ' + r3.thongBao : '') };
    return null;
  }
  // ───── 7.12.4-thu.5: bán luôn đồ có sẵn trong túi (mặc định tắt) ─────
  // Chỉ bán món thuộc loại được tích, phẩm không quá mức đặt, không nằm trong danh sách "không bán"; mỗi món giữ lại tối thiểu
  // tuiGiu cái, trừ khi "giữ riêng" ghi số khác cho đúng món đó (số riêng thắng số chung, kể cả nhỏ hơn hoặc bằng 0).
  const auTuiCache = {};
  // thu.34: danh sách một ô, mỗi dòng "Tên món [số]" (không cần dấu "="): có số → giữ đúng số đó; không ghi số → bán hết;
  // ghi "*" (hoặc "không bán") → không bán món đó. Tên không cần đúng dấu; khớp đúng tên trước, không có thì khớp một phần.
  function auTuiDong(raw, items) {
    let line = String(raw || '').trim(); if (!line) return null;
    let keep = 0, kieu = 'het', m;
    if ((m = line.match(/^(.*?)\s*(?:[=:]\s*)?(\*|khong ban|không bán)\s*$/i)) && m[1].trim()) { line = m[1].trim(); keep = Infinity; kieu = 'khong'; }
    else if ((m = line.match(/^(.*?)\s*(?:[=:]\s*)?(\d+)\s*$/)) && m[1].trim()) { line = m[1].trim(); keep = Math.min(999, Number(m[2])); kieu = 'giu'; }
    else if ((m = line.match(/^(\d+)\s+(.+)$/))) { line = m[2].trim(); keep = Math.min(999, Number(m[1])); kieu = 'giu'; }
    const f = fold(line); if (!f) return null;
    const exact = items.filter((x) => fold(x.ten) === f), part = exact.length ? exact : items.filter((x) => fold(x.ten).includes(f));
    const o = { ten: line, keep, kieu, ids: part.map((x) => x.id), bad: '' };
    if (!part.length) o.bad = 'không có món này';
    else if (kieu === 'het' && part.length > 1) o.bad = 'khớp ' + part.length + ' món, ghi rõ tên hơn (bán hết chỉ nhận đúng một món)';
    return o;
  }
  const auTuiItems = () => { if (!(AU.tuiIt && AU.tuiIt.src === C())) AU.tuiIt = { src: C(), ds: [...C().items.entries()].filter(([, x]) => x && x.ten).map(([id, x]) => ({ id, ten: x.ten })) }; return AU.tuiIt.ds; };
  function auTuiDsParse(text) { // trả { ids: Map(id → số giữ; Infinity = không bán), rows: [kết quả từng dòng], bad: [] }
    const key = 'd|' + text; if (auTuiCache[key] && auTuiCache[key].src === C()) return auTuiCache[key];
    const items = auTuiItems(), ids = new Map(), rows = [], bad = [];
    for (const raw of String(text || '').split(/\n+/)) {
      const o = auTuiDong(raw, items); if (!o) continue; rows.push(o);
      if (o.bad) { bad.push(o.ten + ' (' + o.bad + ')'); continue; }
      for (const id of o.ids) ids.set(id, o.keep);
    }
    return (auTuiCache[key] = { src: C(), ids, rows, bad });
  }
  function auTuiInfoPaint(c) {
    const el = body.querySelector('#au-bt-info'); if (!el) return;
    const d = auTuiDsParse(c.tuiDs), parts = [];
    const nK = [...d.ids.values()].filter((v) => v === Infinity).length, nH = [...d.ids.values()].filter((v) => v === 0).length, nG = d.ids.size - nK - nH;
    if (d.ids.size) parts.push(`Danh sách: ${nK} món không bán · ${nG} món giữ theo số riêng · ${nH} món bán hết. Món không ghi ở đây giữ ${c.tuiGiu} cái.`);
    const bad = d.bad; if (bad.length) parts.push('<span class="vk-bad">Bỏ qua: ' + bad.map(esc).join('; ') + '</span>');
    el.innerHTML = parts.length ? '<div class="vk-mu" style="font-size:12px;margin:4px 0">' + parts.join('<br>') + '</div>' : '';
  }

  // ── Giao diện
  function auReadCfg(kind) {
    auPhiRead();
    const q = (id) => body.querySelector('#' + id);
    const num0 = (id, lo, hi, d) => { const el = q(id); return el ? auClamp(el.value, lo, hi, d) : d; };
    const sel = (id, d) => { const el = q(id); return el ? el.value : d; };
    const c = AU.cfg[kind];
    if (kind === 'km') {
      const ck = (id, d) => { const el = q(id); return el ? !!el.checked : d; };
      const pick = (id, ok, d) => { const v = sel(id, d); return ok.map(String).includes(String(v)) ? v : d; };
      c.mode = pick('au-km-mode', AU_KM_MODE.map((x) => x[0]), c.mode); c.dir = pick('au-km-dir', ['', 'tien', 'ma'], c.dir);
      c.kb = sel('au-km-kb', c.kb); if (c.kb && !kbBuild(c.kb)) c.kb = '';
      c.iters = Number(pick('au-km-it', AU_KM_IT.map((x) => x[0]), c.iters)); c.algo = pick('au-km-algo', ['moi', 'cu'], c.algo === 'cu' ? 'cu' : 'moi'); c.tranThat = pick('au-km-tt', ['xn', 'all', 'off'], auTtNorm(c.tranThat)); c.thuan = pick('au-km-thuan', ['day', 'nay', 'n5', 'n10', 'n20'], c.thuan || 'day'); c.ratio = pick('au-km-ratio', Object.keys(HB_RATIO), c.ratio);
      if (q('au-km-mau')) {   // 8.11.1-thu.1 (Đợt H)
        const m = (c.mau && typeof c.mau === 'object') ? c.mau : (c.mau = { id: '', bat: false, loai: {} }), sv = q('au-km-mau').value || '', tb = {};
        for (const [k] of KM_LOAI) { const a = q('au-km-mau-mn-' + k), b = q('au-km-mau-mx-' + k); if (a) tb[k] = [Number(a.value) || 0, b ? b.value : '']; }
        const idc = m.bat ? (m.id || 'tay') : '';
        if (sv !== idc) { m.id = sv; m.bat = !!sv; m.loai = KM_MAU[sv] ? Object.fromEntries(Object.entries(KM_MAU[sv].mn).map(([k, v]) => [k, [v, '']])) : (sv === 'tay' && idc && KM_MAU[idc] ? (m.loai || {}) : (m.loai || {})); }
        else if (sv && Object.keys(tb).length) { const st = JSON.stringify(tb), old = JSON.stringify(Object.fromEntries(KM_LOAI.map(([k]) => { const v = Array.isArray((m.loai || {})[k]) ? m.loai[k] : (KM_MAU[idc] && KM_MAU[idc].mn[k] ? [KM_MAU[idc].mn[k], ''] : [0, '']); return [k, [Number(v[0]) || 0, v[1] == null ? '' : String(v[1])]]; }))); if (st !== old) { m.id = 'tay'; m.bat = true; m.loai = tb; } }
        if (q('au-km-de-mn-linh_thu')) { const d = {}; for (const [k] of KM_DE) { const a = q('au-km-de-mn-' + k), b = q('au-km-de-mx-' + k); d[k] = [a ? Number(a.value) || 0 : 0, b ? b.value : '']; } c.de = d; }
        c.kieuTran = pick('au-km-kieu', ['don', 'quan', 'ca'], c.kieuTran || 'don');
        c.phai = sel('au-km-phai', c.phai || '');
        c.uu = { ht: ck('au-km-uu-ht', false), ll: ck('au-km-uu-ll', false), du: ck('au-km-uu-du', false), ma: pick('au-km-uu-ma', ['', 'ha'], (c.uu && c.uu.ma) || '') };
      }
      if (q('au-km-pet')) { c.pet = pick('au-km-pet', ['', 'du', 'chinh', 'bay'], c.pet || ''); c.petN = Math.floor(num0('au-km-petn', 0, 5, c.petN || 0)); if (q('au-km-petkind')) c.petKind = pick('au-km-petkind', KM_DE.map((d) => d[0]), c.petKind || 'linh_thu'); }   // 8.4.2-thu.5
      if (q('au-km-hc-kim')) c.heChi = Object.keys(HE).filter((h) => ck('au-km-hc-' + h, false));
      if (q('au-km-dt')) c.dt = [...q('au-km-dt').querySelectorAll('input[data-t]')].filter((e) => e.checked).map((e) => e.dataset.t);   // 8.8.1-thu.7   // 8.3.2-thu.2
      c.bk = AU_KM_BK; c.prio = ck('au-km-prio', c.prio); c.phamCao = ck('au-km-phamcao', c.phamCao); c.nghich = pick('au-km-nghich', ['tranh', 'cam', 'cho'], auNghNorm(c)); c.khongNghich = c.nghich !== 'cho'; c.lapDay = ck('au-km-lapday', c.lapDay !== false); c.linhThuMau = ck('au-km-linhthumau', c.linhThuMau !== false); c.uuBo = ck('au-km-uubo', c.uuBo !== false);
      if (q('au-km-phmcp')) { c.phMinCp = Math.floor(num0('au-km-phmcp', 0, 8, c.phMinCp)); c.phMinPk = Math.floor(num0('au-km-phmpk', 0, 8, c.phMinPk)); c.phMinAuto = ck('au-km-phauto', c.phMinAuto); }   // 7.17.4-thu.29
      c.bo = pick('au-km-bo', ['1', 'n'], c.bo); c.two = c.bo === 'n'; if (q('au-km-bos-danh')) c.bos = AU_KM_BO_ID.filter((m) => ck('au-km-bos-' + m, false)); c.thuTu = pick('au-km-thutu', AU_KM_THU_TU.map((x) => x[0]), c.thuTu); c.fb = pick('au-km-fb', ['tu', 'danh', 'bal', 'dot'], c.fb); c.ln = pick('au-km-ln', ['tho', 'dai', 'nay'], c.ln); c.keep = pick('au-km-keep', AU_KM_BO_ID, c.keep); c.moBo = ck('au-km-mobo', c.moBo);
      if (q('au-km-mh-kim')) c.mixHe = HE9.filter((h) => ck('au-km-mh-' + h, false)).slice(0, 3);
      c.duBo = ck('au-km-dubo', c.duBo !== false); c.khongDiBao = ck('au-km-dibao', c.khongDiBao === true);   // 8.9.2-thu.4: Món muốn có là chip, lưu thẳng vào cfg.core khi thêm/bỏ (không đọc từ form)
      c.coreW = pick('au-km-corew', Object.keys(KM_CORE_W), c.coreW); // 7.14.0-thu.3
      c.tay = ck('au-km-tay', c.tay); c.mo = ck('au-km-mo', c.mo); c.moMax = Math.floor(num0('au-km-momax', 1, 20, c.moMax)); c.watch = ck('au-km-watch', c.watch);
      auSave(); return;
    }
    { const sk = q('au-sk'); if (sk) c.sk = sk.checked; }
    { const sks = q('au-sks'); if (sks) c.sks = sks.checked; } // 7.17.4-thu.21: Auto Sự Kiện riêng của Săn / Buôn, mặc định tắt
    if (kind === 'buon') {
      c.maxY = num0('au-maxy', 0.5, 30, c.maxY); c.banY = num0('au-bany', 0.5, 60, c.banY); c.von = num0('au-von', 1, 100, c.von); c.giu = num0('au-giu', 0, 1e9, c.giu);
      c.lai = num0('au-lai', 1, 500, c.lai); [['au-von', c.von], ['au-lai', c.lai]].forEach((x) => { const e = q(x[0]); if (e && e.value !== '' && Number(e.value) !== x[1]) e.value = x[1]; }); // ghi lại giá trị đã kẹp vào ô c.chuyen = Math.floor(num0('au-chuyen', 1, 999, c.chuyen)); c.tho = num0('au-tho', 0, 1e4, c.tho); c.hiem = sel('au-hiem', c.hiem); c.toc = sel('au-toc', c.toc);
      c.thoGia = num0('au-thogia', 0, 1e9, c.thoGia); { const nk = q('au-nhieu'); if (nk) c.nhieu = nk.checked; }
      if (q('au-bt')) { // 7.12.4-thu.5: bán luôn đồ có sẵn trong túi
        c.banTui = q('au-bt').checked; c.tuiLoai = Object.keys(TC_LOAI).filter((k) => { const e = q('au-btk-' + k); return e && e.checked; });
        c.tuiPham = Math.floor(num0('au-btp', 1, 8, c.tuiPham)); c.tuiGiu = Math.floor(num0('au-btg', 0, 999, c.tuiGiu));
        if (q('au-bd-box')) c.tuiDs = [...body.querySelectorAll('#au-bd-box .au-bd-in')].map((x) => x.value.trim()).filter(Boolean).join('\n');
        auTuiInfoPaint(c);
      }
    } else {
      c.maxY = num0('au-maxy', 0.5, 30, c.maxY); c.tran = Math.floor(num0('au-tran', 1, 9999, c.tran)); c.tho = num0('au-tho', 0, 1e4, c.tho);
      c.thuong = Math.floor(num0('au-thuong', 1, AU_TT_MAX, c.thuong)); { const x = q('au-duong'); if (x) c.duong = x.checked; c.duongMax = num0('au-duong-max', 1, 200, c.duongMax); const y = q('au-dan-thuong'); if (y) c.danThuong = y.checked; } /* 7.13.0-thu.25, thu.32 */ c.rut = num0('au-rut', 0, 99, c.rut); c.mucLa = sel('au-mucla', c.mucLa) === 'dung' ? 'dung' : 'chay'; { const v = sel('au-cach', c.cach); c.cach = v === 'truy' || v === 'nl' ? v : 'ngau'; } auNlRead(c, q); c.toc = sel('au-toc', c.toc);
      const h = q('au-ne-debuff'); if (h) c.neDebuff = h.checked;
      { const x = q('au-duoi'); if (x) c.duoi = x.checked; } // 8.15.1-thu.1
      { const x = q('au-dkt'); if (x) c.dkt = x.checked; const dt = q('au-doan'); if (dt) c.doanTruoc = dt.checked; c.dktThang = num0('au-dkt-thang', 0, 100, c.dktThang); c.dktNang = num0('au-dkt-nang', 0, 100, c.dktNang); c.dktSom = num0('au-dkt-som', 0, 100, c.dktSom); c.dktKhong = sel('au-dkt-khong', c.dktKhong) === 'chay' ? 'chay' : 'dung'; { const gn = q('au-giunl'); if (gn) c.giuNL = gn.checked; } } // 7.13.0-thu.8, thu.22 dktSom
      { const a = Math.floor(Number(sel('au-giai-tu', c.giaiTu))), b = Math.floor(Number(sel('au-giai-den', c.giaiDen))); const r = auGiaiRange({ giaiTu: a, giaiDen: b }); c.giaiTu = r[0]; c.giaiDen = r[1]; }
      { const m = AU_MUC_ID.filter((k) => { const el = q('au-muc-' + k); return el ? el.checked : auMucNorm(c.muc).includes(k); }); c.muc = auMucNorm(m); }
      const k = q('au-kt'); if (k) c.kt = k.checked;
      const mau = AU_MAU_ID.filter((id) => { const el = q('au-mau-' + id); return el ? el.checked : (c.mau || AU_MAU_DEF).includes(id); });
      if (mau.length) c.mau = mau;
      else { // phải giữ ít nhất một màu: trả lại lựa chọn cũ
        c.mau = auMauNorm(c.mau); AU_MAU_ID.forEach((id) => { const el = q('au-mau-' + id); if (el) el.checked = c.mau.includes(id); });
        try { UI.notify('Cần giữ ít nhất một màu. Đã trả lại lựa chọn cũ.'); } catch (e) { /* bỏ qua */ }
      }
    }
    auSave();
  }
  // Trợ Lý Gọn 1.2: ô số = nhãn ngắn + đơn vị; chú thích dài (trong ngoặc) vào nút ⓘ
  const auFld = (id, lab, v, hint, mm) => { const h = String(hint || '').replace(/^\((.*)\)$/, '$1'); const ngan = h.length > 0 && h.length <= 12; return fldRow(lab, numCtl(id, v, ngan ? h : '', mm), ngan ? '' : h); };
  const auMucLaSel = (v) => fldRow('Quái không tích', `<select class="vk-sel" id="au-mucla"><option value="chay" ${v !== 'dung' ? 'selected' : ''}>Bỏ chạy</option><option value="dung" ${v === 'dung' ? 'selected' : ''}>Dừng</option></select>`, 'Gặp loại quái không tích (trận đã mở) thì làm gì.');
  const auCachSel = (v) => fldRow('Cách săn', `<select class="vk-sel" id="au-cach"><option value="ngau" ${v !== 'truy' && v !== 'nl' ? 'selected' : ''}>Ngẫu nhiên</option><option value="truy" ${v === 'truy' ? 'selected' : ''}>Truy tìm</option><option value="nl" ${v === 'nl' ? 'selected' : ''}>Nguyên liệu</option></select>`, 'Ngẫu nhiên: săn con game đưa ra.\nTruy tìm: tốn thêm tháng truy tìm nhưng không phải bỏ chạy (đỡ tốn Thọ Nguyên Huyết Độn / đồ ném). Chọn loài màu an toàn nhất, ít tháng nhất; né loài dính debuff nếu bật; không có loài hợp thì săn ngẫu nhiên.\nNguyên liệu: săn đủ số món trong danh sách bên dưới.');
  const auTocSel = (v) => fldRow('Tốc độ', `<select class="vk-sel" id="au-toc">${Object.entries(AU_TOC).map(([k, t]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${t[0]}</option>`).join('')}</select>`, 'Máy yếu chọn Vừa hoặc Chậm.');
  const AU_MUC_NOTE = { thuong: 'Chọn “Săn …” ở mỗi nơi (1 lượt săn). Chỉ tích mục này thì Auto né Tinh Anh/Boss: không chọn lối giao chiến đó, đã vào trận thì xử theo ô “Quái không tích”.', tinh_anh: 'Chọn “Lùng con đầu đàn” (tốn 2 lượt săn của nơi đó) và các việc lạ có giao chiến Tinh Anh.', boss: 'Chỉ gặp qua việc lạ giữa đường có giao chiến Boss; Auto chọn lựa chọn đó nếu màu được tích. Trận Boss nào mở ra mà chưa tích thì dừng.' };
  const AU_MUC_NGAN = { thuong: 'Thường', tinh_anh: 'Tinh anh', boss: 'Boss' };
  const vkxChip = (id, inner, on, cls, t) => `<label class="vkx-chip${cls ? ' ' + cls : ''}"${t ? ` title="${esc(t)}"` : ''}><input type="checkbox" id="${id}" ${on ? 'checked' : ''}>${inner}</label>`;
  const chipRow = (lab, t, chips) => `<div class="vkx-chips"><span class="vkx-lab">${lab}${tip(t)}</span>${chips}</div>`;
  const auMucHtml = (muc) => chipRow('Quái', 'Tích thêm thì AI của game tự đánh cả khi game không cho Tốc Chiến.\n' + AU_MUC_ID.map((k) => '• ' + AU_MUC_NGAN[k] + ': ' + AU_MUC_NOTE[k]).join('\n'),
    AU_MUC_ID.map((k) => vkxChip('au-muc-' + k, esc(AU_MUC_NGAN[k]), auMucNorm(muc).includes(k), '', AU_MUC_NOTE[k])).join(''));
  const auGiaiSel = (cfg) => { const [lo, hi] = auGiaiRange(cfg), opts = (v) => AU_GIAI_TEN.map((t, i) => `<option value="${i}" title="${esc(t + ' - ' + REALM_TEN[i])}" ${v === i ? 'selected' : ''}>${t.replace(' Giai', '')}</option>`).join(''); return `<div class="vkx-r"><span>Giai${tip('Giai yêu thú theo cấp nền nơi săn (' + AU_GIAI_TEN.map((t, i) => t + ' = ' + REALM_TEN[i]).join(', ') + '). Vẫn phải thuộc màu đã tích.')}</span><span class="vkx-ctl"><select class="vk-sel" id="au-giai-tu" title="Từ giai">${opts(lo)}</select>→<select class="vk-sel" id="au-giai-den" title="Đến giai">${opts(hi)}</select></span></div>
    <div class="vkx-dong" style="justify-content:flex-end"><button class="vk-btn sec" id="au-giai-all" type="button" style="margin:0">Mọi giai</button><button class="vk-btn sec" id="au-giai-near" type="button" style="margin:0" title="Giai quanh cảnh giới của bạn">Quanh mình</button></div>`; };
  const auTTSel = (v) => fldRow('Dừng khi thương', `<select class="vk-sel" id="au-thuong">${[1, 2, 3].filter((i) => i <= AU_TT_MAX).map((i) => `<option value="${i}" ${Number(v) === i ? 'selected' : ''}>${esc(AU_TT_TEN[i])}</option>`).join('')}</select>`)
    + (Number(v) > auDeathInjury() ? `<div class="vk-bad" style="font-size:12px;margin:-2px 0 4px">⚠ Thua là tử trận${tip('Ở ' + AU_TT_TEN[Math.min(3, auDeathInjury())].toLowerCase() + ' trở lên mà đánh thua là tử trận; Auto sẽ bỏ chạy hoặc dừng trước trận dự đoán thua.')}</div>` : '');
  function auStatusHtml(kind) {
    const st = kind === 'km' ? AU.km : AU.run, run = G() && G().state.run;
    if (!st || st.kind !== kind) return '<div class="vk-mu" style="font-size:13px">Chưa chạy.</div>';
    if (kind === 'km') return auKmStatus(st);
    const nv = run ? run.nhanVat : null;
    if (kind === 'san') return auSanStatus(st, run, nv);   // Trợ Lý Gọn 1.2
    const rows = [['Trạng Thái', st.running ? '<span class="vk-ok">Đang chạy…</span>' : 'Đã dừng'], ['Lý Do Dừng', st.running ? '—' : esc(st.msg || '—')]];
    if (kind === 'san') { rows.push(['Số Trận Đã Đánh', st.fights + ' (thắng ' + st.wins + (st.aiFights ? ', AI tự đánh ' + st.aiFights : '') + ')']); rows.push(['Số Lần Bỏ Chạy', (st.avoidedTargets || 0) + (st.retreats ? ' (giữa trận ' + st.retreats + ')' : '')]); if (run) { const yy = run.nam - st.nam0; if (st.truyN) rows.push(['Số Lần Truy Tìm', st.truyN]); if (run) rows.push(['Số Trận Mỗi Năm', yy > 0 ? num(st.fights / yy, 2) : '—']); } } // 7.13.0-thu.6: gộp lần bỏ chạy né mục tiêu + rút lui giữa trận
    else { rows.push(['Số Chuyến Đã Xong', st.trips]); rows.push(['Lãi Ròng', Math.round(st.profit) + ' Linh Thạch']); if (st.running && st.route) rows.push(['Đang Làm', esc(st.route.it.ten) + ' · ' + esc({ plan: 'Lập kế hoạch', toBuy: 'Đi tới nơi mua', buy: 'Đang mua', pickSell: 'Dò nơi bán', toSell: 'Đi tới nơi bán', sell: 'Đang bán' }[st.phase] || st.phase)]); }
    rows.push(['Tốc Độ Thực', num(st.steps / Math.max(0.001, ((st.tEnd || performance.now()) - st.t0) / 1000), 1) + ' bước/giây']);
    if (nv && run) { rows.push(['Năm Đã Trôi', num(run.nam - st.nam0)]); rows.push(['Linh Thạch Thay Đổi', (Math.floor(nv.linhThach) - st.lt0 >= 0 ? '+' : '') + (Math.floor(nv.linhThach) - st.lt0)]); rows.push(['Thọ Nguyên Còn', Math.floor(auLifeLeft()) + ' năm']); }
    return rows.map((r) => `<div class="vk-row"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
  }
  // Trợ Lý Gọn 1.2: trạng thái Auto Săn Yêu = viên trạng thái + hàng thẻ số (title cho từng số)
  function auMsgGon(st) {
    if (st.running) return pill('● Đang chạy', 'tot');
    const m = String(st.msg || '').trim(), ngan = m.length > 48 ? m.slice(0, 46).replace(/\s+\S*$/, '') + '…' : m;
    return pill('■ Dừng') + (m ? ` <span class="vk-mu" style="font-size:12px">${esc(ngan)}</span>${m !== ngan ? tip(m) : ''}` : '');
  }
  function auSanStatus(st, run, nv) {
    const yy = run ? run.nam - st.nam0 : 0, dLt = nv ? Math.floor(nv.linhThach) - st.lt0 : 0;
    const toc = num(st.steps / Math.max(0.001, ((st.tEnd || performance.now()) - st.t0) / 1000), 1);
    const chay = (st.avoidedTargets || 0) + (st.retreats || 0);
    return `<div class="vkx-dong">${auMsgGon(st)}</div>` + statRow([
      ['⚔', st.fights, 'Số trận đã đánh' + (st.aiFights ? ' · AI tự đánh ' + st.aiFights : '') + ' · ' + toc + ' bước/giây'],
      ['✓', st.wins, 'Thắng', 'tot'],
      ['↩', chay, 'Bỏ chạy' + (st.retreats ? ' (giữa trận ' + st.retreats + ')' : '')],
      st.truyN ? ['🔎', st.truyN, 'Số lần truy tìm'] : null,
      run ? ['⏳', num(yy) + 'n', 'Năm đã trôi' + (yy > 0 ? ' · ' + num(st.fights / yy, 2) + ' trận/năm' : '')] : null,
      nv ? ['◈', (dLt >= 0 ? '+' : '') + soGon(dLt), 'Linh thạch thay đổi: ' + (dLt >= 0 ? '+' : '') + dLt, dLt < 0 ? 'xau' : ''] : null,
      nv ? ['♥', (() => { const t = Math.floor(auLifeLeft()); return Number.isFinite(t) ? t + 'n' : '—'; })(), 'Thọ nguyên còn (năm)'] : null,
    ]);
  }
  function auLogHtml() {
    return AU.log.length ? AU.log.slice(-30).reverse().map((l) => `<div class="${l.cls}" style="font-size:12px;margin:2px 0${l.cls === 'vk-warn' ? ';color:var(--warn);font-weight:600' : ''}">${esc(l.msg)}</div>`).join('') : '<div class="vk-mu" style="font-size:12px">Chưa có nhật ký.</div>';
  }
  function auPaint() {
    if (!UI.isOpen()) return;
    auBarVe();
    if (S.tab === 'arr') { rrPaint(); return; }
    if (S.tab === 'aap') { const a = body.querySelector('#au-st'), b = body.querySelector('#au-lg'); if (a) a.innerHTML = apStatus(AU.run); if (b) b.innerHTML = auLogHtml(); auGoPaint('ap'); return; }
    if (S.tab === 'atd') { const b = body.querySelector('#sd-lg'); if (b) b.innerHTML = sdLogHtml(); tdBqPaint(); return; }
    const kind = S.tab === 'abb' ? 'buon' : S.tab === 'asy' ? 'san' : S.tab === 'akm' ? 'km' : S.tab === 'adg' ? 'dg' : null; if (!kind) return;
    const a = body.querySelector('#au-st'), b = body.querySelector('#au-lg');
    if (a) a.innerHTML = kind === 'dg' ? dgStatus(AU.run) : auStatusHtml(kind);
    if (b) b.innerHTML = auLogHtml();
    if (kind === 'km') { const run = kmAutoRunning(); body.querySelectorAll('.au-go').forEach((x) => { x.disabled = run; }); const sp = body.querySelector('#au-stop'); if (sp) sp.disabled = !run; }
    else auGoPaint(kind);
  }
  function auControls() {
    return auPhiHtml() + auNutChay();
  }
  // Trợ Lý Gọn 1.2: hàng nút chạy (▶ Chạy là nút chính, đứng phải nhờ CSS order; vẫn là .au-go đầu tiên cho auGoPaint)
  const auNutChay = () => `<div class="vkx-act"><button class="vk-btn au-go" id="au-run">▶ Chạy</button><button class="vk-btn sec au-go" id="au-one">1 bước</button><button class="vk-btn sec" id="au-stop">■ Dừng</button></div>`;
  function auBind(kind) {
    body.querySelectorAll('input,select,textarea').forEach((el) => { el.onchange = () => auReadCfg(kind); });
    body.querySelector('#au-run').onclick = () => auStart(kind, false);
    body.querySelector('#au-one').onclick = () => auStart(kind, true);
    body.querySelector('#au-stop').onclick = () => auStop('Bạn bấm Dừng');
    auPaint();
  }
  const AU_MAU_ACT = {
    an_toan: 'Tự săn, tự Tốc Chiến; nếu game không cho Tốc Chiến (Tinh Anh, Boss, khí huyết dưới 60%) thì AI tự đánh.',
    ngang_suc: 'Tự săn, tự Tốc Chiến (có thể mang thương); khi game không cho Tốc Chiến thì AI tự đánh.',
    hiem: 'Tự tới nơi và giao chiến. Game dự đoán thua nên không cho Tốc Chiến: AI của game tự ra chiêu từng lượt (dùng cài đặt Tự chiến đấu của game, mặc định không dùng đan/phù). Có thể bại trận.',
    tu_dia: 'Như Đỏ (kể cả “thần thức không dò ra”) nhưng là tử địa: AI vẫn tự đánh, rủi ro chết rất cao, chỉ tích khi bạn chắc chắn.',
  };
  // Trợ Lý Gọn 1.2: 4 chip màu; Đỏ / Tím mang ⚠ đỏ (có thể bại trận), câu giải thích vào title + ⓘ
  const auMauHtml = (mau) => chipRow('Màu', 'Màu nguy hiểm đọc đúng như game tô. Màu không tích thì Auto bỏ qua nơi đó; gặp giữa đường thì đóng bảng xác nhận bằng Hủy (không bao giờ bấm đồng ý) rồi dừng.\n' + AU_MAU_ID.map((k) => '• ' + AU_MAU[k][0] + ' (' + AU_MAU[k][2] + '): ' + AU_MAU_ACT[k]).join('\n'),
    AU_MAU_ID.map((k) => { const m = AU_MAU[k], nguy = auRedPurple(k); return vkxChip('au-mau-' + k, nguy ? '⚠ ' + esc(m[0]) : `<span style="color:${m[1]}">●</span>${esc(m[0])}`, mau.includes(k), nguy ? 'nguy' : '', m[0] + ' · ' + m[2] + ': ' + AU_MAU_ACT[k]); }).join(''));
  /* (Trợ Lý Gọn: đã bỏ) */
  function apStatus(st) {
    if (!st || st.kind !== 'ap') return '<div class="vk-mu" style="font-size:13px">Chưa chạy.</div>';
    const run = G() && G().state.run, nv = run ? run.nhanVat : null;
    const rows = [['Trạng Thái', st.running ? '<span class="vk-ok">Đang chạy…</span>' : 'Đã dừng'], ['Lý Do Dừng', st.running ? '—' : esc(st.msg || '—')], ['Trứng Đã Ấp', st.nAp], ['Con Đã Ra', st.ra], ['Linh Thạch Đã Tốn', num(st.lt, 0)]];
    if (nv && run) { rows.push(['Năm Đã Trôi', num(run.nam - st.nam0)]); rows.push(['Nghi Thức Đang Chạy', (nv.rituals || []).length]); rows.push(['Thọ Nguyên Còn', Math.floor(auLifeLeft()) + ' năm']); }
    return rows.map((r) => `<div class="vk-row"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
  }
  function dgStatus(st) {
    if (!st || st.kind !== 'dg') return '<div class="vk-mu" style="font-size:13px">Chưa chạy.</div>';
    const run = G() && G().state.run, nv = run ? run.nhanVat : null;
    const rows = [['Trạng Thái', st.running ? '<span class="vk-ok">Đang chạy…</span>' : 'Đã dừng'], ['Lý Do Dừng', st.running ? '—' : esc(st.msg || '—')], ['Nhà Đấu Giá', esc(st.house ? st.house.ten : '—')], ['Đã Đoạt', st.won], ['Lần Ra Giá', st.bids], ['Lô Bỏ Qua', st.passes], ['Lần Đợi Kỳ Mới', st.cycles]];
    if (nv && run) { rows.push(['Năm Đã Trôi', num(run.nam - st.nam0)]); rows.push(['Linh Thạch Thay Đổi', (Math.floor(nv.linhThach) - st.lt0 >= 0 ? '+' : '') + (Math.floor(nv.linhThach) - st.lt0)]); rows.push(['Thọ Nguyên Còn', Math.floor(auLifeLeft()) + ' năm']); }
    return rows.map((r) => `<div class="vk-row"><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
  }

  // ═════════ AUTO REROLL TƯ CHẤT (LINH CĂN + THỂ CHẤT) ═════════
  // Game gieo Linh Căn và Thể Chất cùng lúc với cả kiếp mới, từ một "hạt giống" (seed): cùng hạt giống + cùng dữ liệu Vong Xuyên thì luôn ra đúng một nhân vật.
  // Auto gọi chính hàm tạo kiếp của game (K.createRun) trên BẢN SAO dữ liệu để dò nhiều hạt giống mà không đụng bản lưu; gặp tư chất ưng ý
  // mới gọi game.newRun({ seed }) đúng một lần. Vì vậy các lần dò hỏng không tốn gì, không để lại dấu vết trong game.
  const RR_PHAM = [['thien', 'Thiên'], ['bien_di', 'Biến Dị'], ['song', 'Song'], ['tap', 'Tạp'], ['vo', 'Vô'], ['ngu_hanh', 'Ngũ Hành']]; // dự phòng; danh sách thật dựng sống từ game ở rrPham()
  const RR_PHAM_CU = ['thien', 'bien_di', 'song', 'tap', 'vo'];
  // Phẩm linh căn đọc sống từ game (phẩm mới game thêm tự hiện): các phẩm cũ trước, khóa mới sau. Lỗi/thiếu hàm lõi thì dùng RR_PHAM.
  function rrPham() {
    try {
      const K = S.core;
      if (typeof K.phamLinhCanKeys === 'function') {
        const keys = K.phamLinhCanKeys(C());
        if (Array.isArray(keys) && keys.length) {
          const ten = (k) => { let t = ''; try { if (typeof K.linhCanDef === 'function') t = (K.linhCanDef(C(), k) || {}).ten || ''; } catch (e) { /* bỏ qua */ } return t || (RR_PHAM.find((x) => x[0] === k) || [k, k])[1]; };
          const ks = keys.map(String), thuTu = RR_PHAM_CU.filter((k) => ks.includes(k)).concat(ks.filter((k) => !RR_PHAM_CU.includes(k)));
          return thuTu.map((k) => [k, ten(k)]);
        }
      }
    } catch (e) { /* dùng dự phòng */ }
    return RR_PHAM;
  }
  const RR_HE = ['kim', 'moc', 'thuy', 'hoa', 'tho', 'loi', 'bang', 'phong', 'am'];
  // Ngũ hành luôn đủ 5 hệ gốc (đọc sống từ K.NGU_HANH nếu có); chỉ hệ ngoài 5 hệ này mới là điều kiện thật.
  function rrNgu() { try { const a = S.core && S.core.NGU_HANH; if (Array.isArray(a) && a.length) return a.map(String); } catch (e) { /* dự phòng */ } return ['kim', 'moc', 'thuy', 'hoa', 'tho']; }
  const rrChiNgu = (ph) => ph.length === 1 && ph[0] === 'ngu_hanh';
  const rrHeNgoai = (he) => { const n = rrNgu(); return he.filter((h) => !n.includes(h)); };
  // 8.4.2-thu.6: hệ mà thể chất mang thêm (đọc sống dac_tinh: than_<he> = true hoặc ep_<he> > 0; vd Cửu U Thể: than_am, ep_am → Ám). Nhớ theo C() vì rrMatch chạy mỗi lần dò.
  const RR_TCHE = { c: null, m: new Map() };
  function rrHeTheChat(tcId) {
    const cc = C(); if (RR_TCHE.c !== cc) { RR_TCHE.c = cc; RR_TCHE.m = new Map(); }
    const id = String(tcId || ''); if (!id) return [];
    if (RR_TCHE.m.has(id)) return RR_TCHE.m.get(id);
    let out = [];
    try {
      const def = tcMap()[id], dt = (def && def.dac_tinh) || {};
      out = RR_HE.filter((h) => dt['than_' + h] === true || +dt['ep_' + h] > 0);
    } catch (e) { out = []; }
    RR_TCHE.m.set(id, out); return out;
  }
  const rrHeTcTxt = (tcId) => rrHeNgoai(rrHeTheChat(tcId)).map(heTen).join('/');
  const RR_HEMODE = [['any', 'Ít nhất một hệ'], ['all', 'Đủ mọi hệ'], ['main', 'Chủ hệ thuộc danh sách']];
  const RR_SAMPLE = 400; // số lần dò thử mặc định khi bấm “Dò Tỉ Lệ” (8.4.2-thu.7: chỉnh được qua cfg.rr.smp, 10–20.000)
  const rrSmp = (c) => Math.max(10, Math.min(20000, Math.floor(+(c || AU.cfg.rr).smp) || RR_SAMPLE));
  // Đạo Lộ = độ khó game chọn lúc vào kiếp (difficulty). Nhãn và hệ số điểm đúng như game: Ki = {easy, normal, hardcore}, UH = {0.75, 1, 1.25}.
  const RR_DAOLO = [['easy', 'Thuận Thiên'], ['normal', 'Trung Đạo'], ['hardcore', 'Nghịch Thiên'], ['oneLife', 'Tuyệt Mệnh']]; // thứ tự như game; mặc định vẫn 'normal'
  const RR_DAOLO_HINT = { easy: 'điểm luân hồi ×0,75', normal: 'điểm luân hồi ×1', hardcore: 'điểm luân hồi ×1,25; bỏ Thiên Mệnh', oneLife: 'một mạng, không điểm luân hồi' };
  // thu.36: lời giải thích từng Đạo Lộ. Phần chữ theo ghi chú bản cập nhật của game; bảng số đọc sống từ balance/difficulty (so với Trung Đạo).
  const RR_DAOLO_MO = {
    normal: 'Chuẩn của game: mọi hệ số ×1, không cộng trừ gì.',
    easy: 'Địch yếu hơn, tu luyện và đột phá dễ hơn, ít bị truy nã / phục kích, ít chết khi đột phá hỏng. Chỉ khởi đầu ở nơi viền vàng tới đỏ, không rơi vào tử địa.',
    hardcore: 'Địch mạnh và khôn hơn, tu luyện chậm, đột phá khó, bỏ chạy tốn hơn, bán đồ được ít hơn, nhưng bảo vật Nghịch Thiên dễ ra hơn. Một nửa số kiếp khởi đầu ở tử địa; không dùng được Thiên Mệnh. Mỗi loại đan chỉ thấm 3 viên một cảnh giới.',
    oneLife: '<b>Khó nhất, chỉ một mạng.</b> Chết là hết đời tu: không luân hồi, không điểm luân hồi, không mang gì sang kiếp sau. Vào kiếp tay trắng: không có buff xuyên kiếp (Lộ Phí, Tiên lộ…), không mang ghi chú bản đồ cũ. Không Lưu / Nạp tiến trình được, game chỉ tự lưu. Đan chữa thương chỉ dùng được đúng cảnh giới của đan; mỗi loại đan chỉ thấm 2 viên một cảnh giới. Đi hết kiếp bằng một mạng thì được danh hiệu Độc Mệnh Chân Nhân (Kết Đan) / Độc Mệnh Đại Năng (Hóa Thần).',
  };
  const RR_DL_MO = new Set(); // các nhóm giải thích Đạo Lộ đang mở (giữ khi vẽ lại)
  function rrDlBind(el) { if (el) el.querySelectorAll('details.vkx-dlg').forEach((d) => { d.addEventListener('toggle', () => { if (d.open) RR_DL_MO.add(d.dataset.g); else RR_DL_MO.delete(d.dataset.g); }); }); }
  function rrDaoLoHtml(dl) {
    let bang = '';
    try {
      const K = S.core, M = K && K.DIFFICULTY_MODES, I = K && K.DIFFICULTY_KNOB_INFO, Pt = K && K.DIFFICULTY_POINTS;
      if (M && M[dl] && M.normal && I) {
        const rows = [], grp = {}, GN = ['combat', 'cultivation', 'economy', 'world'], GT = { combat: 'Chiến Đấu', cultivation: 'Tu Luyện', economy: 'Kinh Tế', world: 'Thế Giới Sống', khac: 'Khác' };
        const GG = K.DIFFICULTY_GROUP || {}, GL = K.DIFFICULTY_GROUP_LABELS || {};
        for (const k of Object.keys(I)) {
          const v = M[dl][k], b = M.normal[k]; if (!Number.isFinite(v) || !Number.isFinite(b) || v === b) continue;
          const nhan = b !== 0 && !['breakthrough', 'craftSuccess', 'healSlack', 'tierSlack', 'lootKinds', 'lootRolls', 'enemyAiBonus', 'enemyEliteMaxAi', 'enemySmartBuild', 'enemyFullKit', 'enemyKitExtra', 'enemyBoostPoints', 'drugUsesPerRealm'].includes(k);
          const txt = nhan ? '×' + String(Math.round(v * 100) / 100).replace('.', ',') : (k === 'breakthrough' || k === 'craftSuccess' ? (v > 0 ? '+' : '') + Math.round(v * 100) + ' điểm %' : k === 'drugUsesPerRealm' ? v + ' viên' : (v > 0 ? '+' : '') + v);
          const tot = (v - b) * (I[k].tot || 1) > 0;
          const gk = GG[k] || 'khac'; (grp[gk] = grp[gk] || { loi: 0, hai: 0, li: [] })[tot ? 'loi' : 'hai']++;
          grp[gk].li.push(`<li><span class="${tot ? 'vk-ok' : 'vk-bad'}">${tot ? '▲' : '▼'} ${esc(I[k].ten)} <b>${esc(txt)}</b></span></li>`);
        }
        for (const gk of GN.concat(Object.keys(grp).filter((x) => !GN.includes(x)))) {
          const gr = grp[gk]; if (!gr) continue;
          rows.push(`<details class="vkx-dlg" data-g="${esc(gk)}"${RR_DL_MO.has(gk) ? ' open' : ''} style="margin:2px 0"><summary style="cursor:pointer;font-size:13px"><b>${esc(GL[gk] || GT[gk] || gk)}</b> <span class="vk-mu" style="float:right">${gr.loi} lợi · ${gr.hai} hại</span></summary><ul style="margin:2px 0 4px 18px;padding:0;list-style:none;line-height:1.6;font-size:13px">${gr.li.join('')}</ul></details>`);
        }
        if (Pt && Number.isFinite(Pt[dl])) rows.push(`<div style="margin-top:4px;font-size:13px">Điểm luân hồi <b>×${String(Pt[dl]).replace('.', ',')}</b></div>`);
        if (rows.length) bang = `<div style="margin-top:4px">${rows.join('')}</div><div class="vk-mu" style="font-size:11px">▲ có lợi · ▼ bất lợi cho bạn, so với Trung Đạo (số đọc từ chính game).</div>`;
      }
    } catch (e) { /* bỏ qua, chỉ còn phần chữ */ }
    return `<div style="font-size:13px;line-height:1.5">${RR_DAOLO_MO[dl] || ''}</div>${bang}`;
  }
  const rrDlOk = (v) => (RR_DAOLO.some((x) => x[0] === v) ? v : 'normal');
  const rrDlTen = (v) => (RR_DAOLO.find((x) => x[0] === v) || RR_DAOLO.find((x) => x[0] === 'normal'))[1];
  // Lộ Phí Qua Sông = các món nhóm lo_phi ở bến Vong Xuyên, mua bằng điểm luân hồi, chỉ dùng một kiếp (vào meta.nextLifeGoods).
  function rrLoPhiList() {
    try {
      return [...C().moKhoa.values()].filter((m) => m.nhom === 'lo_phi' && m.nac && m.nac[0] && Number.isFinite(Number(m.nac[0].gia)))
        .map((m) => ({ id: m.id, ten: m.ten, gia: Number(m.nac[0].gia) })).sort((a, b) => a.gia - b.gia);
    } catch (e) { return []; }
  }
  function rrLoPhiInfo() {
    const g = G(), meta = g && g.state && g.state.meta, ds = rrLoPhiList();
    if (!meta || !ds.length) return null;
    const have = new Set(meta.nextLifeGoods || []), todo = ds.filter((d) => !have.has(d.id));
    return { diem: Number(meta.diemLuanHoi) || 0, tong: todo.reduce((s, d) => s + d.gia, 0), con: todo.length, da: ds.length - todo.length };
  }
  // Mua lần lượt từ món rẻ tới món đắt bằng chính hàm mua của game (nó tự kiểm điểm và điều kiện mở khóa); món nào bị từ chối thì bỏ qua.
  function rrBuyLoPhi(g) {
    const res = { bought: [], skipped: [], spent: 0, err: '' };
    if (typeof g.muaMoKhoa !== 'function') { res.err = 'Tool chưa nhận ra hàm mua của bến Vong Xuyên (game vừa cập nhật).'; return res; }
    const p0 = Number(g.state.meta.diemLuanHoi) || 0;
    for (const d of rrLoPhiList()) {
      if ((g.state.meta.nextLifeGoods || []).includes(d.id)) continue;
      let r; try { r = g.muaMoKhoa(d.id); } catch (e) { r = { loi: (e && e.message) || String(e) }; }
      if (r && r.loi) res.skipped.push(d.ten + ' (' + r.loi + ')'); else res.bought.push(d.ten);
    }
    res.spent = p0 - (Number(g.state.meta.diemLuanHoi) || 0);
    return res;
  }
  const rrPhamTen = (p) => (rrPham().find((x) => x[0] === p) || [p, String(p)])[1];
  const rrHeStr = (he) => (he && he.length ? he.map(heTen).join(' · ') : 'không hệ');
  const rrTcTen = (id) => { try { const t = C().theChat.get(id); return t ? t.ten : String(id).replace(/^the_chat\./, ''); } catch (e) { return String(id); } };
  const rrXtTen = (id) => { try { const o = C().origins.get('origin.' + id) || C().origins.get(id); return o ? o.ten : String(id); } catch (e) { return String(id); } };
  // Thiên Mệnh: tính năng tùy chọn (cần K.datThienMenh). '' = Trời định. Ở Nghịch Thiên / Tuyệt Mệnh game bỏ Thiên Mệnh nên không áp.
  const rrTmBo = (dl) => { const K = S.core; return K && typeof K.isHardcoreOrWorse === 'function' ? !!K.isHardcoreOrWorse(dl) : (dl === 'hardcore' || dl === 'oneLife'); };
  const rrTmCo = () => !!(S.core && typeof S.core.datThienMenh === 'function');
  const rrTmChon = (cfg) => { const t = (cfg && cfg.tm) || {}; return !!(t.nuoc || t.xt || t.he || t.lc || t.tc); };
  const rrTmMetaCo = (mt) => !!(mt && (mt.nuoc || mt.xuatThan || mt.he || mt.spiritRoot || mt.constitution));
  // nuoc gửi dạng id ngắn của bản đồ (`thinh`), cùng dạng `World.quocGia` / `quocGiaTai` mà `pickStart(nuocChon)` so; bỏ tiền tố `quoc.` nếu có.
  const rrTmPatch = (t) => ({ nuoc: t.nuoc ? String(t.nuoc).replace(/^quoc\./, '') : undefined, xuatThan: t.xt || undefined, he: t.he || undefined, spiritRoot: t.lc ? { grade: t.lc } : undefined, constitution: t.tc || undefined });
  // Áp lên BẢN SAO meta (chỉ để dò). Ném lỗi nếu chưa mua quyền.
  function rrTmApDo(m, cfg) {
    if (!rrTmCo() || rrTmBo(cfg.dl)) return;
    if (!rrTmChon(cfg) && !rrTmMetaCo(m.thienMenh)) return;
    try { S.core.datThienMenh(m, rrTmPatch(cfg.tm), C()); } catch (e) { throw new Error(rrTmThieuTxt(cfg.tm) + ((e && e.message) || e)); }
  }
  const rrDesc = (r) => 'Linh Căn ' + rrPhamTen(r.pham) + ' (' + rrHeStr(r.he) + ')' + (r.pham === 'ngu_hanh' && rrHeTcTxt(r.tc) ? ' + ' + rrHeTcTxt(r.tc) + ' (' + rrTcTen(r.tc) + ')' : '') + ' · Thể Chất ' + rrTcTen(r.tc);
  function rrTheChat() {
    try { return [...C().theChat.values()].map((t) => ({ id: t.id, ten: t.ten, tl: Number(t.ti_le) || 0, mo: t.mo_ta || '' })); } catch (e) { return []; }
  }
  // Cấu hình cũ tick đủ 5 phẩm cũ (chưa có Ngũ Hành) vẫn hiểu là "mọi phẩm".
  const rrPhamAll = (c) => c.pham.length === 0 || rrPham().every((p) => c.pham.includes(p[0])) || (RR_PHAM_CU.every((k) => c.pham.includes(k)) && !c.pham.includes('ngu_hanh'));
  const rrActive = (c) => ({ lc: !rrPhamAll(c) || c.he.length > 0, tc: c.tc.length > 0 });
  // Một lần dò có đạt điều kiện không. Điều kiện nào chưa đặt thì coi như qua; nối “Một Trong Hai” chỉ có nghĩa khi cả hai điều kiện cùng được đặt.
  function rrMatch(r, c) {
    const act = rrActive(c);
    let lcOk = true;
    if (act.lc) {
      lcOk = rrPhamAll(c) || c.pham.includes(r.pham);
      if (lcOk && r.pham === 'ngu_hanh') {
        const ex = rrHeNgoai(c.he), heR = rrHeNgoai(r.he).concat(rrHeNgoai(rrHeTheChat(r.tc)));   // hệ ngoài của linh căn + hệ ngoài do thể chất mang
        if (ex.length) lcOk = c.heMode === 'all' ? ex.every((h) => heR.includes(h)) : ex.some((h) => heR.includes(h));
      } else if (lcOk && c.he.length) {
        lcOk = c.heMode === 'all' ? c.he.every((h) => r.he.includes(h))
          : c.heMode === 'main' ? c.he.includes(r.he[0])
            : r.he.some((h) => c.he.includes(h));
      }
    }
    const tcOk = act.tc ? c.tc.includes(r.tc) : true;
    if (c.join === 'or' && act.lc && act.tc) return lcOk || tcOk;
    return lcOk && tcOk;
  }
  function rrCriteria(c) {
    const act = rrActive(c), parts = [];
    if (act.lc) {
      const ph = rrPhamAll(c) ? 'mọi phẩm' : c.pham.map(rrPhamTen).join('/');
      const ex = rrHeNgoai(c.he), ngu = c.pham.includes('ngu_hanh') && !rrPhamAll(c);
      const he = ngu && rrChiNgu(c.pham) ? ' (đủ ' + rrNgu().map(heTen).join(' ') + ')' + (ex.length ? ' · thêm hệ ' + (c.heMode === 'all' ? 'đủ ' : '') + ex.map(heTen).join('/') : '')
        : c.he.length ? ' · hệ ' + (c.heMode === 'all' ? 'đủ ' : c.heMode === 'main' ? 'đầu thuộc ' : 'có ') + c.he.map(heTen).join('/') : '';
      parts.push('Linh Căn ' + ph + he);
    }
    if (act.tc) parts.push('Thể Chất ' + c.tc.map(rrTcTen).join(' hoặc '));
    if (!parts.length) return 'chưa đặt điều kiện nào.';
    return parts.join(c.join === 'or' && parts.length === 2 ? ' HOẶC ' : ' VÀ ');
  }
  // Lúc này Auto được phép làm gì: chưa vào kiếp (màn Luân Hồi) thì đổi thoải mái; kiếp vừa vào chưa trải gì thì đổi được nếu người dùng cho phép; còn lại không đụng.
  function rrMode() {
    const g = G(), st = g && g.state;
    if (!st) return { ok: false, kind: 'none', txt: 'Chưa thấy game.' };
    const run = st.run, c = AU.cfg.rr;
    if (!run) return { ok: true, kind: 'new', txt: 'Chưa vào kiếp nào (màn Luân Hồi hoặc Khởi Đầu). Auto dò tư chất rồi tạo thẳng kiếp mới đúng tư chất đã dò.' };
    if (run.ketThuc) return { ok: false, kind: 'dead', txt: 'Kiếp trước đã kết thúc. Hãy đóng bảng tổng kết, mua đồ ở bến Vong Xuyên nếu cần, tới màn Luân Hồi rồi mới chạy Auto Reroll; lúc đó đổi tư chất không mất gì.' };
    const nv = run.nhanVat;
    if (!(run.nam === run.namBatDau && nv.canhGioi === 0 && !nv.tuVi)) return { ok: false, kind: 'old', txt: 'Kiếp đang chơi đã trải qua thời gian (năm đã trôi hoặc đã tu luyện) nên Auto không đổi tư chất, để khỏi xóa tiến trình của bạn. Muốn reroll hãy chạy ở màn Luân Hồi, ngay trước khi vào kiếp mới.' };
    if (!c.swap) return { ok: false, kind: 'fresh', txt: 'Kiếp này vừa mới vào, chưa trải gì. Auto có thể thay bằng kiếp có tư chất như ý, nhưng phải bật ô “Cho Phép Thay Kiếp Vừa Vào” bên dưới.' };
    return { ok: true, kind: 'swap', txt: 'Kiếp này vừa mới vào, chưa trải gì. Auto sẽ thay nó bằng kiếp mới có tư chất như ý (kiếp hiện tại bị xóa; đồ mua ở bến Vong Xuyên dành riêng cho kiếp này không theo sang kiếp thay).' };
  }
  const rrSeed = (i) => 'rr' + i + '-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e9).toString(36);
  // Dò một hạt giống: chạy hàm tạo kiếp của game trên bản sao dữ liệu, chỉ đọc tư chất.
  function rrRollOnce(env, meta0, seed, dl, cfg) {
    const m = clone(meta0); if (cfg) rrTmApDo(m, cfg);
    const run = S.core.createRun(env, m, { seed, difficulty: dl });
    const nv = run.nhanVat;
    return { seed, pham: nv.linhCan.pham, he: [...(nv.linhCan.he || [])], tc: nv.theChat, xt: nv.xuatThan };
  }
  function rrTmWarn() {
    const w = body.querySelector('#rr-tm-warn'), bx = body.querySelector('#rr-tm-box'), c = AU.cfg.rr; if (!w || !bx) return;
    const bo = rrTmBo(c.dl); w.style.display = bo ? '' : 'none'; w.textContent = bo ? 'Đạo Lộ ' + rrDlTen(c.dl) + ': Thiên Mệnh không có hiệu lực ở kiếp tới.' : ''; bx.style.opacity = bo ? '.5' : '';
  }
  function rrTmOpts() {
    let nuoc = [], xt = [];
    try {
      // C() là content (không có `world`); World nằm ở env / ctx. Mỗi nguồn thử riêng, lấy nguồn đầu ra mảng chuỗi không rỗng.
      const W = (() => { try { return G().env.world || ctx().world; } catch (e) { return null; } })();
      const nguon = [() => (W && Array.isArray(W.quocGia) ? W.quocGia : null), () => (W && typeof W.quocGia === 'function' ? W.quocGia() : null), () => [...C().quocGia.keys()], () => Object.keys(SK_QG_FIX)];
      let ds = [];
      for (const f of nguon) { try { const a = f(); if (Array.isArray(a) && a.length && a.every((x) => typeof x === 'string')) { ds = a.map((id) => String(id).replace(/^quoc\./, '')); break; } } catch (e) { /* thử nguồn sau */ } }
      nuoc = ds.map((id) => [id, skQgTen(id)]);
    } catch (e) { /* bỏ qua */ }
    try { const g = G(); xt = S.core.xuatThanCoThe(g.env, g.state.meta).map((id) => [id, rrXtTen(id)]); } catch (e) { /* bỏ qua */ }
    return { nuoc, xt };
  }
  // thu.2: Thiên Mệnh mở rộng (phẩm linh căn, thể chất, trạng thái quyền, giải thích từng lựa chọn). Hàm lõi thiếu thì ẩn phần đó.
  const RR_TM_QUYEN = { nuoc: 'mo_khoa.chon_nuoc', xt: 'mo_khoa.chon_xuat_than', he: 'mo_khoa.dinh_he', lc: 'mo_khoa.chon_linh_can', tc: 'mo_khoa.chon_the_chat' };
  let RR_TM_MO = false; // khối "Giải thích Thiên Mệnh" đang mở (giữ khi vẽ lại)
  const rrTmMeta = () => { const g = G(); return g && g.state && g.state.meta; };
  function rrTmQuyen() { const out = {}; try { for (const r of lhRows(rrTmMeta())) if (r.nhom === 'thien_menh') out[r.id] = r; } catch (e) { /* bỏ qua */ } return out; }
  // Tên các quyền đang chọn mà chưa khắc, kèm chỉ dẫn; rỗng nếu không thiếu quyền nào.
  function rrTmThieuTxt(t) {
    try {
      const q = rrTmQuyen(), ten = [];
      for (const k of Object.keys(RR_TM_QUYEN)) if (t && t[k] && !rrTmKhac(q, k)) ten.push('"' + q[RR_TM_QUYEN[k]].ten + '"');
      if (ten.length) return 'Chưa khắc quyền ' + ten.join(', ') + ' (bấm Khắc ở khối Thiên Mệnh trong Auto Reroll). ';
    } catch (e) { /* bỏ qua */ }
    return '';
  }
  const rrTmKhac = (q, k) => { const r = q[RR_TM_QUYEN[k]]; return !r || r.tier > 0; }; // không rõ quyền thì coi như đã khắc (không khóa ô)
  function rrTmLcTc() {
    const K = S.core, meta = rrTmMeta(); let lc = null, tc = null;
    const gia = (d) => (d.gia_chon ? ' · ' + num(d.gia_chon, 0) + ' điểm/kiếp' : '');
    try { if (typeof K.spiritRootChoices === 'function') lc = K.spiritRootChoices(meta, C()).map((d) => [String(d.id).replace(/^linh_can\./, ''), d.ten + gia(d), d]); } catch (e) { /* bỏ qua */ }
    try { if (typeof K.constitutionChoices === 'function') tc = K.constitutionChoices(meta, C()).map((d) => [d.id, d.ten + gia(d), d]); } catch (e) { /* bỏ qua */ }
    return { lc, tc };
  }
  // Quà khởi đầu của xuất thân → {tot: [chữ], xau: [chữ]} (dùng bộ phân tích hiệu ứng của tab Sự Kiện).
  function rrEffList(effs) {
    const tot = [], xau = [];
    try {
      skWalk(effs, (k, v, e, dk) => {
        for (const it of skItems(k, v, e, dk, null, null)) {
          const tx = it.txt || (it.nhan + (it.so !== null && it.so !== undefined ? ' ' + skFmt(it.so) : '') + (it.ct ? ' ' + it.ct : ''));
          (it.loi < 0 ? xau : tot).push(tx);
        }
      });
    } catch (e) { /* bỏ qua */ }
    return { tot, xau };
  }
  // Chữ "khởi đầu ở" từ xuat_phat_theo { loai, quoc_gia, dia_danh, dac_trung }: tên có dấu, không in id thô.
  function rrXuatPhatTxt(xp) {
    const mang = (v) => [].concat(v || []).filter((x) => x !== undefined && x !== null && x !== '');
    const W = (() => { try { return G().env.world || ctx().world; } catch (e) { return null; } })();
    const loai = mang(xp.loai).map((l) => DD_LOAI[l] ? DD_LOAI[l].toLowerCase() : '').filter(Boolean);
    const qg = mang(xp.quoc_gia).map((q) => skQgTen(String(q).replace(/^quoc\./, '')));
    const dd = mang(xp.dia_danh).map((id) => { try { const d = W.diaDanh(id); return d && d.ten ? tcWord(d.ten) : ''; } catch (e) { return ''; } }).filter(Boolean);
    const dt = mang(xp.dac_trung).map((id) => { try { const d = C().dacTrung.get(id) || C().dacTrung.get('dac_trung.' + id); return d && d.ten ? String(d.ten).toLowerCase() : ''; } catch (e) { return ''; } }).filter(Boolean);
    const ps = [];
    if (loai.length) ps.push(loai.join(', '));
    if (dd.length) ps.push(dd.join(', '));
    if (dt.length) ps.push('nơi có đặc trưng ' + dt.join(', '));
    let r = ps.join('; ');
    if (qg.length) r = r ? r + ' ở ' + qg.join(' / ') : 'nước ' + qg.join(' / ');
    return r;
  }
  function rrTmInfoParts(t) {
    const out = {}, K = S.core, ln = (a) => `<div class="vk-mu" style="font-size:12px;line-height:1.5;margin:0 0 4px">${a}</div>`;
    if (t.nuoc) {
      try {
        const ng = String(t.nuoc).replace(/^quoc\./, ''), d = C().quocGia.get('quoc.' + ng) || C().quocGia.get(ng), ps = [];
        const kn = (m, f) => Object.entries(m || {}).filter(([, v]) => f(Number(v))).map(([k, v]) => tcWord(String(k).replace(/_/g, ' ')) + ' ×' + num(Number(v), 2)).join(', ');
        if (d) {
          const a = kn(d.gia_mua, (v) => v < 1), b = kn(d.gia_mua, (v) => v > 1), c2 = kn(d.gia_ban, (v) => v > 1), e2 = kn(d.gia_ban, (v) => v < 1);
          if (a) ps.push('mua rẻ hơn: ' + a); if (b) ps.push('mua đắt hơn: ' + b); if (c2) ps.push('bán được giá: ' + c2); if (e2) ps.push('bán bị ép giá: ' + e2);
          if (d.phi_phuong_thi) ps.push('phí phường thị +' + pct(d.phi_phuong_thi));
        }
        out.nuoc = ln('<b>' + esc(skQgTen(ng)) + '</b>: ' + (ps.length ? esc(ps.join('; ')) : 'giá chợ như thường') + '. Xuất thân và nơi khởi đầu bốc trong nước này.');
      } catch (e) { /* bỏ qua */ }
    }
    if (t.xt) {
      try {
        const o = C().origins.get('origin.' + t.xt) || C().origins.get(t.xt);
        if (o) {
          const { tot, xau } = rrEffList(o.khoi_dau), uu = tot.slice(), nh = xau.slice();
          if (o.linh_can_he && o.linh_can_he.length) uu.push('linh căn chắc có hệ ' + o.linh_can_he.map(heTen).join('/'));
          const xp = o.xuat_phat_theo;
          if (xp && typeof xp === 'object') { const q = rrXuatPhatTxt(xp); if (q) uu.push('khởi đầu ở: ' + q); } else if (xp === 'truong_lao') uu.push('khởi đầu ở sơn môn kiếp trước làm Trưởng lão');
          if (Number(o.tuoi) > 0) nh.push('bắt đầu già hơn ' + o.tuoi + ' tuổi');
          out.xt = ln('<b>' + esc(o.ten) + '</b>' + (o.mo_ta ? ': ' + esc(o.mo_ta) : '') + '<br><b>Ưu điểm:</b> ' + (uu.length ? esc(uu.join('; ')) : 'không có') + '<br><b>Nhược điểm:</b> ' + (nh.length ? esc(nh.join('; ')) : 'không có'));
        }
      } catch (e) { /* bỏ qua */ }
    }
    if (t.he) out.he = ln('Linh căn chắc chắn có hệ ' + esc(heTen(t.he)) + '; phẩm vẫn do trời (không ra vô linh căn hay biến dị).');
    try {
      if (t.lc && typeof K.spiritRootChoices === 'function') { const d = K.spiritRootChoices(rrTmMeta(), C()).find((x) => String(x.id).replace(/^linh_can\./, '') === t.lc); if (d) out.lc = ln('<b>' + esc(d.ten) + '</b>' + (d.mo_ta ? ': ' + esc(d.mo_ta) : '') + (d.gia_chon ? ' Giá ' + num(d.gia_chon, 0) + ' điểm luân hồi mỗi kiếp.' : '')); }
      if (t.tc && typeof K.constitutionChoices === 'function') { const d = K.constitutionChoices(rrTmMeta(), C()).find((x) => x.id === t.tc); if (d) out.tc = ln('<b>' + esc(d.ten) + '</b>' + (d.mo_ta ? ': ' + esc(d.mo_ta) : '') + (d.gia_chon ? ' Giá ' + num(d.gia_chon, 0) + ' điểm luân hồi mỗi kiếp.' : '')); }
    } catch (e) { /* bỏ qua */ }
    return out;
  }
  function rrTmStatusHtml(t) {
    const K = S.core, q = rrTmQuyen(), rows = Object.values(q), ps = [];
    const diem = Number((rrTmMeta() || {}).diemLuanHoi) || 0;
    for (const r of rows) {
      if (r.tier > 0) { ps.push('<span class="vk-ok">✔ ' + esc(r.ten) + ': đã khắc</span>'); continue; }
      let tail = '';
      if (r.gia !== undefined) {
        if (r.khoa) tail = ' · <span class="vk-bad">🔒 ' + esc(r.khoa) + '</span>';
        else if (diem < r.gia) tail = ' · thiếu ' + num(r.gia - diem, 0) + ' điểm';
        else tail = ' <button class="vk-btn sec" data-tmk="' + esc(r.id) + '" style="font-size:12px;padding:1px 8px;margin-left:4px">Khắc · ' + num(r.gia, 0) + ' điểm</button>';
      }
      ps.push('<span class="vk-mu">✘ ' + esc(r.ten) + ': chưa khắc' + (r.gia !== undefined ? ' · ' + num(r.gia, 0) + ' điểm' : '') + '</span>' + tail);
    }
    let h = '';
    if (ps.length) h += `<div style="font-size:12px;line-height:1.6;margin:4px 0">${ps.join('<br>')}</div>`;
    if (rows.some((r) => r.tier === 0)) h += '<button class="vk-btn sec" id="rr-tm-go" style="font-size:12px;padding:2px 8px;margin:2px 0 4px">Mở tab Luân Hồi</button>';
    try { if ((t.lc || t.tc) && typeof K.birthCost === 'function') { const c = K.birthCost(rrTmPatch(t), C()); h += `<div style="font-size:12px;margin:2px 0 4px">Phí chọn phẩm / thể chất: <b>${num(c, 0)}</b> điểm luân hồi mỗi kiếp. <span class="vk-mu">Thiếu điểm thì game về Ngẫu nhiên.</span></div>`; } } catch (e) { /* bỏ qua */ }
    return h;
  }
  function rrTmInfoPaint() {
    const t = AU.cfg.rr.tm, parts = rrTmInfoParts(t);
    for (const k of ['nuoc', 'xt', 'he', 'lc', 'tc']) { const el = body.querySelector('#rr-tm-i-' + k); if (el) el.innerHTML = parts[k] || ''; }
    const el = body.querySelector('#rr-tm-info'); if (!el) return;
    el.innerHTML = rrTmStatusHtml(t);
    const b = el.querySelector('#rr-tm-go'); if (b) b.onclick = () => timDen('lhs');
    el.querySelectorAll('[data-tmk]').forEach((k) => {
      k.onclick = () => {
        const g = G(), r = rrTmQuyen()[k.dataset.tmk]; if (!r || !g || typeof g.muaMoKhoa !== 'function') return;
        if (!confirm('Khắc "' + r.ten + '" với ' + r.gia + ' điểm luân hồi? Không hoàn lại được.')) return;
        let out; try { out = g.muaMoKhoa(r.id); } catch (e) { out = { loi: (e && e.message) || String(e) }; }
        UI.notify(out && (out.loi || out.loiLaoDo) ? (out.loi || out.loiLaoDo) : 'Đã khắc ' + r.ten);
        render();
      };
    });
  }
  const RR_TM_GT = '<div style="font-size:13px;line-height:1.5"><b>Nước Sinh Ra</b>: kiếp tới sinh ở nước này; giá mua bán và phí phường thị theo nước đó. <b>Xuất Thân</b>: nhận quà khởi đầu (ưu điểm) nhưng có thể già hơn lúc bắt đầu hay bị hạn chế nơi khởi đầu (nhược điểm). <b>Hệ Linh Căn</b>: linh căn chắc chắn có hệ này; phẩm vẫn do trời (không ra vô linh căn hay biến dị). <b>Phẩm Linh Căn / Thể Chất</b>: chọn thẳng phẩm hay thể chất từng gặp, trả thêm điểm luân hồi mỗi kiếp; thiếu điểm thì về ngẫu nhiên.<br>Dùng bất kỳ quyền nào: mất thưởng Ngẫu nhiên ×1,2.</div>';
  // Ô Hệ: chỉ tick Ngũ Hành thì 5 hệ gốc tự tick + khóa (luôn có), chỉ chọn thêm hệ ngoài.
  function rrHeBoxHtml(c, chk) {
    const khoa = rrChiNgu(c.pham), n = rrNgu();
    return RR_HE.map((h) => { const k = khoa && n.includes(h); return k ? chk('rr-he', h, heTen(h), true).replace('type="checkbox"', 'type="checkbox" disabled style="opacity:.55"') : chk('rr-he', h, heTen(h), c.he.includes(h)); }).join('')
      + (khoa ? '<div class="vkx-meo" style="flex-basis:100%;margin:2px 0">Ngũ hành luôn đủ ' + n.map(heTen).join(', ') + '; chỉ chọn thêm hệ ngoài (' + RR_HE.filter((h) => !n.includes(h)).map(heTen).join(', ') + ') nếu muốn có thêm. Hệ ngoài cũng có thể đến từ thể chất (vd Cửu U Thể → Ám): tick Ám là khớp cả khi thể chất mang hệ đó.</div>' : '');
  }
  // Trợ Lý Gọn 1.2: ô tích dạng chip (Reroll: phẩm, hệ, thể chất)
  const rrChk = (cls, val, lab, on, hint) => `<label class="vkx-chip"><input type="checkbox" class="${cls}" value="${esc(val)}" ${on ? 'checked' : ''}><span>${lab}${hint ? ` <span class="vk-mu" style="font-size:11px">${hint}</span>` : ''}</span></label>`;
  function rrHeVe() {
    const box = body.querySelector('#rr-he-box'); if (!box) return;
    const c = AU.cfg.rr, chk = rrChk;
    const khoa = rrChiNgu(c.pham), was = box.dataset.khoa === '1';
    if (khoa === was) return;
    if (!khoa && was) c.he = c.he.filter((h) => !rrNgu().includes(h));
    box.dataset.khoa = khoa ? '1' : '0';
    box.innerHTML = rrHeBoxHtml(c, chk);
    box.querySelectorAll('input').forEach((el) => { el.onchange = () => { rrReadCfg(); rrModePaint(); }; });
    rrReadCfg();
  }
  function rrReadCfg() {
    const q = (id) => body.querySelector('#' + id);
    if (!q('rr-max')) return; // tab chưa vẽ
    const c = AU.cfg.rr, picked = (cls) => [...body.querySelectorAll('.' + cls + ':checked')].map((x) => x.value);
    c.pham = picked('rr-pham').filter((x) => rrPham().some((p) => p[0] === x));
    c.he = picked('rr-he').filter((x) => RR_HE.includes(x));
    if (rrChiNgu(c.pham)) c.he = RR_HE.filter((h) => rrNgu().includes(h) || c.he.includes(h));
    c.tc = picked('rr-tc');
    const hm = q('rr-hemode').value; c.heMode = RR_HEMODE.some((x) => x[0] === hm) ? hm : 'any';
    c.join = q('rr-join').value === 'or' ? 'or' : 'and';
    c.max = Math.floor(auClamp(q('rr-max').value, 1, 200000, c.max));
    if (q('rr-smp')) c.smp = Math.floor(auClamp(q('rr-smp').value, 10, 20000, c.smp || RR_SAMPLE));   // 8.4.2-thu.7
    const tc = q('au-toc'); if (tc && AU_TOC[tc.value]) c.toc = tc.value;
    c.swap = !!q('rr-swap').checked;
    const dl = q('rr-dl'); if (dl) { c.dl = rrDlOk(dl.value); const mo = q('rr-dl-mo'), tn = q('rr-dl-ten'); if (mo) { mo.innerHTML = rrDaoLoHtml(c.dl); rrDlBind(mo); } if (tn) tn.textContent = rrDlTen(c.dl); }
    { const tn = q('rr-tm-nuoc'), tx = q('rr-tm-xt'), th = q('rr-tm-he'), tl = q('rr-tm-lc'), tt = q('rr-tm-tc'), v = (el) => (el && !el.disabled ? el.value || '' : ''); if (tn && tx && th) c.tm = { nuoc: v(tn), xt: v(tx), he: v(th), lc: v(tl), tc: v(tt) }; }
    rrTmWarn(); rrTmInfoPaint();
    const lp = q('rr-lp'); if (lp) c.lp = !!lp.checked;
    const lh = q('rr-lh'); if (lh) { c.lh = !!lh.checked; c.lhIds = picked('rr-lhi'); c.lhKeep = Math.floor(auClamp(q('rr-lhk').value, 0, 1e9, c.lhKeep)); }
    auSave();
  }
  function rrStart(sample) {
    if (AU.run && AU.run.running) { if (!auChanHoi('rr', () => rrStart(sample))) auPaint(); return; }
    const g = G();
    if (!g || !g.state) { UI.notify('Chưa thấy game.'); return; }
    rrReadCfg();
    const c = AU.cfg.rr, act = rrActive(c);
    if (!act.lc && !act.tc) { UI.notify('Hãy đặt ít nhất một điều kiện (phẩm hoặc hệ Linh Căn, hoặc Thể Chất).'); return; }
    if (!sample) {
      const md = rrMode();
      if (!md.ok) { auLog(md.txt, 'vk-bad'); UI.notify(md.txt); auPaint(); return; }
    }
    AU.run = { kind: 'rr', running: true, stop: false, sample: sample ? rrSmp(c) : 0, tries: 0, hits: 0, cnt: { p: {}, t: {} }, last: null, found: null, ok: false, msg: '', t0: performance.now(), tEnd: 0, delay: (AU_TOC[c.toc] || AU_TOC.nhanh)[1] };
    auLog((sample ? 'Bắt đầu dò tỉ lệ (' + rrSmp(c) + ' lần, không đổi kiếp)' : 'Bắt đầu Auto Reroll Tư Chất') + ' · Đạo Lộ ' + rrDlTen(c.dl) + (!sample && c.lp ? ' · mua hết Lộ Phí Qua Sông khi tìm được' : '') + ' · điều kiện: ' + rrCriteria(c), 'vk-ok');
    drawTabs(); auPaint(); rrLoop(AU.run);
  }
  async function rrLoop(st) {
    const cfg = AU.cfg.rr;
    try {
      if (!S.core) S.core = await loadCore((m) => { st.msg = m; auPaintSoon(); });
      if (typeof S.core.createRun !== 'function') throw new Error('Tool chưa nhận ra hàm tạo kiếp mới của game (game vừa cập nhật). Hãy chụp màn hình này gửi Claude để sửa Tool.');
      const g = G(), env = g.env;
      let metaRef = g.state.meta, meta0 = clone(metaRef);
      if (!st.sample && cfg.lh && cfg.lhIds.length && cfg.dl === 'oneLife') auLog('Tuyệt Mệnh vào kiếp tay trắng: bỏ qua Tự Mua Mục Mở Khóa Luân Hồi.');
      if (!st.sample && cfg.lh && cfg.lhIds.length && cfg.dl !== 'oneLife') { // Auto Luân Hồi: mua trước khi dò, vì các mục này đổi tỉ lệ ra tư chất
        const bl = rrBuyLuanHoi(g); st.lh = bl;
        if (bl.err) auLog('Auto Luân Hồi: ' + bl.err, 'vk-bad');
        else auLog('Auto Luân Hồi: đã mua ' + bl.bought.length + ' bậc' + (bl.bought.length ? ' (' + bl.bought.join(', ') + ')' : '') + ', tốn ' + num(bl.spent, 0) + ' điểm luân hồi' + (bl.skipped.length ? '; chưa mua được ' + bl.skipped.length + ': ' + bl.skipped.join('; ') : '') + '.', bl.bought.length ? 'vk-ok' : undefined);
        metaRef = g.state.meta; meta0 = clone(metaRef);
      }
      const runId0 = g.state.run ? g.state.run.seed : null;
      let slice = performance.now();
      while (!st.stop) {
        if (!st.sample) {
          if (st.tries >= cfg.max) { st.msg = 'Đã thử đủ ' + num(cfg.max, 0) + ' lần mà chưa gặp tư chất như ý. Kiếp giữ nguyên, bạn nới điều kiện hoặc tăng số lần rồi chạy lại.'; break; }
          const cur = g.state.run;
          if ((cur ? cur.seed : null) !== runId0) { st.msg = 'Game vừa đổi kiếp trong lúc Auto chạy (bạn đã vào kiếp hoặc đổi kiếp). Dừng để không ghi đè nhầm.'; break; }
        } else if (st.tries >= st.sample) {
          st.ok = true;
          st.msg = 'Dò xong ' + st.tries + ' lần: khớp ' + st.hits + (st.hits ? ' (' + pct(st.hits / st.tries, 2) + '), trung bình cần khoảng ' + num(st.tries / st.hits, 0) + ' lần thử cho một kết quả.' : ' lần, nên cần hơn ' + st.tries + ' lần thử cho một kết quả (điều kiện khá hiếm).');
          break;
        }
        // Bến Vong Xuyên đổi giữa chừng thì bản dò cũ không còn đúng với game: lấy lại bản mới.
        if (g.state.meta !== metaRef) { metaRef = g.state.meta; meta0 = clone(metaRef); auLog('Dữ liệu Luân Hồi vừa đổi, Auto lấy lại bản mới để dò cho khớp.'); }
        const r = rrRollOnce(env, meta0, rrSeed(st.tries), cfg.dl, cfg);
        st.tries++; st.last = r;
        st.cnt.p[r.pham] = (st.cnt.p[r.pham] || 0) + 1; st.cnt.t[r.tc] = (st.cnt.t[r.tc] || 0) + 1;
        if (rrMatch(r, cfg)) {
          st.hits++;
          if (!st.sample) {
            st.found = r;
            auLog('Tìm được sau ' + st.tries + ' lần thử: ' + rrDesc(r) + ' · xuất thân ' + rrXtTen(r.xt) + '.', 'vk-ok');
            if (cfg.lp && cfg.dl === 'oneLife') auLog('Tuyệt Mệnh vào kiếp tay trắng: không mua Lộ Phí Qua Sông.');
            if (cfg.lp && cfg.dl !== 'oneLife') {
              const bp = rrBuyLoPhi(g); st.lp = bp;
              if (bp.err) auLog('Lộ Phí Qua Sông: ' + bp.err, 'vk-bad');
              else auLog('Lộ Phí Qua Sông: đã mua ' + bp.bought.length + ' món' + (bp.bought.length ? ' (' + bp.bought.join(', ') + ')' : '') + ', tốn ' + num(bp.spent, 0) + ' điểm luân hồi' + (bp.skipped.length ? '; bỏ qua ' + bp.skipped.length + ' món: ' + bp.skipped.join('; ') : '') + '.', bp.bought.length ? 'vk-ok' : undefined);
            }
            if (rrTmCo() && !rrTmBo(cfg.dl) && typeof g.datThienMenh === 'function') {
              const mt = g.state.meta && g.state.meta.thienMenh;
              if (rrTmChon(cfg) || rrTmMetaCo(mt)) {
                let tr; try { tr = g.datThienMenh(rrTmPatch(cfg.tm)); } catch (e) { tr = { loi: (e && e.message) || String(e) }; }
                if (tr && tr.loi) { st.msg = 'Không đặt được Thiên Mệnh cho kiếp tới: ' + rrTmThieuTxt(cfg.tm) + tr.loi; break; }
              }
            }
            g.newRun({ seed: r.seed, difficulty: cfg.dl });
            const nr = G().state.run, nv = nr && nr.nhanVat;
            if (!nr || nr.seed !== r.seed) { st.msg = 'Đã gọi game tạo kiếp nhưng không thấy kiếp mới mang đúng hạt giống. Kiểm tra lại trong game.'; break; }
            const same = nv.theChat === r.tc && nv.linhCan.pham === r.pham && (nv.linhCan.he || []).join() === r.he.join();
            if (same) { st.ok = true; st.msg = 'Xong sau ' + st.tries + ' lần thử. Đã vào kiếp ' + nr.kiep + ' (Đạo Lộ ' + rrDlTen(nr.difficulty) + '): ' + nv.ten + ' · ' + rrDesc(r) + (st.lp && st.lp.bought.length ? ' · đã mua ' + st.lp.bought.length + ' món Lộ Phí Qua Sông' : '') + '.'; auLog('Đã vào kiếp mới đúng tư chất đã dò.', 'vk-ok'); }
            else { st.msg = 'Đã vào kiếp mới nhưng tư chất thật lệch bản dò (' + rrDesc({ pham: nv.linhCan.pham, he: nv.linhCan.he || [], tc: nv.theChat }) + '). Có thể game đã đổi cách tạo kiếp, hãy báo Claude.'; }
            break;
          }
        }
        st.steps = (st.steps || 0) + 1;
        auPaintSoon();
        if (st.delay > 0) { await auSleep(st.delay); slice = performance.now(); }
        else if (performance.now() - slice > 20) { await auYield(); slice = performance.now(); }
      }
    } catch (e) { console.error(e); st.msg = 'Lỗi: ' + ((e && e.message) || e); }
    st.running = false; st.stop = false; st.tEnd = performance.now();
    auLog('Dừng: ' + (st.msg || 'theo yêu cầu') + auChamCuoi(st.msg), st.ok ? 'vk-ok' : 'vk-bad');
    try { UI.notify('Auto Reroll dừng: ' + (st.msg || 'theo yêu cầu')); } catch (e) { /* bỏ qua */ }
    if (auPT) { clearTimeout(auPT); auPT = 0; }
    drawTabs(); auPaint();
  }
  function rrStatusHtml(st) {
    if (!st || st.kind !== 'rr') return '<div class="vk-mu" style="font-size:13px">Chưa chạy.</div>';
    const cfg = AU.cfg.rr, sec = Math.max(0.001, ((st.tEnd || performance.now()) - st.t0) / 1000);
    const tally = (o, f) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => esc(f(k)) + ' ' + v).join(' · ') || '—';
    const rows = [
      ['Trạng thái', st.running ? '<span class="vk-ok">Đang chạy…</span>' : 'Đã dừng'],
      ['Lý do dừng', st.running ? '—' : esc(st.msg || '—')],
      ['Chế độ', st.sample ? 'Dò tỉ lệ (không đổi kiếp)' : 'Reroll thật'],
      ['Đạo Lộ', esc(rrDlTen(cfg.dl))],
      ['Số lần thử', num(st.tries, 0) + ' / ' + num(st.sample || cfg.max, 0)],
      ['Số lần khớp', num(st.hits, 0) + (st.tries ? ' (' + pct(st.hits / st.tries, 2) + ')' : '')],
      ['Tốc độ thử', num(st.tries / sec, 1) + ' lần/giây'],
    ];
    if (st.last) rows.push(['Lần thử gần nhất', esc(rrDesc(st.last))]);
    if (st.found) rows.push(['Tư chất đã chọn', '<span class="vk-ok">' + esc(rrDesc(st.found)) + '</span>']);
    if (st.lp) rows.push(['Lộ Phí Qua Sông', st.lp.err ? '<span class="vk-bad">' + esc(st.lp.err) + '</span>' : 'Mua ' + st.lp.bought.length + ' món · tốn ' + num(st.lp.spent, 0) + ' điểm' + (st.lp.skipped.length ? ' · bỏ qua ' + st.lp.skipped.length : '')]);
    if (st.lh) rows.push(['Auto Luân Hồi', st.lh.err ? '<span class="vk-bad">' + esc(st.lh.err) + '</span>' : 'Mua ' + st.lh.bought.length + ' bậc · tốn ' + num(st.lh.spent, 0) + ' điểm' + (st.lh.skipped.length ? ' · chưa mua ' + st.lh.skipped.length : '')]);
    { const dm = []; if (!rrPhamAll(cfg)) for (const k of cfg.pham) dm.push(rrPhamTen(k) + ' ' + (st.cnt.p[k] || 0)); for (const id of cfg.tc) dm.push(rrTcTen(id) + ' ' + (st.cnt.t[id] || 0)); if (dm.length) rows.push(['Đã gặp loại muốn', esc(dm.join(' · ')) + ' / ' + num(st.tries, 0) + ' lần']); }
    rows.push(['Linh căn đã gặp', tally(st.cnt.p, rrPhamTen)]);
    rows.push(['Thể chất đã gặp', tally(st.cnt.t, rrTcTen)]);
    return rows.map((r) => `<div class="vk-row"><span>${r[0]}</span><b style="text-align:right">${r[1]}</b></div>`).join('');
  }
  // 8.4.2-thu.7: ước tính xác suất một lần dò khớp điều kiện. Trọng số phẩm = ti_le_nac[nấc] của từng phẩm (nấc = bậc mở khóa "mo_khoa.linh_can" trong meta, như lhRows; nấc vượt bảng lấy phần tử cuối, đúng mô tả tiLeNac);
  // trọng số thể chất = ti_le. Chỉ tính phẩm, thể chất và hệ ngoài do thể chất mang (Ngũ Hành); hệ ngoài do chính linh căn mang, hệ của phẩm khác không tính. Trả { p, ghi } (p = null nếu chưa rõ).
  function rrUocTinh(c) {
    const ghi = [], K = S.core, act = rrActive(c);
    if (!act.lc && !act.tc) return { p: null, ghi: [] };
    const tcs = rrTheChat(), tong = tcs.reduce((s, t) => s + t.tl, 0) || 1;
    let pL = 1, pT = 1, gop = false;
    if (act.lc) {
      let pPh = null;
      if (rrPhamAll(c)) pPh = 1;
      else {
        try {
          const meta = rrTmMeta(), nac = Number(((meta && meta.moKhoa) || {})['mo_khoa.linh_can']) || 0;
          const w = (k) => { const d = K.linhCanDef(C(), k), a = d && d.ti_le_nac; if (!Array.isArray(a) || !a.length) throw new Error('thiếu ti_le_nac'); return Number(a[Math.min(nac, a.length - 1)]) || 0; };
          const tot = rrPham().reduce((s, p) => s + w(p[0]), 0), sel = c.pham.reduce((s, k) => s + w(k), 0);
          if (tot > 0) pPh = sel / tot;
        } catch (e) { pPh = null; }
      }
      if (pPh === null) ghi.push('chưa rõ tỉ lệ phẩm linh căn');
      pL = pPh;
      const ex = rrHeNgoai(c.he);
      if (pPh !== null && rrChiNgu(c.pham) && ex.length) {
        const mang = tcs.filter((t) => { const h = rrHeNgoai(rrHeTheChat(t.id)); return c.heMode === 'all' ? ex.every((x) => h.includes(x)) : ex.some((x) => h.includes(x)); });
        gop = !!c.tc.length && c.join !== 'or';   // "và": thể chất phải vừa mang hệ vừa nằm trong danh sách tick
        const dung = gop ? mang.filter((t) => c.tc.includes(t.id)) : mang;
        pL = pPh * dung.reduce((s, t) => s + t.tl, 0) / tong;
        ghi.push('hệ ' + ex.map(heTen).join('/') + ' tính qua thể chất: ' + (mang.length ? mang.map((t) => t.ten + ' (' + pct(t.tl / tong, 1) + ')').join(', ') : 'không thể chất nào mang') + '; chưa tính hệ do chính linh căn mang');
      } else if (c.he.length) ghi.push('chưa tính điều kiện hệ');
    }
    if (act.tc && !gop) pT = tcs.filter((t) => c.tc.includes(t.id)).reduce((s, t) => s + t.tl, 0) / tong;
    let p;
    if (act.lc && act.tc) p = pL === null ? null : (c.join === 'or' ? 1 - (1 - pL) * (1 - pT) : pL * pT);
    else p = act.lc ? pL : pT;
    return { p, ghi };
  }
  // Gợi ý chọn thẳng bằng Thiên Mệnh: phẩm / thể chất đang tick mà game cho chọn thẳng (có gia_chon).
  function rrTmGoiY(c) {
    const out = [];
    try {
      if (!rrTmCo()) return out;
      const t = rrTmLcTc();
      if (!rrPhamAll(c) && t.lc) for (const k of c.pham) { const x = t.lc.find((y) => y[0] === k); if (x && x[2] && x[2].gia_chon) out.push(x[1]); }
      if (t.tc) for (const id of c.tc) { const x = t.tc.find((y) => y[0] === id); if (x && x[2] && x[2].gia_chon) out.push(x[1]); }
    } catch (e) { /* bỏ qua */ }
    return out;
  }
  function rrUocHtml(c) {
    let u; try { u = rrUocTinh(c); } catch (e) { return ''; }
    const gy = rrTmGoiY(c), mu = (t) => `<div class="vk-mu" style="font-size:12px;margin-top:2px">${esc(t)}</div>`, meo = (t) => `<div class="vkx-meo" style="margin-top:2px">${esc(t)}</div>`;
    let h = '';
    if (u.p && u.p > 0) {
      const n = 1 / u.p;
      h += `<div style="font-size:12.5px;margin-top:4px" title="Kỳ vọng ~${num(Math.round(n), 0)} lần dò; 95%: ~${num(Math.round(3 * n), 0)} lần">🎲 ~${pct(u.p, u.p < 0.01 ? 3 : 2)}/lần · ~${num(Math.round(n), 0)} lần</div>`;
      if (n > rrSmp(c)) h += meo('Dò Tỉ Lệ ' + num(rrSmp(c), 0) + ' lần có thể chưa gặp lần nào (cần cỡ ' + num(Math.round(n), 0) + ' lần); tăng ô Số Lần Dò Tỉ Lệ nếu muốn đo.');
      if (n > (c.max || 0)) h += `<div style="font-size:12.5px;margin-top:2px;color:var(--vang-kim)">Quá hiếm so với ${num(c.max || 0, 0)} lần đang đặt.</div>`;
    } else if (u.p === 0) h += `<div style="font-size:12.5px;margin-top:4px;color:var(--vang-kim)">Theo bảng tỉ lệ đọc được, điều kiện này gần như không thể ra.</div>`;
    else if (u.ghi.length) h += mu('Chưa ước tính được tỉ lệ khớp.');
    for (const g of u.ghi) h += meo('Ghi chú: ' + g + '.');
    if (gy.length) h += `<div style="font-size:12.5px;margin-top:2px" title="Có thể chọn thẳng bằng Thiên Mệnh">💡 Thiên Mệnh: ${esc(gy.join('; '))}</div>`;
    return h;
  }
  const RR_MODE_NGAN = { none: 'Chưa thấy game', new: 'Sẵn sàng · tạo kiếp mới', dead: 'Kiếp đã kết thúc', old: 'Kiếp đã trôi năm', fresh: 'Cần bật Thay kiếp vừa vào', swap: 'Sẵn sàng · thay kiếp này' };   // Trợ Lý Gọn 1.2: dòng ngắn, câu đầy đủ ở ⓘ
  function rrModePaint() {
    const el = body.querySelector('#rr-mode'); if (!el) return;
    const md = rrMode();
    el.innerHTML = `<div style="border-left:3px solid ${md.ok ? 'var(--ngoc-luc)' : 'var(--vang-kim)'};padding:4px 8px;font-size:13px"><b>${md.ok ? '✓' : '⚠'} ${esc(RR_MODE_NGAN[md.kind] || (md.ok ? 'Sẵn sàng' : 'Chưa chạy được'))}</b>${tip(md.txt)}</div><div class="vk-mu" style="font-size:12px;margin-top:4px">🎯 ${esc(rrCriteria(AU.cfg.rr))}</div>${rrUocHtml(AU.cfg.rr)}`;
    { const sb = body.querySelector('#au-smp'); if (sb && sb.dataset.t0 === undefined) sb.textContent = 'Dò tỉ lệ ×' + num(rrSmp(AU.cfg.rr), 0); }
    const li = body.querySelector('#rr-lh-info'); if (li) { li.textContent = rrLhInfoText(); li.title = rrLhInfoText(true); }
    const lp = body.querySelector('#rr-lp-info');
    if (lp) { const i = rrLoPhiInfo(); lp.textContent = i ? '◈ ' + num(i.diem, 0) + ' · còn ' + i.con + ' món · cần ' + num(i.tong, 0) + (i.tong > i.diem && i.con ? ' · ⚠ thiếu điểm' : '') : 'Chưa đọc được Lộ Phí Qua Sông.'; lp.title = i ? 'Hiện có ' + num(i.diem, 0) + ' điểm luân hồi; còn ' + i.con + ' món chưa mua, mua hết cần ' + num(i.tong, 0) + ' điểm' + (i.da ? ' (đã mua sẵn ' + i.da + ' món)' : '') + (i.tong > i.diem && i.con ? '; không đủ điểm cho mọi món thì mua từ món rẻ trở lên tới khi hết điểm.' : '.') : ''; }
  }
  function rrPaint() {
    const a = body.querySelector('#au-st'), b = body.querySelector('#au-lg');
    if (a) a.innerHTML = rrStatusHtml(AU.run);
    if (b) b.innerHTML = auLogHtml();
    rrModePaint();
    auGoPaint('rr');
  }
  function tabAutoReroll() {
    const c = AU.cfg.rr, tcs = rrTheChat();
    const ids = new Set(tcs.map((t) => t.id)); c.tc = c.tc.filter((x) => ids.has(x));
    const sum = tcs.reduce((s, t) => s + t.tl, 0) || 1, tmo = rrTmCo() ? rrTmOpts() : { nuoc: [], xt: [] }, tlt = rrTmCo() ? rrTmLcTc() : { lc: null, tc: null }, tq = rrTmCo() ? rrTmQuyen() : {};
    // Trợ Lý Gọn 1.2: nhãn ngắn, giải thích vào ⓘ, rủi ro mất điểm / mất kiếp hiện ⚠ đỏ ngay trên màn. Giữ nguyên id / class ô.
    const sel = (id, lab, opts, v, dis, t) => fldRow(lab + (dis ? ' <span class="vk-mu" title="Chưa khắc quyền này ở Bến Vong Xuyên">🔒</span>' : ''), `<select class="vk-sel" id="${id}"${dis ? ' disabled' : ''}>${opts.map(([k, tt]) => `<option value="${esc(k)}" ${!dis && String(v) === String(k) ? 'selected' : ''}>${esc(tt)}</option>`).join('')}</select>`, t);
    const chk = rrChk;
    const gioiThieu = 'Tư chất gồm Linh Căn và Thể Chất, game gieo cùng lúc với kiếp mới. Tool dò thử nhiều hạt giống bằng chính hàm tạo kiếp của game trên BẢN SAO dữ liệu (không đụng bản lưu, không tốn Linh Thạch hay điểm luân hồi), gặp tư chất đúng điều kiện mới tạo kiếp thật bằng hạt giống đó, nên kết quả giống y hệt bản dò. Chưa gặp thì kiếp của bạn giữ nguyên.';
    const daoLoTip = 'Đạo Lộ chọn lúc vào kiếp, không đổi giữa chừng: Thuận Thiên (' + RR_DAOLO_HINT.easy + '), Trung Đạo (' + RR_DAOLO_HINT.normal + '), Nghịch Thiên (' + RR_DAOLO_HINT.hardcore + '), Tuyệt Mệnh (' + RR_DAOLO_HINT.oneLife + '). Dò và tạo kiếp thật đều theo Đạo Lộ này.';
    const mat = '<span class="vk-bad" style="font-size:11.5px;white-space:nowrap">⚠ Không hoàn điểm</span>';
    body.innerHTML = `
    <div class="vk-card"><h3>Reroll tư chất${tip(gioiThieu)}</h3>
      <div id="rr-mode" style="margin:6px 0"></div>
      <div class="vkx-nhan">Linh căn</div>
      ${chipRow('Phẩm', 'Bỏ trống hoặc tích hết = mọi phẩm.', rrPham().map(([k, t]) => chk('rr-pham', k, t, c.pham.includes(k))).join(''))}
      <div class="vkx-chips"><span class="vkx-lab">Hệ${tip('Bỏ trống = không xét hệ.')}</span></div>
      <div id="rr-he-box" class="vkx-chips">${rrHeBoxHtml(c, chk)}</div>
      ${sel('rr-hemode', 'Cách xét hệ', RR_HEMODE, c.heMode)}
      <div class="vkx-nhan">Thể chất${tip('Bỏ trống = chấp nhận mọi thể chất. Số % là tỉ lệ gốc; game còn đổi theo xuất thân và bến Vong Xuyên.')}</div>
      <div class="vkx-chips">${tcs.map((t) => chk('rr-tc', t.id, esc(t.ten), c.tc.includes(t.id), '~' + pct(t.tl / sum, 1))).join('') || '<span class="vk-mu">Không đọc được danh sách thể chất.</span>'}</div>
      ${thuGon('Mô tả thể chất', tcs.length, tcs.map((t) => `<div style="font-size:13px;line-height:1.5;margin:6px 0"><b>${esc(t.ten)}</b>: <span style="opacity:.85">${esc(t.mo)}</span></div>`).join(''))}
      ${sel('rr-join', 'Nối điều kiện', [['and', 'Cả hai'], ['or', 'Một trong hai']], c.join, false, 'Cả hai = Linh Căn và Thể Chất đều khớp; Một trong hai = khớp một bên là đủ.')}
      <div class="vkx-nhan">Chạy</div>
      ${fldRow('Thử tối đa', numCtl('rr-max', c.max, 'lần'), 'Số lần thử tối đa (1 – 200.000).')}
      ${fldRow('Dò tỉ lệ', numCtl('rr-smp', rrSmp(c), 'lần'), 'Số lần cho nút Dò tỉ lệ (10 – 20.000).')}
      ${auTocSel(c.toc)}
      ${sel('rr-dl', 'Đạo lộ', RR_DAOLO, c.dl, false, daoLoTip)}
      ${rrTmCo() ? `<div id="rr-tm-box" style="margin:6px 0"><div class="vkx-nhan">Thiên mệnh${tip('Bật quyền nào thì kiếp tới theo ý ngươi, mất thưởng Ngẫu nhiên ×1,2. Phải khắc quyền ở Bến Vong Xuyên (tab Luân Hồi của game) trước; ô chưa khắc bị khóa 🔒.')}</div>
      ${sel('rr-tm-nuoc', 'Nước sinh ra', [['', 'Trời định']].concat(tmo.nuoc), c.tm.nuoc, !rrTmKhac(tq, 'nuoc'))}<div id="rr-tm-i-nuoc"></div>${sel('rr-tm-xt', 'Xuất thân', [['', 'Trời định']].concat(tmo.xt), c.tm.xt, !rrTmKhac(tq, 'xt'))}<div id="rr-tm-i-xt"></div>${sel('rr-tm-he', 'Hệ linh căn', [['', 'Trời định']].concat(RR_HE.map((h) => [h, heTen(h)])), c.tm.he, !rrTmKhac(tq, 'he'))}<div id="rr-tm-i-he"></div>
      ${tlt.lc ? sel('rr-tm-lc', 'Phẩm linh căn', [['', 'Trời định']].concat(tlt.lc), c.tm.lc, !rrTmKhac(tq, 'lc')) + '<div id="rr-tm-i-lc"></div>' + (tlt.lc.length ? '' : '<div class="vk-mu" style="font-size:12px;margin:0 0 4px">Chưa gặp phẩm nào.</div>') : ''}${tlt.tc ? sel('rr-tm-tc', 'Thể chất', [['', 'Trời định']].concat(tlt.tc), c.tm.tc, !rrTmKhac(tq, 'tc')) + '<div id="rr-tm-i-tc"></div>' : ''}
      <div id="rr-tm-info"></div>
      <details id="rr-tm-d" class="vkx-thu"${RR_TM_MO ? ' open' : ''}><summary>Giải thích thiên mệnh<span class="vkx-tt"></span></summary><div style="margin:4px 0 0 4px">${RR_TM_GT}</div></details></div><div id="rr-tm-warn" class="vk-bad" style="font-size:12px;margin:0 0 4px;display:none"></div>` : ''}
      <details class="vkx-thu" id="rr-dl-d"${c.dl === 'oneLife' ? ' open' : ''}><summary>Đạo lộ đang chọn<span class="vkx-tt"><b id="rr-dl-ten">${esc(rrDlTen(c.dl))}</b></span></summary><div id="rr-dl-mo" style="margin:4px 0 0 4px">${rrDaoLoHtml(c.dl)}</div></details>
      <label class="vkx-sw"><input type="checkbox" id="rr-lp" ${c.lp ? 'checked' : ''}><span>Mua lộ phí ${mat}</span>${tip('Mua hết Lộ Phí Qua Sông: chỉ mua khi đã tìm được tư chất, ngay trước lúc vào kiếp mới. Món chỉ dùng một kiếp, mua rồi không hoàn điểm. Dò tỉ lệ không mua.')}</label>
      <div class="vk-mu" id="rr-lp-info" style="font-size:12px;margin:0 0 4px 22px"></div>
      <label class="vkx-sw"><input type="checkbox" id="rr-lh" ${c.lh ? 'checked' : ''}><span>Tự mua luân hồi ${mat}</span>${tip('Tự mua mục mở khóa Luân Hồi đã tích bên dưới, từng bậc theo thứ tự trong danh sách, TRƯỚC khi dò tư chất (vì Linh Căn, Thiên Tư… đổi tỉ lệ ra tư chất). Điểm đã mua không hoàn lại. Chỉ chạy ở Reroll thật, không chạy ở Dò tỉ lệ.')}</label>
      ${thuGon('Chọn mục muốn mua', '', rrLhPickHtml())}
      ${fldRow('Giữ lại', numCtl('rr-lhk', c.lhKeep, 'điểm'), 'Giữ lại tối thiểu bao nhiêu điểm luân hồi khi tự mua.')}
      <div class="vk-mu" id="rr-lh-info" style="font-size:12px;margin:0 0 4px 22px"></div>
      <label class="vkx-sw"><input type="checkbox" id="rr-swap" ${c.swap ? 'checked' : ''}><span>Thay kiếp vừa vào <span class="vk-bad" style="font-size:11.5px;white-space:nowrap">⚠ Xóa kiếp này</span></span>${tip('Chỉ khi kiếp chưa trôi năm nào: kiếp hiện tại bị xóa và thay bằng kiếp mới.')}</label>
      <div class="vkx-act"><button class="vk-btn au-go" id="au-run">▶ Chạy reroll</button><button class="vk-btn sec au-go" id="au-smp" title="Nên bấm Dò tỉ lệ trước để biết điều kiện hiếm cỡ nào. Dò tỉ lệ không đổi kiếp, chạy lúc nào cũng được.">Dò tỉ lệ ×${rrSmp(c)}</button><button class="vk-btn sec" id="au-stop">■ Dừng</button></div></div>
    <div class="vk-card"><h3>Tiến trình</h3><div id="au-st"></div>
    ${thuGon('📜 Nhật ký', '', '<div id="au-lg"></div>')}</div>`;
    body.querySelectorAll('input,select').forEach((el) => { el.onchange = () => { rrReadCfg(); rrHeVe(); rrModePaint(); }; });
    { const hb = body.querySelector('#rr-he-box'); if (hb) hb.dataset.khoa = rrChiNgu(c.pham) ? '1' : '0'; }
    rrTmWarn(); rrTmInfoPaint(); rrDlBind(body.querySelector('#rr-dl-mo'));
    { const td = body.querySelector('#rr-tm-d'); if (td) td.addEventListener('toggle', () => { RR_TM_MO = td.open; }); }
    body.querySelector('#au-run').onclick = () => rrStart(false);
    body.querySelector('#au-smp').onclick = () => rrStart(true);
    body.querySelector('#au-stop').onclick = () => auStop('Bạn bấm Dừng');
    auPaint();
  }

  function tabAutoSan() {
    const c = AU.cfg.san;
    // Trợ Lý Gọn 1.2: phần cơ bản + 3 mục thu gọn (tóm tắt giá trị trên tiêu đề) + hàng nút + trạng thái số + nhật ký thu gọn. Giữ nguyên id ô để auReadCfg đọc như cũ.
    const gioiThieu = 'Tự đi qua các nơi hoang dã quanh đây, Săn Yêu ở từng nơi tới khi cạn lượt (tối đa ' + AU_T4 + ' lần mỗi nơi, hồi 1 lần mỗi ' + AU_ZAN + ' năm) rồi sang nơi kế.\n'
      + 'Tốc Chiến chỉ dùng được khi game dự đoán thắng; trận Đỏ, Tím, Tinh Anh, Boss thì Auto giao chiến rồi để AI của game tự đánh từng lượt (nếu màu và loại quái đó đã tích).\n'
      + 'Việc lạ cần bạn chọn thì dừng ngay. Dừng khi Thương Thế tới mức bạn chọn. Mỗi trận và mỗi chặng đường đều tốn năm tuổi thọ.';
    const tomChien = () => { const x = AU.cfg.san; return (x.dkt !== false ? 'Dự kiến ✓ · thắng ≥' + (x.dktThang ?? 90) + '%' : 'Dự kiến ✗') + ' · ' + x.tran + ' trận'; };
    const tomThuong = () => { const x = AU.cfg.san; return 'Đan ' + (x.danThuong !== false ? '✓' : '✗') + ' · Dưỡng ' + (x.duong ? '✓' : '✗'); };
    const tomChay = () => { const x = AU.cfg.san, p = auPhiCfg(); return 'KH <' + x.rut + '% · SK ' + (x.sks === true ? 'tự chọn' : x.sk !== false ? 'tự xử' : 'dừng') + ' · phí ' + (p.tu ? '≤' + soGon(p.tran) : '✗'); };
    body.innerHTML = `
    <div class="vk-card" id="asy-tua"><h3>Trận của game${tip('Khi nút Auto trong trận của game (hoặc Auto Săn của Tool) đang chạy, tự tua hiệu ứng để ra đòn liên tục. Nhanh hơn nhiều so với tốc độ ×5; kết quả trận và nhật ký trận không đổi.')}</h3>
      ${swRow('vkx-tua', '⏩ Tua hiệu ứng khi Auto', TUA, 'Tắt thì trận chạy hiệu ứng như thường.')}
    </div>
    <div class="vk-card" id="asy-main"><h3>Săn yêu${tip(gioiThieu)}</h3>
      ${auMauHtml(c.mau)}
      ${auGiaiSel(c)}
      ${auMucHtml(c.muc)}
      ${auCachSel(c.cach)}
      ${auNlHtml(c)}
      ${auTTSel(c.thuong)}
      ${fldRow('Dừng khi thọ', numCtl('au-tho', c.tho, 'năm'), 'Thọ nguyên còn dưới số năm này thì dừng.')}
      ${thuGon('⚔ Chiến đấu', '<span id="asy-t1">' + esc(tomChien()) + '</span>', `
        ${swRow('au-dkt', 'Dự kiến thật', c.dkt !== false, 'Trận phải tự đánh thì mô phỏng ' + AU_DKT_N + ' trận bằng Auto của bạn, có dùng đan / phù, rồi mới đánh; không đạt thì bỏ chạy. Mặc định bật.')}
        ${fldRow('Thắng tối thiểu', numCtl('au-dkt-thang', c.dktThang ?? 90, '%'), 'Dự kiến thật: tỉ lệ thắng thấp hơn số này thì không đánh.')}
        ${fldRow('Thương nặng tối đa', numCtl('au-dkt-nang', c.dktNang ?? 10, '%'), 'Dự kiến thật: tỉ lệ số trận mô phỏng kết thúc ở Thương nặng hoặc Trọng thương cao hơn số này thì không đánh.')}
        ${fldRow('Chạy giữa trận', numCtl('au-dkt-som', c.dktSom ?? 30, '%'), 'Mỗi hiệp mô phỏng lại ' + AU_DKT_SOM_N + ' trận từ thế đang đánh; dự kiến thắng tụt dưới số này thì chạy thay vì uống đan kéo dài. 0 = tắt.')}
        ${swRow('au-doan', 'Dự đoán trước', c.doanTruoc !== false, 'Mô phỏng nhanh trước khi Truy Tìm hay chọn con để săn: con dự đoán thua chắc thì không chọn. Không tính đan / phù nên chỉ loại con thua chắc. Mặc định bật.')}
        ${swRow('au-ne-debuff', 'Né quái debuff', c.neDebuff !== false, 'Né yêu thú làm dính debuff khi bị hạ (đọc bảng rơi của game, ví dụ các loài Hạc trừ Khí Vận); bỏ chạy trước khi Tốc Chiến. Mặc định bật.')}
        ${swRow('au-kt', 'Kiểm tra sức', !!c.kt, 'Trước khi chạy: cần thắng chắc từ ' + Math.round(AU_KT * 100) + '% yêu thú mẫu cùng cảnh giới.')}
        ${auMucLaSel(c.mucLa)}
        ${fldRow('Dừng sau', numCtl('au-tran', c.tran, 'trận'))}
        ${fldRow('Mỗi chặng', numCtl('au-maxy', c.maxY, 'năm'), 'Mỗi chặng đường đi tối đa bao nhiêu năm.')}
        ${auTocSel(c.toc)}`)}
      ${thuGon('♥ Thương thế', '<span id="asy-t2">' + esc(tomThuong()) + '</span>', `
        ${swRow('au-dan-thuong', 'Uống đan chữa', c.danThuong !== false, 'Từ Thương nặng thì uống đan chữa thương (thương nhẹ để tự lành); dùng đan rẻ trước, bỏ đan quá yếu với cảnh giới; hết đan mới tới bước dưới. Mặc định bật.')}
        ${swRow('au-duong', 'Hết đan: bế quan', !!c.duong, 'Không còn đan mà Thương Thế tới mức dừng thì bế quan dưỡng thương tại chỗ, đủ năm lành rồi săn tiếp thay vì dừng. Tốn Thọ Nguyên, vẫn chừa số năm "Dừng khi thọ". Mặc định tắt.')}
        ${fldRow('Dưỡng tối đa', numCtl('au-duong-max', c.duongMax ?? 30, 'năm'), 'Mỗi lần bế quan dưỡng thương tối đa bao nhiêu năm.')}`)}
      ${thuGon('↩ Bỏ chạy · Sự kiện · Lệ phí', '<span id="asy-t3">' + esc(tomChay()) + '</span>', `
        ${fldRow('Chạy khi KH dưới', numCtl('au-rut', c.rut, '%'), 'Khí huyết dưới số % này thì bỏ chạy (chỉ khi dự đoán không thắng). 0 = tắt.')}
        ${fldRow('Dự kiến không đạt', `<select class="vk-sel" id="au-dkt-khong"><option value="dung" ${c.dktKhong !== 'chay' ? 'selected' : ''}>Dừng chờ</option><option value="chay" ${c.dktKhong === 'chay' ? 'selected' : ''}>Bỏ chạy</option></select>`, 'Dự kiến thật không đạt thì: Dừng chờ bạn (mặc định, không tự ném đồ) hoặc Bỏ chạy (Huyết Độn hoặc ném đồ).')}
        ${swRow('au-giunl', 'Giữ nguyên liệu', c.giuNL !== false, 'Khi ném đồ bỏ chạy: không ném dược liệu, khoáng, phù liệu, yêu tài, đặc sản; món trong danh sách Nguyên liệu cần săn luôn được giữ. Mặc định bật.')}
        ${swRow('au-duoi', 'Đuổi địch chạy', c.duoi === true, 'Mặc định tắt = buông tha. Địch tháo chạy mà buông tha hay đuổi hụt đều tính đã hạ; đuổi kịp thì nhặt đủ chiến lợi phẩm, tốn thêm chút thời gian. Game cảnh báo hậu quả thì Auto vẫn buông tha.')}
        ${swRow('au-sk', 'Tự xử việc lạ', c.sk !== false, 'Gặp biến cố giữa đường thì chọn lối nhẹ nhất theo dữ liệu game, dừng nếu mọi lối đều nguy hiểm. Mặc định bật.')}
        ${swRow('au-sks', 'Tự chọn sự kiện', c.sks === true, 'Bật: gặp sự kiện giữa đường, Tool tự chọn lối có lợi nhất (theo cài đặt tab Sự kiện). Tắt: đi lối rời đi / an toàn nhất theo "Tự xử việc lạ"; không có lối an toàn thì dừng Auto và báo bạn. Mặc định tắt.')}
        <div class="vkx-dong" style="justify-content:flex-end;font-size:12px"><a href="#" data-aus-go title="Cài đặt Auto Sự Kiện">📜 Cài đặt SK ↗</a></div>
        ${auPhiHtml()}`)}
      ${auNutChay()}
      <div id="au-st" style="margin-top:8px"></div>
      ${thuGon('📜 Nhật ký', '', '<div id="au-lg"></div>')}
      ${thuGon('🔎 Sức & nơi săn', '', '<button class="vk-btn sec" id="au-chk" style="margin:4px 0">Xem</button><div id="au-info"></div>')}
    </div>`;
    auBind('san');
    { const t = body.querySelector('#vkx-tua'); if (t) t.addEventListener('change', (e) => { e.stopPropagation(); tuaBat(t.checked); }); }
    { // tóm tắt trên tiêu đề mục thu gọn đổi theo ô vừa sửa; khung Nguyên liệu chỉ hiện khi Cách săn = Nguyên liệu
      const main = body.querySelector('#asy-main');
      if (main) main.addEventListener('change', () => {
        const a = main.querySelector('#asy-t1'), b = main.querySelector('#asy-t2'), d = main.querySelector('#asy-t3'), nl = main.querySelector('#au-nl-box'), cs = main.querySelector('#au-cach');
        try { if (a) a.textContent = tomChien(); if (b) b.textContent = tomThuong(); if (d) d.textContent = tomChay(); } catch (e) { /* bỏ qua */ }
        if (nl && cs) nl.style.display = cs.value === 'nl' ? '' : 'none';
      });
    }
    { // 7.13.0-thu.4: nút nhanh cho khoảng giai
      const setG = (a, b) => { const t = body.querySelector('#au-giai-tu'), d = body.querySelector('#au-giai-den'); if (t) t.value = String(a); if (d) d.value = String(b); auReadCfg('san'); };
      const ba = body.querySelector('#au-giai-all'); if (ba) ba.onclick = () => setG(0, 5);
      const bn = body.querySelector('#au-giai-near'); if (bn) bn.onclick = () => { let cg = 0; try { cg = Math.floor(Number(G().state.run.nhanVat.canhGioi)) || 0; } catch (e) { cg = 0; } cg = Math.max(0, Math.min(5, cg)); setG(Math.max(0, cg - 1), cg); };
    }
    body.querySelector('#au-chk').onclick = () => {
      auReadCfg('san');
      const box = body.querySelector('#au-info');
      try {
        const k = S.core, c2 = ctx(), cfg = AU.cfg.san, pw = auHuntPower(cfg);
        const spots = auHuntSpots(c2, cfg, null).slice(0, 10);
        box.innerHTML = (pw ? `<table class="vk-t"><tr><th>Giai</th><th>Thắng Chắc</th><th>Có Thể Thắng</th><th>Dễ Thua</th><th>Mẫu</th></tr>${pw.rows.map((r) => `<tr><td>${esc(AU_GIAI_TEN[r.giai])}<br><span class="vk-mu" style="font-size:11px">${esc(r.realm)}</span></td><td><b>${r.win}</b>${r.n && r.win < Math.ceil(r.n * AU_KT) ? ' <span style="color:var(--chu-do)">(dưới ' + Math.round(AU_KT * 100) + '%)</span>' : ''}</td><td>${r.maybe}</td><td>${r.lose}</td><td>${r.n || 'không có'}</td></tr>`).join('')}</table>` : '<div class="vk-mu" style="font-size:13px;margin:8px 0">Chưa đo được sức (thiếu dữ liệu yêu thú hoặc hàm mô phỏng).</div>') +
          (spots.length ? `<table class="vk-t"><tr><th>Nơi</th><th>Giai</th><th>Đường</th><th>Lượt Săn</th><th>Lượt/Năm</th></tr>${spots.map((x) => `<tr><td>${esc(placeName(c2, x.slot))}<br>${dangerTag(x.d)}</td><td>${x.giai === null || x.giai === undefined ? '?' : AU_GIAI_TEN[x.giai]}</td><td>${yrs(x.y)}</td><td>${Math.floor(x.left)}</td><td>${(Math.round(x.diem * 100) / 100)}</td></tr>`).join('')}</table>` : '<div class="vk-mu" style="font-size:13px">Không có nơi hoang dã nào thuộc màu đã chọn (' + esc(auMauLabel(cfg.mau)) + ') trong bán kính đã đặt.</div>') +
          (() => { const sk = auSkipColor(c2, cfg, null); return sk ? `<div class="vk-mu" style="font-size:12px;margin-top:6px">Bỏ qua ${sk} nơi hoang dã ngoài màu đã chọn (Auto không tới).</div>` : ''; })();
      } catch (e) { box.innerHTML = errBox(e); }
    };
  }
  // ── Tua hiệu ứng trận (Trợ Lý Gọn 1.3): khi nút Auto trong trận của game (hoặc Auto của Tool) đang chạy, bấm ngay lớp tua
  // ".fx-chan" mà game hiện trong lúc chạy hiệu ứng (người chơi bấm vào trận cũng tua được như vậy). Game chờ hiệu ứng xong mới ra
  // đòn tiếp, nên tua thì Auto đánh nhanh hơn nhiều; kết quả trận và nhật ký trận không đổi. Lưu ở localStorage 'vkx_tua_tran'.
  var TUA_KEY = 'vkx_tua_tran';
  var TUA = false;
  try { TUA = localStorage.getItem(TUA_KEY) === '1'; } catch (e) { TUA = false; }
  var tuaHen = 0, tuaDangNghe = false;
  function tuaGameAuto() {
    if (document.querySelector('.hud-tran .combat-automation-nut button[aria-label="Dừng tự chiến đấu"]')) return true;
    try { const o = JSON.parse(localStorage.getItem('tu-tien:combat-automation') || 'null'); return !!(o && o.enabled); } catch (e) { return false; }
  }
  function tuaToolAuto() { try { return !!(AU.run && AU.run.running); } catch (e) { return false; } }
  function tuaKiem() {
    tuaHen = 0;
    if (!TUA) return;
    const chan = document.querySelector('.hud-tran .fx-chan');
    if (!chan || !(tuaGameAuto() || tuaToolAuto())) return;
    try { chan.click(); } catch (e) { /* bỏ qua */ }
  }
  const tuaObs = new MutationObserver(() => { if (TUA && !tuaHen) tuaHen = requestAnimationFrame(tuaKiem); });
  function tuaBat(on, khoiDong) {
    TUA = !!on;
    if (!khoiDong) { try { localStorage.setItem(TUA_KEY, TUA ? '1' : '0'); } catch (e) { /* bỏ qua */ } }
    if (TUA && !tuaDangNghe && document.body) { tuaObs.observe(document.body, { childList: true, subtree: true }); tuaDangNghe = true; tuaKiem(); }
    else if (!TUA && tuaDangNghe) { tuaObs.disconnect(); tuaDangNghe = false; if (tuaHen) { cancelAnimationFrame(tuaHen); tuaHen = 0; } }
  }
  if (document.body) tuaBat(TUA, true); else document.addEventListener('DOMContentLoaded', () => tuaBat(TUA, true), { once: true });
  const lpCore = (mod, name) => { try { return TT.core[mod][name]; } catch (e) { return undefined; } };
  const lpKey = (id) => { const f = lpCore('world/school', 'schoolKey'); return typeof f === 'function' ? f(id) : String(id).replace(/^school\./, ''); };
  // ═══════════════ ĐỀ XUẤT (Trợ Lý Gọn) ═══════════════
  // Dựa trên bộ chấm sẵn có: advRank (linh căn + thể chất + đồ đang có + tông môn) và hbSelect (đồ hợp hướng ở một cảnh giới).
  const DX = { R: null, mo: {}, lazy: [], dau: new Set() };
  const DX_LOAI = [['tam', 'Tâm pháp'], ['dau', 'Đấu pháp'], ['pk', 'Pháp khí'], ['bv', 'Bảo vật']];
  const DX_N = 6;   // Trợ Lý Gọn 1.4: số món mỗi nhóm
  // Trợ Lý Gọn 1.4: hướng có ngự linh nằm riêng ở tab Ngự; tab Phái chỉ còn hướng theo linh căn / thể chất.
  const DX_NGU_K = ['ngu_thu', 'khoi_loi', 'doc', 'thi', 'quy'];
  // Đủ 6 loại ngự linh của game (FAMILIAR_KINDS): [loại, tên, icon, hướng dùng để chấm điểm, nhãn "mầm" (trứng / đồ phổ / thân...)]
  const DX_NGU6 = [
    ['linh_thu', 'Linh thú', '🐾', 'ngu_thu', 'Trứng'], ['thu', 'Ngự thú', '🐺', 'ngu_thu', 'Trứng'], ['trung', 'Cổ trùng', '🐛', 'doc', 'Ấu trùng'],
    ['khoi_loi', 'Khôi lỗi', '🤖', 'khoi_loi', 'Đồ phổ'], ['thi', 'Thi khôi', '🧟', 'thi', 'Thi thân'], ['hon', 'Quỷ hồn', '👻', 'quy', 'Hồn phiên'],
  ];
  const dxPham = (p) => (p === 8 ? 'Nghịch' : (PHAM_TEN[(p || 1) - 1] || '?'));
  const dxTag = (txt, cls) => `<span class="dx-tag ${cls || ''}">${esc(txt)}</span>`;
  // Trợ Lý Gọn 1.2: ô điểm tô theo mức (≥ 80 xanh ngọc, 50–79 vàng kim, < 50 cam đỏ); t = title (công thức)
  const dxDiem = (n, t) => `<span class="dx-diem ${n >= 80 ? 'cao' : n >= 50 ? 'vua' : 'thap'}" style="--d:${Math.max(0, Math.min(100, n))}%"${t ? ` title="${esc(t)}"` : ''}>${n}</span>`;
  // ── Trợ Lý Gọn 1.4: Đánh dấu tìm (game 0.3.6c): tuTien.game.toggleWanted(id), danh sách ở run.wantedItems, tối đa 30 món / kiếp.
  const DAU_MAX = 30;
  const dauDs = () => { try { const w = G().state.run.wantedItems; return Array.isArray(w) ? w : []; } catch (e) { return []; } };
  const dauCo = () => { try { return typeof G().toggleWanted === 'function'; } catch (e) { return false; } };
  const dauDem = () => (dauCo() ? `<span class="dx-tag dx-dau-dem" data-dau-dem title="Món đang tìm: gặp ở tiệm, đấu giá, chiến lợi phẩm thì game nổi viền vàng">🔍 ${dauDs().length}/${DAU_MAX}</span>` : '');
  function dauVe() {
    const s = new Set(dauDs()); DX.dau = s;
    body.querySelectorAll('[data-dau]').forEach((b) => { const on = s.has(b.dataset.dau); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.title = on ? 'Đang tìm · bấm để bỏ dấu' : 'Đánh dấu tìm'; });
    body.querySelectorAll('[data-dau-dem]').forEach((e) => { e.textContent = '🔍 ' + s.size + '/' + DAU_MAX; });
  }
  function dauBam(id) {
    if (!dauCo()) { UI.notify('Bản game này chưa có Đánh dấu tìm.'); return; }
    const ds = dauDs(), co = ds.includes(id);
    if (!co && ds.length >= DAU_MAX) { UI.notify('Đã đánh dấu đủ ' + DAU_MAX + ' món, bỏ bớt rồi đánh tiếp.'); return; }
    try { G().toggleWanted(id); } catch (e) { UI.notify('Không đánh dấu được: ' + ((e && e.message) || e)); return; }
    dauVe();
    try { const it = C().items.get(id); UI.notify((co ? 'Bỏ dấu: ' : '🔍 Đang tìm: ') + tcWord((it && it.ten) || id), 1600); } catch (e) { /* bỏ qua */ }
  }
  // Một món: dòng có ảnh (kit.itemIcon của game); bấm để mở / đóng thẻ vật phẩm của game (kit.itemCard: mô tả, chỉ số, chiêu).
  // 1.4: nút 🔍 đánh dấu tìm (ẩn khi đã có trong túi).
  function dxMon(it, nv, them) {
    const co = (nv.tuiDo[it.id] || 0) > 0, p = it.pham_cap || 1, on = DX.dau.has(it.id);
    const gia = co ? '<span class="vk-ok">✓</span>' : shopable(it) ? `<span class="dx-gia">${esc(String(Math.round(it.gia)))}</span>` : '<span class="dx-gia">—</span>';
    const dau = co || !dauCo() ? '' : `<button type="button" class="dx-dau${on ? ' on' : ''}" data-dau="${esc(it.id)}" aria-pressed="${on}" title="${on ? 'Đang tìm · bấm để bỏ dấu' : 'Đánh dấu tìm'}">🔍</button>`;
    // Trợ Lý Gọn 1.2: bỏ chip chữ phẩm; phẩm thể hiện bằng màu tên + viền ô ảnh (title giữ tên phẩm)
    return `<details class="dx-mon-k"><summary class="dx-mon${co ? ' co' : ''}" title="Phẩm ${esc(dxPham(p))}${co ? ' · đã có' : shopable(it) ? ' · giá tiệm' : ''}"><span class="dx-ic" data-dx-ic="${esc(it.id)}" style="border-color:var(--pham-${p})"></span>`
      + `<span class="bnv-pham pham-${p} dx-ten">${esc(tcWord(it.ten))}</span>${them || ''}${gia}${dau}</summary><div class="dx-the" data-dx-the="${esc(it.id)}"></div></details>`;
  }
  const dxNhom = (ten, ds, nv, them, title) => (ds.length ? `<div class="dx-nhom"><b${title ? ` title="${esc(title)}"` : ''}>${esc(ten)}</b>${ds.map((x) => dxMon(x.it || x, nv, them ? them(x) : '')).join('')}</div>` : '');
  // Thành phần kit của game gắn vào trang: dọn khi vẽ lại thẻ để không rò.
  const DX_KIT = [];
  function dxDon() { while (DX_KIT.length) { const x = DX_KIT.pop(); try { if (x && typeof x.destroy === 'function') x.destroy(); } catch (e) { /* bỏ qua */ } } }
  function dxKit(loai, id) {
    try { const k = MOD && MOD.ui && MOD.ui.kit; if (!k || typeof k[loai] !== 'function') return null; const el = k[loai]({ id }); if (el) DX_KIT.push(el); return el; } catch (e) { return null; }
  }
  // Dự phòng khi game không vẽ được thẻ: mô tả và vài dòng chính từ dữ liệu.
  function dxTheTxt(id) {
    const it = C().items.get(id); if (!it) return '';
    const he = (it.he || []).filter((h) => h && h !== 'vo_sac').map(heTen).join(', '), ch = it.chieu;
    return `<div class="vk-mu">${esc(cleanTxt(it.mo_ta || ''))}</div><div class="vk-row"><span>Cảnh giới</span><b>${esc(realmName(it.canh_gioi ?? 0))}</b></div>`
      + (he ? `<div class="vk-row"><span>Hệ</span><b>${esc(he)}</b></div>` : '')
      + (it.linh_luc ? `<div class="vk-row"><span>Linh lực</span><b>${esc(String(it.linh_luc))}</b></div>` : '')
      + (ch && ch.ten ? `<div class="vk-row"><span>Chiêu</span><b>${esc(tcWord(ch.ten))}</b></div>` : '')
      + (it.ngu_linh && it.ngu_linh.o ? `<div class="vk-row"><span>Ô ngự linh</span><b>+${it.ngu_linh.o}</b></div>` : '');
  }
  // 1.4: gắn ảnh + thẻ cho phần vừa dựng (root); phần đã gắn thì bỏ qua (thẻ hướng dựng ruột khi mở lần đầu).
  function dxGanKit(root) {
    root = root || body;
    root.querySelectorAll('[data-dx-ic]').forEach((o) => { const id = o.dataset.dxIc; o.removeAttribute('data-dx-ic'); const el = dxKit('itemIcon', id); if (el) o.appendChild(el); else o.remove(); });
    root.querySelectorAll('details.dx-mon-k:not([data-g])').forEach((d) => { d.dataset.g = '1'; d.addEventListener('toggle', () => {
      const h = d.querySelector('[data-dx-the]'); if (!d.open || !h || h.dataset.xong) return;
      h.dataset.xong = '1';
      const el = dxKit('itemCard', h.dataset.dxThe); if (el) h.appendChild(el); else h.innerHTML = dxTheTxt(h.dataset.dxThe);
    }); });
  }
  // 1.4: thẻ hướng thu gọn; ruột (danh sách món) chỉ dựng khi mở lần đầu để tab nhẹ dù hiện đủ mọi hướng. Nhớ đóng / mở theo key.
  function dxThe(key, moDef, head, fill) {
    const mo = DX.mo[key] !== undefined ? DX.mo[key] : moDef, i = DX.lazy.push(fill) - 1;
    return `<details class="vk-card dx-huong" data-mo="${esc(key)}" data-lz="${i}"${mo ? ' open' : ''}><summary>${head}</summary><div class="dx-ruot"></div></details>`;
  }
  function dxGan() {
    body.querySelectorAll('details[data-lz]').forEach((el) => {
      const lam = () => {
        if (!el.open || el.dataset.xong) return; el.dataset.xong = '1';
        const r = el.querySelector('.dx-ruot'); let h = '';
        try { h = DX.lazy[+el.dataset.lz](); } catch (e) { h = errBox(e); }
        r.innerHTML = h; dxGanKit(r);
      };
      el.addEventListener('toggle', () => { DX.mo[el.dataset.mo] = el.open; lam(); });
      lam();
    });
    dxGanKit(body);
  }
  function dxClick(ev) {
    const t = ev.target; if (!t || !t.closest) return;
    const d = t.closest('[data-dau]'); if (d) { ev.preventDefault(); ev.stopPropagation(); dauBam(d.dataset.dau); return; }
    const bt = t.closest('[data-dxr]'); if (bt) { DX.R = +bt.dataset.dxr; render(); }
  }
  // Công pháp / pháp khí của một loại ngự linh, hợp hệ linh căn và cảnh giới (đến cảnh giới kế).
  // Chấm bằng hbVal (sức của món ở cảnh giới đó) × hệ số hệ: hợp linh căn ×2,2, vô sắc ×1, hệ khác ×0,6; món mở ô ×1,3; món của cảnh giới kế ×0,6. Bỏ món hệ khắc linh căn (kmHeOK).
  function dxNguMon(kinds, nv, R) {
    const lc = linhCanHe(nv), F = { R, st: nv.tieuCanhGioi || 0, phMin: 1, phMax: 8, he: '', vo: true, dt: '', src: 'game', assume: true };
    const ds = nhoC('dxNguMon|' + kinds.join(','), (c) => [...c.items.values()].filter((it) => it.ngu_linh && kinds.includes(it.ngu_linh.loai) && (it.loai === 'cong_phap' || it.loai === 'phap_khi') && !it.theo_kiep));
    const out = [];
    for (const it of ds) {
      const cg = it.canh_gioi ?? 0; if (cg > R + 1) continue;
      let heOk = true; try { heOk = kmHeOK(it, nv); } catch (e) { heOk = true; }
      if (!heOk) continue;
      const hs = (it.he || []).filter((h) => h && h !== 'vo_sac'), hop = hs.filter((h) => lc.includes(h));
      const w = hop.length ? 2.2 : !hs.length ? 1 : 0.6;
      let v; try { v = hbVal(it, Math.min(5, Math.max(R, cg)), w, F); } catch (e) { v = (it.pham_cap || 1) * 10 * w; }
      if (!(v > 0)) v = (it.pham_cap || 1) * w;
      if (it.ngu_linh.o) v *= 1.3;
      if (cg > R) v *= 0.6;
      out.push({ it, v, hop, ke: cg > R });
    }
    out.sort((a, b) => b.v - a.v);
    const tags = (x) => x.hop.map((h) => dxTag(heTen(h), 'tot')).join('') + (x.it.ngu_linh.o ? dxTag('+' + x.it.ngu_linh.o + ' ô', 'do') : '') + (x.ke ? dxTag('CG kế') : '');
    return { cp: out.filter((x) => x.it.loai === 'cong_phap').slice(0, DX_N), pk: out.filter((x) => x.it.loai === 'phap_khi').slice(0, DX_N), tags };
  }
  // 1.4: đồ nuôi một loại ngự linh, đọc thẳng dữ liệu game: mầm = món có khuon trỏ tới quái thu phục được loại này (trứng, ấu trùng, đồ phổ, thi thân, hồn phiên);
  // phụ liệu = lieu_phu của các nghi thức (content.rituals) cùng loại; bộ phận khôi lỗi = loai puppet_part; thức ăn = cho_an.loai.
  function dxNguDo(kind) {
    return nhoC('dxNguDo|' + kind, (Cc) => {
      const all = [...Cc.items.values()].filter((it) => !it.theo_kiep);
      const loaiCua = (id) => { const e = id && Cc.enemies && Cc.enemies.get(id), l = e && e.ngu_linh && e.ngu_linh.loai; return [].concat(l || []); };
      const rit = [...((Cc.rituals && typeof Cc.rituals.values === 'function') ? Cc.rituals.values() : [])].filter((r) => r && r.loai === kind);
      return {
        mam: all.filter((it) => it.khuon && loaiCua(it.khuon).includes(kind)),
        phu: [...new Set(rit.flatMap((r) => r.lieu_phu || []))].map((id) => Cc.items.get(id)).filter(Boolean),
        bp: kind === 'khoi_loi' ? all.filter((it) => it.loai === 'puppet_part') : [],
        an: all.filter((it) => it.cho_an && [].concat(it.cho_an.loai || []).includes(kind)),
        rit: rit.map((r) => r.ten).filter(Boolean),
      };
    });
  }
  // Chọn món tới cảnh giới kế: món dùng được ngay trước, rồi phẩm cao, giá cao.
  const dxChon = (ds, R) => ds.filter((it) => (it.canh_gioi ?? 0) <= R + 1)
    .sort((p, q) => (((p.canh_gioi ?? 0) > R) - ((q.canh_gioi ?? 0) > R)) || ((q.pham_cap || 1) - (p.pham_cap || 1)) || ((q.gia || 0) - (p.gia || 0))).slice(0, DX_N);
  function dxNen(nv, them) {   // Trợ Lý Gọn 1.2: lời khuyên thể chất (TC_TU_VAN, thiếu thì lấy mô tả game) vào nút ⓘ cạnh nhãn thể chất; them = phần đuôi hàng
    const lc = linhCanHe(nv), tc = String(nv.theChat || 'the_chat.pham_the');
    let tv = TC_TU_VAN[tc.replace('the_chat.', '')]; if (!tv) { try { tv = (tcMap()[tc] || {}).mo_ta || ''; } catch (e) { tv = ''; } }
    return `<div class="vk-card dx-nen"><div class="dx-hang">${dxTag(realmName(nv.canhGioi || 0))}${dxTag(tcTen(tc), 'do')}${tv ? tip(String(tv).replace(/<[^>]+>/g, '')) : ''}${(lc.length ? lc : ['vo_sac']).map((h) => dxTag(heTen(h), 'he he-' + h)).join('')}${them || ''}</div></div>`;
  }
  function tabDeXuat() {
    dxDon(); DX.lazy = []; DX.dau = new Set(dauDs());
    const nv = nvNow(), R0 = Math.max(0, Math.min(5, nv.canhGioi || 0));
    if (DX.R == null || DX.R < R0 || DX.R > Math.min(5, R0 + 1)) DX.R = R0;
    const R = DX.R;
    let res; try { res = advRank(nv, advDao().dao); } catch (e) { body.innerHTML = errBox(e); return; }
    const F0 = { R, st: R === R0 ? (nv.tieuCanhGioi || 0) : 0, phMin: 1, phMax: 8, he: '', vo: true, dt: '', src: 'game', assume: true };
    // 1.4: đủ mọi hướng (trừ hướng ngự linh, ở tab Ngự); hướng điểm cao nhất mở sẵn, còn lại thu gọn. Hướng lệch đạo tông xếp cuối.
    const ds = res.ok.concat(res.blocked).filter((x) => !DX_NGU_K.includes(x.b.k));
    const the = ds.map((x, i) => {
      const b = x.b;
      const head = `<span class="dx-hang"><b>${i + 1}. ${esc(b.ten)}</b>${x.blocked ? dxTag('Lệch đạo tông', 'xau') : b.nhom === 'Tà đạo' ? dxTag('Tà', 'do') : ''}</span>${dxDiem(x.score)}`;
      return dxThe(b.k + '|' + R, i === 0, head, () => {
        const ly = x.parts.filter((p) => p.pt > 0).sort((p, q) => q.pt - p.pt).slice(0, 2).map((p) => p.ten);
        const tru = x.parts.filter((p) => p.pt < 0).sort((p, q) => p.pt - q.pt).slice(0, 1).map((p) => p.ten);
        let sel = null; try { sel = hbSelect(b, R, Object.assign({}, F0, { heSet: b.mix ? b.elems : null, k: b.k }), nv); } catch (e) { console.error('[dx] hbSelect', e); }
        const nhom = sel ? DX_LOAI.map(([k, ten]) => dxNhom(ten, sel.by[k].slice().sort((p, q) => q.val - p.val).slice(0, DX_N), nv)).join('') : '';
        return `<div class="dx-hang dx-ly">${ly.map((t) => dxTag('+ ' + t, 'tot')).join('')}${tru.map((t) => dxTag('− ' + t, 'xau')).join('')}</div>`
          + (nhom || '<div class="vk-mu">Chưa có món hợp hướng này ở cảnh giới đang xem.</div>');
      });
    }).join('');
    body.innerHTML = dxNen(nv, dauDem())
      + `<div class="dx-hang dx-cg"><span class="vk-mu">Đồ ở</span><button class="vk-btn sec${R === R0 ? ' on' : ''}" data-dxr="${R0}">${esc(realmName(R0))}</button>${R0 < 5 ? `<button class="vk-btn sec${R !== R0 ? ' on' : ''}" data-dxr="${R0 + 1}">${esc(realmName(R0 + 1))}</button>` : ''}</div>`
      + (the || '<div class="vk-card">Chưa chấm được hướng nào.</div>');
    dxGan();
    body.onclick = dxClick;
  }
  const DXN_CONG_THUC = 'Điểm = điểm hướng (linh căn, thể chất, đồ) + linh vật đang có + thể chất hợp / kỵ.';
  const DXN_MON = 'Món tới cảnh giới kế: công pháp, pháp khí hợp hệ linh căn (nhãn xanh), mầm, phụ liệu nghi thức, thức ăn. 🔍 = đánh dấu tìm.';
  function tabDeXuatNgu() {
    dxDon(); DX.lazy = []; DX.dau = new Set(dauDs());
    const nv = nvNow(), Cc = C(), R = Math.max(0, Math.min(5, nv.canhGioi || 0)), tc = String(nv.theChat || '');
    let res; try { res = advRank(nv, advDao().dao); } catch (e) { body.innerHTML = errBox(e); return; }
    const fams = Array.isArray(nv.familiars) ? nv.familiars : [], bag = nv.tuiDo || {}, lc = linhCanHe(nv);
    const all = res.ok.concat(res.blocked), tcd = (() => { try { return tcMap()[tc] || {}; } catch (e) { return {}; } })();
    const giam = (tcd.dac_tinh && tcd.dac_tinh.giam_ngu_luc) || {};
    const rows = DX_NGU6.map(([kind, ten, ic, bk, mamTen]) => {
      const x = all.find((y) => y.b.k === bk); if (!x) return null;
      const con = fams.filter((f) => f.kind === kind), aptMax = con.reduce((m, f) => Math.max(m, f.aptitude || 0), 0);
      const hopTc = (BUILD_TC[bk] || []).includes(tc) || giam[kind] > 0, kyTc = (BUILD_TC_TRANH[bk] || []).includes(tc);
      const an = dxNguDo(kind).an.filter((it) => (bag[it.id] || 0) > 0);
      const moO = Object.keys(bag).some((id) => { const it = (bag[id] || 0) > 0 && Cc.items.get(id); return !!(it && it.ngu_linh && it.ngu_linh.loai === kind && it.ngu_linh.o); });
      const diem = Math.max(0, Math.min(100, x.score + (hopTc ? 10 : 0) - (kyTc ? 15 : 0) + Math.min(15, con.length * 5) + (aptMax >= 4 ? 5 : 0) + (moO ? 5 : 0) - (x.blocked ? 20 : 0)));
      return { x, kind, ten, ic, bk, mamTen, con, hopTc, kyTc, an, diem };
    }).filter(Boolean).sort((p, q) => q.diem - p.diem);
    if (!rows.length) { body.innerHTML = dxNen(nv, dauDem()) + '<div class="vk-card">Không đọc được các hướng ngự linh.</div>'; return; }
    const tenCon = (f) => { const e = Cc.enemies && Cc.enemies.get(f.template); return tcWord((e && e.ten) || f.template || f.kind); };
    const the = rows.map((r, i) => {
      const b = r.x.b;
      const head = `<span class="dx-hang"><b>${r.ic} ${esc(r.ten)}</b>${i === 0 ? dxTag('Nên theo', 'do') : ''}${r.con.length ? dxTag('×' + r.con.length) : ''}</span>${dxDiem(r.diem, DXN_CONG_THUC)}`;
      return dxThe('n|' + r.kind, i === 0, head, () => {
        const tags = [
          r.kind === 'linh_thu' ? dxTag('Ai cũng có 1 ô', 'tot') : '',
          r.hopTc ? dxTag('Thể chất hợp', 'tot') : '', r.kyTc ? dxTag('Thể chất kỵ', 'xau') : '',
          (b.he || []).filter((h) => lc.includes(h)).map((h) => dxTag('Linh căn ' + heTen(h), 'tot')).join(''),
          r.x.blocked ? dxTag('Lệch đạo tông', 'xau') : b.nhom === 'Tà đạo' ? dxTag('Tà', 'do') : '',
        ].join('');
        const conTxt = r.con.length ? r.con.slice().sort((p, q) => (q.aptitude || 0) - (p.aptitude || 0)).slice(0, 4).map((f) => `<span class="apt-${f.aptitude || 1} dx-con-ten">${esc(tenCon(f))}</span>`).join(', ') + (r.con.length > 4 ? ' …' : '') : '<span class="vk-mu">chưa có</span>';
        const mon = dxNguMon([r.kind], nv, R), d = dxNguDo(r.kind);
        return (tags ? `<div class="dx-hang dx-ly">${tags}</div>` : '')
          + `<div class="vk-row"><span>Linh vật (${r.con.length})</span><b>${conTxt}</b></div>`
          + `<div class="vk-row" title="Số loại thức ăn hợp trong túi"><span>🍖 Thức ăn</span><b>${r.an.length ? r.an.length : '<span class="vk-mu">0</span>'}</b></div>`
          + dxNhom('Công pháp', mon.cp, nv, mon.tags) + dxNhom('Pháp khí', mon.pk, nv, mon.tags)
          + dxNhom(r.mamTen, dxChon(d.mam, R), nv)
          + dxNhom('Phụ liệu' + (d.rit.length ? ' · ' + d.rit.join(', ') : ''), dxChon(d.phu, R), nv, null, 'Phụ liệu nghi thức: mỗi món thêm một lần cơ duyên tư chất')
          + dxNhom('Bộ phận', dxChon(d.bp, R), nv)
          + dxNhom('Thức ăn', dxChon(d.an, R), nv, null, 'Thức ăn hợp: phẩm phải ≥ giai của con + 1');
      });
    }).join('');
    body.innerHTML = dxNen(nv, tip(DXN_CONG_THUC + '\n' + DXN_MON) + dauDem()) + the;
    dxGan();
    body.onclick = dxClick;
  }

  // ═══════════════ TRA CỨU BỘ MÓN (nhóm Tra Cứu) ═══════════════
  // Bộ đồ (gdd 91): 2–5 món công pháp / pháp khí; đặt đủ trên kinh mạch thì kích thưởng theo số món. Chỉ đọc content.itemSets + kinh mạch đang xếp, không ghi gì.
  // Đếm món "thông" tự làm từ R.manh (cùng nguồn Auto Build dùng), không gọi lõi itemSet: chỉ cần đếm id khác nhau.
  const BM = { q: '', loc: 'all', focus: null, cache: null };
  function bmDs() {
    const c = C();
    if (BM.cache && BM.cache.src === c) return BM.cache.ds;
    const ds = [];
    if (c.itemSets) for (const [id, def] of c.itemSets) {
      const mon = def.mon || [], mons = mon.map((x) => c.items.get(x)).filter(Boolean);
      ds.push({ id, ten: def.ten || id, def, mon, mons, fq: fold((def.ten || id) + ' ' + mons.map((it) => it.ten).join(' ')) });
    }
    ds.sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
    BM.cache = { src: c, ds };
    return ds;
  }
  function bmTrang() {
    const o = { thong: new Set(), lap: new Set(), tui: {} };
    try {
      const nv = nvNow(); o.tui = nv.tuiDo || {};
      const ids = (nv.kinhMach && nv.kinhMach.manh || []).map((m) => m && m.item);
      let R = null; try { R = S.core && S.core.tinhKinhMach(nv, C()); } catch (e) { R = null; }
      if (R && R.manh) R.manh.forEach((m) => { if (m && m.item) (m.thong ? o.thong : o.lap).add(m.item.id); });
      else ids.forEach((id) => { if (id) o.lap.add(id); });
    } catch (e) { /* bỏ qua */ }
    return o;
  }
  function bmDem(d, tr) {
    return { nT: d.mon.filter((x) => tr.thong.has(x)).length, co: d.mon.filter((x) => tr.thong.has(x) || tr.lap.has(x) || (tr.tui[x] || 0) > 0).length };
  }
  const SD = { done: new Set(), encKey: '', encs: [], bao: new Set() };
  const tdTiemOK = (def) => !!def && def.kind === 'cua_hang' && def.giao_dien !== 'dau_gia' && def.giao_dien !== 'lua_chon';
  const tdAuBan = () => !!(AU.run && AU.run.running);
  // Mua món Săn Đồ trong tiệm đang mở. Trả số lần mua thành công.
  function sdMuaTrongTiem(c, slot, todo, duTru) {
    const g = G(); let n = 0;
    for (const m of todo) {
      const v = g.shopView(); if (!v) break;
      if (v.currency && v.currency !== 'linh_thach') return n;
      const o = (v.offers || []).find((x) => x.itemId === m.id && !x.lockedReason && !x.fake && !x.treasure && x.stock >= x.perBuy);
      if (!o) continue;
      const thieu = m.can - soDangCo(m.id).n; if (thieu < 1) continue;
      const per = Math.max(1, o.perBuy || 1), money = Math.floor(g.state.run.nhanVat.linhThach || 0) - duTru;
      let q = Math.min(Math.ceil(thieu / per), Number.isFinite(o.stock) ? Math.floor(o.stock / per) : 999, o.maxQty > 0 ? o.maxQty : 999, 60), cost = 0;
      for (; q >= 1; q--) {
        cost = g.shopBuyQuote(o.index, q);
        if (!cost || cost > money) continue;
        if (m.giaMax > 0 && cost > m.giaMax * per * q) continue;
        break;
      }
      if (q < 1) { auLog('Săn Đồ: ' + m.ten + ' ở ' + placeName(c, slot) + ' quá đắt hoặc không đủ tiền (giá tối đa ' + (m.giaMax || 'không giới hạn') + '), bỏ qua.', ''); continue; }
      const m0 = Math.floor(g.state.run.nhanVat.linhThach), b0 = auBag(m.id), r = auCall(() => g.shopBuy(o.index, q)), got = auBag(m.id) - b0;
      if (!r.ok || got < 1) { auLog('Săn Đồ: mua ' + m.ten + ' không được' + (r.err ? ': ' + r.err : '') + '.', 'vk-bad'); continue; }
      n++; auLog('Săn Đồ: mua ' + got + ' ' + m.ten + ' ở ' + placeName(c, slot) + ' hết ' + (m0 - Math.floor(G().state.run.nhanVat.linhThach)) + ' Linh Thạch (có ' + auBag(m.id) + '/' + m.can + ').', 'vk-ok');
    }
    return n;
  }
  // Kiểm tra nơi đang đứng; trả true nếu vừa làm gì (vào/mua/ra tiệm). trongAuto = gọi từ auPending lúc Auto Săn Yêu / Buôn đang chạy.
  function sdKiem(trongAuto) {
    const cfg = AU.cfg && AU.cfg.sd; if (!cfg || !cfg.on || !cfg.ds.length || !S.core) return false;
    if (!trongAuto && tdAuBan()) return false;
    const g = G(), run = g.state && g.state.run; if (!run || run.tran || run.bienCo || run.thongBaoDai) return false;
    const todo = cfg.ds.filter((m) => m.id && m.can > soDangCo(m.id).n); if (!todo.length) return false;
    const duTru = Math.max(0, Number(cfg.duTru) || 0), slot = run.viTri;
    let c; try { c = ctx(); } catch (e) { return false; }
    let v = null; try { v = run.active ? g.shopView() : null; } catch (e) { v = null; }
    if (run.active && !v) return false; // đang có sự kiện khác, không chen vào
    if (v) { // người chơi tự đứng trong tiệm: mua luôn, không rời
      const key = slot + '|' + v.encounterId + '|' + run.nam; if (SD.done.has(key)) return false; SD.done.add(key);
      return sdMuaTrongTiem(c, slot, todo, duTru) > 0;
    }
    const ek = slot + '|' + run.nam;
    if (SD.encKey !== ek) { let ids = []; try { ids = facIds(c, slot) || []; } catch (e) { ids = []; } SD.encKey = ek; SD.encs = ids; }
    const Cc = C();
    for (const id of SD.encs) {
      const key = slot + '|' + id + '|' + run.nam; if (SD.done.has(key)) continue;
      const def = Cc.encounters.get(id); if (!tdTiemOK(def)) { SD.done.add(key); continue; }
      let rows = []; try { rows = auOffersSan(auShopCtx(c, slot, 0, id), slot, id, def); } catch (e) { rows = []; }
      SD.done.add(key); if (SD.done.size > 400) SD.done = new Set([...SD.done].slice(-200));
      if (!rows.some((r) => !r.het && todo.some((m) => m.id === r.itemId))) continue;
      let go = null; for (let i = 0; i < 4 && go !== 'here'; i++) { go = auGoStep(null, slot, id); if (go && go.stop) break; }
      if (go !== 'here') { auLog('Săn Đồ: không mở được tiệm ở ' + placeName(c, slot) + (go && go.stop ? ': ' + go.stop : '') + '.', ''); return true; }
      try { sdMuaTrongTiem(c, slot, todo, duTru); } catch (e) { console.warn('[vkx săn đồ]', e); }
      const r = auCall(() => g.leaveShop()); if (!r.ok) auLog('Săn Đồ: không rời được tiệm: ' + r.err, 'vk-bad');
      return true;
    }
    return false;
  }
  let sdTm = 0;
  function sdHen(ms) { if (sdTm) return; sdTm = setTimeout(() => { sdTm = 0; try { sdKiem(false); } catch (e) { console.warn('[vkx săn đồ]', e); } }, ms); }
  try { nenSub('sd', () => { if (AU.cfg.sd.on) sdHen(500); }); } catch (e) { /* bỏ qua */ }
  try { nenInt('sd', () => { try { if (AU.cfg.sd.on) sdHen(0); } catch (e) { /* bỏ qua */ } }, 4000); } catch (e) { /* bỏ qua */ }

  // ── 7.17.4-thu.38: báo nổi khi tiệm / đấu giá / cơ duyên ĐANG MỞ có món trong danh sách Săn Đồ (công tắc AU.cfg.sd.bao, mặc định bật; không cần bật Săn Đồ tự mua).
  // Chỉ đọc shopView / auctionView / encounterView, không gửi lệnh. Mỗi (loại, sự kiện, năm, món) báo một lần.
  let sdBaoTm = 0;
  // 8.0.1-thu.12: tập chung "món tôi cần": Săn Đồ (còn thiếu) + Auto Đấu Giá + Lộ trình + Món Chủ Đạo / bộ chủ đạo + bộ đang theo (Bộ Món, đang có >= 2 món, còn thiếu món). Mỗi món ghi nguồn.
  const MC = { t: 0, m: null };
  // Đếm món ở mọi chỗ cất: túi, kinh mạch đang gắn, bộ đã lưu (không đang dùng), đồ chờ cất, kho động phủ, tĩnh thất tông. → { n, cho: ['túi ×2', ...] }
  function soDangCo(id) {
    const out = { n: 0, cho: [] }; let run = null; try { run = G().state.run; } catch (e) { return out; }
    const nv = run.nhanVat || {}, them = (k, lab) => { if (k > 0) { out.n += k; out.cho.push(lab + (k > 1 ? ' ×' + k : '')); } };
    try { them((nv.tuiDo && nv.tuiDo[id]) || 0, 'túi'); } catch (e) { /* bỏ qua */ }
    try { them(((nv.kinhMach || {}).manh || []).filter((m) => m.item === id).length, 'kinh mạch đang gắn'); } catch (e) { /* bỏ qua */ }
    try { const km = nv.kinhMach || {}, act = km.activeLoadout || 0; (km.loadouts || []).forEach((l, i) => { if (i !== act) them(((l && l.pieces) || []).filter((m) => m.item === id).length, 'bộ đã lưu ' + (i + 1)); }); } catch (e) { /* bỏ qua */ }
    try { them((nv.choCat && nv.choCat[id]) || 0, 'đồ chờ cất'); } catch (e) { /* bỏ qua */ }
    try { let c = null; for (const [slot, nc] of Object.entries(run.noiChon || {})) { const kho = nc && nc.dongPhu && nc.dongPhu.kho; if (kho && kho[id] > 0) { if (!c) c = ctx(); them(kho[id], 'kho động phủ ở ' + placeName(c, slot)); } } } catch (e) { /* bỏ qua */ } // 8.4.2-thu.6: ctx() (clone cả kiếp) chỉ gọi khi thật có món trong kho động phủ
    try { const st = run.tongMon && run.tongMon.storage; if (st && st[id] > 0) them(st[id], 'tĩnh thất tông môn'); } catch (e) { /* bỏ qua */ }
    return out;
  }
  function monCan() {
    if (MC.m && Date.now() - MC.t < 8000) return MC.m;
    const Cc = C(), m = new Map();
    const add = (id, nguon, can, tab) => {
      if (!id) return; const it = Cc.items.get(id); if (!it) return;
      let r = m.get(id); if (!r) { r = { id, ten: it.ten || id, nguon: [], can: 1, tab }; m.set(id, r); }
      if (!r.nguon.includes(nguon)) r.nguon.push(nguon); if (can > r.can) r.can = can;
    };
    try { for (const x of AU.cfg.sd.ds || []) add(x.id, 'Săn Đồ', Math.max(1, x.can || 1), 'atd'); } catch (e) { /* bỏ qua */ }
    try { for (const x of AU.cfg.dg.ds || []) add(x.id, 'Auto Đấu Giá', 1, 'adg'); } catch (e) { /* bỏ qua */ }
    try {
      let lt = []; if (LT.res) { for (const st of LT.res.steps || []) for (const x of st.items || []) lt.push([x.id, st.name]); } else lt = dkLs('vkx_lt_can', []);
      for (const [id, nm] of lt) add(id, 'Lộ trình ' + (nm || 'cảnh giới'), 1, 'akm');
    } catch (e) { /* bỏ qua */ }
    try {
      const km = AU.cfg.km || {}; (km.core || []).forEach((id) => add(id, 'Món Chủ Đạo', 1, 'akm'));
      const d = km.coreBo && Cc.itemSets && Cc.itemSets.get(km.coreBo); if (d) (d.mon || []).forEach((id) => add(id, 'bộ chủ đạo ' + (d.ten || km.coreBo), 1, 'akm'));
    } catch (e) { /* bỏ qua */ }
    try {
      const tr = bmTrang();
      for (const d of bmDs()) {
        if (bmDem(d, tr).co < 2) continue;
        for (const x of d.mon) if (!(tr.thong.has(x) || tr.lap.has(x) || (tr.tui[x] || 0) > 0)) add(x, 'Bộ ' + d.ten, 1, 'tbm');
      }
    } catch (e) { /* bỏ qua */ }
    for (const r of m.values()) { const sd = soDangCo(r.id); r.da = sd.n; r.noi = sd.cho; r.du = sd.n >= r.can; }
    MC.m = m; MC.t = Date.now(); return m;
  }
  function sdBaoQuet() {
    const cfg = AU.cfg && AU.cfg.sd; if (!cfg || !cfg.bao) return;
    const g = G(), run = g.state && g.state.run; if (!run || run.tran) return;
    let v = null; try { v = typeof g.shopView === 'function' ? g.shopView() : null; } catch (e) { v = null; }
    let a = null; try { a = typeof g.auctionView === 'function' ? g.auctionView() : null; } catch (e) { a = null; }
    let e = null;
    if (run.active && !v && !a) { try { e = typeof g.encounterView === 'function' ? g.encounterView() : null; } catch (x) { e = null; } if (e && e.done) e = null; }
    if (!v && !a && !e) return;
    const byId0 = monCan(), byId = new Map([...byId0].filter(([, r]) => !r.du)); if (!byId.size) return; // món đã đủ số thì thôi nhắc (vẫn nằm trong monCan cho Dọn kho)
    const tim = [], vi = tdVi();
    const nhan = (m) => m.ten + ' (' + m.nguon.join(', ') + ')';
    if (v) for (const o of (v.offers || [])) { const m = byId.get(o.itemId); if (m && !o.fake && !o.treasure) tim.push(['tiem|' + v.encounterId + '|' + o.itemId, nhan(m) + (o.unitPrice ? ' · giá ~' + num(o.unitPrice, 0) + ' lt' : '') + ' · bạn có ' + num(vi, 0) + ' lt']); }
    if (a) for (const l of (a.lots || [])) { const m = byId.get(l.itemId); if (m && !l.own && (l.status === 'wait' || l.status === 'live')) tim.push(['dg|' + a.encounterId + '|' + l.index + '|' + l.itemId, nhan(m) + ' · khởi điểm ~' + num(l.start, 0) + ' lt (đấu giá lô ' + (l.index + 1) + ') · bạn có ' + num(vi, 0) + ' lt']); }
    if (e) {
      const hay = fold([e.text, e.waiting].concat((e.choices || []).map((c) => c.text)).join(' | '));
      for (const m of byId.values()) { const f = fold(m.ten || ''); if (f.length >= 3 && hay.includes(f)) tim.push(['cd|' + e.id + '|' + m.id, nhan(m) + ' (cơ duyên đang mở)']); }
    }
    for (const [k, msg] of tim) {
      const key = k + '|' + run.nam; if (SD.bao.has(key)) continue;
      SD.bao.add(key); if (SD.bao.size > 300) SD.bao = new Set([...SD.bao].slice(-150));
      const mid = k.split('|').pop(), r0 = byId.get(mid); try { UI.notify('🎯 Ở đây có món bạn cần: ' + msg + ' (bấm để mở)', 7000, () => { if (r0) timDen(r0.tab, r0.ten); }); } catch (x) { /* bỏ qua */ }
    }
  }
  function sdBaoHen() { if (sdBaoTm) return; sdBaoTm = setTimeout(() => { sdBaoTm = 0; try { nenDo('sdbao', sdBaoQuet); } catch (e) { console.warn('[vkx săn đồ báo]', e); } }, 600); }
  try { nenSub('sdbao', () => { if (AU.cfg.sd.bao) sdBaoHen(); }); } catch (e) { /* bỏ qua */ }

  // Ví hiện có và phần thiếu so với giá (Tìm Đồ / Đấu Giá)
  const tdVi = () => { try { return Math.floor((G().state.run.nhanVat || {}).linhThach || 0); } catch (e) { return 0; } };
  function sdLogHtml() {
    const ls = AU.log.filter((l) => l.msg.startsWith('Săn Đồ')).slice(-15).reverse();
    return ls.length ? ls.map((l) => `<div class="${l.cls}" style="font-size:12px;margin:2px 0">${esc(l.msg)}</div>`).join('') : '<div class="vk-mu" style="font-size:12px">Chưa có dòng nào.</div>';
  }
  function tdBqStHtml() {
    const st = AU.run; if (!st || st.kind !== 'tdbq') return '';
    return (st.running ? '<span class="vk-ok">Đang bế quan tìm…</span> ' : 'Đã dừng: ') + esc(st.msg || '') + ' <span class="vk-mu">(đã trôi ' + num(Math.round((st.da || 0) * 10) / 10) + ' năm)</span>';
  }
  function tdBqPaint() {
    const a = body.querySelector('#td-bq-st'); if (!a) return;
    a.innerHTML = tdBqStHtml();
    const r = !!(AU.run && AU.run.running && AU.run.kind === 'tdbq');
    for (const id of ['#td-bq-do', '#td-bq-1', '#td-bq-dich']) { const b = body.querySelector(id); if (b) b.disabled = r; }
    const d = body.querySelector('#td-bq-dung'); if (d) d.disabled = !r;
  }
  /* (Trợ Lý Gọn: đã bỏ) */


  var ttTen = (id) => { try { const t = C().thanhTuu.get(id); return t ? t.ten : String(id); } catch (e) { return String(id); } };

  // Điều kiện khóa: đúng như hàm kiểm tra của game (cần thành tựu nào, cần trải bao nhiêu kiếp).
  function lhLock(meta, m) {
    const have = (meta.tienLo && meta.tienLo.thanhTuu) || [];
    const need = (m.can || []).filter((s) => !have.includes(s));
    if (need.length) return m.goi_y || ('cần ' + need.map(ttTen).join(', '));
    if (m.can_kiep && (Number(meta.kiep) || 0) < m.can_kiep) return m.goi_y || ('cần trải ' + m.can_kiep + ' kiếp');
    return '';
  }
  function lhRows(meta) {
    const out = [];
    for (const m of C().moKhoa.values()) {
      const lo = m.nhom === 'lo_phi', nac = m.nac || [];
      const tier = lo ? ((meta.nextLifeGoods || []).includes(m.id) ? 1 : 0) : (Number((meta.moKhoa || {})[m.id]) || 0);
      const nx = nac[tier];
      out.push({ id: m.id, ten: m.ten, nhom: m.nhom, moTa: m.mo_ta, tier, max: lo ? 1 : nac.length, gia: nx ? Number(nx.gia) : undefined, moTaNac: nx ? nx.mo_ta : ((nac[tier - 1] || {}).mo_ta || ''), left: nac.slice(tier).reduce((s, n) => s + (Number(n.gia) || 0), 0), khoa: nx ? lhLock(meta, m) : '' });
    }
    return out;
  }






  // ── Auto Luân Hồi (nằm trong Auto Reroll): mua các mục mở khóa Luân Hồi đã chọn TRƯỚC khi dò tư chất, vì Linh Căn, Thiên Tư… đổi tỉ lệ ra tư chất.
  function rrLhPlan(meta) {
    const cfg = AU.cfg.rr, ids = new Set(cfg.lhIds), lpNeed = cfg.lp ? ((rrLoPhiInfo() || {}).tong || 0) : 0;
    const keep = Math.max(0, Number(cfg.lhKeep) || 0) + lpNeed;
    let diem = Number(meta.diemLuanHoi) || 0; const buys = [], stuck = [];
    for (const m of C().moKhoa.values()) {
      if (m.nhom === 'lo_phi' || !ids.has(m.id)) continue;
      const nac = m.nac || [], lock = lhLock(meta, m);
      for (let t = Number((meta.moKhoa || {})[m.id]) || 0; t < nac.length; t++) {
        if (lock) { stuck.push(m.ten + ': ' + lock); break; }
        const gia = Number(nac[t].gia);
        if (diem - gia < keep) { stuck.push(m.ten + ' bậc ' + (t + 1) + ': cần ' + gia + ' điểm, mua xong sẽ dưới mức giữ lại'); break; }
        diem -= gia; buys.push(m.ten + ' bậc ' + (t + 1) + ' (' + gia + ')');
      }
    }
    return { buys, stuck, left: diem, keep };
  }
  function rrBuyLuanHoi(g) {
    const res = { bought: [], skipped: [], spent: 0, err: '' };
    if (typeof g.muaMoKhoa !== 'function') { res.err = 'Tool chưa nhận ra hàm mua của bến Vong Xuyên (game vừa cập nhật).'; return res; }
    const cfg = AU.cfg.rr, ids = new Set(cfg.lhIds), p0 = Number(g.state.meta.diemLuanHoi) || 0;
    const keep = Math.max(0, Number(cfg.lhKeep) || 0) + (cfg.lp ? ((rrLoPhiInfo() || {}).tong || 0) : 0);
    for (const m of [...C().moKhoa.values()]) {
      if (m.nhom === 'lo_phi' || !ids.has(m.id)) continue;
      for (let k = 0; k < 12; k++) {
        const meta = g.state.meta, r = lhRows(meta).find((x) => x.id === m.id);
        if (!r || r.gia === undefined) break;
        if (r.khoa) { res.skipped.push(r.ten + ' (' + r.khoa + ')'); break; }
        if ((Number(meta.diemLuanHoi) || 0) - r.gia < keep) { res.skipped.push(r.ten + ' bậc ' + (r.tier + 1) + ' (cần ' + r.gia + ' điểm, sẽ dưới mức giữ lại)'); break; }
        let out; try { out = g.muaMoKhoa(r.id); } catch (e) { out = { loi: (e && e.message) || String(e) }; }
        if (out && out.loi) { res.skipped.push(r.ten + ' (' + out.loi + ')'); break; }
        res.bought.push(r.ten + ' bậc ' + (r.tier + 1));
      }
    }
    res.spent = p0 - (Number(g.state.meta.diemLuanHoi) || 0);
    return res;
  }
  function rrLhPickHtml() {
    const g = G(), meta = g && g.state && g.state.meta, ids = new Set(AU.cfg.rr.lhIds); if (!meta) return '';
    try {
      return lhRows(meta).filter((r) => r.nhom !== 'lo_phi').map((r) => `<label style="display:flex;gap:6px;align-items:flex-start;margin:3px 0;font-size:12px"><input type="checkbox" class="rr-lhi" value="${esc(r.id)}" ${ids.has(r.id) ? 'checked' : ''} style="margin-top:2px"><span><b>${esc(r.ten)}</b> <span class="vk-mu">bậc ${r.tier}/${r.max}${r.gia !== undefined ? ' · bậc kế ' + num(r.gia, 0) + ' điểm' : ' · đã đủ'}${r.khoa ? ' · 🔒 ' + esc(r.khoa) : ''}</span></span></label>`).join('');
    } catch (e) { return ''; }
  }
  function rrLhInfoText(dai) {   // Trợ Lý Gọn 1.2: dai = câu đầy đủ (title); mặc định là dòng ngắn
    const g = G(), meta = g && g.state && g.state.meta; if (!meta) return '';
    try {
      const c = AU.cfg.rr; if (!c.lh || !c.lhIds.length) return dai ? 'Hiện có ' + num(Number(meta.diemLuanHoi) || 0, 0) + ' điểm luân hồi. Tích mục muốn mua ở danh sách trên.' : '◈ ' + num(Number(meta.diemLuanHoi) || 0, 0) + ' điểm';
      const p = rrLhPlan(meta);
      if (!dai) return 'Mua ' + p.buys.length + ' bậc · còn ' + num(p.left, 0) + ' (giữ ' + num(p.keep, 0) + ')' + (p.stuck.length ? ' · ⚠ chưa mua được ' + p.stuck.length : '');
      return 'Kế hoạch: mua ' + p.buys.length + ' bậc' + (p.buys.length ? ' (' + p.buys.join(', ') + ')' : '') + '; điểm còn lại ' + num(p.left, 0) + ' (giữ lại tối thiểu ' + num(p.keep, 0) + ')' + (p.stuck.length ? '. Chưa mua được: ' + p.stuck.join('; ') : '') + '.';
    } catch (e) { return ''; }
  }

  /* (Trợ Lý Gọn: đã bỏ) */ // các hàm vẽ ô nổi / chỗ cắm nằm trong closure này; phần đăng ký ở dưới gọi qua đây
  // 7.13.0-thu.28: lớp bản đồ (EvMap, ngoài closure) hỏi sự kiện này có thưởng khớp chip đang chọn ở tab Sự Kiện không. null = không tô.
  /* (Trợ Lý Gọn: đã bỏ) */
  /* (Trợ Lý Gọn: đã bỏ) */
  // ── Thẻ Dọn kho (tab Kiếm Linh Thạch): đồ trong túi bán được mà không còn việc gì, xếp theo tiền thu ở chợ gần nhất. Chỉ gợi ý.
  // 8.0.1-thu.8: lọc phẩm / loại, 3 tick giữ, lộ trình lưu bền, nút Giữ (lưu tay), mục "Đang giữ vì còn việc" ghi lý do.
  const dkLs = (k, d) => { try { const j = JSON.parse(localStorage.getItem(k) || 'null'); return j == null ? d : j; } catch (e) { return d; } };
  const DK = { res: null, busy: false, cfg: Object.assign({ p1: 0, p2: 0, loai: [], dp: true, don: true, an: true }, dkLs('vkx_dk_cfg', {})), giu: new Set(dkLs('vkx_dk_giu', [])) };

  // ═════ thu.34: TÌM TRONG MOD (nút 🔍 ở thanh trên) ═════
  // Tìm tên mục, vật phẩm, quái, địa danh, sự kiện; thêm chữ của các mục đã mở trong lần này (chụp textContent sau khi vẽ,
  // gồm cả nhãn tùy chọn ở các tab Auto). Mục chưa mở thì chưa có chữ để tìm (mỗi mục chỉ vẽ khi mở).
  S.timTxt = S.timTxt || {};
  function timChup(k) {
    const chup = () => { try { if (S.tab === k) { const t = (body.textContent || '').replace(/\s+/g, ' ').slice(0, 300000); S.timTxt[k] = { t, ft: fold(t) }; } } catch (e) { /* bỏ qua */ } };
    // 8.4.2-thu.2: không chụp ngay lúc vẽ (đọc textContent + fold 300k ký tự làm nặng khi chuyển tab liên tục): hoãn lúc rảnh, bấm tab khác thì hủy;
    // chụp lần 2 sau 2 s cho tab vẽ chậm; ô tìm kiếm mở thì tự chụp tab hiện tại trước (timChupNgay)
    S.chupK = k; S.chupFn = chup; S.chupGen = S.gen;
    clearTimeout(S.chupT1); clearTimeout(S.chupT2);
    const roi = (fn) => { if (S.tab !== k) return; try { if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 2000 }); else fn(); } catch (e) { /* bỏ qua */ } };
    S.chupT1 = setTimeout(() => roi(chup), 700);
    S.chupT2 = setTimeout(() => roi(chup), 2500);
  }
  UI.moTab = (k) => timDen(k);
  function timDen(k, q) {
    S.abort = true; S.tab = k; try { UI.open(); } catch (e) { /* bỏ qua */ } render();
    if (q) setTimeout(() => timToSang(q), 350);
  }
  // Tìm đoạn chữ đầu tiên khớp trong tab đang mở, cuộn tới và nháy viền cho dễ thấy (mở cả <details> đang gập chứa nó).
  function timToSang(q) {
    const f = fold(q).trim(); if (!f) return;
    const w = vkDoc().createTreeWalker(body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) {
      if (!fold(n.data).includes(f)) continue;
      let el = n.parentElement; if (!el) continue;
      for (let d = el.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) if (!d.open && !d.contains(el.closest('summary'))) d.open = true;
      if (!el.offsetParent && !el.getClientRects().length) continue;
      el.scrollIntoView({ block: 'center' });
      const o = el.style.outline, bg = el.style.background;
      el.style.outline = '2px solid var(--acc,#3ddc97)'; el.style.background = 'rgba(61,220,151,.18)';
      setTimeout(() => { el.style.outline = o; el.style.background = bg; }, 2200);
      return;
    }
  }
  /* (Trợ Lý Gọn: đã bỏ) */
  return { render: () => render(), stop: () => { if (!kmAutoRunning()) S.abort = true; } };
    })(UI);

    /* ═══════════════ MODULE 2: NHẬT KÝ CẬP NHẬT (bản Trợ Lý) ═══════════════
       Mỗi lần sửa Tool: thêm một mục lên ĐẦU danh sách bên dưới, rồi tăng @version / TOOL_VER / "Phiên Bản" ở giao diện. */

    /* ═══════════════ KHỞI ĐỘNG ═══════════════ */
    gWin.__vkxMerged = UI; gWin.__vkxVer = TOOL_VER; vkxMoc("UI");

    /* Trợ Lý: chỉ tính toán khi đang xem tab Trợ Lý; rời tab / đóng cửa sổ thì dừng. */
    UI.onSection(function(name, open) {
        if (!open) return;
        if (name === 'tl') Assist.render(); else Assist.stop();
    });
    UI.onOpenChange(function(open) { if (!open) Assist.stop(); else if (UI.qtMo) UI.qtMo(); });
    if (UI.isOpen() && UI._section === 'tl') Assist.render();


    /* ═══════════════ MODULE: LỚP BẢN ĐỒ · SỰ KIỆN VÀ NƠI ĐẶC BIỆT (7.11.0) ═══════════════
       Vẽ thẳng lên bản đồ của game qua chỗ cắm mapLayer (Pixi), nên hiện cả khi cửa sổ Trợ Lý đóng.
       1) Sự kiện: mỗi sự kiện đang có trên bản đồ (run.nodes có encounter, chưa hết hạn) có vòng tròn màu theo loại.
       2) Nơi đặc biệt: di tích, bí cảnh, linh mạch, khoáng mạch, sào huyệt… quét thẳng từ dữ liệu thế giới (world.slots) vì game
          không đưa chúng vào run.nodes. Vẽ hình thoi. Bí cảnh có thêm trạng thái mở/đóng lấy từ chính game (world/noi.secretRealmWindow).
          Tôn trọng sương mù: chỉ hiện nơi nằm trong vùng đã mở (run.vungDaMo) hoặc đã từng tới, trừ khi bật "cả nơi còn phủ mây".
       Huy hiệu chữ Hán của sự kiện lấy từ bảng biểu tượng của game (world/noi.ICON_KIND). Kích thước giữ nguyên khi zoom.
       Chỉ đọc state/content của game, không gọi hàm nào đổi save. Sự kiện game giấu tên (def.an) vẫn ghi "Mật bí". */

    /* ═══════════════ MODULE: GHIM + TUYẾN TRÊN BẢN ĐỒ GAME (7.17.4-thu.5) ═══════════════
       Tool ghim các nơi (kết quả Tìm Đồ, cơ duyên, địa danh, tuyến buôn…) lên bản đồ thật của game qua chỗ cắm mapLayer (id 'ghim'),
       kèm tuyến đường nét đứt có mũi tên và một chip nổi "📌 N nơi · nguồn · xoá" để mở lại tab nguồn hoặc xoá. Còn sau khi Nạp lại (localStorage).
       Chỉ đọc tọa độ nơi (world.slot); không đụng stage/forceFrame, không đổi save. Tab nguồn mở bằng UI.moTab. */

    /* Khung “Trợ Lý” trong nút nổi Mod của game: bấm để mở cửa sổ Tool. */
    try {
      MOD.ui.addPanel({ id: 'tro_ly', title: 'Trợ Lý Gọn', mount: function (el) {
        el.innerHTML = '<p class="hud-phu">Đề xuất, tự động, Dị bảo.</p><button class="nut-chinh" type="button">Mở Trợ Lý</button>';
        el.querySelector('button').onclick = function () { try { UI.open(); } catch (e) { console.error(e); } };
      } });
    } catch (e) { console.error('[tro_ly] addPanel', e); }


    vkxMoc("xong");
    })(tt, mod);
    } catch (e) { console.error("[VKX] lỗi khởi động", e); throw e; }   // 8.4.2-thu.7: in lỗi rồi ném lại (game vẫn biết mod hỏng)
    }

    chay(tt, mod);
  },
});})();
