# Thương 💙

[Mở bản trải nghiệm](https://dankezo.github.io/thuong/) · [Quyền riêng tư](https://dankezo.github.io/thuong/quyen-rieng-tu.html) · [Điều khoản](https://dankezo.github.io/thuong/dieu-khoan.html) · [Liên hệ](https://dankezo.github.io/thuong/lien-he.html) · [Rà soát thủ tục](https://dankezo.github.io/thuong/thu-tuc.html)

Ứng dụng miễn phí hỗ trợ tiếng Việt và tiếng Anh để thử lịch kỷ niệm, sổ tay, hồ sơ chibi, ghi chú, địa điểm và khung chụp ảnh. Dùng thông tin giả để trải nghiệm. Không gửi thông tin cá nhân vào Issues hay commit.

## [Thử đăng nhập](https://dankezo.github.io/thuong/dang-nhap.html)

Hộp thư, liên kết mạng xã hội và mã mở tài khoản đều là mô phỏng trên thẻ hiện tại. Không nhập mã thật. Sổ tay chính không bị khóa hoặc ghi đè khi đổi cách đăng nhập thử.

## Dữ liệu

Bản Pages dùng localStorage, không kết nối tài khoản hoặc cơ sở dữ liệu chung. Bảng tin và lượt bình chọn chỉ mô phỏng trong trình duyệt. Gợi ý trực tuyến chỉ gửi truy vấn sang Photon khi được bật. Xóa thông tin đã nhập ở **Ảnh đại diện → Dữ liệu & quyền riêng tư**.

## Lịch

Rê chuột, dùng phím Tab hoặc chạm vào ngày để xem sự kiện và ghi chú. Trong **Chu kỳ**, nhập ngày bắt đầu, ngày kết thúc nếu biết, khoảng cách chu kỳ và thời lượng dự kiến. Nét đứt đánh dấu ngày ước tính. Hai ngày đầu đậm hơn để gợi ý xu hướng chung, không đo lượng máu và không dùng để tránh thai. [Tham khảo NHS](https://www.nhs.uk/conditions/periods/).

## Chạy thử

Chạy `python -m http.server 8080 --bind 127.0.0.1` tại thư mục dự án và mở http://127.0.0.1:8080. Để kiểm tra tiện ích, giải nén Thuong-extension.zip và dùng chức năng tải tiện ích đã giải nén của Chrome/Edge. Tiện ích chỉ kết nối với địa chỉ Pages chính thức ở trên. Mã nguồn nằm trong thư mục extension.

Các tệp Lucide.txt, Nunito.txt, Three.txt và Meshoptimizer.txt chứa giấy phép của thư viện. Việc xem kho công khai không đồng nghĩa với việc được cấp quyền phân phối lại các model và tài sản đồ họa.


## Máy ảnh và giao diện

[Chọn mẫu](https://dankezo.github.io/thuong/#camera) trong 98 ảnh minh họa AI. Chọn một ảnh để mở camera và đổi mẫu bằng dải ảnh bên dưới. Căn tự động là tùy chọn, tải MediaPipe từ cùng trang khi bật lần đầu. Mô hình tách người khỏi nền trên thiết bị để gợi ý bố cục. Nếu khung hình tối, chủ thể quá xa hoặc có nhiều người, hãy tự căn theo đường viền. Hướng máy phụ thuộc cảm biến và quyền thiết bị.

Chọn ảnh đại diện để đổi ngôn ngữ, màu và nền hoặc [góp ý](https://dankezo.github.io/thuong/#feedback) bằng ứng dụng email. Giao diện và ảnh nền lưu riêng trên trình duyệt, không đưa vào bản xuất sổ tay. Ngôn ngữ mặc định là tiếng Việt. Các văn bản pháp lý bằng tiếng Việt.

MediaPipe Tasks Vision và mô hình Selfie Segmenter của Google nằm trong vision, kèm LICENSE và NOTICE. Biểu tượng dịch vụ đăng nhập dùng Simple Icons, xem Simple-Icons.txt.

## Gợi ý từ Danny

Để cập nhật hằng tuần, sửa [weekly.js](https://github.com/dankezo/thuong/edit/main/weekly.js). Sao chép một mục có cấu trúc phù hợp lên đầu danh sách, dùng id mới và điền từng cặp nội dung tiếng Việt, tiếng Anh. Kiểm tra liên kết và số liệu trước khi commit. Các bài cũ vẫn có thể giữ nguyên. Không đặt thông tin cá nhân, khóa API hoặc mã bí mật trong tệp. Chỉ người có quyền sửa kho mới có thể đăng. Gợi ý không có phiếu hay bình luận. Bản người đọc lưu vào sổ là một bản sao riêng.

## Hướng dẫn và nhắc lịch

[Xem video 20 giây](https://dankezo.github.io/thuong/#tour) hoặc chọn Cài đặt → Hướng dẫn & hỗ trợ → Video hướng dẫn. Chọn biểu tượng ngay cạnh tên sự kiện khi tạo hoặc sửa lịch.

Mục chuông có lối tắt nhắc qua email. Bản web chỉ hiển thị ví dụ cho đến khi quản trị viên kết nối dịch vụ qua mail-config.js. Tệp này chỉ nhận URL công khai của Worker, không đưa khóa vào repo. Mã Apps Script cũ do người dùng tự cài cần tắt riêng nếu không còn sử dụng.
