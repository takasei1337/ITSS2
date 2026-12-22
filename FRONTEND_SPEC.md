# Đặc tả frontend – Project Compass

## 1. Mục tiêu sản phẩm

Project Compass là công cụ quản lý dự án chung dành cho sinh viên làm dự án nhóm. Ứng dụng giúp nhóm xác định yêu cầu, chọn công nghệ, lập kế hoạch, phân công, theo dõi tiến độ và tổng kết kết quả.

Ứng dụng cũng cung cấp luồng chia sẻ ẩn danh để người dùng nhận phản hồi đồng cảm khi gặp khó khăn trong quá trình làm dự án.

## 2. Nguyên tắc nội dung

- Mọi nội dung hiển thị phải phục vụ trực tiếp cho người dùng.
- Không hiển thị các nhãn như “prototype”, “nghiên cứu”, “phỏng vấn”, “demo” hoặc “mô phỏng”.
- Không đưa hướng dẫn dành cho người điều phối vào giao diện người dùng.
- Không hiển thị công cụ ghi log, bảng sự kiện hoặc thông tin kỹ thuật nội bộ.
- Dùng tiếng Việt rõ ràng, ngắn gọn và nhất quán.
- Tên màn hình S01–S11 chỉ dùng để đối chiếu đặc tả; không phải thông tin bắt buộc phải nhấn mạnh trên giao diện.
- Không hiển thị mã S01–S11 trong eyebrow, nút điều hướng hoặc thẻ dự án.

Phạm vi triển khai hiện tại là bản nộp Phase 1 của môn học; đây không phải loại dự án mà ứng dụng quản lý.

## 3. Phạm vi Phase 1

### Có trong Phase 1

- Xem, tìm kiếm và lọc danh sách dự án.
- Tạo và cập nhật thông tin dự án.
- Xác định và ưu tiên yêu cầu dự án.
- Chọn công nghệ.
- Tạo kế hoạch và phân công công việc.
- Theo dõi tiến độ theo trạng thái.
- Kiểm tra mức độ hoàn thiện.
- Xem kết quả dự án.
- Chia sẻ ẩn danh.
- Xem phản hồi đồng cảm.
- Đánh giá mức độ được thấu hiểu.
- Lưu dữ liệu trên trình duyệt và đặt lại dữ liệu.

### Chưa có trong Phase 1

- Đăng nhập và phân quyền.
- Đồng bộ nhiều thiết bị.
- Backend và cơ sở dữ liệu thật.
- Gửi email hoặc thông báo đẩy.
- Trò chuyện thời gian thực.
- Thanh toán.
- Quản trị nội dung.
- Phân tích hành vi hoặc ghi log nghiên cứu.

## 4. Cấu trúc màn hình và route

| Màn hình | Chức năng | Route |
|---|---|---|
| S01 | Danh sách dự án | `/projects` |
| S02 | Khởi tạo hoặc cập nhật dự án | `/projects/new`, `/projects/:projectId/setup` |
| S03 | Xác định yêu cầu | `/projects/:projectId/requirements` |
| S04 | Lựa chọn công nghệ | `/projects/:projectId/technology` |
| S05 | Kế hoạch và phân công | `/projects/:projectId/planning` |
| S06 | Theo dõi tiến độ | `/projects/:projectId/progress` |
| S07 | Kiểm tra hoàn thiện | `/projects/:projectId/review` |
| S08 | Kết quả dự án | `/projects/:projectId/result` |
| S09 | Chia sẻ ẩn danh | `/support/anonymous` |
| S10 | Phản hồi đồng cảm | `/support/anonymous/responses` |
| S11 | Đánh giá mức độ được thấu hiểu | `/support/anonymous/rating` |

## 5. Luồng chính

### 5.1 Luồng tạo và hoàn thiện dự án

