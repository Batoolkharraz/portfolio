import re, glob, json, sys
en = json.load(open('src/i18n/en.json', encoding='utf8')); en.update(json.load(open('src/i18n/extra.json', encoding='utf8')))
miss = {}
# the dashboard writes both languages inline with T('arabic', 'english'), so it is skipped
for f in [x for x in glob.glob('src/**/*.jsx', recursive=True) + glob.glob('src/*.jsx') if '/admin/' not in x]:
    s = open(f, encoding='utf8').read()
    for m in re.finditer(r"'([^'\n<>={}]*[\u0600-\u06FF][^'\n<>={}]*)'", s):
        k = m.group(1)
        if k not in en: miss.setdefault(k, set()).add(f.replace('src/', ''))
for k, v in sorted(miss.items()): print(repr(k), sorted(v))
print(len(miss), 'missing', file=sys.stderr)
