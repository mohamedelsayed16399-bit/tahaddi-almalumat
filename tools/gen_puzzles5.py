# -*- coding: utf-8 -*-
# الجولة 40: مسائل كلامية حسابية — كلها محسوبة برمجيًا والإجابة مضمونة
import random
r = random.Random(20261128 + 40)
PUZZ5 = []
def p(q, a, wrongs, lvl):
    ws = []
    for w in wrongs:
        if w != a and w not in ws:
            ws.append(w)
    if len(ws) >= 3:
        PUZZ5.append(("ألغاز وذكاء", q, a, ws[0], ws[1], ws[2], lvl))

def numwrongs(ans, deltas):
    out = []
    for d in deltas:
        v = ans + d
        if v != ans and v > 0:
            out.append(str(v))
    return out

seen = set()

# 1) نسبة مئوية من عدد
for _ in range(16):
    n = r.choice([40, 60, 80, 120, 150, 200, 240, 300, 360, 400, 500, 600, 800, 1000, 1200])
    pc = r.choice([10, 15, 20, 25, 30, 40, 50, 60, 75, 80, 90])
    ans = n * pc // 100
    q = "كم تساوي %d٪ من %d؟" % (pc, n)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [n // 10, -ans // 2, ans // 2, r.choice([5, -5, 10, -10])]), 2)

# 2) خصم نسبة: السعر بعد الخصم
for _ in range(14):
    price = r.choice([100, 150, 200, 240, 250, 300, 400, 500, 600, 800, 1000])
    disc = r.choice([10, 20, 25, 30, 40, 50])
    ans = price * (100 - disc) // 100
    q = "قميص سعره %d جنيه وعليه خصم %d٪. كم تدفع؟" % (price, disc)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [price * disc // 100, -price * disc // 100, disc, -ans // 5]), 2)

# 3) مسافة = سرعة × زمن
for _ in range(14):
    v = r.choice([40, 50, 60, 70, 80, 90, 100, 120])
    t = r.choice([2, 3, 4, 5, 6])
    ans = v * t
    q = "سيارة تسير بسرعة %d كم/ساعة. كم كيلومترًا تقطع في %d ساعات؟" % (v, t)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [v, -v, t * 10, v + t]), 2)

# 4) زمن = مسافة ÷ سرعة
for _ in range(12):
    v = r.choice([30, 40, 50, 60, 80, 100])
    t = r.choice([2, 3, 4, 5])
    d = v * t
    q = "قطار يقطع %d كم بسرعة %d كم/ساعة. كم ساعة يستغرق؟" % (d, v)
    if q in seen: continue
    seen.add(q)
    p(q, str(t), numwrongs(t, [1, -1, 2, v - t]), 2)

# 5) مسألة أعمار: بعد كذا سنة
for _ in range(14):
    age = r.choice([8, 10, 12, 15, 18, 20, 24, 25, 30])
    yrs = r.choice([3, 4, 5, 6, 7, 8, 10])
    ans = age + yrs
    q = "عمر أحمد الآن %d سنة. كم يكون عمره بعد %d سنوات؟" % (age, yrs)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [-yrs, yrs, -1, 1, age - yrs]), 1)

# 6) نصف / ربع / ثلث عدد
for _ in range(12):
    base = r.choice([24, 36, 48, 60, 72, 84, 96, 120, 144, 180, 240])
    frac, name = r.choice([(2, "نصف"), (3, "ثلث"), (4, "ربع")])
    ans = base // frac
    q = "ما %s العدد %d؟" % (name, base)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [frac, -frac, ans // 2, ans + frac]), 1)

# 7) مجموع ثم متوسط
for _ in range(12):
    a = r.randint(10, 60); b = r.randint(10, 60); c = r.randint(10, 60)
    s = a + b + c
    while s % 3:
        c += 1; s = a + b + c
    ans = s // 3
    q = "درجات طالب في 3 مواد: %d و%d و%d. ما متوسط درجاته؟" % (a, b, c)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [s, -1, 1, -3, 3]), 2)

# 8) ضعف عدد ناقص
for _ in range(12):
    n = r.randint(7, 45)
    k = r.randint(2, 9)
    ans = 2 * n - k
    q = "ضعف العدد %d ناقص %d يساوي كم؟" % (n, k)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [2 * n, k, -n, n - k, -2]), 2)

# 9) عدد إذا أضيف إليه
for _ in range(12):
    res = r.randint(20, 90)
    k = r.randint(3, 18)
    ans = res - k
    q = "عدد إذا أضفت إليه %d كان الناتج %d. ما هو العدد؟" % (k, res)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [res, -k, k, res + k, -1, 1]), 2)

# 10) محيط مربع / مستطيل
for _ in range(10):
    side = r.choice([5, 6, 7, 8, 9, 10, 12, 15, 20])
    ans = 4 * side
    q = "مربع طول ضلعه %d سم. ما محيطه بالسنتيمتر؟" % side
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [side * side, side, 2 * side, -side]), 2)

# 11) مساحة مستطيل
for _ in range(10):
    L = r.choice([6, 8, 9, 10, 12, 15])
    W = r.choice([3, 4, 5, 6, 7])
    if L <= W: continue
    ans = L * W
    q = "مستطيل طوله %d سم وعرضه %d سم. ما مساحته بالسنتيمتر المربع؟" % (L, W)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [2 * (L + W), L + W, L, ans + L]), 2)

# 12) الباقي بعد القسمة
for _ in range(10):
    d = r.choice([3, 4, 5, 6, 7, 8, 9])
    n = d * r.randint(4, 15) + r.randint(1, d - 1)
    ans = n % d
    q = "ما باقي قسمة %d على %d؟" % (n, d)
    if q in seen: continue
    seen.add(q)
    p(q, str(ans), numwrongs(ans, [n // d, d, -1, 1, d - ans]), 3)
