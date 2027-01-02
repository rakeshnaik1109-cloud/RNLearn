# Exam section: NET & GATE Physics

Sources and generator of the exam-preparation pages.

| File | Content |
| --- | --- |
| `chapters.py` | subjects, chapters, guide pages and papers: codes, titles, slugs |
| `ch/CODE.txt` | source of one chapter or guide page |
| `bank/PAPER.txt` | questions of one paper: restated question, options, solution steps, shortcut |
| `keys.json` | official answers and marks |
| `bank.py` | reads the bank, compares answers with the keys |
| `figs.py` | drawings used by `@fig name` |
| `render.py` | writes `articles/exam-*.html` and the entries in `content/posts.json` |

Scripts and styles of the pages: `js/exam.js`, `css/exam.css`.

## Work on it

    python3 tools/exam/render.py --check            # format, links, numerical checks
    python3 tools/exam/render.py --check qm cm3     # only some subjects or chapters
    python3 tools/exam/render.py                    # write the pages
    python3 tools/build.py && python3 tools/build.py --check && python3 tools/check.py

The checks need numpy, scipy and sympy; the rendering needs only Python.

## Chapter format

Header lines `sum:` (up to 200 characters), `intro:`, `need:` and `read:`; sections start with `# Title`,
one paragraph per line, `- ` lists, `| ` tables, `! ` warnings, `$$…$$` formulas alone on a line. Then the blocks

- `#F` formula sheet: `quantity ;; formula ;; valid when`
- `#T` shortcuts: `title ;; text ;; fails when …`
- `#E` solved problems: `=Title`, `Q:`, `S: step // step`, `T:` fast way, `C:` Python check
- `#M` typical mistakes, one `- ` line each
- `#P` practice: `=ANSWER` (letters, or a number with an optional range), `Q:`, `O: a ;; b ;; c ;; d`, `S:`, `T:`, `C:`

Links: `[[code]]` to a chapter, `[[slug|text]]` to any article.

## Bank format

`=NUMBER CHAPTER ANSWER`, then `Q:`, `O:`, `S:`, `T:` and `N:` (note, for example on a disagreement with the key).
Questions are restated in our own words, never copied. `python3 tools/exam/bank.py` lists answers that differ from the official key.
