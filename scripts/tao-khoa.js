// Tạo cặp khóa ECDSA P-256 để ký bản phát hành mod (chạy MỘT lần).
//   node scripts/tao-khoa.js
// - Khóa BÍ MẬT lưu NGOÀI repo: ~/.van-kiep-mods/khoa-ky-rieng.pem (tuyệt đối không commit, nhớ sao lưu).
// - In ra khóa CÔNG KHAI dạng JWK để dán vào hằng KHOA_KY trong main.js của mod.
'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const os = require('os');

const thuMuc = path.join(os.homedir(), '.van-kiep-mods');
const tepRieng = path.join(thuMuc, 'khoa-ky-rieng.pem');

if (fs.existsSync(tepRieng) && !process.argv.includes('--de')) {
  console.error('Đã có khóa ở ' + tepRieng + '. Không tạo đè (thêm --de nếu chắc chắn muốn tạo khóa mới).');
  const pub = crypto.createPublicKey(crypto.createPrivateKey(fs.readFileSync(tepRieng)));
  console.log('Khóa công khai hiện tại (JWK):');
  console.log(JSON.stringify(pub.export({ format: 'jwk' })));
  process.exit(0);
}

const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' });
fs.mkdirSync(thuMuc, { recursive: true });
fs.writeFileSync(tepRieng, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
console.log('Đã lưu khóa bí mật: ' + tepRieng + ' (hãy sao lưu, mất là phải đổi khóa).');
console.log('Khóa công khai (JWK), dán vào KHOA_KY trong main.js:');
console.log(JSON.stringify(publicKey.export({ format: 'jwk' })));
