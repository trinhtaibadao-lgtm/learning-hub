import { MonthlyProgram, Product } from '../types';

/**
 * Dữ liệu mẫu (Seed Data) - Giai đoạn 1.2
 * 5 sản phẩm + 3 chương trình tháng (phủ cả 3 trạng thái: đã kết thúc / đang chạy / sắp diễn ra)
 * Người quản lý có thể sửa/xóa và thay bằng dữ liệu thật tại tab "Quản lý dữ liệu".
 */

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'seed-sp-001',
    maSp: 'SP001',
    tenSp: 'Cà phê rang mộc Mộc Nâu 500g',
    danhMuc: 'Cà phê',
    giaNiemyet: 185000,
    usp: [
      '100% hạt Arabi Đà Lạt, rang mộc không đường',
      'Hũ thủy tinh kín mùi, giữ hương đến 12 tháng',
      'Miễn phí xay theo loại phin / espresso / cold brew',
    ],
    khachHangMucTieu: 'Dân văn phòng 25–40 tuổi ưa cà phê sạch, quan tâm sức khỏe',
    faq: 'Q: Rang mộc có bị mất caffeine không?\nA: Không. Rang mộc giữ nguyên caffeine, chỉ khác ở không tẩm đường butter.\nQ: Có xay sẵn không?\nA: Có, miễn phí xay theo loại pha khi đặt hàng.',
  },
  {
    id: 'seed-sp-002',
    maSp: 'SP002',
    tenSp: 'Máy pha cà phê mini HomeBarista HB-1',
    danhMuc: 'Thiết bị pha chế',
    giaNiemyet: 1290000,
    usp: [
      'Áp suất 20 bar, chiết espresso chuẩn Ý trong 25 giây',
      'Kích thước compact 15cm, vừa bàn làm việc',
      'Bảo hành 24 tháng, đổi mới 1 đổi 1 trong 30 ngày',
    ],
    khachHangMucTieu: 'Nhân viên văn phòng, người mới tập pha chế tại nhà',
    faq: 'Q: Máy dùng cà phê xay sẵn được không?\nA: Được, nhưng ngon nhất là dùng hạt nguyên bản và xay trực tiếp.\nQ: Vệ sinh định kỳ thế nào?\nA: Rửa khay chứa và thùng bã mỗi ngày, tiến hành khử cặn mỗi tháng theo hướng dẫn.',
  },
  {
    id: 'seed-sp-003',
    maSp: 'SP003',
    tenSp: 'Trà oolong hibiscus "Dứa Nhiệt Đi"',
    danhMuc: 'Trà & Đồ uống',
    giaNiemyet: 145000,
    usp: [
      'Oolong xuân gói 2 lần, hương hoa dứa tự nhiên',
      'Không đường, 0 calo - bạn đồng hành eat clean',
      'Hũ thiếc đẹp mắt, thích hợp làm quà tặng',
    ],
    khachHangMucTieu: 'Nữ 20–35 tuổi thích trà trái cây, lối sống healthy',
    faq: 'Q: Trà có pha được nước lạnh không?\nA: Có, cold brew 6–8 giờ trong tủ lạnh sẽ rất ngon.\nQ: Một hũ pha được bao nhiêu lần?\nA: Trung bình 15–20 lần hãm tùy khẩu vị.',
  },
  {
    id: 'seed-sp-004',
    maSp: 'SP004',
    tenSp: 'Bình giữ nhiệt titanium TitanGo 450ml',
    danhMuc: 'Phụ kiện',
    giaNiemyet: 590000,
    usp: [
      'Titanium chuẩn food-grade, nhẹ hơn inox 40%',
      'Giữ nóng 12 giờ / giữ lạnh 24 giờ',
      'Nắp 3 lớp chống rò rỉ, bỏ túi xe đạp được',
    ],
    khachHangMucTieu: 'Người yêu outdoor, dân văn phòng mang nước goes',
    faq: 'Q: Có đựng cà phê酸 được không?\nA: Titanium trơ hoàn toàn, đựng cà phê hay nước cam đều không gỉ mùi.\nQ: Có bị mùi kim loại không?\nA: Không, vệ sinh bằng nước ấm +chanh là sạch.',
  },
  {
    id: 'seed-sp-005',
    maSp: 'SP005',
    tenSp: 'Set quà "Sáng Early Bird" (Cà phê + Bình giữ nhiệt)',
    danhMuc: 'Combo quà tặng',
    giaNiemyet: 399000,
    usp: [
      'Tiết kiệm 23% so với mua lẻ',
      'Hộp quà giấy kraft + thiệp tùy theo lời chúc',
      'Combo bán chạy nhất Q4/2026',
    ],
    khachHangMucTieu: 'Doanh nghiệp mua quà tiếp khách, quà nhân sự cuối năm',
    faq: 'Q: Có xuất hóa đơn VAT không?\nA: Có, xuất theo tên công ty trong vòng 5 ngày.\nQ: In logo thương hiệu được không?\nA: Được, tối thiểu 50 set, phí in báo theo số lượng.',
  },
];

export const SEED_PROGRAMS: MonthlyProgram[] = [
  {
    id: 'seed-ct-001',
    thang: '2026-11',
    tenChuongTrinh: 'Ra mắt HomeBarista HB-1 - Ưu đãi khai trương',
    loai: 'Ra mắt',
    spApDung: ['SP002 - Máy pha cà phê mini HomeBarista HB-1'],
    chiTietCoChe:
      'Giảm trực tiếp 20% giá niêm yết cho 100 khách hàng đầu tiên; tặng kèm 500g cà phê Mộc Nâu.',
    dieuKienLuuY:
      'Áp dụng mua tại website và cửa hàng trải nghiệm; không cộng dồn với voucher khác.',
    ngayBatDau: '2026-11-01',
    ngayKetThuc: '2026-11-30',
  },
  {
    id: 'seed-ct-002',
    thang: '2026-12',
    tenChuongTrinh: 'Tuần lễ cà phê Việt - Mua 2 tặng 1',
    loai: 'Khuyến mãi',
    spApDung: [
      'SP001 - Cà phê rang mộc Mộc Nâu 500g',
      'SP005 - Set quà Sáng Early Bird',
    ],
    chiTietCoChe:
      'Mua 2 sản phẩm bất kỳ trong bộ sưu tập cà phê, tặng 1 sản phẩm cùng giá trị hoặc thấp hơn.',
    dieuKienLuuY: 'Thời gian chạy 05/12 - 28/12/2026; mỗi hóa đơn chỉ áp dụng 1 lần.',
    ngayBatDau: '2026-12-05',
    ngayKetThuc: '2026-12-28',
  },
  {
    id: 'seed-ct-003',
    thang: '2027-01',
    tenChuongTrinh: 'Tháng đoàn viên - Thi đua "Vua bán Set quà"',
    loai: 'Thi đua',
    spApDung: [
      'SP005 - Set quà Sáng Early Bird',
      'SP003 - Trà oolong hibiscus',
    ],
    chiTietCoChe:
      'Nhân viên bán đạt tối thiểu 50 set quà trong tháng được thưởng 20% hoa hồng bổ sung; Top 1 nhận chuyến du lịch nghỉ dưỡng.',
    dieuKienLuuY:
      'Áp dụng nội bộ phòng kinh doanh; doanh số tính theo hóa đơn đã thanh toán đầy đủ.',
    ngayBatDau: '2027-01-01',
    ngayKetThuc: '2027-01-31',
  },
];