"""Sinh scratch/KieuKy.sb3 từ cùng dữ liệu quẻ với bản web. Chạy: python3 scratch/make_sb3.py"""
import json, hashlib, zipfile, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((root/'src/data/fortunes.json').read_text(encoding='utf-8'))
TOPICS = [('hoc-tap','Học tập'),('tinh-ban','Tình bạn'),('tinh-cam','Tình cảm'),('gia-dinh','Gia đình'),('cong-viec','Công việc'),('cuoc-song','Cuộc sống'),('phat-trien','Phát triển bản thân')]

blocks = {}; n = [0]
def new(op, inputs=None, fields=None, **kw):
    n[0] += 1; i = f'b{n[0]}'
    blocks[i] = dict(opcode=op, next=None, parent=None, inputs={}, fields=fields or {}, shadow=False, topLevel=False, **kw)
    for name, v in (inputs or {}).items():
        if isinstance(v, str) and v in blocks:            # khối giá trị / điều kiện
            blocks[v]['parent'] = i
            blocks[i]['inputs'][name] = [2, v] if name.startswith(('CONDITION','OPERAND')) else [3, v, [10, '']]
        elif isinstance(v, tuple) and v[0] == 'stack':    # nhánh con
            blocks[v[1]]['parent'] = i; blocks[i]['inputs'][name] = [2, v[1]]
        else:
            blocks[i]['inputs'][name] = [1, [10, str(v)]]
    return i
def seq(*ids):
    for a, b in zip(ids, ids[1:]):
        while blocks[a]['next']: a = blocks[a]['next']
        blocks[a]['next'] = b; blocks[b]['parent'] = a
    return ids[0]
S = lambda x: ('stack', x)
V = {k: f'v_{i}' for i, k in enumerate(['chủ đề','i','quẻ trước','quẻ chọn','tiếp tục'])}
L = {k: f'l_{i}' for i, k in enumerate(['mã chủ đề','chủ đề của quẻ','câu thơ','thông điệp','quẻ hợp lệ'])}
var = lambda k: new('data_variable', fields={'VARIABLE':[k, V[k]]})
lst = lambda k: {'LIST':[k, L[k]]}
setv = lambda k, v: new('data_setvariableto', {'VALUE':v}, {'VARIABLE':[k, V[k]]})
ask = lambda q: new('sensing_askandwait', {'QUESTION':q})
ans = lambda: new('sensing_answer')
say = lambda m, s=6: new('looks_sayforsecs', {'MESSAGE':m, 'SECS':s})
item = lambda k, i: new('data_itemoflist', {'INDEX':i}, lst(k))
length = lambda k: new('data_lengthoflist', {}, lst(k))
has = lambda k, x: new('data_listcontainsitem', {'ITEM':x}, lst(k))
eq = lambda a, b: new('operator_equals', {'OPERAND1':a, 'OPERAND2':b})
gt = lambda a, b: new('operator_gt', {'OPERAND1':a, 'OPERAND2':b})
if_ = lambda c, a: new('control_if', {'CONDITION':c, 'SUBSTACK':S(a)})
ifelse = lambda c, a, b: new('control_if_else', {'CONDITION':c, 'SUBSTACK':S(a), 'SUBSTACK2':S(b)})

hat = new('event_whenflagclicked')
# LẶP: lọc quẻ theo chủ đề
loop_filter = new('control_repeat', {'TIMES': length('câu thơ'), 'SUBSTACK': S(seq(
    if_(new('operator_contains', {'STRING1': item('chủ đề của quẻ', var('i')), 'STRING2': var('chủ đề')}),
        new('data_addtolist', {'ITEM': var('i')}, lst('quẻ hợp lệ'))),
    new('data_changevariableby', {'VALUE':1}, {'VARIABLE':['i', V['i']]})))})
# RẼ NHÁNH: tránh lặp quẻ trước khi còn quẻ khác
avoid = if_(gt(length('quẻ hợp lệ'), 1), if_(has('quẻ hợp lệ', var('quẻ trước')),
    new('data_deleteoflist', {'INDEX': new('data_itemnumoflist', {'ITEM': var('quẻ trước')}, lst('quẻ hợp lệ'))}, lst('quẻ hợp lệ'))))
