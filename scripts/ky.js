// Ký bản phát hành để bộ tự cập nhật trong mod chấp nhận.
//   node scripts/ky.js [id_mod]          (mặc định van_tuong_dung_lo)
// Tạo:
//   dist/ban/<id>/<version>.js   bản mã cố định của phiên bản (không bao giờ sửa lại)
//   dist/<id>.ban.json           kê khai đã ký: { id, version, tep, kichThuoc, sha256, ky, ngay }
// Chuỗi được ký: "<id>|<version>|<sha256 hex>" bằng ECDSA P-256 / SHA-256, chữ ký dạng IEEE P1363 (r||s, base64)
// để WebCrypto (crypto.subtle.verify) trong trình duyệt kiểm được.
'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const os = require('os');

const id = process.argv[2] || 'van_tuong_dung_lo';
const goc = path.resolve(__dirname, '..');
const tepJs = path.join(goc, 'mods', id, 'main.js');
const tepKhoa = process.env.VKM_KHOA_KY || path.join(os.homedir(), '.van-kiep-mods', 'khoa-ky-rieng.pem');

if (!fs.existsSync(tepKhoa)) {
  console.error('Không thấy khóa bí mật ' + tepKhoa + '. Chạy: node scripts/tao-khoa.js');
  process.exit(1);
}
const ma = fs.readFileSync(tepJs, 'utf8');
const mVer = /^[ \t]*var PHIEN_BAN = '(\d+\.\d+\.\d+)';/m.exec(ma);
if (!mVer) { console.error('main.js thiếu var PHIEN_BAN'); process.exit(1); }
const version = mVer[1];

// Khóa công khai trong main.js phải khớp khóa bí mật, nếu không người chơi sẽ từ chối bản này.
const khoaRieng = crypto.createPrivateKey(fs.readFileSync(tepKhoa));
const jwk = crypto.createPublicKey(khoaRieng).export({ format: 'jwk' });
if (ma.indexOf(jwk.x) < 0 || ma.indexOf(jwk.y) < 0) {
  console.error('KHOA_KY trong main.js không khớp khóa bí mật ở ' + tepKhoa + '.');
  process.exit(1);
}
try { new Function(ma); } catch (e) { console.error('main.js lỗi cú pháp: ' + e.message); process.exit(1); }

const buf = Buffer.from(ma, 'utf8');
const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
const thongDiep = Buffer.from(id + '|' + version + '|' + sha256, 'utf8');
const ky = crypto.sign('sha256', thongDiep, { key: khoaRieng, dsaEncoding: 'ieee-p1363' }).toString('base64');
// Tự kiểm lại chữ ký trước khi ghi.
if (!crypto.verify('sha256', thongDiep, { key: crypto.createPublicKey(khoaRieng), dsaEncoding: 'ieee-p1363' }, Buffer.from(ky, 'base64'))) {
  console.error('Tự kiểm chữ ký thất bại.'); process.exit(1);
}

const tepBanRel = 'ban/' + id + '/' + version + '.js';
const tepBan = path.join(goc, 'dist', tepBanRel);
fs.mkdirSync(path.dirname(tepBan), { recursive: true });
if (fs.existsSync(tepBan) && fs.readFileSync(tepBan).toString('utf8') !== ma) {
  console.error('dist/' + tepBanRel + ' đã có với nội dung KHÁC. Bản đã phát hành không được sửa: hãy nâng version.');
  process.exit(1);
}
fs.writeFileSync(tepBan, buf);
const keKhai = { id, version, tep: tepBanRel, kichThuoc: buf.length, sha256, ky, ngay: new Date().toISOString().slice(0, 10) };
fs.writeFileSync(path.join(goc, 'dist', id + '.ban.json'), JSON.stringify(keKhai, null, 2) + '\n');
console.log('Đã ký ' + id + ' v' + version + ' → dist/' + id + '.ban.json, dist/' + tepBanRel + ' (' + buf.length + ' byte)');
