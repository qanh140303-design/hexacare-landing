/* Dữ liệu của trang. Chỉ điền số và đơn hàng THẬT. */
window.HX = {
  /* Giá và phí giao theo polome.vn, đọc ngày 2026-12-07. Đổi giá ở đây thì đổi cả các chỗ ghi 195.000đ trong index.html */
  gia: 195000,
  phiGiao: 30000,
  freeshipTu: 500000,
  linkMua: 'https://polome.vn/san-pham/dung-dich-ve-sinh-hexacare-be-gai-200ml?utm_source=landing&utm_medium=hop-nhac',

  /* Số chai đã bán thật (web + Zalo + sàn). 0 = trang tự ẩn dòng "Đã bán". Ngày 2026-12-07 polome.vn chưa hiện số đã bán và chưa có đánh giá. */
  daBan: 0,

  /* Đơn hàng thật của shop, đã được khách đồng ý hiện tên viết tắt. Để trống thì cửa sổ nhỏ chỉ hiện người mua trên Amazon.
     Mẫu: { ten: 'Chị H.', noi: 'Cầu Giấy, Hà Nội', luc: '2026-12-07T10:20', soChai: 2 }
     Trang chỉ hiện đơn trong 72 giờ gần nhất và tự ghi "x giờ trước". */
  donThat: [],

  /* Nhận xét có nhãn "Achat vérifié" (đã mua hàng) ở amazon.fr/dp/B0DTJTNC7R, đọc ngày 2026-12-07, dịch sát nghĩa */
  nhanXet: [
    { ten: 'Julien', noi: 'Pháp', ngay: '09/12/2025', sao: 5, loi: 'Hoàn hảo, hợp cho bé gái, không xót và không rát.', goc: 'Parfait, bien pour petite fille, ne pique pas et ne brûle pas.' },
    { ten: 'Khách Amazon', noi: 'Pháp', ngay: '29/08/2025', sao: 5, loi: 'Rất tốt. Không làm xót bé nhà tôi 3 tuổi.', goc: 'Très bien. Ça ne pique pas ma fille de 3 ans.' },
    { ten: 'Danaisy', noi: 'Mỹ', ngay: '21/05/2026', sao: 5, loi: 'Tôi chưa từng tìm được loại gel nào như thế này cho con gái. Bé rất thích.', goc: 'Nunca había encontrado un gel como este para mi niña, ella lo amo…' },
    { ten: 'Khách Amazon', noi: 'Pháp', ngay: '01/03/2025', sao: 5, loi: 'Sản phẩm dịu nhẹ, không gắt, mùi rất thơm.', goc: 'Produit doux, non agressif et sent super bon.' },
    { ten: 'Khách Amazon', noi: 'Pháp', ngay: '03/11/2025', sao: 5, loi: 'Con gái tôi hài lòng.', goc: 'Ma fille en est contente.' }
  ]
};
