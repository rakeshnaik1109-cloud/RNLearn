# Writing a series

Scripts for writing and testing a multi-part series. Each series has its own folder here (see `chaos/`).

| File | Purpose |
| --- | --- |
| `part.py` | Builds the page, the figure script, the index entry and the glossary terms of a part |
| `article.tmpl`, `helpers.tmpl.js` | The page frame and the shared drawing helpers |
| `smoke.js` | Opens pages in a browser at two widths, moves every slider, presses every button and reports faults |
| `sheet.py` | Joins screenshots into one picture per part (needs Pillow) |
| `try.sh` | Runs the three steps above for some parts |
| `refcheck.py` | Looks up arXiv numbers |

## A series folder

- `series.py`: id, prefix, title, date, page names and the series map
- `shared.js`: drawing helpers that every part of the series needs (optional)
- `N.py`: text, problems, references and glossary terms of Part N
- `N.js`: timeline, figures and quiz of Part N

## Usual order of work

```
tools/series/try.sh chaos /tmp/shots 1 2      # build, test and photograph Parts 1 and 2
python3 tools/series/part.py chaos --finish   # rebuild all parts, so that the maps link to every part
python3 tools/build.py                        # banners, index, tags, search
python3 tools/build.py --check
python3 tools/check.py
```

A new series must also be entered in `SERIES` in `tools/build.py` and in `readme.md`.
