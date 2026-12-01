# Mod cho Vạn Kiếp Tu Tiên

Các mod cho game web [Vạn Kiếp Tu Tiên](https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/) (game 0.0.2, API mod 1).

## Vạn Tượng Dung Lô

Lò dung hợp mở từ menu Mod (ô "Vạn Tượng Dung Lô"):

- **Vật phẩm:** 3 vật cùng loại, cùng phẩm cộng linh thạch ra 1 vật ngẫu nhiên phẩm kế tiếp. Có bảo đảm sau lần thất bại.
- **Hàng loạt:** khai nhiều lò liền một lúc.
- **Ngự linh:** dung hợp 2 con để tăng huyết mạch.
- **Cắn nuốt:** lấy, thay hoặc nâng chiêu, đặc tính, dòng từ con hiến tế.

Bấm nút **?** trong lò để xem hướng dẫn; thẻ **Cập nhật** có ghi chú phát hành.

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

### Tự cập nhật ngay trong game (mọi cách cài)

Từ bản 1.11.0, mở lò → thẻ **Cập nhật**:

- **Ô "Tự kiểm tra bản mới mỗi 30 phút":** mặc định tắt. Bật thì mod tự xem có bản mới không.
- **Nút "Cập nhật lên vX":** mod tải bản mới từ repo này, **kiểm chữ ký số** (chỉ nhận bản do tác giả ký), hỏi bạn rồi lưu trong trình duyệt. Tải lại trang là dùng bản mới.
- **Khi bản mới lỗi lúc khởi động:** mod tự quay về bản đã cài. Có nút "Quay về bản đã cài" nếu muốn bỏ bản tải về.
- **Khi cài bản mới hơn qua link / userscript:** bản tải về tự được bỏ.

## Trợ Lý Gọn

Cửa sổ trợ lý giao diện theo game, mở từ menu Mod (ô "Trợ Lý Gọn") hoặc phím **Alt+T**:

- **Đề xuất · Lưu phái & đồ:** 3 hướng tu hợp nhất với thể chất, linh căn, đồ đang có; mỗi hướng kèm tâm pháp, đấu pháp, pháp khí, bảo vật nên lấy ở cảnh giới hiện tại hoặc cảnh giới kế.
- **Đề xuất · Đường ngự linh:** xếp 5 nhánh (Thú, Khôi Lỗi, Cổ Trùng, Thi, Quỷ), mỗi nhánh có công pháp và pháp khí hợp hệ linh căn và cảnh giới. Bấm vào món để xem ảnh và thẻ chi tiết của game.
- **Tự động:** reroll tư chất, săn yêu, chọn trong sự kiện.
- **Tra cứu:** Dị bảo (kèm báo khi boss rơi dị bảo xuất hiện).

Không bật cùng mod "Vạn Kiếp Tu Tiên Tool · Trợ Lý" bản gốc (hai bản dùng chung biến toàn cục).

### Cài đặt

Chọn **một** cách:

- **Userscript (tự cập nhật):** cài Tampermonkey / Violentmonkey rồi mở

  ```
  https://raw.githubusercontent.com/taivn-bean/van-kiep-tu-tien-mods/main/dist/tro_ly_gon.user.js
  ```

- **Cài từ link trong game:** Mods → dán link dưới vào ô "Dán link tới .zip / .js" → **Cài**. Có bản mới thì bấm **"Kiểm bản mới"**.

  ```
  https://raw.githubusercontent.com/taivn-bean/van-kiep-tu-tien-mods/main/dist/tro_ly_gon.zip
  ```

Bản trong `dist/` đã thu gọn (minify). Mã đọc được nằm ở [mods/tro_ly_gon](mods/tro_ly_gon).

### Ghi công

Trợ Lý Gọn là bản rút gọn và sửa lại từ mod **"Vạn Kiếp Tu Tiên Tool · Trợ Lý"** của **Minhndt3** và **Shgphuoc** ([GPhuoc/van-kiep-tro-ly](https://github.com/GPhuoc/van-kiep-tro-ly)). Phần lõi tính toán (đọc lõi game, chấm hướng tu, tự động săn yêu / sự kiện / reroll, Dị bảo) là của các tác giả này. Phần sửa trong bản này: bỏ bộ tự cập nhật, giữ 6 thẻ, giao diện theo game, thẻ Đề xuất.

Repo gốc chưa công bố giấy phép. Nếu tác giả gốc không muốn bản này được phát hành, mình sẽ gỡ.

## Phát hành bản mới (cho người làm mod)

Việc phát hành đã được tự động bằng GitHub Actions ([.github/workflows/phat-hanh.yml](.github/workflows/phat-hanh.yml)). Mỗi lần push lên `main` có sửa trong `mods/`:

- **Chưa nâng version** trong `mod.yaml`: tự tăng bản vá (vd 1.9.1 → 1.9.2) và tự thêm mục release note "Cập nhật nhỏ, sửa lỗi." nếu chưa có.
- **Đã nâng version bằng tay** (bản lớn, có release note riêng): giữ nguyên version.
- **Sau đó:** tự đóng gói `dist/<id>.zip`, `dist/<id>.user.js`, `dist/<id>.meta.js` rồi commit lại.

```powershell
# Sửa nhỏ: chỉ cần sửa mã rồi đẩy lên, Actions lo phần còn lại.
git add -A; git commit -m "Sửa ..."; git push

# Bản lớn: tự đặt version, viết release note (thêm mục vào RELEASE_NOTES trong main.js) và KÝ trước khi đẩy.
# -Ky tạo dist/<id>.ban.json + dist/ban/<id>/<ver>.js đã ký cho bộ tự cập nhật trong game.
./scripts/dong-goi.ps1 -Version 1.12.0 -Ky
git add -A; git commit -m "Vạn Tượng Dung Lô 1.12.0"; git push

# Actions sẽ commit thêm bản đóng gói, nhớ kéo về trước khi sửa tiếp:
git pull
```

Luôn giữ nguyên tên file trong `dist/` để link cài không đổi.

Mod có dòng `# dong-goi: thu-gon` trong `mod.yaml` được thu gọn (terser) khi đóng gói: chạy `npm ci` một lần ở gốc repo trước `dong-goi.ps1`. Actions tự cài.

### Khóa ký

- **Tạo một lần:** `node scripts/tao-khoa.js`. Khóa **bí mật** lưu ở `~/.van-kiep-mods/khoa-ky-rieng.pem`, ngoài repo, không commit, không đưa lên GitHub Actions. Hãy sao lưu khóa này.
- **Khóa công khai** nằm trong `KHOA_KY` ở `main.js`.
- **Bản do Actions tự nâng** (sửa nhỏ, không chạy `-Ky`) không có chữ ký, nên bộ tự cập nhật trong game bỏ qua. Người chơi vẫn nhận các bản đó qua userscript / "Kiểm bản mới".
- **Mất khóa bí mật:** tạo khóa mới, cập nhật `KHOA_KY`, rồi phát hành qua link / userscript. Bản tự cập nhật cũ chỉ tin khóa cũ.
- **Bản đã phát hành trong `dist/ban/` không được sửa.** Muốn sửa thì nâng version.