1. Người dùng mở S01.
2. Chọn “Tạo dự án mới” để vào S02.
3. Nhập thông tin dự án và tiếp tục sang S03.
4. Thêm yêu cầu, xác định độ ưu tiên và tiếp tục sang S04.
5. Chọn công nghệ phù hợp và tiếp tục sang S05.
6. Tạo công việc, phân công người thực hiện và bắt đầu theo dõi tại S06.
7. Cập nhật trạng thái công việc tại S06.
8. Chọn “Kiểm tra hoàn thiện” để vào S07.
9. Hoàn thành các yêu cầu bắt buộc và đủ bốn tiêu chí để mở S08.
10. Từ S08, quay về danh sách dự án.

### 5.2 Luồng quay lại

- S02 → S01.
- S03 → S02.
- S04 → S03.
- S05 → S04.
- S06 → S05.
- S07 → S06.
- S08 → S01.
- S04 hoặc S06 có thể quay về S03 để điều chỉnh yêu cầu.

### 5.3 Luồng chia sẻ ẩn danh

1. Người dùng có thể vào S09 từ S01 hoặc S06.
2. Chọn chủ đề, nhập nội dung và chọn loại phản hồi mong muốn.
3. Chọn “Đăng ẩn danh” để vào S10.
4. Tại S10, người dùng có thể đánh dấu phản hồi hữu ích, báo cáo phản hồi hoặc chuyển sang S11.
5. Tại S11, người dùng chọn mức đánh giá từ 1 đến 5 và có thể nhập ghi chú.
6. Sau khi lưu, người dùng có thể xem phản hồi khác, chia sẻ lần nữa, quay về điểm bắt đầu hoặc về danh sách dự án.

## 6. Yêu cầu từng màn hình

### S01 – Danh sách dự án

- Hiển thị tên, mô tả, trạng thái, tiến độ, thời gian cập nhật và người phụ trách.
- Có tìm kiếm theo tên hoặc mô tả.
- Có lọc theo trạng thái.
- Bộ lọc trạng thái dùng dropdown tùy chỉnh; popup phải thẳng và rộng đúng bằng ô điều khiển.
- Có hành động “Tạo dự án mới”.
- Có hành động “Chia sẻ ẩn danh”.
- Khi mở dự án, chuyển tới bước gần nhất của dự án đó.

### S02 – Khởi tạo dự án

- GitHub tùy chọn, kiểm tra URL HTTP hoặc HTTPS đúng github.com/chủ-kho/tên-kho. Nếu sai, mở mục chứa lỗi. Không kiểm tra sự tồn tại của kho.

- Bảy bước S02–S08 dùng chung danh sách trên máy tính và bộ chọn bước trên di động. Trước khi tạo, chỉ có bước đầu khả dụng. Dấu hoàn thành dựa trên dữ liệu đã xác nhận.
- Thu gọn thông tin nhóm, GitHub và kỹ năng. Có thể nhập từng dòng theo dạng “An: React, Firebase”. Tạo từ mẫu sao chép yêu cầu và công nghệ, không sao chép người phụ trách hay lịch sử.

- Trường bắt buộc: tên dự án và vấn đề cần giải quyết.
- Trường tùy chọn: người dùng mục tiêu, mục tiêu, loại dự án, người thực hiện và ngày dự kiến.
- Hiển thị lỗi ngay gần trường nhập.
- Khi hợp lệ, tạo hoặc cập nhật dự án rồi chuyển sang S03.

### S03 – Xác định yêu cầu

- Gợi ý chung chưa được chọn sẵn. Dự án mẫu có yêu cầu riêng. Có ví dụ minh họa theo mức ưu tiên.
- Cho phép thêm, sửa và xóa yêu cầu.
- Form thêm yêu cầu có lựa chọn mức ưu tiên trước khi tạo thẻ.
- Mỗi yêu cầu có tên, mô tả, tiêu chí thành công và độ ưu tiên.
- Độ ưu tiên gồm: Must, Should, Could và Won’t.
- Có thể bỏ qua S03 và S04. Giữ bản nháp yêu cầu và các lựa chọn hiện tại, hiển thị đường dẫn “Bổ sung sau”.
- Đối chiếu loại dự án công khai khác chính nó theo nghiệp vụ, mục tiêu, yêu cầu và công nghệ. Khi chưa chọn công nghệ, dùng kỹ năng làm tín hiệu phụ. Báo rõ khi ít liên quan. Kho mẫu có thêm đặt phòng, cửa hàng, phòng khám và kho hàng.

