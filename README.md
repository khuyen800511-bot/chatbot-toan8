# Chatbot Gia Sư Toán 8 · Kết Nối Tri Thức Với Cuộc Sống

Ứng dụng Web Chatbot hỗ trợ học sinh lớp 8 học môn Toán theo bộ sách **Kết nối tri thức với cuộc sống (Tập 1 & Tập 2)** và hỗ trợ giáo viên theo dõi quá trình học tập.

## 5 Chức năng chính
1. **Kiểm tra trình độ từng dạng toán**: Đề kiểm tra đầu vào phân tầng từ Mức 1 (Nhận biết) đến Mức 4 (Vận dụng cao) cho 15 dạng toán thuộc đủ 10 chương (Tập 1 & Tập 2).
2. **Thu thập kết quả & Phân tích lỗi sai**: Tự động phân loại lỗi sai (nhầm dấu, quên hệ số $2ab$, quên ĐKXĐ, lập sai tỉ số Thalès/đồng dạng...), kèm chế độ gia sư **Gemini AI** (tùy chọn) hoặc phân tích offline chuẩn SGK.
3. **Bài tập luyện tập phù hợp trình độ**: Đề xuất bài tập đúng mức năng lực hiện tại sau kiểm tra.
4. **Lộ trình thích ứng từ Dễ đến Khó**: Trả lời đúng 2 câu liên tiếp sẽ tự động nâng mức (Mức 1 → 2 → 3 → 4); sai liên tiếp sẽ hạ mức để củng cố, kèm **Lộ trình 4 chặng cá nhân hóa**.
5. **Bảng điều khiển Giáo viên**: Theo dõi danh sách học sinh, biểu đồ phân bố trình độ, top lỗi sai của lớp, chi tiết từng lần làm bài, gửi nhận xét trực tiếp và xuất báo cáo **Excel (CSV UTF-8)**.

## Cách chạy nhanh
- Nháy đúp vào file `START_CHATBOT.bat`, hoặc chạy lệnh:
  ```powershell
  node server.js
  ```
- Truy cập trình duyệt: `http://localhost:3000`
- Mã PIN mặc định cho **Bảng Điều Khiển Giáo Viên**: `giaovien8`
