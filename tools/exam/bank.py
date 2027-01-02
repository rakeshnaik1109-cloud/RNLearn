#!/usr/bin/env python3
"""Question bank for the exam section: parse tools/exam/bank/*.txt and compare every answer with the official key.

  python3 tools/exam/bank.py [PAPER …]      check papers (all without arguments)

Format of a paper file, one block per question:
  =NUMBER CHAPTER ANSWER     number 1–65 (GATE: 1–10 aptitude) or 1–75 (CSIR), chapter code, own answer
  Q: question, restated      O: option ;; option ;; …      S: step // step // …
  T: shortcut (optional)     N: note, required when the own answer differs from the key
"""
import glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name):
    with open(os.path.join(HERE, 'bank', name + '.txt'), encoding='utf-8') as f:
        text = f.read()
    out, cur, key = [], None, None
    for line in text.split('\n'):
        m = re.match(r'=(\d+) (\w+) (.+)$', line)
        if m:
            cur = {'paper': name, 'n': int(m[1]), 'ch': m[2], 'a': m[3].strip(), 'Q': '', 'O': [], 'S': [], 'T': '', 'N': ''}
            out.append(cur)
            key = None
            continue
        m = re.match(r'([QOSTN]): ?(.*)$', line)
        if m:
            key, line = m[1], m[2]
        if cur is None or key is None or not line.strip():
            continue
        if key == 'O':
            cur['O'] += [x.strip() for x in line.split(';;') if x.strip()]
        elif key == 'S':
            cur['S'] += [x.strip() for x in line.split(' // ') if x.strip()]
        else:
            cur[key] = (cur[key] + ' ' + line).strip()
    return out


def keys():
    with open(os.path.join(HERE, 'keys.json'), encoding='utf-8') as f:
        return json.load(f)


def agrees(own, paper, k):
    """True/False, or None when the key gives the marks to everybody."""
    if paper[0] == 'C':
        if '*' in k:
            return None
        return own in re.findall(r'\d', k)
    typ, k, _ = k
    if 'MTA' in k:
        return None
    if typ == 'NAT':
        try:
            v = float(own)
        except ValueError:
            return False
        for a, b in re.findall(r'(-?[\d.]+) ?to ?(-?[\d.]+)', k):
            if min(float(a), float(b)) - 1e-9 <= v <= max(float(a), float(b)) + 1e-9:
                return True
        return False
    norm = lambda s: ''.join(sorted(re.findall(r'[A-D]', s)))
    if typ == 'MCQ' and re.search(r'or|;', k, re.I):
        return own in re.findall(r'[A-D]', k)
    return norm(own) == norm(k)


def main():
    K = keys()
    names = sys.argv[1:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(os.path.join(HERE, 'bank', '*.txt')))
    bad = 0
    for p in names:
        L = load(p)
        total = 75 if p[0] == 'C' else 65
        seen = [q['n'] for q in L]
        miss = [i for i in range(1, total + 1) if i not in seen]
        dis = []
        for q in L:
            k = K[p][str(q['n'])]
            q['ok'] = agrees(q['a'], p, k)
            if q['ok'] is False:
                dis.append(f"{q['n']}: own {q['a']} key {k if p[0] == 'C' else k[1]}" + ('' if q['N'] else ' NO NOTE'))
            if not q['S'] or not q['Q']:
                print(p, q['n'], 'incomplete'); bad += 1
            typ = 'MCQ' if p[0] == 'C' else k[0]
            if typ != 'NAT' and len(q['O']) != 4:
                print(p, q['n'], 'has', len(q['O']), 'options'); bad += 1
            for f in [q['Q'], q['T'], q['N']] + q['O'] + q['S']:
                if f.count('$') % 2:
                    print(p, q['n'], 'odd $:', f[:70]); bad += 1
        print(f'{p}: {len(L)} questions, missing {miss or "none"}, disagree {dis or "none"}, duplicates {len(seen) - len(set(seen))}')
    sys.exit(bad > 0)


if __name__ == '__main__':
    main()
