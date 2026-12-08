# Landing page Hexacare: bốn chai trên bàn xoay 3D

Trang bán bốn loại dung dịch vệ sinh Hexacare 200ml: Hồng dịu ẩm, Cam dịu mùi, Xanh dịu ngứa và chai cho bé gái 3–12 tuổi. Mỗi chai 195.000₫, bán tại polome.vn.

Đây là **trang tĩnh**: HTML, CSS, JavaScript và ảnh, khoảng 1,4 MB. Không cần build, không có máy chủ, không có cơ sở dữ liệu. Nút mua dẫn về hai trang sản phẩm có sẵn trên Polome:

- Ba chai người lớn: `https://polome.vn/san-pham/dung-dich-ve-sinh-hexacare-phap-200ml`
- Chai bé gái: `https://polome.vn/san-pham/dung-dich-ve-sinh-hexacare-be-gai-200ml`

## Lấy code

```bash
git clone https://github.com/qanh140303-design/hexacare-landing.git hexacare
```

Hoặc trên GitHub: bấm **Code**, chọn **Download ZIP**.

## Đưa lên polome.vn

Đường dẫn dự kiến: **https://polome.vn/hexacare/**

1. Chép `index.html`, `css/`, `js/`, `img/`, `fonts/` vào thư mục `hexacare` trong thư mục file tĩnh của web Polome.
2. Đường dẫn phải có dấu `/` ở cuối, vì trang dùng đường dẫn tương đối.

Nếu web chạy Express, đặt dòng này trước route 404 (Express tự thêm dấu `/` cuối):

```js
app.use('/hexacare', express.static('/duong/dan/toi/hexacare'));
```

Nếu dùng Nginx:

```nginx
location = /hexacare { return 301 /hexacare/; }
location /hexacare/ { alias /duong/dan/toi/hexacare/; index index.html; }
```

Nếu web đang có trang `/hexacare-be-gai/`, gỡ thư mục đó và chuyển hướng sang trang này để link đã gửi khách không hỏng:

```js
app.get('/hexacare-be-gai', (req, res) => res.redirect(301, '/hexacare/#be'));
```

Nếu đặt trang ở đường dẫn khác, sửa `https://polome.vn/hexacare/` trong phần `<head>` của `index.html` (canonical, `og:url`, `og:image`).

**Nên bật gzip hoặc brotli cho file `.js`.** Thư viện 3D nặng khoảng 535 KB, nén còn khoảng 137 KB.

## Form để lại số và đánh giá

- **Form "Gọi lại cho tôi"** gửi số tới cổng có sẵn của Polome: `POST /api/cskh/callback` với `{ phone, productId, page }`, giống nút "Để lại số, shop gọi lại tư vấn" trên trang sản phẩm. Trang này không lưu số ở đâu khác. Chỉ gửi khi trang nằm trên polome.vn; nơi khác form báo là bản xem thử.
- **Đánh giá trên Polome** (`GET /api/cskh/reviews`) tự thêm vào phần lời khách khi có bài đã duyệt.
- Nếu Polome có chính sách CSP hoặc đổi hai đường dẫn trên, sửa trong `js/tu-van.js`.
- **Sau khi deploy, nhờ shop thử một số của mình** và xem yêu cầu có vào mục gọi lại trong quản trị không.

## Kiểm tra sau khi deploy

- Mở trên điện thoại. Vuốt ngang: bàn xoay theo tay, chai, màu nền và chữ cùng đổi.
- Để yên: khoảng 6 giây bàn tự quay sang chai kế. Nút tròn bên phải dừng và cho quay lại.
- Chạm một chai trong bảng so sánh: trang nhảy tới phần chi tiết của chai đó.
- Bấm mua ở **cả bốn chai**. Với ba chai người lớn, xem trang sản phẩm trên Polome có cho chọn đúng loại không.
- Bấm "Zalo", "0393 266 266" và "Phiếu công bố chai bé gái".
- Dán link vào Zalo hoặc Facebook để xem ảnh xem trước.

Máy không chạy được 3D thì trang tự chuyển sang ảnh phẳng, vẫn vuốt và tự đổi chai.

## Sửa nội dung

- **Đổi giá:** sửa các dòng `"gia"` trong `js/du-lieu.js`, rồi tìm `195.000₫` và `195000` trong `index.html` để sửa theo.
- **Đổi link mua:** sửa các dòng `"link"` trong `js/du-lieu.js`, rồi tìm link cũ trong `index.html`.
- **Phí giao và mức miễn phí giao:** `phiGiao` và `freeshipTu` trong `js/du-lieu.js`.
- **Chữ ở phần chi tiết, bảng so sánh, cách dùng:** sửa trong `index.html`.

Sửa file CSS hoặc JS xong, tăng số `?v=` của file đó trong `index.html` để khách không thấy bản cũ.

## Lưu ý về nội dung

- **Đánh giá:** 4,4/5 và 92 đánh giá là của chai bé gái trên amazon.fr, mã B0DTJTNC7R, đọc ngày 07/12/2026. Không gán cho ba chai còn lại, không thêm nhận xét tự viết.
- **Công dụng và thành phần** lấy theo tài liệu sản phẩm của hãng. Trước khi chạy quảng cáo, nên đối chiếu với phiếu công bố mỹ phẩm của từng chai, nhất là các câu "làm giảm ngứa", "hỗ trợ giảm phản ứng viêm" và "kháng khuẩn".
- **Hình ảnh:** chai dựng từ ảnh của hãng. Phông nền và hoa quả dựng bằng AI.
- **Giấy công bố** của bốn chai mở file PDF trên hai trang sản phẩm Polome.
- `js/three-gon.js` là three.js 0.180 đã bỏ phần không dùng, giấy phép MIT (`js/three-LICENSE.txt`).
