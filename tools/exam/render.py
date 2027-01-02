#!/usr/bin/env python3
"""Build the exam section (see README.md in this folder).

  python3 tools/exam/render.py            write every page whose source exists, and the manifest entries
  python3 tools/exam/render.py --check    only verify sources: format, links, and the 'C:' checks (needs numpy, sympy, scipy)

Run tools/build.py afterwards. Rendering uses the standard library only.
"""
import collections, datetime, glob, html, json, math, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import bank
from chapters import *

PAPER_URL = {
    'G2019': 'https://gate2026.iitg.ac.in/doc/download/2019/ph_2019.pdf', 'G2020': 'https://gate2026.iitg.ac.in/doc/download/2020/ph_2020.pdf',
    'G2021': 'https://gate2026.iitg.ac.in/doc/download/2021/ph_2021.pdf', 'G2022': 'https://gate2026.iitg.ac.in/doc/download/2022/ph_2022.pdf',
    'G2023': 'https://gate2026.iitg.ac.in/doc/download/2023/ph_2023.pdf', 'G2024': 'https://gate2026.iitg.ac.in/doc/download/2024/PH24S2.pdf',
    'G2025': 'https://gate2026.iitg.ac.in/doc/download/2025/PH2025.pdf', 'G2026': 'https://gate2026.iitg.ac.in/doc/download/2026/QPs/PH.pdf'}
CSIR_URL = 'https://www.csirhrdg.res.in/Home/Index/1/Default/3545/81'
SYL_G = 'https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/PH_GATE2027_Syllabus.pdf'
SYL_C = 'https://csirhrdg.res.in/'
KEYS = bank.keys()
ORDER = PAPERS[3]
WARN = []


def read(*p):
    with open(os.path.join(*p), encoding='utf-8') as f:
        return f.read()


def write(text, *p):
    with open(os.path.join(*p), 'w', encoding='utf-8') as f:
        f.write(text)


def have(code):
    return os.path.exists(os.path.join(HERE, 'ch', code + '.txt'))


SLUGS = None


def link(target, text=None):
    """[[code]] for a chapter of this section, [[slug|text]] for another RNLearn article."""
    global SLUGS
    t = CHAPTERS.get(target) or GUIDES.get(target)
    if t:
        label = text or t['title']
        return f'<a href="{t["slug"]}.html">{label}</a>' if have(target) else label
    if SLUGS is None:
        SLUGS = {p['slug']: p['title'] for p in json.loads(read(ROOT, 'content', 'posts.json'))}
    if target not in SLUGS:
        WARN.append(f'unknown link {target}')
        return text or target
    return f'<a href="{target}.html">{text or SLUGS[target].split(":")[0]}</a>'


def md(s):
    """Inline text: escape, **bold**, [[links]]; formulas between $ stay as they are."""
    math_ = []

    def keep(m):
        math_.append(html.escape(m[0], quote=False))
        return f'\x00{len(math_) - 1}\x00'
    p = html.escape(re.sub(r'\$\$.+?\$\$|\$[^$]+\$', keep, s), quote=False)
    p = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', p)
    p = re.sub(r'\[\[([\w-]+)(?:\|([^\]]+))?\]\]', lambda m: link(m[1], m[2]), p)
    p = re.sub(r'\[([^\]\x00]+)\]\((https?://[^)\s]+|[\w-]+\.html)\)', r'<a href="\2">\1</a>', p)
    return re.sub('\x00(\\d+)\x00', lambda m: math_[int(m[1])], p)


