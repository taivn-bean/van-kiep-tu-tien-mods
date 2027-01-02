/*
 * Vạn Tượng Dung Lô — mod cho Vạn Kiếp Tu Tiên (API mod v1, game 0.0.2)
 *
 * Mở từ menu Mod (nút mảnh ghép) hoặc nút "Dung Lô" trên thanh công cụ → MODAL.
 * Luật 2.0.0: mọi thao tác luôn thành, phí 0, không giới hạn lượt.
 *  - Vật phẩm : 2 vật CÙNG LOẠI, CÙNG PHẨM p (mọi vật, kể cả Nghịch Thiên / Bất diệt) → 1 vật ngẫu nhiên cùng loại phẩm p+1;
 *               p = 8 (Nghịch Thiên) → 1 vật Nghịch Thiên KHÁC cùng loại. Vật khóa / đang lắp / trang bị không bỏ vào lò được.
 *               Thiên tượng cố định, tung độc lập mỗi lò: Song phẩm 10% (thêm 1 món cùng kho), Thượng hạng 10% mỗi món có chia hạng.
 *               Hàng loạt / Liên hoàn: tối đa TRAN_LO_MOI_LAN lò mỗi lần bấm. Tinh luyện: 2 Hạ → Trung, 10% ra Thượng.
 *  - Sổ       : bộ sưu tập món đã ra từ lò (xuyên kiếp), theo loại × phẩm. Không còn điểm / đổi điểm.
 *  - Ngự linh : mỗi thao tác hiến tế đúng 1 con CÙNG LOẠI (huyết mạch bất kỳ):
 *               Dung (+1 huyết mạch), Liên hoàn, Cắn nuốt (lấy / thay / nâng 1 chiêu, đặc tính, dòng; không cần thức ăn),
 *               Nâng dòng (1 dòng +1 bậc; dòng max / bậc cố định / dòng xấu thì đổi thành dòng tốt ngẫu nhiên), Tẩy dòng xấu.
 *               Con chính không tụt tiểu cảnh giới.
 * Khai lò không tốn thời gian; chỉ chặn khi kiếp đã hết hoặc đang giao chiến.
 * Thành phẩm là vật gốc của game: giao dịch, bán được như thường và cộng dồn vào ô sẵn có.
 * (Bản ≤ 1.4.0 tạo vật "(Dung Lô)" giá 0; tick hook tự trả lại giá gốc cho các vật đó.)
 * Mọi thay đổi dữ liệu đi qua addAction / addTickHook.
 */
(function () {
  'use strict';

  var MOD_ID = 'van_tuong_dung_lo';
  var SO_NGUYEN_LIEU = 2;
  var SO_NGU_LINH = 2;
  var TRAN_LO_MOI_LAN = 1000;     // Hàng loạt / Liên hoàn / Tinh luyện: tối đa chừng này lò mỗi lần bấm (khỏi treo)
  var TI_LE_THIEN_TUONG = 0.1;    // Song phẩm 10%, Thượng hạng 10% (mỗi món), cố định
  var TI_LE_TINH_THUONG = 0.1;    // Tinh luyện: 10% ra hạng Thượng

  var THU_TU_LOAI = ['dan_duoc', 'linh_duoc', 'nguyen_lieu', 'yeu_tai', 'cong_phap', 'phap_khi', 'phu_luc', 'don_phuong',
    'tru_vat', 'dung_cu', 'phuong_tien', 'di_hoa', 'dac_san', 'lenh_bai', 'tran_van', 'trung_thu', 'tran_ban', 'puppet_part', 'khac'];
  var TEN_LOAI = {
    dan_duoc: 'Đan dược', phu_luc: 'Phù lục', cong_phap: 'Công pháp', phap_khi: 'Pháp khí', linh_duoc: 'Linh dược',
    nguyen_lieu: 'Nguyên liệu', yeu_tai: 'Yêu tài', don_phuong: 'Bí phương', tru_vat: 'Trữ vật', dung_cu: 'Dụng cụ',
    phuong_tien: 'Phương tiện', di_hoa: 'Dị hỏa', dac_san: 'Hàng buôn', lenh_bai: 'Lệnh bài', tran_van: 'Trận văn',
    trung_thu: 'Trứng thú', tran_ban: 'Trận bàn', puppet_part: 'Bộ phận khôi lỗi', khac: 'Khác'
  };

  var TEN_PHAM = ['', 'Phàm phẩm', 'Hoàng phẩm', 'Huyền phẩm', 'Địa phẩm', 'Thiên phẩm', 'Tiên phẩm', 'Thần phẩm', 'Nghịch Thiên'];
  var TEN_CANH_GIOI = ['Phàm Nhân', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần'];

  var PHAM_MAX = 8;   // Nghịch Thiên: phẩm cao nhất, 2 món Nghịch Thiên ra 1 món Nghịch Thiên khác

  // --- Ngự linh (theo dữ liệu game) ---
  var TEN_LOAI_NGU = { linh_thu: 'Linh thú', thu: 'Ngự thú', trung: 'Trùng', khoi_loi: 'Khôi lỗi', thi: 'Thi khôi', hon: 'Quỷ hồn' };
  var LOAI_LUYEN = ['khoi_loi', 'thi', 'hon']; // loại "luyện" (dùng "Chất luyện" thay cho "Huyết mạch")
  var HUYET_MACH = ['', 'Phàm huyết', 'Linh huyết', 'Dị huyết', 'Chân huyết', 'Thần huyết', 'Thánh huyết'];
  var CHAT_LUYEN = ['', 'Hạ', 'Trung', 'Thượng', 'Cực', 'Hoàn mỹ', 'Thông thần'];
  var HUYET_MACH_MAX = 6;
  var GIAI = ['Vô', 'Nhất', 'Nhị', 'Tam', 'Tứ', 'Ngũ'];
  var KY = ['sơ kỳ', 'trung kỳ', 'hậu kỳ', 'đại viên mãn'];
  var THUONG_SONG = ['Lành lặn', 'Thương nhẹ', 'Thương nặng', 'Trọng thương', 'Hấp hối'];
  var THUONG_LUYEN = ['Nguyên vẹn', 'Sứt mẻ', 'Hư hại', 'Hư hại nặng', 'Vỡ nát'];
  var NGU_LUC_NEN = [6, 8, 10, 13, 14, 16];           // bảng ngự lực theo huyết mạch của game

  // Badge phẩm chất ngắn (1 chữ; 2 bậc cao của chất luyện giữ 2 chữ).
  var HUYET_MACH_NGAN = ['', 'Phàm', 'Linh', 'Dị', 'Chân', 'Thần', 'Thánh'];
  var CHAT_LUYEN_NGAN = ['', 'Hạ', 'Trung', 'Thượng', 'Cực', 'Hoàn mỹ', 'Thông thần'];
  var KY_NGAN = ['sơ', 'trung', 'hậu', 'viên mãn'];

  // --- Cắn nuốt / Nâng dòng / Tẩy dòng ngự linh ---
  var DONG_TOI_DA = 4;          // số dòng tối đa của một con (game: 4)
  var DONG_BAC_GOP_TOI_DA = 3;  // cắn nuốt: gộp dòng cùng bậc chỉ lên tới bậc 3 (Thiên), như game
  var DONG_BAC_NANG_TOI_DA = 4; // Nâng dòng (2.0.0): lên tới bậc 4 (Tiên)
  var CHIEU_BAC_TOI_DA = 3;     // bậc chiêu tối đa (game: 3)
  var TEN_BAC_DONG = ['Hoàng', 'Huyền', 'Địa', 'Thiên', 'Tiên'];
  var TEN_BAC_DONG_XAU = ['Nhẹ', 'Vừa', 'Nặng'];
  // id → [tên, nhóm, bậc cố định]
  var DONG = {
    might: ['Cường công', 'attack'], tough: ['Thiết bì', 'attack'], agile: ['Linh mẫn', 'attack'], vanguard: ['Tiên phong', 'attack'],
    executioner: ['Truy sát', 'attack'], counter_element: ['Khắc hệ', 'attack'], bloodrage: ['Cuồng huyết', 'attack'],
    double_strike: ['Liên kích', 'attack'], mana_drain: ['Đoạt linh', 'attack'], venom: ['Thâm độc', 'attack'],
    regen: ['Hồi phục nhanh', 'defense'], resolve: ['Kiên tâm', 'defense'], pressure_ward: ['Phá áp', 'defense'],
    unyielding: ['Bất khuất', 'defense', 2], pack: ['Bầy đàn', 'build'], lone_wolf: ['Cô lang', 'build'], loyal: ['Trung thành', 'build'],
    attune: ['Tương thông', 'build'], guardian: ['Hộ chủ', 'build'], sync: ['Đồng tâm', 'build'], glutton: ['Phàm ăn', 'growth'],
    gifted: ['Thiên phú', 'growth'], treasure: ['Tầm bảo', 'growth'], insight: ['Ngộ tính', 'growth', 2], essence: ['Tinh hoa', 'growth', 3],
    devour: ['Thôn phệ', 'growth', 3], sovereign: ['Vương giả', 'attack', 4], prodigy: ['Thiên tư', 'growth', 4], bloodline: ['Huyết mạch', 'growth', 4],
    timid: ['Nhát gan', 'bad'], frail: ['Yếu ớt', 'bad'], sluggish: ['Chậm chạp', 'bad'], fragile: ['Mỏng manh', 'bad'],
    unruly: ['Bất kham', 'bad'], picky: ['Biếng ăn', 'bad'], slow_heal: ['Chậm lành', 'bad'], dull: ['Ngu độn', 'bad']
  };
  var DAC_TINH = {
    giap_da: 'Thạch bì', hoi_sinh: 'Sinh sôi', tron_chay: 'Thoát độn', goi_bay: 'Hú bầy', phan_chan: 'Phản chấn', hut_huyet: 'Hút huyết',
    hu_anh: 'Hư ảnh', cuong_bao: 'Cuồng bạo', phan_than: 'Phân thân', niet_ban: 'Niết bàn', nguyen_to: 'Thân nguyên tố', tu_bao: 'Tự bạo',
    cau_vien: 'Cầu viện', ket_tran: 'Kết trận', kiem_y: 'Kiếm ý', bay_dan: 'Bầy đàn', ho_chu: 'Hộ chủ', dong_tam: 'Đồng tâm'
  };
  var DAC_TINH_CAM = ['goi_bay', 'cau_vien', 'phan_than', 'niet_ban', 'hoi_sinh', 'tu_bao', 'tron_chay']; // game cấm ngự linh mang

  // --- Mô tả (lấy từ dữ liệu game) ---
  // Giá trị dòng theo bậc (bảng gct của game) và câu mô tả ({v} = giá trị; true = phần trăm).
  var DONG_GIA_TRI = {
    might: [.05, .08, .12, .16, .22], tough: [.06, .1, .15, .2, .28], agile: [.06, .1, .15, .2, .28], vanguard: [.15, .2, .3, .4, .55],
    executioner: [.12, .18, .25, .35, .5], counter_element: [.08, .12, .18, .25, .35], bloodrage: [.12, .18, .25, .35, .5],
    double_strike: [.08, .12, .16, .22, .3], mana_drain: [.02, .03, .05, .07, .1], venom: [.05, .08, .12, .16, .22],
    regen: [.015, .02, .03, .04, .055], resolve: [.15, .25, .35, .5, .7], pressure_ward: [1, 1, 2, 2, 3], unyielding: [1],
    pack: [.03, .04, .06, .08, .11], lone_wolf: [.15, .22, .3, .4, .55], loyal: [.12, .18, .25, .35, .5], attune: [.008, .012, .018, .025, .035],
    guardian: [.1, .15, .2, .25, .35], sync: [.12, .18, .24, .3, .4], glutton: [.15, .25, .35, .5, .7], gifted: [.04, .06, .09, .12, .16],
    treasure: [.03, .05, .07, .1, .14], insight: [1], essence: [1], devour: [1], sovereign: [.15], prodigy: [.5], bloodline: [.15],
    timid: [.05, .1, .15], frail: [.06, .12, .18], sluggish: [.06, .12, .18], fragile: [.05, .1, .15], unruly: [.03, .06, .1],
    picky: [.15, .3, .45], slow_heal: [1.25, 1.5, 2], dull: [.04, .08, .12]
  };
  var DONG_MO_TA = {
    might: ['Sát thương +{v}.', true], tough: ['Khí huyết tối đa +{v}.', true], agile: ['Thân pháp +{v}.', true],
    vanguard: ['Hiệp đầu sát thương +{v}.', true], executioner: ['Đánh địch dưới 30% khí huyết: sát thương +{v}.', true],
    counter_element: ['Đánh địch mang hệ bị hệ của con khắc: sát thương +{v}.', true], bloodrage: ['Dưới 50% khí huyết: sát thương +{v}.', true],
    double_strike: ['{v} cơ hội đánh thêm một đòn bằng nửa sức.', true], mana_drain: ['Đánh trúng hút {v} linh lực tối đa của địch.', true],
    venom: ['Tỉ lệ gây hiệu ứng hại +{v}.', true], regen: ['Đầu lượt hồi {v} khí huyết tối đa; ngoài trận lành thương nhanh hơn.', true],
    resolve: ['Kháng khống chế {v}.', true], pressure_ward: ['Chịu uy áp như thể con cao hơn {v} tiểu cảnh giới.', false],
    unyielding: ['Mỗi trận một lần: trúng đòn chí mạng thì trụ lại với 1 khí huyết.'],
    pack: ['Mỗi con khác của chủ còn đứng: sát thương +{v}.', true], lone_wolf: ['Không con nào khác của chủ trên sân: sát thương và khí huyết +{v}.', true],
    loyal: ['Chủ dưới 30% khí huyết: sát thương +{v}.', true], attune: ['Khi con còn đứng, đầu mỗi lượt chủ hồi {v} linh lực tối đa.', true],
    guardian: ['Đòn nhắm riêng chủ: {v} cơ hội con đỡ thay.', true], sync: ['Chủ ra chiêu tấn công: {v} cơ hội con đánh theo một đòn nhẹ.', true],
    glutton: ['Tu vi nhận từ cho ăn và thôn phệ +{v}.', true], gifted: ['Tỉ lệ tiến hóa thành công +{v}.', true],
    treasure: ['Thắng trận: {v} cơ hội rơi thêm một vật.', true], insight: ['Mỗi lần lĩnh ngộ được chọn trong 4 thứ thay vì 3.'],
    essence: ['Con khác nuốt con này thì được chọn 2 thứ để lấy thay vì 1.'],
    devour: ['Nuốt được con ngự linh khác để lấy một dòng hoặc chiêu của nó, nuốt pháp khí để lấy chiêu.'],
    sovereign: ['Sát thương và khí huyết tối đa +{v}.', true], prodigy: ['Tu vi nhận từ mọi nguồn +{v}.', true],
    bloodline: ['Tiến hóa thành công: tỉ lệ tư chất tăng một bậc +{v}.', true],
    timid: ['Sát thương −{v}.', true], frail: ['Khí huyết tối đa −{v}.', true], sluggish: ['Thân pháp −{v}.', true],
    fragile: ['Sát thương phải chịu +{v}.', true], unruly: ['Mỗi lượt {v} cơ hội không nghe lệnh.', true],
    picky: ['Cho ăn: tu vi −{v}.', true], slow_heal: ['Thương thế lâu lành gấp {v} lần.', false], dull: ['Tỉ lệ tiến hóa thành công −{v}.', true]
  };
  var DAC_TINH_MO_TA = {
    giap_da: 'Chịu ít sát thương hơn từ đòn thường / thể tu, nhưng chịu thêm từ pháp thuật.',
    phan_chan: 'Phản lại một phần sát thương nhận từ đòn thường / thể tu.',
    hut_huyet: 'Hồi khí huyết theo một phần sát thương gây ra.',
    hu_anh: 'Hiệp lẻ có cơ hội né đòn đơn mục tiêu.',
    cuong_bao: 'Khí huyết thấp: sát thương tăng mạnh nhưng không dựng phòng thủ.',
    nguyen_to: 'Miễn hiệu ứng cùng hệ với mình, nhận thêm sát thương từ hệ khắc.',
    ket_tran: 'Nhiều con cùng mang đặc tính này còn đứng thì mỗi con nhận ít sát thương hơn.',
    kiem_y: 'Mỗi lượt ra đòn tích một tầng kiếm ý, mỗi tầng tăng sát thương; bị khống chế mất lượt thì tan.',
    bay_dan: 'Mỗi yêu thú khác cùng phe còn đứng cộng thêm sát thương.',
    ho_chu: 'Đòn nhắm riêng chủ: có cơ hội con đỡ thay.',
    dong_tam: 'Chủ ra chiêu tấn công: có cơ hội con đánh theo vào cùng mục tiêu.'
  };
  var TEN_HE = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', bang: 'Băng', phong: 'Phong', am: 'Ám', vo_sac: 'Vô sắc' };
  var TEN_DANG_CHIEU = { cong: 'Công', khong_che: 'Khống chế', thu: 'Thủ', hoi_phuc: 'Hồi phục' };
  var TEN_PHAM_VI = { all: 'toàn bộ địch', spread: 'lan sang bên cạnh', allies: 'cả phe ta' };
  var TEN_HIEU_UNG = {
    poison: 'Độc', burn: 'Đốt', bleed: 'Xuất huyết', mark: 'Ấn', empower: 'Cường', chill: 'Hàn khí', haste: 'Ngự phong', sunder: 'Phá giáp',
    decay: 'Tuyệt hồi', regen: 'Hồi xuân', shieldBreak: 'Phá thuẫn', cleanse: 'Tịnh hóa', endure: 'Bất khuất', detonate: 'Dẫn bạo', steal: 'Đoạt linh'
  };
  function phanTramNho(x) { return (Math.round(x * 1000) / 10).toString().replace('.', ',') + '%'; }
  function moTaDong(id, bac) {
    var m = DONG_MO_TA[id];
    if (!m) return '';
    if (!m[0].includes('{v}')) return m[0];
    var ds = DONG_GIA_TRI[id] || [0];
    var v = ds[Math.max(0, Math.min(ds.length - 1, Number(bac) || 0))];
    return m[0].replace('{v}', m[1] ? phanTramNho(v) : String(v).replace('.', ','));
  }
  function moTaDacTinh(id) { return DAC_TINH_MO_TA[id] || ''; }
  function moTaChieu(content, id) {
    var c = content.chieuDich && content.chieuDich.get ? content.chieuDich.get(id) : null;
    if (!c) return '';
    var p = [];
    if (c.dang) p.push(TEN_DANG_CHIEU[c.dang] || c.dang);
    if (c.he) p.push(TEN_HE[c.he] || c.he);
    p.push(TEN_PHAM_VI[c.scope] || (c.dang === 'thu' || c.dang === 'hoi_phuc' ? 'bản thân' : 'đơn mục tiêu'));
    if (c.uy != null) p.push('uy ' + String(c.uy).replace('.', ','));
    if (c.hoi) p.push('hồi ' + c.hoi + ' lượt');
    (c.effects || []).forEach(function (e) {
      var t = TEN_HIEU_UNG[e.kind] || e.kind;
      if (e.turns) t += ' ' + e.turns + ' lượt';
      if (e.chance != null && e.chance < 1) t += ' (' + Math.round(e.chance * 100) + '%)';
      p.push(t);
    });
    return p.join(' · ');
  }
  function moTaThu(content, loai, id, bac) {
    return loai === 'skill' ? moTaChieu(content, id) : loai === 'trait' ? moTaDacTinh(id) : moTaDong(id, bac);
  }

  // 2.0.0: lò nhận MỌI vật, kể cả Nghịch Thiên (phẩm 8) / Bất diệt (theo_kiep). Tag 'di_bao' của game gắn trên đúng mọi món
  // Nghịch Thiên (content 0.3.6h: 34/34 món phẩm 8, không món nào khác) nên KHÔNG chặn; chỉ còn chặn món nội bộ và đồ giả (fake_of).
  var TAG_CAM_THANH_PHAM = ['noi_bo'];
  // Bản cũ (≤ 1.4.0) tạo biến thể "(Dung Lô)" giá 0 không bán được; từ 1.5.0 mở bán lại (xem moBanBienTheCu).
  var GHI_CHU_MO_TA_CU = 'Luyện thành từ Vạn Tượng Dung Lô. Vật dung hợp mang dấu lò, không thể đem bán.';
  var TAT_CA = 'tat_ca';

  var TT = null;   // window.tuTien
  var MOD = null;  // modApi
  var dock = null;
  var loDangMo = null;

  var UI = {
    tab: 'vat', tabVat: 'don', tabNgu: 'ngu', moLichSu: false, moCachCap: null,
    lo: [], he: '', nl: '', phai: '', bo: '', loai: TAT_CA, pham: TAT_CA, tim: '', chiHopLe: false,
    loat: { nhom: '', so: 1, dh: {}, dhLien: {} },
    ngu: { chinh: '', phu: [] },
    nuot: { chinh: '', phu: [], chon: '', thay: '' },
    tay: { chinh: '', phu: [], chon: '' },
    nang: { chinh: '', phu: [], chon: '' },
    locNgu: { loai: TAT_CA, tim: '', tatCa: false },
    nguLien: { chinh: '', dich: 0, nhom: [], loai: TAT_CA },
    so: { loai: '', mo: '' }
  };

  /* ======================== Tiện ích chung ======================== */

  function phamCua(it) {
    var p = Math.round(Number(it && it.pham_cap != null ? it.pham_cap : 2)) || 2;
    return Math.max(1, Math.min(8, p));
  }
  function coTag(it, ds) {
    var t = it && Array.isArray(it.tag) ? it.tag : [];
    for (var i = 0; i < t.length; i++) if (ds.indexOf(t[i]) >= 0) return true;
    return false;
  }
  function tenLoai(id) { return TEN_LOAI[id] || id || 'Khác'; }
  function tenCanhGioi(n) { return TEN_CANH_GIOI[n] || ('Cảnh giới ' + n); }
  // 2.3.1: bỏ ràng buộc cảnh giới, mọi phẩm đều luyện được ở mọi cảnh giới.
  function yeuCauCanhGioi() { return 0; }
  function soDep(n) {
    try { return Number(n || 0).toLocaleString('vi-VN'); } catch (e) { return String(n); }
  }
  function thuTuLoai(l) { var i = THU_TU_LOAI.indexOf(l); return i < 0 ? 99 : i; }
  function chuThuong(s) {
    try { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); }
    catch (e) { return String(s || '').toLowerCase(); }
  }
  function loiCua(e) { return e && e.message ? e.message : String(e); }
  function coKhoa(obj, k) { return Object.prototype.hasOwnProperty.call(obj, k); }

  function biKhoa(nv, id) {
    return !!(nv && Array.isArray(nv.lockedItems) && nv.lockedItems.indexOf(id) >= 0);
  }
  // Số món không bận: trừ món đặt trên kinh mạch và món đang trang bị (chưa xét khóa).
  function soKhongBan(nv, id) {
    if (!nv || !nv.tuiDo) return 0;
    var co = Number(nv.tuiDo[id]) || 0;
    if (co <= 0) return 0;
    var manh = nv.kinhMach && Array.isArray(nv.kinhMach.manh) ? nv.kinhMach.manh : [];
    for (var i = 0; i < manh.length; i++) if (manh[i] && manh[i].item === id) co--;
    var tb = nv.trangBi || {};
    for (var k in tb) if (coKhoa(tb, k) && tb[k] === id) { co--; break; }
    return Math.max(0, co);
  }
  function soRanh(nv, id) { return biKhoa(nv, id) ? 0 : soKhongBan(nv, id); }

  function lyDoCamVat(it) {
    if (!it || !it.loai || !TEN_LOAI[it.loai]) return 'Vật này không dung hợp được.';
    if (it.fake_of || coTag(it, TAG_CAM_THANH_PHAM)) return 'Đồ giả / vật nội bộ không thể dung hợp.';
    return '';
  }
  function hopLeNguyenLieu(it, loai, pham) {
    return !!it && it.loai === loai && phamCua(it) === pham && !lyDoCamVat(it);
  }
  // Thành phẩm: vật gốc (id không có '~'), không giả / nội bộ. Giá > 0 chỉ bắt với vật thường (Nghịch Thiên / Bất diệt bỏ điều kiện này).
  function hopLeThanhPham(it, loai, pham) {
    return !!it && typeof it.id === 'string' && it.id.indexOf('~') < 0 &&
      it.loai === loai && phamCua(it) === pham && !it.fake_of &&
      (Number(it.gia) > 0 || pham >= PHAM_MAX || !!it.theo_kiep) && !coTag(it, TAG_CAM_THANH_PHAM);
  }
  // Phẩm thành phẩm của nguyên liệu phẩm p: p + 1, Nghịch Thiên ra Nghịch Thiên (khác món).
  function phamRaCua(p) { return Math.min(PHAM_MAX, p + 1); }

  /* ---- Hạng đồ (game 0.3.5): Hạ / Trung / Thượng ---- */
  // Game ghi hạng vào id: đan / phù / trận bàn "id~low" (Hạ), "id" (Trung), "id~top" (Thượng);
  // pháp khí mỗi món 1 id "id~" + l|m|t + 4 ký tự base36. Id không có hậu tố hạng (biến thể mod, túi nâng "~s1") là Trung.
  // content.items.get(id có hạng) của game trả về bản đã tính hạng; forEach chỉ duyệt vật gốc.
  var TEN_HANG = { low: 'Hạ', mid: 'Trung', high: 'Thượng' };
  var MA_HANG_KHI = { low: 'l', mid: 'm', high: 't' };
  function idGoc(id) { id = String(id); var i = id.indexOf('~'); return i < 0 ? id : id.slice(0, i); }
  function hangCua(id) {
    id = String(id);
    var i = id.indexOf('~');
    if (i < 0) return 'mid';
    var h = id.slice(i + 1).split('~')[0];
    if (h === 'low') return 'low';
    if (h === 'top') return 'high';
    var m = /^([lmt])[0-9a-z]{4}$/.exec(h);
    return m ? { l: 'low', m: 'mid', t: 'high' }[m[1]] : 'mid';
  }
  function laThuong(id) { return hangCua(id) === 'high'; }
  function soDuong(x) { return typeof x === 'number' && x > 0; }
  function coSoDuongSau(x) {
    if (soDuong(x)) return true;
    if (!x || typeof x !== 'object') return false;
    for (var k in x) if (coKhoa(x, k) && coSoDuongSau(x[k])) return true;
    return false;
  }
  // Nhóm chia hạng của vật GỐC, chép đúng luật game: 'pill' | 'talisman' | 'plate' | 'gear' | '' (không chia hạng).
  function nhomHang(it) {
    if (!it || it.pham_cap === 8 || it.thuoc) return '';
    var dung = Array.isArray(it.dung) ? it.dung : [], dp = it.dot_pha || {}, tr = it.tran || {};
    switch (it.loai) {
      case 'dan_duoc':
        if (dp.pham) return '';
        return soDuong(dp.ti_le) || soDuong(dp.tam_ma) || soDuong(tr.khi_huyet) || soDuong(tr.linh_luc) || soDuong(it.tu_luyen && it.tu_luyen.toc_do) ||
          dung.some(function (m) { return m && (soDuong(m.tu_vi) || soDuong(m.heal) || (typeof m.tam_ma === 'number' && m.tam_ma < 0)); }) ? 'pill' : '';
      case 'phu_luc':
        return soDuong(tr.chieu && tr.chieu.uy) || soDuong(tr.thuan) ||
          dung.some(function (m) { return m && m.dung_truyen_tong_phu && soDuong(m.dung_truyen_tong_phu.tam); }) ? 'talisman' : '';
      case 'tran_ban': return it.tran_phap && it.tran_phap.kieu !== 'truyen_tong' ? 'plate' : '';
      case 'phap_khi': return soDuong(it.chieu && it.chieu.uy) || soDuong(it.linh_luc) || coSoDuongSau(it.bi_dong) ? 'gear' : '';
      default: return '';
    }
  }
  // Id của vật gốc ở hạng cho trước (vật không chia hạng thì trả id gốc). rand(): số [0,1) để sinh hậu tố pháp khí.
  // tranh: object id đã có (vd túi đồ) để không trùng hậu tố pháp khí.
  function idTheoHang(content, gocId, hang, rand, tranh) {
    var it = content.items.get(gocId), nh = nhomHang(it);
    if (!nh || hang === 'mid') return gocId;
    if (nh !== 'gear') return gocId + (hang === 'low' ? '~low' : '~top');
    for (var i = 0; i < 20; i++) {
      var id = gocId + '~' + MA_HANG_KHI[hang] + Math.floor(rand() * 1679616).toString(36).padStart(4, '0');
      if (!tranh || !coKhoa(tranh, id)) return id;
    }
    return gocId;
  }
  // Huy hiệu hạng nhỏ góc ô vật (▲ Thượng xanh, ▼ Hạ đỏ); Trung không hiện.
  function dauHang(doc, id) {
    var h = hangCua(id);
    if (h === 'mid') return null;
    var s = el(doc, 'span', 'vtdl-hang-do ' + (h === 'high' ? 'thuong' : 'ha'), h === 'high' ? '▲' : '▼');
    s.title = 'Hạng ' + TEN_HANG[h];
    return s;
  }

  var cacheKho = {};
  // he: lọc theo hệ (định hướng thành phẩm); bỏ trống = mọi hệ.
  // Định hướng ngự linh: chỉ ra công pháp / pháp khí ngự linh của loại đã chọn (trường ngu_linh.loai của vật).
  var NGU_LINH_DH = { thu: ['thu', 'linh_thu'], khoi_loi: ['khoi_loi'], hon: ['hon'], thi: ['thi'], trung: ['trung'] };
  var TEN_NGU_LINH_DH = { thu: 'Thú', khoi_loi: 'Khôi lỗi', hon: 'Hồn', thi: 'Thi', trung: 'Trùng' };
  function coDinhHuongNl(loai) { return loai === 'cong_phap' || loai === 'phap_khi'; }
  function nlCuaVat(it) {
    var l = it && it.ngu_linh && it.ngu_linh.loai;
    if (!l) return '';
    for (var k in NGU_LINH_DH) if (NGU_LINH_DH[k].indexOf(String(l)) >= 0) return k;
    return '';
  }
  // Kho thành phẩm của loại × phẩm, lọc theo định hướng dh = { he, nl, phai, bo } (trường trống = không lọc; bỏ dh = cả kho).
  function khoThanhPham(content, loai, pham, dh) {
    var key = loai + ':' + pham;
    if (!(cacheKho[key] && cacheKho[key].src === content.items)) {
      var ids0 = [];
      content.items.forEach(function (it) { if (hopLeThanhPham(it, loai, pham)) ids0.push(it.id); });
      ids0.sort();
      cacheKho[key] = { src: content.items, ids: ids0 };
    }
    var ids = cacheKho[key].ids;
    if (!coDh(dh)) return ids;
    var ph = dh.phai ? dsPhai(content).theoId[dh.phai] : null, b = dh.bo ? dsBo(content).theoId[dh.bo] : null;
    if ((dh.phai && !ph) || (dh.bo && !b)) return [];
    return ids.filter(function (id) {
      var it = content.items.get(id);
      if (!it) return false;
      if (dh.he && !(Array.isArray(it.he) && it.he.indexOf(dh.he) >= 0)) return false;
      if (dh.nl && nlCuaVat(it) !== dh.nl) return false;
      if (dh.cd && !congDungCua(it)[dh.cd]) return false;
      if (ph && !khopPhai(it, ph)) return false;
      if (b && !b.coMon[id]) return false;
      return true;
    });
  }

  /* ---- Định hướng Phái / Bộ (2.0.0): đọc LÚC CHẠY từ content.schools / content.itemSets (game thêm là tự có) ---- */
  function dsTuNguon(s) {
    if (!s) return [];
    if (Array.isArray(s)) return s;
    if (typeof s.values === 'function') return Array.from(s.values());
    return Object.keys(s).map(function (k) { return s[k]; });
  }
  function mang(v) { return Array.isArray(v) ? v : v == null || v === '' ? [] : [v]; }
  function giaoNhau(a, b) {
    a = mang(a); b = mang(b);
    for (var i = 0; i < a.length; i++) if (b.indexOf(a[i]) >= 0) return true;
    return false;
  }
  // Phái phụ: game có đồ nhưng chưa có phái trong content.schools. Phái game nào lọc trùng (cùng khóa, có giao) thì bỏ phái phụ.
  var PHAI_PHU = [
    { id: 'x.curse', ten: 'Chú sư', loc: { tag: ['curse'] } },
    { id: 'x.dao', ten: 'Đao', loc: { vu_khi: ['dao'], tag: ['blade'] } },
    { id: 'x.am_khi', ten: 'Ám khí', loc: { vu_khi: ['am_khi'], tag: ['hidden_weapon'] } },
    { id: 'x.trong_binh', ten: 'Trọng binh', loc: { vu_khi: ['trong_binh'], tag: ['heavy_weapon'] } }
  ];
  // Món khớp phái: bất kỳ khóa nào trong loc giao với trường cùng tên của vật (tag, he, vu_khi...), hoặc ngu_linh của phái
  // chứa loại ngự linh của vật (Ngự thú sư 'thu' khớp cả 'linh_thu' như NGU_LINH_DH).
  function khopPhai(it, ph) {
    if (!it || !ph) return false;
    var loc = ph.loc || {};
    for (var k in loc) if (coKhoa(loc, k) && giaoNhau(loc[k], it[k])) return true;
    var nl = mang(ph.ngu_linh), l = it.ngu_linh && it.ngu_linh.loai;
    return !!(nl.length && l && (nl.indexOf(String(l)) >= 0 || nl.indexOf(nlCuaVat(it)) >= 0));
  }
  var nhoPhai = { src: null, ds: null, theoId: null };
  function dsPhai(content) {
    var src = content && content.schools;
    if (nhoPhai.ds && nhoPhai.src === src) return nhoPhai;
    var ds = [], theoId = {};
    if (src) {
      dsTuNguon(src).forEach(function (s) {
        if (!s || !s.id || !(s.loc || s.ngu_linh)) return;
        ds.push({ id: String(s.id), ten: String(s.ten || s.id), ta: s.duong === 'ta', loc: s.loc || {}, ngu_linh: mang(s.ngu_linh) });
      });
      PHAI_PHU.forEach(function (p) {
        var trung = ds.some(function (s) {
          for (var k in p.loc) if (coKhoa(p.loc, k) && giaoNhau(p.loc[k], s.loc[k])) return true;
          return false;
        });
        if (!trung) ds.push({ id: p.id, ten: p.ten, ta: false, loc: p.loc, ngu_linh: [] });
      });
    }
    ds.forEach(function (p) { theoId[p.id] = p; });
    nhoPhai = { src: src, ds: ds, theoId: theoId };
    return nhoPhai;
  }
  var nhoBo = { src: null, ds: null, theoId: null };
  function dsBo(content) {
    var src = content && content.itemSets;
    if (nhoBo.ds && nhoBo.src === src) return nhoBo;
    var ds = [], theoId = {};
    dsTuNguon(src).forEach(function (b) {
      if (!b || !b.id || !Array.isArray(b.mon) || !b.mon.length) return;
      var o = { id: String(b.id), ten: String(b.ten || b.id), mon: b.mon.map(String), coMon: {},
        bac: Object.keys(b.bac || {}).map(Number).filter(function (n) { return n > 0; }).sort(function (x, y) { return x - y; }) };
      o.mon.forEach(function (m) { o.coMon[m] = 1; });
      ds.push(o);
      theoId[o.id] = o;
    });
    nhoBo = { src: src, ds: ds, theoId: theoId };
    return nhoBo;
  }
  // Vật gốc đang có trong túi: { idGoc: 1 } (so tiến độ bộ, ưu tiên món bộ còn thiếu).
  function gocTrongTui(nv) {
    var o = {};
    Object.keys((nv && nv.tuiDo) || {}).forEach(function (id) { if (Number(nv.tuiDo[id]) > 0) o[idGoc(id)] = 1; });
    return o;
  }
  function soMonBoCo(b, gocTui) { return b.mon.filter(function (m) { return gocTui[m]; }).length; }

  /* ---- Định hướng Công dụng (2.1.0): chỉ công pháp / pháp khí, một món có thể thuộc nhiều nhóm ---- */
  // [tên, icon game, màu (biến CSS game)]
  var CONG_DUNG = {
    cong: ['Tấn công', 'blade', 'var(--chu-do)'],
    khong_che: ['Khống chế', 'bind', 'color-mix(in srgb,var(--he-loi) 70%,var(--muc))'],
    thu: ['Tạo khiên', 'shield', 'color-mix(in srgb,var(--he-thuy) 70%,var(--muc))'],
    hoi_phuc: ['Hồi máu', 'heart', 'var(--ngoc-luc)'],
    lan: ['Đánh lan', 'layers', 'var(--cam-do)'],
    dot: ['Độc / đốt / chảy máu', 'flame', 'color-mix(in srgb,var(--he-hoa) 70%,var(--muc))'],
    nap_ma: ['Nạp ma niệm', 'moon', 'color-mix(in srgb,var(--he-am) 85%,var(--muc))'],
    dot_ma: ['Đốt ma niệm', 'fire', 'color-mix(in srgb,var(--chu-do) 70%,var(--he-loi))'],
    bi_dong: ['Bị động', 'orbit', 'var(--muc-nhat)'],
    tu_luyen: ['Tăng tu luyện', 'hourglass', 'var(--vang-kim)']
  };
  var KIND_DOT = ['poison', 'burn', 'bleed', 'decay'];
  var nhoCd = { src: null, m: null };
  function congDungCua(it) {
    if (!it) return {};
    var src = TT && TT.content && TT.content.items;
    if (nhoCd.src !== src) nhoCd = { src: src, m: Object.create(null) };
    if (it.id && nhoCd.m[it.id]) return nhoCd.m[it.id];
    var o = {}, cs = it.chieu ? [].concat(it.chieu) : [];
    if (!cs.length) o.bi_dong = 1;
    cs.forEach(function (c) {
      if (!c) return;
      var ef = Array.isArray(c.effects) ? c.effects : [];
      var coKind = function (ds) { return ef.some(function (e) { return e && ds.indexOf(e.kind) >= 0; }); };
      if (c.dang === 'cong') o.cong = 1;
      if (c.dang === 'khong_che') o.khong_che = 1;
      if (c.dang === 'thu' || c.shieldTurns) o.thu = 1;
      if (c.dang === 'hoi_phuc' || coKind(['regen'])) o.hoi_phuc = 1;
      if (c.scope === 'spread' || c.scope === 'all') o.lan = 1;
      if (coKind(KIND_DOT)) o.dot = 1;
      // chieu.nap / chieu.dot: số ma niệm chiêu NẠP / ĐỐT (không phải sát thương theo thời gian).
      if (Number(c.nap) > 0) o.nap_ma = 1;
      if (Number(c.dot) > 0) o.dot_ma = 1;
    });
    if (it.bi_dong && Number(it.bi_dong.toc_do) > 0) o.tu_luyen = 1;
    if (it.id) nhoCd.m[it.id] = o;
    return o;
  }

  var KHOA_DH = ['he', 'nl', 'cd', 'phai', 'bo'];
  function dhCua(S) { S = S || {}; return { he: S.he || '', nl: S.nl || '', cd: S.cd || '', phai: S.phai || '', bo: S.bo || '' }; }
  function boQuaDh(dh, k) { var o = dhCua(dh); o[k] = ''; return o; }
  function coDh(dh) { return !!(dh && (dh.he || dh.nl || dh.cd || dh.phai || dh.bo)); }
  // Đọc + kiểm định hướng gửi vào action. Trả { dh } hoặc { loi }.
  function docDinhHuong(content, loai, opt) {
    var dh = dhCua(opt && {
      he: opt.he ? String(opt.he) : '', nl: opt.nl ? String(opt.nl) : '', cd: opt.cd ? String(opt.cd) : '',
      phai: opt.phai ? String(opt.phai) : '', bo: opt.bo ? String(opt.bo) : ''
    });
    if (dh.he && !TEN_HE[dh.he]) return { loi: 'Hệ định hướng không hợp lệ.' };
    if (dh.nl && (!NGU_LINH_DH[dh.nl] || !coDinhHuongNl(loai))) return { loi: 'Định hướng ngự linh không hợp lệ.' };
    if (dh.cd && (!coKhoa(CONG_DUNG, dh.cd) || !coDinhHuongNl(loai))) return { loi: 'Công dụng định hướng không hợp lệ.' };
    if (dh.phai && !dsPhai(content).theoId[dh.phai]) return { loi: 'Phái định hướng không hợp lệ.' };
    if (dh.bo && !dsBo(content).theoId[dh.bo]) return { loi: 'Bộ định hướng không hợp lệ.' };
    return { dh: dh };
  }
  // " hệ Hỏa · ngự Thú · Kiếm tu · bộ X" (chuỗi trống nếu không định hướng).
  function moTaDh(content, dh) {
    if (!coDh(dh)) return '';
    var p = [];
    if (dh.he) p.push('hệ ' + TEN_HE[dh.he]);
    if (dh.nl) p.push('ngự ' + TEN_NGU_LINH_DH[dh.nl]);
    if (dh.cd) p.push(CONG_DUNG[dh.cd][0].toLowerCase());
    if (dh.phai) p.push((dsPhai(content).theoId[dh.phai] || {}).ten || dh.phai);
    if (dh.bo) p.push('bộ ' + ((dsBo(content).theoId[dh.bo] || {}).ten || dh.bo));
    return ' ' + p.join(' · ');
  }

  /* ---- Sổ (bộ sưu tập, xuyên kiếp) ---- */
  // 2.0.0: bỏ điểm / đổi điểm. Sổ chỉ ghi món đã ra từ lò vật phẩm. Dữ liệu điểm cũ (diemTong, diemDung, boDaThuong) để nguyên trong meta.
  // Sổ lưu id rút gọn (bỏ tiền tố 'item.') để gói dữ liệu nhỏ: ~1.600 món × ~20 byte ≈ 33 KB (meta và bản sao trong kiếp mỗi nơi 1 lần).
  function khoaSo(id) { id = String(id); return id.indexOf('item.') === 0 ? id.slice(5) : id; }
  function coTrongSo(so, id) { return !!(so && so[khoaSo(id)]); }
  // Chỉ mục mọi bộ (loại × phẩm ra 2..8) lò vật phẩm ra được, cache theo content.items như khoThanhPham.
  // Bỏ bộ không có nguyên liệu hợp lệ ở phẩm dưới (không thể luyện ra); bộ Nghịch Thiên còn ra được từ 2 món Nghịch Thiên (cần ≥ 2 món).
  var cacheSo = { src: null, v: null };
  function chiMucSo(content) {
    if (cacheSo.src === content.items && cacheSo.v) return cacheSo.v;
    var coNl = {}, coRa = {};
    content.items.forEach(function (it) {
      if (!it || !TEN_LOAI[it.loai]) return;
      var p = phamCua(it);
      if (hopLeNguyenLieu(it, it.loai, p)) coNl[it.loai + ':' + p] = true;
      if (p >= 2 && hopLeThanhPham(it, it.loai, p)) coRa[it.loai + ':' + p] = true;
    });
    var bo = {}, ds = [], tong = 0, theoLoai = {};
    Object.keys(coRa).forEach(function (key) {
      var i = key.lastIndexOf(':'), loai = key.slice(0, i), pham = Number(key.slice(i + 1));
      var ids = khoThanhPham(content, loai, pham);
      if (!ids.length) return;
      if (!coNl[loai + ':' + (pham - 1)] && !(pham >= PHAM_MAX && ids.length >= 2)) return;
      bo[key] = { key: key, loai: loai, pham: pham, ids: ids };
      ds.push(key);
      (theoLoai[loai] = theoLoai[loai] || []).push(key);
      tong += ids.length;
    });
    ds.sort(function (a, b) { return thuTuLoai(bo[a].loai) - thuTuLoai(bo[b].loai) || bo[a].pham - bo[b].pham; });
    Object.keys(theoLoai).forEach(function (l) { theoLoai[l].sort(function (a, b) { return bo[a].pham - bo[b].pham; }); });
    cacheSo = { src: content.items, v: { bo: bo, ds: ds, tong: tong, theoLoai: theoLoai } };
    return cacheSo.v;
  }
  // Tên đã bỏ dấu / chữ thường, cache theo content.items (ô tìm gõ mỗi phím lọc ~2.300 món).
  var cacheTen = { src: null, m: null };
  function tenTim(content, id) {
    if (cacheTen.src !== content.items) cacheTen = { src: content.items, m: Object.create(null) };
    var v = cacheTen.m[id];
    if (v === undefined) { var it = content.items.get(id); v = cacheTen.m[id] = chuThuong(it ? it.ten : ''); }
    return v;
  }

  /* ---- Nhật ký, dữ liệu kiếp / xuyên kiếp ---- */
  var NHAT_KY_TOI_DA = 50;
  function ghiNhatKy(d, run, loai, text, thanh, pham) {
    d.nhatKy = Array.isArray(d.nhatKy) ? d.nhatKy : [];
    d.nhatKy.unshift({ n: Math.floor(Number(run.nam) || 0), k: loai, t: text, ok: !!thanh, p: pham || 0 });
    if (d.nhatKy.length > NHAT_KY_TOI_DA) d.nhatKy.length = NHAT_KY_TOI_DA;
  }
  // Game chỉ lưu dữ liệu kiếp (run) sau mỗi hành động của mod; dữ liệu xuyên kiếp (meta) chỉ được ghi khi hết kiếp / sang kiếp mới.
  // Nên dữ liệu xuyên kiếp (cài đặt, sổ) được chép thêm vào dữ liệu kiếp (metaSao) và luôn gộp.
  // Số lần khai nằm ở d.lo.soLan trong dữ liệu kiếp (d.lo.capLo của bản ≤ 1.18 để nguyên, không dùng).
  // capLo / soLan cũ trong meta (≤ 1.15.0) bỏ khi ghi meta. Sổ: so / boDaThuong gộp = hợp (chỉ thêm, không bớt).
  var KHOA_TAP = ['so', 'boDaThuong'];
  var KHOA_BO_META = ['capLo', 'soLan'];
  // Điểm của bản ≤ 1.18 (không dùng nữa): giữ số lớn nhất giữa meta và bản sao trong kiếp để không mất nếu người chơi quay về bản cũ.
  var KHOA_DIEM_CU = ['diemTong', 'diemDung'];

  function hopTap(a, b) {
    if (!a && !b) return undefined;
    var o = {}, k;
    if (a) for (k in a) if (coKhoa(a, k) && a[k]) o[k] = 1;
    if (b) for (k in b) if (coKhoa(b, k) && b[k]) o[k] = 1;
    return o;
  }
  function soKhoa(o) { var n = 0; if (o) for (var k in o) if (coKhoa(o, k)) n++; return n; }
  function gopMeta(m, sao) {
    m = m || {}; sao = sao || {};
    // Chép nông (sổ có thể ~1.600 khóa: tránh JSON.parse(JSON.stringify) mỗi lần gộp); trường lồng khác vẫn chép sâu.
    var r = {};
    for (var k in m) {
      if (!coKhoa(m, k) || KHOA_TAP.indexOf(k) >= 0 || KHOA_BO_META.indexOf(k) >= 0) continue;
      r[k] = m[k] && typeof m[k] === 'object' ? saoChep(m[k]) : m[k];
    }
    if (typeof sao.tuKiemTra === 'boolean') r.tuKiemTra = sao.tuKiemTra;
    KHOA_DIEM_CU.forEach(function (t) { if (Number(sao[t]) > (Number(r[t]) || 0)) r[t] = Number(sao[t]); });
    KHOA_TAP.forEach(function (t) { var h = hopTap(m[t], sao[t]); if (h) r[t] = h; });
    return r;
  }
  function metaGop(ctx) { var d = null; try { d = ctx.data(); } catch (e) { d = null; } return gopMeta(ctx.metaData(), d && d.metaSao); }
  // Đẩy bản gộp về meta (nếu meta đang thấp hơn) và chép lại vào d.metaSao.
  function dongBoMeta(ctx, d) {
    try {
      var m0 = ctx.metaData() || {}, m = gopMeta(m0, d && d.metaSao);
      var doiSo = KHOA_TAP.some(function (t) { return soKhoa(m[t]) !== soKhoa(m0[t]); }) ||
        KHOA_DIEM_CU.some(function (t) { return m[t] !== m0[t]; });
      if (KHOA_BO_META.some(function (t) { return coKhoa(m0, t); }) || (typeof m.tuKiemTra === 'boolean' && m0.tuKiemTra !== m.tuKiemTra) || doiSo) ctx.setMetaData(m);
      if (d) {
        d.metaSao = { tuKiemTra: typeof m.tuKiemTra === 'boolean' ? m.tuKiemTra : undefined };
        KHOA_TAP.forEach(function (t) { if (m[t]) d.metaSao[t] = hopTap(m[t]); });
        KHOA_DIEM_CU.forEach(function (t) { if (m[t] != null) d.metaSao[t] = m[t]; });
      }
    } catch (e) { /* bỏ qua */ }
  }
  // Ghi sổ các món vừa ra từ lò vật phẩm (chưa có thì thêm). Trả { moi: [id], bo: [{ key, loai, pham }] } (bo = bộ vừa đủ).
  function ghiSo(ctx, content, ds) {
    var kq = { moi: [], bo: [] };
    try {
      var m = metaGop(ctx), so = m.so || {}, doi = false;
      (ds || []).forEach(function (id) {
        var it = content.items.get(id);
        if (!it || coTrongSo(so, id)) return;
        var p = phamCua(it);
        so[khoaSo(id)] = 1;
        doi = true;
        kq.moi.push(id);
        var bo = khoThanhPham(content, it.loai, p);
        if (bo.length && bo.every(function (x) { return coTrongSo(so, x); })) kq.bo.push({ key: it.loai + ':' + p, loai: it.loai, pham: p });
      });
      if (doi) { m.so = so; ctx.setMetaData(m); }
    } catch (e) { try { MOD.log('Lỗi ghi sổ: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ } }
    return kq;
  }
  // Bản chép dữ liệu kiếp để hành động sửa; bảo đảm có d.lo (gọi ĐẦU mỗi hành động, trước khi metaSao bị ghi lại).
  function layData(ctx) {
    var d = saoChep(ctx.data());
    if (!d.lo) d.lo = { soLan: 0 };
    return d;
  }
  // Cộng 1 lần khai lò (của kiếp này).
  function tangSoLan(d) {
    d.lo = d.lo || { soLan: 0 };
    d.lo.soLan = (Number(d.lo.soLan) || 0) + 1;
  }

  function demTheoId(ids) {
    var m = {};
    for (var i = 0; i < ids.length; i++) m[ids[i]] = (m[ids[i]] || 0) + 1;
    return m;
  }

  // Vật bỏ lò được của một nhóm (loại + phẩm), rẻ nhất trước. Dùng chung cho UI và hành động (khớp nhau).
  function nguyenLieuNhom(nv, content, loai, pham) {
    var ds = [];
    if (!nv || !nv.tuiDo) return ds;
    Object.keys(nv.tuiDo).forEach(function (id) {
      var it = content.items.get(id);
      // 2.0.1: đồ hạng Thượng dùng như mọi hạng khác (Tự xếp, Hàng loạt, Liên hoàn đều lấy).
      if (!hopLeNguyenLieu(it, loai, pham)) return;
      var r = soRanh(nv, id);
      if (r > 0) ds.push({ id: id, it: it, ranh: r });
    });
    ds.sort(function (a, b) {
      return (Number(a.it.gia) || 0) - (Number(b.it.gia) || 0) ||
        String(a.it.ten).localeCompare(String(b.it.ten), 'vi') || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    });
    return ds;
  }
  function layRe(ds, so) {
    var out = [];
    for (var i = 0; i < ds.length && out.length < so; i++) {
      for (var c = 0; c < ds[i].ranh && out.length < so; c++) out.push(ds[i].id);
    }
    return out;
  }

  function docData(run) { return run && run.modData ? run.modData[MOD_ID] : undefined; }
  function saoChep(o) { return o ? JSON.parse(JSON.stringify(o)) : {}; }
  // Số lần khai lò của kiếp (mọi thẻ).
  function soLanKhai(d) { return Number(d && d.lo && d.lo.soLan) || 0; }

  // --- Ngự linh ---
  function laLuyen(f) { return LOAI_LUYEN.indexOf(f && f.kind) >= 0; }
  function tenHuyetMach(f, apt) {
    var a = Math.max(1, Math.min(HUYET_MACH_MAX, Math.round(apt == null ? f.aptitude : apt) || 1));
    return laLuyen(f) ? 'Chất luyện ' + CHAT_LUYEN[a] : HUYET_MACH[a];
  }
  function tenGiai(realm, stage) {
    var r = Math.max(0, Math.min(GIAI.length - 1, Number(realm) || 0));
    var s = Math.max(0, Math.min(KY.length - 1, Number(stage) || 0));
    return GIAI[r] + ' giai ' + KY[s];
  }
  function tenThuong(f) {
    var lv = f && f.injury ? Number(f.injury.level) || 0 : 0;
    return (laLuyen(f) ? THUONG_LUYEN : THUONG_SONG)[Math.max(0, Math.min(4, lv))];
  }
  function tenNguLinh(content, f) {
    if (f.name) return String(f.name);
    var e = content.enemies && content.enemies.get ? content.enemies.get(f.template) : null;
    return (e && e.ten) || String(f.template);
  }
  function tenGiong(content, f) {
    var e = content.enemies && content.enemies.get ? content.enemies.get(f.template) : null;
    return (e && e.ten) || String(f.template);
  }
  // Ngự lực ước tính theo công thức của game (chưa tính phần giảm từ tâm pháp / bảo vật).
  function uocNguLuc(f, canhGioiChu, apt, realm) {
    var a = Math.max(1, Math.min(HUYET_MACH_MAX, Math.round(apt == null ? f.aptitude : apt) || 1));
    var r = (Number(canhGioiChu) || 0) - (realm == null ? Number(f.realm) || 0 : realm);
    var hs = r >= 0 ? Math.pow(0.6, r) : Math.pow(1.5, -r);
    var v = NGU_LUC_NEN[a - 1] * hs * (f.kind === 'linh_thu' ? 1.33 : 1);
    return Math.max(2, Math.round(v));
  }
  function dangTheoBen(nv, id) {
    return nv.petSlot === id || (Array.isArray(nv.familiarSlots) && nv.familiarSlots.indexOf(id) >= 0);
  }
  // 2.0.0: con hiến tế chỉ cần CÙNG LOẠI (kind), huyết mạch / giống / giai bất kỳ.
  function cungLoai(a, b) { return !!a && !!b && a.kind === b.kind; }
  function mucThuong(f) { return f && f.injury ? Number(f.injury.level) || 0 : 0; }
  // Con đang suy yếu (bị thương) không làm con chính được, phải tu bổ trước.
  function lyDoBiThuong(f) {
    return mucThuong(f) > 0 ? tenNguLinhNgan(f) + ' đang ' + tenThuong(f).toLowerCase() + ', cần tu bổ trước.' : '';
  }
  function lyDoKhongLamChinh(f) {
    if (mucThuong(f) > 0) return lyDoBiThuong(f);
    if (Math.round(Number(f.aptitude) || 1) >= HUYET_MACH_MAX) return tenHuyetMach(f) + ' đã tột đỉnh.';
    return '';
  }
  function tenNguLinhNgan(f) { try { return tenNguLinh(TT.content, f); } catch (e) { return 'Con này'; } }
  // Gỡ 1 con khỏi ngự linh đại, khế vị, theo bên (như khi thả đi).
  function goNguLinh(nv, id) {
    nv.familiars = (nv.familiars || []).filter(function (x) { return x && x.id !== id; });
    if (nv.petSlot === id) nv.petSlot = null;
    if (Array.isArray(nv.familiarSlots)) nv.familiarSlots = nv.familiarSlots.filter(function (x) { return x !== id; });
  }
  function aptCua(f, apt) { return Math.max(1, Math.min(HUYET_MACH_MAX, Math.round(apt == null ? f.aptitude : apt) || 1)); }
  // Nhãn huyết mạch tô màu đúng bậc như game (class apt-N của game đặt biến --apt).
  function nhanHuyetMach(doc, f, apt) {
    var a = aptCua(f, apt);
    var b = el(doc, 'b', 'vtdl-apt apt-' + a, (laLuyen(f) ? CHAT_LUYEN_NGAN : HUYET_MACH_NGAN)[a]);
    b.title = tenHuyetMach(f, apt);
    return b;
  }
  // Badge màu chung. mau: giá trị CSS cho --apt (để trống = màu mực nhạt).
  function tag(doc, text, mau, title) {
    var s = el(doc, 'span', 'vtdl-apt vtdl-tag', text);
    if (mau) s.style.setProperty('--apt', mau);
    if (title) s.title = title;
    return s;
  }
  function mauPham(n) { return n > 1 ? 'var(--pham-' + Math.min(8, n) + ')' : ''; }
  // Tu vi ngắn: "Tam · trung".
  function tagTuVi(doc, realm, stage) {
    var r = Math.max(0, Math.min(GIAI.length - 1, Number(realm) || 0));
    var s = Math.max(0, Math.min(KY_NGAN.length - 1, Number(stage) || 0));
    return tag(doc, GIAI[r] + ' · ' + KY_NGAN[s], '', tenGiai(realm, stage));
  }
  // Bậc chiêu 1–3: màu theo phẩm Hoàng / Địa / Thiên.
  function tagBacChieu(doc, bac) {
    var b = Math.max(1, Math.min(CHIEU_BAC_TOI_DA, Number(bac) || 1));
    return tag(doc, 'Bậc ' + b, mauPham([0, 2, 4, 5][b]), 'Chiêu bậc ' + b);
  }
  // Bậc dòng: Hoàng→Tiên dùng đúng màu phẩm cùng tên; dòng xấu màu đỏ.
  function tagBacDong(doc, id, bac) {
    if (laDongXau(id)) return tag(doc, TEN_BAC_DONG_XAU[bac] || String(bac), 'var(--chu-do)', 'Dòng xấu');
    return tag(doc, TEN_BAC_DONG[bac] || String(bac), mauPham((Number(bac) || 0) + 2), 'Dòng bậc ' + (TEN_BAC_DONG[bac] || bac));
  }

  /* ======================== Hành động (thay đổi dữ liệu) ======================== */

  function ghiKetQua(ctx, d, kq) {
    d.seq = (Number(d.seq) || 0) + 1;
    kq.seq = d.seq;
    d.kq = kq;
    dongBoMeta(ctx, d);
    ctx.setData(d);
  }

  // Lý do không khai lò được ('' nếu được). Lò không tốn thời gian nên chỉ chặn khi kiếp đã hết hoặc đang giao chiến.
  function lyDoBan(run) {
    if (!run) return 'Chưa vào kiếp nào.';
    if (run.ketThuc) return 'Kiếp này đã kết thúc.';
    if (run.tran) return 'Đang giao chiến, không thể khai lò.';
    return '';
  }

  /* ---- Vòng rút không lặp (2.2.0) ---- */
  // d.vong = { khóa kho: { t: lần dùng gần nhất, r: [khoaSo món đã ra trong vòng] } }; giữ VONG_TOI_DA khóa gần dùng nhất (dữ liệu mod ≤ 256 KB).
  var VONG_TOI_DA = 24;
  function khoaVong(loai, phamRa, dh, boIds) {
    var k = loai + ':' + phamRa + '|' + [dh.he, dh.nl, dh.cd, dh.phai, dh.bo].join(',');
    if (boIds && boIds.length) k += '|' + boIds.map(function (x) { return khoaSo(idGoc(x)); }).sort().join(',');
    return k;
  }
  function layVong(d, khoa) {
    if (!d.vong || typeof d.vong !== 'object' || Array.isArray(d.vong)) d.vong = {};
    d.vongT = (Number(d.vongT) || 0) + 1;
    var v = d.vong[khoa];
    if (!v || !Array.isArray(v.r)) v = d.vong[khoa] = { t: 0, r: [] };
    v.t = d.vongT;
    var ds = Object.keys(d.vong);
    if (ds.length > VONG_TOI_DA) {
      ds.sort(function (a, b) { return (Number(d.vong[b].t) || 0) - (Number(d.vong[a].t) || 0); });
      ds.slice(VONG_TOI_DA).forEach(function (kk) { delete d.vong[kk]; });
    }
    return v;
  }

  // Một lò vật phẩm (2.0.0: luôn thành, phí 0, không lượt). Kiểm tra rồi mới đổi dữ liệu. Trả kq hoặc { loi }.
  function luyenMotLo(env, ctx, d, ids, opt) {
    var run = env.run, nv = run.nhanVat;
    var content = env.content || TT.content;
    var ban = lyDoBan(run);
    if (ban) return { loi: ban };
    if (!Array.isArray(ids) || ids.length !== SO_NGUYEN_LIEU) return { loi: 'Cần đúng ' + SO_NGUYEN_LIEU + ' nguyên liệu.' };
    var dau = content.items.get(ids[0]);
    if (!dau) return { loi: 'Nguyên liệu không hợp lệ.' };
    var loai = dau.loai, pham = phamCua(dau);

    var can = demTheoId(ids);
    for (var id in can) {
      if (!coKhoa(can, id)) continue;
      var it = content.items.get(id);
      if (!it) return { loi: 'Nguyên liệu không hợp lệ.' };
      var cam = lyDoCamVat(it);
      if (cam) return { loi: cam };
      if (it.loai !== loai || phamCua(it) !== pham) return { loi: 'Nguyên liệu phải cùng loại, cùng phẩm.' };
      if (biKhoa(nv, id)) return { loi: it.ten + ' đã khóa, mở khóa trong túi mới bỏ vào lò được.' };
      if (soKhongBan(nv, id) < can[id]) return { loi: 'Không đủ ' + it.ten + ' rảnh trong túi.' };
    }
    var phamRa = phamRaCua(pham), canCG = yeuCauCanhGioi(phamRa);
    if ((Number(nv.canhGioi) || 0) < canCG) return { loi: 'Cảnh giới chưa đủ, cần ' + tenCanhGioi(canCG) + '.' };
    // Định hướng hệ / ngự linh / phái / bộ (cộng dồn): chỉ ra vật khớp, không tốn thêm.
    var dhd = docDinhHuong(content, loai, opt);
    if (dhd.loi) return { loi: dhd.loi };
    var dh = dhd.dh;
    // Nghịch Thiên → 1 món Nghịch Thiên KHÁC cùng loại: khoRaLo bỏ các món gốc đang dùng làm nguyên liệu.
    var kho = khoRaLo(content, loai, pham, dh, ids);
    var duoi = moTaDh(content, dh);
    if (!kho.length && pham >= PHAM_MAX) return { loi: 'Không còn ' + tenLoai(loai).toLowerCase() + ' Nghịch Thiên khác' + duoi + '.' };
    if (!kho.length) return { loi: 'Thiên địa chưa có ' + tenLoai(loai).toLowerCase() + ' ' + TEN_PHAM[phamRa] + duoi + ' để thành hình.' };

    // Định hướng Bộ: ưu tiên món của bộ chưa có trong túi (so vật gốc); hết món thiếu thì rút trong cả bộ. Song phẩm cùng luật
    // (món vừa ra coi như đã có).
    // 2.2.0: rút KHÔNG LẶP tới khi hết vòng (xáo bài) theo từng kho (loại × phẩm ra × định hướng), lưu trong kiếp (d.vong).
    var gocTui = dh.bo ? gocTrongTui(nv) : null;
    var vong = layVong(d, khoaVong(loai, phamRa, dh, pham >= PHAM_MAX ? ids : null));
    var rut = function () {
      var nguon = kho;
      if (gocTui) {
        var thieu = kho.filter(function (x) { return !gocTui[x]; });
        if (thieu.length) nguon = thieu;
      }
      var daRa = {};
      vong.r.forEach(function (x) { daRa[x] = 1; });
      var con = nguon.filter(function (x) { return !daRa[khoaSo(x)]; });
      if (!con.length) {
        // Hết vòng: vòng mới; món vừa ra cuối vòng trước không ra ngay đầu vòng mới (nếu kho còn món khác).
        var cuoi = vong.r[vong.r.length - 1];
        vong.r = vong.r.filter(function (x) { return !nguon.some(function (y) { return khoaSo(y) === x; }); });
        con = nguon.length > 1 ? nguon.filter(function (x) { return khoaSo(x) !== cuoi; }) : nguon;
      }
      var x = con[Math.min(con.length - 1, Math.floor(ctx.random() * con.length))];
      vong.r.push(khoaSo(x));
      if (gocTui) gocTui[x] = 1;
      return x;
    };
    // Trả thẳng vật gốc: giao dịch, bán được như thường và cộng dồn vào ô sẵn có (không chiếm thêm ô túi).
    var goc = rut(), raId = goc, them = [], tt = [];
    // Thiên tượng cố định (tung độc lập): Song phẩm (thêm 1 món cùng kho), Thượng hạng (mỗi món có chia hạng tung riêng).
    if (ctx.random() < TI_LE_THIEN_TUONG) { tt.push('song'); them.push(rut()); }
    // Tránh trùng id pháp khí với túi VÀ các món vừa ra trong lò này.
    var daCo = {};
    Object.keys(nv.tuiDo || {}).forEach(function (k0) { daCo[k0] = 1; });
    var nangThuong = function (x) {
      if (!nhomHang(content.items.get(x)) || !(ctx.random() < TI_LE_THIEN_TUONG)) return x;
      var y = idTheoHang(content, x, 'high', ctx.random, daCo);
      daCo[y] = 1;
      if (y !== x && tt.indexOf('thuong') < 0) tt.push('thuong');
      return y;
    };
    raId = nangThuong(raId);
    them = them.map(nangThuong);

    // Đổi dữ liệu.
    for (var id2 in can) {
      if (!coKhoa(can, id2)) continue;
      nv.tuiDo[id2] = (Number(nv.tuiDo[id2]) || 0) - can[id2];
      if (nv.tuiDo[id2] <= 0) delete nv.tuiDo[id2];
    }
    nv.tuiDo[raId] = (Number(nv.tuiDo[raId]) || 0) + 1;
    them.forEach(function (x) { nv.tuiDo[x] = (Number(nv.tuiDo[x]) || 0) + 1; });
    d.tk = d.tk || { lan: 0, thanh: 0, bai: 0 };
    d.tk.lan++;
    d.tk.thanh++;
    tangSoLan(d);
    // Sổ (xuyên kiếp): thành phẩm chính + món thêm của Song phẩm (metaGop → setMetaData).
    var so = ghiSo(ctx, content, [raId].concat(them).map(idGoc));

    var tenRa = (content.items.get(raId) || {}).ten || raId;
    ghiNhatKy(d, run, 'vat', tenLoai(loai) + ' ' + TEN_PHAM[pham] + ' → ' + tenRa + (them.length ? ' + ' + (content.items.get(them[0]) || {}).ten : '') +
      (tt.length ? ' · thiên tượng' : '') + (so.moi.length ? ' · 📜 mới' : ''), true, phamRa);
    MOD.log('Dung hợp: ' + tenRa + (tt.length ? ' · thiên tượng: ' + tt.join(', ') : ''));
    return {
      thanhCong: true, ra: raId, them: them, thienTuong: tt, goc: goc, loai: loai, pham: pham, phamRa: phamRa,
      vao: ids.slice(), he: dh.he, nl: dh.nl, cd: dh.cd, phai: dh.phai, bo: dh.bo, so: so
    };
  }

  function hanhDongDungHop(env, arg, ctx) {
    var d = layData(ctx);
    try {
      if (!env || !env.run || !env.run.nhanVat) return 'khong_tick';
      var ids = arg && Array.isArray(arg.ids) ? arg.ids.map(String) : [];
      var kq = luyenMotLo(env, ctx, d, ids, arg);
      ghiKetQua(ctx, d, kq);
    } catch (e) {
      try { MOD.log('Lỗi khi dung hợp: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  function hanhDongLoat(env, arg, ctx) {
    var d = layData(ctx);
    try {
      if (!env || !env.run || !env.run.nhanVat) return 'khong_tick';
      var content = env.content || TT.content;
      var loai = String(arg && arg.loai || '');
      var pham = Math.floor(Number(arg && arg.pham) || 0);
      var n = Math.max(1, Math.min(TRAN_LO_MOI_LAN, Math.floor(Number(arg && arg.so) || 1)));
      var ket = [], loi = '';
      for (var i = 0; i < n; i++) {
        var ids = layRe(nguyenLieuNhom(env.run.nhanVat, content, loai, pham), SO_NGUYEN_LIEU);
        if (ids.length < SO_NGUYEN_LIEU) { loi = 'Hết nguyên liệu sau ' + i + ' lò.'; break; }
        var kq = luyenMotLo(env, ctx, d, ids, arg);   // định hướng hệ / ngự / phái / bộ áp cho mọi lò
        if (kq.loi) { loi = (i ? 'Dừng sau ' + i + ' lò: ' : '') + kq.loi; break; }
        ket.push(kq);
      }

      ghiKetQua(ctx, d, ket.length ? { loat: ket, ghiChu: loi } : { loi: loi || 'Không khai được lò nào.' });
    } catch (e) {
      try { MOD.log('Lỗi khi dung hợp hàng loạt: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  // Luyện liên hoàn: khai lò nối tiếp từ phẩm đầu tới phẩm đích. Mỗi lò ưu tiên phẩm CAO NHẤT còn đủ nguyên liệu
  // (dưới phẩm đích), thành phẩm bậc dưới dùng tiếp làm nguyên liệu bậc trên. Dừng khi ra được vật phẩm đích,
  // hết nguyên liệu, hoặc chạm trần TRAN_LO_MOI_LAN lò.
  function hanhDongLienHoan(env, arg, ctx) {
    var d = layData(ctx);
    try {
      if (!env || !env.run || !env.run.nhanVat) return 'khong_tick';
      var content = env.content || TT.content, nv = env.run.nhanVat;
      var loai = String(arg && arg.loai || '');
      var dau = Math.floor(Number(arg && arg.dau) || 0), dich = Math.floor(Number(arg && arg.dich) || 0);
      if (!TEN_LOAI[loai] || dau < 1 || dich <= dau || dich > PHAM_MAX) {
        ghiKetQua(ctx, d, { loi: 'Phẩm đầu / phẩm đích không hợp lệ.' });
        return 'khong_tick';
      }
      // Định hướng (hệ / ngự / phái / bộ) CHỈ áp cho lò ra phẩm đích; lò trung gian không lọc để không tắc.
      // Kiểm trước khi khai: kho phẩm đích phải còn món khớp.
      var dhd = docDinhHuong(content, loai, arg);
      if (dhd.loi) { ghiKetQua(ctx, d, { loi: dhd.loi }); return 'khong_tick'; }
      if (coDh(dhd.dh) && !khoThanhPham(content, loai, dich, dhd.dh).length) {
        ghiKetQua(ctx, d, { loi: 'Chưa có ' + tenLoai(loai).toLowerCase() + ' ' + TEN_PHAM[dich] + moTaDh(content, dhd.dh) + '.' });
        return 'khong_tick';
      }
      var ket = [], loi = '', datDich = false;
      for (var i = 0; i < TRAN_LO_MOI_LAN && !datDich; i++) {
        var ids = [];
        for (var p = dich - 1; p >= dau; p--) {
          ids = layRe(nguyenLieuNhom(nv, content, loai, p), SO_NGUYEN_LIEU);
          if (ids.length === SO_NGUYEN_LIEU) break;
        }
        if (ids.length < SO_NGUYEN_LIEU) { loi = i ? 'Hết nguyên liệu để luyện tiếp.' : 'Không đủ ' + SO_NGUYEN_LIEU + ' vật cùng phẩm nào để bắt đầu.'; break; }
        var kq = luyenMotLo(env, ctx, d, ids, p + 1 >= dich ? dhd.dh : null);
        if (kq.loi) { loi = (i ? 'Dừng sau ' + i + ' lò: ' : '') + kq.loi; break; }
        ket.push(kq);
        if (kq.phamRa >= dich) datDich = true;
      }
      if (!datDich && !loi && ket.length >= TRAN_LO_MOI_LAN) loi = 'Đủ ' + TRAN_LO_MOI_LAN + ' lò, bấm lại để luyện tiếp.';
      ghiKetQua(ctx, d, ket.length ? { loat: ket, lienHoan: true, datDich: datDich, dich: dich, ghiChu: datDich ? '' : loi }
        : { loi: loi || 'Không khai được lò nào.' });
    } catch (e) {
      try { MOD.log('Lỗi khi luyện liên hoàn: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  // Tinh luyện hạng: 2 món hạng Hạ cùng một vật gốc → 1 món hạng Trung, TI_LE_TINH_THUONG ra hạng Thượng. Luôn thành, phí 0.
  // arg = { goc, lan } (lan: số lần muốn tinh luyện liền, mặc định 1, tối đa TRAN_LO_MOI_LAN).
  var SO_TINH_LUYEN = 2;
  // Các món hạng Hạ rảnh của mọi vật gốc: { goc: { goc, it, ids: [{ id, ranh }], so } }.
  function nhomTinhLuyen(nv, content) {
    var g = {};
    Object.keys(nv.tuiDo || {}).forEach(function (id) {
      if (hangCua(id) !== 'low') return;
      var goc = idGoc(id), it = content.items.get(goc);
      if (!it || !nhomHang(it)) return;
      if (it.fake_of || coTag(it, TAG_CAM_THANH_PHAM)) return;
      var r = soRanh(nv, id);
      if (r <= 0) return;
      var x = g[goc] = g[goc] || { goc: goc, it: it, ids: [], so: 0 };
      x.ids.push({ id: id, ranh: r });
      x.so += r;
    });
    return g;
  }
  function hanhDongTinhLuyen(env, arg, ctx) {
    var d = layData(ctx);
    function loi(msg) { ghiKetQua(ctx, d, { loi: msg }); return 'khong_tick'; }
    try {
      var run = env && env.run, nv = run && run.nhanVat, content = (env && env.content) || TT.content;
      if (!run || !nv) return 'khong_tick';
      if (lyDoBan(run)) return loi(lyDoBan(run));
      var goc = String(arg && arg.goc || ''), lan = Math.max(1, Math.min(TRAN_LO_MOI_LAN, Math.floor(Number(arg && arg.lan) || 1)));
      var x = nhomTinhLuyen(nv, content)[goc];
      if (!x || x.so < SO_TINH_LUYEN) return loi('Cần ' + SO_TINH_LUYEN + ' món hạng Hạ cùng tên, rảnh trong túi.');
      var ra = [], ghiChu = '';
      var hang = x.ids.slice();
      for (var i = 0; i < lan; i++) {
        var con = hang.reduce(function (t, y) { return t + y.ranh; }, 0);
        if (con < SO_TINH_LUYEN) { if (i) ghiChu = 'Hết món hạng Hạ.'; break; }
        // Lấy 2 món hạng Hạ (đan / phù: cùng id; pháp khí: mỗi món 1 id).
        var lay = 0;
        while (lay < SO_TINH_LUYEN) {
          var y = hang[0];
          nv.tuiDo[y.id] = (Number(nv.tuiDo[y.id]) || 0) - 1;
          if (nv.tuiDo[y.id] <= 0) delete nv.tuiDo[y.id];
          y.ranh--; lay++;
          if (y.ranh <= 0) hang.shift();
        }
        var thuong = ctx.random() < TI_LE_TINH_THUONG;
        var id = idTheoHang(content, goc, thuong ? 'high' : 'mid', ctx.random, nv.tuiDo);
        nv.tuiDo[id] = (Number(nv.tuiDo[id]) || 0) + 1;
        tangSoLan(d);
        ra.push(id);
      }
      if (!ra.length) return loi(ghiChu || 'Không tinh luyện được.');
      var soThuong = ra.filter(laThuong).length;
      ghiNhatKy(d, run, 'tinh', 'Tinh luyện ' + x.it.ten + ' ×' + ra.length + (soThuong ? ' · ▲ ' + soThuong + ' Thượng' : ''), true, phamCua(x.it));
      MOD.log('Tinh luyện ' + x.it.ten + ' ×' + ra.length + ', ra ' + soThuong + ' hạng Thượng.');
      ghiKetQua(ctx, d, { tinhLuyen: true, goc: goc, ra: ra, thuong: soThuong, ghiChu: ghiChu });
    } catch (e) {
      try { MOD.log('Lỗi khi tinh luyện: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  // Một lần dung hợp ngự linh (dùng chung cho Dung và Liên hoàn). Nơi gọi đã kiểm con chính hợp lệ + con hiến tế cùng loại.
  // 2.0.0: luôn thành (+1 huyết mạch), phí 0, không lượt; con hiến tế mất. Trả kết quả (chưa ghiKetQua).
  function nguMotLan(run, nv, content, d, ctx, chinh, cac) {
    var apt = aptCua(chinh);
    var truoc = { aptitude: apt, realm: Number(chinh.realm) || 0, stage: Number(chinh.stage) || 0, exp: Number(chinh.exp) || 0 };
    var tenPhu = cac.map(function (f) { return tenNguLinh(content, f); });
    cac.forEach(function (f) { goNguLinh(nv, f.id); });
    chinh.aptitude = apt + 1;
    d.tkNgu = (Number(d.tkNgu) || 0) + 1;
    tangSoLan(d);
    ghiNhatKy(d, run, 'ngu', tenNguLinh(content, chinh) + ': ' + tenHuyetMach(chinh, apt) + ' → ' + tenHuyetMach(chinh, apt + 1), true, apt);
    MOD.log('Dung hợp ngự linh: ' + tenNguLinh(content, chinh) + ' lên ' + tenHuyetMach(chinh) + ', hiến tế ' + tenPhu.join(', '));
    return {
      nguLinh: true, thanhCong: true, apt: apt, id: chinh.id, ten: tenNguLinh(content, chinh), kind: chinh.kind,
      tenPhu: tenPhu, truoc: truoc,
      sau: { aptitude: chinh.aptitude, realm: chinh.realm, stage: chinh.stage, exp: Number(chinh.exp) || 0 }
    };
  }

  function hanhDongNguLinh(env, arg, ctx) {
    var d = layData(ctx);
    function loi(msg) { ghiKetQua(ctx, d, { loi: msg }); return 'khong_tick'; }
    try {
      var run = env && env.run, nv = run && run.nhanVat;
      var content = (env && env.content) || TT.content;
      if (!run || !nv) return 'khong_tick';
      if (lyDoBan(run)) return loi(lyDoBan(run));
      var ids = arg && Array.isArray(arg.ids) ? arg.ids.map(String) : [];
      if (ids.length !== SO_NGU_LINH) return loi('Cần đúng ' + SO_NGU_LINH + ' con.');
      if (Object.keys(demTheoId(ids)).length !== ids.length) return loi('Phải là các con khác nhau.');
      var ds = Array.isArray(nv.familiars) ? nv.familiars : [];
      var cac = ids.map(function (id) { return ds.find(function (f) { return f && f.id === id; }); });
      if (cac.some(function (f) { return !f; })) return loi('Không tìm thấy con trong ngự linh đại.');
      var chinh = cac[0];
      for (var i = 1; i < cac.length; i++) {
        var lp = lyDoHienTe(chinh, cac[i]);
        if (lp) return loi(lp);
      }
      var khongChinh = lyDoKhongLamChinh(chinh);
      if (khongChinh) return loi(khongChinh);
      ghiKetQua(ctx, d, nguMotLan(run, nv, content, d, ctx, chinh, cac.slice(1)));
    } catch (e) {
      try { MOD.log('Lỗi khi dung hợp ngự linh: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  // Liên hoàn ngự linh: dung nối tiếp 1 con chính tới huyết mạch đích, hiến tế CHỈ lấy trong nhóm người chơi chọn.
  // arg = { chinh, dich, nhom: [id] }. Mỗi bậc 1 con cùng loại (huyết mạch bất kỳ), ưu tiên con không theo bên,
  // huyết mạch / giai / kỳ / tu vi thấp trước. Dừng khi đạt đích hoặc hết con hiến tế trong nhóm.
  function chonHienTeLien(nv, chinh, nhom) {
    var ds = (Array.isArray(nv.familiars) ? nv.familiars : []).filter(function (f) {
      return f && f.id !== chinh.id && nhom.indexOf(f.id) >= 0 && cungLoai(chinh, f);
    });
    return sapHienTe(nv, ds)[0] || null;
  }
  // Thứ tự lấy con hiến tế: không theo bên trước, rồi huyết mạch, giai, kỳ, tu vi thấp trước.
  function sapHienTe(nv, ds) {
    return ds.slice().sort(function (a, b) {
      return (dangTheoBen(nv, a.id) ? 1 : 0) - (dangTheoBen(nv, b.id) ? 1 : 0) || aptCua(a) - aptCua(b) ||
        (Number(a.realm) || 0) - (Number(b.realm) || 0) || (Number(a.stage) || 0) - (Number(b.stage) || 0) ||
        (Number(a.exp) || 0) - (Number(b.exp) || 0) || (a.id < b.id ? -1 : 1);
    });
  }
  function hanhDongNguLienHoan(env, arg, ctx) {
    var d = layData(ctx);
    function loi(msg) { ghiKetQua(ctx, d, { loi: msg }); return 'khong_tick'; }
    try {
      var run = env && env.run, nv = run && run.nhanVat;
      var content = (env && env.content) || TT.content;
      if (!run || !nv) return 'khong_tick';
      if (lyDoBan(run)) return loi(lyDoBan(run));
      var ds = Array.isArray(nv.familiars) ? nv.familiars : [];
      var idChinh = String(arg && arg.chinh || '');
      var chinh = ds.find(function (f) { return f && f.id === idChinh; });
      if (!chinh) return loi('Không tìm thấy con chính.');
      var khongChinh = lyDoKhongLamChinh(chinh);
      if (khongChinh) return loi(khongChinh);
      var apt0 = aptCua(chinh), dich = Math.floor(Number(arg && arg.dich) || 0);
      if (!(dich > apt0) || dich > HUYET_MACH_MAX) return loi('Huyết mạch đích không hợp lệ.');
      var nhom = arg && Array.isArray(arg.nhom) ? arg.nhom.map(String).filter(function (id) { return id !== idChinh; }) : [];
      if (!nhom.length) return loi('Chưa chọn con nào cho phép hiến tế.');
      var truoc = { aptitude: apt0, realm: Number(chinh.realm) || 0, stage: Number(chinh.stage) || 0, exp: Number(chinh.exp) || 0 };
      var buoc = [], ghiChu = '';
      for (var i = 0; i < HUYET_MACH_MAX && aptCua(chinh) < dich; i++) {
        var phu = chonHienTeLien(nv, chinh, nhom);
        if (!phu) { ghiChu = 'Hết con hiến tế trong nhóm đã chọn.'; break; }
        var kq = nguMotLan(run, nv, content, d, ctx, chinh, [phu]);
        buoc.push({ ok: true, apt: kq.apt, phu: kq.tenPhu[0] });
      }
      if (!buoc.length) return loi(ghiChu || 'Không dung được lần nào.');
      var datDich = aptCua(chinh) >= dich;
      ghiKetQua(ctx, d, {
        nguLien: true, buoc: buoc, datDich: datDich, dich: dich, ghiChu: datDich ? '' : ghiChu, id: chinh.id, ten: tenNguLinh(content, chinh),
        kind: chinh.kind, truoc: truoc,
        sau: { aptitude: chinh.aptitude, realm: chinh.realm, stage: chinh.stage, exp: Number(chinh.exp) || 0 }
      });
    } catch (e) {
      try { MOD.log('Lỗi khi liên hoàn ngự linh: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  /* ---------- Cắn nuốt ---------- */

  function bacChieu(f, id) { return Math.max(1, Number(f.skillTiers && f.skillTiers[id]) || 1); }
  function laDongXau(id) { return !!(DONG[id] && DONG[id][1] === 'bad'); }
  function bacDong(p) {
    var co = DONG[p.id] && DONG[p.id][2];
    if (co != null) return co;
    var max = (laDongXau(p.id) ? TEN_BAC_DONG_XAU : TEN_BAC_DONG).length - 1;
    return Math.max(0, Math.min(Number(p.tier) || 0, max));
  }
  function tenDong(id, bac) {
    var ten = DONG[id] ? DONG[id][0] : id;
    var ds = laDongXau(id) ? TEN_BAC_DONG_XAU : TEN_BAC_DONG;
    return bac == null ? ten : ten + ' (' + (ds[bac] || bac) + ')';
  }
  function tenChieu(content, id, bac) {
    var c = content.chieuDich && content.chieuDich.get ? content.chieuDich.get(id) : null;
    return ((c && c.ten) || id) + (bac ? ' (bậc ' + bac + ')' : '');
  }
  function tenDacTinh(id) { return DAC_TINH[id] || id; }
  function tenThu(content, loai, id, bac) {
    return loai === 'skill' ? tenChieu(content, id, bac) : loai === 'trait' ? tenDacTinh(id) : tenDong(id, bac);
  }
  var TEN_LOAI_THU = { skill: 'Chiêu', trait: 'Đặc tính', passive: 'Dòng' };

  // Con hiến tế hợp lệ cho mọi thao tác ngự linh (2.0.0): khác con chính, cùng loại; huyết mạch / giống / giai bất kỳ.
  function lyDoHienTe(chinh, f) {
    if (!f || !chinh || f.id === chinh.id) return 'Không thể dùng chính con chính.';
    if (f.kind !== chinh.kind) return 'Con hiến tế phải cùng loại (' + (TEN_LOAI_NGU[chinh.kind] || chinh.kind) + ').';
    return '';
  }

  // Các thứ có thể nuốt từ những con hiến tế, kèm kiểu (them / thay / nang) và lý do nếu không được.
  function luaChonNuot(content, chinh, cacPhu) {
    var out = [], thay = {};
    var skills = chinh.skills || [], traits = chinh.traits || [], passives = chinh.passives || [];
    cacPhu.forEach(function (p) {
      (p.skills || []).forEach(function (id) {
        var o = { nguon: p.id, loai: 'skill', id: id, bacNguon: bacChieu(p, id) };
        if (skills.indexOf(id) >= 0) {
          var cu = bacChieu(chinh, id);
          o.che = 'nang';
          o.bacCu = cu;
          if (o.bacNguon > cu) o.bacMoi = o.bacNguon;
          else if (o.bacNguon === cu && cu < CHIEU_BAC_TOI_DA) o.bacMoi = cu + 1;
          else o.lyDo = 'Chiêu của con chính đã bằng hoặc cao hơn (tối đa bậc ' + CHIEU_BAC_TOI_DA + ').';
        } else {
          o.che = skills.length < (Number(chinh.skillSlots) || 0) ? 'them' : 'thay';
          o.bacMoi = o.bacNguon;
        }
        out.push(o);
      });
      (p.traits || []).forEach(function (id) {
        if (DAC_TINH_CAM.indexOf(id) >= 0) return;
        var o = { nguon: p.id, loai: 'trait', id: id };
        if (traits.indexOf(id) >= 0) o.che = 'nang', o.lyDo = 'Con chính đã có đặc tính này (đặc tính không có bậc).';
        else o.che = traits.length < (Number(chinh.traitSlots) || 0) ? 'them' : 'thay';
        out.push(o);
      });
      (p.passives || []).forEach(function (pp) {
        if (!pp || !DONG[pp.id] || laDongXau(pp.id) || pp.id === 'devour') return;
        var o = { nguon: p.id, loai: 'passive', id: pp.id, bacNguon: bacDong(pp) };
        var cuDong = passives.filter(function (x) { return x && x.id === pp.id; })[0];
        if (cuDong) {
          var cu = bacDong(cuDong);
          o.che = 'nang';
          o.bacCu = cu;
          if (DONG[pp.id][2] != null) o.lyDo = 'Dòng này có bậc cố định, không nâng được.';
          else if (o.bacNguon > cu) o.bacMoi = o.bacNguon;
          else if (o.bacNguon === cu && cu < DONG_BAC_GOP_TOI_DA) o.bacMoi = cu + 1;
          else o.lyDo = 'Dòng của con chính đã bằng hoặc cao hơn.';
        } else {
          o.che = passives.length < DONG_TOI_DA ? 'them' : 'thay';
          o.bacMoi = o.bacNguon;
        }
        out.push(o);
      });
    });
    // Gộp trùng (cùng thứ ở cả 2 con): giữ cái tốt hơn.
    out.forEach(function (o) {
      var key = o.loai + ':' + o.id;
      var cu = thay[key];
      if (!cu || (!o.lyDo && cu.lyDo) || ((!o.lyDo === !cu.lyDo) && (o.bacMoi || 0) > (cu.bacMoi || 0))) thay[key] = o;
    });
    return Object.keys(thay).map(function (k) { var o = thay[k]; o.key = k; return o; });
  }
  // Những thứ của con chính có thể bỏ để nhường chỗ.
  function thuCoTheBo(content, chinh, loai) {
    if (loai === 'skill') return (chinh.skills || []).filter(function (id) { return id !== chinh.sealSkill; })
      .map(function (id) { return { id: id, ten: tenChieu(content, id, bacChieu(chinh, id)) }; });
    if (loai === 'trait') return (chinh.traits || []).map(function (id) { return { id: id, ten: tenDacTinh(id) }; });
    return (chinh.passives || []).map(function (p) { return { id: p.id, ten: tenDong(p.id, bacDong(p)) }; });
  }

  // Kiểm chung cho Cắn nuốt / Tẩy dòng / Nâng dòng: con chính có, không bị thương; đúng 1 con hiến tế cùng loại. Trả { chinh, phu } hoặc { loi }.
  function layCapNguLinh(nv, content, arg) {
    var ds = Array.isArray(nv.familiars) ? nv.familiars : [];
    var tim = function (id) { return ds.filter(function (f) { return f && f.id === String(id); })[0]; };
    var chinh = tim(arg && arg.chinh);
    if (!chinh) return { loi: 'Không tìm thấy con chính.' };
    if (mucThuong(chinh) > 0) return { loi: lyDoBiThuong(chinh) };
    var phuIds = arg && Array.isArray(arg.phu) ? arg.phu.map(String) : [];
    if (phuIds.length !== 1) return { loi: 'Cần đúng 1 con hiến tế.' };
    var phu = tim(phuIds[0]);
    if (!phu) return { loi: 'Không tìm thấy con hiến tế.' };
    var lp = lyDoHienTe(chinh, phu);
    if (lp) return { loi: lp };
    return { chinh: chinh, phu: phu };
  }

  function hanhDongCanNuot(env, arg, ctx) {
    var d = layData(ctx);
    function loi(msg) { ghiKetQua(ctx, d, { loi: msg }); return 'khong_tick'; }
    try {
      var run = env && env.run, nv = run && run.nhanVat;
      var content = (env && env.content) || TT.content;
      if (!run || !nv) return 'khong_tick';
      if (lyDoBan(run)) return loi(lyDoBan(run));
      var cap = layCapNguLinh(nv, content, arg);
      if (cap.loi) return loi(cap.loi);
      var chinh = cap.chinh, phu = cap.phu;
      var chon = arg && arg.chon || {};
      var opt = luaChonNuot(content, chinh, [phu]).filter(function (o) { return o.loai === chon.loai && o.id === chon.id; })[0];
      if (!opt) return loi('Con hiến tế không có thứ này.');
      if (opt.lyDo) return loi(opt.lyDo);
      var boDi = '';
      if (opt.che === 'thay') {
        boDi = String(arg.thay || '');
        if (!thuCoTheBo(content, chinh, opt.loai).some(function (x) { return x.id === boDi; })) return loi('Chọn một thứ của con chính để bỏ.');
      }
      var apt = aptCua(chinh);
      // Áp thứ nuốt được.
      if (opt.loai === 'skill') {
        chinh.skills = chinh.skills || [];
        if (opt.che === 'thay') {
          chinh.skills = chinh.skills.filter(function (x) { return x !== boDi; });
          if (chinh.skillTiers) delete chinh.skillTiers[boDi];
          if (Array.isArray(chinh.installed)) {
            chinh.installed = chinh.installed.filter(function (x) { return !(x && x.kind === 'skill' && x.id === boDi); });
            if (!chinh.installed.length) delete chinh.installed;
          }
        }
        if (opt.che !== 'nang') chinh.skills.push(opt.id);
        if (opt.bacMoi > 1) (chinh.skillTiers = chinh.skillTiers || {})[opt.id] = opt.bacMoi;
        else if (chinh.skillTiers) delete chinh.skillTiers[opt.id];
        if (chinh.skillTiers && !Object.keys(chinh.skillTiers).length) delete chinh.skillTiers;
      } else if (opt.loai === 'trait') {
        chinh.traits = (chinh.traits || []).filter(function (x) { return opt.che !== 'thay' || x !== boDi; });
        chinh.traits.push(opt.id);
      } else {
        chinh.passives = chinh.passives || [];
        if (opt.che === 'nang') {
          chinh.passives.forEach(function (p) { if (p.id === opt.id) p.tier = opt.bacMoi; });
        } else {
          if (opt.che === 'thay') chinh.passives = chinh.passives.filter(function (p) { return p.id !== boDi; });
          chinh.passives.push({ id: opt.id, tier: opt.bacMoi });
        }
      }
      // Hiến tế. 2.0.0: con chính không tụt tiểu cảnh giới, không mất tu vi, không tốn thức ăn / linh thạch.
      var tenPhu = [tenNguLinh(content, phu)];
      goNguLinh(nv, phu.id);
      d.tkNuot = (Number(d.tkNuot) || 0) + 1;
      tangSoLan(d);
      ghiNhatKy(d, run, 'nuot', tenNguLinh(content, chinh) + ' ' + (opt.che === 'nang' ? 'nâng ' : 'lấy ') +
        TEN_LOAI_THU[opt.loai].toLowerCase() + ' ' + tenThu(content, opt.loai, opt.id, opt.loai === 'trait' ? null : opt.bacMoi), true, apt);
      ghiKetQua(ctx, d, {
        canNuot: true, thanhCong: true, id: chinh.id, ten: tenNguLinh(content, chinh), tenPhu: tenPhu,
        loai: opt.loai, thu: opt.id, che: opt.che, bacCu: opt.bacCu, bacMoi: opt.bacMoi, boDi: boDi
      });
      MOD.log('Cắn nuốt: ' + tenNguLinh(content, chinh) + ' lấy ' + TEN_LOAI_THU[opt.loai].toLowerCase() + ' ' + tenThu(content, opt.loai, opt.id, opt.bacMoi) +
        (boDi ? ' (bỏ ' + boDi + ')' : '') + ', hiến tế ' + tenPhu.join(', '));
    } catch (e) {
      try { MOD.log('Lỗi khi cắn nuốt: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  // Tẩy dòng xấu: con chính (không bị thương) + 1 con hiến tế cùng loại. Luôn thành, phí 0; dòng xấu bị xóa, con hiến tế mất.
  function dongXauCua(f) { return (f.passives || []).filter(function (p) { return p && laDongXau(p.id); }); }
  function hanhDongTayDong(env, arg, ctx) {
    var d = layData(ctx);
    function loi(msg) { ghiKetQua(ctx, d, { loi: msg }); return 'khong_tick'; }
    try {
      var run = env && env.run, nv = run && run.nhanVat, content = (env && env.content) || TT.content;
      if (!run || !nv) return 'khong_tick';
      if (lyDoBan(run)) return loi(lyDoBan(run));
      var cap = layCapNguLinh(nv, content, arg);
      if (cap.loi) return loi(cap.loi);
      var chinh = cap.chinh, phu = cap.phu;
      var dong = String(arg && arg.dong || '');
      if (!dongXauCua(chinh).some(function (p) { return p.id === dong; })) return loi('Con chính không có dòng xấu này.');
      var apt = aptCua(chinh), tenPhu = tenNguLinh(content, phu);
      chinh.passives = (chinh.passives || []).filter(function (p) { return p.id !== dong; });
      goNguLinh(nv, phu.id);
      tangSoLan(d);
      ghiNhatKy(d, run, 'tay', tenNguLinh(content, chinh) + ' tẩy dòng ' + tenDong(dong), true, apt);
      ghiKetQua(ctx, d, { tayDong: true, id: chinh.id, ten: tenNguLinh(content, chinh), tenPhu: [tenPhu], dong: dong });
      MOD.log('Tẩy dòng ' + tenDong(dong) + ' cho ' + tenNguLinh(content, chinh) + ', hiến tế ' + tenPhu);
    } catch (e) {
      try { MOD.log('Lỗi khi tẩy dòng: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  /* ---------- Nâng dòng (2.0.0) ---------- */
  // Dòng nâng được của con (dòng game biết trong bảng DONG).
  function dongNangCua(f) { return (f.passives || []).filter(function (p) { return p && DONG[p.id]; }); }
  // Dòng này nâng thẳng +1 bậc được không (dòng tốt, không bậc cố định, chưa tới bậc DONG_BAC_NANG_TOI_DA).
  // Không được thì Nâng dòng ĐỔI nó thành 1 dòng tốt ngẫu nhiên khác.
  function nangThangDuoc(p) {
    return !!p && !!DONG[p.id] && !laDongXau(p.id) && DONG[p.id][2] == null && bacDong(p) < DONG_BAC_NANG_TOI_DA;
  }
  // Dòng tốt có thể đổi ra: không phải dòng xấu, không phải Thôn phệ (game không cho truyền), chưa có trên con.
  function dongDoiDuoc(f) {
    var co = {};
    (f.passives || []).forEach(function (p) { if (p) co[p.id] = 1; });
    return Object.keys(DONG).filter(function (id) { return !laDongXau(id) && id !== 'devour' && !co[id]; });
  }
  function hanhDongNangDong(env, arg, ctx) {
    var d = layData(ctx);
    function loi(msg) { ghiKetQua(ctx, d, { loi: msg }); return 'khong_tick'; }
    try {
      var run = env && env.run, nv = run && run.nhanVat, content = (env && env.content) || TT.content;
      if (!run || !nv) return 'khong_tick';
      if (lyDoBan(run)) return loi(lyDoBan(run));
      var cap = layCapNguLinh(nv, content, arg);
      if (cap.loi) return loi(cap.loi);
      var chinh = cap.chinh, phu = cap.phu;
      var dongId = String(arg && arg.dong || '');
      var p = dongNangCua(chinh).filter(function (x) { return x.id === dongId; })[0];
      if (!p) return loi('Con chính không có dòng này.');
      var truoc = { id: p.id, bac: bacDong(p) }, kieu;
      if (nangThangDuoc(p)) {
        kieu = 'nang';
        p.tier = bacDong(p) + 1;
      } else {
        var kho = dongDoiDuoc(chinh);
        if (!kho.length) return loi('Không còn dòng tốt nào khác để đổi.');
        var moi = kho[Math.min(kho.length - 1, Math.floor(ctx.random() * kho.length))];
        var bacMoi = DONG[moi][2] != null ? DONG[moi][2] : Math.min(DONG_BAC_NANG_TOI_DA, Math.floor(ctx.random() * (DONG_BAC_NANG_TOI_DA + 1)));
        kieu = 'doi';
        p.id = moi;
        p.tier = bacMoi;
      }
      var sau = { id: p.id, bac: bacDong(p) }, apt = aptCua(chinh), tenPhu = tenNguLinh(content, phu);
      goNguLinh(nv, phu.id);
      d.tkNang = (Number(d.tkNang) || 0) + 1;
      tangSoLan(d);
      ghiNhatKy(d, run, 'nang', tenNguLinh(content, chinh) + ': ' + tenDong(truoc.id, truoc.bac) + ' → ' + tenDong(sau.id, sau.bac), true, apt);
      ghiKetQua(ctx, d, { nangDong: true, id: chinh.id, ten: tenNguLinh(content, chinh), tenPhu: [tenPhu], kieu: kieu, truoc: truoc, sau: sau });
      MOD.log('Nâng dòng ' + tenNguLinh(content, chinh) + ': ' + tenDong(truoc.id, truoc.bac) + ' → ' + tenDong(sau.id, sau.bac) + ', hiến tế ' + tenPhu);
    } catch (e) {
      try { MOD.log('Lỗi khi nâng dòng: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  // Biến thể "(Dung Lô)" của bản cũ: trả lại giá gốc để bán / giao dịch được. Chạy một lần mỗi kiếp.
  function moBanBienTheCu(env) {
    var bt = env.run.itemVariants, content = env.content || TT.content, so = 0;
    if (!bt) return 0;
    Object.keys(bt).forEach(function (vid) {
      var v = bt[vid];
      if (!v || v.mod !== MOD_ID || !v.patch || v.patch.gia !== 0) return;
      var goc = content.items.get(v.base);
      if (!goc || !(Number(goc.gia) > 0)) return;
      v.patch.gia = goc.gia;
      if (typeof v.patch.mo_ta === 'string') v.patch.mo_ta = v.patch.mo_ta.replace('\n' + GHI_CHU_MO_TA_CU, '').replace(GHI_CHU_MO_TA_CU, '') || goc.mo_ta || '';
      var it = content.items.get(vid);
      if (it) { it.gia = goc.gia; it.mo_ta = v.patch.mo_ta; }
      so++;
    });
    return so;
  }

  function tickKhoiTao(env, _x, ctx) {
    try {
      if (!env || !env.run) return;
      if (env.run.ketThuc) {
        // Kiếp vừa hết: vẫn gộp bản sao (sổ, cài đặt) vào meta trước khi game lưu meta, kẻo tải lại rồi chết ngay thì mất sổ.
        try { var d0 = ctx.data(); if (d0 && d0.metaSao) dongBoMeta(ctx, saoChep(d0)); } catch (e0) { /* bỏ qua */ }
        return;
      }
      var d = ctx.data();
      var moi = layData(ctx), canLo = !(d && d.lo);
      if (d && d.metaSao) dongBoMeta(ctx, moi);   // nâng meta; moi là bản chép nên chỉ ghi lại dữ liệu kiếp khi cần (dưới)
      if (d && d.moBan && !canLo) return;
      if (!moi.moBan) {
        var so = moBanBienTheCu(env);
        if (so) MOD.log('Đã mở bán ' + so + ' loại vật "(Dung Lô)" của bản cũ.');
        moi.moBan = true;
      }
      ctx.setData(moi);
    } catch (e) {
      try { MOD.log('Lỗi khởi tạo dữ liệu lò: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
    }
  }

  /* ======================== Giao diện: tiện ích ======================== */

  var CSS = [
    '.vtdl{display:flex;flex-direction:column;gap:8px;font-size:calc(13px * var(--co-chu, 1));line-height:1.45;min-width:0;padding-bottom:6px}',
    '.vtdl-dau{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
    '.vtdl-dinh{flex:none;display:grid;place-items:center;width:42px;height:42px;font-size:27px;color:var(--chu-do);border:1px solid var(--vien-muc);border-radius:50%;background:radial-gradient(circle,var(--giay) 0,transparent 70%)}',
    '.vtdl-dinh.luyen{animation:vtdl-chay 1.6s ease-in-out infinite}',
    '@keyframes vtdl-chay{50%{box-shadow:0 0 10px 2px rgba(180,96,42,.45);color:var(--cam-do)}}',
    '.vtdl-than{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:14px;align-items:start}',
    '.vtdl-cot{display:flex;flex-direction:column;gap:6px;min-width:0}',
    '.vtdl-khung{padding:6px 8px;border:1px solid var(--vien-trong);background:rgba(255,255,255,.28)}',
    '.vtdl-dong{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:1px 0}',
    '.vtdl-dong>b{text-align:right}',
    '.vtdl-lo{display:grid;grid-template-columns:repeat(3,minmax(0,56px));gap:10px;justify-content:center;padding:12px 6px;border:1px dashed var(--vien-muc);background:radial-gradient(ellipse at 50% 100%,rgba(180,96,42,.14),transparent 70%)}',
    '.vtdl-lo .bnv-o.trong{display:grid;place-items:center;color:var(--xam-nhat);font-size:18px}',
    '.vtdl-hang{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end;align-items:center}',
    '.vtdl-loc{display:flex;flex-wrap:wrap;gap:4px}',
    '.vtdl-loc>.mod-kit{flex:1 1 calc(50% - 2px);min-width:0}',
    '.vtdl-loc>.mod-kit>*{width:100%}',
    '.vtdl-loc>.ui-search{flex:1 1 100%;width:100%;margin:0}',
    '.vtdl-loc>.vtdl-tab-o,.vtdl-loc>.vtdl-tab-loc{flex:1 1 100%;min-width:0}',
    '.vtdl-tab-loc{display:grid;grid-template-columns:repeat(auto-fill,minmax(5.6em,1fr));gap:4px}',
    '.vtdl-tab-loc>*{min-width:0;display:block}.vtdl-tab-loc>*>span{display:block;width:100%}.vtdl-tab-loc button{width:100%!important;min-width:0!important;max-width:100%;height:100%;min-height:30px;margin:0;white-space:normal;line-height:1.15;padding:3px 4px!important;font-size:.92em;overflow-wrap:anywhere}',
    // 2.1.0: hàng icon: ô nhỏ, nút chữ ("Mọi …") chiếm 2 ô; icon đang chọn nằm trên nền giấy tròn để vẫn thấy màu.
    '.vtdl-tab-loc.vtdl-tab-icon{grid-template-columns:repeat(auto-fill,minmax(2.6em,1fr))}.vtdl-tab-icon>:not(.vtdl-co-ic){grid-column:span 2}',
    '.vtdl-ic-nut button svg{color:var(--ic);width:1.25em;height:1.25em}.vtdl-ic-nut[data-chon] button svg{background:var(--giay);border-radius:50%;padding:2px;box-sizing:content-box}',
    '.vtdl-nut-tv{display:block;min-width:0}.vtdl-nut-tv>button{width:100%;height:100%;min-height:30px;margin:0;padding:3px 4px;display:flex;align-items:center;justify-content:center;gap:3px}',
    '.vtdl-dau{display:inline-flex;align-items:center;justify-content:center;line-height:1}.vtdl-dau .ui-seal-glyph{width:1.3em;height:1.3em;vertical-align:0}',
    '.vtdl-nut-tv>button.nut-chinh .vtdl-dau{background:var(--giay);border-radius:50%;padding:2px}',
    '.vtdl-he .ui-he-dot{width:.9em;height:.9em}.vtdl-co-ic .vtdl-he .ui-he-dot{width:1.2em;height:1.2em}.vtdl-nut-tv>button.nut-chinh .ui-he-dot{outline:2px solid var(--giay)}',
    '.vtdl-tab-loc.vtdl-tab-vua{grid-template-columns:repeat(auto-fill,minmax(4.6em,1fr))}',
    '.vtdl-cham button::before{content:"\\25CF";color:var(--cham);margin-right:3px;font-size:.8em}.vtdl-cham.ta button::before{content:"\\25C6"}',
    '.vtdl-tab-loc.vtdl-tab-rong{grid-template-columns:repeat(auto-fill,minmax(9.5em,1fr))}',
    '.vtdl-dh{display:flex;flex-direction:column;gap:4px;min-width:0}.vtdl-dh select,.vtdl-dh .mod-kit-select{flex:1 1 auto;min-width:0;max-width:100%}',
    '.vtdl-tab-o{display:flex;flex-direction:column;gap:4px}',
    '.vtdl-hang-nhan{display:flex;align-items:flex-start;gap:6px;min-width:0}.vtdl-hang-nhan>.hud-phu{flex:0 0 auto;min-width:2.6em;padding-top:7px}.vtdl-hang-nhan>.vtdl-tab-loc{flex:1 1 auto;min-width:0}',
    '.vtdl-tui{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:3px;padding:4px;border:1px solid var(--vien-hud);max-height:340px;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;align-content:start;min-height:110px}',
    '.vtdl-o{position:relative;display:block;min-width:0}',
    '.vtdl-o.mo .ui-item-tile{opacity:.6;filter:grayscale(.5)}',
    '.vtdl-o .ui-item-lock{z-index:1}',
    '.vtdl-hang-do{position:absolute;left:2px;bottom:1px;z-index:1;font-size:11px;line-height:1;font-weight:700;pointer-events:none;text-shadow:0 0 2px #fff}',
    '.vtdl-hang-do.thuong{color:var(--ngoc-luc)}.vtdl-hang-do.ha{color:var(--chu-do)}',
    '.vtdl-tinh-hang{justify-content:flex-start;gap:8px}.vtdl-tinh-tt{flex:1 1 auto;min-width:0;gap:2px}.vtdl-tinh-tt b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.vtdl-ok{color:var(--ngoc-luc)}',
    '.vtdl-thieu{color:var(--chu-do)}',
    '.vtdl-vang{color:var(--vang-kim)}',
    '.vtdl-ly-do{text-align:center;color:var(--chu-do);font-size:.92em}',
    '.vtdl-nut-chinh{display:flex;justify-content:center}',
    '.vtdl-kq{display:flex;flex-direction:column;gap:8px}',
    '.vtdl-kq-the{display:flex;justify-content:center}',
    '.vtdl-mat{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center}',
    '.vtdl-ds-kq{display:flex;flex-direction:column;gap:4px}',
    '.vtdl-ds-kq>div{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:2px 0;border-bottom:1px solid var(--vien-trong)}',
    '.vtdl-xem{display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:3px}',
    '.vtdl-dock{display:flex;flex-direction:column;gap:4px}',
    '.vtdl-ngu-ds{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}',
    '.vtdl-ngu{position:relative;display:flex;gap:6px;align-items:center;padding:5px 6px;border:1px solid var(--vien-hud);background:rgba(255,255,255,.3);cursor:pointer;text-align:left;font:inherit;color:inherit;min-width:0}',
    '.vtdl-ngu:hover{border-color:var(--chu-do)}',
    '.vtdl-ngu.chon{border-color:var(--chu-do);box-shadow:inset 0 0 0 1px var(--chu-do);background:rgba(122,31,26,.06)}',
    '.vtdl-ngu.mo{opacity:.55;filter:grayscale(.5)}',
    '.vtdl-ngu img,.vtdl-ngu .vtdl-anh{flex:none;width:40px;height:40px;object-fit:cover;border:1px solid var(--vien-trong);background:var(--giay)}',
    '.vtdl-ngu .vtdl-anh{display:grid;place-items:center;color:var(--chu-do);font-size:20px}',
    '.vtdl-ngu-tt{display:flex;flex-direction:column;min-width:0;line-height:1.3}',
    '.vtdl-ngu-tt b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    // Màu huyết mạch theo bậc: game đặt --apt trong class apt-2..apt-6 (apt-1 dùng màu mực nhạt).
    '.vtdl-apt{display:inline-block;padding:0 5px;font-weight:700;white-space:nowrap;color:var(--apt,var(--muc-nhat));border:1px solid color-mix(in srgb,var(--apt,var(--muc-nhat)) 45%,transparent);background:color-mix(in srgb,var(--apt,var(--muc-nhat)) 8%,transparent)}',
    '.vtdl-apt.apt-1{font-weight:400}',
    '.vtdl-apt.apt-4{box-shadow:0 0 5px color-mix(in srgb,var(--apt) 45%,transparent)}',
    '.vtdl-apt:is(.apt-5,.apt-6){background:linear-gradient(90deg,color-mix(in srgb,var(--vang-kim) 55%,transparent),color-mix(in srgb,var(--vang-kim) 12%,transparent));box-shadow:0 0 7px color-mix(in srgb,var(--apt) 60%,transparent)}',
    '.vtdl-ngu:is(.apt-2,.apt-3,.apt-4,.apt-5,.apt-6){border-color:color-mix(in srgb,var(--apt) 55%,transparent);background:linear-gradient(90deg,color-mix(in srgb,var(--apt) 12%,transparent),transparent 70%)}',
    '.vtdl-ngu:is(.apt-2,.apt-3,.apt-4,.apt-5,.apt-6) .vtdl-ngu-tt>b{color:var(--apt)}',
    '.vtdl-ngu:is(.apt-2,.apt-3,.apt-4,.apt-5,.apt-6) img,.vtdl-ngu:is(.apt-2,.apt-3,.apt-4,.apt-5,.apt-6) .vtdl-anh{border-color:var(--apt);background:radial-gradient(circle at 50% 60%,color-mix(in srgb,var(--apt) 22%,#fff),#fff 75%)}',
    '.vtdl-ngu.apt-4 img,.vtdl-ngu.apt-4 .vtdl-anh{box-shadow:0 0 5px color-mix(in srgb,var(--apt) 55%,transparent)}',
    '.vtdl-ngu:is(.apt-5,.apt-6) img,.vtdl-ngu:is(.apt-5,.apt-6) .vtdl-anh{box-shadow:0 0 8px color-mix(in srgb,var(--apt) 70%,transparent)}',
    '.vtdl-ngu:is(.apt-5,.apt-6) .vtdl-ngu-tt>b{text-shadow:0 0 6px rgba(255,190,80,.6)}',
    '.vtdl-ngu.chon{border-color:var(--chu-do)!important;box-shadow:inset 0 0 0 1px var(--chu-do)}',
    '.vtdl-tag{font-size:.86em;line-height:1.35}',
    '.vtdl-hang-tag{display:inline-flex;flex-wrap:wrap;gap:3px;align-items:center;justify-content:flex-end}',
    '.vtdl-ngu-tt .vtdl-hang-tag{justify-content:flex-start;margin:1px 0}',
    '.vtdl-mui{color:var(--muc-nhat);font-weight:400}',
    '.vtdl-mui.lon{font-size:20px;color:var(--chu-do);align-self:center}',
    '.vtdl-thu{display:inline-flex;flex-wrap:wrap;gap:3px;align-items:center}',
    '.vtdl-mo-ta{flex-basis:100%;font-size:.9em;color:var(--muc-nhat);line-height:1.35}',
    '.vtdl-thu[title]{cursor:help}',
    '.vtdl-thien-tuong{border-color:var(--vang-kim);background:linear-gradient(90deg,color-mix(in srgb,var(--vang-kim) 55%,transparent),color-mix(in srgb,var(--vang-kim) 12%,transparent));text-align:center}',
    '.vtdl-thien-tuong b{color:var(--vang-kim);letter-spacing:.06em}',
    '.vtdl-nhat-ky{display:flex;flex-direction:column;gap:2px;max-height:260px;overflow-y:auto;border:1px solid var(--vien-trong);padding:4px}',
    '.vtdl-nhat-ky>div{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline;padding:2px 4px;border-left:2px solid var(--ngoc-luc)}',
    '.vtdl-nhat-ky>div.bai{border-left-color:var(--chu-do)}',
    '.vtdl-noi-bat{border-color:var(--cam-do);box-shadow:inset 0 0 0 1px var(--cam-do);background:linear-gradient(90deg,rgba(180,96,42,.1),transparent 70%)}',
    '.vtdl-gt .vtdl-khung ul,.vtdl-gt .vtdl-khung ol{margin:4px 0 6px;padding-left:18px}',
    '.vtdl-link{display:grid;grid-template-columns:170px minmax(0,1fr) auto;gap:6px;align-items:center;padding:3px 0;border-bottom:1px solid var(--vien-trong)}',
    '.vtdl-link code{font-size:.82em;overflow-wrap:anywhere;color:var(--muc-nhat)}',
    '@media (max-width:520px){.vtdl-link{grid-template-columns:1fr auto}.vtdl-link b{grid-column:1/-1}}',
    '.vtdl-mang{display:flex;flex-direction:column;gap:2px;margin-top:2px;font-size:.92em}',
    '.vtdl-bo-ky-nang{display:flex;flex-direction:column;gap:6px;padding:6px 8px;border:1px solid var(--vien-trong);background:rgba(255,255,255,.28)}',
    '.vtdl-ky-nang-hang{display:grid;grid-template-columns:84px minmax(0,1fr);gap:6px;align-items:start}',
    '.vtdl-ky-nang-ds{display:flex;flex-direction:column;gap:4px;min-width:0}',
    '.vtdl-ky-nang{display:flex;flex-wrap:wrap;gap:2px 6px;align-items:center;padding:2px 4px;border-left:2px solid var(--vien-trong)}',
    '.vtdl-ky-nang.bo{border-left-color:var(--chu-do);background:rgba(122,31,26,.07);text-decoration:line-through;text-decoration-color:var(--chu-do)}',
    '@media (max-width:520px){.vtdl-ky-nang-hang{grid-template-columns:1fr}}',
    '.vtdl-buoc{display:flex;flex-wrap:wrap;gap:4px}',
    '.vtdl-buoc span{padding:2px 8px;font-size:.9em;color:var(--muc-nhat);border:1px solid var(--vien-hud);background:rgba(255,255,255,.3)}',
    '.vtdl-buoc span.dang{color:var(--chu-do);border-color:var(--chu-do);font-weight:700;box-shadow:inset 0 0 0 1px var(--chu-do)}',
    '.vtdl-buoc span.xong{color:var(--ngoc-luc);border-color:color-mix(in srgb,var(--ngoc-luc) 60%,transparent)}',
    '.vtdl-lo-ngu{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:stretch;padding:12px 6px;border:1px dashed var(--vien-muc);background:radial-gradient(ellipse at 50% 100%,rgba(180,96,42,.14),transparent 70%)}',
    '.vtdl-o-ngu{position:relative;width:128px;min-height:118px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;padding:16px 6px 6px;text-align:center;font:inherit;color:inherit;border:1px solid var(--vien-hud);background:rgba(255,255,255,.45);cursor:pointer}',
    '.vtdl-o-ngu.trong{border-style:dashed;justify-content:center;cursor:default;color:var(--xam-nhat);background:rgba(255,255,255,.2)}',
    '.vtdl-o-ngu.dang{border-color:var(--chu-do);box-shadow:inset 0 0 0 1px var(--chu-do);color:var(--chu-do)}',
    '.vtdl-o-ngu.ket-qua{cursor:default}',
    '.vtdl-o-ngu:is(.apt-2,.apt-3,.apt-4,.apt-5,.apt-6){border-color:color-mix(in srgb,var(--apt) 60%,transparent);background:linear-gradient(180deg,color-mix(in srgb,var(--apt) 12%,transparent),rgba(255,255,255,.4) 70%)}',
    '.vtdl-o-ngu:is(.apt-5,.apt-6){box-shadow:0 0 8px color-mix(in srgb,var(--apt) 45%,transparent)}',
    '.vtdl-o-ngu img,.vtdl-o-ngu .vtdl-anh{width:44px;height:44px;object-fit:cover;border:1px solid var(--vien-trong);background:var(--giay);display:grid;place-items:center;color:var(--chu-do);font-size:22px}',
    '.vtdl-o-ngu .vtdl-hang-tag{justify-content:center}',
    '.vtdl-ten-o{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.vtdl-o-ngu:is(.apt-2,.apt-3,.apt-4,.apt-5,.apt-6) .vtdl-ten-o{color:var(--apt)}',
    '.vtdl-nhan-o{position:absolute;top:2px;left:4px;font-size:10px;color:var(--muc-nhat)}',
    '.vtdl-cong{font-size:24px;line-height:1}',
    '@media (max-width:520px){.vtdl-o-ngu{width:calc(50% - 26px);min-width:110px}.vtdl-mui.lon{font-size:16px}}',
    '.vtdl-thuong{color:var(--cam-do)}',
    '.vtdl-nut-dau{display:flex;gap:6px;align-items:center;flex:none;margin-left:auto}',
    '.vtdl-hoi,.vtdl-hoi.nut-nho,.vtdl-hoi .nut-nho{min-width:36px;min-height:36px;padding:0;border-radius:50%;font-weight:700;color:var(--chu-do)}',
    '.vtdl-gt h3{margin:10px 0 4px;color:var(--chu-do);font-size:1.02em;display:flex;align-items:center;gap:6px}',
    '.vtdl-gt ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:3px}',
    '.vtdl-moi{font-size:10px;padding:0 5px;color:var(--giay);background:var(--chu-do);font-weight:400}',
    '.vtdl-chon-ds{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;align-items:stretch}',
    '.vtdl-chon-mot{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0;text-align:left;padding:6px 8px;font:inherit;color:inherit;cursor:pointer;border:1px solid var(--vien-hud);background:rgba(255,255,255,.3)}',
    '.vtdl-chon-dau{display:flex;flex-wrap:wrap;gap:4px;align-items:center;width:100%}',
    '.vtdl-dau-chon{margin-left:auto;color:var(--chu-do);font-weight:700}',
    '.vtdl-chon-mot .vtdl-mo-ta{flex-basis:auto}',
    '@media (max-width:520px){.vtdl-chon-ds{grid-template-columns:1fr}}',
    '.vtdl-chon-mot:hover{border-color:var(--chu-do)}',
    '.vtdl-chon-mot.chon{border-color:var(--chu-do);box-shadow:inset 0 0 0 1px var(--chu-do);background:rgba(122,31,26,.06)}',
    '.vtdl-chon-mot.mo{opacity:.55}',
    '.vtdl-the-vai{position:absolute;top:2px;right:3px;font-size:10px;padding:0 4px;color:var(--giay);background:var(--chu-do)}',
    '.vtdl-the-vai.phu{background:var(--muc-nhat)}',
    // --- đầu lò gọn, ⓘ bấm mở, chip, thanh dính đáy, thẻ xác nhận ---
    '.vtdl-hoi button{min-width:36px;min-height:36px}',
    '.vtdl-dau-cot{display:flex;flex-direction:column;gap:4px;flex:1 1 auto;min-width:0}',
    '.vtdl-dau-hang{display:flex;align-items:center;gap:6px 10px;flex-wrap:wrap;min-width:0}',
    '.vtdl-dau-hang .vtdl-dinh{width:34px;height:34px;font-size:22px}',
    // Nút ⓘ tròn: phải thắng luật '.hud-khung button' của game (đệm 3px 9px, góc 1px, nền gradient).
    '.vtdl-i,.hud-khung button.vtdl-i{position:relative;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:18px;height:18px;min-width:0;min-height:0;margin:0 0 0 4px;padding:0;border:1px solid var(--vien-trong);border-radius:50%;background:transparent;box-shadow:none;color:var(--muc-nhat);font:italic 700 11px/1 Georgia,"Times New Roman",serif;text-align:center;cursor:pointer;vertical-align:middle;flex:none}',
    '.hud-khung button.vtdl-i:hover:not(:disabled){background:transparent;color:var(--chu-do);border-color:var(--chu-do)}',
    '.hud-khung button.vtdl-i:active:not(:disabled){transform:none;box-shadow:none}',
    // Hộp nhỏ/vừa của mod (xác nhận, kết quả, giới thiệu): cao theo nội dung thay vì 600px / gần cả màn hình như modal game.
    '.hud-khung.ui-modal.mod-kit-modal:not(.ui-modal-lg):has(.vtdl){height:auto}',
    '.vtdl-i::after{content:"";position:absolute;inset:-9px}',
    '.vtdl-i.mo,.hud-khung button.vtdl-i.mo{color:var(--chu-do);border-color:var(--chu-do)}',
    '.vtdl-giai{font-size:.9em;color:var(--muc-nhat);padding:4px 8px;margin:2px 0;border-left:2px solid var(--vang-kim);background:rgba(255,255,255,.3);white-space:pre-line}',
    '.vtdl-tang{color:var(--ngoc-luc)}',
    '.vtdl-giam{color:var(--chu-do)}',
    '.vtdl-chip-nho{display:inline-flex;align-items:center;gap:3px;padding:0 6px;font-size:.88em;border:1px solid var(--vien-trong);white-space:nowrap}',
    '.vtdl-rui{color:var(--chu-do);border-color:color-mix(in srgb,var(--chu-do) 45%,transparent);background:color-mix(in srgb,var(--chu-do) 6%,transparent)}',
    '.vtdl-hang-chip{display:flex;flex-wrap:wrap;gap:4px;align-items:center}',
    '.vtdl-tieu{display:flex;align-items:center;gap:4px;font-weight:700;color:var(--chu-do)}',
    '.vtdl-tieu-w{display:flex;flex-direction:column}',
    '.vtdl-dong-w{display:flex;flex-direction:column}',
    '.vtdl-the-so{display:inline-flex;flex-direction:column;align-items:center;min-width:64px;padding:3px 8px;border:1px solid var(--vien-trong);background:rgba(255,255,255,.3)}',
    '.vtdl-the-so>b{font-size:1.5em;line-height:1.15}',
    '.vtdl-the-so>span{font-size:.85em;color:var(--muc-nhat);display:inline-flex;align-items:center}',
    '.vtdl-day{position:sticky;bottom:0;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:8px;margin-top:4px;background:var(--giay);border-top:1px solid var(--vien-muc);box-shadow:0 -4px 8px rgba(0,0,0,.06)}',
    '.vtdl-day-nut{margin-left:auto}',
    '.vtdl-day .vtdl-ly-do{text-align:left;flex:1 1 140px}',
    '.vtdl-o-dem{position:relative;display:inline-block}',
    '.vtdl-o-dem>i{position:absolute;right:-2px;bottom:-2px;padding:0 3px;font-style:normal;font-size:10px;line-height:1.3;color:var(--giay);background:var(--muc)}',
    '.vtdl-xn{display:flex;flex-direction:column;gap:8px}',
    '.vtdl-xn-dau{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    '.vtdl-xn-dau img,.vtdl-xn-dau .vtdl-anh{width:44px;height:44px;object-fit:cover;border:1px solid var(--vien-trong);background:var(--giay);display:grid;place-items:center;color:var(--chu-do);font-size:22px}',
    '.vtdl-xn-ten{display:flex;flex-direction:column;gap:2px;min-width:0}',
    '.vtdl-xn-rui{display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;color:var(--chu-do)}',
    '.vtdl-xn-rui img,.vtdl-xn-rui .vtdl-anh{width:28px;height:28px;object-fit:cover;border:1px solid var(--chu-do);display:grid;place-items:center;font-size:14px}',
    '.vtdl-tab-con>.ui-tabs{margin-bottom:4px}',
    // --- thẻ Sổ (bộ sưu tập) ---
    '.vtdl-bo-hang{display:flex;align-items:center;gap:8px;width:100%;min-height:36px;min-width:0;text-align:left;cursor:pointer}',
    '.vtdl-bo-hang>.bnv-pham{flex:none;min-width:72px}',
    '.vtdl-bo-hang .mod-kit-progress,.vtdl-bo-hang .ui-progress{flex:1 1 auto;min-width:70px}',
    '.vtdl-bo-hang.mo{box-shadow:inset 0 0 0 1px var(--chu-do)}',
    '.vtdl-so-luoi{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:3px;padding:4px;border:1px solid var(--vien-trong)}',
    '.vtdl-so-o{display:block;min-width:0}',
    '.vtdl-so-o.chua{opacity:.3;filter:grayscale(1)}',
    '@media (prefers-reduced-motion:reduce){.vtdl-dinh.luyen{animation:none}}',
    '@media (max-width:700px){.vtdl-than{grid-template-columns:1fr}.vtdl-tui{max-height:none;overflow:visible}}',
    '@media (max-width:420px){.vtdl-dinh{width:34px;height:34px;font-size:22px}.vtdl-ngu-ds{grid-template-columns:1fr 1fr}}'
  ].join('\n');

  function trangThai() {
    try {
      var st = TT.state();
      return st && st.run && st.run.nhanVat ? st : null;
    } catch (e) { return null; }
  }
  function el(doc, tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  }
  function nhanPham(doc, pham) { return el(doc, 'b', 'bnv-pham pham-' + pham, TEN_PHAM[pham]); }
  // Một dòng "nhãn ... giá trị". giai: lời giải thích, hiện bằng nút ⓘ cạnh nhãn (bấm mở / đóng, chạy cả trên cảm ứng).
  function dong(doc, nhan, giaTri, giai) {
    var r = el(doc, 'div', 'vtdl-dong');
    var l = el(doc, 'span', 'hud-phu', nhan);
    r.appendChild(l);
    var b = el(doc, 'b');
    if (giaTri && giaTri.nodeType) b.appendChild(giaTri); else b.textContent = String(giaTri == null ? '' : giaTri);
    r.appendChild(b);
    if (!giai) return r;
    var i = nutI(doc, giai), w = el(doc, 'div', 'vtdl-dong-w');
    l.appendChild(i.nut);
    w.appendChild(r);
    w.appendChild(i.hop);
    return w;
  }
  // Nút ⓘ + hộp giải thích (ẩn tới khi bấm). Chữ chỉ đổ vào hộp khi mở.
  function nutI(doc, giai, hop) {
    var n = el(doc, 'button', 'vtdl-i', 'i');
    n.type = 'button';
    n.title = String(giai);
    n.setAttribute('aria-label', 'Giải thích');
    n.setAttribute('aria-expanded', 'false');
    var h = hop || el(doc, 'div', 'vtdl-giai');
    h.hidden = true;
    n.addEventListener('click', function (e) {
      e.stopPropagation();
      e.preventDefault();
      var mo = h.hidden;
      h.hidden = !mo;
      h.textContent = mo ? String(giai) : '';
      n.classList.toggle('mo', mo);
      n.setAttribute('aria-expanded', mo ? 'true' : 'false');
    });
    return { nut: n, hop: h };
  }
  // Tiêu đề nhỏ kèm ⓘ (thay cho đoạn hướng dẫn ở đầu thẻ).
  function tieuDeI(doc, text, giai) {
    var w = el(doc, 'div', 'vtdl-tieu-w'), t = el(doc, 'div', 'vtdl-tieu', text);
    w.appendChild(t);
    if (giai) { var i = nutI(doc, giai); t.appendChild(i.nut); w.appendChild(i.hop); }
    return w;
  }
  // Thẻ chỉ số: số to tô màu + nhãn nhỏ (ⓘ nếu có giải thích).
  function theSo(doc, so, nhan, giai, lop) {
    var w = el(doc, 'div', 'vtdl-the-so');
    var b = el(doc, 'b', lop || null);
    if (so && so.nodeType) b.appendChild(so); else b.textContent = String(so);
    w.appendChild(b);
    var n = el(doc, 'span', null, nhan);
    w.appendChild(n);
    if (giai) { var i = nutI(doc, giai); n.appendChild(i.nut); var bo = el(doc, 'div'); bo.appendChild(w); bo.appendChild(i.hop); bo.style.display = 'inline-flex'; bo.style.flexDirection = 'column'; return bo; }
    return w;
  }
  function chip(doc, text, lop, title) {
    var s = el(doc, 'span', 'vtdl-chip-nho' + (lop ? ' ' + lop : ''), text);
    if (title) s.title = title;
    return s;
  }
  // Hàng nút lọc dạng thẻ (1.18.0, thay select): ds = [{ value, label, tip, pham }]; bấm là đổi ngay.
  // k(kind, props) tạo phần tử kit (người gọi tự hủy). 2.0.2: xếp lưới, tự xuống hàng, không phải cuộn ngang.
  // 2.1.0: o.icon = { ten, mau } (icon game qua prop icon của kit.button; màu qua biến --ic trên phần tử bọc).
  // 2.2.0: o.icon = { dau } (dấu lối của game) / { he } (ô màu hệ của game): nút tự vẽ bằng lớp nút của game, bọc trong kit.tip
  // để có tip game (rê / nhấn giữ). Nút kit do game vẽ (React, không đồng bộ): KHÔNG sửa DOM bên trong nút kit.
  function hangTab(doc, k, ds, cur, onChange) {
    var h = el(doc, 'div', 'vtdl-tab-loc');
    h.setAttribute('role', 'tablist');
    ds.forEach(function (o) {
      var chon = String(o.value) === String(cur);
      var bam = function () { if (!chon) onChange(o.value); };
      var ic = o.icon || null;
      if (ic && ic.ten && !coIconGame(ic.ten)) ic = null;
      if (ic && ic.dau && !DAU_GAME[ic.dau]) ic = null;
      var tip = ic ? o.label + (o.tip ? ' · ' + o.tip : '') : o.tip;
      var b;
      if (ic && (ic.dau || ic.he)) {
        b = nutTuVe(doc, k, chon, tip, o.label, bam, ic.dau ? nodeDau(doc, ic.dau, ic.mau) : nodeHe(doc, ic.he, ic.chiO ? '' : o.label));
        if (ic.dau || ic.chiO) { b.classList.add('vtdl-co-ic'); h.classList.add('vtdl-tab-icon'); }
        else h.classList.add('vtdl-tab-vua');
      } else {
        var props = { text: ic ? '' : o.label, kind: chon ? 'chinh' : 'nho', tip: tip || undefined, onClick: bam };
        if (ic) props.icon = ic.ten;
        b = k('button', props);
        if (!b || !b.classList) { h.appendChild(b); return; }
        if (ic) {
          b.classList.add('vtdl-co-ic', 'vtdl-ic-nut');
          b.style.setProperty('--ic', ic.mau);
          b.setAttribute('aria-label', o.label);
          h.classList.add('vtdl-tab-icon');
        }
      }
      if (chon) b.setAttribute('data-chon', '1');
      // ● màu phẩm; ◆ đỏ nhạt = phái tà đạo chưa có dấu (vẽ bằng ::before của nút).
      if (o.pham || (o.ta && !(ic && ic.dau))) {
        b.classList.add('vtdl-cham');
        if (o.ta) b.classList.add('ta');
        b.style.setProperty('--cham', o.ta ? 'color-mix(in srgb,var(--chu-do) 75%,transparent)' : 'var(--pham-' + o.pham + ')');
      }
      h.appendChild(b);
    });
    return h;
  }
  // Nút tự vẽ (lớp nút của game) trong kit.tip.
  function nutTuVe(doc, k, chon, tip, ten, bam, noiDung) {
    var w = null;
    try { w = tip ? k('tip', { text: tip }) : null; } catch (e) { w = null; }
    if (!w) w = el(doc, 'span');
    w.classList.add('vtdl-nut-tv');
    var b = doc.createElement('button');
    b.type = 'button';
    b.className = chon ? 'btn-act nut-chinh' : 'btn-act btn-flat btn-sm';
    b.setAttribute('data-ui', chon ? 'button_primary' : 'button');
    b.setAttribute('aria-label', ten);
    b.setAttribute('aria-pressed', chon ? 'true' : 'false');
    if (!w.classList.contains('mod-kit')) b.title = tip || ten;
    if (noiDung) b.appendChild(noiDung);
    b.addEventListener('click', bam);
    w.appendChild(b);
    return w;
  }
  /* ---- Dấu lối của game (2.2.0) ----
   * Chép từ game 0.3.6h (hud/ui/sealGlyphs, bảng SEAL_GLYPHS): mỗi dấu = path fill (f, fill-rule evenodd, viewBox 24) + tùy chọn
   * nét (l, độ dày w). Màu theo lớp game .bnv-tt-loi-tu.<key> / .ta (đồ tà). Chữ Hán là dạng dự phòng như game (ITEM_STYLE_DEFS). */
  var DAU_GAME = {
    the: {f: ["M3 8a2.2 2.2 0 0 1 4.2-1V5.2a2.2 2.2 0 0 1 4.4 0a2.2 2.2 0 0 1 4.4 0v1a2.2 2.2 0 0 1 4.5 1V14c0 3-1.5 4.5-3 5.5V23H7v-3.5C4.5 18 3 16 3 13zM6 11.5v2.2h7.5v3h2.2v-5.2z"]},
    kiem: {f: ["M22.5 1.5L21 8L11.5 17.5L6.5 12.5L16 3z"],l: "M4 11.5L12.5 20M7 17L2.5 21.5",w: 3},
    phat: {f: ["M12 2C16 6 16.5 12 12 18C7.5 12 8 6 12 2zM4.5 6C7 7 7.5 13 10.5 18.5C6 17.5 3.5 12 4.5 6zM19.5 6C17 7 16.5 13 13.5 18.5C18 17.5 20.5 12 19.5 6zM.5 12.5C3 18.5 7 20 12 20C17 20 21 18.5 23.5 12.5C23 19.5 18 22.5 12 22.5C6 22.5 1 19.5 .5 12.5z"]},
    puppet: {f: ["M9 5.5h6v5.5H9zM7.5 12.5h9v6h-9z"],l: "M2 2h20M4 2V14.5M20 2V14.5M9.5 18v5.5M14.5 18v5.5",w: 2.6},
    ngu_linh: {f: ["M12 11.5c4 0 7.5 4 7.5 7.5c0 4-4 3.5-7.5 3.5s-7.5.5-7.5-3.5c0-3.5 3.5-7.5 7.5-7.5zM.8 9.5a2.5 3.2 0 1 0 5 0a2.5 3.2 0 1 0-5 0zM6.3 4.7a2.6 3.5 0 1 0 5.2 0a2.6 3.5 0 1 0-5.2 0zM12.5 4.7a2.6 3.5 0 1 0 5.2 0a2.6 3.5 0 1 0-5.2 0zM18.2 9.5a2.5 3.2 0 1 0 5 0a2.5 3.2 0 1 0-5 0z"]},
    dao: {f: ["M18.5 11.5L10 3.8C8 4 4.5 3 1.5 .5C0 9 5 16 12.5 17.5z"],l: "M20 10L11 19M16.5 16L21.5 21.5",w: 3},
    trong_binh: {f: ["M3 2h18v10H3z"],l: "M12 11V23",w: 4.4},
    am_khi: {f: ["M12 .5L15.5 8.5L23.5 12L15.5 15.5L12 23.5L8.5 15.5L.5 12L8.5 8.5zM12 9.6a2.4 2.4 0 1 0 0 4.8a2.4 2.4 0 1 0 0-4.8z"]},
    huyet: {f: ["M12 1C15.5 7 20 11 20 15.5a8 8 0 0 1-16 0C4 11 8.5 7 12 1z"]},
    hop_hoan: {f: ["M12 22C4 15.5 1 12 1 7.8C1 4.5 3.5 2 6.7 2C9 2 11 3.3 12 5.3C13 3.3 15 2 17.3 2C20.5 2 23 4.5 23 7.8C23 12 20 15.5 12 22z"]},
    thi: {f: ["M8 1h8l4.5 7L17 23H7L3.5 8zM9 3.8L6.5 8.3L6.9 10h10.2l.4-1.7L15 3.8zM7.5 12.6L9.2 20.2h5.6l1.7-7.6z"]},
    quy: {f: ["M12 1a8.5 8.5 0 0 1 8.5 8.5V23l-4.2-3L12 23l-4.3-3L3.5 23V9.5A8.5 8.5 0 0 1 12 1zM8.7 7.5a1.9 2.5 0 1 0 0 5a1.9 2.5 0 1 0 0-5zM15.3 7.5a1.9 2.5 0 1 0 0 5a1.9 2.5 0 1 0 0-5z"]},
    doc: {f: ["M12 1C18 1 22 5 22 10.5c0 3-1.5 5-3.5 6.5v5.5h-13V17C3.5 15.5 2 13.5 2 10.5C2 5 6 1 12 1zM8 8.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5zM16 8.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5zM10.8 18v4.5h2.4V18z"]},
    curse: {f: ["M.5 12C4 6.5 8 4 12 4s8 2.5 11.5 8C20 17.5 16 20 12 20S4 17.5 .5 12zM12 6C9.5 9.5 9.5 14.5 12 18C14.5 14.5 14.5 9.5 12 6z"]},
    ma: {f: ["M2 1C2 5 4 6.5 7 6.5h10C20 6.5 22 5 22 1C24 6 23 9.5 20.5 11C20.5 17 17 21 12 23.5C7 21 3.5 17 3.5 11C1 9.5 0 6 2 1zM6.5 11l1 3.5l3.5.5zM17.5 11l-1 3.5l-3.5.5z"]},
    phu: {f: ["M4.5 .5h15V23.5L15.7 21L12 23.5L8.3 21L4.5 23.5zM12 3.2a2.8 2.8 0 1 0 0 5.6a2.8 2.8 0 1 0 0-5.6zM7.5 10.6v2.2h9v-2.2zM7.5 14.7v2.2h9v-2.2z"]},
    tran: {f: ["M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z"],l: "M12 1.8L22.2 12L12 22.2L1.8 12zM4.8 4.8h14.4v14.4H4.8z",w: 2.2},
    am: {f: ["M19.4 0.6L22 2.8 15.9 10C16.8 14.1 16.1 18 13.6 20.9 10.6 24.5 6.7 24.5 3.6 22S-0.1 15.5 2.9 11.9C5.4 9 9.1 7.6 13.3 7.8ZM13.5 9.3L6.4 17.7 7.3 18.5 14.4 10.1ZM3.9 16.3L2.6 17.7 8 22.2 9.2 20.8Z","M15.9-0.4L23.5 6 22.3 7.5 14.7 1ZM13.8 2.1L21.4 8.5 20.2 10 12.5 3.6Z"]},
    nho: {f: ["M1 4C5 3 8.5 3.5 11 5.5V21C8.5 19 5 18.5 1 19.5zM23 4C19 3 15.5 3.5 13 5.5V21C15.5 19 19 18.5 23 19.5z"]},
    am_sat: {f: ["M12 .5C19 2.5 22 8 22 14c0 4-1 7-2.5 9.5h-15C3 21 2 18 2 14C2 8 5 2.5 12 .5zM5.5 10.5v4l4.5 1.5h4l4.5-1.5v-4L12 12.5z"]},
    dan: {f: ["M10 .5h4V3a4.8 4.8 0 0 1 1.7 7.5A7 7 0 0 1 17 23H7a7 7 0 0 1 1.3-12.5A4.8 4.8 0 0 1 10 3zM7 14.8v2.4h10v-2.4z"]},
    khi: {f: ["M10 1h4v2.5c4 1 5.5 4.5 5.5 8.5c0 3 .8 4.5 2.5 6.5H2C3.7 16.5 4.5 15 4.5 12c0-4 1.5-7.5 5.5-8.5zM9 20h6a3 3 0 0 1-6 0z"]},
    cong: {f: [],l: "M3 2L19 18M21 2L5 18M14 20.5L21.5 13M10 20.5L2.5 13M18 17L22 21.5M6 17L2 21.5",w: 3},
    thu: {f: ["M12 .8L21.5 4V11.500C21.5 17 17.5 21 12 23.300C6.5 21 2.5 17 2.5 11.500V4zM12 4V19.800C15.5 18 18.3 15.2 18.3 11.500V6.200z"]},
    khong_che: {f: ["M3 10.500h18V23H3zM10.5 14v5h3v-5z"],l: "M6.7 11V7.500a5.3 5.3 0 0 1 10.6 0V11",w: 3},
    hoi_phuc: {f: ["M8.5 1.500h7v7h7v7h-7v7h-7v-7h-7v-7h7z"]}
  };
  var CHU_DAU = { the: '體', kiem: '劍', phat: '佛', puppet: '傀', ngu_linh: '御', dao: '刀', trong_binh: '重', am_khi: '鏢', huyet: '血',
    hop_hoan: '媚', thi: '屍', quy: '魂', doc: '毒', curse: '咒', ma: '魔', phu: '符', tran: '陣', am: '樂', nho: '儒', am_sat: '刺', dan: '丹', khi: '器' };
  var DAU_TA = { huyet: 1, hop_hoan: 1, thi: 1, quy: 1, doc: 1, curse: 1, ma: 1 };
  // Phái (đuôi id school / phái phụ) → dấu lối.
  var PHAI_DAU = { kiem: 'kiem', the: 'the', phat: 'phat', am: 'am', dan: 'dan', khi: 'khi', phu: 'phu', tran: 'tran', ngu_thu: 'ngu_linh',
    khoi_loi: 'puppet', ma: 'ma', thi: 'thi', quy: 'quy', doc: 'doc', hop_hoan: 'hop_hoan', am_sat: 'am_sat', nho: 'nho', ma_huyet: 'huyet',
    curse: 'curse', dao: 'dao', trong_binh: 'trong_binh', am_khi: 'am_khi' };
  var SVG_NS = 'http://www.w3.org/2000/svg';
  function nodeDau(doc, key, mau) {
    var g = DAU_GAME[key];
    var s = el(doc, 'span', 'vtdl-dau' + (mau ? '' : ' bnv-tt-loi-tu ' + (DAU_TA[key] ? 'ta' : key)));
    if (mau) s.style.color = mau;
    try {
      var svg = doc.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('class', 'ui-seal-glyph');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'currentColor');
      svg.setAttribute('fill-rule', 'evenodd');
      svg.setAttribute('aria-hidden', 'true');
      g.f.forEach(function (d) { var p = doc.createElementNS(SVG_NS, 'path'); p.setAttribute('d', d); svg.appendChild(p); });
      if (g.l) {
        var p2 = doc.createElementNS(SVG_NS, 'path');
        p2.setAttribute('d', g.l); p2.setAttribute('fill', 'none'); p2.setAttribute('stroke', 'currentColor');
        p2.setAttribute('stroke-width', String(g.w || 3)); p2.setAttribute('stroke-linejoin', 'round');
        svg.appendChild(p2);
      }
      s.appendChild(svg);
    } catch (e) { s.textContent = CHU_DAU[key] || '•'; }
    return s;
  }
  // Hệ như game vẽ linh căn: ui-he-label ui-he-chip > ui-he-entry > ui-he-dot he-<hệ> + tên (ten trống = chỉ ô màu).
  function nodeHe(doc, he, ten) {
    var c = el(doc, 'span', 'ui-he-label ui-he-chip vtdl-he');
    var e = el(doc, 'span', 'ui-he-entry');
    var d = el(doc, 'span', 'ui-he-dot he-' + he);
    d.setAttribute('aria-hidden', 'true');
    e.appendChild(d);
    if (ten) e.appendChild(doc.createTextNode(ten));
    c.appendChild(e);
    return c;
  }
  /* ---- Icon thay chữ (2.1.0): icon của game (kit.icon) tô màu theo biến CSS game; hệ dùng chữ Hán trên nền màu hệ của game ---- */
  function mauHe(h, dam) { return 'color-mix(in srgb,var(--he-' + h + ') ' + (dam || 65) + '%,var(--muc))'; }
  var ICON_LOAI = {
    cong_phap: ['book-open', mauHe('thuy')], phap_khi: ['blade', 'var(--chu-do)'], dan_duoc: ['flask', 'var(--ngoc-luc)'],
    linh_duoc: ['herb', mauHe('moc')], nguyen_lieu: ['pickaxe', mauHe('tho')], yeu_tai: ['paw', 'var(--cam-do)'],
    phu_luc: ['talisman', 'var(--vang-kim)'], don_phuong: ['scroll', 'var(--muc-nhat)'], tru_vat: ['bag', mauHe('tho', 55)],
    dung_cu: ['wrench', mauHe('kim', 40)], phuong_tien: ['flying-bird', mauHe('phong')], di_hoa: ['fire', mauHe('hoa', 80)],
    dac_san: ['store', 'var(--vang-kim)'], lenh_bai: ['stamp', 'var(--chu-do)'], tran_van: ['sparkles', mauHe('loi')],
    trung_thu: ['egg', 'var(--vang-kim)'], tran_ban: ['aegis', mauHe('loi')], puppet_part: ['gear', 'var(--muc-nhat)'], khac: ['dot', 'var(--muc-nhat)']
  };
  // Ngự linh → dấu lối của game (thú ngự linh 御, khôi lỗi 傀, thi 屍, hồn 魂, trùng 毒).
  var DAU_NGU = { thu: 'ngu_linh', linh_thu: 'ngu_linh', khoi_loi: 'puppet', thi: 'thi', hon: 'quy', trung: 'doc' };
  function icLoai(l) { var x = ICON_LOAI[l]; return x ? { ten: x[0], mau: x[1] } : null; }
  function icNgu(l) { return DAU_NGU[l] ? { dau: DAU_NGU[l] } : null; }
  function icHe(h) { return TEN_HE[h] ? { he: h } : null; }
  // Công dụng: 4 nhóm chiêu có dấu game (cong / khong_che / thu / hoi_phuc), còn lại icon kit.
  function icCd(c) { var x = CONG_DUNG[c]; return !x ? null : DAU_GAME[c] ? { dau: c, mau: x[2] } : { ten: x[1], mau: x[2] }; }
  // Phái: dấu lối; phái theo hệ (chỉ lọc he) → ô màu hệ; phái mới chưa có dấu → giữ chữ.
  function icPhai(p) {
    var duoi = String(p.id).replace(/^[^.]*\./, ''), key = PHAI_DAU[duoi];
    if (key && DAU_GAME[key]) return { dau: key };
    var loc = p.loc || {};
    if (loc.he && !loc.tag && mang(loc.he).length) return { he: String(mang(loc.he)[0]), chiO: true };
    return null;
  }
  // Tên icon game có thật không (kit.iconNames của game; không có hàm thì tin tên trong bảng). Không có → nút giữ chữ.
  var dsIconGame = null;
  function coIconGame(ten) {
    if (!ten) return false;
    try {
      if (!dsIconGame) {
        var f = MOD && MOD.ui && MOD.ui.kit && MOD.ui.kit.iconNames;
        dsIconGame = typeof f === 'function' ? (f() || []) : true;
      }
      return dsIconGame === true || dsIconGame.indexOf(ten) >= 0;
    } catch (e) { return true; }
  }
  // Hàng có nhãn ngắn bên trái + hàng nút thẻ (định hướng, Liên hoàn).
  function hangNhanTab(doc, nhan, tab) {
    var h = el(doc, 'div', 'vtdl-hang-nhan');
    h.appendChild(el(doc, 'span', 'hud-phu', nhan));
    h.appendChild(tab);
    cuonTabChon(tab);
    return h;
  }
  // Ô vào tab: cuộn nút đang chọn vào tầm nhìn (hàng dài trên điện thoại).
  function cuonTabChon(h) {
    try {
      var w = h.ownerDocument.defaultView, f = function () {
        var c = h.querySelector('[data-chon]');
        if (c && h.scrollWidth > h.clientWidth) h.scrollLeft = Math.max(0, c.offsetLeft - h.offsetLeft - 24);
      };
      if (w && w.requestAnimationFrame) w.requestAnimationFrame(f); else f();
    } catch (e) { /* bỏ qua */ }
  }
  var PT_THIEN_TUONG = Math.round(TI_LE_THIEN_TUONG * 100) + '%';
  var GIAI_THIEN_TUONG = 'Thiên tượng mỗi lò (tung riêng): Song phẩm ' + PT_THIEN_TUONG + ' ra thêm 1 món; Thượng hạng ' + PT_THIEN_TUONG +
    ' mỗi món có chia hạng (đan, phù, trận bàn, pháp khí) ra hạng Thượng.';
  // Chip luật lò: "✓ 100%" · "◈ 0" · "✦ 10%" (tooltip giải thích).
  function chipLuatLo(doc) {
    var r = el(doc, 'span', 'vtdl-hang-chip');
    r.appendChild(chip(doc, '✓ 100%', 'vtdl-ok', 'Mọi thao tác luôn thành'));
    r.appendChild(chip(doc, '◈ 0', null, 'Không tốn linh thạch, không giới hạn lượt'));
    r.appendChild(chip(doc, '✦ ' + PT_THIEN_TUONG, 'vtdl-vang', GIAI_THIEN_TUONG));
    return r;
  }
  // Chip sổ trong hộp kết quả: "📜 Mới ×2", "📜 Đủ bộ".
  function chipSo(doc, so) {
    var r = [];
    if (!so) return r;
    var moi = so.moi || [];
    if (moi.length) {
      r.push(chip(doc, '📜 Mới' + (moi.length > 1 ? ' ×' + moi.length : ''), 'vtdl-ok',
        'Món mới vào sổ: ' + moi.map(function (id) { return (TT.content.items.get(id) || {}).ten || id; }).join(', ')));
    }
    (so.bo || []).forEach(function (b) {
      r.push(chip(doc, '📜 Đủ bộ', 'vtdl-vang', 'Đủ bộ ' + tenLoai(b.loai).toLowerCase() + ' ' + TEN_PHAM[b.pham]));
    });
    return r;
  }
  // Ô icon vật + số lượng ở góc.
  function oIconDem(doc, k, id, so, size) {
    var o = el(doc, 'span', 'vtdl-o-dem');
    if (TT.content.items.has(id)) o.appendChild(k('itemIcon', { id: id, size: size || 28 }));
    else o.appendChild(el(doc, 'span', 'hud-phu', id));
    if (so > 1) o.appendChild(el(doc, 'i', null, '×' + so));
    o.title = ((TT.content.items.get(id) || {}).ten || id) + (so > 1 ? ' ×' + so : '');
    return o;
  }

  // Hộp xác nhận dạng thẻ (kit.modal). mount(h, k): k(kind, props) tạo phần tử kit (tự hủy khi đóng).
  // Trả Promise<boolean>: true khi bấm nút chính (bên phải), false khi Hủy / đóng.
  // 2.0.0: không còn rủi ro nên chỉ hỏi khi dùng đồ Nghịch Thiên (lò vật phẩm) hoặc hiến tế ngự linh; nơi gọi tự quyết.
  var XN_MO = false;   // đang mở 1 hộp xác nhận: bấm đúp nút không mở hộp thứ 2
  function xacNhanThe(o) {
    if (XN_MO) return Promise.resolve(false);
    var els = [];
    function k(kind, props) { var e = MOD.ui.kit[kind](props); els.push(e); return e; }
    try {
      var m = MOD.ui.kit.modal({
        title: o.title, size: 'sm', closeOnBackdrop: true,
        buttons: [{ text: 'Hủy' }, { text: o.ok || 'Đồng ý', kind: 'chinh' }],
        mount: function (h) {
          h.style.flex = '1 1 auto';
          h.style.minHeight = '0';
          h.style.overflowY = 'auto';
          var doc = h.ownerDocument, w = el(doc, 'div', 'vtdl vtdl-xn');
          try { o.mount(w, k, doc); } catch (e) { MOD.log('Lỗi vẽ hộp xác nhận: ' + loiCua(e)); }
          h.appendChild(w);
          return function () { els.forEach(function (x) { try { x.destroy(); } catch (e2) { /* bỏ qua */ } }); els = []; };
        }
      });
      XN_MO = true;
      return Promise.resolve(m && m.closed).then(function (i) { XN_MO = false; return i === 1; }, function () { XN_MO = false; return false; });
    } catch (e) {
      XN_MO = false;
      MOD.log('Không mở được hộp xác nhận: ' + loiCua(e));
      return Promise.resolve(false);
    }
  }
  // Các khối dựng sẵn cho thẻ xác nhận.
  function xnDau(doc, anh, dong1, dong2) {
    var r = el(doc, 'div', 'vtdl-xn-dau');
    if (anh) r.appendChild(anh);
    var t = el(doc, 'div', 'vtdl-xn-ten');
    if (dong1) t.appendChild(dong1.nodeType ? dong1 : el(doc, 'b', null, dong1));
    if (dong2) t.appendChild(dong2);
    r.appendChild(t);
    return r;
  }
  function xnRuiRo(doc, text, nodes) {
    var r = el(doc, 'div', 'vtdl-xn-rui');
    r.appendChild(el(doc, 'b', null, '⚠ ' + text));
    (nodes || []).forEach(function (n) { if (n) r.appendChild(n); });
    return r;
  }
  // "a → b ▲/▼" với phần mới tô màu.
  function truocSau(doc, a, b, tang) {
    var s = el(doc, 'span', 'vtdl-hang-tag');
    s.appendChild(a.nodeType ? a : el(doc, 'span', null, a));
    s.appendChild(el(doc, 'span', 'vtdl-mui', '→'));
    var bn = b.nodeType ? b : el(doc, 'b', tang === true ? 'vtdl-tang' : tang === false ? 'vtdl-giam' : null, b);
    s.appendChild(bn);
    if (tang === true) s.appendChild(el(doc, 'span', 'vtdl-tang', '▲'));
    else if (tang === false) s.appendChild(el(doc, 'span', 'vtdl-giam', '▼'));
    return s;
  }
  function dauKhoa(doc) {
    var i = el(doc, 'i', 'ui-item-lock');
    i.setAttribute('aria-label', 'Đã khóa');
    var s = el(doc, 'span', 'khoa-an');
    s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--an', 'url(/img/node/khoa.webp)');
    i.appendChild(s);
    return i;
  }
  // Phần tử cha gần nhất đang cuộn được (khung lò trong modal).
  function khungCuon(n) {
    try {
      var w = n.ownerDocument.defaultView;
      for (var p = n.parentElement; p; p = p.parentElement) {
        var oy = w.getComputedStyle(p).overflowY;
        if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight) return p;
      }
    } catch (e) { /* bỏ qua */ }
    return null;
  }
  function giuCao(n) { var h = n.offsetHeight; if (h) n.style.minHeight = h + 'px'; }
  function thaCao(n) {
    var w = n.ownerDocument.defaultView;
    if (w && w.requestAnimationFrame) w.requestAnimationFrame(function () { w.requestAnimationFrame(function () { n.style.minHeight = ''; }); });
    else n.style.minHeight = '';
  }
  function chuKy(st) {
    var run = st && st.run, nv = run && run.nhanVat;
    if (!nv) return [run];
    return [run.ketThuc, run.tran, run.nam, nv.linhThach, nv.tuiDo, nv.kinhMach, nv.trangBi, nv.lockedItems, nv.canhGioi,
      nv.familiars, nv.familiarSlots, nv.petSlot, run.modData];
  }
  function khac(a, b) {
    if (!a || !b || a.length !== b.length) return true;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return true;
    return false;
  }
  function theoDoi(fn) {
    var cu = chuKy(TT.state());
    try {
      return TT.subscribe(function () {
        var moi = chuKy(TT.state());
        if (khac(moi, cu)) { cu = moi; fn(); }
      });
    } catch (e) {
      MOD.log('Không theo dõi được trạng thái: ' + loiCua(e));
      return null;
    }
  }
  // Khung tự vẽ lại toàn bộ khi dữ liệu đổi (dùng cho thẻ không có ô nhập chữ).
  function khungTuVe(host, ve) {
    var doc = host.ownerDocument, els = [];
    function k(kind, props) { var e = MOD.ui.kit[kind](props); els.push(e); return e; }
    function don() { els.forEach(function (e) { try { e.destroy(); } catch (x) { /* bỏ qua */ } }); els = []; }
    function chay() {
      try {
        giuCao(host);
        don();
        host.replaceChildren();
        ve({ doc: doc, k: k, veLai: chay, giu: function (o) { els.push(o); } });
      } catch (e) { MOD.log('Lỗi vẽ: ' + loiCua(e)); }
      thaCao(host);
    }
    chay();
    var huy = theoDoi(chay);
    return function () {
      try { if (typeof huy === 'function') huy(); } catch (e) { /* bỏ qua */ }
      don();
    };
  }

  // Gọi hành động rồi đọc kết quả mod đã ghi.
  function goiHanhDong(ten, arg) {
    var truoc = docData(trangThai() && trangThai().run);
    var seqTruoc = (truoc && truoc.seq) || 0;
    TT.game.modAction(MOD_ID, ten, arg);
    var d = docData(trangThai() && trangThai().run);
    var kq = d && d.kq;
    if (!kq || kq.seq === seqTruoc) {
      var loiGame = TT.state() && TT.state().error;
      MOD.ui.toast(loiGame ? ('Không khai lò được: ' + loiGame) : 'Lò chưa phản hồi, hãy thử lại.');
      return null;
    }
    if (kq.loi) { MOD.ui.toast(kq.loi); return null; }
    return kq;
  }

  /* ======================== Hộp kết quả ======================== */

  // Hộp kết quả: kit.modal 1 nút; mount(w, k, doc) vẽ nội dung, phần tử kit tự hủy khi đóng.
  function hopKetQua(o) {
    var els = [];
    function k(kind, props) { var e = MOD.ui.kit[kind](props); els.push(e); return e; }
    MOD.ui.kit.modal({
      title: o.title, size: o.size || 'sm', closeOnBackdrop: true,
      buttons: [{ text: o.nut || 'Xong', kind: 'chinh' }],
      mount: function (h) {
        h.style.flex = '1 1 auto';
        h.style.minHeight = '0';
        h.style.overflowY = 'auto';
        var doc = h.ownerDocument, w = el(doc, 'div', 'vtdl vtdl-kq');
        try { o.mount(w, k, doc); } catch (e) { MOD.log('Lỗi vẽ kết quả: ' + loiCua(e)); }
        h.appendChild(w);
        return function () { els.forEach(function (x) { try { x.destroy(); } catch (e2) { /* bỏ qua */ } }); els = []; };
      }
    });
  }
  function moKetQua(kq) {
    var content = TT.content;
    hopKetQua({
      title: TEN_PHAM[kq.phamRa || kq.pham + 1] + (kq.thienTuong && kq.thienTuong.length ? ' · ✦' : ''),
      nut: 'Thu vào túi',
      mount: function (w, k, doc) {
        var ttEl = khoiThienTuong(doc, kq);
        if (ttEl) w.appendChild(ttEl);
        var the = el(doc, 'div', 'vtdl-kq-the');
        if (content.items.has(kq.ra)) the.appendChild(k('itemCard', { id: kq.ra }));
        (kq.them || []).forEach(function (x) { if (content.items.has(x)) the.appendChild(k('itemCard', { id: x })); });
        w.appendChild(the);
        var hp = el(doc, 'div', 'vtdl-hang-chip');
        if (kq.he) hp.appendChild(chip(doc, 'Hệ ' + (TEN_HE[kq.he] || kq.he)));
        if (kq.nl) hp.appendChild(chip(doc, 'Ngự ' + (TEN_NGU_LINH_DH[kq.nl] || kq.nl)));
        if (kq.cd && CONG_DUNG[kq.cd]) {
          var chCd = chip(doc, CONG_DUNG[kq.cd][0]);
          chCd.style.color = CONG_DUNG[kq.cd][2];
          hp.appendChild(chCd);
        }
        if (kq.phai) hp.appendChild(chip(doc, (dsPhai(content).theoId[kq.phai] || {}).ten || kq.phai));
        if (kq.bo) {
          var bKq = dsBo(content).theoId[kq.bo], stKq = trangThai();
          if (bKq) hp.appendChild(chip(doc, '◆ ' + bKq.ten + (stKq ? ' ' + soMonBoCo(bKq, gocTrongTui(stKq.run.nhanVat)) + '/' + bKq.mon.length : ''), null, 'Bộ: món đang có / tổng'));
        }
        chipSo(doc, kq.so).forEach(function (c) { hp.appendChild(c); });
        if (hp.children.length) w.appendChild(hp);
      }
    });
  }

  // Khung thiên tượng trong hộp kết quả.
  var TEN_THIEN_TUONG = { song: 'Song phẩm · +1 vật', thuong: 'Thượng hạng · ▲' };
  function khoiThienTuong(doc, kq) {
    var tt = (kq && kq.thienTuong || []).filter(function (x) { return TEN_THIEN_TUONG[x]; });
    if (!tt.length) return null;
    var w = el(doc, 'div', 'vtdl-khung vtdl-thien-tuong');
    w.appendChild(el(doc, 'b', null, '✦ Thiên tượng ✦'));
    tt.forEach(function (x) { w.appendChild(el(doc, 'div', null, TEN_THIEN_TUONG[x])); });
    return w;
  }

  function moKetQuaLoat(kq) {
    var content = TT.content;
    hopKetQua({
      title: (kq.lienHoan ? (kq.datDich ? 'Đạt ' + TEN_PHAM[kq.dich] + ' · ' : 'Liên hoàn dừng · ') : '') + kq.loat.length + ' lò',
      size: 'md',
      mount: function (w, k, doc) {
        var ds = el(doc, 'div', 'vtdl-ds-kq'), soMoi = 0, soTT = 0;
        kq.loat.forEach(function (x, i) {
          var r = el(doc, 'div'), pr = x.phamRa || x.pham + 1;
          r.appendChild(el(doc, 'b', 'hud-phu', '#' + (i + 1)));
          if (content.items.has(x.ra)) r.appendChild(k('itemIcon', { id: x.ra, size: 24 }));
          r.appendChild(el(doc, 'span', 'bnv-pham pham-' + pr, (content.items.get(x.ra) || {}).ten || x.ra));
          if (laThuong(x.ra)) r.appendChild(chip(doc, '▲', 'vtdl-ok', 'Hạng Thượng'));
          (x.them || []).forEach(function (y) {
            if (content.items.has(y)) r.appendChild(k('itemIcon', { id: y, size: 24 }));
            r.appendChild(el(doc, 'span', 'bnv-pham pham-' + pr, '+ ' + ((content.items.get(y) || {}).ten || y)));
            if (laThuong(y)) r.appendChild(chip(doc, '▲', 'vtdl-ok', 'Hạng Thượng'));
          });
          if (x.thienTuong && x.thienTuong.length) { soTT++; r.appendChild(chip(doc, '✦', 'vtdl-vang', 'Thiên tượng')); }
          if (x.so && x.so.moi && x.so.moi.length) { soMoi += x.so.moi.length; r.appendChild(chip(doc, '📜', 'vtdl-ok', 'Món mới vào sổ')); }
          ds.appendChild(r);
        });
        w.appendChild(ds);
        var hp = el(doc, 'div', 'vtdl-hang-chip');
        if (soTT) hp.appendChild(chip(doc, '✦ ×' + soTT, 'vtdl-vang', 'Số lò gặp thiên tượng'));
        if (soMoi) hp.appendChild(chip(doc, '📜 Mới ×' + soMoi, 'vtdl-ok', 'Món mới vào sổ ở loạt này'));
        if (hp.children.length) w.appendChild(hp);
        if (kq.ghiChu) w.appendChild(el(doc, 'p', 'hud-phu', kq.ghiChu));
      }
    });
  }

  function nguLinhHienTai(kq) {
    var st = trangThai(), f = st && (st.run.nhanVat.familiars || []).find(function (x) { return x.id === kq.id; });
    return f || { kind: kq.kind, aptitude: kq.truoc && kq.truoc.aptitude };
  }
  function moKetQuaNgu(kq) {
    hopKetQua({
      title: 'Huyết mạch thăng hoa',
      nut: 'Đã rõ',
      mount: function (w, k, doc) {
        var gia = nguLinhHienTai(kq);
        var k1 = el(doc, 'div', 'vtdl-khung');
        k1.appendChild(dong(doc, kq.ten, truocSau(doc, nhanHuyetMach(doc, gia, kq.truoc.aptitude), nhanHuyetMach(doc, gia, kq.sau.aptitude), true)));
        w.appendChild(k1);
        if ((kq.tenPhu || []).length) w.appendChild(xnRuiRo(doc, 'Đã hiến tế: ' + kq.tenPhu.join(', ')));
      }
    });
  }

  /* ======================== Thẻ: Vật phẩm ======================== */

  function loHienTai(content) {
    var it = UI.lo.length ? content.items.get(UI.lo[0]) : null;
    return it ? { loai: it.loai, pham: phamCua(it) } : null;
  }

  function dsTui(nv, content) {
    var ds = [];
    if (!nv || !nv.tuiDo) return ds;
    var lo = loHienTai(content), daDung = demTheoId(UI.lo);
    Object.keys(nv.tuiDo).forEach(function (id) {
      var co = Number(nv.tuiDo[id]) || 0;
      if (co <= 0) return;
      var it = content.items.get(id);
      if (!it) return;
      var khongBan = soKhongBan(nv, id), khoa = biKhoa(nv, id);
      var lyDo = khoa ? 'Vật đã khóa, mở khóa trong túi mới bỏ vào lò được.' : lyDoCamVat(it);
      if (!lyDo && khongBan <= 0) lyDo = 'Vật đang lắp trên kinh mạch hoặc đang trang bị.';
      if (!lyDo && lo && (it.loai !== lo.loai || phamCua(it) !== lo.pham)) {
        lyDo = 'Lò đang chứa ' + tenLoai(lo.loai).toLowerCase() + ' ' + TEN_PHAM[lo.pham] + ': nguyên liệu phải cùng loại, cùng phẩm.';
      }
      var con = khoa ? 0 : Math.max(0, khongBan - (daDung[id] || 0));
      ds.push({ id: id, it: it, co: co, con: con, khoa: khoa, lyDo: lyDo, daChon: daDung[id] || 0 });
    });
    ds.sort(function (a, b) {
      return thuTuLoai(a.it.loai) - thuTuLoai(b.it.loai) || phamCua(a.it) - phamCua(b.it) ||
        String(a.it.ten).localeCompare(String(b.it.ten), 'vi');
    });
    return ds;
  }
  function locTui(ds) {
    var q = chuThuong(UI.tim).trim();
    return ds.filter(function (x) {
      if (UI.loai !== TAT_CA && x.it.loai !== UI.loai) return false;
      if (UI.pham !== TAT_CA && String(phamCua(x.it)) !== UI.pham) return false;
      if (UI.chiHopLe && (x.lyDo || x.con <= 0)) return false;
      if (q && tenTim(TT.content, x.id).indexOf(q) < 0) return false;
      return true;
    });
  }
  function donLoHopLe(st) {
    if (!st) { UI.lo = []; return; }
    var nv = st.run.nhanVat, content = TT.content, giu = [], dem = {};
    var dau = UI.lo.length ? content.items.get(UI.lo[0]) : null;
    for (var i = 0; i < UI.lo.length; i++) {
      var id = UI.lo[i], it = content.items.get(id);
      dem[id] = (dem[id] || 0) + 1;
      if (dau && hopLeNguyenLieu(it, dau.loai, phamCua(dau)) && dem[id] <= soRanh(nv, id)) giu.push(id);
    }
    UI.lo = giu;
  }
  function lyDoChan(st, content) {
    if (!st) return 'Chưa vào kiếp nào.';
    var run = st.run, nv = run.nhanVat;
    if (lyDoBan(run)) return lyDoBan(run);
    var lo = loHienTai(content);
    if (!lo) return 'Bấm vật trong túi để bỏ vào lò.';
    if (UI.lo.length < SO_NGUYEN_LIEU) return 'Thiếu ' + (SO_NGUYEN_LIEU - UI.lo.length) + ' nguyên liệu';
    var phamRa = phamRaCua(lo.pham), canCG = yeuCauCanhGioi(phamRa);
    if ((Number(nv.canhGioi) || 0) < canCG) return 'Cần ' + tenCanhGioi(canCG);
    if (!khoRaLo(content, lo.loai, lo.pham, dhCua(UI), UI.lo).length) {
      return lo.pham >= PHAM_MAX ? 'Không còn Nghịch Thiên khác' : 'Chưa có ' + TEN_PHAM[phamRa] + ' khớp định hướng';
    }
    return '';
  }
  // Kho thành phẩm của 1 lò (cùng luật với luyenMotLo): Nghịch Thiên bỏ các món gốc đang làm nguyên liệu.
  function khoRaLo(content, loai, pham, dh, ids) {
    var kho = khoThanhPham(content, loai, phamRaCua(pham), dh);
    if (pham < PHAM_MAX) return kho;
    var bo = demTheoId((ids || []).map(idGoc));
    return kho.filter(function (x) { return !bo[x]; });
  }
  // Bỏ lựa chọn định hướng không còn hợp khi đổi loại / phẩm (S giữ he / nl / phai / bo).
  // Trước: bỏ lựa chọn tự nó hết món ở kho này; sau: tổ hợp vẫn rỗng thì bỏ dần từ Bộ → Phái → Ngự → Hệ.
  function donDinhHuong(content, loai, pham, S, ids) {
    if (!loai) { KHOA_DH.forEach(function (kk) { S[kk] = ''; }); return; }
    if (S.nl && !coDinhHuongNl(loai)) S.nl = '';
    if (S.cd && !coDinhHuongNl(loai)) S.cd = '';
    KHOA_DH.forEach(function (kk) {
      if (!S[kk]) return;
      var mot = dhCua(null);
      mot[kk] = S[kk];
      if (!khoRaLo(content, loai, pham, mot, ids).length) S[kk] = '';
    });
    for (var i = KHOA_DH.length - 1; i >= 0 && !khoRaLo(content, loai, pham, dhCua(S), ids).length; i--) S[KHOA_DH[i]] = '';
  }
  // Các hàng định hướng (Hệ · Ngự · Phái · Bộ), cộng dồn: mỗi hàng chỉ hiện lựa chọn còn món khi giữ các hàng kia, kèm số món.
  // pham = phẩm NGUYÊN LIỆU (thành phẩm phẩm kế). k(kind, props) tạo phần tử kit (người gọi hủy). onDoi(): vẽ lại.
  var BO_TOI_DA_NUT = 40;   // 2.0.2: lưới tự xuống hàng nên dùng nút tới 40 bộ, nhiều hơn mới dùng select
  function veDinhHuong(doc, k, content, loai, pham, S, onDoi, nv, ids) {
    var w = el(doc, 'div', 'vtdl-dh');
    var dh = dhCua(S);
    var khoCua = function (kk) { return khoRaLo(content, loai, pham, boQuaDh(dh, kk), ids); };
    var doi = function (kk) { return function (v) { S[kk] = v === TAT_CA ? '' : v; onDoi(); }; };
    var hang = function (nhan, ds, kk, tatCa) {
      w.appendChild(hangNhanTab(doc, nhan, hangTab(doc, k, [{ value: TAT_CA, label: tatCa }].concat(ds), S[kk] || TAT_CA, doi(kk))));
    };
    // Hệ
    var demHe = {};
    khoCua('he').forEach(function (id) {
      var it = content.items.get(id);
      (it && Array.isArray(it.he) ? it.he : []).forEach(function (h) { demHe[h] = (demHe[h] || 0) + 1; });
    });
    var dsHe = Object.keys(TEN_HE).filter(function (h) { return demHe[h]; });
    if (dsHe.length) hang('Hệ', dsHe.map(function (h) { return { value: h, label: TEN_HE[h], icon: icHe(h), tip: demHe[h] + ' món' }; }), 'he', 'Mọi hệ');
    // Ngự linh (công pháp / pháp khí)
    if (coDinhHuongNl(loai)) {
      var demNl = {};
      khoCua('nl').forEach(function (id) { var kk = nlCuaVat(content.items.get(id)); if (kk) demNl[kk] = (demNl[kk] || 0) + 1; });
      var dsNl = Object.keys(TEN_NGU_LINH_DH).filter(function (x) { return demNl[x]; });
      if (dsNl.length) hang('Ngự', dsNl.map(function (x) { return { value: x, label: 'Ngự ' + TEN_NGU_LINH_DH[x].toLowerCase(), icon: icNgu(x), tip: demNl[x] + ' món' }; }), 'nl', 'Mọi món');
      // Công dụng (2.1.0): Tấn công, Khống chế, Tạo khiên, Hồi máu, Đánh lan, Độc / đốt, Bị động, Tăng tu luyện.
      var demCd = {}, khoangMa = { nap_ma: [], dot_ma: [] };
      khoCua('cd').forEach(function (id) {
        var it0 = content.items.get(id), cd = congDungCua(it0);
        for (var c in cd) if (coKhoa(cd, c)) demCd[c] = (demCd[c] || 0) + 1;
        [].concat(it0 && it0.chieu || []).forEach(function (ch) {
          if (ch && Number(ch.nap) > 0) khoangMa.nap_ma.push(Number(ch.nap));
          if (ch && Number(ch.dot) > 0) khoangMa.dot_ma.push(Number(ch.dot));
        });
      });
      // Tip ma niệm: "+3–5" (nạp) / "12–16" (đốt).
      var chuKhoang = function (c) {
        var a = khoangMa[c];
        if (!a || !a.length) return '';
        var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a);
        return (c === 'nap_ma' ? '+' : '') + lo + (hi > lo ? '–' + hi : '') + ' · ';
      };
      var dsCd = Object.keys(CONG_DUNG).filter(function (c) { return demCd[c]; });
      if (dsCd.length) hang('Dụng', dsCd.map(function (c) { return { value: c, label: CONG_DUNG[c][0], icon: icCd(c), tip: chuKhoang(c) + demCd[c] + ' món' }; }), 'cd', 'Mọi dụng');
    }
    // Phái (content.schools + phái phụ)
    var dsP = dsPhai(content).ds;
    if (dsP.length) {
      var khoP = khoCua('phai').map(function (id) { return content.items.get(id); });
      var coP = dsP.map(function (p) { return { p: p, n: khoP.filter(function (it) { return khopPhai(it, p); }).length }; })
        .filter(function (x) { return x.n; });
      if (coP.length) {
        hang('Phái', coP.map(function (x) {
          return { value: x.p.id, label: x.p.ten, ta: x.p.ta, icon: icPhai(x.p), tip: x.n + ' món' + (x.p.ta ? ' · tà đạo' : '') };
        }), 'phai', 'Mọi phái');
      }
    }
    // Bộ (content.itemSets): tiến độ = số món của bộ đang có trong túi / tổng; ngưỡng kích theo bac.
    var dsB = dsBo(content).ds;
    if (dsB.length) {
      var khoB = khoCua('bo'), gocTui = gocTrongTui(nv);
      var coB = dsB.map(function (b) { return { b: b, n: khoB.filter(function (id) { return b.coMon[id]; }).length }; })
        .filter(function (x) { return x.n; });
      if (coB.length) {
        var nhanBo = function (b) { return soMonBoCo(b, gocTui) + '/' + b.mon.length; };
        var tipBo = function (x) { return x.n + ' món ra được ở lò này' + (x.b.bac.length ? ' · kích ' + x.b.bac.join('·') + ' món' : ''); };
        if (coB.length <= BO_TOI_DA_NUT) {
          hang('Bộ', coB.map(function (x) { return { value: x.b.id, label: x.b.ten + ' ' + nhanBo(x.b), tip: tipBo(x) }; }), 'bo', 'Mọi bộ');
          var tb = w.lastChild && w.lastChild.querySelector('.vtdl-tab-loc');
          if (tb) tb.classList.add('vtdl-tab-rong');
        } else {
          var hb = el(doc, 'div', 'vtdl-hang-nhan');
          hb.appendChild(el(doc, 'span', 'hud-phu', 'Bộ'));
          hb.appendChild(k('select', {
            value: S.bo || TAT_CA,
            options: [{ value: TAT_CA, label: 'Mọi bộ' }].concat(coB.map(function (x) { return { value: x.b.id, label: x.b.ten + ' · ' + nhanBo(x.b) }; })),
            onChange: doi('bo')
          }));
          w.appendChild(hb);
        }
        var bChon = S.bo ? dsBo(content).theoId[S.bo] : null;
        if (bChon) {
          var co = soMonBoCo(bChon, gocTui), tong = bChon.mon.length, max = bChon.bac.length ? bChon.bac[bChon.bac.length - 1] : tong;
          var thieu = khoRaLo(content, loai, pham, dh, ids).filter(function (id) { return !gocTui[id]; }).length;
          var ch = el(doc, 'div', 'vtdl-hang-chip');
          ch.appendChild(chip(doc, '◆ ' + co + '/' + tong, co >= max ? 'vtdl-ok' : null, 'Món của bộ đang có trong túi'));
          if (bChon.bac.length) ch.appendChild(chip(doc, 'Kích ' + bChon.bac.map(function (n) { return co >= n ? n + '✓' : String(n); }).join('·'), null, 'Số món cần để kích hiệu ứng bộ'));
          if (thieu) ch.appendChild(chip(doc, '★ ' + thieu + ' món thiếu', 'vtdl-vang', 'Lò ưu tiên món của bộ chưa có trong túi'));
          w.appendChild(ch);
        }
      }
    }
    return w;
  }
  // Dữ liệu xuyên kiếp gộp (cài đặt, sổ). Ghi nhớ theo tham chiếu (meta, bản sao trong kiếp): mod luôn ghi object mới nên đổi
  // dữ liệu là đổi tham chiếu. Kết quả chỉ để ĐỌC (sổ có thể ~1.600 khóa, gộp lại mỗi lần vẽ thì tốn).
  var nhoMeta = { m: null, s: null, r: null };
  function metaHienTai() {
    try {
      var st = TT.state(), m = (st && st.meta && st.meta.modData && st.meta.modData[MOD_ID]) || null;
      var d = st && st.run && st.run.modData && st.run.modData[MOD_ID], s = (d && d.metaSao) || null;
      if (nhoMeta.r && nhoMeta.m === m && nhoMeta.s === s) return nhoMeta.r;
      nhoMeta = { m: m, s: s, r: gopMeta(m || {}, s) };
      return nhoMeta.r;
    } catch (e) { return {}; }
  }
  // Có món Nghịch Thiên trong danh sách id: cần hỏi trước khi bỏ lò (2.0.1: hạng Thượng không hỏi nữa).
  function coDoQuy(content, ids) {
    return ids.some(function (id) { return phamCua(content.items.get(id)) >= PHAM_MAX; });
  }
  // Thẻ xác nhận dùng đồ quý cho lò vật phẩm.
  function xnDoQuy(w, k, doc, ids, raNode) {
    var vao = el(doc, 'div', 'vtdl-mat'), dem = demTheoId(ids);
    Object.keys(dem).forEach(function (id) { vao.appendChild(oIconDem(doc, k, id, dem[id], 32)); });
    w.appendChild(xnDau(doc, null, raNode, null));
    w.appendChild(xnRuiRo(doc, 'Dùng đồ quý (▲ Thượng / Nghịch Thiên):'));
    w.appendChild(vao);
  }

  function khaiLo(veLai) {
    var content = TT.content, lo = loHienTai(content);
    if (!trangThai() || !lo) return;
    var ids = UI.lo.slice(), dh = dhCua(UI), phamRa = phamRaCua(lo.pham);
    var chay = function () {
      try {
        var kq = goiHanhDong('dung_hop', { ids: ids, he: dh.he, nl: dh.nl, cd: dh.cd, phai: dh.phai, bo: dh.bo });
        if (!kq) return;
        UI.lo = [];
        veLai();
        moKetQua(kq);
      } catch (e) {
        MOD.log('Lỗi khi khai lò: ' + loiCua(e));
        MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.');
      }
    };
    if (!coDoQuy(content, ids)) { chay(); return; }
    xacNhanThe({
      title: 'Khai lò?', ok: 'Khai lò',
      mount: function (w, k, doc) {
        var ra = el(doc, 'span');
        ra.appendChild(nhanPham(doc, phamRa));
        ra.appendChild(doc.createTextNode(' ' + tenLoai(lo.loai).toLowerCase() + (lo.pham >= PHAM_MAX ? ' khác' : '') + moTaDh(content, dh)));
        xnDoQuy(w, k, doc, ids, truocSau(doc, nhanPham(doc, lo.pham), ra, lo.pham < PHAM_MAX ? true : null));
      }
    }).then(function (dongY) { if (dongY) chay(); });
  }

  function mountVat(host) {
    var doc = host.ownerDocument, kit = MOD.ui.kit;
    var nhom = {}, coDinh = [];
    function k(phan, kind, props) {
      var e = kit[kind](props);
      (phan ? (nhom[phan] = nhom[phan] || []) : coDinh).push(e);
      return e;
    }
    function huyPhan(phan) {
      (nhom[phan] || []).forEach(function (e) { try { e.destroy(); } catch (x) { /* bỏ qua */ } });
      nhom[phan] = [];
    }

    var goc = el(doc, 'div', 'vtdl');
    host.appendChild(goc);
    var oTrong = el(doc, 'div');
    goc.appendChild(oTrong);
    var than = el(doc, 'div', 'vtdl-than');
    goc.appendChild(than);

    var trai = el(doc, 'div', 'vtdl-cot');
    var oLo = el(doc, 'div');
    trai.appendChild(oLo);
    var oThienCo = el(doc, 'div', 'vtdl-cot');
    trai.appendChild(oThienCo);
    than.appendChild(trai);

    var phai = el(doc, 'div', 'vtdl-cot');
    var oTieuDeTui = el(doc, 'div');
    phai.appendChild(oTieuDeTui);
    var loc = el(doc, 'div', 'vtdl-loc');
    // Lọc loại / phẩm dạng hàng nút (vẽ lại trong veTui theo vật đang có trong túi).
    var oTabTui = el(doc, 'div', 'vtdl-tab-o');
    loc.appendChild(oTabTui);
    var tim = el(doc, 'input', 'ui-search');
    tim.type = 'search';
    tim.placeholder = 'Tìm tên…';
    tim.setAttribute('aria-label', 'Tìm tên vật');
    tim.value = UI.tim;
    tim.addEventListener('input', function () { UI.tim = tim.value; veTui(); });
    loc.appendChild(tim);
    phai.appendChild(loc);
    phai.appendChild(k(null, 'checkbox', {
      label: 'Chỉ vật dùng được', checked: UI.chiHopLe,
      onChange: function (v) { UI.chiHopLe = !!v; veTui(); }
    }));
    var oTui = el(doc, 'div', 'vtdl-tui');
    phai.appendChild(oTui);
    than.appendChild(phai);

    var oThongKe = el(doc, 'div');
    goc.appendChild(oThongKe);

    function veLoVaThienCo(st) {
      var content = TT.content;
      huyPhan('lo');
      giuCao(oLo);
      oLo.replaceChildren();
      oThienCo.replaceChildren();
      var lo = el(doc, 'div', 'vtdl-lo');
      for (var i = 0; i < SO_NGUYEN_LIEU; i++) {
        if (i < UI.lo.length) {
          (function (viTri) {
            var o = el(doc, 'span', 'vtdl-o');
            o.appendChild(k('lo', 'itemTile', { id: UI.lo[viTri], onClick: function () { UI.lo.splice(viTri, 1); veDong(); } }));
            var dh0 = dauHang(doc, UI.lo[viTri]);
            if (dh0) o.appendChild(dh0);
            lo.appendChild(o);
          })(i);
        } else {
          lo.appendChild(el(doc, 'span', 'bnv-o trong', '+'));
        }
      }
      oLo.appendChild(lo);
      var hienTai = loHienTai(content);
      var hang = el(doc, 'div', 'vtdl-hang');
      hang.appendChild(k('lo', 'button', {
        text: 'Tự xếp', kind: 'nho',
        tip: hienTai ? 'Thêm món rẻ nhất cùng loại, cùng phẩm' : 'Bỏ trước 1 vật vào lò',
        disabled: !st || !hienTai || UI.lo.length >= SO_NGUYEN_LIEU,
        onClick: function () {
          var s2 = trangThai(), cur = loHienTai(TT.content);
          if (!s2 || !cur) return;
          var ds = nguyenLieuNhom(s2.run.nhanVat, TT.content, cur.loai, cur.pham), dung = demTheoId(UI.lo);
          ds.forEach(function (x) { x.ranh -= dung[x.id] || 0; });
          UI.lo = UI.lo.concat(layRe(ds.filter(function (x) { return x.ranh > 0; }), SO_NGUYEN_LIEU - UI.lo.length));
          veDong();
        }
      }));
      hang.appendChild(k('lo', 'button', { text: 'Dọn lò', kind: 'nho', disabled: !UI.lo.length, onClick: function () { UI.lo = []; veDong(); } }));
      oLo.appendChild(hang);
      thaCao(oLo);

      if (!st) return;
      var nv = st.run.nhanVat;
      // Bỏ định hướng không còn hợp khi lò đổi loại / phẩm.
      donDinhHuong(content, hienTai && hienTai.loai, hienTai && hienTai.pham, UI, UI.lo);
      var dhLo = dhCua(UI);
      var lyDo = lyDoChan(st, content);
      if (!hienTai) {
        oThienCo.appendChild(k('lo', 'empty', { text: 'Chọn vật trong túi' }));
      } else {
        var phamRa = phamRaCua(hienTai.pham), kho = khoRaLo(content, hienTai.loai, hienTai.pham, dhLo, UI.lo);
        var tc = el(doc, 'div', 'vtdl-khung');
        var raNode = el(doc, 'span');
        raNode.appendChild(nhanPham(doc, hienTai.pham));
        raNode.appendChild(el(doc, 'span', 'vtdl-mui', ' → '));
        raNode.appendChild(nhanPham(doc, phamRa));
        raNode.appendChild(doc.createTextNode(' ' + tenLoai(hienTai.loai).toLowerCase() + (hienTai.pham >= PHAM_MAX ? ' khác' : '')));
        tc.appendChild(dong(doc, 'Thành phẩm', raNode, kho.length + ' món có thể ra' + (coDh(dhLo) ? ' (' + moTaDh(content, dhLo).trim() + ')' : ', ngẫu nhiên') +
          (hienTai.pham >= PHAM_MAX ? ', khác các món đang bỏ lò' : '') +
          '. Thành phẩm là vật thường, giao dịch được, cộng dồn vào ô sẵn có. Kết quả gắn với thiên cơ của kiếp, nạp lại không đổi.'));
        tc.appendChild(dong(doc, 'Có thể ra', el(doc, 'span', kho.length ? null : 'vtdl-thieu', kho.length + ' món')));
        var canCG = yeuCauCanhGioi(phamRa), duCG = (Number(nv.canhGioi) || 0) >= canCG;
        if (canCG > 0 || !duCG) tc.appendChild(dong(doc, 'Cảnh giới', el(doc, 'span', duCG ? 'vtdl-ok' : 'vtdl-thieu', (duCG ? '✓ ' : '✗ ') + tenCanhGioi(canCG))));
        var chipHang = el(doc, 'div', 'vtdl-hang-chip');
        chipHang.appendChild(chip(doc, '✦ Song ' + PT_THIEN_TUONG, 'vtdl-vang', GIAI_THIEN_TUONG));
        chipHang.appendChild(chip(doc, '✦ ▲ ' + PT_THIEN_TUONG, 'vtdl-vang', GIAI_THIEN_TUONG));
        var boSo = khoThanhPham(content, hienTai.loai, phamRa), soMeta = metaHienTai().so;
        var daGhi = boSo.filter(function (x) { return coTrongSo(soMeta, x); }).length;
        if (boSo.length) chipHang.appendChild(chip(doc, '📜 ' + daGhi + '/' + boSo.length, daGhi >= boSo.length ? 'vtdl-ok' : null, 'Sổ: món loại × phẩm này đã ra từ lò'));
        tc.appendChild(chipHang);
        oThienCo.appendChild(tc);
        // Định hướng thành phẩm (không tốn thêm phí, cộng dồn): Hệ · Ngự · Phái · Bộ.
        oThienCo.appendChild(veDinhHuong(doc, function (kind, props) { return k('lo', kind, props); }, content, hienTai.loai, hienTai.pham, UI, veDong, nv, UI.lo));
      }
      if (lyDo && hienTai) oThienCo.appendChild(el(doc, 'div', 'vtdl-ly-do', lyDo));
      var nutWrap = el(doc, 'div', 'vtdl-nut-chinh');
      nutWrap.appendChild(k('lo', 'button', { text: 'Khai lò', kind: 'chinh', disabled: !!lyDo, tip: lyDo || undefined, onClick: function () { khaiLo(veDong); } }));
      oThienCo.appendChild(nutWrap);
    }

    function veTui() {
      var st = trangThai(), content = TT.content;
      huyPhan('tui');
      giuCao(oTui);
      oTui.replaceChildren();
      oTieuDeTui.replaceChildren();
      if (!st) { thaCao(oTui); return; }
      var tatCa = dsTui(st.run.nhanVat, content), hopLe = 0;
      tatCa.forEach(function (x) { if (!x.lyDo && x.con > 0) hopLe++; });
      var td = el(doc, 'div', 'km-tieu-de');
      var tdS = el(doc, 'span', null, 'Túi · ' + hopLe + '/' + tatCa.length + ' dùng được');
      var iTui = nutI(doc, 'Bấm vật để bỏ vào lò, bấm ô trong lò để lấy ra. Vật mờ không bỏ vào được: bấm để xem lý do.');
      tdS.appendChild(iTui.nut);
      td.appendChild(tdS);
      oTieuDeTui.appendChild(td);
      oTieuDeTui.appendChild(iTui.hop);

      var coLoai = {}, coPham = {};
      tatCa.forEach(function (x) {
        coLoai[x.it.loai] = (coLoai[x.it.loai] || 0) + 1;
        var p = phamCua(x.it);
        if (UI.loai === TAT_CA || x.it.loai === UI.loai) coPham[p] = (coPham[p] || 0) + 1;
      });
      if (UI.loai !== TAT_CA && !coLoai[UI.loai]) UI.loai = TAT_CA;
      if (UI.pham !== TAT_CA && !coPham[UI.pham]) UI.pham = TAT_CA;
      var kt = function (kind, props) { return k('tui', kind, props); };
      oTabTui.replaceChildren();
      var tabLoai = hangTab(doc, kt, [{ value: TAT_CA, label: 'Tất cả', tip: tatCa.length + ' vật' }].concat(
        Object.keys(coLoai).sort(function (a, b) { return thuTuLoai(a) - thuTuLoai(b); })
          .map(function (l) { return { value: l, label: tenLoai(l), icon: icLoai(l), tip: coLoai[l] + ' vật' }; })),
        UI.loai, function (v) { UI.loai = v; veTui(); });
      oTabTui.appendChild(tabLoai);
      var dsPham = Object.keys(coPham).map(Number).sort(function (a, b) { return a - b; });
      if (dsPham.length > 1 || UI.pham !== TAT_CA) {
        oTabTui.appendChild(hangTab(doc, kt, [{ value: TAT_CA, label: 'Mọi phẩm' }].concat(dsPham.map(function (p) {
          return { value: String(p), label: TEN_PHAM[p].replace(' phẩm', ''), tip: coPham[p] + ' vật', pham: p };
        })), UI.pham, function (v) { UI.pham = v; veTui(); }));
      }
      cuonTabChon(tabLoai);

      var ds = locTui(tatCa);
      if (!ds.length) oTui.appendChild(el(doc, 'div', 'bnv-loc-rong hud-phu', tatCa.length ? 'Không vật nào khớp lọc' : 'Túi đồ trống'));
      ds.forEach(function (x) {
        var duoc = !x.lyDo && x.con > 0;
        var o = el(doc, 'span', 'vtdl-o' + (duoc ? '' : ' mo'));
        o.appendChild(k('tui', 'itemTile', {
          id: x.id, count: x.lyDo ? x.co : x.con, selected: x.daChon > 0,
          onClick: function () {
            if (x.lyDo) { MOD.ui.toast(x.lyDo); return; }
            if (x.con <= 0) { MOD.ui.toast('Đã bỏ hết ' + x.it.ten + ' vào lò.'); return; }
            if (UI.lo.length >= SO_NGUYEN_LIEU) { MOD.ui.toast('Lò đã đủ ' + SO_NGUYEN_LIEU + ' nguyên liệu.'); return; }
            UI.lo.push(x.id);
            veDong();
          }
        }));
        if (x.khoa) o.appendChild(dauKhoa(doc));
        var dh = dauHang(doc, x.id);
        if (dh) o.appendChild(dh);
        oTui.appendChild(o);
      });
      thaCao(oTui);
    }

    function veDong() {
      try {
        var st = trangThai();
        huyPhan('trong');
        oTrong.replaceChildren();
        than.hidden = !st;
        if (!st) { oTrong.appendChild(k('trong', 'empty', { text: 'Chưa vào kiếp nào.' })); return; }
        donLoHopLe(st);
        veLoVaThienCo(st);
        veTui();
        oThongKe.replaceChildren();
        var tk = docData(st.run) && docData(st.run).tk;
        if (tk && tk.lan) oThongKe.appendChild(el(doc, 'span', 'hud-phu', 'Kiếp này: ' + tk.lan + ' lò vật phẩm'));
      } catch (e) {
        MOD.log('Lỗi vẽ thẻ vật phẩm: ' + loiCua(e));
      }
    }

    veDong();
    var huy = theoDoi(veDong);
    return function () {
      try { if (typeof huy === 'function') huy(); } catch (e) { /* bỏ qua */ }
      Object.keys(nhom).forEach(huyPhan);
      coDinh.forEach(function (e) { try { e.destroy(); } catch (x) { /* bỏ qua */ } });
    };
  }

  /* ======================== Thẻ: Vật › Tinh luyện hạng ======================== */

  var GIAI_TINH = 'Ghép ' + SO_TINH_LUYEN + ' món hạng Hạ (▼) cùng tên thành 1 món hạng Trung, luôn thành, không tốn gì; ' +
    Math.round(TI_LE_TINH_THUONG * 100) + '% ra hạng Thượng (▲). Chỉ đan, phù, trận bàn, pháp khí có chia hạng. ' +
    'Đan đột phá hạng Thượng có thêm cơ hội lên một bậc phẩm chất. Món khóa / đang dùng không lấy.';
  function mountTinh(host) {
    return khungTuVe(host, function (c) {
      var doc = c.doc, k = c.k, goc = el(doc, 'div', 'vtdl');
      host.appendChild(goc);
      var st = trangThai();
      if (!st) { goc.appendChild(k('empty', { text: 'Chưa vào kiếp nào.' })); return; }
      var nv = st.run.nhanVat, content = TT.content;
      goc.appendChild(tieuDeI(doc, 'Tinh luyện hạng', GIAI_TINH));
      var hs = el(doc, 'div', 'vtdl-hang-chip');
      hs.appendChild(theSo(doc, Math.round(TI_LE_TINH_THUONG * 100) + '%', '▲ Thượng', '', 'vtdl-ok'));
      goc.appendChild(hs);
      var g = nhomTinhLuyen(nv, content);
      var ds = Object.keys(g).map(function (x) { return g[x]; }).sort(function (a, b) {
        return (b.so >= SO_TINH_LUYEN) - (a.so >= SO_TINH_LUYEN) || thuTuLoai(a.it.loai) - thuTuLoai(b.it.loai) || phamCua(a.it) - phamCua(b.it) ||
          String(a.it.ten).localeCompare(String(b.it.ten), 'vi');
      });
      if (!ds.length) { goc.appendChild(k('empty', { text: 'Túi chưa có đồ hạng Hạ' })); return; }
      var ban = lyDoBan(st.run);
      var luoi = el(doc, 'div', 'vtdl-cot');
      ds.forEach(function (x) {
        var soLan = Math.floor(x.so / SO_TINH_LUYEN), toiDa = Math.min(soLan, TRAN_LO_MOI_LAN);
        var lyDo = ban || (soLan < 1 ? 'Cần ' + SO_TINH_LUYEN + ' món hạng Hạ' : '');
        var r = el(doc, 'div', 'vtdl-hang vtdl-tinh-hang');
        var o = el(doc, 'span', 'vtdl-o');
        o.appendChild(k('itemTile', { id: x.ids[0].id, count: x.so }));
        var dh = dauHang(doc, x.ids[0].id);
        if (dh) o.appendChild(dh);
        r.appendChild(o);
        var tt = el(doc, 'span', 'vtdl-cot vtdl-tinh-tt');
        tt.appendChild(el(doc, 'b', 'bnv-pham pham-' + phamCua(x.it), x.it.ten));
        tt.appendChild(el(doc, 'span', 'hud-phu', '▼ ×' + x.so));
        r.appendChild(tt);
        var chay = function (lan) {
          try {
            var kq = goiHanhDong('tinh_luyen', { goc: x.goc, lan: lan });
            if (kq) moKetQuaTinh(kq);
          } catch (e) { MOD.log('Lỗi tinh luyện: ' + loiCua(e)); MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.'); }
        };
        r.appendChild(k('button', { text: 'Tinh luyện', kind: 'nho', disabled: !!lyDo, tip: lyDo || undefined, onClick: function () { chay(1); } }));
        if (toiDa > 1 && !lyDo) r.appendChild(k('button', { text: '×' + toiDa, kind: 'nho', tip: 'Tinh luyện hết (' + toiDa + ' lần)', onClick: function () { chay(toiDa); } }));
        luoi.appendChild(r);
      });
      goc.appendChild(luoi);
    });
  }
  function moKetQuaTinh(kq) {
    var content = TT.content;
    hopKetQua({
      title: 'Tinh luyện ×' + kq.ra.length + (kq.thuong ? ' · ▲ ' + kq.thuong : ''), nut: 'Đã rõ',
      mount: function (w, k, doc) {
        var dem = {};
        kq.ra.forEach(function (id) { var h = hangCua(id); dem[h] = (dem[h] || 0) + 1; });
        var hs = el(doc, 'div', 'vtdl-hang-chip');
        if (dem.mid) hs.appendChild(chip(doc, 'Trung ×' + dem.mid));
        if (dem.high) hs.appendChild(chip(doc, '▲ Thượng ×' + dem.high, 'vtdl-ok'));
        w.appendChild(hs);
        var luoi = el(doc, 'div', 'vtdl-hang');
        var hien = {};
        kq.ra.forEach(function (id) {
          if (hien[id] && hangCua(id) !== 'high') return;
          hien[id] = 1;
          if (content.items.has(id)) {
            var o = el(doc, 'span', 'vtdl-o');
            o.appendChild(k('itemTile', { id: id }));
            var dh = dauHang(doc, id);
            if (dh) o.appendChild(dh);
            luoi.appendChild(o);
          }
        });
        w.appendChild(luoi);
        if (kq.ghiChu) w.appendChild(el(doc, 'p', 'hud-phu', kq.ghiChu));
      }
    });
  }

  /* ======================== Thẻ: Hàng loạt ======================== */

  function nhomHangLoat(nv, content) {
    var g = {};
    Object.keys(nv.tuiDo || {}).forEach(function (id) {
      var it = content.items.get(id);
      if (!it || lyDoCamVat(it)) return;
      var r = soRanh(nv, id);
      if (r <= 0) return;
      var key = it.loai + ':' + phamCua(it);
      g[key] = g[key] || { key: key, loai: it.loai, pham: phamCua(it), so: 0 };
      g[key].so += r;
    });
    return Object.keys(g).map(function (k) { return g[k]; })
      .filter(function (x) { return x.so >= SO_NGUYEN_LIEU; })
      .sort(function (a, b) { return thuTuLoai(a.loai) - thuTuLoai(b.loai) || a.pham - b.pham; });
  }

  // Chế độ Luyện liên hoàn (thẻ Vật → Liên hoàn).
  var GIAI_LIEN = 'Chọn loại, phẩm đầu và phẩm đích. Lò tự khai nối tiếp, ưu tiên phẩm cao nhất còn đủ ' + SO_NGUYEN_LIEU +
    ' vật; thành phẩm bậc dưới dùng tiếp cho bậc trên. Luôn thành, không tốn gì, vẫn có thiên tượng.' +
    '\nDừng khi ra vật phẩm đích, hết nguyên liệu, hoặc đủ ' + TRAN_LO_MOI_LAN + ' lò một lần bấm. Dùng vật rẻ nhất trước, bỏ qua vật đã khóa / đang lắp.';
  function veLienHoan(c, goc, st) {
    var doc = c.doc, k = c.k, nv = st.run.nhanVat, content = TT.content, L = UI.loat;
    goc.appendChild(tieuDeI(doc, 'Luyện liên hoàn', GIAI_LIEN));
    // Số vật rảnh theo loại / phẩm (phẩm đầu phải thấp hơn Nghịch Thiên).
    var dem = {};
    Object.keys(nv.tuiDo || {}).forEach(function (id) {
      var it = content.items.get(id);
      if (!it || lyDoCamVat(it) || phamCua(it) >= PHAM_MAX) return;
      var r = soRanh(nv, id);
      if (r <= 0) return;
      (dem[it.loai] = dem[it.loai] || {})[phamCua(it)] = ((dem[it.loai] || {})[phamCua(it)] || 0) + r;
    });
    var dsLoai = Object.keys(dem).sort(function (a, b) { return thuTuLoai(a) - thuTuLoai(b); });
    if (!dsLoai.length) { goc.appendChild(k('empty', { text: 'Túi chưa có vật dung hợp được' })); return; }
    if (dsLoai.indexOf(L.lienLoai) < 0) L.lienLoai = dsLoai[0];
    var dl = dem[L.lienLoai];
    var phamCo = Object.keys(dl).map(Number).sort(function (a, b) { return a - b; });
    if (phamCo.indexOf(L.lienDau) < 0) L.lienDau = phamCo[0];
    if (!(L.lienDich > L.lienDau) || L.lienDich > PHAM_MAX) L.lienDich = L.lienDau + 1;

    var hang = el(doc, 'div', 'vtdl-tab-o');
    hang.appendChild(hangNhanTab(doc, 'Loại', hangTab(doc, k, dsLoai.map(function (l) { return { value: l, label: tenLoai(l), icon: icLoai(l) }; }),
      L.lienLoai, function (v) { L.lienLoai = v; c.veLai(); })));
    hang.appendChild(hangNhanTab(doc, 'Từ', hangTab(doc, k, phamCo.map(function (p) {
      return { value: String(p), label: TEN_PHAM[p].replace(' phẩm', ''), pham: p, tip: dl[p] + ' món' };
    }), String(L.lienDau), function (v) { L.lienDau = Number(v); c.veLai(); })));
    var dichOpts = [];
    for (var p = L.lienDau + 1; p <= PHAM_MAX; p++) dichOpts.push({ value: String(p), label: TEN_PHAM[p].replace(' phẩm', ''), pham: p });
    hang.appendChild(hangNhanTab(doc, 'Lên', hangTab(doc, k, dichOpts, String(L.lienDich), function (v) { L.lienDich = Number(v); c.veLai(); })));
    goc.appendChild(hang);

    // Ước tính: số vật quy đổi về phẩm đầu cần cho 1 vật phẩm đích = 2^(đích − đầu); số lò = cần − 1.
    var can = Math.pow(SO_NGUYEN_LIEU, L.lienDich - L.lienDau);
    var co = 0;
    for (var q = L.lienDau; q < L.lienDich; q++) co += (dl[q] || 0) * Math.pow(SO_NGUYEN_LIEU, q - L.lienDau);
    var soLo = (can - 1) / (SO_NGUYEN_LIEU - 1);
    var tc = el(doc, 'div', 'vtdl-khung');
    var dich = el(doc, 'span');
    dich.appendChild(nhanPham(doc, L.lienDau));
    dich.appendChild(el(doc, 'span', 'vtdl-mui', ' → '));
    dich.appendChild(nhanPham(doc, L.lienDich));
    dich.appendChild(doc.createTextNode(' ' + tenLoai(L.lienLoai).toLowerCase()));
    tc.appendChild(dong(doc, 'Đích', dich));
    tc.appendChild(dong(doc, 'Nguyên liệu', el(doc, 'span', co >= can ? 'vtdl-ok' : 'vtdl-thieu', co + ' / ' + can),
      'Quy về vật ' + TEN_PHAM[L.lienDau] + ' (1 vật phẩm trên = ' + SO_NGUYEN_LIEU + ' vật phẩm dưới).'));
    tc.appendChild(dong(doc, 'Số lò', String(soLo)));
    var canCG = yeuCauCanhGioi(L.lienDich), duCG = (Number(nv.canhGioi) || 0) >= canCG;
    if (canCG > 0 || !duCG) tc.appendChild(dong(doc, 'Cảnh giới', el(doc, 'span', duCG ? 'vtdl-ok' : 'vtdl-thieu', (duCG ? '✓ ' : '✗ ') + tenCanhGioi(canCG))));
    // Định hướng chỉ áp cho lò cuối (ra phẩm đích); lò trung gian không lọc.
    var S = L.dhLien;
    donDinhHuong(content, L.lienLoai, L.lienDich - 1, S, []);
    var dhLien = dhCua(S), khoDich = khoRaLo(content, L.lienLoai, L.lienDich - 1, dhLien, []);
    tc.appendChild(dong(doc, 'Có thể ra', el(doc, 'span', khoDich.length ? null : 'vtdl-thieu', khoDich.length + ' món'), 'Số món phẩm đích khớp định hướng. Định hướng chỉ áp cho lò cuối ra phẩm đích.'));
    goc.appendChild(tc);
    goc.appendChild(veDinhHuong(doc, k, content, L.lienLoai, L.lienDich - 1, S, c.veLai, nv, []));

    var lyDo = lyDoBan(st.run);
    if (!lyDo && !phamCo.some(function (p0) { return p0 < L.lienDich && (dl[p0] || 0) >= SO_NGUYEN_LIEU; })) lyDo = 'Chưa phẩm nào đủ ' + SO_NGUYEN_LIEU + ' vật';
    if (!lyDo && !khoDich.length) lyDo = 'Chưa có ' + TEN_PHAM[L.lienDich] + (coDh(dhLien) ? ' khớp định hướng' : ' để thành hình');
    if (lyDo) goc.appendChild(el(doc, 'div', 'vtdl-ly-do', lyDo));
    var nut = el(doc, 'div', 'vtdl-nut-chinh');
    nut.appendChild(k('button', {
      text: 'Luyện lên ' + TEN_PHAM[L.lienDich], kind: 'chinh', disabled: !!lyDo, tip: lyDo || undefined,
      onClick: function () {
        try {
          var kq = goiHanhDong('lien_hoan', { loai: L.lienLoai, dau: L.lienDau, dich: L.lienDich, he: dhLien.he, nl: dhLien.nl, cd: dhLien.cd, phai: dhLien.phai, bo: dhLien.bo });
          if (kq) moKetQuaLoat(kq);
        } catch (e) { MOD.log('Lỗi luyện liên hoàn: ' + loiCua(e)); MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.'); }
      }
    }));
    goc.appendChild(nut);
  }

  function mountLien(host) {
    return khungTuVe(host, function (c) {
      var st = trangThai();
      var goc = el(c.doc, 'div', 'vtdl');
      host.appendChild(goc);
      if (!st) { goc.appendChild(c.k('empty', { text: 'Chưa vào kiếp nào.' })); return; }
      veLienHoan(c, goc, st);
    });
  }

  var GIAI_LOAT = 'Chọn nhóm cùng loại, cùng phẩm. Lò tự lấy vật rẻ nhất (bỏ qua vật đã khóa, đang lắp, đang trang bị); mỗi lò ' +
    SO_NGUYEN_LIEU + ' vật, luôn thành, thiên tượng tung riêng. Tối đa ' + TRAN_LO_MOI_LAN + ' lò một lần bấm.';
  function mountLoat(host) {
    return khungTuVe(host, function (c) {
      var doc = c.doc, k = c.k;
      var st = trangThai();
      var goc = el(doc, 'div', 'vtdl');
      host.appendChild(goc);
      if (!st) { goc.appendChild(k('empty', { text: 'Chưa vào kiếp nào.' })); return; }
      var nv = st.run.nhanVat, content = TT.content;
      goc.appendChild(tieuDeI(doc, 'Nhiều lò cùng phẩm', GIAI_LOAT));

      var nhom = nhomHangLoat(nv, content);
      if (!nhom.length) {
        goc.appendChild(k('empty', { text: 'Chưa nhóm nào đủ ' + SO_NGUYEN_LIEU + ' vật' }));
        return;
      }
      if (!nhom.some(function (x) { return x.key === UI.loat.nhom; })) UI.loat.nhom = nhom[0].key;
      var chon = nhom.filter(function (x) { return x.key === UI.loat.nhom; })[0];
      var tabNhom = hangTab(doc, k, nhom.map(function (x) {
        return { value: x.key, label: tenLoai(x.loai) + ' · ' + TEN_PHAM[x.pham].replace(' phẩm', ''), pham: x.pham, tip: x.so + ' món · ' + Math.floor(x.so / SO_NGUYEN_LIEU) + ' lò' };
      }), UI.loat.nhom, function (v) { UI.loat.nhom = v; UI.loat.so = 1; c.veLai(); });
      goc.appendChild(tabNhom);
      cuonTabChon(tabNhom);

      var toiDa = Math.min(TRAN_LO_MOI_LAN, Math.floor(chon.so / SO_NGUYEN_LIEU));
      UI.loat.so = Math.max(1, Math.min(UI.loat.so, Math.max(1, toiDa)));
      var hang = el(doc, 'div', 'vtdl-hang');
      hang.style.justifyContent = 'flex-start';
      hang.appendChild(el(doc, 'span', null, 'Số lò'));
      hang.appendChild(k('stepper', { value: UI.loat.so, min: 1, max: Math.max(1, toiDa), onChange: function (v) { UI.loat.so = Number(v) || 1; c.veLai(); } }));
      hang.appendChild(el(doc, 'span', toiDa < 1 ? 'vtdl-thieu' : 'hud-phu', '/ ' + Math.max(0, toiDa)));
      if (toiDa > 1) hang.appendChild(k('button', { text: 'Tối đa', kind: 'nho', disabled: UI.loat.so >= toiDa, onClick: function () { UI.loat.so = toiDa; c.veLai(); } }));
      goc.appendChild(hang);

      var n = UI.loat.so, phamRa = phamRaCua(chon.pham);
      var tc = el(doc, 'div', 'vtdl-khung');
      var raNode = el(doc, 'span');
      raNode.appendChild(nhanPham(doc, chon.pham));
      raNode.appendChild(el(doc, 'span', 'vtdl-mui', ' → '));
      raNode.appendChild(nhanPham(doc, phamRa));
      raNode.appendChild(doc.createTextNode(' ' + tenLoai(chon.loai).toLowerCase() + (chon.pham >= PHAM_MAX ? ' khác' : '')));
      var S = UI.loat.dh;
      donDinhHuong(content, chon.loai, chon.pham, S, []);
      var dhLoat = dhCua(S), khoLoat = khoRaLo(content, chon.loai, chon.pham, dhLoat, []);
      tc.appendChild(dong(doc, 'Thành phẩm', raNode));
      tc.appendChild(dong(doc, 'Có thể ra', el(doc, 'span', khoLoat.length ? null : 'vtdl-thieu', khoLoat.length + ' món')));
      var canCG = yeuCauCanhGioi(phamRa), duCG = (Number(nv.canhGioi) || 0) >= canCG;
      if (canCG > 0 || !duCG) tc.appendChild(dong(doc, 'Cảnh giới', el(doc, 'span', duCG ? 'vtdl-ok' : 'vtdl-thieu', (duCG ? '✓ ' : '✗ ') + tenCanhGioi(canCG))));
      goc.appendChild(tc);
      goc.appendChild(veDinhHuong(doc, k, content, chon.loai, chon.pham, S, c.veLai, nv, []));

      var xem = el(doc, 'div', 'vtdl-xem');
      var nlDung = layRe(nguyenLieuNhom(nv, content, chon.loai, chon.pham), n * SO_NGUYEN_LIEU);
      var dem = demTheoId(nlDung);
      Object.keys(dem).forEach(function (id) {
        var o = el(doc, 'span', 'vtdl-o');
        o.appendChild(k('itemTile', { id: id, count: dem[id] }));
        xem.appendChild(o);
      });
      goc.appendChild(el(doc, 'span', 'hud-phu', 'Vào lò · ' + nlDung.length + ' vật'));
      goc.appendChild(xem);

      var lyDo = '';
      if (lyDoBan(st.run)) lyDo = lyDoBan(st.run);
      else if (!duCG) lyDo = 'Cần ' + tenCanhGioi(canCG);
      else if (!khoLoat.length) lyDo = 'Chưa có ' + TEN_PHAM[phamRa] + (coDh(dhLoat) ? ' khớp định hướng' : ' để thành hình');
      if (lyDo) goc.appendChild(el(doc, 'div', 'vtdl-ly-do', lyDo));
      var nut = el(doc, 'div', 'vtdl-nut-chinh');
      nut.appendChild(k('button', {
        text: 'Khai ' + n + ' lò', kind: 'chinh', disabled: !!lyDo || toiDa < 1, tip: lyDo || undefined,
        onClick: function () {
          var chay = function () {
            try {
              var kq = goiHanhDong('dung_hop_loat', { loai: chon.loai, pham: chon.pham, so: n, he: dhLoat.he, nl: dhLoat.nl, cd: dhLoat.cd, phai: dhLoat.phai, bo: dhLoat.bo });
              if (kq) { UI.loat.so = 1; moKetQuaLoat(kq); }
            } catch (e) {
              MOD.log('Lỗi khi khai lò hàng loạt: ' + loiCua(e));
              MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.');
            }
          };
          // Nhóm Nghịch Thiên: hỏi trước .
          if (chon.pham < PHAM_MAX) { chay(); return; }
          xacNhanThe({
            title: 'Khai ' + n + ' lò?', ok: 'Khai lò',
            mount: function (w, k2, d2) {
              var ra = el(d2, 'span');
              ra.appendChild(nhanPham(d2, phamRa));
              ra.appendChild(d2.createTextNode(' ' + tenLoai(chon.loai).toLowerCase() + ' khác ×' + n));
              xnDoQuy(w, k2, d2, nlDung, truocSau(d2, nhanPham(d2, chon.pham), ra, null));
            }
          }).then(function (ok) { if (ok) chay(); });
        }
      }));
      goc.appendChild(nut);
    });
  }

  /* ======================== Thẻ: Ngự linh & Cắn nuốt (lò + từng bước) ======================== */

  function anhNguLinh(doc, f) {
    try {
      var url = TT.assets && TT.assets.get ? TT.assets.get('enemy', f.template) : null;
      if (typeof url === 'string' && url) {
        var img = el(doc, 'img');
        img.src = url;
        img.alt = '';
        img.loading = 'lazy';
        return img;
      }
    } catch (e) { /* bỏ qua */ }
    return el(doc, 'span', 'vtdl-anh', '獸');
  }

  // Một hàng badge.
  function hangTag(doc) {
    var r = el(doc, 'span', 'vtdl-hang-tag');
    for (var i = 1; i < arguments.length; i++) if (arguments[i]) r.appendChild(arguments[i]);
    return r;
  }
  function muiTen(doc) { return el(doc, 'span', 'vtdl-mui', '→'); }
  // Thứ nuốt được (chiêu / đặc tính / dòng) kèm badge bậc.
  function nutThu(doc, content, loai, id, bac) {
    var s = el(doc, 'span', 'vtdl-thu');
    s.appendChild(el(doc, 'span', null, loai === 'skill' ? tenChieu(content, id) : loai === 'trait' ? tenDacTinh(id) : tenDong(id)));
    if (loai === 'skill') s.appendChild(tagBacChieu(doc, bac || 1));
    else if (loai === 'passive' && bac != null) s.appendChild(tagBacDong(doc, id, bac));
    var mt = moTaThu(content, loai, id, bac);
    if (mt) s.title = mt;
    return s;
  }
  // Dòng mô tả chi tiết của chiêu / đặc tính / dòng.
  function dongMoTa(doc, content, loai, id, bac) {
    var mt = moTaThu(content, loai, id, bac);
    return mt ? el(doc, 'span', 'vtdl-mo-ta', mt) : null;
  }
  // Bộ chiêu / đặc tính / dòng con chính đang có (đánh dấu thứ sẽ bị bỏ). Mô tả xem bằng rê chuột / giữ ngón tay.
  function boKyNang(doc, content, f, boDi, loaiBo) {
    var w = el(doc, 'div', 'vtdl-bo-ky-nang');
    var nhom = [
      ['skill', 'Chiêu', (f.skills || []).length + '/' + (Number(f.skillSlots) || 0), (f.skills || []).map(function (id) { return { id: id, bac: bacChieu(f, id), an: id === f.sealSkill }; })],
      ['trait', 'Đặc tính', (f.traits || []).length + '/' + (Number(f.traitSlots) || 0), (f.traits || []).map(function (id) { return { id: id }; })],
      ['passive', 'Dòng', (f.passives || []).length + '/' + DONG_TOI_DA, (f.passives || []).filter(function (p) { return p && DONG[p.id]; }).map(function (p) { return { id: p.id, bac: bacDong(p) }; })]
    ];
    nhom.forEach(function (g) {
      var r = el(doc, 'div', 'vtdl-ky-nang-hang');
      r.appendChild(el(doc, 'span', 'hud-phu', g[1] + ' ' + g[2]));
      var ds = el(doc, 'div', 'vtdl-ky-nang-ds');
      if (!g[3].length) ds.appendChild(el(doc, 'span', 'hud-phu', '—'));
      g[3].forEach(function (x) {
        var o = el(doc, 'span', 'vtdl-ky-nang' + (loaiBo === g[0] && boDi === x.id ? ' bo' : ''));
        o.appendChild(nutThu(doc, content, g[0], x.id, g[0] === 'trait' ? null : x.bac));
        if (x.an) o.appendChild(tag(doc, 'Ấn ký', 'var(--vang-kim)', 'Chiêu ấn ký, không bỏ được'));
        ds.appendChild(o);
      });
      r.appendChild(ds);
      w.appendChild(r);
    });
    return w;
  }

  function moKetQuaNuot(kq) {
    var content = TT.content;
    hopKetQua({
      title: 'Cắn nuốt thành công', nut: 'Đã rõ',
      mount: function (w, k, doc) {
        var k1 = el(doc, 'div', 'vtdl-khung');
        var thu = el(doc, 'span');
        if (kq.che === 'nang') {
          thu.appendChild(nutThu(doc, content, kq.loai, kq.thu, kq.bacCu));
          thu.appendChild(muiTen(doc));
          thu.appendChild(kq.loai === 'skill' ? tagBacChieu(doc, kq.bacMoi) : tagBacDong(doc, kq.thu, kq.bacMoi));
          thu.appendChild(el(doc, 'span', 'vtdl-tang', ' ▲'));
        } else {
          thu.appendChild(nutThu(doc, content, kq.loai, kq.thu, kq.bacMoi));
        }
        k1.appendChild(dong(doc, (kq.che === 'nang' ? 'Nâng ' : kq.che === 'thay' ? 'Thay ' : 'Thêm ') + TEN_LOAI_THU[kq.loai].toLowerCase(), thu, moTaThu(content, kq.loai, kq.thu, kq.bacMoi)));
        if (kq.boDi) k1.appendChild(dong(doc, 'Đã bỏ', el(doc, 'span', 'vtdl-giam', kq.loai === 'skill' ? tenChieu(content, kq.boDi) : kq.loai === 'trait' ? tenDacTinh(kq.boDi) : tenDong(kq.boDi))));
        w.appendChild(k1);
        if ((kq.tenPhu || []).length) w.appendChild(xnRuiRo(doc, 'Đã hiến tế: ' + kq.tenPhu.join(', ')));
      }
    });
  }
  function moKetQuaNang(kq) {
    hopKetQua({
      title: kq.kieu === 'nang' ? 'Dòng thăng bậc' : 'Dòng đổi mới', nut: 'Đã rõ',
      mount: function (w, k, doc) {
        var content = TT.content, k1 = el(doc, 'div', 'vtdl-khung');
        var a = nutThu(doc, content, 'passive', kq.truoc.id, kq.truoc.bac), b = nutThu(doc, content, 'passive', kq.sau.id, kq.sau.bac);
        k1.appendChild(dong(doc, kq.ten, truocSau(doc, a, b, kq.kieu === 'nang' ? true : null)));
        w.appendChild(k1);
        var mt = dongMoTa(doc, content, 'passive', kq.sau.id, kq.sau.bac);
        if (mt) w.appendChild(mt);
        if ((kq.tenPhu || []).length) w.appendChild(xnRuiRo(doc, 'Đã hiến tế: ' + kq.tenPhu.join(', ')));
      }
    });
  }

  // Xem trước Nâng dòng 1 dòng: { kieu: 'nang', bacMoi } hoặc { kieu: 'doi', lyDo, het } (đổi ngẫu nhiên; het = không còn dòng để đổi).
  function xemNangDong(f, p) {
    if (nangThangDuoc(p)) return { kieu: 'nang', bacMoi: bacDong(p) + 1 };
    var ly = laDongXau(p.id) ? 'Dòng xấu' : DONG[p.id] && DONG[p.id][2] != null ? 'Bậc cố định' : 'Đã tối đa';
    return { kieu: 'doi', lyDo: ly, het: !dongDoiDuoc(f).length };
  }

  // Cấu hình các chế độ: 'ngu' (dung hợp huyết mạch), 'nuot' (cắn nuốt), 'nang' (nâng dòng), 'tay' (tẩy dòng xấu).
  // 2.0.0: mọi chế độ hiến tế đúng 1 con cùng loại, luôn thành, phí 0.
  function cauHinhLo(cheDo) {
    var conHienTe = function (f, ds) {
      return ds.some(function (x) { return !lyDoHienTe(f, x); }) ? '' : 'Chưa có con ' + (TEN_LOAI_NGU[f.kind] || f.kind).toLowerCase() + ' nào khác để hiến tế.';
    };
    if (cheDo === 'ngu') {
      return {
        S: UI.ngu, buoc: ['Con chính', 'Con hiến tế', 'Dung hợp'], nut: 'Dung hợp',
        lyDoChinh: function (f, ds) { return lyDoKhongLamChinh(f) || conHienTe(f, ds); }
      };
    }
    if (cheDo === 'tay') {
      return {
        S: UI.tay, buoc: ['Con chính', 'Con hiến tế', 'Chọn dòng xấu', 'Tẩy dòng'], nut: 'Tẩy dòng',
        lyDoChinh: function (f, ds) {
          if (mucThuong(f) > 0) return lyDoBiThuong(f);
          if (!dongXauCua(f).length) return 'Không có dòng xấu nào để tẩy.';
          return conHienTe(f, ds);
        }
      };
    }
    if (cheDo === 'nang') {
      return {
        S: UI.nang, buoc: ['Con chính', 'Con hiến tế', 'Chọn dòng', 'Nâng dòng'], nut: 'Nâng dòng',
        lyDoChinh: function (f, ds) {
          if (mucThuong(f) > 0) return lyDoBiThuong(f);
          if (!dongNangCua(f).length) return 'Chưa có dòng nào.';
          return conHienTe(f, ds);
        }
      };
    }
    return {
      S: UI.nuot, buoc: ['Con chính', 'Con hiến tế', 'Chọn thứ nuốt', 'Cắn nuốt'], nut: 'Cắn nuốt',
      lyDoChinh: function (f, ds) { return mucThuong(f) > 0 ? lyDoBiThuong(f) : conHienTe(f, ds); }
    };
  }

  function mountLoNgu(host, cheDo) {
    var doc = host.ownerDocument, kit = MOD.ui.kit;
    var cfg = cauHinhLo(cheDo), S = cfg.S, L = UI.locNgu, soPhu = 1;
    var dongEls = [], coDinh = [];
    function k(kind, props) { var e = kit[kind](props); dongEls.push(e); return e; }
    function donDong() { dongEls.forEach(function (e) { try { e.destroy(); } catch (x) { /* bỏ qua */ } }); dongEls = []; }

    var goc = el(doc, 'div', 'vtdl');
    host.appendChild(goc);
    var oBuoc = el(doc, 'div', 'vtdl-buoc');
    var oLo = el(doc, 'div');
    var oThienCo = el(doc, 'div', 'vtdl-cot');
    var oTieuDeDs = el(doc, 'div');
    var loc = el(doc, 'div', 'vtdl-loc');
    var oDs = el(doc, 'div');
    var oThongKe = el(doc, 'div');
    // Thanh dính đáy: cảnh báo, nút chính (luôn thấy khi cuộn danh sách dài trên điện thoại).
    var oDay = el(doc, 'div', 'vtdl-day');
    // Thứ tự: bước → ô lò → danh sách chọn con chính / hiến tế (sát nhau) → Thiên cơ, chọn thứ → thanh đáy.
    [oBuoc, oLo, oTieuDeDs, loc, oDs, oThienCo, oThongKe, oDay].forEach(function (n) { goc.appendChild(n); });

    // Bộ lọc cố định (giữ con trỏ khi gõ tìm).
    var oTabNgu = el(doc, 'div', 'vtdl-tab-o');   // lọc loại dạng hàng nút, vẽ lại trong veNoiDung
    loc.appendChild(oTabNgu);
    var tim = el(doc, 'input', 'ui-search');
    tim.type = 'search';
    tim.placeholder = 'Tìm tên…';
    tim.setAttribute('aria-label', 'Tìm tên ngự linh');
    tim.value = L.tim;
    tim.addEventListener('input', function () { L.tim = tim.value; ve(); });
    loc.appendChild(tim);
    var hienTatCa = kit.checkbox({ label: 'Hiện cả con không chọn được', checked: L.tatCa, onChange: function (v) { L.tatCa = !!v; ve(); } });
    coDinh.push(hienTatCa);
    loc.appendChild(hienTatCa);

    // Vẽ lại nhưng giữ nguyên vị trí cuộn (bấm chọn không làm trang nhảy).
    function ve() {
      var cuon = khungCuon(goc), top = cuon ? cuon.scrollTop : 0;
      try { veNoiDung(); } catch (e) { MOD.log('Lỗi vẽ thẻ ' + cheDo + ': ' + loiCua(e)); }
      if (!cuon) return;
      var tra = function () { if (Math.abs(cuon.scrollTop - top) > 1) cuon.scrollTop = top; };
      tra();
      var w = doc.defaultView;
      if (w && w.requestAnimationFrame) w.requestAnimationFrame(function () { tra(); w.requestAnimationFrame(tra); });
    }

    function veNoiDung() {
      giuCao(goc);
      donDong();
      [oBuoc, oLo, oThienCo, oTieuDeDs, oDs, oThongKe, oDay, oTabNgu].forEach(function (n) { n.replaceChildren(); });
      var st = trangThai();
      loc.hidden = !st;
      oDay.hidden = !st;
      if (!st) { oLo.appendChild(k('empty', { text: 'Chưa vào kiếp nào.' })); thaCao(goc); return; }
      var nv = st.run.nhanVat, content = TT.content, data = docData(st.run);
      var ds = (Array.isArray(nv.familiars) ? nv.familiars : []).filter(function (f) { return f && f.id; });
      var tim1 = function (id) { return ds.filter(function (f) { return f.id === id; })[0]; };

      // Giữ lựa chọn hợp lệ.
      var chinh = tim1(S.chinh);
      if (!chinh || cfg.lyDoChinh(chinh, ds)) { chinh = null; S.chinh = ''; S.phu = []; }
      S.phu = S.phu.filter(function (id, i, arr) { var f = tim1(id); return arr.indexOf(id) === i && chinh && f && !lyDoHienTe(chinh, f); }).slice(0, soPhu);
      var cacPhu = S.phu.map(tim1);

      // Thứ để nuốt (chỉ chế độ nuot).
      var opts = [], chon = null;
      if (cheDo === 'nuot' && chinh && cacPhu.length === soPhu) {
        opts = luaChonNuot(content, chinh, cacPhu);
        chon = opts.filter(function (o) { return o.key === S.chon && !o.lyDo; })[0] || null;
        if (!chon) { S.chon = ''; S.thay = ''; }
      } else if (cheDo === 'nuot') { S.chon = ''; S.thay = ''; }
      if (chon && chon.che === 'thay' && !thuCoTheBo(content, chinh, chon.loai).some(function (x) { return x.id === S.thay; })) S.thay = '';
      // Tẩy / Nâng dòng: dòng đã chọn phải còn trên con chính.
      var dsDong = !chinh ? [] : cheDo === 'tay' ? dongXauCua(chinh) : cheDo === 'nang' ? dongNangCua(chinh) : [];
      if ((cheDo === 'tay' || cheDo === 'nang') && !dsDong.some(function (p) { return p.id === S.chon; })) S.chon = '';
      var dongChon = dsDong.filter(function (p) { return p.id === S.chon; })[0] || null;

      // Bước hiện tại.
      var canChon3 = cheDo === 'nuot' ? (!chon || (chon.che === 'thay' && !S.thay)) : (cheDo === 'tay' || cheDo === 'nang') ? !S.chon : false;
      var buoc = !chinh ? 1 : cacPhu.length < soPhu ? 2 : canChon3 ? 3 : cfg.buoc.length;
      cfg.buoc.forEach(function (ten, i) {
        var so = i + 1;
        oBuoc.appendChild(el(doc, 'span', so < buoc ? 'xong' : so === buoc ? 'dang' : null, (so < buoc ? '✓ ' : so + '. ') + ten));
      });

      // ---- Lò ----
      var lo = el(doc, 'div', 'vtdl-lo-ngu');
      lo.appendChild(oNguLinh(chinh, 'Con chính', buoc === 1, function () { S.chinh = ''; S.phu = []; S.chon = ''; S.thay = ''; ve(); }));
      lo.appendChild(el(doc, 'span', 'vtdl-mui lon', '+'));
      lo.appendChild(oNguLinh(cacPhu[0], 'Hiến tế', buoc === 2, function () { S.phu = []; if (cheDo === 'nuot') { S.chon = ''; S.thay = ''; } ve(); }));
      lo.appendChild(el(doc, 'span', 'vtdl-mui lon', '⇒'));
      lo.appendChild(oKetQua(chinh, chon));
      oLo.appendChild(lo);

      function oNguLinh(f, nhan, dang, boChon) {
        var o = el(doc, f ? 'button' : 'div', 'vtdl-o-ngu' + (f ? ' apt-' + aptCua(f) : ' trong') + (dang ? ' dang' : ''));
        if (!f) {
          o.appendChild(el(doc, 'span', 'vtdl-cong', '+'));
          o.appendChild(el(doc, 'span', 'hud-phu', nhan));
          return o;
        }
        o.type = 'button';
        o.title = 'Bấm để bỏ chọn';
        o.appendChild(el(doc, 'span', 'vtdl-nhan-o', nhan));
        o.appendChild(anhNguLinh(doc, f));
        o.appendChild(el(doc, 'b', 'vtdl-ten-o', tenNguLinh(content, f)));
        o.appendChild(hangTag(doc, nhanHuyetMach(doc, f), tagTuVi(doc, f.realm, f.stage)));
        if (mucThuong(f) > 0) o.appendChild(el(doc, 'span', 'vtdl-thuong', tenThuong(f)));
        o.addEventListener('click', boChon);
        return o;
      }
      function oKetQua(f, thu) {
        var o = el(doc, 'div', 'vtdl-o-ngu ket-qua' + (f ? ' apt-' + aptCua(f, cheDo === 'ngu' ? Math.min(HUYET_MACH_MAX, aptCua(f) + 1) : null) : ' trong'));
        o.appendChild(el(doc, 'span', 'vtdl-nhan-o', 'Kết quả'));
        if (!f) { o.appendChild(el(doc, 'span', 'vtdl-cong', '?')); return o; }
        if (cheDo === 'ngu') {
          o.appendChild(hangTag(doc, nhanHuyetMach(doc, f), muiTen(doc), nhanHuyetMach(doc, f, Math.min(HUYET_MACH_MAX, aptCua(f) + 1))));
        } else if (cheDo === 'tay') {
          o.appendChild(el(doc, 'span', 'hud-phu', S.chon ? 'Tẩy dòng' : 'Chọn dòng xấu'));
          if (S.chon) o.appendChild(hangTag(doc, tag(doc, tenDong(S.chon), 'var(--chu-do)', moTaDong(S.chon, 0)), el(doc, 'span', 'vtdl-ok', '✕')));
        } else if (cheDo === 'nang') {
          if (!dongChon) { o.appendChild(el(doc, 'span', 'hud-phu', 'Chọn dòng')); return o; }
          var xn = xemNangDong(f, dongChon);
          o.appendChild(el(doc, 'span', 'hud-phu', xn.kieu === 'nang' ? 'Nâng bậc' : 'Đổi ngẫu nhiên'));
          var t1 = nutThu(doc, content, 'passive', dongChon.id, bacDong(dongChon));
          t1.appendChild(muiTen(doc));
          t1.appendChild(xn.kieu === 'nang' ? tagBacDong(doc, dongChon.id, xn.bacMoi) : tag(doc, '? dòng tốt', 'var(--ngoc-luc)', 'Dòng tốt ngẫu nhiên khác, bậc ngẫu nhiên'));
          o.appendChild(t1);
        } else if (thu) {
          o.appendChild(el(doc, 'span', 'hud-phu', thu.che === 'nang' ? 'Nâng bậc' : thu.che === 'thay' ? 'Thay thế' : 'Thêm'));
          var t = nutThu(doc, content, thu.loai, thu.id, thu.che === 'nang' ? null : thu.bacMoi);
          if (thu.che === 'nang') { t.appendChild(muiTen(doc)); t.appendChild(thu.loai === 'skill' ? tagBacChieu(doc, thu.bacMoi) : tagBacDong(doc, thu.id, thu.bacMoi)); }
          o.appendChild(t);
        } else {
          o.appendChild(el(doc, 'span', 'hud-phu', 'Chọn thứ nuốt'));
        }
        return o;
      }

      // ---- Thiên cơ + thanh đáy ----
      var lyDo = lyDoBan(st.run), ruiRo = [];
      if (!chinh && !lyDo) lyDo = 'Chọn con chính';
      if (chinh) {
        var apt = aptCua(chinh);
        if (!lyDo && cacPhu.length < soPhu) lyDo = 'Chọn con hiến tế';
        ruiRo.push('Mất 1 con');
        if (cheDo === 'ngu') {
          oThienCo.appendChild(k('section', { title: 'Thiên cơ' }));
          var tc = el(doc, 'div', 'vtdl-khung');
          tc.appendChild(dong(doc, laLuyen(chinh) ? 'Chất luyện' : 'Huyết mạch', truocSau(doc, nhanHuyetMach(doc, chinh), nhanHuyetMach(doc, chinh, apt + 1), true)));
          tc.appendChild(dong(doc, 'Ngự lực', truocSau(doc, String(uocNguLuc(chinh, nv.canhGioi)), String(uocNguLuc(chinh, nv.canhGioi, apt + 1, Number(chinh.realm) || 0))),
            'Ước tính theo công thức của game, chưa tính phần giảm từ tâm pháp / bảo vật.'));
          oThienCo.appendChild(tc);
        }
        if (cheDo === 'nuot') {
          oThienCo.appendChild(k('section', { title: tenNguLinh(content, chinh) + ' đang có' }));
          oThienCo.appendChild(boKyNang(doc, content, chinh, S.thay, chon && chon.che === 'thay' ? chon.loai : ''));
        }
        // Tẩy dòng: chọn dòng xấu (dạng lưới thẻ như chọn thứ nuốt).
        if (cheDo === 'tay') {
          oThienCo.appendChild(k('section', { title: '3. Chọn dòng xấu' }));
          var luoiXau = el(doc, 'div', 'vtdl-chon-ds');
          dsDong.forEach(function (p) {
            var bac = bacDong(p);
            var nut = el(doc, 'button', 'vtdl-chon-mot' + (S.chon === p.id ? ' chon' : ''));
            nut.type = 'button';
            var dauThe = el(doc, 'span', 'vtdl-chon-dau');
            dauThe.appendChild(tag(doc, 'Dòng xấu', 'var(--chu-do)'));
            dauThe.appendChild(nutThu(doc, content, 'passive', p.id, bac));
            if (S.chon === p.id) dauThe.appendChild(el(doc, 'span', 'vtdl-dau-chon', '✓'));
            nut.appendChild(dauThe);
            var mtX = dongMoTa(doc, content, 'passive', p.id, bac);
            if (mtX) nut.appendChild(mtX);
            nut.addEventListener('click', function () { S.chon = S.chon === p.id ? '' : p.id; ve(); });
            luoiXau.appendChild(nut);
          });
          oThienCo.appendChild(luoiXau);
          if (!lyDo && !S.chon) lyDo = 'Chọn dòng xấu';
        }
        // Nâng dòng: chọn 1 dòng; thẻ hiện bậc → bậc mới, hoặc ⇄ đổi ngẫu nhiên.
        if (cheDo === 'nang') {
          oThienCo.appendChild(tieuDeI(doc, '3. Chọn dòng', 'Dòng tốt +1 bậc (Hoàng → Huyền → Địa → Thiên → Tiên). ' +
            'Dòng đã Tiên, dòng bậc cố định hoặc dòng xấu: đổi thành 1 dòng tốt ngẫu nhiên khác (không trùng dòng đang có, không ra Thôn phệ), bậc ngẫu nhiên.'));
          var luoiDong = el(doc, 'div', 'vtdl-chon-ds');
          dsDong.forEach(function (p) {
            var bac = bacDong(p), xn = xemNangDong(chinh, p), mo = xn.kieu === 'doi' && xn.het;
            var nut = el(doc, 'button', 'vtdl-chon-mot' + (S.chon === p.id ? ' chon' : '') + (mo ? ' mo' : ''));
            nut.type = 'button';
            nut.setAttribute('aria-pressed', S.chon === p.id ? 'true' : 'false');
            var dauThe = el(doc, 'span', 'vtdl-chon-dau');
            if (laDongXau(p.id)) dauThe.appendChild(tag(doc, 'Dòng xấu', 'var(--chu-do)'));
            dauThe.appendChild(nutThu(doc, content, 'passive', p.id, bac));
            if (S.chon === p.id) dauThe.appendChild(el(doc, 'span', 'vtdl-dau-chon', '✓'));
            nut.appendChild(dauThe);
            nut.appendChild(xn.kieu === 'nang'
              ? hangTag(doc, el(doc, 'span', 'vtdl-vang', 'Nâng'), tagBacDong(doc, p.id, bac), muiTen(doc), tagBacDong(doc, p.id, xn.bacMoi), el(doc, 'span', 'vtdl-tang', '▲'))
              : hangTag(doc, el(doc, 'span', 'vtdl-vang', '⇄ Đổi ngẫu nhiên'), el(doc, 'span', 'hud-phu', xn.lyDo)));
            var mtD = dongMoTa(doc, content, 'passive', p.id, bac);
            if (mtD) nut.appendChild(mtD);
            nut.addEventListener('click', function () {
              if (mo) { MOD.ui.toast('Không còn dòng tốt nào khác để đổi.'); return; }
              S.chon = S.chon === p.id ? '' : p.id; ve();
            });
            luoiDong.appendChild(nut);
          });
          oThienCo.appendChild(luoiDong);
          if (!lyDo && !S.chon) lyDo = 'Chọn dòng';
          if (dongChon && xemNangDong(chinh, dongChon).kieu === 'doi') ruiRo.push('Đổi dòng ' + tenDong(dongChon.id));
        }

        if (cheDo === 'nuot' && cacPhu.length === soPhu) {
          oThienCo.appendChild(k('section', { title: '3. Chọn thứ nuốt' }));
          if (!opts.length) oThienCo.appendChild(k('empty', { text: 'Không có gì nuốt được' }));
          var dsChon = el(doc, 'div', 'vtdl-chon-ds');
          var thuTu = ['skill', 'trait', 'passive'];
          // Thứ tự cố định (loại → tên), không đổi theo lựa chọn.
          opts.sort(function (a, b) {
            return thuTu.indexOf(a.loai) - thuTu.indexOf(b.loai) ||
              tenThu(content, a.loai, a.id).localeCompare(tenThu(content, b.loai, b.id), 'vi') || (a.key < b.key ? -1 : 1);
          }).forEach(function (o) {
            var nut = el(doc, 'button', 'vtdl-chon-mot' + (o.key === S.chon ? ' chon' : '') + (o.lyDo ? ' mo' : ''));
            nut.type = 'button';
            nut.setAttribute('aria-pressed', o.key === S.chon ? 'true' : 'false');
            var dauThe = el(doc, 'span', 'vtdl-chon-dau');
            dauThe.appendChild(tag(doc, TEN_LOAI_THU[o.loai], o.loai === 'skill' ? 'var(--chu-do)' : o.loai === 'trait' ? 'var(--ngoc-luc)' : 'var(--vang-kim)'));
            dauThe.appendChild(nutThu(doc, content, o.loai, o.id, o.loai === 'trait' ? null : o.bacNguon));
            if (o.key === S.chon) dauThe.appendChild(el(doc, 'span', 'vtdl-dau-chon', '✓'));
            nut.appendChild(dauThe);
            var che;
            if (o.lyDo) { che = el(doc, 'span', 'hud-phu', '✗ Không nâng được'); che.title = o.lyDo; }
            else if (o.che === 'nang') che = hangTag(doc, el(doc, 'span', 'vtdl-vang', 'Nâng'), o.loai === 'skill' ? tagBacChieu(doc, o.bacCu) : tagBacDong(doc, o.id, o.bacCu), muiTen(doc), o.loai === 'skill' ? tagBacChieu(doc, o.bacMoi) : tagBacDong(doc, o.id, o.bacMoi));
            else che = el(doc, 'span', 'vtdl-vang', o.che === 'them' ? '+ Ô trống' : '⇄ Thay thế');
            nut.appendChild(che);
            var mtO = dongMoTa(doc, content, o.loai, o.id, o.che === 'nang' && o.bacMoi != null ? o.bacMoi : o.bacNguon);
            if (mtO) nut.appendChild(mtO);
            nut.addEventListener('click', function () {
              if (o.lyDo) { MOD.ui.toast(o.lyDo); return; }
              S.chon = o.key === S.chon ? '' : o.key;
              S.thay = '';
              ve();
            });
            dsChon.appendChild(nut);
          });
          oThienCo.appendChild(dsChon);
          if (chon && chon.che === 'thay') {
            oThienCo.appendChild(tieuDeI(doc, 'Hết ô · chọn thứ bỏ', chon.loai === 'skill' && chinh.sealSkill ? 'Chiêu ấn ký không bỏ được.' : ''));
            oThienCo.appendChild(k('select', {
              value: S.thay, placeholder: 'Bỏ ' + TEN_LOAI_THU[chon.loai].toLowerCase() + '…',
              options: thuCoTheBo(content, chinh, chon.loai).map(function (x) { return { value: x.id, label: x.ten }; }),
              onChange: function (v) { S.thay = v; ve(); }
            }));
          }
        }
        if (cheDo === 'nuot' && !lyDo) {
          if (!chon) lyDo = 'Chọn thứ để nuốt';
          else if (chon.che === 'thay' && !S.thay) lyDo = 'Chọn thứ để bỏ';
        }
        if (cheDo === 'nuot' && chon && chon.che === 'thay' && S.thay) ruiRo.push('Bỏ 1 ' + TEN_LOAI_THU[chon.loai].toLowerCase());
      }

      // Thanh đáy: ⚠ · nút chính.
      if (lyDo) oDay.appendChild(el(doc, 'div', 'vtdl-ly-do', lyDo));
      else ruiRo.forEach(function (r) { oDay.appendChild(chip(doc, '⚠ ' + r, 'vtdl-rui')); });
      var nutWrap = el(doc, 'div', 'vtdl-day-nut');
      nutWrap.appendChild(k('button', {
        text: cfg.nut, kind: 'chinh', disabled: !!lyDo || !chinh, tip: lyDo || undefined,
        onClick: function () { xacNhanNguLinh(chinh, cacPhu[0], chon, dongChon); }
      }));
      oDay.appendChild(nutWrap);

      // ---- Danh sách theo bước ----
      var chonChinh = buoc === 1;
      var tieuDe = chonChinh ? '1. Chọn con chính' : '2. Chọn hiến tế ' + S.phu.length + '/' + soPhu;
      var tdNode = el(doc, 'div', 'km-tieu-de');
      tdNode.appendChild(el(doc, 'span', null, tieuDe + ' · ' + ds.length + ' con'));
      oTieuDeDs.appendChild(tdNode);

      var coLoai = {};
      ds.forEach(function (f) { coLoai[f.kind] = true; });
      if (L.loai !== TAT_CA && !coLoai[L.loai]) L.loai = TAT_CA;
      oTabNgu.replaceChildren();
      oTabNgu.appendChild(hangTab(doc, k, [{ value: TAT_CA, label: 'Tất cả' }].concat(Object.keys(coLoai).map(function (l) {
        return { value: l, label: TEN_LOAI_NGU[l] || l, icon: icNgu(l) };
      })), L.loai, function (v) { L.loai = v; ve(); }));

      var q = chuThuong(L.tim).trim();
      var hang = ds.filter(function (f) { return !chinh || f.id !== chinh.id; }).map(function (f) {
        var daChon = S.phu.indexOf(f.id) >= 0;
        var lyDoF = chonChinh ? cfg.lyDoChinh(f, ds) : (daChon ? '' : lyDoHienTe(chinh, f));
        return { f: f, daChon: daChon, lyDo: lyDoF };
      }).filter(function (x) {
        if (L.loai !== TAT_CA && x.f.kind !== L.loai) return false;
        if (q && chuThuong(tenNguLinh(content, x.f)).indexOf(q) < 0) return false;
        if (!L.tatCa && x.lyDo && !x.daChon) return false;
        return true;
      }).sort(function (a, b) {
        // Thứ tự cố định (loại → huyết mạch → giống → id): chọn / bỏ chọn không làm danh sách nhảy chỗ.
        return String(a.f.kind).localeCompare(String(b.f.kind)) || aptCua(b.f) - aptCua(a.f) ||
          tenGiong(content, a.f).localeCompare(tenGiong(content, b.f), 'vi') || (a.f.id < b.f.id ? -1 : a.f.id > b.f.id ? 1 : 0);
      });
      if (!hang.length) {
        oDs.appendChild(k('empty', { text: ds.length ? (chonChinh ? 'Chưa con nào làm con chính' : 'Chưa có con hiến tế hợp lệ') : 'Ngự linh đại trống' }));
      } else {
        var luoi = el(doc, 'div', 'vtdl-ngu-ds');
        hang.forEach(function (x) {
          var f = x.f;
          var nut = el(doc, 'button', 'vtdl-ngu apt-' + aptCua(f) + (x.daChon ? ' chon' : '') + (x.lyDo && !x.daChon ? ' mo' : ''));
          nut.type = 'button';
          if (x.lyDo && !x.daChon) nut.title = x.lyDo;
          nut.appendChild(anhNguLinh(doc, f));
          var tt = el(doc, 'span', 'vtdl-ngu-tt');
          tt.appendChild(el(doc, 'b', null, tenNguLinh(content, f)));
          tt.appendChild(hangTag(doc, nhanHuyetMach(doc, f), tagTuVi(doc, f.realm, f.stage)));
          var phu = (TEN_LOAI_NGU[f.kind] || f.kind) + (dangTheoBen(nv, f.id) ? ' · theo bên' : '');
          tt.appendChild(el(doc, 'span', 'hud-phu', phu));
          if (mucThuong(f) > 0) tt.appendChild(el(doc, 'span', 'vtdl-thuong', tenThuong(f) + ' · cần tu bổ'));
          // Cắn nuốt, bước chọn hiến tế: hiện chiêu / dòng con này mang (rê chuột xem chi tiết).
          if (cheDo === 'nuot' && !chonChinh) {
            var mang = el(doc, 'span', 'vtdl-mang');
            (f.skills || []).forEach(function (id) { mang.appendChild(nutThu(doc, content, 'skill', id, bacChieu(f, id))); });
            (f.traits || []).filter(function (id) { return DAC_TINH_CAM.indexOf(id) < 0; }).forEach(function (id) { mang.appendChild(nutThu(doc, content, 'trait', id, null)); });
            (f.passives || []).filter(function (p) { return p && DONG[p.id] && !laDongXau(p.id) && p.id !== 'devour'; })
              .forEach(function (p) { mang.appendChild(nutThu(doc, content, 'passive', p.id, bacDong(p))); });
            if (mang.children.length) tt.appendChild(mang);
            else tt.appendChild(el(doc, 'span', 'hud-phu', 'Không có gì nuốt được'));
          }
          nut.appendChild(tt);
          if (x.daChon) nut.appendChild(el(doc, 'span', 'vtdl-the-vai phu', 'Hiến tế'));
          nut.addEventListener('click', function () {
            if (chonChinh) {
              if (x.lyDo) { MOD.ui.toast(x.lyDo); return; }
              S.chinh = f.id; S.phu = []; S.chon = ''; if (cheDo === 'nuot') S.thay = '';
            } else if (x.daChon) {
              S.phu = []; if (cheDo === 'nuot') { S.chon = ''; S.thay = ''; }
            } else {
              if (x.lyDo) { MOD.ui.toast(x.lyDo); return; }
              S.phu = [f.id]; if (cheDo === 'nuot') { S.chon = ''; S.thay = ''; }
            }
            ve();
          });
          luoi.appendChild(nut);
        });
        oDs.appendChild(luoi);
      }

      var soTk = cheDo === 'ngu' ? data && data.tkNgu : cheDo === 'nuot' ? data && data.tkNuot : cheDo === 'nang' ? data && data.tkNang : 0;
      if (soTk) oThongKe.appendChild(el(doc, 'span', 'hud-phu', 'Kiếp này: ' + soTk + ' lần'));
      thaCao(goc);
    }

    // Đầu thẻ xác nhận ngự linh: ảnh + tên + (nội dung đổi).
    function dauNgu(d2, f, dong2) {
      return xnDau(d2, anhNguLinh(d2, f), el(d2, 'b', null, tenNguLinh(TT.content, f)), dong2);
    }
    function anhHienTe(d2, f) {
      var s = el(d2, 'span', 'vtdl-hang-tag');
      s.appendChild(anhNguLinh(d2, f));
      s.appendChild(el(d2, 'span', null, tenNguLinh(TT.content, f)));
      s.appendChild(nhanHuyetMach(d2, f));
      return [s];
    }

    // Hộp xác nhận chung (mọi chế độ đều mất 1 con hiến tế nên luôn hỏi).
    function xacNhanNguLinh(chinh, phu, chon, dongChon) {
      var content = TT.content, thay = S.thay, dongId = S.chon;
      var tieu = { ngu: 'Dung hợp huyết mạch?', nuot: 'Cắn nuốt?', tay: 'Tẩy dòng xấu?', nang: 'Nâng dòng?' }[cheDo];
      xacNhanThe({
        title: tieu, ok: cfg.nut,
        mount: function (w, k2, d2) {
          var noiDung;
          if (cheDo === 'ngu') {
            noiDung = truocSau(d2, nhanHuyetMach(d2, chinh), nhanHuyetMach(d2, chinh, aptCua(chinh) + 1), true);
          } else if (cheDo === 'tay') {
            noiDung = hangTag(d2, tag(d2, tenDong(dongId), 'var(--chu-do)', moTaDong(dongId, 0)), el(d2, 'span', 'vtdl-ok', '✕ xóa'));
          } else if (cheDo === 'nang') {
            var xn = xemNangDong(chinh, dongChon);
            noiDung = truocSau(d2, nutThu(d2, content, 'passive', dongChon.id, bacDong(dongChon)),
              xn.kieu === 'nang' ? tagBacDong(d2, dongChon.id, xn.bacMoi) : tag(d2, '? dòng tốt', 'var(--ngoc-luc)'), xn.kieu === 'nang' ? true : null);
          } else {
            noiDung = el(d2, 'span', 'vtdl-hang-tag');
            noiDung.appendChild(el(d2, 'span', 'vtdl-vang', chon.che === 'nang' ? 'Nâng' : chon.che === 'thay' ? 'Thay' : 'Thêm'));
            noiDung.appendChild(nutThu(d2, content, chon.loai, chon.id, chon.che === 'nang' ? chon.bacCu : chon.bacMoi));
            if (chon.che === 'nang') {
              noiDung.appendChild(muiTen(d2));
              noiDung.appendChild(chon.loai === 'skill' ? tagBacChieu(d2, chon.bacMoi) : tagBacDong(d2, chon.id, chon.bacMoi));
              noiDung.appendChild(el(d2, 'span', 'vtdl-tang', '▲'));
            }
          }
          w.appendChild(dauNgu(d2, chinh, noiDung));
          w.appendChild(xnRuiRo(d2, 'Mất:', anhHienTe(d2, phu)));
          if (cheDo === 'nuot' && chon.che === 'thay' && thay) {
            w.appendChild(xnRuiRo(d2, 'Bỏ: ' + (chon.loai === 'skill' ? tenChieu(content, thay) : chon.loai === 'trait' ? tenDacTinh(thay) : tenDong(thay))));
          }
          if (cheDo === 'nang' && xemNangDong(chinh, dongChon).kieu === 'doi') w.appendChild(xnRuiRo(d2, 'Mất dòng: ' + tenDong(dongChon.id, bacDong(dongChon))));
        }
      }).then(function (ok) {
        if (!ok) return;
        try {
          var kq;
          if (cheDo === 'ngu') {
            kq = goiHanhDong('dung_hop_ngu_linh', { ids: [chinh.id, phu.id] });
            if (kq) { S.phu = []; ve(); moKetQuaNgu(kq); }
          } else if (cheDo === 'tay') {
            kq = goiHanhDong('tay_dong', { chinh: chinh.id, phu: [phu.id], dong: dongId });
            if (kq) {
              S.phu = []; S.chon = ''; ve();
              hopKetQua({
                title: 'Đã tẩy ' + tenDong(kq.dong), nut: 'Đã rõ',
                mount: function (w, k3, d3) {
                  var kh = el(d3, 'div', 'vtdl-khung');
                  kh.appendChild(dong(d3, kq.ten, hangTag(d3, tag(d3, tenDong(kq.dong), 'var(--chu-do)'), el(d3, 'span', 'vtdl-ok', '✕'))));
                  w.appendChild(kh);
                  if ((kq.tenPhu || []).length) w.appendChild(xnRuiRo(d3, 'Đã hiến tế: ' + kq.tenPhu.join(', ')));
                }
              });
            }
          } else if (cheDo === 'nang') {
            kq = goiHanhDong('nang_dong', { chinh: chinh.id, phu: [phu.id], dong: dongId });
            if (kq) { S.phu = []; S.chon = kq.sau.id; ve(); moKetQuaNang(kq); }
          } else {
            kq = goiHanhDong('can_nuot', { chinh: chinh.id, phu: [phu.id], chon: { loai: chon.loai, id: chon.id }, thay: thay });
            if (kq) { S.phu = []; S.chon = ''; S.thay = ''; ve(); moKetQuaNuot(kq); }
          }
        } catch (e) { MOD.log('Lỗi ngự linh (' + cheDo + '): ' + loiCua(e)); MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.'); }
      });
    }

    ve();
    var huy = theoDoi(ve);
    return function () {
      try { if (typeof huy === 'function') huy(); } catch (e) { /* bỏ qua */ }
      donDong();
      coDinh.forEach(function (e) { try { e.destroy(); } catch (x) { /* bỏ qua */ } });
    };
  }

  function mountTay(host) { return mountLoNgu(host, 'tay'); }
  function mountNang(host) { return mountLoNgu(host, 'nang'); }
  function mountNgu(host) { return mountLoNgu(host, 'ngu'); }
  function mountNuot(host) { return mountLoNgu(host, 'nuot'); }

  /* ======================== Nhật ký kiếp (nút ☰ ở đầu lò) ======================== */

  var TEN_LOAI_NK = { vat: 'Vật', ngu: 'Ngự linh', nuot: 'Cắn nuốt', tay: 'Tẩy dòng', nang: 'Nâng dòng', tinh: 'Tinh luyện',
    mua: 'Lượt', cap: 'Lò', doi: 'Đổi điểm' };   // 3 loại cuối: nhật ký của bản ≤ 1.18 còn trong kiếp đang chơi
  function moNhatKy() {
    var st = trangThai(), data = st && docData(st.run), nk = (data && data.nhatKy) || [];
    hopKetQua({
      title: 'Nhật ký kiếp này (' + nk.length + ')', size: 'md', nut: 'Đóng',
      mount: function (w, k, doc) {
        if (!nk.length) { w.appendChild(k('empty', { text: 'Chưa khai lò kiếp này' })); return; }
        var dsNk = el(doc, 'div', 'vtdl-nhat-ky');
        nk.forEach(function (x) {
          var r = el(doc, 'div', x.ok ? 'thanh' : 'bai');
          r.appendChild(el(doc, 'span', 'hud-phu', 'N' + x.n));
          r.appendChild(tag(doc, TEN_LOAI_NK[x.k] || x.k, x.ok ? 'var(--ngoc-luc)' : 'var(--chu-do)'));
          r.appendChild(el(doc, 'span', null, x.t));
          dsNk.appendChild(r);
        });
        w.appendChild(dsNk);
        w.appendChild(el(doc, 'span', 'hud-phu', 'Giữ ' + NHAT_KY_TOI_DA + ' lần gần nhất'));
      }
    });
  }

  /* ======================== Thẻ: Sổ (bộ sưu tập) ======================== */

  var GIAI_SO = 'Món lần đầu ra từ lò vật phẩm (cả Song phẩm, Hàng loạt, Liên hoàn) được ghi sổ. Mỗi bộ là 1 loại × 1 phẩm; ' +
    'món đã ra hiện rõ, chưa ra hiện mờ. Sổ giữ qua mọi kiếp.';
  function mountSoTab(host) {
    return khungTuVe(host, function (c) {
      var doc = c.doc, k = c.k, goc = el(doc, 'div', 'vtdl');
      host.appendChild(goc);
      var m = metaHienTai(), idx = chiMucSo(TT.content), so = m.so;
      function demBo(key) { var co = 0; idx.bo[key].ids.forEach(function (id) { if (coTrongSo(so, id)) co++; }); return co; }
      var n = 0, du = 0;
      idx.ds.forEach(function (key) { var co = demBo(key); n += co; if (co >= idx.bo[key].ids.length) du++; });
      var hs = el(doc, 'div', 'vtdl-hang-chip');
      hs.appendChild(theSo(doc, '📜 ' + soDep(n) + '/' + soDep(idx.tong), 'Món', GIAI_SO));
      hs.appendChild(theSo(doc, du + '/' + idx.ds.length, 'Bộ đủ', '', du ? 'vtdl-ok' : null));
      goc.appendChild(hs);
      var dsLoai = Object.keys(idx.theoLoai).sort(function (a, b) { return thuTuLoai(a) - thuTuLoai(b); });
      if (!dsLoai.length) { goc.appendChild(k('empty', { text: 'Chưa có bộ nào' })); return; }
      if (dsLoai.indexOf(UI.so.loai) < 0) UI.so.loai = dsLoai[0];
      var tabBo = hangTab(doc, k, dsLoai.map(function (l) {
        var co = 0, tong = 0;
        idx.theoLoai[l].forEach(function (key) { co += demBo(key); tong += idx.bo[key].ids.length; });
        return { value: l, label: tenLoai(l), icon: icLoai(l), tip: co + '/' + tong + ' món' };
      }), UI.so.loai, function (v) { UI.so.loai = v; UI.so.mo = ''; c.veLai(); });
      goc.appendChild(tabBo);
      cuonTabChon(tabBo);
      var ds = el(doc, 'div', 'vtdl-cot');
      idx.theoLoai[UI.so.loai].forEach(function (key) {
        var b = idx.bo[key], co = demBo(key), tong = b.ids.length, mo = UI.so.mo === key;
        var hang = el(doc, 'button', 'vtdl-bo-hang' + (mo ? ' mo' : ''));
        hang.type = 'button';
        hang.setAttribute('aria-expanded', mo ? 'true' : 'false');
        hang.appendChild(nhanPham(doc, b.pham));
        hang.appendChild(k('progress', { value: co, max: tong, showValue: true, tone: co >= tong ? 'green' : 'gold' }));
        if (co >= tong) hang.appendChild(chip(doc, '✓', 'vtdl-ok', 'Đủ bộ'));
        hang.addEventListener('click', function () { UI.so.mo = mo ? '' : key; c.veLai(); });
        ds.appendChild(hang);
        if (!mo) return;
        // Lưới icon chỉ vẽ cho bộ đang mở (bộ công pháp / pháp khí có tới ~70 món).
        var luoi = el(doc, 'div', 'vtdl-so-luoi');
        b.ids.forEach(function (id) {
          var co1 = coTrongSo(so, id), o = el(doc, 'span', 'vtdl-so-o' + (co1 ? '' : ' chua'));
          o.appendChild(k('itemTile', { id: id }));   // itemTile: rê / giữ để xem thẻ vật phẩm của game
          o.title = ((TT.content.items.get(id) || {}).ten || id) + (co1 ? ' ✓' : ' · chưa ra');
          luoi.appendChild(o);
        });
        ds.appendChild(luoi);
      });
      goc.appendChild(ds);
    });
  }

  /* ======================== Thẻ: Ngự linh › Liên hoàn ======================== */

  var GIAI_NGU_LIEN = 'Chọn con chính và huyết mạch đích, rồi bấm các con cho phép hiến tế. Lò tự dung nối tiếp, mỗi bậc tiêu 1 con ' +
    'cùng loại (huyết mạch bất kỳ), luôn thành, không tốn gì; lò lấy con không theo bên, huyết mạch / giai thấp trước, chỉ trong nhóm đã chọn. ' +
    'Dừng khi đạt đích hoặc hết con trong nhóm.';
  function nhanAptNgan(f, a) { return (laLuyen(f) ? CHAT_LUYEN_NGAN : HUYET_MACH_NGAN)[a] || String(a); }
  // Nút 1 con ngự linh (dạng lưới như thẻ Dung). nhan: nhãn góc (vd "Hiến tế"); mo: làm mờ.
  function nutNguLinh(doc, nv, content, f, chon, mo, nhan) {
    var nut = el(doc, 'button', 'vtdl-ngu apt-' + aptCua(f) + (chon ? ' chon' : '') + (mo ? ' mo' : ''));
    nut.type = 'button';
    nut.appendChild(anhNguLinh(doc, f));
    var tt = el(doc, 'span', 'vtdl-ngu-tt');
    tt.appendChild(el(doc, 'b', null, tenNguLinh(content, f)));
    tt.appendChild(hangTag(doc, nhanHuyetMach(doc, f), tagTuVi(doc, f.realm, f.stage)));
    tt.appendChild(el(doc, 'span', 'hud-phu', (TEN_LOAI_NGU[f.kind] || f.kind) + (dangTheoBen(nv, f.id) ? ' · theo bên' : '')));
    if (mucThuong(f) > 0) tt.appendChild(el(doc, 'span', 'vtdl-thuong', tenThuong(f) + ' · cần tu bổ'));
    nut.appendChild(tt);
    if (nhan) nut.appendChild(el(doc, 'span', 'vtdl-the-vai phu', nhan));
    return nut;
  }

  function mountNguLien(host) {
    return khungTuVe(host, function (c) {
      var doc = c.doc, k = c.k, S = UI.nguLien, goc = el(doc, 'div', 'vtdl');
      host.appendChild(goc);
      var st = trangThai();
      if (!st) { goc.appendChild(k('empty', { text: 'Chưa vào kiếp nào.' })); return; }
      var nv = st.run.nhanVat, content = TT.content;
      var ds = (Array.isArray(nv.familiars) ? nv.familiars : []).filter(function (f) { return f && f.id; });
      goc.appendChild(tieuDeI(doc, 'Liên hoàn ngự linh', GIAI_NGU_LIEN));
      if (!ds.length) { goc.appendChild(k('empty', { text: 'Ngự linh đại trống' })); return; }
      var chinh = ds.filter(function (f) { return f.id === S.chinh; })[0];
      if (chinh && lyDoKhongLamChinh(chinh)) chinh = null;
      if (!chinh) { S.chinh = ''; S.nhom = []; }

      // ---- Bước 1: chọn con chính ----
      if (!chinh) {
        var coLoai = {};
        ds.forEach(function (f) { coLoai[f.kind] = (coLoai[f.kind] || 0) + 1; });
        if (S.loai !== TAT_CA && !coLoai[S.loai]) S.loai = TAT_CA;
        goc.appendChild(el(doc, 'div', 'km-tieu-de', '1. Chọn con chính'));
        var tab = hangTab(doc, k, [{ value: TAT_CA, label: 'Tất cả' }].concat(Object.keys(coLoai).map(function (l) {
          return { value: l, label: TEN_LOAI_NGU[l] || l, icon: icNgu(l), tip: coLoai[l] + ' con' };
        })), S.loai, function (v) { S.loai = v; c.veLai(); });
        goc.appendChild(tab);
        var luoi = el(doc, 'div', 'vtdl-ngu-ds');
        ds.filter(function (f) { return S.loai === TAT_CA || f.kind === S.loai; }).forEach(function (f) {
          var ly = lyDoKhongLamChinh(f);
          var nut = nutNguLinh(doc, nv, content, f, false, !!ly);
          if (ly) nut.title = ly;
          nut.addEventListener('click', function () {
            if (ly) { MOD.ui.toast(ly); return; }
            S.chinh = f.id; S.nhom = []; S.dich = Math.min(HUYET_MACH_MAX, aptCua(f) + 1); c.veLai();
          });
          luoi.appendChild(nut);
        });
        goc.appendChild(luoi);
        return;
      }

      // ---- Con chính đã chọn + đích ----
      var apt = aptCua(chinh);
      if (!(S.dich > apt) || S.dich > HUYET_MACH_MAX) S.dich = Math.min(HUYET_MACH_MAX, apt + 1);
      var dau = el(doc, 'div', 'vtdl-hang');
      dau.appendChild(nutNguLinh(doc, nv, content, chinh, true, false, 'Chính'));
      dau.appendChild(k('button', { text: 'Đổi con', kind: 'nho', onClick: function () { S.chinh = ''; S.nhom = []; c.veLai(); } }));
      goc.appendChild(dau);
      var dsDich = [];
      for (var a = apt + 1; a <= HUYET_MACH_MAX; a++) dsDich.push({ value: String(a), label: nhanAptNgan(chinh, a), tip: tenHuyetMach(chinh, a) });
      goc.appendChild(hangNhanTab(doc, 'Đích', hangTab(doc, k, dsDich, String(S.dich), function (v) { S.dich = Number(v); c.veLai(); })));

      // ---- Nhóm hiến tế: mỗi bậc 1 con cùng loại, huyết mạch bất kỳ ----
      var ungVien = ds.filter(function (f) { return !lyDoHienTe(chinh, f); });
      S.nhom = S.nhom.filter(function (id) { return ungVien.some(function (f) { return f.id === id; }); });
      var soBac = S.dich - apt, du = S.nhom.length >= soBac;
      var hs = el(doc, 'div', 'vtdl-hang-chip');
      hs.appendChild(theSo(doc, truocSau(doc, nhanHuyetMach(doc, chinh), nhanHuyetMach(doc, chinh, S.dich), true), soBac + ' bậc'));
      hs.appendChild(theSo(doc, el(doc, 'span', du ? 'vtdl-ok' : 'vtdl-thieu', Math.min(S.nhom.length, soBac) + '/' + soBac), 'Hiến tế', 'Cần ' + soBac + ' con cùng loại (mỗi bậc 1 con). Chọn thừa thì lò chỉ lấy đủ, con không theo bên và huyết mạch thấp trước.'));
      goc.appendChild(hs);

      var tdNhom = el(doc, 'div', 'vtdl-hang');
      tdNhom.appendChild(el(doc, 'span', 'km-tieu-de', 'Hiến tế ' + S.nhom.length + '/' + ungVien.length));
      var goiY = sapHienTe(nv, ungVien.filter(function (f) { return !dangTheoBen(nv, f.id); })).slice(0, soBac);
      tdNhom.appendChild(k('button', { text: 'Chọn đủ', kind: 'nho', tip: 'Chọn ' + soBac + ' con cùng loại huyết mạch thấp nhất, trừ con theo bên',
        disabled: !goiY.length, onClick: function () { S.nhom = goiY.map(function (f) { return f.id; }); c.veLai(); } }));
      tdNhom.appendChild(k('button', { text: 'Bỏ chọn', kind: 'nho', disabled: !S.nhom.length, onClick: function () { S.nhom = []; c.veLai(); } }));
      goc.appendChild(tdNhom);
      if (!ungVien.length) goc.appendChild(k('empty', { text: 'Chưa có con ' + (TEN_LOAI_NGU[chinh.kind] || chinh.kind).toLowerCase() + ' nào khác' }));
      var luoi2 = el(doc, 'div', 'vtdl-ngu-ds');
      sapHienTe(nv, ungVien).forEach(function (f) {
        var daChon = S.nhom.indexOf(f.id) >= 0;
        var nut = nutNguLinh(doc, nv, content, f, daChon, false, daChon ? 'Hiến tế' : '');
        nut.addEventListener('click', function () {
          if (daChon) S.nhom = S.nhom.filter(function (id) { return id !== f.id; }); else S.nhom.push(f.id);
          c.veLai();
        });
        luoi2.appendChild(nut);
      });
      goc.appendChild(luoi2);

      // ---- Nút chính ----
      var lyDo = lyDoBan(st.run) || (!S.nhom.length ? 'Chọn con hiến tế' : '');
      if (lyDo) goc.appendChild(el(doc, 'div', 'vtdl-ly-do', lyDo));
      else if (!du) goc.appendChild(el(doc, 'div', 'vtdl-ly-do', 'Thiếu ' + (soBac - S.nhom.length) + ' con · dừng giữa chừng'));
      var nutWrap = el(doc, 'div', 'vtdl-nut-chinh');
      nutWrap.appendChild(k('button', { text: 'Liên hoàn', kind: 'chinh', disabled: !!lyDo, tip: lyDo || undefined, onClick: function () {
        var dich = S.dich, nhom = S.nhom.slice(), soMat = Math.min(nhom.length, soBac);
        var dsMat = sapHienTe(nv, ungVien.filter(function (f) { return nhom.indexOf(f.id) >= 0; })).slice(0, soMat);
        xacNhanThe({
          title: 'Liên hoàn huyết mạch?', ok: 'Liên hoàn',
          mount: function (w, k2, d2) {
            w.appendChild(xnDau(d2, anhNguLinh(d2, chinh), el(d2, 'b', null, tenNguLinh(content, chinh)),
              truocSau(d2, nhanHuyetMach(d2, chinh), nhanHuyetMach(d2, chinh, Math.min(dich, apt + soMat)), true)));
            w.appendChild(xnRuiRo(d2, 'Mất ' + soMat + ' con:', dsMat.map(function (f) {
              var s = el(d2, 'span', 'vtdl-hang-tag');
              s.appendChild(anhNguLinh(d2, f));
              s.appendChild(nhanHuyetMach(d2, f));
              s.title = tenNguLinh(content, f);
              return s;
            })));
          }
        }).then(function (ok) {
          if (!ok) return;
          try {
            var kq = goiHanhDong('ngu_lien_hoan', { chinh: chinh.id, dich: dich, nhom: nhom });
            if (kq) { S.nhom = S.nhom.filter(function (id) { return (trangThai().run.nhanVat.familiars || []).some(function (f) { return f.id === id; }); }); c.veLai(); moKetQuaNguLien(kq); }
          } catch (e) { MOD.log('Lỗi liên hoàn ngự linh: ' + loiCua(e)); MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.'); }
        });
      } }));
      goc.appendChild(nutWrap);
    });
  }

  function moKetQuaNguLien(kq) {
    hopKetQua({
      title: (kq.datDich ? 'Đạt đích · ' : 'Liên hoàn dừng · ') + kq.buoc.length + ' lần',
      size: 'md', nut: 'Đã rõ',
      mount: function (w, k, doc) {
        var gia = nguLinhHienTai(kq);
        var k1 = el(doc, 'div', 'vtdl-khung');
        k1.appendChild(dong(doc, kq.ten, truocSau(doc, nhanHuyetMach(doc, gia, kq.truoc.aptitude), nhanHuyetMach(doc, gia, kq.sau.aptitude), kq.sau.aptitude > kq.truoc.aptitude)));
        w.appendChild(k1);
        var dsKq = el(doc, 'div', 'vtdl-ds-kq');
        kq.buoc.forEach(function (x, i) {
          var r = el(doc, 'div');
          r.appendChild(el(doc, 'b', 'hud-phu', '#' + (i + 1)));
          r.appendChild(truocSau(doc, nhanHuyetMach(doc, gia, x.apt), nhanHuyetMach(doc, gia, x.apt + 1), true));
          r.appendChild(el(doc, 'span', 'hud-phu', '− ' + x.phu));
          dsKq.appendChild(r);
        });
        w.appendChild(dsKq);
        if (kq.ghiChu) w.appendChild(el(doc, 'p', 'hud-phu', kq.ghiChu));
      }
    });
  }

  /* ======================== Thẻ: Cập nhật ======================== */
  // NGOẠI LỆ duy nhất về mạng (người dùng đã đồng ý): khi người chơi BẬT "Tự kiểm tra", mod đọc file .meta.js
  // của chính repo trên GitHub để lấy số phiên bản mới nhất. Không gửi dữ liệu nào, không tải hay chạy mã từ mạng.
  // Mod không tự cài được bản mới: chỉ báo và hướng dẫn (tiện ích userscript / nút "Kiểm bản mới" của game).

  var NGUON = 'https://raw.githubusercontent.com/taivn-bean/van-kiep-tu-tien-mods/main/dist/';
  var LINK_META = NGUON + MOD_ID + '.meta.js';
  var LINK_USERJS = NGUON + MOD_ID + '.user.js';
  var LINK_ZIP = NGUON + MOD_ID + '.zip';
  var LINK_BAN = NGUON + MOD_ID + '.ban.json';   // kê khai bản phát hành ĐÃ KÝ
  var CHU_KY_KIEM = 30 * 60 * 1000;
  // Khóa công khai kiểm chữ ký bản phát hành (khóa bí mật chỉ ở máy người làm mod, xem scripts/ky.js).
  var KHOA_KY = { kty: 'EC', crv: 'P-256', x: 'DKDASs4NiWcDlp0huQj-cUUmJMeBfzCUOXu-BpoH1-A', y: 'jls2z_f9WhUT6PtkmiMbtfuXUWecyKb9Zfql862Mmz4' };
  // Chạy dưới Tampermonkey / Violentmonkey thì có GM_info; cài trong game (link / tệp) thì không.
  // Bản tải về chạy qua bộ nạp không thấy GM_info nên bộ nạp truyền qua window.__vtdlUserscript.
  var LA_USERSCRIPT = typeof GM_info !== 'undefined' || !!window.__vtdlUserscript;
  var KT = { dangKiem: false, lanCuoi: 0, moiNhat: '', loi: '', daBao: '', nghe: [] };
  var tuKiemTam = null; // lựa chọn khi chưa vào kiếp (chưa lưu được vào save)

  function soSanhBan(a, b) {
    var x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
    for (var i = 0; i < 3; i++) { var d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; }
    return 0;
  }
  function coBanMoi() { return !!KT.moiNhat && soSanhBan(KT.moiNhat, PHIEN_BAN) > 0; }
  function baoKT() { KT.nghe.slice().forEach(function (fn) { try { fn(); } catch (e) { /* bỏ qua */ } }); }
  function batTuKiem() {
    if (tuKiemTam !== null) return tuKiemTam;
    try {
      return !!metaHienTai().tuKiemTra;
    } catch (e) { return false; }
  }
  // Lưu lựa chọn vào dữ liệu xuyên kiếp (cần đang trong kiếp vì hành động chỉ chạy khi có kiếp).
  function luuTuKiem(bat) {
    var st = trangThai();
    if (!st) {
      tuKiemTam = !!bat;
      MOD.ui.toast('Đã ' + (bat ? 'bật' : 'tắt') + ' tự kiểm tra cho lần chơi này. Vào một kiếp rồi bật lại để game nhớ lâu dài.');
    } else {
      tuKiemTam = null;
      try { TT.game.modAction(MOD_ID, 'cai_dat', { tuKiemTra: !!bat }); } catch (e) { MOD.log('Không lưu được cài đặt: ' + loiCua(e)); }
    }
    if (bat) kiemTraBanMoi(false);
    baoKT();
  }
  function hanhDongCaiDat(env, arg, ctx) {
    try {
      var d = null;
      try { d = ctx.data() ? layData(ctx) : null; } catch (e1) { d = null; }   // chưa vào kiếp: chỉ có meta
      var m = metaGop(ctx);
      if (arg && typeof arg.tuKiemTra === 'boolean') m.tuKiemTra = arg.tuKiemTra;
      ctx.setMetaData(m);
      try {
        if (d) {
          // Ghi giá trị mới vào bản sao trong kiếp TRƯỚC khi gộp, nếu không bản sao cũ sẽ đè lại (vd tắt tự kiểm không ăn).
          d.metaSao = saoChep(d.metaSao || {});
          if (typeof m.tuKiemTra === 'boolean') d.metaSao.tuKiemTra = m.tuKiemTra;
          dongBoMeta(ctx, d); ctx.setData(d);
        }
      } catch (e2) { /* chưa vào kiếp: chỉ có meta */ }
    } catch (e) { MOD.log('Lỗi lưu cài đặt: ' + loiCua(e)); }
    return 'khong_tick';
  }

  function kiemTraBanMoi(thuCong) {
    if (KT.dangKiem) return;
    if (typeof fetch !== 'function') { KT.loi = 'Trình duyệt không hỗ trợ kiểm tra.'; baoKT(); return; }
    KT.dangKiem = true;
    baoKT();
    fetch(LINK_BAN + '?t=' + Date.now(), { cache: 'no-store', credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        if (!j || j.id !== MOD_ID || !/^\d+\.\d+\.\d+$/.test(String(j.version))) throw new Error('kê khai bản phát hành không hợp lệ');
        var m = [null, j.version];
        KT.keKhai = j;
        KT.moiNhat = m[1];
        KT.loi = '';
        if (coBanMoi()) {
          if (KT.daBao !== m[1] || thuCong) {
            KT.daBao = m[1];
            MOD.ui.toast('Có bản mới v' + m[1] + ' (đang dùng v' + PHIEN_BAN + '). Mở lò → thẻ Cập nhật để xem cách cập nhật.');
          }
        } else if (thuCong) {
          MOD.ui.toast('Đang dùng bản mới nhất (v' + PHIEN_BAN + ').');
        }
      })
      .catch(function (e) {
        KT.loi = 'Không kiểm tra được: ' + loiCua(e);
        if (thuCong) MOD.ui.toast(KT.loi);
      })
      .then(function () {
        KT.dangKiem = false;
        KT.lanCuoi = Date.now();
        baoKT();
      });
  }
  /* ---- Tự cập nhật: tải bản đã ký, lưu trong trình duyệt, bộ nạp chạy bản đó ở lần tải trang sau ---- */
  var LUU_P = 'mod:' + MOD_ID + ':';
  function docLuu(k) { try { return localStorage.getItem(LUU_P + k); } catch (e) { return null; } }
  function ghiLuu(k, v) { try { localStorage.setItem(LUU_P + k, v); return true; } catch (e) { return false; } }
  function xoaLuu(k) { try { localStorage.removeItem(LUU_P + k); } catch (e) { /* bỏ qua */ } }
  function banTaiDangLuu() {
    try { var o = JSON.parse(docLuu('ban_tai') || 'null'); return o && o.ver ? o.ver : ''; } catch (e) { return ''; }
  }
  function hexCua(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function base64Bytes(s) {
    var bin = atob(s), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  // Tải mã bản mới theo kê khai, kiểm: kích thước, SHA-256, CHỮ KÝ, số phiên bản, cú pháp. Đạt hết mới lưu.
  function taiVaKiemBanMoi(kk) {
    var sub = window.crypto && window.crypto.subtle;
    if (!sub) return Promise.reject(new Error('trình duyệt không có WebCrypto để kiểm chữ ký'));
    if (!kk || kk.id !== MOD_ID || !kk.tep || !kk.sha256 || !kk.ky) return Promise.reject(new Error('kê khai thiếu thông tin'));
    if (!/^ban\/[a-z0-9_]+\/\d+\.\d+\.\d+\.js$/.test(kk.tep)) return Promise.reject(new Error('đường dẫn bản mới lạ'));
    var ma = '', bytes;
    return fetch(NGUON + kk.tep, { cache: 'no-store', credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error('tải mã: HTTP ' + r.status); return r.text(); })
      .then(function (t) {
        ma = t;
        bytes = new TextEncoder().encode(ma);
        if (bytes.length !== Number(kk.kichThuoc)) throw new Error('sai kích thước');
        return sub.digest('SHA-256', bytes);
      })
      .then(function (h) {
        if (hexCua(h) !== String(kk.sha256).toLowerCase()) throw new Error('sai mã băm SHA-256');
        return sub.importKey('jwk', KHOA_KY, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      })
      .then(function (khoa) {
        var td = new TextEncoder().encode(MOD_ID + '|' + kk.version + '|' + String(kk.sha256).toLowerCase());
        return sub.verify({ name: 'ECDSA', hash: 'SHA-256' }, khoa, base64Bytes(kk.ky), td);
      })
      .then(function (dung) {
        if (!dung) throw new Error('CHỮ KÝ KHÔNG HỢP LỆ, từ chối bản này');
        // Ghép chuỗi để script đóng gói (thay dòng khai báo phiên bản) không khớp nhầm vào đây.
        if (ma.indexOf('var ' + 'PHIEN_BAN' + " = '" + kk.version + "';") < 0) throw new Error('mã không đúng phiên bản ' + kk.version);
        if (ma.indexOf('window.tuTienMods') < 0) throw new Error('mã thiếu điểm đăng ký mod');
        new Function(ma); // chỉ kiểm cú pháp, không chạy
        if (!ghiLuu('ban_tai', JSON.stringify({ ver: kk.version, sha256: kk.sha256, code: ma, ngay: Date.now() }))) {
          throw new Error('trình duyệt không cho lưu bản tải về (bộ nhớ đầy hoặc bị chặn)');
        }
        xoaLuu('dang_thu');
        if (docLuu('hong') === kk.version) xoaLuu('hong');
        return kk.version;
      });
  }
  function hoiTaiLai(tieuDe, noiDung) {
    MOD.ui.confirm({ title: tieuDe, text: noiDung, ok: 'Tải lại trang' }).then(function (ok) {
      if (ok) { try { location.reload(); } catch (e) { /* bỏ qua */ } }
    });
  }
  function capNhatNgay() {
    var kk = KT.keKhai;
    if (!kk || !coBanMoi()) { MOD.ui.toast('Chưa có bản mới đã ký để cập nhật.'); return; }
    MOD.ui.confirm({
      title: 'Cập nhật lên v' + kk.version + '?',
      text: 'Mod sẽ tải bản v' + kk.version + ' từ GitHub (taivn-bean/van-kiep-tu-tien-mods), kiểm chữ ký số rồi lưu trong trình duyệt. ' +
        'Tải lại trang để dùng. Nếu bản mới lỗi khi khởi động, mod tự quay về bản đang cài (v' + banCai() + ').',
      ok: 'Tải bản mới'
    }).then(function (ok) {
      if (!ok) return;
      KT.dangTai = true; baoKT();
      taiVaKiemBanMoi(kk).then(function (ver) {
        KT.dangTai = false; KT.loiTai = ''; baoKT();
        MOD.log('Đã tải và kiểm chữ ký bản v' + ver + '.');
        hoiTaiLai('Đã tải bản v' + ver, 'Tải lại trang ngay để dùng bản mới? Nên tải lại lúc không dở việc (không giữa trận / sự kiện) để game kịp lưu.');
      }, function (e) {
        KT.dangTai = false; KT.loiTai = 'Không cập nhật được: ' + loiCua(e); baoKT();
        MOD.log(KT.loiTai);
        MOD.ui.toast(KT.loiTai);
      });
    });
  }
  function quayVeBanCai() {
    xoaLuu('ban_tai');
    xoaLuu('dang_thu');
    baoKT();
    hoiTaiLai('Đã bỏ bản tải về', 'Tải lại trang để chạy lại bản cài (v' + banCai() + ')?');
  }
  // Phiên bản người chơi cài (link / tệp / userscript), khác PHIEN_BAN khi đang chạy bản tải về.
  function banCai() { return window.__vtdlBanCai || PHIEN_BAN; }
  function dangChayBanTai() { return window.__vtdlNapTu === PHIEN_BAN; }

  // Gọi mỗi phút: đến hạn 30 phút và đang bật thì kiểm tra.
  function nhipKiemTra() {
    if (batTuKiem() && !KT.dangKiem && Date.now() - KT.lanCuoi >= CHU_KY_KIEM) kiemTraBanMoi(false);
  }
  function gioPhut(t) {
    if (!t) return '—';
    var d = new Date(t);
    return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
  }

  function veReleaseNotes(doc, w, toiDa) {
    RELEASE_NOTES.slice(0, toiDa || RELEASE_NOTES.length).forEach(function (r, i) {
      var tieu = el(doc, 'h3', null, 'Phiên bản ' + r.ban);
      if (r.ban === PHIEN_BAN) tieu.appendChild(el(doc, 'span', 'vtdl-moi', 'Đang dùng'));
      else if (!i) tieu.appendChild(el(doc, 'span', 'vtdl-moi', 'Mới'));
      w.appendChild(tieu);
      var ul = el(doc, 'ul');
      r.muc.forEach(function (t) { ul.appendChild(el(doc, 'li', null, t)); });
      w.appendChild(ul);
    });
  }

  function mountCapNhat(host) {
    var doc = host.ownerDocument, kit = MOD.ui.kit, els = [];
    function k(kind, props) { var e = kit[kind](props); els.push(e); return e; }
    function don() { els.forEach(function (e) { try { e.destroy(); } catch (x) { /* bỏ qua */ } }); els = []; }
    function chep(link) {
      try {
        navigator.clipboard.writeText(link).then(function () { MOD.ui.toast('Đã chép link.'); }, function () { MOD.ui.toast(link); });
      } catch (e) { MOD.ui.toast(link); }
    }
    function ve() {
      var cuon = khungCuon(host), top = cuon ? cuon.scrollTop : 0;
      don();
      host.replaceChildren();
      var w = el(doc, 'div', 'vtdl vtdl-gt');
      host.appendChild(w);

      // --- Phiên bản ---
      w.appendChild(k('section', { title: 'Phiên bản' }));
      var kh = el(doc, 'div', 'vtdl-khung');
      kh.appendChild(dong(doc, 'Đang dùng', hangTag(doc, tag(doc, 'v' + PHIEN_BAN, 'var(--ngoc-luc)'),
        dangChayBanTai() ? el(doc, 'span', 'hud-phu', 'bản tự cập nhật') : null)));
      if (dangChayBanTai()) kh.appendChild(dong(doc, 'Bản đã cài', 'v' + banCai()));
      kh.appendChild(dong(doc, 'Cách cài', LA_USERSCRIPT ? 'Userscript (Tampermonkey / Violentmonkey)' : 'Trong game (link hoặc tệp)'));
      var moiNode;
      if (KT.dangKiem) moiNode = el(doc, 'span', 'hud-phu', 'Đang kiểm tra…');
      else if (KT.moiNhat) moiNode = hangTag(doc, tag(doc, 'v' + KT.moiNhat, coBanMoi() ? 'var(--cam-do)' : 'var(--ngoc-luc)'),
        el(doc, 'span', coBanMoi() ? 'vtdl-vang' : 'vtdl-ok', coBanMoi() ? 'Có bản mới' : 'Đã mới nhất'));
      else moiNode = el(doc, 'span', 'hud-phu', 'Chưa kiểm tra');
      kh.appendChild(dong(doc, 'Bản mới nhất', moiNode));
      kh.appendChild(dong(doc, 'Kiểm tra lần cuối', gioPhut(KT.lanCuoi)));
      w.appendChild(kh);
      if (KT.loi) w.appendChild(el(doc, 'div', 'vtdl-ly-do', KT.loi));

      var hang = el(doc, 'div', 'vtdl-hang');
      hang.style.justifyContent = 'flex-start';
      hang.appendChild(k('checkbox', {
        label: 'Tự kiểm tra (30 phút)', checked: batTuKiem(),
        onChange: function (v) { luuTuKiem(!!v); }
      }));
      hang.appendChild(k('button', {
        text: KT.dangKiem ? 'Đang kiểm…' : 'Kiểm tra ngay', icon: 'refresh', kind: 'nho', disabled: KT.dangKiem,
        onClick: function () { kiemTraBanMoi(true); }
      }));
      var iKiem = nutI(doc, 'Mod đọc kê khai bản phát hành đã ký trên GitHub (taivn-bean/van-kiep-tu-tien-mods), không gửi dữ liệu nào. ' +
        'Chỉ bản có chữ ký số đúng mới được tải về; bạn luôn được hỏi trước khi cập nhật.');
      hang.appendChild(iKiem.nut);
      w.appendChild(hang);
      w.appendChild(iKiem.hop);

      // --- Tự cập nhật trong game ---
      var tbTai = el(doc, 'div', 'vtdl-cot');
      var verLuu = banTaiDangLuu(), verHong = docLuu('hong');
      if (coBanMoi() && verLuu !== KT.moiNhat) {
        var kc = el(doc, 'div', 'vtdl-khung vtdl-noi-bat');
        kc.appendChild(el(doc, 'b', null, 'Có bản mới v' + KT.moiNhat + (KT.keKhai && KT.keKhai.ngay ? ' (' + KT.keKhai.ngay + ')' : '')));
        kc.appendChild(tieuDeI(doc, '', 'Bấm để tải, kiểm chữ ký và lưu; sau đó tải lại trang. Lỗi khi khởi động thì tự quay về v' + banCai() + '.'));
        var nc = el(doc, 'div', 'vtdl-hang');
        nc.style.justifyContent = 'flex-start';
        nc.appendChild(k('button', {
          text: KT.dangTai ? 'Đang tải và kiểm…' : 'Cập nhật lên v' + KT.moiNhat, icon: 'download', kind: 'chinh', disabled: !!KT.dangTai,
          onClick: capNhatNgay
        }));
        kc.appendChild(nc);
        tbTai.appendChild(kc);
      }
      if (KT.loiTai) tbTai.appendChild(el(doc, 'div', 'vtdl-ly-do', KT.loiTai));
      if (verLuu && verLuu !== PHIEN_BAN && verHong !== verLuu) {
        var kl = el(doc, 'div', 'vtdl-hang');
        kl.style.justifyContent = 'flex-start';
        kl.appendChild(el(doc, 'span', 'vtdl-ok', 'Đã tải bản v' + verLuu + ', tải lại trang để dùng.'));
        kl.appendChild(k('button', { text: 'Tải lại trang', icon: 'refresh', kind: 'nho', onClick: function () { try { location.reload(); } catch (e) { /* bỏ qua */ } } }));
        tbTai.appendChild(kl);
      }
      if (verHong) {
        var kh2 = el(doc, 'div', 'vtdl-hang');
        kh2.style.justifyContent = 'flex-start';
        kh2.appendChild(el(doc, 'span', 'vtdl-thieu', 'Bản tải về v' + verHong + ' lỗi khi khởi động nên đã quay về bản cài.'));
        kh2.appendChild(k('button', { text: 'Cho thử lại', kind: 'nho', onClick: function () { xoaLuu('hong'); baoKT(); } }));
        tbTai.appendChild(kh2);
      }
      if (dangChayBanTai() || verLuu) {
        var kq2 = el(doc, 'div', 'vtdl-hang');
        kq2.style.justifyContent = 'flex-start';
        kq2.appendChild(k('button', { text: 'Quay về bản đã cài (v' + banCai() + ')', icon: 'undo', kind: 'nho', onClick: quayVeBanCai }));
        tbTai.appendChild(kq2);
      }
      if (tbTai.children.length) { w.appendChild(k('section', { title: 'Tự cập nhật' })); w.appendChild(tbTai); }

      // --- Cách cập nhật (thu gọn; tự mở khi có bản mới) ---
      var hd = el(doc, 'div', 'vtdl-khung' + (coBanMoi() ? ' vtdl-noi-bat' : ''));
      if (LA_USERSCRIPT || !coBanMoi()) {
        hd.appendChild(el(doc, 'b', null, 'Cài bằng userscript'));
        var ul1 = el(doc, 'ul');
        ['Tiện ích tự tải bản mới theo lịch của nó; muốn ngay thì bấm nút dưới (hoặc "Kiểm tra cập nhật" trong tiện ích).',
          'Trang cài hiện ra → bấm Cài đặt / Cập nhật → tải lại trang game.'].forEach(function (t) { ul1.appendChild(el(doc, 'li', null, t)); });
        hd.appendChild(ul1);
        var nu = el(doc, 'div', 'vtdl-hang');
        nu.style.justifyContent = 'flex-start';
        nu.appendChild(k('button', {
          text: 'Mở trang cài userscript', icon: 'download', kind: coBanMoi() && LA_USERSCRIPT ? 'chinh' : 'nho',
          onClick: function () { try { window.open(LINK_USERJS, '_blank', 'noopener'); } catch (e) { chep(LINK_USERJS); } }
        }));
        hd.appendChild(nu);
      }
      if (!LA_USERSCRIPT || !coBanMoi()) {
        hd.appendChild(el(doc, 'b', null, 'Cài trong game (link)'));
        var ul2 = el(doc, 'ol');
        ['Đóng lò, bấm nút Mod (mảnh ghép) → Quản lý mod.', 'Ở Vạn Tượng Dung Lô, bấm "Kiểm bản mới" → bấm nút tải bản mới.', 'Tải lại trang game.']
          .forEach(function (t) { ul2.appendChild(el(doc, 'li', null, t)); });
        hd.appendChild(ul2);
        hd.appendChild(el(doc, 'p', 'hud-phu', 'Nếu đã cài bằng tệp (không có nút "Kiểm bản mới"): gỡ mod rồi cài lại bằng link ZIP ở dưới.'));
      }
      w.appendChild(k('collapse', {
        title: 'Cách cập nhật khác', open: UI.moCachCap == null ? coBanMoi() : UI.moCachCap,
        onToggle: function (mo) { UI.moCachCap = !!mo; },
        mount: function (h) { h.appendChild(hd); }
      }));

      // --- Link cài ---
      w.appendChild(k('section', { title: 'Link cài' }));
      var lk = el(doc, 'div', 'vtdl-khung');
      [['Userscript (tự cập nhật)', LINK_USERJS], ['ZIP (cài trong game)', LINK_ZIP]].forEach(function (x) {
        var r = el(doc, 'div', 'vtdl-link');
        r.appendChild(el(doc, 'b', null, x[0]));
        r.appendChild(el(doc, 'code', null, x[1]));
        r.appendChild(k('button', { text: 'Chép', icon: 'copy', kind: 'nho', onClick: function () { chep(x[1]); } }));
        lk.appendChild(r);
      });
      w.appendChild(lk);
      w.appendChild(tieuDeI(doc, '⚠ Chỉ dùng một cách cài', 'Cài cả userscript lẫn ZIP thì game báo trùng mod.'));

      // --- Lịch sử (thu gọn) ---
      w.appendChild(k('collapse', {
        title: 'Lịch sử phiên bản', open: !!UI.moLichSu,
        onToggle: function (mo) { UI.moLichSu = !!mo; },
        mount: function (h) { var g = el(h.ownerDocument, 'div', 'vtdl-gt'); veReleaseNotes(h.ownerDocument, g, 6); h.appendChild(g); }
      }));

      if (cuon) cuon.scrollTop = top;
    }
    ve();
    KT.nghe.push(ve);
    var huy = theoDoi(ve);
    return function () {
      KT.nghe = KT.nghe.filter(function (f) { return f !== ve; });
      try { if (typeof huy === 'function') huy(); } catch (e) { /* bỏ qua */ }
      don();
    };
  }

  /* ======================== Giới thiệu & Release note ======================== */

  var PHIEN_BAN = '2.3.1';
  var RELEASE_NOTES = [
    { ban: '2.3.1', muc: [
      'Bỏ ràng buộc cảnh giới: luyện được mọi phẩm (kể cả Thần, Nghịch Thiên) ở bất kỳ cảnh giới nào.'
    ] },
    { ban: '2.3.0', muc: [
      'Mua nhanh: ở cửa hàng, giữ Shift + chuột phải vào món đang bán để mua hết số mua được (theo tồn kho, tiền, giới hạn của tiệm), không hỏi lại.'
    ] },
    { ban: '2.2.0', muc: [
      'Dung hợp không còn ra trùng: mỗi nhóm thành phẩm (loại, phẩm, định hướng) rút lần lượt hết mọi món rồi mới lặp lại, ở cả Đơn, Hàng loạt, Liên hoàn (Song phẩm cũng vậy).',
      'Nút Phái, Ngự linh và 4 nhóm Công dụng (Tấn công, Khống chế, Tạo khiên, Hồi máu) dùng đúng dấu lối của game; Hệ và phái theo hệ dùng ô màu hệ như bảng linh căn.'
    ] },
    { ban: '2.1.0', muc: [
      'Định hướng mới "Công dụng" cho công pháp / pháp khí: Tấn công, Khống chế, Tạo khiên, Hồi máu, Đánh lan, Độc / đốt / chảy máu, Nạp ma niệm, Đốt ma niệm, Bị động, Tăng tu luyện. Cộng dồn với Hệ / Ngự / Phái / Bộ, miễn phí, có ở Đơn, Hàng loạt, Liên hoàn.',
      'Nút Hệ, Loại vật, Ngự linh, Công dụng đổi thành icon màu cho gọn (hệ là chữ Hán trên màu hệ của game). Rê chuột hoặc nhấn giữ để xem tên và số món.'
    ] },
    { ban: '2.0.2', muc: [
      'Các hàng nút chọn (loại, phẩm, hệ, phái, bộ...) xếp thành lưới tự xuống hàng, không phải cuộn ngang nữa.'
    ] },
    { ban: '2.0.1', muc: [
      'Đồ hạng Thượng dùng như mọi hạng khác: Tự xếp, Hàng loạt, Liên hoàn đều lấy, không còn hỏi xác nhận (chỉ còn hỏi với Nghịch Thiên).'
    ] },
    { ban: '2.0.0', muc: [
      'Lò luôn thành, không tốn linh thạch, không giới hạn lượt. Bỏ nổ lò, bảo đảm, mua lượt.',
      'Ghép được mọi vật, kể cả Nghịch Thiên và Bất diệt. 2 món Thần ra 1 món Nghịch Thiên; 2 món Nghịch Thiên ra 1 món Nghịch Thiên khác cùng loại.',
      'Thiên tượng cố định 10%, tung riêng mỗi lò: Song phẩm (thêm 1 món) và Thượng hạng (món có chia hạng ra hạng Thượng). Bỏ Hoàn lượt, Hoàn phí.',
      'Bỏ cấp lò và thẻ Lò. Nhật ký kiếp mở bằng nút ☰ ở đầu lò. Hàng loạt / Liên hoàn tối đa ' + TRAN_LO_MOI_LAN + ' lò mỗi lần bấm.',
      'Định hướng mới, cộng dồn với Hệ / Ngự linh, miễn phí, có ở Đơn, Hàng loạt, Liên hoàn: Phái (theo các phái của game, thêm Chú sư, Đao, Ám khí, Trọng binh) và Bộ đồ (ưu tiên ra món của bộ chưa có trong túi, hiện tiến độ bộ). Liên hoàn chỉ định hướng lò cuối ra phẩm đích.',
      'Tinh luyện: không tốn gì, 10% ra hạng Thượng.',
      'Bỏ điểm và Đổi điểm. Thẻ Sổ chỉ còn bộ sưu tập, có thêm bộ Nghịch Thiên.',
      'Ngự linh: mọi thao tác chỉ hiến tế 1 con cùng loại (huyết mạch bất kỳ), luôn thành, không tốn gì. Cắn nuốt không cần thức ăn, con chính không tụt tiểu cảnh giới.',
      'Thẻ mới Nâng dòng: 1 dòng +1 bậc (tới Tiên). Dòng đã tối đa, bậc cố định hoặc dòng xấu thì đổi thành 1 dòng tốt ngẫu nhiên khác.',
      'Chỉ hỏi xác nhận khi dùng đồ hạng Thượng / Nghịch Thiên hoặc hiến tế ngự linh. Bỏ mục Hỏi xác nhận.'
    ] },
    { ban: '1.18.0', muc: [
      'Lò vật phẩm nhận mọi vật làm nguyên liệu, trừ Nghịch Thiên và Bất diệt (mở thêm Lệnh bài, Bộ phận khôi lỗi...).',
      'Thành phẩm mở rộng: lò có thể ra cả trấn phái chi bảo, đặc sản, đan đột phá, món chỉ khai bảo, lệnh bài.',
      'Đổi điểm Sổ: đổi được mọi món trừ Nghịch Thiên, Bất diệt. Món mua / luyện được nửa giá; món chỉ khai bảo, trấn phái chi bảo giữ giá cũ. Bấm món để xem chi tiết rồi đổi.',
      'Theo hạng đồ của game 0.3.5: túi trong lò hiện ▲ hạng Thượng / ▼ hạng Hạ; Tự xếp, Hàng loạt, Liên hoàn không lấy đồ hạng Thượng.',
      'Thiên tượng mới "Thượng phẩm": lò thành có 3% (mỗi cấp lò +1%, tối đa 9%) ra đan, phù, trận bàn, pháp khí hạng Thượng. Đan đột phá hạng Thượng có thêm cơ hội lên một bậc phẩm chất.',
      'Thẻ Vật › Tinh luyện: ghép 2 món hạng Hạ cùng tên thành 1 món hạng Trung, luôn thành, 10–16% ra hạng Thượng.',
      'Chặn đồ giả của game bỏ vào lò.',
      'Ngự linh có thẻ Liên hoàn mới: chọn con chính, huyết mạch đích và các con cho phép hiến tế, lò tự dung nối tiếp tới đích.',
      'Bộ lọc và lựa chọn dạng danh sách đổi thành hàng nút bấm (túi đồ, định hướng, Hàng loạt, Liên hoàn, Ngự linh, Sổ, Đổi điểm); Đổi điểm có thêm ô tìm tên.',
      'Phí lò: chữ giải thích khớp phí mới (theo phẩm nguyên liệu, định hướng không tốn thêm); lò cần 2 nguyên liệu; mỗi năm hồi 30 lượt, tối đa 1000.'
    ] },
    { ban: '1.17.0', muc: [
      'Dung hợp ngự linh dễ hơn, theo luật nuôi thú mới của game (bản 0.3.3): tỉ lệ Phàm→Linh 100%, Linh→Dị 100%, Dị→Chân 95%, Chân→Thần 80%, Thần→Thánh 50% (cộng thưởng lò).',
      'Thành: con chính không còn trọng thương, không tụt giai. Bại: như tiến hóa hỏng của game, con sống mất 30% tu vi một tiểu cảnh giới, khôi lỗi / thi / hồn bị hư hại; 50% giữ lại con hiến tế.',
      'Con hiến tế không cần cùng giống nữa, chỉ cần cùng loại và cùng huyết mạch.',
      'Lò vật phẩm: phí theo giá giảm từ 30% xuống 15% tổng giá 3 món (sàn theo phẩm giữ nguyên).',
      'Lượt dung hợp: mỗi năm hồi 2 lượt, lưu tối đa 50 (trước 1 lượt, tối đa 10).'
    ] },
    { ban: '1.16.0', muc: [
      'Phí lò vật phẩm theo giá nguyên liệu: 30% tổng giá 3 món bỏ vào (không thấp hơn phí cũ của phẩm đó). Định hướng vẫn ×2 / ×3.',
      'Bảo đảm mới: bại 2 lần liền ở cùng phẩm thì lần sau chắc thành (lò hiện đếm 0/2, 1/2). Ngự linh giữ như cũ.',
      'Nổ lò với nguyên liệu Thiên phẩm trở lên: mất cả 3 món. Dưới Thiên vẫn 50% giữ được.',
      'Thẻ 📜 Sổ mới: món lần đầu ra từ lò được ghi sổ và cộng điểm (Hoàng 1 → Thần 30), đủ bộ thưởng thêm 50%. Sổ và điểm giữ qua mọi kiếp.',
      'Đổi điểm lấy món chỉ khai bảo (20 → 1.200 điểm theo phẩm). Hộp kết quả lò hiện "📜 Mới +điểm".',
      'Lò không còn giữ cấp qua kiếp: mỗi kiếp bắt đầu lại lò Phàm, số lần khai 0. Sổ thành tựu và điểm vẫn giữ. Kiếp đang chơi khi cập nhật vẫn giữ lò hiện có tới hết kiếp.'
    ] },
    { ban: '1.15.0', muc: [
      'Dung công pháp / pháp khí: thêm ô Ngự linh để thành phẩm chỉ ra món ngự linh loại Thú, Khôi lỗi, Hồn, Thi hoặc Trùng. Phí ×2; chọn cả Hệ và Ngự linh thì ×3.',
      'Công pháp / pháp khí ngự linh (91 món, phẩm Hoàng → Thần) nay ra được từ lò, kể cả khi dung ngẫu nhiên. Đồ trấn phái, dị bảo, nghịch thiên vẫn không ra.'
    ] },
    { ban: '1.14.0', muc: [
      'Giao diện lò gọn hơn: 4 thẻ (Vật · Ngự linh · Lò · Cập nhật), chọn Đơn / Loạt / Liên hoàn và Dung / Nuốt / Tẩy ngay trong thẻ.',
      'Ít chữ hơn: tỉ lệ tô màu theo mức, giải thích nằm sau nút ⓘ (bấm để xem, dùng được trên điện thoại).',
      'Hộp xác nhận dạng thẻ: thấy ngay trước → sau, tỉ lệ, phí và ⚠ thứ sẽ mất.',
      'Ngự linh: tỉ lệ, phí và nút Dung hợp luôn nằm ở đáy khi cuộn.',
      'Thẻ Lò có mục Hỏi xác nhận: Luôn hỏi · Khi mất đồ (mặc định, bỏ hỏi Khai lò đơn và Mua lượt) · Ít hỏi (bỏ thêm Hàng loạt, Liên hoàn). Thao tác làm mất ngự linh và Thăng cấp lò luôn hỏi.',
      'Hộp xác nhận và hộp kết quả cao vừa nội dung; nút ⓘ tròn, chữ i nằm giữa.',
      'Sửa: tắt ô Tự kiểm tra (thẻ Cập nhật) khi đang trong kiếp không được lưu.',
      'Thăng cấp lò khó hơn: số lần khai cần 40 · 100 · 200 · 400 · 700 · 1200 (trước 10 · 25 · 50 · 100 · 180 · 300), và cần nhiều nghề hơn: Hoàng 1 Sư, Huyền 2 Sư, Địa 2 Đại sư, Thiên 3 Tông, Tiên 2 Thánh + 1 Tông, Thần cả 4 nghề Thánh. Lò đã lên cấp giữ nguyên.',
      'Sửa: Hàng loạt và Bảng tỉ lệ nay cộng thưởng cấp lò như lúc khai lò thật; hộp xác nhận Hàng loạt ghi đúng lò nổ 50% chỉ mất phí, 50% mất cả nguyên liệu.'
    ] },
    { ban: '1.13.3', muc: [
      'Dung hợp ngự linh: tỉ lệ thành tính theo huyết mạch (phẩm chất) của con chính thay vì giai tu vi. Phàm huyết 90%, Linh 80%, Dị 70%, Chân 60%, Thần huyết lên Thánh huyết 50%, cộng thêm thưởng của lò.',
      'Hộp xác nhận dung hợp ngự linh hiện đúng tỉ lệ đã cộng thưởng lò.'
    ] },
    { ban: '1.13.2', muc: [
      'Điện thoại: nút Dung Lô chuyển vào bảng "Thêm" của thanh công cụ. Trước đó nút làm thanh tràn 2 hàng, đè lên đáy hộp thoại của game. Máy tính vẫn hiện trên thanh như cũ.'
    ] },
    { ban: '1.13.1', muc: [
      'Gói cài (.zip) và userscript được thu gọn, nhẹ hơn khoảng 40%. Tính năng không đổi.'
    ] },
    { ban: '1.13.0', muc: [
      'Nút + ngay cạnh thanh Lượt dung hợp để mua thêm lượt (bỏ mục Mua thêm lượt ở thẻ Lò).',
      'Thẻ Lò: khung thăng cấp hiện luôn hiệu lực của cấp sau (tỉ lệ thành, thiên tượng).',
      'Cấp lò giữ nguyên qua mọi kiếp, không còn tụt bậc.',
      'Trấn phái chi bảo bỏ vào lò được (thành phẩm là vật thường).',
      'Bỏ nút Release note ở đầu lò (xem ở thẻ Cập nhật).',
      'Sửa lỗi số lần khai lò và cấp lò không giữ được sau khi tải lại trang (game chỉ lưu dữ liệu xuyên kiếp lúc hết kiếp; nay lò chép thêm vào dữ liệu kiếp).'
    ] },
    { ban: '1.12.0', muc: [
      'Nút "Dung Lô" trên thanh công cụ của game: mở lò không cần qua menu Mod.',
      'Định hướng hệ: chọn hệ cho thành phẩm vật phẩm (Kim, Mộc, Thủy, Hỏa…), phí ×2.',
      'Thiên tượng khi lò thành: Song phẩm (ra thêm 1 vật), Hoàn lượt, Hoàn phí. Cấp lò càng cao càng hay gặp (tối đa 5%).',
      'Luyện liên hoàn (thẻ Hàng loạt): chọn phẩm đầu và phẩm đích, lò tự khai nối tiếp tới khi ra vật phẩm đích.',
      'Thẻ Tẩy dòng: hiến tế 1 con cùng loại để xóa một dòng xấu của ngự linh.',
      'Thẻ Lò: lò 7 cấp từ Phàm tới Thần phẩm, đổi màu theo cấp. Thăng cấp cần đủ số lần khai lò, linh thạch, 10 nguyên liệu đúng phẩm và 1 trong 4 nghề (đan, khí, phù, trận) đạt bậc. Mỗi cấp +1% tỉ lệ (tối đa +5%). Sang kiếp mới lò tụt 1 bậc.',
      'Mua thêm lượt: 200 / 400 / 800 linh thạch, tối đa 3 lượt mỗi năm.',
      'Nhật ký lò: 50 lần khai gần nhất và tỉ lệ thực tế theo từng phẩm.'
    ] },
    { ban: '1.11.0', muc: [
      'Tự cập nhật ngay trong game: thẻ Cập nhật có nút "Cập nhật lên vX". Mod tải bản mới từ GitHub, kiểm chữ ký số (chỉ nhận bản do tác giả ký), hỏi bạn rồi lưu trong trình duyệt; tải lại trang là dùng bản mới.',
      'An toàn: bản tải về lỗi khi khởi động thì tự quay về bản đã cài; có nút "Quay về bản đã cài". Cài bản mới hơn qua link / userscript thì bản tải về tự bỏ.',
      'Ô tự kiểm tra mỗi 30 phút giờ đọc kê khai bản phát hành đã ký.'
    ] },
    { ban: '1.10.0', muc: [
      'Thêm thẻ Cập nhật: phiên bản đang dùng, bản mới nhất trên GitHub, cách cập nhật theo cách cài, link cài (nút chép) và lịch sử phiên bản.',
      'Ô "Tự kiểm tra bản mới mỗi 30 phút" (mặc định tắt). Khi bật, mod chỉ đọc số phiên bản từ GitHub; có bản mới thì báo, ô dock ghi "bản mới" và thẻ Cập nhật có dấu •.',
      'Mod không tự cài được bản mới: dùng tiện ích userscript hoặc nút "Kiểm bản mới" của game như hướng dẫn trong thẻ.'
    ] },
    { ban: '1.9.2', muc: [
      'Có thêm bản userscript (Tampermonkey / Violentmonkey) tự cập nhật: dist/van_tuong_dung_lo.user.js trên GitHub taivn-bean/van-kiep-tu-tien-mods.',
      'Màn Mods hiện tác giả, mô tả và link trang mod khi cài dạng userscript.'
    ] },
    { ban: '1.9.1', muc: [
      'Ngự linh / Cắn nuốt: danh sách chọn con chính và hiến tế nằm ngay dưới hàng ô lò; Thiên cơ, chọn thứ để nuốt, thức ăn và nút khai lò chuyển xuống dưới cùng.'
    ] },
    { ban: '1.9.0', muc: [
      'Cắn nuốt: liệt kê mọi món thức ăn ngự linh hợp con chính thành lưới ô (như túi đồ) để tự chọn món dùng. Chưa chọn thì lò tự lấy món rẻ nhất.'
    ] },
    { ban: '1.8.0', muc: [
      'Dung hợp ngự linh có bảo đảm theo bậc huyết mạch: bại ở bậc nào thì lần sau ở bậc đó chắc chắn thành (con nào cũng được).',
      'Cắn nuốt: ô "Chọn thứ để nuốt" đổi sang dạng lưới thẻ, thẻ đang chọn có dấu ✓.',
      'Bấm chọn không còn làm khung lò nhảy cuộn, danh sách giữ nguyên thứ tự (không tự sắp xếp lại khi chọn).'
    ] },
    { ban: '1.7.0', muc: [
      'Lò vật phẩm thất bại: 50% cơ hội chỉ mất linh thạch, nguyên liệu còn nguyên (cả thẻ Hàng loạt).',
      'Cắn nuốt chỉ tốn 1 món thức ăn ngự linh.',
      'Cắn nuốt hiện chi tiết chiêu, đặc tính, dòng: loại chiêu, hệ, phạm vi, uy lực, hồi chiêu, hiệu ứng; giá trị dòng theo bậc (vd Cường công Địa: sát thương +12%). Có ở danh sách con hiến tế, ô chọn thứ nuốt, bộ của con chính (gạch thứ sẽ bị bỏ) và hộp kết quả.'
    ] },
    { ban: '1.6.0', muc: [
      'Làm lại giao diện thẻ Ngự linh và Cắn nuốt theo kiểu lò + từng bước: hàng ô lò (Con chính + Hiến tế ⇒ Kết quả) và thanh bước 1-2-3; danh sách chỉ hiện con chọn được cho bước hiện tại, có lọc loại, tìm tên và nút hiện tất cả.',
      'Phẩm chất ngự linh hiện bằng badge màu 1 chữ (Phàm, Linh, Dị, Chân, Thần, Thánh / Hạ, Trung, Thượng, Cực, Hoàn mỹ, Thông thần). Tu vi, bậc chiêu, bậc dòng cũng là badge màu, kể cả trong Thiên cơ.',
      'Bỏ thời gian canh lò: khai lò không còn làm thời gian trôi, và không còn phải rảnh tay (chỉ chặn khi đang giao chiến).'
    ] },
    { ban: '1.5.0', muc: [
      'Thêm nút "?" giới thiệu tính năng và nút Release note ở đầu lò.',
      'Vật luyện ra là vật gốc của game: bán, giao dịch được như thường và cộng dồn vào ô sẵn có, không chiếm thêm ô túi.',
      'Vật "(Dung Lô)" của bản cũ được tự trả lại giá gốc, bán được.',
      'Sửa lỗi: sự kiện canh lò bị game loại vì sai dạng id, nên thời gian không trôi ở bản 1.4.0.'
    ] },
    { ban: '1.4.0', muc: [
      'Thêm thẻ Cắn nuốt: con chính nuốt 2 con hiến tế cùng loại (huyết mạch tối thiểu thấp hơn 1 bậc) để thêm, thay thế hoặc nâng bậc 1 chiêu, đặc tính hay dòng. Tốn 3 thức ăn ngự linh hợp con và linh thạch; luôn thành; con chính giảm 1 tiểu cảnh giới.',
      'Khai lò tốn thời gian canh lò: Phàm 1 tháng, mỗi bậc gấp đôi; hàng loạt cộng dồn. Chỉ khai lò khi đang rảnh tay.'
    ] },
    { ban: '1.3.0', muc: [
      'Màu huyết mạch ngự linh theo đúng bậc như game.',
      'Con đang bị thương (suy yếu) không làm con chính được, cần tu bổ trước.',
      'Dung hợp ngự linh: tỉ lệ 100%, mỗi giai của con chính giảm 7%. Bại thì con chính không mất, giữ huyết mạch. Thành hay bại con chính đều suy yếu và tụt 1 giai.',
      'Lượt lưu tối đa tăng lên 10.'
    ] },
    { ban: '1.2.0', muc: [
      'Mỗi lò chỉ cần 3 vật. Giảm mạnh phí linh thạch. Tỉ lệ: Phàm 100%, mỗi phẩm giảm 10%.',
      'Bảo đảm theo từng phẩm: thất bại ở phẩm nào thì lần sau ở phẩm đó chắc chắn thành.',
      'Thêm thẻ Hàng loạt (khai nhiều lò liền) và thẻ Ngự linh (dung hợp tăng huyết mạch).',
      'Sửa lỗi không cuộn được trên điện thoại.'
    ] },
    { ban: '1.1.0', muc: [
      'Lò mở bằng modal từ ô "Vạn Tượng Dung Lô" trong menu Mod (ghim được).',
      'Dung hợp mọi loại vật phẩm (trừ Lệnh bài); chọn nguyên liệu giống mở Túi đồ. Vật đã khóa không bỏ vào lò được.'
    ] },
    { ban: '1.0.0', muc: [
      'Ra mắt: dung hợp công pháp, pháp khí, đan dược cùng loại cùng phẩm thành vật phẩm kế tiếp. Mỗi năm hồi 1 lượt.'
    ] }
  ];

  // Thân modal của game không tự cuộn: cho khung của mod tự cuộn.
  function choCuon(host) {
    host.style.flex = '1 1 auto';
    host.style.minHeight = '0';
    host.style.overflowY = 'auto';
    host.style.overflowX = 'hidden';
    host.style.webkitOverflowScrolling = 'touch';
    host.style.overscrollBehavior = 'contain';
  }

  function moGioiThieu() {
    MOD.ui.kit.modal({
      title: 'Giới thiệu Vạn Tượng Dung Lô',
      size: 'md', closeOnBackdrop: true,
      buttons: [{ text: 'Đã hiểu', kind: 'chinh' }],
      mount: function (h) {
        choCuon(h);
        var doc = h.ownerDocument, w = el(doc, 'div', 'vtdl vtdl-gt');
        function muc(tieuDe, dong) {
          w.appendChild(el(doc, 'h3', null, tieuDe));
          var ul = el(doc, 'ul');
          dong.forEach(function (t) { ul.appendChild(el(doc, 'li', null, t)); });
          w.appendChild(ul);
        }
        w.appendChild(el(doc, 'p', null, 'Vạn vật đồng nguyên, nhập lò hóa một. Lò luyện vật phẩm và ngự linh cấp thấp thành cấp cao hơn.'));
        muc('Chung', [
          'Mọi thao tác luôn thành, không tốn linh thạch, không giới hạn lượt. Chỉ không khai lò được khi đang giao chiến.',
          'Chỉ hỏi xác nhận khi bỏ vào lò đồ hạng Thượng / Nghịch Thiên hoặc hiến tế ngự linh.',
          'Nút ☰ ở đầu lò: nhật ký kiếp này (' + NHAT_KY_TOI_DA + ' lần gần nhất). Thẻ Cập nhật: phiên bản, tự kiểm tra bản mới mỗi 30 phút.',
          'Kết quả gắn với thiên cơ của kiếp: nạp lại save không đổi được.',
          'Mua nhanh: ở cửa hàng, giữ Shift + chuột phải vào món đang bán để mua hết số mua được, không hỏi lại.'
        ]);
        muc('Vật phẩm', [
          SO_NGUYEN_LIEU + ' vật cùng loại, cùng phẩm (mọi vật, kể cả Nghịch Thiên, Bất diệt) → 1 vật ngẫu nhiên cùng loại, phẩm kế tiếp.',
          '2 món Thần → 1 món Nghịch Thiên. 2 món Nghịch Thiên → 1 món Nghịch Thiên KHÁC cùng loại (không trùng món đã bỏ vào).',
          'Chọn như Túi đồ: vật đầu tiên quyết định loại và phẩm. Vật đã khóa, đang lắp, đang trang bị không bỏ vào lò được. Không cần cảnh giới.',
          'Định hướng (miễn phí, cộng dồn): Hệ (ô màu hệ như game), Ngự linh và Công dụng (công pháp / pháp khí: tấn công, khống chế, khiên, hồi máu, đánh lan, độc / đốt, nạp / đốt ma niệm, bị động, tu luyện), Phái (◆ = tà đạo) và Bộ đồ. Nút icon / dấu lối của game: rê / nhấn giữ để xem tên và số món. Chỉ hiện lựa chọn còn món ra được, kèm số món.',
          'Bộ đồ: lò chỉ ra món của bộ, ưu tiên món bộ chưa có trong túi (◆ x/y = đang có / tổng; Kích = số món kích hiệu ứng bộ).',
          'Hàng loạt áp định hướng cho mọi lò; Liên hoàn chỉ áp cho lò cuối ra phẩm đích (lò trung gian không lọc).',
          GIAI_THIEN_TUONG,
          'Không lặp: mỗi nhóm thành phẩm (loại, phẩm, định hướng) rút lần lượt hết mọi món rồi mới lặp lại (nhớ ' + VONG_TOI_DA + ' nhóm dùng gần nhất trong kiếp).',
          'Hàng loạt: khai nhiều lò cùng nhóm, lò tự lấy vật rẻ nhất. Liên hoàn: chọn phẩm đầu và phẩm đích, lò tự khai nối tiếp. Tối đa ' + TRAN_LO_MOI_LAN + ' lò mỗi lần bấm.',
          'Đồ hạng Thượng (▲) dùng như mọi hạng khác: Tự xếp, Hàng loạt, Liên hoàn đều lấy, không hỏi xác nhận.',
          'Tinh luyện: ' + SO_TINH_LUYEN + ' món hạng Hạ cùng tên → 1 món hạng Trung, ' + Math.round(TI_LE_TINH_THUONG * 100) + '% ra hạng Thượng.'
        ]);
        muc('Sổ', [GIAI_SO]);
        muc('Ngự linh', [
          'Mọi thao tác hiến tế đúng 1 con cùng loại (huyết mạch bất kỳ), luôn thành, không tốn gì. Con chính đang bị thương phải tu bổ trước.',
          'Dung: con chính lên 1 bậc huyết mạch. Liên hoàn: ' + GIAI_NGU_LIEN,
          'Cắn nuốt: lấy 1 chiêu, đặc tính hoặc dòng của con hiến tế (thêm vào ô trống, thay thế khi hết ô, hoặc nâng bậc nếu đã có). Không cần thức ăn, không tụt cảnh giới.',
          'Nâng dòng: 1 dòng +1 bậc (tối đa Tiên). Dòng đã tối đa, có bậc cố định hoặc dòng xấu thì đổi thành 1 dòng tốt ngẫu nhiên khác, bậc ngẫu nhiên.',
          'Tẩy dòng: xóa 1 dòng xấu của con chính.'
        ]);
        h.appendChild(w);
      }
    });
  }

  /* ======================== Modal chính ======================== */

  // Thẻ con: kit.tabs lồng trong 1 thẻ chính (Vật: Đơn / Loạt / Liên hoàn; Ngự linh: Dung / Nuốt / Tẩy).
  function mountTheCon(host, khoa, ds) {
    var t = MOD.ui.kit.tabs({
      value: UI[khoa],
      tabs: ds,
      onChange: function (v) { UI[khoa] = v; }
    });
    t.classList.add('vtdl-tab-con');
    host.appendChild(t);
    return function () { try { t.destroy(); } catch (e) { /* bỏ qua */ } };
  }
  function mountVatTab(host) {
    return mountTheCon(host, 'tabVat', [
      { id: 'don', title: 'Đơn', mount: mountVat },
      { id: 'loat', title: 'Hàng loạt', mount: mountLoat },
      { id: 'lien', title: 'Liên hoàn', mount: mountLien },
      { id: 'tinh', title: 'Tinh luyện', mount: mountTinh }
    ]);
  }
  function mountNguTab(host) {
    return mountTheCon(host, 'tabNgu', [
      { id: 'ngu', title: 'Dung', mount: mountNgu },
      { id: 'lien', title: 'Liên hoàn', mount: mountNguLien },
      { id: 'nuot', title: 'Cắn nuốt', mount: mountNuot },
      { id: 'nang', title: 'Nâng dòng', mount: mountNang },
      { id: 'tay', title: 'Tẩy dòng', mount: mountTay }
    ]);
  }

  function mountLo(host) {
    var doc = host.ownerDocument;
    // Thân modal của game không tự cuộn: cho khung của mod tự cuộn (sửa lỗi không cuộn được trên điện thoại).
    choCuon(host);

    host.appendChild(el(doc, 'style', null, CSS));
    var goc = el(doc, 'div', 'vtdl');
    host.appendChild(goc);

    // Đầu lò 1 hàng:  鼎 128 lần  ◈ 12,4 vạn  ✓ 100% ◈ 0 ✦ 10%   [☰] [?]
    var dau = el(doc, 'div', 'vtdl-dau');
    var oTrangThai = el(doc, 'div', 'vtdl-dau-cot');
    dau.appendChild(oTrangThai);
    var nutDau = el(doc, 'div', 'vtdl-nut-dau');
    var kitDau = [
      MOD.ui.kit.button({ text: '☰', kind: 'nho', tip: 'Nhật ký kiếp này', onClick: moNhatKy }),
      MOD.ui.kit.button({ text: '?', kind: 'nho', tip: 'Cách chơi', onClick: moGioiThieu })
    ];
    kitDau.forEach(function (b) { b.classList.add('vtdl-hoi'); nutDau.appendChild(b); });
    dau.appendChild(nutDau);
    goc.appendChild(dau);
    var huyTT = khungTuVe(oTrangThai, function (c) {
      var h1 = el(c.doc, 'div', 'vtdl-dau-hang');
      h1.appendChild(el(c.doc, 'span', 'vtdl-dinh', '鼎'));
      var st = trangThai();
      if (!st) { h1.appendChild(el(c.doc, 'span', 'hud-phu', 'Chưa vào kiếp')); oTrangThai.appendChild(h1); return; }
      var lan = el(c.doc, 'b', null, soDep(soLanKhai(docData(st.run))) + ' lần');
      lan.title = 'Số lần khai lò kiếp này';
      h1.appendChild(lan);
      var lt2 = el(c.doc, 'span');
      lt2.appendChild(c.k('price', { amount: Number(st.run.nhanVat.linhThach) || 0 }));
      h1.appendChild(lt2);
      oTrangThai.appendChild(h1);
      oTrangThai.appendChild(chipLuatLo(c.doc));
    });

    // Gộp thẻ cũ về các thẻ chính (2.0.0: bỏ thẻ Lò).
    var CU = { loat: ['vat', 'tabVat', 'loat'], nuot: ['ngu', 'tabNgu', 'nuot'], tay: ['ngu', 'tabNgu', 'tay'], lo: ['vat', 'tabVat', UI.tabVat] };
    if (CU[UI.tab]) { UI[CU[UI.tab][1]] = CU[UI.tab][2]; UI.tab = CU[UI.tab][0]; }
    var tabs = MOD.ui.kit.tabs({
      value: UI.tab,
      tabs: [
        { id: 'vat', title: '丹 Vật', mount: mountVatTab },
        { id: 'ngu', title: '獸 Ngự linh', mount: mountNguTab },
        { id: 'so', title: '📜 Sổ', mount: mountSoTab },
        { id: 'capnhat', title: coBanMoi() ? '⟳ Cập nhật •' : '⟳ Cập nhật', mount: mountCapNhat }
      ],
      onChange: function (v) { UI.tab = v; }
    });
    goc.appendChild(tabs);

    return function () {
      try { huyTT(); } catch (e) { /* bỏ qua */ }
      kitDau.forEach(function (b) { try { b.destroy(); } catch (e) { /* bỏ qua */ } });
      try { tabs.destroy(); } catch (e) { /* bỏ qua */ }
    };
  }

  function moLo() {
    if (loDangMo) return;
    try {
      loDangMo = MOD.ui.kit.modal({ title: 'Vạn Tượng Dung Lô', size: 'lg', mount: mountLo });
      ganNutHud();
      loDangMo.closed.then(function () { loDangMo = null; ganNutHud(); }, function () { loDangMo = null; ganNutHud(); });
    } catch (e) {
      loDangMo = null;
      MOD.log('Không mở được lò: ' + loiCua(e));
      MOD.ui.toast('Không mở được lò, xem Nhật ký mod.');
    }
  }

  /* ---- Nút "Dung Lô" trên thanh công cụ của game (NGOẠI LỆ đã được người dùng đồng ý) ---- */
  // Chỉ chèn đúng 1 nút cùng kiểu nút của game vào div.hud-cong-cu chính; game vẽ lại thanh thì tự chèn lại.
  var NUT_HUD_ID = 'vtdl-nut-hud';
  function thanhCongCuChinh(doc) {
    var ds = doc.querySelectorAll('.hud-cong-cu'), tot = null, nhieu = -1;
    for (var i = 0; i < ds.length; i++) {
      var so = ds[i].querySelectorAll(':scope > button').length;
      if (ds[i].querySelector(':scope > button.chi-dt')) so += 100; // thanh chính có nút "Thêm"
      if (so > nhieu) { nhieu = so; tot = ds[i]; }
    }
    return tot;
  }
  // Nút nằm trong khung "Thêm" (div.cong-cu-them) của thanh: máy tính khung này là display:contents (nút hiện thẳng trên thanh),
  // điện thoại (≤ 700 px) nó là bảng mở bằng nút "Thêm". Không chèn thẳng vào thanh: trên điện thoại thanh là lưới 6 cột cố định,
  // thêm nút thứ 7 làm thanh tràn 2 hàng, đè lên đáy các hộp thoại của game.
  function ganNutHud() {
    try {
      var doc = document, thanh = thanhCongCuChinh(doc);
      if (!thanh) return;
      var cho = thanh.querySelector(':scope > .cong-cu-them');
      if (!cho) { var cu = doc.getElementById(NUT_HUD_ID); if (cu) cu.remove(); return; }   // game đổi cấu trúc: thôi không chèn, mở lò qua menu Mod
      var nut = doc.getElementById(NUT_HUD_ID);
      if (nut && nut.parentNode === cho) { nut.setAttribute('aria-pressed', loDangMo ? 'true' : 'false'); nut.className = loDangMo ? 'dang-mo' : ''; return; }
      if (nut) nut.remove();
      nut = doc.createElement('button');
      nut.id = NUT_HUD_ID;
      nut.type = 'button';
      nut.title = 'Vạn Tượng Dung Lô';
      var icon = doc.createElement('span');
      icon.className = 'icon';
      icon.textContent = '鼎';
      nut.appendChild(icon);
      nut.appendChild(doc.createTextNode('Dung Lô'));
      nut.addEventListener('click', function () {
        // Điện thoại: đóng bảng "Thêm" (bấm lại nút "Thêm" của game) rồi mở lò.
        try { if (cho.classList.contains('mo')) { var nutThem = thanh.querySelector(':scope > button.chi-dt'); if (nutThem) nutThem.click(); } } catch (e) { /* bỏ qua */ }
        moLo();
      });
      cho.insertBefore(nut, cho.firstChild);
    } catch (e) { /* bỏ qua: không có thanh công cụ thì thôi */ }
  }
  function theoDoiThanhCongCu() {
    var hen = 0;
    ganNutHud();
    try {
      new MutationObserver(function () {
        if (hen) return;
        hen = requestAnimationFrame(function () { hen = 0; ganNutHud(); });
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) { MOD.log('Không theo dõi được thanh công cụ: ' + loiCua(e)); }
  }

  /* ======================== Mua nhanh (Shift + chuột phải ở cửa hàng) ======================== */
  // Ngoại lệ đã duyệt (2.3.0): chỉ NGHE contextmenu trên ô hàng của hộp thoại cửa hàng game, không chèn HTML,
  // mua bằng hàm chính thức tuTien.game.shopBuy(index, qty) với qty tối đa game cho phép, không hỏi lại.
  // Ô hàng (div.ui-item-tile) không có thuộc tính index: nối ô ↔ hàng bằng tên món (aria-label = item.ten),
  // trùng tên thì lọc tiếp theo số tồn trên ô / trạng thái khóa; vẫn còn nhiều hàng khác nhau thì không mua.
  var TEN_TIEN = { linh_thach: 'linh thạch', cong_hien: 'cống hiến' };
  var daGanMuaNhanh = false, dangMuaNhanh = false;

  function boMaChu(s) { return String(s == null ? '' : s).replace(/[-]/g, '').trim(); }

  // Ô hàng trong thẻ Mua của hộp thoại cửa hàng (thẻ Mua luôn là thẻ đầu khi tiệm có hàng bán và không phải chợ đen).
  function oHangMua(t) {
    if (!t || !t.closest) return null;
    var o = t.closest('.ui-item-tile');
    if (!o || o.classList.contains('cho-ve') || !o.closest('.ui-trade-list')) return null;
    var khung = o.closest('.ui-trade');
    if (!khung) return null;
    var the = khung.querySelectorAll('[role="tab"]');
    if (the.length && the[0].getAttribute('aria-selected') !== 'true') return null;
    return o;
  }

  function timHangTheoO(view, o) {
    var ten = o.getAttribute('aria-label') || '';
    var items = TT.content.items;
    var ung = (view.offers || []).filter(function (f) { var it = items.get(f.itemId); return it && it.ten === ten; });
    if (ung.length > 1) {
      var sl = o.querySelector('.bnv-sl'), soO = sl ? Number(sl.textContent) || 1 : 1, khoa = o.classList.contains('is-locked');
      var loc = ung.filter(function (f) { return (f.stock > 1 ? f.stock : 1) === soO && !!f.fake === khoa; });
      if (loc.length) ung = loc;
    }
    if (ung.length > 1) {
      var a = ung[0];
      var giongNhau = ung.every(function (f) { return f.itemId === a.itemId && f.perBuy === a.perBuy && f.unitPrice === a.unitPrice && f.currency === a.currency && !!f.fake === !!a.fake && f.maxQty === a.maxQty; });
      return giongNhau ? a : null;
    }
    return ung[0] || null;
  }

  function tongTui() {
    var st = TT.state(), tui = st && st.run && st.run.nhanVat && st.run.nhanVat.tuiDo, n = 0;
    if (tui) Object.keys(tui).forEach(function (k) { n += Number(tui[k]) || 0; });
    return n;
  }

  function loiGame() {
    try { var s = TT.game.state; return s && s.error ? boMaChu(s.error) : ''; } catch (e) { return ''; }
  }

  function muaNhanh(o) {
    var view = TT.game.shopView();
    if (!view || !view.hasOffers || TT.game.blackMarketView()) return false;
    var f = timHangTheoO(view, o);
    if (!f) { MOD.ui.toast('Không rõ món, chưa mua'); return true; }
    var it = TT.content.items.get(f.itemId), ten = it ? it.ten : f.itemId;
    if (f.fake) { MOD.ui.toast('Đồ giả, không mua'); return true; }
    if (f.lockedReason && f.lockCode !== 'short_funds') { MOD.ui.toast(boMaChu(f.lockedReason) || 'Không mua được'); return true; }
    var tien = f.currency || view.currency, tenTien = TEN_TIEN[tien] || tien;
    var qty = Math.max(1, Math.floor(Number(f.maxQty) || 1));
    // Trả bằng kho tông: không vượt mức rút không bị trách (game sẽ hỏi, mod không tự nhận phạt).
    if (f.treasuryStones && view.treasury && view.treasury.penalty) {
      qty = Math.min(qty, Math.floor((Number(view.treasury.free) || 0) / f.treasuryStones));
      if (qty < 1) { MOD.ui.toast('Vượt mức rút kho tông'); return true; }
    }
    // Phòng hờ: tiền tự trả thì giảm qty (tìm nhị phân) tới khi đủ tiền.
    if (!f.treasuryStones && typeof view.wallet === 'number' && TT.game.shopBuyQuote(f.index, qty) > view.wallet) {
      var lo = 1, hi = qty;
      while (lo < hi) { var mid = Math.ceil((lo + hi) / 2); if (TT.game.shopBuyQuote(f.index, mid) <= view.wallet) lo = mid; else hi = mid - 1; }
      qty = lo;
    }
    var gia = TT.game.shopBuyQuote(f.index, qty);
    if (!f.treasuryStones && typeof view.wallet === 'number' && gia > view.wallet) {
      MOD.ui.toast('Thiếu ' + soDep(gia - view.wallet) + ' ' + tenTien);
      return true;
    }
    var tuiTruoc = tongTui(), tienTruoc = view.wallet;
    TT.game.shopBuy(f.index, qty);
    var sau = TT.game.shopView(), tienSau = sau ? sau.wallet : tienTruoc;
    if (tongTui() !== tuiTruoc || tienSau !== tienTruoc) {
      MOD.ui.toast('Đã mua ' + soDep(qty * (f.perBuy || 1)) + ' × ' + ten + ' (−' + soDep(gia) + ' ' + tenTien + ')');
    } else {
      MOD.ui.toast(loiGame() || 'Tiệm không bán');
    }
    return true;
  }

  function ganMuaNhanh() {
    if (daGanMuaNhanh) return;
    daGanMuaNhanh = true;
    try {
      document.addEventListener('contextmenu', function (e) {
        if (!e.shiftKey) return;
        var o = oHangMua(e.target);
        if (!o) return;
        try {
          if (document.querySelector('.hud-man-xac-nhan')) return;   // game đang hỏi xác nhận: để yên
          if (dangMuaNhanh) { e.preventDefault(); e.stopPropagation(); return; }
          dangMuaNhanh = true;
          if (muaNhanh(o)) { e.preventDefault(); e.stopPropagation(); }
        } catch (x) {
          MOD.log('Mua nhanh lỗi: ' + loiCua(x));
          e.preventDefault(); e.stopPropagation();
          try { MOD.ui.toast('Mua nhanh lỗi'); } catch (x2) { /* bỏ qua */ }
        } finally { dangMuaNhanh = false; }
      }, true);
    } catch (e) { MOD.log('Không gắn được mua nhanh: ' + loiCua(e)); }
  }

  // Ô dock / thanh: số lần khai lò kiếp này (2.0.0 bỏ lượt).
  function chuoiLuot() {
    var st = trangThai();
    if (!st) return '';
    return '鼎 ' + soDep(soLanKhai(docData(st.run)));
  }

  function mountDock(host) {
    var doc = host.ownerDocument, kit = MOD.ui.kit, kitEls = [], huy = null;
    function ve() {
      kitEls.forEach(function (e) { try { e.destroy(); } catch (x) { /* bỏ qua */ } });
      kitEls = [];
      host.replaceChildren();
      var w = el(doc, 'div', 'vtdl-dock'), s = chuoiLuot();
      w.appendChild(el(doc, 'span', 'hud-phu', s ? s + ' lần' : 'Chưa vào kiếp'));
      var nut = kit.button({ text: 'Khai Dung Lô', kind: 'chinh', onClick: moLo });
      kitEls.push(nut);
      w.appendChild(nut);
      host.appendChild(w);
    }
    ve();
    var cu = chuoiLuot();
    try {
      huy = TT.subscribe(function () { var moi = chuoiLuot(); if (moi !== cu) { cu = moi; ve(); } });
    } catch (e) { /* trước pha ready: bỏ qua */ }
    return function () {
      try { if (typeof huy === 'function') huy(); } catch (e) { /* bỏ qua */ }
      kitEls.forEach(function (e) { try { e.destroy(); } catch (x) { /* bỏ qua */ } });
    };
  }

  /* ======================== Vòng đời mod ======================== */

  function boot(tuTien, mod) {
    TT = tuTien;
    MOD = mod;
    mod.addAction('dung_hop', hanhDongDungHop);
    mod.addAction('dung_hop_loat', hanhDongLoat);
    mod.addAction('dung_hop_ngu_linh', hanhDongNguLinh);
    mod.addAction('can_nuot', hanhDongCanNuot);
    mod.addAction('cai_dat', hanhDongCaiDat);
    mod.addAction('lien_hoan', hanhDongLienHoan);
    mod.addAction('ngu_lien_hoan', hanhDongNguLienHoan);
    mod.addAction('tinh_luyen', hanhDongTinhLuyen);
    mod.addAction('tay_dong', hanhDongTayDong);
    mod.addAction('nang_dong', hanhDongNangDong);
    mod.addTickHook(tickKhoiTao);
    dock = mod.ui.addDock({ id: 'lo', title: 'Vạn Tượng Dung Lô', mount: mountDock });
  }

  function ready(tuTien, mod) {
    TT = tuTien;
    MOD = mod;
    var capNhat = function () {
      try {
        var s = chuoiLuot();
        if (dock) dock.setValue(coBanMoi() ? (s ? s + ' · bản mới' : 'Có bản mới') : s);
      } catch (e) { /* bỏ qua */ }
    };
    capNhat();
    try { tuTien.subscribe(capNhat); } catch (e) { mod.log('Không theo dõi được trạng thái cho ô dock.'); }
    KT.nghe.push(capNhat);
    theoDoiThanhCongCu();
    ganMuaNhanh();
    // Tải lại trang giữa kiếp: meta về bản lưu cũ, bản sao mới nằm trong dữ liệu kiếp. Gộp ngay một lần (cai_dat rỗng chỉ đồng bộ meta)
    // để kiếp có hết trước tick kế tiếp thì sổ / điểm vẫn đúng.
    setTimeout(function () {
      try {
        var st = TT.state(), d = st && st.run && st.run.modData && st.run.modData[MOD_ID];
        if (d && d.metaSao && !st.run.ketThuc) TT.game.modAction(MOD_ID, 'cai_dat', {});
      } catch (e) { /* bỏ qua */ }
    }, 0);
    // Bản tải về đã khởi động tới ready: bỏ cờ "đang thử" để bộ nạp không coi là lỗi.
    if (dangChayBanTai()) {
      xoaLuu('dang_thu');
      mod.log('Đang chạy bản tự cập nhật v' + PHIEN_BAN + ' (bản đã cài: v' + banCai() + ').');
    }
    // Tự kiểm tra bản mới (chỉ khi người chơi bật): lần đầu sau 10 giây, sau đó mỗi phút xét hạn 30 phút.
    try {
      setTimeout(nhipKiemTra, 10 * 1000);
      setInterval(nhipKiemTra, 60 * 1000);
    } catch (e) { mod.log('Không hẹn giờ kiểm tra bản mới được: ' + loiCua(e)); }
  }

  /* ======================== Bộ nạp bản tự cập nhật ======================== */
  // Chạy lúc nạp file (trước boot). Có bản tải về (đã kiểm chữ ký khi tải) MỚI HƠN bản cài thì chạy bản đó
  // thay cho mã trong file này. An toàn:
  //  - bản cài bằng hoặc mới hơn (người chơi đã cập nhật qua link / userscript) → bỏ bản tải về;
  //  - bản tải về ném lỗi khi nạp → đánh dấu hỏng, chạy bản cài;
  //  - 2 lần liền không khởi động tới ready (vd game tắt mod vì lỗi boot) → đánh dấu hỏng, chạy bản cài.
  function napBanTai() {
    if (window.__vtdlNapTu) return false;           // đang là bản tải về được nạp: không nạp lồng
    var raw = docLuu('ban_tai');
    if (!raw) return false;
    var o;
    try { o = JSON.parse(raw); } catch (e) { xoaLuu('ban_tai'); return false; }
    if (!o || !o.ver || typeof o.code !== 'string') { xoaLuu('ban_tai'); return false; }
    if (soSanhBan(o.ver, PHIEN_BAN) <= 0) { xoaLuu('ban_tai'); xoaLuu('dang_thu'); return false; }
    if (docLuu('hong') === o.ver) return false;
    var thu = (docLuu('dang_thu') || '').split('|');
    var lan = thu[0] === o.ver ? (Number(thu[1]) || 0) : 0;
    if (lan >= 2) {
      ghiLuu('hong', o.ver); xoaLuu('dang_thu');
      try { console.warn('[' + MOD_ID + '] Bản tải về v' + o.ver + ' không khởi động được 2 lần, quay về bản cài v' + PHIEN_BAN); } catch (e) { /* bỏ qua */ }
      return false;
    }
    ghiLuu('dang_thu', o.ver + '|' + (lan + 1));
    window.__vtdlNapTu = o.ver;
    window.__vtdlBanCai = PHIEN_BAN;
    window.__vtdlUserscript = LA_USERSCRIPT;
    var dem = (window.tuTienMods || []).length;
    try {
      new Function(o.code)();
    } catch (e) {
      ghiLuu('hong', o.ver); xoaLuu('dang_thu');
      window.__vtdlNapTu = undefined;
      try { console.error('[' + MOD_ID + '] Bản tải về v' + o.ver + ' lỗi khi nạp, chạy bản cài', e); } catch (e2) { /* bỏ qua */ }
      return false;
    }
    // Bản tải về phải tự đăng ký; nếu không thì coi như hỏng và chạy bản cài.
    var dk = window.tuTienMods || [];
    var daDangKy = dk.length > dem || Array.prototype.some.call(dk, function (m) { return m && m.id === MOD_ID && m.version === o.ver; });
    if (!daDangKy) { ghiLuu('hong', o.ver); xoaLuu('dang_thu'); window.__vtdlNapTu = undefined; return false; }
    return true;
  }
  if (napBanTai()) return;

  (window.tuTienMods = window.tuTienMods || []).push({
    id: MOD_ID,
    name: 'Vạn Tượng Dung Lô',
    version: PHIEN_BAN,
    apiVersion: 1,
    // Hiện ở màn Mods khi cài dạng userscript (cài từ link / tệp thì lấy từ mod.yaml).
    author: 'Tai Nguyen Van',
    description: 'Lò dung hợp vật phẩm (kể cả Nghịch Thiên) và ngự linh: luôn thành, phí 0, thiên tượng 10%, cắn nuốt, nâng dòng; Shift + chuột phải ở cửa hàng để mua hết.',
    url: 'https://github.com/taivn-bean/van-kiep-tu-tien-mods',
    boot: boot,
    ready: ready
  });
})();
