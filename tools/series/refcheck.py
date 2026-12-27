#!/usr/bin/env python3
"""Look up arXiv numbers: python3 tools/series/refcheck.py 1306.5777 math/0011268 …"""
import html, re, sys, urllib.request
for a in sys.argv[1:]:
    try:
        x = urllib.request.urlopen(urllib.request.Request(f'https://arxiv.org/abs/{a}', headers={'User-Agent': 'refcheck'}), timeout=30).read().decode()
    except Exception as e:
        print(a, '| not read:', e, '\n')
        continue
    m = lambda k: [html.unescape(v) for v in re.findall(rf'<meta name="{k}" content="(.*?)"', x, re.S)]
    j = re.findall(r'class="tablecell jref">(.*?)</td>', x)
    print(a, '|', *m('citation_title'), '|', '; '.join(m('citation_author')[:6]), '|', *m('citation_date'), '|', *j, '|', ' '.join(' '.join(m('citation_abstract')).split())[:500], '\n')