def blocks(lines):
    """Paragraphs (one per line), '- ' lists, '$$' lines, '| a | b' tables, '@fig name | caption', '!' remarks."""
    out, para, items, table = [], [], [], []

    def flush():
        if para:
            out.append(f'<p>{md(" ".join(para))}</p>')
        if items:
            out.append('<ul>' + ''.join(f'<li>{md(x)}</li>' for x in items) + '</ul>')
        if table:
            rows = [[c.strip() for c in re.split(r'(?<!\\)\|', r.strip().strip('|'))] for r in table]
            out.append('<div class="table-container"><table class="exam-table"><thead><tr>' + ''.join(f'<th>{md(c)}</th>' for c in rows[0]) + '</tr></thead><tbody>'
                       + ''.join('<tr>' + ''.join(f'<td>{md(c)}</td>' for c in r) + '</tr>' for r in rows[1:]) + '</tbody></table></div>')
        para.clear(); items.clear(); table.clear()
    for ln in lines:
        s = ln.strip()
        if not s:
            flush()
        elif s.startswith('- '):
            if para or table:
                flush()
            items.append(s[2:])
        elif s.startswith('| '):
            if para or items:
                flush()
            table.append(s)
        elif s.startswith('@fig '):
            flush()
            import figs
            name, cap = [x.strip() for x in s[5:].split('|', 1)]
            out.append(f'<figure class="exam-fig">{figs.draw(name)}<figcaption>{md(cap)}</figcaption></figure>')
        elif s.startswith('! '):
            flush()
            out.append(f'<div class="callout callout-warn"><p>{md(s[2:])}</p></div>')
        elif s.startswith('$$') and s.endswith('$$') and len(s) > 4:
            flush()
            out.append(f'<p class="exam-display">{html.escape(s, quote=False)}</p>')
        else:
            flush()
            para.append(s)
    flush()
    return '\n'.join(out)


# ---------------------------------------------------------------- questions
def key_info(p, n):
    """(type, key for the timed test, marks, negative marks, text of the official key)."""
    k = KEYS[p][str(n)]
    if p[0] == 'C':
        m, neg = (2, 0.5) if n <= 20 else (3.5, 0.875) if n <= 45 else (5, 1.25)
        ok = '*' if '*' in k else ','.join(re.findall(r'\d', k))
        return 'MCQ', ok, m, neg, 'marks to all' if ok == '*' else ' or '.join(ok.split(','))
    typ, k, m = k
    neg = round(m / 3, 4) if typ == 'MCQ' else 0
    if 'MTA' in k:
        return typ, '*', m, neg, 'marks to all'
    if typ == 'NAT':
        r = re.findall(r'(-?[\d.]+) ?to ?(-?[\d.]+)', k)
        ok = ';'.join(f'{min(float(a), float(b)):g}:{max(float(a), float(b)):g}' for a, b in r)
        return typ, ok, m, neg, ' or '.join(f'{a} to {b}' if float(a) != float(b) else a for a, b in r)
    if typ == 'MCQ':
        ok = ','.join(re.findall(r'[A-D]', k))
        return typ, ok, m, neg, ' or '.join(ok.split(','))
    ok = ''.join(sorted(re.findall(r'[A-D]', k)))
    return typ, ok, m, neg, ', '.join(ok)


def qno(p, n):
    if p[0] == 'C':
        return f'Q. {n}'
    if n <= 10:
        return f'GA Q. {n}'
    return f'Q. {n - 10}' if p in ('G2019', 'G2020', 'G2021') else f'Q. {n}'


def qhtml(q, where='chapter'):
    """One question block. q is a bank entry, or a practice question with q['paper'] == ''."""
    p, n = q['paper'], q['n']
    if p:
        typ, ok, m, neg, text = key_info(p, n)
        qid = f'q-{p}-{n}'
        tag = f'<span class="exq-tag">{paper_name(p).replace(" Physics", "")}</span> {qno(p, n)}'
        mk = f'{m:g} marks' if m != 1 else '1 mark'
    else:
        typ, ok, m, neg, text = q['type'], q['key'], 2, 0.6667 if q['type'] == 'MCQ' else 0, ', '.join(q['key']) if q['type'] == 'MSQ' else q['a']
        qid = f'p-{q["ch"]}-{n}'
        tag, mk = f'<span class="exq-tag exq-own">Practice</span> {n}', 'exam-style'
    kind = {'MCQ': 'one correct', 'MSQ': 'one or more correct', 'NAT': 'numerical answer'}[typ]
    h = [f'<div class="exq" id="{qid}" data-t="{typ}" data-k="{ok}" data-m="{m:g}" data-neg="{neg:g}" data-c="{q["ch"]}">',
         f'<div class="exq-head">{tag} <span class="exq-info">{mk} · {kind}</span></div>', f'<div class="exq-q">{md(q["Q"])}</div>']
    if typ != 'NAT':
        style = 'decimal' if p[:1] == 'C' else 'upper-alpha'
        h.append(f'<ol class="exq-o exq-{style}">' + ''.join(f'<li>{md(o)}</li>' for o in q['O']) + '</ol>')
    own = q['a']
    h.append('<details class="exq-s"><summary>Solution</summary><ol class="exq-steps">' + ''.join(f'<li>{md(s)}</li>' for s in q['S']) + '</ol>')
    if p:
        agree = bank.agrees(own, p, KEYS[p][str(n)])
        o = 'none of the options' if own == 'none' else ', '.join(own) if typ == 'MSQ' else own
        h.append(f'<p class="exq-ans"><strong>Answer: {o}</strong> <span>Official key: {text}</span>'
                 + ('' if agree or agree is None else ' <span class="exq-diff">We disagree with the key, see the note.</span>') + '</p>')
    else:
        h.append(f'<p class="exq-ans"><strong>Answer: {text}</strong></p>')
    if q['T']:
        h.append(f'<p class="exq-t"><strong>Faster:</strong> {md(q["T"])}</p>')
    if q['N']:
        h.append(f'<p class="exq-n"><strong>Note:</strong> {md(q["N"])}</p>')
    c = CHAPTERS[q['ch']]
    if where == 'paper':
        h.append(f'<p class="exq-c">Chapter: {link(q["ch"])}</p>')
    h.append('</details></div>')
    return '\n'.join(h)