### S04 – Lựa chọn công nghệ

- Hiển thị điểm so sánh trong từng nhóm và đánh dấu khác biệt. Mẫu khớp yếu kể cả chọn thủ công chỉ dùng đối chiếu, khóa áp dụng và loại khỏi gợi ý công nghệ, lộ trình, kế hoạch.

- Cho phép chọn frontend, backend, database và hosting.
- Frontend và hosting cần có khi áp dụng gợi ý sang kế hoạch. Có thể bỏ qua để tự tạo việc. Áp dụng lại giữ việc cũ.
- Gợi ý có lý do theo yêu cầu bắt buộc, thời gian, quy mô và kỹ năng chung hoặc từng thành viên. Có thể bổ sung thông tin tại S04.
- Hiển thị mô tả ngắn giúp người dùng hiểu từng lựa chọn.
- Mỗi lựa chọn có mức độ phù hợp; dòng “Đã chọn” cập nhật ngay tại chỗ.
- Lưu lựa chọn ngay khi thay đổi, kể cả khi người dùng quay lại màn trước.
- Cho phép quay lại điều chỉnh yêu cầu.

### S05 – Kế hoạch và phân công

- Tên công việc tự xuống dòng và điều chỉnh chiều cao theo nội dung, kể cả chuỗi dài không có khoảng trắng.

- Các chi tiết mặc định thu gọn. Thêm thành viên trực tiếp bằng tên phân cách bởi dấu phẩy. Không tự sinh tên. S01 hiển thị người thực sự được giao việc.

- Tạo việc thủ công hoặc thêm từ gợi ý. Trong Chi tiết có thể liên kết lại một việc với yêu cầu bổ sung sau.
- Mỗi công việc có tên, người phụ trách, mức ưu tiên, hạn hoàn thành và trạng thái.
- Người phụ trách được chọn từ danh sách thành viên của nhóm.
- Mọi chỉnh sửa công việc được lưu ngay khi thay đổi.
- Hiển thị cảnh báo khi còn công việc chưa có người phụ trách.
- Nếu chưa có việc, S06 có lối về S05 để tạo.

### S06 – Theo dõi tiến độ

- Nhắc trong ứng dụng theo ngày địa phương cho việc chưa xong, theo thứ tự quá hạn, hôm nay và còn 1–2 ngày. Mục chưa đặt hạn chỉ có nhãn. Tính lại lúc sang ngày mới, quay lại tab hoặc đổi dữ liệu. Sửa hạn cuộn tới đúng ID tại S05, tô viền và mở lịch ngay.

- Trên từng dòng, chọn Chưa làm, Đang làm, Chờ kiểm tra hoặc Hoàn thành. Tích ô để hoàn thành và gỡ vướng mắc, bỏ tích để khôi phục trạng thái trước khi hoàn thành. Với việc cũ chưa lưu trạng thái trước đó, dùng Chưa làm. Thông báo nêu rõ khi tự gỡ vướng mắc.
- Báo hoặc gỡ vướng mắc giữ nguyên trạng thái việc chưa xong. Có thể hoàn tác thay đổi gần nhất trong 8 giây, kể cả khi việc biến mất khỏi bộ lọc.
- Chỉnh sửa mở S05 tại đúng công việc theo tham số công việc. Khi chưa có việc, hiển thị lối vào S05.
- Tìm theo tên kết hợp lọc người phụ trách (kể cả chưa phân công), trạng thái và cờ có vướng mắc. Hiện số kết quả và nút xóa bộ lọc. Tổng quan luôn tính trên cả dự án.
- S01, S05 và S06 dùng chung trạng thái dự án. Ưu tiên việc có vướng mắc. Nếu mọi việc đã xong, dự án chờ kiểm tra hoặc hoàn thành tùy checklist. Khi còn việc, dự án đang thực hiện nếu có ít nhất một việc đã bắt đầu. Danh sách trống hoặc toàn việc chưa làm tương ứng giai đoạn khởi tạo.
- S01, S06 và S08 dùng cùng một công thức: số công việc hoàn thành chia tổng số công việc.
- Hiển thị tổng tiến độ và số công việc có vướng mắc.
- Bộ lọc người phụ trách dùng cùng dropdown tùy chỉnh với bộ lọc trạng thái ở S01.
- Có lối vào chia sẻ ẩn danh khi người dùng gặp khó khăn.

