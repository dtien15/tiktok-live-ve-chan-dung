# Góc Vẽ Avatar · Game hoạt hình LIVE

Game vẽ avatar cho khung TikTok LIVE **1080 × 1920 (9:16)**. Backend Node.js + Express + WebSocket, bộ nhận `tiktok-live-connector`, giao diện phát HTML5/CSS3/JavaScript và client Unity/C# cùng nhận JSON từ máy chủ. Cảnh và nhân vật được vẽ bằng code, không dùng ảnh nhân vật hoặc nền tạo sẵn.

## Chạy bản hiện tại

Yêu cầu Node.js **20+**. Chạy `npm install` lần đầu, rồi nhấp đúp `start-game.cmd`: cửa sổ chỉ hiện 2 dòng Game/Control và tự mở trang điều khiển trên trình duyệt (nếu game đã chạy sẵn thì chỉ mở trình duyệt). Hoặc chạy `npm start` (không tự mở trình duyệt).

- Game: http://127.0.0.1:4173/
- Màn hình sạch để phát: http://127.0.0.1:4173/?capture=1
- Điều khiển: http://127.0.0.1:4173/control
- Vùng chat và nút TikTok tham khảo: http://127.0.0.1:4173/?capture=1&safe=1

Máy chủ bắt đầu bằng **demo**, hiển thị nhãn demo rõ ràng. Mọi cửa sổ dùng chung hàng chờ; mở nguồn OBS mới không tạo một phiên game riêng.

## Phát qua OBS

1. Đặt canvas và đầu ra 1080 × 1920, 30 hoặc 60 FPS.
2. Thêm nguồn Browser, URL `http://127.0.0.1:4173/?capture=1`, Width 1080, Height 1920.
3. Mở trang `/control` ở trình duyệt riêng để vận hành. Trang điều khiển không nằm trong hình phát.
4. Kiểm tra trên điện thoại: tên và chân dung phải đọc được bên trên chat. Các vùng đánh dấu là mốc dự kiến, không phải tọa độ chính thức cố định của TikTok.

## Kết nối TikTok

Nhập **@username của phòng đang LIVE** ở bảng điều khiển, rồi bấm Kết nối. Chỉ trạng thái kết nối thành công mới hiện nhãn LIVE. Mất kết nối được báo riêng; không tự chuyển sang sự kiện giả. Bấm Kết nối để thử lại sau lỗi TikTok.

Connector là thư viện không chính thức; việc kết nối phụ thuộc thay đổi TikTok, khu vực, phòng đang phát và dịch vụ ký yêu cầu. Backend nhận khóa ký từ biến môi trường `TIKTOK_SIGN_API_KEY` nếu có, không đưa khóa vào frontend. Chưa có username của chủ phòng để kiểm thử một phiên TikTok thật; không khẳng định đã nhận quà thực tế.

Luật sửa trong `config/game.json`, khởi động lại server để áp dụng:

- Bình luận `vẽ`, `ve`, `draw`, `me`: vào hàng thường.
- Thả tim **không** đưa người xem vào hàng (`likeJoinThreshold: 0`, tắt mặc định); tim chỉ dồn vào mục tiêu “TIM CẢ PHÒNG”, đủ 1000 mở hiệu ứng chung. Muốn bật lại thì đặt số tim > 0 trong `config/game.json`.
- Quà tổng từ 10 diamond: hàng ưu tiên; từ 100: thêm khung hoàng gia. Đây là ngưỡng giá trị sự kiện, không phải số tiền quy đổi.
- 2 lượt thường xen 1 lượt ưu tiên khi cả hai hàng còn khách.
- Cùng user ID không có nhiều vị trí đồng thời; quà nâng quyền lợi, không cắt ngang tranh hiện tại.
- Combo đang chạy được bỏ qua; chỉ xử lý lần kết thúc và chống trùng ID.
- Một lượt 18 giây, hoàn tất màu ở giây 14 rồi giữ tranh để xem.

Ảnh TikTok được proxy có giới hạn qua máy chủ để canvas đọc pixel được. Ảnh mẫu là minh họa. Tải ảnh JPEG/PNG/WebP thử tại bảng điều khiển sẽ tạo một lượt mới; dùng tên chưa có trong hàng.

## Unity / C#