ALL = {p: bank.load(p) for p in ORDER if os.path.exists(os.path.join(HERE, 'bank', p + '.txt'))}


def pyqs(code):
    return [q for p in sorted(ALL, key=lambda p: (-int(p[-4:]), 'June' in p, p[0] == 'C')) for q in ALL[p] if q['ch'] == code]


def test_box(label, extra=''):
    return (f'<div class="exam-test" data-label="{html.escape(label)}" {extra}>'
            '<p class="exam-noscript">The timed test needs JavaScript. Without it, use the questions above with a clock.</p></div>')


# ---------------------------------------------------------------- chapters
def parse(code):
    d = {'head': {}, 'sections': [], 'F': [], 'T': [], 'E': [], 'M': [], 'P': []}
    mode, cur = 'head', None
    for raw in read(HERE, 'ch', code + '.txt').split('\n'):
        ln = raw.rstrip()
        m = re.match(r'#([FTEMP])$', ln)
        if m:
            mode, cur = m[1], None
            continue
        if ln.startswith('# '):
            mode = 'text'
            d['sections'].append([ln[2:].strip(), []])
            continue
        if mode == 'head':
            m = re.match(r'(\w+): (.*)$', ln)
            if m:
                d['head'][m[1]] = m[2].strip()
        elif mode == 'text':
            d['sections'][-1][1].append(ln)
        elif not ln.strip():
            continue
        elif mode == 'F':
            d['F'].append([x.strip() for x in ln.split(' ;; ')])
        elif mode == 'T':
            d['T'].append([x.strip() for x in ln.split(' ;; ')])
        elif mode == 'M':
            d['M'].append(ln.lstrip('- ').strip())
        elif mode in 'EP':
            m = re.match(r'=(.+)$', ln)
            if m:
                cur = {'title': m[1].strip(), 'a': m[1].strip(), 'Q': '', 'O': [], 'S': [], 'T': '', 'N': '', 'C': [], 'paper': '', 'ch': code}
                d[mode].append(cur)
                continue
            k, v = ln[0], ln[2:].strip()
            if ln[1:2] != ':' or cur is None or k not in 'QOSTNC':
                WARN.append(f'{code}: cannot read "{ln[:60]}"')
            elif k == 'O':
                cur['O'] = [x.strip() for x in v.split(';;')]
            elif k == 'S':
                cur['S'] += [x.strip() for x in v.split(' // ')]
            elif k == 'C':
                cur['C'].append(v)
            else:
                cur[k] = (cur[k] + ' ' + v).strip()
    for i, q in enumerate(d['P'], 1):
        q['n'] = i
        if q['O']:
            q['type'] = 'MSQ' if len(q['a']) > 1 else 'MCQ'
            q['key'] = q['a']
            if len(q['O']) != 4 or not re.fullmatch('[A-D]+', q['a']):
                WARN.append(f'{code}: practice {i} options/answer')
        else:
            q['type'] = 'NAT'
            m = re.match(r'(-?[\d.]+)(?: (-?[\d.]+) (-?[\d.]+))?$', q['a'])
            v = float(m[1])
            lo, hi = (float(m[2]), float(m[3])) if m[2] else (v, v) if v == int(v) and abs(v) < 20 else (min(v * .98, v * 1.02), max(v * .98, v * 1.02))
            q['key'], q['a'] = f'{lo:g}:{hi:g}', m[1]
    return d


