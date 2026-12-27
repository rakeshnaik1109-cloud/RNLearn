#!/usr/bin/env python3
"""Build series parts from their sources (see README.md).

  python3 tools/series/part.py chaos 1 2 3     write articles, figures and manifest entries
  python3 tools/series/part.py chaos --finish  re-render every part so that all maps link to all parts

Run tools/build.py afterwards. Standard library only.
"""
import datetime, html, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
I = ' ' * 10


def read(*p):
    with open(os.path.join(*p), encoding='utf-8') as f:
        return f.read()


def write(text, *p):
    with open(os.path.join(*p), 'w', encoding='utf-8') as f:
        f.write(text)


def esc_js(s):
    return s.replace('\\', '\\\\').replace("'", "\\'")


def ref(who, year, title, where):
    return f'<strong>{who}</strong> ({year}). "{title}." {where}'


def G(term, definition, *forms):
    return {'term': term, 'definition': definition, 'forms': list(forms)}


def paras(text):
    return ''.join(f'{I}  <p>{" ".join(p.split())}</p>\n' for p in re.split(r'\n\s*\n', text.strip()))


def figure(fid, title, cap, n):
    return (f'{I}  <figure class="fig" data-fig="{fid}">\n{I}    <div class="fig-container"></div>\n{I}    <figcaption>\n'
            f'{I}      <strong>Figure {n}. {title}</strong> {cap}\n{I}    </figcaption>\n{I}  </figure>\n')


def callout(kind, header, body):
    return f'{I}  <div class="callout callout-{kind}">\n{I}    <div class="callout-header">{header}</div>\n{body}{I}  </div>\n'


def ul(items):
    return f'{I}    <ul>\n' + ''.join(f'{I}      <li>{x}</li>\n' for x in items) + f'{I}    </ul>\n'