Project tại `unity/`, hướng dẫn trong `unity/README.md`. Có client WebSocket, hợp đồng JSON, hình học hoạt hình bằng C#, tay hai khớp, shader tích lũy nét cọ/bình xịt và menu tạo scene/build Windows. **Chưa build hoặc chạy kiểm tra Unity vì máy chưa cài Unity Editor.** Nhân vật là hình học 2D dựng trong C#, không dùng sprite nhân vật AI.

## Kiểm tra

- `npm run check`: kiểm tra cú pháp JavaScript.
- `npm test`: kiểm tra luật hàng chờ, tim, pause, combo và gói connector v3.
- `node scripts/smoke.js`: khi server đang chạy, kiểm tra HTTP và 2 client WebSocket đồng bộ, không gọi TikTok.
- `public/motion.js`: quỹ đạo dùng chung cho mặt nạ nét vẽ và đầu công cụ. Có kiểm tra giới hạn tọa độ, chuyển pha, đổi hướng và nghiệm hai khớp tay.

## Phạm vi và trạng thái

Game web đã kiểm tra bằng trình duyệt; backend chạy cục bộ, không mở cổng ra Internet. Hàng chờ, ảnh và lịch sử lưu trong RAM; khởi động lại server sẽ tạo phiên mới. Chân dung dùng lọc cạnh và hiện màu ảnh avatar theo thời gian, không phải AI tạo tác phẩm mới. Họa sĩ có tay hai khớp đi theo đúng điểm công cụ đang làm lộ nét/màu: phác ngang, quét dọc, xịt ngang. Mặt nạ tích lũy theo đường công cụ, không hiện ảnh bằng một thanh quét từ trên xuống. Font có fallback hệ thống khi không tải được Google Fonts.

Kiến trúc JSON: `docs/PROTOCOL.md`. Avatar mẫu SVG nằm ở `public/assets/`. Phần cảnh/phố chợ/nhân vật/hàng khách đều vẽ trong `public/game.js`; bản native ở `unity/Assets/Scripts/CartoonGraphic.cs`. Ảnh nhân vật và nền của thiết kế đã bỏ nằm trong `legacy-v1/rejected-art/`, không được game hoặc Unity sử dụng.


## Chuyển động và âm thanh (bản web)

- Đặt tờ mới, phác theo các nét đường viền avatar, chấm màu ở palette, quét cọ, xịt hạt sơn, khoe tranh, kéo/lật giấy để sang khách kế tiếp.
- Bản web dùng `choreography.js` để chia nhịp theo đồng hồ máy chủ. Mặt nạ màu, đầu công cụ và âm thanh cùng dùng một trạng thái động tác.
- Web Audio tổng hợp tiếng ma sát bút/cọ, xịt khí, lật giấy, chấm màu và âm hoàn thành. Không tải thêm file âm thanh hoặc asset AI. Có compressor và âm lượng tổng.
- Bấm **Bật âm thanh** trên game một lần nếu trình duyệt chặn tự phát. Trong OBS dùng Interact với nguồn Browser để bấm khi cần; bật “Control audio via OBS” nếu muốn chỉnh trên mixer OBS.
- Bảng điều khiển có bật/tắt và thanh âm lượng đồng bộ qua máy chủ. Preview trong bảng điều khiển mặc định im lặng để tránh nghe hai nguồn; có nút “Nghe thử âm thanh”.
- Chuyển động giấy/contour và âm thanh mới hiện đã triển khai ở renderer web. Client Unity vẫn là renderer code 2D cơ bản ở phần hướng dẫn Unity, chưa được kiểm thử bằng Editor.


## Bố cục studio và giao tranh (renderer web)

- Hàng chờ là vé avatar có tên/số lượt; phòng tranh là hai khung cố định trên tường, không có các tờ ảnh nhỏ trôi quanh người vẽ.
- Họa sĩ chibi mới dùng tay hai đoạn cố định 86/80 đơn vị. `studio-motion.js` giới hạn tầm với thay vì kéo dài xương tay; thân di chuyển tới vị trí làm việc, có bục hỗ trợ khi vẽ vùng cao.
- Khi hoàn thành: trợ lý mang khung rỗng đến, lồng quanh tranh, nâng tranh, mang sang tường, giơ lên treo rồi đi ra. Chuỗi dài 8,8 giây chạy song song với khách tiếp theo, không sửa tốc độ hàng chờ của backend.
- Có tiếng lắp khung, bước chân và treo tranh cùng hiệu ứng sáng nhẹ.
- `http://127.0.0.1:4173/?preview=1` là bản xem thử độc lập, tự chạy bằng dữ liệu mẫu và có nút tạm dừng riêng. Nó không gửi sự kiện, reset hàng chờ hay ngắt kết nối TikTok của phiên LIVE thật. Nguồn OBS thật vẫn dùng `/?capture=1`.
- Bản nâng cấp bố cục này nằm trong `public/studio.js` và chỉ áp dụng renderer web; project Unity vẫn là bản renderer cơ bản chưa được build.


