#!/usr/bin/env python3
"""Copy finished texts from the text workbook into content/site-text.js.

usage (from the website/ folder):
    python3 tools/apply_texts.py path/to/WORKBOOK.md [--dry-run]

The workbook marks each answer box like this:
    <!-- text:answer.summary1 -->
    ```text
    Your text here.
    ```
Every non-empty box replaces the "text" of that id and removes its
"outline" (the points shown while the passage was being written). Empty
boxes are left alone: the site keeps the current text or outline. The script warns when a {variable} of the
passage is missing or unknown, and changes nothing else in the file.
"""
import json, re, sys

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    wb = open(sys.argv[1], encoding='utf-8').read()
    dry = '--dry-run' in sys.argv
    path = 'content/site-text.js'
    src = open(path, encoding='utf-8').read()
    a = src.index('window.FG_TEXT = ') + len('window.FG_TEXT = ')
    b = src.index(';\n', a)
    data = json.loads(src[a:b])
    boxes = re.findall(r'<!-- text:([\w.]+) -->\s*```text\n(.*?)```', wb, re.S)
    changed, warn = [], []
    for tid, body in boxes:
        text = ' '.join(body.split())          # one paragraph, single spaces
        if not text:
            continue
        if tid not in data:
            warn.append(f'{tid}: no such id in {path}'); continue
        e = data[tid]
        used = set(re.findall(r'\{(\w+)\}', text)); known = set(e.get('vars') or {})
        for v in sorted(used - known): warn.append(f'{tid}: unknown variable {{{v}}} (it would show as typed)')
        for v in sorted(known - used): warn.append(f'{tid}: variable {{{v}}} not used (fine if intended)')
        if e.get('text') != text or 'outline' in e:
            e['text'] = text; e.pop('outline', None); changed.append(tid)
    for w in warn: print('note:', w)
    print(f'{len(changed)} passage(s) changed:', ', '.join(changed) or '-')
    if changed and not dry:
        out = src[:a] + json.dumps(data, ensure_ascii=False, indent=2) + src[b:]
        open(path, 'w', encoding='utf-8').write(out)
        print('written:', path)

if __name__ == '__main__':
    main()