def render(S, n):
    """Return (article html, figure js, manifest entry, glossary entries, warnings) for part n."""
    d = {'ref': ref, 'G': G}
    exec(read(HERE, S['dir'], f'{n}.py'), d)
    P, slug, warn = S['prefix'], S['slugs'][n - 1], []
    out, toc, figs, fno = [], [], [], [0]

    def fig(fid, title, cap):
        fno[0] += 1
        figs.append(fid)
        return figure(fid, title, cap, fno[0])

    def section(title, body):
        k = len(toc) + 1
        toc.append(title)
        out.append(f'{I}<section id="section-{k}">\n{I}  <h2>{k}. {title}</h2>\n{body}{I}</section>\n\n')

    a, b, c = d['glance']
    out.append(f'{I}<div class="callout callout-info">\n{I}  <div class="callout-header">At a glance</div>\n'
               + ''.join(f'{I}  <p><strong>{k}</strong> {v}</p>\n' for k, v in (('In this part:', a), ('You need:', b), ('Try:', c)))
               + f'{I}</div>\n\n')
    for i, (title, text, f) in enumerate(d['sections']):
        body = paras(text)
        if i == 0:
            body += fig(f'fig-{P}-map', 'The map of the series.', f'You are in Part {n}. Tap a part to see what it covers.')
        elif i == 1:
            body += fig(f'fig-{P}{n}-timeline', *f)
        elif f:
            body += fig(f'fig-{P}{n}-{f[0]}', f[1], f[2])
        section(title, body)
    section('Worked Problems', ''.join(callout('method', f'Problem {i}: {t}',
            f'{I}    <p>{q}</p>\n{I}    <details><summary>Show solution</summary>\n{I}    <p>{s}</p>\n{I}    </details>\n')
            for i, (t, q, s) in enumerate(d['problems'], 1)))
    bold = lambda L: ul(f'<strong>{x}</strong> {y}' for x, y in L)
    section('Open Questions', callout('evidence', 'Still being explored', bold(d['openq'])))
    section('Try It Yourself', callout('tip', 'Activities', bold(d['tryit'])))
    section('Myth vs Reality', callout('legend', 'Common misconceptions',
            ul(f'<strong>Myth:</strong> {x} <strong>Reality:</strong> {y}' for x, y in d['myths'])))
    section('Key Takeaways', callout('key', 'Remember', ul(d['keys'])))
    td = 'style="padding:0.6rem 0.8rem;"'
    section('People in This Part',
            f'{I}  <div class="table-container" style="overflow-x:auto; margin:2rem 0;">\n{I}    <table style="width:100%; border-collapse:collapse; font-size:0.95rem; line-height:1.5;">\n'
            f'{I}      <thead>\n{I}        <tr style="border-bottom:2px solid var(--color-border, #ddd); text-align:left;">\n'
            + ''.join(f'{I}          <th {td}>{h}</th>\n' for h in ('Person', 'When and where', 'Key work', 'Why they matter'))
            + f'{I}        </tr>\n{I}      </thead>\n{I}      <tbody>\n'
            + ''.join(f'{I}    <tr style="border-bottom:1px solid var(--color-border, #eee);">\n{I}      <td style="padding:0.6rem 0.8rem; font-weight:600;">{p[0]}</td>\n'
                      + ''.join(f'{I}      <td {td}>{x}</td>\n' for x in p[1:]) + f'{I}    </tr>\n' for p in d['people'])
            + f'{I}      </tbody>\n{I}    </table>\n{I}  </div>\n')
    figs.append(f'fig-quiz-{P}{n}')
    section('Test Yourself', f'{I}  <p>{d["quiz_intro"]}</p>\n{I}  <figure class="fig" data-fig="fig-quiz-{P}{n}">\n{I}    <div class="fig-container"></div>\n{I}  </figure>\n')
    keys = list(d['REFS'])
    section('References &amp; Further Reading', f'{I}  <p>The facts, dates and figures in this article come from these sources:</p>\n'
            f'{I}  <ol class="references-list" style="font-size:0.9rem; line-height:1.6;">\n'
            + ''.join(f'{I}    <li id="ref-{i}">{d["REFS"][k]}</li>\n' for i, k in enumerate(keys, 1)) + f'{I}  </ol>\n')
    body = ''.join(out)
    cited = set(re.findall(r'\[\[(\w+)\]\]', body))
    for k in keys:
        if k not in cited:
            warn.append(f'uncited reference {k}')

    def cite(m):
        ns = [keys.index(k) + 1 for k in re.findall(r'\[\[(\w+)\]\]', m.group(0))]
        return '<span class="cite-group">[' + ', '.join(f'<a class="cite" href="#ref-{x}">{x}</a>' for x in ns) + ']</span>'
    body = re.sub(r'\[\[\w+\]\](?:\s*\[\[\w+\]\])*', cite, body)

    plain = len(re.sub(r'<[^>]+>', ' ', body).split())
    mins = max(5, round(plain / 220))
    date = S['date']
    dl = datetime.date.fromisoformat(date)
    art = read(HERE, 'article.tmpl')
    toc_html = ''.join(f'              <li><a class="toc-link" href="#section-{i}">{i}. {t}</a></li>\n' for i, t in enumerate(toc, 1))
    for k, v in {'TITLE': d['title'], 'SLUG': slug, 'SUMMARY': d['summary'], 'STAND': d['stand'], 'DATELONG': f'{dl.day} {dl:%B %Y}',
                 'DATE': date, 'MINS': str(mins), 'TOC': toc_html, 'BODY': body}.items():
        art = art.replace(f'@@{k}@@', v)
    if S.get('subject', 'Science') != 'Science':
        sid = re.sub(r'[^a-z0-9]+', '-', S['subject'].lower()).strip('-')
        art = art.replace(f'subjects/science.html" class="post-subject-tag" data-subject="science">Science', f'subjects/{sid}.html" class="post-subject-tag" data-subject="{sid}">{S["subject"]}')

    # figures
    src = read(HERE, S['dir'], f'{n}.js')
    tl, fg = src.split('/* figures */\n')
    shared = read(HERE, S['dir'], 'shared.js') if os.path.exists(os.path.join(HERE, S['dir'], 'shared.js')) else ''
    fg = re.sub(r"^  mk\('([\w-]+)', function \(q\) \{\n(.*?)^  \}\);\n", r"  FIG['\1'] = function (figEl) { mk(figEl, function (q) {\n\2  }); };\n", fg, flags=re.S | re.M)
    fg = re.sub(r"^  quiz\(\[\n(.*?)^  \]\);\n?", lambda m: f"  FIG['fig-quiz-{P}{n}'] = function (figEl) {{ quiz(figEl, [\n{m.group(1)}  ]); }};\n", fg, flags=re.S | re.M)
    live = [s if os.path.exists(os.path.join(ROOT, 'articles', s + '.html')) or s in S['building'] else '' for s in S['slugs']]
    maps = ('  /* Series map */\n' + f'  var SER_PART = {n};\n  var SER_SLUGS = [' + ', '.join(f"'{s}'" if s else 'null' for s in live) + '];\n  var SER_PARTS = [\n'
            + ',\n'.join(f"    ['{esc_js(t)}', '{esc_js(b)}']" for t, b in S['map']) + '\n  ];\n'
            + '  var SER_SHORT = [' + ', '.join(f"'{esc_js(s)}'" for s in S['short']) + '];\n'
            + '  var SER_GROUPS = [' + ', '.join(f"[{a}, '{c}', '{esc_js(t)}']" for a, c, t in S['groups']) + '];')
    js = read(HERE, 'helpers.tmpl.js')
    for k, v in {'SERIES': S['title'], 'TITLE': d['title'], 'MAPDATA': shared.rstrip('\n') + ('\n' if shared else '') + maps, 'TLDATA': '  /* Timeline */\n' + tl.rstrip('\n'),
                 'FIGS': fg.rstrip('\n'), 'P': P, 'N': str(n)}.items():
        js = js.replace(f'@@{k}@@', v)
    for f in figs:
        if f"FIG['{f}']" not in js:
            warn.append(f'no code for figure {f}')
    for f in re.findall(r"^  FIG\['([\w-]+)'\]", js, flags=re.M):
        if f not in figs:
            warn.append(f'figure {f} is not used in the text')
    if len(d['summary']) > 200:
        warn.append('summary longer than 200 characters')
    if len(re.findall(r"^    \['", js.split(f"FIG['fig-quiz-{P}{n}']")[-1], flags=re.M)) != 10:
        warn.append('quiz does not have ten questions')
    un = lambda s: html.unescape(re.sub(r'<[^>]+>', '', s))
    post = {'slug': slug, 'title': un(d['title']), 'summary': un(d['summary']), 'subject': S.get('subject', 'Science'), 'tags': d['tags'], 'date': date, 'updated': None,
            'type': 'tutorial', 'readingMinutes': mins, 'featured': False, 'draft': False, 'interactive': True, 'math': True,
            'series': {'id': S['id'], 'part': n}}
    return art, js, post, d['glossary'], warn