## Big update · Giao diện Deluxe (bản web hiện tại)

- `public/deluxe.js` là lớp giao diện đang dùng, nạp **sau cùng** trong `index.html` (sau `game.js → studio.js → plaza.js → workshop.js → newyork.js`). Nó chỉ vẽ lại phần nhìn, không đổi quỹ đạo vẽ, mặt nạ màu hay khung xương tay đã có test.
- Bối cảnh: hoàng hôn Manhattan (mặt trời, tia nắng, skyline Empire State/Chrysler, dãy brownstone có cửa sổ sáng đèn, quán café, đường, vạch qua đường). Chuyển động nền: mây trôi, chim bay, taxi vàng chạy qua, đèn đường nhấp nháy, dây đèn trang trí, bụi sáng, bồ câu mổ thóc.
- Bảng hiệu đèn chạy (marquee), nhãn LIVE/DEMO có chấm nhịp, dải thông báo dạng ruy băng, bảng phấn “HÀNG CHỜ” ghi số khách và người tiếp theo.
- Phòng tranh 2×2 có đèn rọi, khung gỗ/khung vàng hoàng gia kèm vương miện, nhãn “MỚI” cho bức vừa treo.
- Giá vẽ gỗ, khung vàng phát sáng khi khách hoàng gia; bảng tên “ĐANG VẼ CHO”; thanh tiến độ có vệt sáng; thẻ “TIM CẢ PHÒNG” với tim đập.
- Nhân vật “cô họa sĩ”: tóc bob, mũ nồi, áo len vàng, tạp dề jean dính sơn, quần ống rộng, sneaker; chạy trên đúng rig tay cũ nên nét vẽ vẫn khớp cọ. Tương tác: lúc rảnh quay mặt nhìn thẳng màn hình, vẫy tay chào, nháy mắt, ngân nga, thả tim và nói qua bong bóng thoại (nhắc từ khóa và số tim theo luật hiện tại); mời khách ngồi; khi vẽ thỉnh thoảng liếc nhìn người xem; vẽ xong vẫy tay khoe tranh; có quà thì cảm ơn đúng tên; có tim mới thì bật tim nhỏ.
- Hiệu ứng: hoàn thành tranh có rung zoom nhẹ, chớp sáng, pháo giấy hai bên và dấu “TUYỆT TÁC!”; quà hoa (cánh hoa rơi), ưu tiên (sao vàng), hoàng gia (mưa xu vàng, tia sáng xoay, banner lớn), đủ tim cả phòng (mưa tim). Tim mới thả bay lên từ thẻ tim. Có thêm âm thanh fanfare hoàng gia, pháo giấy và tim.
- Sửa lỗi co khung: game tự khớp 9:16 khi OBS/iframe đổi kích thước (trước đây preview trong `/control` có thể bị thu nhỏ hoặc bị cắt).
- QA nhanh trong console trình duyệt: `deluxeDebug.celebrate()` và `deluxeDebug.banner('royal'|'star'|'flower'|'magic','Tên')`.

## Studio điều khiển mới (`/control`)

- Khung “ĐANG VẼ” với avatar, huy hiệu ưu tiên/hoàng gia, tiến độ lượt, nút Tạm dừng và **Bỏ qua lượt**.
- **Hàng chờ trực tiếp**: xem toàn bộ khách, **đưa lên ưu tiên**, **xóa từng người** hoặc **xóa cả hàng** (bức đang vẽ vẫn tiếp tục).
- **Luật chơi chỉnh ngay khi đang LIVE**: từ khóa, số tim, ngưỡng diamond, mục tiêu tim, thời gian lượt, giới hạn hàng. Lưu vào `config/game.json`, không cần khởi động lại.
- Ghi nhớ username TikTok, preview 9:16 lớn, danh sách tranh gần đây.
- API mới: `POST /api/rules`, `POST /api/queue` với `action` = `skip | remove | promote | clear` (kèm `id` cho remove/promote).

