# Mod cho Vạn Kiếp Tu Tiên

Các mod cho game web [Vạn Kiếp Tu Tiên](https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/) (game 0.0.2, API mod 1).

## Vạn Tượng Dung Lô

Lò dung hợp mở từ menu Mod (ô "Vạn Tượng Dung Lô"):

- **Vật phẩm:** 3 vật cùng loại, cùng phẩm cộng linh thạch ra 1 vật ngẫu nhiên phẩm kế tiếp. Có bảo đảm sau lần thất bại.
- **Hàng loạt:** khai nhiều lò liền một lúc.
- **Ngự linh:** dung hợp 2 con để tăng huyết mạch.
- **Cắn nuốt:** lấy, thay hoặc nâng chiêu, đặc tính, dòng từ con hiến tế.

Bấm nút **?** trong lò để xem hướng dẫn, nút **Release note** để xem thay đổi.

### Cài đặt (tự cập nhật được)

1. Trong game, mở **Mods**.
2. Dán link sau vào ô **"Dán link tới .zip / .js"**, rồi bấm **Cài**:

   ```
   https://raw.githubusercontent.com/taivn-bean/van-kiep-tu-tien-mods/main/dist/van_tuong_dung_lo.zip
   ```

3. Khi có bản mới, bấm **"Kiểm bản mới"** ở mod trong màn Mods, rồi bấm nút tải bản mới. Game không tự kiểm tra, phải bấm tay.

Nếu trước đó đã cài mod từ tệp, hãy gỡ bản đó rồi cài lại bằng link để dùng được "Kiểm bản mới".
Sau khi bản mới được đẩy lên, link có thể bị lưu đệm vài phút. Nếu vẫn báo "Đã là bản mới nhất" thì chờ một lát rồi thử lại.

Cũng có thể tải [dist/van_tuong_dung_lo.zip](dist/van_tuong_dung_lo.zip) về rồi dùng **"Cài từ tệp"**, nhưng cách này không dùng được "Kiểm bản mới".

## Phát hành bản mới (cho người làm mod)

```powershell
# 1. Sửa mods/van_tuong_dung_lo/main.js, thêm mục mới vào RELEASE_NOTES.
# 2. Nâng phiên bản và đóng gói (ghi version vào mod.yaml + main.js, tạo dist/van_tuong_dung_lo.zip):
./scripts/dong-goi.ps1 -Version 1.9.2
# 3. Đẩy lên GitHub:
git add -A
git commit -m "Vạn Tượng Dung Lô 1.9.2"
git push
```

Luôn giữ nguyên tên `dist/van_tuong_dung_lo.zip` để link cài không đổi.
