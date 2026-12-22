import { useState, type ReactNode } from 'react';
import { Confirm, Empty, PageTitle } from '../components/ui';
import { local, useApp } from '../hooks/useApp';
import { Link } from '../utils/router';

export const VERSION = '1.0.0';
const Card = ({ title, children }: { title: string; children: ReactNode }) => (<section className="card mb-4"><h2 className="h2">{title}</h2>{children}</section>);

export function ExplorePage() {
  return (
    <>
      <PageTitle title="Khám phá Truyện Kiều" intro="Những nét chính để đọc quẻ có chiều sâu hơn." />
      <Card title="Tác giả và tác phẩm"><p>Truyện Kiều (tên gốc: Đoạn trường tân thanh) là truyện thơ Nôm của Nguyễn Du (mất năm 1820), viết bằng thể lục bát, gồm 3254 câu. Cốt truyện tiếp thu từ Kim Vân Kiều truyện của Thanh Tâm Tài Nhân (Trung Quốc).</p></Card>
      <Card title="Mạch truyện">
        <ol className="list-decimal space-y-1 pl-5">
          <li><strong>Gặp gỡ:</strong> Kiều du xuân, gặp Kim Trọng, hai người hẹn ước.</li>
          <li><strong>Gia biến và lưu lạc:</strong> Kiều bán mình chuộc cha, trải nhiều gian truân; gặp Thúc Sinh, rồi Từ Hải.</li>
          <li><strong>Đoàn tụ:</strong> sau mười lăm năm, Kiều gặp lại gia đình và Kim Trọng.</li>
        </ol>
      </Card>
      <Card title="Nhân vật chính">
        <dl className="grid gap-2 sm:grid-cols-2">
          {[['Thúy Kiều', 'Tài sắc, hiếu thảo, đời nhiều trắc trở.'], ['Thúy Vân', 'Em gái Kiều, người thay chị nối duyên với Kim Trọng.'], ['Kim Trọng', 'Người yêu đầu của Kiều.'], ['Thúc Sinh', 'Người chuộc Kiều ra khỏi lầu xanh.'], ['Hoạn Thư', 'Vợ cả của Thúc Sinh.'], ['Từ Hải', 'Người anh hùng giúp Kiều báo ân, báo oán.']].map(([n, d]) => (<div key={n}><dt className="font-bold">{n}</dt><dd className="text-muted">{d}</dd></div>))}
        </dl>
      </Card>
      <Card title="Nghệ thuật cần chú ý"><p>Tả cảnh ngụ tình (đoạn “Buồn trông” ở lầu Ngưng Bích), ước lệ tượng trưng (tả hai chị em Kiều), ngôn ngữ kết hợp lời ăn tiếng nói dân gian với điển cố.</p></Card>
      <p><Link to="/thu-vien" className="btn">Đọc các quẻ trong thư viện</Link></p>
    </>
  );
}

export function AboutPage() {
  return (
    <>
      <PageTitle title="Giới thiệu dự án" />
      <Card title="Mục tiêu"><p>Đưa thú bói Kiều lên web như một cách đọc thơ, chiêm nghiệm và học Truyện Kiều. Ứng dụng không dự đoán tương lai và không thay cho lời khuyên chuyên môn.</p></Card>
      <Card title="Nguồn và độ tin cậy"><p>Câu thơ được chép tự động từ một bản chép số công khai và khớp chữ với các bản chép số khác. Chúng <strong>chưa được đối chiếu với bản in</strong>; các bản chép số có thể chung một gốc. Khi trích dẫn chính thức, hãy tra một ấn bản in đáng tin cậy. Phần giải nghĩa và chiêm nghiệm do dự án biên soạn, chưa được chuyên gia văn học thẩm định.</p></Card>
      <Card title="Quyền riêng tư"><p>Không tài khoản, không máy chủ, không theo dõi. Câu hỏi và lịch sử chỉ nằm trên thiết bị của bạn.</p></Card>
    </>
  );
}