## Các lớp giao diện cũ

- `public/atelier-bold.js` hiện **không được nạp**; mô tả dưới đây là thiết kế trước. Các file `studio.js`, `plaza.js`, `workshop.js`, `newyork.js` vẫn được nạp vì Deluxe dùng lại logic chuyển động của chúng.
- `public/atelier-bold.js` (không nạp) từng là lớp giao diện: xanh chàm/đỏ đất/vàng đồng, viền đậm, họa sĩ cao ở bên trái, giá vẽ ở giữa và phòng tranh 4 ô (2×2) bên phải.
- Vai họa sĩ cố định (300,1035), chân cố định ở sàn (1510). Không còn dịch người lên/xuống, bục di chuyển hay camera phóng làm chân lệch nền.
- Cọ chấm đúng bảng màu cầm tay tại (146,1184). Các đoạn tay dài cố định 150/145; khi chấm, nhân vật cầm gần đầu cọ hơn để thao tác tự nhiên.
- Trợ lý mang khung đến rồi treo luân phiên cả 4 ô; hàng trên có bậc hỗ trợ cho trợ lý. Backend và phiên TikTok đang chạy không cần khởi động lại để đổi giao diện.

## Giọng nói cô họa sĩ (VieNeu-TTS)

- Mọi câu trong bong bóng thoại được đọc bằng **VieNeu-TTS**, chạy trên máy, không cần API key. Giọng mặc định **Trúc Ly** (nữ, miền Bắc, tự nhiên); đổi giọng ở `/control` → Luật chơi → “Giọng nói cô họa sĩ”, có nút Nghe thử.
- `npm start` tự bật server giọng nói `voice/tts_server.py` (cổng 4174) bằng Python trong `../video-tutorial/.venv` (đổi đường dẫn trong `config/voice.json`). Lần đầu tải model mất khoảng 10–30 giây; trong lúc đó game vẫn chạy, chỉ chưa có tiếng.
- Mỗi câu tạo xong được lưu ở `voice/cache/`, lần sau phát ngay. Tên khách đang vẽ và 2 người kế tiếp được tạo giọng trước; lời cảm ơn quà tạo khi có quà (khoảng 1,5 giây).
- Tên TikTok có emoji/ký hiệu được lọc trước khi đọc. Giọng đi qua âm lượng chung của game. Nếu không có Python/VieNeu, game chạy bình thường nhưng không có giọng.
- Tắt giọng: đặt `"enabled": false` trong `config/voice.json`.
- Kịch bản (sửa trong `SCRIPT` ở `public/deluxe.js`): chào mừng khách khi ngồi vào ghế; vẽ xong thì chúc mừng kèm lời chúc (xinh tươi, may mắn, bình an, thành công…); cảm ơn quà theo loại (hoa, ưu tiên, hoàng gia, đủ tim cả phòng) kèm lời chúc; lúc rảnh chào cả nhà, nhắc bình luận và thả tim. Mỗi tình huống có nhiều câu, mỗi khách nhận một câu cố định nên giọng được tạo trước.

## Tương tác mới: follow, share, vào phòng, khung quà

