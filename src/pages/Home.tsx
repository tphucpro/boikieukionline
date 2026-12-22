import { TOPICS } from '../data/topics';
import { Lotus, OpenBook } from '../components/art';
import { PageTitle } from '../components/ui';
import { useApp } from '../hooks/useApp';
import { Link, navigate } from '../utils/router';

export function Home() {
  const { chooseTopic } = useApp();
  return (
    <>
      <section className="grid items-center gap-8 py-4 md:grid-cols-2">
        <div>
          <Lotus className="h-12 w-20 text-gold" />
          <PageTitle title="KIỀU KÝ" />
          <p className="font-display text-xl">Gieo quẻ và chiêm nghiệm Truyện Kiều</p>
          <p className="mt-3 text-muted">Lấy cảm hứng từ thú bói Kiều: chọn một điều đang bận lòng, mở sách, đọc vài câu thơ của Nguyễn Du và tự ngẫm. Đây là trải nghiệm văn hóa, không phải lời tiên đoán.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/gieo-que" className="btn">Bắt đầu gieo quẻ</Link>
            <Link to="/kham-pha" className="btn-ghost">Khám phá Truyện Kiều</Link>
          </div>
        </div>
        <OpenBook className="w-full max-w-md justify-self-center" />
      </section>

      <section className="mt-12" aria-labelledby="how">
        <h2 id="how" className="h2">Cách hoạt động</h2>
        <ol className="grid gap-4 sm:grid-cols-3">
          {[['Chọn chủ đề', 'Một trong bảy chủ đề gần với đời sống.'], ['Đặt câu hỏi', 'Nghĩ hoặc viết ra điều bạn muốn ngẫm. Câu hỏi không rời khỏi máy.'], ['Mở sách', 'Máy chọn ngẫu nhiên một quẻ trong chủ đề, mọi quẻ cơ hội như nhau.']].map(([t, d], i) => (
            <li key={t} className="card"><p className="font-display text-2xl text-gold">{i + 1}</p><h3 className="font-bold">{t}</h3><p className="text-muted">{d}</p></li>
          ))}
        </ol>
      </section>

      <section className="mt-12" aria-labelledby="topics">
        <h2 id="topics" className="h2">Chủ đề gieo quẻ</h2>
        <ul className="flex flex-wrap gap-3">
          {TOPICS.map((t) => (
            <li key={t.id}><button className="btn-ghost" onClick={() => { chooseTopic(t.id); navigate('/cau-hoi'); }}><span aria-hidden>{t.icon} </span>{t.name}</button></li>
          ))}
        </ul>
      </section>

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        <div className="card"><h2 className="h2">Giá trị văn hóa</h2><p>Truyện Kiều gồm 3254 câu lục bát. Người Việt ngâm Kiều, lẩy Kiều, bói Kiều như một cách trò chuyện với thơ.</p><Link to="/kham-pha" className="link">Tìm hiểu tác phẩm</Link></div>
        <div className="card"><h2 className="h2">Hướng dẫn</h2><p>Lần đầu sử dụng? Xem các bước gieo quẻ, lưu lịch sử và quản lý dữ liệu.</p><Link to="/huong-dan" className="link">Xem hướng dẫn</Link></div>
        <div className="card"><h2 className="h2">Về dự án</h2><p>Sản phẩm học tập môn Tin học 9, chạy hoàn toàn trên thiết bị, không cần tài khoản.</p><Link to="/gioi-thieu" className="link">Giới thiệu dự án</Link></div>
      </section>
    </>
  );
}
