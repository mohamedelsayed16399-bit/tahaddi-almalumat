# -*- coding: utf-8 -*-
# الجولة 36: متتاليات الحروف العربية — كلها محسوبة برمجيًا
import random
r = random.Random(20261128 + 36)
# الأبجدية بالترتيب الهجائي الشائع (28 حرف)
ABC = list("ابتثجحخدذرزسشصضطظعغفقكلمنهوي")
N = len(ABC)
PUZZ3 = []
def p(q, a, wrongs, lvl):
    ws = []
    for w in wrongs:
        if w != a and w not in ws:
            ws.append(w)
    if len(ws) >= 3:
        PUZZ3.append(("ألغاز وذكاء", q, a, ws[0], ws[1], ws[2], lvl))

def around(idx):
    # حروف قريبة من الإجابة كاختيارات غلط
    cands = [idx+1, idx-1, idx+2, idx-2, idx+3]
    out = []
    for c in cands:
        if 0 <= c < N and ABC[c] not in out:
            out.append(ABC[c])
    r.shuffle(out)
    return out

def fmt(idxs):
    return "، ".join(ABC[i] for i in idxs)

seen = set()

# 1) خطوة واحدة للأمام (سهل)
for _ in range(28):
    start = r.randint(0, N-6)
    idxs = [start, start+1, start+2, start+3]
    ans = start+4
    q = "أكمل متتالية الحروف: %s، ...؟" % fmt(idxs)
    if q in seen: continue
    seen.add(q)
    p(q, ABC[ans], around(ans), 1)

# 2) خطوتين للأمام (متوسط)
for _ in range(24):
    start = r.randint(0, N-10)
    idxs = [start, start+2, start+4, start+6]
    ans = start+8
    q = "أكمل متتالية الحروف: %s، ...؟" % fmt(idxs)
    if q in seen: continue
    seen.add(q)
    p(q, ABC[ans], around(ans), 2)

# 3) تلات خطوات للأمام (صعب)
for _ in range(18):
    start = r.randint(0, N-13)
    idxs = [start, start+3, start+6, start+9]
    ans = start+12
    q = "أكمل متتالية الحروف: %s، ...؟" % fmt(idxs)
    if q in seen: continue
    seen.add(q)
    p(q, ABC[ans], around(ans), 3)

# 4) خطوة للخلف (متوسط)
for _ in range(22):
    start = r.randint(5, N-1)
    idxs = [start, start-1, start-2, start-3]
    ans = start-4
    q = "أكمل متتالية الحروف: %s، ...؟" % fmt(idxs)
    if q in seen: continue
    seen.add(q)
    p(q, ABC[ans], around(ans), 2)

# 5) خطوتين للخلف (صعب)
for _ in range(18):
    start = r.randint(9, N-1)
    idxs = [start, start-2, start-4, start-6]
    ans = start-8
    q = "أكمل متتالية الحروف: %s، ...؟" % fmt(idxs)
    if q in seen: continue
    seen.add(q)
    p(q, ABC[ans], around(ans), 3)

# 6) الحرف الناقص في النص (متوسط)
for _ in range(22):
    start = r.randint(0, N-5)
    full = [start, start+1, start+2, start+3, start+4]
    miss = r.choice([1, 2, 3])
    ans = full[miss]
    shown = ["..." if i == miss else ABC[full[i]] for i in range(5)]
    q = "إيه الحرف الناقص؟ %s" % "، ".join(shown)
    if q in seen: continue
    seen.add(q)
    p(q, ABC[ans], around(ans), 2)