- **Vào phòng**: cô họa sĩ chào tên người mới (tối đa 1 người mỗi 8 giây, mỗi người 1 lần mỗi 10 phút). Bật/tắt ở `/control` → Luật chơi → Tương tác.
- **Follow**: cảm ơn bằng giọng nói; tranh của người đó có huy hiệu tim **FAN** ở góc khung.
- **Share**: cảm ơn và đưa người đó **lên 1 bậc** hàng chờ (mỗi người tối đa 1 lần mỗi phút; bật/tắt được).
- **Bình luận vào hàng**: cô họa sĩ báo vị trí (“…đang xếp thứ 3 nha!”, “bạn là người tiếp theo”).
- **Khung tranh theo quà** (cả trên giá vẽ, khi bay lên tường và trong phòng tranh): mọi quà → **Khung Hoa Hồng** (viền vàng hồng, ngọc trai, hoa ở góc) + phụ kiện ngẫu nhiên (vòng hoa, nơ, tai mèo, mũ tiệc); từ ngưỡng ưu tiên → **Khung Ngọc Sapphire** (ngọc xanh tím, tia sáng xoay) + tiara; từ ngưỡng hoàng gia → **Khung Hoàng Gia** (vàng dày, ruby/ngọc lục bảo, lá nguyệt quế, vương miện, hào quang) + vương miện trên đầu. Mọi khung quà có vệt sáng lướt và lấp lánh bay quanh; phụ kiện “bật” ra lúc khoe tranh.
- **Bảng TOP QUÀ**: 3 người tặng nhiều diamond nhất phiên, hiện dưới bảng hiệu.
- Khách có quà trong hàng chờ phát sáng theo màu khung. Trang `/control` có nút thử Vào phòng, Follow, Share và 3 bậc quà.
- Sự kiện TikTok dùng: `chat`, `like`, `gift`, `member`, `follow`, `share` (tiktok-live-connector 2.5). **Chưa thử với phòng LIVE thật.**

### Quà tặng (bản gọn)
- Mặc định **bất kỳ quà nào từ 1 xu** đều được: vẽ ưu tiên, **khung vàng hoàng gia** lung linh, vương miện trên tranh, banner cảm ơn và lên bảng TOP QUÀ (`giftPriorityDiamonds` = `giftRoyalDiamonds` = 1 trong `config/game.json`). Trang `/control` chỉ còn một dòng mô tả và một nút “Tặng quà · 1 xu” để thử. Muốn chia lại 3 bậc khung thì tăng hai ngưỡng này trong file cấu hình.

## Bản mượt cho LIVE thật (giọng nói + hàng chờ)

- **Chỉ giọng nói, không chữ**: bong bóng thoại đã bỏ; cô họa sĩ vẫn quay ra, vẫy tay, mấp máy miệng đúng lúc đang nói.
- **Kịch bản > 100 câu** (sửa trong `SCRIPT` ở `public/deluxe.js`): chào khách, bình luận khi đang vẽ, chúc mừng kèm lời chúc khi xong tranh, cảm ơn quà (1 quà / nhiều quà / quà khi đang được vẽ), theo dõi, chia sẻ, vị trí trong hàng, người vào phòng, khuấy động lúc rảnh. Mỗi nhóm dùng kiểu “rút thăm”: dùng hết các câu mới lặp lại, không bao giờ trùng 2 lần liền. Tên có emoji/ký hiệu được đọc sạch; tên toàn số đọc là “bạn”.
- **Hàng đợi giọng nói**: câu không chồng nhau, không bị cắt. Ưu tiên: quà và đủ tim (5) → chào khách và lời chúc (4) → theo dõi/chia sẻ (3) → vị trí trong hàng (2) → người vào phòng, bình luận khi vẽ (1) → câu lúc rảnh (0). Câu nào quá hạn thì bỏ, không phát trễ. Quà có thể ngắt câu nói phiếm, không ngắt câu chào hay lời chúc.
- **Server giọng nói** tạo câu theo đúng thứ tự ưu tiên (lời cảm ơn quà đi trước câu chuẩn bị sẵn), bỏ việc đã hết hạn, gộp yêu cầu trùng. Lời chào và lời chúc của khách đang vẽ và khách kế tiếp được tạo sẵn.
- **Hàng chờ**: người tặng quà xếp theo tổng quà (nhiều hơn lên trước, bằng nhau thì ai tặng trước lên trước); tặng quà luôn được nhận kể cả khi hàng thường đầy; người đã được vẽ tặng quà thì được thêm lượt ưu tiên; chia sẻ chỉ nhích hàng thường, không phá thứ tự quà; xen 2 lượt thường : 1 lượt ưu tiên; bảng “Hàng chờ”/“Tiếp theo” luôn khớp thứ tự vẽ thật.
- **Đã kiểm tra**: 51 test (gồm thử 20.000 sự kiện ngẫu nhiên, kiểm tra không trùng chỗ, đúng thứ tự quà, đúng giới hạn sau mỗi sự kiện) và chạy thử 70 giây với sự kiện dồn liên tục trên trình duyệt: 0 lỗi, 0 lỗi tạo giọng. **Chưa thử với phòng LIVE thật.**
