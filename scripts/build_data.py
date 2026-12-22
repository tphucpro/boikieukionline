"""Ghép phần diễn giải (content.py) vào câu thơ đã trích trong src/data/fortunes.json.
Câu thơ, số câu và nguồn được giữ nguyên từ tệp hiện có; script này không bao giờ sửa chúng."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
exec((root/'scripts/content.py').read_text(encoding='utf-8'))
T = {'ht':'hoc-tap','tb':'tinh-ban','tc':'tinh-cam','gd':'gia-dinh','cv':'cong-viec','cs':'cuoc-song','pt':'phat-trien'}
path = root/'src/data/fortunes.json'
data = {q['startLine']: q for q in json.loads(path.read_text(encoding='utf-8'))}
out = []
for start, n, title, ctx, mean, ref, sug in C:
    q = data[start]
    assert len(q['poem']) == n, start
    q.update(title=title, literaryContext=ctx, literaryMeaning=mean, categories=[T[k] for k in ref], reflection={T[k]: v for k, v in ref.items()}, suggestion=sug)
    out.append(q)
path.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
print('OK', len(out), 'quẻ')
