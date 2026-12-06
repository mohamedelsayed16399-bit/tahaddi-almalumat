# -*- coding: utf-8 -*-
# الجولة 42: ألغاز "الدولة المختلفة" — كلها محسوبة من جدول الدول مباشرة
import random
from gen_countries import COUNTRIES
r = random.Random(20261128 + 42)
PUZZ6 = []
def p(q, a, wrongs, lvl):
    ws = []
    for w in wrongs:
        if w != a and w not in ws:
            ws.append(w)
    if len(ws) >= 3:
        PUZZ6.append(("ألغاز وذكاء", q, a, ws[0], ws[1], ws[2], lvl))

by_cont = {}
by_cur = {}
for name, cap, cur, cont in COUNTRIES:
    by_cont.setdefault(cont, []).append(name)
    by_cur.setdefault(cur, []).append(name)

CONTS = list(by_cont.keys())
seen = set()

# 1) أي دولة ليست في القارة الفلانية؟ (3 من القارة + 1 من غيرها = الإجابة)
for cont, names in by_cont.items():
    others = [n for c2, ns in by_cont.items() if c2 != cont for n in ns]
    if len(names) < 8:
        continue
    for _ in range(14):
        odd = r.choice(others)
        trio = r.sample(names, 3)
        opts = trio + [odd]
        r.shuffle(opts)
        q = "أي هذه الدول لا تقع في %s؟ (%s)" % (cont, "، ".join(opts))
        if q in seen:
            continue
        seen.add(q)
        p(q, odd, trio, 2)

# 2) أي دولة عملتها مختلفة عن الباقي؟ (3 بنفس العملة + 1 بعملة مختلفة)
for cur, names in by_cur.items():
    if len(names) < 4:
        continue
    others = [n for c2, ns in by_cur.items() if c2 != cur for n in ns]
    for _ in range(6):
        trio = r.sample(names, 3)
        odd = r.choice(others)
        opts = trio + [odd]
        r.shuffle(opts)
        q = "أي هذه الدول عملتها مختلفة عن الباقي؟ (%s)" % "، ".join(opts)
        if q in seen:
            continue
        seen.add(q)
        p(q, odd, trio, 3)

# 3) أي دولة عاصمتها مختلفة الحرف الأول؟ لا — عوضًا: أي عاصمة تتبع الدولة؟ (مطابقة عاصمة)
# تخطيناها لأنها موجودة في بنك الجغرافيا أصلاً