def main():
    name, args = sys.argv[1], sys.argv[2:]
    S = {}
    exec(read(HERE, name, 'series.py'), S)
    S['dir'] = name
    nums = [i for i in range(1, len(S['slugs']) + 1) if os.path.exists(os.path.join(HERE, name, f'{i}.py'))] if '--finish' in args else [int(a) for a in args]
    S['building'] = {S['slugs'][i - 1] for i in nums}
    pj, gj = os.path.join(ROOT, 'content', 'posts.json'), os.path.join(ROOT, 'content', 'glossary.json')
    posts, gloss = json.loads(read(pj)), json.loads(read(gj))
    bad = 0
    for n in nums:
        art, js, post, terms, warn = render(S, n)
        write(art, ROOT, 'articles', post['slug'] + '.html')
        write(js, ROOT, 'js', 'figs', post['slug'] + '.js')
        old = [i for i, p in enumerate(posts) if p['slug'] == post['slug']]
        if old:
            posts[old[0]] = post
        else:
            posts.insert(0, post)
        for t in terms:
            same = [g for g in gloss if g['term'].lower() == t['term'].lower()]
            if same and same[0] != t:
                if same[0].get('forms') == t['forms'] or '--update-terms' in args:
                    same[0].update(t)
                else:
                    warn.append(f'glossary already has "{t["term"]}"')
            elif not same:
                gloss.append(t)
        bad += len(warn)
        print(f'Part {n} {post["slug"]}: {post["readingMinutes"]} min', '; '.join(warn) or 'ok')
    write(json.dumps(posts, ensure_ascii=False, indent=2), pj)
    write(json.dumps(gloss, ensure_ascii=False, indent=2) + '\n', gj)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
