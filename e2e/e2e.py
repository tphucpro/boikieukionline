import json,sys,pathlib,tempfile
from playwright.sync_api import sync_playwright, expect
ROOT=pathlib.Path(__file__).resolve().parent.parent; URL=(ROOT/'dist/index.html').as_uri()
res=[]; errors=[]
def t(name,fn):
    try: fn(); res.append((name,'ĐẠT'))
    except Exception as e: res.append((name,'LỖI: '+str(e).split('\n')[0][:200]))
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':1280,'height':850})
    pg.on('pageerror',lambda e: errors.append(str(e))); pg.on('console',lambda m: m.type=='error' and errors.append(m.text))
    go=lambda h: (pg.goto(URL+'#'+h), pg.wait_for_timeout(80))
    btn=lambda n: pg.get_by_role('button',name=n,exact=True)
    link=lambda n: pg.get_by_role('link',name=n,exact=True)
    h1=lambda n: expect(pg.locator('h1')).to_have_text(n)
    def routes():
        for h,title in [('/','KIỀU KÝ'),('/gieo-que','Gieo quẻ'),('/chu-de','Chọn chủ đề'),('/cau-hoi','Đặt câu hỏi'),('/ket-qua','Kết quả'),('/lich-su','Lịch sử gieo quẻ'),('/thu-vien','Thư viện quẻ Kiều'),('/thu-vien/quan-ly','Quản lý dữ liệu quẻ'),('/kham-pha','Khám phá Truyện Kiều'),('/gioi-thieu','Giới thiệu dự án'),('/cai-dat','Cài đặt'),('/huong-dan','Hướng dẫn sử dụng'),('/abc','Không tìm thấy trang')]:
            go(h); h1(title)
    t('Điều hướng: 13 đường dẫn hiển thị đúng tiêu đề',routes)
    def flow():
        go('/'); link('Bắt đầu gieo quẻ').click(); link('Chọn chủ đề').click()
        pg.get_by_role('button',name='Học tập').click(); h1('Đặt câu hỏi')
        btn('Tiếp tục').click(); expect(pg.get_by_role('alert')).to_contain_text('chưa nhập')
        pg.locator('#q').fill('x'*201); btn('Tiếp tục').click(); expect(pg.get_by_role('alert')).to_contain_text('dài quá')
        pg.locator('#q').fill('Mình nên học thế nào?'); btn('Tiếp tục').click()
        btn('Mở sách gieo quẻ').click(); h1('Quẻ của bạn')
        expect(pg.locator('article')).to_contain_text('Nguồn:'); expect(pg.locator('article')).to_contain_text('Học tập')
    t('Luồng: chọn chủ đề, kiểm tra câu hỏi, gieo, xem kết quả',flow)
    def stable():
        a=pg.locator('article blockquote').inner_text()
        pg.locator('header button[aria-label^="Chuyển"]').click(); pg.wait_for_timeout(100)
        assert pg.locator('article blockquote').inner_text()==a; pg.reload(); pg.wait_for_timeout(200)
        assert pg.locator('article blockquote').inner_text()==a
        pg.locator('header button[aria-label^="Chuyển"]').click()
    t('Kết quả không đổi khi render lại hoặc tải lại trang',stable)
    def norepeat():
        seen=[]
        for i in range(6):
            seen.append(pg.locator('article h2').inner_text()); btn('Gieo quẻ mới').click(); btn('Mở sách gieo quẻ').click(); h1('Quẻ của bạn')
        assert all(x!=y for x,y in zip(seen,seen[1:])),seen
    t('Gieo lại 6 lần không lặp quẻ liền trước',norepeat)
    def history():
        btn('Lưu kết quả').click(); expect(btn('Đã lưu')).to_be_disabled()
        link('Xem lịch sử').click(); expect(pg.locator('main li')).to_have_count(1)
        assert 'Mình nên học' not in pg.locator('main').inner_text()
        link('Xem chi tiết').click(); h1('Chi tiết lịch sử'); link('← Lịch sử').click()
        s=pg.get_by_label('Tìm kiếm'); s.fill('zzzz'); expect(pg.locator('main')).to_contain_text('Không có bản ghi nào khớp'); s.fill('')
        pg.get_by_label('Chủ đề').select_option('gia-dinh'); expect(pg.locator('main')).to_contain_text('Không có bản ghi nào khớp'); pg.get_by_label('Chủ đề').select_option('')
        pg.reload(); expect(pg.locator('main li')).to_have_count(1)
        btn('Xóa').click(); btn('Hủy').click(); expect(pg.locator('main li')).to_have_count(1)
        btn('Xóa toàn bộ lịch sử').click(); pg.locator('dialog').get_by_role('button',name='Xóa').click()
        expect(pg.locator('main')).to_contain_text('Chưa có kết quả nào')
    t('Lịch sử: lưu, không lưu câu hỏi mặc định, tìm, lọc, tải lại, xóa có xác nhận',history)
    def corrupt():
        go('/'); pg.evaluate("localStorage.setItem('kieuky:history:v1','{bad');localStorage.setItem('kieuky:data:v1','[1');localStorage.setItem('kieuky:settings:v1','??')")
        pg.reload(); go('/lich-su'); expect(pg.locator('main')).to_contain_text('bị hỏng'); go('/thu-vien'); expect(pg.locator('main')).to_contain_text('37 quẻ')
    t('Dữ liệu lưu bị hỏng không làm sập ứng dụng',corrupt)
    def library():
        go('/thu-vien'); expect(pg.locator('main ul.grid > li')).to_have_count(6)
        s=pg.get_by_label('Tìm câu thơ'); s.fill('thien can o tai'); expect(pg.locator('main ul.grid > li')).to_have_count(1)
        s.fill('qqqq'); expect(pg.locator('main')).to_contain_text('Không tìm thấy quẻ nào')
    t('Thư viện: phân trang, tìm không dấu, không có kết quả',library)
    def manage():
        go('/thu-vien/quan-ly'); btn('Thêm quẻ').click(); btn('Lưu quẻ').click(); expect(pg.get_by_role('alert')).to_contain_text('Thiếu trường')
        btn('Hủy').click(); btn('Xóa KK-01').click(); pg.locator('dialog').get_by_role('button',name='Xóa').click()
        go('/thu-vien'); expect(pg.locator('main')).to_contain_text('36 quẻ')
        go('/thu-vien/quan-ly'); btn('Khôi phục bộ gốc').click(); pg.locator('dialog').get_by_role('button',name='Khôi phục').click()
        go('/thu-vien'); expect(pg.locator('main')).to_contain_text('37 quẻ')
        go('/thu-vien/quan-ly'); btn('Sửa KK-02').click(); assert pg.get_by_label('Câu thơ (mỗi câu một dòng)').get_attribute('readonly') is not None
        pg.get_by_label('Tiêu đề').fill('Tên đã sửa'); btn('Lưu quẻ').click(); expect(pg.locator('main')).to_contain_text('Tên đã sửa')
        inp=pg.locator('input[type=file]')
        inp.set_input_files({'name':'a.json','mimeType':'application/json','buffer':b'{oops'}); expect(pg.get_by_role('alert')).to_contain_text('JSON bị hỏng')
        base=json.load(open(ROOT/'src/data/fortunes.json',encoding='utf-8'))[0]
        new=dict(base,id='nhap-thu',code='TEST-1',title='Quẻ nhập thử',verificationStatus='chua-xac-minh')
        inp.set_input_files({'name':'b.json','mimeType':'application/json','buffer':json.dumps([new]).encode()})
        pg.locator('dialog').get_by_role('button',name='Nhập').click(); go('/thu-vien'); expect(pg.locator('main')).to_contain_text('37 quẻ')
        go('/thu-vien/quan-ly')
        with pg.expect_download() as d: btn('Xuất JSON').click()
        assert len(json.load(open(d.value.path())))==38
    t('Quản lý: kiểm tra lỗi, xóa, khôi phục, sửa, nhập, xuất; quẻ chưa xác minh bị ẩn',manage)
    def settings():
        go('/cai-dat'); pg.get_by_role('radio',name='Tối').check(); pg.get_by_label('Hiệu ứng chuyển động').uncheck(); pg.get_by_label('Âm thanh khi gieo quẻ').check(); pg.reload()
        assert pg.evaluate("[document.documentElement.dataset.theme,document.documentElement.dataset.motion]")==['dark','off']
        btn('Xóa dữ liệu cục bộ').click(); pg.keyboard.press('Escape'); expect(pg.locator('dialog')).not_to_be_visible()
        btn('Xóa dữ liệu cục bộ').click(); pg.locator('dialog').get_by_role('button',name='Xóa').click(); go('/thu-vien'); expect(pg.locator('main')).to_contain_text('37 quẻ')
    t('Cài đặt: lưu lựa chọn, Esc đóng hộp xác nhận, xóa dữ liệu',settings)
    def keyboard():
        go('/chu-de'); pg.get_by_role('button',name='Gia đình').focus(); pg.keyboard.press('Enter'); h1('Đặt câu hỏi')
        btn('Gieo không kèm câu hỏi').focus(); pg.keyboard.press('Enter'); btn('Mở sách gieo quẻ').focus(); pg.keyboard.press(' '); h1('Quẻ của bạn')
    t('Bàn phím: hoàn thành luồng chỉ bằng Enter/Space',keyboard)
    def nostore():
        c=b.new_context(); c.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}});Object.defineProperty(window,'sessionStorage',{get(){throw new Error('blocked')}})")
        q=c.new_page(); er=[]; q.on('pageerror',lambda e: er.append(str(e)))
        q.goto(URL+'#/chu-de'); q.get_by_role('button',name='Học tập').click(); q.get_by_role('button',name='Gieo không kèm câu hỏi').click(); q.get_by_role('button',name='Mở sách gieo quẻ').click()
        q.get_by_role('button',name='Lưu kết quả').click(); expect(q.locator('.toast')).to_contain_text('Không lưu được'); assert not er,er; c.close()
    t('Trình duyệt chặn lưu trữ: vẫn gieo được, báo lỗi khi lưu',nostore)
    def asked():
        go('/chu-de'); pg.get_by_role('button',name='Học tập').click(); pg.locator('#q').fill('Câu A'); btn('Tiếp tục').click(); btn('Mở sách gieo quẻ').click(); h1('Quẻ của bạn')
        go('/cau-hoi'); pg.locator('#q').fill('Câu B'); go('/ket-qua'); expect(pg.locator('article')).to_contain_text('Câu A')
        pg.get_by_label('Lưu cả câu hỏi của tôi').check(); btn('Lưu kết quả').click(); go('/lich-su'); expect(pg.locator('main')).to_contain_text('Câu A'); assert 'Câu B' not in pg.locator('main').inner_text()
    t('Câu hỏi gắn đúng với quẻ đã gieo; chỉ lưu khi đồng ý',asked)
    def mobile():
        for w in (320,390):
            c=b.new_context(viewport={'width':w,'height':740}); q=c.new_page()
            for h in ['/','/chu-de','/thu-vien','/thu-vien/quan-ly','/kham-pha','/cai-dat','/huong-dan','/gieo-que','/lich-su']:
                q.goto(URL+'#'+h); q.wait_for_timeout(60)
                over=q.evaluate("document.documentElement.scrollWidth-innerWidth"); assert over<=0,(w,h,over)
            q.goto(URL+'#/'); q.get_by_role('button',name='☰ Mục lục').click(); q.get_by_role('navigation',name='Điều hướng chính').get_by_role('link',name='Thư viện').click(); expect(q.locator('h1')).to_have_text('Thư viện quẻ Kiều')
            c.close()
    t('Màn hình 320px và 390px: không tràn ngang, menu hoạt động',mobile)
    # ảnh chụp để xem giao diện
    c=b.new_context(viewport={'width':1100,'height':800}); q=c.new_page(); q.goto(URL); q.wait_for_timeout(600); q.screenshot(path=str(pathlib.Path(tempfile.gettempdir())/'kieuky-home.png'))
    c=b.new_context(viewport={'width':390,'height':800},color_scheme='dark'); q=c.new_page(); q.goto(URL+'#/chu-de'); q.get_by_role('button',name='Tình cảm').click(); q.get_by_role('button',name='Gieo không kèm câu hỏi').click(); q.get_by_role('button',name='Mở sách gieo quẻ').click(); q.wait_for_timeout(2500); q.screenshot(path=str(pathlib.Path(tempfile.gettempdir())/'kieuky-result.png'),full_page=True)
    b.close()
for n,r in res: print(r,'|',n)
print('Lỗi runtime/console:',errors)
