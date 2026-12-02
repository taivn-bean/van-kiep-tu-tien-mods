// Thu gọn main.js của mod bằng terser (bỏ chú thích, rút tên biến cục bộ, nén biểu thức).
// Dùng: node scripts/thu-gon.js <main.js nguồn> <main.js ra> [dòng đầu giữ lại]
// Gọi từ dong-goi.ps1 khi mod.yaml có dòng "# dong-goi: thu-gon". Phiên bản terser ghim trong package.json
// để máy và GitHub Actions ra cùng một file (ZIP không đổi thì giữ file cũ).
'use strict';
const fs = require('fs');
const { minify } = require('terser');

const [vao, ra, dau] = process.argv.slice(2);
if (!vao || !ra) { console.error('Dùng: node scripts/thu-gon.js <vào> <ra> [dòng đầu]'); process.exit(2); }

(async () => {
  const src = fs.readFileSync(vao, 'utf8');
  const kq = await minify(src, {
    ecma: 2021,
    compress: { passes: 2 },
    mangle: true,                       // chỉ tên cục bộ; mã bọc trong IIFE nên không đụng biến toàn cục
    format: { comments: 'some',   // giữ chú thích /*! ... */ (ghi công giấy phép thư viện nhúng)
                ascii_only: false, preamble: dau ? '/*! ' + dau.replace(/\*\//g, '') + ' */' : undefined }
  });
  if (!kq || typeof kq.code !== 'string' || !kq.code) throw new Error('terser không trả mã');
  fs.writeFileSync(ra, kq.code + '\n', 'utf8');
  console.log('Thu gọn: ' + Math.round(src.length / 1024) + ' KB → ' + Math.round(kq.code.length / 1024) + ' KB');
})().catch((e) => { console.error('Thu gọn lỗi:', e && e.message || e); process.exit(1); });
