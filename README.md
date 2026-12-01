# Mod cho Vạn Kiếp Tu Tiên

Các mod cho game web [Vạn Kiếp Tu Tiên](https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/) (game 0.0.2, API mod 1).

## Vạn Tượng Dung Lô

Lò dung hợp mở từ menu Mod (ô "Vạn Tượng Dung Lô"):

- **Vật phẩm:** 3 vật cùng loại, cùng phẩm cộng linh thạch ra 1 vật ngẫu nhiên phẩm kế tiếp. Có bảo đảm sau lần thất bại.
- **Hàng loạt:** khai nhiều lò liền một lúc.
- **Ngự linh:** dung hợp 2 con để tăng huyết mạch.
- **Cắn nuốt:** lấy, thay hoặc nâng chiêu, đặc tính, dòng từ con hiến tế.

Bấm nút **?** trong lò để xem hướng dẫn, nút **Release note** để xem thay đổi.

### Cài đặt

Chọn **một** trong hai cách dưới. Không cài cả hai cùng lúc, vì game sẽ báo trùng id mod.

#### Cách 1: Userscript, tự cập nhật hoàn toàn (khuyến nghị)

1. Cài tiện ích [Tampermonkey](https://www.tampermonkey.net/) hoặc [Violentmonkey](https://violentmonkey.github.io/) cho trình duyệt.
2. Mở link sau và bấm **Install** / **Cài đặt** trong trang tiện ích hiện ra:

   ```
   https://raw.githubusercontent.com/taivn-bean/van-kiep-tu-tien-mods/main/dist/van_tuong_dung_lo.user.js
   ```

3. Tải lại trang game. Mod hiện trong màn Mods với nhãn "Userscript".

Tiện ích tự kiểm tra và tải bản mới (mặc định khoảng một ngày một lần; muốn ngay thì bấm "Kiểm tra cập nhật" trong tiện ích). Bật / tắt mod ngay trong tiện ích.

#### Cách 2: Cài từ link trong game

1. Trong game, mở **Mods**.
2. Dán link sau vào ô **"Dán link tới .zip / .js"**, rồi bấm **Cài**:

   ```
   https://raw.githubusercontent.com/taivn-bean/van-kiep-tu-tien-mods/main/dist/van_tuong_dung_lo.zip
   ```

3. Khi có bản mới, bấm **"Kiểm bản mới"** ở mod trong màn Mods, rồi bấm nút tải bản mới. Game không tự kiểm tra, phải bấm tay.

Nếu trước đó đã cài mod từ tệp, hãy gỡ bản đó rồi cài lại bằng link.
Link có thể bị lưu đệm vài phút sau khi có bản mới. Nếu vẫn báo "Đã là bản mới nhất" thì chờ một lát rồi thử lại.

## Phát hành bản mới (cho người làm mod)

Việc phát hành đã được tự động bằng GitHub Actions ([.github/workflows/phat-hanh.yml](.github/workflows/phat-hanh.yml)). Mỗi lần push lên `main` có sửa trong `mods/`:

- **Chưa nâng version** trong `mod.yaml`: tự tăng bản vá (vd 1.9.1 → 1.9.2) và tự thêm mục release note "Cập nhật nhỏ, sửa lỗi." nếu chưa có.
- **Đã nâng version bằng tay** (bản lớn, có release note riêng): giữ nguyên version.
- **Sau đó:** tự đóng gói `dist/<id>.zip`, `dist/<id>.user.js`, `dist/<id>.meta.js` rồi commit lại.

```powershell
# Sửa nhỏ: chỉ cần sửa mã rồi đẩy lên, Actions lo phần còn lại.
git add -A; git commit -m "Sửa ..."; git push

# Bản lớn: tự đặt version và viết release note (thêm mục vào RELEASE_NOTES trong main.js) trước khi đẩy.
./scripts/dong-goi.ps1 -Version 1.10.0
git add -A; git commit -m "Vạn Tượng Dung Lô 1.10.0"; git push

# Actions sẽ commit thêm bản đóng gói, nhớ kéo về trước khi sửa tiếp:
git pull
```

Luôn giữ nguyên tên file trong `dist/` để link cài không đổi.
