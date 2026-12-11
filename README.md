# Product & Campaign Learning Hub

Web app nội bộ giúp nhân viên **học & tra cứu sản phẩm + chương trình tháng**, gồm Flashcard, Mini Quiz tự động sinh câu hỏi, và module quản trị nhập/xuất Excel chuẩn tiếng Việt.

Xây theo plan **MVP-First**: React + TypeScript + Tailwind CSS + LocalStorage (không cần server/database).

## Chạy dự án

```bash
cd /root/work/test/learning-hub
npm install        # lần đầu
npm run dev        # phát triển: http://localhost:5173
npm run build      # build production ra thư mục dist/
npm run preview    # xem bản build
```

## Tính năng theo Giai đoạn

| Giai đoạn | Nội dung | Vị trí code |
|---|---|---|
| 1 | Data Mapping: 2 sheet `San_Pham` (7 cột) / `Chuong_Trinh_Thang` (8 cột), seed 5 SP + 3 chương trình | `src/utils/exportService.ts` (header), `src/data/seedData.ts` |
| 2 | Kiến trúc lõi: types, seedData, storageService (localStorage), App Shell (sidebar desktop / bottom bar mobile) | `src/types.ts`, `src/data/`, `src/components/Layout.tsx` |
| 3 | Knowledge Hub (search toàn cục, lọc danh mục/tháng, nhãn trạng thái tự động), Flashcard lật 3D, Mini Quiz 5/10 câu có giải thích | `src/components/knowledge/`, `src/components/practice/` |
| 4 | CRUD forms có validation, Import Excel/CSV có Preview (xanh/đỏ) + chế độ Nối tiếp/Ghi đè, Export Excel 2 sheet + CSV UTF-8 BOM + JSON Backup | `src/components/admin/`, `src/utils/importService.ts`, `src/utils/exportService.ts` |
| 5 | QA checklist + deploy (xem bên dưới) | - |
| 6 | Nâng cấp Google Sheets / Supabase: chỉ cần thay các hàm trong `storageService.ts` bằng API call | `src/data/storageService.ts` |

## Cấu trúc thư mục

```
src/
├── types.ts                  # Product, MonthlyProgram, LearningProgress...
├── data/
│   ├── seedData.ts           # 5 sản phẩm + 3 chương trình mẫu
│   └── storageService.ts     # getProducts/saveProducts/getProgress... (localStorage)
├── utils/
│   ├── format.ts             # formatVND, parsePrice, ngày tháng, trạng thái chương trình
│   ├── quizGenerator.ts      # thuật toán sinh câu hỏi ngẫu nhiên + đáp án nhiễu
│   ├── importService.ts      # đọc .xlsx/.xls/.csv, dò header, validate từng dòng
│   └── exportService.ts      # xuất Excel/CSV(BOM)/JSON, tải file mẫu
└── components/
    ├── Layout.tsx            # App Shell
    ├── Dashboard.tsx         # Tổng quan + % tiến độ
    ├── ui.tsx                # Modal, Badge, Toast, EmptyState...
    ├── knowledge/KnowledgeHub.tsx
    ├── practice/             # Practice + FlashcardTrainer + QuizTrainer
    └── admin/                # AdminPanel (CRUD) + ImportExport
```

## Checklist QA (Giai đoạn 5.1)

- [x] Font tiếng Việt: CSV xuất kèm `\uFEFF` BOM; Excel dùng SheetJS (UTF-8 nội bộ)
- [x] Logic ngày tháng: nhãn `Đang chạy` / `Sắp diễn ra` / `Đã kết thúc` tính theo ngày hệ thống
- [x] Mobile: bottom bar, bảng `overflow-x-auto`, nút flashcard to dễ bấm
- [x] Edge case: xóa sạch dữ liệu → Quiz/Flashcard hiện "Chưa có dữ liệu để học" (nút "Khôi phục dữ liệu mẫu" để hoàn tác)

## Triển khai (Giai đoạn 5.2)

```bash
git init && git add -A && git commit -m "Learning Hub MVP"
# Đẩy lên GitHub rồi kết nối Vercel / Cloudflare Pages (free)
# Build command: npm run build | Output directory: dist
```