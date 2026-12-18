/*
 * Vạn Tượng Dung Lô — mod cho Vạn Kiếp Tu Tiên (API mod v1, game 0.0.2)
 *
 * Mở từ menu Mod (nút mảnh ghép): ô "Vạn Tượng Dung Lô" (ghim ra màn hình được) → "Khai Dung Lô" mở MODAL.
 * Ba thẻ:
 *  - Vật phẩm : 3 vật CÙNG LOẠI, CÙNG PHẨM (mọi loại trừ Lệnh bài) + linh thạch → 1 vật ngẫu nhiên phẩm kế tiếp.
 *               Chọn như TÚI đồ. Vật khóa / đang lắp / trang bị không bỏ vào lò được.
 *               Tỉ lệ: Phàm 100%, mỗi phẩm cao hơn giảm 10%. Phí = max(sàn theo phẩm, 15% tổng giá 3 món) × định hướng.
 *               Thất bại mất linh thạch (+ nguyên liệu: dưới Thiên 50%, từ Thiên 100%); bại 2 lần LIỀN ở CÙNG PHẨM
 *               thì lần kế chắc chắn thành (đếm riêng theo phẩm).
 *  - Sổ       : món lần đầu ra từ lò vật phẩm được ghi sổ (xuyên kiếp) và cộng điểm; đủ bộ (loại × phẩm) thưởng thêm.
 *               Điểm đổi lấy món "chỉ khai bảo" (tag chi_khai_bao).
 *  - Hàng loạt: chọn nhóm loại + phẩm, khai N lò liền (mỗi lò 3 vật rẻ nhất, 1 lượt, tung riêng, pity nối tiếp).
 *  - Ngự linh : 2 con cùng loại, cùng huyết mạch → con chính lên 1 bậc huyết mạch; con kia mất.
 *               Bại: phạt như tiến hóa hỏng của game (−30% tu vi 1 tiểu cảnh giới / khôi lỗi hư hại), 50% giữ con hiến tế.
 *  - Cắn nuốt: con chính nuốt 2 con hiến tế cùng loại (huyết mạch ≥ con chính − 1) để lấy / thay / nâng 1 chiêu,
 *               đặc tính hoặc dòng. Tốn 3 thức ăn ngự linh hợp con + linh thạch. Luôn thành, con chính giảm 1 tiểu cảnh giới.
 * Khai lò không tốn thời gian; chỉ chặn khi kiếp đã hết hoặc đang giao chiến.
 * Mỗi năm hồi 2 lượt, tối đa 50 lượt (dùng chung cho mọi thẻ).
 * Thành phẩm là vật gốc của game: giao dịch, bán được như thường và cộng dồn vào ô sẵn có.
 * (Bản ≤ 1.4.0 tạo vật "(Dung Lô)" giá 0; tick hook tự trả lại giá gốc cho các vật đó.)
 * Mọi thay đổi dữ liệu đi qua addAction / addTickHook. Không gọi mạng, không đụng localStorage.
 */