export function GuidePage() {
  return (
    <>
      <PageTitle title="Hướng dẫn sử dụng" />
      <Card title="Gieo quẻ"><ol className="list-decimal pl-5"><li>Chọn chủ đề.</li><li>Nhập câu hỏi (tối đa 200 ký tự) hoặc bỏ qua.</li><li>Bấm “Mở sách gieo quẻ”.</li><li>Đọc câu thơ, bối cảnh, thông điệp và gợi ý.</li></ol><p className="mt-2"><Link to="/chu-de" className="link">Bắt đầu ngay</Link></p></Card>
      <Card title="Lịch sử"><p>Bấm “Lưu kết quả” để giữ lại. Câu hỏi chỉ được lưu khi bạn đánh dấu chọn. Trong trang Lịch sử có thể tìm, lọc, xem và xóa.</p></Card>
      <Card title="Dữ liệu quẻ"><p>Vào Thư viện → Quản lý dữ liệu quẻ để thêm, sửa, xóa hoặc nhập JSON. Quẻ tự thêm chỉ được gieo sau khi bạn ghi nguồn và xác nhận đã đối chiếu.</p></Card>
      <Card title="Bàn phím"><p>Dùng Tab và Shift+Tab để di chuyển, Enter hoặc phím cách để chọn, Esc để đóng hộp xác nhận.</p></Card>
    </>
  );
}

export function SettingsPage() {
  const { settings, changeSettings, resetAll, notify } = useApp();
  const [ask, setAsk] = useState(false);
  const toggle = (label: string, checked: boolean, on: (v: boolean) => void) => (
    <label className="flex items-center gap-2 py-1"><input type="checkbox" checked={checked} onChange={(e) => on(e.target.checked)} />{label}</label>
  );
  return (
    <>
      <PageTitle title="Cài đặt" />
      <Card title="Giao diện">
        <fieldset><legend className="font-semibold">Chế độ màu</legend>
          {(['light', 'dark'] as const).map((t) => (<label key={t} className="mr-4 inline-flex items-center gap-2"><input type="radio" name="theme" checked={settings.theme === t} onChange={() => changeSettings({ theme: t })} />{t === 'light' ? 'Sáng' : 'Tối'}</label>))}
        </fieldset>
        {toggle('Hiệu ứng chuyển động', settings.motion, (motion) => changeSettings({ motion }))}
        {toggle('Âm thanh khi gieo quẻ', settings.sound, (sound) => changeSettings({ sound }))}
        <p className="text-sm text-muted">Nếu hệ điều hành bật “giảm chuyển động”, hiệu ứng luôn được tắt.</p>
      </Card>
      <Card title="Dữ liệu cục bộ">
        {!local && <p role="alert" className="error">Trình duyệt đang chặn lưu trữ.</p>}
        <p className="mb-2">Xóa lịch sử, quẻ tự thêm và cài đặt của Kiều Ký trên thiết bị này.</p>
        <button className="btn" onClick={() => setAsk(true)}>Xóa dữ liệu cục bộ</button>
      </Card>
      <Card title="Phiên bản"><p>Kiều Ký {VERSION}</p></Card>
      <Confirm open={ask} title="Xóa toàn bộ dữ liệu?" body="Lịch sử, quẻ tự thêm và cài đặt sẽ mất và không khôi phục được." onCancel={() => setAsk(false)}
        onConfirm={() => { setAsk(false); const ok = resetAll(); notify(ok ? 'Đã xóa dữ liệu cục bộ.' : 'Không xóa được dữ liệu trên thiết bị.', !ok); }} />
    </>
  );
}

export function NotFound() {
  return (<><PageTitle title="Không tìm thấy trang" /><Empty><p className="mb-3">Đường dẫn này không có trong Kiều Ký.</p><Link to="/" className="btn">Về trang chủ</Link></Empty></>);
}