### S07 – Kiểm tra hoàn thiện

- Các tiêu chí gồm: yêu cầu chính, responsive, lỗi nghiêm trọng và hướng dẫn sử dụng.
- Không có nhóm kết luận riêng.
- Thanh bước mở Kết quả sau khi tích đủ bốn tiêu chí, có ít nhất một công việc có tên đã hoàn thành và mỗi yêu cầu Phải có đều có việc đã xong. Đường dẫn trực tiếp áp dụng cùng điều kiện.
- Nếu không có yêu cầu Phải có, người dùng vẫn cần hoàn thành ít nhất một công việc có tên. Khi mất điều kiện, chuyển về Hoàn thiện.

### S08 – Kết quả dự án

- Hiển thị trạng thái tổng kết, yêu cầu bắt buộc, số công việc hoàn thành và tiến độ cuối.
- Tổng hợp giá trị dự án, vấn đề, người dùng mục tiêu và công nghệ.
- Hiển thị phạm vi đã hoàn thành.
- Có ô góp ý “Bạn thấy luồng này có giúp bạn tự tin bắt đầu dự án không?”.
- Gửi trống hiển thị lỗi tại chỗ; gửi thành công hiển thị lời cảm ơn và không chuyển màn.

### S09 – Chia sẻ ẩn danh

- Tên việc dài xuống dòng trong danh sách, ô đã chọn và lịch sử cá nhân. Bộ chọn hiển thị cả người phụ trách và hạn nếu có. Lịch sử tách tên việc thành dòng riêng, không đưa ngữ cảnh này vào bài cộng đồng hoặc bài nhóm.

- Mặc định không gắn dự án hoặc việc. Chuyển dự án sẽ xóa lựa chọn việc.
- Người dùng chọn cảm xúc, kiểu phản hồi và nhập từ 20 đến 1000 ký tự sau khi bỏ khoảng trắng hai đầu. Nội dung vượt giới hạn được giữ nguyên và nút đăng bị khóa.
- Bài cảm xúc được đăng ẩn danh lên cộng đồng và lưu trong lịch sử cá nhân. Bài cộng đồng không tự hiển thị dự án, công việc hay tên người phụ trách.
- Hai tab Bài viết cá nhân và Bài viết công khai có phân trang riêng, mỗi trang tối đa 5 bài. Thay đổi bộ lọc đưa danh sách cá nhân về trang đầu.

### Trao đổi nhóm

- Tạo bài trực tiếp tại Trao đổi nhóm, chọn dự án trước khi đăng. Bài nhóm và bình luận nhóm chỉ hiển thị ở khu vực nhóm trên trình duyệt này.
- Bài nhóm không có nhãn tâm trạng hay loại phản hồi. Có thể gỡ và chia sẻ lại trong chính khu vực nhóm, giữ nguyên bình luận và dấu hữu ích. Danh sách phân trang 5 bài mỗi trang.

### S10 - Phản hồi đồng cảm