(function () {
  'use strict';

  var MOD_ID = 'van_tuong_dung_lo';
  var SO_NGUYEN_LIEU = 3;
  var SO_NGU_LINH = 2;
  var LUOT_TOI_DA = 50;
  var LUOT_MOI_NAM = 2;
  var LUOT_BAN_DAU = 1;

  var THU_TU_LOAI = ['dan_duoc', 'linh_duoc', 'nguyen_lieu', 'yeu_tai', 'cong_phap', 'phap_khi', 'phu_luc', 'don_phuong',
    'tru_vat', 'dung_cu', 'phuong_tien', 'di_hoa', 'dac_san', 'lenh_bai', 'tran_van', 'trung_thu', 'tran_ban', 'khac'];
  var TEN_LOAI = {
    dan_duoc: 'Đan dược', phu_luc: 'Phù lục', cong_phap: 'Công pháp', phap_khi: 'Pháp khí', linh_duoc: 'Linh dược',
    nguyen_lieu: 'Nguyên liệu', yeu_tai: 'Yêu tài', don_phuong: 'Bí phương', tru_vat: 'Trữ vật', dung_cu: 'Dụng cụ',
    phuong_tien: 'Phương tiện', di_hoa: 'Dị hỏa', dac_san: 'Hàng buôn', lenh_bai: 'Lệnh bài', tran_van: 'Trận văn',
    trung_thu: 'Trứng thú', tran_ban: 'Trận bàn', khac: 'Khác'
  };
  var LOAI_CAM = ['lenh_bai'];

  var TEN_PHAM = ['', 'Phàm phẩm', 'Hoàng phẩm', 'Huyền phẩm', 'Địa phẩm', 'Thiên phẩm', 'Tiên phẩm', 'Thần phẩm', 'Nghịch Thiên'];
  var CANH_GIOI_PHAM = [0, 0, 0, 1, 2, 3, 4, 5, 2];
  var TEN_CANH_GIOI = ['Phàm Nhân', 'Luyện Khí', 'Trúc Cơ', 'Kết Đan', 'Nguyên Anh', 'Hóa Thần'];

  // Bảng cân bằng theo phẩm NGUYÊN LIỆU: Phàm 100%, mỗi phẩm giảm 10%.
  var BAC = {
    1: { tiLe: 1.00, phi: 10 },
    2: { tiLe: 0.90, phi: 40 },
    3: { tiLe: 0.80, phi: 150 },
    4: { tiLe: 0.70, phi: 500 },
    5: { tiLe: 0.60, phi: 1500 },
    6: { tiLe: 0.50, phi: 4000 }
  };
  var PHAM_NGUYEN_LIEU_MAX = 6;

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
  // 1.17.0: dung hợp ngự linh bại thì phạt như tiến hóa hỏng của game (wiki 0.3.3):
  // con sống (thú, linh thú, trùng) mất 30% tu vi một tiểu cảnh giới; khôi lỗi / thi / hồn bị Hư hại (mức 2).
  // Thành thì con chính không mất gì. Bỏ trọng thương và tụt giai của bản cũ.
  var MUC_SUY_YEU = 2;
  var TI_LE_MAT_TU_VI = 0.3;
  var TU_VI_KY_GAME = [20, 40, 130, 800, 2000, 4000];   // game: tu vi 1 tiểu cảnh giới = bảng[giai] × 0,3
  function tuViMotKy(f) {
    var r = Math.max(0, Math.min(TU_VI_KY_GAME.length - 1, Math.round(Number(f.realm) || 0)));
    return TU_VI_KY_GAME[r] * 0.3;
  }
  function tuViMatKhiBai(f) { return laLuyen(f) ? 0 : Math.round(TI_LE_MAT_TU_VI * tuViMotKy(f) * 10) / 10; }
  var TI_LE_GIU_HIEN_TE = 0.5;  // bại: 50% giữ lại con hiến tế
  var PHI_NGU_LINH = [0, 100, 300, 800, 2000, 5000]; // theo huyết mạch hiện tại
  // Tỉ lệ thành theo huyết mạch con chính: Phàm→Linh 100%, Linh→Dị 100%, Dị→Chân 95%, Chân→Thần 80%, Thần→Thánh 50%.
  var TI_LE_NGU = [0, 1, 1, 0.95, 0.8, 0.5, 0.5];
  var GIAI_TI_LE_NGU = 'Phàm→Linh 100%, Linh→Dị 100%, Dị→Chân 95%, Chân→Thần 80%, Thần→Thánh 50%';
  var GIAI_BAI_NGU = 'Bại: giữ huyết mạch, mất phí; con sống mất 30% tu vi một tiểu cảnh giới, khôi lỗi / thi / hồn bị hư hại; ' +
    '50% giữ lại con hiến tế; lần sau ở bậc này bảo đảm thành. Thành: con chính không mất gì, con hiến tế mất.';
  var NGU_LUC_NEN = [6, 8, 10, 13, 14, 16];           // bảng ngự lực theo huyết mạch của game

  // Badge phẩm chất ngắn (1 chữ; 2 bậc cao của chất luyện giữ 2 chữ).
  var HUYET_MACH_NGAN = ['', 'Phàm', 'Linh', 'Dị', 'Chân', 'Thần', 'Thánh'];
  var CHAT_LUYEN_NGAN = ['', 'Hạ', 'Trung', 'Thượng', 'Cực', 'Hoàn mỹ', 'Thông thần'];
  var KY_NGAN = ['sơ', 'trung', 'hậu', 'viên mãn'];

  // --- Cắn nuốt ngự linh (theo luật Thôn phệ của game) ---
  var SO_HIEN_TE_NUOT = 2;
  var SO_THUC_AN_NUOT = 1;
  var TI_LE_GIU_NGUYEN_LIEU = 0.5; // lò vật phẩm thất bại (nguyên liệu dưới PHAM_NO_MAT_HET): 50% chỉ mất linh thạch, giữ nguyên liệu
  var PHAM_NO_MAT_HET = 5;         // 1.16.0: nguyên liệu Thiên phẩm trở lên nổ lò thì mất cả 3 món
  var PITY_CAN = 2;                // 1.16.0: bại liền chừng này lần ở cùng phẩm thì lần sau chắc thành (lò vật phẩm)
  var TI_LE_PHI_GIA = 0.15;        // 1.17.0: phí lò vật phẩm = max(sàn BAC[pham].phi, 15% tổng giá 3 món) × định hướng (1.16.0: 30%)
  var DONG_TOI_DA = 4;          // số dòng tối đa của một con (game: 4)
  var DONG_BAC_GOP_TOI_DA = 3;  // gộp dòng cùng bậc chỉ lên tới bậc 3 (Thiên), như game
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

  var TAG_CAM_NGUYEN_LIEU = ['di_bao', 'nghich'];
  var TAG_CAM_THANH_PHAM = ['di_bao', 'nghich', 'chi_khai_bao', 'noi_bo'];   // 1.15.0: mở món ngự linh (tag ngu_linh) làm thành phẩm
  // Bản cũ (≤ 1.4.0) tạo biến thể "(Dung Lô)" giá 0 không bán được; từ 1.5.0 mở bán lại (xem moBanBienTheCu).
  var GHI_CHU_MO_TA_CU = 'Luyện thành từ Vạn Tượng Dung Lô. Vật dung hợp mang dấu lò, không thể đem bán.';
  var TAT_CA = 'tat_ca';

  var TT = null;   // window.tuTien
  var MOD = null;  // modApi
  var dock = null;
  var loDangMo = null;

  var UI = {
    tab: 'vat', tabVat: 'don', tabNgu: 'ngu', tabSo: 'bo', moNhatKy: false, moLichSu: false, moCachCap: null,
    lo: [], he: '', nl: '', loai: TAT_CA, pham: TAT_CA, tim: '', chiHopLe: false, moBang: false,
    loat: { nhom: '', so: 1 },
    ngu: { chinh: '', phu: [] },
    nuot: { chinh: '', phu: [], chon: '', thay: '', an: [] },
    tay: { chinh: '', phu: [], chon: '' },
    locNgu: { loai: TAT_CA, tim: '', tatCa: false },
    so: { loai: '', mo: '', pham: TAT_CA }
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
  function yeuCauCanhGioi(phamRa) { return Math.max(0, (CANH_GIOI_PHAM[phamRa] || 0) - 1); }
  function soDep(n) {
    try { return Number(n || 0).toLocaleString('vi-VN'); } catch (e) { return String(n); }
  }
  function phanTram(x) { return Math.round(x * 100) + '%'; }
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
    if (LOAI_CAM.indexOf(it.loai) >= 0) return tenLoai(it.loai) + ' không thể dung hợp.';
    if (it.theo_kiep || coTag(it, TAG_CAM_NGUYEN_LIEU) || phamCua(it) >= 8) return 'Vật Nghịch Thiên, dị bảo không thể dung hợp.';
    if (phamCua(it) > PHAM_NGUYEN_LIEU_MAX) return TEN_PHAM[phamCua(it)] + ' đã là phẩm cao nhất lò luyện được.';
    return '';
  }
  function hopLeNguyenLieu(it, loai, pham) {
    return !!it && it.loai === loai && phamCua(it) === pham && !lyDoCamVat(it);
  }
  function hopLeThanhPham(it, loai, pham) {
    return !!it && typeof it.id === 'string' && it.id.indexOf('~') < 0 &&
      it.loai === loai && phamCua(it) === pham && LOAI_CAM.indexOf(loai) < 0 &&
      !it.thuoc && !it.theo_kiep && !it.xuat_xu && !it.dot_pha &&
      Number(it.gia) > 0 && !coTag(it, TAG_CAM_THANH_PHAM);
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
  // Hệ số phí định hướng: 1 bộ lọc ×2, cả Hệ và Ngự linh ×3.
  function heSoDinhHuong(he, nl) { return he && nl ? HE_SO_PHI_HAI_DINH_HUONG : (he || nl ? HE_SO_PHI_DINH_HUONG : 1); }
  function khoThanhPham(content, loai, pham, he, nl) {
    var key = loai + ':' + pham;
    if (!(cacheKho[key] && cacheKho[key].src === content.items)) {
      var ids0 = [];
      content.items.forEach(function (it) { if (hopLeThanhPham(it, loai, pham)) ids0.push(it.id); });
      ids0.sort();
      cacheKho[key] = { src: content.items, ids: ids0 };
    }
    var ids = cacheKho[key].ids;
    if (!he && !nl) return ids;
    return ids.filter(function (id) {
      var it = content.items.get(id);
      if (!it) return false;
      if (he && !(Array.isArray(it.he) && it.he.indexOf(he) >= 0)) return false;
      if (nl && nlCuaVat(it) !== nl) return false;
      return true;
    });
  }
  // Số vật có thể ra theo từng hệ (để hiện lựa chọn định hướng).
  function demTheoHe(content, loai, pham, nl) {
    var dem = {};
    khoThanhPham(content, loai, pham, '', nl).forEach(function (id) {
      var it = content.items.get(id);
      (it && Array.isArray(it.he) ? it.he : []).forEach(function (h) { dem[h] = (dem[h] || 0) + 1; });
    });
    return dem;
  }
  // Số vật có thể ra theo từng loại ngự linh (đã lọc theo hệ đang chọn).
  function demTheoNl(content, loai, pham, he) {
    var dem = {};
    khoThanhPham(content, loai, pham, he).forEach(function (id) { var k = nlCuaVat(content.items.get(id)); if (k) dem[k] = (dem[k] || 0) + 1; });
    return dem;
  }

  /* ---- Phí lò vật phẩm, nổ lò (1.16.0) ---- */
  // Tổng giá (gia > 0) của các món bỏ vào lò.
  function tongGiaNl(content, ids) {
    var t = 0;
    (ids || []).forEach(function (id) { var it = content.items.get(id); var g = Number(it && it.gia) || 0; if (g > 0) t += g; });
    return t;
  }
  // Phí 1 lò (dùng chung action + UI): max(sàn theo phẩm, 15% tổng giá) × định hướng.
  function phiLo(content, ids, pham, he, nl) {
    var san = BAC[pham] ? BAC[pham].phi : 0;
    return Math.max(san, Math.round(TI_LE_PHI_GIA * tongGiaNl(content, ids))) * heSoDinhHuong(he, nl);
  }
  // Tỉ lệ mất nguyên liệu khi nổ lò.
  function tiLeMatNl(pham) { return pham >= PHAM_NO_MAT_HET ? 1 : 1 - TI_LE_GIU_NGUYEN_LIEU; }
  // Chip ngắn: "Nổ: 50% mất NL" / "Nổ: mất cả 3 NL".
  function chuoiNo(pham) {
    return pham >= PHAM_NO_MAT_HET ? 'Nổ: mất cả ' + SO_NGUYEN_LIEU + ' NL' : 'Nổ: ' + Math.round(tiLeMatNl(pham) * 100) + '% mất NL';
  }
  // Số lần thành kỳ vọng của n lò liền ở cùng phẩm, tỉ lệ p, đang bại liền c0 lần (bảo đảm khi đếm ≥ PITY_CAN).
  function kyVongThanh(p, c0, n) {
    var pc = [], e = 0, c;
    for (c = 0; c <= PITY_CAN; c++) pc[c] = 0;
    pc[Math.min(PITY_CAN, Math.max(0, c0 || 0))] = 1;
    for (var i = 0; i < n; i++) {
      var moi = [];
      for (c = 0; c <= PITY_CAN; c++) moi[c] = 0;
      for (c = 0; c <= PITY_CAN; c++) {
        if (!pc[c]) continue;
        var q = c >= PITY_CAN ? 1 : p;
        e += pc[c] * q;
        moi[0] += pc[c] * q;
        if (q < 1) moi[Math.min(PITY_CAN, c + 1)] += pc[c] * (1 - q);
      }
      pc = moi;
    }
    return e;
  }

  /* ---- Sổ thành tựu (1.16.0, xuyên kiếp) ---- */
  // Điểm khi món lần đầu ra từ lò, theo phẩm món ra: Hoàng 1 · Huyền 2 · Địa 4 · Thiên 8 · Tiên 15 · Thần 30.
  var DIEM_SO = [0, 0, 1, 2, 4, 8, 15, 30];
  var THUONG_BO = 0.5;                                     // đủ bộ: +50% tổng điểm của bộ (làm tròn lên)
  var GIA_DOI = [0, 20, 40, 80, 150, 300, 600, 1200];      // giá điểm đổi món chỉ khai bảo, theo phẩm món
  var TAG_DOI = ['chi_khai_bao'];
  // Sổ lưu id rút gọn (bỏ tiền tố 'item.') để gói dữ liệu nhỏ: ~1.600 món × ~20 byte ≈ 33 KB (meta và bản sao trong kiếp mỗi nơi 1 lần).
  function khoaSo(id) { id = String(id); return id.indexOf('item.') === 0 ? id.slice(5) : id; }
  function coTrongSo(so, id) { return !!(so && so[khoaSo(id)]); }
  function diemBo(soMon, pham) { return Math.ceil(THUONG_BO * soMon * (DIEM_SO[pham] || 0)); }
  function diemCon(m) { return Math.max(0, (Number(m && m.diemTong) || 0) - (Number(m && m.diemDung) || 0)); }
  // Chỉ mục mọi bộ (loại × phẩm ra 2..7) lò vật phẩm ra được, cache theo content.items như khoThanhPham.
  // Bỏ bộ không có nguyên liệu hợp lệ ở phẩm dưới (không thể luyện ra).
  var cacheSo = { src: null, v: null };
  function chiMucSo(content) {
    if (cacheSo.src === content.items && cacheSo.v) return cacheSo.v;
    var coNl = {}, coRa = {};
    content.items.forEach(function (it) {
      if (!it || !TEN_LOAI[it.loai]) return;
      var p = phamCua(it);
      if (p <= PHAM_NGUYEN_LIEU_MAX && hopLeNguyenLieu(it, it.loai, p)) coNl[it.loai + ':' + p] = true;
      if (p >= 2 && p <= PHAM_NGUYEN_LIEU_MAX + 1 && hopLeThanhPham(it, it.loai, p)) coRa[it.loai + ':' + p] = true;
    });
    var bo = {}, ds = [], tong = 0, theoLoai = {};
    Object.keys(coRa).forEach(function (key) {
      var i = key.lastIndexOf(':'), loai = key.slice(0, i), pham = Number(key.slice(i + 1));
      if (!coNl[loai + ':' + (pham - 1)]) return;
      var ids = khoThanhPham(content, loai, pham);
      if (!ids.length) return;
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
  // Món đổi điểm được: tag chi_khai_bao, giá > 0, không thuộc, có giá điểm theo phẩm.
  function laDoiDuoc(it) {
    return !!it && typeof it.id === 'string' && it.id.indexOf('~') < 0 && coTag(it, TAG_DOI) &&
      Number(it.gia) > 0 && !it.thuoc && !!GIA_DOI[phamCua(it)];
  }
  var cacheDoi = { src: null, ids: null };
  function dsDoiDiem(content) {
    if (cacheDoi.src === content.items && cacheDoi.ids) return cacheDoi.ids;
    var ids = [];
    content.items.forEach(function (it) { if (laDoiDuoc(it)) ids.push(it.id); });
    ids.sort(function (a, b) {
      var x = content.items.get(a), y = content.items.get(b);
      return phamCua(x) - phamCua(y) || String(x.ten).localeCompare(String(y.ten), 'vi');
    });
    cacheDoi = { src: content.items, ids: ids };
    return ids;
  }

  /* ---- Cấp lò (theo kiếp từ 1.16.0), thiên tượng, nhật ký ---- */
  var TEN_LO = ['', 'Phàm', 'Hoàng', 'Huyền', 'Địa', 'Thiên', 'Tiên', 'Thần'];
  var CAP_LO_MAX = 7;
  // Điều kiện LÊN cấp i: số lần khai lò (mọi thẻ, trong kiếp này), linh thạch, 10 nguyên liệu phẩm i,
  // và các nghề trong 4 nghề (đan, khí, phù, trận) đạt bậc theo `nghe`: mỗi phần tử là bậc cần của 1 nghề khác nhau,
  // xếp giảm dần (0 Đồ, 1 Sư, 2 Đại sư, 3 Tông, 4 Thánh). Vd [4, 4, 3] = 2 nghề Thánh + 1 nghề nữa từ Tông.
  var CAP_LO = [null, null,
    { lan: 40, phi: 500, nghe: [1] }, { lan: 100, phi: 1500, nghe: [1, 1] }, { lan: 200, phi: 4000, nghe: [2, 2] },
    { lan: 400, phi: 10000, nghe: [3, 3, 3] }, { lan: 700, phi: 25000, nghe: [4, 4, 3] }, { lan: 1200, phi: 60000, nghe: [4, 4, 4, 4] }];
  var NGHE_LO = ['luyen_dan', 'luyen_bao', 'che_phu', 'tran_phap'];
  var TEN_NGHE = { luyen_dan: 'Luyện đan', luyen_bao: 'Luyện khí', che_phu: 'Chế phù', tran_phap: 'Trận pháp' };
  var TEN_BAC_NGHE = {
    luyen_dan: ['Đan đồ', 'Đan sư', 'Đại đan sư', 'Đan tông', 'Đan thánh'],
    luyen_bao: ['Khí đồ', 'Khí sư', 'Đại khí sư', 'Khí tông', 'Khí thánh'],
    che_phu: ['Phù đồ', 'Phù sư', 'Đại phù sư', 'Phù tông', 'Phù thánh'],
    tran_phap: ['Trận đồ', 'Trận sư', 'Đại trận sư', 'Trận tông', 'Trận thánh']
  };
  var TEN_BAC_NGHE_CHUNG = ['Đồ', 'Sư', 'Đại sư', 'Tông', 'Thánh'];
  // Bậc của 4 nghề, giảm dần (chưa vào nghề = -1).
  function bacCacNghe(nv) {
    return NGHE_LO.map(function (k) {
      var n = nv && nv.nghe && nv.nghe[k];
      return n && typeof n === 'object' ? Math.round(Number(n.bac) || 0) : -1;
    }).sort(function (a, b) { return b - a; });
  }
  function duNgheLo(nv, can) { var b = bacCacNghe(nv); return can.every(function (x, i) { return b[i] >= x; }); }
  // [4, 4, 3] -> '2 Thánh + 1 Tông'
  function moTaNgheCan(can) {
    var dem = [], thuTu = [];
    can.forEach(function (b) { if (!dem[b]) { dem[b] = 0; thuTu.push(b); } dem[b]++; });
    return thuTu.map(function (b) { return dem[b] + ' ' + TEN_BAC_NGHE_CHUNG[b]; }).join(' + ');
  }
  function moTaNgheCo(nv) {
    var ds = NGHE_LO.filter(function (k) { var n = nv && nv.nghe && nv.nghe[k]; return n && typeof n === 'object'; })
      .map(function (k) { return tenBacNghe(k, Math.round(Number(nv.nghe[k].bac) || 0)); });
    return ds.length ? ds.join(', ') : 'chưa vào nghề';
  }
  function tenBacNghe(key, bac) { return (TEN_BAC_NGHE[key] || TEN_BAC_NGHE_CHUNG)[bac] || TEN_BAC_NGHE_CHUNG[bac] || ''; }
  var SO_NGUYEN_LIEU_CAP_LO = 10;
  var MO_TA_LO = ['',
    'Lò đất nung của phàm nhân, lửa còn yếu.',
    'Lò đồng khắc hoa văn, lửa đều tay.',
    'Lò huyền thiết, hỏa khí ngưng mà không tán.',
    'Lò khắc địa mạch, rút được địa hỏa nuôi lò.',
    'Lò thiên phẩm, thỉnh thoảng thiên tượng giáng xuống.',
    'Lò tiên phẩm, tiên khí lượn quanh miệng lò.',
    'Thần lò, vạn tượng quy nhất, thiên địa đồng hưởng.'];
  function capLoCua(meta) { var c = Math.round(Number(meta && meta.capLo) || 1); return Math.max(1, Math.min(CAP_LO_MAX, c)); }
  function thuongCapLo(cap) { return Math.min(5, cap - 1) / 100; }      // +1% tỉ lệ mỗi cấp, tối đa +5%
  function thienTuong(cap) {
    var t = 0.005 * (cap - 1);
    return { song: Math.min(0.05, 0.02 + t), luot: Math.min(0.05, 0.02 + t), phi: Math.min(0.05, 0.03 + t) };
  }
  // Mua thêm lượt: 200 / 400 / 800 linh thạch, tối đa 3 lượt mỗi năm.
  var MUA_LUOT_GOC = 200, MUA_LUOT_TOI_DA = 3;
  function giaMuaLuot(soDaMua) { return MUA_LUOT_GOC * Math.pow(2, soDaMua); }
  function soDaMuaNam(d, nam) { return d && d.muaLuot && d.muaLuot.nam === Math.floor(nam) ? Number(d.muaLuot.so) || 0 : 0; }
  // Định hướng hệ: phí ×2.
  var HE_SO_PHI_DINH_HUONG = 2;
  var HE_SO_PHI_HAI_DINH_HUONG = 3;   // chọn cả Hệ và Ngự linh
  var NHAT_KY_TOI_DA = 50;
  function ghiNhatKy(d, run, loai, text, thanh, pham) {
    d.nhatKy = Array.isArray(d.nhatKy) ? d.nhatKy : [];
    d.nhatKy.unshift({ n: Math.floor(Number(run.nam) || 0), k: loai, t: text, ok: !!thanh, p: pham || 0 });
    if (d.nhatKy.length > NHAT_KY_TOI_DA) d.nhatKy.length = NHAT_KY_TOI_DA;
  }
  // Game chỉ lưu dữ liệu kiếp (run) sau mỗi hành động của mod; dữ liệu xuyên kiếp (meta) chỉ được ghi khi hết kiếp / sang kiếp mới.
  // Nên dữ liệu xuyên kiếp (cài đặt, sổ thành tựu, điểm) được chép thêm vào dữ liệu kiếp (metaSao) và luôn gộp.
  // 1.16.0: cấp lò + số lần khai KHÔNG còn xuyên kiếp: nằm ở d.lo = { capLo, soLan } trong dữ liệu kiếp (xem layData);
  // capLo / soLan cũ trong meta không còn được gộp (bỏ khi ghi meta) để kiếp mới luôn bắt đầu lò Phàm.
  // Sổ thành tựu (1.16.0): so / boDaThuong gộp = hợp (chỉ thêm, không bớt); diemTong (đã kiếm) / diemDung (đã tiêu) gộp = lớn hơn.
  var KHOA_TAP = ['so', 'boDaThuong'];
  var KHOA_BO_META = ['capLo', 'soLan'];   // trường xuyên kiếp cũ (≤ 1.15.0), chỉ còn đọc 1 lần để chuyển kiếp đang dở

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
    if (typeof sao.xacNhan === 'number') r.xacNhan = sao.xacNhan;
    KHOA_TAP.forEach(function (t) { var h = hopTap(m[t], sao[t]); if (h) r[t] = h; });
    var dt = Math.max(Number(m.diemTong) || 0, Number(sao.diemTong) || 0), dd = Math.max(Number(m.diemDung) || 0, Number(sao.diemDung) || 0);
    if (dt) r.diemTong = dt; else delete r.diemTong;
    if (dd) r.diemDung = dd; else delete r.diemDung;
    return r;
  }
  function metaGop(ctx) { var d = null; try { d = ctx.data(); } catch (e) { d = null; } return gopMeta(ctx.metaData(), d && d.metaSao); }
  // Đẩy bản gộp về meta (nếu meta đang thấp hơn) và chép lại vào d.metaSao.
  function dongBoMeta(ctx, d) {
    try {
      var m0 = ctx.metaData() || {}, m = gopMeta(m0, d && d.metaSao);
      var doiSo = KHOA_TAP.some(function (t) { return soKhoa(m[t]) !== soKhoa(m0[t]); }) ||
        (Number(m0.diemTong) || 0) !== (Number(m.diemTong) || 0) || (Number(m0.diemDung) || 0) !== (Number(m.diemDung) || 0);
      if (KHOA_BO_META.some(function (t) { return coKhoa(m0, t); }) || (typeof m.tuKiemTra === 'boolean' && m0.tuKiemTra !== m.tuKiemTra) ||
        (typeof m.xacNhan === 'number' && m0.xacNhan !== m.xacNhan) || doiSo) ctx.setMetaData(m);
      if (d) {
        d.metaSao = { tuKiemTra: typeof m.tuKiemTra === 'boolean' ? m.tuKiemTra : undefined,
          xacNhan: typeof m.xacNhan === 'number' ? m.xacNhan : undefined };
        KHOA_TAP.forEach(function (t) { if (m[t]) d.metaSao[t] = hopTap(m[t]); });
        if (m.diemTong) d.metaSao.diemTong = m.diemTong;
        if (m.diemDung) d.metaSao.diemDung = m.diemDung;
      }
    } catch (e) { /* bỏ qua */ }
  }
  // Ghi sổ các món vừa ra từ lò vật phẩm (chưa có thì thêm + cộng điểm; đủ bộ thì thưởng thêm, mỗi bộ 1 lần).
  // Trả { moi: [{ id, diem }], bo: [{ key, loai, pham, diem }], diem } (diem = tổng điểm cộng lần này).
  function ghiSo(ctx, content, ds) {
    var kq = { moi: [], bo: [], diem: 0 };
    try {
      var m = metaGop(ctx), so = m.so || {}, boDa = m.boDaThuong || {}, doi = false;
      (ds || []).forEach(function (id) {
        var it = content.items.get(id);
        if (!it || coTrongSo(so, id)) return;
        var p = phamCua(it), di = DIEM_SO[p] || 0;
        so[khoaSo(id)] = 1;
        doi = true;
        kq.moi.push({ id: id, diem: di });
        kq.diem += di;
        var key = it.loai + ':' + p;
        if (boDa[key]) return;
        var bo = khoThanhPham(content, it.loai, p);
        if (bo.length && bo.every(function (x) { return coTrongSo(so, x); })) {
          var th = diemBo(bo.length, p);
          boDa[key] = 1;
          kq.bo.push({ key: key, loai: it.loai, pham: p, diem: th });
          kq.diem += th;
        }
      });
      if (doi) {
        m.so = so;
        if (kq.bo.length) m.boDaThuong = boDa;
        m.diemTong = (Number(m.diemTong) || 0) + kq.diem;
        ctx.setMetaData(m);
      }
    } catch (e) { try { MOD.log('Lỗi ghi sổ: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ } }
    return kq;
  }
  // Lò của kiếp (1.16.0). Kiếp đang dở lúc nâng lên 1.16.0 (dữ liệu kiếp đã có "nam" nhưng chưa có "lo"): lấy cấp / số lần
  // đang có từ meta + metaSao (bản ≤ 1.15.0) MỘT lần làm giá trị đầu, để không mất lò giữa chừng. Kiếp mới: lò Phàm, 0 lần.
  function loKhoiDau(meta, d) {
    if (d && typeof d.nam === 'number') {
      var sao = d.metaSao || {};
      return { capLo: Math.max(capLoCua(meta), capLoCua(sao)), soLan: Math.max(Number(meta && meta.soLan) || 0, Number(sao.soLan) || 0) };
    }
    return { capLo: 1, soLan: 0 };
  }
  function loCuaData(d, meta) { return d && d.lo ? d.lo : loKhoiDau(meta, d); }
  // Bản chép dữ liệu kiếp để hành động sửa; bảo đảm có d.lo (gọi ĐẦU mỗi hành động, trước khi metaSao bị ghi lại).
  function layData(ctx) {
    var d = saoChep(ctx.data());
    if (!d.lo) { var m = null; try { m = ctx.metaData(); } catch (e) { m = null; } d.lo = loKhoiDau(m, d); }
    return d;
  }
  // Cộng 1 lần khai lò (của kiếp này) để thăng cấp lò.
  function tangSoLan(d) {
    d.lo = d.lo || { capLo: 1, soLan: 0 };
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

  // Lượt: mỗi năm hồi LUOT_MOI_NAM, tối đa LUOT_TOI_DA. data = { luot, nam }.
  function tinhLuot(data, namNay) {
    var nam = Math.floor(Number(namNay) || 0);
    if (!data || typeof data.luot !== 'number' || typeof data.nam !== 'number') {
      return { luot: LUOT_BAN_DAU, moc: nam, conNam: LUOT_BAN_DAU >= LUOT_TOI_DA ? 0 : 1 };
    }
    // Lượt mua thêm có thể vượt trần; khi đã ở / vượt trần thì không hồi thêm.
    var luot = data.luot >= LUOT_TOI_DA ? data.luot
      : Math.min(LUOT_TOI_DA, data.luot + LUOT_MOI_NAM * Math.max(0, nam - data.nam));
    return { luot: luot, moc: nam, conNam: luot < LUOT_TOI_DA ? 1 : 0 };
  }
  function docData(run) { return run && run.modData ? run.modData[MOD_ID] : undefined; }
  function saoChep(o) { return o ? JSON.parse(JSON.stringify(o)) : {}; }
  // Số lần bại LIỀN ở phẩm này (lò vật phẩm). Bản ≤ 1.15.0 lưu true = đã bại 1 lần.
  function demBai(data, pham) {
    var v = data && data.pity ? data.pity[pham] : 0;
    if (v === true) return 1;
    return Math.max(0, Math.floor(Number(v) || 0));
  }
  function coPity(data, pham) { return demBai(data, pham) >= PITY_CAN; }
  function coPityNgu(data, apt) { return !!(data && data.pityNgu && data.pityNgu[apt]); }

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
  // Không cần cùng giai, không cần cùng giống (từ 1.17.0): chỉ cần cùng loại, cùng huyết mạch.
  function cungGiong(a, b) {
    return a.kind === b.kind && Math.round(a.aptitude) === Math.round(b.aptitude);
  }
  function mucThuong(f) { return f && f.injury ? Number(f.injury.level) || 0 : 0; }
  // Con đang suy yếu (bị thương) không làm con chính được, phải tu bổ trước.
  function lyDoKhongLamChinh(f) {
    if (mucThuong(f) > 0) return tenNguLinhNgan(f) + ' đang ' + tenThuong(f).toLowerCase() + ' (suy yếu), cần tu bổ trước khi làm con chính.';
    if (Math.round(Number(f.aptitude) || 1) >= HUYET_MACH_MAX) return tenHuyetMach(f) + ' đã tột đỉnh.';
    return '';
  }
  function tenNguLinhNgan(f) { try { return tenNguLinh(TT.content, f); } catch (e) { return 'Con này'; } }
  function tiLeNgu(f) { var a = aptCua(f); return TI_LE_NGU[a] != null ? TI_LE_NGU[a] : TI_LE_NGU[TI_LE_NGU.length - 1]; }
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

  // Một lò vật phẩm. Kiểm tra rồi mới đổi dữ liệu. Trả kq hoặc { loi }.
  function luyenMotLo(env, ctx, d, ids, opt) {
    var run = env.run, nv = run.nhanVat;
    var content = env.content || TT.content;
    var ban = lyDoBan(run);
    if (ban) return { loi: ban };
    if (!Array.isArray(ids) || ids.length !== SO_NGUYEN_LIEU) return { loi: 'Cần đúng ' + SO_NGUYEN_LIEU + ' nguyên liệu.' };
    var dau = content.items.get(ids[0]);
    if (!dau) return { loi: 'Nguyên liệu không hợp lệ.' };
    var loai = dau.loai, pham = phamCua(dau), bac = BAC[pham];
    if (!bac) return { loi: 'Phẩm nguyên liệu không hợp lệ.' };
    var lt = tinhLuot(d, run.nam);
    if (lt.luot < 1) return { loi: 'Hết lượt dung hợp. Mỗi năm hồi ' + LUOT_MOI_NAM + ' lượt.' };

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
    var phamRa = pham + 1, canCG = yeuCauCanhGioi(phamRa);
    if ((Number(nv.canhGioi) || 0) < canCG) return { loi: 'Cảnh giới chưa đủ, cần ' + tenCanhGioi(canCG) + '.' };
    // Định hướng hệ: chỉ ra vật có hệ đã chọn, phí ×2.
    var he = opt && opt.he ? String(opt.he) : '';
    if (he && !TEN_HE[he]) return { loi: 'Hệ định hướng không hợp lệ.' };
    var nl = opt && opt.nl ? String(opt.nl) : '';
    if (nl && (!NGU_LINH_DH[nl] || !coDinhHuongNl(loai))) return { loi: 'Định hướng ngự linh không hợp lệ.' };
    var phi = phiLo(content, ids, pham, he, nl);
    var linhThach = Number(nv.linhThach) || 0;
    if (linhThach < phi) return { loi: 'Thiếu ' + soDep(phi - linhThach) + ' linh thạch.' };
    var kho = khoThanhPham(content, loai, phamRa, he, nl);
    if (!kho.length) return { loi: 'Thiên địa chưa có ' + tenLoai(loai).toLowerCase() + ' ' + TEN_PHAM[phamRa] + (he ? ' hệ ' + TEN_HE[he] : '') + (nl ? ' ngự ' + TEN_NGU_LINH_DH[nl] : '') + ' để thành hình.' };

    // Gieo quẻ. Pity: bại liền PITY_CAN lần ở phẩm này thì lần này chắc chắn thành. Cấp lò cộng thêm tỉ lệ.
    var cap = capLoCua(d.lo);
    var tiLe = Math.min(1, bac.tiLe + thuongCapLo(cap));
    var baiTruoc = demBai(d, pham);
    var baoDam = baiTruoc >= PITY_CAN;
    var thanhCong = baoDam || ctx.random() < tiLe;
    var goc = null, raId = null, them = [];
    if (thanhCong) {
      // Trả thẳng vật gốc: giao dịch, bán được như thường và cộng dồn vào ô sẵn có (không chiếm thêm ô túi).
      goc = kho[Math.min(kho.length - 1, Math.floor(ctx.random() * kho.length))];
      raId = goc;
    }
    // Thất bại: dưới PHAM_NO_MAT_HET có TI_LE_GIU_NGUYEN_LIEU cơ hội chỉ mất linh thạch; từ Thiên phẩm mất cả nguyên liệu.
    var giuLai = !thanhCong && pham < PHAM_NO_MAT_HET && ctx.random() < TI_LE_GIU_NGUYEN_LIEU;
    // Thiên tượng (chỉ khi thành): Song phẩm (thêm 1 vật), Hoàn lượt (không tốn lượt), Hoàn phí (trả linh thạch).
    var tt = [];
    if (thanhCong) {
      var xs = thienTuong(cap);
      if (ctx.random() < xs.song) { tt.push('song'); them.push(kho[Math.min(kho.length - 1, Math.floor(ctx.random() * kho.length))]); }
      if (ctx.random() < xs.luot) tt.push('luot');
      if (ctx.random() < xs.phi) tt.push('phi');
    }

    // Đổi dữ liệu.
    nv.linhThach = linhThach - (tt.indexOf('phi') >= 0 ? 0 : phi);
    if (!giuLai) {
      for (var id2 in can) {
        if (!coKhoa(can, id2)) continue;
        nv.tuiDo[id2] = (Number(nv.tuiDo[id2]) || 0) - can[id2];
        if (nv.tuiDo[id2] <= 0) delete nv.tuiDo[id2];
      }
    }
    if (raId) nv.tuiDo[raId] = (Number(nv.tuiDo[raId]) || 0) + 1;
    them.forEach(function (x) { nv.tuiDo[x] = (Number(nv.tuiDo[x]) || 0) + 1; });
    d.luot = lt.luot - (tt.indexOf('luot') >= 0 ? 0 : 1);
    d.nam = lt.moc;
    d.pity = d.pity || {};
    var baiSau = thanhCong ? 0 : Math.min(PITY_CAN, baiTruoc + 1);
    if (thanhCong) delete d.pity[pham]; else d.pity[pham] = baiSau;
    d.tk = d.tk || { lan: 0, thanh: 0, bai: 0 };
    d.tk.lan++;
    if (thanhCong) d.tk.thanh++; else d.tk.bai++;
    d.tkPham = d.tkPham || {};
    var tp = d.tkPham[pham] = d.tkPham[pham] || [0, 0];
    tp[0]++; if (thanhCong) tp[1]++;
    tangSoLan(d);
    // Sổ thành tựu (xuyên kiếp): thành phẩm chính + món thêm của Song phẩm (metaGop → setMetaData).
    var so = thanhCong ? ghiSo(ctx, content, [raId].concat(them)) : { moi: [], bo: [], diem: 0 };

    var tenRa = raId ? (content.items.get(raId) || {}).ten : '';
    ghiNhatKy(d, run, 'vat', thanhCong
      ? tenLoai(loai) + ' ' + TEN_PHAM[pham] + ' → ' + tenRa + (them.length ? ' + ' + (content.items.get(them[0]) || {}).ten : '') +
        (baoDam ? ' (bảo đảm)' : '') + (tt.length ? ' · thiên tượng' : '') + (so.diem ? ' · 📜 +' + so.diem : '')
      : tenLoai(loai) + ' ' + TEN_PHAM[pham] + ': lò nổ' + (giuLai ? ', giữ nguyên liệu' : '') + ' · bại liền ' + baiSau + '/' + PITY_CAN, thanhCong, pham);
    MOD.log((thanhCong ? 'Dung hợp thành' + (baoDam ? ' (bảo đảm)' : '') + ': ' + tenRa
      : giuLai ? 'Lò nổ nhưng giữ được nguyên liệu'
      : 'Lò nổ, mất: ' + ids.map(function (x) { return (content.items.get(x) || {}).ten || x; }).join(', ')) +
      ' · phí ' + phi + ' linh thạch' + (tt.length ? ' · thiên tượng: ' + tt.join(', ') : ''));
    return {
      thanhCong: thanhCong, baoDam: baoDam, giuLai: giuLai, ra: raId, them: them, thienTuong: tt, goc: goc, loai: loai, pham: pham,
      phi: phi, tiLe: tiLe, vao: ids.slice(), he: he, nl: nl, demBai: baiSau, so: so
    };
  }

  function hanhDongDungHop(env, arg, ctx) {
    var d = layData(ctx);
    try {
      if (!env || !env.run || !env.run.nhanVat) return 'khong_tick';
      var ids = arg && Array.isArray(arg.ids) ? arg.ids.map(String) : [];
      var kq = luyenMotLo(env, ctx, d, ids, { he: arg && arg.he, nl: arg && arg.nl });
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
      var n = Math.max(1, Math.min(LUOT_TOI_DA + MUA_LUOT_TOI_DA, Math.floor(Number(arg && arg.so) || 1)));
      var ket = [], loi = '';
      for (var i = 0; i < n; i++) {
        var ids = layRe(nguyenLieuNhom(env.run.nhanVat, content, loai, pham), SO_NGUYEN_LIEU);
        if (ids.length < SO_NGUYEN_LIEU) { loi = 'Hết nguyên liệu sau ' + i + ' lò.'; break; }
        var kq = luyenMotLo(env, ctx, d, ids);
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

  // Luyện liên hoàn: khai lò nối tiếp từ phẩm đầu tới phẩm đích. Mỗi lò ưu tiên phẩm CAO NHẤT còn đủ 3 vật
  // (dưới phẩm đích), thành phẩm bậc dưới dùng tiếp làm nguyên liệu bậc trên. Dừng khi ra được vật phẩm đích,
  // hoặc hết lượt / nguyên liệu / linh thạch.
  function hanhDongLienHoan(env, arg, ctx) {
    var d = layData(ctx);
    try {
      if (!env || !env.run || !env.run.nhanVat) return 'khong_tick';
      var content = env.content || TT.content, nv = env.run.nhanVat;
      var loai = String(arg && arg.loai || '');
      var dau = Math.floor(Number(arg && arg.dau) || 0), dich = Math.floor(Number(arg && arg.dich) || 0);
      if (!TEN_LOAI[loai] || !BAC[dau] || dich <= dau || dich > PHAM_NGUYEN_LIEU_MAX + 1) {
        ghiKetQua(ctx, d, { loi: 'Phẩm đầu / phẩm đích không hợp lệ.' });
        return 'khong_tick';
      }
      var ket = [], loi = '', datDich = false, toiDa = LUOT_TOI_DA + MUA_LUOT_TOI_DA + 5;
      for (var i = 0; i < toiDa && !datDich; i++) {
        var ids = [];
        for (var p = dich - 1; p >= dau; p--) {
          ids = layRe(nguyenLieuNhom(nv, content, loai, p), SO_NGUYEN_LIEU);
          if (ids.length === SO_NGUYEN_LIEU) break;
        }
        if (ids.length < SO_NGUYEN_LIEU) { loi = i ? 'Hết nguyên liệu để luyện tiếp.' : 'Không đủ 3 vật cùng phẩm nào để bắt đầu.'; break; }
        var kq = luyenMotLo(env, ctx, d, ids);
        if (kq.loi) { loi = (i ? 'Dừng sau ' + i + ' lò: ' : '') + kq.loi; break; }
        ket.push(kq);
        if (kq.thanhCong && kq.pham + 1 >= dich) datDich = true;
      }
      ghiKetQua(ctx, d, ket.length ? { loat: ket, lienHoan: true, datDich: datDich, dich: dich, ghiChu: datDich ? '' : loi }
        : { loi: loi || 'Không khai được lò nào.' });
    } catch (e) {
      try { MOD.log('Lỗi khi luyện liên hoàn: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  // Thăng cấp lò (của kiếp này, 1.16.0): đủ số lần khai + linh thạch + 10 nguyên liệu phẩm của cấp mới.
  function nguyenLieuCapLo(nv, content, pham) {
    var ds = [];
    Object.keys(nv.tuiDo || {}).forEach(function (id) {
      var it = content.items.get(id);
      if (!it || it.loai !== 'nguyen_lieu' || phamCua(it) !== pham || lyDoCamVat(it)) return;
      var r = soRanh(nv, id);
      if (r > 0) ds.push({ id: id, it: it, ranh: r });
    });
    ds.sort(function (a, b) { return (Number(a.it.gia) || 0) - (Number(b.it.gia) || 0) || (a.id < b.id ? -1 : 1); });
    return ds;
  }
  function hanhDongThangCapLo(env, arg, ctx) {
    var d = layData(ctx);
    function loi(msg) { ghiKetQua(ctx, d, { loi: msg }); return 'khong_tick'; }
    try {
      var run = env && env.run, nv = run && run.nhanVat, content = (env && env.content) || TT.content;
      if (!run || !nv) return 'khong_tick';
      if (lyDoBan(run)) return loi(lyDoBan(run));
      var cap = capLoCua(d.lo), soLan = Number(d.lo.soLan) || 0;
      if (cap >= CAP_LO_MAX) return loi('Lò đã ở cấp cao nhất.');
      var dk = CAP_LO[cap + 1];
      if (soLan < dk.lan) return loi('Cần khai lò đủ ' + dk.lan + ' lần (hiện ' + soLan + ').');
      if (!duNgheLo(nv, dk.nghe)) {
        return loi('Cần nghề (đan, khí, phù, trận): ' + moTaNgheCan(dk.nghe) + ' trở lên (hiện: ' + moTaNgheCo(nv) + ').');
      }
      var linhThach = Number(nv.linhThach) || 0;
      if (linhThach < dk.phi) return loi('Thiếu ' + soDep(dk.phi - linhThach) + ' linh thạch.');
      var nl = layRe(nguyenLieuCapLo(nv, content, cap + 1), SO_NGUYEN_LIEU_CAP_LO);
      if (nl.length < SO_NGUYEN_LIEU_CAP_LO) return loi('Cần ' + SO_NGUYEN_LIEU_CAP_LO + ' nguyên liệu ' + TEN_PHAM[cap + 1] + ' (có ' + nl.length + ', món đã khóa không tính).');
      nv.linhThach = linhThach - dk.phi;
      var dem = demTheoId(nl);
      Object.keys(dem).forEach(function (id) {
        nv.tuiDo[id] = (Number(nv.tuiDo[id]) || 0) - dem[id];
        if (nv.tuiDo[id] <= 0) delete nv.tuiDo[id];
      });
      d.lo.capLo = cap + 1;
      ghiNhatKy(d, run, 'cap', 'Thăng cấp lò: ' + TEN_LO[cap] + ' → ' + TEN_LO[cap + 1], true, cap + 1);
      ghiKetQua(ctx, d, { capLo: cap + 1, phi: dk.phi, nguyenLieu: nl });
      MOD.log('Thăng cấp lò lên ' + TEN_LO[cap + 1] + '.');
    } catch (e) {
      try { MOD.log('Lỗi khi thăng cấp lò: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  // Mua thêm 1 lượt: 200 / 400 / 800 linh thạch trong cùng một năm, tối đa 3.
  function hanhDongMuaLuot(env, arg, ctx) {
    var d = layData(ctx);
    function loi(msg) { ghiKetQua(ctx, d, { loi: msg }); return 'khong_tick'; }
    try {
      var run = env && env.run, nv = run && run.nhanVat;
      if (!run || !nv) return 'khong_tick';
      if (lyDoBan(run)) return loi(lyDoBan(run));
      var nam = Math.floor(Number(run.nam) || 0), da = soDaMuaNam(d, nam);
      if (da >= MUA_LUOT_TOI_DA) return loi('Năm nay đã mua đủ ' + MUA_LUOT_TOI_DA + ' lượt.');
      var gia = giaMuaLuot(da), linhThach = Number(nv.linhThach) || 0;
      if (linhThach < gia) return loi('Thiếu ' + soDep(gia - linhThach) + ' linh thạch.');
      var lt = tinhLuot(d, run.nam);
      nv.linhThach = linhThach - gia;
      d.luot = lt.luot + 1;
      d.nam = lt.moc;
      d.muaLuot = { nam: nam, so: da + 1 };
      ghiNhatKy(d, run, 'mua', 'Mua thêm 1 lượt (' + soDep(gia) + ' linh thạch)', true, 0);
      ghiKetQua(ctx, d, { muaLuot: true, gia: gia, luot: d.luot });
    } catch (e) {
      try { MOD.log('Lỗi khi mua lượt: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  // Đổi điểm sổ thành tựu lấy 1 món chỉ khai bảo (tag chi_khai_bao). arg = { id }.
  // Điểm xuyên kiếp: tiêu = tăng diemDung (gộp lấy số lớn) nên tải lại trang không hồi điểm.
  function hanhDongDoiDiem(env, arg, ctx) {
    var d = layData(ctx);
    function loi(msg) { ghiKetQua(ctx, d, { loi: msg }); return 'khong_tick'; }
    try {
      var run = env && env.run, nv = run && run.nhanVat, content = (env && env.content) || TT.content;
      if (!run || !nv) return 'khong_tick';
      if (lyDoBan(run)) return loi(lyDoBan(run));
      var id = String(arg && arg.id || ''), it = id ? content.items.get(id) : null;
      if (!laDoiDuoc(it)) return loi('Món này không đổi điểm được.');
      var gia = GIA_DOI[phamCua(it)], m = metaGop(ctx), con = diemCon(m);
      if (con < gia) return loi('Thiếu ' + soDep(gia - con) + ' điểm.');
      nv.tuiDo = nv.tuiDo || {};
      nv.tuiDo[id] = (Number(nv.tuiDo[id]) || 0) + 1;
      m.diemDung = (Number(m.diemDung) || 0) + gia;
      ctx.setMetaData(m);
      ghiNhatKy(d, run, 'doi', 'Đổi điểm: ' + it.ten + ' (−' + soDep(gia) + ' điểm)', true, phamCua(it));
      MOD.log('Đổi ' + gia + ' điểm sổ lấy ' + it.ten + '.');
      ghiKetQua(ctx, d, { doiDiem: true, id: id, gia: gia, con: con - gia });
    } catch (e) {
      try { MOD.log('Lỗi khi đổi điểm: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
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
      if (demTheoId(ids)[ids[0]] > 1 || (ids.length > 1 && ids[0] === ids[1])) return loi('Phải là các con khác nhau.');
      var ds = Array.isArray(nv.familiars) ? nv.familiars : [];
      var cac = ids.map(function (id) { return ds.find(function (f) { return f && f.id === id; }); });
      if (cac.some(function (f) { return !f; })) return loi('Không tìm thấy con trong ngự linh đại.');
      var chinh = cac[0];
      for (var i = 1; i < cac.length; i++) {
        if (!cungGiong(chinh, cac[i])) return loi('Phải cùng loại, cùng huyết mạch.');
      }
      var apt = Math.round(Number(chinh.aptitude) || 1);
      var khongChinh = lyDoKhongLamChinh(chinh);
      if (khongChinh) return loi(khongChinh);
      var lt = tinhLuot(d, run.nam);
      if (lt.luot < 1) return loi('Hết lượt dung hợp. Mỗi năm hồi ' + LUOT_MOI_NAM + ' lượt.');
      var phi = PHI_NGU_LINH[apt] || PHI_NGU_LINH[PHI_NGU_LINH.length - 1];
      var linhThach = Number(nv.linhThach) || 0;
      if (linhThach < phi) return loi('Thiếu ' + soDep(phi - linhThach) + ' linh thạch.');

      var truoc = { aptitude: apt, realm: Number(chinh.realm) || 0, stage: Number(chinh.stage) || 0, exp: Number(chinh.exp) || 0 };
      var tenPhu = cac.slice(1).map(function (f) { return tenNguLinh(content, f); });
      var tiLe = Math.min(1, tiLeNgu(chinh) + thuongCapLo(capLoCua(d.lo)));
      // Pity theo bậc huyết mạch: lần trước bại ở bậc này thì lần này chắc chắn thành.
      var baoDam = coPityNgu(d, apt);
      var thanhCong = baoDam || ctx.random() < tiLe;
      // Bại: 50% giữ lại con hiến tế.
      var giuPhu = !thanhCong && ctx.random() < TI_LE_GIU_HIEN_TE;

      // Con hiến tế mất (trừ khi bại mà giữ được), gỡ như khi thả đi (ngự linh đại, khế vị, theo bên).
      if (!giuPhu) {
        for (var j = 1; j < cac.length; j++) {
          var bo = cac[j].id;
          nv.familiars = nv.familiars.filter(function (f) { return f.id !== bo; });
          if (nv.petSlot === bo) nv.petSlot = null;
          if (Array.isArray(nv.familiarSlots)) nv.familiarSlots = nv.familiarSlots.filter(function (x) { return x !== bo; });
        }
      }
      var matTuVi = 0;
      if (thanhCong) {
        // Thành: +1 huyết mạch, con chính không mất gì.
        chinh.aptitude = apt + 1;
      } else if (laLuyen(chinh)) {
        // Bại, khôi lỗi / thi / hồn: Hư hại như tiến hóa hỏng của game.
        chinh.injury = { level: Math.max(MUC_SUY_YEU, mucThuong(chinh)), healed: 0 };
      } else {
        // Bại, con sống: mất 30% tu vi một tiểu cảnh giới (không tụt kỳ).
        matTuVi = Math.min(Number(chinh.exp) || 0, tuViMatKhiBai(chinh));
        chinh.exp = Math.max(0, (Number(chinh.exp) || 0) - tuViMatKhiBai(chinh));
      }

      nv.linhThach = linhThach - phi;
      d.luot = lt.luot - 1;
      d.nam = lt.moc;
      d.tkNgu = (Number(d.tkNgu) || 0) + 1;
      if (!thanhCong) d.tkNguBai = (Number(d.tkNguBai) || 0) + 1;
      d.pityNgu = d.pityNgu || {};
      if (thanhCong) delete d.pityNgu[apt]; else d.pityNgu[apt] = true;
      tangSoLan(d);
      ghiNhatKy(d, run, 'ngu', tenNguLinh(content, chinh) + ': ' + tenHuyetMach(chinh, apt) +
        (thanhCong ? ' → ' + tenHuyetMach(chinh, apt + 1) : ' (bại)') + (baoDam ? ' · bảo đảm' : ''), thanhCong, apt);

      ghiKetQua(ctx, d, {
        nguLinh: true, thanhCong: thanhCong, baoDam: baoDam, tiLe: baoDam ? 1 : tiLe, apt: apt, id: chinh.id, ten: tenNguLinh(content, chinh), kind: chinh.kind,
        tenPhu: tenPhu, giuPhu: giuPhu, matTuVi: matTuVi, thuong: mucThuong(chinh), phi: phi, truoc: truoc,
        sau: { aptitude: chinh.aptitude, realm: chinh.realm, stage: chinh.stage, exp: Number(chinh.exp) || 0 }
      });
      MOD.log((thanhCong ? 'Dung hợp ngự linh thành: ' + tenNguLinh(content, chinh) + ' lên ' + tenHuyetMach(chinh)
        : 'Dung hợp ngự linh bại: ' + tenNguLinh(content, chinh)) +
        (giuPhu ? ', giữ lại ' : ', hiến tế ') + tenPhu.join(', '));
    } catch (e) {
      try { MOD.log('Lỗi khi dung hợp ngự linh: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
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

  // Hạ 1 tiểu cảnh giới (kỳ). Hết kỳ thì xuống giai dưới, đại viên mãn.
  function haTieuCanhGioi(f) {
    var r = Number(f.realm) || 0, s = Number(f.stage) || 0;
    if (s > 0) return { realm: r, stage: s - 1 };
    if (r > 0) return { realm: r - 1, stage: KY.length - 1 };
    return { realm: 0, stage: 0 };
  }

  // Thức ăn ngự linh hợp con chính: món cho_an có loại của con, phẩm ≥ giai con + 1 (luật cho ăn của game), rẻ nhất trước.
  function thucAnHop(nv, content, f) {
    var ds = [];
    Object.keys(nv.tuiDo || {}).forEach(function (id) {
      var it = content.items.get(id);
      if (!it || !it.cho_an || !Array.isArray(it.cho_an.loai) || it.cho_an.loai.indexOf(f.kind) < 0) return;
      if ((Number(it.pham_cap) || 0) < (Number(f.realm) || 0) + 1) return;
      var r = soRanh(nv, id);
      if (r > 0) ds.push({ id: id, it: it, ranh: r });
    });
    ds.sort(function (a, b) { return (Number(a.it.gia) || 0) - (Number(b.it.gia) || 0) || (a.id < b.id ? -1 : 1); });
    return ds;
  }

  // Món thức ăn sẽ dùng: theo lựa chọn của người chơi nếu hợp lệ (có trong dsAn, đủ số), không thì lấy món rẻ nhất.
  function chonThucAn(dsAn, chon) {
    if (Array.isArray(chon) && chon.length) {
      var ids = chon.map(String).slice(0, SO_THUC_AN_NUOT), can = demTheoId(ids);
      var hopLe = ids.length === SO_THUC_AN_NUOT && Object.keys(can).every(function (id) {
        var x = dsAn.filter(function (a) { return a.id === id; })[0];
        return x && x.ranh >= can[id];
      });
      if (hopLe) return ids;
    }
    return layRe(dsAn, SO_THUC_AN_NUOT);
  }

  function lyDoHienTeNuot(chinh, f) {
    if (!f || f.id === chinh.id) return 'Không thể tự nuốt chính mình.';
    if (f.kind !== chinh.kind) return 'Con hiến tế phải cùng loại (' + (TEN_LOAI_NGU[chinh.kind] || chinh.kind) + ').';
    if (aptCua(f) < aptCua(chinh) - 1) return 'Huyết mạch con hiến tế phải từ ' + tenHuyetMach(chinh, aptCua(chinh) - 1) + ' trở lên.';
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

  function hanhDongCanNuot(env, arg, ctx) {
    var d = layData(ctx);
    function loi(msg) { ghiKetQua(ctx, d, { loi: msg }); return 'khong_tick'; }
    try {
      var run = env && env.run, nv = run && run.nhanVat;
      var content = (env && env.content) || TT.content;
      if (!run || !nv) return 'khong_tick';
      if (lyDoBan(run)) return loi(lyDoBan(run));
      var ds = Array.isArray(nv.familiars) ? nv.familiars : [];
      var tim = function (id) { return ds.filter(function (f) { return f && f.id === String(id); })[0]; };
      var chinh = tim(arg && arg.chinh);
      if (!chinh) return loi('Không tìm thấy con chính.');
      if (mucThuong(chinh) > 0) return loi(tenNguLinh(content, chinh) + ' đang ' + tenThuong(chinh).toLowerCase() + ' (suy yếu), cần tu bổ trước.');
      var phuIds = arg && Array.isArray(arg.phu) ? arg.phu.map(String) : [];
      if (phuIds.length !== SO_HIEN_TE_NUOT || phuIds[0] === phuIds[1]) return loi('Cần đúng ' + SO_HIEN_TE_NUOT + ' con hiến tế khác nhau.');
      var cacPhu = phuIds.map(tim);
      for (var i = 0; i < cacPhu.length; i++) {
        if (!cacPhu[i]) return loi('Không tìm thấy con hiến tế.');
        var lp = lyDoHienTeNuot(chinh, cacPhu[i]);
        if (lp) return loi(lp);
      }
      var chon = arg && arg.chon || {};
      var opt = luaChonNuot(content, chinh, cacPhu).filter(function (o) { return o.loai === chon.loai && o.id === chon.id; })[0];
      if (!opt) return loi('Con hiến tế không có thứ này.');
      if (opt.lyDo) return loi(opt.lyDo);
      var boDi = '';
      if (opt.che === 'thay') {
        boDi = String(arg.thay || '');
        if (!thuCoTheBo(content, chinh, opt.loai).some(function (x) { return x.id === boDi; })) return loi('Chọn một thứ của con chính để bỏ.');
      }
      var lt = tinhLuot(d, run.nam);
      if (lt.luot < 1) return loi('Hết lượt dung hợp. Mỗi năm hồi ' + LUOT_MOI_NAM + ' lượt.');
      var apt = aptCua(chinh);
      var phi = PHI_NGU_LINH[apt] || PHI_NGU_LINH[PHI_NGU_LINH.length - 1];
      var linhThach = Number(nv.linhThach) || 0;
      if (linhThach < phi) return loi('Thiếu ' + soDep(phi - linhThach) + ' linh thạch.');
      var dsAn = thucAnHop(nv, content, chinh);
      var thucAn = chonThucAn(dsAn, arg && arg.thucAn);
      if (arg && Array.isArray(arg.thucAn) && arg.thucAn.length && thucAn.join() !== arg.thucAn.map(String).join()) {
        return loi('Món thức ăn đã chọn không còn hợp con hoặc không đủ trong túi.');
      }
      if (thucAn.length < SO_THUC_AN_NUOT) return loi('Cần ' + SO_THUC_AN_NUOT + ' món thức ăn ngự linh hợp con (phẩm từ ' + TEN_PHAM[Math.min(8, (Number(chinh.realm) || 0) + 1)] + ').');

      var truoc = { realm: Number(chinh.realm) || 0, stage: Number(chinh.stage) || 0 };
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
      // Hiến tế, thức ăn, linh thạch, lượt.
      var tenPhu = cacPhu.map(function (f) { return tenNguLinh(content, f); });
      phuIds.forEach(function (bo) {
        nv.familiars = nv.familiars.filter(function (f) { return f.id !== bo; });
        if (nv.petSlot === bo) nv.petSlot = null;
        if (Array.isArray(nv.familiarSlots)) nv.familiarSlots = nv.familiarSlots.filter(function (x) { return x !== bo; });
      });
      var demAn = demTheoId(thucAn);
      Object.keys(demAn).forEach(function (id) {
        nv.tuiDo[id] = (Number(nv.tuiDo[id]) || 0) - demAn[id];
        if (nv.tuiDo[id] <= 0) delete nv.tuiDo[id];
      });
      nv.linhThach = linhThach - phi;
      // Thành hay bại đều giảm 1 tiểu cảnh giới.
      var sau = haTieuCanhGioi(chinh);
      chinh.realm = sau.realm;
      chinh.stage = sau.stage;
      chinh.exp = 0;
      d.luot = lt.luot - 1;
      d.nam = lt.moc;
      d.tkNuot = (Number(d.tkNuot) || 0) + 1;
      tangSoLan(d);
      ghiNhatKy(d, run, 'nuot', tenNguLinh(content, chinh) + ' ' + (opt.che === 'nang' ? 'nâng ' : 'lấy ') +
        TEN_LOAI_THU[opt.loai].toLowerCase() + ' ' + tenThu(content, opt.loai, opt.id, opt.loai === 'trait' ? null : opt.bacMoi), true, apt);

      ghiKetQua(ctx, d, {
        canNuot: true, thanhCong: true, id: chinh.id, ten: tenNguLinh(content, chinh), tenPhu: tenPhu,
        loai: opt.loai, thu: opt.id, che: opt.che, bacCu: opt.bacCu, bacMoi: opt.bacMoi, boDi: boDi,
        phi: phi, thucAn: thucAn, truoc: truoc, sau: sau
      });
      MOD.log('Cắn nuốt: ' + tenNguLinh(content, chinh) + ' lấy ' + TEN_LOAI_THU[opt.loai].toLowerCase() + ' ' + tenThu(content, opt.loai, opt.id, opt.bacMoi) +
        (boDi ? ' (bỏ ' + boDi + ')' : '') + ', hiến tế ' + tenPhu.join(', '));
    } catch (e) {
      try { MOD.log('Lỗi khi cắn nuốt: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
      try { ghiKetQua(ctx, layData(ctx), { loi: 'Lò trục trặc: ' + loiCua(e) }); } catch (e3) { /* bỏ qua */ }
    }
    return 'khong_tick';
  }

  // Tẩy dòng xấu: con chính (không bị thương) + 1 con hiến tế cùng loại (huyết mạch bất kỳ) + phí theo huyết mạch
  // + 1 lượt. Luôn thành; dòng xấu bị xóa, con hiến tế mất, con chính giảm 1 tiểu cảnh giới.
  function lyDoHienTeTay(chinh, f) {
    if (!f || f.id === chinh.id) return 'Không thể dùng chính con chính.';
    if (f.kind !== chinh.kind) return 'Con hiến tế phải cùng loại (' + (TEN_LOAI_NGU[chinh.kind] || chinh.kind) + ').';
    return '';
  }
  function dongXauCua(f) { return (f.passives || []).filter(function (p) { return p && laDongXau(p.id); }); }
  function hanhDongTayDong(env, arg, ctx) {
    var d = layData(ctx);
    function loi(msg) { ghiKetQua(ctx, d, { loi: msg }); return 'khong_tick'; }
    try {
      var run = env && env.run, nv = run && run.nhanVat, content = (env && env.content) || TT.content;
      if (!run || !nv) return 'khong_tick';
      if (lyDoBan(run)) return loi(lyDoBan(run));
      var ds = Array.isArray(nv.familiars) ? nv.familiars : [];
      var tim = function (id) { return ds.filter(function (f) { return f && f.id === String(id); })[0]; };
      var chinh = tim(arg && arg.chinh), phu = tim(arg && arg.phu && arg.phu[0]);
      if (!chinh) return loi('Không tìm thấy con chính.');
      if (mucThuong(chinh) > 0) return loi(tenNguLinh(content, chinh) + ' đang ' + tenThuong(chinh).toLowerCase() + ' (suy yếu), cần tu bổ trước.');
      if (!phu) return loi('Không tìm thấy con hiến tế.');
      var lp = lyDoHienTeTay(chinh, phu);
      if (lp) return loi(lp);
      var dong = String(arg && arg.dong || '');
      if (!dongXauCua(chinh).some(function (p) { return p.id === dong; })) return loi('Con chính không có dòng xấu này.');
      var lt = tinhLuot(d, run.nam);
      if (lt.luot < 1) return loi('Hết lượt dung hợp. Mỗi năm hồi ' + LUOT_MOI_NAM + ' lượt.');
      var apt = aptCua(chinh), phi = PHI_NGU_LINH[apt] || PHI_NGU_LINH[PHI_NGU_LINH.length - 1];
      var linhThach = Number(nv.linhThach) || 0;
      if (linhThach < phi) return loi('Thiếu ' + soDep(phi - linhThach) + ' linh thạch.');

      var truoc = { realm: Number(chinh.realm) || 0, stage: Number(chinh.stage) || 0 };
      chinh.passives = (chinh.passives || []).filter(function (p) { return p.id !== dong; });
      var bo = phu.id, tenPhu = tenNguLinh(content, phu);
      nv.familiars = nv.familiars.filter(function (f) { return f.id !== bo; });
      if (nv.petSlot === bo) nv.petSlot = null;
      if (Array.isArray(nv.familiarSlots)) nv.familiarSlots = nv.familiarSlots.filter(function (x) { return x !== bo; });
      var sau = haTieuCanhGioi(chinh);
      chinh.realm = sau.realm; chinh.stage = sau.stage; chinh.exp = 0;
      nv.linhThach = linhThach - phi;
      d.luot = lt.luot - 1;
      d.nam = lt.moc;
      tangSoLan(d);
      ghiNhatKy(d, run, 'tay', tenNguLinh(content, chinh) + ' tẩy dòng ' + tenDong(dong), true, apt);
      ghiKetQua(ctx, d, { tayDong: true, id: chinh.id, ten: tenNguLinh(content, chinh), tenPhu: [tenPhu], dong: dong, phi: phi, truoc: truoc, sau: sau });
      MOD.log('Tẩy dòng ' + tenDong(dong) + ' cho ' + tenNguLinh(content, chinh) + ', hiến tế ' + tenPhu);
    } catch (e) {
      try { MOD.log('Lỗi khi tẩy dòng: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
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
        // Kiếp vừa hết: vẫn gộp bản sao (sổ, điểm, cài đặt) vào meta trước khi game lưu meta, kẻo tải lại rồi chết ngay thì mất / hồi điểm.
        try { var d0 = ctx.data(); if (d0 && d0.metaSao) dongBoMeta(ctx, saoChep(d0)); } catch (e0) { /* bỏ qua */ }
        return;
      }
      var d = ctx.data();
      // Lò theo kiếp (1.16.0): đặt d.lo TRƯỚC khi đồng bộ meta (kiếp đang dở lấy cấp cũ từ meta / metaSao một lần).
      var moi = layData(ctx), canLo = !(d && d.lo);
      if (d && d.metaSao) dongBoMeta(ctx, moi);   // nâng meta; moi là bản chép nên chỉ ghi lại dữ liệu kiếp khi cần (dưới)
      if (d && typeof d.nam === 'number' && d.moBan && !canLo) return;
      if (typeof moi.nam !== 'number') {
        moi.luot = LUOT_BAN_DAU;
        moi.nam = Math.floor(Number(env.run.nam) || 0);
      }
      if (!moi.moBan) {
        var so = moBanBienTheCu(env);
        if (so) MOD.log('Đã mở bán ' + so + ' loại vật "(Dung Lô)" của bản cũ.');
        moi.moBan = true;
      }
      ctx.setData(moi);
    } catch (e) {
      try { MOD.log('Lỗi khởi tạo lượt: ' + loiCua(e)); } catch (e2) { /* bỏ qua */ }
    }
  }

  /* ======================== Giao diện: tiện ích ======================== */

  var CSS = [
    '.vtdl{display:flex;flex-direction:column;gap:8px;font-size:calc(13px * var(--co-chu, 1));line-height:1.45;min-width:0;padding-bottom:6px}',
    '.vtdl-dau{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
    '.vtdl-dinh{flex:none;display:grid;place-items:center;width:42px;height:42px;font-size:27px;color:var(--chu-do);border:1px solid var(--vien-muc);border-radius:50%;background:radial-gradient(circle,var(--giay) 0,transparent 70%)}',
    '.vtdl-dinh.luyen{animation:vtdl-chay 1.6s ease-in-out infinite}',
    '@keyframes vtdl-chay{50%{box-shadow:0 0 10px 2px rgba(180,96,42,.45);color:var(--cam-do)}}',
    '.vtdl-tieu-de{flex:1 1 180px;min-width:0}',
    '.vtdl-tieu-de b{display:block;color:var(--chu-do);letter-spacing:.04em}',
    '.vtdl-chip{display:flex;flex-wrap:wrap;gap:4px 14px;flex:1 1 260px;align-items:center}',
    '.vtdl-chip>span{white-space:nowrap}',
    '.vtdl-chip .mod-kit-progress{flex:1 1 140px;min-width:120px}',
    '.vtdl-chip>.vtdl-hang-luot{display:flex;align-items:center;gap:4px;flex:1 1 170px;min-width:150px}',
    '.vtdl-hang-luot .mod-kit-progress{flex:1 1 auto;min-width:110px}',
    '.vtdl-nut-mua{flex:none;min-width:36px;min-height:36px;padding:0 8px;font-weight:700;line-height:1.4}',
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
    '.vtdl-tui{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:3px;padding:4px;border:1px solid var(--vien-hud);max-height:340px;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;align-content:start;min-height:110px}',
    '.vtdl-o{position:relative;display:block;min-width:0}',
    '.vtdl-o.mo .ui-item-tile{opacity:.6;filter:grayscale(.5)}',
    '.vtdl-o .ui-item-lock{z-index:1}',
    '.vtdl-ok{color:var(--ngoc-luc)}',
    '.vtdl-thieu{color:var(--chu-do)}',
    '.vtdl-vang{color:var(--vang-kim)}',
    '.vtdl-ly-do{text-align:center;color:var(--chu-do);font-size:.92em}',
    '.vtdl-nut-chinh{display:flex;justify-content:center}',
    '.vtdl-bang{width:100%;border-collapse:collapse;font-size:.92em}',
    '.vtdl-bang th,.vtdl-bang td{padding:2px 4px;border-bottom:1px solid var(--vien-trong);text-align:left}',
    '.vtdl-bang td:nth-child(n+2),.vtdl-bang th:nth-child(n+2){text-align:right}',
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
    // Lò theo cấp: màu phẩm của game (--pham-N), quầng sáng từ Thiên phẩm (cấp 5) trở lên như ô vật của game.
    '.vtdl-dinh-cap{color:var(--pc,var(--chu-do));border-color:color-mix(in srgb,var(--pc,var(--vien-muc)) 70%,transparent);background:radial-gradient(circle,color-mix(in srgb,var(--pc,var(--giay)) 22%,var(--giay)) 0,transparent 72%)}',
    '.vtdl-dinh-cap.to{width:64px;height:64px;font-size:40px;flex:none}',
    '.vtdl-dinh-cap:is(.cap-5,.cap-6,.cap-7){box-shadow:0 0 10px 1px color-mix(in srgb,var(--pc) 55%,transparent)}',
    '.vtdl-dinh-cap.cap-7{animation:vtdl-than 3s ease-in-out infinite}',
    '@keyframes vtdl-than{50%{box-shadow:0 0 18px 4px color-mix(in srgb,var(--pc) 70%,transparent)}}',
    '.vtdl-the-lo{display:flex;gap:12px;align-items:center;padding:10px;border:1px solid color-mix(in srgb,var(--pc,var(--vien-hud)) 60%,transparent);background:linear-gradient(90deg,color-mix(in srgb,var(--pc,#fff) 12%,transparent),rgba(255,255,255,.3) 70%)}',
    '.vtdl-the-lo>.vtdl-cot{flex:1;min-width:0}',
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
    '.vtdl-tui-an{max-height:200px;min-height:0}',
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
    // --- 1.14.0: đầu lò gọn, ⓘ bấm mở, màu tỉ lệ, chip, thanh dính đáy, thẻ xác nhận ---
    '.vtdl-hoi button,.vtdl-nut-mua button{min-width:36px;min-height:36px}',
    '.vtdl-dau-cot{display:flex;flex-direction:column;gap:4px;flex:1 1 auto;min-width:0}',
    '.vtdl-dau-hang{display:flex;align-items:center;gap:6px 10px;flex-wrap:wrap;min-width:0}',
    '.vtdl-dau-hang .vtdl-dinh{width:34px;height:34px;font-size:22px}',
    '.vtdl-dau-hang .mod-kit-progress{flex:1 1 120px;min-width:100px}',
    '.vtdl-ten-lo{font-weight:700;white-space:nowrap}',
    // Nút ⓘ tròn: phải thắng luật '.hud-khung button' của game (đệm 3px 9px, góc 1px, nền gradient).
    '.vtdl-i,.hud-khung button.vtdl-i{position:relative;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:18px;height:18px;min-width:0;min-height:0;margin:0 0 0 4px;padding:0;border:1px solid var(--vien-trong);border-radius:50%;background:transparent;box-shadow:none;color:var(--muc-nhat);font:italic 700 11px/1 Georgia,"Times New Roman",serif;text-align:center;cursor:pointer;vertical-align:middle;flex:none}',
    '.hud-khung button.vtdl-i:hover:not(:disabled){background:transparent;color:var(--chu-do);border-color:var(--chu-do)}',
    '.hud-khung button.vtdl-i:active:not(:disabled){transform:none;box-shadow:none}',
    // Hộp nhỏ/vừa của mod (xác nhận, kết quả, giới thiệu): cao theo nội dung thay vì 600px / gần cả màn hình như modal game.
    '.hud-khung.ui-modal.mod-kit-modal:not(.ui-modal-lg):has(.vtdl){height:auto}',
    '.vtdl-i::after{content:"";position:absolute;inset:-9px}',
    '.vtdl-i.mo,.hud-khung button.vtdl-i.mo{color:var(--chu-do);border-color:var(--chu-do)}',
    '.vtdl-giai{font-size:.9em;color:var(--muc-nhat);padding:4px 8px;margin:2px 0;border-left:2px solid var(--vang-kim);background:rgba(255,255,255,.3);white-space:pre-line}',
    '.vtdl-tl-cao{color:var(--ngoc-luc)}',
    '.vtdl-tl-vua{color:var(--vang-kim)}',
    '.vtdl-tl-thap{color:var(--cam-do)}',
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
    '.vtdl-hang-hoi{display:flex;align-items:center;justify-content:space-between;gap:6px 10px;flex-wrap:wrap;margin:10px 0 4px}',
    '.vtdl-nhom-hoi{display:flex;gap:4px;flex-wrap:wrap}.vtdl-nhom-hoi button{min-height:32px}',
    '.vtdl-xn-dau{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    '.vtdl-xn-dau img,.vtdl-xn-dau .vtdl-anh{width:44px;height:44px;object-fit:cover;border:1px solid var(--vien-trong);background:var(--giay);display:grid;place-items:center;color:var(--chu-do);font-size:22px}',
    '.vtdl-xn-ten{display:flex;flex-direction:column;gap:2px;min-width:0}',
    '.vtdl-xn-rui{display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;color:var(--chu-do)}',
    '.vtdl-xn-rui img,.vtdl-xn-rui .vtdl-anh{width:28px;height:28px;object-fit:cover;border:1px solid var(--chu-do);display:grid;place-items:center;font-size:14px}',
    '.vtdl-xn-phi{display:flex;align-items:center;gap:6px;flex-wrap:wrap;color:var(--muc-nhat)}',
    '.vtdl-tab-con>.ui-tabs{margin-bottom:4px}',
    // --- 1.16.0: thẻ Sổ (bộ + đổi điểm) ---
    '.vtdl-bo-hang{display:flex;align-items:center;gap:8px;width:100%;min-height:36px;min-width:0;text-align:left;cursor:pointer}',
    '.vtdl-bo-hang>.bnv-pham{flex:none;min-width:72px}',
    '.vtdl-bo-hang .mod-kit-progress,.vtdl-bo-hang .ui-progress{flex:1 1 auto;min-width:70px}',
    '.vtdl-bo-hang.mo{box-shadow:inset 0 0 0 1px var(--chu-do)}',
    '.vtdl-so-luoi{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:3px;padding:4px;border:1px solid var(--vien-trong)}',
    '.vtdl-so-o{display:block;min-width:0}',
    '.vtdl-so-o.chua{opacity:.3;filter:grayscale(1)}',
    '.vtdl-doi-luoi{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px}',
    '.vtdl-doi-o{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 4px;min-width:0;border:1px solid var(--vien-hud);background:rgba(255,255,255,.3)}',
    '.vtdl-doi-o.mo>span:first-child{opacity:.5;filter:grayscale(.6)}',
    '.vtdl-doi-o .vtdl-ten-o{font-size:.85em}',
    '.vtdl-doi-o button{min-height:36px;min-width:56px}',
    '@media (prefers-reduced-motion:reduce){.vtdl-dinh.luyen,.vtdl-dinh-cap.cap-7{animation:none}}',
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
  // Màu tỉ lệ theo mức: ≥ 80% xanh ngọc, 50-79% vàng kim, < 50% cam đỏ.
  function mauTiLe(x) { return x >= 0.8 ? 'vtdl-tl-cao' : x >= 0.5 ? 'vtdl-tl-vua' : 'vtdl-tl-thap'; }
  function soTiLe(doc, x, baoDam) {
    var s = el(doc, 'b', baoDam ? 'vtdl-tl-cao' : mauTiLe(x), baoDam ? '100%' : phanTram(x));
    if (baoDam) { s.appendChild(doc.createTextNode(' ')); s.appendChild(el(doc, 'span', 'vtdl-chip-nho vtdl-vang', '✦ bảo đảm')); }
    return s;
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
  function chipRuiRo(doc, text, title) { return chip(doc, '⚠ ' + text, 'vtdl-rui', title); }
  // Thiên tượng gọn: "✦ 2·2·3%" (Song phẩm · Hoàn lượt · Hoàn phí).
  function chuoiThienTuong(xs) {
    return '✦ ' + [xs.song, xs.luot, xs.phi].map(function (x) { return (Math.round(x * 1000) / 10).toString().replace('.', ','); }).join('·') + '%';
  }
  function giaiThienTuong(xs) {
    return 'Thiên tượng khi lò thành: Song phẩm ' + phanTramNho(xs.song) + ' (ra thêm 1 vật), Hoàn lượt ' + phanTramNho(xs.luot) + ', Hoàn phí ' + phanTramNho(xs.phi) + '.';
  }
  var GIAI_NO = 'Lò nổ: luôn mất phí và lượt. Nguyên liệu dưới ' + TEN_PHAM[PHAM_NO_MAT_HET] + ': ' + Math.round(TI_LE_GIU_NGUYEN_LIEU * 100) +
    '% giữ được, ' + (100 - Math.round(TI_LE_GIU_NGUYEN_LIEU * 100)) + '% mất cả; từ ' + TEN_PHAM[PHAM_NO_MAT_HET] + ': mất cả ' + SO_NGUYEN_LIEU +
    ' món. Bại ' + PITY_CAN + ' lần liền ở cùng phẩm thì lần sau chắc thành.';
  var GIAI_PHI = 'Phí = lớn hơn của: sàn theo phẩm, hoặc ' + Math.round(TI_LE_PHI_GIA * 100) + '% tổng giá ' + SO_NGUYEN_LIEU +
    ' món bỏ vào. Định hướng ×' + HE_SO_PHI_DINH_HUONG + ' / ×' + HE_SO_PHI_HAI_DINH_HUONG + '.';
  // Chip đếm bại liền "✦ Bại 1/2" (lò vật phẩm); null khi chưa bại.
  function chipDemBai(doc, n) {
    if (!n) return null;
    return chip(doc, '✦ Bại ' + Math.min(n, PITY_CAN) + '/' + PITY_CAN, 'vtdl-vang', 'Bại ' + PITY_CAN + ' lần liền ở phẩm này thì lần sau chắc thành.');
  }
  // Chip sổ thành tựu trong hộp kết quả: "📜 Mới +8", "📜 Đủ bộ +60".
  function chipSo(doc, so, gon) {
    var r = [];
    if (!so) return r;
    (so.moi || []).forEach(function (x) {
      var c = chip(doc, gon ? '📜 +' + x.diem : '📜 Mới +' + x.diem, 'vtdl-ok', 'Món mới vào sổ: ' + ((TT.content.items.get(x.id) || {}).ten || x.id));
      r.push(c);
    });
    (so.bo || []).forEach(function (b) {
      r.push(chip(doc, '📜 Đủ bộ +' + b.diem, 'vtdl-vang', 'Đủ bộ ' + tenLoai(b.loai).toLowerCase() + ' ' + TEN_PHAM[b.pham] + ': thưởng ' + b.diem + ' điểm'));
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
  var XN_MO = false;   // đang mở 1 hộp xác nhận: bấm đúp nút không mở hộp thứ 2
  // Mức hỏi xác nhận (cài trong thẻ Lò, xuyên kiếp): 0 Luôn hỏi · 1 Chỉ khi mất đồ (mặc định) · 2 Ít hỏi.
  // Mỗi loại thao tác có ngưỡng: hỏi khi ngưỡng > mức. Ngưỡng 3 = luôn hỏi (mất ngự linh, thăng lò).
  var NGUONG_HOI = { khai: 1, mua: 1, loat: 2, lien: 2, ngu: 3, nuot: 3, tay: 3, thang: 3, doi: 3 };   // doi: đổi điểm sổ, luôn hỏi
  var TEN_MUC_HOI = ['Luôn hỏi', 'Khi mất đồ', 'Ít hỏi'];
  var mucHoiTam = null;   // chọn khi chưa vào kiếp (chưa lưu được)
  function mucHoi() {
    if (mucHoiTam !== null) return mucHoiTam;
    var x = metaHienTai().xacNhan;
    return typeof x === 'number' ? x : 1;
  }
  function datMucHoi(muc) {
    if (!trangThai()) { mucHoiTam = muc; return; }
    mucHoiTam = null;
    try { TT.game.modAction(MOD_ID, 'cai_dat', { xacNhan: muc }); } catch (e) { MOD.log('Không lưu được cài đặt: ' + loiCua(e)); }
  }
  function xacNhanThe(o) {
    if (o.loai && (NGUONG_HOI[o.loai] || 3) <= mucHoi()) return Promise.resolve(true);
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
  function xnPhi(doc, k, phi, them) {
    var r = el(doc, 'div', 'vtdl-xn-phi');
    r.appendChild(el(doc, 'span', null, 'Phí'));
    if (phi) r.appendChild(k('price', { amount: phi }));
    (them || []).forEach(function (t) { if (t) r.appendChild(t.nodeType ? t : el(doc, 'span', null, '· ' + t)); });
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
        ve({ doc: doc, k: k, veLai: chay });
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
  // Dòng nhắc bảo đảm: "✦ Lần sau Huyền phẩm: 100%".
  function dongBaoDam(doc, ten) {
    var p = el(doc, 'div', 'vtdl-hang-chip');
    p.appendChild(chip(doc, '✦ Lần sau ' + ten + ': 100%', 'vtdl-vang', 'Lò đã ghi nhớ: lần kế ở bậc này chắc chắn thành.'));
    return p;
  }
  // Sau 1 lò vật phẩm nổ: đủ PITY_CAN lần bại liền → "Lần sau 100%", chưa đủ → "✦ Bại 1/2".
  // Kết quả của bản cũ (không có demBai) coi như đã đủ (luật cũ: bại 1 lần là bảo đảm).
  function dongSauBai(doc, kq) {
    var n = kq.demBai == null ? PITY_CAN : kq.demBai;
    if (n >= PITY_CAN) return dongBaoDam(doc, TEN_PHAM[kq.pham]);
    var p = el(doc, 'div', 'vtdl-hang-chip');
    p.style.justifyContent = 'center';
    p.appendChild(chipDemBai(doc, n));
    return p;
  }

  function moKetQua(kq) {
    var content = TT.content;
    if (kq.thanhCong) {
      var it = content.items.get(kq.ra);
      hopKetQua({
        title: kq.baoDam ? 'Thành công · bảo đảm' : 'Thành công',
        nut: 'Thu vào túi',
        mount: function (w, k, doc) {
          var ttEl = khoiThienTuong(doc, kq);
          if (ttEl) w.appendChild(ttEl);
          var the = el(doc, 'div', 'vtdl-kq-the');
          if (it) the.appendChild(k('itemCard', { id: kq.ra }));
          (kq.them || []).forEach(function (x) { if (content.items.has(x)) the.appendChild(k('itemCard', { id: x })); });
          w.appendChild(the);
          var hp = el(doc, 'div', 'vtdl-hang-chip');
          hp.appendChild(chip(doc, '◈ −' + soDep((kq.thienTuong || []).indexOf('phi') >= 0 ? 0 : kq.phi)));
          if (kq.he) hp.appendChild(chip(doc, 'Hệ ' + (TEN_HE[kq.he] || kq.he)));
          chipSo(doc, kq.so).forEach(function (c) { hp.appendChild(c); });
          w.appendChild(hp);
        }
      });
    } else {
      hopKetQua({
        title: kq.giuLai ? 'Lò nổ · giữ nguyên liệu' : 'Lò nổ',
        nut: 'Đành vậy',
        mount: function (w, k, doc) {
          var mat = el(doc, 'div', 'vtdl-mat'), dem = demTheoId(kq.vao || []);
          Object.keys(dem).forEach(function (id) { mat.appendChild(oIconDem(doc, k, id, dem[id], 32)); });
          w.appendChild(mat);
          var hp = el(doc, 'div', 'vtdl-hang-chip');
          hp.style.justifyContent = 'center';
          hp.appendChild(kq.giuLai ? chip(doc, '✓ Còn nguyên liệu', 'vtdl-ok') : chipRuiRo(doc, 'Mất ' + SO_NGUYEN_LIEU + ' nguyên liệu'));
          hp.appendChild(chip(doc, '◈ −' + soDep(kq.phi)));
          w.appendChild(hp);
          w.appendChild(dongSauBai(doc, kq));
        }
      });
    }
  }

  // Khung thiên tượng trong hộp kết quả (Song phẩm / Hoàn lượt / Hoàn phí).
  var TEN_THIEN_TUONG = { song: 'Song phẩm · +1 vật', luot: 'Hoàn lượt', phi: 'Hoàn phí' };
  function khoiThienTuong(doc, kq) {
    var tt = kq && kq.thienTuong;
    if (!tt || !tt.length) return null;
    var w = el(doc, 'div', 'vtdl-khung vtdl-thien-tuong');
    w.appendChild(el(doc, 'b', null, '✦ Thiên tượng ✦'));
    tt.forEach(function (x) { w.appendChild(el(doc, 'div', null, TEN_THIEN_TUONG[x] || x)); });
    return w;
  }

  function moKetQuaLoat(kq) {
    var content = TT.content;
    var thanh = kq.loat.filter(function (x) { return x.thanhCong; }).length;
    hopKetQua({
      title: (kq.lienHoan ? (kq.datDich ? 'Đạt ' + TEN_PHAM[kq.dich] + ' · ' : 'Liên hoàn dừng · ') : '') +
        kq.loat.length + ' lò · ✓' + thanh + ' ✗' + (kq.loat.length - thanh),
      size: 'md',
      mount: function (w, k, doc) {
        var ds = el(doc, 'div', 'vtdl-ds-kq'), tongPhi = 0, tongDiem = 0;
        kq.loat.forEach(function (x, i) {
          var r = el(doc, 'div');
          r.appendChild(el(doc, 'b', 'hud-phu', '#' + (i + 1)));
          if (x.thanhCong) {
            if (content.items.has(x.ra)) r.appendChild(k('itemIcon', { id: x.ra, size: 24 }));
            r.appendChild(el(doc, 'span', 'bnv-pham pham-' + (x.pham + 1), (content.items.get(x.ra) || {}).ten || x.ra));
            if (x.baoDam) r.appendChild(chip(doc, '✦', 'vtdl-vang', 'Bảo đảm'));
            (x.them || []).forEach(function (y) {
              if (content.items.has(y)) r.appendChild(k('itemIcon', { id: y, size: 24 }));
              r.appendChild(el(doc, 'span', 'bnv-pham pham-' + (x.pham + 1), '+ ' + ((content.items.get(y) || {}).ten || y)));
            });
            if (x.thienTuong && x.thienTuong.length) {
              r.appendChild(chip(doc, '✦ ' + x.thienTuong.map(function (t) { return { song: 'Song phẩm', luot: 'Hoàn lượt', phi: 'Hoàn phí' }[t]; }).join(', '), 'vtdl-vang'));
            }
            chipSo(doc, x.so, true).forEach(function (c) { r.appendChild(c); });
          } else {
            r.appendChild(x.giuLai ? chip(doc, 'Nổ · giữ NL', 'vtdl-vang', 'Lò nổ, nguyên liệu còn nguyên') : chipRuiRo(doc, 'Nổ · mất NL', 'Lò nổ, mất ' + SO_NGUYEN_LIEU + ' nguyên liệu'));
            if (x.demBai != null && x.demBai < PITY_CAN) r.appendChild(chipDemBai(doc, x.demBai));
          }
          var phiThat = x.thienTuong && x.thienTuong.indexOf('phi') >= 0 ? 0 : x.phi;
          tongPhi += phiThat;
          if (x.so) tongDiem += x.so.diem || 0;
          r.appendChild(el(doc, 'span', 'hud-phu', '◈ ' + soDep(phiThat)));
          ds.appendChild(r);
        });
        w.appendChild(ds);
        var hp = el(doc, 'div', 'vtdl-hang-chip');
        hp.appendChild(chip(doc, '◈ −' + soDep(tongPhi)));
        if (tongDiem) hp.appendChild(chip(doc, '📜 +' + soDep(tongDiem) + ' điểm', 'vtdl-ok', 'Điểm sổ thành tựu kiếm được ở loạt này'));
        w.appendChild(hp);
        if (kq.ghiChu) w.appendChild(el(doc, 'p', 'hud-phu', kq.ghiChu));
        var cuoi = kq.loat[kq.loat.length - 1];
        if (cuoi && !cuoi.thanhCong) w.appendChild(dongSauBai(doc, cuoi));
      }
    });
  }

  function moKetQuaNgu(kq) {
    hopKetQua({
      title: kq.thanhCong ? 'Huyết mạch thăng hoa' : 'Dung hợp thất bại',
      nut: 'Đã rõ',
      mount: function (w, k, doc) {
        var gia = { kind: kq.kind, aptitude: kq.truoc.aptitude };
        var st = trangThai(), f = st && (st.run.nhanVat.familiars || []).find(function (x) { return x.id === kq.id; });
        if (f) gia = f;
        var k1 = el(doc, 'div', 'vtdl-khung');
        k1.appendChild(dong(doc, kq.ten, kq.thanhCong
          ? truocSau(doc, nhanHuyetMach(doc, gia, kq.truoc.aptitude), nhanHuyetMach(doc, gia, kq.sau.aptitude), true)
          : hangTag(doc, nhanHuyetMach(doc, gia, kq.truoc.aptitude), el(doc, 'span', 'hud-phu', 'giữ nguyên'))));
        if (kq.matTuVi > 0) k1.appendChild(dong(doc, 'Tu vi', el(doc, 'span', 'vtdl-thieu', '−' + soDep(kq.matTuVi))));
        k1.appendChild(dong(doc, 'Tỉ lệ', soTiLe(doc, kq.tiLe, kq.baoDam)));
        k1.appendChild(dong(doc, 'Phí', '◈ ' + soDep(kq.phi)));
        w.appendChild(k1);
        if (!kq.thanhCong && kq.thuong > 0) w.appendChild(xnRuiRo(doc, (f ? tenThuong(f) : THUONG_LUYEN[MUC_SUY_YEU]) + ' · cần tu bổ'));
        if ((kq.tenPhu || []).length) {
          if (kq.giuPhu) w.appendChild(dong(doc, 'Giữ lại', el(doc, 'span', 'vtdl-ok', kq.tenPhu.join(', '))));
          else w.appendChild(xnRuiRo(doc, 'Đã mất: ' + kq.tenPhu.join(', ')));
        }
        if (!kq.thanhCong) {
          var a = kq.apt || kq.truoc.aptitude;
          w.appendChild(dongBaoDam(doc, laLuyen(gia) ? 'Chất luyện ' + CHAT_LUYEN[a] : HUYET_MACH[a]));
        }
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
      if (q && chuThuong(x.it.ten).indexOf(q) < 0) return false;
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
  function lyDoChan(st, luot, content) {
    if (!st) return 'Chưa vào kiếp nào.';
    var run = st.run, nv = run.nhanVat;
    if (lyDoBan(run)) return lyDoBan(run);
    if (luot < 1) return 'Hết lượt. Mỗi năm hồi ' + LUOT_MOI_NAM + ' lượt.';
    var lo = loHienTai(content);
    if (!lo) return 'Bấm vật trong túi để bỏ vào lò.';
    if (UI.lo.length < SO_NGUYEN_LIEU) return 'Cần đủ ' + SO_NGUYEN_LIEU + ' nguyên liệu (còn thiếu ' + (SO_NGUYEN_LIEU - UI.lo.length) + ').';
    var canCG = yeuCauCanhGioi(lo.pham + 1);
    if ((Number(nv.canhGioi) || 0) < canCG) return 'Cảnh giới chưa đủ: cần ' + tenCanhGioi(canCG) + '.';
    var lt = Number(nv.linhThach) || 0;
    var phi = phiLoVat(content, lo.pham);
    if (lt < phi) return 'Thiếu ' + soDep(phi - lt) + ' linh thạch.';
    if (!khoThanhPham(content, lo.loai, lo.pham + 1, UI.he, UI.nl).length) return 'Thiên địa chưa có ' + tenLoai(lo.loai).toLowerCase() + ' ' + TEN_PHAM[lo.pham + 1] + (UI.he ? ' hệ ' + TEN_HE[UI.he] : '') + (UI.nl ? ' ngự ' + TEN_NGU_LINH_DH[UI.nl] : '') + ' để thành hình.';
    return '';
  }
  // Dữ liệu xuyên kiếp gộp (cài đặt, sổ), cấp lò của kiếp, phí / tỉ lệ lò vật phẩm theo định hướng và cấp lò.
  // Ghi nhớ theo tham chiếu (meta, bản sao trong kiếp): mod luôn ghi object mới nên đổi dữ liệu là đổi tham chiếu.
  // Kết quả chỉ để ĐỌC (sổ có thể ~1.600 khóa, gộp lại mỗi lần vẽ thì tốn).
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
  // Lò của kiếp đang chơi (1.16.0): chưa vào kiếp → lò Phàm.
  function loKiepHienTai() {
    try {
      var st = TT.state();
      if (!st || !st.run) return { capLo: 1, soLan: 0 };
      var d = st.run.modData && st.run.modData[MOD_ID], m = st.meta && st.meta.modData && st.meta.modData[MOD_ID];
      return loCuaData(d, m);
    } catch (e) { return { capLo: 1, soLan: 0 }; }
  }
  function capLoHienTai() { return capLoCua(loKiepHienTai()); }
  // Phí lò đơn đang xếp (UI.lo) theo định hướng đang chọn: cùng công thức với hành động (phiLo).
  function phiLoVat(content, pham) { return phiLo(content, UI.lo, pham, UI.he, UI.nl); }
  function tiLeLoVat(pham) { return Math.min(1, BAC[pham].tiLe + thuongCapLo(capLoHienTai())); }
  function tiLeNguLo(f) { return Math.min(1, tiLeNgu(f) + thuongCapLo(capLoHienTai())); }

  function khaiLo(veLai) {
    var lo = loHienTai(TT.content);
    if (!trangThai() || !lo) return;
    var ids = UI.lo.slice(), he = UI.he, nl = UI.nl, phi = phiLoVat(TT.content, lo.pham);
    var data0 = docData(trangThai().run), bai = demBai(data0, lo.pham);
    var baoDam = coPity(data0, lo.pham), tiLe = tiLeLoVat(lo.pham);
    xacNhanThe({
      loai: 'khai', title: 'Khai lò?', ok: 'Khai lò',
      mount: function (w, k, doc) {
        var vao = el(doc, 'div', 'vtdl-mat'), dem = demTheoId(ids);
        Object.keys(dem).forEach(function (id) { vao.appendChild(oIconDem(doc, k, id, dem[id], 32)); });
        var ra = el(doc, 'span');
        ra.appendChild(nhanPham(doc, lo.pham + 1));
        ra.appendChild(doc.createTextNode(' ' + tenLoai(lo.loai).toLowerCase() + (he ? ' · hệ ' + TEN_HE[he] : '')));
        w.appendChild(xnDau(doc, vao, truocSau(doc, nhanPham(doc, lo.pham), ra, true), null));
        var hs = el(doc, 'div', 'vtdl-hang-chip');
        hs.appendChild(theSo(doc, soTiLe(doc, tiLe, baoDam), 'Tỉ lệ'));
        if (!baoDam && bai) hs.appendChild(chipDemBai(doc, bai));
        w.appendChild(hs);
        if (!baoDam) {
          w.appendChild(xnRuiRo(doc, lo.pham >= PHAM_NO_MAT_HET ? 'Nổ: mất cả ' + SO_NGUYEN_LIEU + ' nguyên liệu'
            : 'Nổ: ' + Math.round(tiLeMatNl(lo.pham) * 100) + '% mất ' + SO_NGUYEN_LIEU + ' nguyên liệu'));
        }
        w.appendChild(xnPhi(doc, k, phi, ['1 lượt', he || nl ? '×' + heSoDinhHuong(he, nl) + ' định hướng' : '']));
      }
    }).then(function (dongY) {
      if (!dongY) return;
      try {
        var kq = goiHanhDong('dung_hop', { ids: ids, he: he, nl: nl });
        if (!kq) return;
        UI.lo = [];
        veLai();
        moKetQua(kq);
      } catch (e) {
        MOD.log('Lỗi khi khai lò: ' + loiCua(e));
        MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.');
      }
    });
  }

  var GIAI_BANG = 'Mỗi lò ' + SO_NGUYEN_LIEU + ' vật cùng loại, cùng phẩm. Tỉ lệ đã cộng thưởng cấp lò. "Phí từ" là sàn; ' + GIAI_PHI + ' ' + GIAI_NO +
    '\nKhông nhận: vật đã khóa, đang lắp / trang bị, Lệnh bài, Nghịch Thiên, dị bảo.';
  // moRong: hiện chú thích thành chữ (hộp Giới thiệu); mặc định để trong ⓘ.
  function bangTiLe(h, moRong) {
    var d2 = h.ownerDocument, st = trangThai(), data = st && docData(st.run);
    var t = el(d2, 'table', 'vtdl-bang'), tr = el(d2, 'tr');
    ['Phẩm', 'Tỉ lệ', 'Phí từ', 'Nổ mất', 'Cảnh giới'].forEach(function (s) { tr.appendChild(el(d2, 'th', null, s)); });
    t.appendChild(tr);
    for (var p2 = 1; p2 <= PHAM_NGUYEN_LIEU_MAX; p2++) {
      var r = el(d2, 'tr'), c1 = el(d2, 'td');
      c1.appendChild(nhanPham(d2, p2));
      c1.appendChild(d2.createTextNode(' → '));
      c1.appendChild(nhanPham(d2, p2 + 1));
      r.appendChild(c1);
      var c2 = el(d2, 'td'), bai = demBai(data, p2);
      c2.appendChild(soTiLe(d2, tiLeLoVat(p2), coPity(data, p2)));
      if (bai && bai < PITY_CAN) { c2.appendChild(d2.createTextNode(' ')); c2.appendChild(chipDemBai(d2, bai)); }
      r.appendChild(c2);
      r.appendChild(el(d2, 'td', null, soDep(BAC[p2].phi)));
      r.appendChild(el(d2, 'td', p2 >= PHAM_NO_MAT_HET ? 'vtdl-thieu' : null, phanTram(tiLeMatNl(p2))));
      r.appendChild(el(d2, 'td', null, tenCanhGioi(yeuCauCanhGioi(p2 + 1))));
      t.appendChild(r);
    }
    h.appendChild(t);
    if (moRong) h.appendChild(el(d2, 'p', 'hud-phu', GIAI_BANG));
    else h.appendChild(tieuDeI(d2, '', GIAI_BANG));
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
    var chonLoai = k(null, 'select', {
      value: UI.loai, options: [{ value: TAT_CA, label: 'Tất cả loại' }],
      onChange: function (v) { UI.loai = v; veTui(); }
    });
    loc.appendChild(chonLoai);
    var phamOpts = [{ value: TAT_CA, label: 'Tất cả bậc' }];
    for (var p = 1; p <= 8; p++) phamOpts.push({ value: String(p), label: TEN_PHAM[p] });
    loc.appendChild(k(null, 'select', { value: UI.pham, options: phamOpts, onChange: function (v) { UI.pham = v; veTui(); } }));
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

    goc.appendChild(k(null, 'collapse', {
      title: 'Bảng tỉ lệ', open: UI.moBang,
      onToggle: function (mo) { UI.moBang = !!mo; },
      mount: function (h) { bangTiLe(h); }
    }));
    var oThongKe = el(doc, 'div');
    goc.appendChild(oThongKe);

    function veLoVaThienCo(st, lt) {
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
      var nv = st.run.nhanVat, data = docData(st.run);
      // Bỏ định hướng hệ nếu lò đổi sang loại / phẩm không có vật của hệ đó.
      if (UI.he && (!hienTai || !khoThanhPham(content, hienTai.loai, hienTai.pham + 1, UI.he, UI.nl).length)) UI.he = '';
      if (UI.nl && (!hienTai || !coDinhHuongNl(hienTai.loai) || !khoThanhPham(content, hienTai.loai, hienTai.pham + 1, UI.he, UI.nl).length)) UI.nl = '';
      var lyDo = lyDoChan(st, lt.luot, content);
      if (!hienTai) {
        oThienCo.appendChild(k('lo', 'empty', { text: 'Chọn vật trong túi' }));
      } else {
        var phamRa = hienTai.pham + 1, kho = khoThanhPham(content, hienTai.loai, phamRa, UI.he, UI.nl);
        var baoDam = coPity(data, hienTai.pham), bai = demBai(data, hienTai.pham), capLo = capLoHienTai(), phiVat = phiLoVat(content, hienTai.pham);
        var tiLe = tiLeLoVat(hienTai.pham);
        // Thẻ chỉ số: tỉ lệ (màu theo mức) + phí.
        var hs = el(doc, 'div', 'vtdl-hang-chip');
        hs.appendChild(theSo(doc, soTiLe(doc, tiLe, baoDam), 'Tỉ lệ', baoDam ? 'Bại ' + PITY_CAN + ' lần liền ở phẩm này: lần này chắc chắn thành.'
          : 'Gốc ' + phanTram(BAC[hienTai.pham].tiLe) + (capLo > 1 ? ', lò ' + TEN_LO[capLo] + ' +' + Math.round(thuongCapLo(capLo) * 100) + '%' : '') +
            '. Bại liền ' + bai + '/' + PITY_CAN + '.'));
        var phiNode = el(doc, 'span', (Number(nv.linhThach) || 0) >= phiVat ? null : 'vtdl-thieu');
        if (UI.lo.length < SO_NGUYEN_LIEU) phiNode.appendChild(el(doc, 'span', 'hud-phu', '≥ '));
        phiNode.appendChild(k('lo', 'price', { amount: phiVat }));
        var giaNl = tongGiaNl(content, UI.lo), sanPhi = BAC[hienTai.pham].phi;
        hs.appendChild(theSo(doc, phiNode, UI.he || UI.nl ? 'Phí ×' + heSoDinhHuong(UI.he, UI.nl) : 'Phí',
          'Sàn ' + soDep(sanPhi) + ' · ' + Math.round(TI_LE_PHI_GIA * 100) + '% giá NL (' + soDep(giaNl) + ') = ' + soDep(Math.round(TI_LE_PHI_GIA * giaNl)) + '.\n' + GIAI_PHI));
        oThienCo.appendChild(hs);
        var tc = el(doc, 'div', 'vtdl-khung');
        var raNode = el(doc, 'span');
        raNode.appendChild(nhanPham(doc, hienTai.pham));
        raNode.appendChild(el(doc, 'span', 'vtdl-mui', ' → '));
        raNode.appendChild(nhanPham(doc, phamRa));
        raNode.appendChild(doc.createTextNode(' ' + tenLoai(hienTai.loai).toLowerCase()));
        tc.appendChild(dong(doc, 'Thành phẩm', raNode, kho.length + ' món có thể ra' + (UI.he || UI.nl ? ' (' + [UI.he ? 'hệ ' + TEN_HE[UI.he] : '', UI.nl ? 'ngự ' + TEN_NGU_LINH_DH[UI.nl] : ''].filter(Boolean).join(', ') + ')' : ', ngẫu nhiên') +
          '. Thành phẩm là vật thường, giao dịch được, cộng dồn vào ô sẵn có. Kết quả gắn với thiên cơ của kiếp, nạp lại không đổi.'));
        var canCG = yeuCauCanhGioi(phamRa), duCG = (Number(nv.canhGioi) || 0) >= canCG;
        if (canCG > 0 || !duCG) tc.appendChild(dong(doc, 'Cảnh giới', el(doc, 'span', duCG ? 'vtdl-ok' : 'vtdl-thieu', (duCG ? '✓ ' : '✗ ') + tenCanhGioi(canCG))));
        var chipHang = el(doc, 'div', 'vtdl-hang-chip');
        if (!baoDam) chipHang.appendChild(chipRuiRo(doc, chuoiNo(hienTai.pham), GIAI_NO));
        if (!baoDam && bai) chipHang.appendChild(chipDemBai(doc, bai));
        var xsTT = thienTuong(capLo);
        chipHang.appendChild(chip(doc, chuoiThienTuong(xsTT), 'vtdl-vang', giaiThienTuong(xsTT)));
        var boSo = khoThanhPham(content, hienTai.loai, phamRa), soMeta = metaHienTai().so;
        var daGhi = boSo.filter(function (x) { return coTrongSo(soMeta, x); }).length;
        if (boSo.length) chipHang.appendChild(chip(doc, '📜 ' + daGhi + '/' + boSo.length, daGhi >= boSo.length ? 'vtdl-ok' : null,
          'Sổ: món của bộ này đã ra từ lò. Món mới +' + (DIEM_SO[phamRa] || 0) + ' điểm, đủ bộ +' + diemBo(boSo.length, phamRa) + '.'));
        var iChip = nutI(doc, (baoDam ? '' : GIAI_NO + '\n') + giaiThienTuong(xsTT));
        chipHang.appendChild(iChip.nut);
        tc.appendChild(chipHang);
        tc.appendChild(iChip.hop);
        oThienCo.appendChild(tc);
        // Định hướng thành phẩm theo hệ (phí ×2).
        var demHe = demTheoHe(content, hienTai.loai, phamRa, UI.nl);
        var dsHe = Object.keys(TEN_HE).filter(function (h) { return demHe[h]; });
        if (dsHe.length) {
          var hangHe = el(doc, 'div', 'vtdl-hang');
          hangHe.style.justifyContent = 'flex-start';
          hangHe.appendChild(el(doc, 'span', 'hud-phu', 'Hệ'));
          hangHe.appendChild(k('lo', 'select', {
            value: UI.he || TAT_CA,
            options: [{ value: TAT_CA, label: 'Ngẫu nhiên', hint: 'phí thường' }].concat(dsHe.map(function (h) {
              return { value: h, label: 'Hệ ' + TEN_HE[h], hint: demHe[h] + ' món · phí ×' + heSoDinhHuong(h, UI.nl) };
            })),
            onChange: function (v) { UI.he = v === TAT_CA ? '' : v; veDong(); }
          }));
          oThienCo.appendChild(hangHe);
        }
        // Định hướng ngự linh (chỉ công pháp, pháp khí): phí ×2, cùng Hệ thì ×3.
        if (coDinhHuongNl(hienTai.loai)) {
          var demNl = demTheoNl(content, hienTai.loai, phamRa, UI.he);
          var dsNl = Object.keys(TEN_NGU_LINH_DH).filter(function (x) { return demNl[x]; });
          if (dsNl.length) {
            var hangNl = el(doc, 'div', 'vtdl-hang');
            hangNl.style.justifyContent = 'flex-start';
            hangNl.appendChild(el(doc, 'span', 'hud-phu', 'Ngự linh'));
            hangNl.appendChild(k('lo', 'select', {
              value: UI.nl || TAT_CA,
              options: [{ value: TAT_CA, label: 'Không lọc', hint: 'mọi món' }].concat(dsNl.map(function (x) {
                return { value: x, label: 'Ngự ' + TEN_NGU_LINH_DH[x], hint: demNl[x] + ' món · phí ×' + heSoDinhHuong(UI.he, x) };
              })),
              onChange: function (v) { UI.nl = v === TAT_CA ? '' : v; veDong(); }
            }));
            oThienCo.appendChild(hangNl);
          }
        }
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

      var coLoai = {};
      tatCa.forEach(function (x) { coLoai[x.it.loai] = true; });
      var loaiOpts = [{ value: TAT_CA, label: 'Tất cả loại' }];
      Object.keys(coLoai).sort(function (a, b) { return thuTuLoai(a) - thuTuLoai(b); })
        .forEach(function (l) { loaiOpts.push({ value: l, label: tenLoai(l) }); });
      if (UI.loai !== TAT_CA && !coLoai[UI.loai]) UI.loai = TAT_CA;
      try { chonLoai.update({ options: loaiOpts, value: UI.loai }); } catch (e) { /* bỏ qua */ }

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
        var lt = tinhLuot(docData(st.run), st.run.nam);
        veLoVaThienCo(st, lt);
        veTui();
        oThongKe.replaceChildren();
        var tk = docData(st.run) && docData(st.run).tk;
        if (tk && tk.lan) oThongKe.appendChild(el(doc, 'span', 'hud-phu', 'Kiếp này: ' + tk.lan + ' lò · ✓' + tk.thanh + ' ✗' + tk.bai));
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
    ' vật; thành phẩm bậc dưới dùng tiếp cho bậc trên. Mỗi lò 1 lượt, luật như thường (bảo đảm, thiên tượng). ' + GIAI_NO +
    '\nDừng khi ra vật phẩm đích hoặc hết lượt / nguyên liệu / linh thạch. Dùng vật rẻ nhất trước, bỏ qua vật đã khóa / đang lắp.';
  function veLienHoan(c, goc, st, lt) {
    var doc = c.doc, k = c.k, nv = st.run.nhanVat, content = TT.content, L = UI.loat;
    goc.appendChild(tieuDeI(doc, 'Luyện liên hoàn', GIAI_LIEN));
    // Số vật rảnh theo loại / phẩm.
    var dem = {};
    Object.keys(nv.tuiDo || {}).forEach(function (id) {
      var it = content.items.get(id);
      if (!it || lyDoCamVat(it)) return;
      var r = soRanh(nv, id);
      if (r <= 0) return;
      (dem[it.loai] = dem[it.loai] || {})[phamCua(it)] = ((dem[it.loai] || {})[phamCua(it)] || 0) + r;
    });
    var dsLoai = Object.keys(dem).sort(function (a, b) { return thuTuLoai(a) - thuTuLoai(b); });
    if (!dsLoai.length) { goc.appendChild(k('empty', { text: 'Túi chưa có vật dung hợp được' })); return; }
    if (dsLoai.indexOf(L.lienLoai) < 0) L.lienLoai = dsLoai[0];
    var dl = dem[L.lienLoai];
    var phamCo = Object.keys(dl).map(Number).filter(function (p) { return p <= PHAM_NGUYEN_LIEU_MAX; }).sort();
    if (!phamCo.length) { goc.appendChild(k('empty', { text: 'Loại này không dung hợp được' })); return; }
    if (phamCo.indexOf(L.lienDau) < 0) L.lienDau = phamCo[0];
    if (!(L.lienDich > L.lienDau) || L.lienDich > PHAM_NGUYEN_LIEU_MAX + 1) L.lienDich = L.lienDau + 1;

    var hang = el(doc, 'div', 'vtdl-loc');
    hang.appendChild(k('select', {
      value: L.lienLoai,
      options: dsLoai.map(function (l) { return { value: l, label: tenLoai(l) }; }),
      onChange: function (v) { L.lienLoai = v; c.veLai(); }
    }));
    hang.appendChild(k('select', {
      value: String(L.lienDau),
      options: phamCo.map(function (p) { return { value: String(p), label: 'Từ ' + TEN_PHAM[p], hint: dl[p] + ' món' }; }),
      onChange: function (v) { L.lienDau = Number(v); c.veLai(); }
    }));
    var dichOpts = [];
    for (var p = L.lienDau + 1; p <= PHAM_NGUYEN_LIEU_MAX + 1; p++) dichOpts.push({ value: String(p), label: 'Lên ' + TEN_PHAM[p] });
    hang.appendChild(k('select', { value: String(L.lienDich), options: dichOpts, onChange: function (v) { L.lienDich = Number(v); c.veLai(); } }));
    goc.appendChild(hang);

    // Ước tính: số vật quy đổi về phẩm đầu cần cho 1 vật phẩm đích = 3^(đích − đầu).
    var can = Math.pow(SO_NGUYEN_LIEU, L.lienDich - L.lienDau);
    var co = 0;
    for (var q = L.lienDau; q < L.lienDich; q++) co += (dl[q] || 0) * Math.pow(SO_NGUYEN_LIEU, q - L.lienDau);
    var phiToiThieu = 0;
    for (var b = L.lienDau; b < L.lienDich; b++) phiToiThieu += BAC[b].phi * Math.pow(SO_NGUYEN_LIEU, L.lienDich - 1 - b);
    var soLoToiThieu = (can - 1) / (SO_NGUYEN_LIEU - 1);
    var tc = el(doc, 'div', 'vtdl-khung');
    var dich = el(doc, 'span');
    dich.appendChild(nhanPham(doc, L.lienDau));
    dich.appendChild(el(doc, 'span', 'vtdl-mui', ' → '));
    dich.appendChild(nhanPham(doc, L.lienDich));
    dich.appendChild(doc.createTextNode(' ' + tenLoai(L.lienLoai).toLowerCase()));
    tc.appendChild(dong(doc, 'Đích', dich));
    tc.appendChild(dong(doc, 'Nguyên liệu', el(doc, 'span', co >= can ? 'vtdl-ok' : 'vtdl-thieu', co + ' / ' + can),
      'Quy về vật ' + TEN_PHAM[L.lienDau] + ' (1 vật phẩm trên = ' + SO_NGUYEN_LIEU + ' vật phẩm dưới), tính khi không lò nào nổ.'));
    var phiNode = el(doc, 'span');
    phiNode.appendChild(el(doc, 'span', 'hud-phu', '≥ '));
    phiNode.appendChild(k('price', { amount: phiToiThieu }));
    tc.appendChild(dong(doc, 'Ít nhất', hangTag(doc, el(doc, 'span', null, soLoToiThieu + ' lò ·'), phiNode),
      'Ước tính khi không lò nào nổ, phí tính theo sàn từng phẩm (món của các bước sau chưa biết). Phí thật mỗi lò = sàn hoặc ' +
      Math.round(TI_LE_PHI_GIA * 100) + '% tổng giá 3 món, lấy số lớn hơn. Lò nổ thì tốn thêm lượt, phí và nguyên liệu.'));
    var thieuLuot = lt.luot < soLoToiThieu;
    var luotNode = el(doc, 'span', thieuLuot ? 'vtdl-thieu' : 'vtdl-ok', lt.luot + ' / ' + soLoToiThieu);
    if (thieuLuot) luotNode.title = 'Không đủ lượt: lò sẽ dừng giữa chừng';
    tc.appendChild(dong(doc, 'Lượt', luotNode, thieuLuot ? 'Không đủ lượt cho cả chuỗi: lò sẽ dừng giữa chừng.' : ''));
    goc.appendChild(tc);
    var chipHang = el(doc, 'div', 'vtdl-hang-chip');
    // Chuỗi đi qua các phẩm dau..dich-1: từ Thiên phẩm nổ là mất cả nguyên liệu.
    var chuoiNoLien = L.lienDau >= PHAM_NO_MAT_HET ? chuoiNo(L.lienDau)
      : L.lienDich - 1 >= PHAM_NO_MAT_HET ? 'Nổ: 50–100% mất NL' : chuoiNo(L.lienDau);
    chipHang.appendChild(chipRuiRo(doc, chuoiNoLien, GIAI_NO));
    goc.appendChild(chipHang);

    var lyDo = lyDoBan(st.run) || (lt.luot < 1 ? 'Hết lượt' : '');
    if (!lyDo && !phamCo.some(function (p0) { return p0 < L.lienDich && (dl[p0] || 0) >= SO_NGUYEN_LIEU; })) lyDo = 'Chưa phẩm nào đủ ' + SO_NGUYEN_LIEU + ' vật';
    if (lyDo) goc.appendChild(el(doc, 'div', 'vtdl-ly-do', lyDo));
    var nut = el(doc, 'div', 'vtdl-nut-chinh');
    nut.appendChild(k('button', {
      text: 'Luyện lên ' + TEN_PHAM[L.lienDich], kind: 'chinh', disabled: !!lyDo, tip: lyDo || undefined,
      onClick: function () {
        var loai = L.lienLoai, dau = L.lienDau, dichP = L.lienDich;
        xacNhanThe({
          loai: 'lien', title: 'Luyện liên hoàn?', ok: 'Bắt đầu',
          mount: function (w, k2, d2) {
            var ra = el(d2, 'span');
            ra.appendChild(nhanPham(d2, dichP));
            ra.appendChild(d2.createTextNode(' ' + tenLoai(loai).toLowerCase()));
            w.appendChild(xnDau(d2, el(d2, 'span', 'vtdl-dinh', '鼎'), truocSau(d2, nhanPham(d2, dau), ra, true),
              el(d2, 'span', 'hud-phu', '≥ ' + soLoToiThieu + ' lò · rẻ nhất trước')));
            w.appendChild(xnRuiRo(d2, dau >= PHAM_NO_MAT_HET ? 'Nổ: mất cả nguyên liệu lò đó'
              : dichP - 1 >= PHAM_NO_MAT_HET ? 'Nổ: 50% mất NL lò đó, từ ' + TEN_PHAM[PHAM_NO_MAT_HET] + ' mất cả'
              : 'Nổ: ' + Math.round(tiLeMatNl(dau) * 100) + '% mất nguyên liệu lò đó'));
            if (thieuLuot) w.appendChild(xnRuiRo(d2, 'Thiếu lượt · dừng giữa chừng'));
            var ph = el(d2, 'span');
            ph.appendChild(el(d2, 'span', null, 'từ '));
            ph.appendChild(k2('price', { amount: phiToiThieu }));
            w.appendChild(xnPhi(d2, k2, 0, [ph, '≥ ' + soLoToiThieu + ' lượt']));
          }
        }).then(function (ok) {
          if (!ok) return;
          try {
            var kq = goiHanhDong('lien_hoan', { loai: loai, dau: dau, dich: dichP });
            if (kq) moKetQuaLoat(kq);
          } catch (e) { MOD.log('Lỗi luyện liên hoàn: ' + loiCua(e)); MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.'); }
        });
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
      veLienHoan(c, goc, st, tinhLuot(docData(st.run), st.run.nam));
    });
  }

  var GIAI_LOAT = 'Chọn nhóm cùng loại, cùng phẩm. Lò tự lấy vật rẻ nhất (bỏ qua vật đã khóa, đang lắp, đang trang bị); mỗi lò ' +
    SO_NGUYEN_LIEU + ' vật, 1 lượt, tung riêng, bảo đảm tính nối tiếp. ' + GIAI_NO;
  function mountLoat(host) {
    return khungTuVe(host, function (c) {
      var doc = c.doc, k = c.k;
      var st = trangThai();
      var goc = el(doc, 'div', 'vtdl');
      host.appendChild(goc);
      if (!st) { goc.appendChild(k('empty', { text: 'Chưa vào kiếp nào.' })); return; }
      var nv = st.run.nhanVat, content = TT.content, data = docData(st.run);
      var lt = tinhLuot(data, st.run.nam);
      goc.appendChild(tieuDeI(doc, 'Nhiều lò cùng phẩm', GIAI_LOAT));

      var nhom = nhomHangLoat(nv, content);
      if (!nhom.length) {
        goc.appendChild(k('empty', { text: 'Chưa nhóm nào đủ ' + SO_NGUYEN_LIEU + ' vật' }));
        return;
      }
      if (!nhom.some(function (x) { return x.key === UI.loat.nhom; })) UI.loat.nhom = nhom[0].key;
      var chon = nhom.filter(function (x) { return x.key === UI.loat.nhom; })[0];
      goc.appendChild(k('select', {
        value: UI.loat.nhom,
        options: nhom.map(function (x) {
          return { value: x.key, label: tenLoai(x.loai) + ' · ' + TEN_PHAM[x.pham], hint: x.so + ' món · ' + Math.floor(x.so / SO_NGUYEN_LIEU) + ' lò' };
        }),
        onChange: function (v) { UI.loat.nhom = v; UI.loat.so = 1; c.veLai(); }
      }));

      var linhThach = Number(nv.linhThach) || 0;
      // Phí từng lò theo đúng thứ tự lò lấy vật (rẻ nhất trước, mỗi lò 3 món) — cùng công thức phiLo với hành động.
      // Lò nổ mà giữ nguyên liệu thì lò sau dùng lại món rẻ đó nên phí thật ≤ ước tính này.
      var soLoNl = Math.floor(chon.so / SO_NGUYEN_LIEU);
      var nlTatCa = layRe(nguyenLieuNhom(nv, content, chon.loai, chon.pham), soLoNl * SO_NGUYEN_LIEU);
      var phiCacLo = [], luyKe = 0, loDuLT = 0;
      for (var iLo = 0; iLo + SO_NGUYEN_LIEU <= nlTatCa.length; iLo += SO_NGUYEN_LIEU) {
        var pl = phiLo(content, nlTatCa.slice(iLo, iLo + SO_NGUYEN_LIEU), chon.pham);
        phiCacLo.push(pl);
        luyKe += pl;
        if (luyKe <= linhThach) loDuLT++;
      }
      var phiDau = phiCacLo.length ? phiCacLo[0] : BAC[chon.pham].phi;
      var toiDa = Math.min(lt.luot, soLoNl, loDuLT);
      UI.loat.so = Math.max(1, Math.min(UI.loat.so, Math.max(1, toiDa)));
      var hang = el(doc, 'div', 'vtdl-hang');
      hang.style.justifyContent = 'flex-start';
      hang.appendChild(el(doc, 'span', null, 'Số lò'));
      hang.appendChild(k('stepper', { value: UI.loat.so, min: 1, max: Math.max(1, toiDa), onChange: function (v) { UI.loat.so = Number(v) || 1; c.veLai(); } }));
      var toiDaNode = el(doc, 'span', toiDa < 1 ? 'vtdl-thieu' : 'hud-phu', '/ ' + Math.max(0, toiDa));
      var giaiToiDa = 'Tối đa theo lượt (' + lt.luot + '), nguyên liệu (' + soLoNl + ' lò), linh thạch (' + loDuLT + ' lò).';
      toiDaNode.title = giaiToiDa;
      hang.appendChild(toiDaNode);
      var iToiDa = nutI(doc, giaiToiDa);
      hang.appendChild(iToiDa.nut);
      goc.appendChild(hang);
      goc.appendChild(iToiDa.hop);

      var n = UI.loat.so;
      var baoDam = coPity(data, chon.pham), bai = demBai(data, chon.pham);
      // Tỉ lệ mỗi lò ĐÃ cộng thưởng cấp lò (cùng công thức với hành động dung_hop_loat → luyenMotLo).
      var tiLe = tiLeLoVat(chon.pham);
      // Kỳ vọng theo luật bảo đảm 2 lần bại liền (tính cả số lần đang bại), và nguyên liệu mất khi nổ.
      var kyVong = kyVongThanh(tiLe, bai, n);
      var nlMat = (n - kyVong) * SO_NGUYEN_LIEU * tiLeMatNl(chon.pham);
      var phiN = phiCacLo.slice(0, n).reduce(function (s, x) { return s + x; }, 0) || n * phiDau;
      var soMot = function (x) { return String(Math.round(x * 10) / 10).replace('.', ','); };
      var hs = el(doc, 'div', 'vtdl-hang-chip');
      hs.appendChild(theSo(doc, soTiLe(doc, tiLe, false), 'Mỗi lò', baoDam ? 'Lò đầu bảo đảm thành (bại ' + PITY_CAN + ' lần liền ở phẩm này).'
        : 'Bại liền ' + bai + '/' + PITY_CAN + ': đủ ' + PITY_CAN + ' thì lò kế chắc thành.'));
      hs.appendChild(theSo(doc, '≈ ' + soMot(kyVong) + '/' + n, 'Kỳ vọng', 'Số lò thành kỳ vọng, đã tính bảo đảm khi bại ' + PITY_CAN + ' lần liền.', mauTiLe(kyVong / n)));
      if (nlMat > 0.05) hs.appendChild(theSo(doc, '≈ ' + soMot(nlMat), 'NL nổ mất', 'Số nguyên liệu kỳ vọng mất do nổ lò. ' + GIAI_NO, 'vtdl-giam'));
      var phiNode = el(doc, 'span', linhThach >= phiN ? null : 'vtdl-thieu');
      phiNode.appendChild(el(doc, 'span', 'hud-phu', '≤ '));
      phiNode.appendChild(k('price', { amount: phiN }));
      hs.appendChild(theSo(doc, phiNode, n + ' lượt', 'Phí từng lò theo món sẽ dùng (rẻ nhất trước). ' + GIAI_PHI + ' Lò nổ giữ nguyên liệu thì lò sau dùng lại món rẻ, phí thật có thể thấp hơn.'));
      goc.appendChild(hs);
      var tc = el(doc, 'div', 'vtdl-khung');
      var raNode = el(doc, 'span');
      raNode.appendChild(nhanPham(doc, chon.pham));
      raNode.appendChild(el(doc, 'span', 'vtdl-mui', ' → '));
      raNode.appendChild(nhanPham(doc, chon.pham + 1));
      raNode.appendChild(doc.createTextNode(' ' + tenLoai(chon.loai).toLowerCase()));
      if (baoDam) raNode.appendChild(chip(doc, '✦ lò đầu', 'vtdl-vang', 'Lò đầu bảo đảm'));
      tc.appendChild(dong(doc, 'Thành phẩm', raNode));
      var canCG = yeuCauCanhGioi(chon.pham + 1), duCG = (Number(nv.canhGioi) || 0) >= canCG;
      if (canCG > 0 || !duCG) tc.appendChild(dong(doc, 'Cảnh giới', el(doc, 'span', duCG ? 'vtdl-ok' : 'vtdl-thieu', (duCG ? '✓ ' : '✗ ') + tenCanhGioi(canCG))));
      var chipHang = el(doc, 'div', 'vtdl-hang-chip');
      chipHang.appendChild(chipRuiRo(doc, chuoiNo(chon.pham), GIAI_NO));
      if (!baoDam && bai) chipHang.appendChild(chipDemBai(doc, bai));
      tc.appendChild(chipHang);
      goc.appendChild(tc);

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
      else if (lt.luot < 1) lyDo = 'Hết lượt';
      else if (!duCG) lyDo = 'Cần ' + tenCanhGioi(canCG);
      else if (linhThach < phiDau) lyDo = 'Thiếu ' + soDep(phiDau - linhThach) + ' linh thạch';
      else if (!khoThanhPham(content, chon.loai, chon.pham + 1).length) lyDo = 'Chưa có ' + tenLoai(chon.loai).toLowerCase() + ' ' + TEN_PHAM[chon.pham + 1] + ' để thành hình';
      if (lyDo) goc.appendChild(el(doc, 'div', 'vtdl-ly-do', lyDo));
      var nut = el(doc, 'div', 'vtdl-nut-chinh');
      nut.appendChild(k('button', {
        text: 'Khai ' + n + ' lò', kind: 'chinh', disabled: !!lyDo || toiDa < 1, tip: lyDo || undefined,
        onClick: function () {
          xacNhanThe({
            loai: 'loat', title: 'Khai ' + n + ' lò?', ok: 'Khai lò',
            mount: function (w, k2, d2) {
              var vao = el(d2, 'div', 'vtdl-mat');
              Object.keys(dem).forEach(function (id) { vao.appendChild(oIconDem(d2, k2, id, dem[id], 28)); });
              var ra = el(d2, 'span');
              ra.appendChild(nhanPham(d2, chon.pham + 1));
              ra.appendChild(d2.createTextNode(' ' + tenLoai(chon.loai).toLowerCase()));
              w.appendChild(xnDau(d2, null, truocSau(d2, nhanPham(d2, chon.pham), ra, true), null));
              w.appendChild(vao);
              var hs2 = el(d2, 'div', 'vtdl-hang-chip');
              hs2.appendChild(theSo(d2, soTiLe(d2, tiLe, false), 'Mỗi lò'));
              hs2.appendChild(theSo(d2, '≈ ' + soMot(kyVong) + '/' + n, 'Kỳ vọng', '', mauTiLe(kyVong / n)));
              if (!baoDam && bai) hs2.appendChild(chipDemBai(d2, bai));
              w.appendChild(hs2);
              // Đúng theo hành động: lò nổ luôn mất phí + lượt; dưới Thiên phẩm 50% giữ nguyên liệu, từ Thiên mất cả.
              w.appendChild(xnRuiRo(d2, chon.pham >= PHAM_NO_MAT_HET ? 'Lò nổ: mất cả ' + SO_NGUYEN_LIEU + ' NL + phí'
                : 'Lò nổ: ' + Math.round(TI_LE_GIU_NGUYEN_LIEU * 100) + '% chỉ mất phí, ' +
                (100 - Math.round(TI_LE_GIU_NGUYEN_LIEU * 100)) + '% mất cả ' + SO_NGUYEN_LIEU + ' NL'));
              var phL = el(d2, 'span');
              phL.appendChild(el(d2, 'span', null, '≤ '));
              phL.appendChild(k2('price', { amount: phiN }));
              w.appendChild(xnPhi(d2, k2, 0, [phL, n + ' lượt']));
            }
          }).then(function (ok) {
            if (!ok) return;
            try {
              var kq = goiHanhDong('dung_hop_loat', { loai: chon.loai, pham: chon.pham, so: n });
              if (kq) { UI.loat.so = 1; moKetQuaLoat(kq); }
            } catch (e) {
              MOD.log('Lỗi khi khai lò hàng loạt: ' + loiCua(e));
              MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.');
            }
          });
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
        k1.appendChild(dong(doc, 'Tu vi', truocSau(doc, tagTuVi(doc, kq.truoc.realm, kq.truoc.stage), tagTuVi(doc, kq.sau.realm, kq.sau.stage), false)));
        k1.appendChild(dong(doc, 'Tiêu hao', '◈ ' + soDep(kq.phi) + ' · ' + (kq.thucAn || []).length + ' thức ăn'));
        w.appendChild(k1);
        if ((kq.tenPhu || []).length) w.appendChild(xnRuiRo(doc, 'Đã mất: ' + kq.tenPhu.join(', ')));
      }
    });
  }

  // Cấu hình hai chế độ: 'ngu' (dung hợp huyết mạch) và 'nuot' (cắn nuốt).
  function cauHinhLo(cheDo) {
    if (cheDo === 'ngu') {
      return {
        S: UI.ngu, soPhu: SO_NGU_LINH - 1,
        buoc: ['Con chính', 'Con hiến tế', 'Dung hợp'],
        lyDoChinh: function (f, ds) {
          var l = lyDoKhongLamChinh(f);
          if (l) return l;
          if (!ds.some(function (x) { return x.id !== f.id && cungGiong(f, x); })) return 'Chưa có con ' + tenGiong(TT.content, f) + ' cùng huyết mạch để dung hợp.';
          return '';
        },
        lyDoPhu: function (chinh, f) {
          return cungGiong(chinh, f) ? '' : 'Phải cùng loại, cùng huyết mạch với ' + tenNguLinh(TT.content, chinh) + '.';
        }
      };
    }
    if (cheDo === 'tay') {
      return {
        S: UI.tay, soPhu: 1,
        buoc: ['Con chính', 'Con hiến tế', 'Chọn dòng xấu', 'Tẩy dòng'],
        lyDoChinh: function (f, ds) {
          if (mucThuong(f) > 0) return tenNguLinh(TT.content, f) + ' đang ' + tenThuong(f).toLowerCase() + ' (suy yếu), cần tu bổ trước.';
          if (!dongXauCua(f).length) return 'Không có dòng xấu nào để tẩy.';
          if (!ds.some(function (x) { return !lyDoHienTeTay(f, x); })) return 'Chưa có con ' + (TEN_LOAI_NGU[f.kind] || f.kind).toLowerCase() + ' nào khác để hiến tế.';
          return '';
        },
        lyDoPhu: lyDoHienTeTay
      };
    }
    return {
      S: UI.nuot, soPhu: SO_HIEN_TE_NUOT,
      buoc: ['Con chính', 'Con hiến tế', 'Chọn thứ nuốt', 'Cắn nuốt'],
      lyDoChinh: function (f, ds) {
        if (mucThuong(f) > 0) return tenNguLinh(TT.content, f) + ' đang ' + tenThuong(f).toLowerCase() + ' (suy yếu), cần tu bổ trước.';
        var hop = ds.filter(function (x) { return !lyDoHienTeNuot(f, x); }).length;
        if (hop < SO_HIEN_TE_NUOT) return 'Chưa đủ ' + SO_HIEN_TE_NUOT + ' con hiến tế hợp lệ (cùng loại, huyết mạch từ ' + tenHuyetMach(f, Math.max(1, aptCua(f) - 1)) + ').';
        return '';
      },
      lyDoPhu: lyDoHienTeNuot
    };
  }

  function mountLoNgu(host, cheDo) {
    var doc = host.ownerDocument, kit = MOD.ui.kit;
    var cfg = cauHinhLo(cheDo), S = cfg.S, L = UI.locNgu;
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
    // Thanh dính đáy: tỉ lệ, phí, cảnh báo, nút chính (luôn thấy khi cuộn danh sách dài trên điện thoại).
    var oDay = el(doc, 'div', 'vtdl-day');
    // Thứ tự: bước → ô lò → danh sách chọn con chính / hiến tế (sát nhau) → Thiên cơ, chọn thứ nuốt → thanh đáy.
    [oBuoc, oLo, oTieuDeDs, loc, oDs, oThienCo, oThongKe, oDay].forEach(function (n) { goc.appendChild(n); });

    // Bộ lọc cố định (giữ con trỏ khi gõ tìm).
    var chonLoai = kit.select({
      value: L.loai, options: [{ value: TAT_CA, label: 'Tất cả loại' }],
      onChange: function (v) { L.loai = v; ve(); }
    });
    coDinh.push(chonLoai);
    loc.appendChild(chonLoai);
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
      [oBuoc, oLo, oThienCo, oTieuDeDs, oDs, oThongKe, oDay].forEach(function (n) { n.replaceChildren(); });
      var st = trangThai();
      loc.hidden = !st;
      oDay.hidden = !st;
      if (!st) { oLo.appendChild(k('empty', { text: 'Chưa vào kiếp nào.' })); thaCao(goc); return; }
      var nv = st.run.nhanVat, content = TT.content, data = docData(st.run);
      var lt = tinhLuot(data, st.run.nam);
      var ds = (Array.isArray(nv.familiars) ? nv.familiars : []).filter(function (f) { return f && f.id; });
      var tim1 = function (id) { return ds.filter(function (f) { return f.id === id; })[0]; };

      // Giữ lựa chọn hợp lệ.
      var chinh = tim1(S.chinh);
      if (!chinh || (cheDo === 'ngu' ? lyDoKhongLamChinh(chinh) : mucThuong(chinh) > 0) ||
        (cheDo === 'tay' && !dongXauCua(chinh).length)) { chinh = null; S.chinh = ''; S.phu = []; }
      S.phu = S.phu.filter(function (id, i, arr) { var f = tim1(id); return arr.indexOf(id) === i && chinh && f && f.id !== chinh.id && !cfg.lyDoPhu(chinh, f); });
      var cacPhu = S.phu.map(tim1);

      // Thứ để nuốt (chỉ chế độ nuot).
      var opts = [], chon = null;
      if (cheDo === 'nuot' && chinh && cacPhu.length === cfg.soPhu) {
        opts = luaChonNuot(content, chinh, cacPhu);
        chon = opts.filter(function (o) { return o.key === S.chon && !o.lyDo; })[0] || null;
        if (!chon) { S.chon = ''; S.thay = ''; }
      } else if (cheDo === 'nuot') { S.chon = ''; S.thay = ''; }
      if (chon && chon.che === 'thay' && !thuCoTheBo(content, chinh, chon.loai).some(function (x) { return x.id === S.thay; })) S.thay = '';
      // Tẩy dòng: dòng xấu đã chọn phải còn trên con chính.
      if (cheDo === 'tay' && (!chinh || !dongXauCua(chinh).some(function (p) { return p.id === S.chon; }))) S.chon = '';

      // Bước hiện tại.
      var buoc = !chinh ? 1 : cacPhu.length < cfg.soPhu ? 2
        : (cheDo === 'nuot' && (!chon || (chon.che === 'thay' && !S.thay))) || (cheDo === 'tay' && !S.chon) ? 3 : cfg.buoc.length;
      cfg.buoc.forEach(function (ten, i) {
        var so = i + 1;
        oBuoc.appendChild(el(doc, 'span', so < buoc ? 'xong' : so === buoc ? 'dang' : null, (so < buoc ? '✓ ' : so + '. ') + ten));
      });

      // ---- Lò ----
      var lo = el(doc, 'div', 'vtdl-lo-ngu');
      lo.appendChild(oNguLinh(chinh, 'Con chính', buoc === 1, function () { S.chinh = ''; S.phu = []; S.chon = ''; S.thay = ''; ve(); }));
      for (var i = 0; i < cfg.soPhu; i++) {
        lo.appendChild(el(doc, 'span', 'vtdl-mui lon', '+'));
        (function (idx) {
          lo.appendChild(oNguLinh(cacPhu[idx], 'Hiến tế', buoc === 2 && idx === cacPhu.length, function () { S.phu.splice(idx, 1); S.chon = ''; S.thay = ''; ve(); }));
        })(i);
      }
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
        var sau = cheDo === 'ngu' ? { realm: Number(f.realm) || 0, stage: Number(f.stage) || 0 } : haTieuCanhGioi(f);
        if (cheDo === 'ngu') {
          o.appendChild(hangTag(doc, nhanHuyetMach(doc, f), muiTen(doc), nhanHuyetMach(doc, f, Math.min(HUYET_MACH_MAX, aptCua(f) + 1))));
          o.appendChild(soTiLe(doc, tiLeNguLo(f), coPityNgu(data, aptCua(f))));
        } else if (cheDo === 'tay') {
          o.appendChild(el(doc, 'span', 'hud-phu', S.chon ? 'Tẩy dòng' : 'Chọn dòng xấu'));
          if (S.chon) o.appendChild(hangTag(doc, tag(doc, tenDong(S.chon), 'var(--chu-do)', moTaDong(S.chon, 0)), el(doc, 'span', 'vtdl-ok', '✕')));
        } else if (thu) {
          o.appendChild(el(doc, 'span', 'hud-phu', thu.che === 'nang' ? 'Nâng bậc' : thu.che === 'thay' ? 'Thay thế' : 'Thêm'));
          var t = nutThu(doc, content, thu.loai, thu.id, thu.che === 'nang' ? null : thu.bacMoi);
          if (thu.che === 'nang') { t.appendChild(muiTen(doc)); t.appendChild(thu.loai === 'skill' ? tagBacChieu(doc, thu.bacMoi) : tagBacDong(doc, thu.id, thu.bacMoi)); }
          o.appendChild(t);
        } else {
          o.appendChild(el(doc, 'span', 'hud-phu', 'Chọn thứ nuốt'));
        }
        o.appendChild(hangTag(doc, tagTuVi(doc, sau.realm, sau.stage)));
        return o;
      }

      // ---- Thiên cơ + thanh đáy ----
      var lyDo = lyDoBan(st.run) || (lt.luot < 1 ? 'Hết lượt' : '');
      var phi = 0, linhThach = Number(nv.linhThach) || 0, ruiRo = [];
      if (!chinh && !lyDo) lyDo = 'Chọn con chính';
      if (chinh) {
        var apt = aptCua(chinh);
        phi = PHI_NGU_LINH[apt] || PHI_NGU_LINH[PHI_NGU_LINH.length - 1];
        oThienCo.appendChild(k('section', { title: 'Thiên cơ' }));
        var tc = el(doc, 'div', 'vtdl-khung');
        if (cheDo === 'ngu') {
          tc.appendChild(dong(doc, laLuyen(chinh) ? 'Chất luyện' : 'Huyết mạch', truocSau(doc, nhanHuyetMach(doc, chinh), nhanHuyetMach(doc, chinh, apt + 1), true)));
          tc.appendChild(dong(doc, 'Ngự lực', truocSau(doc, String(uocNguLuc(chinh, nv.canhGioi)), String(uocNguLuc(chinh, nv.canhGioi, apt + 1, Number(chinh.realm) || 0))),
            'Ước tính theo công thức của game, chưa tính phần giảm từ tâm pháp / bảo vật.'));
          var cTh = el(doc, 'div', 'vtdl-hang-chip');
          if (tiLeNguLo(chinh) < 1 && !coPityNgu(data, apt)) cTh.appendChild(chipRuiRo(doc, 'Bại: ' + (laLuyen(chinh) ? THUONG_LUYEN[MUC_SUY_YEU] : '−' + soDep(tuViMatKhiBai(chinh)) + ' tu vi'),
            'Như tiến hóa hỏng của game: con sống mất 30% tu vi một tiểu cảnh giới; khôi lỗi, thi, hồn bị ' + THUONG_LUYEN[MUC_SUY_YEU].toLowerCase() + '. Thành thì không mất gì.'));
          cTh.appendChild(chipRuiRo(doc, 'Mất con hiến tế', 'Bại thì ' + Math.round(TI_LE_GIU_HIEN_TE * 100) + '% giữ lại con hiến tế.'));
          tc.appendChild(cTh);
          ruiRo.push('Mất ' + cfg.soPhu + ' con');
          if (!lyDo && S.phu.length < cfg.soPhu) lyDo = 'Chọn con hiến tế';
        } else {
          var sauNuot = haTieuCanhGioi(chinh);
          tc.appendChild(dong(doc, 'Tu vi', truocSau(doc, tagTuVi(doc, chinh.realm, chinh.stage), tagTuVi(doc, sauNuot.realm, sauNuot.stage), false)));
          tc.appendChild(dong(doc, 'Hiến tế', cheDo === 'tay' ? 'Cùng loại · bất kỳ'
            : hangTag(doc, el(doc, 'span', null, 'Cùng loại, từ'), nhanHuyetMach(doc, chinh, Math.max(1, apt - 1)))));
          ruiRo.push('Mất ' + cfg.soPhu + ' con');
        }
        if (cheDo === 'ngu' && linhThach < phi && !lyDo) lyDo = 'Thiếu ' + soDep(phi - linhThach) + ' linh thạch';
        if (cheDo === 'tay' && !lyDo) {
          if (S.phu.length < cfg.soPhu) lyDo = 'Chọn con hiến tế';
          else if (!S.chon) lyDo = 'Chọn dòng xấu';
          else if (linhThach < phi) lyDo = 'Thiếu ' + soDep(phi - linhThach) + ' linh thạch';
        }

        // Cắn nuốt: chọn thứ + thức ăn.
        var an = [], phamAn = 1, dsAn = [];
        if (cheDo === 'nuot') {
          dsAn = thucAnHop(nv, content, chinh);
          // Bỏ món đã chọn nếu không còn hợp (đổi con chính, hết hàng, bị khóa...).
          var anChon = chonThucAn(dsAn, S.an);
          if (!S.an.length || anChon.join() !== S.an.join()) S.an = [];
          an = anChon;
          phamAn = Math.min(8, (Number(chinh.realm) || 0) + 1);
          var anNode = el(doc, 'span', an.length >= SO_THUC_AN_NUOT ? null : 'vtdl-thieu', an.length + '/' + SO_THUC_AN_NUOT + ' · ');
          anNode.appendChild(nhanPham(doc, phamAn));
          anNode.appendChild(doc.createTextNode('+'));
          tc.appendChild(dong(doc, 'Thức ăn', anNode, 'Thức ăn ngự linh hợp loại con, phẩm từ ' + TEN_PHAM[phamAn] + ' (giai con + 1). Món đã khóa, đang lắp không tính.'));
        }
        oThienCo.appendChild(tc);

        // Liệt kê mọi món thức ăn hợp con để chọn (như túi đồ). Chưa chọn thì lò tự lấy món rẻ nhất.
        if (cheDo === 'nuot') {
          oThienCo.appendChild(k('section', { title: 'Thức ăn' + (S.an.length ? '' : ' · tự lấy rẻ nhất') }));
          if (!dsAn.length) {
            oThienCo.appendChild(k('empty', { text: 'Không có thức ăn hợp con' }));
          } else {
            var luoiAn = el(doc, 'div', 'vtdl-tui vtdl-tui-an');
            var demDung = demTheoId(an);
            dsAn.forEach(function (x) {
              var dung = demDung[x.id] || 0;
              var o = el(doc, 'span', 'vtdl-o');
              o.appendChild(k('itemTile', {
                id: x.id, count: x.ranh, selected: dung > 0,
                onClick: function () {
                  if (SO_THUC_AN_NUOT === 1) S.an = S.an[0] === x.id ? [] : [x.id];
                  else if (S.an.indexOf(x.id) >= 0 && demTheoId(S.an)[x.id] >= x.ranh) S.an = S.an.filter(function (id) { return id !== x.id; });
                  else S.an = S.an.concat([x.id]).slice(-SO_THUC_AN_NUOT);
                  ve();
                }
              }));
              luoiAn.appendChild(o);
            });
            oThienCo.appendChild(luoiAn);
            var dangDung = Object.keys(demDung).map(function (id) { return ((content.items.get(id) || {}).ten || id) + (demDung[id] > 1 ? ' ×' + demDung[id] : ''); }).join(', ');
            oThienCo.appendChild(el(doc, 'span', 'hud-phu', 'Dùng: ' + (dangDung || '—')));
          }
        }
        if (cheDo === 'nuot') {
          oThienCo.appendChild(k('section', { title: tenNguLinh(content, chinh) + ' đang có' }));
          oThienCo.appendChild(boKyNang(doc, content, chinh, S.thay, chon && chon.che === 'thay' ? chon.loai : ''));
        }
        // Tẩy dòng: chọn dòng xấu (dạng lưới thẻ như chọn thứ nuốt).
        if (cheDo === 'tay') {
          oThienCo.appendChild(k('section', { title: '3. Chọn dòng xấu' }));
          var luoiXau = el(doc, 'div', 'vtdl-chon-ds');
          dongXauCua(chinh).forEach(function (p) {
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
        }

        if (cheDo === 'nuot' && cacPhu.length === cfg.soPhu) {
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
            var nguon = tim1(o.nguon);
            nut.appendChild(el(doc, 'span', 'hud-phu', 'từ ' + (nguon ? tenNguLinh(content, nguon) : '?')));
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
          if (S.phu.length < cfg.soPhu) lyDo = 'Chọn ' + (cfg.soPhu - S.phu.length) + ' con hiến tế';
          else if (!chon) lyDo = 'Chọn thứ để nuốt';
          else if (chon.che === 'thay' && !S.thay) lyDo = 'Chọn thứ để bỏ';
          else if (an.length < SO_THUC_AN_NUOT) lyDo = 'Thiếu thức ăn ' + TEN_PHAM[phamAn] + '+';
          else if (linhThach < phi) lyDo = 'Thiếu ' + soDep(phi - linhThach) + ' linh thạch';
        }
        if (cheDo === 'nuot' && chon && chon.che === 'thay' && S.thay) ruiRo.push('Bỏ 1 ' + TEN_LOAI_THU[chon.loai].toLowerCase());
      }

      // Thanh đáy: tỉ lệ · phí · ⚠ · nút chính.
      if (chinh) {
        var baoDamNgu = cheDo === 'ngu' && coPityNgu(data, aptCua(chinh));
        var tiLeDay = cheDo === 'ngu' ? tiLeNguLo(chinh) : 1;
        var giaiTiLe = cheDo === 'ngu'
          ? (baoDamNgu ? 'Lần trước bại ở bậc này: lần này chắc chắn thành.\n' : '') +
            GIAI_TI_LE_NGU +
            (capLoHienTai() > 1 ? ', lò +' + Math.round(thuongCapLo(capLoHienTai()) * 100) + '%' : '') + '.\n' + GIAI_BAI_NGU
          : 'Luôn thành. Con chính giảm 1 tiểu cảnh giới; con hiến tế mất.';
        oDay.appendChild(theSo(doc, soTiLe(doc, tiLeDay, baoDamNgu), 'Tỉ lệ', giaiTiLe));
        var phiDay = el(doc, 'span', 'vtdl-hang-tag');
        var phiGia = el(doc, 'span', linhThach >= phi ? null : 'vtdl-thieu');
        phiGia.appendChild(k('price', { amount: phi }));
        phiDay.appendChild(phiGia);
        phiDay.appendChild(el(doc, 'span', 'hud-phu', '· 1 lượt'));
        oDay.appendChild(phiDay);
      }
      if (lyDo) oDay.appendChild(el(doc, 'div', 'vtdl-ly-do', lyDo));
      else ruiRo.forEach(function (r) { oDay.appendChild(chipRuiRo(doc, r)); });
      var nutWrap = el(doc, 'div', 'vtdl-day-nut');
      nutWrap.appendChild(k('button', {
        text: cheDo === 'ngu' ? 'Dung hợp' : cheDo === 'tay' ? 'Tẩy dòng' : 'Cắn nuốt', kind: 'chinh', disabled: !!lyDo || !chinh, tip: lyDo || undefined,
        onClick: function () {
          if (cheDo === 'ngu') xacNhanNgu(chinh, cacPhu, phi);
          else if (cheDo === 'tay') xacNhanTay(chinh, cacPhu, phi);
          else xacNhanNuot(chinh, cacPhu, chon, phi, an);
        }
      }));
      oDay.appendChild(nutWrap);

      // ---- Danh sách theo bước ----
      var chonChinh = buoc === 1;
      var tieuDe = chonChinh ? '1. Chọn con chính' : '2. Chọn hiến tế ' + S.phu.length + '/' + cfg.soPhu;
      var tdNode = el(doc, 'div', 'km-tieu-de');
      tdNode.appendChild(el(doc, 'span', null, tieuDe + ' · ' + ds.length + ' con'));
      oTieuDeDs.appendChild(tdNode);

      var coLoai = {};
      ds.forEach(function (f) { coLoai[f.kind] = true; });
      var loaiOpts = [{ value: TAT_CA, label: 'Tất cả loại' }];
      Object.keys(coLoai).forEach(function (l) { loaiOpts.push({ value: l, label: TEN_LOAI_NGU[l] || l }); });
      if (L.loai !== TAT_CA && !coLoai[L.loai]) L.loai = TAT_CA;
      try { chonLoai.update({ options: loaiOpts, value: L.loai }); } catch (e) { /* bỏ qua */ }

      var q = chuThuong(L.tim).trim();
      var hang = ds.filter(function (f) { return !chinh || f.id !== chinh.id; }).map(function (f) {
        var daChon = S.phu.indexOf(f.id) >= 0;
        var lyDoF = chonChinh ? cfg.lyDoChinh(f, ds) : (daChon ? '' : cfg.lyDoPhu(chinh, f) || (S.phu.length >= cfg.soPhu ? 'Đã chọn đủ ' + cfg.soPhu + ' con hiến tế.' : ''));
        return { f: f, daChon: daChon, lyDo: lyDoF };
      }).filter(function (x) {
        if (L.loai !== TAT_CA && x.f.kind !== L.loai) return false;
        if (q && chuThuong(tenNguLinh(content, x.f)).indexOf(q) < 0) return false;
        if (!L.tatCa && x.lyDo && !x.daChon && !(S.phu.length >= cfg.soPhu && !cfg.lyDoPhu(chinh, x.f))) return false;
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
              S.chinh = f.id; S.phu = []; S.chon = ''; S.thay = '';
            } else if (x.daChon) {
              S.phu = S.phu.filter(function (id) { return id !== f.id; }); S.chon = ''; S.thay = '';
            } else {
              if (x.lyDo) { MOD.ui.toast(x.lyDo); return; }
              S.phu.push(f.id); S.chon = ''; S.thay = '';
            }
            ve();
          });
          luoi.appendChild(nut);
        });
        oDs.appendChild(luoi);
      }

      var tk = cheDo === 'tay' ? '' : cheDo === 'ngu' ? (data && data.tkNgu ? 'Kiếp này: ' + data.tkNgu + ' lần · ✗' + (Number(data.tkNguBai) || 0) : '')
        : (data && data.tkNuot ? 'Kiếp này: ' + data.tkNuot + ' lần' : '');
      if (tk) oThongKe.appendChild(el(doc, 'span', 'hud-phu', tk));
      thaCao(goc);
    }

    // Đầu thẻ xác nhận ngự linh: ảnh + tên + (nội dung đổi).
    function dauNgu(d2, f, dong2) {
      return xnDau(d2, anhNguLinh(d2, f), el(d2, 'b', null, tenNguLinh(TT.content, f)), dong2);
    }
    function anhHienTe(d2, cacPhu) {
      return cacPhu.map(function (f) {
        var s = el(d2, 'span', 'vtdl-hang-tag');
        s.appendChild(anhNguLinh(d2, f));
        s.appendChild(el(d2, 'span', null, tenNguLinh(TT.content, f)));
        return s;
      });
    }

    function xacNhanNgu(chinh, cacPhu, phi) {
      var apt = aptCua(chinh);
      var baoDam = coPityNgu(docData(trangThai() && trangThai().run), apt), tiLe = tiLeNguLo(chinh);
      xacNhanThe({
        loai: 'ngu', title: 'Dung hợp huyết mạch?', ok: 'Dung hợp',
        mount: function (w, k2, d2) {
          w.appendChild(dauNgu(d2, chinh, truocSau(d2, nhanHuyetMach(d2, chinh), nhanHuyetMach(d2, chinh, apt + 1), true)));
          var hs = el(d2, 'div', 'vtdl-hang-chip');
          hs.appendChild(theSo(d2, soTiLe(d2, tiLe, baoDam), 'Tỉ lệ'));
          w.appendChild(hs);
          w.appendChild(xnRuiRo(d2, 'Hiến tế:', anhHienTe(d2, cacPhu)));
          if (tiLe < 1 && !baoDam) {
            w.appendChild(xnRuiRo(d2, 'Bại: ' + (laLuyen(chinh) ? THUONG_LUYEN[MUC_SUY_YEU] : '−' + soDep(tuViMatKhiBai(chinh)) + ' tu vi') +
              ' · ' + Math.round(TI_LE_GIU_HIEN_TE * 100) + '% giữ con hiến tế'));
          }
          w.appendChild(xnPhi(d2, k2, phi, ['1 lượt']));
        }
      }).then(function (ok) {
        if (!ok) return;
        try {
          var kq = goiHanhDong('dung_hop_ngu_linh', { ids: [chinh.id].concat(cacPhu.map(function (f) { return f.id; })) });
          if (kq) { S.phu = []; ve(); moKetQuaNgu(kq); }
        } catch (e) { MOD.log('Lỗi khi dung hợp ngự linh: ' + loiCua(e)); MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.'); }
      });
    }

    function xacNhanTay(chinh, cacPhu, phi) {
      var sau = haTieuCanhGioi(chinh), dongId = S.chon;
      xacNhanThe({
        loai: 'tay', title: 'Tẩy dòng xấu?', ok: 'Tẩy dòng',
        mount: function (w, k2, d2) {
          w.appendChild(dauNgu(d2, chinh, hangTag(d2, tag(d2, tenDong(dongId), 'var(--chu-do)', moTaDong(dongId, 0)), el(d2, 'span', 'vtdl-ok', '✕ xóa'))));
          var hs = el(d2, 'div', 'vtdl-hang-chip');
          hs.appendChild(theSo(d2, soTiLe(d2, 1, false), 'Tỉ lệ'));
          hs.appendChild(truocSau(d2, tagTuVi(d2, chinh.realm, chinh.stage), tagTuVi(d2, sau.realm, sau.stage), false));
          w.appendChild(hs);
          w.appendChild(xnRuiRo(d2, 'Mất:', anhHienTe(d2, cacPhu)));
          w.appendChild(xnPhi(d2, k2, phi, ['1 lượt']));
        }
      }).then(function (ok) {
        if (!ok) return;
        try {
          var kq = goiHanhDong('tay_dong', { chinh: chinh.id, phu: cacPhu.map(function (f) { return f.id; }), dong: dongId });
          if (kq) {
            S.phu = []; S.chon = ''; ve();
            hopKetQua({
              title: 'Đã tẩy ' + tenDong(kq.dong), nut: 'Đã rõ',
              mount: function (w, k3, d3) {
                var kh = el(d3, 'div', 'vtdl-khung');
                kh.appendChild(dong(d3, kq.ten, hangTag(d3, tag(d3, tenDong(kq.dong), 'var(--chu-do)'), el(d3, 'span', 'vtdl-ok', '✕'))));
                kh.appendChild(dong(d3, 'Tu vi', truocSau(d3, tagTuVi(d3, kq.truoc.realm, kq.truoc.stage), tagTuVi(d3, kq.sau.realm, kq.sau.stage), false)));
                kh.appendChild(dong(d3, 'Phí', '◈ ' + soDep(kq.phi)));
                w.appendChild(kh);
                if ((kq.tenPhu || []).length) w.appendChild(xnRuiRo(d3, 'Đã mất: ' + kq.tenPhu.join(', ')));
              }
            });
          }
        } catch (e) { MOD.log('Lỗi khi tẩy dòng: ' + loiCua(e)); MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.'); }
      });
    }

    function xacNhanNuot(chinh, cacPhu, chon, phi, an) {
      var content = TT.content, sau = haTieuCanhGioi(chinh), thay = S.thay, anDung = (an && an.length ? an : S.an).slice();
      xacNhanThe({
        loai: 'nuot', title: 'Cắn nuốt?', ok: 'Cắn nuốt',
        mount: function (w, k2, d2) {
          var thu = el(d2, 'span', 'vtdl-hang-tag');
          thu.appendChild(el(d2, 'span', 'vtdl-vang', chon.che === 'nang' ? 'Nâng' : chon.che === 'thay' ? 'Thay' : 'Thêm'));
          thu.appendChild(nutThu(d2, content, chon.loai, chon.id, chon.che === 'nang' ? chon.bacCu : chon.bacMoi));
          if (chon.che === 'nang') {
            thu.appendChild(muiTen(d2));
            thu.appendChild(chon.loai === 'skill' ? tagBacChieu(d2, chon.bacMoi) : tagBacDong(d2, chon.id, chon.bacMoi));
            thu.appendChild(el(d2, 'span', 'vtdl-tang', '▲'));
          }
          w.appendChild(dauNgu(d2, chinh, thu));
          var hs = el(d2, 'div', 'vtdl-hang-chip');
          hs.appendChild(theSo(d2, soTiLe(d2, 1, false), 'Tỉ lệ'));
          hs.appendChild(truocSau(d2, tagTuVi(d2, chinh.realm, chinh.stage), tagTuVi(d2, sau.realm, sau.stage), false));
          w.appendChild(hs);
          w.appendChild(xnRuiRo(d2, 'Mất:', anhHienTe(d2, cacPhu)));
          if (chon.che === 'thay' && thay) {
            var tenBo = chon.loai === 'skill' ? tenChieu(content, thay) : chon.loai === 'trait' ? tenDacTinh(thay) : tenDong(thay);
            w.appendChild(xnRuiRo(d2, 'Bỏ: ' + tenBo));
          }
          var anNodes = [];
          var demAn = demTheoId(anDung);
          Object.keys(demAn).forEach(function (id) { anNodes.push(oIconDem(d2, k2, id, demAn[id], 24)); });
          w.appendChild(xnPhi(d2, k2, phi, anNodes.concat(['1 lượt'])));
        }
      }).then(function (ok) {
        if (!ok) return;
        try {
          var kq = goiHanhDong('can_nuot', { chinh: chinh.id, phu: cacPhu.map(function (f) { return f.id; }), chon: { loai: chon.loai, id: chon.id }, thay: thay, thucAn: S.an.slice() });
          if (kq) { S.phu = []; S.chon = ''; S.thay = ''; S.an = []; ve(); moKetQuaNuot(kq); }
        } catch (e) { MOD.log('Lỗi khi cắn nuốt: ' + loiCua(e)); MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.'); }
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

  /* ======================== Thẻ: Lò (cấp lò, mua lượt, nhật ký) ======================== */

  // Biểu tượng lò tô màu theo cấp (cùng bảng màu phẩm của game).
  function bieuTuongLo(doc, cap, to) {
    var s = el(doc, 'span', 'vtdl-dinh vtdl-dinh-cap' + (to ? ' to' : '') + ' cap-' + cap, '鼎');
    if (cap > 1) s.style.setProperty('--pc', 'var(--pham-' + cap + ')');
    s.title = 'Lò ' + TEN_LO[cap] + ' phẩm';
    return s;
  }
  var TEN_LOAI_NK = { vat: 'Vật', mua: 'Lượt', cap: 'Lò', ngu: 'Ngự linh', nuot: 'Cắn nuốt', tay: 'Tẩy dòng', doi: 'Đổi điểm' };

  // Dòng checklist ✓/✗ cho điều kiện thăng lò.
  function dongDieuKien(doc, dat, nhan, giaTri) {
    var r = el(doc, 'div', 'vtdl-dong');
    var l = el(doc, 'span', dat ? 'vtdl-ok' : 'vtdl-thieu', (dat ? '✓ ' : '✗ ') + nhan);
    r.appendChild(l);
    var b = el(doc, 'b', dat ? 'vtdl-ok' : 'vtdl-thieu');
    if (giaTri && giaTri.nodeType) b.appendChild(giaTri); else b.textContent = String(giaTri == null ? '' : giaTri);
    r.appendChild(b);
    return r;
  }

  function mountLoTab(host) {
    return khungTuVe(host, function (c) {
      var doc = c.doc, k = c.k;
      var st = trangThai();
      var goc = el(doc, 'div', 'vtdl');
      host.appendChild(goc);
      var loK = loKiepHienTai(), cap = capLoCua(loK), soLan = Number(loK.soLan) || 0;
      var tt = thienTuong(cap);

      // --- Lò hiện tại ---
      var the = el(doc, 'div', 'vtdl-the-lo cap-' + cap);
      if (cap > 1) the.style.setProperty('--pc', 'var(--pham-' + cap + ')');
      the.appendChild(bieuTuongLo(doc, cap, true));
      var tt1 = el(doc, 'div', 'vtdl-cot');
      var tenNode = el(doc, 'b', 'bnv-pham pham-' + cap, 'Lò ' + TEN_LO[cap] + ' · ' + cap + '/' + CAP_LO_MAX);
      var iLo = nutI(doc, MO_TA_LO[cap] + '\nCấp lò chỉ giữ trong kiếp này: kiếp mới bắt đầu lại lò Phàm. Thưởng tỉ lệ áp cho vật phẩm và ngự linh.');
      tenNode.appendChild(iLo.nut);
      tt1.appendChild(tenNode);
      tt1.appendChild(iLo.hop);
      var hs = el(doc, 'div', 'vtdl-hang-chip');
      hs.appendChild(theSo(doc, '+' + Math.round(thuongCapLo(cap) * 100) + '%', 'Tỉ lệ', '', 'vtdl-tl-cao'));
      hs.appendChild(theSo(doc, chuoiThienTuong(tt).replace('✦ ', ''), '✦ Thiên tượng', giaiThienTuong(tt), 'vtdl-vang'));
      hs.appendChild(theSo(doc, soDep(soLan), 'Đã khai', 'Số lần khai lò trong kiếp này (mọi thẻ).'));
      tt1.appendChild(hs);
      the.appendChild(tt1);
      goc.appendChild(the);
      var data = st && docData(st.run);

      // --- Thăng cấp ---
      if (cap < CAP_LO_MAX) {
        var dk = CAP_LO[cap + 1];
        var ttSau = thienTuong(cap + 1);
        goc.appendChild(k('section', { title: 'Thăng cấp lò' }));
        var kc = el(doc, 'div', 'vtdl-khung');
        var capMoi = truocSau(doc, el(doc, 'b', 'bnv-pham pham-' + cap, TEN_LO[cap]), el(doc, 'b', 'bnv-pham pham-' + (cap + 1), 'Lò ' + TEN_LO[cap + 1]), true);
        kc.appendChild(dong(doc, 'Cấp', capMoi, MO_TA_LO[cap + 1]));
        var tlA = '+' + Math.round(thuongCapLo(cap) * 100) + '%', tlB = '+' + Math.round(thuongCapLo(cap + 1) * 100) + '%';
        kc.appendChild(dong(doc, 'Tỉ lệ', tlA === tlB ? el(doc, 'span', null, tlA) : truocSau(doc, tlA, tlB, true)));
        kc.appendChild(dong(doc, 'Thiên tượng', truocSau(doc, chuoiThienTuong(tt).replace('✦ ', ''), chuoiThienTuong(ttSau).replace('✦ ', ''), true),
          'Song phẩm · Hoàn lượt · Hoàn phí khi lò thành.'));
        goc.appendChild(kc);

        // Điều kiện: checklist ✓/✗.
        var nvSt = st ? st.run.nhanVat : null;
        var duNghe = !!nvSt && duNgheLo(nvSt, dk.nghe);
        var linhThach = st ? Number(st.run.nhanVat.linhThach) || 0 : 0;
        var dsNl = st ? nguyenLieuCapLo(st.run.nhanVat, TT.content, cap + 1) : [];
        var coNl = dsNl.reduce(function (s, x) { return s + x.ranh; }, 0);
        var kd = el(doc, 'div', 'vtdl-khung');
        kd.appendChild(dongDieuKien(doc, soLan >= dk.lan, 'Đã khai', soDep(soLan) + '/' + dk.lan));
        var ngheNode = el(doc, 'span', null, moTaNgheCan(dk.nghe));
        ngheNode.title = 'Mỗi bậc là 1 nghề khác nhau trong 4 nghề (đan, khí, phù, trận), đạt bậc đó trở lên. Hiện: ' + moTaNgheCo(nvSt) + '.';
        ngheNode.appendChild(el(doc, 'span', 'hud-phu', ' · ' + moTaNgheCo(nvSt)));
        kd.appendChild(dongDieuKien(doc, duNghe, 'Nghề', ngheNode));
        var phiNode = el(doc, 'span');
        phiNode.appendChild(k('price', { amount: dk.phi }));
        kd.appendChild(dongDieuKien(doc, linhThach >= dk.phi, 'Linh thạch', phiNode));
        var nlNode = el(doc, 'span', null, Math.min(coNl, SO_NGUYEN_LIEU_CAP_LO) + '/' + SO_NGUYEN_LIEU_CAP_LO + ' ');
        nlNode.appendChild(nhanPham(doc, cap + 1));
        kd.appendChild(dongDieuKien(doc, coNl >= SO_NGUYEN_LIEU_CAP_LO, 'Nguyên liệu', nlNode));
        goc.appendChild(kd);
        var nlDung = layRe(dsNl, SO_NGUYEN_LIEU_CAP_LO);
        var demNl = demTheoId(nlDung);
        if (nlDung.length) {
          var xem = el(doc, 'div', 'vtdl-xem');
          Object.keys(demNl).forEach(function (id) {
            var o = el(doc, 'span', 'vtdl-o');
            o.appendChild(k('itemTile', { id: id, count: demNl[id] }));
            xem.appendChild(o);
          });
          goc.appendChild(tieuDeI(doc, 'Sẽ dùng', 'Nguyên liệu ' + TEN_PHAM[cap + 1] + ', rẻ nhất trước, không tính món đã khóa.'));
          goc.appendChild(xem);
        }
        var lyDo = !st ? 'Chưa vào kiếp nào' : lyDoBan(st.run) || (soLan < dk.lan ? 'Chưa đủ số lần khai' : !duNghe ? 'Nghề chưa đạt ' + moTaNgheCan(dk.nghe)
          : linhThach < dk.phi ? 'Thiếu ' + soDep(dk.phi - linhThach) + ' linh thạch' : coNl < SO_NGUYEN_LIEU_CAP_LO ? 'Thiếu nguyên liệu ' + TEN_PHAM[cap + 1] : '');
        if (lyDo) goc.appendChild(el(doc, 'div', 'vtdl-ly-do', lyDo));
        var nutCap = el(doc, 'div', 'vtdl-nut-chinh');
        nutCap.appendChild(k('button', {
          text: 'Thăng cấp lò', icon: 'arrow-up-circle', kind: 'chinh', disabled: !!lyDo, tip: lyDo || undefined,
          onClick: function () {
            xacNhanThe({
              loai: 'thang', title: 'Thăng cấp lò?', ok: 'Thăng cấp',
              mount: function (w, k2, d2) {
                w.appendChild(xnDau(d2, bieuTuongLo(d2, cap + 1, false),
                  truocSau(d2, el(d2, 'b', 'bnv-pham pham-' + cap, 'Lò ' + TEN_LO[cap]), el(d2, 'b', 'bnv-pham pham-' + (cap + 1), 'Lò ' + TEN_LO[cap + 1]), true),
                  tlA === tlB ? null : hangTag(d2, el(d2, 'span', 'hud-phu', 'Tỉ lệ'), truocSau(d2, tlA, tlB, true))));
                var mat = [];
                Object.keys(demNl).forEach(function (id) { mat.push(oIconDem(d2, k2, id, demNl[id], 24)); });
                w.appendChild(xnRuiRo(d2, 'Mất:', mat));
                w.appendChild(xnPhi(d2, k2, dk.phi, []));
              }
            }).then(function (ok) {
              if (!ok) return;
              var kq = goiHanhDong('thang_cap_lo', {});
              if (kq) MOD.ui.toast('Lò lên ' + TEN_LO[kq.capLo] + ' phẩm!');
              c.veLai(); baoKT();
            });
          }
        }));
        goc.appendChild(nutCap);
      } else {
        goc.appendChild(el(doc, 'p', 'vtdl-vang', '✦ Thần lò · cấp tối đa'));
      }

      // --- Hỏi xác nhận (3 mức) ---
      var hangHoi = el(doc, 'div', 'vtdl-hang-hoi'), mh = mucHoi();
      hangHoi.appendChild(tieuDeI(doc, 'Hỏi xác nhận', 'Luôn hỏi: mọi thao tác.\nKhi mất đồ: bỏ hỏi Khai lò đơn và Mua lượt.\nÍt hỏi: bỏ hỏi thêm Hàng loạt và Liên hoàn.\nDung hợp / Cắn nuốt / Tẩy dòng ngự linh, Thăng cấp lò và Đổi điểm sổ luôn hỏi.'));
      var nhomHoi = el(doc, 'div', 'vtdl-nhom-hoi');
      TEN_MUC_HOI.forEach(function (t, i) {
        nhomHoi.appendChild(k('button', { text: t, kind: i === mh ? 'chinh' : 'nho', onClick: function () { if (i !== mucHoi()) { datMucHoi(i); c.veLai(); } } }));
      });
      hangHoi.appendChild(nhomHoi);
      goc.appendChild(hangHoi);

      // --- Nhật ký (thu gọn) ---
      var nk = (data && data.nhatKy) || [];
      var tkp = (data && data.tkPham) || {};
      goc.appendChild(k('collapse', {
        title: 'Nhật ký kiếp này (' + nk.length + ')', open: !!UI.moNhatKy,
        onToggle: function (mo) { UI.moNhatKy = !!mo; },
        mount: function (h) {
          var d2 = h.ownerDocument;
          if (Object.keys(tkp).length) {
            var bang = el(d2, 'table', 'vtdl-bang');
            var tr0 = el(d2, 'tr');
            ['Phẩm', 'Lần', 'Thành', 'Thực tế', 'Lý thuyết'].forEach(function (s) { tr0.appendChild(el(d2, 'th', null, s)); });
            bang.appendChild(tr0);
            Object.keys(tkp).map(Number).sort(function (a, b) { return a - b; }).forEach(function (p) {
              var x = tkp[p], r = el(d2, 'tr'), c1 = el(d2, 'td');
              c1.appendChild(nhanPham(d2, p));
              r.appendChild(c1);
              r.appendChild(el(d2, 'td', null, String(x[0])));
              r.appendChild(el(d2, 'td', null, String(x[1])));
              r.appendChild(el(d2, 'td', x[0] ? mauTiLe(x[1] / x[0]) : null, x[0] ? phanTram(x[1] / x[0]) : '—'));
              r.appendChild(el(d2, 'td', null, BAC[p] ? phanTram(tiLeLoVat(p)) : '—'));
              bang.appendChild(r);
            });
            h.appendChild(bang);
            h.appendChild(tieuDeI(d2, '', '"Thực tế" tính cả các lần bảo đảm sau thất bại nên thường cao hơn lý thuyết. Nhật ký giữ ' + NHAT_KY_TOI_DA + ' lần gần nhất.'));
          }
          if (!nk.length) { h.appendChild(el(d2, 'p', 'hud-phu', 'Chưa khai lò kiếp này')); return; }
          var dsNk = el(d2, 'div', 'vtdl-nhat-ky');
          nk.forEach(function (x) {
            var r = el(d2, 'div', x.ok ? 'thanh' : 'bai');
            r.appendChild(el(d2, 'span', 'hud-phu', 'N' + x.n));
            r.appendChild(tag(d2, TEN_LOAI_NK[x.k] || x.k, x.ok ? 'var(--ngoc-luc)' : 'var(--chu-do)'));
            r.appendChild(el(d2, 'span', null, x.t));
            dsNk.appendChild(r);
          });
          h.appendChild(dsNk);
        }
      }));
    });
  }

  /* ======================== Thẻ: Sổ thành tựu (1.16.0) ======================== */

  var GIAI_SO = 'Món lần đầu ra từ lò vật phẩm (cả Song phẩm, Hàng loạt, Liên hoàn) được ghi sổ và cộng điểm: ' +
    'Hoàng ' + DIEM_SO[2] + ' · Huyền ' + DIEM_SO[3] + ' · Địa ' + DIEM_SO[4] + ' · Thiên ' + DIEM_SO[5] + ' · Tiên ' + DIEM_SO[6] + ' · Thần ' + DIEM_SO[7] +
    '. Đủ cả bộ (cùng loại, cùng phẩm) thưởng thêm ' + Math.round(THUONG_BO * 100) + '% điểm của bộ. Sổ và điểm giữ qua mọi kiếp.';
  function chuoiDiem(n) { return '◈ ' + soDep(n); }
  // Đầu thẻ Sổ: ◈ điểm còn · 📜 n/N món · bộ đủ.
  function dauSo(c) {
    var doc = c.doc, m = metaHienTai(), idx = chiMucSo(TT.content), so = m.so, n = 0, du = 0;
    idx.ds.forEach(function (key) {
      var b = idx.bo[key], co = 0;
      b.ids.forEach(function (id) { if (coTrongSo(so, id)) co++; });
      n += co;
      if (co >= b.ids.length) du++;
    });
    var hs = el(doc, 'div', 'vtdl-hang-chip');
    hs.appendChild(theSo(doc, chuoiDiem(diemCon(m)), 'Điểm còn', GIAI_SO + '\nĐã kiếm ' + soDep(Number(m.diemTong) || 0) + ', đã đổi ' + soDep(Number(m.diemDung) || 0) + '.', 'vtdl-vang'));
    hs.appendChild(theSo(doc, '📜 ' + soDep(n) + '/' + soDep(idx.tong), 'Món'));
    hs.appendChild(theSo(doc, du + '/' + idx.ds.length, 'Bộ đủ', '', du ? 'vtdl-tl-cao' : null));
    return { node: hs, m: m, idx: idx };
  }

  function mountSoBo(host) {
    return khungTuVe(host, function (c) {
      var doc = c.doc, k = c.k, goc = el(doc, 'div', 'vtdl');
      host.appendChild(goc);
      var dau = dauSo(c), m = dau.m, idx = dau.idx, so = m.so, boDa = m.boDaThuong || {};
      goc.appendChild(dau.node);
      var dsLoai = Object.keys(idx.theoLoai).sort(function (a, b) { return thuTuLoai(a) - thuTuLoai(b); });
      if (!dsLoai.length) { goc.appendChild(k('empty', { text: 'Chưa có bộ nào' })); return; }
      if (dsLoai.indexOf(UI.so.loai) < 0) UI.so.loai = dsLoai[0];
      function demBo(key) { var co = 0; idx.bo[key].ids.forEach(function (id) { if (coTrongSo(so, id)) co++; }); return co; }
      goc.appendChild(k('select', {
        value: UI.so.loai,
        options: dsLoai.map(function (l) {
          var co = 0, tong = 0;
          idx.theoLoai[l].forEach(function (key) { co += demBo(key); tong += idx.bo[key].ids.length; });
          return { value: l, label: tenLoai(l), hint: co + '/' + tong };
        }),
        onChange: function (v) { UI.so.loai = v; UI.so.mo = ''; c.veLai(); }
      }));
      var ds = el(doc, 'div', 'vtdl-cot');
      idx.theoLoai[UI.so.loai].forEach(function (key) {
        var b = idx.bo[key], co = demBo(key), tong = b.ids.length, mo = UI.so.mo === key;
        var hang = el(doc, 'button', 'vtdl-bo-hang' + (mo ? ' mo' : ''));
        hang.type = 'button';
        hang.setAttribute('aria-expanded', mo ? 'true' : 'false');
        hang.appendChild(nhanPham(doc, b.pham));
        hang.appendChild(k('progress', { value: co, max: tong, showValue: true, tone: co >= tong ? 'green' : 'gold' }));
        if (boDa[key]) hang.appendChild(chip(doc, '✓ đã thưởng', 'vtdl-ok', 'Đã nhận thưởng đủ bộ'));
        else hang.appendChild(chip(doc, '+' + diemBo(tong, b.pham), co >= tong ? 'vtdl-ok' : 'hud-phu', 'Đủ bộ thưởng thêm ' + diemBo(tong, b.pham) + ' điểm'));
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

  function mountSoDoi(host) {
    return khungTuVe(host, function (c) {
      var doc = c.doc, k = c.k, goc = el(doc, 'div', 'vtdl');
      host.appendChild(goc);
      var dau = dauSo(c), con = diemCon(dau.m), st = trangThai(), content = TT.content;
      goc.appendChild(dau.node);
      var tatCa = dsDoiDiem(content);
      if (!tatCa.length) { goc.appendChild(k('empty', { text: 'Chưa có món đổi được' })); return; }
      var coPham = {};
      tatCa.forEach(function (id) { coPham[phamCua(content.items.get(id))] = true; });
      var phamOpts = [{ value: TAT_CA, label: 'Tất cả phẩm' }];
      Object.keys(coPham).map(Number).sort(function (a, b) { return a - b; }).forEach(function (p) {
        phamOpts.push({ value: String(p), label: TEN_PHAM[p], hint: chuoiDiem(GIA_DOI[p]) });
      });
      if (UI.so.pham !== TAT_CA && !coPham[UI.so.pham]) UI.so.pham = TAT_CA;
      goc.appendChild(tieuDeI(doc, 'Đổi điểm', 'Chỉ món "chỉ khai bảo" (không mua, không luyện ra được). Giá theo phẩm: ' +
        [1, 2, 3, 4, 5, 6, 7].map(function (p) { return TEN_PHAM[p].replace(' phẩm', '') + ' ' + GIA_DOI[p]; }).join(' · ') + ' điểm. Món vào túi ngay.'));
      goc.appendChild(k('select', { value: UI.so.pham, options: phamOpts, onChange: function (v) { UI.so.pham = v; c.veLai(); } }));
      var ban = !st ? 'Chưa vào kiếp nào' : lyDoBan(st.run);
      var luoi = el(doc, 'div', 'vtdl-doi-luoi');
      tatCa.forEach(function (id) {
        var it = content.items.get(id), p = phamCua(it), gia = GIA_DOI[p];
        if (UI.so.pham !== TAT_CA && String(p) !== UI.so.pham) return;
        var du = con >= gia, lyDo = ban || (du ? '' : 'Thiếu ' + soDep(gia - con) + ' điểm');
        var o = el(doc, 'div', 'vtdl-doi-o' + (du ? '' : ' mo'));
        var ic = el(doc, 'span');
        ic.appendChild(k('itemTile', { id: id }));
        ic.title = it.ten;
        o.appendChild(ic);
        o.appendChild(el(doc, 'span', 'vtdl-ten-o bnv-pham pham-' + p, it.ten));
        o.appendChild(el(doc, 'b', du ? 'vtdl-vang' : 'vtdl-thieu', chuoiDiem(gia)));
        o.appendChild(k('button', {
          text: 'Đổi', kind: 'nho', disabled: !!lyDo, tip: lyDo || undefined,
          onClick: function () {
            xacNhanThe({
              loai: 'doi', title: 'Đổi điểm?', ok: 'Đổi',
              mount: function (w, k2, d2) {
                var ten = el(d2, 'b', 'bnv-pham pham-' + p, it.ten);
                w.appendChild(xnDau(d2, k2('itemIcon', { id: id, size: 44 }), ten,
                  hangTag(d2, el(d2, 'span', 'hud-phu', 'Điểm'), truocSau(d2, chuoiDiem(con), chuoiDiem(con - gia), false))));
                var r = el(d2, 'div', 'vtdl-xn-phi');
                r.appendChild(el(d2, 'span', null, 'Tốn'));
                r.appendChild(el(d2, 'b', 'vtdl-giam', chuoiDiem(gia) + ' điểm'));
                r.appendChild(el(d2, 'span', null, '· không hoàn'));
                w.appendChild(r);
              }
            }).then(function (ok) {
              if (!ok) return;
              try {
                var kq = goiHanhDong('doi_diem', { id: id });
                if (kq) MOD.ui.toast('Đã đổi · ' + it.ten);
              } catch (e) { MOD.log('Lỗi đổi điểm: ' + loiCua(e)); MOD.ui.toast('Lò trục trặc, xem Nhật ký mod.'); }
            });
          }
        }));
        luoi.appendChild(o);
      });
      goc.appendChild(luoi);
    });
  }

  function mountSoTab(host) {
    return mountTheCon(host, 'tabSo', [
      { id: 'bo', title: 'Bộ', mount: mountSoBo },
      { id: 'doi', title: 'Đổi điểm', mount: mountSoDoi }
    ]);
  }

  function mountNgu(host) { return mountLoNgu(host, 'ngu'); }
  function mountNuot(host) { return mountLoNgu(host, 'nuot'); }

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
      // Lấy dữ liệu kiếp (và d.lo) TRƯỚC khi ghi meta: kiếp đang dở của bản cũ còn đọc cấp lò cũ từ meta (xem layData).
      var d = null;
      try { d = ctx.data() ? layData(ctx) : null; } catch (e1) { d = null; }   // chưa vào kiếp: chỉ có meta
      var m = metaGop(ctx);
      if (arg && typeof arg.tuKiemTra === 'boolean') m.tuKiemTra = arg.tuKiemTra;
      if (arg && typeof arg.xacNhan === 'number') m.xacNhan = Math.max(0, Math.min(2, Math.round(arg.xacNhan)));
      ctx.setMetaData(m);
      try {
        if (d) {
          // Ghi giá trị mới vào bản sao trong kiếp TRƯỚC khi gộp, nếu không bản sao cũ sẽ đè lại (vd tắt tự kiểm không ăn).
          d.metaSao = saoChep(d.metaSao || {});
          if (typeof m.tuKiemTra === 'boolean') d.metaSao.tuKiemTra = m.tuKiemTra;
          if (typeof m.xacNhan === 'number') d.metaSao.xacNhan = m.xacNhan;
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

  var PHIEN_BAN = '1.17.0';
  var RELEASE_NOTES = [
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
          'Mỗi lần khai lò tốn 1 lượt. Mỗi năm hồi ' + LUOT_MOI_NAM + ' lượt, lưu tối đa ' + LUOT_TOI_DA + ' lượt (dùng chung mọi thẻ).',
          'Khai lò không tốn thời gian; chỉ không khai được khi đang giao chiến.',
          'Thẻ Cập nhật: xem phiên bản, bật tự kiểm tra bản mới mỗi 30 phút và cách cập nhật.',
          'Badge màu: huyết mạch / chất luyện (Phàm, Linh, Dị, Chân, Thần, Thánh / Hạ, Trung, Thượng, Cực, Hoàn mỹ, Thông thần), tu vi (giai · kỳ), bậc chiêu và bậc dòng. Rê chuột hoặc giữ ngón tay lên badge để xem tên đầy đủ.',
          'Kết quả gắn với thiên cơ của kiếp: nạp lại save không đổi được.'
        ]);
        muc('Vật phẩm', [
          SO_NGUYEN_LIEU + ' vật cùng loại, cùng phẩm (mọi loại trừ Lệnh bài) + linh thạch → 1 vật ngẫu nhiên cùng loại, phẩm kế tiếp.',
          'Chọn như Túi đồ: vật đầu tiên quyết định loại và phẩm. Vật đã khóa, đang lắp, đang trang bị, Nghịch Thiên, dị bảo không bỏ vào lò được.',
          'Phí mỗi lò: sàn theo phẩm hoặc ' + Math.round(TI_LE_PHI_GIA * 100) + '% tổng giá ' + SO_NGUYEN_LIEU + ' món bỏ vào, lấy số lớn hơn (định hướng nhân thêm). Món càng đắt phí càng cao.',
          'Tỉ lệ: Phàm 100%, mỗi phẩm giảm 10%. Thất bại luôn mất linh thạch; nguyên liệu dưới ' + TEN_PHAM[PHAM_NO_MAT_HET] + ' có ' + Math.round(TI_LE_GIU_NGUYEN_LIEU * 100) + '% cơ hội giữ lại, từ ' + TEN_PHAM[PHAM_NO_MAT_HET] + ' trở lên mất cả ' + SO_NGUYEN_LIEU + ' món.',
          'Bảo đảm: bại ' + PITY_CAN + ' lần liền ở cùng phẩm thì lần sau ở phẩm đó chắc chắn thành. Thành công thì đếm lại từ 0.',
          'Thành phẩm là vật thường, giao dịch được, cộng dồn vào ô sẵn có.'
        ]);
        muc('Hàng loạt', [
          'Chọn nhóm cùng loại, cùng phẩm và số lò. Lò tự lấy vật rẻ nhất; mỗi lò ' + SO_NGUYEN_LIEU + ' vật, 1 lượt, tung riêng, phí tính theo món của lò đó, đếm bại liền vẫn tính nối tiếp.',
          'Luyện liên hoàn: chọn phẩm đầu và phẩm đích; lò tự khai nối tiếp, thành phẩm bậc dưới dùng tiếp cho bậc trên, dừng khi ra vật phẩm đích.'
        ]);
        muc('Định hướng & thiên tượng', [
          'Thẻ Vật phẩm: chọn hệ cho thành phẩm (Kim, Mộc, Thủy, Hỏa, Thổ, Lôi, Băng, Phong, Ám), phí ×' + HE_SO_PHI_DINH_HUONG + '. Công pháp / pháp khí còn chọn được loại ngự linh (Thú, Khôi lỗi, Hồn, Thi, Trùng), phí ×' + HE_SO_PHI_DINH_HUONG + '; chọn cả hệ và ngự linh thì phí ×' + HE_SO_PHI_HAI_DINH_HUONG + '.',
          'Khi lò thành có thể gặp thiên tượng: Song phẩm (ra thêm 1 vật), Hoàn lượt, Hoàn phí. Lò Phàm 2% / 2% / 3%, mỗi cấp lò +0,5%, tối đa 5%.'
        ]);
        muc('Sổ thành tựu', [
          GIAI_SO,
          'Thẻ 📜 Sổ: xem từng bộ (món đã ra rõ, chưa ra mờ) và đổi điểm lấy món chỉ khai bảo. Giá theo phẩm: ' + [1, 2, 3, 4, 5, 6, 7].map(function (p) { return GIA_DOI[p]; }).join(' / ') + ' điểm (Phàm → Thần).'
        ]);
        muc('Ngự linh', [
          SO_NGU_LINH + ' con cùng loại, cùng huyết mạch (không cần cùng giống, cùng giai). Con chọn đầu là con chính.',
          'Tỉ lệ theo huyết mạch con chính: ' + GIAI_TI_LE_NGU + ' (cộng thưởng lò). Thành: con chính lên 1 bậc huyết mạch.',
          GIAI_BAI_NGU + ' Con đang bị thương phải tu bổ trước.'
        ]);
        muc('Cắn nuốt', [
          'Con chính nuốt ' + SO_HIEN_TE_NUOT + ' con hiến tế cùng loại (huyết mạch tối thiểu thấp hơn con chính 1 bậc) để lấy 1 chiêu, đặc tính hoặc dòng.',
          'Thêm vào ô trống, thay thế thứ đang có khi hết ô, hoặc nâng bậc nếu con chính đã có (chiêu tối đa bậc 3, dòng tối đa bậc Thiên).',
          'Tốn ' + SO_THUC_AN_NUOT + ' món thức ăn ngự linh hợp con (phẩm ≥ giai con chính + 1), linh thạch và 1 lượt. Luôn thành; con chính giảm 1 tiểu cảnh giới.'
        ]);
        muc('Tẩy dòng', [
          'Hiến tế 1 con cùng loại (huyết mạch bất kỳ) để xóa 1 dòng xấu của con chính. Phí theo huyết mạch con chính, 1 lượt. Luôn thành; con chính giảm 1 tiểu cảnh giới.'
        ]);
        muc('Lò', [
          'Lò 7 cấp: Phàm → Hoàng → Huyền → Địa → Thiên → Tiên → Thần. Mỗi cấp +1% tỉ lệ thành (tối đa +5%) và tăng thiên tượng.',
          'Thăng cấp: đủ số lần khai lò (trong kiếp), linh thạch, ' + SO_NGUYEN_LIEU_CAP_LO + ' nguyên liệu đúng phẩm cấp mới, và nghề (đan, khí, phù, trận, mỗi bậc là 1 nghề khác nhau): Hoàng 1 Sư · Huyền 2 Sư · Địa 2 Đại sư · Thiên 3 Tông · Tiên 2 Thánh + 1 Tông · Thần cả 4 nghề Thánh. Số lần khai: 40 · 100 · 200 · 400 · 700 · 1200.',
          'Cấp lò và số lần khai chỉ tính trong kiếp: mỗi kiếp mới bắt đầu lại lò Phàm, 0 lần. Sổ thành tựu và điểm vẫn giữ.',
          'Mua thêm lượt (nút + cạnh thanh Lượt dung hợp): ' + giaMuaLuot(0) + ' / ' + giaMuaLuot(1) + ' / ' + giaMuaLuot(2) + ' linh thạch, tối đa ' + MUA_LUOT_TOI_DA + ' lượt mỗi năm. Nhật ký lưu ' + NHAT_KY_TOI_DA + ' lần gần nhất.'
        ]);
        w.appendChild(el(doc, 'h3', null, 'Bảng tỉ lệ vật phẩm'));
        var bang = el(doc, 'div');
        bangTiLe(bang, true);
        w.appendChild(bang);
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
      { id: 'loat', title: 'Loạt', mount: mountLoat },
      { id: 'lien', title: 'Liên hoàn', mount: mountLien }
    ]);
  }
  function mountNguTab(host) {
    return mountTheCon(host, 'tabNgu', [
      { id: 'ngu', title: 'Dung', mount: mountNgu },
      { id: 'nuot', title: 'Nuốt', mount: mountNuot },
      { id: 'tay', title: 'Tẩy', mount: mountTay }
    ]);
  }

  function mountLo(host) {
    var doc = host.ownerDocument;
    // Thân modal của game không tự cuộn: cho khung của mod tự cuộn (sửa lỗi không cuộn được trên điện thoại).
    host.style.flex = '1 1 auto';
    host.style.minHeight = '0';
    host.style.overflowY = 'auto';
    host.style.overflowX = 'hidden';
    host.style.webkitOverflowScrolling = 'touch';
    host.style.overscrollBehavior = 'contain';

    host.appendChild(el(doc, 'style', null, CSS));
    var goc = el(doc, 'div', 'vtdl');
    host.appendChild(goc);

    // Đầu lò 2 hàng:  鼎 Lò Huyền ⓘ  ◈ 12,4 vạn  [?]  /  Lượt ▰▰▱ 3/10 [+] ⏳2n
    var dau = el(doc, 'div', 'vtdl-dau');
    var oTrangThai = el(doc, 'div', 'vtdl-dau-cot');
    dau.appendChild(oTrangThai);
    var nutDau = el(doc, 'div', 'vtdl-nut-dau');
    var kitDau = [
      MOD.ui.kit.button({ text: '?', kind: 'nho', tip: 'Cách chơi', onClick: moGioiThieu })
    ];
    kitDau[0].classList.add('vtdl-hoi');
    kitDau.forEach(function (b) { nutDau.appendChild(b); });
    dau.appendChild(nutDau);
    goc.appendChild(dau);
    var huyTT = khungTuVe(oTrangThai, function (c) {
      var cap = capLoHienTai();
      var h1 = el(c.doc, 'div', 'vtdl-dau-hang');
      h1.appendChild(bieuTuongLo(c.doc, cap, false));
      var ten = el(c.doc, 'span', 'vtdl-ten-lo bnv-pham pham-' + cap, 'Lò ' + TEN_LO[cap]);
      var iLo = nutI(c.doc, MO_TA_LO[cap] + '\nTỉ lệ +' + Math.round(thuongCapLo(cap) * 100) + '% · ' + giaiThienTuong(thienTuong(cap)) + '\nCấp lò chỉ trong kiếp này (thẻ Lò).');
      ten.appendChild(iLo.nut);
      h1.appendChild(ten);
      oTrangThai.appendChild(h1);
      var st = trangThai();
      if (!st) { oTrangThai.appendChild(iLo.hop); h1.appendChild(el(c.doc, 'span', 'hud-phu', 'Chưa vào kiếp')); return; }
      var nv = st.run.nhanVat, lt = tinhLuot(docData(st.run), st.run.nam);
      var lt2 = el(c.doc, 'span');
      lt2.appendChild(c.k('price', { amount: Number(nv.linhThach) || 0 }));
      h1.appendChild(lt2);
      oTrangThai.appendChild(iLo.hop);

      var h2 = el(c.doc, 'div', 'vtdl-dau-hang');
      h2.appendChild(c.k('progress', { value: lt.luot, max: LUOT_TOI_DA, label: 'Lượt', showValue: true, tone: lt.luot > 0 ? 'gold' : 'red' }));
      var daMua = soDaMuaNam(docData(st.run), st.run.nam), giaMua = giaMuaLuot(daMua), coLT = Number(nv.linhThach) || 0;
      var lyDoMua = lyDoBan(st.run) || (daMua >= MUA_LUOT_TOI_DA ? 'Năm nay đã mua đủ ' + MUA_LUOT_TOI_DA + ' lượt' : coLT < giaMua ? 'Thiếu ' + soDep(giaMua - coLT) + ' linh thạch' : '');
      var nutMua = c.k('button', {
        text: '+', kind: 'nho', disabled: !!lyDoMua,
        tip: lyDoMua || ('Mua 1 lượt: ' + soDep(giaMua) + ' linh thạch (' + daMua + '/' + MUA_LUOT_TOI_DA + ' năm nay)'),
        onClick: function () {
          xacNhanThe({
            loai: 'mua', title: 'Mua 1 lượt?', ok: 'Mua',
            mount: function (w, k2, d2) {
              w.appendChild(xnDau(d2, el(d2, 'span', 'vtdl-dinh', '鼎'), truocSau(d2, 'Lượt ' + lt.luot, String(lt.luot + 1), true),
                el(d2, 'span', 'hud-phu', 'Năm nay ' + daMua + '/' + MUA_LUOT_TOI_DA)));
              var iGia = nutI(d2, 'Giá ' + giaMuaLuot(0) + ' / ' + giaMuaLuot(1) + ' / ' + giaMuaLuot(2) + ' linh thạch, đặt lại mỗi năm. Lượt mua được vượt trần ' + LUOT_TOI_DA + '.');
              var p = xnPhi(d2, k2, giaMua, [iGia.nut]);
              w.appendChild(p);
              w.appendChild(iGia.hop);
            }
          }).then(function (ok) { if (!ok) return; var kq = goiHanhDong('mua_luot', {}); if (kq) MOD.ui.toast('+1 lượt · ◈ ' + soDep(kq.gia)); });
        }
      });
      nutMua.classList.add('vtdl-nut-mua');
      h2.appendChild(nutMua);
      var hoi = el(c.doc, 'span', 'hud-phu', lt.luot >= LUOT_TOI_DA ? 'Đầy' : '⏳' + lt.conNam + 'n');
      hoi.title = lt.luot >= LUOT_TOI_DA ? 'Lượt đã đầy' : '+' + LUOT_MOI_NAM + ' lượt sau ' + lt.conNam + ' năm (tối đa ' + LUOT_TOI_DA + ')';
      h2.appendChild(hoi);
      oTrangThai.appendChild(h2);
    });

    // Gộp thẻ cũ (Vật phẩm / Hàng loạt / Ngự linh / Cắn nuốt / Tẩy dòng) về các thẻ chính (1.16.0: thêm thẻ Sổ).
    var CU = { loat: ['vat', 'tabVat', 'loat'], nuot: ['ngu', 'tabNgu', 'nuot'], tay: ['ngu', 'tabNgu', 'tay'] };
    if (CU[UI.tab]) { UI[CU[UI.tab][1]] = CU[UI.tab][2]; UI.tab = CU[UI.tab][0]; }
    var tabs = MOD.ui.kit.tabs({
      value: UI.tab,
      tabs: [
        { id: 'vat', title: '丹 Vật', mount: mountVatTab },
        { id: 'ngu', title: '獸 Ngự linh', mount: mountNguTab },
        { id: 'lo', title: '鼎 Lò', mount: mountLoTab },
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

  function chuoiLuot() {
    var st = trangThai();
    if (!st) return '';
    return tinhLuot(docData(st.run), st.run.nam).luot + '/' + LUOT_TOI_DA;
  }

  function mountDock(host) {
    var doc = host.ownerDocument, kit = MOD.ui.kit, kitEls = [], huy = null;
    function ve() {
      kitEls.forEach(function (e) { try { e.destroy(); } catch (x) { /* bỏ qua */ } });
      kitEls = [];
      host.replaceChildren();
      var w = el(doc, 'div', 'vtdl-dock'), s = chuoiLuot();
      w.appendChild(el(doc, 'span', 'hud-phu', s ? 'Lượt dung hợp: ' + s : 'Chưa vào kiếp'));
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
    mod.addAction('thang_cap_lo', hanhDongThangCapLo);
    mod.addAction('mua_luot', hanhDongMuaLuot);
    mod.addAction('tay_dong', hanhDongTayDong);
    mod.addAction('doi_diem', hanhDongDoiDiem);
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
    description: 'Lò dung hợp vật phẩm và ngự linh: dung hợp, hàng loạt, tăng huyết mạch, cắn nuốt.',
    url: 'https://github.com/taivn-bean/van-kiep-tu-tien-mods',
    boot: boot,
    ready: ready
  });
})();