def page(slug, title, summary, stand, toc, body, mins):
    art = read(ROOT, 'tools', 'series', 'article.tmpl')
    dl = datetime.date.fromisoformat(DATE)
    sid = re.sub(r'[^a-z0-9]+', '-', SUBJECT.lower()).strip('-')
    t = ''.join(f'              <li><a class="toc-link" href="#{i}">{x}</a></li>\n' for i, x in toc)
    for k, v in {'TITLE': title, 'SLUG': slug, 'SUMMARY': html.escape(summary), 'STAND': stand, 'DATELONG': f'{dl.day} {dl:%B %Y}', 'DATE': DATE,
                 'MINS': str(mins), 'TOC': t, 'BODY': body}.items():
        art = art.replace(f'@@{k}@@', v)
    art = art.replace('subjects/science.html" class="post-subject-tag" data-subject="science">Science', f'subjects/{sid}.html" class="post-subject-tag" data-subject="{sid}">{html.escape(SUBJECT)}')
    art = art.replace('  <link rel="stylesheet" href="../css/print.css" media="print">', '  <link rel="stylesheet" href="../css/exam.css">\n  <link rel="stylesheet" href="../css/print.css" media="print">')
    art = re.sub(r'  <script defer src="\.\./js/fig-core\.js"></script>\n  <script defer src="\.\./js/figs/[^"]+"></script>', '  <script defer src="../js/exam.js"></script>', art)
    return art


def post(slug, title, summary, tags, mins, sid, part):
    if len(summary) > 200:
        WARN.append(f'{slug}: summary {len(summary)} characters')
    return {'slug': slug, 'title': title, 'summary': summary, 'subject': SUBJECT, 'tags': tags, 'date': DATE, 'updated': None, 'type': 'tutorial',
            'readingMinutes': mins, 'featured': False, 'draft': False, 'interactive': True, 'math': True, 'series': {'id': sid, 'part': part}}


def words(h):
    return len(re.sub(r'<[^>]+>', ' ', h).split())


def sec(i, title, body):
    return f'<section id="{i}">\n<h2>{title}</h2>\n{body}\n</section>\n'


def ftable(rows):
    return ('<div class="table-container"><table class="exam-table exam-formulas"><thead><tr><th>Quantity</th><th>Formula</th><th>Valid when</th></tr></thead><tbody>'
            + ''.join('<tr>' + ''.join(f'<td>{md(c)}</td>' for c in (r + ['', ''])[:3]) + '</tr>' for r in rows) + '</tbody></table></div>')


def tricks(rows):
    return ''.join(f'<div class="exam-trick"><p><strong>{md(r[0])}</strong> {md(r[1])}</p>' + (f'<p class="exam-fails"><strong>Fails when:</strong> {md(r[2])}</p>' if len(r) > 2 else '') + '</div>' for r in rows)