- Trang phản hồi mở theo mã bài. Truy cập khi chưa có bài sẽ quay lại form và không sinh bài mẫu trong lịch sử.
- Giữ phản hồi, đánh giá, ghi chú và dấu hữu ích theo từng bài. Phản hồi đã báo cáo tiếp tục được ẩn sau khi tải lại hoặc mở từ lịch sử.
- Với điểm 1 hoặc 2 và còn phản hồi khác, “Xem phản hồi khác” đưa phản hồi tiếp theo lên đầu và chuyển tiêu điểm tới đó.

### S11 – Đánh giá mức độ được thấu hiểu

- Bắt buộc chọn một mức từ 1 đến 5.
- Ghi chú là tùy chọn.
- Mức 1 hoặc 2 cho phép xem phản hồi khác nếu còn lựa chọn.
- Mức 3–5 hiển thị hành động về S06 nếu bắt đầu từ tiến độ, hoặc S01 nếu bắt đầu từ danh sách dự án.

## 7. Điều hướng và trạng thái

- Route không hợp lệ chuyển về `/projects`.
- Route dự án không tồn tại chuyển về `/projects`.
- Nút Tiếp tục mở bước vừa truy cập của từng dự án. Khi không đủ điều kiện, trang Kết quả chuyển về Hoàn thiện.
- Ứng dụng ghi nhớ dự án đang mở và điểm quay lại của luồng chia sẻ ẩn danh.
- “Đặt lại dữ liệu” phải có bước xác nhận.

## 8. Dữ liệu cục bộ

Dữ liệu được lưu trong `localStorage` với khóa `project-compass.state.v2`. Các tab đọc dữ liệu mới nhất trước khi ghi, sử dụng Web Locks khi trình duyệt hỗ trợ và nhận cập nhật qua sự kiện storage.

```ts
type AppState = {
  projects: Project[];
  currentProjectId: string | null;
  anonymousPost: AnonymousPost | null;
  responses: EmpathyResponse[];
  rating: UnderstandingRating | null;
  returnTo: string;
};
```

Không lưu mật khẩu, token, email hoặc dữ liệu định danh nhạy cảm.

## 9. Giao diện và responsive

- Desktop: nội dung có chiều rộng tối đa, card theo lưới và bảng công việc nhiều cột.
- Tablet: giảm số cột và giữ vùng bấm đủ lớn.
- Mobile: chuyển về một cột; các hành động chính dễ chạm; không tràn ngang.
- Thanh hành động nằm sau nội dung, không cố định đè lên vùng đang đọc.
- Trạng thái “Hoàn thành” trên thẻ dự án chỉ xuất hiện khi checklist đạt và 100% công việc hoàn thành.
- Màu cam được dùng có chủ đích cho các hành động trong khu vực hỗ trợ ẩn danh; luồng quản lý dự án dùng màu xanh dương.
- Trạng thái hover chỉ dùng để tăng phản hồi thị giác, không làm thay đổi hoặc che nội dung quan trọng.
- Focus bàn phím phải rõ ràng.
- Màu sắc phải đủ tương phản.
- Các trường ngày ở S02 và S05 dùng nút mở lịch có nhãn tiếng Việt; input ngày native được ẩn khỏi accessibility tree để tránh nhãn trình duyệt bị lặp.
- Icon dùng từ `lucide-react`, không phụ thuộc đường dẫn ảnh bên ngoài.

## 10. Tiêu chí hoàn thành

- Tất cả route S01–S11 hoạt động.
- Luồng dự án có thể đi từ S01 đến S08 và quay lại.
- Luồng chia sẻ có thể đi từ S09 đến S11 và quay lại đúng điểm bắt đầu.
- Validation hoạt động tại các bước bắt buộc.
- Dữ liệu được khôi phục sau khi refresh.
- Đặt lại dữ liệu hoạt động sau bước xác nhận.
- Không có nội dung dành riêng cho nghiên cứu hoặc người điều phối xuất hiện trên giao diện.
- TypeScript kiểm tra thành công.
- Build production thành công.
