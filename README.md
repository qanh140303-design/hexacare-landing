# Landing page Hexacare bé gái: "Hộp nhạc của con gái"

Trang bán một sản phẩm: dung dịch vệ sinh Hexacare cho bé gái 3–12 tuổi, 195.000đ, bán tại polome.vn.

Đây là **trang tĩnh**: HTML, CSS, JavaScript và ảnh, khoảng 1 MB. Không cần build, không có máy chủ, không có cơ sở dữ liệu, không có form. Nút mua dẫn về trang sản phẩm có sẵn trên Polome:
`https://polome.vn/san-pham/dung-dich-ve-sinh-hexacare-be-gai-200ml`

Nhánh này độc lập với nhánh `main` (landing miến gà). **Không gộp (merge) hai nhánh.**

## Lấy code

```bash
git clone --single-branch --branch hexacare-be-gai https://github.com/qanh140303-design/mien-ga-landing.git hexacare-be-gai
```

Hoặc trên GitHub: chọn nhánh `hexacare-be-gai`, bấm **Code**, chọn **Download ZIP**.

## Đưa lên polome.vn

Đường dẫn dự kiến: **https://polome.vn/hexacare-be-gai/**

1. Chép `index.html`, `css/`, `js/`, `img/` vào thư mục `hexacare-be-gai` trong thư mục file tĩnh của web Polome.
2. Đường dẫn phải có dấu `/` ở cuối, vì trang dùng đường dẫn tương đối. `/hexacare-be-gai` cần tự chuyển sang `/hexacare-be-gai/`.

Nếu web chạy Express, đặt dòng này trước route 404 (Express tự thêm dấu `/` cuối):

```js
app.use('/hexacare-be-gai', express.static('/duong/dan/toi/hexacare-be-gai'));
```

Nếu dùng Nginx:

```nginx
location = /hexacare-be-gai { return 301 /hexacare-be-gai/; }
location /hexacare-be-gai/ { alias /duong/dan/toi/hexacare-be-gai/; index index.html; }
```

Nếu đặt ở đường dẫn khác, sửa `https://polome.vn/hexacare-be-gai/` trong phần `<head>` của `index.html` (canonical, `og:url`, `og:image`).

Nếu web có Content-Security-Policy, cho phép style từ `fonts.googleapis.com` và font từ `fonts.gstatic.com`.

## Kiểm tra sau khi deploy

- Mở trên điện thoại, xoay núm vàng: chai và hình trong gương cùng xoay, có tiếng nhạc. iPhone phải tắt chế độ im lặng.
- Cuộn qua phần đánh giá: thanh "Mua cho con" hiện ở đáy, ô "người đã mua" thỉnh thoảng trượt ra bên trái.
- Bấm "Mua tại Polome", "Hỏi qua Zalo", "Gọi 0393 266 266" và "Xem phiếu công bố".
- Dán link vào Zalo hoặc Facebook để xem ảnh xem trước.

## Sửa nội dung

`js/du-lieu.js` chứa giá, phí giao, ngưỡng miễn phí giao, link mua, số đã bán, đơn hàng và nhận xét.

- **Đổi giá:** sửa trong `js/du-lieu.js`, rồi tìm `195.000đ`, `195000` và `225.000đ` trong `index.html` để sửa theo.
- **Số đã bán (`daBan`):** đang là 0 nên dòng này tự ẩn. Điền số thật thì tự hiện.
- **Đơn hàng thật (`donThat`):** đang trống. Chỉ điền đơn có thật và khách đã đồng ý. Trang chỉ hiện đơn trong 72 giờ gần nhất.
- **Nhận xét:** lấy từ người mua đã xác minh trên amazon.fr, mã B0DTJTNC7R, đọc ngày 07/12/2026. Không thêm nhận xét tự viết.

Sửa file CSS hoặc JS xong, tăng số `?v=` của file đó trong `index.html` để khách không thấy bản cũ.

## Lưu ý về nội dung

- Lời giới thiệu công dụng bám theo phiếu công bố mỹ phẩm 318959/26/CBMP-QLD. Không thêm "trị viêm", "kháng khuẩn", "không hương liệu" hay "100% thiên nhiên".
- Hình chai và hộp nhạc được dựng bằng AI. Hai ảnh ở phần "Thông tin sản phẩm" là ảnh chụp thật. Khi có file nhãn gốc của hãng, nên thay `img/nhan.webp`.