def chapter(code):
    c, d = CHAPTERS[code], parse(code)
    S = SUBJECTS[c['subject']]
    Q = pyqs(code)
    ng, nc = sum(q['paper'][0] == 'G' for q in Q), sum(q['paper'][0] == 'C' for q in Q)
    marks = lambda e: sum(key_info(q['paper'], q['n'])[2] for q in Q if q['paper'][0] == e)
    ng_papers, nc_papers = sum(p[0] == 'G' for p in ALL), sum(p[0] == 'C' for p in ALL)
    ex = {'NG': 'CSIR NET and GATE', 'N': 'mainly CSIR NET', 'G': 'mainly GATE'}[c['exams']]
    lev = '' if c['subject'] == 'ap' else {'core': ' · core syllabus (NET Parts B and C)', 'advanced': ' · advanced syllabus (NET Part C)'}[c['level']]
    b = [f'<div class="callout callout-info"><div class="callout-header">At a glance</div><p><strong>Exams:</strong> {ex}{lev}</p>'
         f'<p><strong>Asked:</strong> {ng} question{"s" * (ng != 1)} in {ng_papers} GATE papers ({marks("G"):g} marks) and {nc} in {nc_papers} CSIR NET papers ({marks("C"):g} marks). {link("g2", "All chapters compared")}</p>'
         + (f'<p><strong>First read:</strong> {md(d["head"]["need"])}</p>' if d['head'].get('need') else '')
         + (f'<p><strong>Explained at length on RNLearn:</strong> {", ".join(link(x.strip()) for x in d["head"]["read"].split(","))}</p>' if d['head'].get('read') else '') + '</div>\n']
    toc = []

    def add(i, title, body):
        toc.append((i, title))
        b.append(sec(i, title, body))
    for k, (t, lines) in enumerate(d['sections'], 1):
        add(f'section-{k}', f'{k}. {md(t)}', blocks(lines))
    add('formulas', 'Formula sheet', '<p><button type="button" class="exam-btn" data-print>Print this sheet</button></p>' + ftable(d['F']))
    add('shortcuts', 'Shortcuts, and when they fail', tricks(d['T']))
    exh = []
    for i, e in enumerate(d['E'], 1):
        exh.append(f'<div class="exam-ex"><h3>Problem {i}: {md(e["title"])}</h3><p>{md(e["Q"])}</p><div class="exam-two"><div><h4>Full solution</h4><ol>'
                   + ''.join(f'<li>{md(s)}</li>' for s in e['S']) + f'</ol></div><div class="exam-fast"><h4>In the exam</h4><p>{md(e["T"])}</p></div></div></div>')
    add('solved', 'Solved problems: the full way and the fast way', '\n'.join(exh))
    if d['M']:
        add('mistakes', 'Common mistakes', '<ul>' + ''.join(f'<li>{md(x)}</li>' for x in d['M']) + '</ul>')
    if d['P']:
        add('practice', 'Practice questions', '<p>Exam-style questions written for this chapter. They were not asked in an exam. Tap an option to check it.</p>' + '\n'.join(qhtml(q) for q in d['P']))
    if Q:
        add('pyq', f'Previous questions, solved ({len(Q)})', '<p>Every question of this chapter in the papers covered here, newest first, restated in short form. Tap an option to check it, or open the solution.</p>' + '\n'.join(qhtml(q) for q in Q))
    add('test', 'Timed test', '<p>The test draws from the questions on this page and uses the marks and negative marks of the real papers.</p>' + test_box(c['title']))
    used = sorted({q['paper'] for q in Q}, key=ORDER.index)
    src = ''.join(f'<li><a href="{PAPER_URL[p]}">{paper_name(p)}, official question paper</a> and answer key.</li>' for p in used if p[0] == 'G')
    cs = [p for p in used if p[0] == 'C']
    if cs:
        src += f'<li><a href="{CSIR_URL}">CSIR HRDG, previous question papers and answer keys</a> ({", ".join(paper_name(p)[9:] for p in cs)}, Physical Sciences, booklet A).</li>'
    src += f'<li><a href="{SYL_G}">GATE 2027 syllabus, Physics</a>.</li><li><a href="{SYL_C}">CSIR HRDG</a>, syllabus of the Physical Sciences paper.</li>'
    add('sources', 'Sources', f'<p>Questions are restated in our own words; the solutions are our own. Official papers and keys:</p><ul>{src}</ul>')
    body = ''.join(b)
    mins = max(8, round(words(body) / 200))
    sh = d['head']
    art = page(c['slug'], html.escape(c['title'], quote=False), sh['sum'], md(sh['intro']), toc, body, mins)
    return art, post(c['slug'], c['title'], sh['sum'], ['exam', 'csir-net', 'gate', slugtag(S[2])], mins, S[0], c['part']), d