choose = seq(avoid,
    setv('quẻ chọn', item('quẻ hợp lệ', new('operator_random', {'FROM':1, 'TO': length('quẻ hợp lệ')}))),
    setv('quẻ trước', var('quẻ chọn')),
    say(item('câu thơ', var('quẻ chọn')), 8), say(item('thông điệp', var('quẻ chọn')), 8))
filtering = seq(new('data_deletealloflist', {}, lst('quẻ hợp lệ')), setv('i', 1), loop_filter,
    ifelse(eq(length('quẻ hợp lệ'), 0), say('Chủ đề này chưa có quẻ.'), choose))
question = seq(ask('Câu hỏi của bạn? (tối đa 200 ký tự)'),
    ifelse(gt(new('operator_length', {'STRING': ans()}), 200), say('Câu hỏi quá dài.'), filtering))
one_round = seq(ask('Chọn chủ đề: ' + ', '.join(f'{i} {t[1]}' for i, t in enumerate(TOPICS, 1))),
    setv('chủ đề', ans()),
    ifelse(has('mã chủ đề', var('chủ đề')), question, say('Chủ đề không tồn tại. Hãy nhập số từ 1 đến 7.', 3)),
    ask('Gieo tiếp? Nhập "khong" để dừng'), setv('tiếp tục', ans()))
main = new('control_repeat_until', {'CONDITION': eq(var('tiếp tục'), 'khong'), 'SUBSTACK': S(one_round)})
seq(hat, setv('quẻ trước', 0), setv('tiếp tục', ''), main, say('Hẹn gặp lại!', 3))
blocks[hat].update(topLevel=True, x=40, y=40)

lists = {
  'mã chủ đề': [str(i) for i in range(1, 8)],
  'chủ đề của quẻ': [','.join(str([t[0] for t in TOPICS].index(c)+1) for c in q['categories']) for q in data],
  'câu thơ': [' / '.join(q['poem']) for q in data],
  'thông điệp': [f"{q['code']}: {q['literaryMeaning']}"[:320] for q in data],
  'quẻ hợp lệ': [],
}
def costume(name, svg, cx, cy):
    md5 = hashlib.md5(svg.encode()).hexdigest()
    return dict(name=name, dataFormat='svg', assetId=md5, md5ext=md5+'.svg', rotationCenterX=cx, rotationCenterY=cy), svg
bg, bgsvg = costume('giay', '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"><rect width="480" height="360" fill="#F5EBDD"/><text x="240" y="50" text-anchor="middle" font-size="32" fill="#8F3333">KIỀU KÝ</text></svg>', 240, 180)
bk, bksvg = costume('sach', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100"><path d="M5 15Q45 0 80 20Q115 0 155 15V90Q115 75 80 95Q45 75 5 90Z" fill="#fbf5e9" stroke="#38271F" stroke-width="3"/><path d="M80 20V95" stroke="#C49A55" stroke-width="3"/></svg>', 80, 50)
base = dict(comments={}, broadcasts={}, sounds=[], currentCostume=0, volume=100)
project = {'targets': [
    dict(base, isStage=True, name='Stage', variables={V[k]:[k, 0] for k in V}, lists={L[k]:[k, lists[k]] for k in L}, blocks={}, costumes=[bg], layerOrder=0),
    dict(base, isStage=False, name='Sách', variables={}, lists={}, blocks=blocks, costumes=[bk], layerOrder=1, visible=True, x=0, y=-60, size=100, direction=90, draggable=False, rotationStyle='all around'),
  ], 'monitors': [], 'extensions': [], 'meta': {'semver':'3.0.0','vm':'0.2.0','agent':'KieuKy'}}
# kiểm tra cấu trúc khối
for i, b in blocks.items():
    assert b['next'] is None or blocks[b['next']]['parent'] == i, i
    assert b['topLevel'] or b['parent'] in blocks, (i, b['opcode'])
    for v in b['inputs'].values():
        if isinstance(v[1], str): assert blocks[v[1]]['parent'] == i, i
with zipfile.ZipFile(root/'scratch/KieuKy.sb3', 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('project.json', json.dumps(project, ensure_ascii=False))
    z.writestr(bg['md5ext'], bgsvg); z.writestr(bk['md5ext'], bksvg)
print('OK', len(blocks), 'khối,', len(data), 'quẻ')
