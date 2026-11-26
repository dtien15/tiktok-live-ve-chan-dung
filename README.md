# Vẽ Chân Dung Online · Game tương tác TikTok LIVE

Một cô họa sĩ hoạt hình vẽ chân dung từ **ảnh đại diện TikTok** của người xem ngay trên LIVE. Người xem bình luận **“vẽ”** để xếp hàng; tặng quà được vẽ ưu tiên với **khung vàng hoàng gia**; tranh vẽ xong được treo lên phòng tranh. Cô họa sĩ chào hỏi, cảm ơn và chúc người xem bằng **giọng nói tiếng Việt** (VieNeu-TTS, chạy trên máy, không cần tài khoản).

Khung hình dọc **1080 × 1920 (9:16)**, đưa vào OBS hoặc TikTok LIVE Studio bằng nguồn Browser.

## Cần có
- Windows 10/11.
- **Node.js 20 trở lên** — tải bản LTS tại https://nodejs.org.
- **Python 3.10 trở lên** *(để cô họa sĩ nói được)* — tải tại https://www.python.org, khi cài nhớ tick **“Add python.exe to PATH”**. Không có Python thì game vẫn chạy, chỉ không có giọng nói.

## Cài đặt và chạy
1. Trên GitHub bấm **Code → Download ZIP**, rồi **giải nén** ra một thư mục (đừng chạy trong file ZIP).
2. Nhấp đúp **`start-game.cmd`**.
   - Lần đầu game tự cài thư viện và giọng nói (tải khoảng 1,5 GB, mất 5–15 phút tùy mạng). Các lần sau mở ngay.
   - Cửa sổ đen chỉ còn 2 dòng `Game:` và `Control:`, trình duyệt tự mở **trang điều khiển**. Giữ cửa sổ đen mở trong suốt buổi LIVE.
3. Trong trang điều khiển, nhập **username TikTok** của phòng đang LIVE rồi bấm **Kết nối**. Chỉ khi kết nối thành công mới hiện nhãn LIVE.

## Đưa lên OBS / TikTok LIVE Studio
1. Đặt canvas **1080 × 1920**, 30 hoặc 60 FPS.
2. Thêm nguồn **Browser**, URL **`http://127.0.0.1:4173/?capture=1`**, rộng 1080, cao 1920. (Nút **Sao chép** trong trang điều khiển có sẵn URL này.)
3. Bật **“Control audio via OBS”** nếu muốn chỉnh âm lượng giọng nói trên mixer OBS.

## Luật chơi mặc định (sửa ở trang điều khiển → Luật chơi)
- Bình luận **“vẽ”** (hoặc “ve”, “draw”, “me”): vào hàng chờ; cô họa sĩ báo vị trí.
- **Tặng bất kỳ quà nào (từ 1 xu)**: được vẽ ưu tiên, khung vàng hoàng gia, vương miện, lên bảng **TOP QUÀ**. Ai tặng nhiều hơn được vẽ trước; cứ 2 lượt thường lại có 1 lượt ưu tiên.
- **Theo dõi** kênh: tranh có huy hiệu **FAN**. **Chia sẻ** LIVE: được nhích lên 1 bậc hàng chờ (mỗi người 1 lần mỗi phút).
- Người mới vào phòng được chào tên. Tim cả phòng đủ mục tiêu thì có mưa tim.

## Thử trước khi LIVE
Trang điều khiển có mục **Thử sự kiện** (bình luận, vào phòng, theo dõi, chia sẻ, thả tim, tặng quà, tải ảnh avatar thử) chạy ở chế độ demo. Nút **Xem thử độc lập** mở bản xem thử không ảnh hưởng phiên LIVE.

## Sự cố thường gặp
- **“Chưa cài Node.js”**: cài Node.js LTS rồi chạy lại `start-game.cmd`.
- **Cô họa sĩ không nói**: trang điều khiển → Giọng nói hiện “chưa cài VieNeu” nghĩa là thiếu Python; cài Python (tick Add to PATH) rồi chạy lại. Trình duyệt thường chặn tự phát âm thanh: bấm vào trang một lần. Trong OBS âm thanh tự phát.
- **Cổng 4173 đang được dùng**: game đã mở ở cửa sổ khác; dùng cửa sổ đó, hoặc đóng nó rồi chạy lại.
- **Không kết nối được TikTok**: phòng phải đang LIVE, nhập đúng @username. Thư viện kết nối là bản cộng đồng, không chính thức, nên có thể bị ảnh hưởng khi TikTok thay đổi.

## Ghi chú
- Mọi thứ chạy trên máy bạn (127.0.0.1), không mở cổng ra Internet. Hàng chờ lưu trong bộ nhớ, tắt game là bắt đầu phiên mới.
- Ghi chép kỹ thuật và lịch sử phát triển: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).