def slugtag(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def sheet(s):
    """Last part of every subject: all formula sheets and shortcuts together."""
    S = SUBJECTS[s]
    slug = f'exam-formulas-{slugtag(S[2])}'
    title = f'Formula Sheet: {S[2]}'
    b, toc = ['<p><button type="button" class="exam-btn" data-print="all">Print all sheets</button></p>'], []
    nf = nt = 0
    for c in S[4]:
        d = parse(c[0])
        nf += len(d['F']); nt += len(d['T'])
        toc.append((c[0], c[1]))
        b.append(sec(c[0], link(c[0]), ftable(d['F']) + '<h3>Shortcuts</h3>' + tricks(d['T'])))
    body = ''.join(b)
    summ = f'All {nf} formulas and {nt} shortcuts of {S[2]} for CSIR NET and GATE on one printable page, each with the condition under which it holds.'
    mins = max(5, round(words(body) / 200))
    return slug, page(slug, title, summ, f'The formulas of all {len(S[4])} chapters on one page, for the last weeks before the exam. Each line says when the formula holds, and each shortcut says when it fails.', toc, body, mins), \
        post(slug, title, summ, ['exam', 'csir-net', 'gate', 'formula-sheet'], mins, S[0], len(S[4]) + 1)


def paper(p):
    slug, name = paper_slug(p), paper_name(p)
    title = f'{name}: Solved Paper and Timed Test'
    Q = ALL[p]
    b, toc = [], []
    gate = p[0] == 'G'
    dis = [q for q in Q if bank.agrees(q['a'], p, KEYS[p][str(q['n'])]) is False]
    rule = ('3 hours, 65 questions, 100 marks: 10 General Aptitude questions (15 marks) and 55 physics questions (85 marks). One-option questions lose a third of their marks when wrong; questions with several correct options and numerical questions have no negative marks.'
            if gate else '3 hours, 75 questions, 200 marks. Part A: 20 questions, answer 15 (2 marks each). Part B: 25 questions, answer 20 (3.5 marks). Part C: 30 questions, answer 20 (5 marks). A wrong answer costs a quarter of the marks. Only the first answers up to the limit of each part are counted.')
    url = PAPER_URL.get(p, CSIR_URL)
    b.append(f'<div class="callout callout-info"><div class="callout-header">About this paper</div><p>{rule}</p><p><a href="{url}">Official paper and key</a>. The questions are restated briefly in our own words, figures are described in words, and the solutions are our own. '
             + (f'Our answer differs from the official key in {len(dis)} question{"s" * (len(dis) > 1)}: ' + ', '.join(f'<a href="#q-{p}-{q["n"]}">{qno(p, q["n"])}</a>' for q in dis) + '. The test uses the official key.' if dis else 'Our answers agree with the official key wherever it names an answer.') + '</p></div>\n')
    parts = [('A', 1, 10, 'General Aptitude'), ('B', 11, 65, 'Physics')] if gate else [('A', 1, 20, 'Part A: General Aptitude'), ('B', 21, 45, 'Part B'), ('C', 46, 75, 'Part C')]
    lim = 'data-parts="1-65-65"' if gate else 'data-parts="1-20-15,21-45-20,46-75-20"'
    toc.append(('test', 'Timed test'))
    b.append(sec('test', 'Timed test', '<p>Play the whole paper with the clock, or a shorter part of it. Solutions stay hidden until you hand in.</p>' + test_box(name, f'data-full="1" {lim}')))
    cnt = collections.Counter(CHAPTERS[q['ch']]['subject'] for q in Q)
    mk = collections.Counter()
    for q in Q:
        mk[CHAPTERS[q['ch']]['subject']] += key_info(p, q['n'])[2]
    toc.append(('topics', 'What was asked'))
    b.append(sec('topics', 'What was asked', '<div class="table-container"><table class="exam-table"><thead><tr><th>Subject</th><th>Questions</th><th>Marks</th></tr></thead><tbody>'
             + ''.join(f'<tr><td>{SUBJECTS[s][2]}</td><td>{n}</td><td>{mk[s]:g}</td></tr>' for s, n in cnt.most_common()) + '</tbody></table></div>'))
    for pid, lo, hi, t in parts:
        toc.append((f'part-{pid.lower()}', t))
        b.append(sec(f'part-{pid.lower()}', t, '\n'.join(qhtml(q, 'paper') for q in Q if lo <= q['n'] <= hi)))
    body = ''.join(b)
    summ = f'{name}: all {len(Q)} questions restated and solved step by step, with shortcuts, a check against the official key, and a timed test with the real negative marking.'
    mins = max(20, round(words(body) / 200))
    return slug, page(slug, title, summ, f'All {len(Q)} questions of the paper, solved step by step. Take it as a mock test first, then read the solutions.', toc, body, mins), \
        post(slug, title, summ, ['exam', 'gate' if gate else 'csir-net', 'previous-papers', 'mock-test'], mins, PAPERS[0], ORDER.index(p) + 1)


# ---------------------------------------------------------------- guide pages
def weight_tables():
    """Tables for the guide page g2, counted from the bank."""
    G, C = [p for p in ALL if p[0] == 'G'], [p for p in ALL if p[0] == 'C']
    n, m = collections.Counter(), collections.Counter()
    for p in ALL:
        for q in ALL[p]:
            n[q['ch'], p[0]] += 1
            m[q['ch'], p[0]] += key_info(p, q['n'])[2]
    sub = lambda s, D, e: sum(D[c[0], e] for c in SUBJECTS[s][4])
    tot = {e: sum(v for (c, x), v in m.items() if x == e) for e in 'GC'}
    bar = lambda v, mx: f'<span class="exam-bar"><span style="width:{100 * v / mx:.0f}%"></span></span>'
    ss = sorted(SUBJECTS, key=lambda s: -(sub(s, m, 'G') / tot['G'] + sub(s, m, 'C') / tot['C']))
    mx = max(max(100 * sub(s, m, e) / tot[e] for s in SUBJECTS) for e in 'GC')
    t1 = ('<div class="table-container"><table class="exam-table"><thead><tr><th>Subject</th><th>GATE: share of marks</th><th>NET: share of marks</th></tr></thead><tbody>'
          + ''.join(f'<tr><td><a href="#w-{s}">{SUBJECTS[s][2]}</a></td>' + ''.join(f'<td>{100 * sub(s, m, e) / tot[e]:.1f} % {bar(100 * sub(s, m, e) / tot[e], mx)}</td>' for e in 'GC') + '</tr>' for s in ss) + '</tbody></table></div>')
    t2 = ''
    for s in ss:
        cs = sorted(SUBJECTS[s][4], key=lambda c: -(m[c[0], 'G'] / tot['G'] + m[c[0], 'C'] / tot['C']))
        t2 += (f'<h3 id="w-{s}">{SUBJECTS[s][2]}</h3><div class="table-container"><table class="exam-table"><thead><tr><th>Chapter</th><th>GATE questions</th><th>GATE marks per paper</th><th>NET questions</th><th>NET marks per paper</th></tr></thead><tbody>'
               + ''.join(f'<tr><td>{link(c[0])}</td><td>{n[c[0], "G"]}</td><td>{m[c[0], "G"] / len(G):.1f}</td><td>{n[c[0], "C"]}</td><td>{m[c[0], "C"] / len(C):.1f}</td></tr>' for c in cs) + '</tbody></table></div>')
    top = lambda e: '<ol>' + ''.join(f'<li>{link(c)} <span class="exam-note">{m[c, e] / len(G if e == "G" else C):.1f} marks per paper</span></li>' for c in sorted((c for c in CHAPTERS if CHAPTERS[c]['subject'] != 'ap'), key=lambda c: -m[c, e])[:15]) + '</ol>'
    return {'SUBJECTS': t1, 'CHAPTERS': t2, 'TOPG': top('G'), 'TOPC': top('C')}


def progress_table():
    h = ''
    for s, v in SUBJECTS.items():
        h += f'<h3>{v[2]}</h3><ul class="exam-progress">' + ''.join(f'<li data-exam="{CHAPTERS[c[0]]["slug"]}">{link(c[0])}</li>' for c in v[4]) + '</ul>'
    h += '<h3>Full papers</h3><ul class="exam-progress">' + ''.join(f'<li data-exam="{paper_slug(p)}"><a href="{paper_slug(p)}.html">{paper_name(p)}</a></li>' for p in ORDER) + '</ul>'
    return h


def guide(code):
    c, d = GUIDES[code], parse(code)
    b, toc = [], []
    extra = weight_tables() if code == 'g2' else {}
    for k, (t, lines) in enumerate(d['sections'], 1):
        toc.append((f'section-{k}', f'{k}. {md(t)}'))
        h = blocks(lines)
        for x in re.findall(r'<p>%(\w+)%</p>', h):
            h = h.replace(f'<p>%{x}%</p>', progress_table() if x == 'PROGRESS' else extra[x])
        b.append(sec(f'section-{k}', f'{k}. {md(t)}', h))
    if d['F']:
        toc.append(('formulas', 'Table')); b.append(sec('formulas', 'Table', '<p><button type="button" class="exam-btn" data-print>Print this table</button></p>' + ftable(d['F'])))
    body = ''.join(b)
    mins = max(5, round(words(body) / 200))
    return c['slug'], page(c['slug'], html.escape(c['title'], quote=False), d['head']['sum'], md(d['head']['intro']), toc, body, mins), \
        post(c['slug'], c['title'], d['head']['sum'], ['exam', 'csir-net', 'gate', 'study-skills'], mins, GUIDE[0], c['part'])


# ---------------------------------------------------------------- checks
def verify(codes):
    import numpy as np, sympy as sp, scipy.integrate, scipy.special, scipy.constants as K
    near = lambda a, b, rel=.02: abs(complex(a) - complex(b)) <= rel * max(abs(complex(b)), 1e-300)
    quad = lambda f, a, b: scipy.integrate.quad(f, a, b, limit=400)[0]
    env = {'np': np, 'sp': sp, 'K': K, 'near': near, 'quad': quad, 'special': scipy.special, 'math': math, **{k: getattr(math, k) for k in ('pi', 'sqrt', 'exp', 'log', 'sin', 'cos', 'tan', 'sinh', 'cosh', 'tanh', 'atan', 'asin', 'acos', 'factorial', 'comb', 'gcd', 'log10', 'log2')}}
    n = bad = 0
    for c in codes:
        d = parse(c)
        for kind in 'EP':
            for i, q in enumerate(d[kind], 1):
                for e in q['C']:
                    n += 1
                    try:
                        ok = bool(eval(e, env))
                    except Exception as x:
                        ok = x
                    if ok is not True:
                        bad += 1
                        print(f'{c} {kind}{i}: {e}  ->  {ok}')
                if kind == 'P' and not q['C'] and q['type'] == 'NAT':
                    print(f'{c} P{i}: numerical answer without check')
        if c[0] != 'g':
            for need, k in (('F', 6), ('T', 3), ('E', 2), ('M', 2), ('P', 4)):
                if len(d[need]) < k:
                    WARN.append(f'{c}: only {len(d[need])} in #{need}')
            for r in d['F'] + d['T']:
                if len(r) != 3:
                    WARN.append(f'{c}: {len(r)} fields: {r[0][:50]}')
        for f in re.findall(r'\n[^\n]*', read(HERE, 'ch', c + '.txt')):
            if f.replace('$$', '').count('$') % 2:
                WARN.append(f'{c}: odd $: {f.strip()[:70]}')
    print(f'{len(codes)} sources, {n} checks, {bad} failed')
    return bad


def main():
    codes = [c for c in list(GUIDES) + list(CHAPTERS) if have(c)]
    if '--check' in sys.argv:
        pick = [a for a in sys.argv[1:] if not a.startswith('-')]
        bad = verify([c for c in codes if not pick or c in pick or re.sub(r'\d', '', c) in pick])
        for c in codes:
            if not pick or c in pick or re.sub(r'\d', '', c) in pick:
                (chapter if c in CHAPTERS else guide)(c)
        for w in dict.fromkeys(WARN):
            print('warning:', w)
        sys.exit(bool(bad or WARN))
    posts = json.loads(read(ROOT, 'content', 'posts.json'))
    new = []

    def put(slug, art, p):
        write(art, ROOT, 'articles', slug + '.html')
        new.append(p)
    for c in codes:
        if c in GUIDES:
            put(*guide(c))
        else:
            art, p, _ = chapter(c)
            put(p['slug'], art, p)
    for s in SUBJECTS:
        if all(have(c[0]) for c in SUBJECTS[s][4]):
            put(*sheet(s))
    for p in ALL:
        put(*paper(p))
    mine = {p['slug'] for p in new}
    posts = new + [p for p in posts if p['slug'] not in mine and p['subject'] != SUBJECT]
    write(json.dumps(posts, ensure_ascii=False, indent=2), ROOT, 'content', 'posts.json')
    for w in dict.fromkeys(WARN):
        print('warning:', w)
    print(f'{len(new)} pages')


if __name__ == '__main__':
    main()
