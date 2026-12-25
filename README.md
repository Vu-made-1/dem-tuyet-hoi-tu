# Đêm Tuyết Hội Tụ

## Cấu trúc thư mục
- `content.json`: Toàn bộ chữ hiển thị trên trang (tiêu đề, nút điều khiển, nội dung 3 lá thư, lời chúc kết thúc). Bạn chỉ cần sửa trực tiếp file này.
- `index.html`: Khung trang web.
- `style.css`: Giao diện chồng thư giấy và bố cục màn hình.
- `app.js`: Hiệu ứng tuyết rơi, cây thông 5.760 hạt sắc nét, chuỗi đèn leo từ gốc lên đỉnh, ngôi sao và hộp nhạc nền.

## Cách chạy để đọc thay đổi từ `content.json`
Vì trình duyệt chặn đọc file JSON khi mở trực tiếp bằng `file://`, bạn hãy chạy bằng một máy chủ tĩnh cục bộ (chỉ cần 1 lệnh):

```bash
python3 -m http.server 8000
```

Sau đó mở trình duyệt tại `http://localhost:8000` (hoặc dùng tiện ích **Live Server** trong VS Code). Mỗi lần sửa `content.json` và tải lại trang, toàn bộ nội dung sẽ cập nhật ngay.
